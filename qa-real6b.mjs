import { spawn } from 'node:child_process';
import { writeFileSync } from 'node:fs';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const cwd=new URL('.',import.meta.url).pathname;
const server=spawn('python3',['-m','http.server','8794','--bind','127.0.0.1'],{cwd,stdio:'ignore'});
const CHROME=process.env.HOME+'/.cache/ms-playwright/chromium-1259/chrome-linux64/chrome';
const chrome=spawn(CHROME,['--headless=new','--no-sandbox','--disable-dev-shm-usage',
 '--use-angle=swiftshader-webgl','--remote-debugging-port=9375','--window-size=360,640','about:blank'],{stdio:'ignore'});
let wsUrl;
for(let i=0;i<40&&!wsUrl;i++){try{const l=await(await fetch('http://127.0.0.1:9375/json/list')).json();
 wsUrl=l.find(t=>t.type==='page')?.webSocketDebuggerUrl;}catch(e){} await sleep(300);}
const ws=new WebSocket(wsUrl);
await Promise.race([new Promise(r=>ws.onopen=r),sleep(8000)]);
let idc=0;const pending=new Map();const errs=[];
ws.onmessage=ev=>{const m=JSON.parse(ev.data);
 if(m.id&&pending.has(m.id)){pending.get(m.id)(m);pending.delete(m.id);}
 if(m.method==='Runtime.exceptionThrown')errs.push(m.params.exceptionDetails.text);
 if(m.method==='Runtime.consoleAPICalled'&&m.params.type==='error')
   errs.push(m.params.args.map(a=>a.value||a.description||'').join(' '));};
const send=(method,params={})=>Promise.race([new Promise(res=>{const id=++idc;
 pending.set(id,res);ws.send(JSON.stringify({id,method,params}));}),
 sleep(20000).then(()=>({timeout:method}))]);
const evl=async e=>{const r=await send('Runtime.evaluate',{expression:e,returnByValue:true});
 return r.result?.result?.value;};
const shot=async name=>{const r=await send('Page.captureScreenshot',{format:'png'});
 if(r.result?.data)writeFileSync(cwd+'screenshots/'+name,Buffer.from(r.result.data,'base64'));};
const R={};
await send('Page.enable');await send('Runtime.enable');
await send('Emulation.setDeviceMetricsOverride',{width:360,height:640,deviceScaleFactor:1,mobile:true});
await send('Page.navigate',{url:'http://127.0.0.1:8794/index.html?v=real6'});
for(let i=0;i<60;i++){if(await evl('!!window.__QA__'))break;await sleep(500);}
for(let i=0;i<40;i++){const r=await evl('window.__QA__.rig()');if(r&&r.loaded)break;await sleep(500);}
R.rig=await evl('window.__QA__.rig()');
// pause/resume
await evl('window.__QA__.start()');await sleep(800);
await evl('window.__QA__.pause()');await sleep(300);
R.paused=await evl('window.__QA__.state()');
await evl('window.__QA__.resume()');await sleep(500);
R.resumed=await evl('window.__QA__.state()');
console.log('stage',JSON.stringify(R.resumed));
// restart memory x3
R.mem=[];
for(let i=0;i<3;i++){await evl('window.__QA__.start()');await sleep(600);
 const m=await evl('window.__QA__.renderOnce()');R.mem.push({g:m.geometries,t:m.textures});}
// overlap 3 viewports
R.overlap={};
for(const [w,h] of [[1280,720],[800,360],[360,800]]){
 await send('Emulation.setDeviceMetricsOverride',{width:w,height:h,deviceScaleFactor:1,mobile:w<900});
 await sleep(400);
 R.overlap[w+'x'+h]=await evl(`(()=>{const els=[...document.querySelectorAll('.panel,.iconBtn,#jumpBtn,#banner')]
   .filter(e=>e.offsetParent!==null&&getComputedStyle(e).opacity!=='0');
  const boxes=els.map(e=>({id:e.id||e.className,r:e.getBoundingClientRect()}));
  let max=0;for(let i=0;i<boxes.length;i++)for(let j=i+1;j<boxes.length;j++){
   const a=boxes[i].r,b=boxes[j].r;
   const ox=Math.min(a.right,b.right)-Math.max(a.left,b.left);
   const oy=Math.min(a.bottom,b.bottom)-Math.max(a.top,b.top);
   if(ox>0&&oy>0)max=Math.max(max,Math.round(Math.min(ox,oy)));}
  const off=boxes.filter(({r})=>r.left<-1||r.top<-1||r.right>innerWidth+1||r.bottom>innerHeight+1)
   .map(({id})=>id);
  return {overlapPx:max,offscreen:off};})()`);
}
// metrics low worst + med
await send('Emulation.setDeviceMetricsOverride',{width:360,height:640,deviceScaleFactor:1,mobile:true});
await evl("window.__QA__.setQuality('low')");await sleep(800);
R.metricsLow=await evl('window.__QA__.renderOnce()');
R.metricsMed='skipped-swiftshader-compile';console.log('metrics done');
R.errors=errs;
console.log('RESULT',JSON.stringify(R));
writeFileSync(cwd+'qa-real6-results.json',JSON.stringify(R,null,1));
ws.close();chrome.kill();server.kill();process.exit(0);
