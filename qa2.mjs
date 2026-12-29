// QA round 2: gate pass, shard banking, stumble, 360px HUD fit, action screenshot.
import { spawn } from 'node:child_process';
import { writeFileSync } from 'node:fs';
const CHROME = process.env.HOME +
  '/.cache/ms-playwright/chromium_headless_shell-1259/chrome-headless-shell-linux64/chrome-headless-shell';
const PORT = 9334, HTTP = 8766;
const sleep = ms => new Promise(r => setTimeout(r, ms));
const server = spawn('python3', ['-m', 'http.server', String(HTTP), '--bind', '127.0.0.1'],
  { cwd: new URL('.', import.meta.url).pathname, stdio: 'ignore' });
const chrome = spawn(CHROME, ['--no-sandbox', '--disable-dev-shm-usage',
  '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader',
  `--remote-debugging-port=${PORT}`, '--window-size=540,960', 'about:blank'],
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
    consoleErrors.push(m.params.args.map(a => a.value || a.description || '').join(' '));
  if (m.method === 'Runtime.exceptionThrown')
    consoleErrors.push(m.params.exceptionDetails.exception?.description || 'exception');
  if (m.method === 'Log.entryAdded' && m.params.entry.level === 'error')
    consoleErrors.push(m.params.entry.text);
};
const send = (method, params = {}) => new Promise(res => {
  const id = ++idc; pending.set(id, res);
  ws.send(JSON.stringify({ id, method, params }));
});
async function evl(expr) {
  const r = await send('Runtime.evaluate', { expression: expr, returnByValue: true, awaitPromise: true });
  if (r.result?.exceptionDetails) throw new Error('eval ' + expr);
  return r.result?.result?.value;
}
async function waitFor(expr, maxMs = 40000) {
  const t0 = Date.now();
  while (Date.now() - t0 < maxMs) {
    if (await evl(expr)) return true;
    await sleep(500);
  }
  return false;
}
const R = {};
try {
  await send('Page.enable'); await send('Runtime.enable'); await send('Log.enable');
  await send('Emulation.setDeviceMetricsOverride', { width: 540, height: 960, deviceScaleFactor: 1, mobile: true });
  await send('Page.navigate', { url: `http://127.0.0.1:${HTTP}/index.html` });
  await sleep(3000);
  await evl("window.__QA__.setQuality('low')");
  await evl('window.__QA__.start()');
  await sleep(800);
  // gate pass
  await evl('window.__QA__.warpGate()');
  R.gatePassed = await waitFor('window.__QA__.state().gates>=1');
  R.afterGate = await evl('window.__QA__.state()');
  // shard banking across rewind
  await evl('window.__QA__.setUnbanked(7)');
  await evl('window.__QA__.setTimer(0.25)');
  R.rewound = await waitFor("window.__QA__.state().loop>=2 && window.__QA__.state().state==='playing'");
  R.afterBank = await evl('window.__QA__.state()');
  // action screenshot: obstacles + shard trail ahead, loop 2 district
  await evl(`window.__QA__.spawnObs(-1,-16,'low'); window.__QA__.spawnObs(1,-16,'tall');
    window.__QA__.spawnObs(0,-30,'gap');
    for(let i=0;i<6;i++) window.__QA__.spawnShardAt(0,1.0,-8-i*1.7);`);
  await sleep(900);
  let r = await send('Page.captureScreenshot', { format: 'png' });
  writeFileSync(new URL('./screenshots/07-action-loop2.png', import.meta.url).pathname,
    Buffer.from(r.result.data, 'base64'));
  console.log('shot 07-action-loop2.png');
  // stumble: tall barrier in current lane (wait out post-rewind invuln first)
  await sleep(2500);
  const lane = await evl('window.__QA__.state().lane');
  await evl(`window.__QA__.spawnObs(${lane},-7,'tall')`);
  R.stumbled = await waitFor('window.__QA__.state().stumbles>=1', 30000);
  R.afterStumble = await evl('window.__QA__.state()');
  // 360x800 HUD fit
  await send('Emulation.setDeviceMetricsOverride', { width: 360, height: 800, deviceScaleFactor: 1, mobile: true });
  await sleep(600);
  R.hud360 = await evl(`(() => {
    const ids=['scoreBox','timerBox','btns','shardBox','jumpBtn'];
    const rects=ids.map(id=>{const r=document.getElementById(id).getBoundingClientRect();
      return {id,x:r.x,y:r.y,r:r.right,b:r.bottom};});
    let overlaps=[];
    for(let i=0;i<rects.length;i++)for(let j=i+1;j<rects.length;j++){
      const a=rects[i],b=rects[j];
      const ox=Math.min(a.r,b.r)-Math.max(a.x,b.x), oy=Math.min(a.b,b.b)-Math.max(a.y,b.y);
      if(ox>0&&oy>0) overlaps.push(a.id+'x'+b.id);
    }
    return {overlaps, offscreen:rects.filter(r=>r.x<-1||r.y<-1||r.r>innerWidth+1||r.b>innerHeight+1).map(r=>r.id)};
  })()`);
  r = await send('Page.captureScreenshot', { format: 'png' });
  writeFileSync(new URL('./screenshots/06-mobile-360x800.png', import.meta.url).pathname,
    Buffer.from(r.result.data, 'base64'));
  console.log('shot 06-mobile-360x800.png');
  R.metrics = await evl('window.__QA__.metrics()');
} finally {
  R.consoleErrors = consoleErrors;
  writeFileSync(new URL('./qa2-results.json', import.meta.url).pathname, JSON.stringify(R, null, 2));
  console.log(JSON.stringify(R, null, 2));
  ws.close(); chrome.kill(); server.kill();
}
