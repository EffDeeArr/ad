/* ===== Open World 0.9.379: life in town, shops you browse with your eyes, saving, one life =====
   - Shops: what is for sale sits on the counters as models (guns, armor, bandages, tonics, food, drink, furniture). Walk up, [use] buys it.
     Keepers still talk: the gunsmith buys your old guns.
   - Townsfolk walk the streets; deputies patrol; armed folk shoot monsters that come into town; the rest run from them.
   - Cause trouble (hurt or kill townsfolk, fire in the street) and the deputies warn you, then ban you: banned means no service and deputies shoot on sight.
   - New people: deputies, preachers, doctors, drunks, peddlers with a cart, prospectors.
   - Save from the pause menu (or F5). One life: you start with 200 health, and when you die that world is gone. */
const OWDK={smith:'g',armor:'a',store:'s',furn:'f',food:'food'};
const OWMESHC=new WeakMap();
/* ---------------- the counters ---------------- */
function owDisp(T){if(T.disp)return T.disp;const L=[];
 for(const b of T.b){if(!b.C||!b.XY)continue;const ix0=b.u0+1,ix1=b.u1-1,bk=b.D-1,ua=b.sd=='n'||b.sd=='s'?0:Math.PI/2;
  let kind=OWDK[b.k],cells=[],h=.5;if(b.k=='saloon'&&T.b.some(o=>o.k=='hotel'))kind='bar';
  if(!kind)continue;
  if(kind=='food'){for(let u=ix0+2;u<=ix1;u++)cells.push([u,bk-1])}else if(kind=='bar'){for(let k=0;k<3;k++)cells.push([ix1-1,bk-k])}else for(let u=ix0+2;u<=ix1;u++)cells.push([u,3]);
  if(kind=='bar')h=.52;
  cells.forEach(([u,v],i)=>{const c=b.C(u,v);L.push({T,b,kind,i,n:cells.length,x:c.x,y:c.y,h,yaw:kind=='bar'?ua+Math.PI/2:ua})})}
 /* the peddler's cart */
 const pd=owPedd(T);if(pd)for(let i=0;i<3;i++){const ca=pd.ca,dx=Math.cos(ca),dy=Math.sin(ca),o=(i-1)*.42;L.push({T,kind:'p',i,n:3,x:pd.cx+dx*o,y:pd.cy+dy*o,h:.62,yaw:Math.PI/2-ca,pk:1})}
 return T.disp=L}
function owPedd(T){if(T.pedd!==undefined)return T.pedd;const w=owTownWalk(T),r=mul((OWG.sd^(T.id*5113+7))>>>0);if(!w.length||(!T.city&&r()<.35)){T.pedd=null;return null}
 for(let t=0;t<40;t++){const c=w[Math.floor(r()*w.length)],ca=r()*6.2832,cx=c[0]+.5+Math.cos(ca+1.57)*1.1,cy=c[1]+.5+Math.sin(ca+1.57)*1.1;let ok=1;for(let k=-2;k<=2;k++){const x=(cx+Math.cos(ca)*k*.5)|0,y=(cy+Math.sin(ca)*k*.5)|0,i=y*OWWS+x;if(OWG.g[i]||OWG.blk[i]||OWG.CMASK[i])ok=0}if(!ok)continue;return T.pedd={x:c[0]+.5,y:c[1]+.5,cx,cy,ca}}
 T.pedd=null;return null}
function owSlotItem(s){const T=s.T,lv=owLvl(T.x,T.y)+1;
 if(s.kind=='g')return owStock(T,'g',s.n,()=>owGenW(lv+Math.floor(Math.random()*3)-1))[s.i]||null;
 if(s.kind=='a')return owStock(T,'a',s.n,()=>owGenA(lv))[s.i]||null;
 if(s.kind=='s'){let q=0;const pat=['band','tonic','bread','band5','jerky','tonic','band'];return owStock(T,'s',s.n,()=>({k:pat[q++%pat.length]}))[s.i]||null}
 if(s.kind=='f')return owStock(T,'f',s.n,()=>({f:OWFURN[Math.floor(Math.random()*OWFURN.length)].k}))[s.i]||null;
 if(s.kind=='p'){let q=0;return owStock(T,'p',3,()=>{const k=q++;return k==0?{w:owGenW(lv+2),pd:1}:k==1?{a:owGenA(lv+2),pd:1}:{k:'tonic',pd:1}})[s.i]||null}
 if(s.kind=='food'||s.kind=='bar'){const m=OWMENU[s.kind];return{fd:m[s.i%m.length]}}return null}
const owIW=it=>it&&(it.w||(it.dmg!==undefined&&it.k?it:null)),owIA=it=>it&&(it.a||(it.slot?it:null));
function owItemInfo(it,s){const w=owIW(it),a=owIA(it),mul_=s.kind=='p'?1.25:1;
 if(w)return{nm:owWName(w),p:Math.round((w.price||50)*mul_),t2:Math.round(w.dmg)+(w.pel>1?'x'+w.pel:'')+' damage  '+w.rate.toFixed(1)+(w.m?' swings':' shots')+'/s'};
 if(a)return{nm:a.nm,p:Math.round(a.price*mul_),t2:OWSLN[a.slot]+' armor  -'+Math.round(a.def*100)+'% damage taken'};
 if(it.k=='band')return{nm:'Bandages',p:8,t2:'Heals 50 (in your inventory)'};if(it.k=='band5')return{nm:'Five bandages',p:35,t2:'Heals 50 each'};
 if(it.k=='tonic')return{nm:'A tonic',p:Math.round(90*mul_),t2:'Pick one of three upgrades'};
 if(it.k=='bread'||it.k=='jerky'||it.fd){const f=OWFOOD.find(q=>q.k==(it.fd||it.k));return{nm:f.nm,p:f.p,t2:'Heals '+f.h+'  (B to eat)'}}
 if(it.f){const F=OWFURN.find(q=>q.k==it.f);return{nm:F.nm,p:F.p,t2:OW.house?'Furniture for your house':'You need a house for this'}}return{nm:'?',p:0,t2:''}}
/* the models on the counter */
function owItemMesh(it,s){let M=OWMESHC.get(it);if(M)return M;const B=(...a)=>vmBox(...a),C=(...a)=>vmCyl(...a),F=[];let sc=1;const w=owIW(it),a=owIA(it);
 if(w){const SK=[[150,116,96],[110,84,70]],src=vmBuild(Object.assign({},w,{m:w.m})).F.filter(f=>f.p&&f.p.length>2&&!(f.c&&(f.c===VM_SL||SK.some(k=>k[0]==f.c[0]&&k[1]==f.c[1]&&k[2]==f.c[2]))));
  let mn=[1e9,1e9,1e9],mx=[-1e9,-1e9,-1e9];for(const f of src)for(const p of f.p)for(let k=0;k<3;k++){mn[k]=Math.min(mn[k],p[k]);mx[k]=Math.max(mx[k],p[k])}
  const len=Math.max(mx[0]-mn[0],mx[1]-mn[1],mx[2]-mn[2])||1,k=(w.gs?.95:w.m?.75:.6)/len,cx=(mn[0]+mx[0])/2,cz=(mn[2]+mx[2])/2;
  for(const f of src){const g=Object.assign({},f);g.p=f.p.map(p=>[(p[1]-(mn[1]+mx[1])/2)*k,(p[0]-mn[0])*k,(p[2]-cz)*k]);g.n=[f.n[1],f.n[0],f.n[2]];g.vs=undefined;g.vb=undefined;F.push(g)}
  /* lying on its side: the old "up" is now sideways; lift it so it rests on the counter */let lo=1e9;for(const f of F)for(const p of f.p)lo=Math.min(lo,p[1]);for(const f of F)f.p=f.p.map(p=>[p[0],p[1]-lo,p[2]]);
}
 else if(a){const TC=[[132,86,52],[156,124,84],[96,66,44],[118,120,130],[196,202,214],[224,186,80]][a.tier|0]||[150,150,150],D=owBC(TC,.7);
  if(a.slot=='head'){F.push(...C(0,0,0,.24,.025,D,{ax:'y',n:12}),...C(0,.025,0,.14,.14,TC,{ax:'y',n:10,r2:.12}),...C(0,.06,0,.145,.025,D,{ax:'y',n:10}))}
  else if(a.slot=='body'){F.push(...B(0,.02,0,.24,.04,.24,[80,60,40]),...B(0,.25,0,.04,.45,.04,[80,60,40]),...B(0,.5,0,.4,.42,.2,TC),...B(0,.5,.11,.06,.38,.02,D));for(const sx of[-1,1])F.push(...B(sx*.24,.66,0,.12,.1,.22,D))}
  else if(a.slot=='legs'){for(const sx of[-1,1])F.push(...B(sx*.09,.06,0,.14,.12,.5,TC,{ry:sx*.08}));F.push(...B(0,.06,-.22,.34,.12,.1,D))}
  else{for(const sx of[-1,1])F.push(...B(sx*.08,.09,0,.12,.18,.12,TC),...B(sx*.08,.03,.09,.12,.06,.16,D))}}
 else if(it.k=='band'||it.k=='band5'){const n=it.k=='band5'?3:1;for(let i=0;i<n;i++)F.push(...C((i%2)*.1-.05,i*.08*(i>1?1:0),(i==1?.1:0),.06,.09,[240,236,226],{ax:'y',n:8}),...C((i%2)*.1-.05,i*.08*(i>1?1:0)+.04,(i==1?.1:0),.061,.012,[220,60,60],{ax:'y',n:8}))}
 else if(it.k=='tonic'){const L=[[120,240,160],[240,120,220],[120,180,255]][(s.T.id+s.i)%3];F.push(...C(0,0,0,.06,.16,[220,230,236],{ax:'y',n:8}),...C(0,.01,0,.052,.12,L,{ax:'y',n:8,e:1}),...C(0,.16,0,.022,.08,[220,230,236],{ax:'y',n:6}),...C(0,.24,0,.026,.03,[140,100,60],{ax:'y',n:6}))}
 else if(it.fd||it.k=='bread'||it.k=='jerky'){const k=it.fd||it.k,PL=[236,232,224];
  if(k=='coffee')F.push(...C(0,0,0,.055,.1,[60,50,46],{ax:'y',n:8}),...C(0,.1,0,.05,.005,[60,36,20],{ax:'y',n:8}));
  else if(k=='bread')F.push(...B(0,.05,0,.14,.1,.24,[200,150,80]),...B(0,.1,0,.12,.03,.22,[170,110,50]));
  else if(k=='jerky')for(let i=0;i<3;i++)F.push(...B(-.05+i*.05,.01,0,.035,.015,.2,[120,60,40],{ry:i*.3}));
  else if(k=='beer')F.push(...C(0,0,0,.06,.15,[230,180,60],{ax:'y',n:8}),...C(0,.15,0,.062,.035,[250,248,236],{ax:'y',n:8}),...B(.08,.08,0,.03,.08,.02,[230,180,60]));
  else if(k=='whiskey')F.push(...C(0,0,0,.06,.18,[170,100,40],{ax:'y',n:8}),...C(0,.18,0,.022,.08,[170,100,40],{ax:'y',n:6}));
  else{F.push(...C(0,0,0,.16,.02,PL,{ax:'y',n:12}));if(k=='stew')F.push(...C(0,.02,0,.1,.06,[120,80,50],{ax:'y',n:10}),...C(0,.08,0,.09,.01,[190,110,50],{ax:'y',n:10}));else if(k=='pie')F.push(...C(0,.02,0,.13,.05,[220,170,90],{ax:'y',n:12}));else F.push(...B(-.03,.04,0,.14,.04,.1,[120,60,40]),...B(.08,.03,.04,.06,.02,.06,[160,90,50]))}}
 else if(it.f){const Fu=OWFURN.find(q=>q.k==it.f);const mm=Fu&&propMeshOf(Fu.m);if(mm){sc=.32;F.push(...mm)}}
 M={F,sc};OWMESHC.set(it,M);return M}
/* buying off the counter */
function owBuy(s){const T=s.T,it=owSlotItem(s);if(!it)return;if(owBanned(T)){owMsg('"WE DON\'T SERVE YOUR KIND HERE."',2.6);snd(160,.2,'square',.06,-60);return}
 const inf=owItemInfo(it,s);if((P.money|0)<inf.p){owMsg('"COME BACK WITH THE MONEY."  ($'+inf.p+')',2.4);snd(160,.2,'square',.06,-60);return}
 const w=owIW(it),a=owIA(it),take=()=>{if(s.kind=='food'||s.kind=='bar')return;const st=OW.shop[{g:'g',a:'a',s:'s',f:'f',p:'p'}[s.kind]+T.id];if(st&&st.items)st.items[s.i]=null};
 if(w){if(OW.inv.w.length>=8){owMsg('YOU CAN\'T CARRY MORE WEAPONS (8)',2.6);return}P.money-=inf.p;take();owAddW(w);snd(520,.12,'triangle',.08,300);return}
 if(a){P.money-=inf.p;take();const I=OW.inv;I.arm.push(a);I.eq[a.slot]=I.arm.length-1;owMsg('WEARING '+a.nm.toUpperCase(),2.6);snd(520,.12,'triangle',.08,300);return}
 P.money-=inf.p;
 if(it.k=='band'){OW.inv.band++;owMsg('BOUGHT BANDAGES',2);snd(700,.15,'sine',.06,300);return}if(it.k=='band5'){OW.inv.band+=5;owMsg('BOUGHT FIVE BANDAGES',2);snd(700,.15,'sine',.06,300);return}
 if(it.k=='tonic'){take();const sv=R;R=mul((Math.random()*1e9)|0);const ps=rareSlip(sampleRew(POW.filter(powOk),3+(P.pw.opt|0)).map(rollP));R=sv;keys={};mdown=0;choose('A tonic','Pick one.',ps,j=>{if(j>=0)give(ps[j]);else P.money+=inf.p;state='play'},'Take none');return}
 if(it.f){take();OW.inv.furn[it.f]=(OW.inv.furn[it.f]||0)+1;owMsg('BOUGHT: '+inf.nm.toUpperCase(),2.4);snd(520,.12,'triangle',.08,300);return}
 const fk=it.fd||it.k,Fd=OW.inv.food||(OW.inv.food={});Fd[fk]=(Fd[fk]||0)+1;if(s.kind=='s')take();owMsg('BOUGHT: '+inf.nm.toUpperCase()+'  (B TO EAT)',2.4);snd(700,.12,'sine',.06,200)}
/* ---------------- the townsfolk ---------------- */
function owTownWalk(T){if(T.walk)return T.walk;const L=[],G=OWG;for(let y=T.y0-2;y<=T.y1+2;y++)for(let x=T.x0-2;x<=T.x1+2;x++){const i=y*OWWS+x;if(G.g[i]||G.blk[i]||G.CMASK[i])continue;let ok=1;for(const d of[1,-1,OWWS,-OWWS])if(G.g[i+d]||G.blk[i+d])ok=0;if(ok)L.push([x,y])}return T.walk=L}
const OWNT={guard:'Deputy',preach:'Preacher',doctor:'Doctor',drunk:'Drunk',pedd:'Peddler',prosp:'Prospector'};
Object.assign(OWSVT,{guard:'TALK TO THE DEPUTY',preach:'TALK TO THE PREACHER',doctor:'SEE THE DOCTOR',drunk:'TALK TO THE DRUNK',pedd:'TALK TO THE PEDDLER',prosp:'TALK TO THE PROSPECTOR'});
{const _tp=owTownPeople;owTownPeople=function(T,add){add=add||(e=>E.push(e));const pend=[];_tp(T,e=>{pend.push(e);add(e)});
 for(const e of pend){e.owr=e.ownpc?'npc':e.owsvc?'keep':'folk';e.hx=e.x;e.hy=e.y;e.owg=e.ownpc&&/sheriff|marshal|prospector/i.test((OWG.towns[T.id].npc[e.ownpc.i]||{}).role||'')?1:e.owsvc=='guns'||e.owsvc=='store'||e.owsvc=='armor'?1:0;if(e.owr=='folk'&&Math.random()<.25)e.owg=1}
 if(E.concat(OWB.pend||[]).some(e=>e.owt==T.id&&e.owx&&!e.dead))return;
 const r=mul((OWG.sd^(T.id*7919+3))>>>0),w=owTownWalk(T),spot=()=>w.length?w[Math.floor(r()*w.length)]:[T.ends[0][0],T.ends[0][1]],first=OWFIRST,L=[];
 const mk=(x,y,role,o)=>{const svR=R;R=mul((OWG.sd^(T.id*331+L.length*17))>>>0);let e;try{e=westHuman(x,y,Object.assign({pas:1},o))}finally{R=svR}owCalm(e);e.owt=T.id;e.owx=1;e.owr=role;e.owsvc=role;e.hx=x;e.hy=y;e.fa=r()*6.28;e.name=OWNT[role]+(role=='guard'||role=='doctor'||role=='prosp'?' '+first[Math.floor(r()*first.length)]:'');L.push(e);add(e);return e};
 const ng=T.city?3+Math.floor(r()*3):1+Math.floor(r()*3);for(let k=0;k<ng;k++){const c=spot();const e=mk(c[0]+.5,c[1]+.5,'guard',{hat:3,hatc:[54,40,30],cl:[92,82,66],vest:false,gun:r()<.5?'rifle':'pistol'});e.owg=1;e.hp=e.mhp=Math.max(e.hp,160+owLvl(T.x,T.y)*14)}
 const ch=T.b.find(b=>b.k=='chapel');if(ch&&ch.C){const c=ch.C((ch.u0+ch.u1)>>1,Math.max(2,ch.D-2));mk(c.x,c.y,'preach',{hat:102,hatc:[30,28,30],cl:[36,34,40],pn:[30,30,34],vest:false,gun:'pistol'})}
 const dc=T.b.find(b=>b.k=='doctor');if(dc&&dc.C){const c=dc.C(dc.u0+2,(dc.D>>1)+1);mk(c.x,c.y,'doctor',{hat:0,cl:[236,236,230],pn:[60,60,70],vest:false,gun:'pistol'})}else if(T.city||r()<.5){const c=spot();mk(c[0]+.5,c[1]+.5,'doctor',{hat:3,hatc:[40,40,40],cl:[236,236,230],pn:[60,60,70],vest:false,gun:'pistol'})}
 const sl=T.b.find(b=>b.k=='saloon');if(sl&&sl.doors[0]){const d=sl.doors[0];mk(d[0]+sl.out[0]*2.2,d[1]+sl.out[1]*2.2,'drunk',{hat:pk([0,3]),cl:[150,70,60],gun:'pistol'})}
 const pd=owPedd(T);if(pd)mk(pd.x,pd.y,'pedd',{hat:3,hatc:[120,90,50],cl:[110,70,120],gun:'shotgun'}).fa=pd.ca+1.57;
 if(r()<.7){const c=spot();mk(c[0]+.5,c[1]+.5,'prosp',{hat:3,hatc:[110,86,60],cl:[130,100,70],gun:'rifle'}).owg=1}}}
const owTwn=e=>OWG&&OWG.towns[e.owt];
function owThreat(e,R_){let best=null,bd=R_*R_;for(const m of E){if(m.dead||m.owc||m.pac||!(m.hp>0)||m.tur)continue;const d=(m.x-e.x)**2+(m.y-e.y)**2;if(d<bd){bd=d;best=m}}return best}
function owNpcFire(e,tx,ty,tz){const a=Math.atan2(ty-e.y,tx-e.x);e.fa=a;e.fz=T;snd(e.gun=='shotgun'?200:e.gun=='rifle'?340:420,.08,'square',.05,-120);try{ltPush(e.x+Math.cos(a)*.5,e.y+Math.sin(a)*.5,(e.z||0)+.75,3,[1,.78,.4],.08,1.4)}catch(er){}}
function owTownAI(e,dt){const Tn=owTwn(e);e.z=owVz(e.x,e.y);if(!Tn||!OWA||OWA.k!='world'){e.af=0;return}
 e.tk=(e.tk||0)-dt;if(e.tk<=0){e.tk=.3;e.th=owThreat(e,e.owr=='guard'?14:10);const ban=owBanned(Tn),pin=P.x>Tn.x0-6&&P.x<Tn.x1+6&&P.y>Tn.y0-6&&P.y<Tn.y1+6;e.hp_=ban&&pin&&!(P.deadT>0)&&(e.owr=='guard'||e.owr=='npc'&&e.owg)}
 e.fcd=(e.fcd||0)-dt;let mv=0,tx=null,ty=null,sp=1.05;
 const shooter=e.owg||e.owr=='guard';
 if(e.hp_&&e.owr=='guard'){/* banned: the law comes for you */const d=Math.hypot(P.x-e.x,P.y-e.y);e.fa=Math.atan2(P.y-e.y,P.x-e.x);if(d>7){tx=P.x;ty=P.y;sp=2}
  if(e.fcd<=0&&d<16){e.fcd=.9+Math.random()*.5;owNpcFire(e,P.x,P.y);if(Math.random()<.62)hurt(8+owLvl(Tn.x,Tn.y)*1.5)}}
 else if(e.th){const m=e.th,d=Math.hypot(m.x-e.x,m.y-e.y);
  if(shooter){e.fa=Math.atan2(m.y-e.y,m.x-e.x);if(e.owr=='guard'&&d>6){tx=m.x;ty=m.y;sp=2.1}if(e.fcd<=0){e.fcd=e.owr=='guard'?.7+Math.random()*.3:1+Math.random()*.6;owNpcFire(e,m.x,m.y);const dm=(e.owr=='guard'?22:14)+owLvl(Tn.x,Tn.y)*2.5;m.hp-=dm;m.flash=.08;m.aggro=1;try{burst(m,S.blood,3)}catch(er){}if(m.hp<=0)try{kill(m)}catch(er){}}}
  else if(e.owr!='keep'&&d<8){/* run away from it */tx=e.x-(m.x-e.x)/d*4;ty=e.y-(m.y-e.y)/d*4;sp=2.4}}
 else{/* going about their day */const R0=e.owr=='folk'||e.owr=='guard'?99:e.owr=='drunk'?4:e.owr=='prosp'?12:e.owr=='npc'?2.5:0;
  if(R0>0){if(e.wait>0){e.wait-=dt}else{if(!e.wt){const W=owTownWalk(Tn);if(W.length){for(let t=0;t<8;t++){const c=W[Math.floor(Math.random()*W.length)];if(Math.hypot(c[0]+.5-e.hx,c[1]+.5-e.hy)<=R0){e.wt=[c[0]+.5,c[1]+.5];break}}}if(!e.wt)e.wait=2}
    if(e.wt){tx=e.wt[0];ty=e.wt[1];sp=e.owr=='drunk'?.7:e.owr=='guard'?1.25:1.05;if(Math.hypot(tx-e.x,ty-e.y)<.4){e.wt=null;e.wait=2+Math.random()*6}}}}
  else if(e.owr=='npc'||e.owr=='keep'||e.owr=='pedd'||e.owr=='preach'||e.owr=='doctor'){/* they turn to you when you come close */}
  const dp=Math.hypot(P.x-e.x,P.y-e.y);if(dp<2.6&&!tx){let da=Math.atan2(P.y-e.y,P.x-e.x)-e.fa;while(da>Math.PI)da-=6.2832;while(da<-Math.PI)da+=6.2832;e.fa+=da*Math.min(1,dt*3)}}
 if(tx!==null){const dx=tx-e.x,dy=ty-e.y,d=Math.hypot(dx,dy);if(d>.05){let ux=dx/d,uy=dy/d;if(e.owr=='drunk'){const wb=Math.sin(T*2.3+e.hx)*.8;const c=Math.cos(wb),s_=Math.sin(wb);[ux,uy]=[ux*c-uy*s_,ux*s_+uy*c]}
   const st=Math.min(d,sp*dt),nx=e.x+ux*st,ny=e.y+uy*st,i=(ny|0)*OWWS+(nx|0),inside=OWG.CMASK[(e.y|0)*OWWS+(e.x|0)];
   if(!OWG.g[i]&&!OWG.blk[i]&&(inside||!OWG.CMASK[i])&&Math.hypot(nx-P.x,ny-P.y)>.55){e.x=nx;e.y=ny;mv=st;if(!e.th&&!e.hp_){let da=Math.atan2(uy,ux)-e.fa;while(da>Math.PI)da-=6.2832;while(da<-Math.PI)da+=6.2832;e.fa+=da*Math.min(1,dt*6)}}else{e.wt=null;e.wait=.5+Math.random()}}}
 if(mv>.0005){e.ap=(e.ap||0)+mv*4.5;e.af=(e.ap|0)%4}else e.af=0}
/* ---------------- trouble and bans ---------------- */
function owBanned(T){return !!(OW&&OW.bans&&OW.bans[T.id]>OW.days)}
function owRuckus(T,amt,why){if(!OW||!T)return;const H=OW.heat||(OW.heat={});if(owBanned(T))return;const h0=H[T.id]||0,h=H[T.id]=h0+amt;
 if(h>=4){OW.bans=OW.bans||{};OW.bans[T.id]=OW.days+3;H[T.id]=0;OWA.ban={t:4,nm:'Banned from '+T.nm,sub:'Deputies shoot on sight. 3 days, or pay a fine elsewhere'};snd(110,.6,'sawtooth',.1,-30);owSave()}
 else if(h>=1.6&&h0<1.6){owMsg('A DEPUTY SHOUTS: "THAT\'S YOUR LAST WARNING!"',3.4);snd(300,.3,'square',.06,-80)}
 else if(h>=.35&&h0<.35&&why)owMsg(why,2.8)}
function owHitNpc(e,a){if(!OW||!OWA||OWA.k!='world')return;const T=owTwn(e);if(!T||e.dead)return;owRuckus(T,.4+Math.min(1,a/90),'"HEY! WATCH IT!"');if(e.owr!='guard'&&!e.owg){e.wt=[e.x+(e.x-P.x)*2,e.y+(e.y-P.y)*2];e.wait=0}}
/* ---------------- talking to the new folk ---------------- */
const OWDRUNK=['"Hic. Saw a tree get up and walk once. Swear on my mother."','"The sand moves out east. Moves like it\'s breathing."','"Don\'t shake no rattles in the swamp, friend. Hic."','"I had a horse. Nice horse. Where\'d I put the horse?"','"Scarecrows don\'t blink. That one blinked."','"Buy me a drink and I\'ll tell you... no, I forgot."','"They say the Blight was a town once. Big town. Hic."'];
{const _sv=owService;owService=function(e){const T=OWG.towns[e.owt];keys={};mdown=0;
 if(owBanned(T)&&e.owsvc!='drunk'){owMsg(e.owsvc=='guard'?'"YOU\'VE GOT SOME NERVE."':'"WE DON\'T SERVE YOUR KIND HERE."',2.6);snd(160,.2,'square',.06,-60);return}
 const S=e.owsvc,done=()=>{state='play'};snd(620,.12,'triangle',.06,200);
 if(S=='guard'){const H=(OW.heat||{})[T.id]||0,bans=Object.keys(OW.bans||{}).filter(k=>OW.bans[k]>OW.days).map(k=>OWG.towns[+k]),fine=60+bans.length*60;
  const items=[];if(bans.length)items.push({n:'Pay a fine  -  $'+fine,d:'Clears your name in '+bans.map(t=>t.nm).join(', ')+'.'});if(H>.2)items.push({n:'Apologize',d:'They will cool off.'});items.push({n:'Just passing',d:''});
  choose(e.name,bans.length?'"Word travels. You\'re not welcome in '+bans.map(t=>t.nm).join(', ')+'. A fine would fix that."':H>.2?'"Easy there. Keep the peace in '+T.nm+'."':'"Quiet day. Let\'s keep it that way."',items,k=>{state='play';const it=items[k];if(!it)return;if(it.n.startsWith('Pay')){if((P.money|0)<fine){owMsg('"COME BACK WITH THE MONEY."',2.4);return}P.money-=fine;for(const t of bans)delete OW.bans[t.id];owMsg('YOUR NAME IS CLEAR',2.6);owSave()}else if(it.n=='Apologize'){OW.heat[T.id]=0;owMsg('"ALRIGHT. JUST DON\'T DO IT AGAIN."',2.4)}});return}
 if(S=='preach'){const left=(OWG.lairs||[]).filter(L=>!OW.bossDone[L.z]).sort((a,b)=>Math.hypot(a.x-P.x,a.y-P.y)-Math.hypot(b.x-P.x,b.y-P.y));const L=left[0];if(L)OW.lk[L.z]=1;
  choose(e.name,L?'"Bless you, child. Beware: '+owLore(L)+'"':'"Bless you. The land is quiet now. Go in peace."',[{n:'Amen',d:L?'Marked on your map.':''}],done);return}
 if(S=='doctor'){const miss=Math.ceil(P.mhp-P.hp),cost=Math.max(5,Math.round(miss*.3));if(miss<1){choose(e.name,'"Fit as a fiddle. Come back when you\'re bleeding."',[{n:'Thanks',d:''}],done);return}
  choose(e.name,'"Let\'s have a look at you."',[{n:'Patch me up  -  $'+cost,d:'Heals '+miss+'.'},{n:'Not now',d:''}],k=>{state='play';if(k!==0)return;if((P.money|0)<cost){owMsg('"I DON\'T WORK FOR FREE."',2.4);return}P.money-=cost;P.hp=P.mhp;owMsg('PATCHED UP',2);snd(523,.3,'sine',.06,0)});return}
 if(S=='drunk'){choose(e.name,OWDRUNK[Math.floor(Math.random()*OWDRUNK.length)],[{n:'Sure, friend',d:''}],done);return}
 if(S=='pedd'){choose(e.name,'"Rare goods from all over! Have a look at the cart - things you won\'t find in any shop."',[{n:'Thanks',d:'Walk up to the cart to buy.'}],done);return}
 if(S=='prosp'){const cv=(OWG.caves||[]).map((c,i)=>({c,i})).filter(o=>!(OW.ck&&OW.ck[o.i])).sort((a,b)=>Math.hypot(a.c.x-P.x,a.c.y-P.y)-Math.hypot(b.c.x-P.x,b.c.y-P.y))[0];
  if(cv){OW.ck=OW.ck||{};OW.ck[cv.i]=1}choose(e.name,cv?'"There\'s a cave '+owDir(cv.c.x,cv.c.y)+'. '+cv.c.nm+', I call it. Glowing rocks, nasty critters, and a chest nobody\'s opened."':'"I\'ve told you every hole I know."',[{n:'Thanks',d:cv?'Marked on your map.':''}],done);return}
 if(S=='guns'){const ws=OW.inv.w.map((w,i)=>({w,i})).filter(o=>o.i>0);if(!ws.length){choose(e.name,'"Everything for sale is on the counter. Got nothing to sell me?"',[{n:'Not today',d:''}],done);return}
  choose(e.name,'"What\'s for sale is on the counter. Want to sell something?"',ws.map(o=>({n:owWName(o.w)+'  -  $'+Math.round((o.w.price||40)/2),t:wtag(o.w),d:wdesc(o.w),w:o.w})),j=>{state='play';if(j<0)return;const o=ws[j];P.money=Math.min(MAXM(),(P.money|0)+Math.round((o.w.price||40)/2));owDropW(o.i);snd(880,.08,'triangle',.06,200)},'Keep them');return}
 if(S=='store'||S=='armor'||S=='furn'||S=='food'||S=='bar'&&owDisp(T).some(s=>s.kind=='bar')){choose(e.name,'"Have a look - it\'s all on the counter. Pick it up and it\'s yours, once you pay."',[{n:'Alright',d:''}],done);return}
 return _sv(e)}}
{const _tk=owTalk;owTalk=function(e){const T=OWG.towns[e.ownpc.t];if(owBanned(T)){owMsg('"I\'VE GOT NOTHING TO SAY TO YOU."',2.4);return}return _tk(e)}}
/* ---------------- hooks ---------------- */
{const _nr=owNear;owNear=function(){const q=_nr();if(!OWA||OWA.k!='world'||state!='play')return q;const T=owTownAt(P.x,P.y)||OWG.towns.find(t=>P.x>t.x0-4&&P.x<t.x1+4&&P.y>t.y0-4&&P.y<t.y1+4);if(!T)return q;
 let best=null,bd=1.45;for(const s of owDisp(T)){const it=owSlotItem(s);if(!it)continue;const d=Math.hypot(s.x-P.x,s.y-P.y);if(d<bd){const fd=Math.cos(P.a)*(s.x-P.x)+Math.sin(P.a)*(s.y-P.y);if(fd<-.2)continue;bd=d;best=s}}
 if(best&&(!q||!q.e||Math.hypot(q.e.x-P.x,q.e.y-P.y)>Math.min(1,bd))){const inf=owItemInfo(owSlotItem(best),best);return{disp:best,t:'BUY '+inf.nm.toUpperCase()+'  -  $'+inf.p,t2:inf.t2}}return q}}
{const _us=owUse;owUse=function(){const q=owNear();if(q&&q.disp){keys={};mdown=0;owBuy(q.disp);return true}return _us()}}
{const _ls=owList;owList=function(L){_ls(L);if(!OW||!OWA||OWA.k!='world'||!SW||!SW.win)return;
 for(const T of OWG.towns){if(!owTownIn(T,SW.win)||P.x<T.x0-40||P.x>T.x1+40||P.y<T.y0-40||P.y>T.y1+40)continue;const pd=owPedd(T);if(pd)L.push({q:12,cr:{x:pd.cx,y:pd.cy,z:owVz(pd.cx,pd.cy),s:1,yaw:Math.PI/2-pd.ca,mesh:owMeshes()[17],life:99,flash:0},x:pd.cx,y:pd.cy});
  for(const s of owDisp(T)){if((s.x-P.x)**2+(s.y-P.y)**2>900)continue;const it=owSlotItem(s);if(!it)continue;const M=owItemMesh(it,s);if(!M.F.length)continue;L.push({q:12,cr:{x:s.x,y:s.y,z:owVz(s.x,s.y)+s.h,s:M.sc,yaw:s.yaw,mesh:M.F,life:99,flash:0},x:s.x,y:s.y})}}}}
{const _hd=owHud;owHud=function(){_hd();if(!OW||!OWA||state!='play')return;const q=OWA.near;if(q&&q.t2){const c=ctx;c.save();c.textAlign='center';c.font='7px "DotGothic16",monospace';owTxt(c,q.t2,LW/2,LH*.3+10,'#e8d8c0');c.restore()}}}
{const _sp=owStep;owStep=function(dt){_sp(dt);if(!OW||!OWA||state!='play'||OWA.k!='world')return;const H=OW.heat||{};for(const k in H)H[k]=Math.max(0,H[k]-dt*.025);
 const T=owTownAt(P.x,P.y);if(T){if(OWA.btown!==T.id){OWA.btown=T.id;if(owBanned(T))OWA.ban={t:3.4,nm:T.nm,sub:'Banned - deputies shoot on sight'}}
  /* gunfire in the street with nothing to shoot at */const sf=P.sf|0;if(OWA.lsf===undefined)OWA.lsf=sf;if(sf>OWA.lsf){const shots=sf-OWA.lsf;OWA.lsf=sf;if(Wp&&!Wp.m&&!Wp.fist&&!E.some(m=>!m.dead&&!m.owc&&!m.pac&&m.hp>0&&Math.hypot(m.x-P.x,m.y-P.y)<16))owRuckus(T,.07*shots,'"PUT THAT IRON AWAY!"')}}else{OWA.btown=-1;OWA.lsf=P.sf|0}}}
{const _kl=owKill;owKill=function(e){_kl(e);if(e&&e.owc&&OW&&OWA&&OWA.k=='world'){const T=owTwn(e);if(T)owRuckus(T,e.owr=='guard'?4:2.6,'')}}}
/* ---------------- saving, one life, 200 health ---------------- */
function owFoes(){return(OWBA&&!OWBA.e.dead)||E.some(m=>!m.dead&&!m.owc&&!m.pac&&m.hp>0&&m.aggro&&Math.hypot(m.x-P.x,m.y-P.y)<18)}
function owManualSave(quit){if(!OW||!OWA||OWFADE||P.deadT>0)return false;if(owFoes()){owMsg('YOU CAN\'T SAVE WITH ENEMIES ABOUT',2.6);snd(160,.2,'square',.06,-60);return false}owSave();if(!quit){owMsg('GAME SAVED',2);snd(660,.1,'triangle',.06,200)}return true}
{const _sv=owSave;owSave=function(){if(!OW)return;if(OW.ko)return;if(OWA&&OWA.k=='world')OW.spos={x:P.x,y:P.y,a:P.a};else if(OW.wpos)OW.spos=OW.wpos;_sv()}}
addEventListener('keydown',e=>{if(e.code=='F5'&&typeof OW!='undefined'&&OW&&state=='play'){e.preventDefault();owManualSave()}},true);
owDie=function(){if(!OW)return false;if(OW.ko)return true;OW.ko=1;try{localStorage.removeItem(OWSAVE)}catch(er){}P.falling=0;P.dv=0;P.down=0;state='pick';document.exitPointerLock?.();
 const n=Object.keys(OW.bossDone||{}).length,txt='One life, and it is spent. '+(OW.days|0)+' days in the territory, '+(OW.done|0)+' jobs done, '+n+' of 6 lords slain, '+(kills|0)+' kills. This world is gone.';
 setTimeout(()=>{choose('You died',txt,[{n:'A new world',d:'Start over: fists, $40, 200 health.'},{n:'Main menu',d:''}],k=>{OW=null;OWA=null;OWBA=null;if(k===0)owStart();else title()})},900);return true};
{const _st=owStart;owStart=function(){_st()}}
/* ---------------- 0.9.380 dialogue: a box along the bottom of the screen instead of the full-screen card menu ----------------
   The speaker's name and what they say sit at the top of the box, your answers listed under it (number keys, arrows + Enter/E, or the mouse; Esc backs out).
   The world stays on screen behind it. Power picks, the boss prize and the death screen keep their cards. */
let OWDLG=null;
function owDlgCss(){if(document.getElementById('owdlgcss'))return;const st=document.createElement('style');st.id='owdlgcss';st.textContent=`
#owdlg{position:fixed;left:50%;bottom:3.4vh;transform:translateX(-50%) rotate(-.5deg);width:min(940px,90vw);z-index:60;font-family:"DotGothic16",monospace;color:#1a1424;user-select:none;
 background:linear-gradient(158deg,transparent 0 66%,#6b58a03d 66% 100%),linear-gradient(#e9e0cc 0 3px,transparent 3px),#d8ccb4;
 border:2.5px solid #1a1424;border-radius:255px 16px 225px 16px/16px 225px 16px 255px;box-shadow:6px 7px 0 #5e4f86;padding:2.6vmin 3vmin 1.6vmin}
#owdlg::after{content:'';position:absolute;inset:0;border-radius:inherit;pointer-events:none;background:radial-gradient(circle,#6c5c8a 0 .9px,transparent 1.2px) 0 0/5px 5px;-webkit-mask:linear-gradient(135deg,transparent 62%,#000 100%);mask:linear-gradient(135deg,transparent 62%,#000 100%);opacity:.45}
#owdlg .nm{position:absolute;left:2.4vmin;top:-2.1vmin;display:inline-block;color:#1a1424;background:linear-gradient(transparent 0 58%,#c8741a59 58%),#d9ac34;padding:.4vmin 1.5vmin .5vmin;border:2px solid #1a1424;
 border-radius:10px 3px 12px 3px/3px 11px 3px 10px;transform:rotate(-2deg);box-shadow:3px 3px 0 #1a1424;font-size:min(2.9vmin,19px);font-weight:bold}
#owdlg .say{font-size:min(2.6vmin,18px);line-height:1.45;margin:.8vmin .4vmin 1.2vmin;color:#1a1424}
#owdlg .ops{border-top:2px dashed #1a142455;padding-top:1vmin;display:flex;flex-direction:column;gap:.6vmin}
#owdlg .op{display:flex;gap:1.4vmin;align-items:center;padding:.7vmin 1.4vmin;border:2px solid transparent;border-radius:12px 4px 14px 4px/4px 12px 4px 14px;cursor:pointer;font-size:min(2.4vmin,16px);color:#3a3150;transition:transform .1s,box-shadow .1s}
#owdlg .op .k{display:inline-block;min-width:2.6vmin;text-align:center;color:#1a1424;background:#e9e0cc;border:2px solid #1a1424;border-radius:6px 2px 7px 2px;font-size:.85em;padding:0 .5vmin}
#owdlg .op .d{color:#5b4f78;font-size:.8em;margin-left:auto;text-align:right;max-width:46%}
#owdlg .op.sel{background:#fffaf0;border-color:#1a1424;color:#1a1424;box-shadow:4px 4px 0 #5e4f86;transform:rotate(-.4deg) translateX(.4vmin)}
#owdlg .op.sel .k{background:#d9ac34}
#owdlg .hint{font-size:min(1.6vmin,11px);color:#5b4f78;text-align:right;margin-top:.8vmin}`;document.head.appendChild(st)}
function owDlgClose(){if(!OWDLG)return;removeEventListener('keydown',OWDLG.kh,true);OWDLG.el.remove();OWDLG=null}
function owDlg(title,sub,opts,cb,skip){owDlgClose();owDlgCss();state='pick';document.exitPointerLock?.();ov.style.display='none';keys={};mdown=0;
 const el=document.createElement('div');el.id='owdlg';const esc=s=>String(s==null?'':s);
 const items=opts.map((o,i)=>({o,i})),all=skip?items.concat([{o:{n:skip,d:''},i:-1}]):items;
 el.innerHTML=`<div class="nm">${esc(title)}</div><div class="say">${esc(sub)}</div><div class="ops"></div><div class="hint">1-${Math.min(9,all.length)} / arrows + Enter${skip?' / Esc':''}</div>`;
 const box=el.querySelector('.ops'),t0=performance.now();let sel=0;
 const rows=all.map((it,k)=>{const r=document.createElement('div');r.className='op';const o=it.o,w=o.w;const d=w?(Math.round(w.dmg)+(w.pel>1?'x'+w.pel:'')+' dmg  '+w.rate.toFixed(1)+'/s'+(w.perk?'  '+w.perk:'')):(o.d||'');
  r.innerHTML=`<span class="k">${k+1}.</span><span class="t">${esc(o.n)}</span><span class="d">${esc(d)}</span>`;r.onmouseenter=()=>{sel=k;paint()};r.onclick=()=>pick(k);box.appendChild(r);return r});
 const paint=()=>rows.forEach((r,k)=>r.classList.toggle('sel',k==sel));
 const pick=k=>{if(performance.now()-t0<250||!OWDLG||OWDLG.el!==el)return;const it=all[k];if(!it)return;owDlgClose();lockPtr();cb(it.i)};
 const kh=e=>{if(!OWDLG||OWDLG.el!==el)return;const c=e.code;let used=1;
  if(/^Digit[1-9]$/.test(c)){const k=+c.slice(5)-1;if(k<all.length)pick(k)}else if(c=='ArrowDown'||c=='KeyS'){sel=(sel+1)%all.length;paint()}else if(c=='ArrowUp'||c=='KeyW'){sel=(sel+all.length-1)%all.length;paint()}
  else if(c=='Enter'||c=='Space'||c=='KeyE'||c=='KeyF')pick(sel);else if(c=='Escape'){if(skip)pick(all.length-1);else{const L=items.findIndex(it=>/^(leave|not now|thanks|just passing|not today|alright|amen|sure)/i.test(it.o.n));if(L>=0)pick(L)}}else used=0;
  if(used){e.preventDefault();e.stopPropagation()}};
 addEventListener('keydown',kh,true);document.body.appendChild(el);OWDLG={el,kh};paint();owDlgFace()}
/* face whoever is talking, and redraw the frozen frame without the [use] prompt or banners under the box */
function owDlgFace(){try{if(!OWA||OWA.k!='world'&&OWA.k!='under')return;let sp=null,bd=3.2;for(const e of E){if(!e.owc||e.dead)continue;const d=Math.hypot(e.x-P.x,e.y-P.y);if(d<bd){bd=d;sp=e}}
 if(sp){P.a=Math.atan2(sp.y-P.y,sp.x-P.x);P.pt=-.3;sp.fa=Math.atan2(P.y-sp.y,P.x-sp.x)}OWA.near=null;if(OWA.ban)OWA.ban.t=0;OWA.msgT=0;OWA.dlg=1;render();OWA.dlg=0}catch(er){}}
addEventListener('load',()=>{{const _ch=choose;choose=function(title,sub,opts,cb,skip){const ow=typeof OW!='undefined'&&OW&&OWA&&!OW.ko;
 if(ow&&Array.isArray(opts)&&opts.length&&!opts.some(o=>o&&o.id)&&!/ falls$|^You died$|^A tonic$/.test(title||''))return owDlg(title,sub,opts,cb,skip);owDlgClose();return _ch(title,sub,opts,cb,skip)}}
{const _tt=title;title=function(...a){owDlgClose();return _tt(...a)}}});
