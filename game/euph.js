/* ===== euph.js (0.9.410): bodies that react like bodies =====
   Before, a shot made one part of a person play a canned flinch, and the next shot replaced it. Now every person has a little physical skeleton: the whole
   body pivoting on its feet, the waist, the neck, both shoulders and both hips, each a damped spring holding its normal pose. A hit pushes on the part it
   landed on, from the direction the bullet came: the push turns the joints above that point by how far the hit was from them (a shot to the hand swings
   the arm from the shoulder and twists the chest a little; a shot to the chest bends the waist and rocks the whole body back), and every hit adds to what
   is already moving, so a burst of fire knocks a body about, a shotgun blast throws the arms and head back at once, and a body hit from two sides twists.
   The springs pull everything back; arms are loose, legs and neck stiffer.
   Some of it matters to the fight (worked out where the monsters live: single player or the co-op host): a hard hit shoves the body back a little, a leg
   hit makes it limp for a moment (half speed), a head hit dazes it for a split second. */
const EUJ={/* stiffness, damping, how far it can bend, the pivot in the model (y grows downwards; B is added) */
 R:{k:55,c:8,mx:.6,pv:[0,60,0]},W:{k:70,c:9,mx:.95,pv:[0,36,0]},N:{k:95,c:10,mx:1.05,pv:[0,17,0]},
 S5:{k:42,c:5.5,mx:2.3,pv:[-7.9,20.3,0]},S6:{k:42,c:5.5,mx:2.3,pv:[7.9,20.3,0]},L1:{k:110,c:11,mx:1.15,pv:[-3.2,36.8,0]},L2:{k:110,c:11,mx:1.15,pv:[3.2,36.8,0]}};
/* which joints move each part, innermost first */
const EUCH={1:['L1','R'],2:['L2','R'],3:['W','R'],4:['N','W','R'],5:['S5','W','R'],6:['S6','W','R']};
const euCross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
function euState(e){if(!e.eu){e.eu={};for(const k in EUJ)e.eu[k]={t:[0,0,0],w:[0,0,0]};e.eu.dip=0}return e.eu}
/* a push of strength s on the model at point q (model units), travelling along d (model space, unit, horizontal) */
function euImpulse(e,part,q,d,s){const S=euState(e);
 /* a body doesn't just fold away from a bullet: an arm is flung out to its side, a head and chest twist away from an off-centre hit, a leg kicks out */
 {const out=part==5?-1:part==6?1:part==1?-.6:part==2?.6:part==4?(Math.sign(q[0])||(Math.random()<.5?-1:1))*.7:(Math.sign(q[0])||(Math.random()<.5?-1:1))*.55;let dx=d[0]+out*(part==5||part==6?.9:.7),dz=d[2];const l=Math.hypot(dx,dz)||1;d=[dx/l,0,dz/l]}const gain={R:.45,W:1.3,N:2.6,S5:3.4,S6:3.4,L1:2.2,L2:2.2};
 const chain=(EUCH[part]||EUCH[3]).slice();if(part==1||part==2)chain.push('W');
 for(const j of chain){const J=EUJ[j],r=[(q[0]-J.pv[0])/20,(q[1]-J.pv[1])/20,(q[2]-J.pv[2])/20];let ax=euCross(r,d);let l=Math.hypot(ax[0],ax[1],ax[2]);
  /* a push straight through the pivot still rocks it a bit, sideways */if(l<.05){ax=euCross([0,-1,0],d);l=Math.hypot(ax[0],ax[1],ax[2])||1;ax=[ax[0]/l*.3,ax[1]/l*.3,ax[2]/l*.3];l=.3}
  const lever=Math.min(1.6,Math.hypot(r[0],r[1],r[2]));const m=s*gain[j]*(j==chain[0]?1:(part==5||part==6)?.35:.55)*(.4+lever*.6)*7/l;const W=S[j].w;W[0]+=ax[0]*m;W[1]+=ax[1]*m;W[2]+=ax[2]*m}
 if(part==1||part==2)S.dip=Math.min(7,S.dip+s*4);e.euT=T}
function euStep(e,dt){const S=e.eu;if(!S)return;let mx=0;for(const k in EUJ){const J=EUJ[k],st=S[k];for(let i=0;i<3;i++){st.w[i]+=(-J.k*st.t[i]-J.c*st.w[i])*dt;st.t[i]+=st.w[i]*dt}
  const a=Math.hypot(st.t[0],st.t[1],st.t[2]);if(a>J.mx){const f=J.mx/a;for(let i=0;i<3;i++){st.t[i]*=f;st.w[i]*=.5}}mx=Math.max(mx,a,Math.hypot(st.w[0],st.w[1],st.w[2])*.05)}
 S.dip*=Math.exp(-dt*5);if(mx<.003&&S.dip<.05)e.eu=null}
function euActive(e){return!!(e&&e.eu)}
/* bend the model's faces by the skeleton */
function euApply(G,e){const S=e.eu;if(!S)return G;const B=G.B||0;const R={};
 for(const k in EUJ){const t=S[k].t,a=Math.hypot(t[0],t[1],t[2]);R[k]=a<1e-4?null:{ax:[t[0]/a,t[1]/a,t[2]/a],c:Math.cos(a),s:Math.sin(a),pv:[EUJ[k].pv[0],EUJ[k].pv[1]+B,EUJ[k].pv[2]]}}
 const rot=(q,r,isN)=>{if(!r)return q;const pv=isN?[0,0,0]:r.pv,a=r.ax,x=q[0]-pv[0],y=q[1]-pv[1],z=q[2]-pv[2],dd=a[0]*x+a[1]*y+a[2]*z,cx=a[1]*z-a[2]*y,cy=a[2]*x-a[0]*z,cz=a[0]*y-a[1]*x;
  return[pv[0]+x*r.c+cx*r.s+a[0]*dd*(1-r.c),pv[1]+y*r.c+cy*r.s+a[1]*dd*(1-r.c),pv[2]+z*r.c+cz*r.s+a[2]*dd*(1-r.c)]};
 const dip=S.dip||0,out=new Array(G.length);
 for(let i=0;i<G.length;i++){const f=G[i],pt=f.pt===undefined?3:f.pt,ch=EUCH[pt]||EUCH[3];const rs=ch.map(k=>R[k]);if(!rs.some(Boolean)&&!dip){out[i]=f;continue}
  const up=pt>=3,mv=(q,isN)=>{let z=q;for(const r of rs)z=rot(z,r,isN);if(!isN&&up&&dip)z=[z[0],z[1]+dip,z[2]];return z};
  const g=Object.assign({},f);g.v=f.v.map(q=>mv(q,0));g.n=mv(f.n,1);const c=mv([f.x,f.y,f.z],0);g.x=c[0];g.y=c[1];g.z=c[2];out[i]=g}
 out.B=B;return out}
/* ---------- hooks ---------- */
let EUCUR=null,EUFR=-1;
addEventListener('load',()=>{
 /* the shot's exact spot: hrArm already works out the part, the side and the bullet's direction in the body's own frame */
 {const _a=hrArm;hrArm=function(e,h,w){_a(e,h,w);try{const x=e&&e.hrx;if(!x||x.t!==T||h.hf===undefined)return;const p=x.p,hf=h.hf,fa=e.fa===undefined?(e.fa2||0):e.fa,phi=Math.atan2(P.y-e.y,P.x-e.x),al=phi-fa,ca=Math.cos(al),sa=Math.sin(al),u=-(h.ln||0)*11,lx=u*ca-4*sa;
   const q=[Math.max(-11,Math.min(11,lx)),62-hf*58,-x.dz*3];let s=Math.max(.25,Math.min(2.4,(w&&w.dmg||10)/34));if(w&&w.pel>1)s*=.75;
   euImpulse(e,p,q,[x.dx,0,x.dz],s);e.euHitT=T;euFight(e,p,s,w)}catch(er){}}}
 /* hits that don't come from a bullet trace (melee, blasts credited to you, ARAM extras): a push on the chest from where you stand */
 {const _h=hit;hit=function(e,a,w){const r=_h(e,a,w);try{if(e&&(e.hum||e.rp)&&e.fr&&e.euHitT!==T&&!e.dead){const fa=e.fa===undefined?(e.fa2||0):e.fa,ang=Math.atan2(e.y-P.y,e.x-P.x),sf=Math.sin(fa),cf=Math.cos(fa),wx=Math.cos(ang),wy=Math.sin(ang);let dx=wx*sf-wy*cf,dz=wx*cf+wy*sf;const l=Math.hypot(dx,dz)||1;dx/=l;dz/=l;
   const s=Math.max(.3,Math.min(2.4,(a||10)/30))*(w&&w.m?1.3:1),p=w&&w.m?(Math.random()<.5?5:6):3;euImpulse(e,p,[(Math.random()-.5)*8,w&&w.m?22:28,-dz*3],[dx,0,dz],s);e.euHitT=T;euFight(e,p,s,w)}}catch(er){}return r}}
 /* drawing: a body that's moving is rebuilt from its skeleton every frame */
 {const _d=drawHum;drawHum=function(s,...a){const e=s&&s.h;if(e&&e.eu&&!s.rg){if(!e.hrx)e.hrx={p:3,sd:1,s:0,dx:0,dz:1};e.hrx.t=T-.05;/* 0.9.525: the bent body is rebuilt 15 times a second, not every frame */if(!e.hrM||!e.euRb||T-e.euRb>=1/15||T<e.euRb){e.hrM=null;e.euRb=T}EUCUR=e}try{return _d(s,...a)}finally{EUCUR=null}}}
 {const _r=hmReact;hmReact=function(G,rx){if(EUCUR&&EUCUR.eu)return euApply(G,EUCUR);return _r(G,rx)}}
 /* the springs run every frame for every body that's moving */
 {const _u=update;update=function(dt){_u(dt);try{const d=Math.min(dt,.05);for(const e of E)if(e.eu)euStep(e,d);if(typeof RP!='undefined')for(const p of RP)if(p.eu)euStep(p,d)}catch(er){}}}
});
/* what a hit does to the fight (where the monsters live) */
function euFight(e,p,s,w){if(e.rp||e.boss||e.dead||(typeof CLI=='function'&&CLI()))return;
 if(s>.8){const ang=Math.atan2(e.y-P.y,e.x-P.x);try{push(e,Math.cos(ang),Math.sin(ang),.1*s)}catch(er){}}
 if(p==1||p==2)e.slow=Math.max(e.slow||0,.45+s*.35);
 if(p==4&&s>.6)e.stg=Math.max(e.stg||0,.12+s*.08)}
