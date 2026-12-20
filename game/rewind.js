/* ===== rewind.js (0.9.437): the Rewind power =====
   Hits have a 5% chance to make the target walk backwards for 1s; it stacks to 3 (2s, 3s).
   A rewound monster still faces you but moonwalks away: its brain is run against a stand-in of you mirrored through it, so it walks,
   turns and even shoots the wrong way, and anything it does to the stand-in does nothing. Bosses are immune.
   A little rewind sign (two pixel arrows) floats over it while it lasts.
   Co-op: the host runs the monsters, so a guest's lucky hit is sent as 'kdr' k:'v'; whoever rolls it tells everyone, so all screens show the sign. */

let RWD={mesh:null};
const rwdN=()=>typeof P=='object'&&P&&P.pw?Math.min(3,P.pw.rwd|0):0;
const rwdCan=e=>e&&!e.dead&&!e.boss&&!e.pac&&e.hp>0;

/* start (or lengthen) a rewind on a monster */
function rwdStart(e,secs){if(!rwdCan(e))return;e.rwdT=Math.max(e.rwdT||0,T+secs);e.rwdS=secs}
function rwdNet(e,secs){try{if(typeof CO=='function'&&CO()&&typeof netSend=='function'&&e.nid!==undefined)netSend({t:'kdr',fl,k:'v',n:e.nid,a:secs})}catch(er){}}

/* the floating sign: two pixel-stepped arrows pointing left, glowing cyan with an ink back */
function rwdMesh(){if(RWD.mesh)return RWD.mesh;try{const B=vmBox,CY=[120,236,255],INK=[26,20,36],m=[];
 const tri=(x0)=>{for(let i=0;i<4;i++){const h=.025+i*.025;/* short end first: the point is on the left */m.push(...B(x0+i*.022,0,0,.022,h,.02,CY,{e:1}),...B(x0+i*.022,0,-.012,.03,h+.018,.008,INK))}};
 tri(-.095);tri(-.005);RWD.mesh=m}catch(er){RWD.mesh=null}return RWD.mesh}

/* its shop model: a VHS tape with a rewind label */
function rwdShopIcon(){try{const B=vmBox,Z=(x,y,z,r,l,c,o)=>vmCyl(x,y,z,r,l,c,Object.assign({ax:'z',n:12},o)),BK=[34,32,42],DG=[70,72,84],WH=[236,236,230],CY=[120,236,255],PK=[240,120,170];
 const m=[...B(0,.075,0,.21,.13,.034,BK),...B(0,.075,.018,.17,.06,.004,DG),...Z(-.045,.075,.02,.026,.006,WH),...Z(.045,.075,.02,.026,.006,WH),...Z(-.045,.075,.024,.009,.004,BK),...Z(.045,.075,.024,.009,.004,BK),
  ...B(0,.125,.018,.15,.022,.004,PK)];
 for(const x0 of[-.03,.005])for(let i=0;i<3;i++){const h=.006+i*.005;m.push(...B(x0+i*.008,.125,.021,.008,h,.003,CY,{e:1}))}
 return m}catch(er){return null}}

addEventListener('load',()=>{try{
 /* the card */
 POW.push({id:'rwd',n:'Rewind',get sp(){return typeof DM!='undefined'&&DM&&!(typeof CO=='function'&&CO())},d:'Hits have a 5% chance to make the target walk backwards for 1s.'});
 try{CAPN.rwd=3;STK.rwd=n=>'rewound targets walk backwards for '+Math.min(3,n)+'s'}catch(er){}

 /* the roll, on your own hits (a co-op guest asks the host) */
 {const _h=hit;hit=function(e,a,w){const r=_h(e,a,w);try{const n=rwdN();if(n&&rwdCan(e)&&!(e.rwdT>T)&&Math.random()<.05){rwdStart(e,n);rwdNet(e,n)}}catch(er){}return r}}

 /* the moonwalk: think against a mirrored stand-in, then look back at the real player */
 {const _ar=aiRun;aiRun=function(e,dt,ts,SCF){if(!(e.rwdT>T)||e.dead||!rwdCan(e)||e.ift)return _ar(e,dt,ts,SCF);
   let tx=P.x,ty=P.y,tz=P.z||0;try{if(typeof HOSTCO=='function'&&HOSTCO()&&typeof RP!='undefined'){let bd=!(P.deadT>0)&&!P.down?(P.x-e.x)**2+(P.y-e.y)**2:1e9;for(const p of RP){if(p.dead||p.insh||p.dn)continue;const d=(p.x-e.x)**2+(p.y-e.y)**2;if(d<bd){bd=d;tx=p.x;ty=p.y;tz=p.z||0}}}}catch(er){}
   try{if(typeof RMOD!='undefined'&&RMOD&&!e.rmd)rmEnemy(e)}catch(er){}
   const sv=P,mx=2*e.x-tx,my=2*e.y-ty;e.aggro=1;
   P={x:mx,y:my,z:tz,cz:tz,a:0,pt:0,pw:{},inv:0,dv:0,deadT:0,hp:100,mhp:100,am:1,rt:{rwd:1},mom:0,lk:0,rf:1,sp:1,dm:1,hit:0,hurt:0,last:0};
   try{aiStep(e,dt,ts,SCF)}finally{P=sv}
   e.fa=Math.atan2(ty-e.y,tx-e.x);e.fa2=e.fa}}
 /* whatever it does to the mirrored stand-in goes nowhere */
 {const _ch=coopHurt;coopHurt=function(rt,d){if(rt&&rt.rwd)return;return _ch(rt,d)}}

 /* the sign over rewound monsters */
 {const _l=swList;swList=function(){const L=_l();try{const m=rwdMesh();if(m)for(const e of E){if(!(e.rwdT>T)||e.dead)continue;const sc=e.sc||1,a=Math.atan2(e.y-P.y,e.x-P.x);
   L.push({q:12,cr:{x:e.x,y:e.y,z:(e.z||0)+1.15*sc+.1+.04*Math.sin(T*6),s:1.6,yaw:Math.PI/2-a+Math.PI,mesh:m,life:99,flash:0},x:e.x,y:e.y})}}catch(er){}return L}}

 /* the shop shelf model */
 {const _si=shIcon0;shIcon0=function(id,col,dk){if(id=='rwd'){const m=rwdShopIcon();if(m)return m}return _si(id,col,dk)}}

 /* co-op: someone else's roll */
 {const _kn=kdNet;kdNet=function(o){if(o&&o.k=='v'){if(o.fl==fl&&typeof NIDMAP!='undefined'){const e=NIDMAP[o.n|0];if(e)rwdStart(e,Math.max(1,Math.min(3,+o.a||1)))}return}return _kn(o)}}

}catch(er){console.error('rewind.js',er)}});
