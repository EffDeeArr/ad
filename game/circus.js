/* ===== circus.js (0.9.491): the circus floor. A travelling fairground at dusk, generated fresh every time:
   a loop road round the edge, a carousel plaza in the middle, crooked paths from the plaza to the loop, clusters of striped tents with alleys
   between them, a hall of mirrors (a little maze), a wagon yard, and the big top in one corner (the exit is in its ring).
   Its own performers (jugglers, stilt walkers, acrobats, fire breathers, knife throwers, strongmen) and the Ringmaster as the floor's top dog,
   two fairground games (Whack-a-Mole, the Shooting Gallery) and a lot of props. Single player and co-op, never PvP.
   Built on the city world (like the noir floor): the layout goes in g/ct, the walls get painted canvas, and circG3d adds the roofs. ===== */
let CIRC=0,CIRCD=null,CIRCFORCE=0,CWHT=null;const CIRC_P=.04;
const CIRCT={n:'Circus',city:1,w:[],f:2,c:300,cl:.12,fk:.14};
function circMode(){return(!DM&&!NET||CO())&&!MAPT&&!(typeof OW!='undefined'&&OW)}
/* about 4% of the regular floors (never the fixed ones, the space elevator or the teleporter floor) */
function circRoll(f){f=f|0;if(f<2||f>29||f%5==0||f==14||f==29)return 0;if(CIRCFORCE)return CIRCFORCE==f?1:0;return mul(((seed|0)^0x7c1c05)+f*48271)()<CIRC_P?1:0}
const ciH=(a,b,c)=>{let h=Math.imul(a|0,374761393)^Math.imul(b|0,668265263)^Math.imul((c|0)+11,1274126177);h=Math.imul(h^(h>>>13),1274126177);return((h^(h>>>16))>>>0)/4294967296};
/* wall materials: 0-4 tents in five colour schemes, 5 the big top, 6 the fence round the grounds, 7 mirrors, 8 the wagon-yard boards */
const CIM=[{a:[200,40,52],b:[242,236,224],t:[230,180,60]},{a:[46,96,184],b:[240,206,80],t:[240,240,232]},{a:[34,138,90],b:[242,236,224],t:[230,180,60]},{a:[122,58,154],b:[240,206,80],t:[242,236,224]},{a:[236,128,40],b:[242,236,224],t:[200,40,52]},
 {a:[196,30,42],b:[246,240,228],t:[236,188,64]},{k:'fence'},{k:'mirror'},{k:'boards'}];
const CI_TN=['FORTUNES','FREAK SHOW','MENAGERIE','PROPS','MIRRORS','TOP SHOT','STRONGMAN','CURIOS'];

/* ---------- the layout ---------- */
function genCircus(){const n=N;g=new Uint8Array(n*n).fill(1);ct.fill(0);AL=[];/* 0.9.494: no pits here: clear what an earlier floor left (it made the path check fail, so most props never went in) */try{pit.fill(0)}catch(e){}try{brg.fill(0)}catch(e){}
 const inb=(x,y)=>x>=1&&y>=1&&x<=n-2&&y<=n-2,I=(x,y)=>y*n+x,op=(x,y,t)=>{if(!inb(x,y))return;g[I(x,y)]=0;ct[I(x,y)]=t};
 const L0=2,L1=n-3;/* the loop road: two cells wide just inside the fence */
 for(let y=L0;y<=L1;y++)for(let x=L0;x<=L1;x++)if(x<=L0+1||x>=L1-1||y<=L0+1||y>=L1-1)op(x,y,1);
 /* which side the gate is on, and the big top and the wagon yard in the corners away from it */
 const gs=ri(0,3),corner=[[0,0],[1,0],[1,1],[0,1]];/* gate side 0 top, 1 right, 2 bottom, 3 left */
 const farC=gs==0?[2,3]:gs==1?[3,0]:gs==2?[0,1]:[1,2];const btC=corner[pk(farC)],ydC=corner.find((c,k)=>!farC.includes(k)&&R()<.5)||corner[(farC[0]+2)%4];
 const BW=ri(10,12),BH=ri(10,12),bx0=btC[0]?L1-1-BW:L0+2,by0=btC[1]?L1-1-BH:L0+2,BT={x:bx0,y:by0,w:BW,h:BH};
 const YW=ri(8,10),YH=ri(6,8),yx0=ydC[0]?L1-1-YW:L0+2,yy0=ydC[1]?L1-1-YH:L0+2;let YD={x:yx0,y:yy0,w:YW,h:YH};
 if(!(YD.x+YD.w<BT.x||BT.x+BT.w<YD.x||YD.y+YD.h<BT.y||BT.y+BT.h<YD.y))YD=null;
 /* the plaza in the middle */
 const PW=9,PH=8,px0=(n>>1)-4+ri(-2,2),py0=(n>>1)-4+ri(-2,2),PL={x:px0,y:py0,w:PW,h:PH};
 const inR=(r,x,y)=>r&&x>=r.x&&x<r.x+r.w&&y>=r.y&&y<r.y+r.h,padR=(r,p)=>r&&{x:r.x-p,y:r.y-p,w:r.w+2*p,h:r.h+2*p};
 if(inR(padR(BT,1),PL.x,PL.y)||inR(padR(BT,1),PL.x+PL.w,PL.y+PL.h)){PL.x=Math.max(L0+3,Math.min(L1-3-PW,(n>>1)-4-(btC[0]?3:-3)));PL.y=Math.max(L0+3,Math.min(L1-3-PH,(n>>1)-4-(btC[1]?3:-3)))}
 for(let y=PL.y;y<PL.y+PL.h;y++)for(let x=PL.x;x<PL.x+PL.w;x++)op(x,y,4);
 /* the big top: a ring of canvas, sawdust inside; two ways in */
 for(let y=BT.y;y<BT.y+BT.h;y++)for(let x=BT.x;x<BT.x+BT.w;x++){const e=x==BT.x||y==BT.y||x==BT.x+BT.w-1||y==BT.y+BT.h-1;if(e){g[I(x,y)]=1;ct[I(x,y)]=0}else op(x,y,3)}
 const btCx=BT.x+(BT.w>>1),btCy=BT.y+(BT.h>>1);
 /* entrance 1 faces the plaza, entrance 2 faces the loop road on the outer side */
 const ent=[];{const dx=(PL.x+PL.w/2)-(BT.x+BT.w/2),dy=(PL.y+PL.h/2)-(BT.y+BT.h/2);let e1,e2;
  if(Math.abs(dx)>Math.abs(dy)){const ex_=dx<0?BT.x:BT.x+BT.w-1,ey=btCy-1+ri(0,1);e1=[[ex_,ey],[ex_,ey+1],dx<0?-1:1,0];const ox=dx<0?BT.x+BT.w-1:BT.x;e2=[[ox,btCy-1],[ox,btCy],dx<0?1:-1,0]}
  else{const ey_=dy<0?BT.y:BT.y+BT.h-1,ex2=btCx-1+ri(0,1);e1=[[ex2,ey_],[ex2+1,ey_],0,dy<0?-1:1];const oy=dy<0?BT.y+BT.h-1:BT.y;e2=[[btCx-1,oy],[btCx,oy],0,dy<0?1:-1]}
  for(const e of[e1,e2]){for(const[x,y]of[e[0],e[1]])op(x,y,3);ent.push(e)}}
 /* the wagon yard: gravel (the wagons go in as props) */
 if(YD)for(let y=YD.y;y<YD.y+YD.h;y++)for(let x=YD.x;x<YD.x+YD.w;x++)op(x,y,5);
 /* the gate: a short lane out through the fence on the gate side */
 const gx=gs==0||gs==2?(n>>1)+ri(-3,3):gs==1?n-2:1,gy=gs==1||gs==3?(n>>1)+ri(-3,3):gs==0?1:n-2;
 if(gs==0||gs==2){for(let y=gs==0?1:L1;y<=(gs==0?L0:n-2);y++)for(const x of[gx,gx+1])op(x,y,1)}else{for(let x=gs==3?1:L1;x<=(gs==3?L0:n-2);x++)for(const y of[gy,gy+1])op(x,y,1)}
 const GATE={x:gx+(gs==0||gs==2?1:.5),y:gy+(gs==1||gs==3?1:.5),side:gs};
 /* crooked paths: from the plaza out to the loop road, each turning a few times; one goes to the big top's front door */
 const isLoop=(x,y)=>x<=L0+1||x>=L1-1||y<=L0+1||y>=L1-1,blockBT=(x,y)=>inR(BT,x,y);
 const carve=(x,y,ax)=>{op(x,y,1);if(ax)op(x+1,y,1);else op(x,y+1,1)};
 const walk=(x,y,dx,dy,goal)=>{let steps=0,turnT=ri(3,6);while(steps++<90){if(!inb(x,y))break;if(blockBT(x,y)||blockBT(x+(dy?1:0),y+(dx?1:0)))break;carve(x,y,dy!=0);AL.push({x,y});
   if(goal&&Math.abs(x-goal[0])+Math.abs(y-goal[1])<=1)break;if(steps>2&&isLoop(x,y))break;
   if(--turnT<=0){turnT=ri(3,6);/* a sidestep: a few cells across, then on again */const s=R()<.5?-1:1,len=ri(2,4);for(let k=0;k<len;k++){const nx=x+(dy?s:0),ny=y+(dx?s:0);if(!inb(nx,ny)||blockBT(nx,ny)||blockBT(nx+(dy?1:0),ny+(dx?1:0)))break;x=nx;y=ny;carve(x,y,dy!=0)}}
   if(goal){/* bend towards the goal */if(dx&&Math.abs(goal[0]-x)<1){dx=0;dy=Math.sign(goal[1]-y)||1}else if(dy&&Math.abs(goal[1]-y)<1){dy=0;dx=Math.sign(goal[0]-x)||1}}
   x+=dx;y+=dy}};
 const mx=PL.x+(PL.w>>1),my=PL.y+(PL.h>>1);
 walk(mx,PL.y-1,0,-1);walk(mx-1,PL.y+PL.h,0,1);walk(PL.x-1,my,-1,0);walk(PL.x+PL.w,my-1,1,0);
 walk(PL.x-1,PL.y+1,-1,0);walk(PL.x+PL.w,PL.y+PL.h-2,1,0);
 /* the path to the big top's plaza door */{const e=ent[0],tx=e[0][0]-e[2],ty=e[0][1]-e[3];let x=tx,y=ty;for(let k=0;k<60;k++){op(x,y,1);op(x+(e[3]?1:0),y+(e[2]?1:0),1);if(inR(PL,x,y)||(g[I(x,y)]==0&&ct[I(x,y)]==1&&k>1&&isLoop(x,y)))break;const ddx=mx-x,ddy=my-y;if(Math.abs(ddx)>Math.abs(ddy)&&k%5!=4)x+=Math.sign(ddx);else y+=Math.sign(ddy)||1}}
 {const e=ent[1];for(let k=1;k<6;k++){const x=e[0][0]+e[2]*k,y=e[0][1]+e[3]*k;if(!inb(x,y))break;op(x,y,1);op(x+(e[3]?1:0),y+(e[2]?1:0),1);if(isLoop(x,y))break}}
 /* the gaps between the paths: open straw with clusters of tents and alleys between them */
 const seen=new Uint8Array(n*n),regs=[];
 for(let y=L0+2;y<=L1-2;y++)for(let x=L0+2;x<=L1-2;x++){const i=I(x,y);if(seen[i]||!g[i]||inR(BT,x,y))continue;const q=[i],cells=[];seen[i]=1;while(q.length){const c=q.pop();cells.push(c);const cx=c%n,cy=c/n|0;for(const[dx,dy]of[[1,0],[-1,0],[0,1],[0,-1]]){const ax=cx+dx,ay=cy+dy;if(ax<L0+2||ay<L0+2||ax>L1-2||ay>L1-2)continue;const j=I(ax,ay);if(seen[j]||!g[j]||inR(BT,ax,ay))continue;seen[j]=1;q.push(j)}}regs.push(cells)}
 regs.sort((a,b)=>b.length-a.length);
 const bid=new Int16Array(n*n),bs=[];HP=Array.from({length:9},(_,k)=>k);CB=[];tid(0,null);
 let mirrors=null;const names=[...CI_TN].sort(()=>R()-.5);let shopDone=0;
 for(const cells of regs){for(const c of cells)op(c%n,c/n|0,2);
  /* one big gap becomes the hall of mirrors: a little maze of mirror walls */
  let mcells=null;if(!mirrors&&cells.length>=40){const cs=new Set(cells);for(let t=0;t<60&&!mcells;t++){const c=cells[(R()*cells.length)|0],x=c%n,y=c/n|0,w=7,h=6;const rc=[];let ok=1;for(let yy=y;yy<y+h&&ok;yy++)for(let xx=x;xx<x+w&&ok;xx++){const j=I(xx,yy);if(!cs.has(j))ok=0;else rc.push(j)}if(ok)mcells=rc}}
  if(mcells){let x0=1e9,y0=1e9,x1=-1,y1=-1;for(const c of mcells){x0=Math.min(x0,c%n);x1=Math.max(x1,c%n);y0=Math.min(y0,c/n|0);y1=Math.max(y1,c/n|0)}
   {mirrors={x0,y0,x1,y1};const set=new Set(mcells),rest=cells.filter(c=>!set.has(c));for(const c of mcells){g[c]=tid(7,null,0);ct[c]=0}
    /* the maze: carve on a 2-cell lattice */const vis=new Set(),st=[[x0+(x0%2?0:1),y0+(y0%2?0:1)]];const cut=(x,y)=>{const i=I(x,y);if(set.has(i)){g[i]=0;ct[i]=2}};
    if(set.has(I(st[0][0],st[0][1]))){cut(st[0][0],st[0][1]);vis.add(st[0]+'');while(st.length){const[x,y]=st[st.length-1],nb=[[2,0],[-2,0],[0,2],[0,-2]].map(([a,b])=>[x+a,y+b]).filter(([a,b])=>set.has(I(a,b))&&!vis.has(a+','+b));if(!nb.length){st.pop();continue}const[a,b]=nb[(R()*nb.length)|0];cut((x+a)>>1,(y+b)>>1);cut(a,b);vis.add(a+','+b);st.push([a,b])}}
    /* open the edges that touch a path, so you can walk in from more than one side */let opened=0;for(const c of mcells){const x=c%n,y=c/n|0;if(!g[c])continue;for(const[dx,dy]of[[1,0],[-1,0],[0,1],[0,-1]]){const j=I(x+dx,y+dy);if(!set.has(j)&&!g[j]&&opened<5&&R()<.35){const back=I(x-dx,y-dy);if(set.has(back)&&!g[back]){g[c]=0;ct[c]=2;opened++}}}}
    for(const c of mcells){if(!g[c])AL.push({x:c%n,y:c/n|0})}cells.length=0;for(const c of rest)cells.push(c)}}
  /* tents: rectangles 2-4 wide, with a cell of straw round each one */
  /* 0.9.494: tents you can walk into: 4-6 by 4-5, a canvas wall round the edge and a doorway; a few small solid ones too */
  const set=new Set(cells),free=c=>set.has(c)&&g[c]==0&&ct[c]==2;const want=Math.max(1,Math.round(cells.length/16));let made=0;
  for(let t=0;t<want*30&&made<want;t++){const c=cells[(R()*cells.length)|0],x=c%n,y=c/n|0,big=t<want*22,w=big?ri(4,6):ri(2,3),h=big?ri(4,5):ri(2,3);let ok=1;
   for(let yy=y-1;yy<=y+h&&ok;yy++)for(let xx=x-1;xx<=x+w&&ok;xx++){const j=I(xx,yy);const inside=xx>=x&&xx<x+w&&yy>=y&&yy<y+h;if(inside&&!free(j))ok=0;else if(!inside&&g[j]&&!set.has(j))ok=1;else if(!inside&&set.has(j)&&g[j])ok=0}
   if(!ok)continue;const mat=pk([0,1,2,3,4]),hol=w>=4&&h>=4;bs.push({xa:x,xb:x+w-1,ya:y,yb:y+h-1,mat,name:null,kind:hol?pk(['dome','point','point']):pk(['dome','point','booth']),hol});const id=bs.length;
   for(let yy=y;yy<y+h;yy++)for(let xx=x;xx<x+w;xx++){const edge=xx==x||yy==y||xx==x+w-1||yy==y+h-1;bid[I(xx,yy)]=id;if(hol&&!edge){g[I(xx,yy)]=0;ct[I(xx,yy)]=3}else g[I(xx,yy)]=1}made++}}
 /* names over some tent doors; one tent is the shop */
 const doorSide=b=>{const sides=[];const mx_=(b.xa+b.xb)>>1,my_=(b.ya+b.yb)>>1;if(b.yb+1<n&&!g[I(mx_,b.yb+1)])sides.push([mx_,b.yb]);if(b.ya-1>0&&!g[I(mx_,b.ya-1)])sides.push([mx_,b.ya]);if(!g[I(b.xa-1,my_)])sides.push([b.xa,my_]);if(!g[I(b.xb+1,my_)])sides.push([b.xb,my_]);return sides};
 const withDoor=bs.filter(b=>doorSide(b).length);
 /* a hollow tent gets its doorway now: the middle of a side that faces open ground (the shop tent stays shut: its door is the shop's) */
 const hollowDoor=b=>{const d=doorSide(b);if(!d.length){/* no way in: fill it back in */b.hol=0;for(let yy=b.ya;yy<=b.yb;yy++)for(let xx=b.xa;xx<=b.xb;xx++){g[I(xx,yy)]=1;ct[I(xx,yy)]=0}return}const[dx,dy]=d[(R()*d.length)|0];g[I(dx,dy)]=0;ct[I(dx,dy)]=3;bid[I(dx,dy)]=0;b.door=[dx,dy]};
 {const near=withDoor.slice().sort((a,b)=>Math.hypot((a.xa+a.xb)/2-mx,(a.ya+a.yb)/2-my)-Math.hypot((b.xa+b.xb)/2-mx,(b.ya+b.yb)/2-my));if(near.length){const sh=near[Math.min(near.length-1,ri(0,2))];sh.name='SHOP+';shopDone=1;
   if(sh.hol){/* the shop tent is shut: fill it back in */sh.hol=0;for(let yy=sh.ya;yy<=sh.yb;yy++)for(let xx=sh.xa;xx<=sh.xb;xx++){g[I(xx,yy)]=1;ct[I(xx,yy)]=0}}}}
 for(const b of bs)if(b.hol)hollowDoor(b);
 for(const b of withDoor){if(b.name||b.hol||R()<.35||!names.length)continue;b.name=names.shift()}
 /* the walls as wall types */
 for(let i=0;i<n*n;i++){if(!g[i])continue;const x=i%n,y=i/n|0;
  if(g[i]>1&&CB[g[i]-1]&&CB[g[i]-1].h==7)continue;/* mirrors already set */
  if(inR(BT,x,y)){const front=ent.some(e=>Math.abs(x-e[0][0])+Math.abs(y-e[0][1])==1||Math.abs(x-e[1][0])+Math.abs(y-e[1][1])==1);g[i]=tid(5,front?'BIGTOP':null,0);continue}
  const id=bid[i];if(id){const b=bs[id-1],d=doorSide(b).some(([a,c])=>a==x&&c==y);g[i]=b.hol?tid(b.mat,null,1):tid(b.mat,d&&b.name?b.name:null,0);continue}
  const yard=YD&&x>=YD.x-1&&x<=YD.x+YD.w&&y>=YD.y-1&&y<=YD.y+YD.h;g[i]=tid(yard?8:6,null,0)}
 CSHOP=CB.findIndex(c=>c.n=='SHOP+')+1;
 /* 0.9.494: the fence, the yard boards and the tents are low walls (one storey of canvas or pickets, then sky or the tent's roof); the big top and the mirrors stay tall */
 CWHT=new Float32Array(n*n);for(let i=0;i<n*n;i++){if(!g[i])continue;const c=CB[g[i]-1];if(!c)continue;if(c.h<=4||c.h==6||c.h==8)CWHT[i]=1.5}ARC=null;
 /* rooms: the gate first (where you start), then the plaza, the loop road sides, the gaps, the yard, the big top last */
 rooms=[];const RM=(x,y,w,h,o)=>{const r=Object.assign({x,y,w,h,cx:x+(w>>1),cy:y+(h>>1)},o||{});rooms.push(r);return r};
 {const lx=Math.max(L0,Math.min(L1-4,(GATE.x|0)-2)),ly=Math.max(L0,Math.min(L1-4,(GATE.y|0)-2));RM(lx,ly,4,4)}
 RM(PL.x,PL.y,PL.w,PL.h);RM(L0,L0,L1-L0+1,2);RM(L0,L1-1,L1-L0+1,2);RM(L0,L0+2,2,L1-L0-3);RM(L1-1,L0+2,2,L1-L0-3);
 for(const cells of regs.slice(0,8)){let x0=1e9,y0=1e9,x1=-1,y1=-1;for(const c of cells){if(g[c])continue;x0=Math.min(x0,c%n);x1=Math.max(x1,c%n);y0=Math.min(y0,c/n|0);y1=Math.max(y1,c/n|0)}if(x1>=x0)RM(x0,y0,x1-x0+1,y1-y0+1)}
 if(YD)RM(YD.x,YD.y,YD.w,YD.h);RM(BT.x+1,BT.y+1,BT.w-2,BT.h-2,{bigtop:1});
 for(const r of rooms){r.cx=Math.min(r.x+r.w-1,Math.max(r.x,r.cx));r.cy=Math.min(r.y+r.h-1,Math.max(r.y,r.cy));if(g[I(r.cx,r.cy)]){/* move the centre onto open ground */let best=null,bd=1e9;for(let y=r.y;y<r.y+r.h;y++)for(let x=r.x;x<r.x+r.w;x++){if(g[I(x,y)])continue;const d=Math.hypot(x-r.cx,y-r.cy);if(d<bd){bd=d;best=[x,y]}}if(best){r.cx=best[0];r.cy=best[1]}}}
 mg.fillStyle='#1a1424';mg.fillRect(0,0,n,n);const mc=['','#9c7a4c','#7a8a4a','#e0c48a','#c9a46a','#6e6058'];for(let i=0;i<n*n;i++)if(!g[i]&&ct[i]){mg.fillStyle=mc[ct[i]]||'#888';mg.fillRect(i%n,i/n|0,1,1)}
 BLD={bid,bs};CIRCD={BT,YD,PL,GATE,ent,mirrors,L0,L1,btC:[btCx+.5,btCy+.5],bulbs:[],games:[]}}

/* ---------- textures ---------- */
const ciC=(c,k)=>`rgb(${Math.min(255,c[0]*k)|0},${Math.min(255,c[1]*k)|0},${Math.min(255,c[2]*k)|0})`;
function ciCanvas(m,name,plain){return mkT(g=>{const M=CIM[m];
 if(M.k=='fence'){/* a painted picket fence with a dark woodland behind it */g.fillStyle='#1c1630';g.fillRect(0,0,64,64);for(let i=0;i<14;i++){const x=ciH(i,m,3)*64,h=20+ciH(m,i,4)*30;g.fillStyle=i%2?'#241d3a':'#2c2446';g.beginPath();g.moveTo(x-10,40);g.lineTo(x,40-h);g.lineTo(x+10,40);g.fill()}
  for(let k=0;k<8;k++){const x=k*8+1,c=k%2?[226,62,64]:[242,236,224],lean=(ciH(k,m,7)-.5)*.16,top=26+ciH(m,k,8)*5;g.save();g.translate(x+3,64);g.rotate(lean);g.fillStyle=ciC(c,.9);g.beginPath();g.moveTo(-3.2,0);g.lineTo(-2.6,top-64+4);g.lineTo(0,top-64);g.lineTo(2.8,top-64+5);g.lineTo(3,0);g.closePath();g.fill();g.fillStyle='rgba(0,0,0,.22)';g.fillRect(1.8,top-60,1,60);g.restore()}
  g.fillStyle='#5a3a26';g.fillRect(0,40,64,3);g.fillRect(0,54,64,3);return}
 if(M.k=='mirror'){const gr=g.createLinearGradient(0,0,64,64);gr.addColorStop(0,'#cfd8f0');gr.addColorStop(.45,'#8e9ac0');gr.addColorStop(.55,'#f4f6ff');gr.addColorStop(1,'#6a74a0');g.fillStyle=gr;g.fillRect(0,0,64,64);
  g.fillStyle='rgba(255,255,255,.55)';g.beginPath();g.moveTo(8,64);g.lineTo(22,0);g.lineTo(28,0);g.lineTo(14,64);g.fill();g.fillStyle='rgba(255,255,255,.3)';g.beginPath();g.moveTo(34,64);g.lineTo(44,0);g.lineTo(47,0);g.lineTo(37,64);g.fill();
  g.strokeStyle='#d8b050';g.lineWidth=4;g.strokeRect(2,2,60,60);g.strokeStyle='#8a6a28';g.lineWidth=1;g.strokeRect(4,4,56,56);return}
 if(M.k=='boards'){g.fillStyle='#4a3424';g.fillRect(0,0,64,64);for(let k=0;k<8;k++){g.fillStyle=ciC([110,76,50],.8+ciH(k,m,9)*.35);g.fillRect(k*8,0,7,64);g.fillStyle='rgba(0,0,0,.3)';g.fillRect(k*8+7,0,1,64)}g.fillStyle='#2a1c14';g.fillRect(0,14,64,3);g.fillRect(0,46,64,3);return}
 /* tent canvas: wide stripes that hang in soft folds, a scalloped valance along the top, and the hem pegged at the bottom */
 /* hand-cut stripes: the edges wander a little, and each one is a touch narrower at the top (nothing ruler-straight) */
 const sw=m==5?8:10,edge=(k,y)=>k*sw+Math.sin(y*.11+k*1.7+m)*1.4+(y/64-.5)*(k%2?.8:-.6);g.fillStyle=ciC(M.b,1);g.fillRect(0,0,64,64);
 for(let k=-1;k<=64/sw;k++){const c=k%2?M.b:M.a;g.fillStyle=ciC(c,.92);g.beginPath();g.moveTo(edge(k,0),0);for(let y=8;y<=64;y+=8)g.lineTo(edge(k,y),y);for(let y=64;y>=0;y-=8)g.lineTo(edge(k+1,y),y);g.closePath();g.fill();
  /* the fold: a soft dark line down one side of each stripe and a highlight down the middle */g.fillStyle='rgba(0,0,0,.14)';g.beginPath();g.moveTo(edge(k+1,0)-2,0);for(let y=8;y<=64;y+=8)g.lineTo(edge(k+1,y)-2,y);for(let y=64;y>=0;y-=8)g.lineTo(edge(k+1,y),y);g.closePath();g.fill();
  g.fillStyle='rgba(255,255,255,.08)';g.beginPath();for(let y=0;y<=64;y+=8){const x=(edge(k,y)+edge(k+1,y))/2;y?g.lineTo(x,y):g.moveTo(x-1,0)}for(let y=64;y>=0;y-=8)g.lineTo((edge(k,y)+edge(k+1,y))/2+2,y);g.closePath();g.fill()}
 if(!plain){g.fillStyle=ciC(M.t,1);for(let k=0;k<4;k++){g.beginPath();g.arc(k*16+8,2,8,0,Math.PI);g.fill()}g.fillStyle=ciC(M.t,.7);g.fillRect(0,0,64,2);
  g.fillStyle='#3a2a1a';g.fillRect(0,60,64,4);for(let k=0;k<4;k++){g.fillStyle='#d8c8a0';g.fillRect(k*16+6,58,3,6)}}
 if(name&&!plain){const shop=name=='SHOP+',big=name=='BIGTOP';/* the door flap, tied back, warm light inside */
  g.fillStyle='#1a0e0a';g.beginPath();g.moveTo(32,14);g.lineTo(18,60);g.lineTo(46,60);g.closePath();g.fill();g.fillStyle='rgba(255,190,90,.75)';g.beginPath();g.moveTo(32,22);g.lineTo(24,60);g.lineTo(40,60);g.closePath();g.fill();
  g.fillStyle=ciC(M.a,.75);g.beginPath();g.moveTo(32,14);g.lineTo(16,60);g.lineTo(22,60);g.lineTo(30,30);g.fill();g.beginPath();g.moveTo(32,14);g.lineTo(48,60);g.lineTo(42,60);g.lineTo(34,30);g.fill();
  g.fillStyle=ciC(M.t,1);g.fillRect(20,38,4,3);g.fillRect(40,38,4,3);
  const txt=shop?'SHOP':big?'BIG TOP':name;g.font='bold '+(txt.length>8?7:9)+'px "DotGothic16",monospace';g.textAlign='center';g.textBaseline='middle';const tw=Math.min(60,g.measureText(txt).width+8);
  g.fillStyle='#2a1c14';g.fillRect(32-tw/2-1,3,tw+2,12);g.fillStyle=shop?'#f0d050':'#f6ecd4';g.fillRect(32-tw/2,4,tw,10);g.fillStyle=shop?'#7a1a14':'#5a1a20';g.fillText(txt,32,9.5)}})}
function ciFloorT(k){return mkT(g=>{const base=[[0,0,0],[156,118,76],[132,128,70],[226,196,138],[186,148,98],[96,88,80]][k];g.fillStyle=ciC(base,1);g.fillRect(0,0,64,64);
 for(let i=0;i<340;i++){const x=ciH(i,k,1)*64,y=ciH(k,i,2)*64,v=.78+ciH(i,i,k)*.4;g.fillStyle=ciC(base,v);g.fillRect(x,y,1+(i%3==0),1)}
 if(k==1){/* trodden dirt: wheel ruts and footprints */g.fillStyle='rgba(60,40,24,.25)';g.fillRect(14,0,4,64);g.fillRect(46,0,4,64);for(let i=0;i<10;i++){g.fillStyle='rgba(60,40,24,.2)';g.beginPath();g.ellipse(ciH(i,3,4)*64,ciH(3,i,5)*64,2,3.5,ciH(i,i,6)*3,0,7);g.fill()}}
 if(k==2){/* straw over grass */for(let i=0;i<90;i++){const x=ciH(i,7,1)*64,y=ciH(7,i,2)*64,a=ciH(i,7,3)*3.14;g.strokeStyle=i%3?'rgba(230,200,110,.8)':'rgba(90,120,50,.8)';g.lineWidth=1;g.beginPath();g.moveTo(x,y);g.lineTo(x+Math.cos(a)*5,y+Math.sin(a)*5);g.stroke()}}
 if(k==3){/* sawdust */for(let i=0;i<120;i++){g.fillStyle='rgba(255,240,200,.5)';g.fillRect(ciH(i,9,1)*64,ciH(9,i,2)*64,1,1)}}
 if(k==4){/* the plaza: boards in a fan pattern */g.fillStyle='rgba(60,36,20,.35)';for(let r=0;r<8;r++)g.fillRect(0,r*8+7,64,1);for(let r=0;r<8;r++)for(let c=0;c<4;c++)g.fillRect(c*16+(r%2?8:0),r*8,1,8)}
 /* litter: tickets and peanut shells */if(k!=5)for(let i=0;i<(k==4?6:3);i++){const x=ciH(i,k,11)*60,y=ciH(k,i,12)*60;if(i%2){g.fillStyle='#e8c040';g.save();g.translate(x,y);g.rotate(ciH(i,k,13)*6);g.fillRect(-3,-1.5,6,3);g.fillStyle='#b03030';g.fillRect(-1,-1.5,1,3);g.restore()}else{g.fillStyle='#c09060';g.beginPath();g.ellipse(x,y,1.6,1,0,0,7);g.fill()}}})}
function circTex(){TX=CB.map(c=>ciCanvas(c.h,c.n,c.open?1:0));TU=CB.map(c=>c.h==6||c.h==8?ciTreeline(c.h):ciCanvas(c.h,null,1));CT=[null,ciFloorT(1),ciFloorT(2),ciFloorT(3),ciFloorT(4),ciFloorT(5)];RT=ciFloorT(5);
 const D=CIRCD;if(D){D.roofs=[0,1,2,3,4,5].map(m=>ciCanvas(m,null,1));D.trim=mkT(g=>{g.fillStyle='#e8c040';g.fillRect(0,0,64,64);g.fillStyle='#b88a20';for(let k=0;k<8;k++)g.fillRect(k*8,0,4,64)});D.wood=mkT(g=>{g.fillStyle='#6a4428';g.fillRect(0,0,64,64);for(let k=0;k<8;k++){g.fillStyle=k%2?'#7a5232':'#5e3c22';g.fillRect(0,k*8,64,7)}});
  D.bulb=mkT(g=>{g.fillStyle='#fff2b0';g.fillRect(0,0,64,64);g.fillStyle='#ffd060';g.beginPath();g.arc(32,32,26,0,7);g.fill()});D.wire=mkT(g=>{g.fillStyle='#6a4632';g.fillRect(0,0,64,64)});
  D.flag=[[200,40,52],[46,96,184],[240,206,80],[34,138,90],[122,58,154]].map(c=>mkT(g=>{g.fillStyle=ciC(c,1);g.fillRect(0,0,64,64)}));
  D.ring=mkT(g=>{g.fillStyle='#b02030';g.fillRect(0,0,64,64);g.fillStyle='#f0d050';for(let k=0;k<4;k++)g.fillRect(k*16,0,8,64)});
  D.sky=mkT(g=>{const gr=g.createLinearGradient(0,0,0,64);gr.addColorStop(0,'#3a1f56');gr.addColorStop(1,'#1e1430');g.fillStyle=gr;g.fillRect(0,0,64,64)})}}

/* ---------- 3D: tent roofs, the big top, bunting and bulb strings ---------- */
function circG3d(o){const D=CIRCD;if(!D||!GR||!GR.city||GR.shop)return;const{quad,mat,top}=o,n=N;
 const tri=(a,b,c,t,sh,nr,uv)=>quad([a,b,c,c],uv||[[0,1],[1,1],[.5,0],[.5,0]],mat(t),sh,nr);
 const pyr=(x0,y0,x1,y1,z0,h,t,inside)=>{const cx=(x0+x1)/2,cy=(y0+y1)/2,ap=[cx,cy,z0+h],P=[[x0,y0],[x1,y0],[x1,y1],[x0,y1]];
  for(let k=0;k<4;k++){const a=P[k],b=P[(k+1)%4],ex=b[0]-a[0],ey=b[1]-a[1],L=Math.hypot(ex,ey),nx=ey/L,ny=-ex/L,w=Math.max(1,Math.round(L));
   tri([a[0],a[1],z0],[b[0],b[1],z0],ap,t,.75+.25*Math.abs(nx*.6+ny*.8),[nx,ny,.6],[[0,1],[w,1],[w/2,0],[w/2,0]]);if(inside)tri([b[0],b[1],z0],[a[0],a[1],z0],ap,t,.55,[-nx,-ny,-.6],[[0,1],[w,1],[w/2,0],[w/2,0]])}};
 const cone=(cx,cy,r,z0,h,t,seg,inside)=>{for(let k=0;k<seg;k++){const a0=k/seg*6.2832,a1=(k+1)/seg*6.2832,am=(a0+a1)/2,A=[cx+Math.cos(a0)*r,cy+Math.sin(a0)*r,z0],B=[cx+Math.cos(a1)*r,cy+Math.sin(a1)*r,z0],ap=[cx,cy,z0+h];
   tri(A,B,ap,t,.7+.3*Math.abs(Math.cos(am-.7)),[Math.cos(am),Math.sin(am),.5],[[k,1],[k+1,1],[k+.5,0],[k+.5,0]]);if(inside)tri(B,A,ap,t,.5,[-Math.cos(am),-Math.sin(am),-.5],[[k+1,1],[k,1],[k+.5,0],[k+.5,0]])}};
 const pole=(x,y,z0,z1,t,r)=>{r=r||.03;for(const[a,b,nx,ny]of[[[x-r,y-r],[x+r,y-r],0,-1],[[x+r,y-r],[x+r,y+r],1,0],[[x+r,y+r],[x-r,y+r],0,1],[[x-r,y+r],[x-r,y-r],-1,0]])quad([[a[0],a[1],z0],[b[0],b[1],z0],[b[0],b[1],z1],[a[0],a[1],z1]],[[0,0],[1,0],[1,1],[0,1]],mat(t),.6,[nx,ny,0])};
 const flag=(x,y,z,t,ph)=>{const s=.18;quad([[x,y,z],[x+s*Math.cos(ph),y+s*Math.sin(ph),z-.05],[x+s*Math.cos(ph),y+s*Math.sin(ph),z-.07],[x,y,z-.14]],[[0,0],[1,0],[1,1],[0,1]],mat(t),1,[0,0,1]);quad([[x,y,z-.14],[x+s*Math.cos(ph),y+s*Math.sin(ph),z-.07],[x+s*Math.cos(ph),y+s*Math.sin(ph),z-.05],[x,y,z]],[[0,1],[1,1],[1,0],[0,0]],mat(t),.8,[0,0,1])};
 /* every tent: a roof shaped by its kind (pointed, dome-ish, or a flat booth with a scalloped edge) and a pennant on top */
 for(const b of BLD.bs){if(!g[b.ya*n+b.xa])continue;const top=1.5,ins=true;/* 0.9.498: always both sides, so the underside of the eaves shows from the ground *//* 0.9.494: tent roofs sit on the low canvas walls; a tent you can walk into shows its roof from inside too */const t=D.roofs[b.mat],x0=b.xa-.06,y0=b.ya-.06,x1=b.xb+1.06,y1=b.yb+1.06,w=x1-x0,d=y1-y0,cx=(x0+x1)/2,cy=(y0+y1)/2;
  if(b.kind=='point'){const h=1.1+Math.max(w,d)*.25;pyr(x0,y0,x1,y1,top,h,t,ins);pole(cx,cy,top+h-.05,top+h+.45,D.wood,.02);flag(cx,cy,top+h+.45,pk(D.flag),ciH(b.xa,b.ya,1)*6)}
  else if(b.kind=='dome'){const h1=.55,h2=.8+Math.max(w,d)*.22,k_=.5,ix0=cx-(cx-x0)*k_,iy0=cy-(cy-y0)*k_,ix1=cx+(x1-cx)*k_,iy1=cy+(y1-cy)*k_;
   /* 0.9.498: a bell roof that sits on the walls: a steep skirt from the wall tops to a smaller square, then a tall point */
   {const A=[[x0,y0],[x1,y0],[x1,y1],[x0,y1]],B=[[ix0,iy0],[ix1,iy0],[ix1,iy1],[ix0,iy1]];for(let q=0;q<4;q++){const a0=A[q],a1=A[(q+1)%4],b0=B[q],b1=B[(q+1)%4],ex=a1[0]-a0[0],ey=a1[1]-a0[1],L=Math.hypot(ex,ey),nx=ey/L,ny=-ex/L,wq=Math.max(1,Math.round(L));
     quad([[a0[0],a0[1],top],[a1[0],a1[1],top],[b1[0],b1[1],top+h1],[b0[0],b0[1],top+h1]],[[0,1],[wq,1],[wq*.75,.45],[wq*.25,.45]],mat(t),.8,[nx,ny,.5]);quad([[a1[0],a1[1],top],[a0[0],a0[1],top],[b0[0],b0[1],top+h1],[b1[0],b1[1],top+h1]],[[0,1],[wq,1],[wq*.75,.45],[wq*.25,.45]],mat(t),.55,[-nx,-ny,-.5])}}
   pyr(ix0,iy0,ix1,iy1,top+h1,h2,t,ins);pole(cx,cy,top+h1+h2-.05,top+h1+h2+.35,D.wood,.02);flag(cx,cy,top+h1+h2+.35,pk(D.flag),ciH(b.xb,b.ya,2)*6)}
  else{const h=.45;pyr(x0,y0,x1,y1,top,h,t);for(const[a,c]of[[[x0,y0],[x1,y0]],[[x1,y0],[x1,y1]],[[x1,y1],[x0,y1]],[[x0,y1],[x0,y0]]]){const L=Math.hypot(c[0]-a[0],c[1]-a[1]),k=Math.max(2,Math.round(L*3));for(let j=0;j<k;j++){const u0=j/k,u1=(j+1)/k,p0=[a[0]+(c[0]-a[0])*u0,a[1]+(c[1]-a[1])*u0],p1=[a[0]+(c[0]-a[0])*u1,a[1]+(c[1]-a[1])*u1],pm=[(p0[0]+p1[0])/2,(p0[1]+p1[1])/2];tri([p0[0],p0[1],top+.005],[p1[0],p1[1],top+.005],[pm[0],pm[1],top-.12],D.trim,.9,[0,0,1])}}}}
 /* the big top: a huge striped cone over the whole ring (you see it from inside too), a crown of poles and flags round the top */
 {const B=D.BT,cx=B.x+B.w/2,cy=B.y+B.h/2,r=Math.hypot(B.w,B.h)/2*.98,H1=1.2,H2=2.6;cone(cx,cy,r,top,H1,D.roofs[5],24,1);cone(cx,cy,r*.45,top+H1,H2,D.roofs[5],20,1);
  /* the skirt between the walls and the cone */for(const[a,c]of[[[B.x,B.y],[B.x+B.w,B.y]],[[B.x+B.w,B.y],[B.x+B.w,B.y+B.h]],[[B.x+B.w,B.y+B.h],[B.x,B.y+B.h]],[[B.x,B.y+B.h],[B.x,B.y]]]){const steps=Math.round(Math.hypot(c[0]-a[0],c[1]-a[1]));for(let s=0;s<steps;s++){const p0=[a[0]+(c[0]-a[0])*s/steps,a[1]+(c[1]-a[1])*s/steps],p1=[a[0]+(c[0]-a[0])*(s+1)/steps,a[1]+(c[1]-a[1])*(s+1)/steps];const q=p=>{const dx=p[0]-cx,dy=p[1]-cy,l=Math.hypot(dx,dy)||1;return[cx+dx/l*r,cy+dy/l*r]};const c0=q(p0),c1=q(p1);quad([[p0[0],p0[1],top],[p1[0],p1[1],top],[c1[0],c1[1],top],[c0[0],c0[1],top]],[[0,0],[1,0],[1,1],[0,1]],mat(D.roofs[5]),.7,[0,0,1]);quad([[c0[0],c0[1],top-.002],[c1[0],c1[1],top-.002],[p1[0],p1[1],top-.002],[p0[0],p0[1],top-.002]],[[0,0],[1,0],[1,1],[0,1]],mat(D.roofs[5]),.45,[0,0,-1])}}
  pole(cx,cy,top+H1+H2-.1,top+H1+H2+.9,D.wood,.04);flag(cx,cy,top+H1+H2+.9,D.flag[0],.3);
  for(let k=0;k<8;k++){const a=k/8*6.2832,px=cx+Math.cos(a)*r*.98,py=cy+Math.sin(a)*r*.98;pole(px,py,top-.02,top+.55,D.wood,.025);flag(px,py,top+.55,D.flag[k%5],a)}
  /* inside: the king poles holding the roof, and the sawdust ring's painted curb */
  for(const s of[-1,1])pole(cx+s*.9,cy,0,top+H1+.4,D.ring,.06);
  const rr=Math.min(B.w,B.h)/2-2.2;for(let k=0;k<28;k++){const a0=k/28*6.2832,a1=(k+1)/28*6.2832,P0=[cx+Math.cos(a0)*rr,cy+Math.sin(a0)*rr],P1=[cx+Math.cos(a1)*rr,cy+Math.sin(a1)*rr],Q0=[cx+Math.cos(a0)*(rr+.18),cy+Math.sin(a0)*(rr+.18)],Q1=[cx+Math.cos(a1)*(rr+.18),cy+Math.sin(a1)*(rr+.18)];
   quad([[P0[0],P0[1],0],[P1[0],P1[1],0],[P1[0],P1[1],.16],[P0[0],P0[1],.16]],[[0,0],[1,0],[1,1],[0,1]],mat(D.ring),.8,[-Math.cos(a0),-Math.sin(a0),0]);quad([[P0[0],P0[1],.16],[P1[0],P1[1],.16],[Q1[0],Q1[1],.16],[Q0[0],Q0[1],.16]],[[0,0],[1,0],[1,1],[0,1]],mat(D.ring),1,[0,0,1]);quad([[Q1[0],Q1[1],0],[Q0[0],Q0[1],0],[Q0[0],Q0[1],.16],[Q1[0],Q1[1],.16]],[[0,0],[1,0],[1,1],[0,1]],mat(D.ring),.7,[Math.cos(a0),Math.sin(a0),0])}}
 /* bulb strings: sagging between the bulb poles that line the paths; a bulb every half cell */
 for(const s of D.strings||[]){const[a,b]=s,steps=Math.max(4,Math.round(Math.hypot(b[0]-a[0],b[1]-a[1])*2)),za=1.98,sag=.28;let prev=null;/* 0.9.497: hung from the lamp tops (they were 1.5 above them, floating) */
  for(let k=0;k<=steps;k++){const u=k/steps,x=a[0]+(b[0]-a[0])*u,y=a[1]+(b[1]-a[1])*u,z=za-sag*4*u*(1-u),p=[x,y,z];if(prev){const w=.014;quad([[prev[0],prev[1],prev[2]+w],[x,y,z+w],[x,y,z-w],[prev[0],prev[1],prev[2]-w]],[[0,0],[1,0],[1,1],[0,1]],mat(D.wire),.6,[0,0,1]);const dx=x-prev[0],dy=y-prev[1],L=Math.hypot(dx,dy)||1,ox=-dy/L*w,oy=dx/L*w;quad([[prev[0]-ox,prev[1]-oy,prev[2]],[x-ox,y-oy,z],[x+ox,y+oy,z],[prev[0]+ox,prev[1]+oy,prev[2]]],[[0,0],[1,0],[1,1],[0,1]],mat(D.wire),.6,[0,0,1])}prev=p;
   if(k%1==0&&k>0&&k<steps){const r=.05;quad([[x-r,y,z-.02],[x+r,y,z-.02],[x+r,y,z-.09],[x-r,y,z-.09]],[[0,0],[1,0],[1,1],[0,1]],mat(D.bulb),1.2,[0,-1,0]);quad([[x,y-r,z-.02],[x,y+r,z-.02],[x,y+r,z-.09],[x,y-r,z-.09]],[[0,0],[1,0],[1,1],[0,1]],mat(D.bulb),1.2,[-1,0,0])}}}}

/* ---------- props ---------- */
let CIMS=null;
function circMeshes(){if(CIMS)return CIMS;const M=[],B=(x,y,z,w,h,d,c,o)=>vmBox(x,y,z,w,h,d,c,o),C=(x,y,z,r,h,c,o)=>vmCyl(x,y,z,r,h,c,o);
 const RED=[200,40,52],WH=[242,236,224],GD=[232,184,60],BL=[46,96,184],YL=[240,206,80],GN=[34,138,90],PU=[122,58,154],OR=[236,128,40],WD=[110,72,44],DK=[38,30,34],MT=[150,150,160],BR=[86,56,34];
 const stripes=(f,cx,cz,r,y0,h,n,a,b)=>{for(let k=0;k<n;k++){const ang=k/n*6.2832;f.push(...B(cx+Math.cos(ang)*r,y0+h/2,cz+Math.sin(ang)*r,.08,h,.08,k%2?a:b,{ry:-ang}))}};
 /* 0 the carousel: a round base, a turning ring of horses on brass poles, a striped canopy with a scalloped edge and a flag */
 {const f=[];f.push(...C(0,.06,0,1.5,.12,[200,170,120],{n:20}),...C(0,.13,0,1.42,.02,GD,{n:20}),...C(0,.9,0,.3,1.6,RED,{n:12}),...C(0,1.72,0,1.6,.1,GD,{n:20}));
  for(let k=0;k<20;k++){const a=k/20*6.2832;f.push(...vmBox(Math.cos(a)*1.55,1.66,Math.sin(a)*1.55,.24,.12,.06,k%2?RED:WH,{ry:-a+1.57}))}
  /* the canopy: stepped tiers, red and white, like a cake */for(const[r,y,c]of[[1.62,1.84,WH],[1.32,1.98,RED],[1.0,2.1,WH],[.68,2.2,RED],[.38,2.29,WH]])f.push(...C(0,y,0,r,.14,c,{n:20}));
  f.push(...C(0,2.3,0,.06,.5,GD,{n:6}),...B(.12,2.52,0,.22,.12,.02,BL));
  for(let k=0;k<8;k++){const a=k/8*6.2832+.2,x=Math.cos(a)*1.1,z=Math.sin(a)*1.1,y=.55+(k%2)*.12,c=[WH,[150,110,70],[60,60,66],[230,200,160]][k%4],sd=[RED,BL,PU,GN][k%4];
   f.push(...C(x,1,z,.025,1.5,GD,{n:6}),...B(x,y,z,.42,.16,.13,c,{ry:-a}),...B(x+Math.cos(a+1.57)*.2,y+.12,z+Math.sin(a+1.57)*.2,.1,.22,.1,c,{ry:-a}),...B(x+Math.cos(a+1.57)*.25,y+.22,z+Math.sin(a+1.57)*.25,.16,.1,.08,c,{ry:-a}),...B(x,y+.1,z,.2,.04,.15,sd,{ry:-a}));
   for(const s of[-1,1])f.push(...B(x+Math.cos(a+1.57)*s*.14,y-.14,z+Math.sin(a+1.57)*s*.14,.04,.16,.04,c,{ry:-a}))}
  M.push(f)}
 /* 1 popcorn cart: a red box on wheels, a glass case of popcorn, a striped roof */
 {const f=[];f.push(...B(0,.42,0,.62,.44,.4,RED),...B(0,.66,0,.66,.04,.44,GD),...B(0,.88,0,.56,.4,.36,[230,236,240]),...B(0,.8,0,.5,.18,.3,[250,240,190]),...B(0,1.13,0,.68,.08,.5,WH));for(let k=0;k<5;k++)f.push(...B(-.27+k*.135,1.14,0,.07,.09,.52,RED));
  for(const s of[-1,1])f.push(...C(s*.25,.13,.22,.13,.04,DK,{ax:'z',n:10}),...C(s*.25,.13,.24,.05,.02,GD,{ax:'z',n:8}));f.push(...B(-.2,1,-.2,.06,.4,.06,GD));M.push(f)}
 /* 2 candy floss cart: a pink drum, sticks of floss on top, a scalloped canopy */
 {const f=[],PK=[246,150,196];f.push(...B(0,.4,0,.6,.42,.42,BL),...C(0,.72,0,.24,.22,[230,230,236],{n:12}));for(let k=0;k<5;k++){const a=k/5*6.28;f.push(...C(Math.cos(a)*.18,.95,Math.sin(a)*.18,.11,.14,k%2?PK:[190,220,255],{n:8}))}
  f.push(...B(-.28,.9,0,.04,.9,.04,WH),...B(.28,.9,0,.04,.9,.04,WH),...B(0,1.36,0,.7,.06,.5,PK));for(let k=0;k<6;k++)f.push(...B(-.29+k*.116,1.3,.25,.1,.08,.02,k%2?WH:PK));for(const s of[-1,1])f.push(...C(s*.24,.12,.22,.12,.04,DK,{ax:'z',n:10}));M.push(f)}
 /* 3 strength tester: a tall striped post with a bell at the top, a puck track and a strike pad */
 {const f=[];f.push(...B(0,.06,0,.5,.12,.5,WD),...B(0,.15,.12,.2,.06,.2,RED));for(let k=0;k<10;k++)f.push(...B(0,.25+k*.2,-.12,.12,.2,.08,k%2?RED:WH));for(let k=0;k<5;k++)f.push(...B(.08,.4+k*.4,-.07,.04,.02,.02,GD));f.push(...C(0,2.32,-.12,.12,.14,GD,{n:12}),...B(0,2.5,-.12,.4,.12,.06,BL),...B(-.12,.5,-.07,.06,.06,.04,YL));M.push(f)}
 /* 4 hay bale */ {const f=[];f.push(...B(0,.2,0,.72,.4,.42,[214,180,96]));for(const s of[-1,1])f.push(...B(s*.2,.2,0,.03,.41,.43,[150,110,60]));for(let k=0;k<6;k++)f.push(...B(-.3+k*.12,.41,(k%2-.5)*.2,.08,.02,.02,[230,200,120],{ry:k}));M.push(f)}
 /* 5 circus drum barrel: striped with brass bands and a star */ {const f=[];f.push(...C(0,.32,0,.25,.64,RED,{n:14}),...C(0,.06,0,.26,.06,GD,{n:14}),...C(0,.58,0,.26,.06,GD,{n:14}),...C(0,.65,0,.24,.02,WH,{n:14}));stripes(f,0,0,.25,.1,.44,7,WH,BL);M.push(f)}
 /* 6 performer's pedestal: a drum with a star on top */ {const f=[];f.push(...C(0,.28,0,.42,.56,BL,{n:16}),...C(0,.57,0,.44,.04,GD,{n:16}),...C(0,.03,0,.44,.06,GD,{n:16}));for(let k=0;k<5;k++){const a=k/5*6.28;f.push(...B(Math.cos(a)*.16,.6,Math.sin(a)*.16,.1,.02,.06,YL,{ry:-a}))}stripes(f,0,0,.42,.08,.42,12,RED,BL);M.push(f)}
 /* 7 the human cannonball cannon: a long barrel on a wheeled carriage, pointing up */ {const f=[];f.push(...B(0,.25,0,.5,.3,.9,RED),...C(0,.62,-.05,.22,1.3,[60,60,70],{ax:'z',n:12,rx:-.6}),...C(0,.62,.48,.25,.1,GD,{ax:'z',n:12,rx:-.6}));for(const s of[-1,1])f.push(...C(s*.32,.28,.15,.28,.06,YL,{ax:'x',n:12}),...C(s*.35,.28,.15,.06,.04,GD,{ax:'x',n:8}));for(let k=0;k<5;k++)f.push(...B(0,.6+k*.15,-.1-k*.08,.47,.02,.02,GD,{rx:-.6}));M.push(f)}
 /* 8 ticket booth: a little striped kiosk with a window, a roof with a ball on top */ {const f=[];f.push(...B(0,.55,0,.8,1.1,.8,RED),...B(0,.75,.41,.5,.4,.02,[250,230,170],{e:1}),...B(0,.55,.42,.6,.06,.04,GD),...B(0,1.12,0,.96,.06,.96,GD));for(let k=0;k<6;k++){const a=k/6*6.2832;f.push(...vmBox(Math.cos(a)*.24,1.32,Math.sin(a)*.24,.55,.04,.3,k%2?WH:RED,{ry:-a,rz:.6}))}f.push(...C(0,1.6,0,.08,.14,GD,{n:8}));for(let k=0;k<4;k++)f.push(...B(-.3+k*.2,.3,.41,.08,.6,.01,WH));M.push(f)}
 /* 9 balloon cart: a bundle of balloons on strings tied to a little cart */ {const f=[];f.push(...B(0,.32,0,.5,.3,.34,YL),...B(0,.5,0,.54,.04,.38,RED));for(const s of[-1,1])f.push(...C(s*.2,.12,.18,.11,.04,DK,{ax:'z',n:8}));const cols=[RED,BL,YL,GN,PU,OR,[246,150,196]];for(let k=0;k<9;k++){const a=k*2.4,r=.12+(k%3)*.1,x=Math.cos(a)*r,z=Math.sin(a)*r,y=1.25+(k%4)*.12;f.push(...C(x,y,z,.11,.2,cols[k%7],{n:8}),...B(x*.5,.9+(y-1.25)/2,z*.5,.006,y-.65,.006,[230,230,230]))}M.push(f)}
 /* 10 juggling-pin rack */ {const f=[];f.push(...B(0,.4,0,.7,.04,.24,WD),...B(-.33,.3,0,.04,.6,.2,WD),...B(.33,.3,0,.04,.6,.2,WD),...B(0,.1,0,.7,.04,.24,WD));for(let k=0;k<6;k++){const c=[RED,WH,BL,YL,GN,PU][k];f.push(...C(-.26+k*.105,.56,0,.035,.28,c,{n:6}),...C(-.26+k*.105,.66,0,.045,.08,WH,{n:6}))}M.push(f)}
 /* 11 cage wagon: a painted wagon whose sides are bars; bent bars on one side */ {const f=[];f.push(...B(0,.42,0,1.5,.1,.8,RED),...B(0,1.36,0,1.56,.08,.86,GD),...B(0,1.46,0,1.4,.12,.7,RED));for(let k=0;k<11;k++){const x=-.68+k*.136;f.push(...B(x,.9,.38,.03,.86,.03,GD));f.push(...B(x,.9,-.38,.03,.86,.03,GD,k==5||k==6?{rz:k==5?-.35:.35}:{}))}for(const s of[-1,1]){f.push(...B(s*.72,.9,0,.04,.86,.76,GD));for(const z of[-.36,.36])f.push(...C(s*.5,.28,z,.28,.06,YL,{ax:'z',n:12}),...C(s*.5,.28,z,.07,.08,RED,{ax:'z',n:8}))}f.push(...B(0,.5,0,1.4,.04,.7,[180,140,90]));M.push(f)}
 /* 12 circus wagon: closed, carved and painted, with a sunburst on the side and spoked wheels */ {const f=[];const c=[PU,BL,GN][0];f.push(...B(0,.85,0,1.6,.9,.82,c),...B(0,1.34,0,1.7,.08,.9,GD),...B(0,1.44,0,1.6,.12,.8,c),...B(0,.42,0,1.6,.06,.86,GD));for(const s of[-1,1]){f.push(...C(0,.86,s*.415,.26,.02,YL,{ax:'z',n:14}));for(let k=0;k<10;k++){const a=k/10*6.28;f.push(...B(Math.cos(a)*.32,.86+Math.sin(a)*.32,s*.415,.14,.025,.02,GD,{rz:a}))}
   for(const x of[-.55,.55]){f.push(...C(x,.3,s*.45,.3,.05,RED,{ax:'z',n:14}));for(let k=0;k<6;k++)f.push(...B(x,.3,s*.47,.02,.56,.02,GD,{rz:k*.52}))}}f.push(...B(.81,.85,0,.02,.5,.3,[60,40,30]));M.push(f)}
 /* 13 clown face cut-out board: a painted clown with a hole for your face (painted from shapes) */ {const f=[];f.push(...B(0,.9,0,.9,1.4,.05,[240,220,190]),...B(0,.12,-.2,.06,.3,.4,WD));f.push(...C(0,1.25,.03,.22,.02,[250,250,250],{ax:'z',n:14}),...C(0,1.25,.04,.11,.02,[30,20,30],{ax:'z',n:12}),...C(0,1.08,.04,.07,.03,RED,{ax:'z',n:10}),...B(0,1.55,.04,.5,.12,.02,BL),...C(0,1.68,.03,.12,.02,YL,{ax:'z',n:8}));for(const s of[-1,1])f.push(...C(s*.32,1.3,.04,.12,.02,OR,{ax:'z',n:10}));f.push(...B(0,.6,.04,.6,.5,.02,RED),...C(0,.72,.05,.05,.02,YL,{ax:'z',n:8}),...C(0,.52,.05,.05,.02,YL,{ax:'z',n:8}));M.push(f)}
 /* 14 bulb pole: a striped post with a lamp on top (the bulb strings hang from these) */ {const f=[];for(let k=0;k<8;k++)f.push(...B(0,.12+k*.22,0,.07,.22,.07,k%2?RED:WH));f.push(...C(0,1.86,0,.1,.12,GD,{n:8}),...C(0,1.98,0,.07,.1,[255,236,170],{n:8,e:1}),...B(0,.04,0,.24,.08,.24,DK));M.push(f)}
 /* 15 Whack-a-Mole booth: a long counter with five holes, a mallet hook, a striped back and a sign arch */ {const f=[];f.push(...B(0,.45,0,1.9,.9,.6,RED),...B(0,.92,0,2,.06,.66,GD),...B(0,.96,.05,1.86,.02,.5,[80,150,70]));for(let k=0;k<5;k++)f.push(...C(-.72+k*.36,.97,.05,.12,.02,[20,16,14],{n:12}));
  f.push(...B(-.97,1.5,-.25,.06,1.2,.06,GD),...B(.97,1.5,-.25,.06,1.2,.06,GD),...B(0,2.12,-.25,2.04,.3,.06,BL),...B(0,2.12,-.21,1.9,.18,.02,YL));for(let k=0;k<9;k++)f.push(...C(-.9+k*.225,2.3,-.25,.05,.05,[255,236,170],{n:6,e:1}));for(let k=0;k<6;k++)f.push(...B(-.8+k*.32,.45,.31,.14,.86,.01,k%2?WH:RED));M.push(f)}
 /* 16 Shooting Gallery booth: a counter, a deep box with a painted backdrop, two rails the ducks run on, a sign arch with bulbs */ {const f=[];f.push(...B(0,.45,.55,2.2,.9,.3,BL),...B(0,.92,.55,2.3,.06,.36,GD),...B(0,1.2,-.5,2.3,2.4,.06,[40,70,120]),...B(-1.12,1.2,0,.06,2.4,1.1,BL),...B(1.12,1.2,0,.06,2.4,1.1,BL),...B(0,2.42,0,2.3,.06,1.1,RED));
  for(let k=0;k<5;k++)f.push(...C(-.8+k*.4,1.9,-.46,.1,.02,[230,210,120],{ax:'z',n:10}));f.push(...B(0,1.0,-.35,2.1,.04,.04,MT),...B(0,1.45,-.35,2.1,.04,.04,MT),...B(0,2.6,.5,2.3,.3,.06,RED),...B(0,2.6,.54,2.1,.18,.02,YL));for(let k=0;k<10;k++)f.push(...C(-1.05+k*.233,2.78,.5,.05,.05,[255,236,170],{n:6,e:1}));M.push(f)}
 /* 17 trapeze rig: two tall striped masts, a bar slung between, a little platform up one mast with a ladder */ {const f=[];for(const s of[-1,1]){for(let k=0;k<12;k++)f.push(...B(s*1.4,.15+k*.3,0,.08,.3,.08,k%2?RED:WH));f.push(...B(s*1.4,3.65,0,.3,.06,.3,GD))}f.push(...B(0,3.62,0,2.9,.04,.04,DK));for(const s of[-1,1])f.push(...B(s*.3,3.1,0,.012,1,.012,[220,220,220]));f.push(...B(0,2.6,0,.62,.04,.04,GD),...B(-1.18,2.4,0,.4,.05,.4,WD));for(let k=0;k<8;k++)f.push(...B(-1.28,.3+k*.28,.12,.18,.025,.025,WD));M.push(f)}
 /* 18 bleachers: three tiers of benches */ {const f=[];for(let t=0;t<3;t++){f.push(...B(0,.2+t*.3,-t*.35,1.9,.06,.32,t%2?RED:BL),...B(0,.1+t*.15,-t*.35+.15,1.9,.2+t*.3,.03,WD))}for(const s of[-1,1])f.push(...B(s*.94,.5,-.35,.05,1,1.1,WD));M.push(f)}
 /* 19 fun-house mouth: a big clown face arch you walk past (a facade on a frame) */ {const f=[];f.push(...B(0,1.1,0,1.6,2.2,.12,[240,220,190]),...C(0,1.95,.07,.5,.04,RED,{ax:'z',n:16}),...B(0,.7,.07,.9,1.2,.04,[30,10,14]),...B(0,1.3,.08,1,.1,.04,RED));for(const s of[-1,1])f.push(...C(s*.4,1.65,.08,.16,.03,WH,{ax:'z',n:12}),...C(s*.4,1.65,.1,.07,.03,[30,30,40],{ax:'z',n:10}),...C(s*.75,1.9,.04,.2,.06,OR,{ax:'z',n:10}));for(let k=0;k<6;k++)f.push(...B(-.35+k*.14,1.24,.1,.08,.08,.02,WH));M.push(f)}
 /* 20 lion's pedestal with a hoop of fire stand */ {const f=[];f.push(...C(0,.3,0,.32,.6,RED,{n:14}),...C(0,.62,0,.34,.04,GD,{n:14}),...B(-.7,.7,0,.05,1.4,.05,MT),...B(.7,.7,0,.05,1.4,.05,MT));for(let k=0;k<16;k++){const a=k/16*6.28;f.push(...B(Math.cos(a)*.62,1.3+Math.sin(a)*.62,0,.24,.05,.05,MT,{rz:a+1.57}));if(k%2)f.push(...B(Math.cos(a)*.66,1.3+Math.sin(a)*.66,0,.08,.14,.08,[255,140,40],{e:1,rz:a+1.57}))}M.push(f)}
 /* 21 crate stack */ {const f=[];f.push(...B(0,.25,0,.5,.5,.5,BR),...B(.05,.7,0,.42,.4,.42,[120,84,50],{ry:.3}),...B(-.5,.2,.1,.4,.4,.4,BR,{ry:.5}));for(const[x,y,z,w]of[[0,.25,.251,.5],[.05,.7,.212,.42]])f.push(...B(x,y,z,w,.04,.01,[200,40,52]));M.push(f)}
 /* 22 ring toss: a table of bottles with a striped skirt */ {const f=[];f.push(...B(0,.4,0,1,.8,.6,WH),...B(0,.82,0,1.04,.04,.64,GD));for(let k=0;k<5;k++)f.push(...B(-.4+k*.2,.4,.31,.1,.76,.01,k%2?RED:WH));for(let r=0;r<3;r++)for(let c=0;c<4;c++)f.push(...C(-.3+c*.2,.95,-.18+r*.18,.035,.22,r%2?GN:[120,60,40],{n:6}),...C(-.3+c*.2,1.09,-.18+r*.18,.015,.06,[230,230,220],{n:5}));for(let k=0;k<3;k++)f.push(...C(.42-k*.06,.88,.2+k*.03,.06,.012,k%2?YL:RED,{n:10}));M.push(f)}
 /* 23 the big top's curtain backdrop: red drapes on a frame with gold tassels (stands behind the exit) */ {const f=[];f.push(...B(0,1.6,0,2.4,.08,.08,GD),...B(-1.2,.8,0,.08,1.6,.08,GD),...B(1.2,.8,0,.08,1.6,.08,GD));for(let k=0;k<10;k++){const x=-1.08+k*.24;f.push(...B(x,.8,.02*(k%2),.22,1.55,.04,k%2?[170,20,30]:[140,14,24]))}for(const s of[-1,1])f.push(...C(s*.95,1,.06,.06,.2,GD,{n:6}));f.push(...B(0,1.68,.04,2.3,.16,.04,[170,20,30]));for(let k=0;k<12;k++)f.push(...B(-1.1+k*.2,1.58,.07,.04,.08,.02,GD));M.push(f)}
 return CIMS=M.map((f,k)=>ciWonk(f,k).map(q=>q.c&&!q.e?Object.assign(q,{c:q.c.map(v=>Math.min(255,Math.round(v*1.22+12)))}):q))}
/* the game's props are never ruler-straight: each one leans a little, narrows or flares as it rises, and every corner is nudged by hand */
function ciWonk(F,k){let y0=1e9,y1=-1e9;for(const q of F)for(const v of q.p){y0=Math.min(y0,v[1]);y1=Math.max(y1,v[1])}const H=Math.max(.2,y1-y0),lx=(ciH(k,1,1)-.5)*.08,lz=(ciH(k,2,2)-.5)*.08,tp=(ciH(k,3,3)-.5)*.08,tw=(ciH(k,4,4)-.5)*.05,amp=.0025+H*.0008;/* 0.9.494: gentler: the per-corner jitter pushed thin painted pieces through the boards they sit on */
 const jit=(v,a)=>{const h=ciH(Math.round(v[0]*60),Math.round(v[1]*60)*7+a,Math.round(v[2]*60)*13+k);return(h-.5)*2*amp};
 const f=v=>{const u=(v[1]-y0)/H,sc=1-tp*u,an=tw*u,c=Math.cos(an),s=Math.sin(an);let x=v[0]*sc,z=v[2]*sc;const x2=x*c-z*s,z2=x*s+z*c;return[x2+lx*u*H+jit(v,1),v[1]+jit(v,2)*.6,z2+lz*u*H+jit(v,3)]};
 return F.map(q=>Object.assign({},q,{p:q.p.map(f)}))}
function ciPut(x,y,k,yaw,h,pr,s,cells){const c=(y|0)*N+(x|0);blk[c]=1;if(cells)for(const q of cells)blk[q]=1;PRP.push({x,y,t:PS[0],s:s||1,fl:0,fb:0,cell:c,m:9000+k,yaw,h,pr,circ:1});return PRP[PRP.length-1]}
function circProps(){const D=CIRCD;if(!D)return;const n=N,I=(x,y)=>y*n+x;
 const free=(x,y,r)=>{if(x<1||y<1||x>n-2||y>n-2)return 0;const i=I(x,y);if(g[i]||blk[i])return 0;if(Math.hypot(x+.5-P.x,y+.5-P.y)<(r||2.5)||Math.hypot(x+.5-ex.x,y+.5-ex.y)<2)return 0;for(const e of E)if(Math.hypot(x+.5-e.x,y+.5-e.y)<1)return 0;return 1};
 const keepOpen=(cells)=>{for(const c of cells)blk[c]=1;let ok=true;try{ok=pathOk()}catch(e){}if(!ok)for(const c of cells)blk[c]=0;return ok};
 /* the carousel in the middle of the plaza */
 {const p=D.PL,cx=p.x+p.w/2,cy=p.y+p.h/2,cells=[];for(let y=Math.floor(cy-1.6);y<=Math.floor(cy+1.4);y++)for(let x=Math.floor(cx-1.6);x<=Math.floor(cx+1.4);x++)cells.push(I(x,y));if(cells.every(c=>!g[c])){/* 0.9.500: only the cells under the round platform block you, and shots meet it at its real edge */ciPut(cx,cy,0,0,2.3,1.55,1,cells.filter(c=>Math.hypot(c%n+.5-cx,(c/n|0)+.5-cy)<1.3));D.carousel={x:cx,y:cy}}}
 /* the two games at opposite corners of the plaza, facing in */
 {const p=D.PL,spots=[[p.x+1.5,p.y+.7,0,15],[p.x+p.w-1.5,p.y+p.h-.7,Math.PI,16]];for(const[x,y,yaw,k]of spots){const c=I(x|0,y|0),cells=[c];if(cells.some(q=>g[q]))continue;const pr=ciPut(x,y,k,yaw,k==15?.35:.9,.95,1,cells);D.games.push({kind:k==15?'mole':'gallery',x,y,yaw,prop:pr,st:0})}}
 /* the big top: the curtain behind the exit, the trapeze over the ring, the cannon, bleachers along the walls, pedestals in the ring */
 {const B=D.BT,cx=B.x+B.w/2,cy=B.y+B.h/2;const back=D.ent[0],bx=back[2],by=back[3];const cxr=cx-bx*(B.w/2-1.6),cyr=cy-by*(B.h/2-1.6);
  ciPut(cxr,cyr,23,Math.atan2(bx,by),1.7,.5,1);
  ciPut(cx,cy-(by?0:.0),17,Math.atan2(by,-bx),3.7,.3,1);
  for(const[a,d]of[[.9,2.4],[2.5,2.3],[4.1,2.4],[5.4,2.2]]){const x=cx+Math.cos(a)*d,y=cy+Math.sin(a)*d;if(free(x|0,y|0,1))ciPut(x,y,6,0,.6,.4,1)}
  const side=[];for(let y=B.y+1;y<B.y+B.h-1;y++)for(let x=B.x+1;x<B.x+B.w-1;x++){const edge=x==B.x+1||x==B.x+B.w-2||y==B.y+1||y==B.y+B.h-2;if(edge&&free(x,y,1.5))side.push([x,y])}
  for(let k=0;k<5&&side.length;k++){const[x,y]=side.splice((R()*side.length)|0,1)[0];const yaw=Math.atan2(cx-(x+.5),cy-(y+.5));if(keepOpen([I(x,y)]))ciPut(x+.5,y+.5,k==0?7:18,yaw,k==0?1.2:.9,.5,1)}
  ex.x=cxr+bx*1.1;ex.y=cyr+by*1.1;D.exit={x:ex.x,y:ex.y}}
 /* the gate: the ticket booth beside the lane in */
 {const G=D.GATE;for(const[dx,dy]of[[2,0],[-2,0],[0,2],[0,-2],[2,1],[-2,-1]]){const x=(G.x|0)+dx,y=(G.y|0)+dy;if(free(x,y,1)){ciPut(x+.5,y+.5,8,Math.atan2(G.x-x-.5,G.y-y-.5),1.6,.45,1);break}}}
 /* the wagon yard: circus wagons and cage wagons parked every which way (a maze you weave through) */
 if(D.YD){const Y=D.YD;for(let t=0;t<40;t++){const x=ri(Y.x,Y.x+Y.w-1),y=ri(Y.y,Y.y+Y.h-1),hor=R()<.5,c2=hor?I(x+1,y):I(x,y+1);if(!free(x,y,2)||g[c2]||blk[c2])continue;if(!keepOpen([I(x,y),c2]))continue;ciPut(x+.5+(hor?.5:0),y+.5+(hor?0:.5),R()<.45?11:12,hor?1.5708:0,1.5,.85,1,[c2])}}
 /* bulb poles every few cells along the paths and round the plaza, with strings between neighbours */
 const poles=[];for(let y=2;y<n-2;y++)for(let x=2;x<n-2;x++){const i=I(x,y);if(g[i]||ct[i]!=1&&ct[i]!=4)continue;if(ciH(x,y,fl)>.11)continue;if(!free(x,y,2))continue;let edge=0;for(const[dx,dy]of[[1,0],[-1,0],[0,1],[0,-1]])if(g[I(x+dx,y+dy)]||ct[I(x+dx,y+dy)]==2)edge=1;if(!edge)continue;if(poles.some(p=>Math.hypot(p[0]-x,p[1]-y)<3))continue;if(!keepOpen([i]))continue;ciPut(x+.5,y+.5,14,0,2,.12,1);poles.push([x,y])}
 D.strings=[];for(const a of poles){let best=null,bd=9;for(const b of poles){if(a===b)continue;const d=Math.hypot(a[0]-b[0],a[1]-b[1]);if(d>=3&&d<bd&&!D.strings.some(s=>s.k==b+'|'+a)){bd=d;best=b}}if(best)D.strings.push(Object.assign([[a[0]+.5,a[1]+.5],[best[0]+.5,best[1]+.5]],{k:a+'|'+best}))}
 D.bulbs=poles.map(p=>[p[0]+.5,p[1]+.5]);
 /* the hall of mirrors gets a fun-house mouth at one entrance */
 /* the open straw between the tents: carts, hay, drums, cut-outs, ring toss, strength tester, crates, pin racks, cages in the menagerie */
 const straw=[];for(let y=2;y<n-2;y++)for(let x=2;x<n-2;x++){const i=I(x,y);if(!g[i]&&ct[i]==2)straw.push([x,y])}
 const kinds=[1,2,3,4,4,4,5,5,9,10,13,21,21,22,19];let placed=0;for(let t=0;t<straw.length*2&&placed<Math.min(46,straw.length/3);t++){const[x,y]=straw[(R()*straw.length)|0];if(!free(x,y,2.2))continue;let near=0;for(const p of PRP)if(p.circ&&Math.hypot(p.x-x-.5,p.y-y-.5)<1.6)near=1;if(near)continue;if(!keepOpen([I(x,y)]))continue;const k=pk(kinds);ciPut(x+.5+rr(-.08,.08),y+.5+rr(-.08,.08),k,rr(0,6.283),[0,1.2,1.4,2.6,.45,.7,.6,1,1.6,1.6,.7,1,1,.9,.4,2,2.2,2.4,3.7,1,2,1,1,1.7][k],k==4?.4:.35,1);placed++}
 /* a few hay bales and drums along the loop road's outer edge */
 for(let t=0;t<60;t++){const x=ri(D.L0,D.L1),y=ri(D.L0,D.L1),i=I(x,y);if(g[i]||ct[i]!=1)continue;let nearF=0;for(const[dx,dy]of[[1,0],[-1,0],[0,1],[0,-1]]){const v=g[I(x+dx,y+dy)];if(v&&CB[v-1]&&CB[v-1].h==6)nearF=1}if(!nearF||!free(x,y,2.5))continue;if(!keepOpen([i]))continue;ciPut(x+.5,y+.5,pk([4,5,21]),rr(0,6.28),.5,.38,1)}}

/* ---------- lights ---------- */
function circLights(){if(!CIRC||!CIRCD||!LT||!GR||!GR.city||GR.shop)return;const D=CIRCD;for(const l of LT){l.c=[1,.86,.66];l.k*=1.3}
 for(const[x,y]of D.bulbs||[])LT.push({x,y,z:2,r:4.2,c:[1,.82,.48],k:.9,dx:0,dy:0,fk:.02,ph:x*3+y});
 {const B=D.BT,cx=B.x+B.w/2,cy=B.y+B.h/2;LT.push({x:cx,y:cy,z:3.2,r:9,c:[1,.95,.85],k:1.7,dx:0,dy:0,fk:0,ph:0});for(let k=0;k<6;k++){const a=k/6*6.283;LT.push({x:cx+Math.cos(a)*2.6,y:cy+Math.sin(a)*2.6,z:2.4,r:5,c:[1,.9,.75],k:1.1,dx:0,dy:0,fk:0,ph:k})}for(let k=0;k<4;k++){const a=k*1.57+.78;LT.push({x:cx+Math.cos(a)*(B.w/2-1.5),y:cy+Math.sin(a)*(B.h/2-1.5),z:1.6,r:4.5,c:k%2?[1,.35,.4]:[.45,.6,1],k:.9,dx:0,dy:0,fk:.04,ph:k})}}
 if(D.carousel)LT.push({x:D.carousel.x,y:D.carousel.y,z:1.8,r:5,c:[1,.75,.45],k:1.3,dx:0,dy:0,fk:.05,ph:2});
 for(const b of BLD.bs){if(!b.name)continue;LT.push({x:(b.xa+b.xb+1)/2,y:(b.ya+b.yb+1)/2,z:.9,r:2.6,c:[1,.66,.34],k:.8,dx:0,dy:0,fk:.06,ph:b.xa})}}
/* the sky: dusk over the fairground, purple overhead fading to orange on the horizon */
function circSky(){if(!CIRC)return;try{for(let y=0;y<H/2;y++){const t=y/(H/2),r=40+t*t*180|0,gg=22+t*t*90|0,b=72+t*40|0;CL[y]=(255<<24|b<<16|gg<<8|r)>>>0}}catch(e){}}

addEventListener('load',()=>{try{
 /* the prop meshes 9000+ are this floor's */
 {const _pm=propMeshOf;propMeshOf=function(m){if(m>=9000&&m<10000)return circMeshes()[m-9000];return _pm(m)}}
 {const _fk=floorKind;floorKind=function(f){const k=_fk(f);try{if(circMode()&&circRoll(Math.max(1,f|0)))return'city'}catch(e){}return k}}
 {const _g=genCity;genCity=function(){CIRC=0;CIRCD=null;try{const tf=typeof TF!='undefined'&&TF&&TF.building;if(!tf&&circMode()&&circRoll(fl)){CIRC=1;if(typeof NOIR!='undefined'){NOIR=0;NOIRD=null}return genCircus()}}catch(e){console.error(e);CIRC=0}return _g()}}
 {const _t=mkCityTex;mkCityTex=function(h){if(CIRC&&CIRCD)return circTex();return _t(h)}}
 {const _p=cityProps;cityProps=function(){if(CIRC&&CIRCD){/* 0.9.494: props go in first (the path check ignores the city's stand-in monsters, which the performers replace); anyone left standing in a prop is moved out */const keepE=E;E=[];let r;try{r=circProps();try{ciTentProps()}catch(e){}}finally{E=keepE}
   {const st=new Uint8Array(N*N),q=[(P.y|0)*N+(P.x|0)];st[q[0]]=1;while(q.length){const i=q.pop();for(const d of[1,-1,N,-N]){const j=i+d;if(j>=0&&j<N*N&&!st[j]&&!g[j]&&!blk[j]){st[j]=1;q.push(j)}}}
    const open_=[];for(let i=0;i<N*N;i++)if(st[i]&&Math.hypot(i%N+.5-P.x,(i/N|0)+.5-P.y)>5)open_.push(i);const R3=mul(((seed|0)^0x51e)+fl);
    for(const e of E){const c=(e.y|0)*N+(e.x|0);if(st[c]||!open_.length)continue;const j=open_[(R3()*open_.length)|0];e.x=j%N+.5;e.y=(j/N|0)+.5}}
   return r}return _p()}}
 {const _l=ltBuild;ltBuild=function(){_l();try{circLights()}catch(e){}}}
 {const _a=applyGrad;applyGrad=function(){const r=_a.apply(this,arguments);try{if(CIRC&&GR&&GR.city&&!GR.shop)circSky()}catch(e){}return r}}
 {const _s=startFloor;startFloor=function(){CIRC=0;CIRCD=null;CWHT=null;try{CIDEAD.length=0}catch(e){}const r=_s.apply(this,arguments);try{if(CIRC&&CIRCD&&GR&&GR.city){TH=CIRCT;FK=TH.fk;applyGrad();try{if(typeof circSpawn=='function')circSpawn()}catch(e){console.error(e)}try{ltBuild()}catch(e){}}else{CIRC=0;CIRCD=null}}catch(e){console.error(e)}return r}}
 if(typeof fmuWanted=='function'){const _w=fmuWanted;fmuWanted=function(){if(CIRC&&GR&&GR.city&&!GR.shop)return false;return _w.apply(this,arguments)}}
 {const _f=hfire;hfire=function(e,ux,uy,d){if(e&&e.circ&&CIRC)try{if(circFire(e,ux,uy,d))return}catch(er){}return _f.apply(this,arguments)}}
 {const _a=aiStep;aiStep=function(e,dt,ts,SCF){if(e&&e.cstun>0)return;return _a.apply(this,arguments)}}
 {const _u=update;update=function(dt){const r=_u(dt);try{circStep(Math.min(dt,.1));if(CIRC)ciAnim(Math.min(dt,.1))}catch(er){}return r}}
 /* the performers are drawn as their own posed bodies, not as the human sprite */
 {const _h=hum3d;hum3d=function(e){if(e&&e.circ&&CIRC)return true;return _h.apply(this,arguments)}}
 {const _sl=swList;swList=function(){const L=_sl.apply(this,arguments);try{if(CIRC&&Array.isArray(L))ciList(L)}catch(er){}return L}}
 /* the fire breather's fuel tank goes up when it dies */
 {const _k=kill;kill=function(e){const n0=CORP.length;const r=_k.apply(this,arguments);try{if(CIRC&&e&&e.circ){/* no human corpse: the performer's own body falls over instead */if(CORP.length>n0)CORP.length=n0;CIDEAD.push({type:e.circ,x:e.x,y:e.y,z:e.z||0,yaw:Math.atan2(P.x-e.x,P.y-e.y),s:(e.sc||.8)*1.12,t0:T,fell:e.cfell})}}catch(er){}try{if(CIRC&&e&&e.circ=='fire'&&!e.cboom){e.cboom=1;boom(e.x,e.y,1.4,.4);const d=Math.hypot(P.x-e.x,P.y-e.y);if(d<1.9&&!(P.deadT>0))hurt(Math.round(30*(1-d/1.9)))}}catch(er){}return r}}
}catch(e){console.error(e)}});

/* ---------- the performers ---------- */
const CI_NM={jug:['Pippo','Zaza','Bobo','Lulu','Tico'],knife:['Vesna','Dario','Mira','Kasimir'],fire:['Ignazio','Pyra','Salamander','Brasa'],strong:['Bruno','Olaf','Tank','Big Lou'],acro:['Flip','Nadia','Rook','Swallow'],stilt:['Longshanks','Hightower','Stretch'],clown:['Sniffles','Giggles','Patches','Noodle'],ring:['Maestro Vex','Signor Grimaldi','Baron Calliope']};
const CI_TN2={jug:'Juggler',knife:'Knife Thrower',fire:'Fire Breather',strong:'Strongman',acro:'Acrobat',stilt:'Stilt Walker',clown:'Clown',ring:'Ringmaster'};
const ciHat=n=>{try{const i=COS.findIndex(c=>c&&c.n==n);return i>0?i:0}catch(e){return 0}};
function circPerformer(x,y,type){const e=genHuman(x,y,fl);if(e.melee){e.melee=0;e.swD=0;e.melr=0;e.spd/=1.18;e.dmg/=1.2;e.traits=e.traits.map(t=>t=='brawler'?'shooter':t)}
 const sp=e.fr.spec;sp.gm=null;sp.m3=null;sp.c={};delete sp.ponch;sp.pw=[];e.circ=type;e.gun=type=='stilt'?'rifle':'pistol';sp.gun=type=='stilt'?'Marksman':'Pistol';
 const set=(hat,cl,pn,dk,vest,sk)=>{sp.hat=hat;sp.cl=cl;sp.pn=pn;sp.dk=dk||cl.map(v=>v*.6|0);if(vest)sp.vest=vest;if(sk)sp.sk=sk};
 if(type=='jug'){set(ciHat('Dunce Cap'),pk([[200,40,52],[46,96,184],[240,206,80]]),pk([[34,138,90],[122,58,154]]),null,[242,236,224],[246,240,236]);e.hp*=.9}
 else if(type=='knife'){set(ciHat('Pirate Tricorn'),[30,28,36],[150,24,30],[20,18,24],[200,170,60]);e.dmg*=1.1}
 else if(type=='fire'){set(ciHat('Oni Horns'),[236,128,40],[60,30,24],[150,40,20],[40,30,30]);e.hp*=1.1}
 else if(type=='strong'){set(ciHat('Viking Helmet'),[240,236,224],[40,40,48],[200,40,52],[200,40,52]);e.sc*=1.3;e.hp*=2.6;e.mhp=e.hp;e.spd*=.8;e.dmg*=1.3;e.r*=1.2;e.hr*=1.2}
 else if(type=='acro'){set(ciHat('Cat Ears'),[122,58,154],[122,58,154],[60,24,80],[240,206,80]);e.spd*=1.35;e.hp*=.7}
 else if(type=='stilt'){set(ciHat('Wizard Hat'),[46,96,184],[240,236,224],[20,40,90],[200,40,52]);e.sc*=1.45;e.hp*=1.6;e.r*=1.1;e.hr*=1.3;e.spd*=.85}
 else if(type=='clown'){set(ciHat('Dunce Cap'),pk([[240,206,80],[34,138,90],[236,128,40]]),[46,96,184],null,[200,40,52],[248,244,240]);e.sc*=.85;e.hp*=.5}
 else if(type=='ring'){set(ciHat('Top Hat'),[176,22,34],[24,22,28],[110,10,20],[232,184,60]);sp.cape=CAPE_DUST;sp.capec={a:[150,16,28],b:[90,8,16],hc:[232,184,60]};e.sc*=1.22;e.hp*=3.6;e.dmg*=1.45;e.spd*=.9;e.r*=1.15;e.hr*=1.15;e.don=1;e.csum=8}
 e.mhp=e.hp;e.name=CI_TN2[type]+' '+pk(CI_NM[type]);e.noir=0;e.ccd=0;return e}
function circSpawn(){if(!CIRC||!CIRCD)return;const keep=[],hum=[];for(const e of E){if(e.boss||e.fox||e.vole)keep.push(e);else hum.push(e)}
 const cnt=Math.min(hum.length,9+Math.floor(fl*.6)),out=[],kinds=['jug','jug','knife','fire','acro','acro','stilt','strong','clown'];
 for(let i=0;i<cnt;i++){const o=hum[i];out.push(circPerformer(o.x,o.y,i<kinds.length?kinds[i]:pk(kinds)))}
 /* the Ringmaster: in the big top, by the ring */{const B=CIRCD.BT,c=CIRCD.btC;let px=c[0]+1.2,py=c[1]+1.2;if(g[(py|0)*N+(px|0)]||blk[(py|0)*N+(px|0)]){px=c[0];py=c[1]+2}out.push(circPerformer(px,py,'ring'))}
 E=keep.concat(out)}
/* their tricks: each type throws or does something of its own (hfire is where a human enemy shoots) */
function ciShot(e,a,v,dm,life,kind,o){B.push(Object.assign({x:e.x,y:e.y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,dmg:dm,life,src:e,circ:kind},o||{}))}
function circFire(e,ux,uy,d){const a0=Math.atan2(uy,ux),t=e.circ;
 if(t=='jug'||t=='clown'){/* three juggling pins in a fan that bounce off a wall */e.cd=t=='clown'?1.8:2.3;for(const s of t=='clown'?[0]:[-.22,0,.22])ciShot(e,a0+s,5.6,e.dmg*.55,2.6,'pin',{bn:1});try{snd(520,.06,'triangle',.05,120)}catch(er){}return 1}
 if(t=='knife'){/* a wind-up you can see, then three knives fast */if(e.cwu>0)return 1;e.cd=2.6;e.cwu=.5;e.cang=a0;try{snd(1400,.05,'square',.02,-200)}catch(er){}return 1}
 if(t=='fire'){if(d>4.8){e.cd=.25;return 1}e.cd=1.5;for(let k=0;k<9;k++)ciShot(e,a0+(Math.random()-.5)*.8,4.6+Math.random()*1.6,e.dmg*.24,.45,'fire');try{snd(90,.5,'sawtooth',.06,30)}catch(er){}return 1}
 if(t=='strong'){/* throws a barrel: slow, heavy */if(d<2.2){e.cd=.4;return 1}e.cd=3.2;ciShot(e,a0,4.4,e.dmg*1.9,3,'barrel');try{snd(80,.25,'square',.06,-20)}catch(er){}return 1}
 if(t=='ring'){/* the whip at close range, the cane's bolt further off */if(d<5){e.cd=1.3;for(const s of[-.24,0,.24])ciShot(e,a0+s,9,e.dmg*.8,.5,'whip');try{snd(1800,.04,'square',.05,-900)}catch(er){}}else{e.cd=1.6;ciShot(e,a0,10,e.dmg*1.1,3,'cane')}return 1}
 return 0}
function circStep(dt){if(!CIRC||!CIRCD||state!='play')return;
 for(const e of E){if(!e.circ||e.dead||!(e.hp>0))continue;
  if(e.cwu>0){e.cwu-=dt;try{ptcPush({x:e.x,y:e.y,z:.75*(e.sc||1),vx:0,vy:0,vz:0,life:.06,l0:.06,t:S.spark,s:.12,g:0},e.z)}catch(er){}if(e.cwu<=0){const a=Math.atan2(P.y-e.y,P.x-e.x);for(const s of[-.14,0,.14])ciShot(e,a+s,11,e.dmg*.7,2,'knife');try{snd(900,.05,'square',.04,-300)}catch(er){}}}
  /* the acrobat flips out of the way when you shoot at it */
  if(e.circ=='acro'){e.ccd=(e.ccd||0)-dt;if(e.cdash>0){e.cdash-=dt;const nx=e.x+e.cdx*dt,ny=e.y+e.cdy*dt;if(!g[(ny|0)*N+(nx|0)]&&!blk[(ny|0)*N+(nx|0)]){e.x=nx;e.y=ny}e.jz=Math.sin(Math.max(0,e.cdash)/.32*Math.PI)*.45}
   else if(P.fsT!==undefined&&P.fsT!==e.cfs&&e.ccd<=0){e.cfs=P.fsT;const d=Math.hypot(e.x-P.x,e.y-P.y);if(d<14&&Math.random()<.5){const a=Math.atan2(e.y-P.y,e.x-P.x)+(Math.random()<.5?1.57:-1.57);e.cdx=Math.cos(a)*6;e.cdy=Math.sin(a)*6;e.cdash=.32;e.ccd=1.6;try{for(let k=0;k<6;k++)ptcPush({x:e.x,y:e.y,z:.05,vx:(Math.random()-.5)*2,vy:(Math.random()-.5)*2,vz:.6,life:.5,l0:.5,t:S.dust,s:.25,g:-.2},e.z)}catch(er){}}}else e.cfs=P.fsT}
  /* the stilt walker topples when its stilts go: smaller, stunned for a moment */
  if(e.circ=='stilt'&&!e.cfell&&e.hp<e.mhp*.55){e.cfell=1;e.sc/=1.3;e.hr/=1.25;e.cstun=2.4;e.name+=' (fallen)';try{snd(70,.4,'square',.07,-20);for(let k=0;k<10;k++)ptcPush({x:e.x,y:e.y,z:.1,vx:(Math.random()-.5)*3,vy:(Math.random()-.5)*3,vz:1,life:.7,l0:.7,t:S.dust,s:.3,g:-.2},e.z)}catch(er){}}
  if(e.cstun>0)e.cstun-=dt;
  /* the strongman's ground slam when you get close */
  if(e.circ=='strong'){e.cslam=(e.cslam||0)-dt;const d=Math.hypot(e.x-P.x,e.y-P.y);if(d<1.9&&e.cslam<=0&&!(P.deadT>0)){e.cslam=4;try{hurt(Math.round(e.dmg*1.2));const a=Math.atan2(P.y-e.y,P.x-e.x);for(let k=0;k<4;k++){const nx=P.x+Math.cos(a)*.35,ny=P.y+Math.sin(a)*.35;if(!g[(ny|0)*N+(nx|0)]&&!blk[(ny|0)*N+(nx|0)]){P.x=nx;P.y=ny}}snd(60,.5,'sawtooth',.1,-15);for(let k=0;k<14;k++)ptcPush({x:e.x,y:e.y,z:.05,vx:Math.cos(k/14*6.28)*3,vy:Math.sin(k/14*6.28)*3,vz:.5,life:.5,l0:.5,t:S.dust,s:.3,g:0},e.z)}catch(er){}}}
  /* the Ringmaster calls in clowns */
  if(e.circ=='ring'&&!ciGuest()){e.csum-=dt;const d=Math.hypot(e.x-P.x,e.y-P.y);const n=E.filter(q=>q.circ=='clown'&&q.csm&&!q.dead&&q.hp>0).length;if(e.csum<=0&&d<14&&n<5){e.csum=14;for(let k=0;k<2;k++){const a=Math.random()*6.28,x=e.x+Math.cos(a)*1.4,y=e.y+Math.sin(a)*1.4;if(g[(y|0)*N+(x|0)]||blk[(y|0)*N+(x|0)])continue;const c=ciSpawnShared(x,y,'clown');if(!c)continue;c.csm=1;c.aggro=1;try{for(let j=0;j<12;j++)ptcPush({x,y,z:.4,vx:(Math.random()-.5)*2,vy:(Math.random()-.5)*2,vz:1,life:.6,l0:.6,t:S.spark,s:.15,g:2},0)}catch(er){}}try{snd(330,.2,'triangle',.06,200);snd(440,.25,'triangle',.05,250)}catch(er){}}}}
 /* the thrown things: trails, and pins bounce once off a wall */
 for(const b of B){if(!b.circ||b.life<=0)continue;const k=b.circ;
  if(k=='pin'&&b.bn>0){const nx=b.x+b.vx*dt*1.5,ny=b.y+b.vy*dt*1.5;if(g[(ny|0)*N+(nx|0)]){if(g[(b.y|0)*N+(nx|0)])b.vx=-b.vx;if(g[(ny|0)*N+(b.x|0)])b.vy=-b.vy;b.bn--;try{snd(800,.03,'triangle',.03,0)}catch(er){}}}
  if(Math.random()<(k=='fire'?.9:.5))try{ptcPush({x:b.x,y:b.y,z:k=='barrel'?.3:.5,vx:0,vy:0,vz:k=='fire'?.6:0,life:k=='fire'?.25:.15,l0:.25,t:k=='barrel'?S.dust:S.spark,s:k=='fire'?.22:k=='barrel'?.35:.08,g:0},0)}catch(er){}}}

/* ---------- the performers' own bodies: built from blocks like the props, hand-wonky, posed every frame ----------
   pose: w = stride (-1..1), a = action (0 rest, 1 throw/strike), t = time phase (juggling, flames), f = flip angle, fell = the stilt walker is down */
function ciBody(type,w,a,t,fell){const F=[],B=(x,y,z,W,H,D,c,o)=>F.push(...vmBox(x,y,z,W,H,D,c,o)),C=(x,y,z,r,h,c,o)=>F.push(...vmCyl(x,y,z,r,h,c,o));
 const RED=[214,46,58],WH=[246,240,230],GD=[240,190,64],BL=[58,108,200],YL=[248,214,84],GN=[44,150,98],PU=[136,70,170],OR=[244,138,48],BK=[34,30,40],SK=[240,200,170],SKW=[250,246,242],DKR=[120,20,30];
 /* a limb that swings from a pivot: a box hanging down from (px,py,pz), turned by ang about x (forward/back) and roll about z (out to the side) */
 const limb=(px,py,pz,len,th,c,ang,roll,end)=>{const s=Math.sin(ang),cc=Math.cos(ang),sr=Math.sin(roll||0);const mx=px+sr*len*.5,my=py-cc*len*.5,mz=pz+s*len*.5;B(mx,my,mz,th,len,th,c,{rx:-ang,rz:roll||0});const ex=px+sr*len,ey=py-cc*len,ez=pz+s*len;if(end)end(ex,ey,ez);return[ex,ey,ez]};
 const sw=w*.6,lg=(x,len,c,shoe,sc)=>limb(x,len,0,len,.11*(sc||1),c,(x<0?sw:-sw),0,(ex,ey,ez)=>{if(shoe)B(x,ey+.03,ez+.04,shoe[0],.07,shoe[1],shoe[2])});
 const eyes=(y,z,c,sep)=>{for(const s of[-1,1])B(s*(sep||.045),y,z,.03,.035,.01,c||BK)};
 if(type=='jug'||type=='clown'){const clown=type=='clown',body=clown?[YL,BL,RED][0]:RED;
  /* legs and big curled shoes */lg(-.08,.42,clown?BL:GN,[.16,clown?.3:.22,clown?RED:PU]);lg(.08,.42,clown?BL:PU,[.16,clown?.3:.22,clown?RED:GN]);
  if(clown){C(0,.6,0,.2,.34,YL,{n:10});for(const[x,y,z]of[[-.1,.66,.19],[.1,.55,.19],[0,.72,.17],[-.06,.5,.19],[.12,.7,.15]])B(x,y,z,.05,.05,.02,[RED,BL,GN][(x*100|0)%3&3]||RED)}
  else{/* the harlequin diamonds */for(let r=0;r<3;r++)for(let k=0;k<2;k++)B(k?.06:-.06,.5+r*.1,.08,.12,.1,.12,(r+k)%2?RED:YL)}
  /* the ruff round the neck */for(let k=0;k<10;k++){const an=k/10*6.283;B(Math.cos(an)*.12,.8,Math.sin(an)*.12,.08,.05,.06,WH,{ry:-an})}
  /* head: a white painted face */B(0,.9,0,.17,.17,.16,clown?SKW:SKW);eyes(.92,.081,BK);B(0,.86,.082,.06,.02,.01,RED);if(clown){C(0,.9,.1,.035,.03,RED,{ax:'z',n:8});for(const s of[-1,1])C(s*.1,.95,0,.06,.08,s<0?OR:[90,200,240],{n:8})}
  /* hat: a jester's two floppy points with bells, or a little cone */if(!clown){for(const s of[-1,1]){B(s*.07,1.03,0,.08,.1,.1,s<0?RED:YL,{rz:-s*.5});B(s*.14,1.1,0,.06,.1,.06,s<0?YL:RED,{rz:-s*1.1});C(s*.19,1.1,0,.03,.03,GD,{n:6})}}else C(0,1.04,0,.06,.12,GN,{n:6});
  /* arms: juggling, up and down in turn, and three pins in the air above */const up=Math.sin(t*6.283*2);limb(-.13,.76,0,.3,.07,clown?YL:YL,-1.1-up*.4,-.3);limb(.13,.76,0,.3,.07,clown?YL:RED,-1.1+up*.4,.3);
  if(!clown&&!a)for(let k=0;k<3;k++){const ph=t*6.283+k*2.094,px=Math.cos(ph)*.16,py=1.12+Math.abs(Math.sin(ph))*.25;C(px,py,.18,.025,.11,[WH,RED,BL][k],{n:6,rz:ph})}
  if(a)B(.2,.95,.2,.04,.14,.04,WH,{rx:-1})}
 else if(type=='knife'){/* lean and dark: a black waistcoat, a red sash, a bandolier of knives, a bandana */lg(-.07,.46,BK,[.1,.18,BK]);lg(.07,.46,BK,[.1,.18,BK]);
  B(0,.62,0,.22,.3,.13,[40,34,46]);B(0,.5,0,.24,.07,.15,RED);for(let k=0;k<6;k++)B(-.09+k*.036,.6+k*.03,.07,.02,.07,.01,[210,214,226],{rz:.5});
  B(0,.88,0,.15,.17,.15,SK);eyes(.9,.076);B(0,.85,.076,.07,.015,.01,[90,40,30]);B(0,.97,0,.17,.06,.17,RED);B(-.09,.94,-.07,.05,.12,.03,RED,{rz:.4});
  const wind=a>0?-2.6:-.5;limb(.13,.76,0,.3,.07,[40,34,46],wind,.2,(ex,ey,ez)=>{B(ex,ey-.05,ez,.02,.14,.02,[220,224,236])});limb(-.13,.76,0,.3,.07,[40,34,46],.3,-.15)}
 else if(type=='fire'){/* bare-chested with flame tattoos, baggy orange trousers, a torch in one hand that never goes out */lg(-.08,.42,OR,[.12,.18,BK],1.4);lg(.08,.42,OR,[.12,.18,BK],1.4);
  B(0,.62,0,.26,.3,.15,SK);for(const s of[-1,1])B(s*.06,.6,.078,.04,.18,.01,RED,{rz:s*.3});B(0,.49,0,.27,.06,.16,BK);
  const back=a?Math.sin(t*6.283)*.3:0;B(0,.9,back*.1,.16,.16,.15,SK,{rx:back});eyes(.92,.078);B(0,.86,.078,.05,.03,.01,BK);for(const s of[-1,1])B(s*.07,1,0,.04,.08,.04,[240,214,120],{rz:-s*.4});
  limb(-.15,.76,0,.3,.08,SK,a?-1.6:-.4,-.2,(ex,ey,ez)=>{B(ex,ey,ez,.03,.22,.03,[110,72,44],{rx:-1});const fl=.6+Math.sin(t*25)*.4;B(ex,ey+.12+fl*.04,ez+.08,.07,.1+fl*.05,.07,[255,150,40],{e:1});B(ex,ey+.16+fl*.05,ez+.08,.04,.07,.04,[255,236,120],{e:1})});limb(.15,.76,0,.3,.08,SK,.2,.2)}
 else if(type=='strong'){/* a huge chest on short legs, a one-strap striped leotard, a handlebar moustache, and a barbell */lg(-.1,.32,BK,[.14,.18,BK],1.5);lg(.1,.32,BK,[.14,.18,BK],1.5);
  B(0,.55,0,.42,.38,.24,SK);for(let k=0;k<4;k++)B(0,.42+k*.06,.0,.43,.03,.25,k%2?RED:WH);B(.1,.66,.0,.06,.28,.25,RED,{rz:-.4});
  B(0,.82,0,.16,.15,.15,SK);eyes(.84,.076);for(const s of[-1,1])B(s*.05,.8,.08,.07,.025,.02,BK,{rz:s*.3});B(0,.9,0,.17,.03,.16,BK);
  const lift=a?-2.8:-1.6;const L=limb(-.25,.7,0,.28,.13,SK,lift,-.2),R2=limb(.25,.7,0,.28,.13,SK,lift,.2);
  if(!a){B(0,(L[1]+R2[1])/2,(L[2]+R2[2])/2,.9,.03,.03,[90,90,100]);for(const s of[-1,1])C(s*.42,(L[1]+R2[1])/2,(L[2]+R2[2])/2,.11,.06,BK,{ax:'x',n:10})}else C(0,L[1]+.12,L[2],.16,.3,[150,96,50],{n:10,ax:'x'})}
 else if(type=='acro'){/* slim, a star-spangled leotard, a ponytail, slippers */lg(-.06,.46,PU,[.08,.14,GD]);lg(.06,.46,PU,[.08,.14,GD]);
  B(0,.63,0,.18,.3,.11,PU);C(0,.66,.058,.04,.01,GD,{ax:'z',n:5});B(0,.5,0,.19,.04,.12,GD);
  B(0,.88,0,.14,.15,.14,SK);eyes(.9,.071);B(0,.95,-.03,.15,.06,.12,[60,30,20]);B(0,.88,-.11,.05,.18,.05,[60,30,20],{rx:.3});
  limb(-.11,.76,0,.28,.06,PU,-2.7+w*.3,-.4);limb(.11,.76,0,.28,.06,PU,-2.7-w*.3,.4)}
 else if(type=='stilt'){/* a harlequin on long striped stilts, trousers flapping, a very tall hat */const SL=fell?0:.72;
  if(!fell){for(const s of[-1,1]){const ang=(s<0?sw:-sw)*.6;limb(s*.07,SL,0,SL,.05,[120,80,50],ang,0);for(let k=0;k<5;k++){const y=SL-k*.14-.07,z=Math.sin(ang)*(SL-y);B(s*.07,y,z,.06,.07,.06,k%2?RED:WH)}}}
  /* trousers */for(const s of[-1,1])B(s*.07,SL+.21,0,.13,.42,.13,s<0?BL:WH);
  const y0=SL;B(0,y0+.6,0,.22,.3,.13,BL);for(let k=0;k<3;k++)B(0,y0+.5+k*.1,.068,.06,.06,.01,GD);
  B(0,y0+.88,0,.15,.16,.15,SK);eyes(y0+.9,.076);B(0,y0+.85,.076,.06,.015,.01,RED);C(0,y0+1.08,0,.09,.26,PU,{n:8});C(0,y0+.97,0,.15,.03,PU,{n:10});C(0,y0+1.2,0,.04,.04,GD,{n:6});
  limb(-.13,y0+.76,0,.32,.07,BL,-.3+w*.3,-.25);limb(.13,y0+.76,0,.32,.07,BL,a?-1.6:-.3-w*.3,.25,(ex,ey,ez)=>{if(a)B(ex,ey,ez+.1,.03,.03,.24,[60,60,66])})}
 else if(type=='ring'){/* red tailcoat with gold buttons and tails, white trousers, black boots, a top hat, a moustache, a whip */lg(-.08,.44,WH,[.11,.2,BK]);lg(.08,.44,WH,[.11,.2,BK]);for(const s of[-1,1])B(s*.08,.3,0,.12,.2,.12,BK);
  B(0,.63,0,.26,.32,.15,RED);for(let k=0;k<3;k++)for(const s of[-1,1])B(s*.05,.55+k*.08,.078,.025,.025,.01,GD);for(const s of[-1,1])B(s*.07,.42,-.09,.09,.26,.03,DKR,{rx:.15});B(0,.76,.06,.06,.08,.02,WH);
  B(0,.9,0,.16,.16,.15,SK);eyes(.92,.076);for(const s of[-1,1])B(s*.045,.87,.08,.07,.022,.02,BK,{rz:-s*.35});C(0,1.12,0,.1,.26,BK,{n:10});C(0,.99,0,.16,.03,BK,{n:12});C(0,1.03,0,.105,.04,RED,{n:10});
  limb(-.15,.77,0,.3,.08,RED,-.3,-.2);limb(.15,.77,0,.3,.08,RED,a?-1.9:-.6,.25,(ex,ey,ez)=>{B(ex,ey,ez,.03,.06,.03,[110,72,44]);/* the whip: a curling line of blocks, straight out when it cracks */for(let k=1;k<8;k++){const u=k/8,cz=a?u*.9:.1+Math.sin(u*3+t*6)*.12,cy=a?ey+.02:ey-u*.4;B(ex,cy,ez+cz,.025,.025,.1,[60,40,26])}})}
 return F}
const CIBC={};
function ciBodyMesh(type,w,a,t,flip,fell){const key=type+'|'+Math.round(w*4)+'|'+(a?1:0)+'|'+(Math.round(t*12)%12)+'|'+Math.round((flip||0)*8/6.283)%8+'|'+(fell?1:0);let m=CIBC[key];if(m)return m;
 m=ciWonk(ciBody(type,w,a,t,fell),type.length*7+3).map(q=>q.c&&!q.e?Object.assign(q,{c:q.c.map(v=>Math.min(255,Math.round(v*1.12+8)))}):q);
 if(flip){const an=Math.round(flip*8/6.283)/8*6.283,c=Math.cos(an),s=Math.sin(an),f=v=>{const y=v[1]-.5,z=v[2];return[v[0],y*c-z*s+.5,y*s+z*c]};m=m.map(q=>Object.assign({},q,{p:q.p.map(f),n:q.n?[q.n[0],q.n[1]*c-q.n[2]*s,q.n[1]*s+q.n[2]*c]:q.n}))}
 if(Object.keys(CIBC).length>900)for(const k in CIBC)delete CIBC[k];return CIBC[key]=m}
/* every frame: how far each performer walked (the stride), what it is doing, which way it faces */
const CIDEAD=[];
function ciAnim(dt){for(const e of E){if(!e.circ)continue;const dx=e.x-(e.cpx??e.x),dy=e.y-(e.cpy??e.y),sp=Math.hypot(dx,dy)/Math.max(dt,1e-3);e.cpx=e.x;e.cpy=e.y;e.cph=(e.cph||0)+Math.min(sp,5)*dt*2.2;e.cw=sp>.15?Math.sin(e.cph*3.1416):(e.cw||0)*.8;
  if(e.cd!==undefined&&e.cd>(e.ccdl||0)+.05)e.cact=.35;e.ccdl=e.cd;if(e.cact>0)e.cact-=dt;
  const tx=e.aggro||Math.hypot(P.x-e.x,P.y-e.y)<9?P.x-e.x:dx,ty=e.aggro||Math.hypot(P.x-e.x,P.y-e.y)<9?P.y-e.y:dy;if(Math.abs(tx)+Math.abs(ty)>1e-4)e.cyaw=Math.atan2(tx,ty)}
 for(let i=CIDEAD.length-1;i>=0;i--)if(T-CIDEAD[i].t0>9)CIDEAD.splice(i,1)}
function ciList(L){if(!CIRC)return;for(let i=L.length-1;i>=0;i--){const it=L[i];if(it&&it.q==11&&it.h&&it.h.circ){const e=it.h;if(e.dead||!(e.hp>0)){L.splice(i,1);continue}
   const flip=e.circ=='acro'&&e.cdash>0?(1-e.cdash/.32)*6.283:0,act=(e.cact>0||(e.cwu>0))?1:0,dd_=Math.hypot(e.x-P.x,e.y-P.y),m=ciBodyMesh(e.circ,e.cw||0,act,(T*.8+e.x)%1,flip,e.cfell,dd_>11?2:dd_>4?1:0);
   L[i]={q:12,cr:{x:e.x,y:e.y,z:(it.zb||0)+(e.jz||0),s:(e.sc||.8)*1.12,yaw:e.cyaw||0,mesh:m,life:99,flash:e.flash>0?1:0},x:e.x,y:e.y}}}
 for(const d of CIDEAD){const u=Math.min(1,(T-d.t0)/.7),sink=T-d.t0>6?(T-d.t0-6)*.25:0;if(!d.ms)d.ms=ciDeadFrames(d.type,d.fell);
  L.push({q:12,cr:{x:d.x,y:d.y,z:d.z-sink,s:d.s,yaw:d.yaw,mesh:d.ms[Math.min(d.ms.length-1,Math.round(u*(d.ms.length-1)))],life:99,flash:0},x:d.x,y:d.y})}}

/* ===== sculpted performer models (circmod.js) =====
   Each performer is a smooth sculpted body in parts: the core (body, head, hat), two arms and two legs that swing from their
   shoulder and hip, plus props (pins, a torch flame, a barbell, a whip). An arm or leg is turned to a set of fixed angles once and
   kept; a pose is just those pieces put together, so nothing is rebuilt while they move. */
const CIMC={g:{},l:{},pose:{}};let CILO='';/* '~' picks the lighter far-away meshes */
function ciDec(b,T){const s=atob(b),u=new Uint8Array(s.length);for(let i=0;i<s.length;i++)u[i]=s.charCodeAt(i);return new T(u.buffer)}
function ciGrp(type,g){const k=type+'/'+g;if(CIMC.g[k]!==undefined)return CIMC.g[k];const M=CIMOD.m[type],G=M&&M.g[g];if(!G)return CIMC.g[k]=null;
 const v=ciDec(G.v,Int16Array),f=ciDec(G.f,Uint16Array),c=ciDec(G.c,Uint8Array),F=[],q=1/2000;
 for(let i=0;i<c.length;i++){const a=f[i*3],b=f[i*3+1],d=f[i*3+2],P0=[v[a*3]*q,v[a*3+1]*q,v[a*3+2]*q],P1=[v[b*3]*q,v[b*3+1]*q,v[b*3+2]*q],P2=[v[d*3]*q,v[d*3+1]*q,v[d*3+2]*q];
  const ux=P1[0]-P0[0],uy=P1[1]-P0[1],uz=P1[2]-P0[2],wx=P2[0]-P0[0],wy=P2[1]-P0[1],wz=P2[2]-P0[2];let nx=uy*wz-uz*wy,ny=uz*wx-ux*wz,nz=ux*wy-uy*wx;const l=Math.hypot(nx,ny,nz)||1;
  const pc=CIMOD.pal[c[i]],col=pc[3]?[pc[0],pc[1],pc[2]]:[Math.min(255,Math.round(pc[0]*1.08+6)),Math.min(255,Math.round(pc[1]*1.08+6)),Math.min(255,Math.round(pc[2]*1.08+6))];
  const fc={p:[P0,P1,P2],n:[nx/l,ny/l,nz/l],c:col,vi:[a,b,d]};if(pc[3])fc.e=1;F.push(fc)}
 /* the light: each face points the way the sculpted surface points at its centre, so the body shades as one smooth shape */
 if(G.n){const N=ciDec(G.n,Int8Array);for(let i=0;i<F.length;i++){const x=N[i*3],y=N[i*3+1],z=N[i*3+2],l=Math.hypot(x,y,z)||1;F[i].n=[x/l,y/l,z/l]}}
 for(const f of F)delete f.vi;F.__la=1;
 return CIMC.g[k]=F}
/* move faces: translate by o, then turn about x through the pivot pv by angle a (positive swings forward and up) */
function ciXf(F,a,pv,o){const c=Math.cos(a),s=Math.sin(a),ox=o?o[0]:0,oy=o?o[1]:0,oz=o?o[2]:0,py=pv?pv[1]:0,pz=pv?pv[2]:0;
 const T=p=>{const x=p[0]+ox,dy=p[1]+oy-py,dz=p[2]+oz-pz;return[x,py+dy*c+dz*s,pz-dy*s+dz*c]};
 return F.map(f=>{const r={p:f.p.map(T),n:[f.n[0],f.n[1]*c+f.n[2]*s,-f.n[1]*s+f.n[2]*c],c:f.c};if(f.e)r.e=1;return r})}
const CI_AA=[],CI_LA=[];for(let a=-2.8;a<=3.21;a+=.2)CI_AA.push(+a.toFixed(2));for(let a=-1;a<=1.01;a+=.1)CI_LA.push(+a.toFixed(2));
const ciQ=(A,a)=>{let b=0,d=1e9;for(let i=0;i<A.length;i++){const e=Math.abs(A[i]-a);if(e<d){d=e;b=i}}return b};
/* where a hand sits at rest (the arm hangs straight from the shoulder): props hang off it */
function ciHand(type,g){const F=ciGrp(type,g+CILO),pv=CIMOD.m[type].piv[g];let lo=null;for(const f of F)for(const p of f.p)if(!lo||p[1]<lo[1])lo=p;return lo?[pv[0]+(lo[0]-pv[0])*.92,lo[1]+.03,lo[2]]:pv}
/* a limb with what it holds (set), turned to angle index i */
function ciLimb(type,g,set,i,isLeg){const k=type+'/'+g+CILO+'/'+set+'/'+i;let F=CIMC.l[k];if(F)return F;let base=ciGrp(type,g+CILO);if(!base)return CIMC.l[k]=[];
 const pv=CIMOD.m[type].piv[g];
 if(set){const h=ciHand(type,g);
  if(set=='whipc'||set=='whips')base=base.concat(ciXf(ciGrp(type,set+CILO),0,null,[h[0],h[1]-.09,h[2]+.02]));
  else if(set.startsWith('flame')){const sc=[.8,1.05,1.3][+set[5]||0],fl=ciGrp(type,'flame'+CILO).map(f=>{const r={p:f.p.map(p=>[p[0]*sc,p[1]*sc*1.2,p[2]*sc]),n:f.n,c:f.c};if(f.e)r.e=1;return r});base=base.concat(ciXf(fl,0,null,[h[0],h[1]+.18,h[2]+.075]))}}
 const a=(isLeg?CI_LA:CI_AA)[i];F=a?ciXf(base,a,pv):base;if(Object.keys(CIMC.l).length>1600)CIMC.l={};return CIMC.l[k]=F}
/* what each performer is doing: arm and leg angles, held props and loose props, from the walk (w -1..1), the action (a) and time t */
function ciPoseOf(type,w,a,t){const sw=w*.55,P={aL:-w*.45,aR:w*.45,lL:sw,lR:-sw,sL:'',sR:'',x:[]};
 const tp=t*6.283;
 if(type=='jug'){const up=Math.sin(tp*2);P.aL=1.15-up*.35;P.aR=1.15+up*.35;if(a)P.aR=2.3;else for(let k=0;k<3;k++){const ph=tp+k*2.094;P.x.push(['pin',[Math.cos(ph)*.1,.95+Math.abs(Math.sin(ph))*.22,.2],ph*2])}}
 else if(type=='clown'){P.aL=.5+Math.abs(w)*.8;P.aR=.5+Math.abs(w)*.8;if(a){P.aL=2.6;P.aR=2.6}}
 else if(type=='knife'){if(a){P.aR=-2.5}}
 else if(type=='fire'){P.aL=a?1.9:.9;P.sL='flame'+(Math.floor(t*30)%3)}
 else if(type=='strong'){const up=a?2.95:1.45;P.aL=up;P.aR=up}
 else if(type=='acro'){P.aL=2.9+w*.25;P.aR=2.9-w*.25}
 else if(type=='stilt'){P.lL=sw*.55;P.lR=-sw*.55;if(a)P.aR=1.5}
 else if(type=='ring'){P.aR=a?1.75:.55;P.sR=a?'whips':'whipc'}
 return P}
function ciModMesh(type,w,a,t){const P=ciPoseOf(type,w,a,t),iL=ciQ(CI_AA,P.aL),iR=ciQ(CI_AA,P.aR),jL=ciQ(CI_LA,P.lL),jR=ciQ(CI_LA,P.lR);
 const key=CILO+type+'|'+iL+'|'+iR+'|'+jL+'|'+jR+'|'+P.sL+'|'+P.sR+'|'+P.x.map(x=>x[1].map(v=>Math.round(v*40)).join(',')).join(';');let m=CIMC.pose[key];if(m)return m;
 m=ciGrp(type,'core'+CILO).concat(ciLimb(type,'armL',P.sL,iL),ciLimb(type,'armR',P.sR,iR),ciLimb(type,'legL','',jL,1),ciLimb(type,'legR','',jR,1));
 if(type=='strong'){/* the barbell rides in both hands */const hL=ciHand(type,'armL'),pv=CIMOD.m[type].piv.armL,a2=CI_AA[iL],c=Math.cos(a2),s=Math.sin(a2),dy=hL[1]-pv[1],dz=hL[2]-pv[2];m=m.concat(ciXf(ciGrp(type,'bar'+CILO),0,null,[0,pv[1]+dy*c+dz*s,pv[2]-dy*s+dz*c]))}
 for(const[g,o,sp]of P.x){const F=ciGrp(type,g+CILO);if(F)m=m.concat(ciXf(F,Math.round(sp*4)/4,[0,0,0],null).map(f=>{const r={p:f.p.map(p=>[p[0]+o[0],p[1]+o[1],p[2]+o[2]]),n:f.n,c:f.c};return r}))}
 if(Object.keys(CIMC.pose).length>500)CIMC.pose={};return CIMC.pose[key]=m}
/* the old block bodies stay only as a fallback if the model data is missing */
{const _b=ciBodyMesh;ciBodyMesh=function(type,w,a,t,flip,fell,lo){if(typeof CIMOD=='undefined'||!CIMOD.m[type])return _b.apply(this,arguments);
 CILO=lo==2?'^':lo?'~':'';const key='M'+CILO+'|'+type+'|'+Math.round(w*6)+'|'+(a?1:0)+'|'+(Math.round(t*24)%24)+'|'+Math.round((flip||0)*8/6.283)%8+'|'+(fell?1:0);let m=CIBC[key];if(m)return m;
 const sfell=fell&&type=='stilt';m=sfell?ciStiltFell(w,a,t):ciModMesh(type,fell?0:w,fell?0:a,t);
 if(flip||(fell&&!sfell)){const an=fell?-1.45:Math.round(flip*8/6.283)/8*6.283,c=Math.cos(an),s=Math.sin(an),cy=fell?0:.5,f=v=>{const y=v[1]-cy,z=v[2];return[v[0],y*c-z*s+cy,y*s+z*c]};
  m=m.map(q=>{const r={p:q.p.map(f),n:[q.n[0],q.n[1]*c-q.n[2]*s,q.n[1]*s+q.n[2]*c],c:q.c};if(q.e)r.e=1;return r});if(fell)m=m.map(q=>({...q,p:q.p.map(v=>[v[0],v[1]+.12,v[2]])}))}
 m.__la=1;/* 0.9.494: no anime line-art pass on the performers (it was most of their cost and they are smooth) */if(Object.keys(CIBC).length>400)for(const k in CIBC)delete CIBC[k];return CIBC[key]=m}}

/* ===== fairground games: Whack-a-Mole and the Shooting Gallery =====
   Walk up to a booth and press use. Whack-a-Mole: moles in hard hats pop out of the five holes; hit them (shoot or swing) before
   they duck. The Shooting Gallery: ducks run both ways along two rails, now and then a golden one. 20 seconds, cash for what you hit.
   One go per booth. Each player plays their own. */
let CGUSE=0,CGFS=-9,CGMS=0,CGNEAR=null;
const CG_T=20;
const CG_BS=.35;/* 0.9.495: the two booths at 35% (about knee to waist height) */
function cgW(g,lx,lz){lx*=CG_BS;lz*=CG_BS;const c=Math.cos(g.yaw||0),s=Math.sin(g.yaw||0);return[g.x+lx*c+lz*s,g.y-lx*s+lz*c]}
function cgFloor(x,y){try{return typeof FHc=='function'?FHc(x,y)||0:0}catch(e){return 0}}
function cgSS(){return typeof SW!='undefined'&&SW&&SW.SS?SW.SS:1}
function cgStart(g){g.st=1;g.t=CG_T;g.sc=0;g.cash=0;g.it=[];g.nx=.6;try{snd(520,.12,'square',.06,780)}catch(e){}try{kdSay(g.kind=='mole'?'WHACK THE MOLES!':'SHOOT THE DUCKS!',1.6)}catch(e){}}
function cgEnd(g){g.st=2;g.it=[];const n=Math.min(40,g.cash);if(n>0){P.money=(P.money|0)+n;try{snd(880,.2,'sine',.08,1320)}catch(e){}}try{kdSay(n>0?(g.kind=='mole'?g.sc+' MOLES: ':g.sc+' DUCKS: ')+'YOU WIN $'+n:'NO PRIZE THIS TIME',2.6)}catch(e){}}
function cgStep(dt){if(!CIRC||!CIRCD||!CIRCD.games||state!='play'||SHOPF)return;CGNEAR=null;
 const kc=(()=>{try{return KBC('use')}catch(e){return'KeyF'}})(),dn=!!keys[kc],press=dn&&!CGUSE;CGUSE=dn;
 const fired=P.fsT!==undefined&&P.fsT!==CGFS;CGFS=P.fsT;const swing=P.msd>0&&P.mse<P.msd&&!CGMS;CGMS=P.msd>0&&P.mse<P.msd;
 for(const g of CIRCD.games){const[fx,fy]=cgW(g,0,g.kind=='mole'?1.6:1.9),d=Math.hypot(P.x-fx,P.y-fy);
  if(g.st==0){if(d<1.3&&!(P.deadT>0)){CGNEAR=g;if(press)cgStart(g)}continue}
  if(g.st!=1)continue;
  if(d>3.6||P.deadT>0){cgEnd(g);continue}
  g.t-=dt;if(g.t<=0){cgEnd(g);continue}
  /* targets come and go */g.nx-=dt;
  if(g.kind=='mole'){if(g.nx<=0){const free=[0,1,2,3,4].filter(h=>!g.it.some(m=>m.h==h));if(free.length){g.it.push({h:free[(Math.random()*free.length)|0],t:0,up:.75+Math.random()*.35,hit:0})}g.nx=.45+Math.random()*.45}
   for(let i=g.it.length-1;i>=0;i--){const m=g.it[i];m.t+=dt;const life=m.up+.3;if(m.t>life)g.it.splice(i,1)}}
  else{if(g.nx<=0){const r=Math.random()<.5?0:1,dir=r?-1:1,gold=Math.random()<.14;g.it.push({r,dir,x:-dir*1.05,gold,hit:0,t:0});g.nx=.55+Math.random()*.5}
   for(let i=g.it.length-1;i>=0;i--){const q=g.it[i];q.t+=dt;if(q.hit){if(q.t>q.ht+.35)g.it.splice(i,1);continue}q.x+=q.dir*dt*(q.gold?1.25:.8);if(Math.abs(q.x)>1.1)g.it.splice(i,1)}}
  /* hits: a shot that points at a target, or a swing that reaches one */
  if(fired||swing){let best=null,bd=1e9;for(const it of g.it){if(it.hit)continue;const T_=cgTarget(g,it);if(!T_)continue;const dx=T_[0]-P.x,dy=T_[1]-P.y,dd=Math.hypot(dx,dy);
    let df=Math.atan2(dy,dx)-P.a;while(df>Math.PI)df-=2*Math.PI;while(df<-Math.PI)df+=2*Math.PI;const ez=(typeof EZ!='undefined'?EZ:.5)+(P.z||0),az=ez+dd*(P.pt||0);
    const ok=fired?(Math.abs(df)<Math.atan2(T_[3],dd)+.02&&Math.abs(az-T_[2])<T_[3]+.06):(dd<1.7&&Math.abs(df)<.6);if(ok&&Math.abs(df)<bd){bd=Math.abs(df);best=it}}
   if(best){best.hit=1;best.ht=best.t;g.sc++;const v=g.kind=='mole'?2:best.gold?6:2;g.cash+=v;try{snd(best.gold?1040:700+g.sc*12,.07,'square',.06,best.gold?1560:1000)}catch(e){}if(g.kind=='mole')best.t=Math.max(best.t,best.up)}}}}
/* where a target is: [x, y, z of its middle, radius] or null while it is hidden */
function cgTarget(g,it){const fz=cgFloor(g.x,g.y);
 if(g.kind=='mole'){const rise=Math.min(1,it.t/.12),sink=it.t>it.up?Math.max(0,1-(it.t-it.up)/.2):1,u=rise*sink;if(u<.35)return null;const[x,y]=cgW(g,-.72+it.h*.36,.05);return[x,y,fz+CG_BS*(.97-.3+u*.26)+.045,.06]}
 const[x,y]=cgW(g,it.x,-.35);return[x,y,fz+CG_BS*(it.r?1.45:1.0)+.05,.065]}
function cgList(L){if(!CIRC||!CIRCD||!CIRCD.games)return;const ss=cgSS();
 for(const g of CIRCD.games){if(g.st!=1)continue;const fz=cgFloor(g.x,g.y);
  if(g.kind=='mole'){const M=ciGrp('mole','core~');if(!M)continue;for(const m of g.it){const rise=Math.min(1,m.t/.12),sink=m.t>m.up?Math.max(0,1-(m.t-m.up)/.2):1,u=rise*sink;if(u<=0)continue;const[x,y]=cgW(g,-.72+m.h*.36,.05);
    L.push({q:12,cr:{x,y,z:fz+CG_BS*(.97-.3+u*.26),s:.39/ss,yaw:g.yaw||0,mesh:M,life:99,flash:m.hit?1:0},x,y})}}
  else{const M=ciGrp('duck','core~');if(!M)continue;for(const q of g.it){const[x,y]=cgW(g,q.x,-.35);const tip=q.hit?Math.min(1,(q.t-q.ht)/.25):0;
    L.push({q:12,cr:{x,y,z:cgFloor(x,y)+CG_BS*((q.r?1.45:1.0)+.04-tip*.25),s:.62/ss,yaw:(g.yaw||0)+q.dir*Math.PI/2,mesh:q.gold?cgGold():M,life:99,flash:q.hit?1:0},x,y})}}}}
let CGGOLD=null;function cgGold(){if(CGGOLD)return CGGOLD;const M=ciGrp('duck','core~');CGGOLD=M.map(f=>({...f,c:f.c[0]>200&&f.c[1]>150?[255,214,80]:f.c,e:f.c[0]>200&&f.c[1]>150?1:f.e}));CGGOLD.__la=1;return CGGOLD}
function cgHud(){if(!CIRC||!CIRCD||state!='play'||typeof ctx=='undefined'||SHOPF)return;const c=ctx;c.save();c.setTransform(U,0,0,U,0,0);const lh=c.canvas.height/U;c.textAlign='center';c.textBaseline='middle';
 const g=(CIRCD.games||[]).find(q=>q.st==1);
 if(g){c.font='bold 11px "DotGothic16",monospace';const t=(g.kind=='mole'?'MOLES ':'DUCKS ')+g.sc+'   '+Math.ceil(g.t)+'s   $'+Math.min(40,g.cash);c.lineWidth=3;c.strokeStyle='#140c22';c.strokeText(t,LW/2,lh*.68);c.fillStyle='#ffe27a';c.fillText(t,LW/2,lh*.68)}
 else if(CGNEAR&&!(P.deadT>0)){let k='F';try{k=kbName(KBC('use'))}catch(e){}c.font='bold 10px "DotGothic16",monospace';c.fillStyle='#ffd04a';c.fillText('Press '+k+' to play '+(CGNEAR.kind=='mole'?'Whack-a-Mole':'the Shooting Gallery'),LW/2,lh/2+22)}
 c.restore()}
addEventListener('load',()=>{try{
 {const _u=update;update=function(dt){const r=_u.apply(this,arguments);try{cgStep(Math.min(dt||0,.1))}catch(e){}return r}}
 {const _s=swList;swList=function(){const L=_s.apply(this,arguments);try{cgList(L)}catch(e){}return L}}
 {const _r=render;render=function(...a){const r=_r.apply(this,a);try{cgHud()}catch(e){}return r}}
 if(typeof crUse=='function'){const _cu=crUse;crUse=function(){if(CGNEAR)return true;return _cu.apply(this,arguments)}}
}catch(e){}});

/* ===== the clown car =====
   A tiny polka-dot car with a clown at the wheel drives laps of the loop road. Now and then, when you are not far off, it pulls
   up and three clowns pile out. Shoot it to pieces first (it pops with a bang and drops a little cash). It runs over you if you stand
   in the road. In co-op the host drives it and tells the others where it is; the clowns it lets out are shared like any new monster. */
let CCAR=null;
function ccInit(){CCAR=null;if(!CIRC||!CIRCD)return;const L=3,H=N-3,pts=[];const add=(x,y)=>pts.push([x,y]);
 for(let x=L;x<H;x+=.25)add(x,L);for(let y=L;y<H;y+=.25)add(H,y);for(let x=H;x>L;x-=.25)add(x,H);for(let y=H;y>L;y-=.25)add(L,y);
 const ok=pts.map(([x,y])=>{for(const[dx,dy]of[[0,0],[.3,0],[-.3,0],[0,.3],[0,-.3]]){const c=((y+dy)|0)*N+((x+dx)|0);if(g[c])return 0}return 1});
 /* the longest stretch of clear road (all of it if the loop is whole) */let best=[0,0],cur=0,st=0;const n=pts.length;for(let i=0;i<n*2;i++){if(ok[i%n]){if(!cur)st=i;cur++;if(cur>best[1]-best[0]&&cur<=n)best=[st,st+cur]}else cur=0}
 const run=[];for(let i=best[0];i<best[1];i++)run.push(pts[i%n]);if(run.length<24)return;
 const loop=run.length>=n;CCAR={run,loop,i:0,dir:1,x:run[0][0],y:run[0][1],yaw:0,hp:140,st:'drive',t:0,next:14+Math.random()*6,drops:0,bump:0,spd:2.2,mine:[],flash:0}}
function ccStep(dt){const c=CCAR;if(!c||!CIRC||state!='play'||SHOPF)return;if(c.flash>0)c.flash-=dt;
 if(ciGuest()){/* a guest: the car goes where the host says; hits on it are sent to the host */if(c.tx!==undefined){const k=Math.min(1,dt*9);c.x+=(c.tx-c.x)*k;c.y+=(c.ty-c.y)*k;let dy=c.tyaw-c.yaw;while(dy>Math.PI)dy-=2*Math.PI;while(dy<-Math.PI)dy+=2*Math.PI;c.yaw+=dy*k}
  if(c.st=='stop')c.t+=dt;if(c.bump>0)c.bump-=dt;const dP=Math.hypot(P.x-c.x,P.y-c.y);if(c.st=='drive'&&dP<.55&&(P.z||0)<.4&&c.bump<=0&&!(P.deadT>0)){try{hurt(10)}catch(e){}c.bump=1;const kk=1.6/Math.max(.2,dP);P.x+=(P.x-c.x)*kk*.25;P.y+=(P.y-c.y)*kk*.25}
  const dmg=ccHitCheck(c);if(dmg){c.flash=.08;try{netSend({t:'kdr',fl,k:'d',n:dmg})}catch(e){}}return}
 if(ciHost()){c.ns=(c.ns||0)-dt;if(c.ns<=0){c.ns=.12;try{netSend({t:'kdr',fl,k:'c',n:Math.max(0,Math.round(c.hp))*4+(c.st=='stop'?1:0),x:+c.x.toFixed(2),y:+c.y.toFixed(2),a:+c.yaw.toFixed(3)})}catch(e){}}}
 c.mine=c.mine.filter(e=>E.includes(e)&&!e.dead&&e.hp>0);
 if(c.st=='drive'){c.next-=dt;const adv=c.spd*dt/.25;c.i+=adv*c.dir;const n=c.run.length;
  if(c.loop){c.i=(c.i+n)%n}else if(c.i>=n-1||c.i<=0){c.dir*=-1;c.i=Math.max(0,Math.min(n-1,c.i))}
  const a=c.run[Math.floor(c.i)%n],b=c.run[(Math.floor(c.i)+(c.dir>0?1:n-1))%n],u=c.i%1;const nx=a[0]+(b[0]-a[0])*u,ny=a[1]+(b[1]-a[1])*u;
  if(Math.hypot(nx-c.x,ny-c.y)>1e-4)c.yaw=Math.atan2(nx-c.x,ny-c.y);c.x=nx;c.y=ny;
  const dP=Math.hypot(P.x-c.x,P.y-c.y);
  if(c.next<=0&&dP<13&&c.drops<3&&c.mine.length<4){c.st='stop';c.t=0;try{snd(330,.18,'square',.07,250);snd(330,.18,'square',.07,250)}catch(e){}}
  if(dP<.55&&(P.z||0)<.4&&c.bump<=0&&!(P.deadT>0)){try{hurt(10)}catch(e){}c.bump=1;const k=1.6/Math.max(.2,dP);P.x+=(P.x-c.x)*k*.25;P.y+=(P.y-c.y)*k*.25;try{snd(220,.15,'square',.07,440)}catch(e){}}}
 else if(c.st=='stop'){c.t+=dt;if(c.t>.6&&c.t-dt<=.6){/* three clowns pile out */for(let k=0;k<3;k++){const a=c.yaw+Math.PI/2*(k-1)+Math.PI*.5,x=c.x+Math.sin(a)*.8,y=c.y+Math.cos(a)*.8;const cc=(y|0)*N+(x|0);if(g[cc])continue;try{const e=ciSpawnShared(x,y,'clown');if(e){e.aggro=1;c.mine.push(e)}}catch(er){}}c.drops++}
  if(c.t>1.6){c.st='drive';c.next=18+Math.random()*8}}
 if(c.bump>0)c.bump-=dt;
 const dmg=ccHitCheck(c);if(dmg)ccDamage(dmg)}
function ccHitCheck(c){const fired=P.fsT!==undefined&&P.fsT!==c.fs;c.fs=P.fsT;const sw=P.msd>0&&P.mse<P.msd&&!c.ms;c.ms=P.msd>0&&P.mse<P.msd;if(!(fired||sw)||P.deadT>0)return 0;
 const dx=c.x-P.x,dy=c.y-P.y,d=Math.hypot(dx,dy);let df=Math.atan2(dy,dx)-P.a;while(df>Math.PI)df-=2*Math.PI;while(df<-Math.PI)df+=2*Math.PI;
 const see=()=>{const ez=(P.z||0)+EZ,px=-Math.sin(P.a)*.3,py=Math.cos(P.a)*.3;for(const[ox,oy,oz]of[[0,0,.45],[0,0,.75],[px,py,.5],[-px,-py,.5]])try{if(swLosPt(P.x,P.y,ez,c.x+ox,c.y+oy,oz))return true}catch(e){return true}return false};
 const hit=fired?(Math.abs(df)<Math.atan2(.5,d)&&d<28&&(d<2.2||see())):(d<1.8&&Math.abs(df)<.7);return hit?(sw&&!fired?30:16):0}
function ccDamage(n){const c=CCAR;if(!c)return;c.hp-=n;c.flash=.08;if(c.hp<=0){if(ciHost())try{netSend({t:'kdr',fl,k:'c',n:2,x:+c.x.toFixed(2),y:+c.y.toFixed(2),a:-50})}catch(e){}ccWreck()}}
function ccWreck(){const c=CCAR;if(!c)return;try{boom(c.x,c.y,1.1)}catch(e){}try{snd(90,.5,'sawtooth',.12,40)}catch(e){}P.money=(P.money|0)+8;try{kdSay('THE CLOWN CAR IS WRECKED  +$8',2.2)}catch(e){}CCAR=null}
function ciHost(){try{return typeof HOSTCO=='function'&&HOSTCO()&&typeof NET!='undefined'&&!!NET}catch(e){return false}}
function ciGuest(){try{return typeof CLI=='function'&&CLI()}catch(e){return false}}
/* a new performer that everyone in co-op gets (the host makes it from a seed and tells the others); in single player just made */
const CI_KN=['','jug','knife','fire','strong','acro','stilt','clown','ring'];
function ciSpawnShared(x,y,type){if(ciGuest())return null;const sd=Math.random()*2e9|0,sv=R;R=mul(sd);let e;try{e=circPerformer(x,y,type)}finally{R=sv}e.sd=sd;
 if(ciHost()&&typeof DYN!='undefined'){e.nid=NID++;e.pup=0;NIDMAP[e.nid]=e;const d={n:e.nid,x:+x.toFixed(2),y:+y.toFixed(2),z:0,sd,f:fl,k:0,p:-1,hp:Math.round(e.hp),sc:e.sc,ci:CI_KN.indexOf(type)};DYN.push(d);try{sendDyn([d])}catch(er){}}
 E.push(e);return e}
function ccList(L){const c=CCAR;if(!c||!CIRC)return;const lo=Math.hypot(c.x-P.x,c.y-P.y)>8;const M=ciGrp('car',Math.hypot(c.x-P.x,c.y-P.y)>5?'core~':'core');if(!M)return;
 const ss=typeof SW!='undefined'&&SW&&SW.SS?SW.SS:1,bob=c.st=='stop'?Math.abs(Math.sin(c.t*14))*.03:Math.abs(Math.sin(T*18))*.012;
 L.push({q:12,cr:{x:c.x,y:c.y,z:cgFloor(c.x,c.y)+bob,s:1/ss,yaw:c.yaw,mesh:M,life:99,flash:c.flash>0?1:0},x:c.x,y:c.y})}
addEventListener('load',()=>{try{
 {const _s=startFloor;startFloor=function(){const r=_s.apply(this,arguments);try{ccInit()}catch(e){CCAR=null}return r}}
 {const _u=update;update=function(dt){const r=_u.apply(this,arguments);try{ccStep(Math.min(dt||0,.1))}catch(e){}return r}}
 {const _s=swList;swList=function(){const L=_s.apply(this,arguments);try{ccList(L)}catch(e){}return L}}
}catch(e){}});

/* ===== the circus floor's music: our own calliope waltz (music/circus.js), loaded the first time it is wanted ===== */
let CMBUF=null,CMLD=0,CMMU=null;
function ciMusic(){let want=0;try{want=!!CIRC&&!!CIRCD&&!!GR&&!!GR.city&&!GR.shop&&['play','dead','paused','scratch'].includes(state)}catch(e){}
 try{if(want&&!CMBUF&&!CMLD&&typeof AC!='undefined'&&AC){CMLD=1;const go=()=>{try{const b=atob(window.CIRCMUS),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);AC.decodeAudioData(u.buffer,d=>{CMBUF=d},()=>{})}catch(e){}};if(window.CIRCMUS)go();else{const sc=document.createElement('script');sc.src='music/circus.js';sc.onload=go;document.head.appendChild(sc)}}
 if(want&&CMBUF&&!CMMU){const s=AC.createBufferSource(),gg=AC.createGain();s.buffer=CMBUF;s.loop=true;gg.gain.value=0;s.connect(gg);gg.connect(audMus());s.start();gg.gain.setTargetAtTime(.35,AC.currentTime,1.2);CMMU={s,gg}}
 else if(!want&&CMMU){const m=CMMU;CMMU=null;m.gg.gain.setTargetAtTime(0,AC.currentTime,.4);setTimeout(()=>{try{m.s.stop()}catch(e){}},2000)}}catch(e){}}
addEventListener('load',()=>{setInterval(ciMusic,500)});

/* co-op messages for the circus: the car's place from the host, damage from a guest, and performers the host made after the floor began */
addEventListener('load',()=>{try{
 if(typeof kdNet=='function'){const _n=kdNet;kdNet=function(o){if(o&&(o.k=='c'||o.k=='d')){if(!CIRC||o.fl!=fl)return;const c=CCAR;
   if(o.k=='d'){if(c&&ciHost())ccDamage(Math.max(0,Math.min(60,+o.n||0)));return}
   if(!ciGuest())return;if(o.a===-50||o.n==2&&o.a<-49){ccWreck();return}if(!c)return;c.tx=+o.x;c.ty=+o.y;c.tyaw=+o.a;if(c.tx0===undefined){c.x=c.tx;c.y=c.ty;c.yaw=c.tyaw;c.tx0=1}c.hp=(o.n>>2);const st=(o.n&3)==1?'stop':'drive';if(st=='stop'&&c.st!='stop'){c.t=0;try{snd(330,.18,'square',.07,250)}catch(e){}}c.st=st;return}
  return _n.apply(this,arguments)}}
 if(typeof onCoop=='function'){const _oc=onCoop;onCoop=function(o){try{if(o&&o.t=='en'&&CLI()&&o.fl==fl&&Array.isArray(o.e)&&o.e.some(r=>r&&r.ci>0)){
    for(const r of o.e.slice(0,12)){if(!r||!(r.ci>0))continue;const n=r.n|0;if(NIDMAP[n])continue;if(r.k==3){continue}const ty=CI_KN[r.ci|0];if(!ty)continue;const sv=R;R=mul((r.sd|0)>>>0);let e;try{e=circPerformer(+r.x,+r.y,ty)}finally{R=sv}
     e.nid=n;e.pup=1;e.x=+r.x;e.y=+r.y;e.tx=e.x;e.ty=e.y;e.acc=0;e.rep=[];e.t0=undefined;if(+r.hp>0)e.hp=Math.min(e.mhp,+r.hp);e.aggro=1;e.bornT=T;E.push(e);NIDMAP[n]=e;try{UNK.delete(n)}catch(er){}}
    o=Object.assign({},o,{e:o.e.filter(r=>!(r&&r.ci>0)||r.k==3)});if(!o.e.length)return}}catch(er){}return _oc.apply(this,arguments)}}
}catch(e){}});

/* 0.9.494: inside each tent you can walk into: a couple of things against the back wall (hay, a drum, a crate stack, a pin rack), never in the doorway */
function ciTentProps(){if(!CIRCD||!BLD)return;const n=N,I=(x,y)=>y*n+x,R2=mul(((seed|0)^0x7e17)+fl*131);
 for(const b of BLD.bs){if(!b.hol||!b.door)continue;const[dx,dy]=b.door,cells=[];
  for(let y=b.ya+1;y<b.yb;y++)for(let x=b.xa+1;x<b.xb;x++){const i=I(x,y);if(g[i]||blk[i])continue;if(Math.abs(x-dx)+Math.abs(y-dy)<=2)continue;if(Math.hypot(x+.5-P.x,y+.5-P.y)<1.5)continue;cells.push([x,y,Math.abs(x-dx)+Math.abs(y-dy)])}
  cells.sort((a,b2)=>b2[2]-a[2]);const kinds=[4,5,21,10,4,5];const cnt=Math.min(cells.length>4?2:1,cells.length);
  for(let k=0;k<cnt;k++){const[x,y]=cells[k*2]||cells[k];if(!x&&x!==0)continue;const kk=kinds[(R2()*kinds.length)|0],yaw=Math.atan2(dx-x,dy-y);ciPut(x+.5,y+.5,kk,yaw,.8,.5,1)}}}

/* 0.9.494: the booths at 70% */
{const _cm=circMeshes;circMeshes=function(){const M=_cm();if(M&&!M.__bs){M.__bs=1;for(const k of[15,16])if(M[k])M[k]=M[k].map(f=>Object.assign({},f,{p:f.p.map(v=>[v[0]*CG_BS,v[1]*CG_BS,v[2]*CG_BS])}))}return M}}

/* 0.9.494: above the fence: a dark treeline only (the pickets are on the lower texture), so the fence no longer repeats up the wall */
function ciTreeline(m){return mkT(g=>{g.fillStyle='#1c1630';g.fillRect(0,0,64,64);for(let i=0;i<16;i++){const x=ciH(i,m,11)*64,h=30+ciH(m,i,12)*34;g.fillStyle=i%2?'#241d3a':'#2c2446';g.beginPath();g.moveTo(x-11,64);g.lineTo(x,64-h);g.lineTo(x+11,64);g.fill()}})}
/* 0.9.496: the carousel is the sculpted one (circcar.js) */
function ciCarMesh(only){const D=CICAR,q=1/D.q,dec=(b,T)=>{const s=atob(b),u=new Uint8Array(s.length);for(let i=0;i<s.length;i++)u[i]=s.charCodeAt(i);return new T(u.buffer)},F=[];
 for(const k in D.g){if(only&&!only.includes(k))continue;const G=D.g[k],v=dec(G.v,Int16Array),f=dec(G.f,Uint16Array),c=dec(G.c,Uint8Array),n=dec(G.n,Int8Array);
  for(let i=0;i<c.length;i++){const p=[0,1,2].map(j=>{const a=f[i*3+j];return[v[a*3]*q,v[a*3+1]*q,v[a*3+2]*q]}),nx=n[i*3],ny=n[i*3+1],nz=n[i*3+2],l=Math.hypot(nx,ny,nz)||1;F.push({p,n:[nx/l,ny/l,nz/l],c:D.pal[c[i]].slice()})}}
 return F}
{const _cm2=circMeshes;circMeshes=function(){const M=_cm2();if(M&&!M.__car&&typeof CICAR!='undefined'){M.__car=1;try{M[0]=ciCarMesh(['base','top'])}catch(e){}}return M}}

/* 0.9.497: the props that were broken (sideways drums, loose parts) are the sculpted ones in circprops.js */
function ciPrMesh(k){const D=CIPR,G=D.g[k];if(!G)return null;const q=1/D.q,dec=(b,T)=>{const s=atob(b),u=new Uint8Array(s.length);for(let i=0;i<s.length;i++)u[i]=s.charCodeAt(i);return new T(u.buffer)},F=[];
 const v=dec(G.v,Int16Array),f=dec(G.f,Uint16Array),c=dec(G.c,Uint8Array),n=dec(G.n,Int8Array);
 for(let i=0;i<c.length;i++){const p=[0,1,2].map(j=>{const a=f[i*3+j];return[v[a*3]*q,v[a*3+1]*q,v[a*3+2]*q]}),nx=n[i*3],ny=n[i*3+1],nz=n[i*3+2],l=Math.hypot(nx,ny,nz)||1,pc=D.pal[c[i]],fc={p,n:[nx/l,ny/l,nz/l],c:[pc[0],pc[1],pc[2]]};if(pc[3])fc.e=1;F.push(fc)}
 return F}
{const _cm3=circMeshes;circMeshes=function(){const M=_cm3();if(M&&!M.__pr&&typeof CIPR!='undefined'){M.__pr=1;for(const k in CIPR.g){try{const F=ciPrMesh(k);if(F)M[+k]=F}catch(e){}}}return M}}

/* 0.9.499: a performer dies as itself: no human ragdoll; its own body is thrown back away from you, arms flung up, legs kicking,
   lands with a little bounce and the limbs flop down (frames made once per kind and kept) */
const CIDF={};
function ciDeadFrames(type,fell){const key=type+(fell?'f':'');if(CIDF[key])return CIDF[key];const out=[],n=12;CILO='~';
 for(let k=0;k<=n;k++){const u=k/n,fall=u<.7?Math.pow(u/.7,1.6):1,bounce=u>.7?Math.sin((u-.7)/.3*Math.PI)*.12*(1-(u-.7)/.3):0,an=-(1.5*fall-bounce);
  const fl=Math.sin(Math.min(1,u/.6)*Math.PI),aA=.3+2.5*fl+(u>.6?1.2*(u-.6)/.4:0),lk=.45*Math.sin(u*Math.PI*1.5);
  const F=ciGrp(type,'core~').concat(ciLimb(type,'armL','',ciQ(CI_AA,aA+.2)),ciLimb(type,'armR','',ciQ(CI_AA,aA-.15)),ciLimb(type,'legL','',ciQ(CI_LA,lk),1),ciLimb(type,'legR','',ciQ(CI_LA,-lk*.6),1));
  const c=Math.cos(an),s=Math.sin(an),f=v=>{const y=v[1],z=v[2]+.05;return[v[0],y*c-z*s,y*s+z*c-.05]},hi=Math.max(0,Math.sin(an)*-.05);
  const mm=F.map(q=>{const r={p:q.p.map(f),n:[q.n[0],q.n[1]*c-q.n[2]*s,q.n[1]*s+q.n[2]*c],c:q.c};if(q.e)r.e=1;return r});mm.__la=1;out.push(mm)}
 CILO='';return CIDF[key]=out}
addEventListener('load',()=>{try{if(typeof ragSpawn=='function'){const _r=ragSpawn;ragSpawn=function(e){if(e&&e.circ&&typeof CIRC!='undefined'&&CIRC)return;return _r.apply(this,arguments)}}}catch(e){}});

/* 0.9.500: the carousel turns: its poles and horses go round (half a turn every ~6 s) and the two sets of horses rise and fall in turn */
let CICARG=null;
function ciCarList(L){if(!CIRC||!CIRCD||!CIRCD.carousel||typeof CICAR=='undefined')return;if(!CICARG){CICARG={p:ciCarMesh(['poles']),a:ciCarMesh(['horsesA']),b:ciCarMesh(['horsesB'])};for(const k in CICARG){CICARG[k].__la=1;/* moving things get the hard three-tone light; tip the faces' light a little upward so the horses read as lit like the rest of the carousel */for(const f of CICARG[k]){const n=f.n,x=n[0],y=n[1]+.9,z=n[2],l=Math.hypot(x,y,z)||1;f.n=[x/l,y/l,z/l]}}}
 const c=CIRCD.carousel,ss=typeof SW!='undefined'&&SW&&SW.SS?SW.SS:1,fz=cgFloor(c.x,c.y),yaw=T*.5,bob=Math.sin(T*2.2)*.09;
 for(const[m,z]of[[CICARG.p,0],[CICARG.a,bob],[CICARG.b,-bob]])L.push({q:12,cr:{x:c.x,y:c.y,z:fz+z,s:1/ss,yaw,mesh:m,life:99,flash:0},x:c.x,y:c.y})}
addEventListener('load',()=>{try{const _s=swList;swList=function(){const L=_s.apply(this,arguments);try{ciCarList(L)}catch(e){}return L}}catch(e){}});

/* 0.9.500: a stilt walker whose stilts broke stands on its own short legs (it was drawn lying down): the body drops to normal height
   and the long striped legs are squashed to a person's */
function ciStiltFell(w,a,t){const P_=ciPoseOf('stilt',w,a,t),piv=CIMOD.m.stilt.piv,hip=piv.legL[1],newHip=.5,drop=hip-newHip,k=newHip/hip;
 const mv=(F,dy)=>F.map(q=>{const r={p:q.p.map(v=>[v[0],v[1]-dy,v[2]]),n:q.n,c:q.c};if(q.e)r.e=1;return r});
 const sq=F=>F.map(q=>{const r={p:q.p.map(v=>[v[0],v[1]*k,v[2]]),n:q.n,c:q.c};if(q.e)r.e=1;return r});
 const swing=(w||0)*.5,m=mv(ciGrp('stilt','core'+CILO),drop).concat(mv(ciLimb('stilt','armL','',ciQ(CI_AA,P_.aL)),drop),mv(ciLimb('stilt','armR','',ciQ(CI_AA,P_.aR)),drop),
  sq(ciLimb('stilt','legL','',ciQ(CI_LA,swing),1)),sq(ciLimb('stilt','legR','',ciQ(CI_LA,-swing),1)));m.__la=1;return m}
/* 0.9.501: never two noir floors or two circus floors in a row */
{const _cr=circRoll;circRoll=function(f){f=f|0;if(f>2&&!CIRCFORCE&&circRoll(f-1))return 0;return _cr(f)}}
addEventListener('load',()=>{try{if(typeof noirRoll=='function'){const _nr=noirRoll;noirRoll=function(f){f=f|0;if(f>1&&noirRoll(f-1))return 0;return _nr(f)}}}catch(e){}});
