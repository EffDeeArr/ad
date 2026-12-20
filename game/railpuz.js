/* ===== railpuz.js (0.9.488): the railway wreck. On half the railway floors a crashed wagon blocks the far end of the tunnel, short of the exit.
   Somewhere back down the line lies a bundle of dynamite: pick it up (use key), carry it to the wreck, plant it in front (use key), get back.
   Four seconds later it blows and the way is open. Seeded, so co-op players get the same wreck; picking up and planting are shared (kdr k:'y'). ===== */
let RZ=null,RZUSE=0;
function rzGen(){RZ=null;try{
 if(!GR||!GR.rail||typeof RAILD=='undefined'||!RAILD||!SW||!SW.g3d)return;if((typeof NET!='undefined'&&NET||typeof DM!='undefined'&&DM)&&!(typeof CO=='function'&&CO()))return;
 const r=mul((((seed|0)^0x2e1a77)+(fl|0)*6151)>>>0);if(r()>=.5)return;
 const P2=RAILD.path,n=N;if(!P2||P2.length<24)return;
 /* the wreck: on a straight bit of track a few cells short of the tunnel mouth */
 let kb=-1;for(let k=P2.length-3;k>P2.length-12;k--){const a=P2[k-1],b=P2[k],c=P2[k+1];if(!a||!c)continue;if(b[0]-a[0]==c[0]-b[0]&&b[1]-a[1]==c[1]-b[1]){kb=k;break}}if(kb<0)return;
 const[cx,cy]=P2[kb],dx=P2[kb+1][0]-cx,dy=P2[kb+1][1]-cy,px=-dy,py=dx;
 const wx=cx+.5,wy=cy+.5,box=dx?(dx>0?[wx-.7,wy-1.5,wx+1.1,wy+1.5]:[wx-1.1,wy-1.5,wx+.7,wy+1.5]):(dy>0?[wx-1.5,wy-.7,wx+1.5,wy+1.1]:[wx-1.5,wy-1.1,wx+1.5,wy+.7]);
 if(Math.hypot(wx-P.x,wy-P.y)<6||ex&&Math.hypot(wx-ex.x,wy-ex.y)<1.5)return;
 /* the dynamite: in a side chamber if there is one on the near half of the line, otherwise against a tunnel wall 30-60% of the way along */
 const free=(x,y)=>{const i=y*n+x;return x>0&&y>0&&x<n-1&&y<n-1&&!g[i]&&!(blk&&blk[i])&&!(pit&&pit[i])};let dyn=null;
 const cand=[];for(const ch of RAILD.chambers||[]){const mid=[ch.x+(ch.w>>1),ch.y+(ch.h>>1)];let near=1e9,kk=0;P2.forEach((p,k)=>{const d=Math.hypot(p[0]-mid[0],p[1]-mid[1]);if(d<near){near=d;kk=k}});if(kk<kb-6)for(let y=ch.y;y<ch.y+ch.h;y++)for(let x=ch.x;x<ch.x+ch.w;x++)if(free(x,y))cand.push([x,y])}
 if(!cand.length)for(let k=Math.floor(P2.length*.3);k<Math.floor(P2.length*.6)&&k<kb-6;k++){const[a,b]=P2[k];for(const[ox,oy]of[[1,0],[-1,0],[0,1],[0,-1]]){const x=a+ox,y=b+oy;if(free(x,y)&&!(RAILD.TR&&RAILD.TR.has(y*n+x)))cand.push([x,y])}}
 if(!cand.length)return;const[qx,qy]=cand[(r()*cand.length)|0];dyn={x:qx+.5,y:qy+.5};
 RZ={wx,wy,dx,dy,px,py,box,dyn,st:0,carry:0,pl:null,fuse:0,open:0,msgT:0,msg:'',bump:0,mesh:{}};
 /* the plant spot: just in front of the wreck on the side you come from */
 RZ.ps={x:wx-dx*1.15,y:wy-dy*1.15};RZ.parts=rzParts();
}catch(e){RZ=null}}
function rzSay(t,d){if(RZ){RZ.msg=t;RZ.msgT=d||2.6}}
function rzPick(net){if(!RZ||RZ.st)return;RZ.st=1;if(!net){RZ.carry=1;rzSay('YOU HAVE THE DYNAMITE: PLANT IT AT THE WRECK',3);try{snd(300,.06,'triangle',.05,120)}catch(e){}if(typeof CO=='function'&&CO())try{netSend({t:'kdr',fl,k:'y',n:1})}catch(e){}}}
function rzPlant(net){if(!RZ||RZ.st>=2)return;RZ.st=2;RZ.carry=0;RZ.pl={x:RZ.ps.x,y:RZ.ps.y};RZ.fuse=4;rzSay('GET BACK!',2.5);try{snd(900,.12,'square',.03,-200)}catch(e){}
 if(!net&&typeof CO=='function'&&CO())try{netSend({t:'kdr',fl,k:'y',n:2})}catch(e){}}
/* the blast is a short cutscene: the camera steps back down the tunnel, the charge goes, the wreck goes up in three more blasts and comes apart,
   pieces fly down the tunnel and tumble, fire and dust, then control comes back. */
function rzBlow(){const z=RZ;if(!z||z.open)return;z.open=1;z.st=3;
 const L=(lx,lz)=>rzW(lx,lz),cand=[[.9,-4.6],[0,-4.4],[-.9,-4.6],[0,-3.6],[0,-3]];let cam=null;
 for(const[a,b]of cand){const w=L(a,b),i=(w[1]|0)*N+(w[0]|0);if(!g[i]&&!(blk&&blk[i])){cam=w;break}}if(!cam)cam=L(0,-3);
 z.cs={t:0,cam,save:{x:P.x,y:P.y,a:P.a,pt:P.pt,inv:P.inv},hurt:(()=>{const x=z.pl?z.pl.x:z.wx,y=z.pl?z.pl.y:z.wy,d=Math.hypot(P.x-x,P.y-y);return d<2.6?Math.round(45*(1-d/2.6)):0})(),ev:0};
 rzSay('',0)}
function rzCsBoom(x,y,r,zz,big){try{boom(x,y,r,zz)}catch(e){}
 try{for(let k=0;k<(big?60:28);k++){const a=Math.random()*6.283,sp=(big?3:2)+Math.random()*(big?7:4);ptcPush({x,y,z:zz,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp,vz:1+Math.random()*(big?7:4),life:.7+Math.random()*.9,l0:1.4,t:S.spark,s:.06+Math.random()*.14,g:7},zz)}
  for(let k=0;k<(big?26:12);k++){const a=Math.random()*6.283,sp=.6+Math.random()*1.8;ptcPush({x:x+Math.cos(a)*.3,y:y+Math.sin(a)*.3,z:zz,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp,vz:.4+Math.random()*1.4,life:1.6+Math.random()*1.4,l0:3,t:S.dust,s:.35+Math.random()*.5,g:-.3},zz)}}catch(e){}
 try{snd(big?38:55,big?2.2:1.2,'sawtooth',big?.16:.1,-18);snd(big?70:90,big?1.4:.8,'square',big?.1:.07,-40);snd(big?140:180,.5,'triangle',.08,-90);if(big&&typeof sfxDuck=='function')sfxDuck(.6,.8)}catch(e){}
 RZ.cs.shk=Math.max(RZ.cs.shk||0,big?.09:.05);RZ.cs.fl=Math.max(RZ.cs.fl||0,big?1:.6)}
function rzCsStep(dt){const z=RZ,c=z&&z.cs;if(!c)return;c.t+=dt;const t=c.t;
 /* the camera: still, a slow push in, shaking with each blast */
 keys={};mdown=0;P.inv=Math.max(P.inv||0,1);P.vx=P.vy=0;try{if(c.xh===undefined)c.xh=XH.on;XH.on=1}catch(e){}/* the crosshair goes through xhDraw (hidden) while XH.on */
 const tw=rzW(0,.1),push=Math.min(1,t/3.4)*.6,dx=tw[0]-c.cam[0],dy=tw[1]-c.cam[1],d=Math.hypot(dx,dy)||1;
 P.x=c.cam[0]+dx/d*push;P.y=c.cam[1]+dy/d*push;c.shk=(c.shk||0)*Math.exp(-dt*3.2);c.fl=(c.fl||0)*Math.exp(-dt*4);
 P.a=Math.atan2(dy,dx)+(Math.random()-.5)*c.shk;P.pt=.06+(Math.random()-.5)*c.shk;
 const ev=[[.55,()=>rzCsBoom(z.pl.x,z.pl.y,1.5,.3,0)],[.85,()=>{const w=rzW(-1,.1);rzCsBoom(w[0],w[1],1.2,.6,0)}],[1.1,()=>{const w=rzW(1,.2);rzCsBoom(w[0],w[1],1.2,.7,0)}],
  [1.35,()=>{rzCsBoom(z.wx,z.wy,1.8,.8,1);rzBreakUp()}],[1.9,()=>{const w=rzW(.3,.7);rzCsBoom(w[0],w[1],1,1.4,0)}]];
 while(c.ev<ev.length&&t>=ev[c.ev][0]){ev[c.ev][1]();c.ev++}
 /* the fire after: flickering light where the wreck was */
 if(t>.55)try{const f=Math.max(0,1-(t-1.35)/4);ltPush(z.wx,z.wy,.6,4+Math.random()*1.5,[1,.5+Math.random()*.15,.18],.25*f+.05,2.2*f+.3)}catch(e){}
 if(t>=4.2){try{XH.on=c.xh}catch(e){}const s=c.save;P.x=s.x;P.y=s.y;P.a=s.a;P.pt=s.pt;P.inv=s.inv||0;z.cs=null;if(c.hurt>0&&!(P.deadT>0))try{hurt(c.hurt)}catch(e){}rzSay('THE WAY IS CLEAR',2.6)}}
/* local wreck frame (x across the tunnel, z down the line away from you) to the map */
function rzW(lx,lz){const z=RZ,yw=Math.atan2(z.dx,z.dy),c=Math.cos(yw),s=Math.sin(yw);return[z.wx+lx*c+lz*s,z.wy-lx*s+lz*c]}
function rzBreakUp(){const z=RZ;z.fly=1;for(const p of z.parts){const sx=Math.sign(p.o[0])||((Math.random()-.5)>0?1:-1);p.v=[sx*(1+Math.random()*2.5),3+Math.random()*4.5,4+Math.random()*6];p.w=[(Math.random()-.5)*8,(Math.random()-.5)*6,(Math.random()-.5)*8];p.r=[0,0,0];p.p=p.o.slice()}}
function rzFlyStep(dt){const z=RZ;if(!z||!z.fly)return;z.flyT=(z.flyT||0)+dt;for(const p of z.parts){if(p.rest)continue;p.v[1]-=9.8*dt;for(let k=0;k<3;k++){p.p[k]+=p.v[k]*dt;p.r[k]+=p.w[k]*dt}
  if(p.p[1]<p.h){p.p[1]=p.h;p.v[1]=-p.v[1]*.35;p.v[0]*=.6;p.v[2]*=.6;p.w=p.w.map(v=>v*.6);if(Math.abs(p.v[1])<.6&&Math.hypot(p.v[0],p.v[2])<.5)p.rest=1}
  /* the tunnel walls */if(Math.abs(p.p[0])>1.3){p.p[0]=Math.sign(p.p[0])*1.3;p.v[0]=-p.v[0]*.4}}}
function rzHit(x,y,z,r,h){const q=RZ;if(!q||q.open)return false;const b=q.box;return x+r>b[0]&&x-r<b[2]&&y+r>b[1]&&y-r<b[3]}
function rzRay(ox,oy,oz,dx,dy,dz,best){const q=RZ;if(!q||q.open)return -1;const b=[q.box[0],q.box[1],-1,q.box[2],q.box[3],9];let t0=0,t1=best,nn=null;const o=[ox,oy,oz],v=[dx,dy,dz];
 for(let a=0;a<3;a++){if(Math.abs(v[a])<1e-12){if(o[a]<b[a]||o[a]>b[a+3])return -1;continue}let ta=(b[a]-o[a])/v[a],tb=(b[a+3]-o[a])/v[a],na=-1;if(ta>tb){const s=ta;ta=tb;tb=s;na=1}if(ta>t0){t0=ta;nn=[0,0,0];nn[a]=na}if(tb<t1)t1=tb;if(t0>t1)return -1}
 if(t0>0&&t0<best){const m=nn||[0,0,1];if(typeof VXHN!='undefined'){VXHN[0]=m[0];VXHN[1]=m[1];VXHN[2]=m[2]}return t0}return -1}
function rzStep(dt){const z=RZ;if(!z||state!='play')return;if(z.msgT>0)z.msgT-=dt;z.bump-=dt;rzFlyStep(dt);if(z.cs){rzCsStep(dt);return}
 if(z.st==2&&!z.open){z.fuse-=dt;if(Math.random()<.6)try{ptcPush({x:z.pl.x,y:z.pl.y,z:.32,vx:(Math.random()-.5)*1.2,vy:(Math.random()-.5)*1.2,vz:1+Math.random()*1.5,life:.35,l0:.35,t:S.spark,s:.05,g:6},.32)}catch(e){}
  if(Math.floor(z.fuse*4)!==Math.floor((z.fuse+dt)*4))try{snd(1200,.03,'square',.02,0)}catch(e){}if(z.fuse<=0)rzBlow()}
 if(!z.open)try{ltPush(z.wx-z.dx*.9,z.wy-z.dy*.9,.9,3.2,[1,.62,.3],.06,1.1);if(z.st<1)ltPush(z.dyn.x,z.dyn.y,.25,1.6,[1,.45,.2],.04,.6);if(z.st==2)ltPush(z.pl.x,z.pl.y,.3,2.2,[1,.6,.25],.1,1.2)}catch(e){}
 if(P.deadT>0){RZUSE=0;return}
 const kc=(()=>{try{return KBC('use')}catch(e){return'KeyF'}})(),dn=!!keys[kc],press=dn&&!RZUSE;RZUSE=dn;
 const dW=Math.hypot(P.x-z.ps.x,P.y-z.ps.y),dD=z.st<1?Math.hypot(P.x-z.dyn.x,P.y-z.dyn.y):9;
 z.near=z.st<1&&dD<1.2?'pick':z.carry&&z.st==1&&dW<1.6?'plant':'';
 if(press&&z.near=='pick')rzPick();else if(press&&z.near=='plant')rzPlant();
 /* walking up to the wreck without the dynamite */
 if(!z.open&&!z.carry&&z.st<2&&Math.hypot(P.x-z.wx,P.y-z.wy)<2.2&&z.bump<=0){z.bump=4;rzSay('A WRECK BLOCKS THE TUNNEL: FIND THE DYNAMITE',3)}}
/* ---- the wreck, the rubble round it, the dynamite ---- */
/* the wreck: a boxcar on its side, jammed wall to wall across the tunnel, a second car piled on top of it up to the roof, rock and rails round it.
   It is built as separate pieces so the blast can throw them apart. */
function rzRot(F,rx,rz){const cx=Math.cos(rx),sx=Math.sin(rx),cz=Math.cos(rz),sz=Math.sin(rz),f=v=>{let[x,y,z]=v;const x1=x*cz-y*sz,y1=x*sz+y*cz;return[x1,y1*cx-z*sx,y1*sx+z*cx]};return F.map(q=>Object.assign({},q,{p:q.p.map(f),n:q.n?f(q.n):q.n}))}
function rzParts(){const{bx,tb}=LM,RU=[146,58,40],RU2=[118,46,32],RUL=[176,86,58],DK=[36,34,38],WH=[64,62,68],RK=[98,92,88],RK2=[72,68,66],RL=[120,118,128],YW=[210,170,60];
 const P=[],part=(o,h,build,rx,rz)=>{const F=[],add=f=>{for(const q of f)F.push(q)};build(add);P.push({o,h,F:rzRot(F,rx||0,rz||0)})};
 /* car 1, in three pieces along its length: body, ribs, the underframe and bogies facing you */
 for(const k of[-1,0,1]){const w=1.16,x0=k*w;part([x0,.56,0],.5,add=>{add(bx(0,0,0,w,1.1,.96,RU));for(const r of[-.38,0,.38])add(bx(r,0,-.5,.06,1.06,.04,RU2));add(bx(0,.56,0,w,.04,1,RUL));add(bx(0,-.56,0,w,.04,1,RU2));
   add(bx(0,-.05,-.52,w*.98,.12,.05,DK));add(bx(0,.3,-.52,w*.98,.08,.05,DK));
   if(k){add(bx(0,.12,-.6,.56,.34,.12,DK));for(const dz of[-.18,.18])add(tb(dz,.12,-.7,.15,.15,.08,10,WH,{rx:Math.PI/2,pv:[dz,.12,-.7]}));}
   else{add(bx(0,.1,-.53,.5,.62,.04,RU2));add(bx(0,.1,-.555,.04,.5,.02,YW))}},0,k*.05+.06)}
 /* car 2 on top, tipped up to the roof */
 for(const k of[-1,1])part([k*.75+.15,1.5,.55],.4,add=>{add(bx(0,0,0,1.5,.72,.9,RU2));for(const r of[-.5,0,.5])add(bx(r,0,-.47,.06,.7,.04,RU));add(bx(0,.37,0,1.5,.04,.94,RUL))},0,k*-.18-.1);
 /* rock spilled at both walls and down from the roof */
 for(const sx of[-1,1])part([sx*1.32,.32,-.55],.3,add=>{for(let k=0;k<6;k++){const a=k*1.9+sx,x=((k*37)%5-2)*.07,y=((k*13)%3)*.12-.1,zz=((k*29)%4-1.5)*.1;add(bx(x,y,zz,.3,.26,.28,k%2?RK:RK2,{ry:a}))}});
 part([-1.0,1.95,.15],.3,add=>{for(let k=0;k<4;k++)add(bx(k*.18-.3,((k*17)%3)*.06,((k*11)%3)*.1-.1,.34,.22,.3,k%2?RK2:RK,{ry:k*1.3}))});
 /* torn-up rails */
 part([-.35,.35,-.75],.2,add=>{add(bx(0,0,0,.06,.06,1.1,RL,{rx:-.7}));add(bx(.45,-.05,.1,.06,.06,.9,RL,{rx:-.5,ry:.3}))});
 return P}
function rzDynMesh(){if(RZ.mesh.d)return RZ.mesh.d;const{bx,tb}=LM,F=[],add=f=>{for(const q of f)F.push(q)},RD=[196,44,34],BD=[60,50,40],FU=[230,220,200];
 for(const[x,z]of[[-.045,-.04],[.045,-.04],[0,.035],[-.045,.11],[.045,.11]])add(tb(x,.15,z-.03,.038,.038,.26,8,RD));
 add(bx(0,.09,0,.15,.035,.17,BD));add(bx(0,.21,0,.15,.035,.17,BD));add(bx(0,.33,0,.012,.1,.012,FU));add(bx(0,.39,0,.025,.025,.025,[255,200,90],{e:1}));
 return RZ.mesh.d=F}
function rzList(L){const z=RZ;if(!z||!SW||!SW.g3d)return;const yw=Math.atan2(z.dx,z.dy);
 if(z.parts&&(!z.fly||(z.flyT||0)<7))for(const p of z.parts){const q=z.fly?p.p:p.o,w=rzW(q[0],q[2]),sink=z.fly&&z.flyT>5?(z.flyT-5)*.5:0;
  if(!p.cm)p.cm={};const key=z.fly?((p.r[0]*8|0)+','+(p.r[2]*8|0)):'0';let m=p.cm[key];if(!m){m=z.fly?rzRot(p.F,p.r[0],p.r[2]):p.F;if(Object.keys(p.cm).length>40)p.cm={};p.cm[key]=m}
  L.push({q:12,cr:{x:w[0],y:w[1],z:q[1]-sink,s:1,yaw:yw+(z.fly?p.r[1]:0),mesh:m,life:99,flash:0},x:w[0],y:w[1]})}
 if(z.st<1)L.push({q:12,cr:{x:z.dyn.x,y:z.dyn.y,z:0,s:1,yaw:.4,mesh:rzDynMesh(),life:99,flash:0},x:z.dyn.x,y:z.dyn.y});
 if(z.st==2&&!z.open)L.push({q:12,cr:{x:z.pl.x,y:z.pl.y,z:0,s:1,yaw:.4,mesh:rzDynMesh(),life:99,flash:0},x:z.pl.x,y:z.pl.y});
 if(z.cs&&z.cs.t<.55)L.push({q:12,cr:{x:z.pl.x,y:z.pl.y,z:0,s:1,yaw:.4,mesh:rzDynMesh(),life:99,flash:0},x:z.pl.x,y:z.pl.y})}
function rzHud(){const z=RZ;if(!z||state!='play'||typeof ctx=='undefined')return;const c=ctx;c.save();c.setTransform(U,0,0,U,0,0);const lh=c.canvas.height/U;c.textAlign='center';c.textBaseline='middle';
 if(z.cs){const t=z.cs.t,k=Math.min(1,t/.35,(4.2-t)/.4);c.fillStyle='#000';c.fillRect(0,0,LW,lh*.29*k);c.fillRect(0,lh-lh*.15*k,LW,lh*.15*k);if(z.cs.fl>.02){c.fillStyle='rgba(255,236,200,'+Math.min(.85,z.cs.fl)+')';c.fillRect(0,0,LW,lh)}c.restore();return}
 if(z.msgT>0&&z.msg){c.globalAlpha=Math.min(1,z.msgT*1.5);c.font='bold 11px "DotGothic16",monospace';c.fillStyle='#000';c.fillText(z.msg,LW/2+1,lh*.36+1);c.fillStyle='#ff9a3c';c.fillText(z.msg,LW/2,lh*.36);c.globalAlpha=1}
 if(z.near&&!(P.deadT>0)){let k='F';try{k=kbName(KBC('use'))}catch(e){}c.font='bold 10px "DotGothic16",monospace';c.fillStyle='#ff9a3c';c.fillText('Press '+k+(z.near=='pick'?' to pick up the dynamite':' to plant the dynamite'),LW/2,lh/2+22)}
 if(z.carry){c.font='bold 9px "DotGothic16",monospace';c.fillStyle='#ff9a3c';c.fillText('CARRYING DYNAMITE',LW/2,lh-40)}
 if(z.st==2&&!z.open){c.font='bold 14px "DotGothic16",monospace';c.fillStyle='#ffdf6a';c.fillText(Math.max(0,Math.ceil(z.fuse))+'',LW/2,lh*.42)}
 c.restore()}
addEventListener('load',()=>{
 {const _sf=startFloor;startFloor=function(...a){RZ=null;const r=_sf.apply(this,a);try{rzGen()}catch(e){RZ=null}return r}}
 /* the wreck is solid in the 3D world (the railway has no breakable-wall voxels, so this hooks the world's own solid test and ray cast) */
 {const _h=bwHit;bwHit=function(x,y,z,r,h){return _h(x,y,z,r,h)||rzHit(x,y,z,r,h)}}
 {const _c=bwCast;bwCast=function(ox,oy,oz,dx,dy,dz,tmax){const t=_c(ox,oy,oz,dx,dy,dz,tmax);if(!RZ||RZ.open)return t;const u=rzRay(ox,oy,oz,dx,dy,dz,Math.min(t,tmax));if(u>=0&&u<t){const S=SW;S.hz=oz+dz*u;S.hk=0;S.nx=VXHN[0];S.ny=VXHN[1];S.nz=VXHN[2];return u}return t}}
 {const _u=update;update=function(dt){try{rzStep(Math.min(dt,.1))}catch(e){}const r=_u(dt);try{const c=RZ&&RZ.cs;if(c){const tw=rzW(0,.1),push=Math.min(1,c.t/3.4)*.6,dx=tw[0]-c.cam[0],dy=tw[1]-c.cam[1],d=Math.hypot(dx,dy)||1;P.x=c.cam[0]+dx/d*push;P.y=c.cam[1]+dy/d*push}}catch(e){}return r}}
 {const _l=swList;swList=function(...a){const L=_l.apply(this,a);try{if(Array.isArray(L))rzList(L)}catch(e){}return L}}
 {const _r=render;render=function(...a){const r=_r.apply(this,a);try{rzHud()}catch(e){}return r}}
 /* during the blast cutscene: no gun, no crosshair, no exit arrow (the letterbox covers the rest of the HUD) */
 {const _v=vmDraw;vmDraw=function(){if(RZ&&RZ.cs)return;return _v.apply(this,arguments)}}
 {const _x=xhDraw;xhDraw=function(){if(RZ&&RZ.cs)return;return _x.apply(this,arguments)}}
 try{const _e=exarOk;exarOk=function(){if(RZ&&RZ.cs)return false;return _e.apply(this,arguments)}}catch(e){}
 {const _cu=crUse;crUse=function(){if(RZ&&RZ.near)return true;return _cu.apply(this,arguments)}}
 {const _n=kdNet;kdNet=function(o){if(o&&o.k=='y'){if(RZ&&o.fl==fl){if(o.n==1)rzPick(1);else if(o.n==2)rzPlant(1)}return}return _n.apply(this,arguments)}}
});
