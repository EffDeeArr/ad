/* ===== warmup.js (0.9.459): no hitch on the first kill =====
   The first time a monster dies, the game used to build its gore pieces right then: four turned drawings for each kind of chunk, each run
   through the anime cel shader and sent to the graphics card (a few dozen of them, all in one frame). Later kills reuse them, so only the
   first one stuttered. Now, after a floor starts, those pieces (for the blood colours and skins of that floor's monsters) and the shared blood,
   mist and pickup sprites are prepared a few at a time in the background, at most about 3 ms per frame, so they are ready before the first kill. */
const WRMQ=[],WRM={n:0,skins:new Set(),pals:new Set()};
function wrmGib(pal,kind,v,skin){const R0=Math.random;Math.random=()=>(v+.5)/(kind=='m'?3:2);let fr=null;try{fr=gibFrames(pal,kind,skin)}catch(e){}finally{Math.random=R0}
 if(fr&&window.GLR&&GLR.warm)for(const f of fr){const a=f&&(f.a||f);if(a&&a.length)WRMQ.push(()=>GLR.warm(a))}}
/* the skin colour comes from a monster's drawn sprite, which only exists once it has been on screen, so the floor is scanned again every few frames (only new colours are queued) */
function wrmScan(){const L=typeof E!='undefined'?E:[];for(const e of L){if(!e||e.dead)continue;let pal='r';try{if(greenOk(e))pal='g'}catch(x){}
  if(!WRM.pals.has(pal)){WRM.pals.add(pal);for(let v=0;v<3;v++)WRMQ.push(()=>wrmGib(pal,'m',v,null));for(const k of['b','u'])for(let v=0;v<2;v++)WRMQ.push(()=>wrmGib(pal,k,v,null))}
  /* gibSkinCol remembers its answer, so only ask once the monster's sprite (and its anime version, when that look is on) exists, or it would remember the wrong colour */
  let s=null;try{const sp=e.spr,an=typeof animeOn=='function'&&animeOn();if(e.__gsk!==undefined||sp&&sp.length&&(!an||sp.__cel))s=gibSkinCol(e)}catch(x){}if(s&&s.join){const key=pal+s.join('.');if(!WRM.skins.has(key)){WRM.skins.add(key);for(let v=0;v<2;v++)WRMQ.push(()=>wrmGib(pal,'s',v,s))}}}}
function wrmFloor(){WRM.n=0;try{wrmScan();
 /* the shared sprites: blood drops, mist, chips, pickups... (about a hundred, done once per session) */
 if(typeof S=='object'&&S&&!WRM.sDone){WRM.sDone=1;for(const k in S){const v=S[k];const L=v instanceof Uint32Array?[v]:Array.isArray(v)&&v[0] instanceof Uint32Array?v:[];for(const a of L)WRMQ.push(()=>{if(window.GLR&&GLR.warm)GLR.warm(a)})}}
}catch(e){console.error('warmup',e)}}
/* 0.9.532: the animated monsters' other drawings (walk, strike, recoil) are made here too: each used to be painted the first time it was needed, in the middle of a fight */
function wrmCel(){const L=typeof E!='undefined'?E:[];for(const e of L){const D=e&&!e.dead&&e.spr&&e.spr.__an;if(!D||WRM.cel.has(D)||typeof D.frame!='function')continue;WRM.cel.add(D);for(let i=0;i<6;i++)WRMQ.push(()=>{const a=D.frame(i);if(a&&window.GLR&&GLR.warm)GLR.warm(a)})}}
WRM.cel=new Set();
/* most of the queue is done while the floor is still loading (up to 0.4 s), where nobody can feel it */
/* the drawings must not use up the run's own random numbers (co-op players have to stay in step) */
function wrmRun(j){const r0=R;R=Math.random;try{j()}catch(e){}finally{R=r0}}
function wrmBurst(){if(typeof animeOn=='function'&&!animeOn())return;const t0=performance.now();while(WRMQ.length&&performance.now()-t0<400){wrmRun(WRMQ.shift())}}
function wrmStep(){WRM.n++;if(WRM.n%30==7)try{wrmCel()}catch(e){}if(WRM.n%10==5)try{wrmScan()}catch(e){}if(!WRMQ.length)return;const t0=performance.now();while(WRMQ.length&&performance.now()-t0<1.5){wrmRun(WRMQ.shift())}}
addEventListener('load',()=>{try{
 {const _s=startFloor;startFloor=function(...a){const r=_s.apply(this,a);try{wrmFloor();wrmCel();wrmBurst()}catch(e){}return r}}
 {const _u=update;update=function(dt){const r=_u(dt);try{wrmStep()}catch(e){}return r}}
}catch(er){console.error('warmup.js',er)}});
