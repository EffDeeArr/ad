/* ===== aram.js (0.9.399): ARAM, a run modifier =====
   How you get them: on floor 1 and then every third floor (4, 7, 10...) a card offers three augments of one tier, Silver, Gold or Prismatic (deeper
   floors roll better tiers). Pick one; it lasts the whole run. You get 2 rerolls per run (a fresh three of the same tier). Each time, the monsters gain a
   mutation of the same tier for the rest of the run, so the run gets stranger on both sides.
   The tier and the monsters' mutation for each pick come from the run's seed and the floor, so in co-op everyone faces the same monsters; each player
   picks their own augments. Augments are rules no power gives you (they never stack: each can be taken once).
   Everything a monster mutation changes about the monsters (their health, speed, damage, new monsters appearing) is decided by the host; what it does to
   you (a thief taking your money, a corpse bursting next to you) is worked out on your own game. */
const RAMA=[
 /* ---- Silver ---- */
 {k:'lastbul',t:0,n:'Last Bullet',d:'The last round in every magazine hits four times as hard.'},
 {k:'firsti',t:0,n:'First Impression',d:'Your first hit on each monster deals double damage.'},
 {k:'brass',t:0,n:'Hot Brass',d:'Starting a reload flings the empty magazine at whatever you\'re aiming at.'},
 {k:'interest',t:0,n:'Interest',d:'Each new floor pays you 10% of the money you\'re holding (up to $60).'},
 {k:'wanted',t:0,n:'Wanted Poster',d:'One monster per floor has a bounty on it (it sparkles gold). Kill it for a big payout.'},
 {k:'landing',t:0,n:'Heavy Landing',d:'Landing from a jump slams the ground: monsters around you are hurt, knocked back and stunned.'},
 {k:'shrap',t:0,n:'Shrapnel Walls',d:'Bullets that hit a wall burst into fragments that hurt monsters near the spot.'},
 {k:'tail',t:0,n:'Tailwind',d:'While you\'re running flat out, your shots deal 25% more damage.'},
 /* ---- Gold ---- */
 {k:'echo',t:1,n:'Echo Self',d:'A ghost of you repeats every shot 1.5 seconds later, from where you fired it, at 60% damage.'},
 {k:'recall',t:1,n:'Recall',d:'Once per floor, a hit that would drop you below a quarter of your health (or kill you) rewinds you to where you were 3 seconds ago.'},
 {k:'swap',t:1,n:'Swap Shot',d:'Every 6 seconds, the first shot that hits a monster swaps your places with it (not bosses).'},
 {k:'catcher',t:1,n:'Bullet Catcher',d:'Blocking with a melee weapon catches monster bullets. Your next swing throws them all back.'},
 {k:'wreck',t:1,n:'Wrecking Body',d:'You walk straight through breakable walls, smashing them as you go.'},
 {k:'roulette',t:1,n:'Weapon Roulette',d:'Every reload hands you a random gun instead, fully loaded and 30% stronger.'},
 {k:'loan',t:1,n:'Loan Shark',d:'$300 right now. Every new floor takes $40, and if you can\'t pay you lose 10 max health.'},
 {k:'ricochet',t:1,n:'Ricochet',d:'Bullets that hit a wall bounce off once at 70% damage.'},
 /* ---- Prismatic ---- */
 {k:'blood',t:2,n:'Blood for Bullets',d:'Your guns never run dry, but every shot costs 1 health (it never kills you). Kills heal 10.'},
 {k:'siege',t:2,n:'Siege Rounds',d:'Bullets punch through up to two walls and deal 50% more damage for each wall they pass.'},
 {k:'hydra',t:2,n:'Hydra',d:'Every hit you take fires a ring of twelve shots out of you.'},
 {k:'rubber',t:2,n:'Rubber Room',d:'Bullets bounce off walls up to three times, each bounce 25% stronger.'},
 {k:'hourglass',t:2,n:'Hourglass',d:'Each floor starts a 60 second clock; kills add 3 seconds. Open the portal in time for +8% damage for the run. Run out and you take 50% more damage until the floor ends.'},
 {k:'contract',t:2,n:'Contract Killer',d:'Three monsters per floor are marked (red sparkle). Kill them in order for +6% damage each, for good. Killing anything else while a contract is open costs 3 health.'},
 {k:'loop',t:2,n:'Time Loop',d:'Once per run, instead of dying you\'re thrown back to where this floor began, at full health.'},
 {k:'hill',t:2,n:'King of the Hill',d:'Stand still for 1.5 seconds and your damage triples until you move.'},
 {k:'volatile',t:2,n:'Volatile World',d:'Every crate, barrel and breakable thing explodes when it breaks, hurting monsters around it.'}];
const RAMM=[
 {k:'m_sharp',t:0,n:'Sharpshooters',d:'Monster bullets fly 35% faster.'},
 {k:'m_medic',t:0,n:'Medics',d:'One in six monsters heals the monsters around it.'},
 {k:'m_thief',t:0,n:'Thieves',d:'Monsters that hit you steal some of your money.'},
 {k:'m_martyr',t:1,n:'Martyrs',d:'A dying monster enrages the monsters near it: 25% more damage and speed for 6 seconds.'},
 {k:'m_regen',t:1,n:'Regenerators',d:'Monsters heal quickly when they haven\'t been hit for 3 seconds.'},
 {k:'m_volat',t:1,n:'Volatile',d:'Monsters burst a moment after dying. Don\'t stand on the body.'},
 {k:'m_warlord',t:1,n:'Warlords',d:'Every floor has a Warlord: bigger and three times as tough. While it lives, the other monsters hit 20% harder.'},
 {k:'m_split',t:2,n:'Splitters',d:'Monsters split into two smaller ones when they die.'},
 {k:'m_zerk',t:2,n:'Berserkers',d:'Monsters get faster and hit harder the more hurt they are.'},
 {k:'m_reinf',t:2,n:'Reinforcements',d:'A fresh pack of three monsters arrives every 25 seconds until the portal opens.'},
 {k:'m_raise',t:2,n:'Restless Dead',d:'One in four slain monsters gets back up 3 seconds later at half health.'}];
const RAMTN=['Silver','Gold','Prismatic'],RAMTC=['#c8d0de','#f2c14e','#d69cff'],RAMTI=['#5a6272','#8a6210','#6e2fa0'];/* (the same colours are the --tier-N tokens in ui.js, for the menus) */
let RAM=null;
const ramOn=()=>typeof rmOn=='function'&&rmOn('aram')&&!(typeof OW!='undefined'&&OW);
const ramHas=k=>!!(RAM&&RAM.a.includes(k)),ramMut=k=>!!(RAM&&RAM.m.includes(k));
const ramCli_=()=>typeof CLI=='function'&&CLI(),ramAuth=()=>!ramCli_();/* single player, or the co-op host */
function ramReset(){RAM={a:[],m:[],rr:2,done:{},pend:0,fl0:0,lastHp:0,hist:[],echo:[],caught:0,swT:0,still:0,lpx:0,lpy:0,air:0,lnd:0,recF:-1,loop:0,start:null,hg:null,ct:null,ci:0,want:null,ban:null,volQ:[],burst:[],raise:[],rfT:0,brT:0,wrT:0,spd:0,lb:0,sec:0,selfHurt:0,inited:-1,warlord:null,medT:0,amK:1}}
/* ---- the schedule: which floors offer a pick, which tier, which mutation (same on every co-op machine) ---- */
function ramTier(f){const r=mul((((seed|0)^0x0a4a1a)+f*7717)>>>0)();const w=f<4?[.7,.3,0]:f<10?[.35,.5,.15]:[.2,.5,.3];return r<w[0]?0:r<w[0]+w[1]?1:2}
function ramMuts(upto){/* the mutations gained up to floor upto, replayed from the start so they never depend on what was picked */const m=[];for(let f=1;f<=upto;f+=3){let t=ramTier(f);const r=mul((((seed|0)^0x3d17c5)+f*104729)>>>0);
  for(let k=0;k<3;k++){const pool=RAMM.filter(x=>x.t==t&&!m.includes(x.k));if(pool.length){m.push(pool[Math.floor(r()*pool.length)].k);break}t=(t+1)%3}}return m}
/* ---- the pick ---- */
function ramOffer(t,excl){const own=RAM.a;let pool=RAMA.filter(x=>x.t==t&&!own.includes(x.k)&&!(excl||[]).includes(x.k));if(pool.length<3)pool=pool.concat(RAMA.filter(x=>x.t!=t&&!own.includes(x.k)&&!pool.includes(x)&&!(excl||[]).includes(x.k)));
 const o=[];while(o.length<3&&pool.length){const i=Math.floor(Math.random()*pool.length);o.push(pool.splice(i,1)[0])}return o}
function ramPick(t,excl){const os=ramOffer(t,excl);if(!os.length){RAM.pend=0;return}const live=typeof CO=='function'&&CO();
 const newM=RAMM.find(x=>x.k==RAM.m[RAM.m.length-1]);
 try{if(live)ARLIVE=1}catch(e){}
 choose(RAMTN[t]+' augment','Pick one. It lasts the whole run.'+(newM&&RAM.ban0?` Monsters now have <b>${newM.n}</b>: ${newM.d}`:''),os.map(o=>({n:o.n,d:o.d,t:RAMTN[o.t]})),i=>{state='play';try{ARLIVE=0}catch(e){}
   if(i<0){if(RAM.rr>0){RAM.rr--;snd(660,.08,'triangle',.05,200);setTimeout(()=>ramPick(t,os.map(o=>o.k)),60);return}}
   const p=os[i]||os[0];RAM.a.push(p.k);RAM.pend=0;RAM.ban0=0;snd(880,.18,'sine',.07,440);setTimeout(()=>snd(1320,.22,'sine',.06,660),110);ramGot(p.k)},RAM.rr>0?'Reroll ('+RAM.rr+' left)':null);
 try{const bs=ov.querySelectorAll('#cards button');bs.forEach((b,i)=>{const tt=os[i]?os[i].t:t;b.style.boxShadow=`0 0 0 3px ${RAMTC[tt]}, 0 0 18px ${RAMTC[tt]}88`;b.style.outline=`2px solid ${RAMTI[tt]}`});const h=ov.querySelector('h1');if(h)h.style.color=RAMTC[t]}catch(e){}}
function ramGot(k){if(k=='loan'){P.money=Math.min(typeof MAXM=='function'?MAXM():1e9,(P.money|0)+300);try{rmSync()}catch(e){}}if(k=='loop')RAM.loop=1}
/* ---- every floor ---- */
function ramFloor(){if(!ramOn())return;if(!RAM)ramReset();const f=fl;
 if(RAM.fl0&&f>RAM.fl0){
  if(ramHas('interest')&&P.money>0){const g=Math.min(60,Math.floor(P.money*.1));if(g>0){P.money+=g;try{rmSync()}catch(e){}ramSay('Interest: +$'+g)}}
  if(ramHas('loan')){if((P.money|0)>=40){P.money-=40;try{rmSync()}catch(e){}ramSay('The loan shark takes $40')}else{P.mhp=Math.max(20,P.mhp-10);P.hp=Math.min(P.hp,P.mhp);ramSay('Couldn\'t pay the loan shark: -10 max health')}}}
 if(RAM.amK!==1){P.am=(P.am||1)/RAM.amK;RAM.amK=1}
 RAM.fl0=f;RAM.recF=-1;RAM.hg=null;RAM.ct=null;RAM.ci=0;RAM.want=null;RAM.inited=-1;RAM.warlord=null;RAM.rfT=0;RAM.echo=[];RAM.volQ=[];RAM.burst=[];RAM.raise=[];RAM.hist=[];
 const m=ramMuts(f);const fresh=m.filter(k=>!RAM.m.includes(k));RAM.m=m;
 if(f%3==1&&!RAM.done[f]){RAM.done[f]=1;RAM.pend=1;RAM.ban0=fresh.length?1:0}
 if(fresh.length){const x=RAMM.find(q=>q.k==fresh[fresh.length-1]);RAM.ban={nm:'Monsters gain '+x.n,sub:x.d,t:5}}}
/* things that need the floor's monsters to exist (the first frame of play) */
function ramInitFloor(){RAM.inited=fl;RAM.start={x:P.x,y:P.y,z:P.z||0,a:P.a};RAM.lastHp=P.hp;
 const live=E.filter(e=>!e.dead&&!e.boss&&!e.owc&&!e.pac&&!e.ally&&!e.dsp&&!e.tur);
 if(ramHas('hourglass')&&live.length&&!SHOPF)RAM.hg={t:60,done:0};
 if(ramHas('contract')&&live.length){const c=live.slice().sort(()=>Math.random()-.5).slice(0,3);RAM.ct=c;RAM.ci=0}
 if(ramHas('wanted')&&live.length)RAM.want=live[Math.floor(Math.random()*live.length)];
 if(ramAuth()){if(ramMut('m_warlord')&&live.length){let b=live[0];for(const e of live)if((e.mhp||e.hp)>(b.mhp||b.hp))b=e;b.hp*=3;b.mhp=(b.mhp||b.hp/3)*3;b.sc=(b.sc||.85)*1.3;b.name='Warlord '+(b.name||'');b.arWar=1;RAM.warlord=b}
  if(ramMut('m_medic'))live.forEach((e,i)=>{if(i%6==2)e.arMed=1})}}
/* ---- a ray of our own for echoes, bounces and walls (cell units) ---- */
function ramWall(x,y){const X=x|0,Y=y|0;if(X<0||Y<0||X>=N||Y>=N)return 1;return g[Y*N+X]?1:0}
function ramRay(x,y,a,maxd){const c=Math.cos(a),s=Math.sin(a);let d=0,px=x,py=y;const st=.05;while(d<maxd){const nx=px+c*st,ny=py+s*st;if(ramWall(nx,ny))break;px=nx;py=ny;d+=st}
 const hits=[];for(const e of E){if(e.dead||e.ally||e.owc||e.pac||e.dsp||e.owinv)continue;const dx=e.x-x,dy=e.y-y,t=dx*c+dy*s;if(t<0||t>d+.1)continue;if(Math.abs(-dx*s+dy*c)<(e.hr||e.r||.4)+.08)hits.push([t,e])}hits.sort((p,q)=>p[0]-q[0]);
 return{d,x:px,y:py,c,s,hits:hits.map(h=>h[1]),wall:d<maxd}}
function ramTr(x1,y1,x2,y2,life){try{BOLT.push({x1,y1,x2,y2,life:life||.14,sd:Math.random()*99})}catch(e){}}
function ramDeal(e,dm){if(!e||e.dead)return;RAM.sec++;try{hit(e,dm,Wp)}catch(er){}finally{RAM.sec--}}
const ramShotDmg=()=>((Wp&&!Wp.m?Wp.dmg:20+fl)||10)*(P.dm||1);
/* a bullet that met a wall: bounce it, carry it through, or burst it */
function ramWallHit(a,wd){if(!RAM)return;const c=Math.cos(a),s=Math.sin(a),hx=P.x+c*wd,hy=P.y+s*wd,dm=ramShotDmg();
 if(ramHas('shrap')){for(const e of E)if(!e.dead&&!e.ally&&!e.owc&&!e.pac&&Math.hypot(e.x-hx,e.y-hy)<1.3)ramDeal(e,dm*.3);try{burst({x:hx,y:hy,z:EZ},S.spark,3)}catch(er){}}
 const nb=ramHas('rubber')?3:ramHas('ricochet')?1:0;
 if(nb){let x=hx-c*.06,y=hy-s*.06,ang=a,k=ramHas('rubber')?1.25:.7,mult=1;for(let b=0;b<nb;b++){const cc=Math.cos(ang),ss=Math.sin(ang),wx=x+cc*.1,wy=y+ss*.1;let rc=cc,rs=ss;
   const fx=(wx|0)!=(x|0)&&ramWall(wx,y),fy=(wy|0)!=(y|0)&&ramWall(x,wy);if(fx||!fy&&!fx)rc=-cc;if(fy||!fy&&!fx)rs=-ss;ang=Math.atan2(rs,rc);mult*=k;
   const r=ramRay(x,y,ang,14);ramTr(x,y,r.x,r.y);if(r.hits.length){ramDeal(r.hits[0],dm*mult);break}if(!r.wall)break;x=r.x-r.c*.06;y=r.y-r.s*.06}}
 if(ramHas('siege')){let x=hx,y=hy,walls=0,t=0;while(t<3.2&&walls<2){x+=c*.05;y+=s*.05;t+=.05;if(!ramWall(x,y)){if(ramWall(x-c*.06,y-s*.06))walls++;if(walls&&!ramWall(x+c*.06,y+s*.06)){const r=ramRay(x,y,a,14);if(r.hits.length){ramDeal(r.hits[0],dm*(1+.5*walls));ramTr(hx,hy,r.hits[0].x,r.hits[0].y,.18);return}if(!r.wall)return;x=r.x;y=r.y;t=0}}}}}
/* ---- per frame ---- */
function ramStep(dt){if(!ramOn()){return}if(!RAM)ramReset();if(state!='play'&&!(state=='pick'&&typeof ARLIVE!='undefined'&&ARLIVE))return;if(typeof SHOPF!='undefined'&&SHOPF)return;
 if(RAM.inited!==fl&&state=='play')ramInitFloor();
 if(RAM.pend&&state=='play'&&ov.style.display=='none'&&!(P.deadT>0)&&!P.down){RAM.pend=0;ramPick(ramTier(fl))}
 if(RAM.ban&&RAM.ban.t>0)RAM.ban.t-=dt;
 const mv=Math.hypot(P.x-RAM.lpx,P.y-RAM.lpy);RAM.spd=dt>0?mv/dt:0;RAM.lpx=P.x;RAM.lpy=P.y;
 if(mv<.004)RAM.still+=dt;else RAM.still=0;
 /* history for Recall */
 if(!RAM.hist.length||T-RAM.hist[RAM.hist.length-1].t>.1){RAM.hist.push({t:T,x:P.x,y:P.y,z:P.z||0,hp:P.hp});if(RAM.hist.length>60)RAM.hist.shift()}
 /* hits taken */
 if(P.hp<RAM.lastHp-.01&&!(P.deadT>0)){const d=RAM.lastHp-P.hp;ramHurt(d)}RAM.lastHp=P.hp;
 /* Heavy Landing */
 if(ramHas('landing')){const gr=SW?P.gr:1;if(!gr)RAM.air+=dt;else{if(RAM.air>.32&&T-RAM.lnd>.4){RAM.lnd=T;for(const e of E)if(!e.dead&&!e.ally&&!e.owc&&!e.pac&&Math.hypot(e.x-P.x,e.y-P.y)<2.3){ramDeal(e,20+fl*2);if(ramAuth()&&!e.boss){e.stg=.9;const dx=e.x-P.x,dy=e.y-P.y,m=Math.hypot(dx,dy)||1;try{push(e,dx/m,dy/m,1.6)}catch(er){}}}try{boom(P.x,P.y,.6)}catch(er){}snd(70,.3,'sawtooth',.12,-30)}RAM.air=0}}
 /* echoes */
 if(RAM.echo.length){const keep=[];for(const q of RAM.echo){if(T<q.t){keep.push(q);continue}for(let i=0;i<q.n;i++){const a=q.a+(Math.random()-.5)*q.sp,r=ramRay(q.x,q.y,a,20);ramTr(q.x,q.y,r.hits[0]?r.hits[0].x:r.x,r.hits[0]?r.hits[0].y:r.y,.2);if(r.hits[0])ramDeal(r.hits[0],q.dm)}snd(330,.08,'triangle',.03,-60)}RAM.echo=keep}
 /* Bullet Catcher: catch while blocking */
 if(ramHas('catcher')&&P.blkOn&&Wp&&Wp.m){for(const b of B)if(!b.arC&&b.dmg>0&&Math.hypot(b.x-P.x,b.y-P.y)<1.1){b.arC=1;RAM.caught=Math.min(30,RAM.caught+1);if(ramAuth())b.life=0}}
 /* Wrecking Body */
 if(ramHas('wreck')&&typeof VX!='undefined'&&VX&&(RAM.wrT-=dt)<=0){const f_=(keys.KeyW?1:0)-(keys.KeyS?1:0),r_=(keys.KeyD?1:0)-(keys.KeyA?1:0);if(f_||r_){const a=P.a+Math.atan2(r_,f_),x=P.x+Math.cos(a)*.62,y=P.y+Math.sin(a)*.62,i=(y|0)*N+(x|0);if(g[i]&&VX.ctp[i]==2){RAM.wrT=.12;const z0=SW?(P.z||0):0;try{VXOWN++;for(const z of[.25,.75,1.25,1.7])vxCarve(x,y,z0+z,.5,3)}catch(er){}finally{VXOWN--}snd(60+Math.random()*30,.1,'sawtooth',.05,-20)}}}
 /* Hourglass */
 if(RAM.hg&&!RAM.hg.done){if(open){RAM.hg.done=1;P.dm=(P.dm||1)*1.08;ramSay('Hourglass: beat the clock, +8% damage');snd(1046,.3,'sine',.07,500)}else{RAM.hg.t-=dt;if(RAM.hg.t<=0){RAM.hg.done=2;RAM.amK=1.5;P.am=(P.am||1)*1.5;ramSay('Out of time: you take 50% more damage this floor');snd(80,.6,'sawtooth',.1,-30)}}}
 /* Contract and bounty marks */
 if(RAM.ct){while(RAM.ci<RAM.ct.length&&RAM.ct[RAM.ci].dead&&!RAM.ct[RAM.ci].arCtD)RAM.ci++;const e=RAM.ct[RAM.ci];if(e&&!e.dead&&Math.random()<dt*6)try{ptcPush({x:e.x+(Math.random()-.5)*.4,y:e.y+(Math.random()-.5)*.4,z:(e.z||0)+.9+Math.random()*.6,vx:0,vy:0,vz:.6,life:.6,l0:.6,t:S.blood,s:.07,g:0})}catch(er){}}
 if(RAM.want&&!RAM.want.dead&&Math.random()<dt*6){const e=RAM.want;try{ptcPush({x:e.x+(Math.random()-.5)*.4,y:e.y+(Math.random()-.5)*.4,z:(e.z||0)+.9+Math.random()*.6,vx:0,vy:0,vz:.6,life:.6,l0:.6,t:S.spark,s:.07,g:0})}catch(er){}}
 /* Volatile World: chain of blasts */
 if(RAM.volQ.length){const keep=[];for(const q of RAM.volQ){if(T<q.t){keep.push(q);continue}try{boom(q.x,q.y,1.4)}catch(er){}for(const e of E)if(!e.dead&&!e.ally&&!e.owc&&!e.pac&&Math.hypot(e.x-q.x,e.y-q.y)<1.9)ramDeal(e,40+fl*4);snd(60,.35,'sawtooth',.12,-30)}RAM.volQ=keep}
 /* ---- the monsters' mutations ---- */
 /* corpses that burst (worked out on every game: the visual, and the hurt to this player) */
 if(RAM.burst.length){const keep=[];for(const q of RAM.burst){if(T<q.t){keep.push(q);continue}try{boom(q.x,q.y,1.1)}catch(er){}if(Math.hypot(P.x-q.x,P.y-q.y)<1.8&&!(P.deadT>0))try{hurt(8+fl*1.2)}catch(er){}}RAM.burst=keep}
 if(!ramAuth())return;
 if(ramMut('m_sharp'))for(const b of B)if(!b.arS&&b.dmg>0){b.arS=1;b.vx*=1.35;b.vy*=1.35}
 if(ramMut('m_medic')&&(RAM.medT+=dt)>=1){RAM.medT=0;for(const m of E)if(m.arMed&&!m.dead)for(const o of E)if(o!==m&&!o.dead&&!o.ally&&!o.owc&&o.hp<o.mhp&&Math.hypot(o.x-m.x,o.y-m.y)<4){o.hp=Math.min(o.mhp,o.hp+o.mhp*.05);try{ptcPush({x:o.x,y:o.y,z:(o.z||0)+.6,vx:0,vy:0,vz:.5,life:.7,l0:.7,t:S.heal,s:.09,g:0})}catch(er){}}}
 const reg=ramMut('m_regen'),zerk=ramMut('m_zerk'),war=ramMut('m_warlord'),mart=ramMut('m_martyr'),wl=RAM.warlord&&!RAM.warlord.dead;
 if(reg||zerk||war||mart)for(const e of E){if(e.dead||e.ally||e.owc||e.pac||e.dsp||e.tur)continue;
  if(reg){if(e.arHp!==undefined&&e.hp<e.arHp-.01)e.arHT=T;if(e.arHT===undefined)e.arHT=T;if(T-e.arHT>3&&e.hp<e.mhp)e.hp=Math.min(e.mhp,e.hp+e.mhp*.06*dt);e.arHp=e.hp}
  let dM=1,sM=1;if(wl&&e!==RAM.warlord)dM*=1.2;if(mart&&e.arMart>T){dM*=1.25;sM*=1.15}if(zerk&&e.mhp>0){const k=Math.max(0,Math.min(1,1-e.hp/e.mhp));dM*=1+.6*k;if(!e.boss)sM*=1+.5*k}
  if(typeof e.dmg=='number'){if(e.arD0===undefined||e.dmg!==e.arDL)e.arD0=e.dmg/(e.arDM||1);e.dmg=e.arD0*dM;e.arDL=e.dmg;e.arDM=dM}
  if(typeof e.spd=='number'){if(e.arS0===undefined||e.spd!==e.arSL)e.arS0=e.spd/(e.arSM||1);e.spd=e.arS0*sM;e.arSL=e.spd;e.arSM=sM}}
 if(RAM.raise.length){const keep=[];for(const q of RAM.raise){if(T<q.t){keep.push(q);continue}const m=ramSpawn(q.x,q.y,q.kd);if(m){m.hp=m.mhp=(m.mhp||m.hp)*.5;m.arRaised=1;m.aggro=1;try{burst(m,S.blood,8)}catch(er){}snd(110,.4,'sawtooth',.07,-30)}}RAM.raise=keep}
 if(ramMut('m_reinf')&&!open&&E.some(e=>!e.dead&&!e.ally&&!e.owc&&!e.pac)&&(RAM.rfT+=dt)>=25){RAM.rfT=0;ramReinforce()}}
function ramSpawn(x,y,kd){for(let t=0;t<8;t++){const xx=x+(t?(Math.random()-.5)*1.2:0),yy=y+(t?(Math.random()-.5)*1.2:0);try{const i=(yy|0)*N+(xx|0);if(g[i]||pit[i])continue;if(typeof free=='function'&&!free(xx,yy,.25))continue;const m=dynSpawn(xx,yy,0,fl,kd>=0&&t<4?kd:undefined);if(m)return m}catch(e){}}return null}
function ramReinforce(){const pl=[P].concat(typeof RP!='undefined'?RP.filter(p=>!p.dead):[]);let best=null;for(let t=0;t<60&&!best;t++){const r=rooms[Math.floor(Math.random()*rooms.length)];if(!r)continue;const x=r.x+.5+Math.random()*(r.w-1),y=r.y+.5+Math.random()*(r.h-1);if(g[(y|0)*N+(x|0)]||pit[(y|0)*N+(x|0)])continue;if(pl.some(p=>Math.hypot(p.x-x,p.y-y)<9))continue;best=[x,y]}
 if(!best)return;let n=0;for(let i=0;i<3;i++){const m=ramSpawn(best[0]+(i-1)*.7,best[1]+(i%2)*.6);if(m){m.aggro=1;n++}}if(n){try{boom(best[0],best[1],.6)}catch(e){}ramSay('Reinforcements have arrived')}}
/* hits you take */
function ramHurt(d){if(RAM.selfHurt)return;
 if(ramMut('m_thief')&&typeof LASTE!='undefined'&&LASTE&&T-(typeof LASTT!='undefined'?LASTT:0)<.15&&(P.money|0)>0){const st=Math.min(P.money|0,3+fl);P.money-=st;try{rmSync()}catch(e){}ramSay('A thief took $'+st)}
 if(ramHas('hydra')&&T-(RAM.hyT||0)>.25){RAM.hyT=T;const dm=ramShotDmg()*.6;for(let i=0;i<12;i++){const a=i/12*Math.PI*2,r=ramRay(P.x,P.y,a,10);ramTr(P.x,P.y,r.hits[0]?r.hits[0].x:r.x,r.hits[0]?r.hits[0].y:r.y,.16);if(r.hits[0])ramDeal(r.hits[0],dm)}snd(200,.15,'square',.06,-80)}
 if(ramHas('recall')&&RAM.recF!==fl&&P.hp>0&&P.hp<P.mhp*.25)ramRecall()}
function ramRecall(){const h=RAM.hist.find(q=>q.t<=T-3)||RAM.hist[0];if(!h)return false;RAM.recF=fl;P.x=h.x;P.y=h.y;if(SW)P.z=h.z;P.vz=0;P.falling=0;P.hp=Math.max(P.hp,h.hp,1);P.inv=Math.max(P.inv||0,1);RAM.lastHp=P.hp;snd(523,.25,'sine',.08,-260);setTimeout(()=>snd(392,.3,'sine',.07,-200),120);ramSay('Recall');return true}
/* kills */
function ramKill(e){if(!RAM)return;const mine=e.lt!==undefined&&T-e.lt<.6&&!e.ally;
 if(mine){if(ramHas('blood')){P.hp=Math.min(P.mhp,P.hp+10);RAM.lastHp=P.hp}
  if(RAM.hg&&!RAM.hg.done)RAM.hg.t+=3;
  if(RAM.want===e){const m=40+fl*8;P.money=Math.min(typeof MAXM=='function'?MAXM():1e9,(P.money|0)+m);ramSay('Bounty collected: $'+m);snd(988,.2,'square',.06,300);RAM.want=null}
  if(RAM.ct&&RAM.ci<RAM.ct.length){if(RAM.ct[RAM.ci]===e){e.arCtD=1;RAM.ci++;P.dm=(P.dm||1)*1.06;ramSay('Contract '+RAM.ci+' of '+RAM.ct.length+' done: +6% damage');snd(784,.2,'sine',.07,300)}else if(!RAM.ct.includes(e)){RAM.selfHurt=1;P.hp=Math.max(1,P.hp-3);RAM.lastHp=P.hp;RAM.selfHurt=0}}}
 if(ramMut('m_volat')&&!e.boss)RAM.burst.push({x:e.x,y:e.y,t:T+.8});
 if(!ramAuth()||e.boss||e.ally||e.owc||e.pac||e.dsp||e.tur||e.owsum)return;
 if(ramMut('m_martyr'))for(const o of E)if(o!==e&&!o.dead&&Math.hypot(o.x-e.x,o.y-e.y)<5)o.arMart=T+6;
 const kd=typeof e.kind=='number'?e.kind:-1;
 if(ramMut('m_split')&&!e.arKid&&!e.arRaised){for(const s of[-1,1]){const m=ramSpawn(e.x+s*.45,e.y+(Math.random()-.5)*.4,kd);if(m){m.hp=m.mhp=(e.mhp||m.mhp)*.4;m.sc=(m.sc||.85)*.75;m.arKid=1;m.aggro=1}}}
 if(ramMut('m_raise')&&!e.arRaised&&!e.arKid&&Math.random()<.25)RAM.raise.push({x:e.x,y:e.y,kd,t:T+3})}
function ramSay(t){if(!RAM)return;RAM.msg=t;RAM.msgT=2.6}
/* ---- the HUD: the augments you hold and the monsters' mutations, under the map ---- */
function ramHudDraw(){if(!ramOn()||!RAM||state!='play'&&state!='pick')return;const c=ctx;c.save();c.setTransform(U,0,0,U,0,0);
 const tx=(t,x,y,col,al)=>{c.textAlign=al||'right';c.fillStyle='#000';c.fillText(t,x+1,y+1);c.fillStyle=col;c.fillText(t,x,y)};
 c.font='6px "DotGothic16",monospace';c.textBaseline='alphabetic';let y=(typeof MMY=='number'?MMY:4)+64*.8+11;const x=LW-6;
 for(const k of RAM.a){const d=RAMA.find(q=>q.k==k);if(!d)continue;let s=d.n;if(k=='hourglass'&&RAM.hg&&!RAM.hg.done)s+=' '+Math.ceil(RAM.hg.t)+'s';if(k=='hill'&&RAM.still>=1.5)s+=' x3';if(k=='catcher'&&RAM.caught)s+=' ('+RAM.caught+')';if(k=='contract'&&RAM.ct)s+=' '+RAM.ci+'/'+RAM.ct.length;if(k=='recall'&&RAM.recF===fl)s+=' (used)';if(k=='loop'&&!RAM.loop)s+=' (used)';if(k=='swap'&&T<RAM.swT)s+=' '+Math.ceil(RAM.swT-T)+'s';if(typeof ramSuf=='function')s+=ramSuf(k);
  tx(s,x,y,RAMTC[d.t]);y+=7}
 if(RAM.m.length){y+=2;for(const k of RAM.m){const d=RAMM.find(q=>q.k==k);if(d){tx(d.n+(typeof ramSuf=='function'?ramSuf(k):''),x,y,'#ff8a7a');y+=7}}}
 c.textAlign='center';
 if(RAM.ban&&RAM.ban.t>0){const a=Math.max(0,Math.min(1,RAM.ban.t*1.2,(5-RAM.ban.t)*3+.2));c.globalAlpha=a;c.font='bold 13px "DotGothic16",monospace';tx(RAM.ban.nm.toUpperCase(),LW/2,LH*.3,'#ff9a7a','center');c.font='8px "DotGothic16",monospace';tx(RAM.ban.sub,LW/2,LH*.3+11,'#f0e0d0','center');c.globalAlpha=1}
 if(RAM.msgT>0&&RAM.msg){RAM.msgT-=1/60;c.globalAlpha=Math.min(1,RAM.msgT*1.2);c.font='bold 10px "DotGothic16",monospace';tx(RAM.msg,LW/2,LH*.72,'#ffd24a','center');c.globalAlpha=1}
 c.restore()}
/* ---- hooks ---- */
addEventListener('load',()=>{
 if(typeof RMODS!='undefined'&&!RMODS.some(d=>d.k=='aram'))RMODS.unshift({hot:1,s:'Rule-bending augments every 3 floors. The monsters mutate too.',k:'aram',n:'ARAM',g:'Pick a rule-bending augment on floor 1 and every 3rd floor after (Silver, Gold or Prismatic, 2 rerolls).',c:'Each time, the monsters gain a mutation of the same tier.'});
 {const _n=newRun;newRun=function(...a){RAM=null;const r=_n(...a);if(ramOn())ramReset();return r}}
 {const _sf=startFloor;startFloor=function(...a){const r=_sf(...a);try{if(ramOn())ramFloor();else RAM=null}catch(er){console.error(er)}return r}}
 {const _u=update;update=function(dt){_u(dt);try{if(ramOn())ramStep(dt)}catch(er){console.error(er)}}}
 {const _r=render;render=function(...a){const r=_r(...a);try{ramHudDraw()}catch(er){}return r}}
 {const _h=hit;hit=function(e,a,w){if(!ramOn()||!RAM||!e||e.rp)return _h(e,a,w);
   if(!RAM.sec){if(RAM.lb)a*=4;if(ramHas('firsti')&&!e.arFI){e.arFI=1;a*=2}if(ramHas('tail')&&w&&!w.m&&RAM.spd>(typeof PSPD=='number'?PSPD:3.5)*(P.sp||1)*.82)a*=1.25}
   if(ramHas('hill')&&RAM.still>=1.5)a*=3;
   const r=_h(e,a,w);
   if(!RAM.sec&&ramHas('swap')&&T>=RAM.swT&&w&&!w.m&&!e.dead&&!e.boss&&!e.tur&&!e.owm){RAM.swT=T+6;const ex_=e.x,ey_=e.y,px=P.x,py=P.y;if(!(typeof free=='function')||free(ex_,ey_,.22)){if(ramAuth()){e.x=px;e.y=py}P.x=ex_;P.y=ey_;if(ramCli_()){const d=Math.hypot(ex_-px,ey_-py)||1;P.x=ex_+(ex_-px)/d*.9;P.y=ey_+(ey_-py)/d*.9;if(typeof free=='function'&&!free(P.x,P.y,.22)){P.x=ex_;P.y=ey_}}RAM.lpx=P.x;RAM.lpy=P.y;snd(1200,.12,'sine',.06,-900)}}
   return r}}
 {const _f=fire;fire=function(...a){if(!ramOn()||!RAM)return _f(...a);const w=Wp,gun=w&&!w.m,am0=P.ammo,mg=typeof MG=='function'?MG():0;RAM.lb=gun&&ramHas('lastbul')&&am0==1?1:0;let r;try{r=_f(...a)}finally{RAM.lb=0}
   const shot=gun&&(P.ammo<am0||P.cd>0&&am0>0);
   if(shot){if(ramHas('echo'))RAM.echo.push({t:T+1.5,x:P.x,y:P.y,a:P.a,n:Math.max(1,w.pel|0),sp:(w.spr||.02),dm:w.dmg*(P.dm||1)*.6});
    if(ramHas('blood')){P.ammo=Math.max(P.ammo,mg);RAM.selfHurt=1;P.hp=Math.max(1,P.hp-1);RAM.lastHp=P.hp;RAM.selfHurt=0}}
   return r}}
 {const _rl=reload;reload=function(...a){if(!ramOn()||!RAM)return _rl(...a);const was=P.reload,am0=P.ammo;const r=_rl(...a);const started=(P.reload>0&&!(was>0))||(P.ammo>am0&&Wp&&!Wp.m);
   if(started&&ramHas('brass')){const rr=ramRay(P.x,P.y,P.a,9);if(rr.hits[0]){ramDeal(rr.hits[0],25+fl*3);ramTr(P.x,P.y,rr.hits[0].x,rr.hits[0].y,.12)}snd(500,.06,'square',.04,300)}
   if(started&&ramHas('roulette')){try{const sv=R;R=Math.random;let nw;try{const pool=WT.filter(t=>!t.m&&t.t!=(Wp&&Wp.k));nw=addMinor(genW(pool[Math.floor(Math.random()*pool.length)]))}finally{R=sv}nw.dmg=Math.round(nw.dmg*1.3);nw.name=nw.name+' (roulette)';Wp=nw;P.ammo=MG();P.reload=0;P.reloadMax=0;snd(1100,.15,'square',.05,-500)}catch(er){console.error(er)}}
   return r}}
 {const _sw=swing;swing=function(w){const r=_sw(w);try{if(ramOn()&&RAM&&RAM.caught>0&&ramHas('catcher')){const n=RAM.caught;RAM.caught=0;const dm=(12+fl*1.5)*(P.dm||1);for(let i=0;i<n;i++){const a=P.a+(i/(Math.max(1,n-1))-.5)*1.0,rr=ramRay(P.x,P.y,a,12);ramTr(P.x,P.y,rr.hits[0]?rr.hits[0].x:rr.x,rr.hits[0]?rr.hits[0].y:rr.y,.15);if(rr.hits[0])ramDeal(rr.hits[0],dm)}snd(300,.2,'square',.07,400)}}catch(er){}return r}}
 {const _im=impact;impact=function(a,wd,melee,hz){const r=_im(a,wd,melee,hz);try{if(ramOn()&&RAM&&!melee&&!RAM.sec&&Wp&&!Wp.m)ramWallHit(a,wd)}catch(er){console.error(er)}return r}}
 {const _k=kill;kill=function(e){const was=e&&e.dead;const r=_k(e);try{if(ramOn()&&RAM&&e&&e.dead&&!was&&!e.arKD){e.arKD=1;ramKill(e)}}catch(er){console.error(er)}return r}}
 {const _pb=propBreak;propBreak=function(p,dx,dy,rem){const was=p&&p.dead;const r=_pb(p,dx,dy,rem);try{if(ramOn()&&RAM&&ramHas('volatile')&&p&&!was&&!rem)RAM.volQ.push({x:p.x,y:p.y,t:T+.12})}catch(er){}return r}}
 {const _d=die;die=function(...a){try{if(ramOn()&&RAM&&P.hp<=0){if(ramHas('recall')&&RAM.recF!==fl&&ramRecall())return;if(ramHas('loop')&&RAM.loop&&RAM.start){RAM.loop=0;P.x=RAM.start.x;P.y=RAM.start.y;if(SW)P.z=RAM.start.z;P.vz=0;P.falling=0;P.a=RAM.start.a;P.hp=P.mhp;P.inv=2.5;RAM.lastHp=P.hp;RAM.hist=[];snd(262,.5,'sine',.1,262);ramSay('Time Loop: back to the start of the floor');return}}}catch(er){console.error(er)}return _d(...a)}}
 /* the run modifiers reach co-op guests (0.9.399: the host now sends them with the lobby settings) */
 {const _sl=showLobby;showLobby=function(...a){const r=_sl(...a);try{if(NET&&myId==hostId&&CFG.mode=='coop'&&JSON.stringify(RMWANT||null)!==JSON.stringify(CFG.mods||null))netSend({t:'cfg',mode:'coop',map:CFG.map,limit:CFG.limit,mods:RMWANT||null})}catch(er){}return r}}
});
let RMWANT=null;
