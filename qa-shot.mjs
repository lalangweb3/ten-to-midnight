import { spawn } from 'node:child_process';
import { writeFileSync, appendFileSync } from 'node:fs';
const log=m=>appendFileSync('/tmp/shot-stage.log',Date.now()+' '+m+'\n');
log('start');
const CHROME=process.env.HOME+'/.cache/ms-playwright/chromium_headless_shell-1259/chrome-headless-shell-linux64/chrome-headless-shell';
const PORT=9371,HTTP=8791,sleep=ms=>new Promise(r=>setTimeout(r,ms));
const [name,w,h,cam]=[process.argv[2],+process.argv[3],+process.argv[4],process.argv[5]||''];
const server=spawn('python3',['-m','http.server',String(HTTP),'--bind','127.0.0.1'],{cwd:new URL('.',import.meta.url).pathname,stdio:'ignore'});
const chrome=spawn(CHROME,['--no-sandbox','--user-data-dir=/tmp/chrome-qa-'+Date.now(),'--disable-dev-shm-usage','--use-angle=swiftshader-webgl',`--remote-debugging-port=${PORT}`,`--window-size=${w},${h}`,'about:blank'],{stdio:'ignore',env:process.env});
let ws;
for(let i=0;i<40&&!ws;i++){try{const l=await(await fetch(`http://127.0.0.1:${PORT}/json/list`)).json();const p=l.find(t=>t.type==='page');if(p)ws=new WebSocket(p.webSocketDebuggerUrl);}catch(e){log('fetcherr '+e.message);}await sleep(300);}
log('ws '+(ws?'found':'none'));await new Promise((res,rej)=>{ws.onopen=res;ws.onerror=rej;});log('wsopen');
let idc=0;const pending=new Map();const errs=[];
ws.onmessage=ev=>{const m=JSON.parse(ev.data);if(m.id&&pending.has(m.id)){pending.get(m.id)(m);pending.delete(m.id);}
 if(m.method==='Runtime.exceptionThrown')errs.push(m.params.exceptionDetails.text);};
const send=(method,params={})=>new Promise(res=>{const id=++idc;pending.set(id,res);ws.send(JSON.stringify({id,method,params}));});
const evl=async e=>{const r=await send('Runtime.evaluate',{expression:e,returnByValue:true,awaitPromise:true});return r.result?.result?.value;};
await send('Page.enable');await send('Runtime.enable');
await send('Emulation.setDeviceMetricsOverride',{width:w,height:h,deviceScaleFactor:1,mobile:true});
log('stage');await send('Page.navigate',{url:`http://127.0.0.1:${HTTP}/index.html?v=real4`});
for(let i=0;i<60;i++){if(await evl('!!window.__QA__'))break;await sleep(500);}
await evl("window.__QA__.setQuality('low')");
for(let i=0;i<40;i++){const r=await evl('window.__QA__.rig()');if(r&&r.loaded)break;await sleep(500);}
log('stage');console.log('rig',JSON.stringify(await evl('window.__QA__.rig()')));
console.log('photo',JSON.stringify(await evl('window.__QA__.photoTex()')));
log('stage');await evl('window.__QA__.start()');await evl('window.__QA__.setTimer(8.6)');
if(cam)await evl(`window.__QA__.setCam('${cam}')`);
await sleep(2500);
console.log('state',JSON.stringify(await evl('window.__QA__.state()')));
log('stage');console.log('metrics',JSON.stringify(await evl('window.__QA__.renderOnce()')));
log('stage');const r=await send('Page.captureScreenshot',{format:'png'});
writeFileSync(new URL('./screenshots/'+name,import.meta.url).pathname,Buffer.from(r.result.data,'base64'));
console.log('stage');
writeFileSync('/tmp/shot-'+name+'.json',JSON.stringify({errs},null,2));
ws.close();chrome.kill();server.kill();process.exit(0);
