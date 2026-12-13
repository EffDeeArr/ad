/* ===== q3move.js (0.9.503): Quake 3 movement, as an option (Settings > Movement).
   The rules of Quake 3's bg_pmove.c, in this game's units (your top speed stands for Quake's 320):
   - on the ground: friction 6 (with a stop speed of 100/320 of top speed, so you stop crisply), acceleration 10
   - in the air: no friction and acceleration 1, measured only along the direction you are steering. That is what makes
     strafe-jumping work: hold forward and a strafe key in the air and turn the mouse the same way, and each jump gains speed
   - jump again as you land (or hold jump) and you skip the landing frame's friction, so the speed carries (bunny-hopping)
   - a ceiling on speed so it cannot run away: three times your top speed ===== */
let QMOVE=0;try{QMOVE=localStorage.getItem('ld_qmove')==='1'?1:0}catch(e){}
const Q3={fric:6,stop:100/320,acc:10,air:1,cap:3};
function q3Move(tvx,tvy,sp,dt){
 const air=(typeof SW!='undefined'&&SW)?!P.gr:(P.jz||0)>0,ws=Math.hypot(tvx,tvy),wx=ws>0?tvx/ws:0,wy=ws>0?tvy/ws:0;
 let jumpHeld=false;try{const k=typeof KBC=='function'?KBC('jump'):'Space';jumpHeld=!!keys[k]}catch(e){}
 /* friction: on the ground only, and not on the frame you jump again */
 if(!air&&!jumpHeld){const spd=Math.hypot(P.mvx,P.mvy);if(spd>0){const ctl=Math.max(spd,Q3.stop*sp),drop=ctl*Q3.fric*dt,ns=Math.max(0,spd-drop)/spd;P.mvx*=ns;P.mvy*=ns}}
 /* accelerate towards where you are steering */
 if(ws>0){const cur=P.mvx*wx+P.mvy*wy,add=ws-cur;if(add>0){const a=Math.min(add,(air?Q3.air:Q3.acc)*dt*ws);P.mvx+=a*wx;P.mvy+=a*wy}}
 const v=Math.hypot(P.mvx,P.mvy),cap=sp*Q3.cap;if(v>cap){P.mvx*=cap/v;P.mvy*=cap/v}
 if(!air&&ws===0&&v<.02*sp){P.mvx=P.mvy=0}}
