import {genBody,genHead} from './sculpt.js';
onmessage=e=>{const k=e.data.k,a=k.split('|'),sex=+a[1];let d;
 try{if(a[0]==='b')d=genBody({sex,st:+a[2],bm:a[3]==='1'});else if(a[0]==='h')d=genHead({sex,kind:'hair',hs:+a[2],beard:a[3]==='1'});else d=genHead({sex,kind:'helm',helm:+a[2]})}catch(err){postMessage({k,err:String(err)});return}
 const tr=[];for(const p of d.parts)for(const f of ['P','N','I','C','SI','SW'])if(p[f])tr.push(p[f].buffer);if(d.inv)tr.push(d.inv.buffer);postMessage({k,d},tr)};
