/* ===== keypuz.js (0.9.487): key puzzles. On some key-door floors (about 2 in 5) the key sits in a cage until you solve a small puzzle next to it:
     PLATES  - three stone plates on the floor near the key; step on each one (they stay lit).
     TARGETS - three crystals floating near the key; shoot or hit each one (they stay lit).
   Lighting all three opens the cage. Placement is seeded, so co-op players get the same puzzle; each piece lit is shared (kdr k:'p'). ===== */
let KZ=null;
function kzGen(){KZ=null;if(!KD||!KD.key)return;try{
 const r=mul((((seed|0)^0x5a17c3)+(fl|0)*9109)>>>0);if(r()>=.42)return;const type=r()<.5?'plates':'targets';
 const n=N,kx=KD.key.x|0,ky=KD.key.y|0,D=(typeof ksReach=='function'&&ksReach())?ksReach().D:null;
 const ok=i=>{const x=i%n,y=(i/n)|0;if(x<1||y<1||x>=n-1||y>=n-1||g[i]||(pit&&pit[i])||(blk&&blk[i])||(FH&&Math.abs(FH[i])>.05))return false;if(D&&D[i]<0)return false;if(typeof SECR!='undefined'&&SECR&&SECR.has&&SECR.has(i))return false;return true};
 const c=[];for(let y=ky-6;y<=ky+6;y++)for(let x=kx-6;x<=kx+6;x++){if(x<0||y<0||x>=n||y>=n)continue;const d=Math.hypot(x-kx,y-ky);if(d<1.8||d>6)continue;const i=y*n+x;if(!ok(i))continue;
  /* targets float in the open; plates want a cell with open floor round it */
  if(type=='targets'&&!swLosPt(kx+.5,ky+.5,.7,x+.5,y+.5,.65))continue;c.push([x,y,d])}
 if(c.length<3)return;
 /* pick three spread out: shuffle with the seeded roll, keep ones at least 2.2 apart */
 for(let i=c.length-1;i>0;i--){const j=(r()*(i+1))|0;[c[i],c[j]]=[c[j],c[i]]}
 const pk=[];for(const q of c){if(pk.every(p=>Math.hypot(p[0]-q[0],p[1]-q[1])>=2.2))pk.push(q);if(pk.length==3)break}
 if(pk.length<3)return;
 KZ={type,done:0,lit:[0,0,0],it:pk.map(([x,y])=>({x:x+.5,y:y+.5})),hintT:0,mesh:{}}
}catch(e){KZ=null}}
function kzLight(i,net){if(!KZ||KZ.done||KZ.lit[i])return;KZ.lit[i]=1;const n=KZ.lit.filter(Boolean).length;
 try{snd(440+n*220,.16,'triangle',.07,40)}catch(e){}
 if(!net&&typeof CO=='function'&&CO())try{netSend({t:'kdr',fl,k:'p',n:i})}catch(e){}
 if(n>=3){KZ.done=1;try{for(const[dl,f]of[[0,523],[110,659],[220,784],[330,1047]])setTimeout(()=>snd(f,.18,'triangle',.07,50),dl)}catch(e){}kdSay('THE CAGE OPENS',2.6)}
 else kdSay((KZ.type=='plates'?'PLATE ':'CRYSTAL ')+n+' OF 3',1.6)}
/* shots: a shot fired (P.fsT changes) that points at a crystal in clear view lights it; a melee swing lights one within reach in front of you */
let KZFS=-9,KZMS=0;
function kzStep(dt){const z=KZ;if(!z||!KD||state!='play'||z.done)return;if(P.deadT>0)return;
 if(z.type=='plates'){for(let i=0;i<3;i++){const p=z.it[i];if(!z.lit[i]&&Math.hypot(P.x-p.x,P.y-p.y)<.42&&(P.z||0)<.3)kzLight(i)}}
 else{const fired=P.fsT!==undefined&&P.fsT!==KZFS;KZFS=P.fsT;const swing=P.msd>0&&P.mse<P.msd&&!KZMS;KZMS=P.msd>0&&P.mse<P.msd;
  if(fired||swing)for(let i=0;i<3;i++){if(z.lit[i])continue;const p=z.it[i],dx=p.x-P.x,dy=p.y-P.y,d=Math.hypot(dx,dy);if(d<.2)continue;
   let df=Math.atan2(dy,dx)-P.a;while(df>Math.PI)df-=2*Math.PI;while(df<-Math.PI)df+=2*Math.PI;
   const tol=Math.atan2(.24,d)+.03;if(swing&&!fired?(d<1.9&&Math.abs(df)<.7):(Math.abs(df)<tol&&d<30&&swLosPt(P.x,P.y,(P.z||0)+EZ,p.x,p.y,.65)))kzLight(i)}}
 /* a hint when you get near the caged key */
 z.hintT-=dt;if(z.hintT<=0&&Math.hypot(P.x-KD.key.x,P.y-KD.key.y)<3.2){z.hintT=6;kdSay(z.type=='plates'?'STEP ON THE 3 PLATES TO OPEN THE CAGE':'SHOOT THE 3 CRYSTALS TO OPEN THE CAGE',3)}}
/* ---- meshes: a cage round the key, the plates, the crystals ---- */
function kzCageMesh(){if(KZ.mesh.c)return KZ.mesh.c;const{tb,bx}=LM,F=[],add=f=>{for(const q of f)F.push(q)},M=[70,74,88],DK=[38,40,50];
 for(let i=0;i<10;i++){const a=i/10*6.2832;add(bx(Math.cos(a)*.26,.38,Math.sin(a)*.26,.03,.76,.03,M))}
 add(tb(0,.02,0,.3,.3,.04,12,DK));add(tb(0,.76,0,.3,.3,.04,12,DK));add(tb(0,.8,0,.12,.12,.06,8,M));return KZ.mesh.c=F}
function kzPlateMesh(lit){const k=lit?'pl':'pu';if(KZ.mesh[k])return KZ.mesh[k];const{bx}=LM,F=[],add=f=>{for(const q of f)F.push(q)},K=KDC[KD.col].c;
 add(bx(0,.015,0,.62,.03,.62,[86,84,96]));add(bx(0,.035,0,.46,.02,.46,lit?K:[60,58,70],lit?{e:1}:{}));
 for(const[x,z]of[[-.2,-.2],[.2,-.2],[-.2,.2],[.2,.2]])add(bx(x,.05,z,.05,.012,.05,lit?[255,255,255]:[110,108,122],lit?{e:1}:{}));return KZ.mesh[k]=F}
function kzCrystalMesh(lit){const k=lit?'cl':'cu';if(KZ.mesh[k])return KZ.mesh[k];const{bx}=LM,F=[],add=f=>{for(const q of f)F.push(q)},K=lit?KDC[KD.col].c:[150,160,190];
 add(bx(0,0,0,.16,.16,.16,K,{e:lit?1:0,rx:.785,rz:.615}));add(bx(0,0,0,.09,.26,.09,K,{e:lit?1:0}));return KZ.mesh[k]=F}
function kzList(L){const z=KZ;if(!z||!KD||!SW||!SW.g3d)return;
 if(!z.done&&!KD.got){const k=KD.key;L.push({q:12,cr:{x:k.x,y:k.y,z:0,s:1,yaw:0,mesh:kzCageMesh(),life:99,flash:0},x:k.x,y:k.y})}
 for(let i=0;i<3;i++){const p=z.it[i],lit=!!z.lit[i];
  if(z.type=='plates')L.push({q:12,cr:{x:p.x,y:p.y,z:0,s:1,yaw:0,mesh:kzPlateMesh(lit),life:99,flash:0},x:p.x,y:p.y});
  else L.push({q:12,cr:{x:p.x,y:p.y,z:.6+Math.sin(T*2+i)*.05,s:1,yaw:T*(lit?2.4:.8)+i,mesh:kzCrystalMesh(lit),life:99,flash:0},x:p.x,y:p.y})}}
function kzLights(){const z=KZ;if(!z||!KD||z.done&&KD.got)return;const K=KDC[KD.col].c.map(v=>v/255);
 for(let i=0;i<3;i++){const p=z.it[i];try{ltPush(p.x,p.y,z.type=='plates'?.15:.6,z.lit[i]?1.8:1,z.lit[i]?K:[.55,.6,.75],.04,z.lit[i]?.9:.4)}catch(e){}}}
addEventListener('load',()=>{
 {const _sf=startFloor;startFloor=function(...a){KZ=null;const r=_sf.apply(this,a);try{kzGen()}catch(e){KZ=null}return r}}
 /* the key can't be picked up through the cage (a pickup that comes from the other player still counts) */
 {const _g=kdGot;kdGot=function(net){if(KZ&&!KZ.done&&!net){if(KD&&KD.bump<=0){KD.bump=1.6;kdSay(KZ.type=='plates'?'THE KEY IS CAGED: STEP ON THE 3 PLATES':'THE KEY IS CAGED: SHOOT THE 3 CRYSTALS',2.4)}return}return _g.apply(this,arguments)}}
 {const _n=kdNet;kdNet=function(o){if(o&&o.k=='p'){if(KZ&&o.fl==fl)kzLight(o.n|0,1);return}return _n.apply(this,arguments)}}
 {const _u=update;update=function(dt){try{kzStep(Math.min(dt,.1));kzLights()}catch(e){}return _u(dt)}}
 {const _l=swList;swList=function(...a){const L=_l.apply(this,a);try{if(Array.isArray(L))kzList(L)}catch(e){}return L}}
});
