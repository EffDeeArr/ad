/* ===== Open World 0.9.377: six zones, each ruled by a lord with its own 3D body, its own way of fighting and its own prize; churches, caves and outlaw camps =====
   Loaded after openworld.js. World generation calls owGenX (zones, lairs, churches, caves, camps) and owGenX2 (their monsters); the rest hooks the open world's
   functions (wrapped below) and index.html (owBossAI from aiRun, e.owm bodies are not drawn as sprites, e.owinv shrugs off hits, prop meshes 6000+ are owMeshes). */
let OWBA=null,OWHZ=[],OWCAVE=null,OWCAVET=null;
const OWBK={
 thorn:{nm:'The Thornwarden',sub:'Lord of the deep wood',act:'LEAVE BREAD AT THE HOLLOW STUMP',zn:['The Tangle Country','Hartshorn Wood','The Old Growth','Kessler\'s Wood'],fl:16,
  lore:'They say the Thornwarden sleeps under a hollow stump in {Z}, {D}. Lay bread on the stump and it wakes. The ones who tried say: hit it, then run.'},
 wyrm:{nm:'The Dune Wyrm',sub:'It swims under the sand',act:'STRIKE THE BONE GONG',zn:['The Dry Sea','Saltpan Country','The Long Scald','The Jornada'],fl:2,
  lore:'Out in {Z}, {D}, there is a gong hung in an old ribcage. Strike it and the Dune Wyrm comes up under you. Keep moving.'},
 colossus:{nm:'The Frost Colossus',sub:'The mountain that walks',act:'BREAK THE FROZEN SEAL',zn:['The Shoulders','Cold Teeth Range','The White Notch','The High Lonesome'],fl:18,
  lore:'Something huge is sealed in ice up in {Z}, {D}. Break the seal and it throws mountains at you. Jump its quakes.'},
 bog:{nm:'The Bog Mother',sub:'Old, wet and always hungry',act:'SHAKE THE BONE RATTLE',zn:['Thibodeaux Bottoms','The Drowned Parish','Gar Slough Country'],fl:21,
  lore:'In {Z}, {D}, a rattle of bones hangs on a totem. Shake it and the Bog Mother leaps. Do not stand where her shadow falls.'},
 scarecrow:{nm:'The Straw King',sub:'Keeper of the last harvest',act:'WAKE THE SCARECROW',zn:['Section Country','The Long Furrow','Poor Farm Plains'],fl:19,
  lore:'Farmers in {Z}, {D}, will not go near the scarecrow in the stone ring. It walks between its posts, and the crows come with it.'},
 cinder:{nm:'The Cinder Lord',sub:'Ruler of the Blight',act:'TOUCH THE BLACK SPIRE',zn:['The Scald','Slag Country','The Burnt Parish'],fl:22,
  lore:'Past the Black Citadel in {Z}, {D}, a black spire stands in a ring of ash. Touch it and the sky starts falling.'}};
const OWBKS=['thorn','wyrm','colossus','bog','scarecrow','cinder'];
const OWBAFF={thorn:{forest:1,pine:.45,swamp:.25},wyrm:{canyon:1,mesa:1,flats:1,bone:1,grave:1,savanna:.5},colossus:{mount:1,snow:1.1,pine:.5},bog:{swamp:1.6,forest:.3,fields:.15},scarecrow:{fields:1,savanna:.7},cinder:{blight:3}};
/* ---------------- props of the new places (prop ids 6000+) ---------------- */
let OWMSH=null;
function owMeshes(){if(OWMSH)return OWMSH;const B=(...a)=>vmBox(...a),C=(...a)=>vmCyl(...a),M=[];
 const STN=[128,124,118],STD=[96,92,88],MOS=[70,110,56],BRK=[92,64,42],BRD=[66,46,30],CAN=[214,198,160],CAD=[170,150,110],GLD=[220,180,70];
 /* 0 standing stone */M.push([...B(0,.75,0,.5,1.5,.34,STN,{rz:.05}),...B(0,1.5,0,.44,.12,.3,STD,{rz:.05}),...B(.12,.2,.17,.2,.3,.02,MOS)]);
 /* 1 altar stone */M.push([...B(0,.3,0,1.1,.6,.7,STD),...B(0,.64,0,1.25,.08,.82,STN),...B(0,.3,.36,.6,.3,.02,[70,66,62])]);
 /* 2 the hollow stump: wide, split, roots, moss, pale glowing caps */{const m=[];m.push(...C(0,0,0,.62,.95,BRK,{ax:'y',n:9,r2:.52}),...C(0,.95,0,.4,.04,[34,24,18],{ax:'y',n:9}));
  for(let i=0;i<6;i++){const a=i*1.047+.3;m.push(...B(Math.cos(a)*.62,.12,Math.sin(a)*.62,.5,.2,.18,BRD,{ry:-a}))}for(let i=0;i<5;i++){const a=i*1.26;m.push(...B(Math.cos(a)*.5,.98,Math.sin(a)*.5,.16,.14+i%2*.12,.1,BRK,{ry:-a}))}
  m.push(...B(.3,.55,.42,.3,.4,.06,MOS),...B(-.35,.7,.3,.22,.3,.06,MOS));for(let i=0;i<4;i++)m.push(...C(-.4+i*.25,.3+i*.12,.5,.07,.04,[190,240,210],{ax:'y',n:6,e:1}));M.push(m)}
 /* 3 pew (faces +z) */M.push([...B(0,.24,0,.92,.06,.34,BRK),...B(0,.5,-.16,.92,.5,.05,BRK),...B(-.44,.25,0,.05,.5,.36,BRD),...B(.44,.25,0,.05,.5,.36,BRD)]);
 /* 4 tent */{const m=[];const s=.8,h=.95;m.push({p:[[-s,0,-.7],[-s,0,.7],[0,h,.7],[0,h,-.7]],n:[-.76,.65,0],c:CAN},{p:[[s,0,.7],[s,0,-.7],[0,h,-.7],[0,h,.7]],n:[.76,.65,0],c:CAD},{p:[[-s,0,-.7],[0,h,-.7],[s,0,-.7]],n:[0,0,-1],c:CAD});
  m.push({p:[[s,0,.7],[0,h,.7],[0,0,.7]],n:[0,0,1],c:CAN},{p:[[0,0,.7],[0,h,.7],[-s*.5,0,.95]],n:[-.5,0,.8],c:[150,130,96]},...C(0,0,.74,.03,1,[90,64,40],{ax:'y',n:5}));M.push(m)}
 /* 5 campfire */{const m=[];for(let i=0;i<8;i++){const a=i*.785;m.push(...B(Math.cos(a)*.34,.06,Math.sin(a)*.34,.14,.12,.12,[110,104,96],{ry:a}))}m.push(...B(0,.08,0,.5,.07,.08,BRD,{ry:.5}),...B(0,.1,0,.5,.07,.08,BRD,{ry:-.7}));
  m.push(...C(0,.08,0,.18,.42,[255,150,40],{ax:'y',n:5,r2:0,e:1}),...C(.06,.08,.04,.1,.28,[255,230,120],{ax:'y',n:5,r2:0,e:1}));M.push(m)}
 /* 6 the bone gong: a ribcage arch with a bronze gong hung in it */{const m=[],BN=[226,214,184];for(let i=0;i<5;i++){const z=-.5+i*.25;for(const sx of[-1,1])m.push(...B(sx*.55,.8,z,.09,1.7,.09,BN,{rz:-sx*.28}))}
  m.push(...B(0,1.62,0,.12,.12,1.3,BN),...C(0,.95,-.03,.48,.06,[176,128,54],{n:14}),...C(0,.95,.03,.18,.02,[230,190,90],{n:10}),...B(0,1.45,0,.03,.5,.03,[60,50,40]),...B(.9,.5,.2,.07,1,.07,BRK,{rz:-.4}),...B(1.15,.95,.2,.2,.24,.2,[90,70,50],{rz:-.4}));M.push(m)}
 /* 7 crystal cluster (glows) */{const m=[];for(let i=0;i<5;i++){const a=i*1.26,r=i?.16:0;m.push(...C(Math.cos(a)*r,0,Math.sin(a)*r,.09+(i?0:.04),.45+(i?0:.35),[120,230,255],{ax:'y',n:5,r2:.01,e:1,rx:i?Math.cos(a)*.3:0,rz:i?-Math.sin(a)*.3:0}))}M.push(m)}
 /* 8 scarecrow post (the Straw King's posts and the one he sleeps in) */{const m=[];m.push(...B(0,1.2,0,.12,2.4,.12,BRD),...B(0,1.85,0,1.4,.1,.1,BRD),...B(0,1.4,0,.5,.8,.24,[96,70,52]),...B(0,2.2,0,.34,.36,.32,[200,170,110]));
  for(const sx of[-1,1])m.push(...B(sx*.66,1.78,0,.14,.2,.14,[210,180,80]));m.push(...C(0,2.38,0,.38,.03,[70,50,36],{ax:'y',n:10}),...C(0,2.4,0,.2,.2,[70,50,36],{ax:'y',n:8,r2:.16}));M.push(m)}
 /* 9 bog totem with a rattle of bones */{const m=[];m.push(...B(0,1,0,.14,2,.14,[70,56,40]),...B(0,1.9,0,.5,.1,.1,[70,56,40]));for(let i=0;i<5;i++)m.push(...B(-.2+i*.1,1.65-(i%2)*.1,0,.05,.3,.05,[230,220,196]));m.push(...B(0,2.15,0,.26,.26,.24,[220,212,190]),...B(0,2.15,.13,.18,.05,.02,[30,26,22]));M.push(m)}
 /* 10 black spire with glowing cracks */{const m=[];m.push(...C(0,0,0,.55,3.4,[26,22,26],{ax:'y',n:5,r2:.04}));for(let i=0;i<4;i++)m.push(...B(Math.cos(i*1.57)*.36,.6+i*.6,Math.sin(i*1.57)*.36,.05,.5,.05,[255,90,30],{e:1,ry:i}));M.push(m)}
 /* 11 frozen seal: a block of blue ice with a dark shape inside */{const m=[];m.push(...B(0,.8,0,1.3,1.6,1.1,[150,210,240]),...B(0,.9,0,.7,1.1,.5,[60,80,110]),...B(0,1.7,0,1.1,.1,.9,[230,248,255]));for(let i=0;i<4;i++)m.push(...C((i-1.5)*.4,1.6,0,.12,.5,[200,240,255],{ax:'y',n:5,r2:0}));M.push(m)}
 /* 12 signpost with a carved board */M.push([...B(0,.7,0,.1,1.4,.1,BRD),...B(0,1.15,.06,.8,.4,.05,[150,110,70]),...B(0,1.2,.09,.6,.04,.01,[60,40,24]),...B(0,1.08,.09,.5,.04,.01,[60,40,24])]);
 /* 13 church altar: a cloth-covered table, candles that glow */{const m=[];m.push(...B(0,.4,0,1.3,.8,.6,[200,196,186]),...B(0,.81,0,1.36,.04,.66,[236,232,220]),...B(0,.5,.31,.4,.5,.02,[150,40,40]));
  for(const sx of[-.5,-.2,.2,.5])m.push(...C(sx,.83,0,.03,.18,[240,236,220],{ax:'y',n:6}),...C(sx,1.01,0,.02,.05,[255,210,110],{ax:'y',n:4,e:1}));M.push(m)}
 /* 14 barrel */M.push([...C(0,0,0,.28,.8,[120,80,48],{ax:'y',n:10}),...C(0,.12,0,.29,.04,[70,70,76],{ax:'y',n:10}),...C(0,.64,0,.29,.04,[70,70,76],{ax:'y',n:10})]);
 /* 15 crate */M.push([...B(0,.3,0,.6,.6,.6,[150,110,70]),...B(0,.3,.305,.6,.08,.01,[110,80,50]),...B(.305,.3,0,.01,.08,.6,[110,80,50])]);
 /* 16 cave mushroom cluster (glows) */{const m=[];for(let i=0;i<4;i++){const a=i*1.6,r=i?.2:0,x=Math.cos(a)*r,z=Math.sin(a)*r,h=.2+(i%2)*.15;m.push(...C(x,0,z,.03,h,[220,220,200],{ax:'y',n:5}),...C(x,h,z,.12,.06,[120,255,180],{ax:'y',n:7,r2:.03,e:1}))}M.push(m)}
 /* 17 a peddler's cart: a box bed on two wheels, a canvas awning */{const m=[];m.push(...B(0,.45,0,1.3,.12,.8,BRK),...B(0,.58,.38,1.3,.16,.04,BRD),...B(0,.58,-.38,1.3,.16,.04,BRD));for(const s of[-1,1])m.push(...C(s*.55,.3,-.46,.3,.05,[70,50,36],{n:10}),...C(s*.55,.3,-.48,.06,.08,[50,40,30],{n:6}));
  for(const s of[-.6,.6])m.push(...B(s,.95,.3,.05,1,.05,BRD));m.push(...B(0,1.45,.2,1.5,.04,.7,[200,60,60]),...B(0,1.47,.2,1.5,.02,.24,[240,230,210]),...B(-.85,.4,0,.5,.05,.05,BRD));M.push(m)}
 /* 18 telegraph pole: a tall post, a crossbar, glass insulators */M.push([...B(0,1.5,0,.13,3,.13,[110,82,56]),...B(0,2.75,0,.9,.08,.1,[96,70,48]),...C(-.35,2.79,0,.035,.08,[120,190,170],{ax:'y',n:5}),...C(.35,2.79,0,.035,.08,[120,190,170],{ax:'y',n:5}),...C(0,2.79,0,.035,.08,[120,190,170],{ax:'y',n:5})]);
 return OWMSH=M}
/* ---------------- textures ---------------- */
function owGeoTex(k){const C=owTexBase(),M=C.m,memo=(key,f)=>M[key]||(M[key]=f());
 if(k=='church')return memo('church',()=>mkT(g=>{g.fillStyle='#9c968c';g.fillRect(0,0,64,64);const r=wRng(17);for(let y=0;y<64;y+=8)for(let x=(y/8&1)*8;x<64;x+=16){const c=150+r()*30|0;g.fillStyle=`rgb(${c},${c-4},${c-12})`;g.fillRect(x+1,y+1,14,6)}
  g.fillStyle='#3a3048';g.beginPath();g.moveTo(22,58);g.lineTo(22,24);g.arc(32,24,10,Math.PI,0);g.lineTo(42,58);g.closePath();g.fill();
  const cs=['#c83a3a','#3a6ad0','#e0b040','#3aa060'];for(let i=0;i<12;i++){g.fillStyle=cs[i%4];g.fillRect(24+(i%3)*6,26+((i/3)|0)*8,5,7)}g.strokeStyle='#2a2030';g.lineWidth=2;g.beginPath();g.moveTo(32,16);g.lineTo(32,58);g.moveTo(22,40);g.lineTo(42,40);g.stroke()}));
 if(k=='cstone')return memo('cstone',()=>mkT(g=>{g.fillStyle='#9c968c';g.fillRect(0,0,64,64);const r=wRng(19);for(let y=0;y<64;y+=8)for(let x=(y/8&1)*8;x<64;x+=16){const c=148+r()*32|0;g.fillStyle=`rgb(${c},${c-4},${c-12})`;g.fillRect(x+1,y+1,14,6)}g.fillStyle='rgba(60,90,50,.25)';for(let i=0;i<10;i++)g.fillRect(r()*64,r()*64,2+r()*4,1+r()*2)}));
 if(k=='churchin')return memo('churchin',()=>mkT(g=>{g.fillStyle='#d8d0c0';g.fillRect(0,0,64,64);g.fillStyle='#b8ae9a';g.fillRect(0,54,64,10);g.fillStyle='#5a3a2a';g.fillRect(0,52,64,3);
  g.fillStyle='#ffe8a0';g.beginPath();g.moveTo(24,46);g.lineTo(24,22);g.arc(32,22,8,Math.PI,0);g.lineTo(40,46);g.closePath();g.fill();g.fillStyle='rgba(200,80,80,.5)';g.fillRect(26,24,12,8);g.fillStyle='rgba(80,110,220,.5)';g.fillRect(26,34,12,10)}));
 if(k=='slate')return memo('slate',()=>mkT(g=>{g.fillStyle='#3a3a46';g.fillRect(0,0,64,64);const r=wRng(5);for(let y=0;y<64;y+=8)for(let x=(y/8&1)*6;x<64;x+=12){const c=58+r()*22|0;g.fillStyle=`rgb(${c},${c},${c+10})`;g.fillRect(x,y,11,7)}}));
 if(k=='cave')return memo('cave',()=>mkT(g=>{g.fillStyle='#3a3634';g.fillRect(0,0,64,64);const r=wRng(37);for(let i=0;i<30;i++){const c=50+r()*30|0;g.fillStyle=`rgb(${c},${c-3},${c-6})`;g.beginPath();g.ellipse(r()*64,r()*64,3+r()*8,2+r()*5,r()*3,0,7);g.fill()}
  g.fillStyle='rgba(120,230,200,.25)';for(let i=0;i<6;i++)g.fillRect(r()*64,r()*64,1.5,1.5)}));
 return null}
{const _tx=owTexOf;owTexOf=function(d){if(d&&d.k=='church'){const a=owGeoTex('church'),u=owGeoTex('cstone'),b=owGeoTex('churchin');return[u,u,b,a]}if(d&&d.k=='caverock'){const a=owGeoTex('cave');return[a,a,a]}return _tx(d)}}
/* ---------------- world generation ---------------- */
function owGenX(G,F){const{open,wall,tid,prop,wp,trail,r,ri_,pk_,bioAt,rgAt,at,MESA,ROCK,SROCK}=F,n=G.n,ct=G.ct;
 G.flats=G.flats||[];G.keep=G.keep||new Set();G.nogo=G.nogo||[];G.geo=[];G.altars=[];G.clamps=[];G.xch=[];G.xsp=[];G.lairs=[];G.churches=[];G.caves=[];G.camps=[];G.cave=new Set();
 const om=(x,y,m,o)=>prop(x,y,6000+m,o);
 const freeAt=(x,y,d)=>x>40&&y>40&&x<n-40&&y<n-40&&!G.towns.some(T=>x>T.x0-d&&x<T.x1+d&&y>T.y0-d&&y<T.y1+d)&&!G.ents.some(U=>Math.hypot(U.cx-x,U.cy-y)<d)&&!G.nogo.some(o=>Math.hypot(o[0]-x,o[1]-y)<o[2]+d*.7);
 const toRoad=(x,y,k)=>{let best=null;for(let rad=4;rad<240&&!best;rad+=3)for(let q=0;q<rad*4&&!best;q++){const a=q/(rad*4)*6.2832,X=Math.round(x+Math.cos(a)*rad),Y=Math.round(y+Math.sin(a)*rad);if(X<3||Y<3||X>=n-3||Y>=n-3)continue;const i=at(X,Y);if((ct[i]==1||ct[i]==23)&&!G.g[i])best=[X,Y]}if(best)trail(x,y,best[0],best[1],k)};
 /* ---- the six zones: six far-apart regions seed them; every region joins the nearest seed ---- */
 const RG=G.regs,seeds=[Math.floor(r()*RG.length)];
 while(seeds.length<6){let b=-1,bd=-1;RG.forEach((R_,k)=>{if(seeds.includes(k))return;const d=Math.min(...seeds.map(s=>Math.hypot(RG[s].x-R_.x,RG[s].y-R_.y)))+r()*30;if(d>bd){bd=d;b=k}});seeds.push(b)}
 const nr=G.nr||r;G.zones=seeds.map((s,z)=>({id:z,x:RG[s].x,y:RG[s].y,regs:[]}));RG.forEach((R_,k)=>{let b=0,bd=1e18;G.zones.forEach((Z,z)=>{const d=(Z.x-R_.x)**2+(Z.y-R_.y)**2;if(d<bd){bd=d;b=z}});R_.z=b;G.zones[b].regs.push(k)});
 for(const Z of G.zones){let sx=0,sy=0;for(const k of Z.regs){sx+=RG[k].x;sy+=RG[k].y}Z.cx=sx/Z.regs.length;Z.cy=sy/Z.regs.length}
 /* which lord rules which zone: the Blight's zone gets the Cinder Lord, the most wooded the Thornwarden, the rest go where the land suits them best */
 const sc=(z,k)=>G.zones[z].regs.reduce((a,q)=>a+((OWBAFF[k]||{})[RG[q].bio]||0),0)/Math.max(1,G.zones[z].regs.length)+r()*.02,left=new Set([0,1,2,3,4,5]),asg={};
 {const bz=G.blight?RG[rgAt(G.blight.x|0,G.blight.y|0)].z:0;asg.cinder=bz;left.delete(bz)}
 {let b=-1,bv=-1;for(const z of left){const v=sc(z,'thorn');if(v>bv){bv=v;b=z}}asg.thorn=b;left.delete(b)}
 const rest=['wyrm','colossus','bog','scarecrow'];while(rest.length){let bk=null,bz=-1,bv=-1e9;for(const k of rest)for(const z of left){const v=sc(z,k);if(v>bv){bv=v;bk=k;bz=z}}asg[bk]=bz;left.delete(bz);rest.splice(rest.indexOf(bk),1)}
 for(const k of OWBKS){const Z=G.zones[asg[k]];Z.boss=k;Z.nm=(r(),OWBK[k].zn[Math.floor(nr()*OWBK[k].zn.length)])}
 /* ---- the lairs: a ring of standing stones in open ground, flat, a trail to the nearest road ---- */
 for(const Z of G.zones){const k=Z.boss,aff=OWBAFF[k];let best=null,bv=-1e9;
  for(let t=0;t<900;t++){const q=Z.regs[Math.floor(r()*Z.regs.length)],R_=RG[q],x=Math.round(R_.x+ri_(-50,50)),y=Math.round(R_.y+ri_(-50,50));if(x<50||y<50||x>=n-50||y>=n-50)continue;if(RG[rgAt(x,y)].z!==Z.id)continue;if(!freeAt(x,y,44))continue;
   const v=((aff[bioAt(x,y)]||0)*100)-Math.hypot(x-Z.cx,y-Z.cy)*.12+r()*8;if(v>bv){bv=v;best=[x,y]}}
  if(!best)for(let t=0;t<3000&&!best;t++){const x=ri_(60,n-60),y=ri_(60,n-60);if(RG[rgAt(x,y)].z===Z.id&&freeAt(x,y,24))best=[x,y]}
  if(!best)best=[Math.round(Z.cx),Math.round(Z.cy)];
  const[cx,cy]=best,RL=11.5,fc=OWBK[k].fl;
  for(let dy=-14;dy<=14;dy++)for(let dx=-14;dx<=14;dx++){const d=Math.hypot(dx,dy),x=cx+dx,y=cy+dy;if(d<=RL+.4){open(x,y,d<RL-1.5||r()<.6?fc:undefined);G.blk[at(x,y)]=0}else if(d<=14&&G.g[at(x,y)]&&r()<.5)open(x,y)}
  for(let i=0;i<14;i++){const a=i/14*6.2832+r()*.1,x=Math.round(cx+Math.cos(a)*12.6),y=Math.round(cy+Math.sin(a)*12.6);if(i%7==3)continue;open(x,y);om(x,y,0,{yaw:a,h:1.5,pr:.3})}
  const L={z:Z.id,k,x:cx+.5,y:cy+.5,r:RL,lvl:Math.min(16,G.lvlAt(cx,cy)+3)};
  if(k=='thorn'){om(cx,cy,2,{yaw:0,h:1,pr:.6});om(cx+3,cy+7,12,{yaw:-.4,h:1.4,pr:.15,nb:1});for(let i=0;i<6;i++){const a=i*1.05,x=Math.round(cx+Math.cos(a)*8),y=Math.round(cy+Math.sin(a)*8);prop(x,y,i%2?20:24,{yaw:a})}}
  if(k=='wyrm'){om(cx,cy,6,{yaw:0,h:1.7,pr:.6});for(let i=0;i<5;i++){const a=i*1.3+.4,x=Math.round(cx+Math.cos(a)*7),y=Math.round(cy+Math.sin(a)*7);wp(x,y,20,{yaw:a,h:.7,pr:.42})}}
  if(k=='colossus'){om(cx,cy,11,{yaw:0,h:1.7,pr:.7});for(let i=0;i<6;i++){const a=i*1.05+.5,x=Math.round(cx+Math.cos(a)*8),y=Math.round(cy+Math.sin(a)*8);om(x,y,7,{yaw:a,h:.8,pr:.2});G.clamps.push([x+.5,y+.5,0])}}
  if(k=='bog'){om(cx,cy,9,{yaw:0,h:2.2,pr:.2});for(let i=0;i<7;i++){const a=i*.9,x=Math.round(cx+Math.cos(a)*7.5),y=Math.round(cy+Math.sin(a)*7.5);prop(x,y,i%2?27:24,{yaw:a})}}
  if(k=='scarecrow'){om(cx,cy,8,{yaw:0,h:2.4,pr:.2,nb:1});L.posts=[];for(let i=0;i<4;i++){const a=i*1.5708+.785,x=Math.round(cx+Math.cos(a)*7.5),y=Math.round(cy+Math.sin(a)*7.5);om(x,y,8,{yaw:-a,h:2.4,pr:.2,nb:1});L.posts.push([x+.5,y+.5])}
   for(let i=0;i<10;i++){const a=r()*6.28,d=3+r()*7,x=Math.round(cx+Math.cos(a)*d),y=Math.round(cy+Math.sin(a)*d);if(!G.blk[at(x,y)])wp(x,y,7,{yaw:a,h:.55,pr:.4})}}
  if(k=='cinder'){om(cx,cy,10,{yaw:0,h:3.4,pr:.5});for(let i=0;i<8;i++){const a=i*.785+.3,x=Math.round(cx+Math.cos(a)*9),y=Math.round(cy+Math.sin(a)*9);G.blamps.push([x+.5,y+.5])}}
  G.lairs.push(L);Z.lair=G.lairs.length-1;G.flats.push([cx,cy,15]);G.nogo.push([cx,cy,16]);toRoad(cx,cy+12,401+Z.id)}
 /* ---- churches: stone, a steeple, pews and an altar; a graveyard beside ---- */
 const CHW=tid({k:'church'}),NCH=ri_(3,6);
 for(let t=0;t<3000&&G.churches.length<NCH;t++){const cx=ri_(60,n-60),cy=ri_(60,n-60),bio=bioAt(cx,cy);if(bio=='blight'||bio=='swamp'||bio=='snow'||bio=='mount')continue;if(!freeAt(cx,cy,34))continue;
  let ok=1;for(let y=cy-9;y<=cy+10&&ok;y++)for(let x=cx-11;x<=cx+8;x++){const i=at(x,y);if(G.CMASK[i])ok=0}if(!ok)continue;
  for(let y=cy-8;y<=cy+10;y++)for(let x=cx-10;x<=cx+7;x++){open(x,y,Math.abs(x-cx)<=1&&y>cy+5?1:undefined);G.blk[at(x,y)]=0}
  const x0=cx-3,x1=cx+3,y0=cy-6,y1=cy+5,H=3.2;
  for(let y=y0-1;y<=y1+1;y++)for(let x=x0-1;x<=x1+1;x++)G.keep.add(at(x,y));
  for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){const edge=x==x0||x==x1||y==y0||y==y1,i=at(x,y);if(edge&&!(y==y1&&x==cx)){wall(x,y,CHW,H);continue}open(x,y,14);G.CMASK[i]=1;G.RFH[i]=H}
  for(let y=y0+2;y<=y1-2;y+=2)for(const x of[cx-2,cx-1,cx+1,cx+2])om(x,y,3,{yaw:Math.PI,h:.75,pr:.4});
  om(cx,y0+1,13,{yaw:0,h:1,pr:.6});G.altars.push({x:cx+.5,y:y0+2.3,ch:G.churches.length});G.lamps.push([cx+.5,y0+1.5]);G.lamps.push([cx+.5,y1-1.5]);
  /* the nave's pitched roof and the steeple over the door */
  G.geo.push({k:'roof',x0:x0-.35,x1:x1+1.35,y0:y0-.35,y1:y1+1.35,z0:H+.02,zr:H+1.9,ax:'y',tex:'slate',wall:'cstone'});
  G.geo.push({k:'tower',x0:cx-.6,x1:cx+1.6,y0:y1-2.2,y1:y1+.95,z0:H-.2,z1:H+3.1,sp:2.6,tex:'cstone',roof:'slate'});
  /* the graveyard */for(let y=cy-4;y<=cy+4;y+=2)for(let x=cx-9;x<=cx-6;x+=2){const h=owH(x,y,77);if(h<.15)continue;wp(x,y,h<.55?29:30,{yaw:Math.PI,h:.6,pr:.25});if(h<.8)wp(x,y+1,31,{nb:1,yaw:0,h:.15,pr:.3})}
  G.churches.push({x:cx+.5,y:cy+.5});G.flats.push([cx,cy,12]);G.nogo.push([cx-1,cy+1,13]);toRoad(cx,cy+10,501+G.churches.length)}
 /* the towns' chapels get a steeple and a proper altar too */
 for(const T of G.towns)for(const b of T.b){if(b.k!='chapel')continue;const d=b.doors[0];if(!d)continue;const ix=-b.out[0],iy=-b.out[1],tx=d[0]+ix*1.6,ty=d[1]+iy*1.6;
  G.geo.push({k:'tower',x0:tx-1,x1:tx+1,y0:ty-1,y1:ty+1,z0:1.8,z1:b.fh+2.4,sp:2.2,tex:'cstone',roof:'slate'});const C2=b.C((b.u0+b.u1)>>1,b.D-1);G.altars.push({x:C2.x,y:C2.y,ch:-1})}
 /* ---- caves: a mound of rock with a winding tunnel to a glowing chamber; monsters and a chest inside ---- */
 const NCV=ri_(5,9),CVT=tid({k:'caverock'}),CVN=['Drip Rock','Lamp Black','Tooth','Kettle','Sixpence','Swallow','Bone Pile','Skillet','Hatband','Coal Oil','Wasp Nest','Doubloon'];for(let i=CVN.length-1;i>0;i--){const j=Math.floor(nr()*(i+1));[CVN[i],CVN[j]]=[CVN[j],CVN[i]]}
 for(let t=0;t<4000&&G.caves.length<NCV;t++){const cx=ri_(60,n-60),cy=ri_(60,n-60),bio=bioAt(cx,cy);if(!['mount','snow','pine','forest','canyon','mesa','bone','flats','savanna'].includes(bio))continue;if(!freeAt(cx,cy,36))continue;
  const Rm=ri_(9,12);let ok=1;for(let y=cy-Rm-3;y<=cy+Rm+3&&ok;y++)for(let x=cx-Rm-3;x<=cx+Rm+3;x++){const i=at(x,y);if(G.CMASK[i]||(ct[i]==1||ct[i]==23)&&!G.g[i])ok=0}if(!ok)continue;
  const rk=bio=='snow'?SROCK:MESA[bio]||ROCK,rad=a=>Rm*(.78+.38*owVN(Math.cos(a)*2+cx*.1,Math.sin(a)*2+cy*.1,93));
  const ms=new Set();for(let y=cy-Rm-2;y<=cy+Rm+2;y++)for(let x=cx-Rm-2;x<=cx+Rm+2;x++){const dx=x-cx,dy=y-cy,d=Math.hypot(dx,dy);if(d<=rad(Math.atan2(dy,dx))){wall(x,y,rk,3.3+owH(x,y,94)*1.6+(1-d/Rm)*1.4);ms.add(at(x,y));G.keep.add(at(x,y))}}
  const a0=r()*6.2832,mx=cx+Math.cos(a0)*(Rm+4),my=cy+Math.sin(a0)*(Rm+4),RF=4.2,cell=(x,y)=>{const i=at(x,y);open(x,y,13);G.blk[i]=0;if(ms.has(i)){G.CMASK[i]=1;G.RFH[i]=RF;G.cave.add(i)}};
  let px=mx,py=my;const steps=Math.ceil(Rm+4);for(let s=0;s<=steps;s++){const u=s/steps,bx=mx+(cx-mx)*u,by=my+(cy-my)*u,w=Math.sin(u*Math.PI*1.6)*2.6*(r()<.5?1:1);px=bx+(-Math.sin(a0))*w;py=by+Math.cos(a0)*w;const X=Math.round(px),Y=Math.round(py);for(let dy=0;dy<=1;dy++)for(let dx=0;dx<=1;dx++)cell(X+dx,Y+dy)}
  const CR=ri_(3,4);for(let dy=-CR;dy<=CR;dy++)for(let dx=-CR;dx<=CR;dx++)if(Math.hypot(dx,dy)<=CR+.3)cell(cx+dx,cy+dy);
  const cv={x:cx+.5,y:cy+.5,mx,my,nm:(r(),CVN.pop()||OWSUR[Math.floor(nr()*OWSUR.length)])+' Cave'};G.caves.push(cv);
  /* inside: glowing crystals and mushrooms, a chest, monsters */
  for(let i=0;i<6;i++){const a=i*1.05+r(),x=Math.round(cx+Math.cos(a)*(CR-.6)),y=Math.round(cy+Math.sin(a)*(CR-.6));if(G.blk[at(x,y)]||G.g[at(x,y)])continue;om(x,y,i%2?7:16,{yaw:a,h:.6,pr:.2,nb:i%2?0:1});G.clamps.push([x+.5,y+.5,i%2?0:1])}
  {const x=cx+(r()<.5?-1:1),y=cy-CR+1;G.xch.push({x:x+.5,y:y+.5,i:at(x,y),bl:0});G.blk[at(x,y)]=1}
  for(let i=0;i<ri_(3,5);i++){const a=r()*6.28,d=r()*(CR-1);G.xsp.push({x:cx+.5+Math.cos(a)*d,y:cy+.5+Math.sin(a)*d,o:0})}
  G.lamps.push([Math.round(mx)+.5,Math.round(my)+.5]);G.flats.push([cx,cy,Rm+5]);G.nogo.push([cx,cy,Rm+4]);toRoad(Math.round(mx+Math.cos(a0)*2),Math.round(my+Math.sin(a0)*2),601+G.caves.length)}
 /* ---- outlaw camps: tents round a fire, crates, a chest, outlaws ---- */
 const NCP=ri_(6,10);
 for(let t=0;t<3000&&G.camps.length<NCP;t++){const cx=ri_(60,n-60),cy=ri_(60,n-60),bio=bioAt(cx,cy);if(bio=='snow'||bio=='swamp'||bio=='blight')continue;if(!freeAt(cx,cy,30))continue;
  let ok=1;for(let y=cy-7;y<=cy+7&&ok;y++)for(let x=cx-7;x<=cx+7;x++)if(G.CMASK[at(x,y)])ok=0;if(!ok)continue;
  for(let y=cy-7;y<=cy+7;y++)for(let x=cx-7;x<=cx+7;x++)if(Math.hypot(x-cx,y-cy)<=6.8){open(x,y);G.blk[at(x,y)]=0}
  om(cx,cy,5,{yaw:0,h:.4,pr:.4});G.lamps.push([cx+.5,cy+.5]);const nt=ri_(2,4);for(let i=0;i<nt;i++){const a=i/nt*6.2832+r()*.5,x=Math.round(cx+Math.cos(a)*4),y=Math.round(cy+Math.sin(a)*4);om(x,y,4,{yaw:Math.PI/2-a,h:.95,pr:.7})}
  for(let i=0;i<4;i++){const a=r()*6.28,x=Math.round(cx+Math.cos(a)*2.6),y=Math.round(cy+Math.sin(a)*2.6);if(!G.blk[at(x,y)])om(x,y,i%2?14:15,{yaw:a,h:.75,pr:.32})}
  {const a=r()*6.28,x=Math.round(cx+Math.cos(a)*5.5),y=Math.round(cy+Math.sin(a)*5.5);if(!G.blk[at(x,y)]){G.xch.push({x:x+.5,y:y+.5,i:at(x,y),bl:0});G.blk[at(x,y)]=1}}
  for(let i=0;i<ri_(3,5);i++){const a=r()*6.28,d=2+r()*3.5;G.xsp.push({x:cx+.5+Math.cos(a)*d,y:cy+.5+Math.sin(a)*d,o:1})}
  G.camps.push({x:cx+.5,y:cy+.5});G.flats.push([cx,cy,9]);G.nogo.push([cx,cy,9]);toRoad(cx,cy+7,701+G.camps.length)}}
/* after the wild's own monsters are placed: the caves' and camps' (at most 8 to a chunk, which is how they are counted) */
function owGenX2(G){for(const s of G.xsp||[]){const ck=((s.y/OWCS)|0)*OWNC+((s.x/OWCS)|0);let L=G.spawn.get(ck);if(!L)G.spawn.set(ck,L=[]);if(L.length<8)L.push({x:s.x,y:s.y,o:s.o,bl:0})}}
/* ---------------- drawing the steeples and roofs (called from owG3d) ---------------- */
function owGeoG3d(o){const G=OWG;if(!G||!G.geo)return;
 for(const q of G.geo){if(q.x1<o.WX0||q.y1<o.WY0||q.x0>o.WX1||q.y0>o.WY1)continue;const T=o.mat(owGeoTex(q.tex)),TW=q.wall?o.mat(owGeoTex(q.wall)):T;
  if(q.k=='tower'){const{x0,x1,y0,y1,z0,z1}=q,h=z1-z0,su=(a,b)=>[[a,1],[b,1],[b,1-h],[a,1-h]].map(v=>[v[0],v[1]*1]);
   o.quad([[x0,y0,z0],[x1,y0,z0],[x1,y0,z1],[x0,y0,z1]],[[0,h],[x1-x0,h],[x1-x0,0],[0,0]],T,.7,[0,-1,0]);o.quad([[x1,y1,z0],[x0,y1,z0],[x0,y1,z1],[x1,y1,z1]],[[0,h],[x1-x0,h],[x1-x0,0],[0,0]],T,.7,[0,1,0]);
   o.quad([[x0,y1,z0],[x0,y0,z0],[x0,y0,z1],[x0,y1,z1]],[[0,h],[y1-y0,h],[y1-y0,0],[0,0]],T,1,[-1,0,0]);o.quad([[x1,y0,z0],[x1,y1,z0],[x1,y1,z1],[x1,y0,z1]],[[0,h],[y1-y0,h],[y1-y0,0],[0,0]],T,1,[1,0,0]);
   const R=o.mat(owGeoTex(q.roof)),ax=(x0+x1)/2,ay=(y0+y1)/2,az=z1+q.sp,e=.15,X0=x0-e,X1=x1+e,Y0=y0-e,Y1=y1+e;
   for(const[a,b,nr]of[[[X0,Y0],[X1,Y0],[0,-1]],[[X1,Y0],[X1,Y1],[1,0]],[[X1,Y1],[X0,Y1],[0,1]],[[X0,Y1],[X0,Y0],[-1,0]]]){o.quad([[a[0],a[1],z1],[b[0],b[1],z1],[ax,ay,az],[ax,ay,az]],[[0,1],[1,1],[.5,-1],[.5,-1]],R,nr[0]?.95:.75,[nr[0]*.8,nr[1]*.8,.6],0,1)}
   o.quad([[X0,Y0,z1],[X1,Y0,z1],[X1,Y1,z1],[X0,Y1,z1]],[[0,0],[1,0],[1,1],[0,1]],R,.5,[0,0,-1]);
   /* a little cross on top */const cz=az,cw=.05;o.quad([[ax-cw,ay,cz],[ax+cw,ay,cz],[ax+cw,ay,cz+.7],[ax-cw,ay,cz+.7]],[[0,0],[.1,0],[.1,.7],[0,.7]],R,.9,[0,-1,0],0,1);o.quad([[ax-.25,ay,cz+.42],[ax+.25,ay,cz+.42],[ax+.25,ay,cz+.52],[ax-.25,ay,cz+.52]],[[0,0],[.5,0],[.5,.1],[0,.1]],R,.9,[0,-1,0],0,1)}
  if(q.k=='roof'){const{x0,x1,y0,y1,z0,zr}=q,xm=(x0+x1)/2,w=(x1-x0)/2,L=y1-y0,sl=Math.hypot(w,zr-z0);
   o.quad([[x0,y0,z0],[x0,y1,z0],[xm,y1,zr],[xm,y0,zr]],[[0,sl],[L,sl],[L,0],[0,0]],T,.62,[-(zr-z0),0,w],0,1);
   o.quad([[x1,y1,z0],[x1,y0,z0],[xm,y0,zr],[xm,y1,zr]],[[0,sl],[L,sl],[L,0],[0,0]],T,1,[(zr-z0),0,w],0,1);
   for(const[y,nr]of[[y0,-1],[y1,1]])o.quad([[x0,y,z0],[x1,y,z0],[xm,y,zr],[xm,y,zr]],[[0,1],[x1-x0,1],[w,1-(zr-z0)],[w,1-(zr-z0)]],TW,.8,[0,nr,0],0,1)}}}
{const _g=owG3d;owG3d=function(o){_g(o);try{owGeoG3d(o)}catch(er){console.error(er)}}}
/* ---------------- the lords ---------------- */
const owBC=(c,k)=>[Math.min(255,c[0]*k)|0,Math.min(255,c[1]*k)|0,Math.min(255,c[2]*k)|0];
/* each body is rebuilt for its pose (cached per 1/12 s of animation) */
function owBossMesh(e){const k=e.owm,A=e.anim||0,t=T,F=[],B=(...a)=>F.push(...vmBox(...a)),C=(...a)=>F.push(...vmCyl(...a)),fl=e.flash>0?1.6:1,ph=e.ph2?1:0;
 if(k=='thorn'){const BK=owBC([96,70,46],fl),BD=owBC([66,48,32],fl),MS=[72,120,58],LF=[54,104,48],EY=ph?[255,90,60]:[150,255,120],w=Math.sin(t*3.2)*(e.mv?1:.2),up=A;
  for(const s of[-1,1]){B(s*.32,.55,0,.32,1.1,.32,BD,{rx:w*s*.35,pv:[s*.32,1.1,0]});for(let i=0;i<3;i++)B(s*.32+(i-1)*.14,.05,.18,.08,.1,.34,BD,{ry:(i-1)*.4})}
  C(0,1,0,.62,1.4,BK,{ax:'y',n:7,r2:.48});for(let i=0;i<5;i++)B(Math.cos(i*1.25)*.5,1.5+(i%2)*.3,Math.sin(i*1.25)*.5,.14,.7,.08,BD,{ry:-i*1.25});
  B(.25,1.9,.48,.36,.3,.08,MS);B(-.3,1.3,.5,.3,.36,.08,MS);B(0,2.55,.05,.6,.55,.55,BK);B(0,2.4,.33,.42,.16,.06,[30,22,16]);for(const s of[-1,1])B(s*.15,2.62,.33,.1,.07,.03,EY,{e:1});
  for(const s of[-1,1]){B(s*.32,3.05,0,.08,.6,.08,BD,{rz:-s*.55,pv:[s*.2,2.8,0]});B(s*.55,3.35,0,.07,.5,.07,BD,{rz:-s*.2,pv:[s*.45,3.1,0]});B(s*.7,3.2,.1,.06,.36,.06,BD,{rz:-s*1.1,pv:[s*.6,3.1,0]});B(s*.42,3.4,.05,.05,.3,.05,BD,{rz:s*.3,pv:[s*.4,3.2,0]})}
  for(let i=0;i<6;i++)B(Math.cos(i)*.6,2.15+(i%3)*.12,Math.sin(i)*.45,.4,.22,.3,LF,{ry:i});
  const ar=-up*2.5+(e.st=='summon'?0:Math.sin(t*2.4)*.12);for(const s of[-1,1]){const pv=[s*.72,2.15,0],rz=e.st=='summon'?-s*up*2.2:0;B(s*.8,1.5,0,.24,1.3,.24,BK,{rx:ar,rz,pv});for(let i=0;i<3;i++)B(s*.8+(i-1)*.09,.82,.05,.06,.42,.06,BD,{rx:ar,rz,pv})}}
 else if(k=='wyrm'){const SA=owBC([206,170,110],fl),SD=owBC([150,112,70],fl),PL=owBC([226,200,150],fl),EY=[255,140,40],rise=e.rise||0;
  if(rise<.05){for(let i=0;i<7;i++){const a=i*.9+t*3;B(Math.cos(a)*.6,.08+Math.sin(t*9+i)*.04,Math.sin(a)*.6,.4,.22,.4,[176,140,96],{ry:a})}B(0,.12,0,.9,.24,.9,[160,126,86])}
  else{const N_=10;for(let i=0;i<N_;i++){const u=i/(N_-1),y=rise*3.6*Math.sin(u*Math.PI*.55)-.4+(1-rise)*0,z=-2.2*(1-u)+.4*u,s=.95-.35*u,wob=Math.sin(t*4-u*4)*.12;
    B(wob,y,z,s,s*.9,.62,i%2?SA:SD);B(wob,y+s*.48,z,.12,.22,.18,PL);B(wob,y-s*.3,z+.02,s*.8,.12,.5,PL)}
   const hy=rise*3.6*Math.sin(Math.PI*.55)-.1,hz=.7,op=e.st=='spit'?.5:.15+Math.sin(t*6)*.08;B(0,hy,hz,.8,.6,.8,SA);for(const s of[-1,1]){B(s*.28,hy-.15,hz+.5,.12,.12,.6,PL,{ry:-s*op,pv:[s*.28,hy,hz+.2]});B(s*.22,hy+.18,hz+.35,.1,.08,.05,EY,{e:1})}
   B(0,hy+.4,hz-.1,.15,.25,.5,SD);for(let i=0;i<8;i++){const a=i*.785;B(Math.cos(a)*1.1,.05,-2.2+Math.sin(a)*1.1,.45,.18,.45,[150,118,80],{ry:a})}}}
 else if(k=='colossus'){const IC=owBC([170,200,220],fl),ID=owBC([110,140,170],fl),RK=owBC([96,100,112],fl),CR=[200,245,255],EY=ph?[255,120,200]:[120,220,255],w=Math.sin(t*2.2)*(e.mv?1:.15),thr=e.st=='throw'?A:0,stp=e.st=='stomp'?A:0;
  for(const s of[-1,1]){const lift=s>0?stp*.9:0;B(s*.45,.75+lift,0,.5,1.5,.55,RK,{rx:w*s*.3,pv:[s*.45,1.5,0]});B(s*.45,.1+lift,.1,.6,.2,.75,ID)}
  B(0,2.2,0,1.6,1.5,1,IC);B(0,1.6,0,1.2,.4,.8,RK);B(0,2.4,.52,1,.8,.06,ID);for(const s of[-1,1]){B(s*.95,2.95,0,.6,.4,.7,ID);for(let i=0;i<3;i++)C(s*(.8+i*.15),3.1,-.15+i*.12,.1,.5+i*.15,CR,{ax:'y',n:5,r2:0,rx:-.2,rz:-s*.4})}
  B(0,3.25,.1,.55,.5,.5,RK);B(0,3.28,.36,.38,.08,.02,EY,{e:1});
  for(const s of[-1,1]){const ar=s>0?-thr*2.8:Math.sin(t*1.8)*.15,pv=[s*1.05,2.9,0];B(s*1.1,2.1,0,.45,1.5,.45,IC,{rx:ar,pv});B(s*1.1,1.25,.05,.55,.4,.55,ID,{rx:ar,pv});if(s>0&&thr>.05&&thr<.75)B(s*1.1,.9,.1,.9,.8,.9,[120,112,104],{rx:ar,pv})}}
 else if(k=='bog'){const SK=owBC([86,110,60],fl),SD=owBC([60,80,42],fl),BL=owBC([180,176,120],fl),EY=ph?[255,80,60]:[240,220,80],cr=e.st=='leap'?(e.air?-.3:A*.4):Math.sin(t*2)*.05,tg=e.tongue||0;
  const y0=1-cr;B(0,y0,0,2.3,1.3,2.1,SK);B(0,y0-.45,.25,1.9,.5,1.6,BL);B(0,y0+.55,-.2,1.8,.4,1.5,SD);for(let i=0;i<8;i++)B(Math.cos(i*2.3)*.7,y0+.7,Math.sin(i*1.7)*.6-.2,.2,.14,.2,[50,66,36]);
  B(0,y0-.05,1.06,1.6,.1,.04,[40,30,30]);for(const s of[-1,1]){B(s*.6,y0+.85,.65,.45,.45,.45,SK);B(s*.6,y0+.95,.86,.28,.28,.06,EY,{e:1});B(s*.6,y0+.95,.9,.08,.22,.02,[20,20,20])}
  for(const s of[-1,1]){B(s*1.1,.35,.9,.3,.7,.3,SD,{rz:s*.2});B(s*1.25,.08,1.15,.5,.12,.4,SK);B(s*1.2,.45,-.6,.6,.8,1,SK);B(s*1.35,.08,-.1,.5,.14,.7,SD)}
  if(tg>0)B(0,y0-.05,1.1+tg/2,.22,.12,tg,[220,110,130]),B(0,y0-.05,1.1+tg,.4,.2,.4,[240,130,150])}
 else if(k=='scarecrow'){const CT=owBC([86,62,46],fl),SC=owBC([206,176,112],fl),ST=[226,196,90],EY=ph?[255,60,40]:[255,170,40],bob=Math.sin(t*2.6)*.12,sw=Math.sin(t*1.9)*.25,ar=e.st=='scythe'?-A*2.2:0;
  B(0,1.6+bob,0,.14,3.2,.14,[70,50,34]);B(0,2.15+bob,0,.8,1.4,.4,CT);for(let i=0;i<5;i++)B(-.3+i*.15,1.38+bob,0,.14,.3,.42,i%2?CT:[66,48,36],{rz:(i-2)*.08});
  for(const s of[-1,1]){const pv=[s*.4,2.75+bob,0];B(s*1.0,2.75+bob,0,1.2,.26,.3,CT,{rz:s*sw*.4,rx:s>0?ar:0,pv});B(s*1.65,2.72+bob,0,.24,.34,.34,ST,{rz:s*sw*.4,rx:s>0?ar:0,pv})}
  if(ar)B(1.75,2.2+bob,0,.06,1.4,.06,[60,44,30],{rx:ar,pv:[.4,2.75+bob,0]}),B(1.75,1.5+bob,.4,.04,.12,.9,[200,200,210],{rx:ar,pv:[.4,2.75+bob,0]});
  B(0,3.25+bob,0,.62,.66,.58,SC);B(0,3.08+bob,.3,.34,.05,.02,[40,30,24]);for(let i=0;i<4;i++)B(-.12+i*.08,3.08+bob,.31,.02,.1,.02,[40,30,24]);for(const s of[-1,1])B(s*.14,3.32+bob,.3,.12,.1,.02,EY,{e:1});
  C(0,3.56+bob,0,.62,.05,[50,36,26],{ax:'y',n:12});C(0,3.6+bob,0,.3,.42,[50,36,26],{ax:'y',n:8,r2:.2,rz:.15});for(let i=0;i<6;i++)B(Math.cos(i)*.3,3.0+bob,Math.sin(i)*.28,.06,.3,.06,ST,{rz:Math.cos(i)*.5})}
 else if(k=='cinder'){const OB=owBC([34,28,32],fl),OD=owBC([20,16,20],fl),LV=ph?[255,120,30]:[255,80,20],w=Math.sin(t*2.8)*(e.mv?1:.15),sl=e.st=='nova'?A:0,ch=e.st=='charge'&&e.dash?1:0;
  for(const s of[-1,1]){B(s*.42,.7,0,.42,1.4,.5,OB,{rx:w*s*.35-ch*.4,pv:[s*.42,1.4,0]});B(s*.42,.35,.26,.08,.5,.02,LV,{e:1,rx:w*s*.35,pv:[s*.42,1.4,0]})}
  B(0,2.1,0,1.4,1.4,.9,OB);B(0,2.1,.46,.12,1.1,.02,LV,{e:1});B(-.3,2.3,.46,.05,.6,.02,LV,{e:1,rz:.6});B(0,1.5,0,1.1,.3,.8,OD);
  for(const s of[-1,1]){B(s*.95,2.8,0,.6,.45,.8,OD);C(s*.95,3.0,0,.12,.55,OD,{ax:'y',n:5,r2:0,rz:-s*.5})}
  B(0,3.15,.05,.55,.55,.55,OB);B(0,3.18,.33,.36,.06,.02,LV,{e:1});for(const s of[-1,1])C(s*.25,3.35,0,.09,.55,OD,{ax:'y',n:5,r2:0,rz:-s*.7,rx:-.3});
  const ar=-sl*2.6-ch*1.2+Math.sin(t*2)*.08,pv=[1,2.7,0];B(1.05,2.1,.05,.36,1.2,.36,OB,{rx:ar,pv});B(1.05,1.4,.4,.12,.12,.8,OD,{rx:ar,pv});B(1.05,1.4,1.5,.08,.5,1.6,[40,36,40],{rx:ar,pv});B(1.05,1.18,1.5,.03,.06,1.6,LV,{e:1,rx:ar,pv});
  B(-1.05,2.1,0,.36,1.2,.36,OB,{rx:Math.sin(t*2)*.1,pv:[-1,2.7,0]})}
 return F}
/* hazards: markings on the ground, spikes, quakes, pools, falling rocks */
function owDisc(r,c,a,y,n){const p=[];n=n||18;for(let i=0;i<n;i++){const q=i/n*6.2832;p.push([Math.cos(q)*r,y||.04,Math.sin(q)*r])}return{p,n:[0,1,0],c,e:1,bl:a}}
function owHzMesh(h){const F=[];if(h.k=='warn'){const u=Math.min(1,h.t/h.life);F.push(owDisc(h.r,h.c||[255,60,40],.22));F.push(owDisc(h.r*u,h.c||[255,60,40],.28,.06))}
 else if(h.k=='spike'){const u=h.t<.15?h.t/.15:h.t>h.life-.3?(h.life-h.t)/.3:1;for(let i=0;i<5;i++){const a=i*1.26+h.x,r=i?h.r*.55:0;F.push(...vmCyl(Math.cos(a)*r,-.1,Math.sin(a)*r,.18,(.9+i%2*.4)*u*(h.hh||1),h.c||[110,80,50],{ax:'y',n:5,r2:0,rx:i?Math.cos(a)*.25:0,rz:i?-Math.sin(a)*.25:0}))}}
 else if(h.k=='ring'){const R=h.r0+h.v*h.t,w=h.w,n=28,c=h.c||[255,200,120];for(let i=0;i<n;i++){const a0=i/n*6.2832,a1=(i+1)/n*6.2832,p=[[Math.cos(a0)*(R-w),.05,Math.sin(a0)*(R-w)],[Math.cos(a1)*(R-w),.05,Math.sin(a1)*(R-w)],[Math.cos(a1)*R,.32,Math.sin(a1)*R],[Math.cos(a0)*R,.32,Math.sin(a0)*R]];F.push({p,n:[0,1,0],c,e:1,bl:.55})}}
 else if(h.k=='pool'){const a=Math.min(1,h.t*3,(h.life-h.t)*1.5);F.push(owDisc(h.r,h.c||[90,200,70],.45*a,.035,14));F.push(owDisc(h.r*.6,owBC(h.c||[90,200,70],1.3),.35*a,.05,10))}
 else if(h.k=='rock'){const s=h.s||.5;F.push(...vmBox(0,0,0,s,s,s,h.c||[110,104,98],{rx:h.t*3,ry:h.t*2}));if(h.fire)F.push(...vmBox(0,0,0,s*.7,s*1.2,s*.7,[255,140,40],{e:1}))}
 else if(h.k=='tongue'){}
 return F}
/* ---------------- the lords' fights ---------------- */
function owBossLvl(L){return L.lvl}
function owBossWake(L){if(OWBA)return;const lv=L.lvl,bk=OWBK[L.k],hp=Math.round((1600+lv*280)*(L.k=='cinder'?1.35:1)),e={x:L.x+(L.k=='scarecrow'?0:.01),y:L.y+(L.k=='scarecrow'?0:-1.6),hp,mhp:hp,spd:1.6,dmg:12+lv*2.1,sc:2.6,r:.85,hr:1.15,traits:[],name:bk.nm,spr:null,fr:alFrames(0),cd:2,aggro:1,burn:0,slow:0,flash:0,tp:3,boss:1,owm:L.k,owlair:L,st:'idle',stT:0,anim:0,fa:Math.atan2(P.y-L.y,P.x-L.x),hit:0,fly:1};
 e.z=owVz(e.x,e.y);if(L.k=='wyrm'){e.rise=0;e.st='under';e.owinv=1}if(L.k=='bog'){e.y=L.y-2}
 E.push(e);OWBA={L,e,t:0};OWHZ=[];OWA.ban={t:4.2,nm:bk.nm,sub:bk.sub};snd(70,1.2,'sawtooth',.12,-30);setTimeout(()=>snd(55,1.4,'sine',.16,-20),300);try{boom(L.x,L.y,1.2)}catch(er){}}
function owBossEnd(msg){if(!OWBA)return;const e=OWBA.e;E=E.filter(q=>q!==e&&!q.owsum);OWBA=null;OWHZ=[];if(msg)owMsg(msg,3)}
function owHz(h){h.t=0;OWHZ.push(h);return h}
const owPG=()=>P.z-owVz(P.x,P.y)<.32;
function owBossShoot(e,n,spr,sp,dmf,big){const n0=B.length,a0=Math.atan2(P.y-e.y,P.x-e.x);for(let i=0;i<n;i++){const a=a0+(n>1?(i/(n-1)-.5)*spr:0);B.push({x:e.x+Math.cos(a)*1.1,y:e.y+Math.sin(a)*1.1,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp,dmg:e.dmg*dmf,life:3,src:e})}try{alFix(n0,e,1)}catch(er){}}
function owBossSum(e,n,nm){const L=e.owlair;for(let i=0;i<n;i++){const a=Math.random()*6.28,x=L.x+Math.cos(a)*6,y=L.y+Math.sin(a)*6;if(g[(y|0)*N+(x|0)])continue;const sv=fl;fl=Math.max(1,L.lvl-2);let m;try{m=genEnemy(x,y,fl)}finally{fl=sv}m.name=nm;m.owsum=1;m.aggro=1;m.z=owVz(x,y);E.push(m);try{boom(x,y,.5)}catch(er){}}}
function owBossMove(e,tx,ty,sp,dt){const dx=tx-e.x,dy=ty-e.y,d=Math.hypot(dx,dy);if(d<.05)return 0;const s=Math.min(d,sp*dt),nx=e.x+dx/d*s,ny=e.y+dy/d*s,L=e.owlair;if(Math.hypot(nx-L.x,ny-L.y)>L.r-1)return 0;if(g[(ny|0)*N+(nx|0)])return 0;e.x=nx;e.y=ny;e.mv=1;return 1}
function owBossAI(e,dt){const L=e.owlair;if(!OWBA||OWBA.e!==e||!OWA||OWA.k!='world'){e.dead=1;e.hp=0;return}
 const pd=Math.hypot(P.x-e.x,P.y-e.y),pl=Math.hypot(P.x-L.x,P.y-L.y);if(pl>L.r+16||P.deadT>0){owBossEnd(OWBK[L.k].nm.toUpperCase()+' GOES BACK TO SLEEP');return}
 e.mv=0;e.stT+=dt;e.cd-=dt;e.aggro=1;const want=Math.atan2(P.y-e.y,P.x-e.x);let da=want-e.fa;while(da>Math.PI)da-=6.2832;while(da<-Math.PI)da+=6.2832;if(!e.lockA)e.fa+=da*Math.min(1,dt*(e.owm=='wyrm'?6:2.6));
 if(!e.ph2&&e.hp<e.mhp*.5){e.ph2=1;OWA.ban={t:2.6,nm:e.name,sub:'is angry now'};snd(60,1,'sawtooth',.14,-20);e.ph2t=1}
 /* touching it hurts */if(pd<e.r+.55&&e.owm!='wyrm'&&!(e.st=='leap'&&e.air)){if(!(e.tch>0)){hurt(e.dmg*.45);e.tch=1}const k=(e.r+.6-pd)/Math.max(.01,pd);P.x+=(P.x-e.x)*k*.5;P.y+=(P.y-e.y)*k*.5}if(e.tch>0)e.tch-=dt;
 const S=(st)=>{e.st=st;e.stT=0;e.anim=0;e.fired=0},r=Math.random();
 OWBAI[e.owm](e,dt,pd,S,r);e.z=e.owm=='bog'&&e.air?e.z:owVz(e.x,e.y)+(e.owm=='scarecrow'?.15:0)}
const OWBAI={
 thorn(e,dt,pd,S,r){const sp=e.ph2?1.9:1.5;
  if(e.ph2t){e.ph2t=0;S('summon')}
  if(e.st=='idle'){if(pd>2.4)owBossMove(e,P.x,P.y,sp,dt);if(e.cd<=0){const q=pd<3.4&&r<.65?'slam':r<.55?'roots':'thorns';S(q);e.cd=e.ph2?1.4:1.9}}
  else if(e.st=='slam'){e.anim=Math.min(1,e.stT/.75);if(e.stT>.8&&!e.fired){e.fired=1;e.anim=.25;owHz({k:'ring',x:e.x,y:e.y,r0:.8,v:7,w:.55,life:1.5,dmg:e.dmg*.95,c:[140,220,90]});if(pd<2.4)hurt(e.dmg*1.1);snd(60,.5,'square',.12,-30);try{boom(e.x+Math.cos(e.fa)*1.2,e.y+Math.sin(e.fa)*1.2,.9)}catch(er){}}if(e.stT>1.3)S('idle')}
  else if(e.st=='roots'){const n=e.ph2?5:3;e.anim=.15;if(e.stT>e.fired*.42&&e.fired<n){e.fired++;const x=P.x+(Math.random()-.5)*.6,y=P.y+(Math.random()-.5)*.6;owHz({k:'warn',x,y,r:1.25,life:.95,c:[120,220,60],then:()=>{owHz({k:'spike',x,y,r:1.2,life:1.4,dmg:e.dmg*.9,c:[100,74,46]});snd(140,.2,'square',.08,-60)}})}if(e.stT>n*.42+1)S('idle')}
  else if(e.st=='thorns'){e.anim=.35;if(e.stT>e.fired*.32&&e.fired<3){e.fired++;owBossShoot(e,e.ph2?7:5,.7,9,.33,2.1);snd(400,.1,'square',.05,-200)}if(e.stT>1.2)S('idle')}
  else if(e.st=='summon'){e.anim=Math.min(1,e.stT/.6);if(e.stT>.7&&!e.fired){e.fired=1;owBossSum(e,3,'Thorn Hound');snd(90,.8,'sawtooth',.1,40)}if(e.stT>1.4)S('idle')}},
 wyrm(e,dt,pd,S,r){
  if(e.st=='under'){e.owinv=1;e.rise=Math.max(0,(e.rise||0)-dt*3);owBossMove(e,P.x,P.y,e.ph2?5.5:4.6,dt);if(e.stT>2.2||pd<1.2&&e.stT>.8){e.tx=P.x;e.ty=P.y;S('warn');owHz({k:'warn',x:e.tx,y:e.ty,r:1.8,life:1,c:[230,170,60]})}}
  else if(e.st=='warn'){owBossMove(e,e.tx,e.ty,8,dt);if(e.stT>1){S('burst');snd(70,.6,'sawtooth',.14,-20);try{boom(e.x,e.y,1.4)}catch(er){}if(Math.hypot(P.x-e.x,P.y-e.y)<1.9)hurt(e.dmg*1.3);if(e.ph2)owHz({k:'ring',x:e.x,y:e.y,r0:1,v:6,w:.5,life:1.4,dmg:e.dmg*.7,c:[230,190,110]})}}
  else if(e.st=='burst'){e.owinv=0;e.rise=Math.min(1,e.stT/.45);if(e.stT>.6)S('up')}
  else if(e.st=='up'){e.rise=1;if(e.stT>.8+e.fired*1&&e.fired<3){e.fired++;e.st='up';owBossShoot(e,3,.4,8,.35,3.2);snd(300,.15,'sawtooth',.06,-100)}if(e.stT>(e.ph2?3.6:4.4)){S('dive');snd(90,.4,'sine',.1,-40)}}
  else if(e.st=='dive'){e.rise=Math.max(0,1-e.stT/.5);if(e.stT>.55){S('under')}}},
 colossus(e,dt,pd,S,r){const sp=e.ph2?1.4:1.1;
  if(e.st=='idle'){if(pd>3)owBossMove(e,P.x,P.y,sp,dt);if(e.cd<=0){S(pd<4.5&&r<.6?'stomp':r<.55?'throw':'spikes');e.cd=e.ph2?1.5:2.1}}
  else if(e.st=='throw'){e.anim=Math.min(1,e.stT/.9);if(e.stT>.9&&!e.fired){e.fired=1;const lead=.6,tx=P.x+(P.x-(e.lpx||P.x))*lead*8,ty=P.y+(P.y-(e.lpy||P.y))*lead*8,n=e.ph2?3:1;
    for(let i=0;i<n;i++){const ox=i?(Math.random()-.5)*4:0,oy=i?(Math.random()-.5)*4:0,X=tx+ox,Y=ty+oy;owHz({k:'warn',x:X,y:Y,r:1.7,life:1.1,c:[160,220,255]});owHz({k:'rock',x:e.x,y:e.y,z:(e.z||0)+3.2,x0:e.x,y0:e.y,tx:X,ty:Y,life:1.1,s:.9,dmg:e.dmg*1.1,c:[140,150,170]})}snd(120,.3,'square',.08,-40)}if(e.stT>1.4)S('idle')}
  else if(e.st=='stomp'){e.anim=Math.min(1,e.stT/.7);if(e.stT>.7&&!e.fired){e.fired=1;owHz({k:'ring',x:e.x,y:e.y,r0:1,v:6.5,w:.6,life:1.6,dmg:e.dmg*.9,c:[190,235,255]});if(e.ph2)setTimeout(()=>{if(OWBA&&OWBA.e===e)owHz({k:'ring',x:e.x,y:e.y,r0:1,v:6.5,w:.6,life:1.6,dmg:e.dmg*.9,c:[190,235,255]})},550);snd(50,.6,'square',.14,-20);try{boom(e.x,e.y,1.1)}catch(er){}}if(e.stT>1.2){e.anim=0;S('idle')}}
  else if(e.st=='spikes'){if(!e.fired){e.fired=1;const n=e.ph2?8:6;for(let i=0;i<=n;i++){const a=i/n*6.2832,rr_=i==n?0:2.3,x=P.x+Math.cos(a)*rr_,y=P.y+Math.sin(a)*rr_;owHz({k:'warn',x,y,r:1,life:1.1,c:[160,220,255],then:()=>owHz({k:'spike',x,y,r:.95,life:1.2,dmg:e.dmg*.8,c:[200,240,255],hh:1.3})})}snd(800,.3,'sine',.05,400)}if(e.stT>1.8)S('idle')}
  e.lpx=P.x;e.lpy=P.y},
 bog(e,dt,pd,S,r){
  if(e.ph2t){e.ph2t=0;owBossSum(e,3,'Leech')}
  if(e.st=='idle'){e.tongue=Math.max(0,(e.tongue||0)-dt*8);if(e.cd<=0){S(pd>3.2&&pd<9&&r<.3?'tongue':r<.55?'leap':'spit');e.cd=e.ph2?1.2:1.7}}
  else if(e.st=='leap'){if(!e.air){e.anim=Math.min(1,e.stT/.5);if(e.stT>.5){e.air=1;e.lx=e.x;e.ly=e.y;let tx=P.x,ty=P.y;const L=e.owlair,d=Math.hypot(tx-L.x,ty-L.y);if(d>L.r-1.5){tx=L.x+(tx-L.x)/d*(L.r-1.5);ty=L.y+(ty-L.y)/d*(L.r-1.5)}e.tx=tx;e.ty=ty;e.at=0;owHz({k:'warn',x:tx,y:ty,r:2.4,life:1.1,c:[90,160,60]});snd(200,.3,'sine',.08,300)}}
   else{e.at+=dt;const u=Math.min(1,e.at/1.1);e.x=e.lx+(e.tx-e.lx)*u;e.y=e.ly+(e.ty-e.ly)*u;e.z=owVz(e.x,e.y)+Math.sin(u*Math.PI)*4.2;if(u>=1){e.air=0;e.z=owVz(e.x,e.y);if(Math.hypot(P.x-e.x,P.y-e.y)<2.5&&owPG())hurt(e.dmg*1.25);owHz({k:'ring',x:e.x,y:e.y,r0:1.2,v:5,w:.5,life:.9,dmg:e.dmg*.6,c:[120,190,90]});snd(50,.5,'square',.14,-20);try{boom(e.x,e.y,1.2)}catch(er){}S('idle')}}}
  else if(e.st=='spit'){e.anim=.3;const n=e.ph2?5:3;if(e.stT>.35+e.fired*.25&&e.fired<n){e.fired++;const X=P.x+(Math.random()-.5)*(e.fired>1?4:.5),Y=P.y+(Math.random()-.5)*(e.fired>1?4:.5);owHz({k:'warn',x:X,y:Y,r:1.4,life:.9,c:[120,220,70]});owHz({k:'rock',x:e.x,y:e.y,z:(e.z||0)+1.2,x0:e.x,y0:e.y,tx:X,ty:Y,life:.9,s:.45,dmg:e.dmg*.4,c:[120,200,60],pool:[90,200,70]});snd(260,.12,'sine',.07,-120)}if(e.stT>.4+n*.25+.4)S('idle')}
  else if(e.st=='tongue'){e.tongue=Math.min(pd,e.stT*22);if(e.stT>.35&&e.stT<1.2){const a=Math.atan2(e.y-P.y,e.x-P.x),sp=7*dt,nx=P.x+Math.cos(a)*sp,ny=P.y+Math.sin(a)*sp;if(pd>e.r+1&&!g[(ny|0)*N+(nx|0)]){P.x=nx;P.y=ny}if(!e.fired&&pd<e.r+1.4){e.fired=1;hurt(e.dmg*.8)}}if(e.stT>1.3){e.tongue=0;S('idle')}}},
 scarecrow(e,dt,pd,S,r){const L=e.owlair;
  if(e.ph2t){e.ph2t=0;owBossSum(e,2,'Straw Man')}
  if(e.st=='idle'){if(e.cd<=0){S(pd<3.2?'scythe':(e.blinkT||0)>(e.ph2?3:5)?'blink':r<.5?'crows':'fire');e.cd=e.ph2?1.1:1.6}e.blinkT=(e.blinkT||0)+dt}
  else if(e.st=='blink'){e.owinv=1;e.hid=1;if(e.stT>.45&&!e.fired){e.fired=1;const ps=L.posts.filter(p=>Math.hypot(p[0]-e.x,p[1]-e.y)>1),p=ps[Math.floor(Math.random()*ps.length)];try{boom(e.x,e.y,.6)}catch(er){}e.x=p[0]+.01;e.y=p[1]+.9;try{boom(e.x,e.y,.6)}catch(er){}snd(900,.25,'sine',.06,-700)}if(e.stT>.7){e.owinv=0;e.hid=0;e.blinkT=0;S('idle')}}
  else if(e.st=='crows'){if(e.stT>.3+e.fired*.4&&e.fired<(e.ph2?5:4)){e.fired++;owBossShoot(e,3,.5,6.5,.3,2.9);snd(1200,.08,'square',.04,-600)}if(e.stT>2.2)S('idle')}
  else if(e.st=='fire'){if(!e.fired){e.fired=1;const a=Math.atan2(P.y-e.y,P.x-e.x),n=e.ph2?9:7;for(let i=1;i<=n;i++){const x=e.x+Math.cos(a)*i*1.4,y=e.y+Math.sin(a)*i*1.4;if(Math.hypot(x-L.x,y-L.y)>L.r)break;const lf=.7+i*.09;owHz({k:'warn',x,y,r:.9,life:lf,c:[255,130,40],then:()=>owHz({k:'pool',x,y,r:.95,life:2.6,dps:e.dmg*.9,c:[255,120,30],fire:1})})}snd(180,.5,'sawtooth',.07,100)}if(e.stT>1.4)S('idle')}
  else if(e.st=='scythe'){e.anim=Math.min(1,e.stT/.55);if(e.stT>.55&&!e.fired){e.fired=1;if(pd<3.4)hurt(e.dmg*1.05);snd(500,.2,'sawtooth',.08,-300)}if(e.stT>.9)S('idle')}},
 cinder(e,dt,pd,S,r){const sp=e.ph2?2.2:1.6;
  if(e.st=='idle'){if(pd>2.6)owBossMove(e,P.x,P.y,sp,dt);if(e.cd<=0){S(pd>4&&r<.3?'charge':r<.5?'meteors':'nova');e.cd=e.ph2?1.2:1.7}}
  else if(e.st=='meteors'){if(!e.fired){e.fired=1;const n=e.ph2?11:7;for(let i=0;i<n;i++){const X=P.x+(i?(Math.random()-.5)*9:0),Y=P.y+(i?(Math.random()-.5)*9:0),lf=1+i*.12;owHz({k:'warn',x:X,y:Y,r:1.4,life:lf,c:[255,90,30]});owHz({k:'rock',x:X+3,y:Y-2,z:14,x0:X+3,y0:Y-2,tx:X,ty:Y,life:lf,s:.7,dmg:e.dmg*1,c:[60,40,40],fire:1,pool:[255,100,20],straight:1})}snd(90,1,'sawtooth',.1,-40)}if(e.stT>1.6)S('idle')}
  else if(e.st=='nova'){e.anim=Math.min(1,e.stT/.85);if(e.stT>.85&&!e.fired){e.fired=1;owHz({k:'ring',x:e.x,y:e.y,r0:1,v:7,w:.6,life:1.5,dmg:e.dmg,c:[255,120,40]});if(e.ph2)setTimeout(()=>{if(OWBA&&OWBA.e===e)owHz({k:'ring',x:e.x,y:e.y,r0:1,v:5,w:.6,life:1.8,dmg:e.dmg,c:[255,90,30]})},450);snd(60,.6,'sawtooth',.14,-20);try{boom(e.x,e.y,1.2)}catch(er){}}if(e.stT>1.3)S('idle')}
  else if(e.st=='charge'){if(!e.fired){e.fired=1;e.lockA=1;e.ca=Math.atan2(P.y-e.y,P.x-e.x);e.fa=e.ca;for(let i=1;i<=6;i++)owHz({k:'warn',x:e.x+Math.cos(e.ca)*i*1.5,y:e.y+Math.sin(e.ca)*i*1.5,r:.9,life:.75,c:[255,80,30]});snd(150,.6,'sawtooth',.08,200)}
   if(e.stT>.75&&e.stT<1.45){e.dash=1;const ok=owBossMove(e,e.x+Math.cos(e.ca),e.y+Math.sin(e.ca),15,dt);if(!e.hitC&&Math.hypot(P.x-e.x,P.y-e.y)<1.5){e.hitC=1;hurt(e.dmg*1.3)}if(!ok)e.stT=1.45}if(e.stT>=1.45){e.dash=0;e.lockA=0;e.hitC=0;if(e.stT>1.8)S('idle')}}}};
function owHzStep(dt){if(!OWHZ.length)return;const out=[];for(const h of OWHZ){h.t+=dt;const d=Math.hypot(P.x-h.x,P.y-h.y);
  if(h.k=='spike'&&!h.hit&&h.t<.35&&d<h.r&&owPG()){h.hit=1;hurt(h.dmg)}
  if(h.k=='ring'){const R=h.r0+h.v*h.t;if(!h.hit&&Math.abs(d-R)<h.w+.25&&owPG()){h.hit=1;hurt(h.dmg)}}
  if(h.k=='pool'&&d<h.r&&owPG()){h.acc=(h.acc||0)+dt;if(h.acc>.5){h.acc=0;hurt(h.dps*.5)}}
  if(h.k=='rock'){const u=Math.min(1,h.t/h.life);h.x=h.x0+(h.tx-h.x0)*u;h.y=h.y0+(h.ty-h.y0)*u;const gz=owVz(h.tx,h.ty);h.zc=h.straight?h.z+(gz-h.z)*u:h.z*(1-u)+gz*u+Math.sin(u*Math.PI)*3.5;
   if(u>=1){try{boom(h.tx,h.ty,h.s>.6?1.1:.6)}catch(er){}snd(80,.3,'square',.1,-30);if(Math.hypot(P.x-h.tx,P.y-h.ty)<(h.s>.6?1.7:1.3))hurt(h.dmg);if(h.pool)out.push(Object.assign({k:'pool',x:h.tx,y:h.ty,r:1.3,life:h.fire?4:7,dps:(OWBA?OWBA.e.dmg:20)*.7,c:h.pool,t:0}));continue}}
  if(h.t>=h.life){if(h.then)try{h.then()}catch(er){}continue}out.push(h)}
 /* then() may have added more */for(const h of OWHZ)if(h.t===0&&!out.includes(h))out.push(h);OWHZ=out}
/* the prize: the lord's own weapon, rolled (its kind from a few, its name, damage, speed, colour and a gift) */
const OWBREW={thorn:{t:['Ninja sword'],gs:1,pre:['Verdant','Oakheart','Briarbound','Mossblood','Wildroot','Thornsworn','Elderbark'],hue:[80,150]},
 wyrm:{t:['Hand cannon','Scattergun','Lance'],pre:['Wyrmbone','Sandfang','Dunecaller','Sunscour'],hue:[25,45]},
 colossus:{t:['Sniper','Marksman','Quake hammer'],pre:['Rimeheart','Glacier','Frostbite','Avalanche'],hue:[185,215],perk:'freeze'},
 bog:{t:['Needler','Twin daggers','Rattler'],pre:['Mirefang','Bogmother\'s','Leechkiss','Swampsong'],hue:[95,130],perk:'leech'},
 scarecrow:{t:['Reaper axe','Fan gun','Flamethrower'],pre:['Harvest','Strawman\'s','Crowcaller','Last Sheaf'],hue:[30,50],perk:'burn'},
 cinder:{t:['Grenade launcher','Minigun','Reaper axe','Hand cannon'],pre:['Cinderborn','Ashen','Emberheart','Molten'],hue:[0,20],perk:'burn'}};
function owBossLoot(k,lv){const D=OWBREW[k],rn=(a,b)=>a+Math.random()*(b-a),t=D.t[Math.floor(Math.random()*D.t.length)],sv=R;R=Math.random;let w;try{w=genW(WT.find(x=>x.t==t)||WT[0])}finally{R=sv}
 const nouns={'Ninja sword':'Greatsword','Hand cannon':'Hand Cannon','Scattergun':'Scattergun','Lance':'Lance','Sniper':'Longrifle','Marksman':'Rifle','Quake hammer':'Maul','Needler':'Stinger','Twin daggers':'Fangs','Rattler':'Rattler','Reaper axe':'Reaper','Fan gun':'Fan','Flamethrower':'Torch','Grenade launcher':'Mortar','Minigun':'Gatling','MP40':'Machine Pistol'};
 const pre=D.pre[Math.floor(Math.random()*D.pre.length)],suf=Math.random()<.4?' '+['of the Deep','of Ruin','of Kings','of the Last Day','of Many Teeth'][Math.floor(Math.random()*5)]:'';
 w.dmg=Math.round(w.dmg*rn(2,2.45)*(1+lv*.03));w.rate*=rn(.95,1.2);w.hue=Math.round(rn(D.hue[0],D.hue[1]));w.lv=Math.max(15,lv+2);w.uq=k;w.price=900;w.epic=1;
 if(D.gs){w.gs=1;w.dmg=Math.round(w.dmg*2.1);w.rate*=rn(.58,.68);w.range=+(rn(2.4,2.75)).toFixed(2);w.arc=.75;w.kb=rn(.8,1.1);const pk2=['leech','burn','freeze',null][Math.floor(Math.random()*4)];if(pk2)w.perk=pk2}
 else if(D.perk&&Math.random()<.6&&!w.perk)w.perk=D.perk;
 w.name='★★ '+pre+' '+(nouns[t]||t)+suf;return w}
/* ---------------- hooks into the open world ---------------- */
function owZoneAt(x,y){if(!OWG||!OWG.zones)return null;const R_=OWG.regs[OWG.rgAt(x|0,y|0)];return R_&&R_.z!==undefined?OWG.zones[R_.z]:null}
function owDir(x,y){const dx=x-P.x,dy=y-P.y,a=Math.atan2(dy,dx),d=Math.hypot(dx,dy),N8=['east','south-east','south','south-west','west','north-west','north','north-east'];return d<40?'close by':N8[((Math.round(a/(Math.PI/4))%8)+8)%8]+' of here'}
function owLore(L){const Z=OWG.zones[L.z];return OWBK[L.k].lore.replace('{Z}',Z.nm.replace(/^The /,'the ')).replace('{D}',owDir(L.x,L.y))}
function owRumour(T){const left=OWG.lairs.filter(L=>!OW.bossDone[L.z]);let L=left.find(q=>q.k=='thorn');if(!L||Math.random()<.35&&left.length>1){L=left.slice().sort((a,b)=>Math.hypot(a.x-P.x,a.y-P.y)-Math.hypot(b.x-P.x,b.y-P.y))[Math.random()<.6?0:Math.floor(Math.random()*left.length)]}
 if(!L){choose('Innkeeper','"Quiet lately. Folk say every lord of the land is dead, and they say you did it."',[{n:'Thanks',d:''}],()=>{state='play'});return}
 OW.lk[L.z]=1;choose('Innkeeper','"'+owLore(L)+'"',[{n:'Thanks',d:'It is marked on your map.'}],()=>{state='play'});owSave()}
{const _ns=owNewState;owNewState=function(sd){return Object.assign(_ns(sd),{bossDone:{},lk:{},prayD:-1})}}
{const _ld=owContinue;owContinue=function(){_ld();if(OW){OW.bossDone=OW.bossDone||{};OW.lk=OW.lk||{};if(OW.prayD===undefined)OW.prayD=-1}}}
{const _st=owStart;owStart=function(){OWBA=null;OWHZ=[];_st()}}
{const _ew=owEnterWorld;owEnterWorld=function(pos){OWBA=null;OWHZ=[];_ew(pos)}}
{const _eu=owEnterUnder;owEnterUnder=function(...a){OWBA=null;OWHZ=[];_eu(...a)}}
{const _gw=owGenWild;owGenWild=function(){_gw();OWCAVE=OWG&&OWG.cave||null;OWCAVET=OWCAVE?owGeoTex('cave'):null}}
{const _nr=owNear;owNear=function(){const q=_nr();if(q||!OWA||OWA.k!='world'||!OWG||!OWG.lairs)return q;
 for(const L of OWG.lairs){const d=Math.hypot(L.x-P.x,L.y-P.y);if(d<2.3&&!OWBA&&!OW.bossDone[L.z]){const bread=L.k=='thorn'&&!(OW.inv.food&&OW.inv.food.bread>0);return{lair:L,t:bread?'A HOLLOW STUMP. IT WANTS BREAD':OWBK[L.k].act}}}
 for(const A of OWG.altars)if(Math.hypot(A.x-P.x,A.y-P.y)<1.6)return{altar:A,t:'PRAY'};return null}}
{const _us=owUse;owUse=function(){const q=owNear();if(q&&q.lair){keys={};mdown=0;const L=q.lair;if(L.k=='thorn'){if(!(OW.inv.food&&OW.inv.food.bread>0)){owMsg('IT WANTS BREAD. TRY THE STORE OR A DINER',3);return true}OW.inv.food.bread--;owMsg('YOU LEAVE THE BREAD. THE GROUND SHIFTS...',2.6)}
  setTimeout(()=>{if(OWA&&OWA.k=='world'&&!OWBA)owBossWake(L)},L.k=='thorn'?1400:300);snd(L.k=='wyrm'?180:L.k=='colossus'?1400:260,.8,L.k=='wyrm'?'triangle':'sine',.1,-60);return true}
 if(q&&q.altar){keys={};mdown=0;const fresh=OW.prayD!==OW.days;P.hp=P.mhp;OW.prayD=OW.days;const left=OWG.lairs.filter(L=>!OW.bossDone[L.z]).sort((a,b)=>Math.hypot(a.x-P.x,a.y-P.y)-Math.hypot(b.x-P.x,b.y-P.y));
  if(fresh&&left.length){const L=left[0];OW.lk[L.z]=1;choose('You pray','You feel whole again. Then, a vision: '+owLore(L),[{n:'Amen',d:'It is marked on your map.'}],()=>{state='play'})}else owMsg('YOU FEEL WHOLE AGAIN',2.4);snd(523,.5,'sine',.06,0);setTimeout(()=>snd(784,.6,'sine',.05,0),200);owSave();return true}
 return _us()}}
{const _sp=owStep;owStep=function(dt){_sp(dt);if(!OW||!OWA||state!='play')return;owHzStep(dt);if(OWBA&&!E.includes(OWBA.e))owBossEnd();
 if(OWA.k=='world'&&OWG.zones){const Z=owZoneAt(P.x,P.y);if(Z&&Z.id!==OWA.zid){const first=OWA.zid!==undefined;OWA.zid=Z.id;if(first&&!owTownAt(P.x,P.y))OWA.ban={t:3.6,nm:Z.nm,sub:OW.bossDone[Z.id]?'Its lord is dead':'Something rules here'}}
  for(const L of OWG.lairs){if(OW.bossDone[L.z])continue;const d=Math.hypot(L.x-P.x,L.y-P.y);if(d<13&&!L.seen){L.seen=1;OW.lk[L.z]=1;if(L.k=='thorn')owMsg('A SIGN: "BREAD FOR THE WARDEN. THEN RUN."',4.2);else owMsg('SOMETHING SLEEPS HERE',3)}if(d>30)L.seen=0}}}}
{const _kl=owKill;owKill=function(e){_kl(e);if(!e||!e.owm||!OW)return;const L=e.owlair;OW.bossDone[L.z]=1;OWHZ=[];const k=L.k,w=owBossLoot(k,L.lvl),m=300+L.lvl*40;P.money=Math.min(MAXM(),(P.money|0)+m);
 OWBA=null;E=E.filter(q=>!q.owsum||q.dead);snd(130,.6,'triangle',.1,300);setTimeout(()=>snd(196,.8,'triangle',.1,300),250);setTimeout(()=>snd(262,1,'triangle',.1,300),500);
 const n=Object.keys(OW.bossDone).length;OWA.ban={t:4,nm:OWBK[k].nm+' is dead',sub:n+' of 6 lords slain'};
 setTimeout(()=>{if(state!='play')return;choose(OWBK[k].nm+' falls','$'+m+' and its prize, made for no one else:',[{n:w.name,t:wtag(w),d:wdesc(w)+(w.gs?' A greatsword: slow, huge, every third swing spins.':''),w}],()=>{state='play';if(!owAddW(w))OW.stash.w.push(w),owMsg('NO ROOM: IT WENT TO YOUR TRUNK',3)});owSave()},1600)}}
{const _ls=owList;owList=function(L){_ls(L);if(!OW||!OWA||OWA.k!='world')return;
 if(OWBA&&!OWBA.e.dead&&!OWBA.e.hid){const e=OWBA.e,q=Math.floor(T*12),key=e.owm+'|'+e.st+'|'+q+'|'+(e.flash>0?1:0)+'|'+(e.ph2?1:0)+'|'+Math.round((e.anim||0)*12)+'|'+Math.round((e.rise||0)*10)+'|'+Math.round((e.tongue||0)*4);
  if(!e.mc||e.mc.k!==key)e.mc={k:key,m:owBossMesh(e)};L.push({q:12,cr:{x:e.x,y:e.y,z:e.z||0,s:1,yaw:Math.PI/2-e.fa,mesh:e.mc.m,life:99,flash:0},x:e.x,y:e.y})}
 for(const h of OWHZ){if(h.k=='tongue')continue;const m=owHzMesh(h);if(!m.length)continue;L.push({q:12,cr:{x:h.x,y:h.y,z:h.k=='rock'?h.zc||0:owVz(h.x,h.y),s:1,yaw:0,mesh:m,life:99,flash:0},x:h.x,y:h.y})}}}
{const _lt=owLights;owLights=function(){_lt();const w=SW&&SW.win;if(!OWG||!w)return;for(const c of OWG.clamps||[])if(c[0]>=w.x0&&c[1]>=w.y0&&c[0]<w.x1&&c[1]<w.y1)LT.push({x:c[0],y:c[1],z:.5+owVz(c[0],c[1]),r:4,c:c[2]?[.4,1,.7]:[.4,.85,1],k:1.2,dx:0,dy:0,fk:.05,ph:c[0]});
 if(OWBA){const e=OWBA.e,C={thorn:[.5,1,.4],wyrm:[1,.6,.2],colossus:[.5,.85,1],bog:[.7,1,.3],scarecrow:[1,.6,.2],cinder:[1,.35,.1]}[e.owm];LT.push({x:e.x,y:e.y,z:(e.z||0)+2.8,r:7,c:C,k:1.2,dx:0,dy:0,fk:.1,ph:0})}}}
{const _md=owMapDraw;owMapDraw=function(cv){_md(cv);if(!OWG||!OWG.zones)return;const c=cv.getContext('2d'),S=cv.width,k=S/OWWS,ex_=(x,y)=>OW.exp[((y/OWCS)|0)*OWNC+((x/OWCS)|0)];c.save();c.textAlign='center';c.textBaseline='middle';
 for(const Z of OWG.zones){c.font='bold 17px serif';c.fillStyle='rgba(90,30,20,.32)';c.fillText(Z.nm.toUpperCase(),Z.cx*k,Z.cy*k)}
 const ic=(x,y,ch,col,lab)=>{c.font='bold 14px sans-serif';c.lineWidth=3;c.strokeStyle='#1a1424';c.strokeText(ch,x*k,y*k);c.fillStyle=col;c.fillText(ch,x*k,y*k);if(lab){c.font='10px sans-serif';c.fillStyle='#2a1208';c.fillText(lab,x*k,y*k+12)}};
 for(const ch of OWG.churches)if(ex_(ch.x,ch.y))ic(ch.x,ch.y,'✝','#f4f0e0','Church');for(const[ci,cv2]of OWG.caves.entries())if(ex_(cv2.x,cv2.y)||OW.ck&&OW.ck[ci])ic(cv2.mx,cv2.my,'◖','#a0a0b0',cv2.nm);for(const cp of OWG.camps)if(ex_(cp.x,cp.y))ic(cp.x,cp.y,'▲','#d08040','Outlaws');
 for(const L of OWG.lairs){if(!ex_(L.x,L.y)&&!OW.lk[L.z])continue;const dn=OW.bossDone[L.z];ic(L.x,L.y,'☠',dn?'#808080':'#ff4a3a',(dn?'(dead) ':'')+OWBK[L.k].nm)}c.restore()}}
