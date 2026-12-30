import { spawn } from 'node:child_process';
import { writeFileSync } from 'node:fs';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const server=spawn('python3',['-m','http.server','8898','--bind','127.0.0.1'],{cwd:new URL('.',import.meta.url).pathname,stdio:'ignore'});
const CHROME=process.env.HOME+'/.cache/ms-playwright/chromium-1259/chrome-linux64/chrome';
const chrome=spawn(CHROME,['--headless=new','--no-sandbox','--disable-dev-shm-usage','--use-angle=swiftshader-webgl','--remote-debugging-port=9478','--window-size=360,640','about:blank'],{stdio:'ignore'});
let wsUrl;
for(let i=0;i<40&&!wsUrl;i++){try{const l=await(await fetch('http://127.0.0.1:9478/json/list')).json();wsUrl=l.find(t=>t.type==='page')?.webSocketDebuggerUrl;}catch(e){} await sleep(300);}
const ws=new WebSocket(wsUrl);
await Promise.race([new Promise(r=>ws.onopen=r),sleep(8000)]);
let idc=0;const pending=new Map();const errs=[];
ws.onmessage=ev=>{const m=JSON.parse(ev.data);if(m.id&&pending.has(m.id)){pending.get(m.id)(m);pending.delete(m.id);}
 if(m.method==='Runtime.exceptionThrown')errs.push(m.params.exceptionDetails.text);
 if(m.method==='Runtime.consoleAPICalled'&&m.params.type==='error')errs.push('console:'+JSON.stringify(m.params.args?.map(a=>a.value)));};
const send=(method,params={})=>Promise.race([new Promise(res=>{const id=++idc;pending.set(id,res);ws.send(JSON.stringify({id,method,params}));}),sleep(20000).then(()=>({timeout:method}))]);
const evl=async e=>{const r=await send('Runtime.evaluate',{expression:e,returnByValue:true});return r.result?.result?.value;};
await send('Page.enable');await send('Runtime.enable');
await send('Emulation.setDeviceMetricsOverride',{width:360,height:640,deviceScaleFactor:1,mobile:true});
await send('Page.navigate',{url:'http://127.0.0.1:8898/index.html?v=santa8'});
for(let i=0;i<60;i++){if(await evl('!!window.__QA__'))break;await sleep(500);}
for(let i=0;i<40;i++){const r=await evl('window.__QA__.rig()');if(r&&r.loaded)break;await sleep(500);}
console.log('rig',JSON.stringify(await evl('window.__QA__.rig()')));
await sleep(700); const rm=await send('Page.captureScreenshot',{format:'png'}); if(rm.result?.data)writeFileSync(new URL('./screenshots/65-santa8-menu.png',import.meta.url).pathname,Buffer.from(rm.result.data,'base64'));
await evl("window.__QA__.start()"); await sleep(600);
console.log('swipeUp',JSON.stringify(await evl('window.__QA__.swipe(0,-60)'))); await sleep(350);
console.log('swipeUpPy',JSON.stringify(await evl('window.__QA__.state()')));
console.log('fpsPill',await evl("document.getElementById('fpsPill').textContent"));
console.log('bannerTop',await evl("getComputedStyle(document.getElementById('banner')).top"));await evl('window.__QA__.setTimer(8.6)');
const out={};
for(const q of ['low','med','ultra']){
  await evl(`window.__QA__.setQuality('${q}')`);
  await sleep(900); // let frame buffer fill at this tier
  out[q]=await evl('window.__QA__.renderOnce()');
  console.log(q,JSON.stringify(out[q]));
  if(q==='med'){
    const r=await send('Page.captureScreenshot',{format:'png'});
    if(r.result?.data)writeFileSync(new URL('./screenshots/66-santa8-gameplay.png',import.meta.url).pathname,Buffer.from(r.result.data,'base64'));
  }
}
// side + topdown at med, mobile 800x360 at low
await evl("window.__QA__.setQuality('med')");
for(const [cam,name] of [['side','67-santa8-side.png'],['top','68-santa8-topdown.png']]){
  await evl(`window.__QA__.setCam('${cam}')`);await sleep(700);
  const r=await send('Page.captureScreenshot',{format:'png'});
  if(r.result?.data)writeFileSync(new URL('./screenshots/'+name,import.meta.url).pathname,Buffer.from(r.result.data,'base64'));
  console.log('shot',name);
}
await evl("window.__QA__.setCam('')");await evl("window.__QA__.setQuality('low')");
await send('Emulation.setDeviceMetricsOverride',{width:800,height:360,deviceScaleFactor:1,mobile:true});
await evl('window.dispatchEvent(new Event("resize"))');await sleep(700);
const r=await send('Page.captureScreenshot',{format:'png'});
if(r.result?.data)writeFileSync(new URL('./screenshots/69-santa8-mobile-800x360.png',import.meta.url).pathname,Buffer.from(r.result.data,'base64'));
await evl("window.__QA__.setCam('')");await evl("window.__QA__.setQuality('auto')");
console.log('perfDown',JSON.stringify(await evl('window.__QA__.perfSample(50,2.1)')));
console.log('perfCool',JSON.stringify(await evl('window.__QA__.perfSample(50,2.1)')));
await evl("window.__QA__.setQuality('med')");
console.log('perfManual',JSON.stringify(await evl('window.__QA__.perfSample(50,4)')));
// santa8 logic edge tests
await evl('window.__QA__.start()'); await sleep(300);
console.log('gateAnchor',JSON.stringify(await evl('window.__QA__.logic()')));
await evl('window.__QA__.setTimer(1.8)'); await sleep(700);
console.log('gatePassed',JSON.stringify(await evl('window.__QA__.state()')),JSON.stringify(await evl('window.__QA__.logic()')));
console.log('comboMission',JSON.stringify(await evl("window.__QA__.forceMission('combo',0);window.__QA__.setCombo(14);window.__QA__.missionProgress('combo',0)")));
console.log('bankCarry',JSON.stringify(await evl("window.__QA__.forceMission('bank',24);window.__QA__.missionProgress('bank',5)")));
console.log('comboDecaySetup',JSON.stringify(await evl('window.__QA__.setCombo(9);window.__QA__.logic()')));
await sleep(100);
console.log('comboDecay',JSON.stringify(await evl('window.__QA__.logic()')));
console.log('state',JSON.stringify(await evl('window.__QA__.state()')));
console.log('errs',JSON.stringify(errs));
writeFileSync(new URL('./qa-santa8-results.json',import.meta.url).pathname,JSON.stringify({tiers:out,errs},null,2));
ws.close();chrome.kill();server.kill();process.exit(0);
