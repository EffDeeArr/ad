/* ===== owlords.js (0.9.393): the six lords, rebuilt =====
   New models for the Thornwarden, the Dune Wyrm, the Frost Colossus, the Bog Mother, the Straw King and the Cinder Lord: tapered limbs, faceted
   bodies, spikes, horns, crystals and glowing parts instead of plain boxes, each under 200 faces in every pose. They keep the old models' size,
   facing (+z toward you) and every animation (walking, wind-ups, strikes, throws, leaps, the wyrm rising) and the angry colours of phase two. */
const LM=(()=>{
 /* outward normals, worked out from each face (Newell) and pointed away from the shape's middle */
 const fin=(F,c,o,cx,cy,cz)=>{for(const f of F){const p=f.p;let nx=0,ny=0,nz=0;for(let i=0;i<p.length;i++){const a=p[i],b=p[(i+1)%p.length];nx+=(a[1]-b[1])*(a[2]+b[2]);ny+=(a[2]-b[2])*(a[0]+b[0]);nz+=(a[0]-b[0])*(a[1]+b[1])}
   const l=Math.hypot(nx,ny,nz)||1;nx/=l;ny/=l;nz/=l;let mx=0,my=0,mz=0;for(const q of p){mx+=q[0];my+=q[1];mz+=q[2]}mx/=p.length;my/=p.length;mz/=p.length;if(nx*(mx-cx)+ny*(my-cy)+nz*(mz-cz)<0){nx=-nx;ny=-ny;nz=-nz}
   f.n=[nx,ny,nz];f.c=c;f.e=o.e;f.g=0}if(o.rx||o.ry||o.rz)vmTurn(F,o.pv||[cx,cy,cz],o.rx,o.ry,o.rz);return F};
 const ring=(x,y,z,rx,rz,n,a0)=>{const R=[];for(let i=0;i<n;i++){const a=(a0||0)+i/n*6.2832;R.push([x+Math.cos(a)*rx,y,z+Math.sin(a)*rz])}return R};
 /* a box whose top and bottom differ (w across, d deep), from y up h (h may be negative), the top shifted by o.dx/o.dz */
 function fr(x,y,z,w0,d0,w1,d1,h,c,o){o=o||{};const dx=o.dx||0,dz=o.dz||0,b=[[x-w0/2,y,z-d0/2],[x+w0/2,y,z-d0/2],[x+w0/2,y,z+d0/2],[x-w0/2,y,z+d0/2]],t=[[x-w1/2+dx,y+h,z-d1/2+dz],[x+w1/2+dx,y+h,z-d1/2+dz],[x+w1/2+dx,y+h,z+d1/2+dz],[x-w1/2+dx,y+h,z+d1/2+dz]];
  const F=[{p:b},{p:t}];for(let i=0;i<4;i++){const j=(i+1)%4;F.push({p:[b[i],b[j],t[j],t[i]]})}return fin(F,c,o,x+dx/2,y+h/2,z+dz/2)}
 /* a tapered tube, n sides, from y up h */
 function tb(x,y,z,r0,r1,h,n,c,o){o=o||{};const A=ring(x,y,z,r0,r0,n,o.a0),B=ring(x,y+h,z,r1,r1,n,o.a0),F=[];for(let i=0;i<n;i++){const j=(i+1)%n;F.push({p:[A[i],A[j],B[j],B[i]]})}F.push({p:A});if(r1>.001)F.push({p:B});return fin(F,c,o,x,y+h/2,z)}
 /* a spike: n-sided base of radius r at y, point h above (or below) */
 function sp(x,y,z,r,h,n,c,o){o=o||{};const A=ring(x,y,z,r,r,n,o.a0),T=[x,y+h,z],F=[{p:A}];for(let i=0;i<n;i++)F.push({p:[A[i],A[(i+1)%n],T]});return fin(F,c,o,x,y+h/3,z)}
 /* a gem: an n-sided double point, rx by rz across, hu up and hd down from y */
 function gm(x,y,z,rx,rz,hu,hd,n,c,o){o=o||{};const A=ring(x,y,z,rx,rz,n,o.a0===undefined?Math.PI/n:o.a0),U=[x,y+hu,z],D=[x,y-hd,z],F=[];for(let i=0;i<n;i++){const j=(i+1)%n;F.push({p:[A[i],A[j],U]});F.push({p:[A[j],A[i],D]})}return fin(F,c,o,x,y,z)}
 const bx=(...a)=>vmBox(...a);
 return{fr,tb,sp,gm,bx}})();

function owBossMesh(e){const k=e.owm,A=e.anim||0,t=T,F=[],add=f=>{for(const q of f)F.push(q)},fl=e.flash>0?1.6:1,ph=e.ph2?1:0,K=(c,m)=>owBC(c,(m||1)*fl),{fr,tb,sp,gm,bx}=LM,PI=Math.PI;
 const grp=(U,pv,rx,ry,rz)=>{if(rx||ry||rz)vmTurn(U,pv,rx||0,ry||0,rz||0);add(U)};
 if(k=='thorn'){/* a hunched walking tree: splayed root legs, a round trunk split by glowing cracks round a beating heart, arms that drag to the ground ending in root claws, a skull of bark under wide antlers */
  const BK=K([104,76,48]),BD=K([60,42,28]),MS=K([86,132,62]),EY=ph?[255,90,60]:[150,255,120],w=Math.sin(t*3.2)*(e.mv?1:.2),up=A,sum=e.st=='summon',pulse=1+Math.sin(t*5)*.2,lean=.14-(e.st=='slam'?A*.3:0);
  for(const s of[-1,1]){const hip=[s*.42,1.3,0];add(tb(s*.42,1.3,0,.25,.15,-1.34,5,BD,{rz:-s*.3,rx:w*s*.3,pv:hip}));for(let i=0;i<2;i++)add(sp(s*.82+(i-.5)*.2,.1,.1,.09,.6,3,BD,{rx:1.35,ry:(i-.5)*.7+s*.2,pv:[s*.82+(i-.5)*.2,.1,.1]}))}
  add(gm(0,1.3,0,.5,.38,.22,.2,5,BD));
  const U=[],u=f=>{for(const q of f)U.push(q)};
  u(tb(0,1.4,0,.4,.52,1.4,6,BK));u(gm(0,2.9,.05,.8,.52,.42,.36,6,BK));u(bx(-.13,2.15,.43,.05,.85,.03,EY,{e:1,rz:.3,pv:[-.13,2.15,.43]}));u(bx(.17,2.55,.47,.05,.6,.03,EY,{e:1,rz:-.45,pv:[.17,2.55,.47]}));
  u(gm(0,2.35,.5,.15*pulse,.1*pulse,.2*pulse,.2*pulse,4,EY,{e:1,ry:t*2}));
  for(const s of[-1,1])u(gm(s*.68,3.2,0,.32,.28,.22,.1,3,MS,{ry:s*.5}));
  for(const s of[-1,1]){const pv=[s*.8,3.05,0],rx=-up*2.6+(sum?0:Math.sin(t*2.4+s)*.14),rz=(sum?-s*up*2.2:0)+s*.1;u(tb(s*.84,3.05,0,.21,.15,-1.08,5,BK,{rx,rz,pv}));u(tb(s*.9,2.0,.06,.15,.1,-.96,5,BD,{rx,rz,pv}));
   for(let i=0;i<3;i++)u(sp(s*.9+(i-1)*.09,1.06,.08+(i==1?.06:0),.05,-.5,3,BD,{rx,rz,pv}))}
  const jaw=e.st=='slam'?A*.4:Math.max(0,Math.sin(t*1.3))*.1;
  u(gm(0,3.35,.36,.34,.36,.36,.22,5,BK));u(bx(0,3.12,.56,.42,.14,.36,BD,{rx:jaw,pv:[0,3.2,.36]}));for(const s of[-1,1])u(bx(s*.13,3.4,.68,.12,.06,.03,EY,{e:1}));
  for(const s of[-1,1]){u(tb(s*.2,3.6,.3,.07,.03,1.0,3,BD,{rz:-s*.95,rx:-.25,pv:[s*.2,3.6,.3]}));u(sp(s*.58,3.9,.22,.045,.55,3,BD,{rz:-s*.15,pv:[s*.58,3.9,.22]}));u(sp(s*.78,3.72,.2,.04,.45,3,BD,{rz:-s*1.35,pv:[s*.78,3.72,.2]}))}
  grp(U,[0,1.3,0],lean)}
 else if(k=='wyrm'){/* a sand-wyrm: round plated segments curving up out of the ground toward you, a dorsal spine, a horned head with jaws that split open */
  const SA=K([212,174,112]),SD=K([152,112,70]),PL=K([234,208,158]),EY=[255,140,40],rise=e.rise||0;
  if(rise<.05){add(fr(0,0,0,1.7,1.7,.7,.7,.26,K([176,140,96])));for(let i=0;i<6;i++){const a=i*1.05+t*3;add(bx(Math.cos(a)*.85,.1+Math.sin(t*9+i)*.04,Math.sin(a)*.85,.46,.2,.24,K([170,134,92]),{ry:-a}))}
   for(let i=0;i<4;i++){const a=i*1.57+t*1.7,h=.25+.2*Math.abs(Math.sin(t*6+i));add(sp(Math.cos(a)*.45,.2,Math.sin(a)*.45,.12,h,3,K([196,160,108])))}}
  else{const N_=8,pts=[];for(let i=0;i<=N_;i++){const u=i/N_,wob=Math.sin(t*4-u*5)*.14*(1-u*.5);pts.push([wob,rise*3.5*Math.sin(u*PI*.5)-.3,-2.3+2.6*Math.pow(u,1.6)])}
   for(let i=0;i<N_;i++){const a=pts[i],b=pts[i+1],m=[(a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2],ang=Math.atan2(b[2]-a[2],b[1]-a[1]),r=.62-.2*(i/N_),L=Math.hypot(b[1]-a[1],b[2]-a[2])*.9;
    add(gm(m[0],m[1],m[2],r,r*.95,L,L,6,i%2?SA:SD,{rx:ang,pv:m}));add(sp(m[0],m[1],m[2]-r*.9,.11,.42,3,PL,{rx:ang-PI/2-.5,pv:m}))}
   const h=pts[N_],hx=h[0],hy=h[1]+.05,hz=h[2]+.35,op=e.st=='spit'?.6:.2+Math.sin(t*6)*.12,H=[],hh=f=>{for(const q of f)H.push(q)};
   hh(gm(hx,hy,hz,.5,.42,.62,.4,6,SA,{rx:PI/2,pv:[hx,hy,hz]}));hh(gm(hx,hy-.26,hz+.15,.4,.3,.5,.25,4,SD,{rx:PI/2+op,pv:[hx,hy-.2,hz-.1]}));
   for(const s of[-1,1]){hh(sp(hx+s*.36,hy-.1,hz+.3,.08,.65,3,PL,{rx:1.45,ry:-s*(.35+op*.7),pv:[hx+s*.36,hy-.1,hz+.3]}));hh(bx(hx+s*.24,hy+.2,hz+.38,.12,.08,.04,EY,{e:1}));hh(sp(hx+s*.28,hy+.3,hz-.2,.1,.8,3,PL,{rx:-1.2,rz:-s*.3,pv:[hx+s*.28,hy+.3,hz-.2]}))}
   for(let i=0;i<3;i++)hh(sp(hx+(i-1)*.16,hy-.08,hz+.5,.04,-.2,3,PL));add(H)}}
 else if(k=='colossus'){/* a hunched giant of rock and ice: knuckles near the ground, crag shoulders bristling with crystals, a glowing core and cracks, a small head sunk under a visor */
  const IC=K([178,208,228]),ID=K([112,142,172]),RK=K([92,96,110]),CR=K([210,248,255]),EY=ph?[255,120,200]:[120,220,255],w=Math.sin(t*2.2)*(e.mv?1:.15),thr=e.st=='throw'?A:0,stp=e.st=='stomp'?A:0,lean=.22-thr*.15;
  for(const s of[-1,1]){const lift=s>0?stp*.9:0,hip=[s*.55,1.55+lift,0],o={rx:w*s*.3,pv:hip};add(fr(s*.55,.8+lift,0,.62,.64,.78,.78,.8,RK,o));add(fr(s*.58,.18+lift,.02,.74,.78,.58,.62,.64,ID,o));add(bx(s*.58,.1+lift,.16,.82,.2,1.04,RK))}
  add(fr(0,1.45,0,1.2,.8,1.36,.84,.36,RK));
  const U=[],u=f=>{for(const q of f)U.push(q)};
  u(fr(0,1.8,0,1.3,.86,1.85,1.06,.62,IC));u(fr(0,2.42,0,1.85,1.06,2.4,1.2,.86,IC));u(gm(0,2.66,.6,.26,.12,.34,.34,4,EY,{e:1,ry:t*1.5}));
  u(bx(-.45,2.5,.6,.05,.7,.03,EY,{e:1,rz:.5,pv:[-.45,2.5,.6]}));u(bx(.5,2.75,.6,.05,.55,.03,EY,{e:1,rz:-.6,pv:[.5,2.75,.6]}));
  for(const s of[-1,1]){u(fr(s*1.28,3.0,0,.8,.9,.56,.66,.42,RK));for(let i=0;i<3;i++)u(sp(s*(1.1+i*.18),3.34,(i-1)*.24,.14,.66+i*.24,4,CR,{rz:-s*.4,rx:(i-1)*.28,pv:[s*(1.1+i*.18),3.34,(i-1)*.24]}))}
  for(const s of[-1,1]){const ar=s>0?-thr*2.8:Math.sin(t*1.8)*.15,pv=[s*1.36,3.0,0],o={rx:ar,pv};u(fr(s*1.4,2.15,0,.54,.56,.66,.66,.85,IC,o));u(fr(s*1.46,1.05,.05,.86,.84,.56,.56,1.1,ID,o));u(gm(s*1.46,.95,.08,.5,.5,.3,.36,4,RK,o));
   if(s>0&&thr>.05&&thr<.75)u(gm(s*1.46,.45,.1,.58,.52,.5,.45,4,K([124,116,108]),o))}
  u(fr(0,3.15,.32,.62,.58,.5,.48,.46,RK));u(bx(0,3.36,.57,.46,.08,.04,EY,{e:1}));for(const s of[-1,1])u(sp(s*.22,3.6,.3,.08,.45,4,CR,{rz:-s*.35,pv:[s*.22,3.6,.3]}));
  for(let i=0;i<2;i++)u(sp((i-.5)*.7,3.2,-.5,.17,.95,4,CR,{rx:-.55,pv:[(i-.5)*.7,3.2,-.5]}));
  grp(U,[0,1.6,0],lean)}
 else if(k=='bog'){/* a huge toad-thing: a warty bulging body, a wide lipped mouth, a throat sac that swells, bulb eyes that glow, webbed claws, a long tongue */
  const SK=K([88,114,62]),SD=K([58,80,42]),BL=K([186,180,124]),EY=ph?[255,80,60]:[240,220,80],cr=e.st=='leap'?(e.air?-.3:A*.4):Math.sin(t*2)*.05,tg=e.tongue||0,y0=1-cr,br=1+Math.sin(t*2.6)*.04,sac=1+Math.max(0,Math.sin(t*3.3))*.25;
  add(gm(0,y0,-.12,1.3*br,1.14*br,.84,.72,8,SK));add(fr(0,y0-.66,.3,1.6,1.2,1.32,1.0,.46,BL));
  add(gm(0,y0+.15,.84,.96,.64,.47,.34,6,SK));add(gm(0,y0+.05,.86,.99,.67,.025,.025,6,[46,24,30]));add(gm(0,y0-.32,1.02,.42*sac,.34*sac,.18*sac,.2*sac,4,BL));
  for(const s of[-1,1]){add(gm(s*.55,y0+.62,.95,.26,.26,.24,.2,4,SK));add(bx(s*.55,y0+.66,1.17,.24,.22,.04,EY,{e:1}));add(bx(s*.55,y0+.66,1.2,.06,.2,.02,[14,14,14]))}
  for(let i=0;i<3;i++)add(sp((i-1)*.35,y0+.45,-.72,.05,.6+(i%2)*.25,3,K([98,112,60]),{rx:-.35,pv:[(i-1)*.35,y0+.45,-.72]}));
  for(const s of[-1,1]){add(tb(s*1.0,y0-.1,.75,.16,.12,-.82,4,SD,{rz:s*.25,pv:[s*1.0,y0-.1,.75]}));add(fr(s*1.18,0,1.02,.56,.6,.46,.5,.1,SK));for(let i=0;i<3;i++)add(sp(s*1.18+(i-1)*.18,.06,1.2,.06,.34,3,SD,{rx:1.4,ry:(i-1)*.4,pv:[s*1.18+(i-1)*.18,.06,1.2]}))}
  for(const s of[-1,1]){add(gm(s*1.16,.6,-.55,.48,.62,.44,.32,4,SK));add(fr(s*1.32,0,-.04,.58,.92,.42,.72,.12,SD))}
  if(tg>0){add(bx(0,y0-.06,1.1+tg/2,.22,.12,tg,[220,110,130]));add(gm(0,y0-.06,1.12+tg,.24,.24,.16,.16,4,[240,130,150]))}}
 else if(k=='scarecrow'){/* the Straw King: a tattered coat on a pole, straw bursting from it, a sack head carved like a lantern with a fire inside, a crooked hat, a scythe, a crow */
  const CT=K([88,62,46]),C2=K([64,46,34]),SC=K([210,180,116]),ST=K([230,200,92]),HT=K([48,34,24]),WD=K([70,50,34]),EY=ph?[255,60,40]:[255,170,40],b=Math.sin(t*2.6)*.12,sw=Math.sin(t*1.9)*.25,ar=e.st=='scythe'?-A*2.2:0,wind=Math.sin(t*3.1)*.14;
  add(tb(0,0,0,.07,.06,3.05+b,4,WD));add(fr(0,1.55+b,0,1.0,.56,.76,.42,1.2,CT));for(let i=0;i<4;i++)add(bx((i-1.5)*.25,1.26+b,.05*(i%2),.22,.6,.06,i%2?C2:CT,{rx:wind*(i%2?1:-1),rz:(i-1.5)*.1,pv:[(i-1.5)*.25,1.55+b,0]}));
  for(let i=0;i<3;i++)add(sp((i-1)*.3,1.5+b,.24,.06,-.42,3,ST,{rz:(i-1)*.35,pv:[(i-1)*.3,1.5+b,.24]}));
  add(bx(0,2.75+b,0,2.6,.12,.12,WD));
  for(const s of[-1,1]){const pv=[s*.35,2.75+b,0],o={rz:s*sw*.4,rx:s>0?ar:0,pv};add(bx(s*.82,2.72+b,0,1.0,.3,.34,C2,o));for(let i=0;i<3;i++){const y=2.72+b+(i-1)*.09,f=sp(s*1.32,y,(i-1)*.06,.06,.4,3,ST,{rz:-s*PI/2+(i-1)*.3,pv:[s*1.32,y,(i-1)*.06]});vmTurn(f,pv,o.rx||0,0,o.rz);add(f)}}
  {const pv=[.35,2.75+b,0];add(tb(1.55,1.4+b,0,.045,.04,2.0,4,WD,{rx:ar,pv}));for(let i=0;i<3;i++)add(bx(1.55,3.3+b-i*.05,.28+i*.3,.05,.13-i*.02,.34,i==2?[232,238,246]:[196,200,210],{rx:ar,pv,e:i==2&&ph?1:0}))}
  add(gm(0,3.3+b,0,.38,.34,.34,.3,6,SC));for(const s of[-1,1])add(bx(s*.14,3.38+b,.31,.13,.1,.03,EY,{e:1,rz:s*.45,pv:[s*.14,3.38+b,.31]}));for(let i=0;i<3;i++)add(bx((i-1)*.1,3.15+b+(i%2)*.04,.31,.1,.06,.03,EY,{e:1,rz:(i%2?.5:-.5),pv:[(i-1)*.1,3.15+b,.31]}));
  add(tb(0,3.55+b,0,.74,.74,.05,8,HT));add(fr(0,3.6+b,0,.44,.44,.3,.3,.4,HT,{rz:.12,pv:[0,3.6+b,0]}));add(sp(.08,3.98+b,0,.15,.42,4,HT,{rz:.8,pv:[.08,3.98+b,0]}));
  {const cx=-1.2,cy=2.86+b,fl_=Math.sin(t*14)*.6;add(bx(cx,cy+.08,0,.14,.14,.3,[24,22,28]));add(sp(cx,cy+.1,.15,.04,.16,3,[200,170,60],{rx:PI/2,pv:[cx,cy+.1,.15]}));for(const s of[-1,1])add(bx(cx+s*.16,cy+.12,0,.26,.03,.18,[30,28,34],{rz:s*fl_,pv:[cx,cy+.12,0]}))}}
 else if(k=='cinder'){/* the Cinder Lord: obsidian armour seamed with lava, huge spiked pauldrons, a torn cape, a helm with great curved horns and a burning slit, a greatsword with a molten edge */
  const OB=K([36,30,34]),OD=K([20,16,20]),CP=K([60,18,16]),LV=ph?[255,120,30]:[255,80,20],w=Math.sin(t*2.8)*(e.mv?1:.15),sl=e.st=='nova'?A:0,ch=e.st=='charge'&&e.dash?1:0,glow=.85+Math.sin(t*4)*.15,LV2=LV.map(v=>Math.min(255,v*glow)|0),cw=Math.sin(t*2.3)*.12+(e.mv?.15:0);
  for(const s of[-1,1]){const hip=[s*.45,1.55,0],o={rx:w*s*.35-ch*.4,pv:hip};add(fr(s*.45,.85,0,.42,.5,.54,.62,.7,OB,o));add(fr(s*.45,.2,0,.5,.56,.4,.46,.65,OD,o));add(bx(s*.45,.1,.16,.52,.2,.8,OB))}
  add(fr(0,1.35,0,1.1,.7,1.22,.76,.36,OD));add(bx(0,1.72,0,1.25,.1,.82,LV2,{e:1}));
  add(fr(0,1.75,0,1.2,.75,1.7,1.0,.96,OB));add(bx(-.1,2.25,.48,.06,.72,.03,LV2,{e:1,rz:.55,pv:[-.1,2.25,.48]}));add(gm(0,2.24,.52,.17,.08,.21,.21,4,LV2,{e:1}));
  for(let i=0;i<3;i++)add(fr((i-1)*.46,2.6,-.52,.5,.06,.4+(i%2)*.1,.04,-2.2+(i%2)*.4,CP,{rx:cw+(i-1)*.05,pv:[(i-1)*.46,2.6,-.52]}));
  for(const s of[-1,1]){add(fr(s*1.02,2.55,0,.72,.92,.5,.66,.46,OD,{rz:-s*.18,pv:[s*1.02,2.55,0]}));add(sp(s*1.12,2.98,0,.12,.72,4,OD,{rz:-s*.6,pv:[s*1.12,2.98,0]}))}
  {const ar=-sl*2.6-ch*1.2+Math.sin(t*2)*.08,pv=[1.08,2.6,0],o={rx:ar,pv};add(fr(1.08,1.95,0,.38,.38,.44,.44,.65,OB,o));add(fr(1.08,1.4,.05,.44,.44,.34,.34,.55,OD,o));add(bx(1.08,1.32,.15,.46,.3,.46,OB,o));
   add(bx(1.08,1.35,.42,.1,.1,.38,OD,o));add(bx(1.08,1.35,.64,.8,.12,.14,OB,o));
   const bl=fr(1.08,1.35,.7,.16,.4,.04,.24,2.1,[44,38,44],{rx:PI/2,pv:[1.08,1.35,.7]});vmTurn(bl,pv,ar,0,0);add(bl);const eg=fr(1.08,1.35,.7,.18,.06,.06,.02,2.05,LV2,{e:1,rx:PI/2,pv:[1.08,1.35,.7]});vmTurn(eg,pv,ar,0,0);add(eg)}
  {const pv=[-1.08,2.6,0],o={rx:Math.sin(t*2)*.1,pv};add(fr(-1.08,1.95,0,.38,.38,.44,.44,.65,OB,o));add(fr(-1.08,1.4,.05,.44,.44,.34,.34,.55,OD,o))}
  add(fr(0,2.7,.05,.52,.52,.42,.46,.5,OB));add(bx(0,2.95,.3,.38,.06,.03,LV2,{e:1}));
  for(const s of[-1,1]){const pv=[s*.2,3.1,0];add(tb(s*.2,3.1,0,.11,.07,.62,4,OD,{rz:-s*1.0,rx:-.15,pv}));add(sp(s*.72,3.42,-.05,.07,.6,4,OD,{rz:-s*.15,rx:-.45,pv:[s*.72,3.42,-.05]}))}}
 return F}
