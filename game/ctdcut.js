/* ===== ctdcut.js (0.9.415): the opening cutscene of the floor 30 fight =====
   A filmed opening, about seventeen seconds, played in the engine itself while the boss's intro runs (cathedral.js, ctdIntro):
   1. the nave: the camera glides down the aisle towards the pit, under the bridges;
   2. the pit: down over the rim into the dark, where something huge lies in the static and its eye flickers;
   3. the rise: low on the nave floor, looking up as it climbs out, its hands slamming down on the rim, the halo lighting piece by piece;
   4. the face: a slow push in to the mask; the eye snaps open, it roars;
   5. the bar: his health bar drops into place, while the camera sweeps back and settles into your own eyes, and the fight begins.
   Space, Enter or a click skips it. In co-op everyone sees it; skipping only ends your own camera. */
const CS={on:0,t:0,sk:0,fin:0,pose:null,end:null,fl:0,fl2:0};
const CSZ={A:4.2,B:7.4,C:11.6,D:14.6,E:17.4};/* the cut points (the same clock as CTD_IN) */
function csLook(x,y,z,tx,ty,tz){const h=Math.hypot(tx-x,ty-y)||.001;return{x,y,z,a:Math.atan2(ty-y,tx-x),pt:Math.max(-1.7,Math.min(1.7,(tz-z)/h))}}
const csL=(a,b,u)=>a+(b-a)*u,csS=u=>{u=Math.max(0,Math.min(1,u));return u*u*(3-2*u)},csAng=(a,b,u)=>{let d=b-a;while(d>Math.PI)d-=6.2832;while(d<-Math.PI)d+=6.2832;return a+d*u};
/* the player's own view at the end: standing where they spawned, looking up at it */
function csEnd(){const C=CTD.C,eye=(SW?SW.EYE:.84);return{x:CS.pose.x,y:CS.pose.y,z:CS.pose.z+eye,a:Math.atan2(C-CS.pose.y,C-CS.pose.x),pt:.55}}
/* where the camera is at time t */
function csCam(t){const B=CTD.B,C=CTD.C,I=CSZ;let c,fov=73;
 if(t<I.A){const u=csS(t/I.A),v=t/I.A;c=csLook(C,csL(12.5,28,v),csL(7.6,4.2,u),C,csL(84,62,u),csL(16,-4,u));fov=csL(80,70,u)}
 else if(t<I.B){/* lowered into the pit, face to face with it in the dark */const u=(t-I.A)/(I.B-I.A),s=csS(u),q=ctdEyeW(B);c=csLook(csL(46.2,46.7,s),csL(46.2,46.7,s),csL(-5,-20,s),q[0],q[1],q[2]+csL(5,3,s));fov=csL(90,76,s)}
 else if(t<I.C){/* low on the nave floor, looking up as it climbs out */const u=(t-I.B)/(I.C-I.B),s=csS(u),q=ctdPt(B,[0,34,0]),x=csL(46.2,47.6,s),y=csL(27,31,s),z=csL(1.1,.95,s),h=Math.hypot(q[0]-x,q[1]-y);c=csLook(x,y,z,q[0],q[1],Math.max(4,Math.min(q[2],z+h*1.1)));fov=csL(86,80,s)}
 else if(t<I.D){const u=(t-I.C)/(I.D-I.C),s=csS(u),q=ctdEyeW(B);c=csLook(C,csL(14,27.5,s),csL(25.5,30.5,s),q[0],q[1],q[2]-csL(0,2.2,s));fov=csL(66,54,s)}
 else{const u=(t-I.D)/(I.E-I.D),s=csS(Math.min(1,u*1.15)),q=ctdPt(B,[0,csL(33,26,s),0]);c=csLook(csL(71,64,s),csL(26,21,s),csL(17,8,s),q[0],q[1],q[2]);fov=csL(76,73,s);
  /* the last stretch: settle into the player's eyes */const k=csS((t-(I.E-1.35))/1.35);if(k>0){const e=csEnd();c={x:csL(c.x,e.x,k),y:csL(c.y,e.y,k),z:csL(c.z,e.z,k),a:csAng(c.a,e.a,k),pt:csL(c.pt,e.pt,k)};fov=csL(fov,typeof CS.fov=='number'?CS.fov:73,k)}}
 /* the shake: a rumble while it stirs and rises, a jolt as the hands hit, the eye opens and it roars */
 const sp=(at,a,d)=>t>=at&&t<at+d*4?a*Math.exp(-(t-at)/d):0;
 const sh=(t>I.A&&t<I.C+.8?.08+.22*csS((t-I.A)/3.4)*(t<I.C?1:1-(t-I.C)/.8):0)+sp(8.6,.9,.25)+sp(CTD_IN.EYE,.35,.2)+sp(CTD_IN.ROAR,1.1,.5);
 if(sh>0){const T_=t*37;c.a+=sh*.012*Math.sin(T_*1.3);c.pt+=sh*.02*Math.sin(T_*1.7+1);c.z+=sh*.06*Math.sin(T_*2.1+2)}
 c.fov=fov;return c}
/* ---- start, skip, stop ---- */
function csStart(){if(!CTD)return;CS.on=1;CS.t=0;CS.sk=0;CS.wht=typeof TPA=='number'&&TPA>0?1:0;CS.fin=0;CS.fl=0;CS.fl2=0;CS.fov=typeof FOVD=='number'?FOVD:73;CS.pose={x:P.x,y:P.y,z:P.z||0};CS.pa=P.a;try{keys={};mdown=0}catch(e){}}
function csStop(){if(!CS.on)return;CS.on=0;try{const e=csEnd();P.a=e.a;P.pt=e.pt;if(typeof FOVD=='number')FOVD=CS.fov}catch(e){}try{keys={};mdown=0}catch(e){}}
function csSkip(){if(!CS.on||CS.t<.6)return;const co=typeof CO=='function'&&CO();if(!co&&typeof ctdIntroSkip=='function')ctdIntroSkip();csStop()}
/* ---- the picture over the film: letterbox, fades, his health bar arriving ---- */
function csDraw(){const c=ctx.canvas,t=CS.t,I=CSZ,gl=!!(window.GLR&&GLR.ok&&GLR.want);ctx.save();ctx.setTransform(1,0,0,1,0,0);
 /* no HUD, no gun: just the picture (the software renderer draws the world on this canvas too, so there it stays) */if(gl)ctx.clearRect(0,0,c.width,c.height);
 ctx.setTransform(U,0,0,U,0,0);const w=LW,h=c.height/U,ink=UIK.ink||'#1a1424',paper=UIK.paper||'#f7eed6',gold=UIK.gold||'#ffc24a',plum=UIK.plum||'#5e4f86',cream=UIK.cream||'#fff4e2';
 /* letterbox */const bk=Math.min(csS(t/.5),csS((I.E-t)/.6)),bh=h*(gl?.12:.16)*bk;ctx.fillStyle='#050308';ctx.fillRect(0,0,w,bh);ctx.fillRect(0,h-bh,w,bh);
 /* fade from black, and the flashes */if(t<1.1&&!CS.wht){ctx.globalAlpha=1-csS(t/1.1);ctx.fillRect(0,0,w,h)}
 const fl=(at,a,d)=>t>=at&&t<at+d*5?a*Math.exp(-(t-at)/d):0,f=fl(CTD_IN.EYE,.75,.12)+fl(CTD_IN.ROAR,.45,.22)+fl(8.6,.18,.1);if(f>0){ctx.globalAlpha=Math.min(1,f);ctx.fillStyle=t>=CTD_IN.ROAR?'#e8d8ff':'#ffffff';ctx.fillRect(0,0,w,h)}
 ctx.globalAlpha=1;ctx.textBaseline='middle';
 /* his health bar drops into its place at the top of the screen, bounces, and fills (the HUD's own bar, so it's already where it'll stay) */
 if(t>I.D+.25){const u=Math.min(1,(t-(I.D+.25))/.7),bo=(x=>{const n=7.5625,d=2.75;return x<1/d?n*x*x:x<2/d?n*(x-=1.5/d)*x+.75:x<2.5/d?n*(x-=2.25/d)*x+.9375:n*(x-=2.625/d)*x+.984375})(u),fill=csS((t-(I.D+.85))/1.1),
   e=CTD.e,px={name:e.name,mhp:e.mhp,hp:e.mhp*fill,boss:1},dy=-46*(1-bo),rot=(1-u)*-.06;
  ctx.save();ctx.translate(w/2,14+dy);ctx.rotate(rot);ctx.translate(-w/2,-14);
  if(typeof UICL!='undefined'&&UICL){ctx.fillStyle='#000a';ctx.fillRect(w/2-60,14,120,9);ctx.fillStyle='#b02be0';ctx.fillRect(w/2-59,15,118*fill,7);ctx.fillStyle='#fff';ctx.textAlign='center';ctx.font='8px "DotGothic16",monospace';ctx.fillText(e.name,w/2,24)}
  else try{ancBoss(px)}catch(er){}
  ctx.restore()}
 /* how to skip */if(t>1.4&&t<I.E-.8&&bh>8){ctx.globalAlpha=.55*Math.min(1,(t-1.4)*2);ctx.textAlign='right';ctx.font='6px "DotGothic16",monospace';ctx.fillStyle=cream;ctx.fillText('SPACE  SKIP',w-10,h-bh/2)}
 ctx.restore()}
addEventListener('load',()=>{
 {const _s=startCathedral;startCathedral=function(...a){const r=_s.apply(this,a);try{csStart()}catch(e){console.error(e)}return r}}
 {const _s=startFloor;startFloor=function(...a){CS.on=0;return _s.apply(this,a)}}
 {const _t=title;title=function(...a){CS.on=0;return _t.apply(this,a)}}
 /* while it plays: no input, the player held where they stand, nothing can hurt them */
 {const _u=update;update=function(dt){if(!CS.on||!CTD||state!='play')return _u(dt);
  try{keys={};mdown=0}catch(e){}const q=CS.pose;P.inv=Math.max(P.inv||0,.3);_u(dt);if(!CS.on)return;
  P.x=q.x;P.y=q.y;P.z=q.z;P.cz=q.z;P.vz=0;P.kick=0;P.zoom=0;
  const B=CTD.B;if(B&&B.st=='intro'&&typeof ctdHost=='function'&&ctdHost())CS.t=B.tm;else CS.t+=Math.min(dt,.05);
  if(CS.t>=CSZ.E||!CTD.e||CTD.e.dead)csStop()}}
 /* the camera for the frame, then everything put back */
 {const _r=render;render=function(...a){if(!CS.on||!CTD||state!='play')return _r.apply(this,a);
  const sv={x:P.x,y:P.y,z:P.z,cz:P.cz,a:P.a,pt:P.pt,ez:EZ,fov:typeof FOVD=='number'?FOVD:null,bob:P.bob};let r;
  try{const c=csCam(CS.t),eye=SW?SW.EYE:.84;P.x=c.x;P.y=c.y;P.z=P.cz=c.z-eye;P.a=c.a;P.pt=c.pt;EZ=c.z;P.bob=0;if(sv.fov!==null)FOVD=c.fov;r=_r.apply(this,a)}
  finally{P.x=sv.x;P.y=sv.y;P.z=sv.z;P.cz=sv.cz;P.a=sv.a;P.pt=sv.pt;EZ=sv.ez;P.bob=sv.bob;if(sv.fov!==null)FOVD=sv.fov}
  try{csDraw()}catch(e){console.error(e)}return r}}
 addEventListener('keydown',e=>{if(CS.on&&(e.code=='Space'||e.code=='Enter')){e.preventDefault();e.stopPropagation();csSkip()}},true);
 addEventListener('mousedown',e=>{if(CS.on&&state=='play'){csSkip()}},true);
});
