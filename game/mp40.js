/* ===== mp40.js (0.9.448): how the MP40 and the Needler fire =====
   MP40: a slow, steady SMG. The longer you hold the trigger, the tighter its shots group: the spread falls to a third over about a second of
   continuous fire, and comes back as soon as you let go (the weapon itself, its model and sound are in index.html / gsfx.js like every gun).
   Needler: fires in bursts of five. Holding the trigger repeats the bursts; a burst you start always finishes. Its shots per second (the card's
   number) are the average over a burst and its pause, and fire rate bonuses speed up both. */
const MP4S={t0:0,last:-9},NDBU={n:0,w:null};
const NDBU_N=5,NDBU_IN=.43;/* a shot inside a burst comes 0.43 of the gun's normal interval after the last one; the pause after the fifth makes up the rest, so its shots per second stay what the card says */
function mpSteadyK(){const held=T-MP4S.last<.35?T-MP4S.t0:0;return 1-.67*Math.min(1,held/1)}
addEventListener('load',()=>{try{
 {const _f=fire;fire=function(...a){const w=Wp;if(!w||w.m)return _f.apply(this,a);
   if(w.k=='MP40'){if(T-MP4S.last>=.35)MP4S.t0=T;const s0=w.spr,cd0=P.cd;w.spr=s0*mpSteadyK();let r;try{r=_f.apply(this,a)}finally{w.spr=s0}if(P.cd>cd0+1e-6)MP4S.last=T;return r}
   if(w.k=='Needler'){if(NDBU.w!==w){NDBU.w=w;NDBU.n=0}const am0=P.ammo,cd0=P.cd;const r=_f.apply(this,a);
     if(P.cd>cd0+1e-6&&P.ammo<am0){const c=P.cd;if(++NDBU.n>=NDBU_N||P.ammo<=0){P.cd=P.cdMax=c*(NDBU_N-(NDBU.n-1)*NDBU_IN);NDBU.n=0}else P.cd=P.cdMax=c*NDBU_IN}
     return r}
   return _f.apply(this,a)}}
 /* a burst carries on after you let go of the trigger */
 {const _u=update;update=function(dt){const r=_u(dt);try{const w=Wp;if(NDBU.n>0){if(!w||w.k!='Needler'||w!==NDBU.w||P.reload>0||P.ammo<=0)NDBU.n=0;else if(state=='play'&&!mdown&&P.cd<=0)fire()}}catch(e){}return r}}
}catch(er){console.error('mp40.js',er)}});
/* 0.9.470: twin daggers deal 1% more damage in runs (single-player and co-op, not versus). (0.9.471: was wrongly put on the Twin fang) */
addEventListener('load',()=>{try{const _h=hit;hit=function(e,a,w){try{if(w&&w.k=='Twin daggers'&&typeof a=='number'&&(!DM||(typeof CO=='function'&&CO())))a*=1.01}catch(er){}return _h.call(this,e,a,w)}}catch(er){console.error('twin fang',er)}});
/* 0.9.501: the crosshair shows the MP40 steadying: it closes in as you hold the trigger, the same way the shots tighten */
addEventListener('load',()=>{try{if(typeof xhSpreadGap=='function'){const _x=xhSpreadGap;xhSpreadGap=function(){const w=typeof Wp!='undefined'?Wp:null;if(w&&w.k=='MP40'&&typeof mpSteadyK=='function'){const s0=w.spr;w.spr=s0*mpSteadyK();try{return _x.apply(this,arguments)}finally{w.spr=s0}}return _x.apply(this,arguments)}}}catch(e){}});
