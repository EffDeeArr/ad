/* ===== infight.js (0.9.427): monsters fight each other =====
   As in Doom: a monster's shot that hits another monster hurts it, and the one that got hit turns on whoever shot it and fights it until one of them
   is dead (or they lose each other for a while). Monsters of the same kind don't hurt each other with their shots (they pass through), except gunmen,
   whose bullets hit anyone. Gunmen, the beasts, acid bots, the walking dead and Shovers can be drawn into a fight; bosses, the Knight, the lords and other
   special monsters can be hurt but always stay on you. Hitting a monster yourself can win it back (a third of the time each hit).
   A monster in a fight runs its normal brain against the other monster: the same trick the game uses for monsters going after your hired partner
   (the player is swapped for a stand-in while it thinks, and anything it does to the stand-in lands on the other monster instead).
   Single player and the co-op host (which runs the monsters); a guest's shots only ever hit monsters the usual way. */
function ifKind(e){return e.hum?'h':e.rb?'rb':e.zomb?'z':e.shv?'sv':e.kind!==undefined?'k'+e.kind:'m'}
/* can this one be drawn into a fight (and stop chasing you)? */
function ifCan(e){return!!e&&!e.dead&&!e.boss&&!e.kn&&!e.al&&!e.pa&&!e.mb&&!e.fx&&!e.rp&&!e.pup&&!e.tur&&!e.dsp&&!e.rtu&&!e.pac&&!e.peace&&!e.ctd&&!e.owm&&!e.pet&&!e.ally}
function ifOn(){return state=='play'&&!(typeof DM!='undefined'&&DM&&!CO())&&!(typeof NET!='undefined'&&NET&&!CO())&&!(typeof CLI=='function'&&CLI())&&!(typeof BN!='undefined'&&BN.on)}
/* v got hurt by a: v turns on a */
function ifProvoke(v,a){if(!a||a===v||a.dead||v.dead||!ifCan(v)||!E.includes(a))return;if(ifKind(a)===ifKind(v)&&!a.hum)return;if(a.noir&&v.noir)return;v.iftT=T;v.aggro=1;if(v.ift===a)return;v.ift=a;v.ift0=T;try{snd(150+Math.random()*60,.2,'sawtooth',.05,-60,v)}catch(e){}}
function ifDmg(v,a,d){if(!v||v.dead||!(d>0)||v.owinv)return;v.hp-=d;v.flash=.12;v.aggro=1;if(v.hp<=0){kill(v);return}ifProvoke(v,a)}
/* monsters' shots against the other monsters */
function ifShots(){if(!B.length||E.length<2)return;const SS=SW?SW.SS:1;
 for(const b of B){if(b.life<=0||b.rf)continue;const o=b.by||b.src;if(!o||o===P||!E.includes(o))continue;const ok=ifKind(o),hb=o.hum;
  for(const v of E){if(v===o||v.dead||v.tur||v.rp||v.pup||v.dsp)continue;if(!hb&&ifKind(v)===ok)continue;if(o.noir&&v.noir)continue;/* 0.9.464: the noir floor's mob never shoots its own */
   if(Math.hypot(v.x-b.x,v.y-b.y)>(v.r||.3)+.12)continue;
   if(SW&&b.z!==undefined){const vz=v.z!==undefined?v.z:0,top=vz+(v.sc||1)*(SW.HH||.875)*1.05;if(b.z<vz-.1||b.z>top)continue}
   ifDmg(v,o,b.dmg||0);b.life=0;try{ptcPush({x:b.x,y:b.y,z:b.z!==undefined?b.z:.4,vx:0,vy:0,vz:0,life:.08,l0:.08,t:S.spark,s:.2,g:0},b.z!==undefined?null:v.z)}catch(e){}break}}}
addEventListener('load',()=>{
 /* a monster in a fight thinks about the other monster instead of you */
 {const _ar=aiRun;aiRun=function(e,dt,ts,SCF){let t=e.ift;if(t){if(!ifOn()||t.dead||!E.includes(t)||!ifCan(e)||T-(e.ift0||0)>25||T-(e.iftT||0)>9||Math.hypot(t.x-e.x,t.y-e.y)>18*(SCF||1)){e.ift=null;t=null}}
  if(!t||e.dead)return _ar(e,dt,ts,SCF);
  try{if(typeof RMOD!='undefined'&&RMOD&&!e.rmd)rmEnemy(e)}catch(er){}try{pfUpdate()}catch(er){}
  e.fa2=Math.atan2(t.y-e.y,t.x-e.x);e.aggro=1;const tz=t.z!==undefined?t.z:0,sv=P;
  P={x:t.x,y:t.y,z:tz,cz:tz,a:t.fa||0,pt:0,pw:{},inv:0,dv:0,deadT:0,hp:t.hp,mhp:t.mhp||100,am:1,rt:{inf:t,by:e},mom:0,lk:0,rf:1,sp:1,dm:1,hit:0,hurt:0,last:0};
  try{aiStep(e,dt,ts,SCF)}finally{P=sv}}}
 /* what it does to the stand-in lands on the other monster */
 {const _ch=coopHurt;coopHurt=function(rt,d){if(rt&&rt.inf){ifDmg(rt.inf,rt.by,d);return}return _ch(rt,d)}}
 /* shots hitting monsters, before everything moves */
 {const _u=update;update=function(dt){try{if(ifOn())ifShots()}catch(e){console.error(e)}return _u(dt)}}
 /* your hits can win a monster back */
 {const _h=hit;hit=function(e,a,w){if(e&&e.ift&&!(e.rabT>T)&&Math.random()<.33)e.ift=null;return _h(e,a,w)}}
});
