/* ===== 0.9.381 run modifiers: right-click "Roll a run" or "Co-op" on the main menu to pick some. Each one gives you something and costs you something. =====
   Co-op: the host's picks travel with the lobby settings (CFG.mods) and apply to everyone. */
const RMODS=[
 {k:'arsenal',n:'Arsenal',g:'Pick any weapon in the game to start.',c:'Enemies have 50% more health.'},
 {k:'bounty',n:'Bounty',g:'You earn double money.',c:'Enemies hit twice as hard.'},
 {k:'thin',n:'Thin crowds',g:'Half as many enemies per floor.',c:'You earn no money and can\'t buy anything from shops.'},
 {k:'twin',n:'Twin powers',g:'Two power picks after every floor.',c:'Enemies have double health.'},
 {k:'free',n:'Free shops',g:'Everything in every shop is free.',c:'Enemies move three times as fast.'}];
let RMOD=null,RMPEND=null,RMP=null,RMLAST=0;
const rmOn=k=>!!(RMOD&&RMOD[k]),RMC=x=>rmOn('free')&&!rmOn('thin')?0:x;
function rmClean(m){if(!m||typeof m!='object')return null;const o={};let n=0;for(const d of RMODS)if(m[d.k]){o[d.k]=1;n++}return n?o:null}
function rmList(m){return RMODS.filter(d=>m&&m[d.k]).map(d=>d.n).join(', ')}
/* enemies: touched once, the first time they think */
function rmEnemy(e){e.rmd=1;if(e.owc||e.pac||e.ally)return;let hp=1;if(rmOn('arsenal'))hp*=1.5;if(rmOn('twin'))hp*=2;if(hp!=1){e.hp*=hp;e.mhp=(e.mhp||e.hp/hp)*hp}if(rmOn('bounty')&&e.dmg)e.dmg*=2;if(rmOn('free')&&e.spd)e.spd*=3}
/* money: anything you earn is doubled (Bounty) or taken back (Thin crowds); spending and the co-op money sync are left alone */
function rmTick(){if(!RMOD||!P)return;if(P!==RMP){RMP=P;if(rmOn('thin'))P.money=0;RMLAST=P.money|0;return}const m=P.money|0,d=m-RMLAST;if(d>0){if(rmOn('thin'))P.money=RMLAST;else if(rmOn('bounty'))P.money=Math.min(MAXM(),m+d)}RMLAST=P.money|0}
function rmSync(){RMLAST=P?P.money|0:0}
/* half the floor's enemies: every other one that is not a boss (the same ones on every co-op machine) */
function rmThin(){if(!rmOn('thin'))return;let k=0;E=E.filter(e=>{if(e.boss||e.pac||e.owc||e.ally||e.dead)return true;return(k++)%2==0})}
/* the menu */
function rmMenu(coop){const sel=Object.assign({},RMPEND||{});state='menu';ov.style.display='flex';
 const draw=()=>{ov.innerHTML=`<h1 class="pkh">Run modifiers</h1><p class="pkp">${coop?'Co-op: everyone in your lobby plays with these.':'Pick any, or none.'} Each one gives and takes.</p><div id="cards" class="pk"></div><div style="display:flex;gap:2vmin;margin-top:1vmin"><button id="rmgo" class="go">${coop?'Open co-op lobby':'Roll a run'}</button><button id="rmbk">Back</button></div>`;
  const c=ov.querySelector('#cards');for(const d of RMODS){const b=document.createElement('button');const on=!!sel[d.k];if(on)b.classList.add('rare');
   b.innerHTML=`<b>${on?'&#10003; ':''}${d.n}</b><span><span style="color:#2f7a3a">+ ${d.g}</span><br><span style="color:#9a2a2a">- ${d.c}</span></span>`;b.onclick=()=>{if(sel[d.k])delete sel[d.k];else sel[d.k]=1;snd(on?420:700,.06,'triangle',.05,on?-80:200);draw()};c.appendChild(b)}
  ov.querySelector('#rmbk').onclick=()=>{title()};
  ov.querySelector('#rmgo').onclick=()=>{RMPEND=rmClean(sel);if(coop){CFG.mods=RMPEND;try{RMWANT=RMPEND}catch(e){}coopMenu()}else newRun('')}};draw()}
addEventListener('load',()=>{
 {const _t=title;title=function(...a){RMOD=null;const r=_t(...a);rmBind();return r}}
});
function rmBind(){try{const go=document.getElementById('go'),co=document.getElementById('coop');
   if(go){go.onclick=()=>{RMPEND=null;newRun('')};go.oncontextmenu=e=>{e.preventDefault();rmMenu(0)};go.title='Right-click: run modifiers'}
   if(co){const oc=co.onclick;co.onclick=()=>{RMPEND=null;CFG.mods=null;try{RMWANT=null}catch(e){}oc&&oc()};co.oncontextmenu=e=>{e.preventDefault();rmMenu(1)};co.title='Right-click: run modifiers'}}catch(er){}}
addEventListener('load',()=>{
 {const _n=newRun;newRun=function(mt){const m=RMPEND;RMPEND=null;CFG.mods=null;RMOD=m;RMP=null;return _n(mt)}}
 {const _u=update;update=function(dt){_u(dt);try{rmTick()}catch(er){}}}
 {const _s=startFloor;startFloor=function(...a){const r=_s(...a);try{if(!(typeof OW!='undefined'&&OW))rmThin()}catch(er){}return r}}
 {const _o=owStart;owStart=function(...a){RMOD=null;RMPEND=null;return _o(...a)}}
 rmBind()});
