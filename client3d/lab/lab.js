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

let root,hips,spine,head,CHEST=[],ARM=[],LEG=[],axe,ahead,glint;
const OPT={sex:0,clothed:1,skin:0xd9a47c};
function loft(par,rings,mat,x=0,y=0,z=0,o={}){const N=o.n||8,pos=[],P=(r,i)=>{const a=i/N*6.2832;return[(r[3]||0)+r[1]*Math.cos(a),r[0],(r[4]||0)+r[2]*Math.sin(a)]};
 for(let j=0;j<rings.length-1;j++)for(let i=0;i<N;i++){const A0=P(rings[j],i),A1=P(rings[j],i+1),B0=P(rings[j+1],i),B1=P(rings[j+1],i+1);pos.push(...A0,...B0,...A1,...A1,...B0,...B1)}
 const cap=(r,up)=>{const c=[r[3]||0,r[0],r[4]||0];for(let i=0;i<N;i++){const a=P(r,i),b=P(r,i+1);if(up)pos.push(...c,...b,...a);else pos.push(...c,...a,...b)}};
 if(o.top)cap(rings[rings.length-1],true);if(o.bot)cap(rings[0],false);
 const g=new TH.BufferGeometry();g.setAttribute('position',new TH.Float32BufferAttribute(pos,3));g.computeVertexNormals();const m=new TH.Mesh(g,mat);m.position.set(x,y,z);m.castShadow=true;par.add(m);return m}
const scl=(rings,k,kz)=>rings.map(r=>[r[0],r[1]*k,r[2]*(kz||k),r[3]||0,r[4]||0]);
function build(){
 if(root){scene.remove(root);}
 const F=OPT.sex===1,CL=!!OPT.clothed,SKm=mat(OPT.skin);
 root=new TH.Group();scene.add(root);CHEST=[];ARM=[];LEG=[];
 hips=new TH.Group();root.add(hips);
 /* ---- body (low-poly anatomical loft) ---- */
 loft(hips,F?[[-.13,.125,.095],[-.05,.185,.115],[.05,.19,.115],[.13,.15,.1]]:[[-.13,.12,.09],[-.05,.165,.11],[.05,.17,.11],[.13,.16,.105]],SKm);
 spine=new TH.Group();spine.position.y=.1;hips.add(spine);
 const tor=F?[[0,.135,.095],[.14,.15,.1],[.28,.17,.11],[.42,.2,.12,0,.005],[.52,.215,.115],[.6,.17,.095],[.66,.085,.07]]:[[0,.16,.1],[.14,.17,.105],[.28,.2,.115],[.42,.235,.125,0,.005],[.52,.255,.12],[.6,.2,.1],[.66,.09,.07]];
 const torM=loft(spine,tor,SKm);CHEST.push(torM);
 if(F)for(const k of [-1,1]){const b=mk(spine,new TH.SphereGeometry(.07,7,5),SKm,k*.085,.42,.1);b.scale.set(1,.95,.9)}
 loft(spine,[[.6,.058,.06],[.78,.052,.056]],SKm);
 head=new TH.Group();head.position.set(0,.7,0);spine.add(head);
 const hr=F?.94:1;
 loft(head,scl([[-.03,.04,.05,0,.05],[.02,.07,.08,0,.015],[.1,.085,.095],[.18,.09,.097],[.25,.076,.085],[.3,.04,.055],[.32,.002,.002]],hr),SKm,0,0,0,{top:1});
 mk(head,new TH.ConeGeometry(.02,.05,4),SKm,0,.12,.1).rotation.x=1.5;for(const x of [-1,1]){mk(head,new TH.SphereGeometry(.026,5,4),SKm,x*.088,.12,0);mk(head,new TH.BoxGeometry(.028,.02,.012),M.eye,x*.04,.17,.088*hr);mk(head,new TH.BoxGeometry(.05,.011,.014),M.hair,x*.04,.2,.09*hr).rotation.z=-x*.15}
 mk(head,new TH.BoxGeometry(.04,.008,.01),mat(0x9a5a50),0,.068,.098*hr);
 /* hair */
 const hairM=M.hair;
 if(!F){mk(head,new TH.BoxGeometry(.19,.07,.2),hairM,0,.3,-.005);mk(head,new TH.BoxGeometry(.19,.14,.07),hairM,0,.2,-.085);for(const x of [-1,1])mk(head,new TH.BoxGeometry(.03,.1,.14),hairM,x*.088,.24,-.02);
  mk(head,new TH.BoxGeometry(.16,.09,.07),hairM,0,.03,.075);mk(head,new TH.ConeGeometry(.07,.1,4),hairM,0,-.04,.075).rotation.x=3.0;mk(head,new TH.BoxGeometry(.08,.02,.02),hairM,0,.085,.098)}
 else{mk(head,new TH.SphereGeometry(.105,7,5,0,6.283,0,1.7),hairM,0,.2,-.01).scale.set(1,1.05,1.05);mk(head,new TH.BoxGeometry(.2,.36,.07),hairM,0,.02,-.09);for(const x of [-1,1])mk(head,new TH.BoxGeometry(.03,.3,.1),hairM,x*.09,.08,-.04);mk(head,new TH.BoxGeometry(.19,.04,.03),hairM,0,.26,.085).rotation.x=-.3}
 /* arms */
 const SX=F?.29:.33,AK=F?.9:1;
 for(const sx of [-1,1]){const up=new TH.Group();up.position.set(sx*SX,.56,0);spine.add(up);
  mk(up,new TH.SphereGeometry(.07*AK,6,4),SKm);loft(up,scl([[-.3,.045,.048],[-.12,.055,.058],[0,.065,.065]],AK),SKm);
  const fo=new TH.Group();fo.position.y=-.3;up.add(fo);loft(fo,scl([[-.3,.032,.03],[-.14,.045,.048],[-.04,.052,.052],[0,.05,.05]],AK),SKm);
  const hd=new TH.Group();hd.position.y=-.3;fo.add(hd);loft(hd,[[-.1,.03,.014],[-.04,.038,.018],[0,.036,.02]],SKm);mk(hd,new TH.BoxGeometry(.012,.06,.02),SKm,sx*.03,-.04,.03).rotation.z=sx*.3;
  if(CL){
   loft(up,scl([[-.3,.048,.05],[-.12,.06,.062],[0,.07,.07]],AK),M.tunic);
   loft(fo,scl([[-.3,.037,.035],[-.2,.052,.055],[-.06,.058,.058]],AK),M.leathD);mk(fo,new TH.TorusGeometry(.06*AK,.012,4,8),M.leath,0,-.05,0).rotation.x=Math.PI/2;
   loft(hd,[[-.105,.034,.018],[-.04,.043,.022],[0,.04,.024]],M.glove)}
  ARM.push({up,fo,hd,sh:new TH.Vector3(sx*SX,.56,0),fq:new TH.Quaternion(),pole:new TH.Vector3(sx*.8,-.7,-.25).normalize(),g:sx<0?0:.3})}
 /* legs */
 for(const sx of [-1,1]){const th=new TH.Group();th.position.set(sx*(F?.115:.115),-.08,0);hips.add(th);
  loft(th,F?[[-.46,.066,.07],[-.25,.09,.095],[-.08,.112,.112],[.02,.105,.105]]:[[-.46,.066,.07],[-.25,.09,.095],[-.08,.105,.105],[.02,.1,.1]],SKm);
  const sh=new TH.Group();sh.position.y=-.46;th.add(sh);loft(sh,[[-.46,.04,.045],[-.4,.045,.05],[-.2,.066,.074,0,-.012],[-.06,.062,.065],[.02,.06,.062]],SKm);
  const ft=new TH.Group();ft.position.y=-.46;sh.add(ft);const fm=loft(ft,[[-.06,.035,.04],[0,.045,.05],[.1,.05,.03],[.2,.042,.018],[.23,.03,.012]],SKm,0,-.035,0);fm.rotation.x=Math.PI/2;
  if(CL){loft(th,F?[[-.46,.073,.077],[-.25,.099,.104],[-.08,.123,.123],[.02,.115,.115]]:[[-.46,.073,.077],[-.25,.099,.104],[-.08,.115,.115],[.02,.11,.11]],M.pants);loft(sh,[[-.2,.07,.078,0,-.012],[-.06,.068,.07],[.02,.066,.068]],M.pants);
   mk(sh,new TH.CylinderGeometry(.075,.068,.3,6),M.leathD,0,-.31,0);mk(sh,new TH.CylinderGeometry(.095,.08,.06,6),M.leath,0,-.18,0);const bf=loft(ft,[[-.065,.042,.047],[0,.052,.058],[.1,.058,.036],[.2,.05,.025],[.24,.036,.018]],M.leathD,0,-.035,0);bf.rotation.x=Math.PI/2}
  LEG.push({th,sh,ft})}
 /* clothing on the torso */
 if(CL){const tun=loft(spine,scl(tor.slice(0,6),1.1,1.12),M.tunic);CHEST.push(tun);
  if(!F){for(const k of [-1,1]){const pe=mk(spine,new TH.SphereGeometry(.12,6,5),M.tunic,k*.115,.42,.14);pe.scale.set(1.1,.85,.7);CHEST.push(pe)}for(const y of [.12,.2,.28])mk(spine,new TH.BoxGeometry(.2,.012,.02),M.tunicD,0,y,.2-y*.1);mk(spine,new TH.BoxGeometry(.012,.22,.02),M.tunicD,0,.22,.2)}
  else{for(const k of [-1,1]){const b=mk(spine,new TH.SphereGeometry(.078,7,5),M.tunic,k*.085,.42,.11);b.scale.set(1,.95,.9)}}
  mk(spine,new TH.CylinderGeometry(F?.18:.225,F?.18:.225,.08,8),M.leathD,0,.04,0).scale.z=.74;mk(spine,new TH.BoxGeometry(.07,.06,.03),M.gold,0,.04,F?.14:.17);mk(spine,new TH.BoxGeometry(.13,.14,.09),M.leath,.22*(F?.85:1),-.02,.1).rotation.y=.4;
  const st=mk(spine,new TH.BoxGeometry(.06,.78,.03),M.leathD,0,.32,F?.17:.2);st.rotation.z=-.58;const st2=mk(spine,new TH.BoxGeometry(.06,.78,.03),M.leathD,0,.32,F?-.17:-.2);st2.rotation.z=.58;
  const pa=mk(spine,new TH.SphereGeometry(.19,8,6,0,6.283,0,1.7),M.leath,SX+.03,.6,0);pa.scale.set(1.15,.8,1.15);mk(spine,new TH.TorusGeometry(.18,.016,4,10),M.leathD,SX+.03,.61,0).rotation.x=Math.PI/2;
  if(!F){mk(head,new TH.BoxGeometry(.18,.12,.08),M.hair,0,.04,.085);mk(head,new TH.ConeGeometry(.08,.12,4),M.hair,0,-.035,.085).rotation.x=3.0}}
 /* battle axe */
 axe=new TH.Group();axe.rotation.order='YXZ';spine.add(axe);
 mk(axe,new TH.CylinderGeometry(.024,.024,1.7,6),M.haft,0,.25,0);mk(axe,new TH.CylinderGeometry(.03,.03,.34,6),M.leathD,0,.06,0);mk(axe,new TH.CylinderGeometry(.03,.03,.3,6),M.leathD,0,.4,0);mk(axe,new TH.ConeGeometry(.04,.1,6),M.steelD,0,-.62,0).rotation.x=Math.PI;mk(axe,new TH.CylinderGeometry(.034,.034,.05,6),M.steelD,0,.88,0);
 ahead=new TH.Group();ahead.position.y=1.05;axe.add(ahead);
 {mk(ahead,new TH.BoxGeometry(.09,.2,.09),M.steelD);mk(ahead,new TH.ConeGeometry(.04,.22,5),M.steel,0,.2,0);
  const shp=new TH.Shape();shp.moveTo(.1,.12);shp.quadraticCurveTo(.1,.36,.16,.56);shp.quadraticCurveTo(.98,.2,.62,-.0);shp.quadraticCurveTo(.98,-.2,.16,-.56);shp.quadraticCurveTo(.1,-.36,.1,-.12);shp.quadraticCurveTo(.3,0,.1,.12);
  const gm=new TH.ExtrudeGeometry(shp,{depth:.05,bevelEnabled:true,bevelSize:.012,bevelThickness:.012,bevelSegments:1,curveSegments:6});gm.translate(0,0,-.025);gm.scale(.62,.62,1);
  for(const s of [1,-1]){const b=mk(ahead,gm,M.steel);b.rotation.y=s>0?-Math.PI/2:Math.PI/2;mk(ahead,new TH.BoxGeometry(.05,.18,.05),M.steelD,0,0,s*.08)}}
 glint=new TH.Sprite(new TH.SpriteMaterial({map:GL,transparent:true,blending:TH.AdditiveBlending,depthWrite:false}));glint.scale.set(.3,.3,1);glint.position.set(0,.14,.36);ahead.add(glint);
 axe.visible=!S.tpose;
 root.position.set(S.x,0,S.z)}
const GL=(()=>{const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d'),gr=g.createRadialGradient(32,32,0,32,32,32);gr.addColorStop(0,'rgba(255,255,255,1)');gr.addColorStop(.25,'rgba(190,225,255,.7)');gr.addColorStop(1,'rgba(120,180,255,0)');g.fillStyle=gr;g.fillRect(0,0,64,64);return new TH.CanvasTexture(c)})();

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
const S={x:0,z:0,face:0,phase:0,spd:0,tt:0,atk:null,n:0,frozen:false,slow:1,run:false,input:[0,0],yaw:Math.PI-.55,pitch:.28,dist:5.6,shake:0,trailOn:false,hits:0,tpose:false,turn:false};
build();root.rotation.y=S.face;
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
 const P=S.tpose?{p:REST.p,r:REST.r,ro:0,ty:0,tx:0,tz:0,crouch:0,lunge:0}:(w>0?mixP(loco,pose,w):loco);
 /* apply torso / axe */
 const idl=S.tpose?0:(1-mv)*(1-w),l0=.5+.5*Math.sin(S.tt*.42)-.5;spine.rotation.set(P.tx+br*.014*idl,P.ty+Math.sin(S.tt*.31)*.03*idl,P.tz+l0*.06*idl);hips.rotation.y=lerp(-Math.sin(S.phase)*.1*mv,-P.ty*.4,w);hips.rotation.z=-l0*.1*idl+Math.sin(S.phase)*.05*mv*(1-w);hips.position.x=-l0*.06*idl+Math.sin(S.phase)*.025*mv*(1-w);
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
 if(S.tpose){lg[0]=[0,0];lg[1]=[0,0]}let hy=0;for(let i=0;i<2;i++){const [a,s]=lg[i],t2=a+s;hy=Math.max(hy,.46*Math.cos(a)+.46*Math.cos(t2))}
 hips.position.y=hy+.1;
 for(let i=0;i<2;i++){const [a,s]=lg[i],L=LEG[i];L.th.rotation.x=a;L.sh.rotation.x=s;L.ft.rotation.x=-(a+s)+Math.max(0,a)*.45;L.th.rotation.z=(i?1:-1)*.05*(1-mv);L.th.rotation.y=(i?1:-1)*.14*(1-mv)*(1-w)}
 /* head look */
 if(S.turn)S.yaw+=dt*.6;head.rotation.y=-P.ty*.65+Math.sin(S.tt*.6)*.05*(1-w);head.rotation.x=-P.tx*.45+.07+br*.012*idl;head.rotation.z=Math.sin(S.tt*.31+1)*.03*idl;
 /* hands via IK on the axe grip points */
 for(let i=0;i<2;i++){const a=ARM[i];if(S.tpose){a.up.rotation.set(0,0,(i?1:-1)*Math.PI/2);a.fo.rotation.set(0,0,0);a.hd.rotation.set(0,0,0);continue}vT.set(0,a.g,0).applyMatrix4(axe.matrix);ik(a,vT);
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
$('bSex').onclick=()=>{OPT.sex^=1;$('bSex').textContent=OPT.sex?'♀ Female':'♂ Male';build()};$('bCl').onclick=()=>{OPT.clothed^=1;$('bCl').classList.toggle('on',!!OPT.clothed);build()};$('bT').onclick=()=>{S.tpose=!S.tpose;S.turn=S.tpose;$('bT').classList.toggle('on',S.tpose);axe.visible=!S.tpose;if(S.tpose){S.yaw=0;S.pitch=.12}};
$('bFlip').onclick=()=>{S.yaw+=Math.PI};
for(let i=0;i<3;i++)$('bK'+i).onclick=()=>{S.atk=null;startAtk(i)};
const js=$('js'),kn=$('kn');let jid=null;function jmove(e){const r=js.getBoundingClientRect(),cx=r.left+r.width/2,cy=r.top+r.height/2;let dx=(e.clientX-cx)/(r.width/2),dy=(e.clientY-cy)/(r.height/2);const l=Math.hypot(dx,dy);if(l>1){dx/=l;dy/=l}stick=[dx,-dy];kn.style.transform=`translate(${dx*34}px,${dy*34}px)`}
js.addEventListener('pointerdown',e=>{jid=e.pointerId;js.setPointerCapture(jid);jmove(e);e.stopPropagation()});js.addEventListener('pointermove',e=>{if(e.pointerId===jid)jmove(e)});const jend=e=>{if(e.pointerId===jid){jid=null;stick=[0,0];kn.style.transform=''}};js.addEventListener('pointerup',jend);js.addEventListener('pointercancel',jend);
window.LAB={S,OPT,build,ATK,freeze(n,t){trail.hist.length=0;S.atk={n,t,A:ATK[n],fired:true,queued:false};S.frozen=true;S.trailOn=false;update(0)},unfreeze(){S.frozen=false;S.atk=null},atk:startAtk,keys,setStick:(x,y)=>{stick=[x,y]}};
