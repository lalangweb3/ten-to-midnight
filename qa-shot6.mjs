import { spawn } from 'node:child_process';
import { writeFileSync } from 'node:fs';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const [name,w,h,cam,act]=[process.argv[2],+process.argv[3]||720,+process.argv[4]||1280,process.argv[5]||'',process.argv[6]||''];
const server=spawn('python3',['-m','http.server','8796','--bind','127.0.0.1'],{cwd:new URL('.',import.meta.url).pathname,stdio:'ignore'});
const CHROME=process.env.HOME+'/.cache/ms-playwright/chromium-1259/chrome-linux64/chrome';
const chrome=spawn(CHROME,['--headless=new','--no-sandbox','--disable-dev-shm-usage','--use-angle=swiftshader-webgl','--remote-debugging-port=9376',`--window-size=${w},${h}`,'about:blank'],{stdio:'ignore'});
let wsUrl;
for(let i=0;i<40&&!wsUrl;i++){try{const l=await(await fetch('http://127.0.0.1:9376/json/list')).json();wsUrl=l.find(t=>t.type==='page')?.webSocketDebuggerUrl;}catch(e){} await sleep(300);}
console.log('wsUrl',!!wsUrl);
const ws=new WebSocket(wsUrl);
await Promise.race([new Promise(r=>ws.onopen=r),sleep(8000)]);
console.log('ws state',ws.readyState);
let idc=0;const pending=new Map();const errs=[];
ws.onmessage=ev=>{const m=JSON.parse(ev.data);if(m.id&&pending.has(m.id)){pending.get(m.id)(m);pending.delete(m.id);}
 if(m.method==='Runtime.exceptionThrown')errs.push(m.params.exceptionDetails.text);};
const send=(method,params={})=>Promise.race([new Promise(res=>{const id=++idc;pending.set(id,res);ws.send(JSON.stringify({id,method,params}));}),sleep(15000).then(()=>({timeout:method}))]);
const evl=async e=>{const r=await send('Runtime.evaluate',{expression:e,returnByValue:true});return r.result?.result?.value;};
await send('Page.enable');await send('Runtime.enable');
await send('Emulation.setDeviceMetricsOverride',{width:w,height:h,deviceScaleFactor:1,mobile:true});
await send('Page.navigate',{url:'http://127.0.0.1:8796/index.html?v=santa1'});
for(let i=0;i<60;i++){if(await evl('!!window.__QA__'))break;await sleep(500);}
console.log('qa ready');
await evl("window.__QA__.setQuality('low')");
for(let i=0;i<40;i++){const r=await evl('window.__QA__.rig()');if(r&&r.loaded)break;await sleep(500);}
console.log('rig',JSON.stringify(await evl('window.__QA__.rig()')));
if(act!=='menu'){await evl('window.__QA__.start()');await evl('window.__QA__.setTimer(8.6)');}
if(cam)await evl(`window.__QA__.setCam('${cam}')`);
await sleep(2500);
console.log('state',JSON.stringify(await evl('window.__QA__.state()')));
console.log('metrics',JSON.stringify(await evl('window.__QA__.renderOnce()')));
const r=await send('Page.captureScreenshot',{format:'png'});
if(r.result?.data)writeFileSync(new URL('./screenshots/'+name,import.meta.url).pathname,Buffer.from(r.result.data,'base64'));
console.log('shot',name,'errs',JSON.stringify(errs));
ws.close();chrome.kill();server.kill();process.exit(0);
