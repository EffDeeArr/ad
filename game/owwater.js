/* 0.9.387: rivers and lakes in the open world. Laid with their own dice after the towns, dungeons and the wild are placed (so a saved world keeps
   everything else where it was), steering round towns, buildings and dungeon mouths; where a road crosses, a plank bridge with rails. Shallow enough to wade
   (slowly), the banks cut down into the hills. G.wet: 1 water, 2 bridge, 3 the ring of shore round the water (the water's surface is drawn over it too) */
const OWWL=-.3;
const OWRVN=['Muddy Fork','Bitterroot River','Little Horse Creek','Sweetwater River','Rio Chamiso','Owl Creek','Cutbank River','Sulphur Creek','Rattlesnake River','Dry Bone Creek','Big Lonesome River','Calico Creek','Rio Frio','Wagon Box Fork','Tin Cup Creek'];
const OWLKN=['Coldwater Lake','Mirror Lake','Bitter Lake','Laguna Seca','Lake Despair','Goose Lake','Horsethief Lake','Blue Hole','Salt Lake','Lake Tolliver','Crane Lake','Stillwater'];
function owWaterGen(G,F){const{open,wall,at,bioAt,FENCE}=F,n=G.n,NN=n*n,ct=G.ct,r=mul((G.sd^0x51f15e77)>>>0),ri=(a,b)=>a+Math.floor(r()*(b-a+1));
 const wet=G.wet=new Uint8Array(NN);G.rivers=[];G.lakes=[];const LKN=OWLKN.slice(),RVN=OWRVN.slice();
 const isRoad=i=>(ct[i]==1||ct[i]==23||ct[i]==24)&&!G.g[i];
 /* places water must stay clear of */
 const bad=(x,y)=>{if(x<4||y<4||x>=n-4||y>=n-4)return false;const i=at(x,y);if(G.CMASK[i]||G.keep.has(i))return true;
  for(const T of G.towns)if(x>T.x0-7&&x<T.x1+7&&y>T.y0-7&&y<T.y1+7)return true;
  for(const U of G.ents)if(Math.abs(U.cx-x)<11&&Math.abs(U.cy-y)<11||Math.abs(U.ax-x)<6&&Math.abs(U.ay-y)<6)return true;
  for(const o of G.nogo)if(Math.abs(o[0]-x)<o[2]+3&&Math.abs(o[1]-y)<o[2]+3&&Math.hypot(o[0]-x,o[1]-y)<o[2]+3)return true;return false};
 const chestNear=(x,y,d)=>{for(const c of G.chests.values())if(Math.abs(c.x-x)<d&&Math.abs(c.y-y)<d)return true;for(const c of G.xch)if(Math.abs(c.x-x)<d&&Math.abs(c.y-y)<d)return true;return false};
 /* a coarse map of the no-go ground so the river can steer round it */
 const C8=n>>3,nog=new Uint8Array(C8*C8);for(let cy=0;cy<C8;cy++)for(let cx=0;cx<C8;cx++){const x=cx*8+4,y=cy*8+4;let b=0;for(let k=0;k<5&&!b;k++){const X=x+[0,-3,3,-3,3][k],Y=y+[0,-3,-3,3,3][k];if(bad(X,Y))b=1}nog[cy*C8+cx]=b}
 const nogAt=(x,y)=>{const cx=x>>3,cy=y>>3;return cx<0||cy<0||cx>=C8||cy>=C8?0:nog[cy*C8+cx]};
 /* the cells a stretch of water covers, checked before any of it is laid */
 const cover=(cells,lake)=>{const S=new Map();for(const[x,y,hw]of cells){const R=Math.ceil(hw);for(let dy=-R;dy<=R;dy++)for(let dx=-R;dx<=R;dx++){if(dx*dx+dy*dy>hw*hw+.3)continue;const X=x+dx,Y=y+dy;if(X<3||Y<3||X>=n-3||Y>=n-3)continue;S.set(at(X,Y),1)}}
  let roads=0;for(const i of S.keys()){const x=i%n,y=(i/n)|0;if(bad(x,y)||chestNear(x+.5,y+.5,2))return null;if(isRoad(i))roads++}if(lake&&roads)return null;if(roads>90)return null;return S};
 const lay=S=>{for(const i of S.keys()){if(wet[i])continue;const x=i%n,y=(i/n)|0;if(isRoad(i)){wet[i]=2;continue}open(x,y);wet[i]=1;G.blk[i]=0}};
 /* ---- lakes: a blob of random size ---- */
 const NL=ri(1,2);
 for(let t=0;t<900&&G.lakes.length<NL;t++){const cx=ri(80,n-80),cy=ri(80,n-80),bio=bioAt(cx,cy);if(bio=='blight'||bio=='mount')continue;const R=8+r()*(r()<.45?36:16),k=ri(1,9999);
  if(G.lakes.some(L=>Math.hypot(L.x-cx,L.y-cy)<L.r+R+60))continue;const cells=[],RB=Math.ceil(R)+6;for(let dy=-RB;dy<=RB;dy++)for(let dx=-RB;dx<=RB;dx++){const a=Math.atan2(dy,dx),rr=R*(.72+.5*owVN(Math.cos(a)*1.6+5,Math.sin(a)*1.6+5,k));if(Math.hypot(dx,dy)<=rr)cells.push([cx+dx,cy+dy,.5])}
  const S=cover(cells,1);if(!S)continue;lay(S);G.lakes.push({x:cx+.5,y:cy+.5,r:R,nm:LKN.splice(Math.floor(r()*LKN.length),1)[0]})}
 /* ---- rivers: from one edge of the territory to another (or into a lake), meandering, steering round what's in the way ---- */
 const NR=ri(1,3);
 for(let t=0;t<220&&G.rivers.length<NR;t++){const side=ri(0,3),u=ri(120,n-120),edge=s=>s==0?[u,3]:s==1?[n-4,u]:s==2?[u,n-4]:[3,u];
  const[sx,sy]=edge(side);let tx,ty;if(G.lakes.length&&r()<.4){const L=G.lakes[ri(0,G.lakes.length-1)];tx=L.x;ty=L.y}else{const v=ri(120,n-120),s2=(side+2)%4;[tx,ty]=s2==0?[v,3]:s2==1?[n-4,v]:s2==2?[v,n-4]:[3,v]}
  if(G.rivers.some(R_=>Math.hypot(R_.sx-sx,R_.sy-sy)<220))continue;
  const k=ri(1,9999),pts=[];let x=sx+.5,y=sy+.5,a=Math.atan2(ty-y,tx-x),ok=0;
  for(let s=0;s<5000;s++){pts.push([x,y]);const dd=Math.hypot(tx-x,ty-y);if(dd<3||(s>40&&(x<4||y<4||x>n-4||y>n-4))){ok=1;break}if(G.lakes.some(L=>Math.hypot(L.x-x,L.y-y)<L.r*.5&&s>40)){ok=1;break}
   const want=Math.atan2(ty-y,tx-x)+(owVN(s/70,k,k)-.5)*2.4;let best=a,bc=1e9;
   for(let da=-1.1;da<=1.1;da+=.22){const c=a+da;let pen=0;for(const L of[6,12,20]){if(nogAt(Math.round(x+Math.cos(c)*L),Math.round(y+Math.sin(c)*L)))pen+=(26-L)*4}const dv=Math.atan2(Math.sin(c-want),Math.cos(c-want));const cost=pen+Math.abs(dv)*3+Math.abs(da)*1.5;if(cost<bc){bc=cost;best=c}}
   a=best;x+=Math.cos(a);y+=Math.sin(a);if(x<1||y<1||x>n-1||y>n-1){ok=1;break}}
  if(!ok||pts.length<120)continue;
  const hw0=1.5+r()*2.3,cells=pts.map(([x,y],s)=>[Math.round(x),Math.round(y),hw0+(owVN(s/45,k+3,k)-.5)*1.3]);const S=cover(cells);if(!S)continue;lay(S);
  const mid=pts[pts.length>>1];G.rivers.push({sx,sy,x:mid[0],y:mid[1],nm:RVN.splice(Math.floor(r()*RVN.length),1)[0]})}
 /* bridges: plank decks, with a rail along the road's verges where they cross the water */
 {const rail=[];for(let i=0;i<NN;i++){if(wet[i]!=2)continue;if(ct[i]==24&&[-1,1,-n,n].some(d=>wet[i+d]==1))rail.push(i);ct[i]=3}for(const i of rail)wall(i%n,(i/n)|0,FENCE,.45)}
 /* the shore ring */for(let i=n;i<NN-n;i++){if(wet[i])continue;for(const d of[-1,1,-n,n,-n-1,-n+1,n-1,n+1])if(wet[i+d]==1){wet[i]=3;break}}
 /* the wild's props come out of the water and off the shore; its monsters and chests step out onto dry ground */
 for(const[ck,L]of G.props){if(L.some(p=>wet[p.cell]==1||wet[p.cell]==2))G.props.set(ck,L.filter(p=>{const w=wet[p.cell]==1||wet[p.cell]==2;if(w&&!p.nb)G.blk[p.cell]=0;return !w}))}
 const dry=s=>{const x0=s.x|0,y0=s.y|0;if(!wet[at(x0,y0)])return;for(let d=1;d<14;d++)for(let dy=-d;dy<=d;dy++)for(let dx=-d;dx<=d;dx++){const X=x0+dx,Y=y0+dy;if(X<3||Y<3||X>=n-3||Y>=n-3)continue;const i=at(X,Y);if(!wet[i]&&!G.g[i]&&!G.blk[i]){s.x=X+.5;s.y=Y+.5;return}}};
 for(const L of G.spawn.values())for(const s of L)dry(s);for(const s of G.xsp||[])dry(s)}
/* after the hills: the beds and banks cut down into the ground */
function owGenX4(G){const wet=G.wet;if(!wet||!G.VH)return;const n=G.n,NN=n*n,vk=n+1,VH=G.VH,old=VH.slice();
 /* how far each cell is from water (water cells: how far from land), out to 16 */
 const D=new Uint8Array(NN).fill(255),q=new Int32Array(NN);let h=0,t=0;for(let i=0;i<NN;i++)if(wet[i]==1){D[i]=0;q[t++]=i}
 while(h<t){const i=q[h++],dd=D[i];if(dd>=16)continue;const x=i%n;for(const d of[-1,1,-n,n]){if(d==-1&&x==0||d==1&&x==n-1)continue;const j=i+d;if(j<0||j>=NN||D[j]<=dd+1)continue;D[j]=dd+1;q[t++]=j}}
 const L=new Uint8Array(NN).fill(255);h=0;t=0;for(let i=0;i<NN;i++)if(wet[i]==1)for(const d of[-1,1,-n,n]){const j=i+d;if(j>=0&&j<NN&&wet[j]!=1){L[i]=1;q[t++]=i;break}}
 while(h<t){const i=q[h++],dd=L[i];if(dd>=8)continue;for(const d of[-1,1,-n,n]){const j=i+d;if(j<0||j>=NN||wet[j]!=1||L[j]<=dd+1)continue;L[j]=dd+1;q[t++]=j}}
 const ch=new Uint8Array(NN);
 for(let y=1;y<n;y++)for(let x=1;x<n;x++){const cs=[(y-1)*n+x-1,(y-1)*n+x,y*n+x-1,y*n+x];let nW=0,dm=255,lm=255,brg=0;for(const c of cs){if(wet[c]==1){nW++;lm=Math.min(lm,L[c])}if(wet[c]==2)brg=1;dm=Math.min(dm,D[c])}
  if(dm>16)continue;const o=y*vk+x,ramp=k=>OWWL-.12+.22*k+.03*k*k;let z;
  /* a bridge's deck: level, a little over the water, the road sloping down to it from the banks */
  if(brg)z=Math.max(OWWL+.4,ramp(Math.max(1,dm)));else if(nW==4)z=-.5-Math.min(.2,(lm-1)*.1);else if(nW)z=OWWL-.12;else z=ramp(dm);z=Math.min(VH[o],z);
  if(z<VH[o]){VH[o]=z;for(const c of cs)ch[c]=1}}
 for(let i=0;i<NN;i++){if(!ch[i])continue;const x=i%n,y=(i/n)|0,o=y*vk+x,a=VH[o],b=VH[o+1],c=VH[o+vk],d=VH[o+vk+1];
  if(G.g[i])G.WHM[i]+=Math.max(a,b,c,d)-Math.max(old[o],old[o+1],old[o+vk],old[o+vk+1]);else G.FH[i]+=(a+b+c+d-old[o]-old[o+1]-old[o+vk]-old[o+vk+1])/4}
 /* the map's picture is drawn after this: water in blue, bridges in plank brown (done in owWaterImg) */}
function owWaterImg(G){const wet=G.wet;if(!wet||!G.img)return;const n=G.n,img=G.img;for(let i=0;i<n*n;i++){const w=wet[i];if(w!=1&&w!=2)continue;const o=i*4;let c;if(w==2)c=[150,112,72];else{const k=Math.min(1,(-G.FH[i]-.3)*1.6);c=[84-k*20,150-k*30,206-k*20]}img[o]=c[0];img[o+1]=c[1];img[o+2]=c[2]}}

/* ---------------- drawing the water: one flat sheet per row of wet cells ---------------- */
function owWaterTex(){const C=owTexBase(),M=C.m;return M.owwater||(M.owwater=mkT(g=>{g.fillStyle='#3f86c8';g.fillRect(0,0,64,64);const r=wRng(71);
 for(let i=0;i<26;i++){const x=r()*64,y=r()*64,w=6+r()*14;g.fillStyle=i%3?'rgba(120,190,240,.55)':'rgba(30,90,160,.5)';g.fillRect(x,y,w,1.5);if(x+w>64)g.fillRect(x-64,y,w,1.5)}
 g.fillStyle='rgba(235,250,255,.8)';for(let i=0;i<10;i++){const x=r()*62,y=r()*62;g.fillRect(x,y,2.5,1)}}))}
{const _g=owG3d;owG3d=function(o){_g(o);try{const G=OWG,wet=G&&G.wet;if(!wet)return;const n=G.n,T=o.mat(owWaterTex()),z=OWWL;
 for(let y=o.WY0;y<o.WY1;y++){let x=o.WX0;while(x<o.WX1){const i=y*n+x;if(!(wet[i]==1||wet[i]==3&&!G.g[i])){x++;continue}let x1=x+1;while(x1<o.WX1){const j=y*n+x1;if(!(wet[j]==1||wet[j]==3&&!G.g[j]))break;x1++}
  o.quad([[x,y,z],[x1,y,z],[x1,y+1,z],[x,y+1,z]],[[x/2,y/2],[x1/2,y/2],[x1/2,(y+1)/2],[x/2,(y+1)/2]],T,1,[0,0,1]);x=x1}}}catch(er){console.error(er)}}}

/* ---------------- wading: slow going, a splash now and then ---------------- */
const owInWater=()=>{if(!OWG||!OWG.wet||!OWA||OWA.k!='world')return false;const i=(P.y|0)*OWWS+(P.x|0);return(OWG.wet[i]==1||OWG.wet[i]==3)&&(P.z||0)<OWWL-.05};
{const _rk=owRideK;owRideK=()=>{const k=_rk();if(!owInWater())return k;return k*(OW&&OW.horse&&OW.horse.rid?.75:.6)}}
let OWSPL=0;
{const _sp=owStep;owStep=function(dt){_sp(dt);if(!OW||!OWA||state!='play'||OWA.k!='world')return;if(owInWater()){const mv=keys&&(keys.KeyW||keys.KeyA||keys.KeyS||keys.KeyD);OWSPL-=dt;if(mv&&OWSPL<=0){OWSPL=.32+Math.random()*.2;snd(260+Math.random()*120,.12,'sawtooth',.012,-200)}}
 /* the rivers' and lakes' names as you come to them */
 const i=(P.y|0)*OWWS+(P.x|0);if(OWG.wet&&OWG.wet[i]==1&&!OWA.wnm){let b=null,bd=1e9;for(const R of(OWG.rivers||[]).concat(OWG.lakes||[])){const d=Math.hypot(R.x-P.x,R.y-P.y)-(R.r||0);if(d<bd){bd=d;b=R}}
  OWA.wnm=1;if(b&&OWA.ban.t<=0&&b!==OWA.wlast){OWA.wlast=b;OWA.ban={t:3,nm:b.nm,sub:b.r?'Lake':'River'}}}else if(OWG.wet&&!OWG.wet[i])OWA.wnm=0}}
{const _md=owMapDraw;owMapDraw=function(cv){_md(cv);if(!OWG||!OW)return;const c=cv.getContext('2d'),k=cv.width/OWWS,ex_=(x,y)=>OW.exp[((y/OWCS)|0)*OWNC+((x/OWCS)|0)];c.save();c.textAlign='center';c.textBaseline='middle';c.font='italic 11px serif';c.fillStyle='rgba(20,60,120,.85)';
 for(const R of(OWG.rivers||[]).concat(OWG.lakes||[]))if(ex_(R.x,R.y))c.fillText(R.nm,R.x*k,R.y*k+(R.r?0:-8));c.restore()}}
