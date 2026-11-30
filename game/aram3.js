/* ===== aram3.js (0.9.405): ARAM's third wave =====
   Augments: Overkill, Panic Button, Hunker Down (Silver); Hot Streak, Voodoo Pins, Sticky Bomb (Gold); Midas Touch, Black Hole (Prismatic).
   Mutations: Hivemind, Shieldbearers, Thornbacks (Silver); Leeches, Blinkers, Wallbreakers (Gold); Broodmothers (Prismatic).
   As before, monsters belong to the host: a guest's Panic Button and Black Hole ask the host (the 'amx' message) to push and pull its monsters, and
   the damage you deal is your own game's, sent the usual way. */
RAMA.push(
 {k:'overkill',t:0,n:'Overkill',d:'Damage left over from a kill carries on to the nearest monster.'},
 {k:'panic',t:0,n:'Panic Button',d:'Once per floor, dropping below 30% health blasts every monster around you away and stuns them.'},
 {k:'hunker',t:0,n:'Hunker Down',d:'While crouching you take 30% less damage and your shots hit 20% harder.'},
 {k:'streak',t:1,n:'Hot Streak',d:'Every 3 kills without getting hit refill your magazine and add 15% damage (up to +75%). Getting hit ends the streak.'},
 {k:'voodoo',t:1,n:'Voodoo Pins',d:'Monsters you hit are pinned for 6 seconds. Hurting one pinned monster hurts every other pinned one for 40%.'},
 {k:'sticky',t:1,n:'Sticky Bomb',d:'Every 6 seconds your next hit sticks a bomb on the monster. It blows 2 seconds later, hurting everything around it.'},
 {k:'midas',t:2,n:'Midas Touch',d:'Kills pay money worth a fifth of the monster\'s health, and every $100 you hold adds 5% damage.'},
 {k:'blackhole',t:2,n:'Black Hole',d:'Every 15 seconds, your next kill collapses into a black hole that drags monsters in and grinds them for 3 seconds.'});
RAMM.push(
 {k:'m_hive',t:0,n:'Hivemind',d:'Hurt one monster and every monster on the floor knows where you are.'},
 {k:'m_shield',t:0,n:'Shieldbearers',d:'One monster in three takes 40% less damage from the front. Flank them.'},
 {k:'m_thorn',t:0,n:'Thornbacks',d:'Hitting a monster with a melee weapon costs you 2 health.'},
 {k:'m_leech',t:1,n:'Leeches',d:'Monsters heal half of the damage they deal to you.'},
 {k:'m_blink',t:1,n:'Blinkers',d:'Monsters that are after you blink a few steps closer every few seconds.'},
 {k:'m_wallb',t:1,n:'Wallbreakers',d:'Monster bullets blow holes in the walls they hit.'},
 {k:'m_brood',t:2,n:'Broodmothers',d:'Monsters keep hatching small, fast young while they hunt you.'});
/* ---------- helpers ---------- */
function ram3Floor(){const R_=RAM;R_.bh=[];R_.stb=[];R_.pnF=R_.pnF===fl?fl:-1;R_.brT=6;R_.brN=0;R_.stbT=R_.stbT||0;R_.bhT=R_.bhT||0}
function ram3Panic(x,y){/* host or single player: shove and stun */for(const e of E){if(!ramFoe(e))continue;const dx=e.x-x,dy=e.y-y,d=Math.hypot(dx,dy);if(d>5)continue;if(!e.boss){e.stg=1.6;try{push(e,dx/(d||1),dy/(d||1),2.4)}catch(er){}}e.aggro=1}}
function ram3Pull(h,dt){for(const e of E){if(!ramFoe(e)||e.boss)continue;const dx=h.x-e.x,dy=h.y-e.y,d=Math.hypot(dx,dy);if(d>5.5||d<.15)continue;const s=Math.min(d,(2.6-d*.25)*dt*(SW?SW.SC:1));try{mv(e,e.x+dx/d*s,e.y+dy/d*s,e.r||.3)}catch(er){e.x+=dx/d*s;e.y+=dy/d*s}}}
/* ---------- per frame ---------- */
function ram3Step(dt){if(!ramOn()||!RAM||state!='play')return;if(!RAM.bh)ram3Floor();const SCF=SW?SW.SC:1;
 if(RAM.ini3!==fl){RAM.ini3=fl;E.filter(e=>ramFoe(e)&&!e.boss).forEach((e,i)=>{e.amSB=ramMut('m_shield')&&i%3==0?1:0})}
 /* black holes: every game draws and grinds (your own damage); the host also pulls */
 if(RAM.bh.length){const keep=[];for(const h of RAM.bh){if(T>=h.t)continue;keep.push(h);
   for(let i=0;i<3;i++){const a=Math.random()*6.283,r=.4+Math.random()*1.6;try{ptcPush({x:h.x+Math.cos(a)*r,y:h.y+Math.sin(a)*r,z:(h.z||0)+.3+Math.random()*.9,vx:-Math.cos(a)*r*1.6,vy:-Math.sin(a)*r*1.6,vz:0,life:.45,l0:.45,t:i?S.smoke:S.spark,s:.12,g:0})}catch(er){}}
   if(ramAuth()||h.own)ram3Pull(h,dt);if(h.own&&(h.gt=(h.gt||0)-dt)<=0){h.gt=.25;for(const e of E)if(ramFoe(e)&&Math.hypot(e.x-h.x,e.y-h.y)<1.3)ramDeal(e,(10+fl*1.2)*(P.dm||1))}}RAM.bh=keep}
 /* sticky bombs */
 if(RAM.stb.length){const keep=[];for(const b of RAM.stb){if(T<b.t){if(!b.e.dead){b.x=b.e.x;b.y=b.e.y}if(((b.t-T)*5|0)!==b.bk){b.bk=(b.t-T)*5|0;snd(1500,.03,'square',.03,0,b)}keep.push(b);continue}
   try{boom(b.x,b.y,1.2)}catch(er){}for(const e of E)if(ramFoe(e)&&Math.hypot(e.x-b.x,e.y-b.y)<2.1)ramDeal(e,(60+fl*6)*(P.dm||1));snd(60,.4,'sawtooth',.12,-30)}RAM.stb=keep}
 /* Midas: the gold dust while you're rich */
 if(!ramAuth())return;
 /* ---- the monsters (host or single player) ---- */
 const pl=ramPlayers();
 if(ramMut('m_hive')){let hit=false;for(const e of E){if(!ramFoe(e))continue;if(e.amHv!==undefined&&e.hp<e.amHv-.01)hit=true;e.amHv=e.hp}if(hit)for(const e of E)if(ramFoe(e))e.aggro=1}
 if(ramMut('m_blink'))for(const e of E){if(!ramFoe(e)||!e.aggro||e.boss||e.dorm)continue;if((e.blT=(e.blT===undefined?2+Math.random()*4:e.blT)-dt)>0)continue;e.blT=3.5+Math.random()*3;let tp=null,bd=1e9;for(const p of pl){const d=Math.hypot(p.x-e.x,p.y-e.y);if(d<bd){bd=d;tp=p}}if(!tp||bd<2.2||bd>14)continue;
  const st=Math.min(2.6,bd-1.4),nx=e.x+(tp.x-e.x)/bd*st,ny=e.y+(tp.y-e.y)/bd*st;if(typeof free=='function'&&!free(nx,ny,(e.r||.3)))continue;if(ramRay(e.x,e.y,Math.atan2(tp.y-e.y,tp.x-e.x),st).d<st-.05)continue;try{burst(e,S.spark,6)}catch(er){}e.x=nx;e.y=ny;if(SW&&typeof swNearFloor=='function'){const f=swNearFloor(nx,ny,(e.z||0)+.5);if(f===f)e.z=f}try{burst(e,S.spark,6)}catch(er){}snd(1200,.08,'sine',.04,-700,e)}
 if(ramMut('m_wallb')&&typeof VX!='undefined'&&VX)for(const b of B){if(!(b.dmg>0)||b.rf||b.amW)continue;const nx=b.x+b.vx*dt*1.5,ny=b.y+b.vy*dt*1.5,i=(ny|0)*N+(nx|0);if(i>=0&&i<N*N&&g[i]&&VX.ctp[i]==2){b.amW=1;vxCarve(nx,ny,b.z!==undefined?b.z:.8,.38,2)}}
 if(ramMut('m_brood')&&!open&&(RAM.brT-=dt)<=0){RAM.brT=12;const mom=E.filter(e=>ramFoe(e)&&e.aggro&&!e.amKid3&&!e.boss).sort(()=>Math.random()-.5).slice(0,3);for(const m of mom){if(RAM.brN>=12)break;const k=ramSpawn(m.x+(Math.random()-.5)*.8,m.y+(Math.random()-.5)*.8,typeof m.kind=='number'?m.kind:-1);if(k){RAM.brN++;k.hp=k.mhp=(k.mhp||k.hp)*.3;k.sc=(k.sc||.85)*.6;if(typeof k.spd=='number')k.spd*=1.4;k.amKid3=1;k.arKid=1;k.aggro=1;k.name='Young '+(k.name||'');try{burst(k,S.blood,6)}catch(er){}}}}}
/* ---------- messages from guests (host) ---------- */
function ram3Msg(o){if(!HOSTCO())return false;if(o.k=='pnc'){ram3Panic(+o.x,+o.y);return true}if(o.k=='bh'){RAM.bh.push({x:+o.x,y:+o.y,t:T+3,own:0});return true}return false}
addEventListener('load',()=>{
 {const _f=ramFloor;ramFloor=function(){_f();try{if(ramOn()&&RAM)ram3Floor()}catch(er){console.error(er)}}}
 {const _u=update;update=function(dt){_u(dt);try{ram3Step(dt)}catch(er){console.error(er)}}}
 {const _s=ramSuf;ramSuf=function(k){let s=_s(k);if(!RAM)return s;if(k=='streak'&&RAM.stk)s+=' x'+RAM.stk;if(k=='sticky'&&T<RAM.stbT)s+=' '+Math.ceil(RAM.stbT-T)+'s';if(k=='blackhole'&&T<RAM.bhT)s+=' '+Math.ceil(RAM.bhT-T)+'s';if(k=='panic'&&RAM.pnF===fl)s+=' (used)';if(k=='midas'&&P.money>=100)s+=' +'+5*Math.floor(P.money/100)+'%';if(k=='hunker'&&P.cr>.5)s+=' (down)';return s}}
 {const _h=hit;hit=function(e,a,w){if(!ramOn()||!RAM||!e||e.rp)return _h(e,a,w);
   if(!RAM.sec){if(ramHas('hunker')&&P.cr>.5)a*=1.2;if(ramHas('streak')&&RAM.stk)a*=1+.15*Math.min(5,Math.floor(RAM.stk/3));if(ramHas('midas'))a*=1+.05*Math.floor(Math.max(0,P.money||0)/100)}
   if(ramMut('m_shield')&&e.amSB&&typeof e.fa=='number'){let d=Math.atan2(P.y-e.y,P.x-e.x)-e.fa;d=Math.atan2(Math.sin(d),Math.cos(d));if(Math.abs(d)<1.05){a*=.6;if(Math.random()<.3)snd(1800,.04,'square',.03,-400,e)}}
   if(ramMut('m_thorn')&&w&&w.m&&!RAM.sec){RAM.selfHurt=1;P.hp=Math.max(1,P.hp-2);RAM.lastHp=P.hp;RAM.selfHurt=0}
   const hp0=e.hp,was=e.dead;const r=_h(e,a,w);
   if(!RAM.sec){
    if(ramHas('voodoo')){e.amPin=T+6;if(!RAM.vd){RAM.vd=1;try{for(const o of E)if(o!==e&&o.amPin>T&&ramFoe(o)&&Math.hypot(o.x-e.x,o.y-e.y)<12){ramDeal(o,a*.4);try{ptcPush({x:o.x,y:o.y,z:(o.z||0)+1,vx:0,vy:0,vz:.4,life:.4,l0:.4,t:S.blood,s:.07,g:0})}catch(er){}}}finally{RAM.vd=0}}}
    if(ramHas('sticky')&&w&&T>=RAM.stbT&&!e.dead){RAM.stbT=T+6;RAM.stb.push({e,x:e.x,y:e.y,t:T+2});snd(900,.1,'square',.05,300)}
    if(ramHas('overkill')&&e.dead&&!was&&a>hp0&&!RAM.ok){const ex=a-Math.max(0,hp0);let bt=null,bd=4;for(const o of E){if(o===e||!ramFoe(o))continue;const d=Math.hypot(o.x-e.x,o.y-e.y);if(d<bd){bd=d;bt=o}}if(bt&&ex>1){RAM.ok=1;try{ramTr(e.x,e.y,bt.x,bt.y,.15);ramDeal(bt,ex)}finally{RAM.ok=0}}}}
   return r}}
 {const _k=ramKill;ramKill=function(e){_k(e);try{const mine=e.lt!==undefined&&T-e.lt<.6&&!e.ally;if(!mine)return;
   if(ramHas('streak')){RAM.stk=(RAM.stk||0)+1;if(RAM.stk%3==0&&Wp&&!Wp.m){P.ammo=Math.max(P.ammo,MG());snd(1046,.12,'square',.05,200)}}
   if(ramHas('midas')&&!e.boss){const m=Math.max(1,Math.round((e.mhp||50)*.2));P.money=Math.min(typeof MAXM=='function'?MAXM():1e9,(P.money|0)+m);try{rmSync()}catch(er){}try{burst(e,S.spark,8)}catch(er){}}
   if(ramHas('blackhole')&&T>=RAM.bhT){RAM.bhT=T+15;RAM.bh.push({x:e.x,y:e.y,z:e.z||0,t:T+3,own:1});snd(55,1,'sine',.12,-20);if(ramCli_())ramNet({k:'bh',x:+e.x.toFixed(2),y:+e.y.toFixed(2)})}}catch(er){console.error(er)}}}
 {const _rh=ramHurt;ramHurt=function(d){if(RAM&&!RAM.selfHurt&&d>0){
   if(ramHas('hunker')&&P.cr>.5){const back=d*.3;P.hp=Math.min(P.mhp,P.hp+back);RAM.lastHp=P.hp;d-=back}
   if(ramHas('streak'))RAM.stk=0;
   if(ramAuth()&&ramMut('m_leech')&&typeof LASTE!='undefined'&&LASTE&&!LASTE.dead&&T-(typeof LASTT!='undefined'?LASTT:0)<.2)LASTE.hp=Math.min(LASTE.mhp||LASTE.hp,LASTE.hp+d*.5);
   if(ramHas('panic')&&RAM.pnF!==fl&&P.hp>0&&P.hp<P.mhp*.3){RAM.pnF=fl;try{boom(P.x,P.y,.7)}catch(er){}for(let i=0;i<16;i++){const a=i/16*6.283;try{ptcPush({x:P.x,y:P.y,z:(P.z||0)+.5,vx:Math.cos(a)*5,vy:Math.sin(a)*5,vz:0,life:.4,l0:.4,t:S.spark,s:.1,g:0})}catch(er){}}
    for(const e of E)if(ramFoe(e)&&Math.hypot(e.x-P.x,e.y-P.y)<5)ramDeal(e,10+fl);if(ramAuth())ram3Panic(P.x,P.y);else ramNet({k:'pnc',x:+P.x.toFixed(2),y:+P.y.toFixed(2)});snd(90,.5,'sawtooth',.12,-40);ramSay('Panic Button!')}}
  return _rh(d)}}
 /* leeches on the host's other players: the monster hurting them is the one whose turn it is */
 {const _ai=aiRun;aiRun=function(e,dt,ts,SCF){const sv=RAM&&RAM.curE;if(RAM)RAM.curE=e;try{return _ai(e,dt,ts,SCF)}finally{if(RAM)RAM.curE=sv}}}
 {const _ch=coopHurt;coopHurt=function(rt,d){const r=_ch(rt,d);try{if(ramOn()&&RAM&&ramMut('m_leech')&&rt&&!rt.amc&&RAM.curE&&!RAM.curE.dead){const e=RAM.curE;e.hp=Math.min(e.mhp||e.hp,e.hp+d*.5)}}catch(er){}return r}}
 {const _m=ramMsg;ramMsg=function(o){try{if(CO()&&(o.fl|0)===fl&&RAM&&ram3Msg(o))return}catch(er){}return _m(o)}}
});
/* ===== 0.9.407: Short Supply, a Gold mutation =====
   Your ammo runs out for real: you start with 4 magazines, the one in your gun and 3 spares (RAM.res, counted in rounds of the gun in your hands when you get them), every round you
   load comes out of them, and the only way to get more is the magazines monsters leave behind (each one that dies drops one half the time; walk over it).
   Each player has their own spares and picks up their own magazines; which monsters drop one comes from the floor and the monster, so everyone sees
   them in the same places. Blood for Bullets still never runs dry. */
RAMM.push({k:'m_short',t:1,n:'Short Supply',d:'Your ammo is limited: you start with 4 magazines and only get more from the ones monsters drop when they die (half of them do).'});
let RAMMAG0=null;
const ramMagTex=()=>{if(RAMMAG0)return RAMMAG0;try{RAMMAG0=mk(g=>{g.clearRect(0,0,64,64);g.save();g.translate(32,40);g.rotate(-.35);g.fillStyle='#1c1c22';g.fillRect(-9,-22,18,40);g.fillStyle='#3a3a46';g.fillRect(-7,-20,14,36);g.fillStyle='#d8b040';for(let i=0;i<3;i++){g.beginPath();g.ellipse(-3+i*3,-24,2.4,4,0,0,7);g.fill()}g.fillStyle='#8a8a98';g.fillRect(-7,6,14,3);g.restore()})}catch(e){}return RAMMAG0};
function ramShortOn(){return ramOn()&&RAM&&ramMut('m_short')}
function ramShortStep(){if(!ramShortOn()||state!='play')return;const w=Wp,mg=typeof MG=='function'?MG():12;
 if(RAM.res===undefined){RAM.res=3*(w&&!w.m?mg:12);RAM.amL=P.ammo;RAM.amW=w;ramSay('Short Supply: 4 magazines. Make them count.')}
 if(!RAM.mags)RAM.mags=[];
 /* every round loaded comes out of the spares (a new gun in your hands comes loaded) */
 if(w!==RAM.amW){RAM.amW=w;RAM.amL=P.ammo}else if(w&&!w.m&&!ramHas('blood')&&P.ammo>RAM.amL){const need=P.ammo-RAM.amL,take=Math.min(need,RAM.res);P.ammo=RAM.amL+take;RAM.res-=take}
 RAM.amL=P.ammo;
 /* picking magazines up */
 if(RAM.mags.length){const keep=[];for(const m of RAM.mags){if(Math.hypot(m.x-P.x,m.y-P.y)<.75&&!(P.deadT>0)){const add=w&&!w.m?mg:12;RAM.res=Math.min(RAM.res+add,12*add);snd(700,.06,'square',.05,300);setTimeout(()=>snd(1000,.05,'square',.04,0),60);ramSay('+1 magazine');continue}keep.push(m)}RAM.mags=keep}
 if(w&&!w.m&&P.ammo<=0&&RAM.res<=0&&T-(RAM.dryT||-9)>4){RAM.dryT=T;ramSay('Out of ammo: find the magazines monsters drop');snd(200,.08,'square',.05,-60)}}
function ramMagDrop(e){if(!ramShortOn())return;if(!RAM.mags)RAM.mags=[];let h=Math.imul((e.nid!==undefined?e.nid:Math.round(e.x*97+e.y*131))+1,2654435761)^Math.imul((seed|0)+fl*7919,40503);h=Math.imul(h^(h>>>15),2246822519);if(((h^(h>>>13))>>>0)%2)return;
 RAM.mags.push({x:e.x+(Math.random()-.5)*.2,y:e.y+(Math.random()-.5)*.2,z:e.z||0})}
addEventListener('load',()=>{
 {const _u=update;update=function(dt){_u(dt);try{ramShortStep()}catch(er){console.error(er)}}}
 {const _k=ramKill;ramKill=function(e){_k(e);try{ramMagDrop(e)}catch(er){}}}
 {const _f=ramFloor;ramFloor=function(){_f();try{if(RAM)RAM.mags=[]}catch(er){}}}
 {const _rl=reload;reload=function(...a){if(ramShortOn()&&Wp&&!Wp.m&&!ramHas('blood')&&(RAM.res|0)<=0){if(T-(RAM.dryT||-9)>1.5){RAM.dryT=T;ramSay('No spare magazines');snd(200,.08,'square',.05,-60)}return}return _rl(...a)}}
 {const _b=buildL0;buildL0=function(...a){const L=_b(...a);try{if(ramShortOn()&&RAM.mags&&RAM.mags.length){const t=ramMagTex();if(t)for(const m of RAM.mags){const it={x:m.x,y:m.y,t,s:.32,ol:2,fb:Math.sin(T*6)>.6?1:0};if(SW)it.zb=(m.z||0)+.02+Math.abs(Math.sin(T*3+m.x))*.06;L.push(it)}}}catch(er){}return L}}
});
/* the ammo counter shows every round you have left (in the gun and spare) out of four magazines' worth (or more, once you've picked more up) */
function ramAmmoTxt(){if(!ramShortOn()||!Wp||Wp.m||ramHas('blood')||RAM.res===undefined)return null;const mg=MG()||1,tot=P.ammo+RAM.res;return tot+'/'+Math.max(4*mg,tot)}
