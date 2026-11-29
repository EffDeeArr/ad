/* 0.9.386: horse ranches out on the roads, riding, bandit hideouts and the jobs that send you there, and folk's lost keepsakes down below */
var OWRIDE=0;
const OWBREED=[{nm:'Mustang',p:120,sp:1.55,c:[178,128,78],m:[44,32,26],bl:[150,52,44],d:'Tough and cheap.'},
 {nm:'Appaloosa',p:260,sp:1.8,c:[226,220,206],m:[70,58,52],bl:[52,90,150],d:'Spotted, steady and quick.'},
 {nm:'Thoroughbred',p:480,sp:2.1,c:[98,56,36],m:[26,20,18],bl:[40,40,46],d:'The fastest thing on four legs.'}];
const OWHNM=['Biscuit','Dusty','Juniper','Pepper','Rooster','Sorrel','Bramble','Cinch','Molasses','Whiskey','Clementine','Buckshot','Chickpea','Grumble','Thistle','Nugget','Pickles','Turnip','Dollar','Mudpie'];
const OWLOST=[['silver necklace',"My ma's silver necklace. The chain snapped when I ran from {U}."],
 ['wedding ring',"I dropped my wedding ring down in {U}. My wife thinks I sold it."],
 ['pocket watch',"Pa's pocket watch is at the bottom of {U}. It stopped when he did."],
 ['harmonica',"My boy lost his harmonica in {U}. He won't sleep without it."],
 ['tintype',"A tintype of my sister. Only picture I got, and it's in {U}."],
 ['cameo brooch',"Grandma's cameo brooch went down {U} with my fool brother."],
 ['lucky silver dollar',"My lucky silver dollar rolled off into {U}. Luck's been rotten since."],
 ['claim deed',"The deed to my claim is lying in {U}. Without it the land ain't mine."],
 ['bundle of letters',"Letters, tied with a ribbon. Dropped them in {U}. Don't read them."],
 ['pair of spurs',"My late husband's spurs. Somebody threw them down {U}."]];
const OWHDN=['Burnt Mill','Old Stage Station','Dead Mission','Gutted Homestead','Busted Assay House','Rotten Trading Post','Old Tannery','Black Barn','Hanging Barn','Sour Well Station'];
const OWHDC=[[150,30,34],[40,60,130],[30,30,30],[200,150,40],[60,110,60],[120,40,120]];
const owHK=(H,j)=>200000+H.id*32+j;

/* ---------------- world generation: after the wild's monsters are placed, with its own dice so a saved world keeps everything else where it was ---------------- */
function owGenX3(G,F){const{open,wall,tid,prop,wp,trail,bioAt,at,FENCE,RUIN,lvlAt}=F,n=G.n,ct=G.ct,r=mul((G.sd^0x2c1b3a6f)>>>0),ri=(a,b)=>a+Math.floor(r()*(b-a+1)),pk_=a=>a[Math.floor(r()*a.length)],om=(x,y,m,o)=>prop(x,y,6000+m,o);
 if(typeof owWaterGen=='function')owWaterGen(G,F);const WT=G.wet||new Uint8Array(1);
 G.ranches=[];G.hides=[];G.keep=G.keep||new Set();G.nogo=G.nogo||[];G.flats=G.flats||[];G.geo=G.geo||[];G.xch=G.xch||[];
 const freeAt=(x,y,d)=>x>50&&y>50&&x<n-50&&y<n-50&&!G.towns.some(T=>x>T.x0-d&&x<T.x1+d&&y>T.y0-d&&y<T.y1+d)&&!G.ents.some(U=>Math.hypot(U.cx-x,U.cy-y)<d||Math.hypot(U.ax-x,U.ay-y)<d*.6)&&!G.nogo.some(o=>Math.hypot(o[0]-x,o[1]-y)<o[2]+d*.7);
 const isRoad=i=>(ct[i]==1||ct[i]==23||ct[i]==24)&&!G.g[i];
 const rectOK=(x0,y0,x1,y1)=>{for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){const i=at(x,y);if(G.CMASK[i]||isRoad(i)||G.keep.has(i)||WT[i])return false}for(const c of G.xch)if(c.x>x0-1&&c.x<x1+2&&c.y>y0-1&&c.y<y1+2)return false;
  for(const c of G.chests.values())if(c.x>x0-1&&c.x<x1+2&&c.y>y0-1&&c.y<y1+2)return false;return true};
 const roadNear=(x,y,R)=>{for(let dy=-R;dy<=R;dy+=2)for(let dx=-R;dx<=R;dx+=2){const X=x+dx,Y=y+dy;if(X<2||Y<2||X>=n-2||Y>=n-2)continue;if(ct[at(X,Y)]==23&&!G.g[at(X,Y)])return true}return false};
 const toRoad=(x,y,k)=>{let best=null;for(let rad=4;rad<240&&!best;rad+=3)for(let q=0;q<rad*4&&!best;q++){const a=q/(rad*4)*6.2832,X=Math.round(x+Math.cos(a)*rad),Y=Math.round(y+Math.sin(a)*rad);if(X<3||Y<3||X>=n-3||Y>=n-3)continue;const i=at(X,Y);if((ct[i]==1||ct[i]==23)&&!G.g[i])best=[X,Y]}if(best)trail(x,y,best[0],best[1],k)};
 const freeC=i=>!G.g[i]&&!G.blk[i]&&!G.CMASK[i]&&!WT[i];
 /* clear the ground: walls of trees and rock go, the wild's props go, its monsters are moved out (a ranch) or kept (a hideout) */
 const clear=(x0,y0,x1,y1,cx,cy,keepSp)=>{const S=new Set();for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){const i=at(x,y);S.add(i);open(x,y);G.blk[i]=0}
  const sps=[];for(let ky=(y0/OWCS)|0;ky<=((y1/OWCS)|0);ky++)for(let kx=(x0/OWCS)|0;kx<=((x1/OWCS)|0);kx++){const ck=ky*OWNC+kx,L=G.props.get(ck);if(L)G.props.set(ck,L.filter(p=>!S.has(p.cell)));const SL=G.spawn.get(ck);if(SL)for(const s of SL)if(S.has(at(s.x|0,s.y|0)))sps.push(s)}
  return{S,sps}};
 const moveOut=(s,cx,cy,R)=>{for(let t=0;t<64;t++){const a=t*.7,d=R+4+t*.3,x=Math.round(cx+Math.cos(a)*d),y=Math.round(cy+Math.sin(a)*d);if(x<3||y<3||x>=n-3||y>=n-3)continue;if(freeC(at(x,y))){s.x=x+.5;s.y=y+.5;return}}};
 const nudge=s=>{const x0=s.x|0,y0=s.y|0;if(freeC(at(x0,y0)))return;for(let d=1;d<6;d++)for(let dy=-d;dy<=d;dy++)for(let dx=-d;dx<=d;dx++){const i=at(x0+dx,y0+dy);if(freeC(i)){s.x=x0+dx+.5;s.y=y0+dy+.5;return}}};
 /* a building: walls round the edge (some broken if it's derelict), a roofed floor inside */
 const room=(x0,y0,x1,y1,W,H,fc,doors,brk,roofTo)=>{for(let y=y0-1;y<=y1+1;y++)for(let x=x0-1;x<=x1+1;x++)G.keep.add(at(x,y));
  for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){const i=at(x,y),edge=x==x0||x==x1||y==y0||y==y1,dr=doors.some(d=>d[0]==x&&d[1]==y),roofed=roofTo===undefined||y<=roofTo;
   if(edge&&!dr){const v=brk?r():1;if(v<.16){open(x,y,fc);if(r()<.5)om(x,y,15,{yaw:r()*6.28,h:.4,pr:.3})}else if(v<.4)wall(x,y,W,.45+r()*1.1);else wall(x,y,W,H);continue}
   open(x,y,fc);if(roofed&&(!edge||dr)){G.CMASK[i]=1;G.RFH[i]=H}}};
 const LOG=tid({k:'side2',mat:'log',mc:0,tc:[236,226,206],wp:'plank'}),BARN=tid({k:'side2',mat:'barn',mc:0,tc:[236,226,206],wp:'plank'}),GREY=tid({k:'side2',mat:'plank',mc:3,tc:[236,226,206],wp:'plank'});
 /* ---- ranches: a log house, a barn, a fenced corral with horses in it, and a trail to the road ---- */
 const NR=r()<.55?2:1;
 for(let t=0;t<6000&&G.ranches.length<NR;t++){const cx=ri(70,n-70),cy=ri(70,n-70),bio=bioAt(cx,cy);if(!['fields','savanna','flats','mesa','canyon','forest','pine'].includes(bio))continue;
  if(!freeAt(cx,cy,40)||G.ranches.some(o=>Math.hypot(o.x-cx,o.y-cy)<260))continue;if(!rectOK(cx-14,cy-11,cx+14,cy+12)||!roadNear(cx,cy,48))continue;
  const{sps}=clear(cx-14,cy-11,cx+14,cy+12,cx,cy);for(const s of sps)moveOut(s,cx,cy,18);
  room(cx-12,cy-8,cx-6,cy-3,LOG,2.3,8,[[cx-9,cy-3]]);G.geo.push({k:'roof',x0:cx-12.35,x1:cx-4.65,y0:cy-8.35,y1:cy-1.65,z0:2.32,zr:3.5,ax:'y',tex:'shingle',wall:'plankw'});
  room(cx+5,cy-9,cx+12,cy-2,BARN,3,2,[[cx+8,cy-2],[cx+9,cy-2]]);G.geo.push({k:'roof',x0:cx+4.65,x1:cx+13.35,y0:cy-9.35,y1:cy-.65,z0:3.02,zr:4.7,ax:'y',tex:'shingle',wall:'barnw'});
  /* the house: a table, a stove (a barrel will do), a lamp; the barn: hay */
  wp(cx-10,cy-6,0,{yaw:0});om(cx-7,cy-7,14,{yaw:0,h:.75,pr:.32});G.lamps.push([cx-9+.5,cy-5+.5]);G.lamps.push([cx-9+.5,cy-1.5]);
  for(const[x,y]of[[cx+6,cy-8],[cx+7,cy-8],[cx+11,cy-8],[cx+11,cy-7],[cx+6,cy-4]])wp(x,y,7,{yaw:r()*.4});G.lamps.push([cx+8.5,cy-5]);
  /* the corral, the gate facing the yard */
  const C0={x0:cx-3,x1:cx+9,y0:cy+2,y1:cy+10};
  for(let y=C0.y0;y<=C0.y1;y++)for(let x=C0.x0;x<=C0.x1;x++){const i=at(x,y),edge=x==C0.x0||x==C0.x1||y==C0.y0||y==C0.y1;G.keep.add(i);if(!edge)continue;if(y==C0.y0&&(x==cx+2||x==cx+3))continue;wall(x,y,FENCE,.62)}
  wp(cx+7,cy+8,5,{yaw:0});wp(cx-1,cy+8,7,{yaw:.3});wp(cx-9,cy-1,4,{yaw:0});om(cx-4,cy+12,12,{yaw:Math.PI,h:1.4,pr:.15,nb:1});
  const Rn={id:G.ranches.length,x:cx+.5,y:cy+.5,nm:OWLAST[Math.floor(r()*OWLAST.length)]+' '+pk_(['Ranch','Horse Ranch','Stables']),kn:pk_(OWFIRST)+' '+pk_(OWLAST),kx:cx+6.5,ky:cy+.2,hx:cx+.5,hy:cy+.8,cor:{x0:C0.x0+1.4,x1:C0.x1-.4,y0:C0.y0+1.4,y1:C0.y1-.4}};
  G.ranches.push(Rn);G.flats.push([cx,cy,18]);G.nogo.push([cx,cy,19]);toRoad(cx-4,cy+12,801+Rn.id)}
 /* ---- bandit hideouts: a derelict building with half its roof fallen in, a camp beside it, and a gang in both ---- */
 const NH=ri(3,4),names=OWHDN.slice();for(let i=names.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[names[i],names[j]]=[names[j],names[i]]}
 for(let t=0;t<6000&&G.hides.length<NH;t++){const cx=ri(70,n-70),cy=ri(70,n-70),bio=bioAt(cx,cy);if(bio=='snow'||bio=='swamp'||bio=='blight'||bio=='mount')continue;
  if(!freeAt(cx,cy,40)||G.ranches.some(o=>Math.hypot(o.x-cx,o.y-cy)<140)||G.hides.some(o=>Math.hypot(o.x-cx,o.y-cy)<170))continue;if(!rectOK(cx-13,cy-10,cx+13,cy+10)||!roadNear(cx,cy,70))continue;
  const{sps}=clear(cx-13,cy-10,cx+13,cy+10,cx,cy,1);
  const W=r()<.5?RUIN:GREY;room(cx-10,cy-7,cx,cy,W,2.4,8,[[cx-5,cy]],1,cy-4);
  G.geo.push({k:'roof',x0:cx-10.35,x1:cx+1.35,y0:cy-7.35,y1:cy-3,z0:2.42,zr:3.5,ax:'y',tex:'shingle',wall:W==RUIN?'cstone':'plankw'});
  /* inside: a table and stools of crates, barrels, the loot chest under what's left of the roof */
  wp(cx-6,cy-5,0,{yaw:.3});for(const[x,y,m]of[[cx-2,cy-6,14],[cx-1,cy-6,14],[cx-8,cy-2,15],[cx-3,cy-2,15],[cx-1,cy-1,14]])if(!G.blk[at(x,y)])om(x,y,m,{yaw:r()*6.28,h:.75,pr:.32});
  {const x=cx-9,y=cy-6;G.xch.push({x:x+.5,y:y+.5,i:at(x,y),bl:1});G.blk[at(x,y)]=1}G.lamps.push([cx-5.5,cy-4.5]);
  /* the camp: a fire, tents round it, crates, a stolen cart, a couple of barricades */
  const fx=cx+7,fy=cy-1;om(fx,fy,5,{yaw:0,h:.4,pr:.4});G.lamps.push([fx+.5,fy+.5]);for(let i=0;i<3;i++){const a=i/3*6.2832+.6,x=Math.round(fx+Math.cos(a)*4),y=Math.round(fy+Math.sin(a)*4);om(x,y,4,{yaw:Math.PI/2-a,h:.95,pr:.7})}
  for(let i=0;i<4;i++){const a=r()*6.28,x=Math.round(fx+Math.cos(a)*2.4),y=Math.round(fy+Math.sin(a)*2.4);if(!G.blk[at(x,y)])om(x,y,i%2?14:15,{yaw:a,h:.75,pr:.32})}
  om(cx+4,cy+6,17,{yaw:.4,h:1,pr:.5});wp(cx+10,cy+5,4,{yaw:Math.PI/2});
  for(const[x0,y0,dx,dy]of[[cx-3,cy+4,1,0],[cx+11,cy-6,0,1]])for(let k=0;k<3;k++){const x=x0+dx*k,y=y0+dy*k;wall(x,y,FENCE,.7);G.keep.add(at(x,y))}
  /* the gang: four in the building, five round the fire, two lookouts */
  const sp=[];for(const[x,y]of[[cx-7,cy-5],[cx-3,cy-4],[cx-8,cy-3],[cx-2,cy-2],[fx-2,fy+1],[fx+2,fy],[fx,fy-2.5],[fx+1,fy+2.6],[fx-1.6,fy-1.6],[cx+1.8,cy+2.5],[cx-11.5,cy-8.5]])sp.push({x:x+.5,y:y+.5});
  for(const s of sp)nudge(s);for(const s of sps)nudge(s);
  const H={id:G.hides.length,x:cx-2+.5,y:cy-2+.5,nm:'The '+(names.pop()||'Old Barn'),gang:'the '+OWLAST[Math.floor(r()*OWLAST.length)]+' Gang',c:pk_(OWHDC),lvl:Math.min(16,lvlAt(cx,cy)+2),sp};
  G.hides.push(H);G.flats.push([cx,cy,16]);G.nogo.push([cx,cy,17]);toRoad(cx-5,cy+2,901+H.id)}}

/* the barn's red boards */
{const _sd=owSide;owSide=function(d){if(d&&d.mat=='barn'){const c=[156,56,44];return mkT(g=>{owMatFill(g,'plank',c,25);g.fillStyle='rgba(240,230,210,.85)';g.fillRect(0,0,64,3);g.fillRect(0,61,64,3)})}return _sd(d)}}
/* roof and gable textures */
{const _gt=owGeoTex;owGeoTex=function(k){const C=owTexBase(),M=C.m,memo=(key,f)=>M[key]||(M[key]=f());
 if(k=='shingle')return memo('shingle',()=>mkT(g=>{g.fillStyle='#4a3424';g.fillRect(0,0,64,64);const r=wRng(41);for(let y=0;y<64;y+=8)for(let x=(y/8&1)*5;x<64;x+=10){const c=96+r()*34|0;g.fillStyle=`rgb(${c},${c*.7|0},${c*.48|0})`;g.fillRect(x,y,9,7);g.fillStyle='rgba(30,18,10,.5)';g.fillRect(x,y+6,9,1)}}));
 if(k=='plankw'||k=='barnw')return memo(k,()=>mkT(g=>{const b=k=='barnw'?[150,54,42]:[132,92,58];for(let x=0;x<64;x+=8){const r=wRng(x+7),v=.86+r()*.22;g.fillStyle=`rgb(${b[0]*v|0},${b[1]*v|0},${b[2]*v|0})`;g.fillRect(x,0,8,64);g.fillStyle='rgba(30,18,10,.55)';g.fillRect(x,0,1,64)}}));
 return _gt(k)}}

/* ---------------- horses ---------------- */
const OWHMC={};
/* a horse, standing on its own feet at y=0, nose to +z; g: 0 still, 1 walk, 2 gallop; ph the stride (0..1) */
function owHorseMesh(b,ph,g,rv){const fr=g?Math.floor((((ph%1)+1)%1)*16):0,key=b+'|'+g+'|'+fr+'|'+(rv?1:0);if(OWHMC[key])return OWHMC[key];
 /* rv: what a rider sees, shifted back so the saddle sits at the origin's .7 behind - only the parts ahead of the rider */
 const Bd=OWBREED[b],c=Bd.c,m=Bd.m,F=[],ZO=rv?-.7:0,B=(x,y,z,w,h,d,col,o,rear)=>{if(rv&&rear)return;if(o&&o.pv)o.pv=[o.pv[0],o.pv[1],o.pv[2]+ZO];F.push(...vmBox(x,y,z+ZO,w,h,d,col,o))},dk=k=>c.map(v=>Math.min(255,v*k)|0),t=fr/16*6.2832,A=g==2?.62:g==1?.3:0,y0=g==2?Math.abs(Math.sin(t))*.035:g==1?Math.abs(Math.sin(t))*.012:0;
 /* barrel, chest, rump */B(0,.58+y0,0,.29,.29,.78,c,0,1);B(0,.6+y0,.36,.27,.32,.22,c);B(0,.62+y0,-.34,.29,.32,.24,dk(.94),0,1);
 /* neck (lower and further forward from the saddle, so it doesn't fill a rider's view), mane, head, muzzle, ears */const nk=g==2?Math.sin(t)*.06:0,nr=(rv?.98:.62)+nk,np=[0,.68+y0,.44],tp=[0,np[1]+.36*Math.cos(nr),np[2]+.36*Math.sin(nr)],hr=rv?.75:.55,ho=()=>({rx:hr+nk,pv:tp.slice()});
 B(0,np[1]+.17,np[2],rv?.13:.17,.4,.2,c,{rx:nr,pv:np.slice()});B(0,np[1]+.19,np[2]-.09,rv?.04:.05,.36,.12,m,{rx:nr,pv:np.slice()});
 const H_=(dx,dy,dz,w,h,d,col)=>B(dx,tp[1]+dy,tp[2]+dz,w,h,d,col,ho());
 H_(0,.03,.13,.14,.15,.32,dk(.97));H_(0,.01,.3,.125,.12,.06,dk(.72));H_(-.04,.12,.03,.025,.06,.025,dk(.8));H_(.04,.12,.03,.025,.06,.025,dk(.8));if(b==2)H_(0,.105,.19,.045,.012,.16,[236,230,220]);
 /* tail */B(0,.48+y0,-.52,.07,.36,.07,m,{rx:-.3-A*.5,pv:[0,.68+y0,-.46]},1);
 /* the Appaloosa's spotted rump */if(b==1)for(const[x,y,z]of[[.148,.66,-.3],[.148,.56,-.4],[-.148,.62,-.36],[-.148,.7,-.25],[.148,.72,-.2],[-.148,.54,-.28],[.148,.6,-.18]])B(x,y+y0,z,.008,.04,.04,[80,66,60],0,1);
 /* blanket, saddle, horn, stirrups, reins */B(0,.74+y0,-.02,.33,.03,.36,Bd.bl,0,1);B(0,.78+y0,-.03,.24,.06,.26,[96,60,34],0,1);B(0,.83+y0,.1,.05,.07,.05,[70,44,26]);B(.17,.57+y0,-.02,.02,.18,.03,[60,40,28],0,1);B(-.17,.57+y0,-.02,.02,.18,.03,[60,40,28],0,1);
 if(!rv){const my=tp[1]-.3*Math.sin(hr+nk)+.01,mz=tp[2]+.3*Math.cos(hr+nk),ay=.84+y0,az=.1,L=Math.hypot(my-ay,mz-az),th=Math.atan2(-(my-ay),mz-az),cy=(ay+my)/2,cz=(az+mz)/2;for(const sx of[-.075,.075])B(sx,cy,cz,.012,.012,L,[40,26,18],{rx:th,pv:[0,cy,cz]})}
 /* legs: a gallop's four beats (a walk: the same, slower and shorter) */
 for(const[sx,sz,o]of[[-1,.33,0],[1,.33,.12],[-1,-.33,.5],[1,-.33,.62]]){if(rv&&sz<0)continue;const sw=A*Math.sin(t+o*6.2832),pv=[sx*.095,.5+y0,sz+ZO],kn=sz>0?Math.max(0,-Math.sin(t+o*6.2832))*A*.9:0;
  F.push(...vmBox(sx*.095,.38+y0,sz+ZO,.075,.26,.085,dk(.9),{rx:sw,pv}));const kp=vmRot([0,-.25,0],sw,0,0).map((v,k)=>v+pv[k]);
  const lw=vmBox(sx*.095,.13+y0,sz+ZO,.065,.24,.075,dk(.82),{rx:sw,pv}),hf=vmBox(sx*.095,.02+y0,sz+ZO,.075,.05,.09,[40,34,30],{rx:sw,pv});if(kn){vmTurn(lw,kp,kn,0,0);vmTurn(hf,kp,kn,0,0)}F.push(...lw,...hf)}
 return OWHMC[key]=F}
const OWHS={come:0,stuck:0,lx:0,ly:0,clop:0,spd:0,lp:null,hint:0};
function owRideK(){return OW&&OW.horse&&OW.horse.rid&&OWA&&OWA.k=='world'?OWBREED[OW.horse.b].sp:1}
const owHFree=(x,y)=>{if(x<2||y<2||x>=OWWS-2||y>=OWWS-2)return false;const i=(y|0)*OWWS+(x|0);return !OWG.g[i]&&!OWG.blk[i]&&!OWG.CMASK[i]};
function owHorseSpot(dmin,dmax,behind){for(let t=0;t<80;t++){const a=(behind?P.a+Math.PI:0)+(behind?(Math.random()-.5)*2.2:Math.random()*6.2832),d=dmin+Math.random()*(dmax-dmin),x=P.x+Math.cos(a)*d,y=P.y+Math.sin(a)*d;if(owHFree(x,y)&&owHFree(x+.3,y)&&owHFree(x-.3,y)&&owHFree(x,y+.3)&&owHFree(x,y-.3))return{x:(x|0)+.5,y:(y|0)+.5}}return null}
function owMount(){const H=OW.horse;H.rid=1;OWHS.come=0;P.x=H.x;P.y=H.y;OWHS.lx=H.x;OWHS.ly=H.y;snd(220,.15,'triangle',.06,120);if(OWHS.hint<2){OWHS.hint++;owMsg('RIDING '+H.nm.toUpperCase()+'  -  ['+kbName(KBC('use'))+'] GET OFF',2.6)}}
function owDismount(silent){const H=OW.horse;if(!H||!H.rid)return;H.rid=0;H.x=P.x;H.y=P.y;H.a=P.a;
 for(const s of[1,-1]){const a=P.a+s*Math.PI/2,x=P.x+Math.cos(a)*.75,y=P.y+Math.sin(a)*.75;if(owHFree(x,y)){P.x=x;P.y=y;break}}if(!silent)snd(180,.12,'triangle',.05,-80)}
function owWhistle(){if(!OW||!OWA||state!='play')return;if(!OW.horse){owMsg('YOU HAVE NO HORSE  -  BUY ONE AT A RANCH',2.6);return}const H=OW.horse;if(H.rid)return;
 snd(1500,.11,'sine',.05,500);setTimeout(()=>snd(1900,.2,'sine',.05,-700),140);
 if(OWA.k!='world'){owMsg('NO HORSE CAN REACH YOU DOWN HERE',2.4);return}
 const d=Math.hypot(H.x-P.x,H.y-P.y);if(d>55){const s=owHorseSpot(12,18,1)||owHorseSpot(4,9);if(s){H.x=s.x;H.y=s.y}}OWHS.come=1;OWHS.stuck=0;owMsg(H.nm.toUpperCase()+' IS COMING',2)}
addEventListener('keydown',e=>{if(e.code!='KeyH'||e.repeat||typeof OW=='undefined'||!OW||!OWA||state!='play'||(typeof OWDLG!='undefined'&&OWDLG))return;owWhistle()});
function owHorseStep(dt){const H=OW&&OW.horse;const tgt=H&&H.rid&&OWA&&OWA.k=='world'?.6:0;OWRIDE+=(tgt-OWRIDE)*Math.min(1,dt*7);if(Math.abs(OWRIDE-tgt)<.003)OWRIDE=tgt;if(!H||!OWA)return;
 if(OWA.k!='world'){if(H.rid)owDismount(1);return}
 if(H.rid){const i=(P.y|0)*OWWS+(P.x|0);
  /* no riding indoors, into a cave or a church: you get off at the door and it waits outside */
  if(OWG.CMASK[i]){H.rid=0;H.x=OWHS.lx;H.y=OWHS.ly;H.a=P.a;owMsg('YOU LEAVE '+H.nm.toUpperCase()+' OUTSIDE',2.2);return}
  const mv=Math.hypot(P.x-H.x,P.y-H.y);OWHS.spd+=((dt>0?mv/dt:0)-OWHS.spd)*Math.min(1,dt*8);H.ph=((H.ph||0)+mv*.55)%1;H.x=P.x;H.y=P.y;H.a=P.a;OWHS.lx=P.x;OWHS.ly=P.y;
  if(OWHS.spd>.6){OWHS.clop-=dt*Math.min(2.4,OWHS.spd/2.6);if(OWHS.clop<=0){OWHS.clop=.17;snd(110+Math.random()*40,.04,'square',.022,-50)}}return}
 OWHS.spd=0;
 if(OWHS.come){const dx=P.x-H.x,dy=P.y-H.y,d=Math.hypot(dx,dy);if(d<1.5){OWHS.come=0;H.a=Math.atan2(dy,dx);return}const st=Math.min(d-1.2,8*dt);let ok=0;
  for(const da of[0,.45,-.45,.9,-.9,1.5,-1.5]){const a=Math.atan2(dy,dx)+da,nx=H.x+Math.cos(a)*st,ny=H.y+Math.sin(a)*st;if(owHFree(nx,ny)&&owHFree(nx+Math.cos(a)*.35,ny+Math.sin(a)*.35)){H.x=nx;H.y=ny;H.a=a;ok=1;break}}
  if(ok){OWHS.stuck=Math.max(0,OWHS.stuck-dt*.5);H.ph=((H.ph||0)+st*.55)%1;OWHS.clop-=dt;if(OWHS.clop<=0&&d<30){OWHS.clop=.2;snd(110+Math.random()*40,.04,'square',.014,-50)}}else OWHS.stuck+=dt;
  if(OWHS.stuck>1.2){const s=owHorseSpot(2,6);if(s){H.x=s.x;H.y=s.y}OWHS.come=0;OWHS.stuck=0}}}
/* the corral horses wander about, one of each kind on sale */
function owCorral(Rn,dt){if(!Rn.hs){const c=Rn.cor;Rn.hs=[0,1,2].map(b=>({b,x:c.x0+Math.random()*(c.x1-c.x0),y:c.y0+Math.random()*(c.y1-c.y0),a:Math.random()*6.28,t:Math.random()*3,ph:0,g:0}))}
 for(const h of Rn.hs){if(h.t>0){h.t-=dt;h.g=0;continue}if(h.tx===undefined){const c=Rn.cor;h.tx=c.x0+Math.random()*(c.x1-c.x0);h.ty=c.y0+Math.random()*(c.y1-c.y0)}const dx=h.tx-h.x,dy=h.ty-h.y,d=Math.hypot(dx,dy);
  if(d<.15){h.tx=undefined;h.t=2+Math.random()*5;h.g=0;continue}const s=Math.min(d,1.1*dt);h.x+=dx/d*s;h.y+=dy/d*s;h.a=Math.atan2(dy,dx);h.ph=(h.ph+s*.9)%1;h.g=1}}
function owRanchStep(dt){if(!OWG.ranches)return;OWG.ranches.forEach((Rn,k)=>{const d=Math.hypot(Rn.x-P.x,Rn.y-P.y);let e=E.find(o=>o.owrn===k&&!o.dead);
  if(d<70&&!e){const svR=R;R=mul((OWG.sd^(k*7919+13))>>>0);try{e=westHuman(Rn.kx,Rn.ky,{pas:1,nm:Rn.kn,hat:3,hatc:[150,112,70],cl:[150,62,50],pn:[60,70,96],gun:'rifle'})}finally{R=svR}owCalm(e);e.fa=Math.PI/2;e.owsvc='ranch';e.owrn=k;E.push(e)}
  else if(d>95&&e)E=E.filter(o=>o!==e);if(d<80)owCorral(Rn,dt);
  if(d<15&&OWA.rnI!==k){OWA.rnI=k;OWA.ban={t:3.4,nm:Rn.nm,sub:'Horses for sale'}}else if(d>28&&OWA.rnI===k)OWA.rnI=-1})}
OWSVT.ranch='BUY A HORSE';
function owRanchMenu(k){const Rn=OWG.ranches[k],H=OW.horse,own=H?OWBREED[H.b]:null,tr=own?Math.round(own.p*.4):0;
 const opts=OWBREED.map((b,j)=>H&&H.b==j?{n:b.nm+'  -  yours',d:H.nm+'. Rides '+b.sp+'x as fast as walking.'}:{n:b.nm+'  -  $'+Math.max(0,b.p-tr),d:b.d+' Rides '+b.sp+'x as fast as walking.',b:j});opts.push({n:'Leave',d:''});
 choose(Rn.kn,'"Need a horse? Best stock this side of the river."'+(own?' '+H.nm+' trades in for $'+tr+'.':'')+' You have $'+(P.money|0)+'.',opts,j=>{state='play';const o=opts[j];if(!o||o.b===undefined)return;const b=OWBREED[o.b],cost=Math.max(0,b.p-tr);
  if((P.money|0)<cost){owMsg('"Come back with more money."',2.4);snd(160,.2,'square',.06,-60);return}P.money-=cost;try{moneySync()}catch(er){}
  const nm=OWHNM[Math.floor(Math.random()*OWHNM.length)];if(H&&H.rid)owDismount(1);OW.horse={b:o.b,nm,x:Rn.hx,y:Rn.hy,a:Math.PI/2,rid:0,ph:0};OWHS.come=0;
  owMsg('BOUGHT '+nm.toUpperCase()+'  -  ['+kbName(KBC('use'))+'] RIDE  [H] CALL',3.6);snd(523,.12,'triangle',.08,0);setTimeout(()=>snd(784,.25,'triangle',.08,0),130);owSave()})}
{const _s=owService;owService=function(e){if(e&&e.owsvc=='ranch'){keys={};mdown=0;snd(620,.12,'triangle',.06,200);owRanchMenu(e.owrn);return}return _s(e)}}
{const _n=owNear;owNear=function(){const q=_n();if(q||typeof OW=='undefined'||!OW||!OW.horse||!OWA||OWA.k!='world'||state!='play')return q;const H=OW.horse;if(H.rid)return null;
 if(Math.hypot(H.x-P.x,H.y-P.y)<1.5&&!OWG.CMASK[(P.y|0)*OWWS+(P.x|0)])return{horse:1,t:'RIDE '+H.nm.toUpperCase()};return null}}
{const _u=owUse;owUse=function(){const q=owNear();if(q&&q.horse){keys={};mdown=0;owMount();return true}if(!q&&OW&&OW.horse&&OW.horse.rid&&OWA&&OWA.k=='world'){keys={};mdown=0;owDismount();return true}return _u()}}
{const _eu=owEnterUnder;owEnterUnder=function(...a){if(OW&&OW.horse&&OW.horse.rid){owDismount(1);OW.horse.x=OWHS.lx||P.x;OW.horse.y=OWHS.ly||P.y}return _eu(...a)}}

/* ---------------- hideouts in play: the gang streams in like the wild's monsters, their deaths kept the same way ---------------- */
function owHideStream(){const w=SW&&SW.win;if(!w||!OWG.hides||typeof OWB=='undefined'||!OWB||!OWB.spawned)return;const inW=(x,y)=>x>=w.x0&&y>=w.y0&&x<w.x1&&y<w.y1;
 for(const H of OWG.hides){if(!inW(H.x,H.y))continue;const far=Math.hypot(H.x-P.x,H.y-P.y)>26||OWA.t<1.5;if(!far)continue;
  H.sp.forEach((s,j)=>{const key=owHK(H,j);if(OWB.spawned.has(key)||OW.dead[key])return;const svR=R,svF=fl;fl=H.lvl;R=mul((OWG.sd^Math.imul(key+1,-1640531535))>>>0);let e;
   try{e=westHuman(s.x,s.y,{gun:pk(['shotgun','rifle','pistol','pistol']),hat:pk([101,3,0]),hatc:[40,34,32],cl:pk([[90,60,44],[70,40,36],[110,96,80]]),pn:[50,44,46],band:H.c});e.name=pk(['Bandit','Cutthroat','Gunhand','Lookout','Horse Thief'])+' '+pk(OWFIRST)}finally{R=svR;fl=svF}
   e.hp*=1.35;e.mhp=e.hp;e.dmg*=1.15;e.owk=key;e.owhd=H.id;e.z=owVz(s.x,s.y);E.push(e);OWB.spawned.add(key)})}}
const owHideLeft=H=>H.sp.filter((s,j)=>!OW.dead[owHK(H,j)]).length;
function owMkRaid(T,id,giver){if(!OWG.hides)return null;const tl=owLvl(T.x,T.y),busy=new Set(OW.q.filter(q=>q.st!='done'&&q.type=='raid').map(q=>q.h)),d=H=>Math.hypot(H.x-T.x,H.y-T.y);
 const hs=OWG.hides.filter(H=>!busy.has(H.id)&&H.lvl<=tl+7&&d(H)<560&&owHideLeft(H)>0).sort((a,b)=>d(a)-d(b)).slice(0,2);if(!hs.length)return null;const H=hs[Math.floor(Math.random()*hs.length)];return{id,giver,type:'raid',h:H.id,st:'act',lvl:H.lvl}}
{const _kl=owKill;owKill=function(e){_kl(e);if(!e||e.owhd===undefined||!OW||!OWG.hides)return;const H=OWG.hides[e.owhd],left=owHideLeft(H);
 if(!left){let job=0;for(const q of OW.q)if(q.type=='raid'&&q.st=='act'&&q.h==H.id){q.st='ready';job=1}OWA.ban={t:3.6,nm:H.nm+' is cleared',sub:job?'Go and get paid':H.gang[0].toUpperCase()+H.gang.slice(1)+' is finished'};snd(660,.15,'triangle',.08,200);owSave()}
 else if(left<=3&&OW.q.some(q=>q.type=='raid'&&q.st=='act'&&q.h==H.id))owMsg(left+' LEFT',1.6)}}

/* ---------------- every frame ---------------- */
{const _sp=owStep;owStep=function(dt){_sp(dt);if(!OW||!OWA)return;owHorseStep(state=='play'?dt:0);if(state!='play'||OWA.k!='world'||!OWG)return;owRanchStep(dt);
 OWA.hst=(OWA.hst||0)-dt;if(OWA.hst<=0){OWA.hst=.5;owHideStream()}
 for(const H of OWG.hides||[]){const d=Math.hypot(H.x-P.x,H.y-P.y);if(d<16&&OWA.hdI!==H.id){OWA.hdI=H.id;OWA.ban={t:3.6,nm:H.nm,sub:'Bandit hideout  -  Level '+H.lvl}}else if(d>32&&OWA.hdI===H.id)OWA.hdI=-1}}}
{const _ls=owList;owList=function(L){_ls(L);if(!OW||!OWA||OWA.k!='world'||!OWG)return;
 const H=OW.horse;if(H&&(H.rid||(H.x-P.x)**2+(H.y-P.y)**2<4900)){const g=H.rid?(OWHS.spd>3.2?2:OWHS.spd>.5?1:0):OWHS.come?2:0,M=owHorseMesh(H.b,H.ph||0,g,H.rid?1:0);
  /* ridden: drawn a little ahead so the camera sits over the saddle and the neck and head show in front */
  const z=H.rid?P.z:owVz(H.x,H.y),off=H.rid?.7*1.2*SW.SS:0,X=H.x+Math.cos(H.a)*off,Y=H.y+Math.sin(H.a)*off;L.push({q:12,cr:{x:X,y:Y,z,s:1.2,yaw:Math.PI/2-H.a,mesh:M,life:99,flash:0},x:X,y:Y})}
 for(const Rn of OWG.ranches||[]){if(!Rn.hs||(Rn.x-P.x)**2+(Rn.y-P.y)**2>3600)continue;for(const h of Rn.hs)L.push({q:12,cr:{x:h.x,y:h.y,z:owVz(h.x,h.y),s:1.2,yaw:Math.PI/2-h.a,mesh:owHorseMesh(h.b,h.ph,h.g),life:99,flash:0},x:h.x,y:h.y})}}}
{const _md=owMapDraw;owMapDraw=function(cv){_md(cv);if(!OWG||!OW)return;const c=cv.getContext('2d'),S=cv.width,k=S/OWWS,ex_=(x,y)=>OW.exp[((y/OWCS)|0)*OWNC+((x/OWCS)|0)];c.save();c.textAlign='center';c.textBaseline='middle';
 const ic=(x,y,ch,col,lab)=>{c.font='bold 14px sans-serif';c.lineWidth=3;c.strokeStyle='#1a1424';c.strokeText(ch,x*k,y*k);c.fillStyle=col;c.fillText(ch,x*k,y*k);if(lab){c.font='10px sans-serif';c.fillStyle='#2a1208';c.fillText(lab,x*k,y*k+12)}};
 for(const Rn of OWG.ranches||[])if(ex_(Rn.x,Rn.y))ic(Rn.x,Rn.y,'♞','#f0d8a0',Rn.nm);
 for(const H of OWG.hides||[]){const job=OW.q.some(q=>q.type=='raid'&&q.st=='act'&&q.h==H.id);if(!ex_(H.x,H.y)&&!job)continue;const dn=!owHideLeft(H);ic(H.x,H.y,'✖',dn?'#808080':'#e04030',H.nm+(dn?' (cleared)':''))}
 const Hh=OW.horse;if(Hh&&!Hh.rid)ic(Hh.x,Hh.y,'♘','#ffffff',Hh.nm);c.restore()}}
