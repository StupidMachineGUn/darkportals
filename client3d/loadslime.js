/* Loading screen: the game's slime is pumped full of air as the bar fills and bursts when loading is done.
   Has its own small renderer, thrown away afterwards. Used by the game (g3.js) and by lab/loader.js. */
import * as TH from 'three';
import {RoomEnvironment} from 'three/examples/jsm/environments/RoomEnvironment.js';
import {GT} from './painted_kit.js';
import {blob} from './painted_mobs.js';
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
let size_='';
function size(){const w=root.clientWidth||innerWidth,h=root.clientHeight||innerHeight,k=w+'x'+h;if(k===size_)return;size_=k;R.setSize(w,h);cam.aspect=w/h;const d=Math.max(9.5,6.4/cam.aspect);cam.position.set(0,d*.3,d);cam.lookAt(0,.95,0);cam.updateProjectionMatrix();fx.width=w;fx.height=h}
/* ---- the slime, straight from the game ---- */
const sl=blob({c1:'#57c05a'}),b=sl.root.children[0];scene.add(sl.root);sl.root.traverse(m=>{if(m.isMesh)m.castShadow=true});
const parts=b.children.slice(),skin=parts[0].material,goo=skin.clone();goo.onBeforeCompile=skin.onBeforeCompile;goo.customProgramCacheKey=skin.customProgramCacheKey;parts[0].material=goo;
const eyes=parts.slice(2,6),mouth=parts[6],eye0=eyes.map(e=>({s:e.scale.clone(),p:e.position.clone()}));
/* ---- foot pump and hose ---- */
const pump=new TH.Group(),lam=c=>new TH.MeshStandardMaterial({color:c,roughness:.45,metalness:.35});
const add=(p,geo,m,x,y,z)=>{const q=new TH.Mesh(geo,m);q.position.set(x,y,z);q.castShadow=true;p.add(q);return q};
add(pump,new TH.BoxGeometry(.8,.12,.5),lam(0x5a4030),0,.06,0);add(pump,new TH.CylinderGeometry(.19,.19,.7,18),lam(0xb0552a),0,.47,0);add(pump,new TH.TorusGeometry(.19,.035,8,20),lam(0xd0a040),0,.82,0).rotation.x=Math.PI/2;
const handle=new TH.Group();add(handle,new TH.CylinderGeometry(.04,.04,.6,8),lam(0xc0c6d0),0,.0,0);add(handle,new TH.CylinderGeometry(.06,.06,.6,10),lam(0x3a2a20),0,.32,0).rotation.z=Math.PI/2;pump.add(handle);scene.add(pump);
let hose=null;const hm=lam(0x23262c);
function setHose(x,r){if(hose){scene.remove(hose);hose.geometry.dispose()}const c=new TH.CatmullRomCurve3([new TH.Vector3(pump.position.x+.15,.2,pump.position.z),new TH.Vector3(Math.min(pump.position.x+.45,-.3),.06,Math.max(1.5,r+.4)),new TH.Vector3(-r*.75,.1,r*.85),new TH.Vector3(-r*.6,.24,r*.6)]);hose=add(scene,new TH.TubeGeometry(c,28,.055,8),hm,0,0,0)}
/* ---- sound (browsers allow it only after a tap) ---- */
const ac=()=>{const a=o.audio&&o.audio();return a&&a.state==='running'&&(o.vol?o.vol():1)>0?a:null},V=()=>o.vol?o.vol():1;
function tone(f,d,type,v,f2,delay=0){const AC=ac();if(!AC)return;const t=AC.currentTime+delay,s=AC.createOscillator(),a=AC.createGain();s.type=type;s.frequency.setValueAtTime(f,t);if(f2)s.frequency.exponentialRampToValueAtTime(f2,t+d);a.gain.setValueAtTime(v*V(),t);a.gain.exponentialRampToValueAtTime(.0001,t+d);s.connect(a).connect(AC.destination);s.start(t);s.stop(t+d)}
function noise(d,v,freq,q){const AC=ac();if(!AC)return;const t=AC.currentTime,n=AC.createBuffer(1,AC.sampleRate*d,AC.sampleRate),a=n.getChannelData(0);for(let i=0;i<a.length;i++)a[i]=(Math.random()*2-1)*(1-i/a.length);const s=AC.createBufferSource(),f=AC.createBiquadFilter(),gn=AC.createGain();s.buffer=n;f.type='bandpass';f.frequency.value=freq;f.Q.value=q;gn.gain.value=v*V();s.connect(f).connect(gn).connect(AC.destination);s.start(t)}
/* ---- burst ---- */
let bits=[],splats=[],ring=null,flash=0;
const bitGeo=new TH.IcosahedronGeometry(1,1),R_=Math.random;
function burst(){const c=new TH.Vector3(0,b.scale.y*.42,0);
 const fly=(m,s,sp)=>{const a=R_()*6.283,u=R_()*1.6-.35,h=Math.sqrt(Math.max(0,1-Math.min(1,u*u)));bits.push({m,s,v:new TH.Vector3(Math.cos(a)*h*sp,u*sp+2.5,Math.sin(a)*h*sp),w:new TH.Vector3(R_()-.5,R_()-.5,R_()-.5).multiplyScalar(14),rest:false})};
 for(let i=0;i<90;i++){const s=.05+R_()*R_()*.24,m=add(scene,bitGeo,goo,c.x+(R_()-.5),c.y+(R_()-.5),c.z+(R_()-.5));m.scale.setScalar(s);fly(m,s,3+R_()*6)}
 eyes.forEach((e,i)=>e.scale.copy(eye0[i].s));for(const e of [...eyes,mouth]){scene.attach(e);const k=eyes.indexOf(e);if(k<0)e.scale.set(.2,.1,.1);else e.scale.copy(eye0[k].s).multiplyScalar(1.25);fly(e,.1,3+R_()*3)}
 ring=add(scene,new TH.TorusGeometry(1,.05,8,48),new TH.MeshBasicMaterial({color:0xd8ffd0,transparent:true}),0,c.y,0);ring.castShadow=false;
 const W=fx.width,H=fx.height;for(let i=0;i<16;i++){const a=R_()*6.283,d=.18+R_()*.55;splats.push({x:W/2+Math.cos(a)*d*W*.75,y:H*.45+Math.sin(a)*d*H*.65,r:10+R_()*R_()*Math.min(W,H)*.11,drip:0,sp:14+R_()*40,blob:[...Array(14)].map(()=>.65+R_()*.6)})}
 flash=1;sl.root.visible=pump.visible=false;hose.visible=false;noise(.45,.9,700,.6);tone(420,.25,'sine',.4,60);tone(1500,.08,'square',.08,300)}
function drawFx(dt){g.clearRect(0,0,fx.width,fx.height);
 const fade=Math.min(1,Math.max(0,3.2-since));for(const s of splats){s.drip+=s.sp*dt*Math.max(0,1-since/3);g.globalAlpha=.85*fade;g.fillStyle='#57c05a';g.beginPath();s.blob.forEach((k,i)=>{const a=i/14*6.283,x=s.x+Math.cos(a)*s.r*k,y=s.y+Math.sin(a)*s.r*k;i?g.lineTo(x,y):g.moveTo(x,y)});g.closePath();g.fill();
  g.fillRect(s.x-s.r*.16,s.y,s.r*.32,s.drip);g.beginPath();g.arc(s.x,s.y+s.drip,s.r*.22,0,6.283);g.fill();g.fillStyle='#b8f0a8';g.globalAlpha=.6*fade;g.beginPath();g.arc(s.x-s.r*.3,s.y-s.r*.3,s.r*.18,0,6.283);g.fill()}
 if(flash>0){g.globalAlpha=flash*.8;g.fillStyle='#e8ffe0';g.fillRect(0,0,fx.width,fx.height);flash-=dt*4}g.globalAlpha=1}
/* ---- state: target is what the game reports, shown is what the slime has been pumped to ---- */
let target=0,shown=0,done=false,since=0,t=0,pumpPh=0,dead=false;
function reset(){for(const q of bits)if(!eyes.includes(q.m)&&q.m!==mouth)scene.remove(q.m);bits=[];splats=[];if(ring){scene.remove(ring);ring=null}
 eyes.forEach((e,i)=>{b.add(e);e.position.copy(eye0[i].p);e.scale.copy(eye0[i].s);e.rotation.set(0,0,0)});b.add(mouth);mouth.position.set(0,.27,.62);mouth.rotation.set(0,0,0);
 target=shown=0;done=false;since=0;flash=0;sl.root.visible=pump.visible=true;info.style.opacity=1}
function tick(dt){if(dead)return;size();t+=dt;GT.value+=dt;
 if(!done){const before=shown;shown+=Math.min(target-shown,dt*.45);const moving=shown-before>1e-5,p=shown;
  const was=Math.sin(pumpPh);if(moving)pumpPh+=dt*(7+p*9);const down=Math.sin(pumpPh);if(was<=0&&down>0&&moving){noise(.16,.22,900+p*1600,1.2);if(p>.6)tone(500+p*900,.09,'triangle',.05,700+p*1100)}
  handle.position.y=1.12-Math.max(0,down)*.3;
  const strain=Math.max(0,(p-.65)/.35),puff=Math.max(0,down)*.05*(moving?1:0),sh=strain*strain*.07;
  const s=.75+p*p*1.65+p*.35+puff,wob=Math.sin(t*(3+p*5))*.05*(1-strain*.5);
  b.scale.set(s*(1+wob),s*(1-wob+strain*.06),s*(1+wob));b.position.set((R_()-.5)*sh,0,(R_()-.5)*sh);
  /* eyes bulge and the mouth gapes as it gets too full; the face does not grow as much as the body */
  const face=(1+strain*.9)/Math.pow(s,.45);eyes.forEach((e,i)=>e.scale.copy(eye0[i].s).multiplyScalar(face*(strain>0?1+Math.sin(t*30+(i>1?2:0))*.08*strain:1)));
  mouth.scale.set((1.3-strain*.5)/Math.pow(s,.4),(.45+puff*6+strain*.9)/Math.pow(s,.4),.5);
  goo.color.setRGB(1+strain*.5*(.6+.4*Math.sin(t*18)),1-strain*.12,1-strain*.2);goo.opacity=.84-p*.16;
  pump.position.set(-Math.min(s*.68+1.05,cam.position.z*.268*cam.aspect-.6),0,1.3);setHose(pump.position.x,s*.68);
  pct.textContent=Math.round(p*100)+'%';lbl.textContent=p<.65?'Loading':p<.9?'Loading… careful':'Loading… IT\'S GONNA BLOW';
  if(p>=1){done=true;burst();goo.color.setRGB(1,1,1);goo.opacity=.84}}
 else{since+=dt;if(ring){ring.scale.setScalar(1+since*9);ring.material.opacity=Math.max(0,1-since*2.4)}
  for(const q of bits){if(q.rest)continue;q.v.y-=13*dt;q.m.position.addScaledVector(q.v,dt);q.m.rotation.x+=q.w.x*dt;q.m.rotation.z+=q.w.z*dt;
   if(q.m.position.y<q.s*.45){q.m.position.y=q.s*.45;if(q.v.y<-2.5){q.v.y*=-.28;q.v.x*=.5;q.v.z*=.5}else{q.rest=true;q.m.rotation.set(0,q.m.rotation.y,0);if(q.m.material===goo)q.m.scale.set(q.s*1.6,q.s*.45,q.s*1.6)}}}
  info.style.opacity=Math.max(0,1-since*3);if(since>1.3){endT.style.display=again.style.display='block'}}
 drawFx(dt);R.render(scene,cam)}
function dispose(){if(dead)return;dead=true;R.dispose();R.forceContextLoss();bitGeo.dispose();goo.dispose()}
setHose(-1.6,.5);
return {tick,reset,dispose,set:p=>{target=Math.max(target,Math.min(1,p))},get state(){return {shown,done,since}}}}
