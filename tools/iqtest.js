// Generates many questions of each type: options must be 4, distinct, non-empty and free of NaN/undefined.
global.window={};require('../iq.js');let bad=0;
for(const t of window.IQ.types)for(let i=0;i<3000;i++){const q=window.IQ.make(t.id);const s=JSON.stringify(q);
 if(q.o.length!==4||new Set(q.o).size!==4||/NaN|undefined|null|Infinity/.test(s)||/\.\d{3}/.test(q.o.join())){bad++;if(bad<8)console.log(t.id,q.q,q.o)}}
console.log('types',window.IQ.types.length,'bad',bad);
for(const t of window.IQ.types.filter(t=>t.g!=='f')){const q=window.IQ.make(t.id);console.log(t.id,'|',q.q,'|',q.o.join(' ; '),'|',q.x)}
