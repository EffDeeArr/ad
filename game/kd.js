/* ===== kd.js (0.9.412): knockdowns =====
   Built on the bodies of euph.js. Every hit on a person (a human enemy, single player or co-op; never another player) adds to a stagger meter that
   drains on its own (1.2 a second). One big hit (a Hand cannon, Lance or Sniper round, a point-blank Scattergun blast, an axe or hammer, a blast) or a
   meter driven past 3 by steady fire knocks them over: the body topples away from the hit, slides along the floor the way it was going (off a ledge, into
   a pit or an acid pool), stays down for about two seconds and gets back up. While down they do nothing and take 50% more damage; falling off a ledge
   hurts (a quarter of their health for the 0.8 of a balcony, more for a longer drop) and lying in acid burns. Once up they can't be floored again for
   1.5 seconds.
   The fight is worked out where the monsters live (single player or the co-op host): a guest's hits are added to the host's meter with a small message
   ('amx' kdh), and the host tells everyone when someone goes down ('amx' kd) so every screen shows the fall. */
const KDF=.38,KDU=.7,KDA=1.42;
function kdOk(e){if(!e||!e.hum||e.dead||e.boss||e.rp||e.fly||e.ally||e.owc||e.owm||e.pac||e.dsp||e.tur||e.rtu||e.amc||e.dec||e.sit)return false;
 if((typeof NET!='undefined'&&NET||typeof DM!='undefined'&&DM)&&!(typeof CO=='function'&&CO()))return false;return true}
const kdCli=()=>typeof CLI=='function'&&CLI();
function kdDown(e){return!!(e&&e.kd&&e.kd.t<KDF+e.kd.dn+KDU*.5)}
/* a hit of strength s (euph.js scale: about damage/34) from someone standing at (ox,oy) */
function kdAdd(e,s,w,ox,oy){if(!kdOk(e)||e.kd||T<(e.kdImm||0))return;
 e.kdM=Math.max(0,(e.kdM||0)-(T-(e.kdMT===undefined?T:e.kdMT))*1.2);e.kdMT=T;if(e.kdFT!==T){e.kdFT=T;e.kdF=0}
 const a=s*(w&&w.m?1.25:1);e.kdM+=a;e.kdF+=a;
 if(e.kdF>=1.8||e.kdM>=3)kdStart(e,Math.atan2(e.y-oy,e.x-ox),Math.max(e.kdF,1))}
function kdStart(e,ang,s){const dn=1.5+Math.min(.6,s*.25)+Math.random()*.4;kdVis(e,ang,dn);e.kdM=0;e.kd.z0=e.z;e.kd.host=1;
 try{push(e,Math.cos(ang),Math.sin(ang),.45+.2*Math.min(2.4,s))}catch(er){}
 e.stg=0;e.swT=0;e.chg=0;
 try{if(typeof HOSTCO=='function'&&HOSTCO()&&e.nid!==undefined)netSend({t:'amx',fl,k:'kd',n:e.nid,x:+Math.cos(ang).toFixed(2),y:+Math.sin(ang).toFixed(2),s:+dn.toFixed(2)})}catch(er){}}
/* what every screen does: the fall itself */
function kdVis(e,ang,dn){e.kd={t:0,ang,dn,land:0};try{euState(e);const fa=e.fa===undefined?(e.fa2||0):e.fa,sf=Math.sin(fa),cf=Math.cos(fa),wx=Math.cos(ang),wy=Math.sin(ang);let dx=wx*sf-wy*cf,dz=wx*cf+wy*sf;const l=Math.hypot(dx,dz)||1;dx/=l;dz/=l;
  /* the arms fly up as they go over */euImpulse(e,5,[-9,28,0],[-dx,0,-dz],1.3);euImpulse(e,6,[9,28,0],[-dx,0,-dz],1.3)}catch(er){}
 try{snd(150,.18,'triangle',.07,-90,e)}catch(er){}}
/* the angle the body leans over at, time t into the knockdown */
function kdTheta(k){const t=k.t;if(t<KDF){const u=t/KDF;return KDA*u*u}const tu=KDF+k.dn;if(t<tu){const b=t-KDF;return KDA-(b<.3?.16*Math.sin(Math.PI*b/.3):0)}const u=Math.min(1,(t-tu)/KDU),s=u*u*(3-2*u);return KDA*(1-s)}
/* the model leaned over on its feet, then slid back so its middle stays over the spot the game thinks it's at (where shots and swings find it) */
function kdPose(G,e){const k=e.kd,th=kdTheta(k);if(th<.01)return G;const B=G.B||0,fa=e.fa===undefined?(e.fa2||0):e.fa,sf=Math.sin(fa),cf=Math.cos(fa),wx=Math.cos(k.ang),wy=Math.sin(k.ang);
 let dx=wx*sf-wy*cf,dz=wx*cf+wy*sf;const l=Math.hypot(dx,dz)||1;dx/=l;dz/=l;
 const ax=[-dz,0,dx],c=Math.cos(th),s=Math.sin(th),pv=[0,61+B,0],sh=-26*s,low=2*s;
 const rot=(q,isN)=>{const p0=isN?[0,0,0]:pv,x=q[0]-p0[0],y=q[1]-p0[1],z=q[2]-p0[2],dd=ax[0]*x+ax[1]*y+ax[2]*z,cx=ax[1]*z-ax[2]*y,cy=ax[2]*x-ax[0]*z,cz=ax[0]*y-ax[1]*x;
  let o=[p0[0]+x*c+cx*s+ax[0]*dd*(1-c),p0[1]+y*c+cy*s+ax[1]*dd*(1-c),p0[2]+z*c+cz*s+ax[2]*dd*(1-c)];if(!isN)o=[o[0]+dx*sh,o[1]+low,o[2]+dz*sh];return o};
 const out=new Array(G.length);for(let i=0;i<G.length;i++){const f=G[i],g=Object.assign({},f);g.v=f.v.map(q=>rot(q,0));g.n=rot(f.n,1);const cc=rot([f.x,f.y,f.z],0);g.x=cc[0];g.y=cc[1];g.z=cc[2];out[i]=g}out.B=B;return out}
/* the host's side of being down: the slide, the drop, acid, the pit, getting up */
function kdHost(e,dt){const k=e.kd;
 if(typeof SW!='undefined'&&SW&&SW.g3d){const ci=(e.y|0)*N+(e.x|0);if(pit[ci]&&!brg[ci]&&(e.z===undefined||e.z<FH[ci]+.35)){e.hp=0;e.fell=1;kill(e);return}
  if(!k.fd&&k.z0!==undefined&&e.z!==undefined&&k.z0-e.z>.45){k.fd=1;const d=Math.round((e.mhp||100)*.25*Math.min(2,(k.z0-e.z)/.8));e.hp-=d;e.flash=.15;e.dq=Math.max(0,e.hp);try{snd(60,.3,'sine',.14,-30,e);burst(e,S.blood,4)}catch(er){}if(e.hp<=0){kill(e);return}}}
 if(typeof AP!='undefined'&&AP.length&&k.t>KDF)for(const a of AP)if(Math.hypot(e.x-a.x,e.y-a.y)<a.r*.92){e.hp-=(18+.8*fl)*dt;e.flash=Math.max(e.flash||0,.05);if(e.hp<=0){kill(e);return}break}
 if(e.burn>0){e.burn-=dt;e.hp-=5*dt;if(e.hp<=0){kill(e);return}}}
function kdTick(e,dt){const k=e.kd;const t0=k.t;k.t+=dt;if(t0<KDF&&k.t>=KDF){try{snd(70,.22,'sine',.12,-25,e)}catch(er){}}
 if(e.eu===null||e.eu===undefined)euState(e);
 if(k.t>=KDF+k.dn+KDU){e.kd=null;e.kdImm=T+1.5;e.kdM=0;e.cd=Math.max(e.cd||0,.4)}}
addEventListener('load',()=>{
 /* every hit euph.js feels goes on the meter (the host's), a guest's goes to the host */
 {const _f=euFight;euFight=function(e,p,s,w){_f(e,p,s,w);try{if(kdCli()){if(kdOk(e)&&!e.kd&&e.nid!==undefined){e.kdQ=(e.kdQ||0)+s*(w&&w.m?1.25:1);KDQ.add(e)}}else kdAdd(e,s,w,P.x,P.y)}catch(er){}}}
 /* down: more damage (the guest's hits are worked out on the guest's screen, which also knows they're down) */
 {const _h=hit;hit=function(e,a,w,...r){if(kdDown(e)&&typeof a=='number')a*=1.5;return _h(e,a,w,...r)}}
 /* down: no thinking, no moving except the slide */
 {const _a=aiRun;aiRun=function(e,dt,ts,SCF){if(e&&e.kd&&!e.pup&&!e.dead&&!kdCli()){try{kdHost(e,dt*(ts>0?1:0))}catch(er){}return}return _a(e,dt,ts,SCF)}}
 {const _ea=euApply;euApply=function(G,e){let o=_ea(G,e);if(e&&e.kd)try{o=kdPose(o,e)}catch(er){}return o}}
 /* the clock, and the guests' meter sent once a frame */
 {const _u=update;update=function(dt){_u(dt);try{const d=Math.min(dt,.05);for(const e of E)if(e.kd&&!e.dead)kdTick(e,d);
  if(KDQ.size){for(const e of KDQ){if(e.kdQ>0&&!e.dead)netSend({t:'amx',fl,k:'kdh',n:e.nid,s:+Math.min(9,e.kdQ).toFixed(2),x:+P.x.toFixed(2),y:+P.y.toFixed(2)});e.kdQ=0}KDQ.clear()}}catch(er){}}}
 /* a body that dies lying down stays lying down */
 {const _r=ragSpawn;ragSpawn=function(e,mode){const k=e&&e.kd,th=k?kdTheta(k):0,n0=RAG.length,last=RAG[RAG.length-1];const r=_r(e,mode);try{const R_=RAG[RAG.length-1];if(th>.15&&R_&&R_!==last){
   const kk=R_.k,cx=e.x*kk,cy=e.y*kk,wx=Math.cos(k.ang),wy=Math.sin(k.ang),c=Math.cos(th),s=Math.sin(th),sh=-26*s;
   for(const p of R_.pts){const ox=p.x-cx,oy=p.y-cy,u=ox*wx+oy*wy,lt=-ox*wy+oy*wx,u2=u*c+p.h*s+sh,h2=Math.max(1.5,-u*s+p.h*c),nx=cx+u2*wx-lt*wy,ny=cy+u2*wy+lt*wx,ddx=nx-p.x,ddy=ny-p.y,ddh=h2-p.h;p.x=nx;p.y=ny;p.h=h2;p.px+=ddx;p.py+=ddy;p.ph+=ddh}}}catch(er){}return r}}
 /* messages */
 {const _om=onMsg;onMsg=function(o){if(o&&o.t=='amx'&&(o.k=='kd'||o.k=='kdh')){try{kdMsg(o)}catch(er){console.error(er)}return}return _om(o)}}
});
const KDQ=new Set();
function kdMsg(o){if(!(typeof CO=='function'&&CO())||(o.fl|0)!==fl)return;const e=NIDMAP[o.n|0];if(!e||e.dead)return;
 if(o.k=='kdh'){if(!kdCli())kdAdd(e,Math.max(0,Math.min(9,+o.s||0)),null,+o.x,+o.y);return}
 if(o.k=='kd'&&kdCli()&&kdOk(e)){kdVis(e,Math.atan2(+o.y||0,+o.x||1),Math.max(.5,Math.min(4,+o.s||2)))}}
