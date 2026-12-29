// QA harness: drives chrome-headless-shell via CDP. No deps (Node >=22 WebSocket).
import { spawn } from 'node:child_process';
import { writeFileSync, mkdirSync } from 'node:fs';

const CHROME = process.env.CHROME || (process.env.HOME +
  '/.cache/ms-playwright/chromium_headless_shell-1259/chrome-headless-shell-linux64/chrome-headless-shell');
const PORT = 9333, HTTP = 8765;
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
const overlapExpr = `(() => {
  const ids=['scoreBox','timerBox','btns','shardBox','jumpBtn'];
  const rects=ids.map(id=>{const r=document.getElementById(id).getBoundingClientRect();
    return {id,x:r.x,y:r.y,w:r.width,h:r.height,r:r.right,b:r.bottom};});
  let overlaps=[];
  for(let i=0;i<rects.length;i++)for(let j=i+1;j<rects.length;j++){
    const a=rects[i],b=rects[j];
    const ox=Math.min(a.r,b.r)-Math.max(a.x,b.x), oy=Math.min(a.b,b.b)-Math.max(a.y,b.y);
    if(ox>0&&oy>0) overlaps.push(a.id+'x'+b.id+':'+Math.round(ox*oy)+'px2');
  }
  const offscreen=rects.filter(r=>r.x<-1||r.y<-1||r.r>innerWidth+1||r.b>innerHeight+1).map(r=>r.id);
  return {overlaps,offscreen,rects:rects.map(r=>[r.id,Math.round(r.x),Math.round(r.y),Math.round(r.w),Math.round(r.h)])};
})()`;

const results = {};
async function waitLoop(n, maxMs=30000){
  const t0=Date.now();
  while(Date.now()-t0<maxMs){
    const st=await evl('window.__QA__.state()');
    if(st.loop>=n && st.state==='playing') return st;
    await sleep(600);
  }
  return await evl('window.__QA__.state()');
}
try {
  await send('Page.enable'); await send('Runtime.enable'); await send('Log.enable');
  await viewport(540, 960, true);
  await send('Page.navigate', { url: `http://127.0.0.1:${HTTP}/index.html` });
  await sleep(3000);
  await evl("window.__QA__.setQuality('low')"); await sleep(400);
  results.title = await evl('document.title');
  results.menuState = await evl('window.__QA__.state()');
  await shot('00-menu-portrait.png');
  // start + play
  await evl('window.__QA__.start()');
  await sleep(2200);
  await evl('window.__QA__.move(1)'); await sleep(500);
  await evl('window.__QA__.jump()'); await sleep(350);
  results.playing = await evl('window.__QA__.state()');
  await viewport(720,1280,true); await sleep(700);
  await shot('01-gameplay-portrait.png');
  await viewport(540,960,true);
  // force rewind -> loop 2
  await evl('window.__QA__.setTimer(0.3)');
  results.afterRewind = await waitLoop(2);
  await shot('02-loop2-portrait.png');
  // second rewind -> loop 3 (moving barriers unlock)
  await evl('window.__QA__.setTimer(0.3)');
  results.afterRewind2 = await waitLoop(3);
  // worst-case metrics at q low with field populated
  await evl("window.__QA__.setQuality('low')");
  await sleep(3500);
  results.metricsLow = await evl('window.__QA__.metrics()');
  results.stateLow = await evl('window.__QA__.state()');
  // side + topdown cams
  await evl("window.__QA__.setCam('side')"); await sleep(600);
  await shot('03-side.png');
  await evl("window.__QA__.setCam('top')"); await sleep(600);
  await shot('04-topdown.png');
  await evl('window.__QA__.setCam(null)');
  // overlap checks, 3 viewports (gameplay HUD)
  results.overlap = {};
  for (const [w, h, m] of [[360, 800, true], [800, 360, true], [1280, 720, false]]) {
    await viewport(w, h, m);
    results.overlap[w + 'x' + h] = await evl(overlapExpr);
    if (w === 800) await shot('05-mobile-800x360.png');
    if (w === 360) await shot('06-mobile-360x800.png');
  }
  // pause/resume sanity
  await viewport(540, 960, true);
  await evl('window.__QA__.pause()'); await sleep(300);
  results.paused = await evl('window.__QA__.state().state');
  await evl('window.__QA__.resume()'); await sleep(600);
  results.resumed = await evl('window.__QA__.state().state');
  results.finalState = await evl('window.__QA__.state()');
} finally {
  results.consoleErrors = consoleErrors;
  writeFileSync(new URL('./qa-results.json', import.meta.url).pathname,
    JSON.stringify(results, null, 2));
  console.log(JSON.stringify(results, null, 2));
  ws.close(); chrome.kill(); server.kill();
}
