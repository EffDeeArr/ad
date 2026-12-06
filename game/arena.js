/* ===== arena.js (0.9.391): the Pillar Hall =====
   A random boss floor (an ordinary dungeon floor that rolled a boss) is no longer a normal dungeon with a boss at the far end: it is a great square hall.
   Nine thick stone pillars stand in a 3 x 3 grid and hold up a roof of sixteen stone slabs. The pillars are destructible walls (vx.js): your shots, the
   boss's shots, its slams and explosions, and the boss itself shouldering through them all wear them down. When a pillar is broken past saving, the slabs it
   held up crack (dust falls, a red square marks the floor under them) and, a moment later, come down: whatever is under one takes a crushing hit - the boss
   loses a big piece of its health and is stunned, smaller monsters die, and you take a heavy hit if you are caught. A fallen slab leaves rubble to hide
   behind and open sky above.
   The boss is one of the usual boss-floor bosses or, as often, one of the open world's six lords (the Thornwarden, the Dune Wyrm, the Frost Colossus, the
   Bog Mother, the Straw King, the Cinder Lord), with all their attacks, which here also break pillars; a lord drops its own one-of-a-kind weapon.
   Single player and co-op (0.9.394: coopvx.js keeps the hall, the boss, its attacks and the roof the same for everyone). */
let ARN=null,ARB=null,ARLIVE=0;/* co-op: the world keeps going while you look at the lord's prize (the host's monsters must not stop for everyone) */
const AR_SLAB=[96,90,104],AR_BEAM=[92,64,44];
/* 0.9.396: 90% (0.9.421: all) of boss floors outside the fixed special ones (5 and 10 the coliseum, 15 the station, 20 the hideout, 25 the castle) are the Pillar
   Hall. Planned before the floor's kind is picked (from the seed and floor number alone, so every co-op player plans the same): a floor that will be
   the hall is never made a city, mineshaft, railway, frontier town or chance coliseum (a chance coliseum counts as a random boss floor too). ARRB is whether a floor past 4 is a random boss floor (15% as before). */
let ARRB=0;
function arPlan(f,col){/* col: the floor would be a chance coliseum, also a random boss floor */ARRB=0;try{if(typeof OW!='undefined'&&OW)return 0;if(typeof CTDF!='undefined'&&CTDF)return 0;/* floor 30 is the Cathedral (0.9.414) */const r=mul((((seed|0)^0x2f6b9a1d)+f*15485863)>>>0);ARRB=f>4&&r()<.15?1:0;const boss=f%5==0&&f>25||(ARRB||col)&&!(f%5==0&&f<=25);if(!boss)return 0;
 if(typeof MAPT!='undefined'&&MAPT||DBGT&&!(typeof NET!='undefined'&&NET)&&!(typeof DM!='undefined'&&DM)||typeof BN!='undefined'&&BN.on)return 0;if((typeof NET!='undefined'&&NET||typeof DM!='undefined'&&DM)&&!(typeof CO=='function'&&CO()))return 0;r();return 1}catch(e){return 0}}/* 0.9.421: every random boss floor is the hall (it was 90%), so every boss there has the same odds; the r() call stays so the seed's sequence doesn't change */
function arWant(f){try{if((typeof NET!='undefined'&&NET||typeof DM!='undefined'&&DM)&&!(typeof CO=='function'&&CO()))return false;if(f.cq||f.hide||f.west||f.wild||f.rail||f.city||f.mine||f.ctf||f.cust||f.br)return false;
 if(typeof REGF=='undefined'||!REGF||N!==REGN)return false;if(typeof ROOFH!='undefined'&&ROOFH>0)return false;if(typeof VXOFF!='undefined'&&VXOFF)return false;if(typeof OW!='undefined'&&OW)return false;if(typeof SPCF!='undefined'&&(SPCF||CASF))return false;
 if(typeof DBGT!='undefined'&&DBGT=='noarena')return false;return !!f.arP}catch(e){return false}}
/* the hall: interior cells 5..32 on a 38 grid; a pillar in each of the cells 12, 19 and 26 (both ways): a broad base, a rounded shaft and a capital the roof beams rest on; the slabs are the 16 squares between those lines and the walls */
function arGen(){const n=N,H0=5,H1=33,LN=[12,19,26];g=new Uint8Array(n*n);const o=(R()*3)|0;for(let y=0;y<n;y++)for(let x=0;x<n;x++)g[y*n+x]=1+((x>>2)*7+(y>>2)*13+o)%3;
 const open=(x0,y0,x1,y1)=>{for(let y=y0;y<y1;y++)for(let x=x0;x<x1;x++)g[y*n+x]=0};
 open(H0,H0,H1,H1);open(17,2,21,H0);open(17,H1,21,36);
 const pil=[];for(let j=0;j<3;j++)for(let i=0;i<3;i++){const cx=LN[i],cy=LN[j],c=cy*n+cx;g[c]=1+((i+j)%3);pil.push({x:cx+.5,y:cy+.5,cells:[c],c0:0,dead:0})}
 const B=[H0,12.5,19.5,26.5,H1],slabs=[];for(let j=0;j<4;j++)for(let i=0;i<4;i++){const sup=[];for(const[ci,cj]of[[i,j],[i+1,j],[i,j+1],[i+1,j+1]])if(ci>=1&&ci<=3&&cj>=1&&cj<=3)sup.push((cj-1)*3+(ci-1));slabs.push({x0:B[i],x1:B[i+1],y0:B[j],y1:B[j+1],sup,st:'up',t:0,z:0,sh:0})}
 pit.fill(0);brg.fill(0);fz.fill(0);FH.fill(0);ct.fill(0);
 rooms=[{x:17,y:H1,w:4,h:3,cx:19,cy:34},{x:H0,y:H0,w:H1-H0,h:H1-H0,cx:19,cy:19}];
 P.x=19;P.y=34.6;P.a=-Math.PI/2;ex={x:19,y:3};/* tall enough for the tallest lord (the Cinder Lord stands about 5.2) with room over its head */WHT=6;CEILON=0;CEIL=null;
 mg.fillStyle='#14121c';mg.fillRect(0,0,n,n);mg.fillStyle='#6d6688';for(let y=0;y<n;y++)for(let x=0;x<n;x++)if(!g[y*n+x])mg.fillRect(x,y,1,1);
 ARN={hx0:H0,hy0:H0,hx1:H1,hy1:H1,pil,slabs,t:0,chk:0,ban:{t:3.6,nm:'The Pillar Hall',sub:'Bring the roof down on it'},msg:'',msgT:0,fl,first:{}};ARB=null}
/* ---------- the boss ---------- */
function arBoss(){/* 0.9.420: all eight equally likely: the knight, the summoner, or one of the six lords (it was half the usual two, half the lords) */const r=R(),kinds=OWBKS,i=Math.min(7,Math.floor(r*8)),pick=i<2?null:kinds[i-2];
 if(!pick){const b=mkBoss(19,10,undefined,i==0,i==1);E.push(b);ARN.bossE=b;return}
 const lv=fl,bk=OWBK[pick],hp=Math.round((900+lv*190)*(pick=='cinder'?1.2:1)*COHP()*BOSSHP),L={x:19,y:19,r:14.6,lvl:lv,k:pick,z:'arena',posts:[[8,8],[30,8],[8,30],[30,30],[19,7],[19,31],[7,19],[31,19]]};
 const e={x:19.01,y:11,hp,mhp:hp,spd:1.6,dmg:(12+lv*2.1)*fScl(lv),sc:2.6,r:.85,hr:1.15,traits:[],name:bk.nm,spr:null,fr:alFrames(0),cd:2.4,aggro:1,burn:0,slow:0,flash:0,tp:3,boss:1,owm:pick,owlair:L,st:'idle',stT:0,anim:0,fa:Math.PI/2,hit:0,fly:1,ar:1};
 e.z=0;if(pick=='wyrm'){e.rise=0;e.st='under';e.owinv=1}if(pick=='scarecrow'){e.x=19.01;e.y=7.9}
 E.push(e);OWBA={L,e,t:0};OWHZ=[];ARB={e,L,k:pick};ARN.bossE=e;ARN.ban2={t:4.2,nm:bk.nm,sub:bk.sub,d:3.4}}
/* the lords fight here as they do in the open world, minus the open world's own bits (its banners, its 'goes back to sleep') */
function arBossAI(e,dt){const L=e.owlair;const pd=Math.hypot(P.x-e.x,P.y-e.y);
 e.mv=0;e.stT+=dt;e.cd-=dt;e.aggro=1;
 if(e.arStun>0){e.arStun-=dt;e.anim=0;e.flash=Math.max(e.flash,.05);if(e.owm=='wyrm'){e.owinv=0;e.rise=1}e.z=0;return}
 const want=Math.atan2(P.y-e.y,P.x-e.x);let da=want-e.fa;while(da>Math.PI)da-=6.2832;while(da<-Math.PI)da+=6.2832;if(!e.lockA)e.fa+=da*Math.min(1,dt*(e.owm=='wyrm'?6:2.6));
 if(!e.ph2&&e.hp<e.mhp*.5){e.ph2=1;arBan(e.name,'is angry now',2.6);snd(60,1,'sawtooth',.14,-20);e.ph2t=1}
 if(P.deadT>0)return;
 if(pd<e.r+.55&&e.owm!='wyrm'&&!(e.st=='leap'&&e.air)){if(!(e.tch>0)){hb(e);hurt(e.dmg*.45);e.tch=1}const k=(e.r+.6-pd)/Math.max(.01,pd);P.x+=(P.x-e.x)*k*.5;P.y+=(P.y-e.y)*k*.5}if(e.tch>0)e.tch-=dt;
 const S=(st)=>{e.st=st;e.stT=0;e.anim=0;e.fired=0},r=Math.random();
 OWBAI[e.owm](e,dt,pd,S,r);e.z=e.owm=='bog'&&e.air?Math.min(e.z,WHT-2.4):(e.owm=='scarecrow'?.15:0)}
{const _ai=owBossAI;owBossAI=function(e,dt){if(ARB&&ARB.e===e&&ARN)return arBossAI(e,dt);return _ai(e,dt)}}
/* moving in the hall: the wyrm passes under the pillars; anything else walking into one shoulders a piece out of it */
{const _mv=owBossMove;owBossMove=function(e,tx,ty,sp,dt){if(!(ARB&&ARB.e===e&&ARN))return _mv(e,tx,ty,sp,dt);
 const dx=tx-e.x,dy=ty-e.y,d=Math.hypot(dx,dy);if(d<.05)return 0;const s=Math.min(d,sp*dt),nx=e.x+dx/d*s,ny=e.y+dy/d*s,L=e.owlair;
 if(nx<ARN.hx0+.9||ny<ARN.hy0+.9||nx>ARN.hx1-.9||ny>ARN.hy1-.9)return 0;
 const under=e.owm=='wyrm'&&(e.st=='under'||e.st=='warn');if(!under&&g[(ny|0)*N+(nx|0)]){arShove(e,nx,ny,1);return 0}e.x=nx;e.y=ny;e.mv=1;return 1}}
function arBan(nm,sub,t){if(ARN)ARN.ban={t:t||3,nm,sub}}
function arMsg(t,d){if(ARN){ARN.msg=t;ARN.msgT=d||2.4}}
/* a body pushing into a pillar takes a bite out of it (at most every 0.3s) */
function arShove(e,x,y,big){if(!VX||!ARN)return;if((e.arSh||0)>T)return;e.arSh=T+(big?.3:.45);const r=big?.62:.45;
 vxCarve(x,y,.45,r,2);vxCarve(x,y,1.05,r,2);if(big&&e.owm!='wyrm')vxCarve(x,y,1.7,r*.9,2);snd(70+Math.random()*30,.18,'square',.06,-30);
 if(!ARN.first.shove){ARN.first.shove=1;arMsg('IT SMASHES INTO THE PILLAR',2.2)}}
/* ---------- every frame ---------- */
const ARBC={thorn:[.5,1,.4],wyrm:[1,.6,.2],colossus:[.5,.85,1],bog:[.7,1,.3],scarecrow:[1,.6,.2],cinder:[1,.35,.1]};
/* the pillars' shape, cut out of their voxel blocks once they exist: base and capital the full cell, the shaft between with its four corner columns gone */
function arShape(){const A=ARN,V=VX;if(!A||A.shaped||!V||V.n!==N)return;A.shaped=1;const W=V.W,NZ=V.NZ;
 for(const p of A.pil)for(const c of p.cells){if(V.ctp[c]!=2)continue;const x=c%N,y=(c/N)|0;for(let Z=2;Z<NZ-2;Z++)for(const[a,b]of[[0,0],[3,0],[0,3],[3,3]]){const o=(Z*W+y*4+b)*W+x*4+a;if(V.d[o]){V.d[o]=0;V.cnt[c]--}}vxDirty(x*4,y*4,x*4+3,y*4+3)}}
function arStep(dt){const A=ARN;if(!A||state!='play'&&!(state=='pick'&&ARLIVE))return;A.t+=dt;arShape();
 /* the boss carries its own light (the hall is dark and a lord is a big dark shape) */
 {const e=A.bossE;if(e&&!e.dead&&typeof LT!='undefined'&&LT){if(!A.lt)A.lt={x:e.x,y:e.y,z:2.6,r:7,c:e.owm?ARBC[e.owm]:[1,.45,.35],k:1.15,dx:0,dy:0,fk:.08,ph:0};if(!LT.includes(A.lt))LT.push(A.lt);/* hung a little toward you, so the side you see is the lit one */const dx=P.x-e.x,dy=P.y-e.y,d=Math.hypot(dx,dy)||1,o=Math.min(1.8,d*.4);A.lt.x=e.x+dx/d*o;A.lt.y=e.y+dy/d*o;A.lt.z=(e.z||0)+2.6}else if(A.lt&&typeof LT!='undefined'){const i=LT.indexOf(A.lt);if(i>=0)LT.splice(i,1);A.lt=null}}if(A.ban.t>0)A.ban.t-=dt;if(A.msgT>0)A.msgT-=dt;
 if(A.ban2&&A.ban.t<=.4){A.ban=A.ban2;A.ban2=null;snd(70,1.2,'sawtooth',.12,-30);setTimeout(()=>snd(55,1.4,'sine',.16,-20),300)}
 if(ARB){if(!E.includes(ARB.e)||ARB.e.dead){if(!ARB.done)arBossDead(ARB.e)}else try{owHzStep(dt)}catch(er){console.error(er)}}
 /* braziers hung from each pillar's capital light the hall (they go out with the pillar) */
 if(typeof LT!='undefined'&&LT){for(const p of A.pil){if(!p.lt)p.lt={x:p.x,y:p.y,z:2.7,r:7,c:[1,.66,.36],k:1.05,dx:0,dy:0,fk:.12,ph:p.x*3+p.y};const i=LT.indexOf(p.lt);if(p.dead){if(i>=0)LT.splice(i,1)}else if(i<0)LT.push(p.lt)}}
 /* the pillars: how much of each is left */
 if(VX&&VX.n===N){A.chk-=dt;if(A.chk<=0){A.chk=.15;for(const p of A.pil){let c=0;for(const i of p.cells)c+=VX.ctp[i]==2?VX.cnt[i]:0;if(!p.c0)p.c0=Math.max(1,c);p.hp=c/p.c0;if(!p.dead&&p.hp<.42){p.dead=1;arMsg('A PILLAR GIVES WAY',2.2);snd(48,1,'sawtooth',.12,-10);arDust(p.x,p.y,2.4,18)}}
  if(!arCli())for(const s of A.slabs)if(s.st=='up'&&s.sup.length&&s.sup.filter(k=>A.pil[k].dead).length/s.sup.length>=.5){arWarn(s);if(!A.first.crack){A.first.crack=1;arMsg('THE ROOF IS CRACKING - GET OUT FROM UNDER IT',2.6)}}}}
 /* bosses and big monsters shoulder through pillars they walk into */
 if(!arCli())for(const e of E){if(e.dead||!(e.boss||e.sc>1.5))continue;const rr=Math.max(.6,e.r||.4)+.3,mv=e.lpx2===undefined?0:Math.hypot(e.x-e.lpx2,e.y-e.lpy2);e.lpx2=e.x;e.lpy2=e.y;if(mv<.004)continue;
  if(e.owm=='wyrm'&&(e.st=='under'||e.st=='warn'))continue;let hit=null,hd=1e9;for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){const cx=(e.x|0)+dx,cy=(e.y|0)+dy,c=cy*N+cx;if(cx<0||cy<0||cx>=N||cy>=N||!g[c]||!VX||VX.ctp[c]!=2)continue;
   const px=Math.max(cx,Math.min(cx+1,e.x)),py=Math.max(cy,Math.min(cy+1,e.y)),d=Math.hypot(px-e.x,py-e.y);if(d<rr&&d<hd){hd=d;hit=[px,py]}}
  if(hit&&!(cxInHall(hit[0],hit[1])))hit=null;if(hit)arShove(e,hit[0]+(hit[0]-e.x)*.15,hit[1]+(hit[1]-e.y)*.15,e.owm?1:0)}
 /* the slabs */
 for(const s of A.slabs){if(s.st=='warn'){s.t+=dt;s.sh=Math.sin(A.t*40)*.03*Math.min(1,s.t);if(Math.random()<dt*14)arDust(s.x0+Math.random()*(s.x1-s.x0),s.y0+Math.random()*(s.y1-s.y0),.1,1,WHT-.05);if(s.t>1.7){s.st='fall';s.t=0;s.v=0;s.z=0}}
  else if(s.st=='fall'){s.t+=dt;s.v+=dt*22;s.z+=s.v*dt;if(s.z>=WHT-.05){s.z=WHT-.05;s.st='down';arCrash(s)}}}}
const arCli=()=>typeof CLI=='function'&&CLI();
function arWarn(s){s.st='warn';s.t=0;snd(90,1.4,'sawtooth',.06,-40);try{if(typeof HOSTCO=='function'&&HOSTCO())netSend({t:'ars',fl,i:ARN.slabs.indexOf(s)})}catch(e){}}
const cxInHall=(x,y)=>ARN&&x>ARN.hx0-.01&&y>ARN.hy0-.01&&x<ARN.hx1+.01&&y<ARN.hy1+.01;
function arDust(x,y,r,n,z){try{for(let i=0;i<n;i++){const a=Math.random()*6.28,d=Math.random()*r;ptcPush({x:x+Math.cos(a)*d,y:y+Math.sin(a)*d,z:z!==undefined?z:.2+Math.random()*1.4,vx:(Math.random()-.5)*.6,vy:(Math.random()-.5)*.6,vz:z!==undefined?-1.5:.3,life:.9,l0:.9,t:S.dust,s:.28,g:z!==undefined?3:0},0)}}catch(e){}}
/* a slab hits the floor */
function arCrash(s){const A=ARN,inS=(x,y,m)=>x>s.x0-m&&x<s.x1+m&&y>s.y0-m&&y<s.y1+m;snd(40,1.2,'sawtooth',.18,-10);snd(70,.8,'square',.14,-30);setTimeout(()=>snd(55,.9,'sawtooth',.1,-20),120);
 for(let i=0;i<26;i++)arDust(s.x0+Math.random()*(s.x1-s.x0),s.y0+Math.random()*(s.y1-s.y0),.3,1);
 if(inS(P.x,P.y,.15)&&!(P.deadT>0)&&(P.z||0)<1.4){hb(null);cause='a falling roof';hurt(38);arMsg('THE ROOF CAME DOWN ON YOU',2)}
 if(!arCli())for(const e of E){if(e.dead||!inS(e.x,e.y,(e.r||.4)*.5))continue;if(e.boss){const d=Math.round(e.mhp*.14);e.hp-=d;e.flash=.3;e.aggro=1;if(e.owm){e.arStun=1.8;e.owinv=0}else e.hst=1.8;arMsg('CRUSHED! '+e.name.toUpperCase()+' IS STUNNED',2.4);try{if(typeof dnAdd=='function')dnAdd(e,d)}catch(er){}if(e.hp<=0)kill(e)}else{e.hp=0;kill(e)}}
 /* rubble: three heaps to hide behind, off the pillars and the doorways */
 /* the same heaps on every co-op screen */const rr_=mul((A.slabs.indexOf(s)*977+fl*131+7)>>>0),spots=[];for(let k=0;k<30&&spots.length<3;k++){const x=Math.floor(s.x0+.5+rr_()*(s.x1-s.x0-1)),y=Math.floor(s.y0+.5+rr_()*(s.y1-s.y0-1)),c=y*N+x;if(g[c]||blk[c]||spots.some(q=>Math.abs(q[0]-x)+Math.abs(q[1]-y)<3))continue;if(!arCli()&&!(typeof DM!='undefined'&&DM)&&Math.hypot(x+.5-P.x,y+.5-P.y)<1.2||Math.abs(x-19)<2&&(y<7||y>30))continue;spots.push([x,y])}
 for(const[x,y]of spots){PRP.push({x:x+.5,y:y+.5,t:PS[0],s:.6,fl:0,fb:0,br:false,m:7000+((x*7+y)%3),yaw:rr_()*6.28,h:.55,pr:.42,arr:1});blk[y*N+x]=1}}
/* ---------- the lord dies ---------- */
function arBossDead(e){ARB.done=1;const k=ARB.k;OWHZ=[];OWBA=null;if(!arCli()){E=E.filter(q=>!q.owsum||q.dead);for(const q of E)if(q.owsum&&!q.dead){q.hp=0;kill(q)}}
 snd(130,.6,'triangle',.1,300);setTimeout(()=>snd(196,.8,'triangle',.1,300),250);setTimeout(()=>snd(262,1,'triangle',.1,300),500);arBan(OWBK[k].nm+' is dead','Its prize is yours',4);
 const w=owBossLoot(k,fl);setTimeout(()=>{if(state!='play'||!w)return;ARLIVE=typeof CO=='function'&&CO()?1:0;choose(OWBK[k].nm+' falls','Its prize, made for no one else:',[{n:w.name,t:wtag(w),d:wdesc(w)+(w.gs?' A greatsword: slow, huge, every third swing spins.':''),w},{n:'Keep your '+(Wp&&Wp.name?Wp.name:'weapon'),d:'Leave the prize where it lies.'}],i=>{state='play';ARLIVE=0;if(i===0){Wp=w;W2=null;P.ammo=MG();P.reload=0;snd(523,.12,'triangle',.08,0)}})},1700)}
/* ---------- drawing ---------- */
let ARMS=null,ARCAP=null;
function arMeshes(){if(ARMS)return ARMS;const M=[];{for(let k=0;k<3;k++){const F=[];const B=(...a)=>F.push(...vmBox(...a));const c=[AR_SLAB[0]-k*6,AR_SLAB[1]-k*5,AR_SLAB[2]-k*4];
  B(0,.17,0,.9,.34,.7,c,{ry:.3});B(.15,.42,.05,.55,.26,.5,owBC(c,1.08),{ry:-.4,rx:.12});B(-.3,.1,.25,.4,.2,.35,owBC(c,.9),{ry:.9});if(k==1)B(.2,.25,-.25,.9,.08,.14,AR_BEAM,{ry:.6,rz:.25});M.push(F)}}return ARMS=M}
const ARSC={};
function arSlabMesh(s,broken){const w=s.x1-s.x0,h=s.y1-s.y0,key=w+'x'+h+(broken?'b':'');if(ARSC[key])return ARSC[key];const F=[],B=(...a)=>F.push(...vmBox(...a));
 if(!broken){B(0,.2,0,w,.32,h,AR_SLAB);/* the heavy beams along its edges, lying on the pillars' capitals: together the slabs' beams make the grid you see from below */for(const sz of[-1,1]){B(0,-.14,sz*(h/2-.17),w,.34,.34,AR_BEAM);B(sz*(w/2-.17),-.14,0,.34,.34,h,AR_BEAM)}/* a lighter cross-beam */B(0,-.06,0,w-.4,.18,.24,owBC(AR_BEAM,1.1));B(0,.4,-h/2+.1,w,.08,.2,owBC(AR_SLAB,.85));B(0,.4,h/2-.1,w,.08,.2,owBC(AR_SLAB,.85))}
 else{/* the slab in pieces on the floor */const r=mul(w*31+h*7);for(let i=0;i<7;i++){const x=(r()-.5)*(w-1.4),z=(r()-.5)*(h-1.4),sw=1+r()*1.8,sd=1+r()*1.6;B(x,.12,z,sw,.24,sd,owBC(AR_SLAB,.85+r()*.25),{ry:r()*3,rx:(r()-.5)*.25,rz:(r()-.5)*.25})}for(let i=0;i<3;i++)B((r()-.5)*(w-2),.15,(r()-.5)*(h-2),w*.45,.16,.24,AR_BEAM,{ry:r()*3,rz:(r()-.5)*.3})}
 return ARSC[key]=F}
function arWarnMesh(s,u){const w=s.x1-s.x0,h=s.y1-s.y0,a=.25+.25*Math.abs(Math.sin(u*9)),F=[],q=(x0,z0,x1,z1,c,al)=>F.push({p:[[x0,.04,z0],[x1,.04,z0],[x1,.04,z1],[x0,.04,z1]],n:[0,1,0],c,e:1,bl:al});
 q(-w/2+.1,-h/2+.1,w/2-.1,h/2-.1,[255,60,40],a*.6);const t=.18;q(-w/2,-h/2,w/2,-h/2+t,[255,90,60],.85);q(-w/2,h/2-t,w/2,h/2,[255,90,60],.85);q(-w/2,-h/2,-w/2+t,h/2,[255,90,60],.85);q(w/2-t,-h/2,w/2,h/2,[255,90,60],.85);return F}
function arList(L){const A=ARN;if(!A)return;
 for(const s of A.slabs){const cx=(s.x0+s.x1)/2,cy=(s.y0+s.y1)/2;
  if(s.st=='down'){L.push({q:12,cr:{x:cx,y:cy,z:0,s:1,yaw:0,mesh:arSlabMesh(s,1),life:99,flash:0},x:cx,y:cy});continue}
  const z=WHT-s.z+(s.st=='warn'?s.sh:0);L.push({q:12,cr:{x:cx+(s.st=='warn'?s.sh*.6:0),y:cy,z,s:1,yaw:0,mesh:arSlabMesh(s,0),life:99,flash:0},x:cx,y:cy});
  if(s.st=='warn'||s.st=='fall')L.push({q:12,cr:{x:cx,y:cy,z:0,s:1,yaw:0,mesh:arWarnMesh(s,A.t),life:99,flash:0},x:cx,y:cy})}
 /* a stone capital on each standing pillar, under where the beams cross */
 for(const p of A.pil){if(p.dead)continue;if(!ARCAP)ARCAP=(()=>{const F=[],B=(...a)=>F.push(...vmBox(...a));B(0,-.12,0,1.5,.24,1.5,owBC(AR_SLAB,1.12));B(0,-.32,0,1.2,.18,1.2,owBC(AR_SLAB,1));B(0,-.48,0,1.02,.16,1.02,owBC(AR_SLAB,.9));return F})();L.push({q:12,cr:{x:p.x,y:p.y,z:WHT,s:1,yaw:0,mesh:ARCAP,life:99,flash:0},x:p.x,y:p.y})}
 if(ARB&&!ARB.done){const e=ARB.e;if(!e.dead&&!e.hid){const q=Math.floor(T*12),key=e.owm+'|'+e.st+'|'+q+'|'+(e.flash>0?1:0)+'|'+(e.ph2?1:0)+'|'+Math.round((e.anim||0)*12)+'|'+Math.round((e.rise||0)*10)+'|'+Math.round((e.tongue||0)*4);
  if(!e.mc||e.mc.k!==key)e.mc={k:key,m:owBossMesh(e)};L.push({q:12,cr:{x:e.x,y:e.y,z:e.z||0,s:1,yaw:Math.PI/2-e.fa,mesh:e.mc.m,life:99,flash:0},x:e.x,y:e.y})}
  for(const h of OWHZ){if(h.k=='tongue')continue;const m=owHzMesh(h);if(!m.length)continue;L.push({q:12,cr:{x:h.x,y:h.y,z:h.k=='rock'?Math.min(h.zc||0,WHT-.4):0,s:1,yaw:0,mesh:m,life:99,flash:0},x:h.x,y:h.y})}}}
function arHud(){const A=ARN;if(!A||state!='play'&&state!='pre')return;const c=ctx;c.save();c.setTransform(U,0,0,U,0,0);c.textAlign='center';c.textBaseline='alphabetic';const tx=(t,x,y,col)=>{c.fillStyle='#000';c.fillText(t,x+1,y+1);c.fillStyle=col;c.fillText(t,x,y)};
 if(A.ban.t>0){const d=A.ban.d||3.6,a=Math.min(1,A.ban.t*1.4,(d-A.ban.t)*3+.2);c.globalAlpha=Math.max(0,Math.min(1,a));c.font='bold 16px "DotGothic16",monospace';tx(A.ban.nm.toUpperCase(),LW/2,LH*.22,'#ffe9b0');c.font='8px "DotGothic16",monospace';tx(A.ban.sub,LW/2,LH*.22+11,'#e8d8c0');c.globalAlpha=1}
 if(A.msgT>0&&A.msg){c.globalAlpha=Math.min(1,A.msgT*1.2);c.font='bold 11px "DotGothic16",monospace';tx(A.msg,LW/2,LH*.4,'#ffd24a');c.globalAlpha=1}c.restore()}
/* ---------- hooks ---------- */
addEventListener('load',()=>{
 {const _sf=startFloor;startFloor=function(...a){ARN=null;ARLIVE=0;if(ARB){OWBA=null;OWHZ=[];ARB=null}return _sf(...a)}}
 {const _u=update;update=function(dt){_u(dt);try{arStep(dt)}catch(er){console.error(er)}}}
 {const _b=buildL;buildL=function(){const L=_b();try{if(ARN)arList(L)}catch(er){console.error(er)}return L}}
 {const _r=render;render=function(...a){const r=_r(...a);try{if(ARN)arHud()}catch(er){}return r}}
 /* the boss's own shots, and every other monster's, chip the pillars and walls they hit */
 if(typeof swBul=='function'){const _sb=swBul;swBul=function(b,dt){const r=_sb(b,dt);if(r&&ARN&&VX)try{vxCarve(b.x,b.y,b.z!==undefined?b.z+.15:.7,b.dmg>25?.3:.2,1)}catch(er){}return r}}});
/* testing: swap the hall's boss for a given one ('classic' or a lord's key) */
function arForce(k){if(!ARN)return;E=E.filter(e=>!e.boss);if(ARB){OWBA=null;OWHZ=[];ARB=null}const sv=R;R=()=>k=='classic'?.1:.5+(OWBKS.indexOf(k)+.5)/6*.5;try{arBoss()}finally{R=sv}ARN.ban2=null}
/* explosions bite a little less deep into the hall's slender pillars, so the room keeps its cover a while */
addEventListener('load',()=>{const _vb=vxBlast;vxBlast=function(x,y,r,z){return _vb(x,y,ARN?r*.72:r,z)}});
/* only the pillars are voxels in the hall: its outer walls stay solid (there is nothing behind them) and draw as plain walls, which keeps the tall room cheap */
addEventListener('load',()=>{const _vi=vxInit;vxInit=function(){_vi();try{if(!ARN||!VX||VX.n!==N)return;const keep=new Set();for(const p of ARN.pil)for(const c of p.cells)keep.add(c);for(let i=0;i<N*N;i++)if(VX.ctp[i]==2&&!keep.has(i)){VX.ctp[i]=1;VX.cnt[i]=0};arShape()}catch(e){console.error(e)}}});
