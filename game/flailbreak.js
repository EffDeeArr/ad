/* ===== flailbreak.js (0.9.476): the Chain flail's ball breaks things it hits hard, like a big swing does:
   - walls that can break (vx.js: ordinary floors, solo and co-op) lose a bite where it lands, bigger the faster it was going;
   - crates, planks and barrels (the physics objects, crates.js) and breakable props take damage and knock-back.
   It goes by how fast the ball is moving, the same as its hits on monsters (sp/12, up to 3.2x the weapon's damage). ===== */
let FLBK={x:null,y:0,z:0,wT:-9,pt:new WeakMap()};
function flBreakTick(dt){if(!FLL||!FLL.on||!FLL.pts||!(dt>0))return void(FLBK.x=null);const b=FLL.pts[FLL.NL-1];if(!b)return;
 if(FLBK.x===null){FLBK.x=b.x;FLBK.y=b.y;FLBK.z=b.z;return}
 const SCc=typeof SC=='number'&&SC?SC:1,vx=(b.x-FLBK.x)/dt,vy=(b.y-FLBK.y)/dt,sp=Math.hypot(vx,vy)/SCc;FLBK.x=b.x;FLBK.y=b.y;FLBK.z=b.z;
 if(sp<8||FLL.blk)return;const w=Wp;if(!w||w.k!='Chain flail')return;const mult=Math.min(3.2,Math.pow(sp/12,1.3)),de=(w.dmg||25)*mult*(P.dm||1),m=Math.hypot(vx,vy)||1,ux=vx/m,uy=vy/m;
 /* a wall just ahead of the ball */
 try{if(typeof VX!='undefined'&&VX&&T-FLBK.wT>.14){for(const k of[.05,.12,.2]){const x=b.x+ux*k*SCc,y=b.y+uy*k*SCc;if(gibSolid(x,y,b.z)){FLBK.wT=T;vxCarve(x,y,b.z,Math.min(.62,.22+de*.004),2);break}}}}catch(e){}
 /* physics objects */
 try{if(typeof CRT!='undefined'&&CRT&&CRT.length){const R=.19*SCc;for(const c of CRT){if(c.dead||c===CRC)continue;if(Math.abs(b.x-c.x)<c.r*1.1+R&&Math.abs(b.y-c.y)<c.r*1.1+R&&b.z>=c.z-R&&b.z<=c.z+c.h+R){const t=FLBK.pt.get(c)||-9;if(T-t<.25)continue;FLBK.pt.set(c,T);crHurt(c,de,ux,uy)}}}}catch(e){}
 /* breakable props (barrels, crates on the floor plans, furniture) */
 try{if(typeof PRP!='undefined'&&typeof propBreakable=='function')for(const p of PRP.slice()){if(!propBreakable(p))continue;const d=Math.hypot(p.x-b.x,p.y-b.y);if(d>(p.pr||.3)+.2*SCc)continue;const t=FLBK.pt.get(p)||-9;if(T-t<.25)continue;FLBK.pt.set(p,T);propDmg(p,de,ux,uy)}}catch(e){}}
addEventListener('load',()=>{try{const _f=flailTick;flailTick=function(dt){const r=_f.apply(this,arguments);try{flBreakTick(dt)}catch(e){}return r}}catch(e){console.error('flailbreak.js',e)}});
