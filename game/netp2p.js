/* ===== netp2p.js (0.9.517): multiplayer with join codes, in the browser and the desktop app alike.
   The host's own game runs the multiplayer server (server.js, built into srvweb.js) right in the page. Players connect to it straight
   from their browser or desktop app over WebRTC data channels; there is no server of ours in between, which is why it works on a
   static site like Neocities. Connecting takes one exchange of codes:
     1. the host makes an invite code and sends it (Discord, a text, anything),
     2. the friend pastes it and gets a reply code to send back,
     3. the host pastes the reply, and the friend is in the lobby.
   Google's public STUN servers are used to find each side's address. Some strict networks (some mobile data, school and work
   wifi) can't be reached this way without a paid relay; then the connection simply times out with a message.
   Everything above the connection is the game's normal multiplayer: the same messages, the same server checks, the same lobby. ===== */
var P2P={wss:null,srv:null,inv:null,n:0,dc:null,jpc:null,draft:'',jcode:'',jmsg:''};
const P2P_ICE={iceServers:[{urls:['stun:stun.l.google.com:19302','stun:stun1.l.google.com:19302','stun:stun2.l.google.com:19302']}]};
const P2P_CH=60000;
function p2pOK(){return typeof RTCPeerConnection=='function'&&typeof ARB_SERVER!='undefined'}

/* ---- the server's side of a connection, shaped like a 'ws' library socket ---- */
class P2PSrvSock{constructor(send,close){this.readyState=1;this.h={message:[],close:[],error:[]};this._send=send;this._close=close}
 on(e,f){(this.h[e]||(this.h[e]=[])).push(f);return this}
 send(s){if(this.readyState===1)try{this._send(String(s))}catch(e){}}
 close(){this.terminate()}
 terminate(){if(this.readyState===3)return;this.readyState=3;try{this._close()}catch(e){}for(const f of this.h.close)try{f()}catch(e){}if(P2P.wss)P2P.wss.clients.delete(this)}
 _in(s){if(this.readyState!==1)return;const raw={s,length:new TextEncoder().encode(s).length,toString(){return this.s}};for(const f of this.h.message)try{f(raw,false)}catch(e){console.error(e)}}}
/* ---- the server itself sees this instead of a listening port ---- */
class P2PWSS{constructor(){this.clients=new Set();this.h={};P2P.wss=this;setTimeout(()=>this._emit('listening'),0)}
 on(e,f){(this.h[e]||(this.h[e]=[])).push(f);return this}
 _emit(e,...a){for(const f of this.h[e]||[])try{f(...a)}catch(er){console.error(er)}}
 close(){for(const c of [...this.clients])c.terminate();if(P2P.wss===this)P2P.wss=null}
 attach(sock,ip){this.clients.add(sock);this._emit('connection',sock,{socket:{remoteAddress:ip}})}}
/* ---- the game's side, shaped like a browser WebSocket ---- */
class P2PWS{constructor(){this.readyState=0;this.onopen=this.onmessage=this.onclose=this.onerror=null;this.binaryType='blob'}
 send(s){if(this.readyState===1)try{this._send(String(s))}catch(e){}}
 close(){if(this.readyState>=2)return;this.readyState=2;try{this._close()}catch(e){}this._fireClose()}
 _open(){if(this.readyState!==0)return;this.readyState=1;try{this.onopen&&this.onopen({})}catch(e){console.error(e)}}
 _msg(s){if(this.readyState===1)try{this.onmessage&&this.onmessage({data:s})}catch(e){console.error(e)}}
 _fireClose(){if(this._done)return;this._done=1;this.readyState=3;try{this.onclose&&this.onclose({})}catch(e){console.error(e)}}}
/* big messages (a profile picture, a spray) are cut into pieces for the data channel and put back together on the other side */
function p2pSend(dc,s){if(dc.readyState!=='open')return;if(s.length<=P2P_CH){dc.send(s);return}const id=(Math.random()*1e9|0).toString(36),n=Math.ceil(s.length/P2P_CH);for(let i=0;i<n;i++)dc.send('#'+id+':'+i+':'+n+':'+s.slice(i*P2P_CH,(i+1)*P2P_CH))}
function p2pRecv(st,d,cb){if(typeof d!=='string')return;if(d[0]!=='#'){cb(d);return}const m=/^#([0-9a-z]+):(\d+):(\d+):/.exec(d);if(!m)return;const n=+m[3];if(n>40)return;const k=st[m[1]]||(st[m[1]]={p:[],c:0});if(k.p[+m[2]]===undefined){k.p[+m[2]]=d.slice(m[0].length);k.c++}if(k.c===n){delete st[m[1]];cb(k.p.join(''))}}
/* the host's own connection (and its bots) never leave the page */
function p2pLoop(){const c=new P2PWS();let srv;srv=new P2PSrvSock(s=>queueMicrotask(()=>c._msg(s)),()=>setTimeout(()=>c._fireClose(),0));c._send=s=>queueMicrotask(()=>srv._in(s));c._close=()=>srv.terminate();
 setTimeout(()=>{if(!P2P.wss){c._fireClose();return}P2P.wss.attach(srv,'127.0.0.1');c._open()},0);return c}
function p2pPeerWS(){const dc=P2P.dc,c=new P2PWS(),st={};c._send=s=>p2pSend(dc,s);c._close=()=>{try{dc.close()}catch(e){}try{P2P.jpc&&P2P.jpc.close()}catch(e){}P2P.dc=null;P2P.jpc=null};
 dc.onmessage=e=>p2pRecv(st,e.data,s=>c._msg(s));dc.onclose=()=>c._fireClose();setTimeout(()=>{if(dc.readyState==='open')c._open();else c._fireClose()},0);return c}
var P2P_W0=window.WebSocket;{const W0=window.WebSocket;const W=function(url,...a){const u=String(url);if(P2P.wss&&(u.startsWith('ws://127.0.0.1:p2p')||u==='p2p://host'))return p2pLoop();if(u==='p2p://peer'&&P2P.dc)return p2pPeerWS();return new W0(url,...a)};
 W.prototype=W0.prototype;for(const k of['CONNECTING','OPEN','CLOSING','CLOSED'])W[k]=W0[k];window.WebSocket=W}

/* ---- codes: the connection details, packed small enough to paste into a chat ---- */
const p2pB64=u=>{let s='';for(let i=0;i<u.length;i++)s+=String.fromCharCode(u[i]);return btoa(s).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'')};
const p2pUnB64=s=>{s=s.replace(/-/g,'+').replace(/_/g,'/');while(s.length%4)s+='=';const b=atob(s),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);return u};
async function p2pPack(desc){const s=JSON.stringify({t:desc.type,s:desc.sdp,v:typeof GAME_VER!='undefined'?GAME_VER:''});
 try{const st=new Blob([s]).stream().pipeThrough(new CompressionStream('deflate-raw'));return 'ARB1.'+p2pB64(new Uint8Array(await new Response(st).arrayBuffer()))}catch(e){return 'ARB0.'+p2pB64(new TextEncoder().encode(s))}}
async function p2pUnpack(code){code=String(code||'').replace(/\s+/g,'');const m=/^ARB([01])\.([A-Za-z0-9_-]+)$/.exec(code);if(!m)throw new Error('That is not an Arberia code.');let u=p2pUnB64(m[2]);
 if(m[1]==='1'){const st=new Blob([u]).stream().pipeThrough(new DecompressionStream('deflate-raw'));u=new Uint8Array(await new Response(st).arrayBuffer())}
 const o=JSON.parse(new TextDecoder().decode(u));if(!o||typeof o.s!=='string'||(o.t!=='offer'&&o.t!=='answer'))throw new Error('That code is damaged.');return o}
function p2pIce(pc){return new Promise(r=>{if(pc.iceGatheringState==='complete')return r();const t=setTimeout(r,5000);pc.addEventListener('icegatheringstatechange',()=>{if(pc.iceGatheringState==='complete'){clearTimeout(t);r()}})})}
const p2pVer=v=>v&&typeof GAME_VER!='undefined'&&v!==GAME_VER?'The host is on version '+v+' and you are on '+GAME_VER+'. Both players need the same version.':'';

/* ---- hosting ---- */
async function p2pHost(coop){if(!p2pOK())return;initAudio();if(NAME!==LOOT.nm){LOOT.nm=NAME;lootSave()}COOPW=coop?1:-1;
 const r=new Uint8Array(24);crypto.getRandomValues(r);const tok=[...r].map(b=>b.toString(16).padStart(2,'0')).join('');
 try{P2P.srv=await ARB_SERVER.startServer(0,tok,{})}catch(e){console.error(e);return false}
 HOSTED={port:'p2p',tok,ips:[],pub:'',pubDone:1,steam:false,steamErr:'',p2p:1};try{await netConnect('ws://127.0.0.1:p2p',tok);return true}catch(e){p2pStop();return false}}
function p2pStop(){try{if(P2P.inv)P2P.inv.pc.close()}catch(e){}P2P.inv=null;try{P2P.srv&&P2P.srv.close()}catch(e){}P2P.srv=null;if(P2P.wss)P2P.wss.close();P2P.wss=null;P2P.draft=''}
async function p2pInvite(){if(!P2P.wss&&!(HOSTED&&HOSTED.port))return;try{if(P2P.inv)P2P.inv.pc.close()}catch(e){}
 const pc=new RTCPeerConnection(P2P_ICE),dc=pc.createDataChannel('arb',{ordered:true}),inv={pc,dc,code:'',st:'Making a code...',id:++P2P.n};P2P.inv=inv;P2P.draft='';p2pDraw();
 dc.onopen=()=>{const st={};
  if(P2P.wss){const srv=new P2PSrvSock(s=>p2pSend(dc,s),()=>{try{dc.close()}catch(e){}try{pc.close()}catch(e){}});dc.onmessage=e=>p2pRecv(st,e.data,s=>srv._in(s));dc.onclose=()=>srv.terminate();P2P.wss.attach(srv,'10.77.'+((inv.id>>8)&255)+'.'+(inv.id&255))}
  else if(HOSTED&&HOSTED.port){/* the desktop app hosting on its port: the friend's channel is piped to that server like any other connection */const ws=new P2P_W0('ws://127.0.0.1:'+HOSTED.port),q=[];let open=0;
   ws.onopen=()=>{open=1;for(const m of q)ws.send(m);q.length=0};ws.onmessage=e=>{if(typeof e.data==='string')p2pSend(dc,e.data)};ws.onclose=()=>{try{dc.close()}catch(e){}try{pc.close()}catch(e){}};
   dc.onmessage=e=>p2pRecv(st,e.data,s=>{if(open)ws.send(s);else q.push(s)});dc.onclose=()=>{try{ws.close()}catch(e){}}}
  else{try{pc.close()}catch(e){}return}
  if(P2P.inv===inv)P2P.inv=null;P2P.last='A friend joined.';p2pDraw()};
 try{await pc.setLocalDescription(await pc.createOffer());await p2pIce(pc);inv.code=await p2pPack(pc.localDescription);inv.st='Send this code to a friend, then paste the code they send back.'}catch(e){console.error(e);inv.st='Could not make a code here.'}p2pDraw()}
async function p2pAccept(){const inv=P2P.inv;if(!inv)return;try{const o=await p2pUnpack(P2P.draft);if(o.t!=='answer')throw new Error('That is your own invite code. Paste the code your friend sent back.');
  await inv.pc.setRemoteDescription({type:'answer',sdp:o.s});inv.st='Connecting...';p2pDraw();
  setTimeout(()=>{if(P2P.inv===inv&&inv.dc.readyState!=='open'){inv.st='Could not connect. One of you may be on a network that blocks direct connections (some mobile data, school or work wifi). Try another network, or make a new code.';p2pDraw()}},20000)}
 catch(e){inv.st=e.message||'That code did not work.';p2pDraw()}}
/* the invite panel in the host's lobby, in place of the address lines the desktop host gets */
function p2pPanel(){const inv=P2P.inv,e=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));if(P2P.open===undefined)P2P.open=!window.native;
 let h=`<details id="p2pp" class="p2pp p2pd"${P2P.open?' open':''}><summary>Invite with a code</summary>`;
 if(!inv)h+=`<p>${e(P2P.last||'Each friend needs their own code.')}</p><button id="p2pi" class="go">Make an invite code</button>`;
 else{h+=`<p>${e(inv.st)}</p>`;if(inv.code)h+=`<textarea id="p2pc" readonly rows="3">${e(inv.code)}</textarea><div class="p2pr"><button id="p2pcp">Copy code</button><button id="p2pn">New code</button></div><textarea id="p2pa" rows="2" placeholder="Paste their reply code here">${e(P2P.draft)}</textarea><button id="p2pok" class="go">Connect</button>`}
 return h+'</details>'}
function p2pDraw(){const el=document.getElementById('p2pp');if(el){el.outerHTML=p2pPanel();p2pWire()}}
function p2pWire(){const $=id=>document.getElementById(id);
 if($('p2pp'))$('p2pp').ontoggle=e=>{P2P.open=e.target.open};
 if($('p2pi'))$('p2pi').onclick=()=>p2pInvite();if($('p2pn'))$('p2pn').onclick=()=>p2pInvite();
 if($('p2pcp'))$('p2pcp').onclick=async()=>{const t=$('p2pc');try{await navigator.clipboard.writeText(t.value);$('p2pcp').textContent='Copied!'}catch(e){t.select();try{document.execCommand('copy');$('p2pcp').textContent='Copied!'}catch(x){}}setTimeout(()=>{if($('p2pcp'))$('p2pcp').textContent='Copy code'},1600)};
 if($('p2pa'))$('p2pa').oninput=e=>{P2P.draft=e.target.value};if($('p2pok'))$('p2pok').onclick=()=>p2pAccept();
 for(const id of['p2pc','p2pa'])if($(id))$(id).onkeydown=e=>e.stopPropagation()}

/* ---- joining: from the normal Join box, which takes an address or an invite code ---- */
const p2pIsCode=t=>/^\s*ARB[01]\./.test(String(t||''));
async function p2pJoin(code,out,say){const e=t=>String(t).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
 try{const o=await p2pUnpack(code);if(o.t!=='offer')throw new Error('That is a reply code. Paste the invite code from the host.');const vm=p2pVer(o.v);if(vm)throw new Error(vm);
  try{P2P.jpc&&P2P.jpc.close()}catch(er){}const pc=new RTCPeerConnection(P2P_ICE);P2P.jpc=pc;P2P.dc=null;say('Making your reply code...');
  pc.ondatachannel=ev=>{const dc=ev.channel;dc.onopen=()=>{if(P2P.jpc!==pc)return;P2P.dc=dc;say('Connected. Joining the lobby...');netConnect('p2p://peer').catch(()=>say('Connected, but could not join the lobby.'))}};
  await pc.setRemoteDescription({type:'offer',sdp:o.s});await pc.setLocalDescription(await pc.createAnswer());await p2pIce(pc);const rep=await p2pPack(pc.localDescription);
  out.innerHTML=`<div class="p2pp"><b>Your reply code</b><p>Send it back to the host. You join as soon as they paste it.</p><textarea id="p2pjr" readonly rows="3">${e(rep)}</textarea><button id="p2pjcp">Copy reply code</button></div>`;
  const cp=document.getElementById('p2pjcp');cp.onclick=async()=>{const t=document.getElementById('p2pjr');try{await navigator.clipboard.writeText(t.value);cp.textContent='Copied!'}catch(er){t.select();try{document.execCommand('copy');cp.textContent='Copied!'}catch(x){}}};
  say('Waiting for the host to paste it...');
  setTimeout(()=>{if(P2P.jpc===pc&&!P2P.dc)say('Still not connected. If the host has pasted your code, one of you may be on a network that blocks direct connections. Try another network or ask for a new code.')},45000)}
 catch(er){say(er.message||'That code did not work.')}}

addEventListener('load',()=>{
 try{const st=document.createElement('style');st.textContent='.p2pp{background:linear-gradient(158deg,transparent 0 63%,rgba(107,88,160,.24) 63%),#d8ccb4;color:var(--ink,#1a1424);border:2px solid var(--ink,#1a1424);border-radius:var(--r-card,10px 3px 12px 3px / 3px 11px 3px 10px);box-shadow:6px 7px 0 var(--plum,#5e4f86);padding:1vmin 1.6vmin;margin:0 0 1.6vmin;text-align:left;max-width:min(92vw,560px)}.p2pp p{margin:.6vmin 0;font-size:min(1.9vmin,13px);color:var(--ink,#1a1424)!important}.p2pp textarea{display:block;width:100%;box-sizing:border-box;font:min(1.7vmin,12px)/1.3 monospace;background:#efe5cf;color:#1a1424;border:2px solid #1a1424;border-radius:3px;padding:.6vmin;margin:.6vmin 0;resize:vertical;word-break:break-all}.p2pp button{min-width:0;text-align:center;margin:.3vmin .6vmin .3vmin 0}.p2pp button.go{font-size:min(2.2vmin,15px)!important;padding:.8vmin 1.8vmin!important;letter-spacing:.02em}.p2pr{display:flex;gap:1vmin}.p2pd>summary{cursor:pointer;font-weight:700;font-size:min(2.3vmin,15px);color:var(--ink,#1a1424);list-style:none}.p2pd>summary::-webkit-details-marker{display:none}.p2pd>summary::after{content:" \\25B8";color:var(--plum,#5e4f86)}.p2pd[open]>summary::after{content:" \\25BE"}.p2pd[open]>summary{margin-bottom:.6vmin}.p2pj{margin:2vmin auto}';document.head.appendChild(st)}catch(e){}
 /* the normal Multiplayer / Co-op menu: the Join box also takes an invite code; in a browser, Host starts a game friends join with a code */
 /* the normal Multiplayer / Co-op menu: the Join box also takes an invite code; in a browser, Host starts a game friends join with a code.
    Applied whenever that screen appears (the title's buttons may hold the menu function from before this file loaded) */
 function p2pMenuPatch(coop){if(!p2pOK())return;const co=coop,$=id=>document.getElementById(id),nat=!!window.native;
  const ip=$('ip'),jn=$('jn'),hst=$('hst'),msg=t=>{if($('msg'))$('msg').textContent=t};if(!ip||!jn||document.getElementById('p2pjo'))return;
  ip.placeholder=nat?'Host address or invite code':'Paste an invite code';ip.onkeydown=e=>e.stopPropagation();
  const out=document.createElement('div');out.id='p2pjo';($('msg')||jn).insertAdjacentElement('beforebegin',out);
  if(!nat){const p=ov.querySelector('p');if(p)p.textContent=co?'Fight through the floors together. Host and send a friend an invite code, or paste theirs to join.':'Host and send a friend an invite code, or paste theirs to join.';
   const sp=jn.querySelector('span');if(sp)sp.textContent='Paste the invite code above.';if(hst){hst.disabled=false;const hs=hst.querySelector('span');if(hs)hs.textContent='Friends join with an invite code.'}}
  const j0=jn.onclick;jn.onclick=async ev=>{const v=ip.value.trim();if(p2pIsCode(v)){initAudio();if(NAME!==LOOT.nm){LOOT.nm=NAME;lootSave()}COOPW=0;return p2pJoin(v,out,msg)}if(!nat)return msg('Paste the invite code your friend sent you.');return j0&&j0.call(jn,ev)};
  if(!nat&&hst)hst.onclick=async()=>{msg('Starting...');const ok=await p2pHost(co);if(!ok)msg('Could not start the game here.')}}
 try{new MutationObserver(()=>{if(document.getElementById('hst')&&document.getElementById('ip')&&document.getElementById('jn')&&!document.getElementById('p2pjo')){const h=ov.querySelector('h1');try{p2pMenuPatch(!!(h&&/Co-op/.test(h.textContent)))}catch(e){console.error(e)}}}).observe(ov,{childList:true,subtree:true})}catch(e){}
 /* the host's lobby: the invite panel instead of LAN and internet addresses */
 if(typeof showLobby=='function'){const _s=showLobby;showLobby=function(){const r=_s.apply(this,arguments);try{if(HOSTED&&myId==hostId&&p2pOK()){const col=ov.querySelector('.lbc');if(col){if(HOSTED.p2p)for(const p of [...col.querySelectorAll('p')])if(/^(LAN:|Internet:|Same network:|Over the internet|Looking up your public|Could not look up)/.test(p.textContent.trim()))p.remove();col.insertAdjacentHTML('afterbegin',p2pPanel());p2pWire()}}}catch(e){console.error(e)}return r}}
 if(typeof leaveAll=='function'){const _l=leaveAll;leaveAll=function(){const p2=HOSTED&&HOSTED.p2p;if(p2){HOSTED=null}else{try{P2P.inv&&P2P.inv.pc.close()}catch(e){}P2P.inv=null}P2P.open=undefined;P2P.last='';const r=_l.apply(this,arguments);if(p2)p2pStop();try{P2P.jpc&&P2P.jpc.close()}catch(e){}P2P.jpc=null;P2P.dc=null;return r}}
});
