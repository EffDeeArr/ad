/* ===== keypuz.js (0.9.487, more kinds 0.9.506): key puzzles. On some key-door floors (about 2 in 5) the key sits in a cage until you solve a small puzzle next to it.
   Any floor:
     PLATES  - three stone plates on the floor near the key; step on each one (they stay lit).
     TARGETS - three crystals floating near the key; shoot or hit each one (they stay lit).
     LEVERS  - three levers on the walls near the key; pull each one with the use key.
     WEIGHT  - a heavy plate by the cage and a crate somewhere near; carry the crate onto the plate. (Single player: co-op crates sync differently.)
   Past floor 5 also:
     ORDER   - four coloured crystals flash a tune when you come near; shoot them in that order. A wrong one resets it and the tune plays again.
     RACE    - four plates spread further out; the first one starts a 10 second clock, and if it runs out they all go dark.
   Placement is seeded, so co-op players get the same puzzle; each piece lit is shared (kdr k:'p', n = the piece, n = -1 = start over). ===== */
let KZ=null;
const KZ_ORDC=[[255,86,86],[255,206,70],[96,222,112],[96,160,255]],KZ_RACE=10;
const kzName={plates:'PLATE',targets:'CRYSTAL',levers:'LEVER',order:'CRYSTAL',race:'PLATE'};
function kzHint(t){return t=='plates'?'STEP ON THE 3 PLATES TO OPEN THE CAGE':t=='targets'?'SHOOT THE 3 CRYSTALS TO OPEN THE CAGE':t=='levers'?'PULL THE 3 LEVERS TO OPEN THE CAGE':t=='weight'?'PUT THE CRATE ON THE PLATE TO OPEN THE CAGE':t=='order'?'SHOOT THE CRYSTALS IN THE ORDER THEY FLASH':'STEP ON ALL 4 PLATES WITHIN '+KZ_RACE+' SECONDS'}
function kzGen(){KZ=null;if(!KD||!KD.key)return;try{
 const r=mul((((seed|0)^0x5a17c3)+(fl|0)*9109)>>>0);if(r()>=.42&&!window.KZFORCE)return;
 const solo=!(typeof CO=='function'&&CO()),late=(fl|0)>5,cr=typeof crOn=='function'&&crOn()&&solo;
 const pool=['plates','targets','levers'];if(cr)pool.push('weight');let type=pool[(r()*pool.length)|0];
 if(late&&r()<.45)type=r()<.5?'order':'race';if(window.KZFORCE)type=window.KZFORCE;
 const n=N,kx=KD.key.x|0,ky=KD.key.y|0,D=(typeof ksReach=='function'&&ksReach())?ksReach().D:null;
 const ok=i=>{const x=i%n,y=(i/n)|0;if(x<1||y<1||x>=n-1||y>=n-1||g[i]||(pit&&pit[i])||(blk&&blk[i])||(FH&&Math.abs(FH[i])>.05))return false;if(D&&D[i]<0)return false;if(typeof SECR!='undefined'&&SECR&&SECR.has&&SECR.has(i))return false;return true};
 const wallDir=i=>{for(const[dx,dy]of[[1,0],[-1,0],[0,1],[0,-1]]){const j=i+dy*n+dx;if(g[j]&&!(typeof SECR!='undefined'&&SECR&&SECR.has&&SECR.has(j)))return[dx,dy]}return null};
 const want=type=='order'||type=='race'?4:type=='weight'?1:3,dMin=type=='weight'?1.4:1.8,dMax=type=='race'?9:6,sep=type=='race'?3.2:2.2;
 const c=[];for(let y=ky-dMax;y<=ky+dMax;y++)for(let x=kx-dMax;x<=kx+dMax;x++){if(x<0||y<0||x>=n||y>=n)continue;const d=Math.hypot(x-kx,y-ky);if(d<dMin||d>(type=='weight'?2.6:dMax))continue;const i=y*n+x;if(!ok(i))continue;
  if(type=='levers'&&!wallDir(i))continue;
  if(type=='race'&&d<2.5)continue;
  /* targets float in the open with a clear line to the key */
  if((type=='targets'||type=='order')&&!swLosPt(kx+.5,ky+.5,.7,x+.5,y+.5,.65))continue;c.push([x,y,d])}
 if(c.length<want)return;
 for(let i=c.length-1;i>0;i--){const j=(r()*(i+1))|0;[c[i],c[j]]=[c[j],c[i]]}
 const pk=[];for(const q of c){if(pk.every(p=>Math.hypot(p[0]-q[0],p[1]-q[1])>=sep))pk.push(q);if(pk.length==want)break}
 if(pk.length<want)return;
 const it=pk.map(([x,y])=>{const o={x:x+.5,y:y+.5};if(type=='levers'){const w=wallDir(y*n+x);o.wx=w[0];o.wy=w[1]}return o});
 KZ={type,done:0,lit:new Array(want).fill(0),it,hintT:0,mesh:{},want};
 if(type=='order'){const s=[0,1,2,3];for(let i=3;i>0;i--){const j=(r()*(i+1))|0;[s[i],s[j]]=[s[j],s[i]]}KZ.seq=s;KZ.step=0;KZ.demoT=0;KZ.demoOn=-1}
 if(type=='race'){KZ.clock=0}
 if(type=='weight'){/* the crate goes 3 to 6 tiles away, reachable, not on the plate */const p=KZ.it[0],cc=[];for(let y=ky-6;y<=ky+6;y++)for(let x=kx-6;x<=kx+6;x++){if(x<0||y<0||x>=n||y>=n)continue;const d=Math.hypot(x+.5-p.x,y+.5-p.y);if(d<3||d>6)continue;const i=y*n+x;if(ok(i))cc.push([x,y])}
  if(!cc.length){KZ=null;return}const q=cc[(r()*cc.length)|0];const k=crNew('crate',q[0]+.5,q[1]+.5,0);k.kzw=1;CRT.push(k);KZ.crate=k}
}catch(e){KZ=null}}
function kzSay(t,d){try{kdSay(t,d)}catch(e){}}
function kzReset(net,msg){const z=KZ;if(!z||z.done)return;z.lit.fill(0);if(z.type=='order'){z.step=0;z.demoT=.8}if(z.type=='race')z.clock=0;
 try{snd(150,.3,'sawtooth',.06,-80)}catch(e){}if(msg)kzSay(msg,1.8);if(!net&&typeof CO=='function'&&CO())try{netSend({t:'kdr',fl,k:'p',n:-1})}catch(e){}}
function kzLight(i,net){const z=KZ;if(!z||z.done)return;if(i<0){kzReset(true,z.type=='race'?'TOO SLOW':'WRONG ORDER');return}if(z.lit[i])return;
 if(z.type=='order'&&z.seq[z.step]!==i){if(!net)kzReset(false,'WRONG ORDER');return}
 z.lit[i]=1;if(z.type=='order')z.step++;if(z.type=='race'&&!z.clock)z.clock=KZ_RACE;
 const k=z.lit.filter(Boolean).length;
 try{snd(z.type=='order'?[392,494,587,698][i]:440+k*220,.16,'triangle',.07,40)}catch(e){}
 if(!net&&typeof CO=='function'&&CO())try{netSend({t:'kdr',fl,k:'p',n:i})}catch(e){}
 if(k>=z.want)kzDone();else kzSay(kzName[z.type]+' '+k+' OF '+z.want,1.6)}
function kzDone(){const z=KZ;if(!z||z.done)return;z.done=1;try{for(const[dl,f]of[[0,523],[110,659],[220,784],[330,1047]])setTimeout(()=>snd(f,.18,'triangle',.07,50),dl)}catch(e){}kzSay('THE CAGE OPENS',2.6)}
/* shots: a shot fired (P.fsT changes) that points at a crystal in clear view lights it; a melee swing lights one within reach in front of you */
let KZFS=-9,KZMS=0;
function kzShotAt(z,list){const fired=P.fsT!==undefined&&P.fsT!==KZFS;KZFS=P.fsT;const swing=P.msd>0&&P.mse<P.msd&&!KZMS;KZMS=P.msd>0&&P.mse<P.msd;if(!fired&&!swing)return -1;
 let best=-1,bd=1e9;for(const i of list){const p=z.it[i],dx=p.x-P.x,dy=p.y-P.y,d=Math.hypot(dx,dy);if(d<.2)continue;
  let df=Math.atan2(dy,dx)-P.a;while(df>Math.PI)df-=2*Math.PI;while(df<-Math.PI)df+=2*Math.PI;
  const tol=Math.atan2(.24,d)+.03,hitIt=swing&&!fired?(d<1.9&&Math.abs(df)<.7):(Math.abs(df)<tol&&d<30&&swLosPt(P.x,P.y,(P.z||0)+EZ,p.x,p.y,.65));if(hitIt&&d<bd){bd=d;best=i}}return best}
function kzStep(dt){const z=KZ;if(!z||!KD||state!='play'||z.done)return;if(P.deadT>0)return;
 if(z.type=='plates'||z.type=='race'){for(let i=0;i<z.want;i++){const p=z.it[i];if(!z.lit[i]&&Math.hypot(P.x-p.x,P.y-p.y)<.42&&(P.z||0)<.3)kzLight(i)}
  if(z.type=='race'&&z.clock>0){const was=Math.ceil(z.clock);z.clock-=dt;const now=Math.ceil(z.clock);if(z.clock<=0)kzReset(false,'TOO SLOW');else if(now!==was&&now<=5){kzSay(now+'',.8);try{snd(880,.05,'square',.04)}catch(e){}}}}
 else if(z.type=='targets'){const i=kzShotAt(z,[0,1,2].filter(i=>!z.lit[i]));if(i>=0)kzLight(i)}
 else if(z.type=='order'){const i=kzShotAt(z,[0,1,2,3].filter(i=>!z.lit[i]));if(i>=0)kzLight(i);
  /* the tune: when you are near and have not started, the crystals light up one after another with a note each */
  const near=Math.hypot(P.x-KD.key.x,P.y-KD.key.y)<7;if(near&&z.step==0){z.demoT-=dt;if(z.demoT<=0){z.demoT=6;z.demo0=T}}
  z.demoOn=-1;if(z.demo0!==undefined&&z.step==0){const u=(T-z.demo0)/.6|0;if(u>=0&&u<4){z.demoOn=z.seq[u];if(z.demoU!==u+z.demo0){z.demoU=u+z.demo0;try{snd([392,494,587,698][z.demoOn],.22,'triangle',.06,20)}catch(e){}}}}}
 else if(z.type=='weight'){const p=z.it[0];for(const c of CRT){if(c===CRC)continue;if(Math.hypot(c.x-p.x,c.y-p.y)<.42&&(c.z||0)<.25&&Math.abs(c.vx||0)+Math.abs(c.vy||0)<.5){kzDone();break}}}
 /* a hint when you get near the caged key */
 z.hintT-=dt;if(z.hintT<=0&&Math.hypot(P.x-KD.key.x,P.y-KD.key.y)<3.2){z.hintT=6;kzSay(kzHint(z.type),3)}}
/* levers: pulled with the use key */
function kzLever(){const z=KZ;if(!z||z.done||z.type!='levers'||state!='play')return -1;let b=-1,bd=1.25;for(let i=0;i<3;i++){if(z.lit[i])continue;const p=z.it[i],d=Math.hypot(P.x-p.x,P.y-p.y);if(d<bd){bd=d;b=i}}return b}
function kzHud(){const i=kzLever();if(i<0)return;const uk=typeof kbName=='function'?kbName(KBC('use')):'F',t='['+uk+'] Pull the lever';
 ctx.save();ctx.font='8px "DotGothic16",monospace';ctx.textAlign='center';ctx.textBaseline='alphabetic';const w=ctx.measureText(t).width+12,x=LW/2,y=LH/2+34;ctx.fillStyle='#000b';ctx.fillRect(x-w/2,y-10,w,14);ctx.fillStyle='#ffe27a';ctx.fillText(t,x,y);ctx.restore()}
/* ---- meshes ---- */
function kzCageMesh(){if(KZ.mesh.c)return KZ.mesh.c;const{tb,bx}=LM,F=[],add=f=>{for(const q of f)F.push(q)},M=[70,74,88],DK=[38,40,50];
 for(let i=0;i<10;i++){const a=i/10*6.2832;add(bx(Math.cos(a)*.26,.38,Math.sin(a)*.26,.03,.76,.03,M))}
 add(tb(0,.02,0,.3,.3,.04,12,DK));add(tb(0,.76,0,.3,.3,.04,12,DK));add(tb(0,.8,0,.12,.12,.06,8,M));return KZ.mesh.c=F}
function kzPlateMesh(lit){const k=lit?'pl':'pu';if(KZ.mesh[k])return KZ.mesh[k];const{bx}=LM,F=[],add=f=>{for(const q of f)F.push(q)},K=KDC[KD.col].c;
 add(bx(0,.015,0,.62,.03,.62,[86,84,96]));add(bx(0,.035,0,.46,.02,.46,lit?K:[60,58,70],lit?{e:1}:{}));
 for(const[x,z]of[[-.2,-.2],[.2,-.2],[-.2,.2],[.2,.2]])add(bx(x,.05,z,.05,.012,.05,lit?[255,255,255]:[110,108,122],lit?{e:1}:{}));return KZ.mesh[k]=F}
/* the race plates: round, with a clock face notch */
function kzRaceMesh(lit){const k=lit?'rl':'ru';if(KZ.mesh[k])return KZ.mesh[k];const{bx,tb}=LM,F=[],add=f=>{for(const q of f)F.push(q)},K=KDC[KD.col].c;
 add(tb(0,.015,0,.34,.34,.03,14,[86,84,96]));add(tb(0,.035,0,.26,.26,.02,14,lit?K:[60,58,70]));add(bx(0,.05,-.1,.03,.012,.2,lit?[255,255,255]:[120,118,132],lit?{e:1}:{}));add(bx(.06,.05,0,.12,.012,.03,lit?[255,255,255]:[120,118,132],lit?{e:1}:{}));return KZ.mesh[k]=F}
/* the weight plate: wide and heavy, a crate's outline marked on it */
function kzWeightMesh(lit){const k=lit?'wl':'wu';if(KZ.mesh[k])return KZ.mesh[k];const{bx}=LM,F=[],add=f=>{for(const q of f)F.push(q)},K=KDC[KD.col].c,mk=lit?[255,255,255]:[150,140,110];
 add(bx(0,.02,0,.9,.04,.9,[70,66,74]));add(bx(0,.045,0,.78,.02,.78,lit?K:[96,90,80],lit?{e:1}:{}));
 for(const[x,z,w,d]of[[0,-.3,.6,.05],[0,.3,.6,.05],[-.3,0,.05,.6],[.3,0,.05,.6]])add(bx(x,.06,z,w,.012,d,mk,lit?{e:1}:{}));return KZ.mesh[k]=F}
function kzCrystalMesh(lit,col){const k=(lit?'cl':'cu')+(col?col.join(','):'');if(KZ.mesh[k])return KZ.mesh[k];const{bx}=LM,F=[],add=f=>{for(const q of f)F.push(q)};
 const K=col?(lit?col:col.map(v=>v*.45+40|0)):(lit?KDC[KD.col].c:[150,160,190]);
 add(bx(0,0,0,.16,.16,.16,K,{e:lit?1:0,rx:.785,rz:.615}));add(bx(0,0,0,.09,.26,.09,K,{e:lit?1:0}));return KZ.mesh[k]=F}
/* a lever on the wall: a plate, a pivot and a handle that points up (waiting) or down (pulled). Built facing -z (the wall) */
function kzLeverMesh(lit){const k=lit?'ll':'lu';if(KZ.mesh[k])return KZ.mesh[k];const{bx,tb}=LM,F=[],add=f=>{for(const q of f)F.push(q)},K=KDC[KD.col].c,IR=[70,72,84],DK=[40,40,48];
 add(bx(0,.58,-.47,.26,.42,.05,[96,92,104]));add(bx(0,.58,-.44,.2,.34,.02,DK));add(bx(0,.58,-.42,.08,.08,.06,IR));
 const a=lit?2.3:.75,L=.24,cy=.58+Math.cos(a)*L/2,cz=-.42+Math.sin(a)*L/2;add(bx(0,cy,cz,.035,L,.035,IR,{rx:a}));
 add(bx(0,.58+Math.cos(a)*L,-.42+Math.sin(a)*L,.07,.07,.07,lit?K:[200,60,60],lit?{e:1}:{}));
 add(bx(0,.84,-.45,.05,.05,.03,lit?K:[60,58,70],lit?{e:1}:{}));return KZ.mesh[k]=F}
function kzList(L){const z=KZ;if(!z||!KD||!SW||!SW.g3d)return;
 if(!z.done&&!KD.got){const k=KD.key;L.push({q:12,cr:{x:k.x,y:k.y,z:0,s:1,yaw:0,mesh:kzCageMesh(),life:99,flash:0},x:k.x,y:k.y})}
 for(let i=0;i<z.it.length;i++){const p=z.it[i],lit=!!(z.lit[i]||z.done);let mesh,zz=0,yaw=0;
  if(z.type=='plates')mesh=kzPlateMesh(lit);else if(z.type=='race')mesh=kzRaceMesh(lit);else if(z.type=='weight')mesh=kzWeightMesh(!!z.done);
  else if(z.type=='levers'){mesh=kzLeverMesh(lit);yaw=Math.atan2(-p.wx,p.wy)}
  else if(z.type=='order'){const on=lit||z.demoOn===i;mesh=kzCrystalMesh(on,KZ_ORDC[i]);zz=.6+Math.sin(T*2+i)*.05;yaw=T*(on?2.4:.8)+i}
  else{mesh=kzCrystalMesh(lit);zz=.6+Math.sin(T*2+i)*.05;yaw=T*(lit?2.4:.8)+i}
  L.push({q:12,cr:{x:p.x,y:p.y,z:zz,s:1,yaw,mesh,life:99,flash:0},x:p.x,y:p.y})}}
function kzLights(){const z=KZ;if(!z||!KD||z.done&&KD.got)return;const K=KDC[KD.col].c.map(v=>v/255);
 for(let i=0;i<z.it.length;i++){const p=z.it[i],on=z.lit[i]||z.done||(z.type=='order'&&z.demoOn===i),col=z.type=='order'?KZ_ORDC[i].map(v=>v/255):K;
  const h=z.type=='targets'||z.type=='order'?.6:z.type=='levers'?.6:.15;try{ltPush(p.x,p.y,h,on?1.8:1,on?col:[.55,.6,.75],.04,on?.9:.4)}catch(e){}}}
addEventListener('load',()=>{
 {const _sf=startFloor;startFloor=function(...a){KZ=null;const r=_sf.apply(this,a);try{kzGen()}catch(e){KZ=null}return r}}
 /* the key can't be picked up through the cage (a pickup that comes from the other player still counts) */
 {const _g=kdGot;kdGot=function(net){if(KZ&&!KZ.done&&!net){if(KD&&KD.bump<=0){KD.bump=1.6;kzSay('THE KEY IS CAGED: '+kzHint(KZ.type).replace(' TO OPEN THE CAGE',''),2.4)}return}return _g.apply(this,arguments)}}
 {const _n=kdNet;kdNet=function(o){if(o&&o.k=='p'){if(KZ&&o.fl==fl)kzLight(o.n|0,1);return}return _n.apply(this,arguments)}}
 {const _u=update;update=function(dt){try{kzStep(Math.min(dt,.1));kzLights()}catch(e){}return _u(dt)}}
 {const _l=swList;swList=function(...a){const L=_l.apply(this,a);try{if(Array.isArray(L))kzList(L)}catch(e){}return L}}
 /* the use key pulls a lever you are standing at */
 {const _c=chest;chest=function(){try{const i=kzLever();if(i>=0){kzLight(i);try{snd(120,.12,'square',.06,80)}catch(e){}return}}catch(e){}return _c.apply(this,arguments)}}
 {const _h=crHud;crHud=function(){try{kzHud()}catch(e){}return _h.apply(this,arguments)}}
});
