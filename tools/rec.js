const {chromium}=require('/home/claude/.npm-global/lib/node_modules/playwright');const fs=require('fs');
const wav=(b,sr,ch)=>{const h=Buffer.alloc(44);h.write('RIFF',0);h.writeUInt32LE(36+b.length,4);h.write('WAVEfmt ',8);h.writeUInt32LE(16,16);h.writeUInt16LE(1,20);h.writeUInt16LE(ch,22);h.writeUInt32LE(sr,24);h.writeUInt32LE(sr*2*ch,28);h.writeUInt16LE(2*ch,32);h.writeUInt16LE(16,34);h.write('data',36);h.writeUInt32LE(b.length,40);return Buffer.concat([h,b])};
(async()=>{const b=await chromium.launch({args:['--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--autoplay-policy=no-user-gesture-required']});const p=await b.newPage({viewport:{width:320,height:200}});p.on('pageerror',e=>console.log('PE',e.message.slice(0,150)));await p.addInitScript(()=>{window.GLR_FORCE=1});await p.goto('file:///mnt/attach/outputs/ArberiaDeathmatch-Desktop/game/index.html');await p.waitForTimeout(4000);
await p.evaluate(()=>{newRun('')});await p.waitForTimeout(500);
await p.evaluate(()=>{fl=2;try{startFloor()}catch(e){};state='play';window.requestAnimationFrame=()=>0;initAudio();AC.resume();AUD.M.gain.value=1;AUD.S.gain.value=1;AUD.U.gain.value=1;
const sp=AC.createScriptProcessor(4096,2,2);window.RCX=null;sp.onaudioprocess=e=>{if(RCX){RCX[0].push(e.inputBuffer.getChannelData(0).slice());RCX[1].push(e.inputBuffer.getChannelData(1).slice())}};AUD.M.connect(sp);const z=AC.createGain();z.gain.value=0;sp.connect(z);AudioNode.prototype.connect.call(z,AUD.M);
window.fin=(ch)=>{const n=RCX[0].length*4096,o=new Int16Array(n*ch);RCX[0].forEach((a,i)=>{const bb=RCX[1][i];for(let j=0;j<4096;j++){if(ch==1)o[i*4096+j]=Math.max(-1,Math.min(1,(a[j]+bb[j])/2))*32767;else{o[(i*4096+j)*2]=Math.max(-1,Math.min(1,a[j]))*32767;o[(i*4096+j)*2+1]=Math.max(-1,Math.min(1,bb[j]))*32767}}});RCX=null;return B64q(o)};
window.B64q=a=>{const u=new Uint8Array(a.buffer);let s='';for(let i=0;i<u.length;i+=32768)s+=String.fromCharCode.apply(null,u.subarray(i,i+32768));return btoa(s)}});
const sr=await p.evaluate(()=>AC.sampleRate);console.log('rate',sr);
const L=await p.evaluate(()=>sndItems().map(i=>[i.cat,i.n]));
if(process.argv[2]!='mus')await p.evaluate(()=>{FMU.run=0;AUD.U.gain.value=0;setInterval(()=>{FMU.run=0;AUD.U.gain.value=0},20)});await p.waitForTimeout(3000);
const save=(fn,s,ch)=>fs.writeFileSync(fn,wav(Buffer.from(s,'base64'),sr,ch));
if(process.argv[2]!='mus')for(let i=0;i<L.length;i++){if(L[i][0]=='Music')continue;await p.evaluate(i=>{RCX=[[],[]];try{sndItems()[i].f()}catch(e){}},i);await p.waitForTimeout(/arrival|awakens|roar/.test(L[i][1])?2300:1250);save('exp/sfx/'+L[i][1].toLowerCase().replace(/[^a-z0-9]+/g,'_')+'.wav',await p.evaluate(()=>fin(1)),1)}
console.log('sounds done');if(process.argv[2]=='sfx')process.exit();
const M=[['knight',()=>{SNDT.on=1;SNDT.th=0;bmStart()},()=>bmStop(0),90],['veil',()=>{SNDT.on=1;SNDT.th=1;bmStart()},()=>bmStop(0),90],['shop',()=>{SNDT.on=1;SNDT.th=2;bmStart()},()=>bmStop(0),60],
['floor',()=>{SNDT.on=0;FMU.run=1;fmuWanted=()=>true;fmuInt=()=>{FMU.I=1};window.FI=setInterval(()=>{FMU.I=1;fmuTick()},60)},()=>{clearInterval(FI)},130]];
for(const[n,f,g,t]of M){await p.evaluate(f=>{RCX=[[],[]];(0,eval)('('+f+')()')},f.toString());await p.waitForTimeout(t*1000);save('exp/mus/'+n+'.wav',await p.evaluate(()=>fin(2)),2);await p.evaluate(g=>(0,eval)('('+g+')()'),g.toString());await p.waitForTimeout(2500);console.log(n)}
await b.close()})()
