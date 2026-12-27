// the piano player's four hand positions
const {chromium}=require('/home/claude/.npm-global/lib/node_modules/playwright');const fs=require('fs');
const SRC=fs.readFileSync('/home/claude/q3/export3.js','utf8');const INIT=SRC.slice(SRC.indexOf('window.B64='),SRC.indexOf("});\nif(what=='maps')"));
(async()=>{const b=await chromium.launch({args:['--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});const p=await b.newPage({viewport:{width:960,height:540}});p.on('pageerror',e=>console.log('PE',e.message.slice(0,150)));await p.addInitScript(()=>{window.GLR_FORCE=1});await p.goto('file:///mnt/attach/outputs/ArberiaDeathmatch-Desktop/game/index.html');await p.waitForTimeout(5000);await p.evaluate(()=>{newRun('')});await p.evaluate(INIT+';0');
const M=JSON.parse(fs.readFileSync('exp3/meshes_west.json'));
for(const[F,k]of[[4,'wsit_7'],[28,'wasit_7']]){await p.evaluate(()=>{newRun('')});const r=await p.evaluate(F=>{DBGT='';NOIRFORCE=0;CIRCFORCE=0;for(let s=1;s<900;s++){seed=s*7919+13;if(floorKind(F)=='west'&&!noirRoll(F)&&!arPlan(F,0))break}fl=F;startFloor();state='play';window.requestAnimationFrame=()=>0;HSC.on=true;HSC.L=0;HSC.bud=-999;const sp=WEST.pianist.fr.spec;delete sp.ng;sp.gm=null;sp.m3=null;sp.c={};
 window.F1=F=>F.map(f=>({p:f.p.map(v=>v.map(x=>+x.toFixed(4))),n:f.n||null,c:f.c.map(x=>Math.max(0,Math.min(255,Math.round(x)))),e:f.e?1:0}));window.PNF=[1000,1100,1200,1300].map(e=>F1(hmMeshOf(sp,hmGeo(sp,0,e))));return PNF.map(f=>f.length)},F);console.log(k,r,M[k][0].length);if(new Set(r).size>1)continue;
 const o=[];for(let i=0;i<4;i++)o.push(JSON.parse(await p.evaluate(i=>JSON.stringify(PNF[i]),i)));M[k]=o}
fs.writeFileSync('exp3/meshes_west.json',JSON.stringify(M));await b.close()})()
