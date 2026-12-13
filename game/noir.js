/* 0.9.463: the noir floor. A rainy 1950s downtown at night, in black and white with the reds left in. About 5% of floors 1-14 (never 5 or 10), runs and co-op.
   Its own street plan (a boulevard with trolley tracks, an avenue, zig-zag alleys, a plaza with a statue, the docks), its own buildings of different heights
   with water towers and a rooftop sign, 1950s cars and street furniture, a night sky, rain, lightning and a jazz bed. Mob goons with MP40s and one mob boss.
   It rides on the city engine: floorKind() says 'city' for the floor, and genCity / mkCityTex / cityProps hand over to the functions here. */
let NOIR=0,NOIRFORCE=0,NOIRD=null;const NOIR_P=.05;
function noirMode(){return(!DM&&!NET||CO())&&!MAPT&&!(typeof OW!='undefined'&&OW)}
let NRFK0=null;
function noirRoll(f){f=f|0;if(f<1||f>14||f==5||f==10)return 0;if(NOIRFORCE)return NOIRFORCE==f?1:0;if(mul(((seed|0)^0x2c1b3c6d)+f*104729)()<NOIR_P)return 1;
 /* 0.9.464: and about 5.5% of the floors that would have been ordinary dungeons (2 points of floors 1-14 move from the dungeon to here) */const k=NRFK0?NRFK0(f):'';return k&&k[0]=='t'&&mul(((seed|0)^0x51ed2741)+f*7919)()<.0547?1:0}
const nrH=(a,b,c)=>{let h=Math.imul(a|0,374761393)^Math.imul(b|0,668265263)^Math.imul((c|0)+7,1274126177);h=Math.imul(h^(h>>>13),1274126177);return((h^(h>>>16))>>>0)/4294967296};

/* ---------- the street plan ---------- */
function genNoir(){g=new Uint8Array(N*N).fill(1);ct.fill(0);AL=[];
 const op=(x,y,t)=>{if(x<1||y<1||x>N-2||y>N-2)return;const i=y*N+x;g[i]=0;ct[i]=t};
 const by=ri(14,18),ax=ri(11,N-16),sx=ax<N/2?ri(ax+8,N-9):ri(6,ax-6),dy=N-4;
 /* the boulevard: sidewalk, three lanes with the trolley tracks in the middle one, sidewalk */
 for(let x=1;x<N-1;x++){op(x,by-1,2);op(x,by,1);op(x,by+1,4);op(x,by+2,1);op(x,by+3,2)}
 /* the avenue north from it (a T junction), and a narrower street south to the docks */
 for(let y=1;y<by-1;y++){op(ax-1,y,2);op(ax,y,1);op(ax+1,y,5);op(ax+2,y,1);op(ax+3,y,2)}
 for(let y=by+4;y<dy;y++){op(sx-1,y,2);op(sx,y,1);op(sx+1,y,1);op(sx+2,y,2)}
 /* the docks: a cobbled quay along the south edge */
 for(let y=dy;y<N-1;y++)for(let x=1;x<N-1;x++)op(x,y,3);
 const blocks=[{x0:1,x1:ax-2,y0:1,y1:by-2,n:1},{x0:ax+4,x1:N-2,y0:1,y1:by-2,n:1},{x0:1,x1:sx-2,y0:by+4,y1:dy-1,n:0},{x0:sx+3,x1:N-2,y0:by+4,y1:dy-1,n:0}].filter(b=>b.x1-b.x0>=2&&b.y1-b.y0>=2);
 /* the plaza: a cobbled square off the boulevard with a statue in the middle */
 const pb=blocks.filter(b=>b.n&&b.x1-b.x0>=9),PB=pb.length?pk(pb):null;let plaza=null;
 if(PB){const px=ri(PB.x0+1,PB.x1-7),pw=7,ph=Math.min(6,PB.y1-PB.y0);plaza={x:px,y:by-1-ph,w:pw,h:ph};for(let y=plaza.y;y<by-1;y++)for(let x=px;x<px+pw;x++)op(x,y,3)}
 HP=Array.from({length:8},()=>ri(0,360));CB=[];tid(0,null);
 /* buildings: each block cut into fronts 2-5 cells wide and deep */
 const bid=new Int16Array(N*N),bs=[],split=(a,b)=>{const s=[];let i=a;while(i<=b){let l=ri(2,5);if(b-(i+l-1)==1)l++;l=Math.min(l,b-i+1);s.push([i,i+l-1]);i+=l}return s};
 for(const B of blocks)for(const[a,b]of split(B.x0,B.x1))for(const[c,d]of split(B.y0,B.y1)){let any=0;for(let y=c;y<=d;y++)for(let x=a;x<=b;x++)if(g[y*N+x])any=1;if(!any)continue;
  bs.push({xa:a,xb:b,ya:c,yb:d,nb:new Set(),south:!B.n});const id=bs.length;for(let y=c;y<=d;y++)for(let x=a;x<=b;x++)if(g[y*N+x])bid[y*N+x]=id}
 /* narrow alleys: from the street into each block, turning once or twice; some end in a little courtyard */
 const court=[];
 for(const B of blocks){const tries=B.x1-B.x0>12?2:1;for(let t=0;t<tries;t++){let x=ri(B.x0+1,B.x1-1),y=B.n?B.y1:B.y0;const dir=B.n?-1:1,goal=B.n?B.y0:B.y1;let steps=0;
  while(steps++<60){if(x<B.x0||x>B.x1)break;const i=y*N+x;if(!g[i]&&ct[i]!=3&&steps>1)break;op(x,y,3);AL.push({x,y});if(y==goal){if(B.n&&R()<.6&&x-1>=B.x0&&x+1<=B.x1&&y+2<=B.y1){for(let yy=y;yy<y+2;yy++)for(let xx=x-1;xx<=x+1;xx++){op(xx,yy,3);AL.push({x:xx,y:yy})}court.push({x:x-1,y,w:3,h:2})}break}
   if(R()<.22&&Math.abs(y-(B.n?B.y1:B.y0))>1){const s=R()<.5?-1:1,L=ri(1,3);for(let k=0;k<L;k++){const nx=x+s;if(nx<B.x0||nx>B.x1)break;x=nx;op(x,y,3);AL.push({x,y})}}y+=dir}}}
 /* the shop: a speakeasy behind a plain door on the boulevard */
 const front=b=>{const mx=(b.xa+b.xb)>>1,my=(b.ya+b.yb)>>1;for(let y=b.ya;y<=b.yb;y++)for(let x=b.xa;x<=b.xb;x++){if(!g[y*N+x]||!(x==mx||y==my))continue;for(const[dx,dy]of[[1,0],[-1,0],[0,1],[0,-1]]){const j=(y+dy)*N+x+dx;if(!g[j]&&(ct[j]==2||ct[j]==3))return 1}}return 0};
 const fr=bs.filter(front),NN=['JAZZ','DINER','HOTEL','PAWN','BARBER','CINEMA','LAUNDRY','BAR','DRUGS','BILLIARDS','TAILOR','DELI','NEWS','BAIL BONDS','RADIO','LOANS','CAFE'],NS=['WAREHOUSE','FREIGHT','CANNERY','PIER 9','GARAGE','BOXING','BAR','FISH','ICE','ROPE'];
 for(const b of bs){b.name=null;b.mat=b.south?pk([5,7,7,3,1]):pk([0,0,1,2,3,4,5,6])}
 {const sc=fr.filter(b=>!b.south&&b.yb>=by-3);(sc.length?pk(sc):fr.length?pk(fr):bs[0]).name='SHOP+'}
 {const un=[...NN].sort(()=>R()-.5),us=[...NS].sort(()=>R()-.5);for(const b of fr){if(b.name||R()<.25)continue;const l=b.south?us:un;if(l.length)b.name=l.shift()}}
 /* heights: tenements over the boulevard and the avenue rise a storey or three above the street fronts; warehouses stay low */
 const bh=new Float32Array(N*N);for(const b of bs){b.h=b.south?pk([0,0,0,.5]):pk([0,.5,1,1,1.5,2,2,3]);if(b.name=='HOTEL')b.h=Math.max(b.h,2.5);if(b.name=='SHOP+')b.h=Math.min(b.h,1);for(let y=b.ya;y<=b.yb;y++)for(let x=b.xa;x<=b.xb;x++)if(bid[y*N+x])bh[y*N+x]=b.h}
 for(let i=0;i<N*N;i++){if(!g[i])continue;const id=bid[i],x=i%N,y=i/N|0;if(!id){/* the edge of the map: more buildings, warehouses along the docks */g[i]=tid(y>=dy-1?7:((x*7+y*3)%8),y>=N-1?'~W':nrH(x,y,fl)<.3?'~':'~2',0);continue}
  const b=bs[id-1],mid=x==((b.xa+b.xb)>>1)||y==((b.ya+b.yb)>>1),ph=((Math.imul(x,73856093)^Math.imul(y,19349663)^Math.imul(fl|0,83492791))>>>0)%20;g[i]=tid(b.mat,mid&&b.name?b.name:b.south&&ph<7?'~W':ph<5?'~':ph<9?'~2':null,0)}
 CSHOP=CB.findIndex(c=>c.n=='SHOP+')+1;ARC=null;
 rooms=[];const RM=(x,y,w,h,o)=>{const r=Object.assign({x,y,w,h,cx:x+(w>>1),cy:y+(h>>1)},o||{});rooms.push(r);return r};
 RM(1,by-1,4,5);RM(5,by-1,ax-6,5);RM(ax+4,by-1,N-6-ax,5);RM(ax-1,1,5,by-2);RM(sx-1,by+4,4,dy-by-4);RM(1,dy,(N-2)>>1,3);RM(1+((N-2)>>1),dy,(N-2)-((N-2)>>1),3);if(plaza)RM(plaza.x,plaza.y,plaza.w,plaza.h);/* the courtyards stay out of the room list: the exit portal used to land in one, at the end of a narrow alley where nobody could find it */
 for(const r of rooms){r.cx=Math.min(r.x+r.w-1,Math.max(r.x,r.cx));r.cy=Math.min(r.y+r.h-1,Math.max(r.y,r.cy))}
 mg.fillStyle='#101012';mg.fillRect(0,0,N,N);const mc=['','#4a4a50','#9a9aa0','#6a6660','#4a4a50','#4a4a50'];for(let i=0;i<N*N;i++)if(ct[i]){mg.fillStyle=mc[ct[i]];mg.fillRect(i%N,i/N|0,1,1)}
 BLD={bid,bs};NOIRD={by,ax,sx,dy,plaza,bh,court,cells:null}}

/* ---------- textures (painted on a 64 x 64 grid; mkT makes them the size the graphics setting wants) ---------- */
const NRM=[{k:'brick',b:[112,62,52],m:[48,38,36]},{k:'brick',b:[70,58,56],m:[30,28,28]},{k:'stone',b:[128,122,112],m:[78,74,70]},{k:'brick',b:[96,74,58],m:[46,40,36]},{k:'stucco',b:[150,140,124],m:[96,90,80]},{k:'brick',b:[54,50,50],m:[24,22,22]},{k:'stone',b:[160,154,140],m:[100,96,90]},{k:'tin',b:[92,94,96],m:[52,54,56]}];
const nrC=(c,k)=>`rgb(${Math.min(255,c[0]*k)|0},${Math.min(255,c[1]*k)|0},${Math.min(255,c[2]*k)|0})`;
/* the wall materials are written pixel by pixel once and then stamped (one draw call each: hundreds of little rectangles were far too slow) */
const NRWB={};
function nrWallBase(mi,v){const k=mi*4+v;if(NRWB[k])return NRWB[k];const M=NRM[mi%8],c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d'),d=x.createImageData(64,64),D=d.data,sd=v*17+mi;
 const set=(px,py,col,k)=>{const o=(py*64+px)*4;D[o]=Math.min(255,col[0]*k);D[o+1]=Math.min(255,col[1]*k);D[o+2]=Math.min(255,col[2]*k);D[o+3]=255};
 for(let py=0;py<64;py++)for(let px=0;px<64;px++){let col=M.m,kk=1;
  if(M.k=='brick'){const r=py>>2,xx=px+(r&1?4:0),c_=xx>>3;if((py&3)!=0&&(xx&7)!=0){col=M.b;kk=.82+nrH(c_+sd,r,mi)*.32}}
  else if(M.k=='stone'){const r=py>>3,xx=px+(r&1?8:0),c_=xx>>4;if((py&7)!=0&&(xx&15)!=0){col=M.b;kk=.86+nrH(c_+sd,r,mi+9)*.2}}
  else if(M.k=='tin'){col=M.b;kk=(px&3)<2?1.12:.78}
  else{col=M.b;kk=.92+nrH(px>>2,py>>2,sd)*.12}
  kk*=.97+nrH(px,py,sd+5)*.06;set(px,py,col,kk)}
 /* rain streaks down the wall */for(let k=0;k<5;k++){const sx=nrH(k,sd,7)*62|0,sy=nrH(sd,k,8)*20|0,L=30+nrH(k,sd,9)*34|0;for(let yy=sy;yy<Math.min(64,sy+L);yy++)for(const xx of[sx,sx+1]){const o=(yy*64+xx)*4;D[o]*=.82;D[o+1]*=.82;D[o+2]*=.82}}
 x.putImageData(d,0,0);return NRWB[k]=c}
function nrWall(g,mi,sd){g.drawImage(nrWallBase(mi%8,sd&3),0,0,64,64)}
function nrWin(g,x,y,w,h,lit,sd){g.fillStyle='#1a1614';g.fillRect(x-1.5,y-1.5,w+3,h+3);g.fillStyle=lit?'#f4dc9a':'#101418';g.fillRect(x,y,w,h);
 if(lit){/* venetian blinds, half down */const bl=(nrH(sd,x,y)*h*.7)|0;g.fillStyle='rgba(60,44,20,.55)';for(let yy=y;yy<y+bl;yy+=2)g.fillRect(x,yy,w,1);if(nrH(x,sd,y)<.3){/* someone at the window */g.fillStyle='#2a2218';g.beginPath();g.arc(x+w*.55,y+h*.55,w*.18,0,7);g.fill();g.fillRect(x+w*.3,y+h*.7,w*.5,h*.3)}}
 else{g.fillStyle='rgba(170,190,210,.22)';g.beginPath();g.moveTo(x,y+h);g.lineTo(x+w*.5,y);g.lineTo(x+w*.7,y);g.lineTo(x+w*.2,y+h);g.fill()}
 g.fillStyle='#1a1614';g.fillRect(x+w/2-.5,y,1,h);g.fillRect(x,y+h/2-.5,w,1);g.fillStyle='rgba(220,210,190,.35)';g.fillRect(x-2,y+h+1.5,w+4,1.5)}
function nrNeon(g,t,x,y,fs,font,col){g.font=`${font||'italic bold'} ${fs}px Georgia,serif`;let f=fs;while(g.measureText(t).width>58&&f>5){f-=.5;g.font=`${font||'italic bold'} ${f}px Georgia,serif`}g.textAlign='center';g.textBaseline='middle';
 g.shadowColor=col||'#ff1c1c';g.shadowBlur=5;g.strokeStyle=col||'#ff2020';g.lineWidth=2.2;g.strokeText(t,x,y);g.shadowBlur=2;g.fillStyle='#ffd8d0';g.fillText(t,x,y);g.shadowBlur=0}
function nrBoard(g,t,y0,h){g.fillStyle='#1c1a18';g.fillRect(2,y0,60,h);g.strokeStyle='#bdb6a6';g.lineWidth=1;g.strokeRect(3.5,y0+1.5,57,h-3);g.font=`bold ${h-6}px Georgia,serif`;let f=h-6;while(g.measureText(t).width>52&&f>5){f-=.5;g.font=`bold ${f}px Georgia,serif`}g.textAlign='center';g.textBaseline='middle';g.fillStyle='#e8e0cc';g.fillText(t,32,y0+h/2+.5)}
const NRTC={};function nrFacade(n,mi,sd){sd&=3;const key='f'+TSZ+(window.ANIME&&ANIME.on?'a':'')+n+'|'+mi+'|'+sd;if(NRTC[key])return NRTC[key];return NRTC[key]=mkT(g=>{nrWall(g,mi,sd);
 const door=(x)=>{g.fillStyle='#14110f';g.fillRect(x-1,22,20,42);g.fillStyle='#2e2620';g.fillRect(x,24,18,40);g.fillStyle='rgba(240,220,170,.55)';g.fillRect(x+2,26,14,6);g.fillStyle='#3a3028';g.fillRect(x+2,35,14,12);g.fillRect(x+2,50,14,12);g.fillStyle='#c8b890';g.fillRect(x+14,46,2,3)};
 const shopwin=(x,w,lit)=>{g.fillStyle='#14110f';g.fillRect(x-1,23,w+2,36);g.fillStyle=lit?'#d8c690':'#0e1216';g.fillRect(x,24,w,34);if(!lit){g.fillStyle='rgba(180,200,220,.2)';g.beginPath();g.moveTo(x,58);g.lineTo(x+w*.6,24);g.lineTo(x+w*.85,24);g.lineTo(x+w*.25,58);g.fill()}else{g.fillStyle='rgba(40,30,20,.35)';for(let k=0;k<4;k++)g.fillRect(x+3+k*(w-6)/4,40,4,18)}g.fillStyle='#2a2420';g.fillRect(x-1,58,w+2,6)};
 const wet=()=>{const gr=g.createLinearGradient(0,52,0,64);gr.addColorStop(0,'rgba(0,0,0,0)');gr.addColorStop(1,'rgba(0,0,0,.45)');g.fillStyle=gr;g.fillRect(0,52,64,12)};
 if(n=='~'){/* a drainpipe and a torn poster */g.fillStyle='#2a2a2c';g.fillRect(50,0,4,64);g.fillStyle='#3c3c40';g.fillRect(49,20,6,2);g.fillRect(49,48,6,2);if(nrH(sd,mi,1)<.6){g.fillStyle='#d8d0bc';g.fillRect(12,22,22,28);g.fillStyle='#1a1a1a';{const pt=nrH(sd,2,mi)<.5?'WANTED':'TONIGHT';let fs=6;g.font='bold '+fs+'px Georgia,serif';while(g.measureText(pt).width>18&&fs>3){fs-=.25;g.font='bold '+fs+'px Georgia,serif'}g.textAlign='center';g.textBaseline='alphabetic';g.fillText(pt,23,29)}g.beginPath();g.arc(23,38,5,0,7);g.fill();g.fillRect(17,42,12,6);g.fillStyle=nrC(NRM[mi%8].b,.9);g.beginPath();g.moveTo(26,50);g.lineTo(34,50);g.lineTo(34,40);g.fill()}wet();return}
 if(n=='~2'){nrWin(g,22,26,18,16,0,sd);g.fillStyle='#222';for(let k=0;k<4;k++)g.fillRect(24+k*4.5,25,1.2,18);wet();return}
 if(n=='~W'){/* a warehouse door: a big rolling shutter under a lamp */g.fillStyle='#1c1c1e';g.fillRect(6,14,52,50);for(let y=16;y<64;y+=3){g.fillStyle=y%6?'#5a5c60':'#46484c';g.fillRect(8,y,48,2)}g.fillStyle='#262626';g.fillRect(4,10,56,5);g.fillStyle='#fffae0';g.fillRect(29,5,6,3);g.fillStyle='#202020';g.fillRect(27,3,10,2);if(nrH(sd,mi,4)<.5){g.fillStyle='#e8e0cc';g.font='bold 7px Georgia,serif';g.textAlign='center';g.fillText(''+(1+(nrH(sd,mi,5)*19|0)),32,30)}wet();return}
 if(n=='SHOP+'){/* the speakeasy: a heavy door with a peephole slot, one bulb, and a small red OPEN in the window */g.fillStyle='#161210';g.fillRect(19,14,26,50);g.fillStyle='#2a1e18';g.fillRect(21,16,22,48);g.fillStyle='#0a0808';g.fillRect(27,26,10,3);g.fillStyle='#c8a860';g.fillRect(38,40,2,3);for(const y of[20,32,46,58]){g.fillStyle='#1a1410';g.fillRect(21,y,22,1.5)}
  g.fillStyle='#fffae0';g.beginPath();g.arc(32,8,2.4,0,7);g.fill();g.fillStyle='rgba(255,250,224,.18)';g.beginPath();g.arc(32,8,7,0,7);g.fill();g.fillStyle='#14110f';g.fillRect(4,24,12,16);g.fillRect(48,24,12,16);nrNeon(g,'OPEN',54,32,6,'bold');nrNeon(g,'OPEN',10,32,6,'bold');wet();return}
 if(!n){const v=(nrH(sd,mi,7)*3)|0;if(v==0){shopwin(4,32,nrH(sd,mi,8)<.4);door(42)}else if(v==1){door(23);nrWin(g,6,28,11,14,nrH(sd,1,mi)<.35,sd);nrWin(g,47,28,11,14,nrH(sd,2,mi)<.35,sd);g.fillStyle='#8a8478';g.fillRect(20,60,24,4)}else{/* a closed shop behind a folding grate */g.fillStyle='#0e0e10';g.fillRect(4,18,56,46);g.strokeStyle='#6a6a6e';g.lineWidth=1;for(let x=6;x<60;x+=5){g.beginPath();g.moveTo(x,18);g.lineTo(x+2.5,41);g.lineTo(x,64);g.stroke()}}wet();return}
 /* a named business: a sign board (or neon), a window and a door */
 const NEON={JAZZ:1,BAR:1,DINER:1,HOTEL:1,LOANS:1,CAFE:1,BILLIARDS:1,BOXING:1,'BAIL BONDS':1};
 if(n=='CINEMA'){g.fillStyle='#e8e4da';g.fillRect(1,2,62,18);g.fillStyle='#141414';g.fillRect(3,6,58,10);for(let x=3;x<62;x+=4){g.fillStyle=nrH(x,sd,1)<.8?'#fff6d0':'#555';g.fillRect(x,3,2,2);g.fillRect(x,17,2,2)}g.font='bold 8px Georgia,serif';g.textAlign='center';g.textBaseline='middle';g.fillStyle='#f4ecd8';g.fillText('TONIGHT',32,11.5);shopwin(4,20,1);g.fillStyle='#b8b0a0';g.fillRect(8,30,12,20);g.fillStyle='#222';g.fillRect(10,33,8,8);door(40)}
 else if(NEON[n]){g.fillStyle='#0c0a0a';g.fillRect(2,2,60,17);nrNeon(g,n,32,10.5,n.length>6?9:12);if(n=='JAZZ'||n=='DINER'||n=='CAFE'){/* a striped awning */for(let k=0;k<8;k++){g.fillStyle=k&1?'#e8e4dc':'#c01818';g.beginPath();g.moveTo(k*8,20);g.lineTo(k*8+8,20);g.lineTo(k*8+9,26);g.lineTo(k*8-1,26);g.fill()}g.fillStyle='rgba(0,0,0,.3)';g.fillRect(0,26,64,2)}shopwin(4,30,n=='DINER'||n=='CAFE'||n=='JAZZ');if(n=='DINER'){g.fillStyle='#d0d4d8';g.fillRect(0,21,64,2)}door(40)}
 else{nrBoard(g,n,3,15);if(n=='PAWN'){g.fillStyle='#c8a850';for(const[x,y]of[[8,23],[14,23],[11,28]]){g.beginPath();g.arc(x,y,2.5,0,7);g.fill()}}shopwin(4,30,nrH(sd,mi,3)<.6);if(n=='BARBER'){g.fillStyle='#eee';g.fillRect(36,22,4,30);for(let y=22;y<52;y+=6){g.fillStyle='#c41a1a';g.beginPath();g.moveTo(36,y);g.lineTo(40,y+3);g.lineTo(40,y+6);g.lineTo(36,y+3);g.fill()}}door(n=='BARBER'?43:40)}
 wet()})}
function nrUpper(n,mi,sd){sd&=3;const key='u'+TSZ+(window.ANIME&&ANIME.on?'a':'')+(n?1:0)+'|'+mi+'|'+sd;if(NRTC[key])return NRTC[key];return NRTC[key]=mkT(g=>{nrWall(g,mi,sd+50);
 /* one storey: windows in the upper part, a ledge, then plain wall (the band over the shop fronts) */
 const nw=mi==7?1:(nrH(mi,sd,2)<.5?2:3),ww=nw==1?24:nw==2?16:12;for(let k=0;k<nw;k++){const x=(64-nw*ww-(nw-1)*(nw==2?12:8))/2+k*(ww+(nw==2?12:8));nrWin(g,x,6,ww,22,nrH(sd*3+k,mi,n?1:0)<.38,sd+k)}
 g.fillStyle='rgba(210,200,180,.25)';g.fillRect(0,40,64,2);g.fillStyle='rgba(0,0,0,.25)';g.fillRect(0,42,64,1);
 if(mi!=7&&nrH(mi,sd,9)<.45){/* a fire escape: a grated landing with railings and a ladder */g.fillStyle='#141416';g.fillRect(0,30,64,2.5);for(let x=0;x<64;x+=4)g.fillRect(x,22,1,9);g.fillRect(0,21,64,1.2);g.save();g.strokeStyle='#141416';g.lineWidth=1.4;g.beginPath();g.moveTo(44,32);g.lineTo(60,62);g.moveTo(49,32);g.lineTo(64,60);g.stroke();for(let k=0;k<7;k++){const t=k/7;g.beginPath();g.moveTo(44+16*t,32+30*t);g.lineTo(49+15*t,32+28*t);g.stroke()}g.restore()}})}
function nrNoise(sd,col,amt){const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d'),d=x.createImageData(64,64),D=d.data;for(let i=0;i<4096;i++){const k=1+(nrH(i,sd,3)-.5)*2*amt*(nrH(sd,i,4)<.3?1.6:.6);D[i*4]=col[0]*k;D[i*4+1]=col[1]*k;D[i*4+2]=col[2]*k;D[i*4+3]=255}x.putImageData(d,0,0);return c}
function nrFloorT(kind){return mkT(g=>{
 const asph=()=>{g.drawImage(nrNoise(kind,[28,28,30],.25),0,0,64,64);
  /* puddles that catch the street lights */for(let k=0;k<3;k++){const x=nrH(k,kind,5)*64,y=nrH(kind,k,6)*64,w=8+nrH(k,1,kind)*14,h=4+nrH(1,k,kind)*6;g.fillStyle='rgba(150,150,160,.18)';g.beginPath();g.ellipse(x,y,w,h,0,0,7);g.fill();g.fillStyle='rgba(220,220,230,.22)';g.fillRect(x-w*.4,y-.5,w*.8,1)}
  g.strokeStyle='rgba(0,0,0,.5)';g.lineWidth=.8;g.beginPath();const cx=nrH(kind,9,9)*64;g.moveTo(cx,0);g.lineTo(cx+5,20);g.lineTo(cx-2,38);g.stroke()};
 const cob=(y0,y1)=>{g.fillStyle='#1a1918';g.fillRect(0,y0,64,y1-y0);for(let r=0;r*6<y1-y0;r++)for(let c=-1;c<11;c++){const x=c*6+(r&1?3:0)+3,y=y0+r*6+3;if(y>y1-1)continue;const v=.75+nrH(c,r,kind+11)*.5;g.fillStyle=`rgb(${78*v|0},${76*v|0},${74*v|0})`;g.beginPath();g.ellipse(x,y,2.6,2.4,0,0,7);g.fill();g.fillStyle='rgba(230,230,240,.25)';g.fillRect(x-1.4,y-1.6,1.6,.9)}};
 if(kind==1)asph();
 else if(kind==2){/* wet paving slabs */g.fillStyle='#4a4846';g.fillRect(0,0,64,64);for(let r=0;r<2;r++)for(let c=0;c<2;c++){const v=.85+nrH(r,c,22)*.25;g.fillStyle=`rgb(${84*v|0},${82*v|0},${80*v|0})`;g.fillRect(c*32+1,r*32+1,30,30);g.fillStyle='rgba(0,0,0,.12)';for(let k=0;k<12;k++)g.fillRect(c*32+1+nrH(k,r,c)*28,r*32+1+nrH(c,k,r)*28,2,2)}g.fillStyle='rgba(200,200,210,.14)';g.beginPath();g.ellipse(40,22,12,5,.3,0,7);g.fill()}
 else if(kind==3)cob(0,64);
 else if(kind==4){asph();cob(12,52);for(const y of[22,42]){g.fillStyle='#0c0c0c';g.fillRect(0,y-1,64,4);g.fillStyle='#b8bcc4';g.fillRect(0,y,64,1.6);g.fillStyle='#6a6e76';g.fillRect(0,y+1.6,64,.8)}}
 else if(kind==5){asph();g.fillStyle='rgba(210,200,150,.45)';g.fillRect(28,0,2,64);g.fillRect(33,0,2,64);if(1){g.fillStyle='#2a2a2c';g.beginPath();g.arc(32,40,8,0,7);g.fill();g.strokeStyle='#4a4a4e';g.lineWidth=1;for(let k=-6;k<=6;k+=3){g.beginPath();g.moveTo(26,40+k);g.lineTo(38,40+k);g.stroke()}}}
 else if(kind==6){/* tar and gravel roof */g.drawImage(nrNoise(6,[44,43,42],.35),0,0,64,64);g.fillStyle='rgba(0,0,0,.4)';g.fillRect(0,31,64,1.5)}
 else if(kind==7){/* weathered planks (water towers) */for(let x=0;x<64;x+=8){const v=.8+nrH(x,7,1)*.3;g.fillStyle=`rgb(${92*v|0},${80*v|0},${66*v|0})`;g.fillRect(x,0,7.5,64)}g.fillStyle='#202022';g.fillRect(0,12,64,2.5);g.fillRect(0,48,64,2.5)}
 else if(kind==8){/* the rooftop sign: red neon letters on a black frame */g.fillStyle='#0a0a0a';g.fillRect(0,0,64,64);g.strokeStyle='#3a3a3a';g.lineWidth=2;g.strokeRect(1,1,62,62);for(let x=8;x<64;x+=16){g.fillStyle='#2a2a2a';g.fillRect(x,0,1.5,64)}}})}
function nrSignT(t){return mkT(g=>{g.fillStyle='#0a0a0a';g.fillRect(0,0,64,64);g.strokeStyle='#4a4a4a';g.lineWidth=1.5;g.strokeRect(1,8,62,48);nrNeon(g,t,32,32,22,'bold')})}
function noirTex(){const D=NOIRD;TX=CB.map((c,i)=>nrFacade(c.n,c.h,i*7+3));TU=CB.map((c,i)=>nrUpper(c.n,c.h,c.h*13+(c.n?3:0)));
 CT=[null,nrFloorT(1),nrFloorT(2),nrFloorT(3),nrFloorT(4),nrFloorT(5)];RT=nrFloorT(6);if(D){D.wood=nrFloorT(7);D.sign=nrSignT('HOTEL')}}

/* ---------- props: 1950s sedans, a phone booth, newspaper boxes, hydrants, mailboxes, trash cans, benches, a street clock and the statue ---------- */
let NRMS=null,NRMK=-1;
function noirMeshes(){const k=TSZ;if(NRMS&&NRMK==k)return NRMS;NRMK=k;const old=typeof VMHI!='undefined'?VMHI:0;try{VMHI=TSZ==256}catch(e){}try{NRMS=noirMeshes0()}finally{try{VMHI=old}catch(e){}}return NRMS}
function noirMeshes0(){const M=[],CH=[214,214,220],TY=[18,18,20],WW=[226,226,222],GL=[22,28,36];
 /* 0-3 the sedans: a long low body with rounded front and back, a rounded cabin, chrome bumpers and grille, whitewall tyres */
 for(const[c,c2]of[[[24,24,26],null],[[226,222,210],null],[[70,74,80],[214,210,196]],[[120,24,28],[230,226,214]]]){const f=[];
  f.push(...vmExt([[-.5,.12],[.5,.12],[.5,.22],[.47,.3],[.36,.33],[-.38,.33],[-.48,.29],[-.5,.22]],-.27,.27,c));
  f.push(...vmExt([[-.27,.33],[.2,.33],[.13,.5],[.08,.52],[-.17,.52],[-.24,.48]],-.23,.23,c2||c));
  f.push(...vmExt([[-.25,.345],[.185,.345],[.12,.49],[-.16,.49],[-.225,.46]],-.235,.235,GL));
  f.push(...vmBox(0,.165,.52,.58,.07,.06,CH),...vmBox(0,.165,-.52,.58,.07,.06,CH),...vmBox(0,.245,.505,.34,.08,.02,CH),...vmBox(0,.27,-.27,.555,.012,.5,CH));
  for(const sx of[-1,1]){f.push(...vmBox(sx*.2,.255,.505,.09,.06,.02,[255,250,220],{e:1}),...vmBox(sx*.22,.25,-.505,.06,.06,.02,[230,30,30],{e:1}));for(const sz of[-1,1]){f.push(...vmCyl(sx*.25,.12,sz*.31,.11,.07*sx,TY,{ax:'x',n:10}),...vmCyl(sx*.25+.072*sx,.12,sz*.31,.065,.004*sx,WW,{ax:'x',n:10}))}}
  M.push(f)}
 {const f=[],D=[26,30,28];/* 4 phone booth */f.push(...vmBox(0,.04,0,.4,.08,.4,D),...vmBox(0,1.12,0,.42,.08,.42,D));for(const sx of[-1,1])for(const sz of[-1,1])f.push(...vmBox(sx*.18,.58,sz*.18,.04,1.0,.04,D));f.push(...vmBox(0,.58,0,.34,.96,.34,[40,48,52]),...vmBox(0,.6,.172,.3,.8,.01,[150,170,180]),...vmBox(0,1.04,.2,.3,.06,.01,[240,240,230],{e:1}),...vmBox(0,.62,-.1,.1,.16,.08,[20,20,20]));M.push(f)}
 {const f=[],C=[200,196,184];/* 5 newspaper box */f.push(...vmBox(0,.2,0,.26,.4,.22,C),...vmBox(0,.27,.112,.2,.14,.01,[30,34,40]),...vmBox(0,.43,0,.27,.04,.23,[160,156,146]),...vmBox(0,.05,0,.2,.1,.18,[40,40,40]));M.push(f)}
 {const f=[],R_=[200,24,24];/* 6 hydrant */f.push(...vmCyl(0,0,0,.1,.04,R_,{ax:'y',n:10}),...vmCyl(0,.04,0,.075,.24,R_,{ax:'y',n:10}),...vmCyl(0,.28,0,.085,.03,R_,{ax:'y',n:10}),...vmCyl(0,.31,0,.06,.06,R_,{ax:'y',n:10,r2:.02}),...vmCyl(-.12,.18,0,.035,.24,[170,20,20],{ax:'x',n:8}),...vmCyl(0,.18,0,.04,.12,[170,20,20],{ax:'z',n:8}));M.push(f)}
 {const f=[],B=[40,52,80];/* 7 mailbox */f.push(...vmBox(0,.33,0,.3,.36,.34,B),...vmCyl(0,.51,-.17,.15,.34,B,{ax:'z',n:12}),...vmBox(0,.47,.17,.16,.025,.01,[18,18,20]));for(const sx of[-1,1])for(const sz of[-1,1])f.push(...vmBox(sx*.12,.07,sz*.14,.04,.14,.04,[30,30,34]));M.push(f)}
 {const f=[],T=[110,112,116];/* 8 trash can */f.push(...vmCyl(0,0,0,.16,.42,T,{ax:'y',n:12,r2:.17}),...vmCyl(0,.42,0,.18,.03,[90,92,96],{ax:'y',n:12}),...vmCyl(0,.45,0,.06,.04,[80,80,84],{ax:'y',n:8}));for(const y of[.1,.3])f.push(...vmCyl(0,y,0,.165,.02,[80,82,86],{ax:'y',n:12}));M.push(f)}
 {const f=[],W=[96,72,50],I=[30,30,32];/* 9 bench */for(let k=0;k<3;k++)f.push(...vmBox(0,.24,-.08+k*.08,.9,.025,.06,W));for(let k=0;k<2;k++)f.push(...vmBox(0,.4+k*.09,-.14,.9,.06,.02,W));for(const sx of[-1,1])f.push(...vmBox(sx*.4,.12,0,.04,.24,.24,I),...vmBox(sx*.4,.35,-.14,.04,.3,.03,I));M.push(f)}
 {const f=[],I=[34,34,36];/* 10 street clock */f.push(...vmCyl(0,0,0,.09,.08,I,{ax:'y',n:10}),...vmCyl(0,.08,0,.04,1.7,I,{ax:'y',n:8}),...vmCyl(0,1.78,-.04,.2,.08,I,{ax:'z',n:16}),...vmCyl(0,1.78,-.045,.17,.005,[236,232,214],{ax:'z',n:16,e:1}),...vmCyl(0,1.78,.04,.17,.005,[236,232,214],{ax:'z',n:16,e:1}),...vmBox(0,1.82,.05,.015,.1,.004,[10,10,10]),...vmBox(.03,1.78,.05,.07,.015,.004,[10,10,10]),...vmBox(0,1.82,-.05,.015,.1,.004,[10,10,10]));M.push(f)}
 {const f=[],S=[150,148,140],K=[96,98,92];/* 11 the statue: a plinth and a bronze figure in a long coat holding up a lantern */f.push(...vmBox(0,.12,0,.9,.24,.9,S),...vmBox(0,.5,0,.62,.52,.62,[134,132,124]),...vmBox(0,.79,0,.72,.06,.72,S));
  f.push(...vmCyl(0,.82,0,.2,.62,K,{ax:'y',n:10,r2:.12}),...vmCyl(0,1.44,0,.13,.14,K,{ax:'y',n:10,r2:.1}),...shSph(0,1.66,0,.1,K),...vmCyl(0,1.74,0,.17,.02,K,{ax:'y',n:12}),...vmCyl(0,1.76,0,.1,.08,K,{ax:'y',n:10}));
  f.push(...vmCyl(.12,1.48,0,.045,.42,K,{ax:'y',n:6,rz:-.5,pv:[.12,1.48,0]}),...vmBox(.33,1.94,0,.08,.12,.08,[230,220,180],{e:1}),...vmCyl(-.13,1.48,0,.045,.34,K,{ax:'y',n:6,rz:2.8,pv:[-.13,1.48,0]}));M.push(f)}
 /* 12/13 the exit: a 1950s taxi (12 door shut, 13 the curbside back door open with the dome light on). The door is on the +x side */
 for(const op of[0,1]){const f=[],Y_=[236,198,40],K=[18,18,20],WT=[240,240,236];
  f.push(...vmExt([[-.5,.12],[.5,.12],[.5,.22],[.47,.3],[.36,.33],[-.38,.33],[-.48,.29],[-.5,.22]],-.27,.27,Y_));
  f.push(...vmExt([[-.27,.33],[.2,.33],[.13,.5],[.08,.52],[-.17,.52],[-.24,.48]],-.23,.23,Y_));
  f.push(...vmExt([[-.25,.345],[.185,.345],[.12,.49],[-.16,.49],[-.225,.46]],-.235,.235,GL));
  for(const sx of[-1,1])for(let k=0;k<14;k++)f.push(...vmBox(sx*.272,.26,-.42+k*.06,.006,.03,.06,(k&1)?K:WT),...vmBox(sx*.272,.29,-.42+k*.06,.006,.03,.06,(k&1)?WT:K));
  f.push(...vmBox(0,.165,.52,.58,.07,.06,CH),...vmBox(0,.165,-.52,.58,.07,.06,CH),...vmBox(0,.245,.505,.34,.08,.02,CH));
  f.push(...vmBox(0,.56,-.04,.2,.07,.07,[250,246,220],{e:1}),...vmBox(0,.53,-.04,.22,.015,.09,K));
  for(const sx of[-1,1]){f.push(...vmBox(sx*.2,.255,.505,.09,.06,.02,[255,250,220],{e:1}),...vmBox(sx*.22,.25,-.505,.06,.06,.02,[230,30,30],{e:1}));for(const sz of[-1,1]){f.push(...vmCyl(sx*.25,.12,sz*.31,.11,.07*sx,TY,{ax:'x',n:10}),...vmCyl(sx*.25+.072*sx,.12,sz*.31,.065,.004*sx,WW,{ax:'x',n:10}))}}
  if(!op)f.push(...vmBox(.276,.31,-.12,.008,.3,.28,Y_),...vmBox(.279,.42,-.12,.004,.08,.22,GL),...vmBox(.281,.3,-.02,.004,.02,.05,CH));
  else{/* the opening, the seat inside, the light on, and the door swung out on its front hinge */f.push(...vmBox(.274,.31,-.12,.006,.3,.28,[34,30,28]),...vmBox(.2,.24,-.15,.1,.08,.22,[150,30,30]),...vmBox(0,.5,-.1,.08,.01,.08,[255,246,200],{e:1}));
   const pv=[.276,.3,.02];f.push(...vmBox(.276,.31,-.12,.02,.3,.28,Y_,{ry:-1.1,pv}),...vmBox(.288,.42,-.12,.004,.08,.22,GL,{ry:-1.1,pv}),...vmBox(.288,.26,-.12,.004,.03,.26,K,{ry:-1.1,pv}))}
  M.push(f)}
 return M}
function nrPut(x,y,k,yaw,h,pr){const c=(y|0)*N+(x|0);blk[c]=1;PRP.push({x,y,t:PS[0],s:.62,fl:0,fb:0,cell:c,m:5000+k,yaw,h,pr})}
function noirProps(){const D=NOIRD;if(!D)return;const free=(x,y)=>{if(x<1||y<1||x>N-2||y>N-2)return 0;const i=y*N+x;if(g[i]||blk[i])return 0;if(Math.hypot(x+.5-P.x,y+.5-P.y)<3||Math.hypot(x+.5-ex.x,y+.5-ex.y)<2)return 0;for(const e of E)if(Math.hypot(x+.5-e.x,y+.5-e.y)<1)return 0;return 1};
 const door=(x,y)=>{for(const[dx,dy]of[[1,0],[-1,0],[0,1],[0,-1]]){const v=g[(y+dy)*N+x+dx];if(v&&CB[v-1]&&CB[v-1].n&&CB[v-1].n[0]!='~')return 1}return 0};
 const put=[],tryP=(x,y,k,yaw,h,pr)=>{if(!free(x,y))return 0;nrPut(x+.5+rr(-.05,.05),y+.5+rr(-.05,.05),k,yaw,h,pr);put.push(PRP[PRP.length-1]);return 1};
 /* cars parked at the kerb: the outer lanes of the boulevard and the avenue */
 const cand=[];for(let x=2;x<N-2;x++)for(const y of[D.by,D.by+2])cand.push([x,y,(R()<.5?0:3.1416)+1.5708]);for(let y=2;y<D.by-2;y++)for(const x of[D.ax,D.ax+2])cand.push([x,y,R()<.5?0:3.1416]);
 for(let i=0;i<10&&cand.length;i++){const[x,y,yw]=cand.splice(Math.floor(R()*cand.length),1)[0];if(put.some(p=>Math.hypot(p.x-x-.5,p.y-y-.5)<2.2))continue;tryP(x,y,ri(0,3),yw+rr(-.05,.05),.55,.46)}
 /* the exit: a taxi parked beside the exit cell, its door towards it */{const x=ex.x|0,y=ex.y|0;for(const[dx,dy]of[[0,-1],[0,1],[-1,0],[1,0]]){const tx=x+dx,ty=y+dy,i=ty*N+tx;if(tx<1||ty<1||tx>N-2||ty>N-2||g[i]||blk[i])continue;blk[i]=1;
  /* the door side (+x in the mesh) faces the exit: at yaw 0 the car runs along y with +x to the east */const yw=dx==0?(dy<0?1.5708:-1.5708)*-1:(dx<0?0:3.1416);
  PRP.push({x:tx+.5-dx*.12,y:ty+.5-dy*.12,t:PS[0],s:.62,fl:0,fb:0,cell:i,m:5012,yaw:yw,h:.6,pr:.46,taxi:1});NOIRD.taxi=PRP[PRP.length-1];put.push(PRP[PRP.length-1]);break}}
 /* street furniture on the sidewalks (never in front of a door) */
 const sw=[];for(let y=1;y<N-1;y++)for(let x=1;x<N-1;x++)if(ct[y*N+x]==2&&!g[y*N+x]&&!door(x,y))sw.push([x,y]);
 for(const[k,n,h,pr]of[[4,1,1.15,.24],[5,3,.45,.18],[6,3,.36,.14],[7,2,.6,.2],[8,4,.47,.18],[9,2,.5,.3]])for(let i=0;i<n&&sw.length;i++){const[x,y]=sw.splice(Math.floor(R()*sw.length),1)[0];
  const rd=[[1,0],[-1,0],[0,1],[0,-1]].find(([dx,dy])=>{const c=ct[(y+dy)*N+x+dx];return c==1||c==4||c==5})||[0,1];tryP(x,y,k,Math.atan2(rd[0],rd[1])+(k==9?3.1416:0),h,pr)}
 /* the plaza: the statue in the middle, a clock and benches */
 if(D.plaza){const p=D.plaza,cx=p.x+(p.w>>1),cy=p.y+(p.h>>1);if(free(cx,cy)){nrPut(cx+.5,cy+.5,11,1.5708*((R()*4)|0),1.9,.45);put.push(PRP[PRP.length-1])}tryP(p.x,p.y+p.h-1,10,0,1.9,.12);tryP(p.x+p.w-1,p.y,9,3.1416,.5,.3);tryP(p.x,p.y,9,3.1416,.5,.3)}
 /* the docks: crates and barrels in heaps; trash cans in the alleys */
 for(let i=0;i<9;i++){const x=ri(2,N-3),y=pk([D.dy,N-2]);if(!free(x,y))continue;const t=R()<.6?0:1;blk[y*N+x]=1;PRP.push({x:x+.5+rr(-.1,.1),y:y+.5+rr(-.1,.1),t:PS[t],s:PD[t],fl:0,fb:0,m:t,cell:y*N+x,yaw:rr(0,6.28),h:PROP_H[t],pr:PROP_R[t]});put.push(PRP[PRP.length-1])}
 for(let i=0;i<4&&AL.length;i++){const c=pk(AL);tryP(c.x,c.y,8,rr(0,6.28),.47,.18)}
 while(put.length&&!reach()){const p=put.pop();blk[p.cell]=0;const j=PRP.indexOf(p);if(j>=0)PRP.splice(j,1)}
 /* a chest or two down the alleys */for(let i=ri(1,2);i>0&&AL.length;i--){const c=pk(AL);if(!blk[c.y*N+c.x]&&Math.hypot(c.x+.5-P.x,c.y+.5-P.y)>3){blk[c.y*N+c.x]=1;CH.push({x:c.x+.5,y:c.y+.5})}}}

/* ---------- the third dimension: taller buildings, water towers, the hotel's rooftop sign (called from g3d.js) ---------- */
function noirG3d(o){const D=NOIRD;if(!D||!D.bh||!GR||!GR.city||GR.shop||D.bh.length!=g.length)return;const{quad,mat,bnd,flipOf,DX,DY,top}=o,bh=D.bh,n=N,sideX=d=>d<2;
 for(let y=0;y<n;y++)for(let x=0;x<n;x++){const i=y*n+x;if(!g[i])continue;const h=bh[i],t1=TU?TU[g[i]-1]:TX[g[i]-1];
  if(h>0)for(let d=0;d<4;d++){const nx=x+DX[d],ny=y+DY[d];if(nx<0||ny<0||nx>=n||ny>=n)continue;const j=ny*n+nx,hb=g[j]?bh[j]:0;if(hb>=h)continue;const z0=top+hb,z1=top+h,f=bnd(x,y,d,z0,z1,1-z0,1-z1,flipOf(d));quad(f.p,f.u,mat(t1),sideX(d)?1:.7,[DX[d],DY[d],0])}
  quad([[x,y,top+h+.004],[x+1,y,top+h+.004],[x+1,y+1,top+h+.004],[x,y+1,top+h+.004]],[[x,y],[x+1,y],[x+1,y+1],[x,y+1]],mat(RT),1,[0,0,1]);
  /* a low parapet round the edge of each roof */if(h>0)for(let d=0;d<4;d++){const nx=x+DX[d],ny=y+DY[d];if(nx<0||ny<0||nx>=n||ny>=n)continue;const j=ny*n+nx;if(g[j]&&bh[j]>=h)continue;const z0=top+h,z1=z0+.14,f=bnd(x,y,d,z0,z1,0,.14,flipOf(d));quad(f.p,f.u,mat(RT),sideX(d)?.9:.65,[DX[d],DY[d],0])}}
 const cyl=(cx,cy,z0,z1,r,r2,t,seg)=>{for(let k=0;k<seg;k++){const a0=k/seg*6.2832,a1=(k+1)/seg*6.2832,am=(a0+a1)/2;quad([[cx+Math.cos(a0)*r,cy+Math.sin(a0)*r,z0],[cx+Math.cos(a1)*r,cy+Math.sin(a1)*r,z0],[cx+Math.cos(a1)*r2,cy+Math.sin(a1)*r2,z1],[cx+Math.cos(a0)*r2,cy+Math.sin(a0)*r2,z1]],[[k/seg*3,0],[(k+1)/seg*3,0],[(k+1)/seg*3,z1-z0],[k/seg*3,z1-z0]],mat(t),.7+.3*Math.abs(Math.cos(am-.6)),[Math.cos(am),Math.sin(am),(r-r2)])}};
 const bar=(x0,y0,x1,y1,z0,z1,t)=>{for(const[a,b,nx,ny]of[[[x0,y0],[x1,y0],0,-1],[[x1,y0],[x1,y1],1,0],[[x1,y1],[x0,y1],0,1],[[x0,y1],[x0,y0],-1,0]])quad([[a[0],a[1],z0],[b[0],b[1],z0],[b[0],b[1],z1],[a[0],a[1],z1]],[[0,0],[1,0],[1,1],[0,1]],mat(t),.5,[nx,ny,0])};
 let towers=0;for(const b of BLD.bs){const w=b.xb-b.xa+1,d=b.yb-b.ya+1;if(b.h<1||w<3||d<3||towers>=5||nrH(b.xa,b.ya,fl)>.55)continue;if(!g[((b.ya+b.yb)>>1)*n+((b.xa+b.xb)>>1)])continue;towers++;
  const cx=b.xa+w/2+(nrH(b.xb,b.yb,1)-.5)*.6,cy=b.ya+d/2+(nrH(b.yb,b.xa,2)-.5)*.6,z=top+b.h,R0=.62,wd=D.wood||RT;
  for(const[sx,sy]of[[-1,-1],[1,-1],[1,1],[-1,1]])bar(cx+sx*.42-.04,cy+sy*.42-.04,cx+sx*.42+.04,cy+sy*.42+.04,z,z+.8,RT);bar(cx-.5,cy-.5,cx+.5,cy+.5,z+.78,z+.84,RT);
  cyl(cx,cy,z+.84,z+1.8,R0,R0,wd,12);cyl(cx,cy,z+1.8,z+2.25,R0+.05,.05,RT,12);quad([[cx-R0,cy-R0,z+.84],[cx+R0,cy-R0,z+.84],[cx+R0,cy+R0,z+.84],[cx-R0,cy+R0,z+.84]],[[0,0],[1,0],[1,1],[0,1]],mat(wd),.4,[0,0,-1])}
 /* the hotel's neon on the roof, facing the street */const hb_=BLD.bs.find(b=>b.name=='HOTEL');/* 0.9.489: the roof sign is off: the block under it is not always built tall enough, which left it floating in the air (the hotel keeps its neon over the door) */NOIRD.signX=null;if(false&&hb_&&D.sign){const z=top+hb_.h,w=hb_.xb-hb_.xa+1,dd=hb_.yb-hb_.ya+1;let fy=hb_.yb+1,horiz=1;if(!(fy<n&&!g[fy*n+((hb_.xa+hb_.xb)>>1)])){fy=hb_.ya;if(!(fy>0&&!g[(fy-1)*n+((hb_.xa+hb_.xb)>>1)]))horiz=0}
  /* 0.9.489: only over hotel cells that are still standing (later carving can eat part of the block, which left the sign floating in the air) */
  let run=null;if(horiz){const id=BLD.bs.indexOf(hb_)+1,row=fy==hb_.yb+1?hb_.yb:hb_.ya;let a0=-1;for(let x=hb_.xa;x<=hb_.xb+1;x++){const ok=x<=hb_.xb&&BLD.bid[row*n+x]===id&&bh[row*n+x]>=hb_.h-.01;if(ok&&a0<0)a0=x;if(!ok&&a0>=0){if(!run||x-a0>run[1]-run[0])run=[a0,x];a0=-1}}if(!run||run[1]-run[0]<2)horiz=0}
  if(!horiz)NOIRD.signX=null;
  if(horiz){const yy=fy==hb_.yb+1?hb_.yb+.75:hb_.ya+.25,x0=run[0]+.15,x1=run[1]-.15,L=Math.min(x1-x0,3.2),xm=(x0+x1)/2;NOIRD.signX=xm;NOIRD.signY=fy==hb_.yb+1?hb_.yb+1.2:hb_.ya-.2;for(const s of[1,-1])quad([[xm-L/2,yy,z+.25],[xm+L/2,yy,z+.25],[xm+L/2,yy,z+1.35],[xm-L/2,yy,z+1.35]],s>0?[[0,1],[1,1],[1,0],[0,0]]:[[1,1],[0,1],[0,0],[1,0]],mat(D.sign),1,[0,s,0]);bar(xm-L/2,yy-.03,xm-L/2+.06,yy+.03,z,z+.3,RT);bar(xm+L/2-.06,yy-.03,xm+L/2,yy+.03,z,z+.3,RT)}}}

/* ---------- the goons and the mob boss ---------- */
const NR_GN=['Lefty','Sal','Mickey','Rocco','Benny','Louie','Vito','Nicky','Eddie','Frankie','Moe','Gus','Sonny','Carmine','Dutch','Knuckles'],NR_DN=['Varello','Bellandi','Caruzzo','Altieri','Moranti','Pagliaro'];
function noirGoon(x,y,boss){const e=genHuman(x,y,fl);if(e.melee){e.melee=0;e.swD=0;e.melr=0;e.spd/=1.18;e.dmg/=1.2;e.traits=e.traits.map(t=>t=='brawler'?'shooter':t)}
 e.gun='smg';e.traits[0]='MP40';const sp=e.fr.spec;sp.gun='MP40';sp.gm=null;sp.m3=null;sp.c={};delete sp.ponch;sp.pw=[];
 const suits=[[84,84,90],[104,98,92],[70,74,84],[120,114,104],[62,62,66]],hats=[[34,34,36],[70,66,62],[96,92,86],[28,28,30]],coat=[[150,138,112],[118,110,96],[176,166,140],[96,96,100]];
 sp.hat=103;sp.hatc=pk(hats);sp.band=[18,18,20];sp.cl=pk(suits);sp.pn=sp.cl.map(v=>v*.9|0);sp.dk=sp.cl.map(v=>v*.62|0);if(R()<.6){sp.cape=CAPE_DUST;const c=pk(coat);sp.capec={a:c,b:c.map(v=>v*.6|0),hc:c.map(v=>v*.8|0)}}if(R()<.4)sp.vest=[40,40,44];
 e.name='Goon '+pk(NR_GN);e.noir=1;
 if(boss){/* the boss: a white suit, a white hat with a red band, a camel coat over the shoulders; bigger, tougher, harder hitting */sp.hatc=[232,228,218];sp.band=[196,20,24];sp.cl=[234,230,220];sp.pn=[226,222,212];sp.vest=[214,210,198];sp.dk=[200,196,186];sp.cape=CAPE_DUST;sp.capec={a:[150,120,84],b:[96,76,52],hc:[120,96,66]};
  e.sc*=1.22;e.hp*=3.6;e.mhp=e.hp;e.dmg*=1.45;e.spd*=.9;e.r*=1.15;e.hr*=1.15;e.name='Don '+pk(NR_DN);e.don=1}
 return e}
function noirSpawn(){if(!NOIR||!NOIRD)return;const keep=[],hum=[];for(const e of E){if(e.boss||e.fox||e.vole)keep.push(e);else hum.push(e)}
 const cnt=Math.min(hum.length,8+Math.floor(fl*.7)),out=[];for(let i=0;i<cnt;i++){const o=hum[i];out.push(noirGoon(o.x,o.y,0))}
 /* the boss: the goon furthest from the start */if(out.length){let bi=0,bd=-1;for(let i=0;i<out.length;i++){const d=Math.hypot(out[i].x-P.x,out[i].y-P.y);if(d>bd){bd=d;bi=i}}const o=out[bi];out[bi]=noirGoon(o.x,o.y,1)}
 E=keep.concat(out)}

/* ---------- lights: red neon over the signs, a bulb over every warehouse door ---------- */
function noirLights(){if(!NOIR||!NOIRD||!LT||!GR||!GR.city||GR.shop)return;for(const l of LT){l.r*=1.25;l.k*=1.4;l.c=[1,.95,.85]}
 /* a bulb over every door with a name, and over the warehouse doors */{const seen=new Set();let n=0;for(let i=0;i<N*N&&n<26;i++){const v=g[i],c=v&&CB[v-1];if(!c||!c.n||c.n=='~'||c.n=='~2')continue;const x=i%N,y=i/N|0;for(const[dx,dy]of[[1,0],[-1,0],[0,1],[0,-1]]){const j=(y+dy)*N+x+dx;if(j<0||j>=N*N||g[j])continue;const key=(x>>1)+'|'+(y>>1);if(seen.has(key))break;seen.add(key);LT.push({x:x+.5+dx*.62,y:y+.5+dy*.62,z:1.45,r:4.5,c:[1,.92,.78],k:.9,dx:0,dy:0,fk:.01,ph:x+y});n++;break}}}
 let k=0;const seen=new Set(),NE={JAZZ:1,BAR:1,DINER:1,HOTEL:1,LOANS:1,CAFE:1,BILLIARDS:1,BOXING:1,'BAIL BONDS':1,'SHOP+':1};
 for(let i=0;i<N*N&&k<16;i++){const v=g[i],c=v&&CB[v-1];if(!c||!NE[c.n]||seen.has(c.n+(i%N>>2)+'|'+((i/N|0)>>2)))continue;const x=i%N,y=i/N|0;for(const[dx,dy]of[[1,0],[-1,0],[0,1],[0,-1]]){const j=(y+dy)*N+x+dx;if(g[j])continue;seen.add(c.n+(x>>2)+'|'+(y>>2));LT.push({x:x+.5+dx*.75,y:y+.5+dy*.75,z:1.3,r:4.2,c:[1,.16,.12],k:1.1,dx:0,dy:0,fk:.05,ph:x*3+y});k++;break}}
 /* a pale light over the exit, so the portal shows up in the dark */if(typeof ex=='object'&&ex)LT.push({x:ex.x,y:ex.y,z:1.8,r:5.5,c:[.9,.95,1],k:1.2,dx:0,dy:0,fk:.02,ph:7});
 if(NOIRD.sign&&NOIRD.signX!=null){const b=BLD.bs.find(q=>q.name=='HOTEL');if(b)LT.push({x:NOIRD.signX,y:NOIRD.signY,z:WHT+b.h+.8,r:7,c:[1,.14,.1],k:1.3,dx:0,dy:0,fk:.03,ph:3})}}

/* ---------- the look: the screen in black and white with the reds kept, grain, a vignette, rain, lightning ---------- */
let NRO=null;
function nrOverlay(){if(NRO)return NRO;const w=document.getElementById('w');if(!w)return null;
 const ns='http://www.w3.org/2000/svg',sv=document.createElementNS(ns,'svg');sv.setAttribute('width','0');sv.setAttribute('height','0');sv.style.position='absolute';
 sv.innerHTML='<filter id="nrf" color-interpolation-filters="sRGB" x="0" y="0" width="100%" height="100%"><feColorMatrix in="SourceGraphic" type="matrix" values=".3 .59 .11 0 0 .3 .59 .11 0 0 .3 .59 .11 0 0 0 0 0 1 0" result="gr"/><feComponentTransfer in="gr" result="gc"><feFuncR type="linear" slope="1.32" intercept="-.08"/><feFuncG type="linear" slope="1.32" intercept="-.08"/><feFuncB type="linear" slope="1.36" intercept="-.07"/></feComponentTransfer><feColorMatrix in="SourceGraphic" type="matrix" values="1.1 0 0 0 0 0 .7 0 0 0 0 0 .7 0 0 4 -6 -1.5 0 -.6" result="rd"/><feComposite in="rd" in2="gc" operator="over"/></filter>';
 document.body.appendChild(sv);const cv=document.createElement('canvas');cv.width=480;cv.height=270;cv.style.cssText='position:absolute;left:0;top:0;width:100%;height:100%;pointer-events:none;z-index:2;display:none;background:transparent !important;border:0 !important;box-shadow:none !important;image-rendering:auto';
 const vg=document.createElement('div');vg.style.cssText='position:absolute;inset:0;pointer-events:none;z-index:2;display:none;background:radial-gradient(ellipse at 50% 50%,rgba(0,0,0,0) 52%,rgba(0,0,0,.6) 100%)';
 const ov=document.getElementById('ov');w.insertBefore(cv,ov);w.insertBefore(vg,ov);
 /* film grain: a few frames of noise, flipped through */const gn=[];for(let k=0;k<4;k++){const c=document.createElement('canvas');c.width=240;c.height=135;const x=c.getContext('2d'),d=x.createImageData(240,135);for(let i=0;i<d.data.length;i+=4){const v=Math.random()*255;d.data[i]=d.data[i+1]=d.data[i+2]=v;d.data[i+3]=Math.random()<.5?22:0}x.putImageData(d,0,0);gn.push(c)}
 const drops=[];for(let k=0;k<260;k++)drops.push({x:Math.random(),y:Math.random(),s:.8+Math.random()*.7,l:.03+Math.random()*.05});
 NRO={cv,x:cv.getContext('2d'),vg,gn,drops,t:0,a0:null,fl:0,nx:8+Math.random()*10,on:0,sp:[],aud:null};return NRO}
function nrActive(){return!!NOIR&&typeof state!='undefined'&&(state=='play'||state=='dead')&&!!GR&&!!GR.city&&!GR.shop}
function nrFrame(ts){requestAnimationFrame(nrFrame);let on=0;try{on=nrActive()}catch(e){}const O=on?nrOverlay():NRO;if(!O)return;const c=document.getElementById('c');
 if(c){const f=c.style.filter||'';if(on&&f.indexOf('nrf')<0)c.style.filter=(f&&f!='none'?f+' ':'')+'url(#nrf)';else if(!on&&f.indexOf('nrf')>=0)c.style.filter=f.replace(/\s*url\(["']?#nrf["']?\)/,'')||''}
 try{nrTaxiStep()}catch(er){}if(on!=O.on){O.on=on;O.cv.style.display=O.vg.style.display=on?'block':'none';nrRain(on)}if(!on)return;
 const dt=O.t?Math.min(.05,(ts-O.t)/1000):.016;O.t=ts;const x=O.x,W=480,H=270;x.clearRect(0,0,W,H);
 /* turning the camera drags the rain sideways */const a=typeof P!='undefined'?P.a||0:0;let da=O.a0==null?0:a-O.a0;if(da>3)da-=6.2832;if(da<-3)da+=6.2832;O.a0=a;
 x.strokeStyle='rgba(210,215,225,.32)';x.lineWidth=1;x.beginPath();for(const d of O.drops){d.y+=dt*1.6*d.s;d.x-=da*.9*d.s+dt*.06;if(d.y>1){d.y-=1+d.l;d.x=Math.random()}if(d.x<0)d.x+=1;if(d.x>1)d.x-=1;x.moveTo(d.x*W,d.y*H);x.lineTo(d.x*W-d.l*W*.12,(d.y+d.l)*H)}x.stroke();
 /* splashes on the ground */if(Math.random()<.9)for(let k=0;k<3;k++)O.sp.push({x:Math.random()*W,y:H*.6+Math.random()*H*.4,t:0});x.strokeStyle='rgba(220,225,235,.35)';for(let k=O.sp.length-1;k>=0;k--){const s=O.sp[k];s.t+=dt;if(s.t>.18){O.sp.splice(k,1);continue}const r=1+s.t*14*(s.y/H);x.beginPath();x.ellipse(s.x,s.y,r,r*.35,0,0,6.3);x.stroke()}
 x.drawImage(O.gn[(ts/45|0)%4],0,0,W,H);
 /* lightning now and then, the thunder a moment later */O.nx-=dt;if(O.nx<=0){O.nx=10+Math.random()*16;O.fl=.55;O.fl2=.25;setTimeout(()=>nrThunder(),600+Math.random()*1400)}
 if(O.fl>0){x.fillStyle=`rgba(235,238,245,${Math.min(.6,O.fl)})`;x.fillRect(0,0,W,H);O.fl-=dt*2.4;if(O.fl<=0&&O.fl2>0){O.fl=O.fl2;O.fl2=0}}}
/* the sound of the rain: a filtered noise loop on the sound effects volume */
function nrRain(on){try{if(!AC)return;const O=NRO;if(on&&!O.aud){const L=AC.sampleRate*3,b=AC.createBuffer(2,L,AC.sampleRate);for(let ch=0;ch<2;ch++){const d=b.getChannelData(ch);let p=0;for(let i=0;i<L;i++){const w=Math.random()*2-1;p=p*.6+w*.4;d[i]=p*(Math.random()<.002?3:1)}}
  const s=AC.createBufferSource();s.buffer=b;s.loop=true;const f=AC.createBiquadFilter();f.type='lowpass';f.frequency.value=2600;const hp=AC.createBiquadFilter();hp.type='highpass';hp.frequency.value=300;const gg=AC.createGain();gg.gain.value=0;s.connect(hp);hp.connect(f);f.connect(gg);gg.connect(AUD&&AUD.S||AC.destination);s.start();gg.gain.setTargetAtTime(.16,AC.currentTime,.8);O.aud={s,gg}}
 else if(!on&&O.aud){const a=O.aud;O.aud=null;a.gg.gain.setTargetAtTime(0,AC.currentTime,.3);setTimeout(()=>{try{a.s.stop()}catch(e){}},1500)}}catch(e){}}
function nrThunder(){try{if(!AC||!nrActive())return;const L=AC.sampleRate*3.5|0,b=AC.createBuffer(1,L,AC.sampleRate),d=b.getChannelData(0);let p=0;for(let i=0;i<L;i++){const t=i/L;p=p*.985+(Math.random()*2-1)*.015*(1+8*Math.random()*Math.random());d[i]=p*14*Math.pow(1-t,1.6)*(t<.02?t/.02:1)*(1+.6*Math.sin(t*40+Math.sin(t*9)*3))}
 const s=AC.createBufferSource();s.buffer=b;const f=AC.createBiquadFilter();f.type='lowpass';f.frequency.value=380;const gg=AC.createGain();gg.gain.value=.55;s.connect(f);f.connect(gg);gg.connect(AUD&&AUD.S||AC.destination);s.start()}catch(e){}}

/* ---------- music: our own arrangement on the music volume (music/noir.mp3), instead of the synthesized floor music ---------- */
let NRMU=null;
let NRBUF=null,NRLD=0;
function nrMusic(){let want=0;try{want=!!NOIR&&!!GR&&!!GR.city&&!GR.shop&&['play','dead','paused','scratch'].includes(state)}catch(e){}
 try{if(want&&!NRBUF&&!NRLD){NRLD=1;const go=()=>{try{const b=atob(window.NOIRMUS),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);AC.decodeAudioData(u.buffer,d=>{NRBUF=d},()=>{})}catch(e){}};if(window.NOIRMUS)go();else{const sc=document.createElement('script');sc.src='music/noir.js';sc.onload=go;document.head.appendChild(sc)}}
 if(want&&NRBUF&&!NRMU&&typeof AC!='undefined'&&AC){const s=AC.createBufferSource(),gg=AC.createGain();s.buffer=NRBUF;s.loop=true;gg.gain.value=0;s.connect(gg);gg.connect(audMus());s.start();gg.gain.setTargetAtTime(.8,AC.currentTime,1.2);NRMU={s,gg}}
 else if(!want&&NRMU){const m=NRMU;NRMU=null;m.gg.gain.setTargetAtTime(0,AC.currentTime,.4);setTimeout(()=>{try{m.s.stop()}catch(e){}},2000)}}catch(e){}}

addEventListener('load',()=>{
 {const _fk=floorKind;NRFK0=_fk;floorKind=function(f){const k=_fk(f);try{if(noirMode()&&noirRoll(Math.max(1,f|0)))return'city'}catch(e){}return k}}
 {const _g=genCity;genCity=function(){NOIR=0;NOIRD=null;try{/* the title screen's fly-through city: the noir one a fifth of the time, the regular city otherwise */const tf=typeof TF!='undefined'&&TF&&TF.building;if(tf?Math.random()<.2:noirMode()&&noirRoll(fl)){NOIR=1;return genNoir()}}catch(e){console.error(e);NOIR=0}return _g()}}
 {const _t=mkCityTex;mkCityTex=function(h){if(NOIR&&NOIRD)return noirTex();return _t(h)}}
 {const _p=cityProps;cityProps=function(){if(NOIR&&NOIRD)return noirProps();return _p()}}
 {const _l=ltBuild;ltBuild=function(){_l();try{noirLights()}catch(e){}}}
 {const _s=startFloor;startFloor=function(){NOIR=0;NOIRD=null;const r=_s.apply(this,arguments);try{if(NOIR&&NOIRD&&GR&&GR.city){TH=NOIRT;FK=TH.fk;applyGrad();noirSpawn();try{ltBuild()}catch(e){}}else{NOIR=0;NOIRD=null}}catch(e){console.error(e)}return r}}
 if(typeof fmuWanted=='function'){const _w=fmuWanted;fmuWanted=function(){if(NOIR&&GR&&GR.city&&!GR.shop)return false;return _w.apply(this,arguments)}}
 /* the taxi is the exit: no portal on this floor; its door opens once every enemy is down */
 {const _sl=swList;swList=function(){const L=_sl.apply(this,arguments);try{if(NOIR&&NOIRD&&NOIRD.taxi&&GR&&GR.city&&!GR.shop){for(let i=L.length-1;i>=0;i--)if(L[i]&&L[i].q==8)L.splice(i,1)}}catch(er){}return L}}
 {const _pm=pingMini;pingMini=function(mx,my,MSx,ox,oy,sc){try{nrTaxiMini(mx,my,MSx,ox,oy)}catch(er){}return _pm.apply(this,arguments)}}
 requestAnimationFrame(nrFrame);setInterval(nrMusic,500)});
/* the taxi on the minimap: a little yellow cab (grey on this floor's film) that flashes red once its door is open */
function nrTaxiMini(mx,my,MSx,ox,oy){if(!NOIR||!NOIRD||!NOIRD.taxi||!GR||!GR.city||GR.shop)return;const t=NOIRD.taxi,x=mx+(t.x-ox)*MSx,y=my+(t.y-oy)*MSx,o=typeof open!='undefined'&&open;
 ctx.fillStyle='#111';ctx.fillRect(x-3.5,y-2.5,7,5);ctx.fillStyle=o&&Math.sin(T*8)>0?'#ff2020':'#f2c828';ctx.fillRect(x-2.5,y-1.5,5,3);ctx.fillStyle='#111';ctx.fillRect(x-1,y-1.5,2,1)}
function nrTaxiStep(){const t=NOIRD&&NOIRD.taxi;if(!t)return;const o=typeof open!='undefined'&&open?1:0;t.m=o?5013:5012}
const NOIRT={n:'Noir',city:1,w:[],f:2,c:230,cl:.06,fk:.2};

/* ---------- 0.9.464: Box of Cigars, sold for $30 only in the noir floor's speakeasy. Once you have hit an enemy it moves 40% slower for good.
   Owning it also puts a lit cigar in your mouth, at the bottom of the first-person view (the card doesn't say so). ---------- */
const nrCig=()=>typeof P=='object'&&P&&P.pw&&(P.pw.cigar|0)>0;
function nrCigIcon(){try{const B=vmBox,WD=[110,70,40],WD2=[80,50,28],IN=[150,40,40],CG=[120,78,46],BD=[200,30,30],GD=[220,180,80],f=[];
 f.push(...B(0,.03,0,.3,.06,.2,WD),...B(0,.008,0,.31,.016,.21,WD2),...B(0,.058,0,.28,.004,.18,IN));
 f.push(...B(0,.13,-.12,.3,.14,.012,WD,{rx:-.35,pv:[0,.06,-.1]}),...B(0,.14,-.118,.18,.07,.004,BD,{rx:-.35,pv:[0,.06,-.1]}),...B(0,.14,-.116,.12,.03,.004,GD,{rx:-.35,pv:[0,.06,-.1]}));
 for(let k=0;k<4;k++){const x=-.09+k*.06;f.push(...vmCyl(x,.075,-.08,.022,.17,CG,{ax:'z',n:8}),...vmCyl(x,.075,.02,.0235,.018,BD,{ax:'z',n:8}))}
 f.push(...vmCyl(.12,.016,.1,.016,.1,CG,{ax:'x',n:8,ry:.5,pv:[.12,.016,.1]}));return shScale(f,.62,0,0,0)}catch(e){return null}}
let NRCG={t:-1};
function nrCigDraw(){if(!nrCig()||typeof state=='undefined'||state!='play'||!(P.hp>0)||typeof ctx=='undefined')return;if(typeof SPEC!='undefined'&&SPEC)return;if(NRCG.t===T)return;NRCG.t=T;
 const W_=typeof LW=='number'?LW:cv.width,H_=typeof LH=='number'?LH:cv.height,t=(typeof T=='number'?T:performance.now()/1000),sw=Math.sin(t*1.3)*.004*H_,bx=W_*.45,by=H_*1.08,tx=W_*.488+sw,ty=H_*.8,r0=H_*.072,r1=H_*.05,dx=tx-bx,dy=ty-by,L=Math.hypot(dx,dy),nx=-dy/L,ny=dx/L;
 ctx.save();const q=(a,b,ra,rb)=>{ctx.beginPath();ctx.moveTo(a[0]+nx*ra,a[1]+ny*ra);ctx.lineTo(b[0]+nx*rb,b[1]+ny*rb);ctx.lineTo(b[0]-nx*rb,b[1]-ny*rb);ctx.lineTo(a[0]-nx*ra,a[1]-ny*ra);ctx.closePath();ctx.fill()},lp=(k)=>[bx+dx*k,by+dy*k],rr_=k=>r0+(r1-r0)*k;
 ctx.fillStyle='#5a3a22';q(lp(0),lp(.86),rr_(0),rr_(.86));ctx.fillStyle='rgba(255,220,170,.16)';q(lp(0),lp(.86),rr_(0)*.35,rr_(.86)*.35);
 ctx.fillStyle='#b01818';q(lp(.18),lp(.27),rr_(.18)*1.04,rr_(.27)*1.04);ctx.fillStyle='#d8b050';q(lp(.21),lp(.24),rr_(.21)*1.05,rr_(.24)*1.05);
 ctx.fillStyle='#8a8884';q(lp(.86),lp(.96),rr_(.86),rr_(.96)*.96);const gl=.75+.25*Math.sin(t*3.1);ctx.fillStyle=`rgba(255,${60+50*gl|0},30,${.85*gl})`;q(lp(.955),lp(1),rr_(.955)*.9,rr_(1)*.75);
 ctx.strokeStyle='rgba(0,0,0,.55)';ctx.lineWidth=Math.max(1,H_*.003);ctx.beginPath();ctx.moveTo(bx+nx*r0,by+ny*r0);ctx.lineTo(tx+nx*r1,ty+ny*r1);ctx.moveTo(bx-nx*r0,by-ny*r0);ctx.lineTo(tx-nx*r1,ty-ny*r1);ctx.stroke();
 /* the smoke curling up from the tip */for(let k=0;k<7;k++){const ph=((t*.35+k/7)%1),sx=tx+Math.sin(t*1.7+k*2.3)*H_*.02*ph+ph*H_*.03,sy=ty-ph*H_*.22,rad=H_*(.008+.03*ph);ctx.fillStyle=`rgba(200,200,205,${.22*(1-ph)})`;ctx.beginPath();ctx.arc(sx,sy,rad,0,6.3);ctx.fill()}
 ctx.restore()}
addEventListener('load',()=>{try{
 POW.push({id:'cigar',n:'Box of Cigars',shop:1,get sp(){return typeof DM!='undefined'&&DM&&!(typeof CO=='function'&&CO())},d:'Once you hit an enemy, it moves 40% slower for good. Sold only in the noir floor\'s speakeasy.'});
 try{UNIQ.add('cigar');CAPN.cigar=1}catch(er){}
 {const _h=hit;hit=function(e,a,w){try{if(nrCig()&&e&&!e.dead&&!e.cgr&&typeof e.spd=='number'){e.cgr=1;e.spd*=.6}}catch(er){}return _h(e,a,w)}}
 {const _si=shIcon0;shIcon0=function(id,col,dk){if(id=='cigar'){const m=nrCigIcon();if(m)return m}return _si(id,col,dk)}}
 {const _r=render;render=function(){const r=_r.apply(this,arguments);try{nrCigDraw()}catch(er){}return r}}
}catch(er){console.error('noir cigar',er)}});
/* the speakeasy's stock: the cigars on the first shelf spot, $30 (called from startShop0) */
function shopExtra(stock,bk){if(!NOIR||bk||!Array.isArray(stock))return;const p=POW.find(q=>q.id=='cigar');if(!p||P.pw.cigar>0&&!CO())return;stock.unshift({p:Object.assign({},p),price:30,rare:0,deal:0})}
