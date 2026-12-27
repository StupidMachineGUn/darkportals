import * as TH from 'three';
import {RoomEnvironment} from 'three/examples/jsm/environments/RoomEnvironment.js';
import {GT,add,hero,ACT,MOV,startAct,animHero,mkTrail,stepTrail,glowSprite} from '../painted_kit.js';
/* Blocky style lab: 3 blocky hero styles + a shared animation system with anticipation, smear trails,
   hit-stop, squash & stretch, root motion, dodge roll, jump smash and spin attack. */
const cv=document.getElementById('c');
const R=new TH.WebGLRenderer({canvas:cv,antialias:true});R.setPixelRatio(Math.min(devicePixelRatio||1,2));R.shadowMap.enabled=true;R.shadowMap.type=TH.PCFShadowMap;R.toneMapping=TH.ACESFilmicToneMapping;R.toneMappingExposure=1.05;
const scene=new TH.Scene();scene.background=new TH.Color(0x27303f);scene.fog=new TH.Fog(0x27303f,16,42);
{const pm=new TH.PMREMGenerator(R);scene.environment=pm.fromScene(new RoomEnvironment(),.04).texture;scene.environmentIntensity=.5}
const cam=new TH.PerspectiveCamera(40,1,.1,100);
scene.add(new TH.HemisphereLight(0xc8d4f0,0x40362c,.7));
const sun=new TH.DirectionalLight(0xfff0d8,1.7);sun.position.set(5,9,4);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);Object.assign(sun.shadow.camera,{left:-16,right:16,top:16,bottom:-16,near:1,far:40});sun.shadow.bias=-.0004;sun.shadow.normalBias=.02;scene.add(sun,sun.target);
const rim=new TH.DirectionalLight(0x8aa8ff,1.3);rim.position.set(-6,5,-6);scene.add(rim);
{const c=document.createElement('canvas');c.width=c.height=128;const g=c.getContext('2d');g.fillStyle='#4b5a44';g.fillRect(0,0,128,128);for(let i=0;i<4;i++)for(let j=0;j<4;j++){g.fillStyle=(i+j)%2?'#526148':'#47553f';g.fillRect(i*32,j*32,32,32)}
 const t=new TH.CanvasTexture(c);t.wrapS=t.wrapT=TH.RepeatWrapping;t.repeat.set(30,30);t.magFilter=TH.NearestFilter;t.colorSpace=TH.SRGBColorSpace;const gr=new TH.Mesh(new TH.PlaneGeometry(120,120),new TH.MeshStandardMaterial({map:t,roughness:.95}));gr.rotation.x=-Math.PI/2;gr.receiveShadow=true;scene.add(gr)}
const ramp=new TH.DataTexture(new Uint8Array([80,80,80,255,160,160,160,255,230,230,230,255,255,255,255,255]),4,1,TH.RGBAFormat);ramp.minFilter=ramp.magFilter=TH.NearestFilter;ramp.needsUpdate=true;
const STY=[];
const add2=(name,desc,cfg,group='Classes')=>STY.push({name,desc,group,build:()=>hero(cfg)});
add2('Warrior','human plate warrior with a two-handed greatsword',{race:'human',skin:'human',hair:'brown',hstyle:'short',beard:'brown',face:{angry:1,scar:1},chest:['red','cloth'],plate:'steel',tassets:'steel',pauld:{c:'steel',r:.24,layers:2,spikes:'steel'},gaunt:'steel',greaves:'steel',cape:'red',weapon:'great',moves:'two',wopt:{gem:'red',glow:0xff5030}});
add2('Paladin','gold and white holy knight, hammer and shield',{race:'human',skin:'tan',helm:'full',helmC:'white',plume:'blue',eyeGlow:0xffe080,chest:['white','cloth'],plate:'gold',tabard:'blue',tassets:'gold',pauld:{c:'gold',r:.25,layers:1,gem:0xffe080},gaunt:'gold',greaves:'gold',cape:'blue',weapon:'hammer',wopt:{blade:'gold',shield:'white',emblem:'gold',glow:0xffd060}});
add2('Mage','robed arcanist with glowing staff and rune shoulders',{race:'elf',skin:'elf',hair:'white',hstyle:'long',face:{iris:'#40a0ff',f:0},helm:'circlet',pglow:0x60c0ff,chest:['purple','cloth'],robe:['purple','cloth'],pauld:{c:'purple',k:'cloth',r:.2,gem:0x60c0ff},arms:['purple','cloth'],cape:'blue',weapon:'staff',moves:'staff',wopt:{glow:0x60c0ff}});
add2('Rogue','hooded leather assassin with twin glowing daggers',{race:'human',skin:'tan',glove:1,helm:'hood',helmC:'black',mask:'dleather',face:{glow:'#40ff90'},chest:['dleather','leather'],pauld:{c:'dleather',k:'leather',r:.17},pants:['black','cloth'],boots:['dleather','leather'],cape:'black',weapon:'daggers',moves:'dual',wopt:{glow:0x40ff90,blade:'iron'}});
add2('Orc Berserker','huge green orc, fur, war paint and a double axe',{race:'orc',skin:'orc',hair:'black',hstyle:'mohawk',face:{angry:1,paint:'#c02020',brow:'#1a1a10'},chest:['brownfur','fur'],fur:'brownfur',pauld:{c:'iron',r:.28,spikes:'white',spikes2:4,skull:1,fur:'fur'},gaunt:'iron',pants:['leather','leather'],weapon:'axe2',moves:'two',wopt:{blade:'iron',glow:0xff4020}});
add2('Elf Ranger','tall elf in green leathers with a bow',{race:'elf',skin:'elf',glove:1,hair:'gold',hstyle:'pony',face:{iris:'#3a9a4a',f:1},chest:['green','leather'],pauld:{c:'dleather',k:'leather',r:.17},arms:['green','leather'],pants:['leather','leather'],cape:'green',pack:1,weapon:'bow',moves:'bow',wopt:{glow:0x80ff80}});
add2('Dwarf Defender','stout dwarf, braided beard, horned helm, hammer',{race:'dwarf',skin:'dwarf',glove:1,beard:'red',helm:'horned',helmC:'iron',face:{angry:1},chest:['blue','cloth'],plate:'iron',pauld:{c:'iron',r:.24,layers:1},gaunt:'iron',greaves:'iron',weapon:'hammer',wopt:{blade:'iron',shield:'iron',emblem:'gold'}});
add2('Valkyrie','female knight, winged pauldrons, braid and sword',{race:'humanF',skin:'human',hair:'gold',hstyle:'braid',face:{f:1,iris:'#3a7ad8'},chest:['blue','cloth'],plate:'steel',tassets:'steel',pauld:{c:'steel',r:.21,layers:1,spikes:'white',spikes2:5},gaunt:'steel',greaves:'steel',cape:'white',weapon:'sword',wopt:{glow:0x80c0ff}});
/* armour tiers (same warrior, rising gear) */
const T=[['T1 Recruit','padded cloth and a plain sword',{race:'human',skin:'human',hair:'brown',hstyle:'short',face:{},chest:['white','cloth'],pants:['leather','leather'],weapon:'sword',wopt:{blade:'iron',guard:'iron'}}],
 ['T2 Mercenary','leather armour, small pauldrons',{race:'human',skin:'human',hair:'brown',hstyle:'short',beard:'brown',face:{},chest:['leather','leather'],pauld:{c:'leather',k:'leather',r:.18},pants:['dleather','leather'],cape:'leather',weapon:'sword',wopt:{blade:'iron'}}],
 ['T3 Knight','steel plate, layered pauldrons, tabard',{race:'human',skin:'human',hair:'brown',beard:'brown',face:{angry:1},helm:'full',helmC:'steel',chest:['blue','cloth'],plate:'steel',tabard:'blue',tassets:'steel',pauld:{c:'steel',r:.23,layers:2},gaunt:'steel',greaves:'steel',cape:'blue',weapon:'sword',wopt:{shield:'blue',emblem:'gold'}}],
 ['T4 Champion','gilded epic plate, spikes, glowing blade',{race:'human',skin:'human',helm:'hornedhelm2',helmC:'dgold',chest:['red','cloth'],plate:'dgold',tabard:'red',tassets:'dgold',pauld:{c:'dgold',r:.27,layers:2,spikes:'gold',spikes2:4,gem:0xff5030},gaunt:'dgold',greaves:'dgold',cape:'red',weapon:'great',moves:'two',wopt:{blade:'gold',glow:0xff8030,gem:'red'}}],
 ['T5 Legendary','glowing runic plate with an aura',{race:'human',skin:'human',helm:'full',helmC:'teal',eyeGlow:0x80fff0,plume:'teal',chest:['black','cloth'],plate:'teal',pglow:0x30d0c0,tassets:'teal',pauld:{c:'teal',r:.3,layers:3,spikes:'teal',spikes2:5,gem:0x80fff0},gaunt:'teal',greaves:'teal',cape:'teal',weapon:'great',moves:'two',aura:0x40ffe0,wopt:{blade:'teal',glow:0x60fff0,gem:'teal'}}]];
for(const [n,d,c] of T)add2(n,d,c,'Armour tiers');
scene.traverse(o=>{if(o.isLight)o.layers.enable(1)});
/* ---------- heroes ---------- */
const FACE0=1.05,NC=()=>innerWidth<innerHeight?2:4,HX=i=>((i%NC())-(NC()-1)/2)*(NC()===2?3.6:3.4),HZ=i=>-Math.floor(i/NC())*(NC()===2?3.8:4.4);
const GI={};const HEROES=STY.map((st,i)=>{const gi=GI[st.group]=(GI[st.group]||0);GI[st.group]++;const B=st.build();scene.add(B.root);B.root.traverse(m=>{if(m.isMesh)m.castShadow=true});
 const dm=mkDummy();scene.add(dm.g);return {st,B,gi,x:HX(gi),z:HZ(gi),face:FACE0,spd:0,ph:0,tt:Math.random()*5,act:null,q:null,ft:null,dm,trail:mkTrail(scene,B)}});
function mkDummy(){const g=new TH.Group(),m=new TH.MeshLambertMaterial({color:0x4a2e16}),p=new TH.Group();g.add(p);
 add(g,new TH.CylinderGeometry(.06,.06,1.2,6),new TH.MeshStandardMaterial({color:0x6a4a2a,roughness:.9}),0,.6,0);add(p,new TH.BoxGeometry(.5,.6,.3),m,0,1.1,0);add(p,new TH.BoxGeometry(.34,.34,.34),m,0,1.6,0);add(p,new TH.BoxGeometry(.9,.12,.12),m,0,1.25,0);
 const tg=add(p,new TH.CircleGeometry(.12,16),new TH.MeshBasicMaterial({color:0xc03030}),0,1.15,.155);return {g,p,vx:0,vz:0,ax:0,az:0,flash:0,mats:[m]}}
/* ---------- fx ---------- */
const FX=[];const spG=new TH.BoxGeometry(.07,.07,.07);
function sparks(p,n,c){for(let i=0;i<n;i++){const m=new TH.Mesh(spG,new TH.MeshBasicMaterial({color:c,transparent:true}));m.position.copy(p);scene.add(m);const a=Math.random()*6.28,u=Math.random()*2-.3;FX.push({m,t:0,life:.35+Math.random()*.25,v:new TH.Vector3(Math.cos(a)*3,2+u*2.5,Math.sin(a)*3)})}}
function shock(x,z){const m=new TH.Mesh(new TH.RingGeometry(.4,.55,32),new TH.MeshBasicMaterial({color:0xffe0a0,transparent:true,side:TH.DoubleSide,blending:TH.AdditiveBlending}));m.rotation.x=-Math.PI/2;m.position.set(x,.04,z);scene.add(m);FX.push({m,t:0,life:.5,ring:1});
 for(let i=0;i<14;i++){const c=new TH.Mesh(new TH.BoxGeometry(.12,.12,.12),new TH.MeshStandardMaterial({color:0x6a5a40,roughness:.9}));c.position.set(x,.1,z);scene.add(c);const a=i/14*6.28;FX.push({m:c,t:0,life:.6,v:new TH.Vector3(Math.cos(a)*3.5,3+Math.random()*2,Math.sin(a)*3.5),rock:1})}}
function updFx(dt){GT.value+=dt;for(let i=PJ.length-1;i>=0;i--){const p=PJ[i];p.t+=dt;const k=Math.min(1,p.t/p.T);p.m.position.lerpVectors(p.from,p.to,k);p.m.position.y+=Math.sin(k*Math.PI)*.25;p.m.lookAt(p.to);p.m.rotateX(Math.PI/2);if(k>=1){scene.remove(p.m);PJ.splice(i,1);impact(p.h,p.A,true)}}
 for(const h of HEROES){const B=h.B;if(!B.root.visible)continue;if(B.pulse)B.pulse.forEach((s,j)=>{const q=1+.15*Math.sin(GT.value*5+j);if(s.isSprite)s.scale.setScalar((s.userData.s0||(s.userData.s0=s.scale.x))*q)});
  if(B.aura&&Math.random()<dt*30){const sp=glowSprite(B.aura.c,.25);const a=Math.random()*6.28;sp.position.set(h.x+Math.cos(a)*.5,.1+Math.random()*.4,h.z+Math.sin(a)*.5);scene.add(sp);FX.push({m:sp,t:0,life:1.2,aura:1,v:new TH.Vector3(0,1.2,0)})}}
for(let i=FX.length-1;i>=0;i--){const f=FX[i];f.t+=dt;const k=f.t/f.life;if(k>=1){scene.remove(f.m);FX.splice(i,1);continue}
 if(f.star){const s=f.star*(.4+k*1.2);f.m.scale.set(s,s,1);f.m.material.opacity=1-k}else if(f.aura){f.m.position.addScaledVector(f.v,dt);f.m.material.opacity=Math.sin(k*Math.PI)*.8}else if(f.ring){const s=1+k*6;f.m.scale.set(s,s,s);f.m.material.opacity=1-k}else{f.v.y-=12*dt;f.m.position.addScaledVector(f.v,dt);if(f.m.position.y<.05){f.m.position.y=.05;f.v.y*=-.3}f.m.rotation.x+=dt*8;if(f.m.material.opacity!==undefined)f.m.material.opacity=1-k}}}
/* ---------- state + input ---------- */
const S={group:'Classes',sel:-1,yaw:-.15,pitch:.42,dist:17,shake:0,stop:0,slow:1,frozen:false};
const keys={};let stick=[0,0];
addEventListener('keydown',e=>{keys[e.code]=1;const m={KeyJ:'atk',Space:'atk',KeyK:'spin',KeyL:'roll',KeyI:'jump'}[e.code];if(m){press(m);e.preventDefault()}});addEventListener('keyup',e=>keys[e.code]=0);
const targets=()=>S.sel<0?HEROES.filter(h=>h.st.group===S.group):[HEROES[S.sel]];
function start(h,n){startAct(h,n);const m=moveVec();if(m&&S.sel>=0)h.face=Math.atan2(m[0],m[1])}
function press(m){for(const h of targets()){const a=h.act,L=MOV[h.B.moves].atk;if(m==='atk'){if(!a)start(h,L[0]);else{const k=L.indexOf(a.n);if(k>=0)h.q=L[(k+1)%L.length]}}else if(!a||a.t>a.A.chain*.8||(L.includes(a.n)&&a.t>[].concat(a.A.hit)[0]))start(h,m)}}
function moveVec(){let ix=(keys.KeyD||keys.ArrowRight?1:0)-(keys.KeyA||keys.ArrowLeft?1:0)+stick[0],iy=(keys.KeyW||keys.ArrowUp?1:0)-(keys.KeyS||keys.ArrowDown?1:0)+stick[1];const l=Math.hypot(ix,iy);if(l<.15)return null;if(l>1){ix/=l;iy/=l}
 const fx=-Math.sin(S.yaw),fz=-Math.cos(S.yaw);return [fx*iy-fz*ix,fz*iy+fx*ix,Math.min(1,l)]}
/* lab locomotion: input drives speed and facing, then the kit animates */
const lerp=(a,b,t)=>a+(b-a)*t;
function move(h,vx,vz,dt,a){const sty=h.B.moves;h.x+=vx*dt;h.z+=vz*dt;if(S.sel>=0&&h.dm.placed&&!(a&&a.n==='roll')){const dx=h.x-h.dm.g.position.x,dz=h.z-h.dm.g.position.z,d=Math.hypot(dx,dz)||1,mn=sty==='two'?1.25:1.0;if(d<mn){h.x+=dx/d*(mn-d);h.z+=dz/d*(mn-d)}}if(S.sel<0){const e=Math.min(1,dt*2.2),m=null;h.x+=(HX(h.gi)-h.x)*e;h.z+=(HZ(h.gi)-h.z)*e;if(!a&&!m)h.face+=Math.atan2(Math.sin(FACE0-h.face),Math.cos(FACE0-h.face))*Math.min(1,dt*3)}}
function stepHero(h,dt,ti){const m=S.sel===ti?moveVec():null,a=h.act;h.space=scene;h.seed=ti*1.37;h.move=move;
 /* speed: accelerate and brake, lean into both */
 const top=(keys.ShiftLeft||keys.ShiftRight||(m&&Math.hypot(stick[0],stick[1])>.9))?4.9:2.3;let want=m&&!a?top*m[2]:0,ps=h.spd;h.spd+=(want-h.spd)*(1-Math.exp(-dt*(want>h.spd?7:10)));if(h.spd<.03&&!want)h.spd=0;
 h.acc=lerp(h.acc||0,dt>0?(h.spd-ps)/dt:0,1-Math.exp(-dt*9));let tr=0;
 if(m&&!a){const tf=Math.atan2(m[0],m[1]),d=Math.atan2(Math.sin(tf-h.face),Math.cos(tf-h.face)),st=d*(1-Math.exp(-dt*11));h.face+=st;tr=dt>0?st/dt:0}
 h.turn=lerp(h.turn||0,tr,1-Math.exp(-dt*8));

 animHero(h,dt);
 if(h.fire){const A=h.fire;h.fire=null;impact(h,A)}
 stepTrail(h,dt);
 /* dummy */
 const D=h.dm;D.g.visible=true;if(!D.placed||S.sel<0){D.g.position.set(HX(h.gi)+Math.sin(FACE0)*2.1,0,HZ(h.gi)+Math.cos(FACE0)*2.1);D.g.rotation.y=FACE0+Math.PI;D.placed=1}
 D.vx+=(-D.ax*60-D.vx*5)*dt;D.vz+=(-D.az*60-D.vz*5)*dt;D.ax+=D.vx*dt;D.az+=D.vz*dt;D.p.rotation.set(D.az,0,-D.ax);D.flash=Math.max(0,D.flash-dt*7);D.mats[0].emissive.setRGB(D.flash*.6,D.flash*.42,D.flash*.25)}
const STAR=(()=>{const c=document.createElement('canvas');c.width=c.height=128;const g=c.getContext('2d');g.translate(64,64);g.fillStyle='#fff';g.beginPath();for(let i=0;i<16;i++){const r=i%2?18:62,a=i/16*6.283;g.lineTo(Math.cos(a)*r,Math.sin(a)*r)}g.fill();return new TH.CanvasTexture(c)})();
function star(p,col,s){const sp=new TH.Sprite(new TH.SpriteMaterial({map:STAR,color:col,transparent:true,blending:TH.AdditiveBlending,depthWrite:false}));sp.position.copy(p);sp.material.rotation=Math.random()*3;scene.add(sp);FX.push({m:sp,t:0,life:.28,star:s})}
const PJ=[];
function impact(h,A,real){if(A.proj&&!real){const B=h.B;(B.bow||B.w).updateWorldMatrix(true,false);const from=new TH.Vector3(...B.tip).applyMatrix4(B.w.matrixWorld);if(A.proj==='arrow'){B.bow.updateWorldMatrix(true,false);from.set(0,0,0).applyMatrix4(B.bow.matrixWorld)}const to=new TH.Vector3(h.dm.g.position.x,1.2,h.dm.g.position.z),col=B.pulse&&B.pulse[0]?B.pulse[0].material.color.getHex():0xffffff;
  const m=A.proj==='orb'?new TH.Mesh(new TH.IcosahedronGeometry(.16,1),new TH.MeshBasicMaterial({color:col})):new TH.Mesh(new TH.CylinderGeometry(.015,.015,.8,4),new TH.MeshBasicMaterial({color:0xf0e0c0}));const gl=glowSprite(col,A.proj==='orb'?1:.5);m.add(gl);m.position.copy(from);scene.add(m);const d=from.distanceTo(to);PJ.push({m,from,to,t:0,T:Math.max(.08,d/16),h,A});return}
const D=h.dm,dx=D.g.position.x-h.x,dz=D.g.position.z-h.z,d=Math.hypot(dx,dz);
 if(A.shock)shock(h.x+Math.sin(h.face)*1.3,h.z+Math.cos(h.face)*1.3);
 if(d<2.8||real){const k=(A.shock?.9:.5)/(d||1);D.vx+=dx*k*3;D.vz+=dz*k*3;D.flash=1;const hp=new TH.Vector3(D.g.position.x,1.25,D.g.position.z),hc=h.B.pulse&&h.B.pulse[0]?h.B.pulse[0].material.color.getHex():0xfff0b0;sparks(hp,12,hc);star(hp,hc,1.6);S.stop=A.shock?.12:.07;S.shake=A.shock?.35:.14}else S.shake=Math.max(S.shake,A.shock?.25:.04)}
function resize(){R.setSize(innerWidth,innerHeight,false);cam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix()}addEventListener('resize',resize);resize();
let lt=performance.now();
function frame(now){const rdt=Math.max(0,Math.min(.05,(now-lt)/1000));lt=now;let dt=rdt*S.slow;if(S.stop>0){S.stop-=rdt;dt*=.04}if(S.frozen)dt=0;
 HEROES.forEach((h,i)=>{h.B.root.visible=S.sel<0?h.st.group===S.group:S.sel===i;if(h.cape)h.cape.m.visible=h.B.root.visible;h.trail.m.visible=h.B.root.visible;if(h.B.root.visible)stepHero(h,dt,i);else h.dm.g.visible=false});updFx(dt);
 S.shake=Math.max(0,S.shake-rdt*1.6);const sk=S.shake*S.shake*2,f=S.sel<0?{x:0,z:-(Math.ceil((GI[S.group]||1)/NC())-1)*(NC()===2?1.9:2.2)}:HEROES[S.sel],tx=f.x,tz=f.z,ty=S.camY||1.0,cp=Math.cos(S.pitch),asp=innerWidth/innerHeight,dist=(S.sel<0?S.dist:S.dist*.5)*(asp<1?Math.pow(1/asp,S.sel<0?.42:.45):1);
 cam.position.set(tx+Math.sin(S.yaw)*cp*dist+(Math.random()-.5)*sk,ty+Math.sin(S.pitch+(S.sel<0&&asp<1?.2:0))*dist+(Math.random()-.5)*sk,tz+Math.cos(S.yaw)*cp*dist);cam.lookAt(tx,ty,tz);
 sun.position.set(tx+5,9,tz+4);sun.target.position.set(tx,0,tz);
 for(const h of HEROES){const sp=h.B.sprite;if(!sp)continue;sp.pl.visible=h.B.root.visible;if(!sp.pl.visible)continue;const c=new TH.Vector3(h.x,1.15,h.z),d=cam.position.clone().sub(c).setY(0).normalize();sp.pl.position.set(h.x,1.22,h.z);sp.pl.lookAt(cam.position.x,1.22,cam.position.z);
  sp.oc.position.copy(c).addScaledVector(d,8).setY(1.15+2.2);sp.oc.lookAt(c.x,c.y,c.z);const bg=scene.background,fg=scene.fog;scene.background=null;scene.fog=null;R.setRenderTarget(sp.rt);R.setClearColor(0,0);R.clear();R.render(scene,sp.oc);R.setRenderTarget(null);scene.background=bg;scene.fog=fg}
 R.render(scene,cam);if(!S.noLoop)requestAnimationFrame(frame)}
requestAnimationFrame(frame);
/* ---------- UI ---------- */
const $=id=>document.getElementById(id);
function drawUI(){const box=$('styles'),grp=[...new Set(STY.map(s=>s.group))];box.innerHTML='<div>'+grp.map(g=>'<button class="bt grp'+(g===S.group?' on':'')+'" data-g="'+g+'">'+(g==='Classes'?'⚔️ ':'🛡️ ')+g+'</button>').join('')+'</div><div style="margin-top:6px"><button class="bt sty'+(S.sel<0?' on':'')+'" data-i="-1">👀 Compare</button>'+STY.map((s,i)=>s.group===S.group?'<button class="bt sty'+(S.sel===i?' on':'')+'" data-i="'+i+'">'+s.name+'</button>':'').join('')+'</div>';
 box.querySelectorAll('.grp').forEach(b=>b.onclick=()=>{S.group=b.dataset.g;setSel(-1)});box.querySelectorAll('.sty').forEach(b=>b.onclick=()=>setSel(+b.dataset.i))}
const setSel=i=>{S.sel=i;drawUI();$('stdesc').textContent=i<0?S.group+' side by side: every button plays on all of them.':STY[i].name+': '+STY[i].desc+'. Move with WASD / stick.';S.yaw=i<0?-.15:S.yaw};
setSel(-1);
for(const [id,m] of [['bA','atk'],['bSpin','spin'],['bRoll','roll'],['bJump','jump']])$(id).onclick=()=>press(m);
$('bSlow').onclick=()=>{S.slow=S.slow===1?.25:1;$('bSlow').classList.toggle('on',S.slow!==1)};
let drag=null;cv.addEventListener('pointerdown',e=>{drag={x:e.clientX,y:e.clientY};cv.setPointerCapture(e.pointerId)});cv.addEventListener('pointermove',e=>{if(!drag)return;S.yaw-=(e.clientX-drag.x)*.008;S.pitch=Math.max(.05,Math.min(1.2,S.pitch+(e.clientY-drag.y)*.005));drag={x:e.clientX,y:e.clientY}});cv.addEventListener('pointerup',()=>drag=null);
cv.addEventListener('wheel',e=>{S.dist=Math.max(3,Math.min(26,S.dist+e.deltaY*.006))},{passive:true});
const js=$('js'),kn=$('kn');let jid=null;const jm=e=>{const r=js.getBoundingClientRect();let dx=(e.clientX-r.left-r.width/2)/(r.width/2),dy=(e.clientY-r.top-r.height/2)/(r.height/2);const l=Math.hypot(dx,dy);if(l>1){dx/=l;dy/=l}stick=[dx,-dy];kn.style.transform=`translate(${dx*34}px,${dy*34}px)`};
js.addEventListener('pointerdown',e=>{jid=e.pointerId;js.setPointerCapture(jid);jm(e);e.stopPropagation()});js.addEventListener('pointermove',e=>{if(e.pointerId===jid)jm(e)});const je=e=>{if(e.pointerId===jid){jid=null;stick=[0,0];kn.style.transform=''}};js.addEventListener('pointerup',je);js.addEventListener('pointercancel',je);
window.LAB={S,cam,keys,HEROES,ACT,start,press,setSel,step:(dt,n=1)=>{for(let k=0;k<n;k++){HEROES.forEach((h,i)=>{if(S.sel<0?h.st.group===S.group:S.sel===i)stepHero(h,dt,i)});updFx(dt)}},render:()=>{frame(performance.now())}};
