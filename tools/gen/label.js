// remembers where the game keeps each floor picture at the moment the floor's shape is built from it
(function(){const _g=g3dTex;let T=null,U=0;const SEEN=new Set();globalThis.LSEQ=[];globalThis.LABS=new Map();globalThis.CELS=new Map();
const nm=(l)=>{const m=/^(TX|TU)\.(\d+)$/.exec(l);if(!m||!GR||!GR.city||typeof CB=='undefined'||!CB)return l;const c=CB[+m[2]];return c?m[1]+':'+c.n+'/'+c.h+'/'+(c.open|0):l};
globalThis.labReset=()=>{T=null;U=0;SEEN.clear();LSEQ=[];LABS=new Map();CELS=new Map()};
const tab=()=>{const M=new Map(),put=(a,l)=>{if(a&&typeof a=='object'&&!M.has(a))M.set(a,l)};const E=(n,f)=>{let v;try{v=f()}catch(e){return}if(!v)return;const w=(o,l,d)=>{if(!o||typeof o!='object')return;if(o instanceof Uint32Array||o.getContext){put(o,l);return}if(d>2)return;if(Array.isArray(o)&&o.length<700)o.forEach((q,i)=>w(q,l+'.'+i,d+1));else if(!Array.isArray(o))for(const k in o)if(k.length<9)try{w(o[k],l+'.'+k,d+1)}catch(e){}};w(v,n,0)};
 E('FT',()=>FT);E('BT',()=>BT);E('CT',()=>CT);E('CEIL',()=>CEIL);E('TX',()=>TX);E('TU',()=>TU);E('RT',()=>RT);E('PT',()=>PT);E('PTr',()=>PTr);E('RTS',()=>RTS);E('TIN',()=>TIN);E('RAILV',()=>RAILV);E('CIRCD',()=>CIRCD);E('NOIRD',()=>NOIRD);return M};
g3dTex=function(t){const u=_g(t);if(u&&!LABS.has(u)){if(!T)T=tab();LABS.set(u,T.has(t)?nm(T.get(t)):'?'+(U++))}if(u)LSEQ.push(LABS.get(u));return u};
if(typeof ANIME!='undefined'&&ANIME&&ANIME.cel){const _c=ANIME.cel;ANIME.cel=function(a){const o=globalThis.STUB?new Uint32Array(a.length):_c.call(ANIME,a);CELS.set(o,a);return o}}
globalThis.matLabs=()=>SW.MT.map((a,i)=>LABS.get(a)||LSEQ[LSEQ.length-SW.MT.length+i]||'!');globalThis.seqOk=()=>SW.MT.filter((a,i)=>LABS.has(a)&&LABS.get(a)!=LSEQ[LSEQ.length-SW.MT.length+i]).length;
globalThis.vxLabs=()=>VX?VX.mats.map(m=>LABS.get(m.px)||LABS.get(CELS.get(m.px))||'!'):[];
})();
