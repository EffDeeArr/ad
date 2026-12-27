const {chromium}=require('/home/claude/.npm-global/lib/node_modules/playwright');const fs=require('fs');
(async()=>{const b=await chromium.launch({args:['--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});const p=await b.newPage({viewport:{width:960,height:540}});p.on('pageerror',e=>console.log('PE',e.message.slice(0,150)));await p.addInitScript(()=>{window.GLR_FORCE=1});await p.goto('file:///mnt/attach/outputs/ArberiaDeathmatch-Desktop/game/index.html');await p.waitForTimeout(4000);
const M=await p.evaluate(()=>{const o={};const cl=F=>F.filter(f=>f&&f.p&&f.p.length>2).map(f=>({p:f.p.map(v=>v.map(x=>+x.toFixed(4))),n:f.n||null,c:f.c.map(x=>Math.round(x)),e:f.e?1:0,d:f.bl||0}));const put=(k,F)=>{o[k]=cl(F)};
newRun('');seed=2*7919+13;let c=0;for(let s=1;s<900;s++){seed=s*7919+13;fl=4;if(floorKind(4)=='t0'&&!noirRoll(4)&&!arPlan(4,0)){startFloor();if(KD)break}}
['red','blue','yellow'].forEach((col,i)=>{KD.col=col;KD.mesh={};KZ={mesh:{},it:[],type:'plates'};put('door'+i,kdDoorMesh());put('key'+i,kdKeyMesh());for(const l of[0,1]){put('plate'+i+l,kzPlateMesh(l));put('race'+i+l,kzRaceMesh(l));put('weight'+i+l,kzWeightMesh(l));put('cry'+i+l,kzCrystalMesh(l));put('lever'+i+l,kzLeverMesh(l))}if(!i)put('cage',kzCageMesh())});
KZ_ORDC.forEach((q,i)=>{for(const l of[0,1])put('ord'+i+l,kzCrystalMesh(l,q))});
RZ={mesh:{}};const P2=rzParts();P2.forEach((q,i)=>{put('wreck'+i,q.F)});o._wreck=P2.map(q=>[...q.o,q.h]);put('dyn',rzDynMesh());
const CM=crMesh();o._crk=Object.keys(CM);for(const k in CM)if(Array.isArray(CM[k])&&CM[k][0]&&CM[k][0].p)put('cr_'+k,CM[k]);
for(const w of[7.5,7,6.5])for(const h of[7.5,7,6.5])for(const br of[0,1])put('slab'+w*10+'x'+h*10+(br?'b':''),arSlabMesh({x0:0,x1:w,y0:0,y1:h},br));arMeshes().forEach((m,i)=>put('rub'+i,m));
{const F=[],B=(...a)=>F.push(...vmBox(...a));B(0,-.12,0,1.5,.24,1.5,owBC(AR_SLAB,1.12));B(0,-.32,0,1.2,.18,1.2,owBC(AR_SLAB,1));B(0,-.48,0,1.02,.16,1.02,owBC(AR_SLAB,.9));put('cap',F)}
return o});fs.writeFileSync('exp3/meshes.json',JSON.stringify(M));console.log(Object.keys(M).length,M._crk);
// the dungeon shop as the game shows it
await p.evaluate(()=>{let ok=0;for(let s=1;s<900&&!ok;s++){seed=s*7919+13;fl=4;if(floorKind(4)=='t0'&&!noirRoll(4)&&!arPlan(4,0)){startFloor();if(DSH)ok=1}}E=[];state='play';const D=DSH,dx=D.t.x-D.k.x,dy=D.t.y-D.k.y;P.x=D.t.x+dx*1.6;P.y=D.t.y+dy*1.6;P.a=Math.atan2(-dy,-dx);P.pt=-.1;P.inv=1e9;ov.style.display='none';for(let i=0;i<4;i++){update(1/60);render()}});await p.waitForTimeout(800);await p.screenshot({path:'/tmp/dsh.png'});await b.close()})()
