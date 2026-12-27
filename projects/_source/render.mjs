// node render.mjs <id> --out file.mp4 [--fps 30] [--workers 5]            full video
// node render.mjs <id> --stills 1.5,4,9 --out dir                          PNG stills
import {spawn} from 'node:child_process'; import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import os from 'node:os'; import {fileURLToPath} from 'node:url';
const here=path.dirname(fileURLToPath(import.meta.url)), args=process.argv.slice(2), id=args[0];
const opt=(k,d)=>{const i=args.indexOf('--'+k);return i<0?d:args[i+1]};
const fps=+opt('fps',30), stills=opt('stills',null), out=opt('out',stills?'stills':id+'.mp4'), scale=+opt('scale',1.2);
const CH='/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const types={'.html':'text/html','.js':'text/javascript','.json':'application/json'};
const srv=http.createServer((q,r)=>{const p=path.join(here,decodeURIComponent(new URL(q.url,'http://x').pathname));if(!p.startsWith(here)||!fs.existsSync(p)){r.writeHead(404);return r.end()}r.writeHead(200,{'content-type':types[path.extname(p)]||'application/octet-stream','cache-control':'no-store'});fs.createReadStream(p).pipe(r)});
await new Promise(r=>srv.listen(0,'127.0.0.1',r)); const port=srv.address().port;
async function open(){
  const dir=fs.mkdtempSync(path.join(os.tmpdir(),'pv-'));
  const c=spawn(CH,['--headless=new','--remote-debugging-port=0','--user-data-dir='+dir,'--no-first-run','--no-default-browser-check','--hide-scrollbars','--force-color-profile=srgb','--disable-extensions','--mute-audio','--window-size=1600,900','about:blank'],{stdio:['ignore','ignore','pipe']});
  const ws=await new Promise((ok,no)=>{let b='';const to=setTimeout(()=>no(new Error('chrome start timeout')),30000);c.stderr.on('data',d=>{b+=d;const m=b.match(/ws:\/\/\S+/);if(m){clearTimeout(to);ok(m[0])}})});
  const s=new WebSocket(ws); await new Promise((ok,no)=>{s.onopen=ok;s.onerror=no}); let n=0; const wait=new Map();
  s.onmessage=e=>{const m=JSON.parse(e.data);if(m.id&&wait.has(m.id)){const [ok,no]=wait.get(m.id);wait.delete(m.id);m.error?no(new Error(m.error.message)):ok(m.result)}};
  const send=(method,params={},sessionId)=>new Promise((ok,no)=>{const i=++n;wait.set(i,[ok,no]);s.send(JSON.stringify({id:i,method,params,sessionId}))});
  const {targetId}=await send('Target.createTarget',{url:'about:blank'}); const {sessionId}=await send('Target.attachToTarget',{targetId,flatten:true}); const S=(m,p)=>send(m,p,sessionId);
  await S('Page.enable'); await S('Emulation.setDeviceMetricsOverride',{width:1600,height:900,deviceScaleFactor:scale,mobile:false});
  await S('Page.navigate',{url:`http://127.0.0.1:${port}/stage.html?v=${id}`});
  let info; for(let i=0;i<150;i++){await new Promise(r=>setTimeout(r,100));const r=await S('Runtime.evaluate',{expression:'window.ready?window.ready.then(x=>JSON.stringify(x)):""',awaitPromise:true,returnByValue:true});if(r.exceptionDetails)throw new Error(JSON.stringify(r.exceptionDetails));if(r.result.value){info=JSON.parse(r.result.value);break}}
  if(!info)throw new Error('scene did not load');
  const shot=async T=>{const r=await S('Runtime.evaluate',{expression:`renderAt(${T});new Promise(r=>requestAnimationFrame(()=>r(1)))`,awaitPromise:true});if(r.exceptionDetails)throw new Error('t='+T+' '+(r.exceptionDetails.exception?.description||r.exceptionDetails.text));return Buffer.from((await S('Page.captureScreenshot',{format:'png'})).data,'base64')};
  const close=async()=>{try{await send('Browser.close')}catch{}await new Promise(r=>{c.on('exit',r);setTimeout(()=>{c.kill();r()},3000)});fs.rmSync(dir,{recursive:true,force:true,maxRetries:5,retryDelay:200})};
  return {info,shot,close};
}
if(stills){const w=await open();console.log(JSON.stringify(w.info));fs.mkdirSync(out,{recursive:true});for(const T of stills.split(',')){fs.writeFileSync(path.join(out,`${id}_${String(T).padStart(5,'0')}.png`),await w.shot(+T))}await w.close();srv.close();process.exit(0)}
const W=+opt('workers',5), ws=await Promise.all(Array.from({length:W},open)), info=ws[0].info, N=Math.round(info.duration*fps), t0=Date.now();
const ff=spawn('ffmpeg',['-y','-loglevel','error','-f','image2pipe','-framerate',String(fps),'-c:v','png','-i','-','-vf','scale=out_color_matrix=bt709:out_range=tv,format=yuv420p','-c:v','libx264','-preset','slow','-threads','3','-crf',opt('crf','21'),'-tune','animation','-g',String(fps),'-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709','-movflags','+faststart','-an',out],{stdio:['pipe','inherit','inherit']});
const buf=new Map(); let next=0, claim=0; const write=async b=>{if(!ff.stdin.write(b))await new Promise(r=>ff.stdin.once('drain',r))};
let chain=Promise.resolve();
await Promise.all(ws.map(async w=>{while(claim<N){if(claim-next>90){await new Promise(r=>setTimeout(r,20));continue}const i=claim++;const b=await w.shot((i/fps).toFixed(5));buf.set(i,b);chain=chain.then(async()=>{while(buf.has(next)){const q=buf.get(next);buf.delete(next);next++;await write(q)}})}}));
await chain; ff.stdin.end(); await new Promise(r=>ff.on('close',r)); await Promise.all(ws.map(w=>w.close())); srv.close();
console.log(JSON.stringify({...info,frames:N,seconds:Math.round((Date.now()-t0)/1000),bytes:fs.statSync(out).size})); process.exit(0);
