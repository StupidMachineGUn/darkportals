/* Loading screen: the game's slime swallows chicken after chicken as loading goes on, and bursts when it is done.
   Has its own small renderer, thrown away afterwards. Used by the game (g3.js) and by lab/loader.js. */
import * as TH from 'three';
import {RoomEnvironment} from 'three/examples/jsm/environments/RoomEnvironment.js';
import {GT} from './painted_kit.js';
import {blob,bird} from './painted_mobs.js';
/* o: {root: element to draw in, audio: ()=>AudioContext|null, vol: ()=>0..1} */
export function makeLoadScreen(o){
const root=o.root,el=(tag,css,txt)=>{const e=document.createElement(tag);e.style.cssText=css;if(txt)e.textContent=txt;root.appendChild(e);return e};
const R=new TH.WebGLRenderer({antialias:true,alpha:true});R.setPixelRatio(Math.min(devicePixelRatio||1,2));R.toneMapping=TH.ACESFilmicToneMapping;R.shadowMap.enabled=true;R.shadowMap.type=TH.PCFShadowMap;
R.domElement.style.cssText='position:absolute;inset:0;display:block';root.appendChild(R.domElement);
const fx=el('canvas','position:absolute;inset:0;width:100%;height:100%;pointer-events:none'),g=fx.getContext('2d');
el('div','position:absolute;top:9%;width:100%;text-align:center;font-size:22px;letter-spacing:5px;color:#ffb84a;text-shadow:0 0 14px #ff8a2a','DARK PORTALS');
const info=el('div','position:absolute;bottom:12%;width:100%;text-align:center'),pct=info.appendChild(document.createElement('div')),lbl=info.appendChild(document.createElement('div'));
pct.style.cssText='font-size:34px;font-weight:700';lbl.style.cssText='font-size:13px;color:#9aa8b8';
const scene=new TH.Scene(),cam=new TH.PerspectiveCamera(30,1,.1,60);{const p=new TH.PMREMGenerator(R);scene.environment=p.fromScene(new RoomEnvironment(),.04).texture;scene.environmentIntensity=.22}
const sun=new TH.DirectionalLight(0xffe0b0,1.9);sun.position.set(3,6,5);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);Object.assign(sun.shadow.camera,{left:-6,right:6,top:6,bottom:-6});scene.add(new TH.HemisphereLight(0x98b8c0,0x1c2a18,.85),sun);
const floor=new TH.Mesh(new TH.CircleGeometry(9,40),new TH.ShadowMaterial({opacity:.45}));floor.rotation.x=-Math.PI/2;floor.receiveShadow=true;scene.add(floor);
let size_='';const mw=new TH.Vector3(0,.2,.5);
function size(){const w=root.clientWidth||innerWidth,h=root.clientHeight||innerHeight,k=w+'x'+h;if(k===size_)return;size_=k;R.setSize(w,h);cam.aspect=w/h;const d=Math.max(9.5,6.4/cam.aspect);cam.position.set(0,d*.3,d);cam.lookAt(0,.95,0);cam.updateProjectionMatrix();fx.width=w;fx.height=h}
/* ---- the slime, straight from the game ---- */
const sl=blob({c1:'#57c05a'}),b=sl.root.children[0];scene.add(sl.root);sl.root.traverse(m=>{if(m.isMesh)m.castShadow=true});
const parts=b.children.slice(),skin=parts[0].material,goo=skin.clone();goo.onBeforeCompile=skin.onBeforeCompile;goo.customProgramCacheKey=skin.customProgramCacheKey;parts[0].material=goo;
const eyes=parts.slice(2,6),mouth=parts[6],eye0=eyes.map(e=>({s:e.scale.clone(),p:e.position.clone()}));
const add=(p,geo,m,x,y,z)=>{const q=new TH.Mesh(geo,m);q.position.set(x,y,z);q.castShadow=true;p.add(q);return q};
/* ---- dinner: the game's chickens ---- */
const N=11,SPAN=2.3,HS=.62;/* chickens per load, how many are on their way at once, their size */
const hens=[...Array(6)].map(()=>{const c=bird({c1:'#f2f0e6',c2:'#d8d4c4'});c.root.traverse(m=>{if(m.isMesh)m.castShadow=true});c.root.scale.setScalar(HS);c.root.visible=false;scene.add(c.root);return c});
const plume=new TH.MeshLambertMaterial({color:0xf6f3ea,side:TH.DoubleSide}),pg=new TH.CircleGeometry(1,7);pg.scale(.35,1,1);let fluff=[];
function feathers(x,y,z,n,v){for(let i=0;i<n;i++){const m=add(scene,pg,plume,x,y,z),a=R_()*6.283;m.scale.setScalar(.06+R_()*.07);m.rotation.set(R_()*6,R_()*6,0);fluff.push({m,v:new TH.Vector3(Math.cos(a)*v*R_(),v*(.3+R_()),Math.sin(a)*v*R_()+.6),t:0,p:R_()*6})}}
function stepFluff(dt){fluff=fluff.filter(q=>{q.t+=dt;if(q.t>2.6){scene.remove(q.m);return false}const k=Math.exp(-dt*2.4);q.v.x*=k;q.v.z*=k;q.v.y+=(-.55-q.v.y)*(1-k);q.m.position.addScaledVector(q.v,dt);q.m.position.x+=Math.sin(q.t*4+q.p)*dt*.35;if(q.m.position.y<.02)q.m.position.y=.02;else{q.m.rotation.x+=dt*2.2;q.m.rotation.z=Math.sin(q.t*3+q.p)}q.m.scale.multiplyScalar(q.t>2?.94:1);return true})}
/* ---- sound (browsers allow it only after a tap) ---- */
const R_=Math.random,ac=()=>{const a=o.audio&&o.audio();return a&&a.state==='running'&&(o.vol?o.vol():1)>0?a:null},V=()=>o.vol?o.vol():1;
function tone(f,d,type,v,f2,delay=0){const AC=ac();if(!AC)return;const t=AC.currentTime+delay,s=AC.createOscillator(),a=AC.createGain();s.type=type;s.frequency.setValueAtTime(f,t);if(f2)s.frequency.exponentialRampToValueAtTime(f2,t+d);a.gain.setValueAtTime(v*V(),t);a.gain.exponentialRampToValueAtTime(.0001,t+d);s.connect(a).connect(AC.destination);s.start(t);s.stop(t+d)}
function noise(d,v,freq,q){const AC=ac();if(!AC)return;const t=AC.currentTime,n=AC.createBuffer(1,AC.sampleRate*d,AC.sampleRate),a=n.getChannelData(0);for(let i=0;i<a.length;i++)a[i]=(Math.random()*2-1)*(1-i/a.length);const s=AC.createBufferSource(),f=AC.createBiquadFilter(),gn=AC.createGain();s.buffer=n;f.type='bandpass';f.frequency.value=freq;f.Q.value=q;gn.gain.value=v*V();s.connect(f).connect(gn).connect(AC.destination);s.start(t)}
/* ---- burst ---- */
let bits=[],splats=[],ring=null,flash=0;
const bitGeo=new TH.IcosahedronGeometry(1,1);
function burst(){const c=new TH.Vector3(0,b.scale.y*.42,0);
 const fly=(m,s,sp)=>{const a=R_()*6.283,u=R_()*1.6-.35,h=Math.sqrt(Math.max(0,1-Math.min(1,u*u)));bits.push({m,s,v:new TH.Vector3(Math.cos(a)*h*sp,u*sp+2.5,Math.sin(a)*h*sp),w:new TH.Vector3(R_()-.5,R_()-.5,R_()-.5).multiplyScalar(14),rest:false})};
 for(let i=0;i<90;i++){const s=.05+R_()*R_()*.24,m=add(scene,bitGeo,goo,c.x+(R_()-.5),c.y+(R_()-.5),c.z+(R_()-.5));m.scale.setScalar(s);fly(m,s,3+R_()*6)}
 eyes.forEach((e,i)=>e.scale.copy(eye0[i].s));for(const e of [...eyes,mouth]){scene.attach(e);const k=eyes.indexOf(e);if(k<0)e.scale.set(.2,.1,.1);else e.scale.copy(eye0[k].s).multiplyScalar(1.25);fly(e,.1,3+R_()*3)}
 ring=add(scene,new TH.TorusGeometry(1,.05,8,48),new TH.MeshBasicMaterial({color:0xd8ffd0,transparent:true}),0,c.y,0);ring.castShadow=false;
 const W=fx.width,H=fx.height;for(let i=0;i<16;i++){const a=R_()*6.283,d=.18+R_()*.55;splats.push({x:W/2+Math.cos(a)*d*W*.75,y:H*.45+Math.sin(a)*d*H*.65,r:10+R_()*R_()*Math.min(W,H)*.11,drip:0,sp:14+R_()*40,blob:[...Array(14)].map(()=>.65+R_()*.6)})}
 flash=1;sl.root.visible=false;feathers(0,c.y,.6,34,5);
 /* the last ones get away */
 hens.forEach((h,i)=>{const a=i/6*6.283+.5,r=h.root;r.visible=true;r.scale.setScalar(HS);r.position.set(Math.cos(a)*.4,c.y,Math.sin(a)*.4+.5);h.out={v:new TH.Vector3(Math.cos(a)*2.4,4.5+R_()*2.5,Math.sin(a)*1.6+.8),w:(R_()-.5)*16,run:false}});
 tone(620,.09,'square',.12,1000,.12);tone(520,.12,'square',.1,820,.3);tone(700,.1,'square',.08,1100,.45);noise(.45,.9,700,.6);tone(420,.25,'sine',.4,60);tone(1500,.08,'square',.08,300)}
function drawFx(dt){g.clearRect(0,0,fx.width,fx.height);
 const fade=Math.min(1,Math.max(0,3.2-since));for(const s of splats){s.drip+=s.sp*dt*Math.max(0,1-since/3);g.globalAlpha=.85*fade;g.fillStyle='#57c05a';g.beginPath();s.blob.forEach((k,i)=>{const a=i/14*6.283,x=s.x+Math.cos(a)*s.r*k,y=s.y+Math.sin(a)*s.r*k;i?g.lineTo(x,y):g.moveTo(x,y)});g.closePath();g.fill();
  g.fillRect(s.x-s.r*.16,s.y,s.r*.32,s.drip);g.beginPath();g.arc(s.x,s.y+s.drip,s.r*.22,0,6.283);g.fill();g.fillStyle='#b8f0a8';g.globalAlpha=.6*fade;g.beginPath();g.arc(s.x-s.r*.3,s.y-s.r*.3,s.r*.18,0,6.283);g.fill()}
 if(flash>0){g.globalAlpha=flash*.8;g.fillStyle='#e8ffe0';g.fillRect(0,0,fx.width,fx.height);flash-=dt*4}g.globalAlpha=1}
/* ---- state: target is what the game reports, shown is how much of it the slime has eaten ---- */
let target=0,shown=0,done=false,since=0,t=0,dead=false,eaten=0,full=0,fv=0,gulp=9;
function reset(){for(const q of bits)if(!eyes.includes(q.m)&&q.m!==mouth)scene.remove(q.m);bits=[];splats=[];if(ring){scene.remove(ring);ring=null}for(const q of fluff)scene.remove(q.m);fluff=[];
 eyes.forEach((e,i)=>{b.add(e);e.position.copy(eye0[i].p);e.scale.copy(eye0[i].s);e.rotation.set(0,0,0)});b.add(mouth);mouth.position.set(0,.27,.62);mouth.rotation.set(0,0,0);for(const h of hens){h.root.visible=false;h.out=null;h.root.rotation.set(0,0,0)}
 target=shown=0;done=false;since=0;flash=0;eaten=0;full=fv=0;gulp=9;sl.root.visible=true;info.style.opacity=1}
function tick(dt){if(dead)return;size();t+=dt;GT.value+=dt;
 stepFluff(dt);
 if(!done){const before=shown;/* the next chicken only leaps once loading has got far enough to swallow it, so a stall never leaves one hanging in the air */
  const goal=target>=1?1:Math.min(target,(Math.floor(target*N+1e-6)+1-.34*SPAN)/N);shown+=Math.max(0,Math.min(goal-shown,dt*.34));const moving=shown-before>1e-5,p=shown;gulp+=dt;
  /* each swallowed chicken makes it a size bigger, with a wobble */
  const n=Math.floor(p*N+1e-6);if(n>eaten){eaten=n;gulp=0;fv+=1.5/N*4;feathers(mw.x,mw.y,mw.z+.1,5,1.6);noise(.09,.5,420,1.5);tone(210,.16,'sine',.35,75,.04);if(R_()<.6)tone(560+R_()*120,.08,'square',.05,820)}
  fv+=((eaten/N-full)*120-fv*13)*dt;full+=fv*dt;const q=Math.max(0,full);
  const strain=Math.max(0,(q-.6)/.4),sh=strain*strain*.05,g1=Math.max(0,1-gulp*3.2);
  const s=.75+q*q*1.6+q*.4,wob=Math.sin(t*(3+q*5))*.04*(1-strain*.5)+Math.sin(gulp*22)*g1*.09;
  b.scale.set(s*(1+wob),s*(1-wob+strain*.05),s*(1+wob));b.position.set((R_()-.5)*sh,0,(R_()-.5)*sh);
  mw.set(0,.27*b.scale.y,.64*b.scale.z);
  /* the queue: chicken j is swallowed when shown reaches j/N */
  let open=0,look=0,lk=0;const half=(cam.position.z-1.9)*.268*cam.aspect+.55;for(const h of hens)h.root.visible=false;
  for(let j=eaten+1;j<=Math.min(N,eaten+Math.ceil(SPAN)+1);j++){const u=1-(j-p*N)/SPAN;if(u<=0)continue;const h=hens[j%6],r=h.root,side=j&1?-1:1,hop=.66;r.visible=true;
   const sx=side*half,sz=1.5,jx=side*Math.min(half*.62,.55+s*.25),jz=mw.z+.85;let x,y,z,k=HS;
   if(u<hop){const v=u/hop;x=sx+(jx-sx)*v;z=sz+(jz-sz)*v;y=0}
   else{const v=(u-hop)/(1-hop);x=jx+(mw.x-jx)*v;z=jz+(mw.z-jz)*v;y=(mw.y-.22)*v+Math.sin(v*Math.PI)*.75;k=HS*(1-Math.max(0,v-.72)*2.3);open=Math.max(open,Math.min(1,v*2.2))}
   r.position.set(x,y,z);r.scale.setScalar(k);r.rotation.set(0,Math.atan2(mw.x-x,mw.z-z+.001),0);h.pose(t*1.25+j,true,null,u>hop?1:.25,0);if(u>lk){lk=u;look=Math.max(-1,Math.min(1,x/1.2))}}
  const face=(1+strain*.8)/Math.pow(s,.4);eyes.forEach((e,i)=>{e.scale.copy(eye0[i].s).multiplyScalar(face*(strain>0?1+Math.sin(t*30+(i>1?2:0))*.06*strain:1));if(i&1)e.position.x=eye0[i].p.x+look*.035});
  mouth.scale.set((1.35+open*1.5+Math.sin(gulp*26)*g1*.5)/Math.pow(s,.3),(.45+open*2.6+g1*.4)/Math.pow(s,.3),.5+open*.25);
  goo.color.setRGB(1+strain*.45*(.6+.4*Math.sin(t*18)),1-strain*.1,1-strain*.2);goo.opacity=.84-q*.14;
  pct.textContent=Math.round(p*100)+'%';lbl.textContent=p<.4?'Loading… 🐔':p<.7?'Loading… still hungry':p<.9?'Loading… so full':'Loading… ONE MORE CHICKEN';
  if(p>=1&&gulp>.45){done=true;burst();goo.color.setRGB(1,1,1);goo.opacity=.84}}
 else{since+=dt;if(ring){ring.scale.setScalar(1+since*9);ring.material.opacity=Math.max(0,1-since*2.4)}
  for(const q of bits){if(q.rest)continue;q.v.y-=13*dt;q.m.position.addScaledVector(q.v,dt);q.m.rotation.x+=q.w.x*dt;q.m.rotation.z+=q.w.z*dt;
   if(q.m.position.y<q.s*.45){q.m.position.y=q.s*.45;if(q.v.y<-2.5){q.v.y*=-.28;q.v.x*=.5;q.v.z*=.5}else{q.rest=true;q.m.rotation.set(0,q.m.rotation.y,0);if(q.m.material===goo)q.m.scale.set(q.s*1.6,q.s*.45,q.s*1.6)}}}
  for(const h of hens){const q=h.out,r=h.root;if(!q)continue;if(!q.run){q.v.y-=13*dt;r.position.addScaledVector(q.v,dt);r.rotation.x+=q.w*dt;h.pose(t*3,true,null,1,0);if(r.position.y<0){r.position.y=0;r.rotation.set(0,Math.atan2(q.v.x,.6),0);q.run=true}}
   else{r.position.x+=Math.sign(q.v.x)*3.4*dt;r.position.z+=.7*dt;r.rotation.y=Math.sign(q.v.x)*1.35;h.pose(t*1.4,true,null,.4,0)}}
  info.style.opacity=Math.max(0,1-since*3)}
 drawFx(dt);R.render(scene,cam)}
function dispose(){if(dead)return;dead=true;R.dispose();R.forceContextLoss();bitGeo.dispose();goo.dispose()}
return {tick,reset,dispose,set:p=>{target=Math.max(target,Math.min(1,p))},get state(){return {shown,done,since}}}}
