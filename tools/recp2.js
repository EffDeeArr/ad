const {chromium}=require('/home/claude/.npm-global/lib/node_modules/playwright');const fs=require('fs');
const wav=(b,sr,ch)=>{const h=Buffer.alloc(44);h.write('RIFF',0);h.writeUInt32LE(36+b.length,4);h.write('WAVEfmt ',8);h.writeUInt32LE(16,16);h.writeUInt16LE(1,20);h.writeUInt16LE(ch,22);h.writeUInt32LE(sr,24);h.writeUInt32LE(sr*2*ch,28);h.writeUInt16LE(2*ch,32);h.writeUInt16LE(16,34);h.write('data',36);h.writeUInt32LE(b.length,40);return Buffer.concat([h,b])};
(async()=>{const b=await chromium.launch({args:['--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--autoplay-policy=no-user-gesture-required']});const p=await b.newPage({viewport:{width:320,height:200}});p.on('pageerror',e=>console.log('PE',e.message.slice(0,150)));await p.addInitScript(()=>{window.GLR_FORCE=1});await p.goto('file:///mnt/attach/outputs/ArberiaDeathmatch-Desktop/game/index.html');await p.waitForTimeout(4000);
await p.evaluate(()=>{newRun('')});await p.waitForTimeout(500);
await p.evaluate(()=>{fl=2;try{startFloor()}catch(e){};state='play';window.requestAnimationFrame=()=>0;initAudio();AC.resume();AUD.M.gain.value=1;AUD.S.gain.value=1;AUD.U.gain.value=1;
const sp=AC.createScriptProcessor(4096,2,2);window.RCX=null;sp.onaudioprocess=e=>{if(RCX){RCX[0].push(e.inputBuffer.getChannelData(0).slice());RCX[1].push(e.inputBuffer.getChannelData(1).slice())}};AUD.M.connect(sp);const z=AC.createGain();z.gain.value=0;sp.connect(z);AudioNode.prototype.connect.call(z,AUD.M);
window.fin=(ch)=>{const n=RCX[0].length*4096,o=new Int16Array(n*ch);RCX[0].forEach((a,i)=>{const bb=RCX[1][i];for(let j=0;j<4096;j++){if(ch==1)o[i*4096+j]=Math.max(-1,Math.min(1,(a[j]+bb[j])/2))*32767;else{o[(i*4096+j)*2]=Math.max(-1,Math.min(1,a[j]))*32767;o[(i*4096+j)*2+1]=Math.max(-1,Math.min(1,bb[j]))*32767}}});RCX=null;return B64q(o)};
window.B64q=a=>{const u=new Uint8Array(a.buffer);let s='';for(let i=0;i<u.length;i+=32768)s+=String.fromCharCode.apply(null,u.subarray(i,i+32768));return btoa(s)}});
const sr=await p.evaluate(()=>AC.sampleRate);console.log('rate',sr);
await p.evaluate(()=>{FMU.run=0;AUD.U.gain.value=1;AUD.S.gain.value=0;setInterval(()=>{FMU.run=0},20);SNDT.on=1;orsLoad()});await p.waitForTimeout(15000);console.log('ors',await p.evaluate(()=>ORS.st));
for(const[n,th,t]of[['knight2',0,68],['veil2',1,76]]){
await p.evaluate(th=>{SNDT.on=1;SNDT.th=th;bmStart()},th);await p.waitForTimeout(3500);
await p.evaluate(()=>{BM.p2=0;RCX=[[],[]];window.R0=AC.currentTime;bmPhase2();window.NT=BM.nt});await p.waitForTimeout(t*1000);
const o=await p.evaluate(()=>({r0:R0,nt:NT,dt:BM.dt,th:BM.th}));fs.writeFileSync('exp/mus/'+n+'.wav',wav(Buffer.from(await p.evaluate(()=>fin(2)),'base64'),sr,2));console.log(await p.evaluate(()=>[AC.state,AC.currentTime,AUD.M.gain.value,BM.out.gain.value,BM.on,BM.ps,state,BM.st,ORS.st,Math.max(...['x'].map(()=>0))].join(' ')));console.log(n,JSON.stringify(o));await p.evaluate(()=>bmStop(0));await p.waitForTimeout(4000)}
await b.close()})()
