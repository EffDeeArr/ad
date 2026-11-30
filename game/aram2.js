/* ===== aram2.js (0.9.400): ARAM's second wave of augments and monster mutations =====
   Augments: Possession, Puppeteer, Doppelganger, Mirror Decoy, Tiny, Giant, Domino, Ceiling Hunter.
   Mutations: Copycats, Lurkers, Sappers, Mimics, Tunnelers, Bodyguards, Haunted.
   Monsters are run by the host. So whatever a guest's augment does to a monster (charming it, a decoy pulling it away, a mimic waking, a shot driving
   the ghost back) or to how monsters hit them (Tiny, Giant) is told to the host with one small message ('amx'), and the host's game does it. The host
   tells everyone where the ghost is and where the sappers' charges are, and each game takes its own hits from those. The clone (Doppelganger) is
   your own: it fights for you on your screen, and on the host's screen monsters go after the host's clone. */
RAMA.push(
 {k:'tiny',t:0,n:'Tiny',d:'You\'re small: you see from lower down and a third of monster bullets fly over your head, but you have 15% less max health.'},
 {k:'domino',t:0,n:'Domino',d:'Monsters you hit are knocked into the ones behind them, hurting them too.'},
 {k:'ceiling',t:0,n:'Ceiling Hunter',d:'Aim above a monster and shoot the ceiling: a chunk of it comes down on the monster.'},
 {k:'puppet',t:1,n:'Puppeteer',d:'A melee hit turns a monster to your side for 5 seconds: it fights the others and you can\'t hurt it.'},
 {k:'decoy',t:1,n:'Mirror Decoy',d:'Press crouch to send a decoy of you running the other way. Monsters chase it for 4 seconds. Every 8 seconds.'},
 {k:'giant',t:1,n:'Giant',d:'You\'re huge: 60% more max health and you shove monsters aside, hurting them. But you can\'t crouch and you\'re easier to hit.'},
 {k:'possess',t:2,n:'Possession',d:'Kill a big monster (twice the health of an ordinary one) and you take over its body: its health shields yours and your hits carry its strength, until that body is destroyed.'},
 {k:'doppel',t:2,n:'Doppelganger',d:'A copy of you with your gun and 40% of your health fights at your side. If it falls, it\'s back on the next floor.'});
RAMM.push(
 {k:'m_mimic',t:0,n:'Mimics',d:'Some crates, barrels and chests are monsters waiting for you to come close.'},
 {k:'m_guard',t:0,n:'Bodyguards',d:'The toughest third of the monsters come with a shield bubble you have to shoot off first.'},
 {k:'m_copy',t:1,n:'Copycats',d:'Monsters copy a trick from your newest augment.'},
 {k:'m_lurk',t:1,n:'Lurkers',d:'One monster in four is invisible until it\'s close or you hit it.'},
 {k:'m_sapper',t:1,n:'Sappers',d:'Monsters plant charges on walls and pillars. Get clear before they blow.'},
 {k:'m_tunnel',t:1,n:'Tunnelers',d:'Some monsters dig straight through walls to get to you.'},
 {k:'m_haunt',t:2,n:'Haunted',d:'A ghost drifts after you through walls. It can\'t die; shooting it only drives it back for a while.'});
let RAMSZ={},RAMRD=[],RAMFIG=null;
const ramPlayers=()=>[P].concat(typeof RP!='undefined'&&DM?RP.filter(p=>!p.dead&&!p.dn):[]);
const ramFoe=e=>e&&!e.dead&&!e.ally&&!e.owc&&!e.pac&&!e.dsp&&!e.tur;
function ramNet(o){try{if(typeof CO=='function'&&CO()&&NET)netSend(Object.assign({t:'amx',fl},o))}catch(e){}}
function ramFig(h){/* a person drawn like the hired partner: hue picks the colour */RAMFIG=RAMFIG||{};if(!RAMFIG[h])try{RAMFIG[h]=humFrames(h,'rifle',[],null,'',3,0)}catch(e){RAMFIG[h]=null}return RAMFIG[h]}
let RAMGHT0=null;const RAMGHTf=()=>{if(RAMGHT0)return RAMGHT0;try{return RAMGHT0=mk(g=>{g.clearRect(0,0,64,64);g.fillStyle='rgba(225,235,255,.85)';g.beginPath();g.moveTo(14,60);g.lineTo(14,26);g.arc(32,26,18,Math.PI,0);g.lineTo(50,60);for(let i=0;i<4;i++){g.lineTo(46-i*9,52);g.lineTo(41-i*9,60)}g.closePath();g.fill();g.fillStyle='#10121c';g.beginPath();g.ellipse(25,26,4,6,0,0,7);g.ellipse(39,26,4,6,0,0,7);g.fill();g.beginPath();g.ellipse(32,40,5,4,0,0,7);g.fill()})}catch(e){return null}};
/* ---------- the clone ---------- */
function ramClone(){const R_=RAM;if(!ramHas('doppel'))return null;if(!R_.cl||R_.cl.fl!==fl){const mh=Math.max(30,P.mhp*.4);R_.cl={amc:1,fl,x:P.x,y:P.y,z:P.z||0,fa:P.a,af:0,ap:0,hp:mh,mhp:mh,cd:1,r:.24,hr:.24,sc:.85,hum:1,flash:0,traits:['rifle'],name:'You (copy)',fr:ramFig(195)};const a=R_.cl;for(const da of[Math.PI,Math.PI*.6,-Math.PI*.6,Math.PI/2,-Math.PI/2]){const x=P.x+Math.cos(P.a+da)*1.1,y=P.y+Math.sin(P.a+da)*1.1,c=(y|0)*N+(x|0);if(!g[c]&&!blk[c]&&!pit[c]){a.x=x;a.y=y;break}}}return R_.cl.hp>0?R_.cl:null}
function ramCloneStep(dt){const a=ramClone();if(!a)return;const SCF=SW?SW.SC:1;a.flash=Math.max(0,a.flash-dt);a.cd-=dt;
 if(!a.tg||a.tg.dead||(a.rt-=dt)<=0){a.rt=.4;let bt=null,bd=12*SCF;for(const e of E){if(!ramFoe(e)||e.dorm||e.chm>T)continue;const d=Math.hypot(e.x-a.x,e.y-a.y);if(d<bd&&(typeof allyLos!='function'||allyLos(a,e))){bd=d;bt=e}}a.tg=bt}
 const dp=Math.hypot(P.x-a.x,P.y-a.y);if(dp>14*SCF){a.x=P.x;a.y=P.y;a.z=P.z||0}
 let moved=0;if(dp>1.8*SCF){let dir=null;try{dir=pathDir(a)}catch(e){}if(!dir||dp<3*SCF)dir=[(P.x-a.x)/dp,(P.y-a.y)/dp];const sp=3.4*SCF*dt,ox=a.x,oy=a.y;try{mv(a,a.x+dir[0]*sp,a.y+dir[1]*sp,a.r)}catch(e){a.x+=dir[0]*sp;a.y+=dir[1]*sp}moved=Math.hypot(a.x-ox,a.y-oy);if(!a.tg)a.fa=Math.atan2(dir[1],dir[0])}
 a.ap+=moved*4.5;a.af=moved>.001?(a.ap|0)%4:0;if(SW&&typeof swNearFloor=='function'){const f=swNearFloor(a.x,a.y,(a.z||0)+.5);if(f===f)a.z=f}
 const t=a.tg;if(t){a.fa=Math.atan2(t.y-a.y,t.x-a.x);if(a.cd<=0){const w=Wp&&!Wp.m?Wp:null;a.cd=w?Math.max(.25,1/(w.rate||2)):.7;const dmg=(w?w.dmg*(w.pel||1):18+fl*2)*(P.dm||1)*.5;snd(260,.1,'sawtooth',.05,-120,a);
   ramTr(a.x,a.y,t.x,t.y,.08);if(Math.random()<.85)ramDeal(t,dmg)}}}
/* ---------- decoys ---------- */
function ramDecStep(list,dt){for(const d of list){d.ap=(d.ap||0)+dt*8;d.af=(d.ap|0)%4;d.fa=Math.atan2(d.vy,d.vx);const ox=d.x,oy=d.y;try{mv(d,d.x+d.vx*dt,d.y+d.vy*dt,.22)}catch(e){}if(Math.hypot(d.x-ox,d.y-oy)<Math.hypot(d.vx,d.vy)*dt*.3){const a=Math.atan2(d.vy,d.vx)+(Math.random()<.5?1.6:-1.6),s=Math.hypot(d.vx,d.vy);d.vx=Math.cos(a)*s;d.vy=Math.sin(a)*s}if(SW&&typeof swNearFloor=='function'){const f=swNearFloor(d.x,d.y,(d.z||0)+.5);if(f===f)d.z=f}}
 return list.filter(d=>T<d.t)}
function ramMkDec(){const s=3.2*(SW?SW.SC:1),a=P.a+Math.PI+(Math.random()-.5)*.6;return{amc:1,dec:1,x:P.x,y:P.y,z:P.z||0,vx:Math.cos(a)*s,vy:Math.sin(a)*s,t:T+4,fa:a,af:0,ap:0,r:.24,hr:.24,sc:.85,hum:1,flash:0,traits:['rifle'],name:'Decoy',hp:1,mhp:1,fr:ramFig(45)}}
/* who a monster goes for, when it's one of ours (host or single player) */
function ramTarget(e){if(!e.aggro&&!RAM.dec.length&&!RAMRD.length)return null;const pl=ramPlayers();let bd=1e9;for(const p of pl)if(!(p.deadT>0)){const d=(p.x-e.x)**2+(p.y-e.y)**2;if(d<bd)bd=d}
 for(const d of RAM.dec.concat(RAMRD))if((d.x-e.x)**2+(d.y-e.y)**2<144){e.aggro=1;return d}
 const c=RAM.cl&&RAM.cl.fl===fl&&RAM.cl.hp>0?RAM.cl:null;if(c&&e.aggro){const d=(c.x-e.x)**2+(c.y-e.y)**2;if(d+2<bd)return c}return null}
/* ---------- a charmed monster fights the others (host or single player) ---------- */
function ramCharmAI(e,dt){let bt=null,bd=1e9;for(const o of E){if(o===e||!ramFoe(o)||o.chm>T)continue;const d=Math.hypot(o.x-e.x,o.y-e.y);if(d<bd){bd=d;bt=o}}if(!bt)return;e.fa=Math.atan2(bt.y-e.y,bt.x-e.x);e.mv=1;
 if(bd>(e.r||.35)+(bt.r||.35)+.25){const sp=(e.spd||1.5)*(SW?SW.SC:1)*dt,dx=(bt.x-e.x)/bd,dy=(bt.y-e.y)/bd;try{mv(e,e.x+dx*sp,e.y+dy*sp,e.r||.3)}catch(er){}}
 else if((e.chT=(e.chT||0)-dt)<=0){e.chT=.8;const dm=(e.dmg||10)*1.5;bt.hp-=dm;bt.flash=.1;bt.aggro=1;try{burst(bt,S.blood,4)}catch(er){}snd(160,.1,'square',.06,-60,bt);if(bt.hp<=0)kill(bt)}
 if(Math.random()<dt*5)try{ptcPush({x:e.x,y:e.y,z:(e.z||0)+.9,vx:0,vy:0,vz:.5,life:.6,l0:.6,t:S.heal,s:.08,g:0})}catch(er){}}
/* ---------- the floor ---------- */
function ramFloor2(){const R_=RAM;R_.dec=[];RAMRD=[];R_.chg=[];R_.deb=[];R_.cpQ=[];R_.gh=null;R_.ghT=0;R_.sapT=4;R_.ctl=0;R_.mimC=0;
 /* copycats: the trick comes from the newest augment (the host's, in co-op) */
 const last=R_.a[R_.a.length-1]||'';const map={echo:'echo',ricochet:'bounce',rubber:'bounce',siege:'bounce',shrap:'bounce',hydra:'ring',catcher:'ring',recall:'mend',loop:'mend',blood:'mend',possess:'mend'};
 R_.cp=map[last]||['echo','bounce','ring','mend'][(fl+last.length)%4];const cpN={echo:'echo shots',bounce:'bouncing shots',ring:'shot rings when hurt',mend:'a second wind'};R_.cpName=cpN[R_.cp]}
function ramInit2(){const R_=RAM,live=E.filter(e=>ramFoe(e)&&!e.boss);const hs=live.map(e=>e.mhp||e.hp).sort((a,b)=>a-b);R_.medHp=hs.length?hs[hs.length>>1]:100;
 live.forEach((e,i)=>{e.amL=ramMut('m_lurk')&&i%4==1?1:0;e.amT=ramMut('m_tunnel')&&i%5==2?1:0});
 if(ramAuth()){if(ramMut('m_guard')){const k=live.slice().sort((a,b)=>(b.mhp||b.hp)-(a.mhp||a.hp));for(let i=0;i<Math.ceil(k.length/3);i++){const e=k[i];e.shd=Math.max(e.shd||0,(e.mhp||e.hp)*.6)}}
  if(ramMut('m_haunt'))R_.ghT=5}}
/* ---------- per frame, before the game's own frame ---------- */
function ramPre(dt){if(!ramOn()||!RAM||state!='play')return;if(!RAM.dec)ramFloor2();const SCF=SW?SW.SC:1;
 /* Mirror Decoy: on crouch */
 if(ramHas('decoy')){const c=!!keys.ControlLeft;if(c&&!RAM.ctl&&T>=(RAM.decT||0)&&!(P.deadT>0)){RAM.decT=T+8;const d=ramMkDec();RAM.dec.push(d);snd(700,.15,'triangle',.06,-400);if(ramCli_())ramNet({k:'dec',x:+d.x.toFixed(2),y:+d.y.toFixed(2),vx:+d.vx.toFixed(2),vy:+d.vy.toFixed(2)})}RAM.ctl=c}
 if(ramHas('giant')){keys.ControlLeft=false;if(P.cr)P.cr=0}
 if(!ramAuth())return;
 /* size and bullets (host: every player's size; single player: yours) */
 const sz=[];if(ramHas('tiny'))sz.push([P,.7]);else if(ramHas('giant'))sz.push([P,1.3]);if(typeof RP!='undefined'&&DM)for(const p of RP){const s=RAMSZ[p.id];if(s&&!p.dead)sz.push([p,s])}
 const cl=RAM.cl&&RAM.cl.fl===fl&&RAM.cl.hp>0?RAM.cl:null;
 for(const b of B){if(!(b.dmg>0)||b.rf)continue;
  for(const[p,s]of sz){const d=Math.hypot(b.x-p.x,b.y-p.y);if(s<1&&d<.7*SCF&&!b.amT){b.amT=1;if(Math.random()<.35&&b.z!==undefined)b.z+=SW?SW.HH*1.3:1}if(s>1&&d<.58*SCF&&d>.3*SCF&&(b.z===undefined||!SW||Math.abs(b.z-((p.z||0)+SW.HH*.55))<SW.HH*.8)){b.x=p.x;b.y=p.y;if(SW)b.z=(p.z||0)+SW.HH*.55}}
  if(cl&&Math.hypot(b.x-cl.x,b.y-cl.y)<.35*SCF){cl.hp-=b.dmg;cl.flash=.1;b.life=0;if(cl.hp<=0)ramCloneDown(cl)}
  for(const d of RAM.dec.concat(RAMRD))if(Math.hypot(b.x-d.x,b.y-d.y)<.3*SCF)b.life=0}
 /* copycats: bullets that bounce, bullets that echo */
 if(ramMut('m_copy')&&(RAM.cp=='bounce'||RAM.cp=='echo'))for(const b of B){if(!(b.dmg>0)||b.rf)continue;if(RAM.cp=='bounce'&&!b.amB){const nx=b.x+b.vx*dt,ny=b.y+b.vy*dt;if(ramWall(nx,ny)){if(ramWall(nx,b.y))b.vx=-b.vx;if(ramWall(b.x,ny))b.vy=-b.vy;if(!ramWall(nx,b.y)&&!ramWall(b.x,ny)){b.vx=-b.vx;b.vy=-b.vy}b.amB=1;b.life=Math.max(b.life,.8)}}
  if(RAM.cp=='echo'&&!b.amE){b.amE=1;RAM.cpQ.push({t:T+.8,b:Object.assign({},b,{amE:1})})}}
 if(RAM.cpQ.length){const keep=[];for(const q of RAM.cpQ){if(T<q.t){keep.push(q);continue}B.push(q.b)}RAM.cpQ=keep}}
function ramCloneDown(cl){cl.hp=0;try{burst(cl,S.blood,12)}catch(e){}snd(150,.4,'sawtooth',.08,-100,cl);ramSay('Your copy has fallen. It\'s back next floor.')}
/* ---------- per frame, after ---------- */
function ramStep2(dt){if(!ramOn()||!RAM)return;if(state!='play')return;if(!RAM.dec)ramFloor2();const SCF=SW?SW.SC:1;
 if(RAM.inited2!==fl){RAM.inited2=fl;ramInit2()}
 ramCloneStep(dt);RAM.dec=ramDecStep(RAM.dec,dt);RAMRD=ramDecStep(RAMRD,dt);
 /* Ceiling Hunter: the chunks land */
 if(RAM.deb.length){const keep=[];for(const q of RAM.deb){if(T<q.t){keep.push(q);continue}if(q.e&&!q.e.dead&&Math.hypot(q.e.x-q.x,q.e.y-q.y)<2){q.x=q.e.x;q.y=q.e.y}try{boom(q.x,q.y,.55,0)}catch(e){}for(const e of E)if(ramFoe(e)&&Math.hypot(e.x-q.x,e.y-q.y)<1.4){ramDeal(e,45+fl*5);if(ramAuth()&&!e.boss)e.stg=1}snd(80,.3,'sawtooth',.1,-30)}RAM.deb=keep}
 /* Giant: shove */
 if(ramHas('giant')&&(RAM.gvT=(RAM.gvT||0)-dt)<=0){RAM.gvT=.4;for(const e of E)if(ramFoe(e)&&Math.hypot(e.x-P.x,e.y-P.y)<.95*SCF){ramDeal(e,8+fl);if(ramAuth()&&!e.boss){const dx=e.x-P.x,dy=e.y-P.y,m=Math.hypot(dx,dy)||1;try{push(e,dx/m,dy/m,1.2)}catch(er){}}}}
 /* Tiny / Giant: eye height */
 if(SW){if(SW.amEye===undefined)SW.amEye=SW.EYE;SW.EYE=SW.amEye*(ramHas('tiny')?.72:ramHas('giant')?1.25:1)}
 /* Possession: the body */
 /* lurkers: a shimmer where one stands */
 if(ramMut('m_lurk'))for(const e of E)if(e.amL&&!e.dead&&ramHid(e)&&Math.random()<dt*1.5)try{ptcPush({x:e.x+(Math.random()-.5)*.3,y:e.y+(Math.random()-.5)*.3,z:(e.z||0)+.3+Math.random()*.9,vx:0,vy:0,vz:.2,life:.5,l0:.5,t:S.spark,s:.04,g:0})}catch(er){}
 /* charges blink and blow (every game: the sound, the blast, and its own player's hurt) */
 if(RAM.chg.length){const keep=[];for(const c of RAM.chg){if(T<c.t){if(((c.t-T)*4|0)!==c.bk){c.bk=(c.t-T)*4|0;snd(1400,.04,'square',.03,0,c)}keep.push(c);continue}if(ramAuth())try{boom(c.x,c.y,1.7)}catch(e){}else try{boom(c.x,c.y,1.7)}catch(e){}if(Math.hypot(P.x-c.x,P.y-c.y)<2.1&&!(P.deadT>0))try{hurt(15+fl*2)}catch(e){}snd(55,.5,'sawtooth',.14,-20)}RAM.chg=keep}
 if(!ramAuth())return;
 const pl=ramPlayers();
 /* charmed monsters' sparkle is in their AI; tunnelers dig */
 if(ramMut('m_tunnel')&&typeof VX!='undefined'&&VX)for(const e of E){if(!e.amT||!ramFoe(e)||!e.aggro)continue;if((e.tnT=(e.tnT||0)-dt)>0)continue;e.tnT=.22;let tp=null,bd=1e9;for(const p of pl){const d=Math.hypot(p.x-e.x,p.y-e.y);if(d<bd){bd=d;tp=p}}if(!tp||bd>14*SCF||bd<1.2)continue;
  const dx=(tp.x-e.x)/bd,dy=(tp.y-e.y)/bd,x=e.x+dx*.6,y=e.y+dy*.6,i=(y|0)*N+(x|0);if(g[i]&&VX.ctp[i]==2){const z0=e.z||0;for(const z of[.3,.8,1.3])vxCarve(x,y,z0+z,.5,3);try{ptcPush({x,y,z:z0+.5,vx:0,vy:0,vz:.8,life:.5,l0:.5,t:S.dust,s:.2,g:4})}catch(er){}const sp=(e.spd||1.5)*SCF*.22*.6;try{mv(e,e.x+dx*sp,e.y+dy*sp,e.r||.3)}catch(er){}}}
 /* sappers plant */
 if(ramMut('m_sapper')&&(RAM.sapT-=dt)<=0){RAM.sapT=7+Math.random()*4;const cand=E.filter(e=>ramFoe(e)&&e.aggro&&!e.boss&&pl.some(p=>Math.hypot(p.x-e.x,p.y-e.y)<9));const e=cand[Math.floor(Math.random()*cand.length)];
  if(e){let spot=null;if(typeof VX!='undefined'&&VX){for(let t=0;t<12&&!spot;t++){const a=Math.random()*6.28,x=e.x+Math.cos(a)*1.1,y=e.y+Math.sin(a)*1.1,i=(y|0)*N+(x|0);if(g[i]&&VX.ctp[i]==2)spot=[e.x+Math.cos(a)*.75,e.y+Math.sin(a)*.75]}}if(!spot)spot=[e.x,e.y];
   const c={x:+spot[0].toFixed(2),y:+spot[1].toFixed(2),t:T+3};RAM.chg.push(c);ramNet({k:'chg',x:c.x,y:c.y});snd(900,.1,'square',.05,0,c)}}
 /* mimics wake */
 if(ramMut('m_mimic')&&typeof PRP!='undefined'){for(const p of PRP){if(!p.br||p.dead||!ramMimP(p))continue;if(pl.some(q=>Math.hypot(q.x-p.x,q.y-p.y)<1.4)){const x=p.x,y=p.y;try{propBreak(p,0,0,false)}catch(er){}ramMimic(x,y);break}}}
 /* the ghost */
 if(ramMut('m_haunt')){if(!RAM.gh&&(RAM.ghT-=dt)<=0){let best=null,bd=-1;for(const r of rooms||[]){const d=Math.min(...pl.map(p=>Math.hypot(p.x-r.cx,p.y-r.cy)));if(d>bd){bd=d;best=r}}if(best){RAM.gh={x:best.cx+.5,y:best.cy+.5,st:0,hT:{}};ramSay('Something followed you here...')}}
  const G=RAM.gh;if(G){G.st=Math.max(0,G.st-dt);let tp=null,bd=1e9;for(const p of pl){if(p.deadT>0)continue;const d=Math.hypot(p.x-G.x,p.y-G.y);if(d<bd){bd=d;tp=p}}
   if(tp&&G.st<=0){const s=1.7*SCF*dt*(bd>10?1.6:1);G.x+=(tp.x-G.x)/bd*s;G.y+=(tp.y-G.y)/bd*s;if(bd<.7){const k=tp===P?'me':tp.id;if(T-(G.hT[k]||0)>1){G.hT[k]=T;const dm=10+fl;if(tp===P)try{hurt(dm)}catch(er){}else try{coopHurt(tp,dm)}catch(er){}snd(220,.3,'sine',.08,-150,G)}}}
   if((RAM.ghS=(RAM.ghS||0)-dt)<=0){RAM.ghS=.1;ramNet({k:'gh',x:+G.x.toFixed(2),y:+G.y.toFixed(2),s:G.st>0?1:0})}}}}
function ramMimP(p){let h=Math.imul(((p.x*100)|0)+1,73856093)^Math.imul(((p.y*100)|0)+1,19349663)^Math.imul((seed|0)+fl*7,83492791);h=Math.imul(h^(h>>>13),1274126177);return((h^(h>>>16))>>>0)%4==0}
function ramMimic(x,y){const m=ramSpawn(x,y,-1);if(!m)return;m.hp=m.mhp=(m.mhp||m.hp)*1.4;m.name='Mimic';m.aggro=1;try{burst(m,S.spark,10);boom(x,y,.4)}catch(e){}snd(120,.35,'sawtooth',.1,200)}
function ramGhostShot(){/* your shot passed close to the ghost: it's driven back */const G=RAM.gh;if(!G)return;const c=Math.cos(P.a),s=Math.sin(P.a),dx=G.x-P.x,dy=G.y-P.y,t=dx*c+dy*s;if(t<0||t>16)return;if(Math.abs(-dx*s+dy*c)>.55)return;if(ramCli_()){ramNet({k:'ghh'});G.st=3}else ramGhostHit(G)}
function ramGhostHit(G){G.st=3;let tp=P;const d=Math.hypot(G.x-tp.x,G.y-tp.y)||1;G.x+=(G.x-tp.x)/d*3;G.y+=(G.y-tp.y)/d*3;G.x=Math.max(1,Math.min(N-1,G.x));G.y=Math.max(1,Math.min(N-1,G.y));snd(900,.25,'sine',.06,-600,G)}
function ramHid(e){if(!e.amL||e.dead)return false;if(T-(e.amHT||-9)<2.5||e.flash>0)return false;for(const p of ramPlayers())if(Math.hypot(p.x-e.x,p.y-e.y)<4.5)return false;return true}
/* ---------- messages ---------- */
function ramMsg(o){if(!CO())return;if((o.fl|0)!==fl)return;const from=o.from;
 if(HOSTCO()){if(o.k=='chm'){const e=NIDMAP[o.n|0];if(e&&!e.dead&&!e.boss){e.chm=T+5;e.aggro=1}}
  else if(o.k=='dec'){const d=ramMkDec();Object.assign(d,{x:+o.x,y:+o.y,vx:+o.vx||0,vy:+o.vy||0,t:T+4});RAMRD.push(d)}
  else if(o.k=='sz'){RAMSZ[from]=+o.s||0}
  else if(o.k=='mim'){ramMimic(+o.x,+o.y)}
  else if(o.k=='ghh'){if(RAM&&RAM.gh)ramGhostHit(RAM.gh)}return}
 if(!RAM)return;if(o.k=='gh'){if(!RAM.gh)RAM.gh={x:+o.x,y:+o.y,st:0,hT:{}};RAM.gh.x=+o.x;RAM.gh.y=+o.y;RAM.gh.st=o.s?1:0;RAM.ghSeen=T}
 else if(o.k=='chg'){RAM.chg.push({x:+o.x,y:+o.y,t:T+3})}}
/* ---------- suffixes in the list under the map ---------- */
function ramSuf(k){if(!RAM)return'';if(k=='decoy'&&T<(RAM.decT||0))return' '+Math.ceil(RAM.decT-T)+'s';if(k=='doppel'){const c=RAM.cl;return c&&c.fl===fl?(c.hp>0?' '+Math.ceil(c.hp)+'hp':' (down)'):''}
 if(k=='possess'&&RAM.pos)return': '+RAM.pos.n+' '+Math.ceil(RAM.pos.hp);if(k=='m_copy')return' ('+(RAM.cpName||'')+')';return''}
/* ---------- drawing: your copy, decoys, the ghost, the charges; lurkers left out ---------- */
function ramDraw(L){if(!ramOn()||!RAM||!RAM.dec)return;const zb=o=>SW?(o.z||0):undefined;
 const figs=[];const c=RAM.cl;if(c&&c.fl===fl&&c.hp>0)figs.push(c);for(const d of RAM.dec)figs.push(d);if(ramAuth())for(const d of RAMRD)figs.push(d);
 for(const h of figs){if(!h.fr)continue;const it=typeof hum3d=='function'&&hum3d(h)?{q:11,h,x:h.x,y:h.y,fl:0,fh:h.flash>0,ol:2}:{x:h.x,y:h.y,t:humT(h),s:h.sc,fl:0,fh:0,ol:2};if(SW)it.zb=zb(h);L.push(it)}
 const G=RAM.gh,RAMGHT=G?RAMGHTf():null;if(G&&RAMGHT&&!(ramCli_()&&T-(RAM.ghSeen||0)>1)){const it={x:G.x,y:G.y,t:RAMGHT,s:.95,ga:G.st>0?.18:.5+Math.sin(T*3)*.1,ol:0,fb:1};if(SW){let f=P.z||0;try{const q=swNearFloor(G.x,G.y,(P.z||0)+.5);if(q===q)f=q}catch(e){}it.zb=f+.15+Math.sin(T*2)*.08}L.push(it)}
 for(const ch of RAM.chg){const it={x:ch.x,y:ch.y,t:S.bomb,s:.32,ol:0,fb:((ch.t-T)*4|0)%2?1:0};if(SW){let f=P.z||0;try{const q=swNearFloor(ch.x,ch.y,(P.z||0)+.5);if(q===q)f=q}catch(e){}it.zb=f}L.push(it)}}
/* ---------- hooks ---------- */
addEventListener('load',()=>{
 {const _o=ramOffer;ramOffer=function(t,excl){const ex=(excl||[]).slice();if(ramHas('tiny'))ex.push('giant');if(ramHas('giant'))ex.push('tiny');return _o(t,ex)}}
 {const _g=ramGot;ramGot=function(k){_g(k);if(k=='tiny'){P.mhp=Math.max(10,Math.round(P.mhp*.85));P.hp=Math.min(P.hp,P.mhp);ramNet({k:'sz',s:.7})}if(k=='giant'){P.mhp=Math.round(P.mhp*1.6);P.hp=Math.min(P.mhp,P.hp*1.6);ramNet({k:'sz',s:1.3})}if(k=='doppel'&&RAM)RAM.cl=null}}
 {const _f=ramFloor;ramFloor=function(){_f();try{if(ramOn()&&RAM)ramFloor2()}catch(er){console.error(er)}}}
 {const _u=update;update=function(dt){try{ramPre(dt)}catch(er){console.error(er)}_u(dt);try{ramStep2(dt)}catch(er){console.error(er)}}}
 {const _b=buildL0;buildL0=function(...a){const hid=[];try{if(ramOn()&&RAM&&ramMut('m_lurk'))for(const e of E)if(ramHid(e)&&!e.dorm){e.dorm=1;hid.push(e)}}catch(er){}let L;try{L=_b(...a)}finally{for(const e of hid)e.dorm=0}try{ramDraw(L)}catch(er){}return L}}
 {const _ai=aiRun;aiRun=function(e,dt,ts,SCF){if(!ramOn()||!RAM||e.pup)return _ai(e,dt,ts,SCF);
   if(e.chm>T){if(RMOD&&!e.rmd)rmEnemy(e);ramCharmAI(e,dt*(ts||1));return}
   const c=ramTarget(e);if(c){if(RMOD&&!e.rmd)rmEnemy(e);e.fa2=Math.atan2(c.y-e.y,c.x-e.x);const sv=P;P={x:c.x,y:c.y,z:c.z||0,cz:c.z||0,a:c.fa||0,pt:0,pw:{},inv:0,dv:0,deadT:0,hp:c.hp,mhp:c.mhp||100,am:1,rt:c,mom:0,lk:0,rf:1,sp:1,dm:1,hit:0,hurt:0,last:0};try{aiStep(e,dt,ts,SCF)}finally{P=sv}return}
   return _ai(e,dt,ts,SCF)}}
 {const _ch=coopHurt;coopHurt=function(rt,d){if(rt&&rt.amc){if(rt.dec)return;rt.hp-=d;rt.flash=.1;if(rt.hp<=0&&rt===(RAM&&RAM.cl))ramCloneDown(rt);return}return _ch(rt,d)}}
 {const _h=hit;hit=function(e,a,w){if(!ramOn()||!RAM||!e||e.rp)return _h(e,a,w);
   if(e.chm>T)return;/* your puppet */
   if(RAM.pos&&!RAM.sec)a+=RAM.pos.dmg*.5;
   e.amHT=T;
   const r=_h(e,a,w);
   if(!RAM.sec&&w){if(ramHas('puppet')&&w.m&&!e.dead&&!e.boss&&!e.owm){if(ramAuth()){e.chm=T+5;e.aggro=1}else if(e.nid!==undefined){e.chm=T+5;ramNet({k:'chm',n:e.nid})}snd(1046,.2,'sine',.06,-300)}
    if(ramHas('domino')&&!RAM.dom){RAM.dom=1;try{const dx=e.x-P.x,dy=e.y-P.y,m=Math.hypot(dx,dy)||1,ux=dx/m,uy=dy/m;for(const o of E){if(o===e||!ramFoe(o))continue;const ox=o.x-e.x,oy=o.y-e.y,d=Math.hypot(ox,oy);if(d<1.5&&(ox*ux+oy*uy)/(d||1)>-.2){ramDeal(o,a*.4);if(ramAuth()&&!o.boss)try{push(o,ux,uy,.9)}catch(er){}}}if(ramAuth()&&!e.boss&&!e.dead)try{push(e,ux,uy,.6)}catch(er){}}finally{RAM.dom=0}}}
   return r}}
 {const _k=ramKill;ramKill=function(e){_k(e);try{if(ramHas('possess')&&!RAM.pos&&!e.boss&&e.lt!==undefined&&T-e.lt<.6&&(e.mhp||0)>=Math.max(150,(RAM.medHp||100)*2)){RAM.pos={n:(e.name||'monster').slice(0,18),hp:e.mhp*.5,mhp:e.mhp*.5,dmg:e.dmg||10};ramSay('You possess '+RAM.pos.n);snd(330,.5,'sine',.08,-200)}}catch(er){}}}
 /* Possession soaks hits before anything else sees them */
 {const _rh=ramHurt;ramHurt=function(d){if(RAM&&RAM.pos&&d>0&&!RAM.selfHurt){const ab=Math.min(RAM.pos.hp,d);RAM.pos.hp-=ab;P.hp+=ab;RAM.lastHp=P.hp;d-=ab;if(RAM.pos.hp<=0){ramSay('The body you possessed is destroyed');RAM.pos=null;snd(120,.4,'sawtooth',.08,-60)}if(d<=0)return}return _rh(d)}}
 {const _d=die;die=function(...a){try{if(ramOn()&&RAM&&RAM.pos&&P.hp<=0){const need=1-P.hp;if(RAM.pos.hp>=need){RAM.pos.hp-=need;P.hp=1;RAM.lastHp=1;P.inv=Math.max(P.inv||0,.5);if(RAM.pos.hp<=0)RAM.pos=null;return}}}catch(er){}return _d(...a)}}
 {const _f=fire;fire=function(...a){const am0=P.ammo,cd0=P.cd;const r=_f(...a);try{if(ramOn()&&RAM&&Wp&&!Wp.m&&(P.ammo<am0||P.cd>cd0)){ramGhostShot();
   /* 0.9.401: the ceilings are low (a shot aimed up meets them half a step in front of you), so the chunk comes down over the monster you're aiming
      above (the nearest one within a narrow cone you can see), or over the spot you're looking at if there's none */
   if(ramHas('ceiling')&&(P.pt||0)>.08&&T>=(RAM.ceT||0)){let tg=null,bd=14;for(const e of E){if(!ramFoe(e)||e.chm>T)continue;const dx=e.x-P.x,dy=e.y-P.y,d=Math.hypot(dx,dy);if(d>bd||d<.3)continue;let da=Math.atan2(dy,dx)-P.a;da=Math.atan2(Math.sin(da),Math.cos(da));if(Math.abs(da)>.3)continue;if(ramRay(P.x,P.y,Math.atan2(dy,dx),d).d<d-.35)continue;bd=d;tg=e}
    let x,y;if(tg){x=tg.x;y=tg.y}else{const rr=ramRay(P.x,P.y,P.a,8);const d=Math.max(.6,Math.min(6,rr.d-.3));x=P.x+Math.cos(P.a)*d;y=P.y+Math.sin(P.a)*d}
    RAM.ceT=T+.35;const top=typeof WHT=='number'?WHT:1;RAM.deb.push({x,y,t:T+.35,e:tg});snd(140,.2,'square',.05,-60);for(let i=0;i<6;i++)try{ptcPush({x:x+(Math.random()-.5)*.6,y:y+(Math.random()-.5)*.6,z:top-.05,vx:0,vy:0,vz:-1.5,life:.5,l0:.5,t:i<2?S.rock:S.dust,s:i<2?.18:.25,g:12})}catch(er){}}}}catch(er){console.error(er)}return r}}
 /* copycats: rings and second winds (host) */
 {const _u=update;update=function(dt){_u(dt);try{if(ramOn()&&RAM&&ramAuth()&&ramMut('m_copy')&&state=='play'&&(RAM.cp=='ring'||RAM.cp=='mend'))for(const e of E){if(!ramFoe(e))continue;if(e.amH===undefined)e.amH=e.hp;const drop=e.amH-e.hp;e.amH=e.hp;
    if(RAM.cp=='ring'&&drop>(e.mhp||100)*.12&&T-(e.amRT||-9)>3){e.amRT=T;for(let i=0;i<6;i++){const a=i/6*6.283,v=5.5;B.push({x:e.x,y:e.y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,dmg:(e.dmg||10)*.4,life:1.5,src:e,z:SW?(e.z||0)+SW.HH*.55:undefined})}}
    if(RAM.cp=='mend'&&!e.amMd&&e.hp>0&&e.hp<(e.mhp||100)*.25){e.amMd=1;e.hp+=(e.mhp||100)*.35;e.amH=e.hp;try{ptcPush({x:e.x,y:e.y,z:(e.z||0)+.8,vx:0,vy:0,vz:.6,life:.8,l0:.8,t:S.heal,s:.12,g:0})}catch(er){}}}}catch(er){console.error(er)}}}
 /* mimic chests */
 {const _c=chest;chest=function(){try{if(ramOn()&&RAM&&ramMut('m_mimic')&&state=='play'&&!SHOPF){const c=CH.find(c=>Math.hypot(c.x-P.x,c.y-P.y)<1.2);if(c&&!c.cur&&!c.sec&&ramMimP(c)&&!(typeof OW!='undefined'&&OW)){CH=CH.filter(x=>x!==c);blk[(c.y|0)*N+(c.x|0)]=0;try{if(SW&&SW.g3d)g3dFreeCell((c.y|0)*N+(c.x|0))}catch(er){}if(ramAuth())ramMimic(c.x,c.y);else ramNet({k:'mim',x:+c.x.toFixed(2),y:+c.y.toFixed(2)});ramSay('It was a mimic!');return}}}catch(er){console.error(er)}return _c()}}
 {const _om=onMsg;onMsg=function(o){if(o&&o.t=='amx'){try{ramMsg(o)}catch(er){console.error(er)}return}return _om(o)}}
});
/* ---------- 0.9.402: an ARAM page in the Tab menu ---------- */
let RAMINFO=0;
function ramInfoHtml(){const R_=RAM,esc_=t=>String(t).replace(/[<>&]/g,c=>({'<':'&lt;','>':'&gt;','&':'&amp;'}[c]));
 const aug=R_.a.map(k=>{const d=RAMA.find(q=>q.k==k);if(!d)return'';const sf=ramSuf(k)||'';return `<p style="border-left:5px solid ${RAMTC[d.t]};padding-left:1.2vmin"><b>${esc_(d.n)}</b> <small style="color:${RAMTI[d.t]}">${RAMTN[d.t]}</small>${sf?` <i class="stkt">${esc_(sf.trim())}</i>`:''}<br>${esc_(d.d)}</p>`}).join('')||'<p>No augments yet.</p>';
 const mut=R_.m.map(k=>{const d=RAMM.find(q=>q.k==k);if(!d)return'';const sf=ramSuf(k)||'';return `<p style="border-left:5px solid #c4473a;padding-left:1.2vmin"><b>${esc_(d.n)}</b> <small style="color:#9a2a2a">${RAMTN[d.t]}</small>${sf?` <i class="stkt">${esc_(sf.trim())}</i>`:''}<br>${esc_(d.d)}</p>`}).join('')||'<p>None yet.</p>';
 let nf=fl+1;while(nf%3!=1)nf++;const nt=ramTier(nf);
 return `<h1>ARAM</h1><div class="mn"><div><h2>Your augments</h2>${aug}</div><div><h2>Monster mutations</h2>${mut}</div><div style="grid-column:1/-1"><p>Next pick: floor ${nf} (<b style="color:${RAMTI[nt]}">${RAMTN[nt]}</b>). Rerolls left: ${R_.rr}.</p></div></div><div style="display:flex;gap:2vmin;justify-content:center"><button id="ramback">Back</button><button class="go" id="rs">Resume (Tab)</button></div>`}
function ramInfo(){if(!RAM)return;RAMINFO=1;document.exitPointerLock?.();ov.style.display='flex';ov.innerHTML=ramInfoHtml();const m=ov.querySelector('.mn');if(m&&RAM.a.length+RAM.m.length>8)m.classList.add('big');
 document.getElementById('rs').onclick=toggleInfo;document.getElementById('ramback').onclick=()=>{RAMINFO=0;if(DM)showScore();else showInfo()}}
function ramInfoBtn(){if(!ramOn()||!RAM)return;const rs=document.getElementById('rs');if(!rs||document.getElementById('rambtn'))return;const b=document.createElement('button');b.id='rambtn';b.textContent='ARAM';b.title='Your augments and the monsters\' mutations';b.style.cssText='animation:rmglow 2.2s ease-in-out infinite;margin:0';try{rmHotCss()}catch(e){}b.onclick=ramInfo;const row=document.createElement('div');row.style.cssText='display:flex;gap:2vmin;justify-content:center;align-items:center';rs.replaceWith(row);rs.style.margin='0';row.appendChild(b);row.appendChild(rs)}
addEventListener('load',()=>{
 {const _t=toggleInfo;toggleInfo=function(...a){RAMINFO=0;return _t(...a)}}
 {const _s=showInfo;showInfo=function(...a){if(RAMINFO&&!DM&&ramOn()&&RAM){state='info';return ramInfo()}const r=_s(...a);try{ramInfoBtn()}catch(er){}return r}}
 {const _s=showScore;showScore=function(...a){if(RAMINFO&&ramOn()&&RAM){DMINFO=1;return ramInfo()}const r=_s(...a);try{ramInfoBtn()}catch(er){}return r}}
});
