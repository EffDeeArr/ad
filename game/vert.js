/* ===== vert.js (0.9.412): high ground on ordinary floors =====
   An ordinary dungeon floor (the ones secret.js also uses: not a mineshaft, city, railway, frontier town, coliseum, hideout, the Pillar Hall, a boss or
   special floor) gets a few raised areas a little higher than a person's head can be jumped to (0.8), each reached only by a short flight of stairs:
   - a balcony: a two-cell-deep ledge along one wall of a room, with the stairs at one end;
   - a dais: a block in the middle of a big room, with the stairs up one face.
   The ceiling on these floors goes up to 1.95 to make room. Monsters walk round to the stairs (their route search no longer crosses a step taller than
   they can climb), gunmen in those rooms are often already up top, and anyone knocked over (kd.js) can be knocked off the edge.
   Planned from the seed and the floor with their own random numbers, so every co-op player gets the same floor. Needs the 3D walls. */
let VTON=0,VTA=[];
const VTH=.8,VTST=[.2,.4,.6];
function vtGen(f){VTON=0;VTA=[];try{
 if(typeof G3D=='undefined'||!G3D.on)return;
 if(f.city||f.ctf||f.cq||f.hide||f.br||f.rail||f.west||f.wild||f.cust||f.mine||TH&&TH.mine)return;
 if(typeof REGF=='undefined'||!REGF||N!==REGN)return;if(typeof ARN!='undefined'&&ARN)return;
 if(typeof SPCF!='undefined'&&SPCF||typeof CASF!='undefined'&&CASF||typeof SHOPF!='undefined'&&SHOPF)return;
 if(typeof MAPT!='undefined'&&MAPT||typeof OW!='undefined'&&OW||typeof BN!='undefined'&&BN.on)return;
 if((typeof NET!='undefined'&&NET||typeof DM!='undefined'&&DM)&&!(typeof CO=='function'&&CO()))return;
 if(typeof ROOFH!='undefined'&&ROOFH>0)return;if(WHT!==1.5)return;
 if(typeof rooms=='undefined'||!rooms||rooms.length<3)return;
 const r=mul((((seed|0)^0x7e57a11)+fl*48611)>>>0),n=N,want=2+(r()<.5?1:0);
 const crs=new Set((typeof CR!='undefined'&&CR?CR:[]).map(c=>c.i));
 const inR=(R_,x,y)=>x>=R_.x&&x<R_.x+R_.w&&y>=R_.y&&y<R_.y+R_.h;
 const busy=i=>g[i]||pit[i]||brg[i]||fz[i]||crs.has(i)||(typeof spcCell=='function'&&spcCell(i))||Math.abs(FH[i])>.01;
 const hasCh=(x,y)=>CH.some(c=>(c.x|0)==x&&(c.y|0)==y)||(typeof ex!='undefined'&&ex&&(ex.x|0)==x&&(ex.y|0)==y);
 const order=rooms.slice(1).map((R_,k)=>[R_,r()]).sort((a,b)=>a[1]-b[1]).map(a=>a[0]);
 for(const R_ of order){if(VTA.length>=want)break;if(R_.ch||R_.gap||R_.w<5||R_.h<5)continue;
  if(typeof ex!='undefined'&&ex&&inR(R_,ex.x|0,ex.y|0))continue;
  if(rooms[0]&&Math.hypot(R_.cx-rooms[0].cx,R_.cy-rooms[0].cy)<5)continue;
  /* the plans this room could take, in a random order: the four balconies, and a dais if it is big */
  const plans=[0,1,2,3].map(s=>({k:'b',s,e:r()<.5?0:1,o:r()}));if(R_.w>=9&&R_.h>=9)plans.push({k:'d',s:(r()*4)|0,o:r()-.3});plans.sort((a,b)=>a.o-b.o);
  for(const pl of plans){const okc=(x,y)=>{const i=y*n+x;if(busy(i)||hasCh(x,y))return false;for(const[dx,dy]of[[1,0],[-1,0],[0,1],[0,-1]]){const X=x+dx,Y=y+dy;if(!inR(R_,X,Y)&&!g[Y*n+X])return false}return true};const cells=vtPlan(R_,pl,okc);if(!cells)continue;
   let ok=true;for(const c of cells){const i=c.y*n+c.x;if(busy(i)||hasCh(c.x,c.y)||c.h<VTH&&blk[i]){ok=false;break}
    /* nothing outside the room may open onto it (a corridor would run into the side of the ledge) */
    if(pl.k=='b')for(const[dx,dy]of[[1,0],[-1,0],[0,1],[0,-1]]){const X=c.x+dx,Y=c.y+dy;if(!inR(R_,X,Y)&&!g[Y*n+X]){ok=false;break}}if(!ok)break}
   if(!ok)continue;
   /* the bottom step must open onto free floor (a crate or a wall right in front would leave it unreachable) */
   {const inP=new Set(cells.map(c=>c.y*n+c.x));ok=cells.some(c=>c.h<.3&&[[1,0],[-1,0],[0,1],[0,-1]].some(([dx,dy])=>{const X=c.x+dx,Y=c.y+dy,i=Y*n+X;return inR(R_,X,Y)&&!inP.has(i)&&!g[i]&&!blk[i]&&!pit[i]&&Math.abs(FH[i])<.01}))}
   if(!ok)continue;
   for(const c of cells)FH[c.y*n+c.x]=c.h;
   const top=cells.filter(c=>c.h>=VTH);VTA.push({R:R_,k:pl.k,cells,top});
   /* gunmen in this room take the high ground */
   /* (no draws from r() here: a guest's list of monsters differs from the host's, and the next plans must not) */
   if(!(typeof CLI=='function'&&CLI()))for(const e of E){if(e.dead||!inR(R_,e.x|0,e.y|0)||e.boss||e.fly||!(e.hum||e.traits&&e.traits.includes('shooter')))continue;const hh=Math.abs(Math.sin(e.x*12.9898+e.y*78.233)*43758.5453)%1;if(hh<.6){const c=top[((hh/.6)*top.length)|0];if(!c||blk[c.y*n+c.x])continue;e.x=c.x+.5;e.y=c.y+.5;e.z=undefined}}
   /* anything already standing on a cell that rose stands on top of it */
   for(const e of E){const i=(e.y|0)*n+(e.x|0);if(FH[i]>0&&!e.fly)e.z=undefined}
   break}}
 if(VTA.length){VTON=1;WHT=1.95;vtMini()}
}catch(e){console.error(e);VTON=0}}
/* the cells of one plan, with their heights, or null if it doesn't fit */
function vtPlan(R_,pl,okc){const out=[];
 if(pl.k=='b'){const hz=pl.s<2,L=hz?R_.w:R_.h,Dp=hz?R_.h:R_.w;if(L<5||Dp<6)return null;
  const at=(a,b)=>pl.s==0?[R_.x+a,R_.y+b]:pl.s==1?[R_.x+a,R_.y+R_.h-1-b]:pl.s==2?[R_.x+b,R_.y+a]:[R_.x+R_.w-1-b,R_.y+a];
  /* the longest stretch of the wall with no doorway beside it (at least 5 cells) */
  let best=null,run=0;for(let a=0;a<=L;a++){const ok=a<L&&okc(...at(a,0))&&okc(...at(a,1));if(ok){run++;if(a==L-1||!(okc(...at(a+1,0))&&okc(...at(a+1,1)))){if(run>=5&&(!best||run>best[1]))best=[a-run+1,run]}}else run=0}
  if(!best)return null;const[a0,Ln]=best;
  for(let a=0;a<Ln;a++)for(let b=0;b<2;b++){const k=pl.e?Ln-1-a:a,h=k<3?VTST[k]:VTH,[x,y]=at(a0+a,b);out.push({x,y,h})}return out}
 /* a dais: up to 4 x 4, at least 1 cell clear all round, stairs 3 cells out from one face (as wide as the face, at most 2) with a clear cell beyond */
 const dw=Math.min(4,R_.w-6),dh=Math.min(4,R_.h-6);if(dw<2||dh<2)return null;const s=pl.s,need=(s<2?R_.h-dh:R_.w-dw);if(need<6)return null;
 let x0,y0;if(s==0){x0=R_.x+((R_.w-dw)>>1);y0=R_.y+1}else if(s==1){x0=R_.x+((R_.w-dw)>>1);y0=R_.y+R_.h-1-dh}else if(s==2){x0=R_.x+1;y0=R_.y+((R_.h-dh)>>1)}else{x0=R_.x+R_.w-1-dw;y0=R_.y+((R_.h-dh)>>1)}
 for(let y=y0;y<y0+dh;y++)for(let x=x0;x<x0+dw;x++)out.push({x,y,h:VTH});
 /* stairs leave the face that looks into the room (opposite the wall it was pushed against) */
 const sw=Math.min(2,s<2?dw:dh),off=((s<2?dw:dh)-sw)>>1;
 for(let k=0;k<3;k++)for(let w=0;w<sw;w++){let x,y;if(s==0){x=x0+off+w;y=y0+dh+k}else if(s==1){x=x0+off+w;y=y0-1-k}else if(s==2){x=x0+dw+k;y=y0+off+w}else{x=x0-1-k;y=y0+off+w}
  if(x<R_.x+1||y<R_.y+1||x>R_.x+R_.w-2||y>R_.y+R_.h-2)return null;out.push({x,y,h:VTST[2-k]})}
 return out}
/* the minimap: high ground lighter, stairs in between */
function vtMini(){try{for(const a of VTA)for(const c of a.cells){mg.fillStyle=c.h>=VTH?'#a49ccb':'#8880ad';mg.fillRect(c.x,c.y,1,1)}}catch(e){}}
/* can a body walk straight from cell a to the neighbouring cell b (no step taller than it can climb)? */
const vtStep=(a,b)=>Math.abs((FH[a]||0)-(FH[b]||0))<=.3;
/* a diagonal move cuts across both corner cells, so all four have to be within a step of each other */
const vtDiag=(a,b,c1,c2)=>vtStep(a,c1)&&vtStep(a,c2)&&vtStep(b,c1)&&vtStep(b,c2);
/* does this monster need the route search to reach the player (the two stand at different heights)? */
function vtFar(e){if(!VTON||!P)return false;const a=(e.y|0)*N+(e.x|0),b=(P.y|0)*N+(P.x|0);if(a<0||b<0||a>=N*N||b>=N*N)return false;const fa=FH[a]||0,fb=FH[b]||0;return Math.abs(fa-fb)>.3&&fa>-.5&&fb>-.5}
/* a monster that fights up close, under (or over) the player: it can't reach from here, so it heads for a spot a few steps along its route instead
   (the stairs), and only comes at the player itself once it stands at the player's height. Gunmen and other shooters just shoot. */
const vtRanged=e=>!!(e.rb||e.hum&&!e.melee||e.traits&&e.traits.includes('shooter'));
function vtLure(e){pfUpdate();const D=PF.d;if(!D)return null;let c=(e.y|0)*N+(e.x|0);if(c<0||c>=N*N||D[c]<=0)return null;
 for(let hop=0;hop<4;hop++){const ux=c%N,uy=(c/N)|0;let b=-1,bd=D[c];for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){if(!dx&&!dy)continue;const x=ux+dx,y=uy+dy;if(x<0||y<0||x>=N||y>=N)continue;const v=y*N+x,dv=D[v];if(dv<0||dv>=bd)continue;if(dx&&dy&&!(pfOpen(uy*N+x)&&pfOpen(y*N+ux)&&vtDiag(c,v,uy*N+x,y*N+ux)))continue;if(!vtStep(c,v))continue;bd=dv;b=v}if(b<0)break;c=b;if(D[c]==0)break}
 return[(c%N)+.5,((c/N)|0)+.5]}
addEventListener('load',()=>{
 {const _as=aiStep;aiStep=function(e,dt,ts,SCF){if(VTON&&e&&!e.rp&&!e.pup&&!e.fly&&!e.boss&&P&&!vtRanged(e)&&vtFar(e)){let t=null;try{t=vtLure(e)}catch(er){}if(t){const sx=P.x,sy=P.y;P.x=t[0];P.y=t[1];try{return _as(e,dt,ts,SCF)}finally{P.x=sx;P.y=sy}}}return _as(e,dt,ts,SCF)}}
 {const _sg=secGen;secGen=function(f){const r=_sg.apply(this,arguments);try{vtGen(f||{})}catch(e){console.error(e)}return r}}
 {const _sf=startFloor;startFloor=function(...a){VTON=0;VTA=[];return _sf.apply(this,a)}}
});
