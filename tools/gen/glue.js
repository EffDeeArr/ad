// The last step of making a floor: runs the game's own generator for a kind of floor and a seed, and hands the map compiler everything it needs
globalThis.STUB=1;globalThis.ARX=false;
(function(){
const FKT={Dungeon:.22,Cavern:.3,Lab:.14,Crypt:.3,Manor:.2,Foundry:.25};
const AMB={west:[.70,.68,.66],rail:[.40,.39,.44],coliseum:[.52,.5,.47],city:[.60,.57,.68],noir:[.30,.30,.32],circus:[.44,.40,.54],mine:[.37,.35,.35]};
const SKY={west:'day',rail:'day',coliseum:'day',city:'dusk',noir:'noir',circus:'night',mine:'night'};
const F1=v=>(Math.round(v*10)/10).toFixed(1),F2=v=>v.toFixed(2),F0=v=>String(Math.round(v)),deg=v=>v*180/Math.PI;
/* pictures are made ahead of time, so nothing here needs to paint any */
const blank=a=>new Uint32Array(a&&a.length||65536);
for(const n of['apocDecay','alnRecolor','halTint'])if(typeof globalThis[n]=='function')globalThis[n]=a=>blank(a);
let FK=null;const _fk=floorKind;floorKind=function(f){return FK||_fk(f)};
const _ap=arPlan;let ARON=0;arPlan=function(f,q){return ARON?_ap(f,q):null};
const hash=(a,b)=>{let h=Math.imul(a|0,0x9E3779B1)^Math.imul(b|0,0x85EBCA6B);h^=h>>>15;h=Math.imul(h,0x2C1B3C6D);h^=h>>>13;return h>>>0};
// which finished picture stands in for each of the floor's own: one matching set for the whole floor, others of the same place where the set has none
function pick(sets,labs,key,h){const n=sets.length,s0=h%n,o=[];for(const l of labs){let r=null;const try_=q=>{for(let i=0;i<n&&r===null;i++){const S=sets[(s0+i)%n][key];if(S[q]!==undefined)r=S[q]}};try_(l);
 if(r===null){const m=/^(TX|TU):(.*)\/(\d+)\/(\d)$/.exec(l);if(m)for(let i=1;i<8&&r===null;i++)try_(m[1]+':'+m[2]+'/'+(+m[3]+i)%8+'/'+m[4]);if(m)for(let i=0;i<8&&r===null;i++)try_(m[1]+':null/'+(+m[3]+i)%8+'/0')}
 if(r===null){const p=l.split(/[.:]/)[0];for(let i=0;i<n&&r===null;i++){const S=sets[(s0+i)%n][key];for(const k in S)if(k.split(/[.:]/)[0]==p){r=S[k];break}}}
 if(r===null)for(const k in sets[s0][key]){r=sets[s0][key][k];break}o.push(r)}return o}
function westExtras(){const W=WEST,DY=new Set([3013,3015,3025,3026,3027,3033,3034,3035,3039]),w={k:[]};const pm=q=>w.k.push({t:'p'+(q.m-3000),x:q.x,y:q.y,yaw:q.yaw||0});PRP.filter(q=>q.m==3013||q.m==3015||q.m==3039||(q.m>=3025&&q.m<=3027)).forEach(pm);
 w.traps=W.traps.map(t=>({x:t.x,y:t.y,k:t.k,dx:t.dyn.x,dy:t.dyn.y,dw:t.dyn.yaw||0,w:(t.wire||t.plate).yaw||0}));w.town=W.town;w.out={x:W.outlaw.x,y:W.outlaw.y,name:W.out.name,rw:W.out.reward,door:W.outRoom.door};
 w.pac=W.pac.map(e=>({x:e.x,y:e.y,fa:e.fa||0,n:e.name,sit:e.sit|0,r:e.jack?3:e.darts?4:e.rider?5:e.piano?1:e.name=='Bartender'?2:e.grp=='smith'?6:e.grp=='store'?7:0,gun:e.gun}));
 const bx=q=>[q.ix0,q.iy0,q.ix1+1,q.iy1+1];w.sal=bx(W.saloon);w.smi=bx(W.smith);w.sto=bx(W.rooms.store);w.bank=bx(W.vault.b);w.smithC=W.smithC;w.storeC=W.storeC;w.ledC=W.ledC;w.poster=W.poster;w.roul={x:W.roul.x,y:W.roul.y};w.dboard=W.dboard;w.lane=W.SY0+2.5;w.vy=W.vault.y;w.jackb=[W.saloon.bar.x-.45,W.saloon.iy0+1.2];
 for(const q of PRP)if(DY.has(q.m)&&q.m!=3015&&q.m<3033){blk[q.cell]=0;try{g3dFreeCell(q.cell)}catch(e){}}else if(q.m==3039)blk[q.cell]=0;PRP=PRP.filter(q=>!DY.has(q.m));return w}
function lamps(m,S,th){const o=[],n=(a,b)=>Math.abs(a-b)<.012,md=v=>((v%1)+1)%1,off=(v,q)=>n(v,md(.5+q))?1:n(v,md(.5-q))?-1:0;for(const l of m.LT){if(l.sun)continue;let{x,y,z}=l;const r=l.r,c=l.c,fx=md(x),fy=md(y);let t=null,d=[0,1];
 if(Math.abs(md(z)-.72)<.01&&r<9&&c[2]<.25)continue;if(c[0]>=1&&c[1]<.21)continue;
 if((th=='City'||th=='Noir'||th=='Circus')&&r>7){const a=off(fx,.63),b=off(fy,.63);if(a||b){t='S';d=a?[a,0]:[0,b];x-=d[0]*.27;y-=d[1]*.27;z-=1.5}else t='H'}
 else if(th=='Noir'&&n(md(z),.45)){const a=off(fx,.62),b=off(fy,.62);t=a||b?'W':null;d=a?[a,0]:[0,b];x-=d[0]*.1;y-=d[1]*.1}
 else if(th=='Noir')continue;else if(th=='Circus'){if(r==4.2)continue;t='H'}
 else{const a=off(fx,.34),b=off(fy,.34);if((a!=0)!=(b!=0)){const w=a?[a,0]:[0,b];d=[-w[0],-w[1]];x+=w[0]*.12;y+=w[1]*.12;t='W'}else if(th=='Frontier Town'&&n(md(z),.12))continue;else t='H'}
 if(!t)continue;const g=c[0]>.9&&c[2]<.55&&c[1]>.5?[255,214,112]:c.map(v=>(255*Math.min(1,v*.8+.2))|0);o.push(t+' '+F1(x*S)+' '+F1(-y*S)+' '+F1(z*S)+' '+F0(deg(Math.atan2(-d[1],d[0])))+' '+g.join(' '))}return o.join('\n')+'\n'}
function ents(m,o){const S=o.S,q=(x,y,z,a)=>F1(x*S)+' '+F1(-y*S)+' '+F1(z*S+a),en=[],E=(c,g,k)=>{let s='{\n"classname" "'+c+'"\n"origin" "'+g+'"\n';for(const a in k)s+='"'+a+'" "'+String(k[a]).replace(/"/g,"'")+'"\n';en.push(s+'}')},pt=(p,z)=>q(p.x!==undefined?p.x:p[0],p.y!==undefined?p.y:p[1],z||0,0);
 en.push('{\n"classname" "worldspawn"\n"message" "'+m.th+'"\n"kind" "'+o.key+'"\n"floor" "'+m.fl+'"\n"gridsize" "64 64 96"\n"zmin" "'+F0(o.zmin*S)+'"\n}');
 E('info_player_start',q(m.P[0],m.P[1],m.P[2],26),{angle:F0(-deg(m.P[3]))});E('arb_exit',q(m.ex[0],m.ex[1],m.ex[2],24));for(const c of m.CH)E('arb_chest',q(c[0],c[1],c[2],0));for(const e of m.E)E('arb_enemy',q(e.x,e.y,e.z,26),{peace:e.peace});
 if(m.kd){const kd=m.kd,kc={red:0,blue:1,yellow:2}[kd.col];E('arb_key',pt(kd.key),{col:kc});for(const[x,y,dx]of kd.doors)E('arb_door',pt([x+.5,y+.5]),{col:kc,ax:dx?1:0,h:F1(m.WHT*S)});const kz=m.kz;
  if(kz){E('arb_puz',pt(kd.key),{kind:{plates:0,targets:1,levers:2,weight:3,order:4,race:5}[kz.type],seq:(kz.seq||[]).join(' ')});kz.it.forEach((p,i)=>E('arb_puzit',pt(p),{i,wx:p.wx||0,wy:p.wy||0}));if(kz.crate)E('arb_crate',pt(kz.crate,.002),{kind:0,k:.48,yaw:0,w:1})}}
 if(m.rz){const z=m.rz,b=z.box;E('arb_wreck',pt([z.wx,z.wy]),{dx:z.dx,dy:z.dy,box:[b[0]*S,-b[3]*S,b[2]*S,-b[1]*S].map(F2).join(' '),ps:F1(z.ps.x*S)+' '+F1(-z.ps.y*S)});E('arb_dyn',pt(z.dyn))}
 if(m.w){const w=m.w,D7=y=>F1(-deg(y||0)),W=(t,x,y,k)=>E('arb_w',pt([x,y]),Object.assign({t},k));w.pac.forEach((e,i)=>W('pac',e.x,e.y,{i,yaw:D7(e.fa),sit:e.sit,r:e.r,n:e.n,gun:e.gun}));const u=w.out;W('out',u.x,u.y,{n:u.name,rw:u.rw,yaw:F1(deg(Math.atan2(-(u.door[1]+.5-u.y),u.door[0]+.5-u.x)))});for(const p of w.k)W(p.t,p.x,p.y,{yaw:F1(deg(p.yaw)-90)});
  for(const p of w.traps)W('trap',p.x,p.y,{k:p.k=='w'?0:1,dx:F1(p.dx*S),dy:F1(-p.dy*S),dw:F1(deg(p.dw)-90),yaw:F1(deg(p.w)-90)});for(const k of['smithC','storeC','ledC','poster','roul','dboard'])if(w[k])W(k,w[k].x,w[k].y);W('jackb',w.jackb[0],w.jackb[1]);
  for(const k of['sal','smi','sto','bank']){const b=w[k];W(k,b[0],b[1],{b:[b[0]*S,-b[3]*S,b[2]*S,-b[1]*S].map(F1).join(' ')})}W('town',2,w.lane,{n:w.town,lane:F1(-w.lane*S),vy:F1(-(w.vy+.5)*S)});E('arb_w',F1(o.rox*S)+' 0 0',{t:'race'})}
 if(m.dsh){const z=m.dsh,f=z.f;E('arb_dshop',pt(z.k),{t:F1(z.t.x*S)+' '+F1(-z.t.y*S),f1:F1(f[0].x*S)+' '+F1(-f[0].y*S),f2:F1(f[1].x*S)+' '+F1(-f[1].y*S)})}
 for(const c of m.crt)if(!c[6])E('arb_crate',q(c[1],c[2],c[3],0),{kind:Math.max(0,['crate','box','plank','barrel','bucket','stool','pot'].indexOf(c[0])),k:c[4].toFixed(3),yaw:F0(-deg(c[5])),w:0});
 for(const[k,ox]of o.ins)E('arb_inside',F1(ox*S)+' 0 0',{kind:k,in:q(15.5+ox,16.4,0,0)});for(const[x,y,a,b,k]of o.doors)E('arb_sdoor',q(x+.5+a*.62,y+.5+b*.62,0,0),{kind:k,dx:a,dy:b});if(o.store)E('arb_store',q(o.store[0],o.store[1],0,4));for(const g of o.games)E('arb_game',q(g[1],g[2],g[4],0),{kind:g[0]=='mole'?0:1,yaw:g[3].toFixed(4)});
 if(m.arn){m.arn.pil.forEach((p,i)=>E('arb_pillar',pt(p),{i}));m.arn.slabs.forEach((s,i)=>E('arb_slab',pt([(s[0]+s[2])/2,(s[1]+s[3])/2],m.WHT),{i,w:F2(s[2]-s[0]),d:F2(s[3]-s[1]),sup:s.slice(4).join(' ')}))}
 m.pb.filter(p=>p[6]).slice(0,511).forEach((p,i)=>{p[11]=i+1;E('arb_brk',q(p[0],p[1],p[2],0),{i:i+1,hp:p[6],m:p[5],r:F1(p[3]*S),h:F1(p[4]*S)})});
 if(o.circ)E('arb_circ',F1(o.circ[0]*S)+' '+F1(-o.circ[1]*S)+' 0',{});return en.join('\n')+'\n'}
/* the map card is drawn cell by cell on a tiny canvas */
let MR=null;const colour=s=>{s=String(s);if(s[0]=='#'){let h=s.slice(1);if(h.length==3)h=h.replace(/./g,'$&$&');return parseInt(h.slice(0,6),16)}const m=/rgba?\(([^)]*)\)/.exec(s);if(m){const v=m[1].split(',').map(Number);if(v.length>3&&v[3]<.78)return-1;return(v[0]&255)<<16|(v[1]&255)<<8|(v[2]&255)}return 0};
const mr=()=>{if(!MR||MR.n!=N){MR=new Int32Array(N*N);MR.n=N}return MR};
mg.fillRect=function(x,y,w,h){const n=N,M=mr(),c=colour(this.fillStyle);if(c<0)return;for(let j=Math.max(0,Math.round(y));j<Math.min(n,Math.round(y+h));j++)for(let i=Math.max(0,Math.round(x));i<Math.min(n,Math.round(x+w));i++)M[j*n+i]=c};
mg.clearRect=()=>{MR=null};
mg.getImageData=function(x,y,w,h){const o=new ImageData(w,h),M=MR;if(M)for(let j=0;j<h;j++)for(let i=0;i<w;i++){const c=M[(y+j)*M.n+x+i],k=(j*w+i)*4;o.data[k]=c>>16;o.data[k+1]=c>>8&255;o.data[k+2]=c&255;o.data[k+3]=255}return o};
mg.putImageData=function(d,x,y){const n=N,M=mr();for(let j=0;j<d.height;j++)for(let i=0;i<d.width;i++){const k=(j*d.width+i)*4;if(x+i<n&&y+j<n&&d.data[k+3]>200)M[(y+j)*n+x+i]=d.data[k]<<16|d.data[k+1]<<8|d.data[k+2]}};
const cat=(a,b,T)=>{const o=new T(a.length+b.length);o.set(a);o.set(b,a.length);return o};
const VXH=48;
globalThis.genFloor=function(kind,f,sd){FK=null;ARON=0;NOIRFORCE=0;CIRCFORCE=0;DBGT='';globalThis.ARX=false;const era=f>=16&&f<=25?1:f>=26&&f<=30?2:0;
 if(kind=='noir'){NOIRFORCE=f;FK='city'}else if(kind=='circus'){CIRCFORCE=f;FK='city'}else if(kind=='arena'){ARON=1;ARX=true}else FK=kind;
 {let q=hash(sd,f)|1;Math.random=()=>{q=q+0x6D2B79F5|0;let t=Math.imul(q^q>>>15,1|q);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}seed=sd;fl=f;if(kind=='arena')for(let i=0;i<400;i++){seed=(sd+i*7919)|0;if(_ap(f,0))break;if(i==399)throw new Error('no arena on this floor')}
 labReset();MR=null;startFloor();state='play';const th=TH.n,o={key:kind,ins:[],doors:[],games:[],store:null};
 const want={west:'Frontier Town',rail:'Railway',mine:'Mineshaft',city:'City',noir:'Noir',circus:'Circus'}[kind];if(want&&th!=want)throw new Error('wanted '+want+' got '+th);
 let w=null;if(typeof CB!='undefined'&&CB&&GR&&GR.city)for(let y=0;y<N;y++)for(let x=0;x<N;x++){const v=g[y*N+x],B=v&&CB[v-1];if(B&&/^(SHOP\+|BOOKS|ARCADE)$/.test(B.n)&&(B.n!='ARCADE'||B.open))for(const[a,b]of[[1,0],[-1,0],[0,1],[0,-1]]){const X=x+a,Y=y+b;if(X>0&&Y>0&&X<N-1&&Y<N-1&&!g[Y*N+X]&&!blk[Y*N+X])o.doors.push([x,y,a,b,B.n=='BOOKS'?1:B.n=='ARCADE'?2:0])}}
 if(kind=='west'){const b=WEST.rooms.store;o.store=[b.ix0+2.5,b.iy0+4.5];w=westExtras()}if(kind=='circus'){if(CIRCD.games)o.games=CIRCD.games.map(q=>[q.kind,q.x,q.y,q.yaw||0,cgFloor(q.x,q.y)]);o.circ=[CIRCD.btC[0],CIRCD.btC[1],CIRCD.carousel?CIRCD.carousel.x:0,CIRCD.carousel?CIRCD.carousel.y:0]}
 const chc=[];for(const c of CH){const q=(c.y|0)*N+(c.x|0);if(blk[q]){chc.push(q);blk[q]=0;try{g3dFreeCell(q)}catch(e){}}}const m=dumpMap();m.fl=f;if(w){m.w=w;for(const e of m.E)if(w.pac.some(q=>Math.hypot(q.x-e.x,q.y-e.y)<.05)||Math.hypot(w.out.x-e.x,w.out.y-e.y)<.05)e.peace=1}
 const S=o.S=m.EYE?44.8/m.EYE:64,noir=kind=='noir',pl=/^t\d$|^arena$/.test(kind)?th:kind,h=hash(sd,f+77);
 const sets=STYLES[pl+'|'+era]||STYLES[pl+'|0'],ml=pick(sets,matLabs(),'m',h),names=[],tm=[];const add=i=>{names.push('textures/a/'+(noir?'n_':'')+TEXN[i]);tm.push(TEXM[i*3],TEXM[i*3+1],TEXM[i*3+2])};ml.forEach(add);
 const out={N:m.N,S,noir:noir?1:0,era};let vx=null;const vm0=names.length;
 if(m.vx){const V=m.vx,vl=pick(sets,vxLabs(),'v',h),n=m.N,nm=vl.length;vl.forEach(q=>add(q[0]));vx=new Uint8Array(VXH+n*n*3+nm*52);const Q=new DataView(vx.buffer);[86,88,65,49].forEach((c,i)=>vx[i]=c);[n,V.NZ,V.ceil,nm,V.shaped?1:0,0,0].forEach((v,i)=>Q.setInt32(4+i*4,v,true));[0,V.VZ,V.SPL,S].forEach((v,i)=>Q.setFloat32(32+i*4,v,true));
  let p=VXH;for(const a of[V.ctp,V.lo,V.hi]){vx.set(a.subarray(0,n*n),p);p+=n*n}vl.forEach(q=>{const s='vx/'+(noir?'n_':'')+TEXN[q[0]];for(let i=0;i<s.length;i++)vx[p+i]=s.charCodeAt(i);for(let i=0;i<3;i++)vx[p+48+i]=q[1][i];p+=52});
  Object.assign(out,{vx:1,NZ:V.NZ,VZ:V.VZ,SPL:V.SPL,top:V.top,vceil:V.ceil,shaped:V.shaped,ctp:V.ctp,lo:V.lo,hi:V.hi,vxMat0:vm0})}
 out.lmp=(o.circ?'C '+o.circ.map(F2).join(' ')+'\n':'')+lamps(m,S,th);
 const LTn=m.LT.length;let LT=m.LT.map(l=>[l.x,l.y,l.z,l.r,l.c[0],l.c[1],l.c[2],l.k,l.sun?1:0]);out.nBnav=m.nB;out.nCbNav=m.cb.length;
 let nB=m.nB,tris=m.tris,tf=m.tf,fsh=m.fsh.subarray(0,m.nf),fn=m.fn.subarray(0,m.nf*3),fmat=m.fmat.subarray(0,m.nf),B0=m.B0.subarray(0,nB+1),BP=m.BP.subarray(0,m.B0[nB]*4),soup=m.soup,cb=m.cb;
 // the shops, the library, the arcade and the race track stand off the edge of the map; doors lead there and back
 const kinds=[...new Set(o.doors.map(q=>q[4]))].sort(),L=kinds.map((k,i)=>['interior_'+k,m.N-2+16*i,k]);if(w){o.rox=m.N+6;L.push(['interior_race'+['','_20','_40'][era],o.rox,-1])}
 for(const[nm,ox,k]of L){const q=INSIDE(nm);if(k>=0)o.ins.push([k,ox]);const t=q.tris.slice(),so=q.soup.slice(),P=q.BP.slice();for(let i=0;i<t.length;i+=5)t[i]+=ox;for(let i=0;i<so.length;i+=16){so[i]+=ox;so[i+3]+=ox;so[i+6]+=ox}for(let i=0;i<P.length;i+=4)P[i+3]+=P[i]*ox;let b0=q.B0,PP=P;
  if(k>=0){for(let i=0;i<P.length;i+=4){if(P[i]>.999)P[i+3]=Math.min(P[i+3],ox+23.9);if(P[i]<-.999)P[i+3]=Math.min(P[i+3],-(ox+8.1))}const kp=[],nb=[0];for(let i=0;i+1<b0.length;i++){let hi=1e9,lo=-1e9;for(let j=b0[i];j<b0[i+1];j++){if(P[j*4]>.999)hi=Math.min(hi,P[j*4+3]);if(P[j*4]<-.999)lo=Math.max(lo,-P[j*4+3])}if(hi<1e9&&lo>-1e9&&hi-lo<.01)continue;for(let j=b0[i]*4;j<b0[i+1]*4;j++)kp.push(P[j]);nb.push(kp.length/4)}PP=new Float32Array(kp);b0=new Int32Array(nb)}
  const nf0=fsh.length,m0=names.length,n0=B0[nB];tris=cat(tris,t,Float32Array);tf=cat(tf,q.tf.map(v=>v+nf0),Int32Array);fsh=cat(fsh,q.fsh,Uint8Array);fn=cat(fn,q.fn,Float32Array);fmat=cat(fmat,q.fmat.map(v=>v+m0),Uint16Array);q.tex.forEach(add);
  BP=cat(BP,PP,Float32Array);const b2=new Int32Array(nB+b0.length);b2.set(B0.subarray(0,nB));for(let i=0;i<b0.length;i++)b2[nB+i]=b0[i]+n0;B0=b2;nB+=b0.length-1;soup=cat(soup,so,Float32Array);cb=cb.concat(q.cb.map(c=>[c[0]+ox,c[1],c[2]+ox,c[3],c[4],c[5]]));LT=LT.concat(q.LT.map(l=>[l[0]+ox,...l.slice(1)]))}
 if(L.length){out.insX=m.N+4;out.insW=o.rox?o.rox+m.N+4:m.N+4+16*o.ins.length}
 let amb=AMB[kind]||[.62,.612,.632].map(v=>v*1.1/(1+2.6*(LTn?FKT[th]||.2:.03)));if(era==1)amb=[amb[0]*.8,amb[1]*.66,amb[2]*.62];if(era==2)amb=[amb[0]*.92,amb[1]*.86,amb[2]*1.12];
 if((kind=='west'||kind=='rail')&&!LT.some(l=>l[8]))LT.push([m.N*.5-40,m.N*.5-60,90,2000,1,.95,.82,.62,1]);if(noir)for(const l of LT)l[4]=l[5]=l[6]=(l[4]+l[5]+l[6])/3;
 let zmin=1e9;for(let i=2;i<tris.length;i+=5)if(tris[i]<zmin)zmin=tris[i];o.zmin=zmin;const sky=SKY[kind]||'black';
 const mmc=[],mmi=new Map(),ix=new Uint8Array(m.N*m.N);if(MR&&MR.n==m.N)for(let i=0;i<ix.length;i++){const c=MR[i];let k=mmi.get(c);if(k===undefined){k=mmc.length;mmi.set(c,k);mmc.push(c)}ix[i]=k}
 if(mmc.length>1&&mmc.length<=40){const mm=new Uint8Array(1+mmc.length*3+ix.length);mm[0]=mmc.length;mmc.forEach((c,i)=>{mm[1+i*3]=c>>16;mm[2+i*3]=c>>8&255;mm[3+i*3]=c&255});mm.set(ix,1+mmc.length*3);out.mm=mm}
 Object.assign(out,{tris,tf:new Int32Array(tf),fsh:new Uint8Array(fsh),fn:new Float32Array(fn),fmat:new Uint16Array(fmat),nB,BP:new Float32Array(BP),B0:new Int32Array(B0),soup:new Float32Array(soup),cb:new Float32Array(cb.flat()),LT:new Float32Array(LT.flat()),amb:new Float32Array(amb),sunny:LT.some(l=>l[8])?1:0,sky:'textures/a/sky_'+(!era||sky=='black'?sky:['ruin','alien'][era-1]),mats:names.join('\n')+'\n',tmean:new Float32Array(tm),ents:ents(m,o),...(()=>{const sp=new Int32Array(soup.length/16),cp=new Int32Array(cb.length);const bp=new Int32Array(nB);for(const p of m.pb)if(p[11]){if(p[12]!==undefined)for(const b of Array.isArray(p[12])?p[12]:[p[12]])if(!bp[b])bp[b]=p[11];sp.fill(p[11],p[7],p[8]);cp.fill(p[11],p[9],p[10])}return{spp:sp,cbp:cp,bbp:bp}})(),G:new Uint8Array(m.G),chc:new Int32Array(chc),pit:new Uint8Array(m.pit),FH:new Float32Array(m.FH),sec:new Float32Array(m.sec.flat()),P:new Float32Array(m.P.slice(0,2)),ex:new Float32Array(m.ex.slice(0,2)),th});if(vx)out.vxf=vx;return out};
})();
