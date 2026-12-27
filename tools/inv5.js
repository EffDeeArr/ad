const {chromium}=require('/home/claude/.npm-global/lib/node_modules/playwright');
(async()=>{const b=await chromium.launch({args:['--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});const p=await b.newPage({viewport:{width:960,height:540}});await p.addInitScript(()=>{window.GLR_FORCE=1});await p.goto('file:///mnt/attach/outputs/ArberiaDeathmatch-Desktop/game/index.html');await p.waitForTimeout(5000);
console.log(await p.evaluate(()=>{const o=[];const J=(x,n=400)=>{try{return JSON.stringify(x,(k,v)=>ArrayBuffer.isView(v)?v.constructor.name+v.length:v).slice(0,n)}catch(e){return String(e)}};newRun('');
const T=(n,f,setup)=>{try{NOIRFORCE=0;CIRCFORCE=0;seed=4242;fl=f;setup&&setup();startFloor();DBGT='';try{ltBuild()}catch(e){}o.push(`${n} f${fl} TH ${TH&&TH.n} N${N} SW ${!!SW} g3d ${SW&&SW.g3d} faces ${SW&&SW.nFace} brushes ${SW&&SW.nB} LT ${LT.length} ${J(LT[0],150)} E ${E.map(e=>e.name).slice(0,4)} boss ${E.filter(e=>e.boss).map(e=>[e.name,Object.keys(e).filter(k=>['kn','al','pa','rb','fx','mb','owm'].includes(k)),e.hp|0])} ex ${J(ex,60)} CH ${CH.length} PRP ${PRP.length}`)}catch(e){o.push(n+' ERR '+e.message)}};
for(let t=0;t<6;t++)T('t'+t,3,()=>{const k='t'+t;for(let s=1;s<400;s++){seed=s*7919;if(floorKind(3)==k)break}});
T('mine',4,()=>{for(let s=1;s<400;s++){seed=s*7919;if(floorKind(4)=='mine')break}});T('noir',3,()=>{NOIRFORCE=3});T('circus',3,()=>{CIRCFORCE=3});for(const f of[5,10,15,20,25,30])T('s'+f,f);
for(let f=6;f<15;f++){let hit=0;for(let s=1;s<60;s++){seed=1000+s*7919;if(f%5&&arPlan(f,0)){hit=1;break}}if(hit){const sd=seed;T('arena',f,()=>{seed=sd});break}}
let m=propMeshOf(0);o.push('propMeshOf0 '+(Array.isArray(m)?m.length+J(m[0],400):Object.keys(m||{})+J(m,300)));
o.push('KN '+(()=>{try{const F=hmMeshOf(knFrames().spec,hmGeo(knFrames().spec,0,0));let y0=1e9,y1=-1e9;for(const f of F)for(const q of f.p){y0=Math.min(y0,q[1]);y1=Math.max(y1,q[1])}return F.length+' '+y0+' '+y1}catch(e){return e.message}})());
o.push('GSFX '+(()=>{try{return Object.keys(window).filter(k=>/gsfx|GSFX/i.test(k)).map(k=>k+':'+(typeof window[k]=='object'?Object.keys(window[k]).length+' '+Object.keys(window[k]).slice(0,60):typeof window[k]))}catch(e){return e}})());
o.push('sky fns '+Object.getOwnPropertyNames(window).filter(k=>/sky/i.test(k)));o.push('hud fonts '+getComputedStyle(document.body).fontFamily);
o.push('zones '+String(window.lzn||'')+' S '+Object.keys(S));
return o.join('\n')}));await b.close()})();
