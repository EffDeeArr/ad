/* ===== cathedral.js (0.9.414): floor 30, the Cathedral of Static, and VESPERAX, THE STATIC CANTOR =====
   The last scripted boss. Everything for the floor lives here (map, model, brain, attacks, co-op, music); index.html only switches it on (CTDF, like
   the castle's CASF) and lists the boss's hit spots with the other things shots can hit (CTDX).

   THE CATHEDRAL: a square gothic nave 100 x 100, open to a storm sky, its walls 64 high with stained glass and a rose window. In the middle a 30 x 30 pit
   drops into a sea of static. Three galleries run round the walls at heights 12, 24 and 36, joined by stone stairs (ground to the first on the west and
   east walls, first to second on the north and south walls, second to third on the west and east again). Bridges reach in from every gallery to
   pulpits near the pit: four at 12 (one each side), four at 24 (near the corners), two at 36 (head height, west and east).

   VESPERAX: about 90 units tall, most of it below the floor: a robed organ-pipe body rising out of the pit, a ribcage chest round a burning heart, cathedral-
   spire shoulders, a mitred, faceless head with one slit eye, a broken halo held up by two thin extra arms, and two vast arms whose hands rest on the floor
   at the pit's edge. It turns to face whoever it is after.

   HIT SPOTS: the body (armoured, x0.35), the head (x1), the eye (x2.5), the heart (x0.6 behind the ribs, x1.6 once the ribs open in phase two, x3 while it
   reels) and each hand (x1; every hand has its own health, 9% of the boss's; breaking one makes it reel for five seconds with its heart bare, and a broken
   hand can't slam any more). Explosions near a spot hurt it.

   ATTACKS
   - Palm slam: a hand rises over you (a red ring marks where it lands) and slams down; the blow, then a shock ring along that floor (jump it).
   - Static hymn: the eye charges, then a beam sweeps across the cathedral at your height. Get behind a column, a wall, or onto another level.
   - Choir orbs: slow homing orbs of static from the halo.
   - Organ pipes (phase 2+): columns of static erupt from the depths under marked spots, through every level.
   - Gravity psalm (phase 2+): it breathes in and drags everyone towards the pit for a few seconds.
   - The choir (phase 2 and now and then after): alien monsters appear on the galleries.
   - Requiem (phase 3): the static sea floods the nave floor (it burns: get up the stairs) and lightning keeps striking where you stand.
   Phases at 66% and 33% health (it roars, untouchable for three seconds). It dies slowly, sinking back into the pit.

   Falling into the pit doesn't kill you: the static throws you back onto the floor for a fifth of your health.
   CO-OP: the host runs the boss and sends its pose ten times a second and every attack as it starts; every player's game plays the attacks and works out
   its own player's damage. A guest's hits on a hand are sent to the host. */
let CTD=null,CTDF=0,CTDM=null,CTDMT=null;
const CTD_C={W:120,C:60,PIT:15,I0:10,I1:110,GA:12,GB:24,GC:36,TOP:66};
const CT_T={floor:0,wall:1,trim:2,glass:3,col:4,gal:5,stat:6,under:7,rune:8,gold:9,rose:10,glass2:11};
/* ---------- textures (256 x 256, made with the castle's noise helpers) ---------- */
function ctdTextures(){if(CTDMT)return CTDMT;const T=CT_T,MT=[],H=casHash,F=casFbm,X=casMix;
 /* flagstones: big dark slabs, a faint violet sheen, now and then a glowing seam */
 MT[T.floor]=casTile((x,y)=>{const u=x%64,v=y%64,bi=((x/64)|0)+((y/64)|0)*4,h=H(301,bi,1),n=F(301,x,y,4,10),n2=F(302,x,y,3,40);let k=.78+.22*h+(n-.5)*.35+(n2-.5)*.12;const d=Math.min(u,63-u,v,63-v);if(d<5)k*=.78+.22*(d/5);
  let c=[46*k,40*k,58*k];if(d<1.6){c=H(303,bi,2)>.72?[90,220,255]:[16,13,22]}else if(Math.abs(F(304,x,y,3,12)-.5)<.012)c=[c[0]*.5,c[1]*.5,c[2]*.5];return c});
 /* the walls: tall ashlar, almost black violet, with thin streaks of static running down */
 MT[T.wall]=casTile((x,y)=>{const rh=48,bw=80,row=(y/rh)|0,off=(row&1)?bw/2:0,xo=(x+off)%256,bi=(xo/bw)|0,u=xo-bi*bw,v=y-row*rh,b=H(311,row,bi),n=F(311,x,y,4,8),n2=F(312,x,y,3,32);
  if(u<2||v<2)return[18,15,24];let k=.74+.3*b+(n-.5)*.4+(n2-.5)*.15;const d=Math.min(u,bw-1-u,v,rh-1-v);if(d<6)k*=.8+.2*d/6;let c=[64*k,56*k,80*k];
  const st=F(313,x,y,3,4,8,.3);if(st>.72){c=X(c,[120,200,255],Math.min(.55,(st-.72)*4))}return c});
 /* carved bone-white moulding with a gold line */
 MT[T.trim]=casTile((x,y)=>{const v=y%64,n=F(321,x,y,4,12);let k=.86+(n-.5)*.25;const prof=v<6?1.1:v<10?.75:v<26?.95+.08*Math.sin(v*.4):v<30?.7:v<34?1.15:v<52?.9:v<56?.72:1.05;k*=prof;let c=[206*k,196*k,178*k];
  if(v>=30&&v<34)c=[232,182,76];if(v>=12&&v<24&&((x+((y/64)|0)*16)%32)<3)c=[c[0]*.6,c[1]*.6,c[2]*.6];return c});
 /* stained glass: lead lines round coloured cells, brightest in the middle of each */
 const gl=(seed,pal)=>{const r=casRng(seed),pts=[],cells=9;for(let i=0;i<cells*cells;i++)pts.push([r(),r(),(r()*pal.length)|0]);
  return casTile((x,y)=>{const cs=256/cells,cx=(x/cs)|0,cy=(y/cs)|0;let d1=1e9,d2=1e9,ci=0;for(let j=-1;j<=1;j++)for(let i=-1;i<=1;i++){const gx=cx+i,gy=cy+j,wx=((gx%cells)+cells)%cells,wy=((gy%cells)+cells)%cells,p=pts[wy*cells+wx],dd=Math.hypot(x-(gx+p[0])*cs,y-(gy+p[1])*cs);if(dd<d1){d2=d1;d1=dd;ci=wy*cells+wx}else if(dd<d2)d2=dd}
   if(d2-d1<3)return[22,18,28];const base=pal[pts[ci][2]],n=F(seed,x,y,3,16),k=.75+.45*(1-Math.min(1,d1/(cs*.7)))+(n-.5)*.3;return[base[0]*k,base[1]*k,base[2]*k]})};
 MT[T.glass]=gl(331,[[150,70,230],[60,190,255],[230,60,150],[255,200,80],[90,70,200],[40,220,200]]);
 MT[T.glass2]=gl(332,[[200,40,60],[255,150,60],[150,60,220],[255,230,140],[60,120,255]]);
 /* fluted column */
 MT[T.col]=casTile((x,y)=>{const f=Math.sin(x/256*6.2832*8),n=F(341,x,y,4,10,1,.3);let k=.72+.18*f+(n-.5)*.3;if(Math.abs(f)>.96)k*=.7;return[70*k,62*k,86*k]});
 /* gallery and pulpit floors: a chequer of bone and obsidian */
 MT[T.gal]=casTile((x,y)=>{const a=(((x/32)|0)+((y/32)|0))&1,n=F(351,x,y,4,10),u=x%32,v=y%32;let k=.85+(n-.5)*.3;if(u<1||v<1)k*=.55;return a?[188*k,178*k,160*k]:[40*k,34*k,52*k]});
 /* static: the sea in the pit, bright noise bands */
 MT[T.stat]=casTile((x,y)=>{const n=F(361,x,y,3,8,1,4),m=H(x>>1,y,361),b=Math.sin(y*.9+n*12)*.5+.5;let c=X([40,20,90],[150,230,255],Math.min(1,b*.6+n*.5));if(m>.93)c=[255,255,255];return c});
 MT[T.under]=casTile((x,y)=>{const n=F(371,x,y,3,8);let k=.6+n*.4;if(x%64<4)k*=.6;return[30*k,26*k,40*k]});
 /* a band of glowing violet glyphs */
 MT[T.rune]=casCanvas(c=>{c.fillStyle='#1a1424';c.fillRect(0,0,256,256);c.strokeStyle='#c070ff';c.lineWidth=5;c.lineCap='round';const r=casRng(381);for(let k=0;k<8;k++){const x0=k*32+6,y0=96;c.beginPath();for(let s=0;s<4;s++){const a=r()*6.28,l=10+r()*10;c.moveTo(x0+12+Math.cos(a)*3,y0+32+Math.sin(a)*8);c.lineTo(x0+12+Math.cos(a)*l,y0+32+Math.sin(a)*l*1.6)}c.stroke()}c.fillStyle='#e8b64c';c.fillRect(0,60,256,6);c.fillRect(0,190,256,6)});
 MT[T.gold]=casTile((x,y)=>{const n=F(391,x,y,4,10),sw=Math.sin((x+y)*.1+n*6)*.5+.5;let k=.75+.35*sw+(n-.5)*.2;if(((x>>4)+(y>>4))%4==0&&(x%16)<2)k*=.6;return[232*k,180*k,80*k]});
 /* the rose window */
 MT[T.rose]=casCanvas(c=>{c.fillStyle='#0d0a14';c.fillRect(0,0,256,256);const cols=['#9a4bff','#3cc8ff','#ff4a9a','#ffd25a','#6a5aff','#38e0c8'];c.translate(128,128);for(let ring=0;ring<4;ring++){const r0=18+ring*26,r1=r0+24,n=8+ring*4;for(let i=0;i<n;i++){const a0=i/n*6.2832,a1=(i+1)/n*6.2832;c.fillStyle=cols[(i+ring*2)%cols.length];c.beginPath();c.arc(0,0,r1,a0+.02,a1-.02);c.arc(0,0,r0,a1-.02,a0+.02,true);c.fill()}}c.fillStyle='#fff6d0';c.beginPath();c.arc(0,0,14,0,7);c.fill();c.strokeStyle='#14101c';c.lineWidth=5;for(let i=0;i<16;i++){const a=i/16*6.2832;c.beginPath();c.moveTo(Math.cos(a)*16,Math.sin(a)*16);c.lineTo(Math.cos(a)*124,Math.sin(a)*124);c.stroke()}for(const r of[18,44,70,96,122]){c.beginPath();c.arc(0,0,r,0,7);c.stroke()}});
 if(window.ANIME&&ANIME.on)for(const k in T){const i=T[k];if(MT[i]&&k!='stat'&&k!='glass'&&k!='glass2'&&k!='rose')MT[i]=ANIME.cel(MT[i])}
 return CTDMT=MT}

/* ---------- the map ---------- */
function ctdBuild(){
const {W,C,PIT,I0,I1,GA,GB,GC,TOP}=CTD_C,WX=W,WY=W,ZB=-52,T=CT_T,MT=ctdTextures(),Gh=800/64;
const TPo=[],TUv=[],TFc=[],FCls=[],FSh=[],FNx=[],FT0=[],FTn=[],FFl=[],FMt=[];let nTri=0;
const quad=(P,U,mat,sh,n)=>{const fid=FCls.length;FCls.push(0);FSh.push(sh);FNx.push(n[0],n[1],n[2]);FT0.push(nTri);FTn.push(2);FFl.push(0);FMt.push(mat);for(const t of[[0,1,2],[0,2,3]]){for(const k of t)TPo.push(P[k][0],P[k][1],P[k][2]);for(const k of t)TUv.push(U[k][0],U[k][1]);TFc.push(fid);nTri++}};
const BPl=[],B0=[0],BBb=[],BCl=[],BOXES=[];
const box=(x0,y0,z0,x1,y1,z1,m,o)=>{o=o||{};BPl.push(1,0,0,x1,-1,0,0,-x0,0,1,0,y1,0,-1,0,-y0,0,0,1,z1,0,0,-1,-z0);B0.push(BPl.length/4);BBb.push(x0,y0,z0,x1,y1,z1);BCl.push(0);BOXES.push([x0,y0,z0,x1,y1,z1,m,o])};
/* (the solid-box lookup is gridded: the cathedral has many more boxes than the castle) */
const GRD=new Map(),gk=(i,j)=>i*1000+j;
const inSolid=(x,y,z,self)=>{const l=GRD.get(gk(Math.floor(x/8),Math.floor(y/8)));if(!l)return false;for(const k of l){if(k===self)continue;const b=BOXES[k];if(x>b[0]+.001&&x<b[3]-.001&&y>b[1]+.001&&y<b[4]-.001&&z>b[2]+.001&&z<b[5]-.001)return true}return false};
const emit=self=>{const[x0,y0,z0,x1,y1,z1,m,o]=BOXES[self],mm=f=>typeof m=='number'?m:(m[f]!==undefined?m[f]:(m.a!==undefined?m.a:0)),sc=o.sc||2,dx=(x1-x0)/sc,dy=(y1-y0)/sc,dz=(z1-z0)/sc,S=o.sh===undefined?1:o.sh,sh=k=>Math.round(255*Math.min(1,k*S));
 const hid=(pts,nx,ny,nz)=>{for(const p of pts)if(!inSolid(p[0]+nx*.02,p[1]+ny*.02,p[2]+nz*.02,self))return false;return true};
 const sm=(a0,a1,b0,b1,f)=>{const o2=[];for(const u of[.2,.5,.8])for(const v of[.2,.5,.8])o2.push(f(a0+(a1-a0)*u,b0+(b1-b0)*v));return o2};
 if(!hid(sm(x0,x1,y0,y1,(a,b)=>[a,b,z1]),0,0,1))quad([[x0,y0,z1],[x1,y0,z1],[x1,y1,z1],[x0,y1,z1]],[[0,0],[dx,0],[dx,dy],[0,dy]],mm('t'),sh(1),[0,0,1]);
 if(!o.nb&&!hid(sm(x0,x1,y0,y1,(a,b)=>[a,b,z0]),0,0,-1))quad([[x0,y0,z0],[x1,y0,z0],[x1,y1,z0],[x0,y1,z0]],[[0,0],[dx,0],[dx,dy],[0,dy]],mm('b'),sh(.6),[0,0,-1]);
 if(!hid(sm(y0,y1,z0,z1,(a,b)=>[x0,a,b]),-1,0,0))quad([[x0,y0,z0],[x0,y1,z0],[x0,y1,z1],[x0,y0,z1]],[[dy,dz],[0,dz],[0,0],[dy,0]],mm('w'),sh(.74),[-1,0,0]);
 if(!hid(sm(y0,y1,z0,z1,(a,b)=>[x1,a,b]),1,0,0))quad([[x1,y0,z0],[x1,y1,z0],[x1,y1,z1],[x1,y0,z1]],[[0,dz],[dy,dz],[dy,0],[0,0]],mm('e'),sh(.88),[1,0,0]);
 if(!hid(sm(x0,x1,z0,z1,(a,b)=>[a,y0,b]),0,-1,0))quad([[x0,y0,z0],[x1,y0,z0],[x1,y0,z1],[x0,y0,z1]],[[dx,dz],[0,dz],[0,0],[dx,0]],mm('s'),sh(.8),[0,-1,0]);
 if(!hid(sm(x0,x1,z0,z1,(a,b)=>[a,y1,b]),0,1,0))quad([[x0,y1,z0],[x1,y1,z0],[x1,y1,z1],[x0,y1,z1]],[[0,dz],[dx,dz],[dx,0],[0,0]],mm('n'),sh(.7),[0,1,0])};
const FLR={t:T.floor,b:T.under,a:T.wall},GAL={t:T.gal,b:T.under,a:T.trim},STP={t:T.gal,a:T.trim,b:T.under},WAL={a:T.wall,t:T.trim,b:T.under};
/* ---- the shell: walls, the nave floor round the pit, the pit's sides and the static at its bottom ---- */
box(I0-4,I0-4,-4,I1+4,I0,TOP,WAL,{sc:6});box(I0-4,I1,-4,I1+4,I1+4,TOP,WAL,{sc:6});box(I0-4,I0,-4,I0,I1,TOP,WAL,{sc:6});box(I1,I0,-4,I1+4,I1,TOP,WAL,{sc:6});
box(I0,I0,-2,I1,C-PIT,0,FLR,{sc:5});box(I0,C+PIT,-2,I1,I1,0,FLR,{sc:5});box(I0,C-PIT,-2,C-PIT,C+PIT,0,FLR,{sc:5});box(C+PIT,C-PIT,-2,I1,C+PIT,0,FLR,{sc:5});
const PW={a:T.rune,t:T.trim,b:T.under};box(C-PIT-1,C-PIT-1,-46,C+PIT+1,C-PIT,-2,PW,{sc:8,sh:1.15});box(C-PIT-1,C+PIT,-46,C+PIT+1,C+PIT+1,-2,PW,{sc:8,sh:1.15});box(C-PIT-1,C-PIT,-46,C-PIT,C+PIT,-2,PW,{sc:8,sh:1.15});box(C+PIT,C-PIT,-46,C+PIT+1,C+PIT,-2,PW,{sc:8,sh:1.15});
box(C-PIT,C-PIT,-48,C+PIT,C+PIT,-46,{a:T.stat},{sc:10,sh:3});
/* the knee-high rim round the pit */
const RM={a:T.trim,t:T.gold};box(C-PIT-.7,C-PIT-.7,0,C+PIT+.7,C-PIT,.5,RM,{sc:2});box(C-PIT-.7,C+PIT,0,C+PIT+.7,C+PIT+.7,.5,RM,{sc:2});box(C-PIT-.7,C-PIT,0,C-PIT,C+PIT,.5,RM,{sc:2});box(C+PIT,C-PIT,0,C+PIT+.7,C+PIT,.5,RM,{sc:2});
/* a glowing rune band along the foot of the walls */
box(I0,I0,1.4,I1,I0+.12,2.3,{a:T.rune},{sc:2,sh:2});box(I0,I1-.12,1.4,I1,I1,2.3,{a:T.rune},{sc:2,sh:2});box(I0,I0+.12,1.4,I0+.12,I1-.12,2.3,{a:T.rune},{sc:2,sh:2});box(I1-.12,I0+.12,1.4,I1,I1-.12,2.3,{a:T.rune},{sc:2,sh:2});
/* ---- columns: two aisles of them round the pit, cover from the hymn ---- */
const COLS=[];for(const k of[-3,-2,-1,1,2,3]){COLS.push([C-36,C+k*12],[C+36,C+k*12])}for(const k of[-2,-1,1,2]){COLS.push([C+k*12,C-36],[C+k*12,C+36])}
for(const[cx,cy]of COLS){box(cx-1.8,cy-1.8,0,cx+1.8,cy+1.8,1.2,{a:T.trim,t:T.trim},{sc:2});box(cx-1.3,cy-1.3,1.2,cx+1.3,cy+1.3,46,{a:T.col,t:T.trim},{sc:3});box(cx-1.9,cy-1.9,46,cx+1.9,cy+1.9,48,{a:T.gold,t:T.trim,b:T.trim},{sc:2,sh:1.1})}
/* ---- the three galleries round the walls ---- */
const gal=z=>{box(I0,I0,z-.8,I1,I0+7,z,GAL,{sc:4});box(I0,I1-7,z-.8,I1,I1,z,GAL,{sc:4});box(I0,I0+7,z-.8,I0+7,I1-7,z,GAL,{sc:4});box(I1-7,I0+7,z-.8,I1,I1-7,z,GAL,{sc:4});
 /* stone brackets under the inner edge */for(let a=I0+10;a<I1-8;a+=12){box(a-.6,I0+5,z-3,a+.6,I0+7,z-.8,{a:T.trim},{sc:2});box(a-.6,I1-7,z-3,a+.6,I1-5,z-.8,{a:T.trim},{sc:2});box(I0+5,a-.6,z-3,I0+7,a+.6,z-.8,{a:T.trim},{sc:2});box(I1-7,a-.6,z-3,I1-5,a+.6,z-.8,{a:T.trim},{sc:2})}};
gal(GA);gal(GB);gal(GC);
/* ---- stairs: 0.25 rise, 0.5 run, a run of 24 for every 12 of height ---- */
const flight=(ax,w0,w1,s0,dir,z0,z1,solid)=>{const n=Math.round((z1-z0)/.25);for(let i=0;i<n;i++){const a=s0+dir*i*.5,b=s0+dir*(i+1)*.5,lo=Math.min(a,b),hi=Math.max(a,b),zt=z0+(i+1)*.25,zb=solid?z0:zt-1;if(ax=='y')box(w0,lo,zb,w1,hi,zt,STP,{sc:2});else box(lo,w0,zb,hi,w1,zt,STP,{sc:2})}
 /* a landing at the top, so walking straight off the last step doesn't drop you */const a=s0+dir*n*.5,b=a+dir*3,lo=Math.min(a,b),hi=Math.max(a,b);if(ax=='y')box(w0,lo,z1-.8,w1,hi,z1,STP,{sc:2});else box(lo,w0,z1-.8,hi,w1,z1,STP,{sc:2})
 /* and one at the foot of the floating flights, flush with the gallery, so the way on is obvious */if(!solid){const a2=s0,b2=s0-dir*3,l2=Math.min(a2,b2),h2=Math.max(a2,b2);if(ax=='y')box(w0,l2,z0-.8,w1,h2,z0,STP,{sc:2});else box(l2,w0,z0-.8,h2,w1,z0,STP,{sc:2})}};
const GI=I0+7,GO=I1-7;/* the galleries' inner edges */
flight('y',GI,GI+3.2,C+12,-1,0,GA,true);flight('y',GO-3.2,GO,C+12,-1,0,GA,true);/* ground to the first: west and east, rising south */
flight('x',GO-3.2,GO,C-12,1,GA,GB,false);flight('x',GI,GI+3.2,C+12,-1,GA,GB,false);/* first to second: north rising east, south rising west */
flight('y',GI,GI+3.2,C-12,1,GB,GC,false);flight('y',GO-3.2,GO,C-12,1,GB,GC,false);/* second to third: west and east, rising north */
/* ---- bridges and pulpits ---- */
const BR={t:T.gal,a:T.trim,b:T.under},PU={t:T.gal,a:T.gold,b:T.under},PAR={a:T.trim,t:T.gold};
const bridge=(x0,y0,x1,y1,z)=>box(x0,y0,z-.8,x1,y1,z,BR,{sc:3});const pulpit=(x0,y0,x1,y1,z,fx,fy)=>{box(x0,y0,z-1.6,x1,y1,z,PU,{sc:3});/* a low parapet on the side facing the pit */
 if(fx>0)box(x1-.4,y0,z,x1,y1,z+.4,PAR,{sc:2});if(fx<0)box(x0,y0,z,x0+.4,y1,z+.4,PAR,{sc:2});if(fy>0)box(x0,y1-.4,z,x1,y1,z+.4,PAR,{sc:2});if(fy<0)box(x0,y0,z,x1,y0+.4,z+.4,PAR,{sc:2})};
/* at 12: one bridge in from each side to a pulpit 22..28 from the middle */
bridge(C-1.5,GI,C+1.5,C-28,GA);pulpit(C-4,C-28,C+4,C-22,GA,0,1);bridge(C-1.5,C+28,C+1.5,GO,GA);pulpit(C-4,C+22,C+4,C+28,GA,0,-1);
bridge(GI,C-1.5,C-28,C+1.5,GA);pulpit(C-28,C-4,C-22,C+4,GA,1,0);bridge(C+28,C-1.5,GO,C+1.5,GA);pulpit(C+22,C-4,C+28,C+4,GA,-1,0);
/* at 24: four, near the corners, from the south and north galleries */
for(const sx of[-1,1]){const x=C+sx*18;bridge(x-1.5,GI,x+1.5,C-24,GB);pulpit(x-4,C-24,x+4,C-18,GB,0,1);bridge(x-1.5,C+24,x+1.5,GO,GB);pulpit(x-4,C+18,x+4,C+24,GB,0,-1)}
/* at 36: two, head height, from the west and east */
bridge(GI,C-1.5,C-24,C+1.5,GC);pulpit(C-24,C-4,C-17,C+4,GC,1,0);bridge(C+24,C-1.5,GO,C+1.5,GC);pulpit(C+17,C-4,C+24,C+4,GC,-1,0);
/* ---- glass: tall lancets above the top gallery, smaller ones between the galleries, and the rose window to the north ---- */
for(const a of[C-38,C-20,C+20,C+38]){box(a-3,I0,39,a+3,I0+.3,59,{a:T.glass},{sc:6,sh:2.6});box(a-3,I1-.3,39,a+3,I1,59,{a:T.glass},{sc:6,sh:2.6});box(I0,a-3,39,I0+.3,a+3,59,{a:T.glass2},{sc:6,sh:2.6});box(I1-.3,a-3,39,I1,a+3,59,{a:T.glass2},{sc:6,sh:2.6})}
for(const z of[14,26])for(const a of[C-30,C-6,C+18]){box(a,I0,z,a+3,I0+.3,z+7,{a:T.glass2},{sc:3,sh:2.4});box(a+9,I1-.3,z,a+12,I1,z+7,{a:T.glass},{sc:3,sh:2.4})}
box(C-9,I1-.3,40,C+9,I1,58,{a:T.rose},{sc:18,sh:2.8});box(C-9,I0,40,C+9,I0+.3,58,{a:T.rose},{sc:18,sh:2.4});
/* ---- build the 3D map the engine uses ---- */
for(let k=0;k<BOXES.length;k++){const b=BOXES[k];for(let i=Math.floor(b[0]/8);i<=Math.floor(b[3]/8);i++)for(let j=Math.floor(b[1]/8);j<=Math.floor(b[4]/8);j++){const key=gk(i,j);let l=GRD.get(key);if(!l)GRD.set(key,l=[]);l.push(k)}}
for(let k=0;k<BOXES.length;k++)emit(k);
const nB=B0.length-1,GS=2,gw=Math.ceil(WX/GS)+1,gh=Math.ceil(WY/GS)+1,BP=Float32Array.from(BPl),BB=Float32Array.from(BBb),B0a=Int32Array.from(B0);
const csB=new Int32Array(gw*gh+1),csT=new Int32Array(gw*gh+1),GT=.5,gtw=Math.ceil(WX/GT)+1,gth=Math.ceil(WY/GT)+1,csF=new Int32Array(gtw*gth+1);
const cr=(a,b,c,d)=>[Math.max(0,Math.floor(a/GS)),Math.min(gw-1,Math.floor(c/GS)),Math.max(0,Math.floor(b/GS)),Math.min(gh-1,Math.floor(d/GS))];
let gB;for(let pass=0;pass<2;pass++){const lst=pass?new Int32Array(csB[gw*gh]):null,pb=pass?csB.slice():null;
 for(let b=0;b<nB;b++){const r=cr(BB[b*6],BB[b*6+1],BB[b*6+3],BB[b*6+4]);for(let cy=r[2];cy<=r[3];cy++)for(let cx=r[0];cx<=r[1];cx++){const ci=cy*gw+cx;if(pass)lst[pb[ci]++]=b;else csB[ci+1]++}}
 if(!pass){for(let i=0;i<gw*gh;i++){csB[i+1]+=csB[i];csT[i+1]+=csT[i]}for(let i=0;i<gtw*gth;i++)csF[i+1]+=csF[i]}else gB=lst}
const FRe=[],FRs=[];for(let id=0;id<FCls.length;id++){let a=[1e9,1e9,1e9,-1e9,-1e9,-1e9];for(let t=FT0[id];t<FT0[id]+FTn[id];t++)for(let v=0;v<3;v++)for(let q=0;q<3;q++){const w=TPo[t*9+v*3+q];a[q]=Math.min(a[q],w);a[3+q]=Math.max(a[3+q],w)}FRe.push(id);FRs.push((a[0]+a[3])/2,(a[1]+a[4])/2,(a[2]+a[5])/2,Math.hypot(a[3]-a[0],a[4]-a[1],a[5]-a[2])/2)}
const LFo=new Int32Array(1),LBB=new Float32Array(0),LCl=new Int16Array(0),isWorld=new Uint8Array(0),NPa=new Int32Array(0),NC=new Int32Array(0),PLa=new Float32Array(0);
const sw={BCl:Uint8Array.from(BCl),C:64,UN:1/64,SC:1,wx:WX,wy:WY,wz0:ZB,GS,gw,gh,BP,B0:B0a,BB,gB,csB,CT:new Float32Array(0),gT:new Int32Array(0),csT,TB:new Float32Array(0),gF:new Int32Array(0),csF,GT,gtw,gth,WBP:new Float32Array(0),WB0:new Int32Array([0]),WBB:new Float32Array(0),nB,nWB:0,
 EYE:54/64,HH:56/64,STEP:18/64,G:Gh,JV:270/64,VT:1800/64,PR:15/64,SPD:5,SS:66/64,FKS:.0016,hz:0,hk:3,lim:1e9,stamp:0,stampB:new Int32Array(Math.max(1,nB)),stampT:new Int32Array(1),nx:0,ny:0,nz:1,
 TPo:Float32Array.from(TPo),TUv:Float32Array.from(TUv),TFc:Int32Array.from(TFc),FCls:Uint8Array.from(FCls),FSh:Uint8Array.from(FSh),FNx:Float32Array.from(FNx),FT0:Int32Array.from(FT0),FTn:Int32Array.from(FTn),FFl:Uint8Array.from(FFl),
 FMat:Uint16Array.from(FMt),mats:MT.map((_,i)=>'cathedral#'+i),MT,noTex:1,bfc:1,ftb:1,sky:1,
 nTri,nFace:FCls.length,PRo:[],FRe:Int32Array.from(FRe),FRs:Float32Array.from(FRs),LFo,LFl:new Int32Array(0),LBB,LCl,nl:0,nClu:0,visOfs:null,visU:new Uint8Array(0),isWorld,NP:NPa,NC,PL:PLa,nn:0,OX:0,OY:0,head:0,fstamp:new Int32Array(FCls.length),visCache:new Map(),lastClu:-1,ox:0,oy:0,
 so:null,f:null,fl:null,c:null,n:0,zmin:0,zmax:0,reach:null,mv:null};
sw.mv=bwMoversInit([],BBb);sw.trg=[];sw.rel={};sw.q3={pads:[],tele:[]};
const sp=[[C,I0+9,.03,Math.PI/2]];
const prev=SW;SW=sw;const ok=[];for(const c of sp)if(!bwHit(c[0],c[1],c[2],sw.PR,sw.HH))ok.push(c);if(!ok.length)ok.push(sp[0]);
sw.n=Math.ceil(Math.max(WX,WY))+1;sw.rq={qu:[],seen:new Map(),qi:0,body:{x:0,y:0,z:0,vz:0,gr:1},done:false,last:0,dirty:true};
for(const q of[[C,I0+9,.03],[I0+3,C,GA+.03],[I0+3,C,GB+.03],[I0+3,C,GC+.03],[C,C-25,GA+.03],[C-18,C-21,GB+.03],[C-20,C,GC+.03],[I1-3,C,GA+.03],[C,I1-3,GB+.03]]){const k=bwReachKey(q[0],q[1],q[2]);if(!sw.rq.seen.has(k)){sw.rq.seen.set(k,sw.rq.qu.length);sw.rq.qu.push(q)}}
bwMoversPose(sw,true);bwReachRun(sw,2600);bwReachSpans(sw);bwMoversPose(sw,false);SW=prev;
return{name:'Cathedral',n:sw.n,C:64,S:{o:sw.so,f:sw.f,fl:sw.fl},sp:ok,ts:[ok,ok],flags:null,ctf:null,bomb:{s:[]},zmin:sw.zmin,zmax:sw.zmax,sw,cathedral:1,
 ctd:{C,PIT,COLS,GA,GB,GC},info:{spawns:ok.length,tris:nTri,brushes:nB,cells:sw.rq.qu.length,size:sw.n}}}
const ctdMap=()=>CTDM||(CTDM=ctdBuild());

/* ---------- the model ---------- */
/* faces with outward normals (Newell's method, turned away from the given middle) */
function cqFin(F,c,e,cx,cy,cz){for(const f of F){const p=f.p;let nx=0,ny=0,nz=0;for(let i=0;i<p.length;i++){const a=p[i],b=p[(i+1)%p.length];nx+=(a[1]-b[1])*(a[2]+b[2]);ny+=(a[2]-b[2])*(a[0]+b[0]);nz+=(a[0]-b[0])*(a[1]+b[1])}
 const l=Math.hypot(nx,ny,nz)||1;nx/=l;ny/=l;nz/=l;let mx=0,my=0,mz=0;for(const q of p){mx+=q[0];my+=q[1];mz+=q[2]}mx/=p.length;my/=p.length;mz/=p.length;if(nx*(mx-cx)+ny*(my-cy)+nz*(mz-cz)<0){nx=-nx;ny=-ny;nz=-nz}f.n=[nx,ny,nz];f.c=c;f.e=e?1:0;f.g=0}return F}
const cqSub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],cqAdd=(a,b,k)=>[a[0]+b[0]*k,a[1]+b[1]*k,a[2]+b[2]*k],cqLen=a=>Math.hypot(a[0],a[1],a[2]),cqN=a=>{const l=cqLen(a)||1;return[a[0]/l,a[1]/l,a[2]/l]},cqX=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],cqDot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
/* a tapered n-sided limb from a to b (radius ra to rb; rb 0 makes a spike) */
function cqLimb(a,b,ra,rb,n,c,e,tw){const d=cqN(cqSub(b,a)),ref=Math.abs(d[1])<.9?[0,1,0]:[1,0,0],u=cqN(cqX(d,ref)),v=cqX(d,u),A=[],B=[],F=[];
 for(let i=0;i<n;i++){const t=(tw||0)+i/n*6.2832,o=[u[0]*Math.cos(t)+v[0]*Math.sin(t),u[1]*Math.cos(t)+v[1]*Math.sin(t),u[2]*Math.cos(t)+v[2]*Math.sin(t)];A.push(cqAdd(a,o,ra));B.push(cqAdd(b,o,rb))}
 for(let i=0;i<n;i++){const j=(i+1)%n;if(rb>.001)F.push({p:[A[i],A[j],B[j],B[i]]});else F.push({p:[A[i],A[j],b]})}F.push({p:A.slice().reverse()});if(rb>.001)F.push({p:B});
 return cqFin(F,c,e,(a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2)}
/* a block from eight corners (a hand, a jaw) */
function cqHex(P8,c,e){const[a,b,cc,d,e2,f,g,h]=P8,F=[{p:[a,b,cc,d]},{p:[h,g,f,e2]},{p:[a,e2,f,b]},{p:[b,f,g,cc]},{p:[cc,g,h,d]},{p:[d,h,e2,a]}];let m=[0,0,0];for(const q of P8)m=cqAdd(m,q,1/8);return cqFin(F,c,e,m[0],m[1],m[2])}
/* two-bone reach: shoulder s, hand h, bone lengths l1 l2, the elbow bent towards 'pole' */
function cqIK(s,h,l1,l2,pole){let d=cqSub(h,s),L=cqLen(d);const mx=l1+l2-.05;if(L>mx){h=cqAdd(s,cqN(d),mx);d=cqSub(h,s);L=mx}const dn=cqN(d),a=(l1*l1-l2*l2+L*L)/(2*L),hh=Math.sqrt(Math.max(0,l1*l1-a*a));
 let p=cqSub(pole,cqAdd([0,0,0],dn,cqDot(pole,dn)));p=cqN(p);return{e:cqAdd(cqAdd(s,dn,a),p,hh),h}}
const CQC={OB:[72,60,100],OB2:[100,86,138],OB3:[130,114,168],BN:[255,246,226],GD:[255,214,110],VI:[200,120,255],CY:[150,240,255],WH:[255,250,255],RD:[255,60,90],BL:[26,18,40]};
/* the whole body for one pose. S: the shared pose (see ctdPose); hands are in the model's own frame */
/* a lofted body: rings [y, half-width, half-depth, z of the middle], n sides; caps on the ends */
function cqLoft(R,n,c,o){o=o||{};const P=R.map(([y,rx,rz,zc])=>{const a=[];for(let i=0;i<n;i++){const t=(o.a0||0)+i/n*6.2832;a.push([Math.sin(t)*rx,y,Math.cos(t)*rz+zc])}return a}),F=[];
 for(let k=0;k<R.length-1;k++){const A=P[k],B=P[k+1],ym=(R[k][0]+R[k+1][0])/2,zm=(R[k][3]+R[k+1][3])/2;for(let i=0;i<n;i++){const j=(i+1)%n,f={p:[A[i],B[i],B[j],A[j]]};cqFin([f],c,o.e,0,ym,zm);F.push(f)}}
 if(!o.open){const f0={p:P[0].slice()};cqFin([f0],c,o.e,0,R[0][0]+1,R[0][3]);F.push(f0);const L=R.length-1;if(R[L][1]>.05){const f1={p:P[L].slice()};cqFin([f1],c,o.e,0,R[L][0]-1,R[L][3]);F.push(f1)}}return F}
/* the loft's half-width/half-depth/middle at height y */
function cqAt(R,y){if(y<=R[0][0])return R[0];for(let k=0;k<R.length-1;k++){const a=R[k],b=R[k+1];if(y<=b[0]){const u=(y-a[0])/(b[0]-a[0]);return[y,a[1]+(b[1]-a[1])*u,a[2]+(b[2]-a[2])*u,a[3]+(b[3]-a[3])*u]}}return R[R.length-1]}
const CQBODY=[[-46,15,13.5,0],[-30,14.2,12.6,0],[-14,13.2,11.6,0],[-2,12,10.2,0],[2.5,9.2,7,-.6],[7,10.2,7.4,-.8],[12,12,8,-.8],[17,13.4,8.4,-.9],[21.5,14.6,8.2,-1.2],[24.5,15.4,7.2,-1.6],[26.6,10,5.6,-1.8],[27.6,4,3.6,-1.4]];
const CQHEAD=[[28.2,3.2,3.4,.4],[30.5,4.4,4.7,.8],[33,4.7,4.9,1],[35.5,4.6,4.7,.9],[37.8,4,4.2,.6],[40.5,3,3.6,.3],[43.5,1.9,2.6,0],[46.5,.9,1.6,-.3],[49,.08,.35,-.5]];
/* 0.9.493: the skull (cqskull.js): sculpted bone with carved sockets and a hinged jaw; embers burn in the sockets and flare as the eye charges */
let CQSKB=null;
function cqSkBase(){if(CQSKB)return CQSKB;const dec=(b,T)=>{const s=atob(b),u=new Uint8Array(s.length);for(let i=0;i<s.length;i++)u[i]=s.charCodeAt(i);return new T(u.buffer)},q=1/CQSK.q;CQSKB={};
 for(const g in CQSK.g){const G=CQSK.g[g],v=dec(G.v,Int16Array),f=dec(G.f,Uint16Array),c=dec(G.c,Uint8Array),n=dec(G.n,Int8Array),F=[];
  for(let i=0;i<c.length;i++){const P3=[0,1,2].map(k=>{const a=f[i*3+k];return[v[a*3]*q,v[a*3+1]*q,v[a*3+2]*q]}),nx=n[i*3],ny=n[i*3+1],nz=n[i*3+2],l=Math.hypot(nx,ny,nz)||1,pc=CQSK.pal[c[i]];F.push({p:P3,n:[nx/l,ny/l,nz/l],c:[pc[0],pc[1],pc[2]],e:pc[3]?1:0})}
  CQSKB[g]=F}return CQSKB}
function cqSkull(K,bob,S,EYE,GL){const B=cqSkBase(),out=[],pv=CQSK.piv.jaw,a=(S.jaw||0)*.5,ca=Math.cos(a),sa=Math.sin(a);
 for(const f of B.skull)out.push({p:f.p.map(p=>[p[0],p[1]+bob,p[2]]),n:f.n,c:K(f.c),e:0,g:0});
 for(const f of B.jaw)out.push({p:f.p.map(p=>{const dy=p[1]-pv[1],dz=p[2]-pv[2];return[p[0],pv[1]+bob+dy*ca-dz*sa,pv[2]+dy*sa+dz*ca]}),n:[f.n[0],f.n[1]*ca-f.n[2]*sa,f.n[1]*sa+f.n[2]*ca],c:K(f.c),e:0,g:0});
 const em=(x,y,z,rx,ry,rz,c)=>{for(const f of B.ember)out.push({p:f.p.map(p=>[x+p[0]*rx,y+p[1]*ry,z+p[2]*rz]),n:f.n,c,e:1,g:0})};
 const eye=S.eye||0;/* a slit of light deep in each socket; it widens and flares as the eye charges */for(const s of[-1,1]){em(s*1.8,33.05+bob,4.45,.12+eye*.1,.34+eye*.2,.2,EYE);if(eye>.05)em(s*1.8,33.05+bob,4.15,.14+eye*.22,.3+eye*.32,.12,GL)}
 return out}
/* the whole body for one pose. S: the shared pose (see ctdPose); hands are in the model's own frame */
function ctdMesh(S){const F=[],add=f=>{for(const q of f)F.push(q)},t=S.t,fl=(S.flash>0?1.55:1)*(S.dim===undefined?1:S.dim),ph=S.ph,{tb,sp,gm,bx}=LM;
 const K=c=>[Math.min(255,c[0]*fl)|0,Math.min(255,c[1]*fl)|0,Math.min(255,c[2]*fl)|0];
 const OB=K(CQC.OB),OB2=K(CQC.OB2),OB3=K(CQC.OB3),BN=K(CQC.BN),GD=K(CQC.GD),BL=CQC.BL,AC=ph>=2?[255,70,100]:CQC.VI,GL=ph>=2?[255,200,210]:CQC.CY,EYE=S.eye>.5?[255,255,255]:ph>=1?[255,150,170]:[210,250,255];
 const bob=Math.sin(t*1.1)*.3,co=S.core,U=[],u=f=>{for(const q of f)U.push(q)};
 /* ---- the robe: a lofted body from the static below up to the shoulders ---- */
 const BODY=CQBODY.map(r=>r[0]>2?[r[0]+bob*(r[0]-2)/25,r[1],r[2],r[3]]:r);u(cqLoft(BODY,12,OB2));
 /* organ pipes round the robe, with glowing mouths */for(let i=0;i<10;i++){const a=i/10*6.2832+.3,x=Math.sin(a)*14.6,z=Math.cos(a)*13,h=26+((i*7)%5)*3.4,y0=-38+(i%3)*2;u(tb(x,y0,z,1,.85,h,5,i%2?OB:OB3));u(tb(x,y0+h-1.3,z,.9,.9,1,5,AC,{e:1}));u(tb(x,y0+h,z,1.2,1.2,.4,5,GD))}
 /* the belt, and tabards hanging over the pit */u(tb(0,2,-.6,9.9,9.9,1.3,12,GD));for(const x of[-5.2,0,5.2]){const z=Math.sqrt(Math.max(0,1-(x/10.2)**2))*7.6-.4;u(cqHex([[x-2,2,z],[x+2,2,z],[x+2.2,-14,z+2.6],[x-2.2,-14,z+2.6],[x-2,2,z-.5],[x+2,2,z-.5],[x+2.2,-14,z+2.1],[x-2.2,-14,z+2.1]],x?OB:BL));u(bx(x,-6,z+1.6,.5,12,.3,AC,{e:1,rx:-.16}))}
 /* gold plates down the belly */for(let i=0;i<3;i++){const y=4+i*2.6,r=cqAt(BODY,y);u(cqHex([[-2.4,y,r[2]+r[3]-.2],[2.4,y,r[2]+r[3]-.2],[2,y+2.2,r[2]+r[3]+.2],[-2,y+2.2,r[2]+r[3]+.2],[-2.4,y,r[2]+r[3]-.8],[2.4,y,r[2]+r[3]-.8],[2,y+2.2,r[2]+r[3]-.4],[-2,y+2.2,r[2]+r[3]-.4]],GD))}
 /* ---- the heart in the breast, and a cage of ribs round it that opens when it's bare ---- */
 const hp=1+.12*Math.sin(t*(ph>=2?7:4)),cr=cqAt(BODY,17),cz=cr[2]+cr[3]+.6+co*.8;
 u(gm(0,17,cz,2.6*hp,2.2,3.4*hp,3.4*hp,6,co>.5?[255,250,255]:AC,{e:1,ry:t*.8}));u(gm(0,17,cz-.4,4.2,1.4,1.2,1.2,8,AC,{e:1,ry:-t*.5}));
 for(let i=0;i<4;i++){const a=i/4*6.2832+t*.6,e=[Math.cos(a)*5.5,17+Math.sin(a)*4.5,cz-1.6];u(cqLimb([0,17,cz-.6],e,.25,.12,3,GL,1))}
 for(let i=0;i<4;i++){const y0=9+i*3.6+bob;for(const s of[-1,1]){const pts=[];for(let k=0;k<=4;k++){const ph0=.36+co*.5,phi=ph0+(2.05-ph0)*k/4,yy=y0+.9*k/4*3,r=cqAt(BODY,yy),f=1.07+(1-k/4)*co*.3;pts.push([s*Math.sin(phi)*r[1]*f,yy,Math.cos(phi)*r[2]*f+r[3]])}for(let k=0;k<4;k++)u(cqLimb(pts[k],pts[k+1],.62-k*.06,.56-k*.06,5,BN))}}
 /* spine spikes down the back, and the organ pipes that rise behind the shoulders like a cathedral's */
 for(let i=0;i<6;i++){const y=4+i*3.8,r=cqAt(BODY,y),z=r[3]-r[2];u(cqLimb([0,y,z+.6],[0,y+3.2,z-4.2],1.3,0,4,OB3))}
 for(const[x,h]of[[-9,13],[-6,17],[-3,21],[3,21],[6,17],[9,13]]){const z=-8.6+Math.abs(x)*.12;u(tb(x,15,z,1.05,.95,h,6,OB));u(tb(x,15+h-1.4,z,1,1,1.1,6,AC,{e:1}));u(tb(x,15+h,z,1.3,.2,1.6,6,GD))}
 /* shoulders: faceted pauldrons crowned with spires */
 for(const s of[-1,1]){const x=s*14.6,y=24+bob;u(gm(x,y,-1.4,6.4,6.2,3.8,2.6,7,OB));u(tb(x,y-.4,-1.4,6.5,6.5,.7,7,GD));
  for(const[dx,dz,h]of[[0,0,11],[-2.6*s,2.2,7],[2.4*s,-2.6,8]]){u(sp(x+dx,y+3,-1.4+dz,1.05,h,5,OB3));u(gm(x+dx,y+3+h,-1.4+dz,.4,.4,.7,.25,4,AC,{e:1}))}}
 /* ---- the head: a tall faceless mitre, a black face plate with one slit eye, horns, a hanging jaw of tusks, a crown ---- */
 const H=[],hd=f=>{for(const q of f)H.push(q)},HB=CQHEAD.map(r=>[r[0]+bob,r[1],r[2],r[3]]);
 hd(cqLimb([0,26.2+bob,-1.6],[0,29+bob,.2],3.8,3.2,8,OB));/* 0.9.493: only the mitre above the crown is lofted now; the face below is the sculpted skull */if(typeof CQSK!='undefined')hd(cqLoft([[37.0+bob,3.9,4.1,.5]].concat(HB.filter(r=>r[0]>=37.8+bob)),10,OB2));else hd(cqLoft(HB,10,OB2));
 const fz=y=>{const r=cqAt(HB,y);return r[2]+r[3]};
 if(typeof CQSK=='undefined')hd(cqHex([[-3.3,30.4+bob,fz(30.4)+.12],[3.3,30.4+bob,fz(30.4)+.12],[2.8,37.2+bob,fz(37.2)+.12],[-2.8,37.2+bob,fz(37.2)+.12],[-3.3,30.4+bob,fz(30.4)-.6],[3.3,30.4+bob,fz(30.4)-.6],[2.8,37.2+bob,fz(37.2)-.6],[-2.8,37.2+bob,fz(37.2)-.6]],BL));
 if(typeof CQSK!='undefined')hd(cqSkull(K,bob,S,EYE,GL));else{const ez=fz(33.5)+.3;hd(gm(0,33.5+bob,ez,.62*(1+S.eye*.7),.5,2.8,2.8,6,EYE,{e:1}));if(S.eye>.05)hd(gm(0,33.5+bob,ez+.3,1.5*S.eye,.3,.6+3.4*S.eye,.6+3.4*S.eye,4,GL,{e:1}));}
 hd(cqLimb([0,37.6+bob,fz(37.6)+.1],[0,48.6+bob,.2],.4,.15,4,GD));hd(tb(0,37.4+bob,.6,4.25,4.25,.6,10,GD));
 for(let i=0;i<8;i++){const a=i/8*6.2832,x=Math.sin(a)*4.1,z=Math.cos(a)*4.3+.6;if(Math.cos(a)>.9)continue;hd(cqLimb([x,38+bob,z],[x*1.55,43.5+bob+((i%2)?1.6:0),(z-.6)*1.5+.6],.42,0,4,GD))}
 for(const s of[-1,1]){const a=[s*3.9,35.5+bob,-.4],b=[s*7.6,38.5+bob,-3.6],c=[s*9.2,44+bob,-7.4],d=[s*8.6,49+bob,-10];hd(cqLimb(a,b,1.2,.9,5,BN));hd(cqLimb(b,c,.9,.55,5,BN));hd(cqLimb(c,d,.55,0,5,BN))}
 if(typeof CQSK=='undefined'){const jw=S.jaw*1.6;hd(cqHex([[-2.8,30.6+bob,fz(30.6)-.4],[2.8,30.6+bob,fz(30.6)-.4],[2.2,27.2+bob-jw,fz(30)+.4],[-2.2,27.2+bob-jw,fz(30)+.4],[-2.8,30.6+bob,fz(30.6)-2.4],[2.8,30.6+bob,fz(30.6)-2.4],[2.2,27.2+bob-jw,fz(30)-1.6],[-2.2,27.2+bob-jw,fz(30)-1.6]],OB));
 for(let i=0;i<6;i++){const x=-2+i*.8;hd(sp(x,27.6+bob-jw,fz(30)+.1-Math.abs(x)*.2,.3,-(1.6+((i*5)%3)*.7),4,BN))}}
 vmTurn(H,[0,26+bob,-1],S.hp_,0,S.hr);u(H);
 /* ---- the halo: a broken ring of light behind the head, held up by two thin arms ---- */
 const hc=[0,39+bob,-8],hr=12,spin=S.halo;for(let i=0;i<24;i++){if(i==3||i==4||i==15)continue;const a=spin+i/24*6.2832,x=hc[0]+Math.cos(a)*hr,y=hc[1]+Math.sin(a)*hr,on=(S.hl===undefined?1:S.hl)*24>=(i<12?i*2:(23-i)*2+1);u(bx(x,y,hc[2],3.25,.6,.6,on?AC:OB,{e:on?1:0,rz:a+Math.PI/2}))}
 if(S.hl===undefined||S.hl>.95)for(let i=0;i<12;i++){const a=-spin*1.6+i/12*6.2832;u(bx(hc[0]+Math.cos(a)*8.5,hc[1]+Math.sin(a)*8.5,hc[2]-.4,1.3,.25,.25,GL,{e:1,rz:a+Math.PI/2}))}
 for(const s of[-1,1]){const a=[s*6.5,24+bob,-6.6],m=[s*11,30+bob,-9.4],b=[s*9.4,hc[1]-7.8,hc[2]];u(cqLimb(a,m,.6,.5,4,OB3));u(cqLimb(m,b,.5,.3,4,OB3))}
 const lean=.1+S.lean;vmTurn(U,[0,3,-2],lean,0,S.roll||0);add(U);
 /* ---- the arms: shoulders fixed to the chest, hands where the brain put them ---- */
 const PV=[0,3,-2];for(let k=0;k<2;k++){const s=k?1:-1,sh2=cqAdd(PV,vmRot(cqSub([s*14.6,22.4+bob,-1.4],PV),lean,0,S.roll||0),1),hand=S.hand[k],
  ik=cqIK(sh2,hand,19,20,[s*1,-.25,-.9]),el=ik.e,hh=ik.h;
  add(cqLimb(sh2,el,3.4,2.6,8,OB2));add(cqLimb(el,hh,2.6,2,8,OB2));
  /* bracers and an elbow spike */const fw=cqN(cqSub(hh,el));add(cqLimb(cqAdd(el,fw,6),cqAdd(el,fw,10.5),2.95,2.75,8,GD));add(cqLimb(cqAdd(el,fw,7.5),cqAdd(el,fw,8.4),3.05,3.05,8,AC,1));add(cqLimb(el,cqAdd(el,cqN([s*.6,.3,-1]),6),1.3,0,5,OB3));
  const ua=cqN(cqSub(el,sh2));add(cqLimb(cqAdd(sh2,ua,3),cqAdd(sh2,ua,7),3.75,3.5,8,OB));
  if(S.broken[k]){/* a shattered stump crackling with static */for(let i=0;i<5;i++){const a=i/5*6.2832,dir=cqN([fw[0]+Math.cos(a)*.6,fw[1]+Math.sin(a)*.6,fw[2]+Math.sin(a+1)*.4]);add(cqLimb(hh,cqAdd(hh,dir,2.4+i%2),1,0,3,i%2?AC:OB3,i%2))}add(gm(hh[0],hh[1],hh[2],1.6,1.6,1.2,1.2,5,GL,{e:1,ry:t*4}));continue}
  /* the hand: a broad palm turned down, four long claws curling under, a thumb */
  let f=cqN([hh[0],0,hh[2]]);if(!f[0]&&!f[2])f=[0,0,1];const up=[0,1,0],r=cqX(up,f),Pq=(a,b,c)=>[hh[0]+f[0]*a+r[0]*b,hh[1]+c,hh[2]+f[2]*a+r[2]*b];
  add(cqHex([Pq(-3,-3.2,1),Pq(-3,3.2,1),Pq(3.8,3.6,.6),Pq(3.8,-3.6,.6),Pq(-3,-2.9,-.7),Pq(-3,2.9,-.7),Pq(3.8,3.2,-.5),Pq(3.8,-3.2,-.5)],OB2));
  const curl=S.curl[k];for(let i=0;i<4;i++){const o=-2.7+i*1.8,a=Pq(3.6,o,0),m=Pq(7+(i==1||i==2?.9:0),o*1.2,-1-curl*1.4),b=Pq(9.4+(i==1||i==2?1.1:0),o*1.25,-3-curl*2.4);add(cqLimb(a,m,.75,.6,5,OB3));add(cqLimb(m,b,.6,0,5,BN))}
  add(cqLimb(Pq(0,-s*3.2,0),Pq(2.4,-s*5.8,-1.2),.75,.55,5,OB3));add(cqLimb(Pq(2.4,-s*5.8,-1.2),Pq(4.2,-s*6.9,-2.7),.55,0,5,BN));
  /* a glowing rune on the back of the hand */add(gm(hh[0]+f[0]*.4,hh[1]+1.05,hh[2]+f[2]*.4,1.1,1.1,.15,.1,4,AC,{e:1}))}
 /* its own light: lit from high in front, so the shape reads against the dark nave whatever the room's lighting does; the glowing parts stay full bright */
 const Lx=-.32,Ly=.74,Lz=.59;for(const f of F){if(f.e)continue;const n=f.n,d=n[0]*Lx+n[1]*Ly+n[2]*Lz,k=.34+.66*Math.max(0,d)+.14*Math.max(0,-n[1])+.1*Math.max(0,n[2]);f.c=[Math.min(255,f.c[0]*k)|0,Math.min(255,f.c[1]*k)|0,Math.min(255,f.c[2]*k)|0];f.e=1}
 return F}

/* ---------- the fight ---------- */
const CTD_MSG=['THE CATHEDRAL TREMBLES','VESPERAX, THE STATIC CANTOR','BREAK ITS HANDS. STRIKE THE EYE.','A HAND SHATTERS! STRIKE THE HEART','THE CHOIR AWAKENS','REQUIEM: THE STATIC RISES. CLIMB!','THE STATIC SPITS YOU OUT','THE CANTOR FALLS SILENT','THE CANTOR BREATHES IN','THE HYMN BEGINS: TAKE COVER'];
const CTD_ST=['intro','idle','slam','beam','orbs','pipes','grav','roar','stun','die'];
const ctdHost=()=>!(typeof CLI=='function'&&CLI());
const ctdEase=u=>u<=0?0:u>=1?1:u*u*(3-2*u);
function ctdDm(){const e=CTD&&CTD.e;return e?e.dmg:40}
function startCathedral(){const m=curMap(),c=m.ctd,C=c.C;E=[];B=[];K=[];bossFl=true;PRP=[];CH=[];SH=[];DSP=[];TUR=[];RTU=[];MK=[];WELL=[];SMK=[];PTC=[];RAG.length=0;DEC=[];BDQ.length=0;SPU.length=0;POOLS.length=0;PFQ.length=0;BOLT=[];ET=[];AP=[];ACM=null;acT=0;P.acIn=0;GN=[];P.fo=0;CZ.fill(1);CW.fill(0);CR=[];crT=0;
 const s0=m.sp[0];P.x=s0[0];P.y=s0[1];P.z=s0[2];P.vz=0;P.gr=1;P.cz=P.z;P.pt=0;P.a=s0[3];P.jx=P.jy=0;ex={x:C,y:CTD_C.I0+5,z:.03};open=false;
 /* the boss's own body in the monster list: armoured, about 70% the castle Warden's health per floor, times 3.4 */
 const hp=Math.round(7*65*(1+.3*fl)*fHp(fl)*(typeof BOSSHP=='number'?BOSSHP:1)*3.4),dm=17*(1+.15*fl)*fScl(fl);
 const e={x:C+.001,y:C,z:-12,hp,mhp:hp,r:7,hr:7,sc:42/SW.SS,spd:0,dmg:dm,name:'Vesperax',boss:1,ctd:1,owm:'ctd',traits:[],aggro:1,fa:-Math.PI/2,fa2:-Math.PI/2,cd:9,kind:-1,noReg:1,fly:1,owinv:1};E.push(e);
 CTD={m,c,C,e,t:0,hz:[],msg:'',msgT:0,flood:0,floodV:0,final:0,dead:0,mu:null,pq:0,
  B:{st:'intro',tm:0,cd:3,fa:-Math.PI/2,ph:0,hand:[null,null],ht:[null,null],hhp:[hp*.09,hp*.09],broken:[0,0],eye:0,core:0,lift:0,tilt:0,lean:0,jaw:0,curl:[0,0],last:'',lt:0,summonT:30,flood:0,ltT:0},
  S:null,px:[],lastSend:0,prevE:-1};
 ctdRestHands(CTD.B,1);ctdMkProxies();cfInit();state='play';P.dv=0;P.inv=0;P.falling=0;EZ=P.cz+SW.EYE*(1-.3*(P.cr||0));try{ctdMusic(1)}catch(er){}}
function ctdMsg(i,s){if(!CTD)return;CTD.msg=CTD_MSG[i]||'';CTD.msgT=s||3.2;if(typeof HOSTCO=='function'&&HOSTCO())netSend({t:'ctd',fl,k:'m',n:i,s:s||3.2})}
/* ---- where things are ---- */
function ctdZb(B){return-62*(1-ctdEase(B.lift))-B.tilt*22}/* the model's base height: rising from the pit, sinking as it dies */
function ctdL2W(B,q){const sf=Math.sin(B.fa),cf=Math.cos(B.fa),C=CTD.C;return[C+q[0]*sf+q[2]*cf,C-q[0]*cf+q[2]*sf,ctdZb(B)+q[1]]}
function ctdW2L(B,w){const sf=Math.sin(B.fa),cf=Math.cos(B.fa),dx=w[0]-CTD.C,dy=w[1]-CTD.C;return[dx*sf-dy*cf,w[2]-ctdZb(B),dx*cf+dy*sf]}
function ctdRestL(k){return[k?16.5:-16.5,1.4,10.5]}
function ctdRestHands(B,snap){for(let k=0;k<2;k++){const w=ctdL2W(B,ctdRestL(k));B.ht[k]=w;if(snap||!B.hand[k])B.hand[k]=w.slice()}}
/* points on the body, in the world (for hits, the beam and the orbs) */
function ctdPt(B,q){const PV=[0,3,-2],r=vmRot(cqSub(q,PV),.1+B.lean,0,0);return ctdL2W(B,cqAdd(PV,r,1))}
function ctdEyeW(B){return ctdPt(B,[0,33.5,6.2])}
function ctdCoreW(B){return ctdPt(B,[0,17,8.8])}
/* the boss's hit spots, as extra targets for shots, swings and blasts (CTDX) */
function ctdMkProxies(){const mk=(k,r,mult,hand)=>({ctp:1,k,r,hr:r,sc:1,hp:1,mhp:1,dmg:1,spd:0,x:0,y:0,z:0,traits:[],name:CTD.e.name,main:CTD.e,hand,mult,boss:1});
 CTD.px=[mk('head',4.6,()=>1),mk('eye',1.8,()=>2.5),mk('core',2.9,()=>CTD.B.st=='stun'?3:CTD.B.ph>=1?1.6:.6),mk('h0',3.6,()=>1,0),mk('h1',3.6,()=>1,1)]}
function ctdProxyPos(){const B=CTD.B,SS=SW?SW.SS:1;for(const p of CTD.px){let c,h;if(p.k=='head'){c=ctdPt(B,[0,37,1]);c[2]-=8.5;h=17}else if(p.k=='eye'){c=ctdEyeW(B);c[2]-=2.4;h=4.8}else if(p.k=='core'){c=ctdCoreW(B);c[2]-=3;h=6}else{const k=p.hand;c=B.hand[k].slice();c[2]-=1.4;h=3.4}
  p.x=c[0];p.y=c[1];p.z=c[2];p.sc=h/SS;const M=CTD.e;p.hp=Math.max(1,M.hp);p.mhp=M.mhp;p.dmg=M.dmg;p.spd=0;p.flash=M.flash;p.dead=(p.hand!==undefined&&B.broken[p.hand])||CTD.e.dead||CTD.B.st=='die'||CTD.B.lift<.85?1:0}}
function CTDX(){return CTD&&CTD.px&&CTD.e&&!CTD.e.dead?CTD.px.filter(p=>!p.dead):[]}
function ctdHandDmg(k,a){const B=CTD.B;if(B.broken[k])return;if(!ctdHost()){netSend({t:'ctd',fl,k:'hh',n:k,s:Math.round(a)});return}B.hhp[k]-=a;if(B.hhp[k]<=0)ctdBreakHand(k)}
function ctdBreakHand(k){const B=CTD.B;if(B.broken[k])return;B.broken[k]=1;const h=B.hand[k];try{boom(h[0],h[1],5,h[2]);ctdSnd('shatter',h)}catch(er){}
 if(B.st!='die'&&B.st!='roar'){B.st='stun';B.tm=0;ctdMsg(3,3.5)}}
/* the players it can go after */
function ctdTargets(){const o=[];if(P&&P.hp>0&&!(P.deadT>0))o.push({id:typeof myId!='undefined'&&myId?myId:0,x:P.x,y:P.y,z:P.z||0});if(typeof RP!='undefined'&&CO())for(const p of RP)if(!p.dead&&p.hp!==0&&p.x!==undefined)o.push({id:p.id,x:p.x,y:p.y,z:p.z||0});return o}
function ctdTgtPos(id){if(!id||(typeof myId!='undefined'&&id==myId))return P;if(typeof RP!='undefined')for(const p of RP)if(p.id==id)return p;return P}
/* ---- the opening: the rise, timed to the cutscene (ctdcut.js films it) ----
   0 the nave · 4.2 down into the pit, something stirs · 7.4 it rises · 8.6 the hands grip the rim · 12.1 the eye opens · 12.6 the roar · 14.6 the name · 17.4 the fight */
const CTD_IN={PIT:4.2,RISE:7.4,GRIP:8.6,FACE:11.6,EYE:12.1,ROAR:12.6,NAME:14.6,END:17.4};
function ctdGripW(k){return[CTD.C+(k?9.5:-9.5),CTD.C-CTD_C.PIT-.65,.95]}
function ctdIntro(B,dt){const t=B.tm,I=CTD_IN,cl=v=>Math.max(0,Math.min(1,v)),E_=ctdEase;B.ev=B.ev||{};const ev=(k,at,f)=>{if(t>=at&&!B.ev[k]){B.ev[k]=1;try{f()}catch(er){}}};
 /* how far out of the pit */
 B.lift=t<6?.12:t<I.RISE?.12+.04*E_((t-6)/1.4):t<I.FACE?.16+.74*E_((t-I.RISE)/(I.FACE-I.RISE)):.9+.1*E_((t-I.FACE)/2.4);
 /* turned towards the far corner while it lies in the pit (the camera's down there), then round to face the nave as it rises */
 B.fa=-2.356+.785*E_((t-I.RISE)/2.6);
 /* the eye: dark, a flicker deep down, a dim glow while rising, wide open, then settling */
 B.eye=t<6?0:t<I.RISE?(Math.random()<.35?.55:.08)*cl((t-6)*2):t<I.EYE?.12:t<I.NAME?1:.15+.85*(1-cl((t-I.NAME)/1.5));
 B.jaw=t>=I.ROAR&&t<I.NAME-.2?1:0;B.lean=t>=I.ROAR&&t<I.NAME?-.16*Math.sin(cl((t-I.ROAR)/2)*Math.PI):0;B.core=0;
 /* the hands: hidden below, then up and over the rim, gripping; let go once it stands */
 B.hsp=[22,22];if(t<I.GRIP-.45){ctdRestHands(B,1)}else if(t<I.NAME+.4){for(let k=0;k<2;k++){B.ht[k]=ctdGripW(k);B.hsp[k]=150;B.curl[k]=Math.min(1,B.curl[k]+dt*4);
   const h=B.hand[k],g=B.ht[k];if(!B.ev['g'+k]&&Math.hypot(h[0]-g[0],h[1]-g[1],h[2]-g[2])<.6){B.ev['g'+k]=1;ctdSnd('slam',g);CTD.shk=Math.max(CTD.shk||0,1);
    for(let i=0;i<22;i++){const a=Math.random()*6.2832,v=3+Math.random()*7;try{ptcPush({x:g[0],y:g[1],z:.6,vx:Math.cos(a)*v,vy:Math.sin(a)*v,vz:2+Math.random()*4,life:.9,l0:.9,t:S.dust,s:.7,g:6},0)}catch(er){}}}}}
 else{ctdRestHands(B,0);B.hsp=[14,14];B.curl[0]=B.curl[1]=Math.max(0,B.curl[0]-dt*2)}
 /* static boiling up out of the pit while it rises */
 if(t>I.RISE-.6&&t<I.NAME&&Math.random()<dt*40){const s=(Math.random()*4)|0,u=(Math.random()*2-1)*CTD_C.PIT,C=CTD.C,P_=CTD_C.PIT-.4,x=s==0?C+u:s==1?C+u:s==2?C-P_:C+P_,y=s==0?C-P_:s==1?C+P_:C+u;
  try{ptcPush({x,y,z:-2,vx:(Math.random()-.5)*1.5,vy:(Math.random()-.5)*1.5,vz:6+Math.random()*9,life:1.1,l0:1.1,t:S.spark,s:.45,g:-1},null)}catch(er){}}
 ev('r1',.3,()=>ctdSnd('drone'));ev('r2',I.PIT+.2,()=>ctdSnd('rise'));ev('fl',6,()=>ctdSnd('zap0'));ev('r3',I.RISE,()=>{ctdSnd('rise');ctdSnd('lift')});
 ev('ey',I.EYE,()=>{ctdSnd('eye');CTD.shk=Math.max(CTD.shk||0,.6)});ev('ro',I.ROAR,()=>{ctdSnd('roar');CTD.shk=Math.max(CTD.shk||0,1.4)});ev('nm',I.NAME+.25,()=>ctdSnd('organ'));
 if(t>=I.END){B.st='idle';B.tm=0;B.cd=1.5;B.ev={};ctdRestHands(B,0);ctdMsg(2,4)}}
/* skip to the end of the opening (single player) */
function ctdIntroSkip(){const B=CTD&&CTD.B;if(!B||B.st!='intro')return;B.ev=B.ev||{};for(const k of['r1','r2','fl','r3','ey','ro','nm','g0','g1'])B.ev[k]=1;B.tm=CTD_IN.END-.02;B.lift=1;ctdRestHands(B,1);B.curl=[0,0]}
/* ---- the brain (single player, or the co-op host) ---- */
function ctdHz(h){h.t=0;h.id=(CTD.hzN=(CTD.hzN||0)+1);CTD.hz.push(h);if(typeof HOSTCO=='function'&&HOSTCO()){const o={t:'ctd',fl,k:'hz'};for(const k of['n','x','y','z','a','b','c','d','s','i'])if(h[k]!==undefined)o[k]=h[k];netSend(o)}ctdHzStart(h)}
function ctdAI(dt){const C=CTD,B=C.B,e=C.e,ts=ctdTargets();B.tm+=dt;C.t+=dt;
 const ang=(a,b)=>{let d=b-a;while(d>Math.PI)d-=6.2832;while(d<-Math.PI)d+=6.2832;return d};
 const face=(tx,ty,sp)=>{const want=Math.atan2(ty-C.C,tx-C.C),d=ang(B.fa,want);B.fa+=Math.max(-sp*dt,Math.min(sp*dt,d))};
 const tgt=()=>{if(!ts.length)return null;if(!B.tg||!ts.find(q=>q.id==B.tg.id)||Math.random()<.35)B.tg=ts[(Math.random()*ts.length)|0];return ts.find(q=>q.id==B.tg.id)};
 const hp=e.hp/e.mhp,want=hp<.33?2:hp<.66?1:0;
 /* hands drift to where they're wanted */for(let k=0;k<2;k++){const h=B.hand[k],t=B.ht[k],sp=B.hsp&&B.hsp[k]?B.hsp[k]:22,dx=t[0]-h[0],dy=t[1]-h[1],dz=t[2]-h[2],d=Math.hypot(dx,dy,dz);if(d>1e-3){const m=Math.min(d,sp*dt);h[0]+=dx/d*m;h[1]+=dy/d*m;h[2]+=dz/d*m}}
 B.eye+=((B.st=='beam'&&B.bmCharge?1:B.st=='roar'?1:.15)-B.eye)*Math.min(1,dt*3);B.core+=((B.st=='stun'||B.ph>=1?1:0)-B.core)*Math.min(1,dt*2);B.jaw+=((B.st=='roar'||B.st=='grav'?1:0)-B.jaw)*Math.min(1,dt*4);
 e.owinv=(B.st=='intro'||B.st=='roar'||B.st=='die')?1:0;
 if(B.st=='intro'){ctdIntro(B,dt);return}
 if(B.st=='die'){B.tilt=Math.min(1,B.tm/7);B.lean=-.25*B.tilt;for(let k=0;k<2;k++){const r=ctdRestL(k);B.ht[k]=ctdL2W(B,[r[0]*1.2,r[1]+B.tm*2,r[2]])}if(Math.random()<dt*6){const q=ctdPt(B,[(Math.random()-.5)*22,5+Math.random()*30,Math.random()*6]);try{CTD.selfBoom=1;boom(q[0],q[1],2+Math.random()*3,q[2])}finally{CTD.selfBoom=0}}
  if(B.tm>=7.2&&!C.final){C.final=1;C.flood=0;try{kill(e)}catch(er){}}return}
 /* a new phase: roar, untouchable for three seconds */
 if(want>B.ph&&B.st!='roar'&&B.st!='stun'){B.ph=want;B.st='roar';B.tm=0;ctdRestHands(B,0);ctdSnd('roar');if(B.ph==1){ctdMsg(4,4);B.summonT=0}else{ctdMsg(5,5);ctdHz({n:7,s:1})}return}
 if(B.st=='roar'){B.lean=-.12*Math.sin(Math.min(1,B.tm/3)*Math.PI);if(B.tm>=3){B.st='idle';B.tm=0;B.cd=.6}return}
 if(B.st=='stun'){B.lean=.22*Math.min(1,B.tm*2);for(let k=0;k<2;k++){const r=ctdRestL(k);B.ht[k]=ctdL2W(B,[r[0]*.8,r[1]+1,r[2]*.8])}if(B.tm>=5){B.st='idle';B.tm=0;B.cd=.8;B.lean=0}return}
 B.lean*=Math.exp(-dt*2);
 /* the choir: monsters on the galleries */
 if(B.ph>=1){B.summonT-=dt;if(B.summonT<=0){B.summonT=45;if(E.filter(q=>!q.dead&&!q.ctd).length<4)ctdSummon(3+B.ph)}}
 /* requiem: lightning where you stand */
 if(B.ph>=2&&ts.length){B.ltT-=dt;if(B.ltT<=0){B.ltT=1.25;const p=ts[(Math.random()*ts.length)|0],a=Math.random()*6.2832,r=Math.random()*2.2,x=p.x+Math.cos(a)*r,y=p.y+Math.sin(a)*r;let z=swNearFloor(x,y,p.z+.5);if(z!==z)z=p.z;ctdHz({n:6,x:+x.toFixed(2),y:+y.toFixed(2),z:+z.toFixed(2),a:.95})}}
 const T_=tgt();if(T_)face(T_.x,T_.y,B.st=='beam'&&!B.bmCharge?0:.55+B.ph*.2);
 if(B.st=='idle'){ctdRestHands(B,0);B.hsp=[16,16];B.cd-=dt;if(B.cd>0||!T_)return;
  const reach=d=>d<=42&&T_.z<38,dT=Math.hypot(T_.x-C.C,T_.y-C.C),hands=[0,1].filter(k=>!B.broken[k]);
  const opts=[];if(hands.length&&reach(dT))opts.push(['slam',3]);opts.push(['beam',2+B.ph*.3],['orbs',1.6]);if(B.ph>=1)opts.push(['pipes',2],['grav',B.ph>=2?1.2:.9]);
  let pick=null;for(let tries=0;tries<2;tries++){let tot=0;for(const o of opts)tot+=o[1];let r=Math.random()*tot;for(const o of opts){r-=o[1];if(r<=0){pick=o[0];break}}if(pick!=B.last)break}
  B.last=pick;B.st=pick;B.tm=0;B.tg=T_;B.done=0;B.bmCharge=1;return}
 const cdAfter=[1.7,1.25,.95][B.ph];
 if(B.st=='slam'){/* raise a hand over the target, slam, hold, pull back; phase three slams with both */
  if(!B.done){B.done=1;const ks=[0,1].filter(k=>!B.broken[k]),lx=ctdW2L(B,[T_.x,T_.y,0])[0],side=lx>0?1:0,pick=B.ph>=2&&ks.length==2?ks:[ks.includes(side)?side:ks[0]];B.sl=[];
   pick.forEach((k,j)=>{const tp=j==0?T_:(ts.find(q=>q.id!=T_.id)||T_),ox=j?(Math.random()-.5)*6:0,oy=j?(Math.random()-.5)*6:0;let tz=swNearFloor(tp.x+ox,tp.y+oy,tp.z+.5);if(tz!==tz)tz=tp.z;const x=tp.x+ox,y=tp.y+oy;B.sl.push({k,x,y,z:tz});B.ht[k]=[x,y,tz+11];B.hsp=B.hsp||[22,22];B.hsp[k]=30;ctdHz({n:1,x:+x.toFixed(2),y:+y.toFixed(2),z:+tz.toFixed(2),a:1.35,i:k})});ctdSnd('lift',B.hand[pick[0]])}
  for(const s of B.sl){const k=s.k;if(B.tm<1.2){B.ht[k]=[s.x,s.y,s.z+11];B.hsp[k]=30;B.curl[k]=0}else if(B.tm<2.6){B.ht[k]=[s.x,s.y,s.z+1.15];B.hsp[k]=140;B.curl[k]=1}else{B.hsp[k]=18;const r=ctdL2W(B,ctdRestL(k));B.ht[k]=r;B.curl[k]=0}}
  if(B.tm>=3.4){B.st='idle';B.tm=0;B.cd=cdAfter}return}
 if(B.st=='beam'){/* charge the eye, then sweep */
  if(!B.done){B.done=1;const eye=ctdEyeW(B),dx=T_.x-eye[0],dy=T_.y-eye[1],dT=Math.hypot(dx,dy)||1,a=Math.atan2(dy,dx),sw=1.25+B.ph*.12,dir=Math.random()<.5?-1:1,sl=(T_.z+.55-eye[2])/dT;
   ctdHz({n:2,x:+eye[0].toFixed(2),y:+eye[1].toFixed(2),z:+eye[2].toFixed(2),a:+(a-dir*sw).toFixed(3),b:+(a+dir*sw).toFixed(3),c:+sl.toFixed(4),d:1.6,s:B.ph>=2?1.7:2.2});ctdMsg(9,2.2)}
  B.bmCharge=B.tm<1.6;if(B.tm>=1.6+(B.ph>=2?1.7:2.2)+.3){B.st='idle';B.tm=0;B.cd=cdAfter}return}
 if(B.st=='orbs'){const n=B.ph?9:6;if(!B.done)B.done=0;while(B.done<n&&B.tm>=B.done*.16){const a=(B.done/n)*6.2832,q=ctdPt(B,[Math.cos(a)*10.5,35+Math.sin(a)*10.5,-7.5]),tp=ts[B.done%ts.length]||T_;ctdHz({n:3,x:+q[0].toFixed(2),y:+q[1].toFixed(2),z:+q[2].toFixed(2),s:4.2+B.ph*.6,i:tp.id});B.done++}
  if(B.done==1)ctdSnd('choir');if(B.tm>=n*.16+.8){B.st='idle';B.tm=0;B.cd=cdAfter}return}
 if(B.st=='pipes'){if(!B.done){B.done=1;ctdSnd('organ');for(const p of ts)for(let i=0;i<3;i++){const a=Math.random()*6.2832,r=i?2.6+Math.random()*2:0,x=p.x+Math.cos(a)*r,y=p.y+Math.sin(a)*r;let z=swNearFloor(x,y,p.z+.5);if(z!==z)z=p.z;ctdHz({n:4,x:+x.toFixed(2),y:+y.toFixed(2),z:+z.toFixed(2),a:+(1.15+i*.35).toFixed(2)})}}
  if(B.tm>=2.6){B.st='idle';B.tm=0;B.cd=cdAfter}return}
 if(B.st=='grav'){if(!B.done){B.done=1;ctdMsg(8,2.5);ctdHz({n:5,s:3.6});ctdSnd('inhale')}if(B.tm>=4){B.st='idle';B.tm=0;B.cd=cdAfter}return}
 B.st='idle'}
function ctdSummon(n){const C=CTD,c=C.c,G=[[c.GA,13],[c.GB,13],[c.GC,13]];for(let i=0;i<n;i++){const lv=G[i%3],side=(Math.random()*4)|0,a=CTD_C.I0+12+Math.random()*(CTD_C.I1-CTD_C.I0-24),d=CTD_C.I0+3.5;let x,y;if(side==0){x=a;y=d}else if(side==1){x=a;y=CTD_C.I1-3.5}else if(side==2){x=d;y=a}else{x=CTD_C.I1-3.5;y=a}const z=lv[0]+.03;
  try{if(typeof HOSTCO=='function'&&HOSTCO()){const q=dynSpawn(x,y,z,fl);if(q){q.aggro=1;q.z=z}}else{const q=genEnemy(x,y,fl,1);q.z=z;q.aggro=1;E.push(q)}}catch(er){}try{ptcPush({x,y,z:.4,vx:0,vy:0,vz:0,life:.6,l0:.6,t:S.spark,s:2,g:0},z)}catch(er){}}}
/* ---- the attacks as every player's game plays them ---- */
function ctdHzStart(h){if(h.n==1)ctdSnd('warn',h);if(h.n==2)ctdSnd('charge');if(h.n==4)ctdSnd('pipeWarn',h);if(h.n==6)ctdSnd('zap0',h);if(h.n==7){CTD.flood=1;ctdSnd('flood')}if(h.n==3){h.vx=(Math.random()-.5)*3;h.vy=(Math.random()-.5)*3;h.vz=3}}
function ctdHurt(d,src){if(!P||P.hp<=0)return;try{hurt(d);P.hurt=Math.max(P.hurt||0,.5)}catch(er){}}
function ctdHzStep(h,dt){h.t+=dt;const dm=ctdDm(),me=P,SS=SW?SW.SS:1;
 if(h.n==1){/* slam: the blow, then the ring along the floor */
  if(!h.hit&&h.t>=h.a){h.hit=1;const d=Math.hypot(me.x-h.x,me.y-h.y);if(d<6.5&&Math.abs((me.z||0)-h.z)<3){ctdHurt(dm*1.0);const l=d||1;try{push(P,(me.x-h.x)/l,(me.y-h.y)/l,4)}catch(er){}}
   try{CTD.selfBoom=1;boom(h.x,h.y,4.5,h.z)}finally{CTD.selfBoom=0}ctdSnd('slam',h);for(let i=0;i<26;i++){const a=i/26*6.2832;ptcPush({x:h.x,y:h.y,z:.2,vx:Math.cos(a)*9,vy:Math.sin(a)*9,vz:2+Math.random()*3,life:.7,l0:.7,t:S.dust,s:.6,g:6},h.z)}}
  if(h.hit){const r=(h.t-h.a)*20;h.r=r;if(!h.rh&&r<22){const d=Math.hypot(me.x-h.x,me.y-h.y);if(Math.abs(d-r)<.9&&Math.abs((me.z||0)-h.z)<.5&&P.gr){h.rh=1;ctdHurt(dm*.5)}}if(h.t>h.a+1.2)h.dead=1}return}
 if(h.n==2){/* the hymn: a charge, then a sweep from a to b at slope c */
  if(h.t<h.d){if(!h.cs&&h.t>h.d-.25){h.cs=1}return}const u=(h.t-h.d)/h.s;if(u>1){h.dead=1;return}const a=h.a+(h.b-h.a)*u,c=Math.cos(a),s=Math.sin(a);h.cur=a;h.len=swRay(h.x,h.y,h.z,c,s,h.c,140);if(!(h.len>0))h.len=140;
  if(!h.hm&&me.hp>0){const dx=me.x-h.x,dy=me.y-h.y,dp=Math.hypot(dx,dy),pa=Math.atan2(dy,dx);let df=pa-a;while(df>Math.PI)df-=6.2832;while(df<-Math.PI)df+=6.2832;const lat=Math.abs(Math.sin(df))*dp,bz=h.z+h.c*dp,mz=(me.z||0)+SW.HH*.5;
   if(Math.cos(df)>0&&lat<1.3&&dp<h.len+.3&&Math.abs(mz-bz)<1.4){if(swLosPt(h.x,h.y,h.z,me.x,me.y,mz)){h.hm=1;ctdHurt(dm*1.25)}}}
  if(Math.random()<dt*30){const L=Math.random()*h.len;ptcPush({x:h.x+c*L,y:h.y+s*L,z:h.z+h.c*L,vx:(Math.random()-.5)*3,vy:(Math.random()-.5)*3,vz:Math.random()*2,life:.35,l0:.35,t:S.spark,s:.25,g:2},null)}
  try{const L=h.len;ltPush(h.x+c*L*.98,h.y+s*L*.98,h.z+h.c*L*.98,7,[.7,.9,1],.06,2)}catch(er){}return}
 if(h.n==3){/* an orb of static homing on one player */
  const tp=ctdTgtPos(h.i),tz=(tp.z||0)+SW.HH*.55,dx=tp.x-h.x,dy=tp.y-h.y,dz=tz-h.z,d=Math.hypot(dx,dy,dz)||1,sp=h.s;h.vx+=(dx/d*sp-h.vx)*Math.min(1,dt*1.1);h.vy+=(dy/d*sp-h.vy)*Math.min(1,dt*1.1);h.vz+=(dz/d*sp-h.vz)*Math.min(1,dt*1.1);
  h.x+=h.vx*dt;h.y+=h.vy*dt;h.z+=h.vz*dt;if(h.t>9||(h.t>.6&&!swOpen(h.x,h.y,h.z))){h.dead=1;ctdSnd('pop',h);try{ptcPush({x:h.x,y:h.y,z:h.z,vx:0,vy:0,vz:0,life:.3,l0:.3,t:S.spark,s:1.2,g:0},null)}catch(er){}return}
  const dm_=Math.hypot(me.x-h.x,me.y-h.y,(me.z||0)+SW.HH*.55-h.z);if(dm_<1.05&&me.hp>0){h.dead=1;ctdHurt(dm*.38);ctdSnd('pop',h)}return}
 if(h.n==4){/* an organ pipe: a column of static up through every level */
  if(!h.hit&&h.t>=h.a){h.hit=1;ctdSnd('pipe',h);const d=Math.hypot(me.x-h.x,me.y-h.y);if(d<2.4&&me.hp>0){ctdHurt(dm*.9);P.vz=Math.max(P.vz||0,7.5);P.gr=0}}if(h.t>h.a+.7)h.dead=1;return}
 if(h.n==5){/* the gravity psalm: everyone dragged towards the pit */
  if(h.t>h.s){h.dead=1;return}if(me.hp>0&&state=='play'){const C=CTD.C,dx=C-me.x,dy=C-me.y,d=Math.hypot(dx,dy)||1,k=(3.4*Math.min(1,h.t/.6))*dt;bwMoveAxis(P,0,dx/d*k,SW.PR,SW.HH);bwMoveAxis(P,1,dy/d*k,SW.PR,SW.HH)}
  if(Math.random()<dt*40){const a=Math.random()*6.2832,r=8+Math.random()*30,C=CTD.C;ptcPush({x:C+Math.cos(a)*r,y:C+Math.sin(a)*r,z:Math.random()*30,vx:-Math.cos(a)*9,vy:-Math.sin(a)*9,vz:-1,life:.8,l0:.8,t:S.spark,s:.18,g:0},null)}return}
 if(h.n==6){/* lightning */if(!h.hit&&h.t>=h.a){h.hit=1;ctdSnd('zap',h);const d=Math.hypot(me.x-h.x,me.y-h.y);if(d<2.6&&Math.abs((me.z||0)-h.z)<2.6&&me.hp>0)ctdHurt(dm*.75);try{ltPush(h.x,h.y,h.z+3,12,[.8,.9,1],.15,3)}catch(er){}}if(h.t>h.a+.35)h.dead=1;return}
 if(h.n==7){h.dead=1;return}}

/* ---------- every frame ---------- */
function ctdPose(){const B=CTD.B;return{t:CTD.t,flash:CTD.e.flash||0,ph:B.ph,eye:B.eye,core:B.core,lean:B.lean,roll:0,hp_:-.08+.06*Math.sin(CTD.t*.7),hr:Math.sin(CTD.t*.4)*.06,halo:CTD.t*(B.ph>=2?.5:.16),dim:B.st=='intro'?Math.max(.26,Math.min(1,.26+(B.lift-.17)*3.2)):1,hl:Math.max(0,Math.min(1,(B.lift-.5)/.38)),jaw:B.jaw,
 hand:[ctdW2L(B,B.hand[0]),ctdW2L(B,B.hand[1])],curl:B.curl,broken:B.broken}}
function ctdStep(dt){const C=CTD;if(!C||state!='play')return;const B=C.B,e=C.e;if(C.msgT>0)C.msgT-=dt;
 if(ctdHost()){if(!e.dead)ctdAI(dt);C.lastSend+=dt;if(typeof HOSTCO=='function'&&HOSTCO()&&C.lastSend>=.1){C.lastSend=0;const h0=B.hand[0],h1=B.hand[1];netSend({t:'ctd',fl,k:'p',a:+B.fa.toFixed(3),x:+h0[0].toFixed(2),y:+h0[1].toFixed(2),z:+h0[2].toFixed(2),u:+h1[0].toFixed(2),v:+h1[1].toFixed(2),w:+h1[2].toFixed(2),s:CTD_ST.indexOf(B.st),g:+B.eye.toFixed(2),o:+B.core.toFixed(2),h:B.ph,f:(B.broken[0]?1:0)|(B.broken[1]?2:0),l:+B.lift.toFixed(3),i:+B.tilt.toFixed(3),b:+B.lean.toFixed(3),c:+B.curl[0].toFixed(2),d:+B.curl[1].toFixed(2),j:+B.jaw.toFixed(2)})}}
 else{C.t+=dt;/* a guest follows the host's pose */const N=C.net;if(N){const k=Math.min(1,dt*12);let df=N.a-B.fa;while(df>Math.PI)df-=6.2832;while(df<-Math.PI)df+=6.2832;B.fa+=df*k;for(let q=0;q<2;q++)for(let i=0;i<3;i++)B.hand[q][i]+=(N.h[q][i]-B.hand[q][i])*Math.min(1,dt*15);
   B.eye+=(N.g-B.eye)*k;B.core+=(N.o-B.core)*k;B.lift+=(N.l-B.lift)*k;B.tilt+=(N.i-B.tilt)*k;B.lean+=(N.b-B.lean)*k;B.jaw+=(N.j-B.jaw)*k;B.curl[0]=N.c;B.curl[1]=N.d;B.ph=N.ph;B.st=N.st;B.broken=[N.f&1?1:0,N.f&2?1:0];e.owinv=(B.st=='intro'||B.st=='roar'||B.st=='die')?1:0}}
 e.x=C.C+.001;e.y=C.C;e.z=ctdZb(B)-12;e.kbx=e.kby=0;
 for(const h of C.hz)ctdHzStep(h,dt);C.hz=C.hz.filter(h=>!h.dead);
 C.floodV+=((C.flood?1:0)-C.floodV)*Math.min(1,dt*.6);
 /* the flooded floor burns */if(C.floodV>.5&&P.hp>0&&(P.z||0)<.9&&(Math.abs(P.x-C.C)>CTD_C.PIT+.6||Math.abs(P.y-C.C)>CTD_C.PIT+.6)){C.fT=(C.fT||0)-dt;if(C.fT<=0){C.fT=.5;ctdHurt(ctdDm()*.1);try{ptcPush({x:P.x,y:P.y,z:.1,vx:0,vy:0,vz:1.5,life:.4,l0:.4,t:S.spark,s:.4,g:0},0)}catch(er){}}}
 /* falling into the pit: thrown back out */if(P.hp>0&&(P.z||0)<-6){const a=Math.atan2(P.y-C.C,P.x-C.C)||0,r=CTD_C.PIT+2.6;P.x=C.C+Math.cos(a)*r;P.y=C.C+Math.sin(a)*r;if(Math.abs(P.x-C.C)<CTD_C.PIT+1.5&&Math.abs(P.y-C.C)<CTD_C.PIT+1.5){P.x=C.C;P.y=CTD_C.I0+9}P.z=.03;P.cz=.03;P.vz=0;P.gr=1;ctdHurt(P.mhp*.2);C.msg=CTD_MSG[6];C.msgT=2.5;ctdSnd('spit')}
 if(ctdHost())for(const q of E)if(!q.dead&&!q.ctd&&q.z!==undefined&&q.z<-8){try{silentKill(q,1)}catch(er){q.dead=1}}
 ctdProxyPos();
 try{if(!e.dead&&(B.lift>.2||B.st=='intro'&&B.eye>.05)){const ey=ctdEyeW(B),co=ctdCoreW(B);ltPush(ey[0],ey[1],ey[2],10+B.eye*14,B.ph>=2?[1,.5,.6]:[.7,.85,1],.05,1+B.eye*2);ltPush(co[0],co[1],co[2],8+B.core*8,B.ph>=2?[1,.35,.5]:[.75,.45,1],.05,1.4)}}catch(er){}
 if(!e.dead&&Math.random()<dt*14&&B.lift>.5){const q=ctdPt(B,[(Math.random()-.5)*26,Math.random()*34,4+Math.random()*3]);ptcPush({x:q[0],y:q[1],z:q[2],vx:(Math.random()-.5)*2,vy:(Math.random()-.5)*2,vz:Math.random()*2,life:.4,l0:.4,t:S.spark,s:.35,g:0},null)}}
/* ---- drawing ---- */
let CTDOT=null;function ctdOrbT(){return CTDOT||(CTDOT=mk(g=>{const r=g.createRadialGradient(32,32,1,32,32,30);r.addColorStop(0,'#ffffff');r.addColorStop(.25,'#bff4ff');r.addColorStop(.55,'rgba(176,96,255,.9)');r.addColorStop(1,'rgba(90,30,160,0)');g.fillStyle=r;g.beginPath();g.arc(32,32,30,0,7);g.fill();g.strokeStyle='rgba(255,255,255,.8)';g.lineWidth=1.5;for(let i=0;i<5;i++){const a=i*1.3;g.beginPath();g.moveTo(32,32);g.lineTo(32+Math.cos(a)*24,32+Math.sin(a)*24);g.stroke()}}))}
function ctdRing(r0,r1,n,col){const F=[];for(let i=0;i<n;i++){const a=i/n*6.2832,b=(i+1)/n*6.2832,p=[[Math.cos(a)*r1,0,Math.sin(a)*r1],[Math.cos(b)*r1,0,Math.sin(b)*r1],[Math.cos(b)*r0,0,Math.sin(b)*r0],[Math.cos(a)*r0,0,Math.sin(a)*r0]];F.push({p,n:[0,1,0],c:col,e:1,g:0,bl:1})}return F}
function ctdList(L){const C=CTD;if(!C)return;const B=C.B,e=C.e,item=(mesh,x,y,z,yaw)=>L.push({q:12,cr:{ctdm:1,mesh,x,y,z,s:1,yaw:yaw||0},x,y});
 if(!e.dead&&B.lift>.01){if(!C.mesh||T-C.mT>1/30||C.mFl!==(e.flash>0)){C.mesh=ctdMesh(ctdPose());C.mT=T;C.mFl=e.flash>0}item(C.mesh,C.C,C.C,ctdZb(B),Math.PI/2-B.fa)}
 const pul=.6+.4*Math.sin(T*14);
 for(const h of C.hz){
  if(h.n==1){if(!h.hit){const k=Math.min(1,h.t/h.a);item(ctdRing(6.1,6.5,28,[255,60*pul|0,60]),h.x,h.y,h.z+.06);item(ctdRing(0,6.5*k,20,[150,20,40]),h.x,h.y,h.z+.04)}else if(h.r<22)item(ctdRing(Math.max(0,h.r-.45),h.r+.45,40,[160,240,255]),h.x,h.y,h.z+.08)}
  else if(h.n==2){if(h.t<h.d){const c=Math.cos(h.a),s=Math.sin(h.a),L2=90;item(cqLimb([0,0,0],[c*L2,h.c*L2,s*L2],.12,.12,4,[255,40,70],1),h.x,h.y,h.z)}else if(h.cur!==undefined){const c=Math.cos(h.cur),s=Math.sin(h.cur),L2=h.len||90,end=[c*L2,h.c*L2,s*L2],w=1+.15*Math.sin(T*40);item([...cqLimb([0,0,0],end,.45*w,.4*w,6,[255,255,255],1),...cqLimb([0,0,0],end,1.15*w,1*w,6,B.ph>=2?[255,70,110]:[170,110,255],1)],h.x,h.y,h.z)}}
  else if(h.n==3)L.push({x:h.x,y:h.y,t:ctdOrbT(),s:1.05+.1*Math.sin(T*20+h.id),zb:h.z-.5,fb:1,al:1,pj:1});
  else if(h.n==4){if(!h.hit)item(ctdRing(2.1,2.5,18,[255,140*pul|0,40]),h.x,h.y,h.z+.06);else{const k=1-(h.t-h.a)/.7;item(LM.tb(0,0,0,2.2*k+.2,2.2*k+.2,112,6,[200,250,255],{e:1}),h.x,h.y,-46)}}
  else if(h.n==6){if(!h.hit)item(ctdRing(2.3,2.6,18,[200,230,255*pul|0]),h.x,h.y,h.z+.06);else item(LM.tb(0,0,0,.5,.3,70-h.z,5,[240,250,255],{e:1}),h.x,h.y,h.z)}}
 if(C.floodV>.02){const z=-.3+.42*C.floodV,c=[60+60*pul|0,170+50*pul|0,255],I0=CTD_C.I0,I1=CTD_C.I1,Cc=C.C,Pt=CTD_C.PIT+.7,q=(x0,y0,x1,y1)=>({p:[[x0,0,y0],[x0,0,y1],[x1,0,y1],[x1,0,y0]],n:[0,1,0],c,e:1,g:0,bl:1});
  item([q(I0,I0,I1,Cc-Pt),q(I0,Cc+Pt,I1,I1),q(I0,Cc-Pt,Cc-Pt,Cc+Pt),q(Cc+Pt,Cc-Pt,I1,Cc+Pt)],0,0,z)}}
function ctdHud(){const C=CTD;if(!C||state!='play'||typeof ctx=='undefined')return;const B=C.B;ctx.save();ctx.setTransform(U,0,0,U,0,0);ctx.textAlign='center';ctx.textBaseline='middle';
 const ink=(UIK&&UIK.ink)||'#1a1424',gold=(UIK&&UIK.gold)||'#ffc24a';
 if(C.msgT>0&&C.msg){ctx.globalAlpha=Math.min(1,C.msgT*1.5);ctx.font='10px "DotGothic16",monospace';ctx.lineWidth=3;ctx.strokeStyle=ink;ctx.strokeText(C.msg,LW/2,LH*.3);ctx.fillStyle=C.msg==CTD_MSG[3]||C.msg==CTD_MSG[5]?'#ff7a8a':gold;ctx.fillText(C.msg,LW/2,LH*.3)}
 ctx.globalAlpha=1;if(!C.e.dead&&B.st!='intro'){ctx.font='7px "DotGothic16",monospace';const t=B.st=='stun'?'HEART BARE  x3':B.st=='roar'||B.st=='die'?'':'HANDS '+(2-B.broken[0]-B.broken[1])+'/2   '+(B.ph>=1?'HEART OPEN':'HEART SHIELDED');if(t){ctx.lineWidth=2.5;ctx.strokeStyle=ink;ctx.strokeText(t,LW/2,36);ctx.fillStyle=B.st=='stun'?'#ffd24a':'#d8ccff';ctx.fillText(t,LW/2,36)}}
 ctx.restore()}
/* ---- sounds ---- */
function ctdNz(dur,f,q,vol,src,hp){try{if(!AC||typeof SFX=='undefined'||!sfxInit())return;const A=AC,n=A.currentTime,s=A.createBufferSource();s.buffer=SFX.nz;s.loop=true;const b=A.createBiquadFilter();b.type=hp?'highpass':'bandpass';b.frequency.value=f;b.Q.value=q;const g=A.createGain();let v=vol;if(src&&P){const d=Math.hypot(src.x-P.x,src.y-P.y);v*=1/(1+d/18)}
 g.gain.setValueAtTime(0,n);g.gain.linearRampToValueAtTime(v,n+Math.min(.05,dur*.2));g.gain.exponentialRampToValueAtTime(.001,n+dur);s.connect(b);b.connect(g);g.connect(A.destination);s.start(n);s.stop(n+dur+.05)}catch(e){}}
function ctdSnd(k,src){try{const pt=src&&src.x!==undefined?src:src&&src.length?{x:src[0],y:src[1]}:null;
 if(k=='rise'){snd(38,5,'sawtooth',.16,-6);ctdNz(5,120,.7,.25)}
 else if(k=='roar'){snd(68,1.9,'sawtooth',.22,-28);snd(104,1.6,'square',.07,-50);for(const f of[220,233,330,349])snd(f,1.6,'sine',.03,-f*.08);ctdNz(1.8,400,.6,.3)}
 else if(k=='warn')snd(320,.45,'triangle',.05,-120,pt);
 else if(k=='lift'){snd(55,1.1,'sawtooth',.12,25,pt);ctdNz(1,200,.8,.12,pt)}
 else if(k=='slam'){snd(42,.9,'sawtooth',.28,-18,pt);snd(88,.45,'square',.12,-60,pt);ctdNz(.7,160,.5,.45,pt)}
 else if(k=='charge'){for(const f of[440,554,659,880])snd(f,1.6,'sine',.026,f*.9);ctdNz(1.6,2500,1.2,.08)}
 else if(k=='choir')for(const f of[523,659,784])snd(f,.9,'sine',.028,-20);
 else if(k=='pop')snd(1300,.14,'sine',.035,-900,pt);
 else if(k=='organ')for(const f of[65,98,131,196])snd(f,1.4,'square',.025,0);
 else if(k=='pipeWarn')snd(190,.35,'triangle',.03,220,pt);
 else if(k=='pipe'){snd(80,.7,'sawtooth',.14,420,pt);ctdNz(.6,1800,.7,.22,pt)}
 else if(k=='inhale'){snd(55,3.6,'sawtooth',.12,45);ctdNz(3.6,700,.5,.22)}
 else if(k=='zap0')snd(2300,.18,'square',.018,-900,pt);
 else if(k=='zap'){snd(95,.45,'sawtooth',.16,-40,pt);ctdNz(.35,4000,.4,.35,pt,1)}
 else if(k=='flood'){snd(48,3,'sawtooth',.16,24);ctdNz(3,900,.4,.25)}
 else if(k=='shatter'){snd(900,.55,'square',.06,-700,pt);ctdNz(.6,5000,.5,.3,pt,1);snd(60,.8,'sawtooth',.2,-20,pt)}
 else if(k=='drone'){snd(41,4,'sawtooth',.07,2);snd(61.5,4,'sine',.05,-3);ctdNz(4,90,.6,.14)}
 else if(k=='eye'){snd(1800,.9,'sine',.05,-1500);snd(3600,.5,'square',.012,-3000);ctdNz(.5,6000,.8,.2,null,1)}
 else if(k=='spit')snd(200,.6,'sine',.08,600)}catch(e){}}
/* ---- the music: "Cathedral of Static" (music/floor30_cantor.js holds the song, base64; scripts are the only files this page may load) ---- */
const CTDMU={buf:null,ld:0,src:null,g:null,on:0};
function ctdMusic(on){try{if(!on){CTDMU.on=0;if(CTDMU.g&&AC){const n=AC.currentTime;CTDMU.g.gain.cancelScheduledValues(n);CTDMU.g.gain.setValueAtTime(CTDMU.g.gain.value,n);CTDMU.g.gain.linearRampToValueAtTime(0,n+2.5);const s=CTDMU.src;setTimeout(()=>{try{s&&s.stop()}catch(e){}},2700)}CTDMU.src=null;CTDMU.g=null;return}
 CTDMU.on=1;initAudio();if(!AC)return;if(CTDMU.buf){ctdMusicGo();return}if(CTDMU.ld)return;CTDMU.ld=1;const sc=document.createElement('script');sc.src='music/floor30_cantor.js';sc.onload=()=>{try{const b=atob(window.CTD_MP3||''),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);try{delete window.CTD_MP3}catch(e){window.CTD_MP3=null}
  AC.decodeAudioData(u.buffer).then(buf=>{CTDMU.buf=buf;if(CTDMU.on)ctdMusicGo()}).catch(()=>{CTDMU.ld=0})}catch(e){CTDMU.ld=0}};sc.onerror=()=>{CTDMU.ld=0};document.head.appendChild(sc)}catch(e){}}
function ctdMusicGo(){if(CTDMU.src||!CTDMU.buf||!AC)return;const s=AC.createBufferSource();s.buffer=CTDMU.buf;s.loop=true;const g=AC.createGain();g.gain.value=0;s.connect(g);g.connect(typeof audMus=='function'?audMus():AC.destination);s.start();g.gain.linearRampToValueAtTime(.62,AC.currentTime+3);CTDMU.src=s;CTDMU.g=g;try{if(MUS.el){musCmd('pauseVideo');CTDMU.yt=1}}catch(e){}}
setInterval(()=>{try{if(!CTDMU.g||!AC)return;const want=CTDMU.on&&(state=='play'||state=='pick'||state=='dead')?.62:0,n=AC.currentTime;CTDMU.g.gain.setTargetAtTime(want,n,.25)}catch(e){}},200);
/* ---- co-op messages ---- */
function ctdNet(o){const C=CTD;if(!C||(o.fl|0)!==fl)return;const n=(v,a,b)=>typeof v=='number'&&isFinite(v)?Math.max(a,Math.min(b,v)):0;
 if(o.k=='hh'){if(ctdHost())ctdHandDmg(n(o.n,0,1)|0,n(o.s,0,1e6));return}if(ctdHost())return;
 if(o.k=='p'){C.net={a:n(o.a,-50,50),h:[[n(o.x,-10,200),n(o.y,-10,200),n(o.z,-100,100)],[n(o.u,-10,200),n(o.v,-10,200),n(o.w,-100,100)]],st:CTD_ST[n(o.s,0,9)|0]||'idle',g:n(o.g,0,1),o:n(o.o,0,1),ph:n(o.h,0,2)|0,f:n(o.f,0,3)|0,l:n(o.l,0,1),i:n(o.i,0,1),b:n(o.b,-1,1),c:n(o.c,0,1),d:n(o.d,0,1),j:n(o.j,0,1)};if(!C.netSeen){C.netSeen=1;C.B.fa=C.net.a;C.B.hand=C.net.h.map(q=>q.slice())}return}
 if(o.k=='m'){const i=n(o.n,0,CTD_MSG.length-1)|0;C.msg=CTD_MSG[i];C.msgT=n(o.s,0,10)||3;if(i==1||i==4||i==5)ctdSnd('roar');return}
 if(o.k=='hz'){const h={};for(const k of['n','x','y','z','a','b','c','d','s'])if(typeof o[k]=='number'&&isFinite(o[k]))h[k]=o[k];if(o.i!==undefined)h.i=o.i;h.n=h.n|0;if(h.n<1||h.n>7)return;h.t=0;h.id=(C.hzN=(C.hzN||0)+1);C.hz.push(h);ctdHzStart(h)}}
/* ---- hooks ---- */
addEventListener('load',()=>{
 {const _s=startFloor;startFloor=function(...a){if(CTD){try{ctdMusic(0)}catch(er){}CTD=null}return _s.apply(this,a)}}
 {const _t=title;title=function(...a){if(CTD||CTDMU.on){try{ctdMusic(0)}catch(er){}CTD=null}return _t.apply(this,a)}}
 {const _u=update;update=function(dt){_u(dt);try{if(CTD&&state=='play')ctdStep(Math.min(dt,.05))}catch(er){console.error(er)}}}
 {const _r=render;render=function(...a){const r=_r.apply(this,a);try{if(CTD)ctdHud()}catch(er){}return r}}
 {const _l=swList;swList=function(){const L=_l();try{if(CTD)ctdList(L)}catch(er){console.error(er)}return L}}
 {const _d=drawCrate;drawCrate=function(c,dX,dY,plX,plY,inv,hH,Z){if(c&&c.ctdm)return drawMesh(c.mesh,c.x,c.y,c.z,c.s,c.yaw||0,null,0,dX,dY,plX,plY,inv,hH,Z);return _d(c,dX,dY,plX,plY,inv,hH,Z)}}
 {const _a=aiRun;aiRun=function(e,dt,ts,SCF){if(e&&e.ctd)return;return _a(e,dt,ts,SCF)}}
 /* a shot at a hit spot is a shot at the boss, times that spot's worth; a shot at the body itself is mostly turned by its armour */
 {const _h=hit;hit=function(e,a,w,...r){if(e&&e.ctp){const m=e.main;if(!m||m.dead||!CTD)return;if(e.hand!==undefined&&!m.owinv)ctdHandDmg(e.hand,a);CTD.viaP=1;try{return hit(m,a*e.mult(),w,...r)}finally{CTD.viaP=0}}if(e&&e.ctd&&CTD&&!CTD.viaP&&typeof a=='number')a*=.35;return _h(e,a,w,...r)}}
 /* it doesn't die at once: it sinks back into the pit first */
 {const _k=kill;kill=function(e,...r){if(e&&e.ctd&&CTD&&!CTD.final&&!(e.pup&&e.kconf)){e.hp=Math.max(1,e.hp);if(ctdHost()&&CTD.B.st!='die'){CTD.B.st='die';CTD.B.tm=0;CTD.flood=0;ctdMsg(7,6);ctdSnd('roar');try{ctdMusic(0)}catch(er){}}return}if(e&&e.ctd&&CTD){CTD.final=1;CTD.flood=0;try{ctdMusic(0)}catch(er){}}return _k(e,...r)}}
 /* your blasts hurt the hit spot they go off next to */
 {const _b=boom;boom=function(x,y,r,z){const res=_b(x,y,r,z);try{if(CTD&&!CTD.selfBoom&&CTD.px&&!CTD.e.dead&&state=='play'&&CTD.bT!==T){let best=null,bd=1e9;for(const p of CTDX()){const cz=p.z+p.sc*(SW?SW.SS:1)/2,d=Math.hypot(p.x-x,p.y-y,(z===undefined?cz:z)-cz)-p.r;if(d<bd){bd=d;best=p}}if(best&&bd<r*1.2+.5){CTD.bT=T;hit(best,Math.min(400,28*r*(P.dm||1)),Wp||{k:'boom',dmg:40})}}}catch(er){}return res}}
 {const _om=onMsg;onMsg=function(o){if(o&&o.t=='ctd'){try{ctdNet(o)}catch(er){}return}return _om(o)}}
 if(typeof fmuWanted=='function'){const _f=fmuWanted;fmuWanted=function(){if(CTD)return false;return _f()}}
 {const _b=bmStart;bmStart=function(){if(CTD||CTDF)return;return _b()}}
 {const _g=applyGrad;applyGrad=function(){_g();try{if(CTDF){for(let y=0;y<=H/2;y++){const t=y/(H/2),r=14+t*t*90|0,g=8+t*t*40|0,b=30+t*t*120|0;CL[y]=(255<<24|b<<16|g<<8|r)>>>0}}}catch(er){}}}
});
