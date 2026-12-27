// Frontier Town: 4 towns without the things that move, everything that happens in them, the race track, the people
const {chromium}=require('/home/claude/.npm-global/lib/node_modules/playwright');const fs=require('fs');const D='/home/claude/q3/exp3/';const crypto=require('crypto');
const b64=s=>Buffer.from(s,'base64');const SRC=fs.readFileSync('/home/claude/q3/export3.js','utf8');const a=SRC.indexOf('window.B64='),z=SRC.indexOf("});\nif(what=='maps')");const INIT=SRC.slice(a,z);
(async()=>{const b=await chromium.launch({args:['--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});const p=await b.newPage({viewport:{width:960,height:540}});p.on('pageerror',e=>console.log('PE',e.message.slice(0,150)));await p.addInitScript(()=>{window.GLR_FORCE=1;window.VXOFF=0});await p.goto('file:///mnt/attach/outputs/ArberiaDeathmatch-Desktop/game/index.html');await p.waitForTimeout(5000);
await p.evaluate(()=>{newRun('')});await p.evaluate(INIT+';0');
const mats=async m=>{m.tex=[];for(let i=0;i<m.mats;i++){const[n,s]=await p.evaluate(i=>matPng(i),i);const buf=b64(s),h=crypto.createHash('md5').update(buf).digest('hex').slice(0,10);if(!fs.existsSync(D+'tex/'+h+'.png'))fs.writeFileSync(D+'tex/'+h+'.png',buf);m.tex.push(h)}};
const F=+(process.env.F||4),V0=+(process.env.V0||0),NV=+(process.env.NV||4),XX=V0?'_'+V0:'';
for(let v=process.env.P?9:0;v<NV;v++){const m=await p.evaluate(([v,F])=>{DBGT='';NOIRFORCE=0;CIRCFORCE=0;let f=F,sd=0,c=0;for(let s=1;s<900;s++){seed=s*7919+13;if(floorKind(f)=='west'&&!noirRoll(f)&&!arPlan(f,0)&&c++==v){sd=seed;break}}seed=sd;fl=f;startFloor();state='play';const W=WEST;
 const DY=new Set([3013,3015,3025,3026,3027,3033,3034,3035,3039]);window.KEEPP=PRP;const w={k:[]};const deg=y=>-(y||0)*180/Math.PI;
 const pm=q=>w.k.push({t:'p'+(q.m-3000),x:q.x,y:q.y,yaw:q.yaw||0});PRP.filter(q=>q.m==3013||q.m==3015||q.m==3039||(q.m>=3025&&q.m<=3027)).forEach(pm);
 w.traps=W.traps.map(t=>({x:t.x,y:t.y,k:t.k,dir:t.dir,dx:t.dyn.x,dy:t.dyn.y,dw:t.dyn.yaw||0,w:(t.wire||t.plate).yaw||0}));
 w.town=W.town;w.out={x:W.outlaw.x,y:W.outlaw.y,name:W.out.name,rw:W.out.reward,door:W.outRoom.door};w.pac=W.pac.map(e=>({x:e.x,y:e.y,fa:e.fa||0,g:e.grp,n:e.name,sit:e.sit|0,r:e.jack?3:e.darts?4:e.rider?5:e.piano?1:e.name=='Bartender'?2:e.grp=='smith'?6:e.grp=='store'?7:0,gun:e.gun}));
 const s=W.saloon;w.sal=[s.ix0,s.iy0,s.ix1+1,s.iy1+1];const g_=W.smith;w.smi=[g_.ix0,g_.iy0,g_.ix1+1,g_.iy1+1];const st=W.rooms.store;w.sto=[st.ix0,st.iy0,st.ix1+1,st.iy1+1];w.smithC=W.smithC;w.storeC=W.storeC;w.ledC=W.ledC;w.poster=W.poster;w.roul={x:W.roul.x,y:W.roul.y};w.dboard=W.dboard;w.lane=W.SY0+2.5;w.vy=W.vault.y;w.bank=[W.vault.b.ix0,W.vault.b.iy0,W.vault.b.ix1+1,W.vault.b.iy1+1];w.jackb=[s.bar.x-.45,s.iy0+1.2];
 for(const q of PRP)if(DY.has(q.m)&&q.m!=3015&&q.m<3033){blk[q.cell]=0;try{g3dFreeCell(q.cell)}catch(e){window.__fe=e.message}}else if(q.m==3039)blk[q.cell]=0;PRP=PRP.filter(q=>!DY.has(q.m));const O=dumpMap();O.w=w;O.fl=fl;O.seed=seed;PRP=KEEPP;return O},[v,F]);
 m.key='west';m.v=V0+v;await mats(m);for(const e of m.E)if(m.w.pac.some(q=>Math.hypot(q.x-e.x,q.y-e.y)<.05)||Math.hypot(m.w.out.x-e.x,m.w.out.y-e.y)<.05)e.peace=1;
 fs.writeFileSync(D+`map_west_${V0+v}.json`,JSON.stringify(m));console.log('west',v,m.nf,'pac',m.w.pac.length,'hostile',m.E.filter(e=>!e.peace).length,m.w.out.name);
 if(v==0){const r=await p.evaluate(()=>{try{raceCellIn();P.x=5;P.y=5;const q=PRP;const O=dumpMap();O.bales=WEST.rq.bales;O.L=WEST.rq.L;O.s0=WEST.rq.s0;return O}catch(e){return{err:e.stack}}});if(r.err)console.log(r.err);else{r.key='race';r.v=0;r.fl=F;await mats(r);r.E=[];fs.writeFileSync(D+'interior_race'+XX+'.json',JSON.stringify(r));console.log('race',r.nf,r.nB,r.L,JSON.stringify(r.bales))}
}}
await p.reload();await p.waitForTimeout(5000);await p.evaluate(()=>{newRun('')});if(process.env.NOP){await b.close();return}await p.evaluate(F=>{DBGT='';NOIRFORCE=0;CIRCFORCE=0;for(let s=1;s<900;s++){seed=s*7919+13;if(floorKind(F)=='west'&&!noirRoll(F)&&!arPlan(F,0))break}fl=F;startFloor();state='play'},F);
  p.on('framenavigated',f=>console.log('NAV',f.url()));
  const n=await p.evaluate(()=>{HSC.on=true;HSC.L=1;HSC.bud=-999;const W=WEST;window.LP=W.pac.map(e=>({n:e.name,sit:e.sit|0,sp:(e.frS||e.fr).spec,sp2:e.sit?e.fr.spec:0,r:e.rider|0}));LP.push({n:'outlaw',sit:0,sp:W.outlaw.fr.spec,sp2:0});
   for(let i=0;i<3;i++){const d=westDeputy(20,24);LP.push({n:'deputy',sit:0,sp:d.fr.spec,sp2:0})}for(const q of LP){for(const s of[q.sp,q.sp2])if(s){delete s.ng;s.gm=null;s.m3=null;s.c={}}}
   window.F1=F=>F.map(f=>({p:f.p.map(v=>v.map(x=>+x.toFixed(4))),n:f.n||null,c:f.c.map(x=>Math.max(0,Math.min(255,Math.round(x)))),e:f.e?1:0}));return LP.length});
  const c={people:[],m:{}};for(let i=0;i<n;i++){c.people.push(await p.evaluate(i=>{const q=LP[i],mk=(sp,ph)=>hmMeshOf(sp,hmGeo(sp,ph,0));const o={n:q.n,sit:q.sit,fr:[0,1,2,3].map(k=>F1(mk(q.sp,k)))};if(q.sp2)o.sf=[0,1,2,3].map(k=>F1(mk(q.sp2,k)));return o},i))}
  console.log('people',n);
  Object.assign(c.m,await p.evaluate(()=>{const M=westMov(),cl=F1;const o={wcoach:cl(M.coach),whorse:cl(M.horse),wwheel:cl(M.wheel),wrh:[M.rh0,M.rh1,M.rh2,M.rh3].map(cl),wrhv:[M.rhv0,M.rhv1,M.rhv2,M.rhv3].map(cl),wtw:twFrames().tw.map(cl),wtwf:twFrames().twf.map(cl)};
   for(const m of[13,14,15,25,26,27,28,33,34,35,39])o['w'+m]=cl((q=>Array.isArray(q)?q:q.F)(propMeshOf(3000+m)));return o}));console.log('props');
  Object.assign(c.m,await p.evaluate(()=>{const o={wball:F1(roulBall())};RCHIPS.forEach((v,i)=>{o['wchip'+i]=F1(roulStack(i,1))});return o}));
  c.pm=await p.evaluate(()=>{const w=westPeacemaker();const M2=vmBuild({k:w.k||'Hand cannon',hue:w.hue,m:0,pm:1});return[0,1].map(h=>F1(M2.F.filter(f=>f.p&&f.p.length>2&&(h?f.hm:!f.hm))))});
fs.writeFileSync(D+'west_people'+XX+'.json',JSON.stringify(c));console.log(c.people.map(q=>q.n+':'+q.fr.map(f=>f.length)+(q.sf?'/'+q.sf.map(f=>f&&f.length):'')).join(' | '),Object.keys(c.m).map(k=>k+':'+(Array.isArray(c.m[k][0])?c.m[k].map(x=>x.length):c.m[k].length)).join(' '),'pm',c.pm.map(x=>x.length))
await b.close()})();
