/* ===== pbstom.js (0.9.446): two simple powers =====
   Point Blank (pbk): hits on monsters within 2 tiles deal 25% more damage (50% with two).
   Iron Stomach (istm): hearts heal 50% more (100% with two). Also covers the open world's bandages, without saying so. */

const pbkN=()=>typeof P=='object'&&P&&P.pw?Math.min(2,P.pw.pbk|0):0;
const istmN=()=>typeof P=='object'&&P&&P.pw?Math.min(2,P.pw.istm|0):0;
/* heals from hearts and bandages go through this (index.html and openworld.js) */
function htMul(){return 1+.5*istmN()}

function pbkShopIcon(id){try{const B=vmBox,S=shSph,
 Y=(x,y,z,r,l,c,o)=>vmCyl(x,y,z,r,l,c,Object.assign({ax:'y',n:12},o)),Z=(x,y,z,r,l,c,o)=>vmCyl(x,y,z,r,l,c,Object.assign({ax:'z',n:14},o)),
 X=(x,y,z,r,l,c,o)=>vmCyl(x,y,z,r,l,c,Object.assign({ax:'x',n:12},o));
 if(id=='pbk'){/* a shotgun shell fired right up against a target */
  const RD=[200,30,40],WH=[240,234,220],BR=[196,150,60],BRD=[150,108,40],OR=[255,170,60],YE=[255,230,120];
  return[...Y(.06,.004,0,.11,.008,[70,60,50]),
   ...Z(.06,.13,0,.11,.02,RD),...[1,-1].flatMap(q=>[...Z(.06,.13,.008*q,.085,.008,WH),...Z(.06,.13,.012*q,.06,.008,RD),...Z(.06,.13,.016*q,.035,.008,WH),...Z(.06,.13,.02*q,.014,.008,RD)]),
   ...B(.06,.04,-.02,.02,.08,.02,[110,80,50]),
   ...X(-.09,.13,.07,.026,.09,RD),...X(-.145,.13,.07,.028,.025,BR),...X(-.158,.13,.07,.031,.006,BRD),
   ...S(-.03,.13,.07,.03,OR),...S(-.015,.13,.075,.018,YE),...B(-.02,.165,.07,.004,.03,.004,YE,{rz:-.6}),...B(-.02,.095,.07,.004,.03,.004,YE,{rz:.6})]}
 if(id=='istm'){/* a heart strapped in iron bands and rivets */
  const RD=[210,40,56],RH=[240,90,100],IR=[120,124,134],ID=[78,80,90],RV=[190,194,204],s=1.3,y=.04;
  const heart=[...S(-.032*s,y+.07*s,0,.05*s,RD,{sz:.8}),...S(.032*s,y+.07*s,0,.05*s,RD,{sz:.8}),...vmCyl(0,y,0,0,.085*s,RD,{ax:'y',n:12,r2:.082*s,sy:1}),...B(0,y+.075*s,0,.07*s,.05*s,.07*s,RD)];
  return[...Y(0,.004,0,.1,.008,[60,56,62]),...heart,...S(-.05,y+.12,.03,.016,RH),
   ...B(0,y+.065,0,.2,.024,.1,IR),...B(0,y+.065,.051,.2,.006,.004,ID),...B(0,y+.12,0,.026,.12,.1,IR),
   ...S(-.07,y+.065,.052,.007,RV),...S(.07,y+.065,.052,.007,RV),...S(0,y+.15,.052,.007,RV),...S(0,y+.09,.052,.007,RV)]}
 return null}catch(e){return null}}

addEventListener('load',()=>{try{
 const vs=()=>typeof DM!='undefined'&&DM&&!(typeof CO=='function'&&CO());
 POW.push({id:'pbk',n:'Point Blank',get sp(){return vs()},d:'Hits on monsters within 2 tiles deal 25% more damage.'});
 POW.push({id:'istm',n:'Iron Stomach',get sp(){return vs()},d:'Hearts heal 50% more.'});
 try{CAPN.pbk=2;CAPN.istm=2;STK.pbk=n=>'+'+(Math.min(2,n)*25)+'% damage within 2 tiles';STK.istm=n=>'hearts heal '+(Math.min(2,n)*50)+'% more'}catch(er){}

 {const _h=hit;hit=function(e,a,w){try{const n=pbkN();if(n&&typeof a=='number'&&a>0&&e&&!e.dead&&Math.hypot(e.x-P.x,e.y-P.y)<=2*(typeof SW!='undefined'&&SW?SW.SC:1))a*=1+.25*n}catch(er){}return _h(e,a,w)}}

 {const _si=shIcon0;shIcon0=function(id,col,dk){if(id=='pbk'||id=='istm'){const m=pbkShopIcon(id);if(m)return m}return _si(id,col,dk)}}
}catch(er){console.error('pbstom.js',er)}});
