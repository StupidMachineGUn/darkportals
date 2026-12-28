/* Test page for the loading screen: a pretend load that stalls and jumps like a real one. */
import {makeLoadScreen} from '../loadslime.js';
let AC=null;const wake=()=>{try{AC=AC||new(window.AudioContext||window.webkitAudioContext)();AC.resume()}catch(e){}};
const L=makeLoadScreen({root:document.getElementById('stage'),audio:()=>AC}),again=document.getElementById('again'),end=document.getElementById('end');
let auto=true,t=0,last=0;
again.onclick=()=>{wake();auto=true;t=0;L.reset();again.style.display=end.style.display='none'};addEventListener('pointerdown',wake);
window.LoadSlime={set:p=>{auto=false;L.set(p)},reset:()=>{L.reset();again.style.display=end.style.display='none'},get state(){return L.state}};
function frame(now){const dt=Math.min(.05,(now-last)/1000||.016);last=now;t+=dt;if(auto&&!L.state.done){const k=t/7;L.set(k+Math.sin(k*19)*.03+(k>.55?.04:0))}
 L.tick(dt);if(L.state.since>1.3)again.style.display=end.style.display='block';requestAnimationFrame(frame)}
requestAnimationFrame(frame);
