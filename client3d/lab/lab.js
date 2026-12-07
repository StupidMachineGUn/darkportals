import * as TH from 'three';
/* Model Lab: barbarian with battle axe - procedural skeleton, 2-bone IK hands on the axe, combo attacks */
const cv=document.getElementById('c');
const R=new TH.WebGLRenderer({canvas:cv,antialias:true});R.setPixelRatio(Math.min(devicePixelRatio||1,2));R.shadowMap.enabled=true;R.shadowMap.type=TH.PCFShadowMap;R.toneMapping=TH.ACESFilmicToneMapping;R.toneMappingExposure=1.05;
const scene=new TH.Scene();scene.background=new TH.Color(0x2a3244);scene.fog=new TH.Fog(0x2a3244,14,40);
const cam=new TH.PerspectiveCamera(42,1,.1,100);
scene.add(new TH.HemisphereLight(0xb8c8e8,0x453a30,1.15));
const sun=new TH.DirectionalLight(0xfff0d8,2.3);sun.position.set(4,8,3);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);const sc=sun.shadow.camera;sc.left=-6;sc.right=6;sc.top=6;sc.bottom=-6;sc.near=1;sc.far=25;sun.shadow.bias=-.0004;scene.add(sun,sun.target);
const rim=new TH.DirectionalLight(0x6a90ff,1.0);rim.position.set(-5,4,-6);scene.add(rim);
const ramp=new TH.DataTexture(new Uint8Array([90,90,90,255,150,150,150,255,205,205,205,255,255,255,255,255]),4,1,TH.RGBAFormat);ramp.minFilter=ramp.magFilter=TH.NearestFilter;ramp.needsUpdate=true;
const mat=(c,o={})=>new TH.MeshToonMaterial(Object.assign({color:c,gradientMap:ramp,flatShading:true},o));
const mk=(par,geo,m,x=0,y=0,z=0)=>{const q=new TH.Mesh(geo,m);q.position.set(x,y,z);q.castShadow=true;par.add(q);return q};
/* ground */
{const c=document.createElement('canvas');c.width=c.height=256;const g=c.getContext('2d');g.fillStyle='#39425a';g.fillRect(0,0,256,256);g.strokeStyle='#4a5470';g.lineWidth=2;g.strokeRect(0,0,256,256);g.fillStyle='#343c52';g.fillRect(0,0,128,128);g.fillRect(128,128,128,128);
 const t=new TH.CanvasTexture(c);t.wrapS=t.wrapT=TH.RepeatWrapping;t.repeat.set(40,40);t.colorSpace=TH.SRGBColorSpace;t.anisotropy=4;const gr=new TH.Mesh(new TH.CircleGeometry(60,48),new TH.MeshToonMaterial({map:t,gradientMap:ramp}));gr.rotation.x=-Math.PI/2;gr.receiveShadow=true;scene.add(gr)}
/* materials */
const M={tunic:mat(0xd8d0c4),tunicD:mat(0xb4a898),skin:mat(0xd6c6bc),hair:mat(0x14100e),leath:mat(0x4a3028),leathD:mat(0x2e1d18),pants:mat(0xa89a7c),glove:mat(0xece8e4),gold:mat(0xc9a54a),haft:mat(0xc06a20),steel:mat(0x7f9cc2,{emissive:0x0c1828}),steelD:mat(0x5a6878),eye:new TH.MeshBasicMaterial({color:0x14110e})};
const CHEST=[];const root=new TH.Group();scene.add(root);
const hips=new TH.Group();root.add(hips);
{const p=mk(hips,new TH.CylinderGeometry(.2,.22,.2,8),M.pants);p.scale.z=.8}
const spine=new TH.Group();spine.position.y=.1;hips.add(spine);
{const pr=[[.2,0],[.24,.12],[.29,.3],[.31,.45],[.27,.55],[.12,.62],[.001,.63]].map(([r,y])=>new TH.Vector2(r,y)),t=new TH.Mesh(new TH.LatheGeometry(pr,8),M.tunic);t.scale.set(1.12,1,.7);t.castShadow=true;spine.add(t);CHEST.push(t);
 for(const sx of [-1,1]){const pe=mk(spine,new TH.SphereGeometry(.12,7,5),M.tunic,sx*.115,.42,.16);pe.scale.set(1.1,.85,.7)}
 for(const y of [.12,.2,.28]){mk(spine,new TH.BoxGeometry(.2,.012,.02),M.tunicD,0,y,.205-y*.1)}mk(spine,new TH.BoxGeometry(.012,.22,.02),M.tunicD,0,.22,.2);
 mk(spine,new TH.CylinderGeometry(.225,.225,.08,8),M.leathD,0,.04,0).scale.z=.74;mk(spine,new TH.BoxGeometry(.07,.06,.03),M.gold,0,.04,.17);mk(spine,new TH.BoxGeometry(.13,.14,.09),M.leath,.22,-.02,.1).rotation.y=.4;
 const st=mk(spine,new TH.BoxGeometry(.06,.78,.03),M.leathD,0,.32,.2);st.rotation.z=-.58;const st2=mk(spine,new TH.BoxGeometry(.06,.78,.03),M.leathD,0,.32,-.2);st2.rotation.z=.58;
 const pa=mk(spine,new TH.SphereGeometry(.17,8,6,0,6.283,0,1.7),M.leath,.33,.57,0);pa.scale.set(1.1,.75,1.1);mk(spine,new TH.TorusGeometry(.155,.02,4,10),M.leathD,.33,.58,0).rotation.x=Math.PI/2;
 mk(spine,new TH.CylinderGeometry(.075,.09,.12,6),M.skin,0,.66,0)}
const head=new TH.Group();head.position.set(0,.7,0);spine.add(head);
{const h=mk(head,new TH.SphereGeometry(.15,8,6),M.skin,0,.14,0);h.scale.set(.95,1.12,1);mk(head,new TH.BoxGeometry(.2,.1,.17),M.skin,0,.05,.04);
 for(const x of [-1,1]){mk(head,new TH.BoxGeometry(.03,.025,.02),M.eye,x*.055,.16,.142);mk(head,new TH.BoxGeometry(.06,.014,.02),M.hair,x*.055,.19,.145).rotation.z=-x*.18;mk(head,new TH.SphereGeometry(.03,5,4),M.skin,x*.15,.14,0)}
 mk(head,new TH.ConeGeometry(.022,.06,4),M.skin,0,.12,.16).rotation.x=1.45;
 mk(head,new TH.BoxGeometry(.3,.1,.3),M.hair,0,.27,-.01);mk(head,new TH.BoxGeometry(.3,.26,.1),M.hair,0,.16,-.13);for(const x of [-1,1])mk(head,new TH.BoxGeometry(.04,.16,.2),M.hair,x*.14,.2,-.04);
 mk(head,new TH.BoxGeometry(.25,.13,.1),M.hair,0,.04,.1);mk(head,new TH.ConeGeometry(.1,.14,4),M.hair,0,-.06,.1).rotation.x=3.0;mk(head,new TH.BoxGeometry(.12,.025,.03),M.hair,0,.09,.16)}
const ARM=[];
for(const sx of [-1,1]){const up=new TH.Group();up.position.set(sx*.33,.56,0);spine.add(up);
 mk(up,new TH.SphereGeometry(.085,6,5),M.tunic);mk(up,new TH.CylinderGeometry(.08,.068,.3,6),M.tunic,0,-.15,0);
 const fo=new TH.Group();fo.position.y=-.3;up.add(fo);mk(fo,new TH.SphereGeometry(.07,6,5),M.tunic);mk(fo,new TH.CylinderGeometry(.072,.058,.3,6),M.leathD,0,-.15,0);for(const y of [-.06,-.24])mk(fo,new TH.TorusGeometry(.068,.012,4,8),M.leath,0,y,0).rotation.x=Math.PI/2;
 const hd=new TH.Group();hd.position.y=-.3;fo.add(hd);mk(hd,new TH.BoxGeometry(.12,.085,.085),M.glove);for(let i=0;i<3;i++)mk(hd,new TH.BoxGeometry(.03,.03,.035),M.glove,(i-1)*.04,-.0,.055);
 ARM.push({up,fo,hd,sh:new TH.Vector3(sx*.33,.56,0),fq:new TH.Quaternion(),pole:new TH.Vector3(sx*.8,-.7,-.25).normalize(),g:sx<0?0:.3})}
const LEG=[];
for(const sx of [-1,1]){const th=new TH.Group();th.position.set(sx*.12,-.08,0);hips.add(th);
 mk(th,new TH.SphereGeometry(.105,6,5),M.pants);mk(th,new TH.CylinderGeometry(.11,.085,.46,6),M.pants,0,-.23,0);
 const sh=new TH.Group();sh.position.y=-.46;th.add(sh);mk(sh,new TH.SphereGeometry(.09,6,5),M.pants);mk(sh,new TH.CylinderGeometry(.085,.062,.46,6),M.pants,0,-.23,0);
 mk(sh,new TH.CylinderGeometry(.1,.085,.17,6),M.leath,0,-.27,0);mk(sh,new TH.CylinderGeometry(.115,.1,.05,6),M.leathD,0,-.18,0);mk(sh,new TH.CylinderGeometry(.075,.07,.1,6),M.leathD,0,-.4,0);
 const ft=new TH.Group();ft.position.y=-.46;sh.add(ft);mk(ft,new TH.BoxGeometry(.12,.09,.27),M.leathD,0,-.04,.07);mk(ft,new TH.BoxGeometry(.11,.07,.08),M.leath,0,-.05,.2).rotation.x=.2;
 LEG.push({th,sh,ft})}
/* battle axe: haft along +y, grip at y=0, butt at -0.6, head at 1.05; crescents face +-z (edge leads in a chop) */
const axe=new TH.Group();axe.rotation.order='YXZ';spine.add(axe);
mk(axe,new TH.CylinderGeometry(.024,.024,1.7,6),M.haft,0,.25,0);mk(axe,new TH.CylinderGeometry(.03,.03,.34,6),M.leathD,0,.06,0);mk(axe,new TH.CylinderGeometry(.03,.03,.3,6),M.leathD,0,.4,0);mk(axe,new TH.ConeGeometry(.04,.1,6),M.steelD,0,-.62,0).rotation.x=Math.PI;mk(axe,new TH.CylinderGeometry(.034,.034,.05,6),M.steelD,0,.88,0);
const ahead=new TH.Group();ahead.position.y=1.05;axe.add(ahead);
{mk(ahead,new TH.BoxGeometry(.09,.2,.09),M.steelD);mk(ahead,new TH.ConeGeometry(.04,.22,5),M.steel,0,.2,0);
 const sh=new TH.Shape();sh.moveTo(.1,.12);sh.quadraticCurveTo(.1,.36,.16,.56);sh.quadraticCurveTo(.98,.2,.62,-.0);sh.quadraticCurveTo(.98,-.2,.16,-.56);sh.quadraticCurveTo(.1,-.36,.1,-.12);sh.quadraticCurveTo(.3,0,.1,.12);
 const gm=new TH.ExtrudeGeometry(sh,{depth:.05,bevelEnabled:true,bevelSize:.012,bevelThickness:.012,bevelSegments:1,curveSegments:6});gm.translate(0,0,-.025);gm.scale(.62,.62,1);
 for(const s of [1,-1]){const b=mk(ahead,gm,M.steel);b.rotation.y=s>0?-Math.PI/2:Math.PI/2;/* blade x-> +-z */b.castShadow=true;mk(ahead,new TH.BoxGeometry(.05,.18,.05),M.steelD,0,0,s*.08).scale.set(1,1,1)}}
const glint=new TH.Sprite(new TH.SpriteMaterial({map:(()=>{const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d'),gr=g.createRadialGradient(32,32,0,32,32,32);gr.addColorStop(0,'rgba(255,255,255,1)');gr.addColorStop(.25,'rgba(190,225,255,.7)');gr.addColorStop(1,'rgba(120,180,255,0)');g.fillStyle=gr;g.fillRect(0,0,64,64);const t=new TH.CanvasTexture(c);return t})(),transparent:true,blending:TH.AdditiveBlending,depthWrite:false}));glint.scale.set(.3,.3,1);glint.position.set(0,.14,.36);ahead.add(glint);
/* ---------- poses ---------- */
const REST={p:[-.1,.3,.34],r:[.55,0,-.3],ro:0,ty:0,tx:0,tz:0,crouch:0,lunge:0};
const PK=['p','r'];
const mkP=(o)=>Object.assign({},REST,o);
const ATK=[
 {name:'Overhead chop',dur:1.15,hit:.58,win:.5,chain:.88,step:[.36,.58,.8],fx:[.44,.7,'chop'],keys:[
  [0,REST,0],
  [.30,mkP({p:[-.1,.8,.1],r:[-1.15,0,-.06],ty:.2,tx:-.3,lunge:-.35}),2],
  [.42,mkP({p:[-.1,.86,.07],r:[-1.35,0,-.06],ty:.26,tx:-.4,lunge:-.45}),0],
  [.58,mkP({p:[-.08,.46,.5],r:[1.3,0,-.06],ty:-.15,tx:.5,crouch:.42,lunge:1}),1],
  [.74,mkP({p:[-.08,.36,.55],r:[1.6,0,-.06],ty:-.1,tx:.56,crouch:.46,lunge:1}),2],
  [1.15,REST,0]]},
 {name:'Side sweep',dur:1.05,hit:.54,win:.45,chain:.78,step:[.3,.54,.6],fx:[.38,.68,'sweep'],keys:[
  [0,REST,0],
  [.28,mkP({p:[-.12,.56,.22],r:[1.15,.3,0],ro:Math.PI/2,ty:-1.0,tx:.05,crouch:.25,lunge:-.55}),2],
  [.38,mkP({p:[-.12,.56,.2],r:[1.15,.3,0],ro:Math.PI/2,ty:-1.1,tx:.05,crouch:.28,lunge:-.6}),0],
  [.54,mkP({p:[-.02,.56,.3],r:[1.15,.55,0],ro:Math.PI/2,ty:.95,tx:.15,crouch:.3,lunge:1}),1],
  [.68,mkP({p:[.0,.58,.3],r:[1.15,.7,0],ro:Math.PI/2,ty:1.15,tx:.15,crouch:.3,lunge:1}),2],
  [1.05,REST,0]]},
 {name:'Heavy slam',dur:1.6,hit:.98,win:.8,chain:1.3,step:[.7,.98,1.1],fx:[.84,1.1,'slam'],keys:[
  [0,REST,0],
  [.5,mkP({p:[-.05,.9,.04],r:[-.55,0,0],ty:0,tx:-.5,crouch:-.15,lunge:-.2}),2],
  [.72,mkP({p:[-.05,.96,.0],r:[-.4,0,0],ty:.1,tx:-.55,crouch:-.18,lunge:-.3}),0],
  [.98,mkP({p:[-.08,.3,.55],r:[2.15,0,0],ty:-.1,tx:.65,crouch:.6,lunge:1}),1],
  [1.12,mkP({p:[-.08,.28,.55],r:[2.25,0,0],ty:-.1,tx:.68,crouch:.62,lunge:1}),2],
  [1.6,REST,0]]}];
const ease=(t,e)=>e===1?t*t*t:e===2?1-(1-t)*(1-t)*(1-t):t*t*(3-2*t);
const lerp=(a,b,t)=>a+(b-a)*t;
function samp(keys,t){let i=0;while(i<keys.length-2&&t>keys[i+1][0])i++;const a=keys[i],b=keys[i+1],k=Math.max(0,Math.min(1,(t-a[0])/(b[0]-a[0]))),e=ease(k,b[2]),A=a[1],B=b[1],o={p:[0,0,0],r:[0,0,0]};for(let j=0;j<3;j++){o.p[j]=lerp(A.p[j],B.p[j],e);o.r[j]=lerp(A.r[j],B.r[j],e)}for(const f of ['ro','ty','tx','tz','crouch','lunge'])o[f]=lerp(A[f],B[f],e);return o}
function mixP(a,b,w){const o={p:[0,0,0],r:[0,0,0]};for(let j=0;j<3;j++){o.p[j]=lerp(a.p[j],b.p[j],w);o.r[j]=lerp(a.r[j],b.r[j],w)}for(const f of ['ro','ty','tx','tz','crouch','lunge'])o[f]=lerp(a[f],b[f],w);return o}
/* ---------- IK ---------- */
const DOWN=new TH.Vector3(0,-1,0),vA=new TH.Vector3(),vU=new TH.Vector3(),vP=new TH.Vector3(),vE=new TH.Vector3(),vF=new TH.Vector3(),qF=new TH.Quaternion(),qC=new TH.Quaternion().setFromAxisAngle(new TH.Vector3(0,0,1),Math.PI/2),qT=new TH.Quaternion(),vT=new TH.Vector3();
function ik(arm,target){const L1=.3,L2=.3;vA.copy(target).sub(arm.sh);let d=vA.length();const mx=(L1+L2)*.997;if(d>mx){vA.multiplyScalar(mx/d);d=mx}if(d<.15){vA.setLength(.15);d=.15}vU.copy(vA).normalize();
 const A=Math.acos(Math.max(-1,Math.min(1,(L1*L1+d*d-L2*L2)/(2*L1*d))));vP.copy(arm.pole).addScaledVector(vU,-arm.pole.dot(vU)).normalize();
 vE.copy(vU).multiplyScalar(Math.cos(A)*L1).addScaledVector(vP,Math.sin(A)*L1);vF.copy(vA).sub(vE);
 arm.up.quaternion.setFromUnitVectors(DOWN,vE.clone().normalize());qF.setFromUnitVectors(DOWN,vF.normalize());arm.fo.quaternion.copy(arm.up.quaternion).invert().multiply(qF);arm.fq.copy(qF)}
/* ---------- state ---------- */
const S={x:0,z:0,face:0,phase:0,spd:0,tt:0,atk:null,n:0,frozen:false,slow:1,run:false,input:[0,0],yaw:Math.PI-.55,pitch:.28,dist:5.6,shake:0,trailOn:false,hits:0};
root.rotation.y=S.face;
const keys={};addEventListener('keydown',e=>{keys[e.code]=1;if(e.code==='Space'||e.code==='KeyJ'){pressAtk();e.preventDefault()}if(e.code==='KeyR')S.run=!S.run});addEventListener('keyup',e=>{keys[e.code]=0});
let stick=[0,0];
function startAtk(n){const A=ATK[n];S.atk={n,t:0,A,fired:false,queued:false};const m=moveVec();if(m){S.face=Math.atan2(m[0],m[1])}fxLabel(A.name)}
function pressAtk(){if(!S.atk)startAtk(0);else if(S.atk.t>S.atk.A.win*.55)S.atk.queued=true}
function moveVec(){let ix=(keys.KeyD||keys.ArrowRight?1:0)-(keys.KeyA||keys.ArrowLeft?1:0)+stick[0],iy=(keys.KeyW||keys.ArrowUp?1:0)-(keys.KeyS||keys.ArrowDown?1:0)-stick[1];const l=Math.hypot(ix,iy);if(l<.12)return null;if(l>1){ix/=l;iy/=l}
 const fx=-Math.sin(S.yaw),fz=-Math.cos(S.yaw),rx=-fz,rz=fx;return [fx*iy+rx*ix,fz*iy+rz*ix,Math.min(1,l)]}
/* ---------- fx ---------- */
const FX=[];const trail=(()=>{const N=16,g=new TH.BufferGeometry(),pos=new Float32Array(N*2*3),col=new Float32Array(N*2*3);g.setAttribute('position',new TH.BufferAttribute(pos,3));g.setAttribute('color',new TH.BufferAttribute(col,3));const idx=[];for(let i=0;i<N-1;i++){const a=i*2;idx.push(a,a+1,a+2,a+1,a+3,a+2)}g.setIndex(idx);const m=new TH.Mesh(g,new TH.MeshBasicMaterial({vertexColors:true,transparent:true,blending:TH.AdditiveBlending,depthWrite:false,side:TH.DoubleSide,fog:false}));m.frustumCulled=false;scene.add(m);return {m,N,pos,col,hist:[]}})();
const vH1=new TH.Vector3(),vH2=new TH.Vector3();
function updTrail(dt){const T=trail;if(S.trailOn){ahead.updateWorldMatrix(true,false);vH1.set(0,.05,.4).applyMatrix4(ahead.matrixWorld);vH2.set(0,.05,.06).applyMatrix4(ahead.matrixWorld);T.hist.unshift([vH1.clone(),vH2.clone(),1])}
 for(const h of T.hist)h[2]-=dt*5;T.hist=T.hist.filter(h=>h[2]>0).slice(0,T.N);
 for(let i=0;i<T.N;i++){const h=T.hist[Math.min(i,T.hist.length-1)];if(!h){T.pos.fill(0,i*6,i*6+6);T.col.fill(0,i*6,i*6+6);continue}const f=Math.max(0,h[2]);T.pos.set([h[0].x,h[0].y,h[0].z,h[1].x,h[1].y,h[1].z],i*6);const c=[.9*f,.95*f,1*f];T.col.set([...c,c[0]*.2,c[1]*.2,c[2]*.2],i*6)}
 T.m.geometry.attributes.position.needsUpdate=true;T.m.geometry.attributes.color.needsUpdate=true}
const ringG=new TH.RingGeometry(.5,.62,40);
function ring(x,z,big){const m=new TH.Mesh(ringG,new TH.MeshBasicMaterial({color:0xffd9a0,transparent:true,opacity:.9,blending:TH.AdditiveBlending,depthWrite:false,side:TH.DoubleSide}));m.rotation.x=-Math.PI/2;m.position.set(x,.03,z);scene.add(m);FX.push({m,t:0,life:.6,big,ring:true})}
const puffG=new TH.IcosahedronGeometry(.12,0);
function puffs(x,z,n,sp){for(let i=0;i<n;i++){const m=new TH.Mesh(puffG,new TH.MeshToonMaterial({color:0xbcae98,gradientMap:ramp,transparent:true}));const a=Math.random()*6.283,v=sp*(.5+Math.random());m.position.set(x,.1,z);scene.add(m);FX.push({m,t:0,life:.7+Math.random()*.3,vx:Math.cos(a)*v,vz:Math.sin(a)*v,vy:1+Math.random()*1.5})}}
function updFx(dt){for(let i=FX.length-1;i>=0;i--){const f=FX[i];f.t+=dt;const k=f.t/f.life;if(k>=1){scene.remove(f.m);f.m.material.dispose();FX.splice(i,1);continue}
 if(f.ring){const s=1+k*(f.big?7:4);f.m.scale.set(s,s,s);f.m.material.opacity=.9*(1-k)}else{f.vy-=6*dt;f.m.position.x+=f.vx*dt;f.m.position.z+=f.vz*dt;f.m.position.y=Math.max(.05,f.m.position.y+f.vy*dt);f.m.scale.setScalar(1+k*1.5);f.m.material.opacity=1-k}}}
const lab=document.getElementById('lab');function fxLabel(t){lab.textContent=t;lab.style.opacity=1;clearTimeout(fxLabel.h);fxLabel.h=setTimeout(()=>lab.style.opacity=0,900)}
/* ---------- update ---------- */
const vTmp=new TH.Vector3();
function walkLegs(p,A){/* returns [thighA,shinFlex] for a phase */return [-A*Math.sin(p),.12+1.05*Math.pow(Math.max(0,Math.cos(p+.35)),1.6)*Math.min(1,A*1.6)]}
function update(dt){
 S.tt+=dt;const m=moveVec(),A=S.atk;
 /* locomotion speed */
 let want=0;if(m&&!A)want=(S.run?4.6:2.1)*m[2];
 S.spd+=(want-S.spd)*Math.min(1,dt*(want>S.spd?9:12));if(S.spd<.02)S.spd=0;
 if(m&&!A){const tf=Math.atan2(m[0],m[1]);let d=tf-S.face;d=Math.atan2(Math.sin(d),Math.cos(d));S.face+=Math.max(-1,Math.min(1,d/ (dt*10+1e-6)*dt))*Math.min(Math.abs(d),dt*11)*1; /* turn */ S.face+=0}
 if(m&&!A){const tf=Math.atan2(m[0],m[1]);let d=Math.atan2(Math.sin(tf-S.face),Math.cos(tf-S.face));S.face+=Math.sign(d)*Math.min(Math.abs(d),dt*11)}
 let vx=Math.sin(S.face)*S.spd,vz=Math.cos(S.face)*S.spd;
 /* attack timeline */
 let pose=REST,w=0;
 if(A){A.t+=dt;const T=A.A;if(A.t>=T.dur){S.atk=null}else{
   if(A.queued&&A.t>=T.chain){startAtk((A.n+1)%ATK.length)}
   const B=S.atk;if(B){const st=B.A.step;if(B.t>st[0]&&B.t<st[1]){const v=st[2]/(st[1]-st[0]);vx=Math.sin(S.face)*v;vz=Math.cos(S.face)*v}
    if(!B.fired&&B.t>=B.A.hit){B.fired=true;S.hits++;const fx=B.A.fx[2];const fxp=[S.x+Math.sin(S.face)*1.5,S.z+Math.cos(S.face)*1.5];if(fx==='slam'){ring(fxp[0],fxp[1],true);puffs(fxp[0],fxp[1],14,3.2);S.shake=.28}else if(fx==='chop'){ring(fxp[0],fxp[1],false);puffs(fxp[0],fxp[1],6,2);S.shake=.1}else{puffs(S.x+Math.sin(S.face)*.8,S.z+Math.cos(S.face)*.8,6,2.4);S.shake=.08}}
    S.trailOn=B.t>B.A.fx[0]&&B.t<B.A.fx[1];pose=samp(B.A.keys,B.t);w=Math.min(1,B.t/.14,(B.A.dur-B.t)/.3+.0);w=Math.max(0,Math.min(1,w));}}}
 else S.trailOn=false;
 if(!S.atk)S.trailOn=false;
 S.x+=vx*dt;S.z+=vz*dt;
 /* locomotion pose */
 const k=Math.max(0,Math.min(1,(S.spd-.6)/3.6)),amp=lerp(.5,.95,k),step=2*.92*Math.sin(amp);
 if(S.spd>.05)S.phase+=dt*Math.PI*S.spd/step;
 const mv=Math.min(1,S.spd/1.2),br=Math.sin(S.tt*1.9);
 const loco=mixP(REST,REST,0);loco.p=[-.1+Math.sin(S.phase)*.02*mv,.33+Math.abs(Math.cos(S.phase))*.03*mv+br*.008,.34-.04*k];loco.r=[.5-k*.15+Math.sin(S.phase*2)*.03*mv,Math.sin(S.phase)*.05*mv,-.3+Math.sin(S.phase)*.06*mv];
 loco.ty=Math.sin(S.phase)*lerp(.1,.2,k)*mv;loco.tx=.14+k*.2;loco.tz=Math.sin(S.phase)*.035*mv;loco.crouch=0;loco.lunge=0;
 const P=w>0?mixP(loco,pose,w):loco;
 /* apply torso / axe */
 const idl=(1-mv)*(1-w),l0=.5+.5*Math.sin(S.tt*.42)-.5;spine.rotation.set(P.tx+br*.014*idl,P.ty+Math.sin(S.tt*.31)*.03*idl,P.tz+l0*.06*idl);hips.rotation.y=lerp(-Math.sin(S.phase)*.1*mv,-P.ty*.4,w);hips.rotation.z=-l0*.1*idl+Math.sin(S.phase)*.05*mv*(1-w);hips.position.x=-l0*.06*idl+Math.sin(S.phase)*.025*mv*(1-w);
 for(const c of CHEST)c.scale.set(1.12+br*.02,1+br*.014,.7+br*.03);for(const a of ARM){a.sh.y=.56+br*.009;a.up.position.y=a.sh.y}
 axe.position.set(P.p[0],P.p[1],P.p[2]);axe.rotation.set(P.r[0],P.r[1],P.r[2]);ahead.rotation.y=P.ro;axe.updateMatrix();
 /* legs */
 const lg=[[0,0],[0,0]];const load0=.5+.5*Math.sin(S.tt*.42);
 for(let i=0;i<2;i++){const ph=S.phase+(i?Math.PI:0),wl=walkLegs(ph,amp),ld=i?1-load0:load0,idle=[-.18-(1-ld)*.12+Math.sin(S.tt*1.9)*.006,.36+(1-ld)*.16];let ta=lerp(idle[0],wl[0],mv),sf=lerp(idle[1],wl[1],mv);
  /* lunge: left (i=1) leg leads forward, right trails */
  const L=P.lunge,C=P.crouch;let lt,ls;if(i===1){lt=-.75*Math.max(0,L)+.3*Math.max(0,-L)*0;ls=.55*Math.max(0,L)}else{lt=.5*Math.max(0,L);ls=.75*Math.max(0,L)}
  if(L<0){lt+=(i?.25:-.4)*-L;ls+=.25*-L}
  lt+=-C*.45;ls+=C*.95;
  ta=lerp(ta,lt,w);sf=lerp(sf,ls,w);lg[i]=[ta,sf]}
 let hy=0;for(let i=0;i<2;i++){const [a,s]=lg[i],t2=a+s;hy=Math.max(hy,.46*Math.cos(a)+.46*Math.cos(t2))}
 hips.position.y=hy+.1;
 for(let i=0;i<2;i++){const [a,s]=lg[i],L=LEG[i];L.th.rotation.x=a;L.sh.rotation.x=s;L.ft.rotation.x=-(a+s)+Math.max(0,a)*.45;L.th.rotation.z=(i?1:-1)*.05*(1-mv);L.th.rotation.y=(i?1:-1)*.14*(1-mv)*(1-w)}
 /* head look */
 head.rotation.y=-P.ty*.65+Math.sin(S.tt*.6)*.05*(1-w);head.rotation.x=-P.tx*.45+.07+br*.012*idl;head.rotation.z=Math.sin(S.tt*.31+1)*.03*idl;
 /* hands via IK on the axe grip points */
 for(let i=0;i<2;i++){const a=ARM[i];vT.set(0,a.g,0).applyMatrix4(axe.matrix);ik(a,vT);
  qT.copy(a.fq).invert().multiply(axe.quaternion).multiply(qC);a.hd.quaternion.copy(qT)}
 glint.material.opacity=.7+.3*Math.sin(S.tt*6);glint.scale.setScalar(.28+.08*Math.sin(S.tt*5));
 root.position.set(S.x,0,S.z);root.rotation.y=S.face;
 updTrail(dt);updFx(dt);
 /* camera */
 S.shake=Math.max(0,S.shake-dt*1.2);const sk=S.shake;
 const tx=S.x,ty=1.0,tz=S.z;sun.position.set(tx+4,8,tz+3);sun.target.position.set(tx,0,tz);
 const cp=Math.cos(S.pitch);cam.position.set(tx+Math.sin(S.yaw)*cp*S.dist+(Math.random()-.5)*sk,ty+Math.sin(S.pitch)*S.dist+(Math.random()-.5)*sk,tz+Math.cos(S.yaw)*cp*S.dist);cam.lookAt(tx,ty,tz);
 if(Math.abs(rim.position.x-(tx-5))>.01)rim.position.set(tx-5,4,tz-6)}
/* ---------- loop / resize ---------- */
function resize(){const w=innerWidth,h=innerHeight;R.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix()}addEventListener('resize',resize);resize();
let lt=performance.now();function loop(now){const dt=Math.min(.05,(now-lt)/1000);lt=now;if(!S.frozen)update(dt*S.slow);else update(0);R.render(scene,cam);requestAnimationFrame(loop)}requestAnimationFrame(loop);
/* ---------- UI ---------- */
let drag=null;cv.addEventListener('pointerdown',e=>{if(e.pointerType==='mouse'&&e.button===0){pressAtk();}drag={x:e.clientX,y:e.clientY,id:e.pointerId};cv.setPointerCapture(e.pointerId)});
cv.addEventListener('pointermove',e=>{if(!drag)return;const dx=e.clientX-drag.x,dy=e.clientY-drag.y;drag.x=e.clientX;drag.y=e.clientY;if(e.pointerType==='mouse'&&!(e.buttons&2))return;S.yaw-=dx*.008;S.pitch=Math.max(.05,Math.min(1.3,S.pitch+dy*.006))});
cv.addEventListener('pointerup',()=>{drag=null});cv.addEventListener('contextmenu',e=>e.preventDefault());cv.addEventListener('wheel',e=>{S.dist=Math.max(2.2,Math.min(10,S.dist+e.deltaY*.004))},{passive:true});
const $=id=>document.getElementById(id);
$('bA').onclick=()=>pressAtk();$('bRun').onclick=()=>{S.run=!S.run;$('bRun').classList.toggle('on',S.run)};$('bSlow').onclick=()=>{S.slow=S.slow===1?.25:1;$('bSlow').classList.toggle('on',S.slow!==1)};
$('bFlip').onclick=()=>{S.yaw+=Math.PI};
for(let i=0;i<3;i++)$('bK'+i).onclick=()=>{S.atk=null;startAtk(i)};
const js=$('js'),kn=$('kn');let jid=null;function jmove(e){const r=js.getBoundingClientRect(),cx=r.left+r.width/2,cy=r.top+r.height/2;let dx=(e.clientX-cx)/(r.width/2),dy=(e.clientY-cy)/(r.height/2);const l=Math.hypot(dx,dy);if(l>1){dx/=l;dy/=l}stick=[dx,-dy];kn.style.transform=`translate(${dx*34}px,${dy*34}px)`}
js.addEventListener('pointerdown',e=>{jid=e.pointerId;js.setPointerCapture(jid);jmove(e);e.stopPropagation()});js.addEventListener('pointermove',e=>{if(e.pointerId===jid)jmove(e)});const jend=e=>{if(e.pointerId===jid){jid=null;stick=[0,0];kn.style.transform=''}};js.addEventListener('pointerup',jend);js.addEventListener('pointercancel',jend);
window.LAB={S,ATK,freeze(n,t){trail.hist.length=0;S.atk={n,t,A:ATK[n],fired:true,queued:false};S.frozen=true;S.trailOn=false;update(0)},unfreeze(){S.frozen=false;S.atk=null},atk:startAtk,keys,setStick:(x,y)=>{stick=[x,y]}};
