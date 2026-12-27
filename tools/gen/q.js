import * as std from 'qjs:std';import * as os from 'qjs:os';
const T0=os.now();const args=scriptArgs.slice(1);
globalThis.GLR_FORCE=1;globalThis.VXOFF=0;std.evalScript(std.loadFile('env.js'));
for(const[n,b]of JSON.parse(std.loadFile('parts.json')))try{std.evalScript(b,{backtrace_barrier:true})}catch(e){print('ERR',n,e,String(e.stack).slice(0,300))}
const T1=os.now();std.evalScript("__fire();for(const e of __LE)print('LOAD',e);newRun('');"+std.loadFile('dump.js').replace(/window\.PNGU/,'window._P').replace(/window\.B64=a=>\{.*?\};/s,'window.B64=a=>a.length;')+std.loadFile('run1.js'));
const T2=os.now();print('parse',(T1-T0)/1000|0,'init',(T2-T1)/1000|0);
for(const a of args){const[k,f,s]=a.split(':');globalThis.A=[k,+f,+s];const t=os.now();try{const r=std.evalScript("(()=>{const t0=performance.now();const m=genOne(...A);return m})()");print(a,((os.now()-t)/1000|0)+'ms',r.th,'nf',r.nf,'nB',r.nB,'E',r.E.length)}catch(e){print(a,'FAIL',e,e.stack.slice(0,500))}}
