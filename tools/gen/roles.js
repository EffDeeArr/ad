// label for a floor picture: where the game keeps it
globalThis.roleTab=()=>{const M=new Map(),put=(a,l)=>{if(a&&a.length&&typeof a=='object'&&!M.has(a))M.set(a,l)};
 const walk=(o,l,d)=>{if(!o||typeof o!='object'||d>3)return;if(ArrayBuffer.isView(o)){put(o,l);return}if(Array.isArray(o)){if(typeof o[0]=='number'&&o.length>=256){put(o,l);return}if(o.length>600)return;o.forEach((v,i)=>walk(v,l+'.'+i,d+1));return}if(d<2)for(const k in o)if(/^[a-zA-Z_]\w{0,8}$/.test(k))try{walk(o[k],l+'.'+k,d+1)}catch(e){}};
 const T={};for(const n of['TX','TU','FT','BT','CEIL','RT','CT','RTS','PT','PTr','AL','TH','NOIRD','CIRCD','WTX','S','ART'])try{T[n]=eval(n)}catch(e){}
 for(const n in T)walk(T[n],n,0);return M};
globalThis.matRoles=()=>{const M=roleTab();return SW.MT.map(a=>M.get(a)||'?'+(a&&a.length))};
globalThis.vxRoles=()=>{const M=roleTab();return VX?VX.mats.map(m=>M.get(m.px)||(M.get(m.src)?'s:'+M.get(m.src):'?'+(m.px&&m.px.length)+Object.keys(m))):[]};
