const fs=require('fs'),vm=require('vm');const ctx=vm.createContext({console,Uint8Array,Uint8ClampedArray,Float32Array,Int32Array,Uint32Array,Uint16Array,Int8Array,Int16Array,Float64Array,ArrayBuffer,DataView});
vm.runInContext(fs.readFileSync('env.js','utf8'),ctx);
for(const[n,b]of JSON.parse(fs.readFileSync('parts.json')))try{vm.runInContext(b,ctx,{filename:n})}catch(e){console.log('ERR',n,String(e.stack).split('\n').slice(0,3).join(' | ').slice(0,300))}
vm.runInContext(process.argv[2]||'1',ctx);
