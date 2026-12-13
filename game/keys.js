var KD_P=.86;
/* ===== keys.js (0.9.427): key doors =====
   About a quarter of ordinary dungeon floors (the floors secret.js and vert.js also use) lock the exit room behind coloured doors: every way into the
   room the exit portal stands in gets a heavy door marked with the key's colour (red, blue or yellow), and the key lies somewhere far from the start.
   Pick it up and the doors open as you walk up to them; without it they stay shut, and the portal won't take you even if you break in another way.
   The doors are solid to bodies, bullets and sight (they're checked alongside the breakable walls, so only on floors that have them).
   Planned from the seed and the floor with their own random numbers, so every co-op player gets the same floor. In co-op the key is shared: whoever
   picks it up, everyone has it, and a door one player opens opens for all ('kdr' messages). */
let KD=null;
const KDC={red:{c:[235,50,50],h:'#ff4a4a',n:'RED'},blue:{c:[60,120,255],h:'#5a8cff',n:'BLUE'},yellow:{c:[255,206,40],h:'#ffd23a',n:'YELLOW'}};
const KD_TH=.11;/* half the door's thickness */
function kdGen(f){KD=null;try{
 if(f.city||f.ctf||f.cq||f.hide||f.br||f.rail||f.west||f.wild||f.cust||f.mine||TH&&TH.mine)return;
 if(typeof REGF=='undefined'||!REGF||N!==REGN)return;if(typeof ARN!='undefined'&&ARN)return;if(bossFl)return;
 if(typeof SPCF!='undefined'&&SPCF||typeof CASF!='undefined'&&CASF||typeof SHOPF!='undefined'&&SHOPF||typeof CTDF!='undefined'&&CTDF)return;
 if(typeof MAPT!='undefined'&&MAPT||typeof OW!='undefined'&&OW||typeof BN!='undefined'&&BN.on)return;
 if((typeof NET!='undefined'&&NET||typeof DM!='undefined'&&DM)&&!(typeof CO=='function'&&CO()))return;
 if(typeof ROOFH!='undefined'&&ROOFH>0||typeof VXOFF!='undefined'&&VXOFF)return;
 if(fl==14||fl==29)return;/* the space elevator and the teleporter are the way out there */
 if(typeof rooms=='undefined'||!rooms||rooms.length<4||!ex)return;
 const r=mul((((seed|0)^0x6b3d9a1)+fl*77711)>>>0);if(r()>=KD_P)return;/* 0.9.506: rolled on most floors; some layouts can't be locked, and about half of dungeon floors end up with doors */
 const n=N,inR=(R_,x,y)=>x>=R_.x&&x<R_.x+R_.w&&y>=R_.y&&y<R_.y+R_.h;
 const R0=rooms.find(R_=>inR(R_,ex.x|0,ex.y|0));if(!R0||R0===rooms[0]||inR(R0,rooms[0].cx,rooms[0].cy))return;
 /* every open cell right outside the room, and which way the room is from it */
 const op=[];for(let x=R0.x;x<R0.x+R0.w;x++){op.push([x,R0.y-1,0,1]);op.push([x,R0.y+R0.h,0,-1])}for(let y=R0.y;y<R0.y+R0.h;y++){op.push([R0.x-1,y,1,0]);op.push([R0.x+R0.w,y,-1,0])}
 const doors=[];for(const[x,y,dx,dy]of op){if(x<1||y<1||x>=n-1||y>=n-1)continue;const i=y*n+x;if(g[i])continue;if(pit[i]||blk[i]||Math.abs(FH[i]||0)>.01)return;doors.push({x,y,dx,dy,i,o:0,st:0})}
 if(!doors.length||doors.length>4)return;
 /* each opening at most two cells wide (a corridor running along the room's side would need a gate as long as the wall) */
 const runs=[];for(const d of doors){const nb=doors.filter(q=>q!==d&&q.dx==d.dx&&q.dy==d.dy&&Math.abs(q.x-d.x)+Math.abs(q.y-d.y)==1);if(nb.length>1)return;if(nb.some(q=>doors.some(z=>z!==d&&z!==q&&z.dx==d.dx&&z.dy==d.dy&&Math.abs(z.x-q.x)+Math.abs(z.y-q.y)==1)))return}
 /* with the doors shut, the room must be out of reach from the start, and the start must reach somewhere far for the key */
 const shut=new Set(doors.map(d=>d.i)),D=new Int32Array(n*n).fill(-1),q=[],s0=rooms[0].cy*n+rooms[0].cx;if(g[s0])return;D[s0]=0;q.push(s0);
 for(let h=0;h<q.length;h++){const i=q[h],x=i%n,y=(i/n)|0;for(const[ax,ay]of[[1,0],[-1,0],[0,1],[0,-1]]){const X=x+ax,Y=y+ay;if(X<1||Y<1||X>=n-1||Y>=n-1)continue;const j=Y*n+X;if(D[j]>=0||g[j]||shut.has(j))continue;if(pit[j]&&!brg[j])continue;D[j]=D[i]+1;q.push(j)}}
 for(let y=R0.y;y<R0.y+R0.h;y++)for(let x=R0.x;x<R0.x+R0.w;x++)if(D[y*n+x]>=0)return;
 let mx=0;for(const i of q)mx=Math.max(mx,D[i]);
 const secC=i=>(typeof SECR!='undefined'?SECR:[]).some(s=>{const x=i%n,y=(i/n)|0;return x>=s.x&&x<s.x+s.w&&y>=s.y&&y<s.y+s.h});
 const chC=i=>CH.some(c=>((c.y|0)*n+(c.x|0))==i);
 const cand=q.filter(i=>{const x=i%n,y=(i/n)|0;if(D[i]<mx*.55||blk[i]||pit[i]||Math.abs(FH[i]||0)>.01||secC(i)||chC(i))return false;if(!rooms.some(R_=>R_!==rooms[0]&&inR(R_,x,y)))return false;
  /* not hard against a wall */let w=0;for(const[ax,ay]of[[1,0],[-1,0],[0,1],[0,-1]])if(g[(y+ay)*n+x+ax])w++;return w==0});
 if(!cand.length)return;const ki=cand[Math.floor(r()*cand.length)],col=['red','blue','yellow'][Math.floor(r()*3)];
 /* nobody stands in a doorway */
 for(const e of E){if(e.dead)continue;for(const d of doors)if((e.x|0)==d.x&&(e.y|0)==d.y){e.x+=d.dx;e.y+=d.dy}}
 KD={col,doors,key:{x:ki%n+.5,y:((ki/n)|0)+.5},got:0,R:R0,msg:'',msgT:0,bump:0,mesh:{}};
 /* 0.9.428: the exit room's walls are steel plate: they look different and they can't be broken, so the doors are the only way in */
 try{const ring=new Set(),mt=kdMetal(),ti=TX.length+1;TX.push(mt);if(TU&&TU!==TX)TU.push(mt);
  for(let y=R0.y-1;y<=R0.y+R0.h;y++)for(let x=R0.x-1;x<=R0.x+R0.w;x++){if(x<0||y<0||x>=n||y>=n)continue;const i=y*n+x;if(g[i]){g[i]=ti;ring.add(i)}}KD.ring=ring}catch(e){console.error(e)}
 kdMini()}catch(e){console.error(e);KD=null}}
/* steel plate for the exit room's walls: panels with dark seams, rivets in the corners, brushed streaks (its own noise, so the floor's random
   numbers aren't touched) */
function kdMetal(){const a=new Uint32Array(4096);let s=0x9e3779b9;const rn=()=>{s^=s<<13;s^=s>>>17;s^=s<<5;return(s>>>0)/4294967296};
 const st=[];for(let y=0;y<64;y++)st.push(rn()*.05);
 for(let y=0;y<64;y++)for(let x=0;x<64;x++){const px=x%32,py=y%32;let l=.36+st[y]+rn()*.025+((x>>5)+(y>>5)&1)*.035;
  if(px<2||py<2)l=.13;else if(px==2||py==2)l=.48;
  for(const[cx,cy]of[[6,6],[26,6],[6,26],[26,26]]){const d=Math.hypot(px-cx,py-cy);if(d<2.2)l=d<1.2?.7:.22}
  a[y*64+x]=hsl(212,.12,l)}return a}
/* the minimap: the doors in their colour */
function kdMini(){try{if(!KD)return;mg.fillStyle=KDC[KD.col].h;for(const d of KD.doors)if(d.o<1)mg.fillRect(d.x,d.y,1,1)}catch(e){}}
/* ---- the door as a box: across the corridor, in the middle of its cell ---- */
function kdBox(d){const H=WHT,b=d.o*H*.97;if(d.dx)return[d.x+.5-KD_TH,d.y,b,d.x+.5+KD_TH,d.y+1,H];return[d.x,d.y+.5-KD_TH,b,d.x+1,d.y+.5+KD_TH,H]}
function kdHitBox(x,y,z,r,h){if(!KD||!SW||!SW.g3d)return false;for(const d of KD.doors){if(d.o>=.99)continue;const b=kdBox(d);if(x+r>b[0]&&x-r<b[3]&&y+r>b[1]&&y-r<b[4]&&z+h>b[2]+.01&&z<b[5])return true}return false}
function kdRay(ox,oy,oz,dx,dy,dz,best){if(!KD||!SW||!SW.g3d)return -1;let bt=-1,bn=null;
 for(const d of KD.doors){if(d.o>=.99)continue;const b=kdBox(d);let t0=0,t1=best,nn=null;const o=[ox,oy,oz],v=[dx,dy,dz];let ok=true;
  for(let a=0;a<3;a++){if(Math.abs(v[a])<1e-12){if(o[a]<b[a]||o[a]>b[a+3]){ok=false;break}continue}let ta=(b[a]-o[a])/v[a],tb=(b[a+3]-o[a])/v[a],na=-1;if(ta>tb){const s=ta;ta=tb;tb=s;na=1}if(ta>t0){t0=ta;nn=[0,0,0];nn[a]=na}if(tb<t1)t1=tb;if(t0>t1){ok=false;break}}
  if(ok&&t0>0&&t0<best&&(bt<0||t0<bt)){bt=t0;bn=nn||[0,0,1]}}
 if(bt>=0&&bn){VXHN[0]=bn[0];VXHN[1]=bn[1];VXHN[2]=bn[2]}return bt}
/* ---- the meshes ---- */
function kdDoorMesh(){if(KD.mesh.d)return KD.mesh.d;const{tb,bx}=LM,F=[],add=f=>{for(const q of f)F.push(q)},H=WHT,K=KDC[KD.col].c,ST=[70,74,88],DK=[38,40,50],RV=[120,124,140];
 add(bx(0,H/2,0,.98,H,KD_TH*2,ST));
 for(const s of[-1,1]){const z=s*(KD_TH+.004);
  /* rivets round the edge, two heavy bands in the key's colour, and the key itself as the emblem */
  for(const y of[.12,H-.12])for(const x of[-.4,-.2,0,.2,.4])add(bx(x,y,z,.05,.05,.02,RV));
  add(bx(0,H*.22,z,.98,.09,.02,K,{e:1}));add(bx(0,H*.78,z,.98,.09,.02,K,{e:1}));
  add(bx(0,H*.5,z,.46,.46,.02,DK));
  add(tb(0,H*.56,z,.11,.11,.03,10,K,{e:1,rx:Math.PI/2,pv:[0,H*.56,z]}));add(tb(0,H*.56,z,.05,.05,.035,8,DK,{rx:Math.PI/2,pv:[0,H*.56,z]}));
  add(bx(0,H*.43,z,.04,.18,.025,K,{e:1}));add(bx(.04,H*.37,z,.05,.03,.025,K,{e:1}));add(bx(.04,H*.42,z,.04,.03,.025,K,{e:1}))}
 return KD.mesh.d=F}
function kdKeyMesh(){if(KD.mesh.k)return KD.mesh.k;const{tb,bx}=LM,F=[],add=f=>{for(const q of f)F.push(q)},K=KDC[KD.col].c,W=[255,255,255];
 /* the bow (a ring of small blocks), the shaft and the teeth, standing up */
 for(let i=0;i<18;i++){const a=i/18*6.2832;add(bx(Math.cos(a)*.075,.36+Math.sin(a)*.075,0,.03,.028,.035,K,{e:1,rz:a+Math.PI/2}))}
 add(bx(0,.2,0,.035,.25,.035,K,{e:1}));add(bx(.05,.1,0,.07,.035,.035,K,{e:1}));add(bx(.04,.16,0,.05,.03,.035,K,{e:1}));add(tb(0,.36,0,.02,.02,.045,6,W,{e:1,rx:Math.PI/2,pv:[0,.36,0]}));
 return KD.mesh.k=F}
function kdList(L){if(!KD||!SW||!SW.g3d)return;
 for(const d of KD.doors){if(d.o>=.99)continue;L.push({q:12,cr:{x:d.x+.5,y:d.y+.5,z:d.o*WHT*.97,s:1,yaw:d.dx?Math.PI/2:0,mesh:kdDoorMesh(),life:99,flash:0},x:d.x+.5,y:d.y+.5})}
 if(!KD.got){const k=KD.key;L.push({q:12,cr:{x:k.x,y:k.y,z:.22+Math.sin(T*2.5)*.05,s:1,yaw:T*1.8,mesh:kdKeyMesh(),life:99,flash:0},x:k.x,y:k.y})}}
/* ---- picking up, opening, the portal ---- */
function kdSay(t,d){if(KD){KD.msg=t;KD.msgT=d||2.6}}
function kdGot(net){if(!KD||KD.got)return;KD.got=1;const K=KDC[KD.col];kdSay('YOU HAVE THE '+K.n+' KEY');try{for(const[dl,f]of[[0,660],[90,880],[180,1320]])setTimeout(()=>snd(f,.14,'triangle',.07,60),dl)}catch(e){}
 if(!net&&typeof CO=='function'&&CO())try{netSend({t:'kdr',fl,k:'g'})}catch(e){}}
function kdOpen(d,net){if(d.st)return;d.st=1;try{snd(55,1.1,'sawtooth',.07,25,{x:d.x+.5,y:d.y+.5,r:6});snd(180,.5,'square',.03,-120,{x:d.x+.5,y:d.y+.5,r:6})}catch(e){}
 if(!net&&typeof CO=='function'&&CO())try{netSend({t:'kdr',fl,k:'o',n:KD.doors.indexOf(d)})}catch(e){}}
function kdStep(dt){const k=KD;if(!k||state!='play')return;if(!SW||!SW.g3d||!VX){/* no breakable-wall world here: no doors either */KD=null;return}
 if(k.msgT>0)k.msgT-=dt;k.bump-=dt;
 for(const d of k.doors)if(d.st&&d.o<1){d.o=Math.min(1,d.o+dt*.7);if(d.o>=1){try{mg.fillStyle='#6d6688';mg.fillRect(d.x,d.y,1,1)}catch(e){}}}
 if(P.deadT>0)return;
 if(!k.got&&Math.hypot(P.x-k.key.x,P.y-k.key.y)<.6&&Math.abs((P.z||0)-0)<.6)kdGot();
 for(const d of k.doors){if(d.st)continue;const cx=d.x+.5,cy=d.y+.5,dd=Math.hypot(P.x-cx,P.y-cy);if(k.got){if(dd<1.4)kdOpen(d)}else if(dd<.95&&k.bump<=0){k.bump=2.2;kdSay('YOU NEED THE '+KDC[k.col].n+' KEY');try{snd(110,.18,'square',.06,-30);snd(90,.22,'square',.05,-20)}catch(e){}}}
 /* the light the key gives off */
 if(!k.got)try{ltPush(k.key.x,k.key.y,.5,2.4,KDC[k.col].c.map(v=>v/255),.05,1.1)}catch(e){}
 /* the portal won't take you without it */
 if(!k.got&&ex&&Math.hypot(P.x-ex.x,P.y-ex.y)<1.6)try{EXARM=0;if(open&&k.bump<=0&&Math.hypot(P.x-ex.x,P.y-ex.y)<.7){k.bump=2.2;kdSay('THE PORTAL NEEDS THE '+KDC[k.col].n+' KEY')}}catch(e){}}
function kdHud(){const k=KD;if(!k||state!='play'||typeof ctx=='undefined')return;const c=ctx,K=KDC[k.col];c.save();c.setTransform(U,0,0,U,0,0);const lh=c.canvas.height/U;
 c.textAlign='center';c.textBaseline='middle';
 if(k.msgT>0&&k.msg){c.globalAlpha=Math.min(1,k.msgT*1.5);c.font='bold 11px "DotGothic16",monospace';c.fillStyle='#000';c.fillText(k.msg,LW/2+1,lh*.36+1);c.fillStyle=K.h;c.fillText(k.msg,LW/2,lh*.36);c.globalAlpha=1}
 /* the key, once held: a little key by the minimap side of the screen */
 if(k.got){const x=LW-14,y=lh*.5;c.lineWidth=2;c.strokeStyle='#000';c.fillStyle=K.h;c.beginPath();c.arc(x,y-5,3.2,0,6.2832);c.stroke();c.strokeStyle=K.h;c.lineWidth=1.6;c.beginPath();c.arc(x,y-5,3.2,0,6.2832);c.stroke();c.fillStyle='#000';c.fillRect(x-1.3,y-2.5,2.6,9);c.fillStyle=K.h;c.fillRect(x-.7,y-2,1.4,8);c.fillRect(x,y+3,2.5,1.2);c.fillRect(x,y+5,2,1.2)}
 c.restore()}
function kdNet(o){if(!KD||o.fl!=fl)return;if(o.k=='g')kdGot(1);else if(o.k=='o'){const d=KD.doors[o.n|0];if(d){KD.got=1;kdOpen(d,1)}}}
addEventListener('load',()=>{
 {const _sg=secGen;secGen=function(f){const r=_sg.apply(this,arguments);try{kdGen(f||{})}catch(e){console.error(e)}return r}}
 {const _sf=startFloor;startFloor=function(...a){KD=null;return _sf.apply(this,a)}}
 {const _sc=spcCell;spcCell=function(i){return _sc(i)||!!(KD&&KD.ring&&KD.ring.has(i))}}
 {const _h=vxHit;vxHit=function(x,y,z,r,h){return _h(x,y,z,r,h)||kdHitBox(x,y,z,r,h)}}
 {const _r=vxRay;vxRay=function(ox,oy,oz,dx,dy,dz,best){const t=_r(ox,oy,oz,dx,dy,dz,best),n0=[VXHN[0],VXHN[1],VXHN[2]];const lim=t>=0&&t<best?t:best;const u=kdRay(ox,oy,oz,dx,dy,dz,lim);if(u>=0)return u;VXHN[0]=n0[0];VXHN[1]=n0[1];VXHN[2]=n0[2];return t}}
 {const _u=update;update=function(dt){try{kdStep(Math.min(dt,.1))}catch(e){console.error(e)}return _u(dt)}}
 {const _l=swList;swList=function(...a){const L=_l.apply(this,a);try{if(Array.isArray(L))kdList(L)}catch(e){}return L}}
 {const _r=render;render=function(...a){const r=_r.apply(this,a);try{kdHud()}catch(e){}return r}}
 {const _om=onMsg;onMsg=function(o){if(o&&o.t=='kdr'){try{kdNet(o)}catch(er){}return}return _om(o)}}
});
