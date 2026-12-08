/* ===== bloodymess.js (0.9.439): the Bloody Mess power =====
   The card: headshots and critical hits (the head hits the game calls HEADSHOT / CRITICAL HIT, LZN==3) deal 20% more damage.
   What the card doesn't say: while you have it, monsters die messier (ordinary deaths become the burst-apart kind, and every
   gore burst gets a second, silent pass of blood and gibs), people bleed more (a second silent gore pass on their ragdoll,
   and a 40% chance to lose a limb), and every ragdoll is thrown twice as hard. All of that is only how your own game draws it. */

let BMGO=0;const BMRK=[3,1.8];
const bmHas=()=>typeof P=='object'&&P&&P.pw&&(P.pw.bmess|0)>0;
function bmQuiet(fn){/* run a second gore pass without its sounds (snd() returns early during the benchmark) */const was=BN.on;BN.on=1;try{fn()}catch(e){}finally{BN.on=was}}

/* its shop model: a cracked skull dripping blood over a puddle */
function bmShopIcon(){try{const B=vmBox,Z=(x,y,z,r,l,c,o)=>vmCyl(x,y,z,r,l,c,Object.assign({ax:'z',n:12},o)),Y=(x,y,z,r,l,c,o)=>vmCyl(x,y,z,r,l,c,Object.assign({ax:'y',n:12},o)),
 BO=[238,232,214],BS=[200,192,170],BK=[30,22,30],RD=[190,16,34],RH=[236,52,64];
 const m=[...Y(0,.004,0,.11,.008,RD),...Y(.05,.006,.03,.04,.006,RH),
  ...B(0,.1,0,.13,.11,.11,BO),...B(0,.16,0,.11,.03,.1,BO),...B(0,.04,.01,.09,.04,.08,BS),
  ...B(-.03,.105,.056,.032,.032,.004,BK),...B(.03,.105,.056,.032,.032,.004,BK),...B(0,.075,.056,.014,.02,.004,BK),
  ...B(-.03,.04,.051,.008,.018,.004,BK),...B(0,.04,.051,.008,.018,.004,BK),...B(.03,.04,.051,.008,.018,.004,BK),
  ...B(.035,.155,.056,.004,.04,.004,BK,{rz:.5}),
  ...B(-.04,.165,.058,.03,.022,.004,RD),...B(-.045,.135,.058,.01,.05,.004,RD),...B(.045,.17,.058,.02,.014,.004,RD),...B(.05,.13,.058,.008,.07,.004,RD),...B(-.062,.12,.0,.008,.09,.01,RD)];
 return m}catch(e){return null}}

addEventListener('load',()=>{try{
 POW.push({id:'bmess',n:'Bloody Mess',get sp(){return typeof DM!='undefined'&&DM&&!(typeof CO=='function'&&CO())},d:'Headshots and critical hits deal 20% more damage.'});
 try{UNIQ.add('bmess')}catch(e){}

 /* +20% on head hits */
 {const _h=hit;hit=function(e,a,w){if(bmHas()&&LZN==3&&typeof a=='number'&&a>0&&e&&!e.dead)a*=1.2;return _h(e,a,w)}}

 /* monsters: the ordinary deaths burst apart instead, and every burst gets a silent second pass */
 {const _k=gKill;gKill=function(e){const K=_k(e);try{if(BMGO&&K&&(K.k=='std'||K.k=='drop'))K.k='pulp'}catch(er){}return K}}
 {const _g=goreBurst;goreBurst=function(e){if(!bmHas()||BMGO)return _g(e);BMGO=1;try{_g(e);bmQuiet(()=>_g(e))}finally{BMGO=0}}}

 /* people: a silent second gore pass, a 40% chance to lose a limb, and the body thrown twice as hard */
 {const _rs=ragSpawn;ragSpawn=function(e,mode){const n0=RAG.length,last0=RAG[RAG.length-1];const r=_rs(e,mode);
   try{if(!bmHas())return r;const rr=RAG[RAG.length-1];if(!rr||rr===last0||rr.gib)return r;
    /* 0.9.455: thrown much harder: three times the push away from the shot and 1.8 times the lift, so bodies actually fly (doubling it left them sliding a few inches) */
    for(const p of rr.pts){p.px=p.x-(p.x-p.px)*BMRK[0];p.py=p.y-(p.y-p.py)*BMRK[0];p.ph=p.h-(p.h-p.ph)*BMRK[1]}
    const hx=(e.kbx||e.x-P.x)||1,hy=(e.kby||e.y-P.y)||0,hl=Math.hypot(hx,hy)||1;
    if(state=='play'||state=='dead'){bmQuiet(()=>hGore(rr,e,hx/hl,hy/hl,mode));if(Math.random()<.4){const parts=[5,6,1,2];bmQuiet(()=>ragSever(rr,parts[(Math.random()*4)|0],hx/hl,hy/hl))}}
   }catch(er){}return r}}

 /* the shop shelf model */
 {const _si=shIcon0;shIcon0=function(id,col,dk){if(id=='bmess'){const m=bmShopIcon();if(m)return m}return _si(id,col,dk)}}
}catch(er){console.error('bloodymess.js',er)}});
