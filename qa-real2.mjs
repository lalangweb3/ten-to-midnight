// QA harness: drives chrome-headless-shell via CDP. No deps (Node >=22 WebSocket).
import { spawn } from 'node:child_process';
import { writeFileSync, mkdirSync } from 'node:fs';

const CHROME = process.env.CHROME || (process.env.HOME +
  '/.cache/ms-playwright/chromium_headless_shell-1259/chrome-headless-shell-linux64/chrome-headless-shell');
const PORT = 9345, HTTP = 8775;
const sleep = ms => new Promise(r => setTimeout(r, ms));

const server = spawn('python3', ['-m', 'http.server', String(HTTP), '--bind', '127.0.0.1'],
  { cwd: new URL('.', import.meta.url).pathname, stdio: 'ignore' });
const chrome = spawn(CHROME, ['--no-sandbox', '--disable-dev-shm-usage',
  '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader',
  `--remote-debugging-port=${PORT}`, '--window-size=720,1280', 'about:blank'],
  { stdio: 'ignore', env: { ...process.env, TMPDIR: process.env.HOME + '/.cache' } });

async function getWs() {
  for (let i = 0; i < 40; i++) {
    try {
      const list = await (await fetch(`http://127.0.0.1:${PORT}/json/list`)).json();
      const page = list.find(t => t.type === 'page');
      if (page) return page.webSocketDebuggerUrl;
    } catch (e) {}
    await sleep(300);
  }
  throw new Error('chrome CDP not up');
}

const ws = new WebSocket(await getWs());
await new Promise((res, rej) => { ws.onopen = res; ws.onerror = rej; });
let idc = 0; const pending = new Map(); const consoleErrors = [];
ws.onmessage = ev => {
  const m = JSON.parse(ev.data);
  if (m.id && pending.has(m.id)) { pending.get(m.id)(m); pending.delete(m.id); return; }
  if (m.method === 'Runtime.consoleAPICalled' && m.params.type === 'error')
    consoleErrors.push('console: ' + m.params.args.map(a => a.value || a.description || '').join(' '));
  if (m.method === 'Runtime.exceptionThrown')
    consoleErrors.push('exception: ' + (m.params.exceptionDetails.exception?.description || m.params.exceptionDetails.text));
  if (m.method === 'Log.entryAdded' && m.params.entry.level === 'error')
    consoleErrors.push('log: ' + m.params.entry.text);
};
const send = (method, params = {}) => new Promise(res => {
  const id = ++idc; pending.set(id, res);
  ws.send(JSON.stringify({ id, method, params }));
});
async function evl(expr) {
  const r = await send('Runtime.evaluate', { expression: expr, returnByValue: true, awaitPromise: true });
  if (r.result?.exceptionDetails) throw new Error('eval: ' + expr + ' -> ' +
    (r.result.exceptionDetails.exception?.description || ''));
  return r.result?.result?.value;
}
async function shot(name) {
  const r = await send('Page.captureScreenshot', { format: 'png' });
  mkdirSync(new URL('./screenshots', import.meta.url).pathname, { recursive: true });
  writeFileSync(new URL('./screenshots/' + name, import.meta.url).pathname,
    Buffer.from(r.result.data, 'base64'));
  console.log('shot', name);
}
async function viewport(w, h, mobile = false) {
  await send('Emulation.setDeviceMetricsOverride',
    { width: w, height: h, deviceScaleFactor: 1, mobile });
  await sleep(450);
}
const results={};
try{
  await send('Page.enable'); await send('Runtime.enable'); await send('Log.enable');
  await viewport(540,960,true);
  await send('Page.navigate',{url:`http://127.0.0.1:${HTTP}/index.html?v=real2`});
  await sleep(1500);
  results.menu=await evl('window.__QA__.state()');
  await evl('window.__QA__.start()'); await sleep(1300);
  await evl('window.__QA__.move(1)'); await sleep(600);
  results.playing=await evl('window.__QA__.state()');
  await evl("window.__QA__.setQuality('med')"); await sleep(900); results.metricsMed=await evl('window.__QA__.metrics()'); await evl("window.__QA__.setQuality('low')"); await sleep(500);
  results.metricsLow=await evl('window.__QA__.metrics()');
  results.top=await evl(`(()=>{const out=[];window.__QA__.scene.traverse(o=>{if(o.geometry){const g=o.geometry;const t=(g.index?g.index.count:g.attributes.position.count)/3;const n=o.isInstancedMesh?o.count:1;out.push([Math.round(t*n),o.type,g.type,n,o.visible]);}});return out.sort((a,b)=>b[0]-a[0]).slice(0,25);})()`);
  await viewport(720,1280,true); await sleep(450);
  await shot('11-realism2.png');
} finally {
  results.consoleErrors=consoleErrors;
  writeFileSync(new URL('./qa-real2-results.json',import.meta.url).pathname,JSON.stringify(results,null,2));
  console.log(JSON.stringify(results,null,2));
  ws.close(); chrome.kill(); server.kill(); setTimeout(()=>process.exit(0),300);
}
