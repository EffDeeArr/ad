/* ===== coopvx.js (0.9.394): destructible walls and the Pillar Hall in co-op =====
   Walls: every player builds the same voxel walls from the floor's seed, so a bite is fully described by where it was, how big and how hard. Every bite is
   rounded to the hundredth before it is made, so the same numbers give the same hole on every screen, and a bite that already happened takes nothing the
   second time (it is safe to get one twice).
   - The host makes every bite its own game makes (its own shots, every monster's shots, slams and explosions, every grenade, the boss walking into a pillar)
     and sends them to everyone.
   - A guest makes the bites of its own shots and swings at once (so the wall answers right away) and sends them too; anything else that would bite on a
     guest's screen (a monster's explosion it only draws a copy of) is left for the host's message.
   - The host keeps the floor's list of bites and sends it to anyone who joins late.
   Pillar Hall: the host runs the boss; its pose (what it is doing, how far into it, the wyrm's rise, the toad's tongue...) is sent ten times a second so
   it looks the same everywhere; its ground attacks (warning circles, spikes, shock rings, poison pools, thrown rocks) are sent as they start and every
   player's game plays them out and takes its own hits from them; the host says when a slab cracks, and each game drops it and hurts its own player. */
let VXOWN=0,VXREM=0,VXQ=[],VXQT=0,VXLOG=[],VXLFL=-1,VXPEND=[],ARBT=0,ARHREM=0;
const vxCo=()=>typeof CO=='function'&&CO()&&typeof NET!='undefined'&&NET;
const vxR=v=>Math.round(v*100)/100;
addEventListener('load',()=>{
 /* every bite goes through here */
 {const _vc=vxCarve;vxCarve=function(x,y,z,r,pow){if(!vxCo())return _vc(x,y,z,r,pow);
   x=vxR(x);y=vxR(y);z=vxR(z);r=vxR(r);pow=vxR(pow||1);
   if(!VXREM&&CLI()&&!VXOWN)return 0;/* a guest's copy of something the host's game bites with */
   const n=_vc(x,y,z,r,pow);
   if(VXLFL!==fl){VXLOG=[];VXLFL=fl}
   if(n>0||VXREM){if(VXLOG.length<6000)VXLOG.push([x,y,z,r,pow])}
   if(n>0&&!VXREM)VXQ.push([x,y,z,r,pow]);
   return n}}
 /* a guest's own shots, swings and blasts bite at once */
 for(const k of['impact','hitPlayer','envSplash']){const f=window[k];if(typeof f!='function')continue;window[k]=function(...a){VXOWN++;try{return f.apply(this,a)}finally{VXOWN--}}}
 /* a late joiner gets the floor's holes */
 {const _cs=coopSync;coopSync=function(){_cs();try{if(!HOSTCO()||!VX||VXLFL!==fl)return;const L=VXLOG.slice();for(let i=0;i<L.length;i+=60){const part=L.slice(i,i+60);setTimeout(()=>netSend({t:'vxc',fl,c:part}),600+i*2)}}catch(e){}}}
 /* sending, and holes that came in before this floor's walls were built */
 {const _u=update;update=function(dt){_u(dt);try{coVxStep(dt)}catch(er){console.error(er)}}}
 /* messages */
 {const _om=onMsg;onMsg=function(o){if(o&&(o.t=='vxc'||o.t=='arb'||o.t=='ars'||o.t=='arh')){try{coVxMsg(o)}catch(er){console.error(er)}return}return _om(o)}}
 /* the hall's boss on a guest's screen is a copy: it moves where the host says, it does not think */
 {const _ai=owBossAI;owBossAI=function(e,dt){if(e.pup){puppet(e,dt);return}return _ai(e,dt)}}
 /* the host sends the boss's ground attacks as they start */
 {const _oh=owHz;owHz=function(h){const r=_oh(h);try{if(!ARHREM&&ARN&&ARB&&HOSTCO())netSend(Object.assign({t:'arh',fl},arHzOut(h)))}catch(e){}return r}}
 /* the host's lords' little helpers must exist on every screen: they are made the co-op way */
 {const _sm=owBossSum;owBossSum=function(e,n,nm){if(!(ARN&&ARB&&ARB.e===e&&HOSTCO()))return _sm(e,n,nm);const L=e.owlair;
   for(let i=0;i<n;i++){const a=Math.random()*6.28,x=L.x+Math.cos(a)*6,y=L.y+Math.sin(a)*6;if(g[(y|0)*N+(x|0)])continue;const m=dynSpawn(x,y,0,Math.max(1,L.lvl-2));if(!m)continue;m.name=nm;m.owsum=1;m.aggro=1;try{boom(x,y,.5)}catch(er){}}}}
});
function coVxStep(dt){if(!vxCo())return;
 if(VXPEND.length&&VX){const keep=[];for(const o of VXPEND){if(o.fl===fl)coVxApply(o.c);else if(o.fl>fl)keep.push(o)}VXPEND=keep}
 VXQT+=dt;if(VXQT>=.08&&VXQ.length){VXQT=0;const q=VXQ.splice(0,40);netSend({t:'vxc',fl,c:q})}
 /* the boss's pose */
 if(ARN&&ARB&&!ARB.done&&HOSTCO()){ARBT+=dt;if(ARBT>=.1){ARBT=0;const e=ARB.e;netSend({t:'arb',fl,s:String(e.st||'idle').slice(0,8),a:+(e.anim||0).toFixed(2),r:+(e.rise||0).toFixed(2),g:+(e.tongue||0).toFixed(2),z:+(e.z||0).toFixed(2),f:+(e.fa||0).toFixed(2),
   b:(e.air?1:0)|(e.ph2?2:0)|(e.dash?4:0)|(e.mv?8:0)|(e.owinv?16:0)|(e.hid?32:0)|(e.arStun>0||e.flash>0?64:0)})}}}
function coVxApply(c){if(!Array.isArray(c)||!VX)return;VXREM=1;try{for(const q of c.slice(0,60)){if(!Array.isArray(q)||q.length<5)continue;const v=q.map(Number);if(v.some(x=>!isFinite(x)))continue;vxCarve(v[0],v[1],v[2],Math.min(2,Math.max(.02,v[3])),Math.min(4,Math.max(0,v[4])))}}finally{VXREM=0}}
function coVxMsg(o){if(!CO())return;const f=+o.fl;
 if(o.t=='vxc'){if(f===fl&&VX)coVxApply(o.c);else if(f>=fl&&VXPEND.length<200)VXPEND.push({fl:f,c:o.c});return}
 if(f!==fl||!CLI()||!ARN)return;
 if(o.t=='ars'){const s=ARN.slabs[o.i|0];if(s&&s.st=='up'){s.st='warn';s.t=0;snd(90,1.4,'sawtooth',.06,-40);if(!ARN.first.crack){ARN.first.crack=1;arMsg('THE ROOF IS CRACKING - GET OUT FROM UNDER IT',2.6)}}return}
 if(!ARB||ARB.done)return;const e=ARB.e;
 if(o.t=='arb'){const st=String(o.s||'idle');if(e.st!==st){e.st=st;e.stT=0}e.anim=+o.a||0;e.rise=+o.r||0;e.tongue=+o.g||0;e.z=+o.z||0;e.ta=+o.f||0;e.fa=+o.f||0;const b=o.b|0;e.air=b&1;e.dash=b&4?1:0;e.mv=b&8?1:0;e.owinv=b&16?1:0;e.hid=b&32?1:0;if(b&64)e.flash=Math.max(e.flash||0,.08);
  if(b&2&&!e.ph2){e.ph2=1;arBan(e.name,'is angry now',2.6);snd(60,1,'sawtooth',.14,-20)}return}
 if(o.t=='arh'){const h=arHzIn(o);if(h){ARHREM=1;try{owHz(h)}finally{ARHREM=0}}}}
/* a ground attack as a message and back */
const ARHN=['x','y','r','life','dmg','r0','v','w','dps','s','x0','y0','tx','ty','z','hh'],ARHK=['warn','spike','ring','pool','rock'];
function arHzOut(h){const o={k:h.k};for(const k of ARHN)if(typeof h[k]=='number'&&isFinite(h[k]))o[k]=+h[k].toFixed(2);if(h.straight)o.st=1;if(h.fire)o.fi=1;if(Array.isArray(h.c))o.c=h.c.slice(0,3).map(v=>v|0);if(Array.isArray(h.pool))o.pl=h.pool.slice(0,3).map(v=>v|0);return o}
function arHzIn(o){if(!ARHK.includes(o.k))return null;const h={k:o.k};for(const k of ARHN)if(typeof o[k]=='number'&&isFinite(o[k]))h[k]=o[k];if(o.st)h.straight=1;if(o.fi)h.fire=1;if(Array.isArray(o.c))h.c=o.c.slice(0,3).map(v=>Math.max(0,Math.min(255,v|0)));if(Array.isArray(o.pl))h.pool=o.pl.slice(0,3).map(v=>Math.max(0,Math.min(255,v|0)));
 if(h.k=='rock'&&(h.x0===undefined||h.tx===undefined))return null;if(h.x===undefined)h.x=h.x0||0;if(h.y===undefined)h.y=h.y0||0;if(!(h.life>0))h.life=1;return h}
