/* ===== wskin.js (0.9.477): weapon skins.
   Each skin is a finish for one weapon, won from Loot Boxes like hats, capes and titles, and equipped from Customize Profile > Cosmetics.
   A finish repaints the first-person model: the steel, the grip and the trim each get a new colour ramp (keeping the original light and dark,
   so the shape still reads), lights get a new glow colour, and a few finishes add a pattern (stripes, camo). The hands are never repainted.
   Skins are added to COS once, at the end, in a fixed order, so the saved item numbers of older items never move. ===== */
const WSF={
 gilded:{n:'Gilded',r:4,d:'Gold plate, ebony grip, ruby trim.',m:[[120,78,18],[255,214,96]],g:[[24,14,10],[74,42,26]],t:[[150,18,30],[255,96,96]],a:[[150,18,30],[255,96,96]],gl:[255,120,90]},
 walnut:{n:'Walnut',r:1,d:'Blued steel and hand-rubbed walnut.',m:[[14,22,40],[96,116,156]],g:[[62,30,14],[178,106,52]],t:[[130,96,30],[236,196,96]],a:[[130,96,30],[236,196,96]]},
 tiger:{n:'Tiger',r:1,d:'Orange with black stripes.',m:[[150,58,10],[255,154,44]],g:[[14,10,8],[46,34,26]],t:[[14,10,8],[46,34,26]],a:[[150,58,10],[255,154,44]],pt:'tiger',s:[[12,8,6],[40,28,20]]},
 bone:{n:'Bone',r:3,d:'Carved ivory with oxblood grips.',m:[[150,136,108],[248,240,218]],g:[[62,12,16],[136,36,30]],t:[[40,30,26],[96,74,62]],a:[[40,30,26],[96,74,62]],gl:[255,96,60]},
 toxic:{n:'Toxic',r:2,d:'Olive drab with an acid-green glow.',m:[[28,34,20],[122,132,82]],g:[[20,20,14],[62,64,42]],t:[[70,130,16],[184,255,64]],a:[[70,130,16],[184,255,64]],gl:[160,255,60],ga:1},
 chrome:{n:'Chrome',r:2,d:'Mirror chrome and black rubber.',m:[[66,72,86],[240,246,252]],g:[[14,14,16],[52,52,58]],t:[[150,156,170],[252,252,255]],a:[[30,120,200],[124,204,255]],gl:[160,220,255]},
 frost:{n:'Frost',r:3,d:'Ice-blue steel with a cyan glow.',m:[[70,100,140],[226,246,255]],g:[[18,26,52],[52,74,124]],t:[[90,170,230],[230,250,255]],a:[[60,160,230],[170,232,255]],gl:[140,232,255],ga:1},
 synth:{n:'Synthwave',r:3,d:'Purple night and hot-pink light.',m:[[18,10,36],[92,52,150]],g:[[10,40,60],[40,200,222]],t:[[255,60,180],[255,156,232]],a:[[255,60,180],[255,156,232]],gl:[255,80,200],ga:1},
 noir:{n:'Noir',r:2,d:'Black, white and one red line.',m:[[18,18,20],[232,232,228]],g:[[10,10,12],[40,40,44]],t:[[150,10,20],[232,40,50]],a:[[150,10,20],[232,40,50]],gl:[255,60,60]},
 sakura:{n:'Sakura',r:2,d:'Cherry-blossom pink and white.',m:[[200,148,170],[255,238,246]],g:[[72,30,42],[152,70,92]],t:[[220,90,140],[255,184,214]],a:[[220,90,140],[255,184,214]],gl:[255,170,210]},
 obsidian:{n:'Obsidian',r:3,d:'Black glass with lava in the cracks.',m:[[6,6,10],[62,58,72]],g:[[30,8,4],[82,24,10]],t:[[200,70,10],[255,164,44]],a:[[200,70,10],[255,164,44]],gl:[255,120,30],ga:1},
 jade:{n:'Jade',r:3,d:'Carved jade with gold inlay.',m:[[16,70,50],[112,222,162]],g:[[20,16,12],[68,50,30]],t:[[150,110,30],[250,212,100]],a:[[150,110,30],[250,212,100]],gl:[140,255,190]},
 crimson:{n:'Crimson',r:3,d:'Red lacquer and gold.',m:[[70,6,14],[222,40,52]],g:[[14,10,12],[52,40,44]],t:[[150,110,30],[250,212,100]],a:[[150,110,30],[250,212,100]],gl:[255,200,90]},
 woodland:{n:'Woodland',r:0,d:'Forest camo.',m:[[40,52,30],[92,112,62]],g:[[30,28,20],[72,66,46]],t:[[60,60,50],[122,122,100]],a:[[70,90,50],[122,142,82]],pt:'camo',cv:[[[70,56,36],[132,108,70]],[[22,26,18],[52,58,40]]]},
 desert:{n:'Desert',r:0,d:'Sand camo.',m:[[130,110,70],[222,198,142]],g:[[70,56,38],[140,116,80]],t:[[90,80,60],[160,146,110]],a:[[130,110,70],[222,198,142]],pt:'camo',cv:[[[110,80,50],[182,142,92]],[[80,70,50],[152,132,98]]]},
 digital:{n:'Digital',r:1,d:'Pixel camo in city greys and blue.',m:[[78,86,98],[164,172,182]],g:[[40,44,52],[96,102,112]],t:[[60,64,72],[130,136,146]],a:[[78,86,98],[164,172,182]],pt:'digi',cv:[[[26,30,38],[70,78,90]],[[44,64,96],[96,128,170]],[[120,128,140],[214,220,228]]]},
 hotrod:{n:'Hot Rod',r:2,d:'Gloss black with painted flames.',m:[[8,8,12],[64,64,74]],g:[[44,10,6],[116,32,16]],t:[[150,150,160],[240,240,248]],a:[[8,8,12],[64,64,74]],pt:'flame',fy:[[230,180,40],[255,236,110]],fo:[[220,100,20],[255,156,40]],fr:[[150,20,14],[220,50,30]]},
 damascus:{n:'Damascus',r:3,d:'Folded steel with a rippled grain.',m:[[70,72,80],[176,180,190]],g:[[40,22,14],[112,66,40]],t:[[150,110,30],[236,200,104]],a:[[70,72,80],[176,180,190]],pt:'dam',tm:1,cv:[[[140,144,154],[236,240,246]],[[24,26,32],[72,76,86]]]},
 galaxy:{n:'Galaxy',r:4,d:'Deep space: nebula clouds and stars.',m:[[10,8,32],[46,38,108]],g:[[10,8,32],[46,38,108]],t:[[10,8,32],[46,38,108]],a:[[10,8,32],[46,38,108]],gl:[200,140,255],pt:'galaxy',cv:[[[110,36,136],[232,112,222]],[[30,52,150],[104,150,255]]]},
 circuit:{n:'Circuit',r:3,d:'Circuit board with live traces.',m:[[10,48,30],[38,108,66]],g:[[12,20,16],[40,56,46]],t:[[150,116,40],[236,200,100]],a:[[10,48,30],[38,108,66]],gl:[90,240,255],pt:'circ',cv:[[[150,116,40],[236,200,100]],[[200,170,90],[255,236,160]],[[40,170,200],[120,240,255]]]},
 dragon:{n:'Dragonscale',r:3,d:'Green-gold scales, edge to edge.',m:[[22,74,42],[84,172,92]],g:[[40,24,12],[104,66,34]],t:[[150,116,40],[236,200,100]],a:[[22,74,42],[84,172,92]],pt:'scale',tm:1,cv:[[[6,24,14],[22,58,34]],[[120,180,70],[206,240,140]]]},
 idol:{n:'Idol',r:4,d:'Pastel pink with hearts, and her face on the side.',m:[[226,210,236],[255,246,252]],g:[[210,80,140],[255,150,196]],t:[[200,160,60],[255,226,120]],a:[[255,110,170],[255,180,214]],gl:[255,140,200],pt:'heart',dc:1,cv:[[[240,90,150],[255,150,195]],[[120,190,255],[200,236,255]]]},
 rebel:{n:'Rebel',r:4,d:'Matte black with red claw marks, and her smirk on the side.',m:[[16,14,20],[72,68,82]],g:[[30,8,10],[92,22,26]],t:[[150,16,26],[240,50,60]],a:[[150,16,26],[240,50,60]],gl:[255,60,60],pt:'slash',dc:2,cv:[[[170,18,30],[250,60,70]]]},
 splatter:{n:'Splatter',r:1,d:'White with paint flung all over it.',m:[[168,168,176],[246,246,250]],g:[[40,40,46],[96,96,104]],t:[[168,168,176],[246,246,250]],a:[[168,168,176],[246,246,250]],pt:'splat',cv:[[[200,40,110],[255,96,170]],[[20,140,200],[70,200,255]],[[220,170,20],[255,220,70]],[[20,20,26],[60,60,70]]]}
};
/* two finishes per weapon, in this order for good (new skins go on the end) */
const WSL=[['Pistol','gilded'],['Pistol','walnut'],['Scattergun','tiger'],['Scattergun','bone'],['Rattler','toxic'],['Rattler','chrome'],['Lance','frost'],['Lance','synth'],
 ['Twin fang','noir'],['Twin fang','sakura'],['Hand cannon','gilded'],['Hand cannon','obsidian'],['Fan gun','jade'],['Fan gun','desert'],['Needler','synth'],['Needler','toxic'],
 ['Marksman','walnut'],['Marksman','woodland'],['Sniper','woodland'],['Sniper','frost'],['Flamethrower','obsidian'],['Flamethrower','crimson'],['Minigun','chrome'],['Minigun','tiger'],
 ['Grenade launcher','desert'],['Grenade launcher','toxic'],['Reaper axe','bone'],['Reaper axe','crimson'],['Twin daggers','jade'],['Twin daggers','obsidian'],
 ['Quake hammer','gilded'],['Quake hammer','frost'],['Ninja sword','sakura'],['Ninja sword','noir'],['Chain flail','crimson'],['Chain flail','chrome'],['MP40','noir'],['MP40','desert'],
 /* 0.9.478: four patterned designs */
 ['Pistol','hotrod'],['Pistol','damascus'],['Scattergun','digital'],['Scattergun','hotrod'],['Rattler','digital'],['Rattler','galaxy'],['Lance','galaxy'],['Lance','damascus'],
 ['Twin fang','hotrod'],['Twin fang','galaxy'],['Hand cannon','damascus'],['Hand cannon','hotrod'],['Fan gun','digital'],['Fan gun','galaxy'],['Needler','galaxy'],['Needler','digital'],
 ['Marksman','damascus'],['Marksman','digital'],['Sniper','digital'],['Sniper','galaxy'],['Flamethrower','hotrod'],['Flamethrower','digital'],['Minigun','digital'],['Minigun','hotrod'],
 ['Grenade launcher','hotrod'],['Grenade launcher','galaxy'],['Reaper axe','damascus'],['Reaper axe','galaxy'],['Twin daggers','damascus'],['Twin daggers','hotrod'],
 ['Quake hammer','galaxy'],['Quake hammer','damascus'],['Ninja sword','damascus'],['Ninja sword','galaxy'],['Chain flail','hotrod'],['Chain flail','damascus'],['MP40','digital'],['MP40','damascus'],
 /* 0.9.479: three more designs, one per weapon */
 ['Pistol','splatter'],['Scattergun','splatter'],['Rattler','circuit'],['Lance','circuit'],['Twin fang','splatter'],['Hand cannon','dragon'],['Fan gun','splatter'],['Needler','circuit'],
 ['Marksman','splatter'],['Sniper','circuit'],['Flamethrower','splatter'],['Minigun','circuit'],['Grenade launcher','circuit'],['Reaper axe','dragon'],['Twin daggers','dragon'],
 ['Quake hammer','dragon'],['Ninja sword','dragon'],['Chain flail','dragon'],['MP40','circuit'],
 /* 0.9.480: Idol, on every weapon */
 ...['Pistol','Scattergun','Rattler','Lance','Twin fang','Hand cannon','Fan gun','Needler','Marksman','Sniper','Flamethrower','Minigun','Grenade launcher','Reaper axe','Twin daggers','Quake hammer','Ninja sword','Chain flail','MP40'].map(w=>[w,'idol']),
 /* 0.9.481: Rebel, on every weapon */
 ...['Pistol','Scattergun','Rattler','Lance','Twin fang','Hand cannon','Fan gun','Needler','Marksman','Sniper','Flamethrower','Minigun','Grenade launcher','Reaper axe','Twin daggers','Quake hammer','Ninja sword','Chain flail','MP40'].map(w=>[w,'rebel'])];
const WSK_K='weapon skin';
/* the COS entries; index.html pushes these once, after every older item */
function WSK_COS(){return WSL.map(([w,f])=>{const F=WSF[f];return{n:F.n+' '+w,k:WSK_K,r:F.r,d:F.d,w,f}})}
/* the hands and sleeves keep their colours */
const WSHAND=new Set(['62,64,80','40,42,54','34,46,60','48,64,82','100,104,130','66,68,88','44,58,76','30,38,52','150,116,96','110,84,70']);
function wsLerp(a,b,u){return[0,1,2].map(i=>Math.round(a[i]+(b[i]-a[i])*u))}
function wsHash(x,y,z){let h=Math.sin(x*127.1+y*311.7+z*74.7)*43758.5453;return h-Math.floor(h)}
function wsNoise(x,y,z){const ix=Math.floor(x),iy=Math.floor(y),iz=Math.floor(z),fx=x-ix,fy=y-iy,fz=z-iz,s=t=>t*t*(3-2*t),u=s(fx),v=s(fy),w=s(fz);
 const c=(a,b,d)=>wsHash(ix+a,iy+b,iz+d),l=(a,b,t)=>a+(b-a)*t;
 return l(l(l(c(0,0,0),c(1,0,0),u),l(c(0,1,0),c(1,1,0),u),v),l(l(c(0,0,1),c(1,0,1),u),l(c(0,1,1),c(1,1,1),u),v),w)}
/* repaint one model's faces with a finish (the model is a fresh build, so its faces can be changed in place) */
/* patterns are painted as flat pieces laid on the faces (the game draws pieces "laid flat on another face" on top of it, see M.ov).
   Each face is cut into small cells; a cell whose pattern colour differs from the face gets a piece, runs of the same colour merged into one. */
const WSPT={
 camo:{cs:.009,on:'mga',f:(x,y,z,F)=>{const n=wsNoise(x*26+3,y*26,z*26)+.5*wsNoise(x*64,y*64+7,z*64);return n<.6?F.cv[0]:n>1.02?F.cv[1]:null}},
 tiger:{cs:.007,on:'mga',f:(x,y,z,F)=>Math.sin(z*62+x*14+Math.sin(y*30+z*8)*1.8+wsNoise(x*30,y*30,z*30)*2.4)>.5?F.s:null},
 digi:{cs:.014,on:'mgta',q:1,f:(x,y,z,F)=>{const n=wsNoise(x*26+1,y*26,z*26)*.72+wsNoise(x*80,y*80,z*80)*.28;return n<.36?F.cv[0]:n<.5?null:n<.63?F.cv[1]:F.cv[2]}},
 flame:{cs:.0065,on:'mta',f:(x,y,z,F,B)=>{const L=Math.max(.05,B.z1-B.z0),u=(B.z1-z)/L,w=Math.sin(y*80+x*36)*.5+.5,len=.3+.34*Math.pow(w,1.6)+wsNoise(x*36,y*36,z*18)*.12;if(u>len)return null;const k=u/len;return k<.42?F.fy:k<.78?F.fo:F.fr}},
 dam:{cs:.0045,on:'mt',f:(x,y,z,F)=>{const v=Math.sin(z*95+Math.sin(y*55+x*30)*2.4+wsNoise(x*24,y*24,z*24)*4.5);return v>.4?F.cv[0]:v<-.5?F.cv[1]:null}},
 circ:{cs:.006,on:'mta',q:1,f:(x,y,z,F)=>{const c=.006,a=Math.floor((y+x)/c),b=Math.floor(z/c),ht=a%7==0&&wsHash(a,Math.floor(z/.045),1.7)>.35,vt=b%9==0&&wsHash(b,Math.floor((y+x)/.045),2.3)>.45;if(!ht&&!vt)return null;if(ht&&vt)return F.cv[1];return wsHash(a+.3,b+.7,.9)>.93?['E',F.cv[2]]:F.cv[0]}},
 scale:{cs:.004,on:'mta',f:(x,y,z,F)=>{const S=.05,v=(y+x*.6)/S,row=Math.floor(v),u=z/S+(row%2?.5:0),dz=u-Math.floor(u)-.5,dv=v-row,d=Math.hypot(dz,dv*.9);return d>.44&&d<.62?F.cv[0]:d<.26&&dv>.04?F.cv[1]:null}},
 splat:{cs:.005,on:'mgta',f:(x,y,z,F)=>{const a=wsNoise(x*22+1,y*22,z*22)+.4*wsNoise(x*70,y*70,z*70),b=wsNoise(x*20+9,y*20+4,z*20)+.4*wsNoise(x*66+3,y*66,z*66),e=wsNoise(x*18+5,y*18+11,z*18)+.3*wsNoise(x*60,y*60+2,z*60);if(a>.98)return F.cv[0];if(b>1.0)return F.cv[1];if(e>.95)return F.cv[2];const h=wsHash(Math.floor(x/.005),Math.floor(y/.005),Math.floor(z/.005));return h>.97?F.cv[3]:null}},
 slash:{cs:.004,on:'mgta',q:1,f:(x,y,z,F,B,n)=>{const T=.07,ax=n?[Math.abs(n[0]),Math.abs(n[1]),Math.abs(n[2])]:[1,0,0],a=(ax[1]>ax[0]&&ax[1]>ax[2]?x:y)/T,b=(ax[2]>ax[0]&&ax[2]>ax[1]?x:z)/T,ia=Math.floor(a),ib=Math.floor(b);if(wsHash(ia,ib,6.7)<.5)return null;const u=b-ib,v=a-ia;if(v<.15||v>.85)return null;const w=.035*Math.sin(Math.PI*(v-.15)/.7);for(let k=0;k<3;k++){if(Math.abs(u-(.18+k*.2)-(v-.5)*.55)<w)return F.cv[0]}return null}},
 heart:{cs:.004,on:'mgta',q:1,f:(x,y,z,F,B,n)=>{const T=.036,ax=n?[Math.abs(n[0]),Math.abs(n[1]),Math.abs(n[2])]:[1,0,0],a=(ax[1]>ax[0]&&ax[1]>ax[2]?x:y)/T,b=(ax[2]>ax[0]&&ax[2]>ax[1]?x:z)/T,ia=Math.floor(a),ib=Math.floor(b);if(wsHash(ia,ib,4.1)<.55)return null;const sp=wsHash(ia,ib,8.3)>.8;const px=Math.floor((b-ib)*9)-1,py=Math.floor((1-(a-ia))*9)-1;if(px<0||py<0||px>6||py>5)return null;const HB=sp?['...X...','..XXX..','XXXXXXX','..XXX..','...X...','.......']:['.XX.XX.','XXXXXXX','XXXXXXX','.XXXXX.','..XXX..','...X...'];return HB[py][px]=='X'?(sp?['E',F.cv[1]]:F.cv[0]):null}},
 galaxy:{cs:.0065,on:'mgta',f:(x,y,z,F)=>{const c=.0065,h=wsHash(Math.floor(x/c)+.31,Math.floor(y/c)+.17,Math.floor(z/c)+.53);if(h>.982)return'star';const n=wsNoise(x*17,y*17+3,z*17)+.5*wsNoise(x*44,y*44,z*44);return n>.98?F.cv[0]:n<.55?F.cv[1]:null}}
};
function wsClass(q){const c=q.c;if(!c||c.length<3||WSHAND.has(c[0]+','+c[1]+','+c[2]))return null;
 const r=c[0],g=c[1],b=c[2],mx=Math.max(r,g,b),mn=Math.min(r,g,b),sat=mx?(mx-mn)/mx:0,lum=Math.min(1,(.3*r+.59*g+.11*b)/215);
 let hue=0;if(mx>mn){const d=mx-mn;hue=mx==r?((g-b)/d)%6:mx==g?(b-r)/d+2:(r-g)/d+4;hue*=60;if(hue<0)hue+=360}
 const k=q.e?'e':(mx-mn<=24||sat<.2)?'m':(hue>=12&&hue<=48&&lum<.66&&!(hue>=34&&lum>.5))?'g':(hue>=30&&hue<=60&&lum>=.5)?'t':'a';return{k,lum,sat}}
function wsPaint(M,fk){const F=WSF[fk];if(!F||!M||!M.F)return M;const n0=M.F.length,info=new Array(n0);
 let B={x0:1e9,x1:-1e9,y0:1e9,y1:-1e9,z0:1e9,z1:-1e9};
 for(let i=0;i<n0;i++){const q=M.F[i],c=wsClass(q);info[i]=c;if(!c)continue;
  for(const v of q.p||[]){if(v[0]<B.x0)B.x0=v[0];if(v[0]>B.x1)B.x1=v[0];if(v[1]<B.y0)B.y0=v[1];if(v[1]>B.y1)B.y1=v[1];if(v[2]<B.z0)B.z0=v[2];if(v[2]>B.z1)B.z1=v[2]}
  const lum=c.lum;let nc;
  if(c.k=='e'){const gl=F.gl||F.a[1];nc=wsLerp([gl[0]*.55|0,gl[1]*.55|0,gl[2]*.55|0],gl,Math.min(1,.4+lum*.8))}
  else if(c.k=='m')nc=wsLerp(F.m[0],F.m[1],lum);
  else if(c.k=='g')nc=wsLerp(F.g[0],F.g[1],Math.min(1,lum*1.5));
  else if(c.k=='t')nc=F.tm?wsLerp(F.m[0],F.m[1],lum):wsLerp(F.t[0],F.t[1],lum);
  else{nc=wsLerp(F.a[0],F.a[1],lum);if(F.ga&&c.sat>.45)q.e=1}
  q.c=nc}
 const DC=F.dc?wsDecal(M,info,n0,F.dc==2?WSFACE2:WSFACE):null;const P=F.pt&&WSPT[F.pt];if(!P)return M;
 const lerp3=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t];
 const gen=cs=>{const out=[];for(let i=0;i<n0;i++){const c=info[i],q=M.F[i];if(!c||(DC&&DC.has(i))||!P.on.includes(c.k)||!q.p||q.p.length<3)continue;
   const col=(x,y,z)=>{if(P.q){x=(Math.floor(x/cs)+.5)*cs;y=(Math.floor(y/cs)+.5)*cs;z=(Math.floor(z/cs)+.5)*cs}const r=P.f(x,y,z,F,B,q.n);if(!r)return null;if(r=='star')return{c:[255,255,255],e:1};if(r[0]=='E')return{c:wsLerp(r[1][0],r[1][1],.5+c.lum*.5),e:1};return{c:wsLerp(r[0],r[1],c.lum),e:0}};
   if(q.p.length!=4){let cx=0,cy=0,cz=0;for(const v of q.p){cx+=v[0];cy+=v[1];cz+=v[2]}const k=q.p.length,r=col(cx/k,cy/k,cz/k);if(r)out.push({i,p:q.p.map(v=>v.slice()),r});continue}
   const[p0,p1,p2,p3]=q.p,L1=Math.hypot(p1[0]-p0[0],p1[1]-p0[1],p1[2]-p0[2]),L2=Math.hypot(p3[0]-p0[0],p3[1]-p0[1],p3[2]-p0[2]);
   const n1=Math.max(1,Math.min(48,Math.ceil(L1/cs))),n2=Math.max(1,Math.min(48,Math.ceil(L2/cs)));
   const at=(s,t)=>lerp3(lerp3(p0,p1,s),lerp3(p3,p2,s),t);
   for(let b=0;b<n2;b++){let run=null,rs=0;const t0=b/n2,t1=(b+1)/n2;
    for(let a=0;a<=n1;a++){let r=null;if(a<n1){const m=at((a+.5)/n1,(b+.5)/n2);r=col(m[0],m[1],m[2])}
     const same=run&&r&&r.e==run.e&&r.c[0]==run.c[0]&&r.c[1]==run.c[1]&&r.c[2]==run.c[2];
     if(same)continue;if(run){const s0=rs/n1,s1=a/n1;out.push({i,p:[at(s0,t0),at(s1,t0),at(s1,t1),at(s0,t1)],r:run})}run=r;rs=a}}}
  return out};
 let cs=P.cs,pcs=gen(cs);for(let k=0;k<4&&pcs.length>1800;k++){cs*=Math.sqrt(pcs.length/1600);pcs=gen(cs)}
 for(const o of pcs){const q=M.F[o.i],f=Object.assign({},q,{p:o.p,c:o.r.c,bi:o.i});if(o.r.e)f.e=1;M.ov.push(M.F.length);M.F.push(f)}
 M.rk=null;return M}
/* the Idol decal: her face, as a sticker on the biggest flat side of the weapon on each side (left and right) */
const WSFACE={pal:[[255,250,252],[58,22,58],[255,126,182],[214,80,140],[255,196,222],[220,160,30],[255,214,60],[255,228,210],[34,20,52],[40,96,200],[255,255,255],[16,36,96],[70,160,255],[140,220,255],[120,70,110],[255,150,172],[240,120,150],[244,196,172],[168,50,80]],px:['..........................ABAA..................','.........................ABABBA.................','....................AAAAABCAAA..................','.................AAABBBBBCBBAAA.................','...............AABBBCCCCBCCCBBBAA...............','.............AABBCCCCCCCBCCCCCCBBAA.............','............ABBCCDDCCEECCECCCCCCCBBA............','..........AABBCCDEEEECCCCCCCCCCCCCBBAA..........','.........ACCCCDEECEEECCCCCCCCCCCCCCCCCA.........','.........ACCCDCCEECCCCCCCCCCCCCCCCCCCCA.........','........ABCCDCCCCCCCCCCCCCCCCCCCCCCCCCBA........','.......ABBCDCCCCCCCCCCCCCCCCCCCCCCCCCCBBA.......','.......ABCCDCCCCCCCCCCCCCCCCCCCCCCCCCCCBA.......','......ABCCDCCCCCCCCCCCCCCCCCCCCCCCCCCCCCBA......','......ABCDDFCCCCCCCCCCCCCCCCCCCCCCCCCCCCBA......','.....ABCCDDFCCCCCCCCCCCDCCCCCCCCCCDCCCCCCBA.....','.....ABCCCFGFCCCDCCCCCCDCCCCCDCCCCDCCCCCCBA.....','.....ABFFFFGFFFFDCCCCCDHDCCCCDCCCCDDCCCCCBA.....','....ABCCFFGGGFFCDDCCCCDHDCCCDHDCCDHDCCCCCCBA....','....ABCCCCFGFCCDHDCCCCDHDCCCDHDCCDHCDCCCCCBA....','....ABBCCCFFFCCDHHDCCCDHHDCCDHHDCDHCDCCCCBBA....','....ABBBBFFCFFCDHHDCCDHHHDCDHHHDCDHCCDCBBBBA....','....ABBCBFBCBFCDHHHDCDHHHDCDHHHDDHHBCDBBCBBA....','....ABBCCCBBBHDHIIIIIDHHHHDIIIIIDHHBBBCCCBBA....','....ABBCCCCCBIDIIIIIIIHHHHIIIIIIIHIBCCCCCBBA....','....ABBCCCCBHHIJJJJJJJIHHIJJJJJJJIHHBCCCCBBA....','.....ABCCCCBHHHJKKKJJJHHHHJKKKJJJHHHBCCCCBA.....','....ABBCCCCBHHHJKKLLJJHHHHJKKLLJJHHHBCCCCBBA....','....ABCCDCCBHHHJJLLLJJHHHHJJLLLJJHHHBCCDCCBA....','....ABCCCCCBHHHMMLLLMMHHHHMMLLLMMHHHBCCCCCBA....','....ABCCCCCBHHHMMLLLMMHHHHMMLLLMMHHHBCCCCCBA....','....ABCCCCCBHHHMMMMMKMHHHHMMMMMKMHHHBCCCCCBA....','....ABCCCCCCBHHNNNNNNNHHHHNNNNNNNHHBCCCCCCBA....','....ABCCDCCCBHHHNNNNNHHHHHHNNNNNHHHBCCCDCCBA....','....ABCCCCCCBHHHHOOOHHHHHHHHOOOHHHHBCCCCCCBA....','....ABCCCCCCCBPPQPHHHHHRHHHHHHPPQPBCCCCCCCBA....','....ABCCCCCCCBQPPPHHHHHHHHHHHHQPPPBCCCCCCCBA....','....ABCCCCCCCBBHHHHHHHSHHSHHHHHHHBBCCCCCCCBA....','....ABCCCCCCCBABHHHHHHHSSHHHHHHHBABCCCCCCCBA....','....ABCCCCCCCBAABHHHHHHHHHHHHHHBAABCCCCCCCBA....','...ABCCCCCCCCBA.ABBHHHHHHHHHHBBA.ABCCCCCCCCBA...','...ABCCCCCCCCBA..ABBBBBBBBBBBBA..ABCCCCCCCCBA...','...ABCCCCCCCCBA...AAABBBBBBAAA...ABCCCCCCCCBA...','...ABCCCCCCCCBA......AAAAAA......ABCCCCCCCCBA...','...ABCCCCCCCCBA..................ABCCCCCCCCBA...','...ABCCCCCCCCBA..................ABCCCCCCCCBA...','...ABBBBBBBBBBA..................ABBBBBBBBBBA...','....AAAAAAAAAA....................AAAAAAAAAA....']};
/* is this face out in the open? Short rays from points on it, straight out, must not hit any other face */
const WSFACE2={pal:[[255,250,252],[16,12,24],[40,38,62],[92,96,140],[24,22,40],[252,230,218],[230,44,56],[160,24,36],[150,18,30],[46,6,12],[232,58,46],[255,255,255],[255,176,80],[150,120,100],[110,60,80],[214,196,170],[246,232,212],[232,194,180],[130,46,60]],px:['................................................','........................................A.......','.......A............AAAAAAAA..........AABA......','......ABAAA......AAABBBBBBBBAAA....A.ABBBA......','.......ABBBAA..AABBBCCCCCCCCBBBAA.ACABBBA.......','.......ABBCBBAABBCCCCCCCCCCCCCCBBACCBBBBA.......','........ABCCCBBBCCCCCDDCCCDCCCCCCBCCCBBBA.......','.........ACCCCCCCDDDDCCCCCCCCCCCCCCCCBBBA.......','.........ACCCCCDDCDDCCCCCCCCCCCCCCCCCEBA........','.........ACCCCCCDDCCCCCCCCCCCCCCCCCCCEBA........','........ABCCCCCCCCCCCCCCCCCCCCCCCCCCCECA........','.......ABBCCCCCCCCCCCCCCCCCCCCCCCCCCCECBA.......','.......ABCCCCCCCCCCCCCCCCCCCCCCCCCCCCECBA.......','......ABCCECCCCCCCCCCCCCCCCCCCCCCCCCCECCBA......','......ABCCECCCCCCCCCCCCCCCCCCCCCCCCCCECCBA......','.....ABCCCECCCCCCCCCCCCCCCCCCCCCCCCCCECCCBA.....','.....ABCCCECCCCCCCCCCCCCCCCCCCCCCECCCECCCBA.....','.....ABCCCCECCCCCCCCCECCCCCECCCCCEECCECCCBA.....','....ABCCCCCECCCECCCCCEECCCCEECCCCEECCECCCCBA....','....ABCCCCCECCCECCCCEFECCCCEECCCEFFECECCCCBA....','....ABBCCCCECCEFECCCEFFECCEFFECCEFFECECCCBBA....','....ABBBBCCECCEFECCCEFFECCEFFECCEFFCEECBBBBA....','....ABBCBBBECCEFFECEFFFFECEEEEECEFFBEEBBCBBA....','....ABBCCCBECEFFFEEEEFFFECEFFFEEEFFBBECCCBBA....','....ABBCCCCCEEFEEECEFFFFFEFFFFFEFFFBCCGCCBBA....','....ABBCCCCBEEFFFFEFFFFFFEFFFFFFFFFFBCGCCBBA....','....ABCCCCCBEFFBBBBFFFFFFFFFFBBBBFFFBHGCCCBA....','....ABCCCCCBEFBBBBIBBBBFFBBBBBBBBBFFBHGCCCBA....','....ABCCCCCBFBFIIJBBBBBFFBBBBJJIIFBFBHCGCCBA....','....ABCCCCCBFFFKLLJJKKFFFFKLLJJKKFFFBHCGCCBA....','....ABCCCCCBFFFKKJJJKKFFFFKKJJJKKFFFBCHGCCBA....','....ABCCCCCBFFFKKJJJKKFFFFKKJJJKKFFFBCHGCCBA....','....ABCCCCCCBFFMMMMMLMFFFFMMMMMLMFFBCCHGCCBA....','....ABCCCCCCBFFFMMMMMFFFFFFMMMMMFFFBCCHGCCBA....','...ABCCCCCCCNNNNNNNOFFFFFFFFOOOFFFFBCCHCGCCBA...','...ABCCCCCCCNPQPQQNFFFFRFFFFFFFFFFBGCCHCGCCBA...','...ABCCCCCCCNQQPQPNFFFFFFFSFFFFFFFBCCCHCGCCBA...','...ABCCCCCCCNNNNNNNFFFFFFSFFFFFFFBBCCCHCGCCBA...','...ABCCCCCCCCBABFFFFFSSSSFFFFFFFBABCCCCHGCCBA...','...ABCCCCCCCCBAABFFFFFFLFFFFFFFBAABCCCCHGCCBA...','...ABCCCCCCCCBA.ABBFFFFFFFFFFBBA.ABCCCCHGCCBA...','...ABCCCCCCCCBA..ABBBBBBBBBBBBA..ABCCCCHCGCBA...','...ACCCCCBCCCA....AAABBBBBBAAA....ACCCBHCGCCA...','..ABCCCBBBBCCA.......AAAAAA.......ACCBBBBGCCBA..','..ABCCBBAABCCA....................ACCBAABGCCBA..','..ABCBBA..ABCA....................ACBA..ABBCBA..','..ABBAA...ABBA....................ABBA...AABBA..','..ABA......ABA....................ABA......ABA..']};
function wsOpen(M,n0,fi,q,C,N,Rt,U,rc,uc,sz){const h=sz*.35;let ok=0;
 for(const[a,b]of[[0,0],[-h,-h],[h,-h],[-h,h],[h,h]]){const o=[0,1,2].map(j=>C[j]+Rt[j]*(rc+a)+U[j]*(uc+b)+N[j]*.0015);let hit=false;
  for(let i=0;i<n0&&!hit;i++){if(i==fi)continue;const f=M.F[i];if(!f.p||f.p.length<3||!f.n||f.g==20||f.g==21)continue;const n=f.n,dn=n[0]*N[0]+n[1]*N[1]+n[2]*N[2];if(Math.abs(dn)<1e-6)continue;
   const p0=f.p[0],t=((p0[0]-o[0])*n[0]+(p0[1]-o[1])*n[1]+(p0[2]-o[2])*n[2])/dn;if(t<=0||t>.08)continue;const x=[o[0]+N[0]*t,o[1]+N[1]*t,o[2]+N[2]*t];
   let s0=0,inside=true;for(let k=0;k<f.p.length;k++){const A=f.p[k],B=f.p[(k+1)%f.p.length],e=[B[0]-A[0],B[1]-A[1],B[2]-A[2]],w=[x[0]-A[0],x[1]-A[1],x[2]-A[2]],c=[e[1]*w[2]-e[2]*w[1],e[2]*w[0]-e[0]*w[2],e[0]*w[1]-e[1]*w[0]],sg=Math.sign(c[0]*n[0]+c[1]*n[1]+c[2]*n[2]);if(sg==0)continue;if(!s0)s0=sg;else if(sg!=s0){inside=false;break}}
   if(inside)hit=true}
  if(!hit)ok++}
 return ok>=4}
/* a few weapons whose best panel the automatic pick misses: the left-side face to use */
const WSDF={'MP40':112,'Minigun':1};
function wsDecal(M,info,n0,IMG){IMG=IMG||WSFACE;const best={},used=new Set(),force=WSDF[M._wk];
 const sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],nrm=a=>{const l=Math.hypot(a[0],a[1],a[2])||1;return[a[0]/l,a[1]/l,a[2]/l]};
 const hid=new Set(M.hidG||[]);for(let i=0;i<n0;i++){const q=M.F[i],c=info[i];if(force!==undefined&&q.n&&q.n[0]<0&&i!==force)continue;if(!c||c.k=='e'||!q.p||q.p.length<4||!q.n||q.g==20||q.g==21||hid.has(q.g)||q.bi!==undefined)continue;const N=nrm(q.n);if(Math.abs(N[0])<.6||Math.abs(N[1])>.5)continue;
  let U=sub([0,1,0],N.map(v=>v*N[1]));U=nrm(U);const f=[-N[0],-N[1],-N[2]],Rt=nrm([f[1]*U[2]-f[2]*U[1],f[2]*U[0]-f[0]*U[2],f[0]*U[1]-f[1]*U[0]]);
  const C=[0,1,2].map(k=>q.p.reduce((s,v)=>s+v[k],0)/q.p.length);let r0=1e9,r1=-1e9,u0=1e9,u1=-1e9;for(const v of q.p){const d=sub(v,C),r=dot(d,Rt),u=dot(d,U);r0=Math.min(r0,r);r1=Math.max(r1,r);u0=Math.min(u0,u);u1=Math.max(u1,u)}
  const sz=Math.min(r1-r0,u1-u0)*.97,side=N[0]>0?1:-1;if(sz<.02)continue;if(i!==force&&!wsOpen(M,n0,i,q,C,N,Rt,U,(r0+r1)/2,(u0+u1)/2,sz))continue;
  /* score: how big the sticker looks in the normal first-person hold (the weapon sits low right, about .3 right, .2 down, .8 ahead);
     the side facing you (left) counts by its size on screen and how much of it is on screen; the far side just by its size (you see it when inspecting) */
    let sc=sz;if(side<0){const H=M.kind=='axe'||M.kind=='ham'?[.26,-.55,.7]:M.kind=='dag'||M.kind=='twin'||M.kind=='nin'?[0,-.12,.5]:[.3,-.2,.8];let on=0;const rc_=(r0+r1)/2,uc_=(u0+u1)/2;
     for(const[a,b2]of[[0,0],[-.45,-.45],[.45,-.45],[-.45,.45],[.45,.45]]){const v=[0,1,2].map(j=>C[j]+Rt[j]*(rc_+a*sz)+U[j]*(uc_+b2*sz));const X=v[0]+H[0],Y=v[1]+H[1],Z=v[2]+H[2];if(Z>.15&&Math.abs(X/Z)<.78&&Y/Z>-.42&&Y/Z<.42)on++}
     const Z=C[2]+H[2];sc=on/5*sz*sz/Math.max(.2,Z*Z)}if(!best[side]||sc>best[side].sc)best[side]={i,sz,sc,C,Rt,U,rc:(r0+r1)/2,uc:(u0+u1)/2}}
 for(const k in best){const b=best[k],q=M.F[b.i];/* a sticker covers what was painted there (screws, plates) */for(let j=0;j<n0;j++){const o=M.F[j];if(o.bi===b.i&&o.p){const z=o.p[0];o.p=o.p.map(()=>z.slice())}}const S=IMG.px.length,ps=b.sz/S,pt=(r,u)=>[0,1,2].map(j=>b.C[j]+b.Rt[j]*r+b.U[j]*u);used.add(b.i);
  for(let y=0;y<S;y++){const row=IMG.px[y],ut=b.uc+b.sz/2-y*ps,ub=ut-ps;let x=0;while(x<S){const ch=row[x];if(ch=='.'){x++;continue}let e=x+1;while(e<S&&row[e]==ch)e++;
    const rl=b.rc-b.sz/2+x*ps,rr=b.rc-b.sz/2+e*ps,col=IMG.pal[ch.charCodeAt(0)-65];M.ov.push(M.F.length);M.F.push(Object.assign({},q,{p:[pt(rl,ub),pt(rr,ub),pt(rr,ut),pt(rl,ut)],c:col.slice(),bi:b.i,e:0}));x=e}}}
 return used}
/* which skin is on a weapon: LOOT.ws maps weapon name -> item number; it only counts while you own it */
function wsGet(wk){try{const id=LOOT.ws&&LOOT.ws[wk];return id&&COS[id]&&COS[id].k==WSK_K&&COS[id].w==wk&&LOOT.o.includes(id)?id:0}catch(e){return 0}}
function wsSet(wk,id){if(!LOOT.ws||typeof LOOT.ws!='object')LOOT.ws={};if(id)LOOT.ws[wk]=id;else delete LOOT.ws[wk]}
/* worn / wear for any cosmetic, so the menus and the opening screen treat skins like hats */
function cosKey(id){const k=COS[id].k;return k=='hat'?'h':k=='title'?'t':'c'}
function cosWorn(id){const it=COS[id];if(!it)return false;return it.k==WSK_K?wsGet(it.w)==id:LOOT[cosKey(id)]==id}
function cosToggle(id){const it=COS[id];if(!it)return;if(it.k==WSK_K)wsSet(it.w,wsGet(it.w)==id?0:id);else{const k=cosKey(id);LOOT[k]=LOOT[k]==id?0:id}lootSave()}
function cosEqLbl(id){const s=COS[id]&&COS[id].k==WSK_K,w=cosWorn(id);return s?(w?'Equipped':'Equip'):(w?'Worn':'Wear it')}
/* Cosmetics: the weapon skins get their own section, one dropdown per weapon (open ones stay open when the list redraws) */
const WSOPEN=new Set();
function wsCard(id,refresh){const it=COS[id],has=LOOT.o.includes(id),eq=cosWorn(id),t=document.createElement('button');
 t.style.cssText='min-width:0;width:min(13vmin,96px);padding:.7vmin;text-align:center;display:flex;flex-direction:column;align-items:center;gap:.5vmin;border-color:'+(eq?'#fff':has?RAR[it.r][1]:'#2a2740')+(has?'':';opacity:.9');
 t.title=it.n+' ('+RAR[it.r][0]+'): '+it.d;const ic=lootIcon(id,64);/* a lighter backdrop so dark finishes (Hot Rod, Rebel) still read; skins you don't have yet are shown faded, not blacked out */ic.style.cssText='display:block;width:100%;aspect-ratio:1;background:radial-gradient(circle at 50% 45%,#6a6290,#2c2846 75%);image-rendering:pixelated'+(has?'':';filter:saturate(.5) brightness(.8)');t.appendChild(ic);
 const nn=document.createElement('b');nn.style.cssText='font-size:min(2.1vmin,13px);margin:.4vmin 0 0;color:'+RAR[it.r][1];nn.textContent=WSF[it.f].n;t.appendChild(nn);
 const st=document.createElement('span');st.style.cssText='font-size:min(1.8vmin,11px)';st.textContent=eq?'EQUIPPED':has?'Click to equip':RAR[it.r][0]+' - not found';t.appendChild(st);
 t.onclick=()=>{if(!has)return;cosToggle(id);refresh()};return t}
function wsMenuSection(col,list,refresh){if(!list||!list.length)return;try{stStyle();sfStyle()}catch(e){}const own=list.filter(i=>LOOT.o.includes(i)).length;
 const h=document.createElement('h2');h.style.cssText='margin:1vmin 0;color:var(--ac);font-size:min(3vmin,20px);font-weight:600';h.textContent='Weapon skins ('+own+'/'+list.length+')';col.appendChild(h);
 /* the same folding paper cards as the Settings screen (.stw .sc) */
 const box=document.createElement('div');box.className='stw';box.style.width='min(96vw,1000px)';box.style.alignSelf='center';box.style.margin='0 auto';col.appendChild(box);
 /* as wide as the rows of hat / cape / title cards above it */
 const fit=()=>{try{const gr=h.previousElementSibling;if(!gr||!gr.children.length)return;let l=1e9,r=-1e9;for(const c of gr.children){const b=c.getBoundingClientRect();l=Math.min(l,b.left);r=Math.max(r,b.right)}if(r>l)box.style.width=Math.round(r-l)+'px'}catch(e){}};requestAnimationFrame(fit);
 const by={};for(const id of list)(by[COS[id].w]||(by[COS[id].w]=[])).push(id);
 for(const wk of WT.map(w=>w.t)){const ids=by[wk];if(!ids)continue;ids.sort((a,b)=>COS[a].r-COS[b].r||a-b);
  const d=document.createElement('details');d.className='sc';d.open=WSOPEN.has(wk);d.ontoggle=()=>{d.open?WSOPEN.add(wk):WSOPEN.delete(wk)};
  const sm=document.createElement('summary'),n=ids.filter(i=>LOOT.o.includes(i)).length,eq=wsGet(wk);
  const nm=document.createElement('span');nm.textContent=wk;
  const rt=document.createElement('span');rt.style.cssText='margin-left:auto;margin-right:14px;letter-spacing:.08em;opacity:.75';rt.textContent=n+'/'+ids.length+(eq?'  ·  '+WSF[COS[eq].f].n:'');
  sm.appendChild(nm);sm.appendChild(rt);d.appendChild(sm);
  const gr=document.createElement('div');gr.style.cssText='display:flex;flex-wrap:wrap;gap:1.2vmin;justify-content:center;padding:12px 0 6px';d.appendChild(gr);
  /* the cards (and their pictures) are only made when the dropdown is first opened */
  const fill=()=>{if(gr.childElementCount)return;for(const id of ids)gr.appendChild(wsCard(id,refresh))};if(d.open)fill();d.addEventListener('toggle',()=>{if(d.open)fill()});box.appendChild(d)}}
/* the icon: the skinned model seen from the side, barrel to the right, inked round the edge like the power badges */
function wsIcon(id,px){const S=px||64,c=document.createElement('canvas');c.width=c.height=S;const x=c.getContext('2d');const it=COS[id];if(!it)return c;
 try{const sv=R;let w;R=Math.random;try{w=genW(WT.find(t=>t.t==it.w))}finally{R=sv}
  const M0=vmBuild({k:w.k,hue:w.hue||0,m:w.m});M0._wk=w.k;const M=wsPaint(M0,it.f),ya=it.w=='Reaper axe'?-.25:-1.25,pa=.32,cy=Math.cos(ya),sy=Math.sin(ya),cp=Math.cos(pa),sp=Math.sin(pa),L=[-.3,.8,-.5];
  const pr=v=>{const x1=v[0]*cy-v[2]*sy,z1=v[0]*sy+v[2]*cy,y2=v[1]*cp-z1*sp,z2=v[1]*sp+z1*cp;return[x1,-y2,z2]};
  const nr=n=>{const x1=n[0]*cy-n[2]*sy,z1=n[0]*sy+n[2]*cy;return[x1,n[1]*cp-z1*sp,n[1]*sp+z1*cp]};
  const fs=[];let a=1e9,b=1e9,A=-1e9,B=-1e9;
  for(const f of M.F){if(!f||!f.p||f.p.length<3||f.g==20||f.g==21||!f.c)continue;if(WSHAND.has(f.c[0]+','+f.c[1]+','+f.c[2]))continue;const q=f.p.map(pr),n=f.n?nr(f.n):[0,0,1];if(n[2]>.02)continue;
   let z=0;for(const v of q){z+=v[2];if(v[0]<a)a=v[0];if(v[0]>A)A=v[0];if(v[1]<b)b=v[1];if(v[1]>B)B=v[1]}fs.push({q,z:z/q.length-(f.bi!==undefined?1e-4:0),n,c:f.c,e:f.e})}
  if(!fs.length)return c;fs.sort((p,q)=>q.z-p.z);
  const sc=S*.8/Math.max(A-a,B-b,1e-3),ox=S/2-(a+A)/2*sc,oy=S/2-(b+B)/2*sc;
  const path=f=>{x.beginPath();f.q.forEach((v,i)=>i?x.lineTo(ox+v[0]*sc,oy+v[1]*sc):x.moveTo(ox+v[0]*sc,oy+v[1]*sc));x.closePath()};
  x.lineJoin='round';x.lineWidth=Math.max(2,S*.045);x.strokeStyle=x.fillStyle='#1a1424';for(const f of fs){path(f);x.stroke();x.fill()}
  for(const f of fs){const lt=f.e?1.15:.55+.5*Math.max(0,-(f.n[0]*L[0]+f.n[1]*L[1]+f.n[2]*L[2])),col=f.c.map(v=>Math.round(Math.min(255,v*lt)));path(f);x.fillStyle=`rgb(${col})`;x.fill();x.lineWidth=.6;x.strokeStyle=`rgb(${col})`;x.stroke()}
 }catch(e){}
 return c}
addEventListener('load',()=>{
 /* the model: a skinned weapon builds and caches under its own key (index.html adds w.sk to the cache key) */
 try{const _b=vmBuild;vmBuild=function(w){const M=_b.apply(this,arguments);try{if(w&&w.sk&&COS[w.sk]){M._wk=w.k;wsPaint(M,COS[w.sk].f)}}catch(e){}return M}}catch(e){}
 try{const _d=vmDraw;vmDraw=function(bx,by,w){try{if(w&&w.k){const id=w.cg&&w.cgSk!==undefined?w.cgSk:wsGet(w.k);/* 0.9.526: a custom gun keeps the skin picked when it was made */if(w.sk!==id)Object.defineProperty(w,'sk',{value:id,writable:true,configurable:true,enumerable:false})}}catch(e){}return _d.apply(this,arguments)}}catch(e){}
 /* saving: LOOT.ws rides along in ld_loot; reload it here, checked against what you own */
 try{const _l=lootLoad;lootLoad=function(){const r=_l.apply(this,arguments);try{const j=JSON.parse(localStorage.getItem('ld_loot')||'null');LOOT.ws={};if(j&&j.ws&&typeof j.ws=='object')for(const k in j.ws){const id=j.ws[k]|0;if(COS[id]&&COS[id].k==WSK_K&&COS[id].w==k&&LOOT.o.includes(id))LOOT.ws[k]=id}}catch(e){}return r};lootLoad()}catch(e){}
 /* 0.9.489: every cosmetic picture is drawn once and kept; opening Cosmetics again just copies them (building 133 skinned weapon models each time made it slow) */
 try{const _i=lootIcon,IC={};lootIcon=function(id,px){const k=id+'|'+(px||64);let src=IC[k];if(!src){src=COS[id]&&COS[id].k==WSK_K?wsIcon(id,px):_i.apply(this,arguments);IC[k]=src}
   const c=document.createElement('canvas');c.width=src.width;c.height=src.height;const g=c.getContext('2d');g.imageSmoothingEnabled=false;g.drawImage(src,0,0);return c}}catch(e){}
});
/* Cosmetics: coloured text (item names, rarity colours, counts, headings) gets a thin dark outline so it reads on the paper cards */
addEventListener('load',()=>{try{const st=document.createElement('style');st.id='cosol';const c='rgba(20,12,34,.8)',o='-.75px -.75px 0 '+c+',.75px -.75px 0 '+c+',-.75px .75px 0 '+c+',.75px .75px 0 '+c+',0 .75px 0 '+c+',0 -.75px 0 '+c+',.75px 0 0 '+c+',-.75px 0 0 '+c;
 st.textContent='#lcol b,#lcol h2,#lbn b{text-shadow:'+o+'}#lcol .stw details.sc>summary{text-shadow:none}';document.head.appendChild(st)}catch(e){}});
