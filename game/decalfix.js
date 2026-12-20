/* ===== decalfix.js (0.9.527) =====
   1. Bullet holes, gashes, blood on walls, sprays and stuck Recall Rounds go away when what they sit on is gone (a broken prop or crate,
      a wall that falls or is knocked down). Each mark is checked once when it appears: what is right behind it along the shot (or
      into the wall it was fitted to)? Marks with something behind them are then rechecked a few at a time; once nothing is there, they go.
   2. The circus game booths: their collision shape was still the full-size one after the booths were shrunk to 35% (0.9.495), so shots
      stopped in the air in front of them and left holes there. Shots now pass the booths (the games read your shots themselves).
   3. Runs (solo and co-op, not PvP): the floor 5 and floor 10 bosses have 20% more health.
   4. (0.9.528) Enemy shots fly at slightly different heights (each one up to about 0.1 higher or lower), not all on one line. */
(function(){
const runOn=()=>!(typeof DM!='undefined'&&DM&&!(typeof CO=='function'&&CO()));
/* is something solid right behind (x,y,z) going along (c,s)? */
function behind(x,y,z,c,s){const SSl=typeof SW!='undefined'&&SW?SW.SS:1;/* holes get a little random height, so look at three heights */for(const dz of[0,-.035*SSl,.035*SSl])if(behind1(x,y,z+dz,c,s))return true;return false}
function behind1(x,y,z,c,s){const SCl=typeof SW!='undefined'&&SW?SW.SC:1,bk=.1*SCl,L=bk+.22*SCl,x0=x-c*bk,y0=y-s*bk;
 if(SW){const hz=SW.hz,hk=SW.hk;try{if(swRay(x0,y0,z,c,s,0,L)<L)return true;if(SW.g3d&&PRP.length&&propRay(x0,y0,c,s,z,0,L)<L)return true}finally{SW.hz=hz;SW.hk=hk}}
 else{if(x0<0||y0<0||x0>=N||y0>=N)return true;if(dda(x0,y0,c,s).d<L)return true;if(PRP.length&&propRay(x0,y0,c,s,z,0,L)<L)return true;
  if(typeof SH!='undefined'&&SH.length&&typeof wallRay=='function')for(const w of SH)if(!(w.hp<=0)&&wallRay(x0,y0,c,s,w)<L)return true}
 try{if(typeof CRT!='undefined'&&CRT.length&&typeof crateRay=='function'&&crateRay(x0,y0,z,c,s,0,L))return true}catch(e){}
 return false}
const dirOf=d=>d.da!==undefined?[Math.cos(d.da),Math.sin(d.da)]:(d.nx!==undefined&&d.wall)?[-d.nx,-d.ny]:null;
/* 0: nothing behind when it appeared (a floor hit, open air...): left alone. 1: sits on something: rechecked */
function judge(d){const v=dirOf(d);if(!v||d.flat){d.vs=0;return true}const b=behind(d.x,d.y,d.z,v[0],v[1]);if(d.vs===undefined){d.vs=b?1:0;return true}return b}
let rr=0,rrc=0;
function sweep(){if(typeof DEC=='undefined'||!Array.isArray(DEC)||typeof state=='undefined'||state!='play')return;
 const n=DEC.length;if(!n)return;let gone=null;const per=Math.min(n,48);
 for(let k=0;k<per;k++){rr=(rr+1)%n;const d=DEC[rr];if(!d||d.vs===0)continue;let ok=true;try{ok=judge(d)}catch(e){d.vs=0}if(!ok)(gone||(gone=new Set())).add(d)}
 if(gone)DEC=DEC.filter(d=>!gone.has(d));
 /* stuck Recall Rounds */
 try{if(typeof NWP!='undefined'&&NWP&&NWP.rc&&NWP.rc.length){const m=NWP.rc.length;rrc=(rrc+1)%m;const b=NWP.rc[rrc];if(b&&b.da!==undefined){if(b.vs===undefined)b.vs=behind(b.x,b.y,b.z,Math.cos(b.da),Math.sin(b.da))?1:0;else if(b.vs===1&&!behind(b.x,b.y,b.z,Math.cos(b.da),Math.sin(b.da)))NWP.rc.splice(rrc,1)}}}catch(e){}}
window.dfBehind=behind;
function ebVary(){if(typeof B=='undefined'||!B.length)return;const SS=typeof SW!='undefined'&&SW?SW.SS:1;
 for(const b of B){if(b.zv)continue;b.zv=1;if(!(b.dmg>0)||b.rf||b.mine)continue;const o=(Math.random()-.5)*.2*SS;if(b.z!==undefined)b.z+=o;else b.zo=o}}
addEventListener('load',()=>{try{
 /* tag new marks with the shot's direction */
 {const _i=impact;impact=function(a,wd,melee,hz){const last=typeof DEC!='undefined'&&DEC.length?DEC[DEC.length-1]:null,rcl=(typeof NWP!='undefined'&&NWP&&NWP.rc)?NWP.rc.length:0;
   const r=_i.apply(this,arguments);try{for(let i=DEC.length-1;i>=0&&DEC[i]!==last;i--)if(DEC[i].da===undefined&&!DEC[i].flat)DEC[i].da=a;
    if(typeof NWP!='undefined'&&NWP&&NWP.rc)for(let i=Math.max(0,rcl-1);i<NWP.rc.length;i++)if(NWP.rc[i].da===undefined)NWP.rc[i].da=a}catch(e){}return r}}
 /* recall rounds push their bullet before the hole: the impact wrapper in newpow.js runs inside ours, so a bullet added there is tagged above */
 {const _u=update;update=function(dt){const r=_u.apply(this,arguments);try{sweep()}catch(e){}try{ebVary()}catch(e){}return r}}
 /* circus booths don't stop shots */
 {const _pr=propRay;propRay=function(){if(typeof CIRC!='undefined'&&CIRC&&PRP.some(p=>p.m===9015||p.m===9016)){const sv=PRP;PRP=PRP.filter(p=>p.m!==9015&&p.m!==9016);try{return _pr.apply(this,arguments)}finally{PRP=sv}}return _pr.apply(this,arguments)}}
 /* floor 5 and 10 bosses: +20% health in runs */
 {const _mb=mkBoss;mkBoss=function(){const e=_mb.apply(this,arguments);try{if(e&&(fl==5||fl==10)&&runOn()){e.hp=Math.round(e.hp*1.2);e.mhp=Math.round((e.mhp||e.hp/1.2)*1.2)}}catch(er){}return e}}
}catch(e){console.error(e)}});
})();
