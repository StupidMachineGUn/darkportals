import * as TH from 'three';
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import {RoomEnvironment} from 'three/examples/jsm/environments/RoomEnvironment.js';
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
/* ---------- geometry helpers ---------- */
const add=(p,g,m,x=0,y=0,z=0)=>{const q=new TH.Mesh(g,m);q.position.set(x,y,z);q.castShadow=true;q.receiveShadow=true;p.add(q);return q};
const J=(p,x=0,y=0,z=0)=>{const g=new TH.Group();g.position.set(x,y,z);p.add(g);return g};
function taper(w,h,d,kt=1,kb=1){const g=new TH.BoxGeometry(w,h,d),p=g.attributes.position;for(let i=0;i<p.count;i++){const k=p.getY(i)>0?kt:kb;p.setX(i,p.getX(i)*k);p.setZ(i,p.getZ(i)*(1+(k-1)*.6))}g.computeVertexNormals();return g}
function faceTex(px){const c=document.createElement('canvas');c.width=c.height=8;const g=c.getContext('2d');px.forEach((row,y)=>[...row].forEach((ch,x)=>{const col={'s':'#d9a47e','e':'#1a1410','w':'#ffffff','m':'#8a4a3a','h':'#2a1a10','b':'#3a2414','r':'#c08060'}[ch];if(col){g.fillStyle=col;g.fillRect(x,y,1,1)}}));const t=new TH.CanvasTexture(c);t.magFilter=TH.NearestFilter;t.minFilter=TH.NearestFilter;t.colorSpace=TH.SRGBColorSpace;return t}
/* ---------- hand-painted MMO kit ---------- */
function rigBase(o){const root=new TH.Group(),body=J(root),hips=J(body,0,o.hipY,0),tor=J(hips,0,o.torY,0),head=J(tor,0,o.headY,0),B={root,body,hips,tor,head,o};
 for(const s of ['r','l']){const sx=s==='r'?-1:1,U=J(tor,sx*o.shX,o.shY,0),L=J(U,0,-o.uaL,0),H=J(L,0,-o.laL,0);B[s+'U']=U;B[s+'L']=L;B[s+'H']=H;
  const T=J(hips,sx*o.hipX,0,0),K=J(T,0,-o.thL,0),F=J(K,0,-o.shL,0);B[s+'T']=T;B[s+'K']=K;B[s+'F']=F}
 return B}

const STY=[];
const TEXC=new Map();
function ptex(base,dark,light,kind='cloth'){const k=base+dark+light+kind;if(TEXC.has(k))return TEXC.get(k);const c=document.createElement('canvas');c.width=c.height=128;const g=c.getContext('2d'),W=128;
 const gr=g.createLinearGradient(0,0,0,W);gr.addColorStop(0,light);gr.addColorStop(.42,base);gr.addColorStop(1,dark);g.fillStyle=gr;g.fillRect(0,0,W,W);
 const R=Math.random,st=(col,a,n,len,lw)=>{g.globalAlpha=a;g.strokeStyle=col;for(let i=0;i<n;i++){g.lineWidth=lw*(.5+R());g.beginPath();const x=R()*W,y=R()*W;g.moveTo(x,y);g.quadraticCurveTo(x+(R()-.5)*len,y+(R()-.5)*len*.4,x+(R()-.5)*len,y+(R()-.5)*len*.5);g.stroke()}g.globalAlpha=1};
 if(kind==='metal'){st(light,.35,40,40,3);g.globalAlpha=.3;g.fillStyle='#ffffff';g.fillRect(0,W*.12,W,W*.06);g.globalAlpha=.15;g.fillRect(0,W*.22,W,W*.03);g.globalAlpha=1;st(dark,.3,30,30,2);g.strokeStyle=light;g.globalAlpha=.8;g.lineWidth=4;g.strokeRect(2,2,W-4,W-4);g.globalAlpha=1}
 else if(kind==='leather'){st(dark,.35,60,30,2);st(light,.25,30,25,2);g.setLineDash([5,4]);g.strokeStyle=light;g.globalAlpha=.6;g.lineWidth=2;g.strokeRect(8,8,W-16,W-16);g.setLineDash([]);g.globalAlpha=1}
 else if(kind==='fur'){for(let i=0;i<900;i++){g.strokeStyle=R()<.5?light:dark;g.globalAlpha=.5;g.lineWidth=1.5;g.beginPath();const x=R()*W,y=R()*W;g.moveTo(x,y);g.lineTo(x+(R()-.5)*6,y+4+R()*8);g.stroke()}g.globalAlpha=1}
 else if(kind==='skin'){st(light,.15,20,40,6);st(dark,.12,20,40,6)}
 else if(kind==='wood'){for(let i=0;i<30;i++){g.strokeStyle=R()<.5?dark:light;g.globalAlpha=.4;g.lineWidth=1+R()*2;g.beginPath();g.moveTo(R()*W,0);g.bezierCurveTo(R()*W,W*.3,R()*W,W*.6,R()*W,W);g.stroke()}g.globalAlpha=1}
 else if(kind==='hair'){for(let i=0;i<160;i++){g.strokeStyle=R()<.5?light:dark;g.globalAlpha=.45;g.lineWidth=1+R()*2.5;g.beginPath();const x=R()*W;g.moveTo(x,0);g.quadraticCurveTo(x+(R()-.5)*30,W*.5,x+(R()-.5)*20,W);g.stroke()}g.globalAlpha=1}
 else{st(dark,.3,50,50,4);st(light,.25,40,50,3)}
 const t=new TH.CanvasTexture(c);t.colorSpace=TH.SRGBColorSpace;t.anisotropy=4;TEXC.set(k,t);return t}
/* painted material: lambert + painted texture + self light (so shadows stay colourful) + rim light */
function PM(base,dark,light,kind,o={}){const m=new TH.MeshLambertMaterial({map:ptex(base,dark,light,kind),transparent:!!o.transparent,alphaTest:o.alphaTest||0,side:o.side||TH.FrontSide});
 const rim=new TH.Color(o.rim||0xffe8c0),self=o.self!=null?o.self:.2,glow=o.glow?new TH.Color(o.glow):null;
 m.onBeforeCompile=sh=>{sh.uniforms.rimC={value:rim};sh.uniforms.selfL={value:self};sh.uniforms.glowC={value:glow||new TH.Color(0)};sh.uniforms.gT=GT;
  sh.fragmentShader='uniform vec3 rimC;uniform float selfL;uniform vec3 glowC;uniform float gT;\n'+sh.fragmentShader.replace('#include <opaque_fragment>',
  'float rimF=pow(1.-clamp(dot(normalize(normal),normalize(vViewPosition)),0.,1.),2.6);outgoingLight+=diffuseColor.rgb*selfL+rimC*rimF*.35+glowC*(.12+.1*sin(gT*4.));\n#include <opaque_fragment>')};
 m.customProgramCacheKey=()=>'pm'+(glow?1:0);return m}
const GT={value:0};
const C={steel:['#9aa8b8','#3a4654','#f0f6ff'],iron:['#6a6e74','#2a2c30','#b8bec4'],gold:['#e0a838','#7a4810','#fff0a0'],dgold:['#b8822a','#5a3408','#ffe090'],leather:['#7a4a2a','#3a2010','#c08a5a'],dleather:['#4a3020','#1e120a','#8a6040'],
 red:['#b02828','#4a0c10','#ff8070'],blue:['#2a5ab0','#0c1a4a','#80b0ff'],green:['#3a8a4a','#123018','#a0f0a0'],purple:['#6a2aa0','#200a40','#c090ff'],white:['#e8e4dc','#8a8478','#ffffff'],black:['#2a262a','#0a080a','#5a5258'],teal:['#2a8a8a','#0a3030','#90f0e0'],
 brown:['#5a3a20','#2a1808','#9a6a40'],fur:['#d8ccb8','#6a5a48','#ffffff'],brownfur:['#8a6040','#3a2010','#c8a070'],wood:['#8a5a30','#3a2010','#c08850']};
const pm=(name,kind,o)=>{const c=C[name]||name;return PM(c[0],c[1],c[2],kind||'cloth',o)};
const skinM=(c)=>PM(c[0],c[1],c[2],'skin',{self:.28,rim:0xffd0b0});
const SK={human:['#e0a880','#9a6040','#ffd8b8'],tan:['#c08458','#6a3a20','#f0b890'],orc:['#6a9a3a','#2a4a14','#b8e080'],elf:['#f0d0b8','#a08070','#fff0e0'],dwarf:['#d89878','#8a5038','#ffc8a8'],pale:['#e8d8d0','#8a7a78','#ffffff']};
function pFace(t){const c=document.createElement('canvas');c.width=c.height=128;const g=c.getContext('2d');
 const eye=(x,y,iris,w=11,h=8)=>{g.fillStyle='#fff8f0';g.beginPath();g.ellipse(x,y,w,h,0,0,7);g.fill();g.fillStyle=iris;g.beginPath();g.ellipse(x,y+1,w*.55,h*.85,0,0,7);g.fill();g.fillStyle='#101018';g.beginPath();g.ellipse(x,y+1,w*.25,h*.4,0,0,7);g.fill();g.fillStyle='#fff';g.fillRect(x-4,y-4,3,3);g.strokeStyle='#2a1810';g.lineWidth=2.5;g.beginPath();g.ellipse(x,y,w,h,0,Math.PI*1.05,Math.PI*1.95);g.stroke()};
 const brow=(x,y,a,col,w=14)=>{g.save();g.translate(x,y);g.rotate(a);g.fillStyle=col;g.fillRect(-w,-2.5,w*2,5);g.restore()};

 const ic=t.iris||'#3a6ab0';if(t.glow){eye(42,66,t.glow,10,5);eye(86,66,t.glow,10,5);g.fillStyle=t.glow;g.globalAlpha=.4;g.fillRect(28,58,72,16);g.globalAlpha=1}else{eye(42,66,ic,t.f?12:10,t.f?9:7);eye(86,66,ic,t.f?12:10,t.f?9:7)}
 const bc=t.brow||'#3a2414';brow(42,50,t.angry?.25:-.08,bc);brow(86,50,t.angry?-.25:.08,bc);
 g.fillStyle='rgba(120,50,30,.35)';g.beginPath();g.moveTo(64,70);g.lineTo(58,90);g.lineTo(70,90);g.fill();
 if(t.f){g.fillStyle='#c04a50';g.beginPath();g.ellipse(64,104,10,4,0,0,7);g.fill();g.fillStyle='rgba(255,120,120,.25)';g.beginPath();g.ellipse(32,88,10,6,0,0,7);g.ellipse(96,88,10,6,0,0,7);g.fill();g.strokeStyle='#201010';g.lineWidth=2;for(const x of [30,98]){g.beginPath();g.moveTo(x-6,58);g.lineTo(x-10,54);g.stroke()}}
 else{g.strokeStyle='#5a2a20';g.lineWidth=3;g.beginPath();g.moveTo(52,104);g.quadraticCurveTo(64,t.angry?100:108,76,104);g.stroke()}
 if(t.scar){g.strokeStyle='#a04040';g.lineWidth=3;g.beginPath();g.moveTo(90,44);g.lineTo(80,84);g.stroke()}
 if(t.paint){g.fillStyle=t.paint;g.globalAlpha=.7;g.fillRect(26,62,20,4);g.fillRect(82,62,20,4);g.fillRect(60,76,8,24);g.globalAlpha=1}
 const tx=new TH.CanvasTexture(c);tx.colorSpace=TH.SRGBColorSpace;return tx}
/* geometry kit */
const tp=(w,h,d,kt=1,kb=1)=>taper(w,h,d,kt,kb);
const RB=(w,h,d,r=.04)=>new RoundedBoxGeometry(w,h,d,3,r);
function lathe(pts,seg=12){return new TH.LatheGeometry(pts.map(p=>new TH.Vector2(p[0],p[1])),seg)}
const pauldronG=(r)=>{const g=new TH.SphereGeometry(r,14,10,0,Math.PI*2,0,1.75);return g};
function spikes(par,mat,n,r,len,x,y,z,sx){for(let i=0;i<n;i++){const a=(i/(n-1)-.5)*1.6,c=add(par,new TH.ConeGeometry(len*.22,len,6),mat,x+sx*Math.cos(a)*r*.4,y+Math.cos(a)*r*.75,z+Math.sin(a)*r*.75);c.rotation.set(Math.sin(a)*.9,0,-sx*.6-Math.cos(a)*.3)}}
/* ---------- weapons ---------- */
function glowSprite(col,s){const sp=new TH.Sprite(new TH.SpriteMaterial({map:GLT,color:col,transparent:true,blending:TH.AdditiveBlending,depthWrite:false}));sp.scale.set(s,s,1);return sp}
const GLT=(()=>{const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d'),gr=g.createRadialGradient(32,32,0,32,32,32);gr.addColorStop(0,'rgba(255,255,255,1)');gr.addColorStop(.3,'rgba(255,255,255,.5)');gr.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=gr;g.fillRect(0,0,64,64);return new TH.CanvasTexture(c)})();
const edgeUp=g=>{g.rotateX(Math.PI/2);g.rotateZ(Math.PI/2);return g};
function weapon(B,kind,o={}){const glow=o.glow,bl=pm(o.blade||'steel','metal',{glow:glow,self:.3}),gd=pm(o.guard||'gold','metal'),gr=pm('dleather','leather'),pulse=[];
 const W=J(B.rH,0,-.07,0);let tip=[0,0,1],base=[0,0,.2];
 const gl=(p,s)=>{if(!glow)return;const sp=glowSprite(glow,s*.5);sp.position.set(...p);W.add(sp);pulse.push(sp)};
 if(kind==='sword'){add(W,new TH.CylinderGeometry(.035,.035,.24,8),gr,0,0,0).rotation.x=Math.PI/2;add(W,RB(.09,.4,.08,.03),gd,0,0,.14);add(W,new TH.SphereGeometry(.06,8,6),gd,0,0,-.14);
  add(W,edgeUp(tp(.13,.9,.04,.7,1)),bl,0,0,.64);add(W,edgeUp(new TH.ConeGeometry(.065,.18,4)).scale(1,1,1),bl,0,0,1.17).scale.set(.35,1,1);tip=[0,0,1.2];gl([0,0,.7],.9)}
 if(kind==='great'){add(W,new TH.CylinderGeometry(.04,.04,.46,8),gr,0,0,-.08).rotation.x=Math.PI/2;add(W,RB(.12,.6,.1,.04),gd,0,0,.18);for(const x of [-1,1])add(W,new TH.SphereGeometry(.07,8,6),gd,0,x*.32,.18);
  add(W,edgeUp(tp(.24,1.35,.06,.65,1)),bl,0,0,.92);add(W,edgeUp(new TH.ConeGeometry(.09,.3,4)),bl,0,0,1.73).scale.set(.35,1,1);add(W,new TH.OctahedronGeometry(.07),pm(o.gem||'red','metal',{glow:o.glow||0xff3030}),0,0,.3);tip=[0,0,1.8];base=[0,0,.3];gl([0,0,1.0],1.4)}
 if(kind==='axe2'){add(W,new TH.CylinderGeometry(.045,.05,1.5,8),pm('wood','wood'),0,0,.35).rotation.x=Math.PI/2;
  for(const s of [1,-1]){const sh=new TH.Shape();sh.moveTo(0,.08);sh.quadraticCurveTo(.25,.2,.42,.38);sh.quadraticCurveTo(.5,0,.42,-.38);sh.quadraticCurveTo(.25,-.2,0,-.08);const g=new TH.ExtrudeGeometry(sh,{depth:.05,bevelEnabled:true,bevelSize:.015,bevelThickness:.015,bevelSegments:1});g.translate(0,0,-.025);g.rotateX(Math.PI/2);g.rotateZ(Math.PI/2);if(s<0)g.scale(1,-1,1);add(W,g,bl,0,s*.03,.95)}
  add(W,new TH.CylinderGeometry(.07,.07,.2,8),gd,0,0,.95).rotation.x=Math.PI/2;add(W,new TH.ConeGeometry(.05,.2,6),gd,0,0,1.15).rotation.x=Math.PI/2;tip=[0,.4,.95];base=[0,.05,.95];gl([0,0,.95],1.2)}
 if(kind==='hammer'){add(W,new TH.CylinderGeometry(.04,.04,1.0,8),pm('wood','wood'),0,0,.3).rotation.x=Math.PI/2;add(W,RB(.26,.26,.42,.05),pm(o.blade||'steel','metal',{glow}),0,0,.82).rotation.y=Math.PI/2;
  for(const s of [-1,1])add(W,RB(.3,.3,.06,.02),gd,s*.23,0,.82).rotation.y=Math.PI/2;add(W,new TH.SphereGeometry(.07,8,6),gd,0,0,-.2);tip=[0,.15,.82];base=[0,-.15,.82];gl([0,0,.82],1.1)}
 if(kind==='staff'){add(W,new TH.CylinderGeometry(.035,.045,1.7,8),pm('wood','wood'),0,0,.25).rotation.x=Math.PI/2;const hd=J(W,0,0,1.15);
  for(let i=0;i<4;i++){const a=i/4*6.28,c=add(hd,new TH.ConeGeometry(.04,.28,5),gd,Math.cos(a)*.08,Math.sin(a)*.08,.08);c.rotation.set(Math.PI/2-Math.sin(a)*.5,0,0);c.rotation.y=Math.cos(a)*.5}
  const orb=add(hd,new TH.IcosahedronGeometry(.11,1),new TH.MeshBasicMaterial({color:glow||0x60c0ff}),0,0,.16);pulse.push(orb);const sp=glowSprite(glow||0x60c0ff,.8);sp.position.set(0,0,.16);hd.add(sp);pulse.push(sp);tip=[0,0,1.33];base=[0,0,1.1]}
 if(kind==='bow'){const bw=J(B.lH,0,-.07,0),Rb=.62,arc=Math.PI*.9,ch=Rb*Math.sin(arc/2),sy=Rb*(1-Math.cos(arc/2));const g=new TH.TorusGeometry(Rb,.035,6,24,arc);g.rotateZ(-Math.PI/2-arc/2);g.rotateY(Math.PI/2);g.translate(0,Rb,0);const a=new TH.Mesh(g,pm('wood','wood'));a.castShadow=true;bw.add(a);
  for(const s2 of [-1,1]){const c=add(bw,new TH.ConeGeometry(.04,.2,5),gd,0,sy,s2*ch);c.rotation.x=s2*Math.PI/2}const st=add(bw,new TH.CylinderGeometry(.006,.006,ch*2,3),new TH.MeshBasicMaterial({color:0xeeeeee}),0,sy,0);st.rotation.x=Math.PI/2;
  add(bw,new TH.CylinderGeometry(.045,.045,.18,8),gr,0,0,0).rotation.x=Math.PI/2;if(glow){const sp=glowSprite(glow,.5);bw.add(sp);pulse.push(sp)}B.bow=bw;tip=[0,0,.5];base=[0,0,.1]}
 if(kind==='daggers'){for(const H of [B.rH,B.lH]){const w2=H===B.rH?W:J(H,0,-.07,0);add(w2,new TH.CylinderGeometry(.03,.03,.16,8),gr,0,0,0).rotation.x=Math.PI/2;add(w2,RB(.05,.2,.06,.02),gd,0,0,.09);add(w2,edgeUp(tp(.08,.46,.03,.4,1)),bl,0,0,.34);if(glow){const sp=glowSprite(glow,.5);sp.position.set(0,0,.35);w2.add(sp);pulse.push(sp)}}tip=[0,0,.58]}
 if(o.shield){const sh=J(B.lL,-.0,-.18,0);const g=lathe([[.001,.06],[.3,.04],[.36,0],[.34,-.02],[.001,-.01]],16);const m=add(sh,g,pm(o.shield,'metal'),0,0,0);m.rotation.z=Math.PI/2;m.rotation.y=0;m.position.x=.08;
  const boss=add(sh,new TH.SphereGeometry(.09,10,8),gd,.14,0,0);const rim2=add(sh,new TH.TorusGeometry(.35,.03,6,24),gd,.07,0,0);rim2.rotation.y=Math.PI/2;if(o.emblem){const e=add(sh,new TH.OctahedronGeometry(.12),pm(o.emblem,'metal',{glow:glow}),.13,.12,0);e.scale.set(.4,1,.6)}}
 B.w=W;B.tip=tip;B.base=base;B.pulse=pulse;B.wk=kind;return W}
/* ---------- hero builder ---------- */
const RACE={human:{hipY:.86,torY:.04,headY:.76,shX:.38,shY:.62,uaL:.3,laL:.28,hipX:.13,thL:.4,shL:.38,tw:.62,hs:.205},
 humanF:{hipY:.86,torY:.04,headY:.74,shX:.31,shY:.6,uaL:.28,laL:.27,hipX:.12,thL:.42,shL:.4,tw:.5,hs:.195},
 orc:{hipY:.84,torY:.04,headY:.66,shX:.48,shY:.6,uaL:.34,laL:.32,hipX:.15,thL:.38,shL:.36,tw:.78,hs:.215},
 elf:{hipY:.94,torY:.04,headY:.76,shX:.32,shY:.62,uaL:.31,laL:.3,hipX:.12,thL:.45,shL:.43,tw:.52,hs:.19},
 dwarf:{hipY:.5,torY:.03,headY:.7,shX:.4,shY:.58,uaL:.25,laL:.23,hipX:.14,thL:.23,shL:.22,tw:.7,hs:.22}};
function hero(cfg){const R0=RACE[cfg.race],B=rigBase(R0),o=R0,F=cfg.race==='humanF';
 const skin=skinM(SK[cfg.skin||'human']),ch=pm(...(cfg.chest||['white','cloth'])),tr=pm(cfg.trim||'gold','metal'),pa=pm(...(cfg.pants||['dleather','leather'])),bo=pm(...(cfg.boots||['dleather','leather']));
 const tw=o.tw,armM=cfg.arms?pm(...cfg.arms):ch;
 /* torso: V-shaped chest, belly, belt */
 add(B.tor,tp(tw,.66,tw*.62,1.3,.8),ch,0,.35,0);
 if(cfg.plate){const p=pm(cfg.plate,'metal',{glow:cfg.pglow});add(B.tor,tp(tw*1.06,.42,tw*.68,1.25,.95),p,0,.44,.01);add(B.tor,new TH.SphereGeometry(tw*.28,10,8),p,0,.44,tw*.25).scale.set(1.3,1,.45);add(B.tor,RB(tw*.2,tw*.2,.06,.02),tr,0,.46,tw*.36).rotation.z=Math.PI/4}
 if(cfg.robe){add(B.hips,lathe([[.18,.08],[.26,-.1],[.36,-.6],[.4,-.74],[.001,-.74]],14),pm(...cfg.robe),0,0,0);add(B.hips,lathe([[.4,-.69],[.41,-.75],[.36,-.75]],14),tr,0,0,0)}
 if(cfg.tabard){add(B.tor,new TH.BoxGeometry(tw*.42,.5,.02),pm(cfg.tabard),0,.0,tw*.34).rotation.x=-.06;add(B.tor,new TH.BoxGeometry(tw*.42,.5,.02),pm(cfg.tabard),0,.0,-tw*.34).rotation.x=.06}
 add(B.tor,RB(tw*1.0,.1,tw*.66,.03),pm('dleather','leather'),0,.06,0);add(B.tor,RB(.14,.12,.05,.02),tr,0,.06,tw*.34);
 add(B.hips,tp(tw*.82,.26,tw*.55,1,1.08),pa,0,-.04,0);
 if(cfg.tassets){for(const x of [-1,0,1]){const t=add(B.hips,RB(.16,.24,.04,.02),pm(cfg.tassets,'metal'),x*.15,-.16,tw*.3);t.rotation.x=-.12}for(const x of [-1,1]){const t=add(B.hips,RB(.04,.24,.2,.02),pm(cfg.tassets,'metal'),x*tw*.43,-.16,0);t.rotation.z=x*.12}}
 if(cfg.fur)add(B.tor,new TH.TorusGeometry(tw*.38,.09,8,16),pm(cfg.fur,'fur'),0,.68,0).rotation.x=Math.PI/2;
 /* head + face */
 const hs=o.hs,hd=add(B.head,new TH.SphereGeometry(hs,20,16),skin,0,hs*1.02,0);hd.scale.set(cfg.race==='orc'?1.1:1,1.05,1);
 if(cfg.race==='orc'||cfg.race==='dwarf')add(B.head,new TH.SphereGeometry(hs*.62,12,10),skin,0,hs*.5,hs*.35).scale.set(cfg.race==='orc'?1.35:1,.8,.9);
 const ft=pFace(cfg.face||{}),fc=new TH.Mesh(new TH.SphereGeometry(hs*1.012,24,18,Math.PI*.22,Math.PI*.56,Math.PI*.22,Math.PI*.5),new TH.MeshBasicMaterial({map:ft,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2}));fc.position.y=hs*.97;fc.scale.copy(hd.scale);B.head.add(fc);
 add(B.head,new TH.ConeGeometry(hs*.13,hs*.4,6),skin,0,hs*.95,hs*1.0).rotation.x=Math.PI/2.2;
 for(const x of [-1,1]){if(cfg.race==='elf'){const e=add(B.head,new TH.ConeGeometry(hs*.18,hs*1.3,5),skin,x*hs*1.05,hs*1.2,-hs*.1);e.rotation.set(-.3,0,-x*1.0)}else add(B.head,new TH.SphereGeometry(hs*.2,8,6),skin,x*hs*.98,hs*1.0,0).scale.set(.5,1,.7);
  if(cfg.race==='orc'){const t=add(B.head,new TH.ConeGeometry(hs*.1,hs*.45,6),pm('white','cloth'),x*hs*.42,hs*.5,hs*.62);t.rotation.set(.3,0,x*.3)}}
 const hm=cfg.hair?pm(cfg.hair,'hair'):null,H=cfg.hstyle||'short';
 if(hm&&!cfg.helm){if(H!=='mohawk'&&H!=='bald')add(B.head,new TH.SphereGeometry(hs*1.1,18,12,0,Math.PI*2,0,1.45),hm,0,hs*1.1,-hs*.06).scale.set(1,1,1.05);
  if(H==='long'||H==='braid'){add(B.head,RB(hs*2.1,hs*2.6,hs*.6,.08),hm,0,hs*.1,-hs*.78);for(const x of [-1,1])add(B.head,RB(hs*.5,hs*2.2,hs*.8,.08),hm,x*hs*.92,hs*.25,-hs*.2)}
  if(H==='braid'){for(let i=0;i<6;i++)add(B.head,new TH.SphereGeometry(hs*(.34-i*.03),10,8),hm,0,-hs*(.6+i*.42),-hs*1.05-i*.02)}
  if(H==='mohawk'){for(let i=0;i<6;i++){const c=add(B.head,new TH.ConeGeometry(hs*.22,hs*.9,6),hm,0,hs*(1.85-Math.abs(i-2.5)*.08),hs*(.7-i*.32));c.rotation.x=-.4-i*.12}}
  if(H==='spiky'){for(let i=0;i<9;i++){const a=(i/8-.5)*2.6,c=add(B.head,new TH.ConeGeometry(hs*.24,hs*.9,6),hm,Math.sin(a)*hs*.8,hs*1.75-Math.abs(a)*.03,Math.cos(a)*hs*.3-hs*.35);c.rotation.set(-.8+Math.abs(a)*.2,0,-a*.6)}}
  if(H==='pony'){add(B.head,new TH.CapsuleGeometry(hs*.3,hs*1.6,6,10),hm,0,hs*.6,-hs*1.15).rotation.x=.35}}
 if(cfg.beard){const bm=pm(cfg.beard,'hair');add(B.head,new TH.SphereGeometry(hs*.75,12,10),bm,0,hs*.32,hs*.42).scale.set(1.2,1.1,.85);if(cfg.race==='dwarf'){for(const x of [-1,1])for(let i=0;i<4;i++)add(B.head,new TH.SphereGeometry(hs*(.2-i*.02),8,6),bm,x*hs*.35,-hs*(.35+i*.3),hs*.62)}
  add(B.head,RB(hs*1.0,hs*.22,hs*.3,.05),bm,0,hs*.68,hs*.82)}
 /* helmets */
 if(cfg.helm){const hm2=pm(cfg.helmC||'steel','metal',{glow:cfg.pglow});
  if(cfg.helm==='horned'){add(B.head,new TH.SphereGeometry(hs*1.15,16,12,0,Math.PI*2,0,1.6),hm2,0,hs*1.12,0);add(B.head,new TH.TorusGeometry(hs*1.13,hs*.12,6,18),tr,0,hs*1.08,0).rotation.x=Math.PI/2;for(const x of [-1,1]){let p=B.head;for(let i=0;i<5;i++){const c=add(B.head,new TH.ConeGeometry(hs*(.28-i*.05),hs*.5,8),pm('white','cloth'),x*hs*(1.1+i*.22),hs*(1.3+i*.22+i*i*.03),0);c.rotation.z=-x*(1.0-i*.25)}}add(B.head,RB(hs*.18,hs*.6,hs*.1,.02),hm2,0,hs*.82,hs*1.12)}
  if(cfg.helm==='full'){add(B.head,RB(hs*2.2,hs*2.3,hs*2.2,hs*.45),hm2,0,hs*1.0,0);add(B.head,new TH.BoxGeometry(hs*1.5,hs*.14,.02),new TH.MeshBasicMaterial({color:cfg.eyeGlow||0x101014}),0,hs*1.05,hs*1.11);add(B.head,RB(hs*.2,hs*1.3,hs*2.3,.02),tr,0,hs*1.95,0);
   if(cfg.plume){let p=J(B.head,0,hs*2.2,-hs*.2);for(let i=0;i<6;i++){const s=add(p,RB(hs*.3,hs*.4,hs*.5,.04),pm(cfg.plume,'fur'),0,-i*hs*.15,-i*hs*.38);s.rotation.x=.3+i*.18}}}
  if(cfg.helm==='hood'){const hd2=add(B.head,new TH.SphereGeometry(hs*1.3,16,12,0,Math.PI*2,0,2.0),pm(cfg.helmC||'black','cloth'),0,hs*1.05,-hs*.1);hd2.material.side=TH.DoubleSide;const pk=add(B.head,new TH.ConeGeometry(hs*.7,hs*1.0,8),pm(cfg.helmC||'black','cloth'),0,hs*2.0,-hs*.6);pk.rotation.x=-.9;
   if(cfg.mask)add(B.head,new TH.SphereGeometry(hs*1.02,14,10,0,Math.PI*2,Math.PI*.55,Math.PI*.3),pm(cfg.mask,'cloth'),0,hs*1.0,0)}
  if(cfg.helm==='circlet'){add(B.head,new TH.TorusGeometry(hs*1.02,hs*.06,6,20),tr,0,hs*1.45,0).rotation.x=Math.PI/2-.15;add(B.head,new TH.OctahedronGeometry(hs*.16),new TH.MeshBasicMaterial({color:cfg.pglow||0x60c0ff}),0,hs*1.5,hs*1.02)}
  if(cfg.helm==='hornedhelm2'){add(B.head,RB(hs*2.2,hs*1.6,hs*2.2,hs*.45),hm2,0,hs*1.4,0);for(const x of [-1,1]){const c=add(B.head,new TH.ConeGeometry(hs*.25,hs*1.4,8),pm('dgold','metal'),x*hs*1.2,hs*2.0,0);c.rotation.z=-x*.6}}}
 /* shoulders */
 const pk=cfg.pauld;for(const s of ['r','l']){const sx=s==='r'?-1:1,U=B[s+'U'];
  if(pk){const pmM=pm(pk.c||'steel',pk.k||'metal',{glow:cfg.pglow}),r=pk.r||.22;const p=add(U,pauldronG(r),pmM,sx*.05,.05,0);p.scale.set(1.15,.85,1.05);p.rotation.z=sx*.25;
   if(pk.layers)for(let i=1;i<=pk.layers;i++){const q=add(U,new TH.SphereGeometry(r*(1-i*.12),14,8,0,Math.PI*2,.9,.5),pmM,sx*(.07+i*.03),.06-i*.08,0);q.scale.set(1.2,.9,1.1);q.rotation.z=sx*.4}
   add(U,new TH.TorusGeometry(r*.98,.022,6,18),tr,sx*.05,.02,0).rotation.set(Math.PI/2,sx*.25,0);
   if(pk.spikes)spikes(U,pm(pk.spikes,'metal'),pk.spikes2||3,r,r*1.1,sx*.06,.08,0,sx);if(pk.fur)add(U,new TH.TorusGeometry(r*.7,.07,8,14),pm(pk.fur,'fur'),sx*.02,-.06,0).rotation.x=Math.PI/2;
   if(pk.skull){add(U,new TH.SphereGeometry(r*.4,10,8),pm('white','cloth'),sx*(r*.9),.05,0).scale.set(.8,1,1)}if(pk.gem)add(U,new TH.OctahedronGeometry(r*.22),new TH.MeshBasicMaterial({color:pk.gem}),sx*(r*.85),0,0)}
  add(U,tp(.17,.32,.17,1,.88),armM,0,-.15,0);
  const gM=cfg.gaunt?pm(cfg.gaunt,'metal',{glow:cfg.pglow}):pm('dleather','leather');add(B[s+'L'],tp(.17,.3,.17,.82,1.28),gM,0,-.15,0);add(B[s+'L'],new TH.TorusGeometry(.105,.022,6,12),tr,0,-.27,0).rotation.x=Math.PI/2;add(B[s+'H'],RB(.16,.15,.17,.05),cfg.gaunt?gM:skin,0,-.07,0);
  add(B[s+'T'],tp(.22,o.thL*.95,.23,1.08,.9),pa,0,-o.thL*.47,0);
  const bM=cfg.greaves?pm(cfg.greaves,'metal',{glow:cfg.pglow}):bo;add(B[s+'K'],tp(.2,o.shL*.95,.22,.85,1.18),bM,0,-o.shL*.5,0);add(B[s+'K'],RB(.2,.12,.2,.05),cfg.greaves?tr:bo,0,0,.03);
  add(B[s+'F'],tp(.21,.13,.36,1,1.1),bM,0,-.05,.06);if(cfg.greaves)add(B[s+'K'],new TH.SphereGeometry(.09,10,8),bM,0,0,.06)}
 /* cape */
 if(cfg.cape){const cm=pm(cfg.cape,'cloth',{side:TH.DoubleSide}),cape=[];let par=J(B.tor,0,.62,-tw*.34);for(let i=0;i<6;i++){const seg=J(par,0,i?-.16:0,0);add(seg,RB(tw*1.0+i*.05,.17,.03,.012),cm,0,-.085,0);cape.push(seg);par=seg}B.cape=cape}
 if(cfg.pack)add(B.tor,RB(.36,.42,.18,.06),pm('leather','leather'),0,.36,-tw*.42);
 weapon(B,cfg.weapon,cfg.wopt||{});
 if(cfg.aura){B.aura={c:cfg.aura,p:[]}}
 B.moves=cfg.moves||'melee';return B}
const add2=(name,desc,cfg,group='Classes')=>STY.push({name,desc,group,build:()=>hero(cfg)});
add2('Warrior','human plate warrior with a two-handed greatsword',{race:'human',skin:'human',hair:'brown',hstyle:'short',beard:'brown',face:{angry:1,scar:1},chest:['red','cloth'],plate:'steel',tassets:'steel',pauld:{c:'steel',r:.24,layers:2,spikes:'steel'},gaunt:'steel',greaves:'steel',cape:'red',weapon:'great',moves:'two',wopt:{gem:'red',glow:0xff5030}});
add2('Paladin','gold and white holy knight, hammer and shield',{race:'human',skin:'tan',helm:'full',helmC:'white',plume:'blue',eyeGlow:0xffe080,chest:['white','cloth'],plate:'gold',tabard:'blue',tassets:'gold',pauld:{c:'gold',r:.25,layers:1,gem:0xffe080},gaunt:'gold',greaves:'gold',cape:'blue',weapon:'hammer',wopt:{blade:'gold',shield:'white',emblem:'gold',glow:0xffd060}});
add2('Mage','robed arcanist with glowing staff and rune shoulders',{race:'elf',skin:'elf',hair:'white',hstyle:'long',face:{iris:'#40a0ff',f:0},helm:'circlet',pglow:0x60c0ff,chest:['purple','cloth'],robe:['purple','cloth'],pauld:{c:'purple',k:'cloth',r:.2,gem:0x60c0ff},arms:['purple','cloth'],cape:'blue',weapon:'staff',moves:'staff',wopt:{glow:0x60c0ff}});
add2('Rogue','hooded leather assassin with twin glowing daggers',{race:'human',skin:'pale',helm:'hood',helmC:'black',mask:'black',face:{glow:'#40ff90'},chest:['dleather','leather'],pauld:{c:'dleather',k:'leather',r:.17},pants:['black','cloth'],boots:['dleather','leather'],cape:'black',weapon:'daggers',moves:'dual',wopt:{glow:0x40ff90,blade:'iron'}});
add2('Orc Berserker','huge green orc, fur, war paint and a double axe',{race:'orc',skin:'orc',hair:'black',hstyle:'mohawk',face:{angry:1,paint:'#c02020',brow:'#1a1a10'},chest:['brownfur','fur'],fur:'brownfur',pauld:{c:'iron',r:.28,spikes:'white',spikes2:4,skull:1,fur:'fur'},gaunt:'iron',pants:['leather','leather'],weapon:'axe2',moves:'two',wopt:{blade:'iron',glow:0xff4020}});
add2('Elf Ranger','tall elf in green leathers with a bow',{race:'elf',skin:'elf',hair:'gold',hstyle:'pony',face:{iris:'#3a9a4a',f:1},chest:['green','leather'],pauld:{c:'dleather',k:'leather',r:.17},arms:['green','leather'],pants:['leather','leather'],cape:'green',pack:1,weapon:'bow',moves:'bow',wopt:{glow:0x80ff80}});
add2('Dwarf Defender','stout dwarf, braided beard, horned helm, hammer',{race:'dwarf',skin:'dwarf',beard:'red',helm:'horned',helmC:'iron',face:{angry:1},chest:['blue','cloth'],plate:'iron',pauld:{c:'iron',r:.24,layers:1},gaunt:'iron',greaves:'iron',weapon:'hammer',wopt:{blade:'iron',shield:'iron',emblem:'gold'}});
add2('Valkyrie','female knight, winged pauldrons, braid and sword',{race:'humanF',skin:'human',hair:'gold',hstyle:'braid',face:{f:1,iris:'#3a7ad8'},chest:['blue','cloth'],plate:'steel',tassets:'steel',pauld:{c:'steel',r:.21,layers:1,spikes:'white',spikes2:5},gaunt:'steel',greaves:'steel',cape:'white',weapon:'sword',wopt:{glow:0x80c0ff}});
/* armour tiers (same warrior, rising gear) */
const T=[['T1 Recruit','padded cloth and a plain sword',{race:'human',skin:'human',hair:'brown',hstyle:'short',face:{},chest:['white','cloth'],pants:['leather','leather'],weapon:'sword',wopt:{blade:'iron',guard:'iron'}}],
 ['T2 Mercenary','leather armour, small pauldrons',{race:'human',skin:'human',hair:'brown',hstyle:'short',beard:'brown',face:{},chest:['leather','leather'],pauld:{c:'leather',k:'leather',r:.18},pants:['dleather','leather'],cape:'leather',weapon:'sword',wopt:{blade:'iron'}}],
 ['T3 Knight','steel plate, layered pauldrons, tabard',{race:'human',skin:'human',hair:'brown',beard:'brown',face:{angry:1},helm:'full',helmC:'steel',chest:['blue','cloth'],plate:'steel',tabard:'blue',tassets:'steel',pauld:{c:'steel',r:.23,layers:2},gaunt:'steel',greaves:'steel',cape:'blue',weapon:'sword',wopt:{shield:'blue',emblem:'gold'}}],
 ['T4 Champion','gilded epic plate, spikes, glowing blade',{race:'human',skin:'human',helm:'hornedhelm2',helmC:'dgold',chest:['red','cloth'],plate:'dgold',tabard:'red',tassets:'dgold',pauld:{c:'dgold',r:.27,layers:2,spikes:'gold',spikes2:4,gem:0xff5030},gaunt:'dgold',greaves:'dgold',cape:'red',weapon:'great',moves:'two',wopt:{blade:'gold',glow:0xff8030,gem:'red'}}],
 ['T5 Legendary','glowing runic plate with an aura',{race:'human',skin:'human',helm:'full',helmC:'teal',eyeGlow:0x80fff0,plume:'teal',chest:['black','cloth'],plate:'teal',pglow:0x30d0c0,tassets:'teal',pauld:{c:'teal',r:.3,layers:3,spikes:'teal',spikes2:5,gem:0x80fff0},gaunt:'teal',greaves:'teal',cape:'teal',weapon:'great',moves:'two',aura:0x40ffe0,wopt:{blade:'teal',glow:0x60fff0,gem:'teal'}}]];
for(const [n,d,c] of T)add2(n,d,c,'Armour tiers');
/* ---------- animation ---------- */
const REST={tor:[0,0,0],head:[0,0,0],rU:[0,0,.08],rL:[-.25,0,0],rH:[0,0,0],lU:[0,0,-.08],lL:[-.25,0,0],lH:[0,0,0],crouch:0,lunge:0,ry:0,rz:0,spin:0,roll:0,sq:1,lean:0};
const P=o=>Object.assign({},REST,o);
const ACT={
 combo1:{dur:.62,hit:.3,chain:.42,step:[.22,.34,.9],keys:[[0,REST],[.18,P({tor:[.05,.9,0],rU:[-2.3,0,-.7],rL:[-.9,0,0],rH:[0,0,-.5],lU:[-.6,0,-.3],crouch:.15,lunge:-.3,sq:.96}),'out'],
   [.3,P({tor:[.15,-.75,0],rU:[-.7,0,.75],rL:[-.1,0,0],rH:[0,0,.4],lU:[.3,0,-.4],crouch:.3,lunge:1,sq:1.04}),'in'],[.42,P({tor:[.15,-.85,0],rU:[-.55,0,.85],rL:[-.1,0,0],rH:[0,0,.5],lU:[.35,0,-.4],crouch:.3,lunge:1}),'out'],[.62,REST]]},
 combo2:{dur:.6,hit:.27,chain:.4,step:[.18,.3,.7],keys:[[0,P({tor:[.15,-.85,0],rU:[-.55,0,.85],rL:[-.1,0,0],rH:[0,0,.5],crouch:.3,lunge:1})],[.14,P({tor:[.05,-1.0,0],rU:[-1.5,0,1.1],rL:[-1.4,0,0],rH:[0,-1.2,1.2],crouch:.25,lunge:.4}),'out'],
   [.27,P({tor:[.1,.95,0],rU:[-1.45,0,-1.25],rL:[-.1,0,0],rH:[0,-1.2,0],lU:[-.4,0,-.2],crouch:.3,lunge:1,sq:1.03}),'in'],[.4,P({tor:[.1,1.05,0],rU:[-1.4,0,-1.35],rL:[-.1,0,0],rH:[0,-1.2,0],crouch:.3,lunge:1}),'out'],[.6,REST]]},
 combo3:{dur:.95,hit:.56,chain:9,step:[.3,.56,2.2],shock:1,keys:[[0,P({tor:[.1,1.05,0],rU:[-1.4,0,-1.35],rL:[-.1,0,0],rH:[0,-1.2,0],crouch:.3,lunge:1})],[.16,P({tor:[.3,0,0],rU:[-.4,0,0],rL:[-.4,0,0],crouch:.75,sq:.82}),'out'],
   [.4,P({tor:[-.35,0,0],head:[-.2,0,0],rU:[-3.0,0,-.1],rL:[-.5,0,0],lU:[-2.8,0,.1],lL:[-.5,0,0],crouch:-.2,ry:.75,sq:1.12}),'out'],[.56,P({tor:[.55,0,0],head:[.2,0,0],rU:[-.3,0,.1],rL:[0,0,0],lU:[-.4,0,-.1],crouch:.85,lunge:.6,ry:0,sq:.8}),'in'],
   [.72,P({tor:[.5,0,0],rU:[-.2,0,.1],lU:[-.3,0,-.1],crouch:.8,lunge:.6,sq:.92}),'out'],[.95,REST]]},
 spin:{dur:1.05,hit:[.34,.62],chain:9,step:[.1,.8,1.2],keys:[[0,REST],[.16,P({tor:[.1,1.2,0],rU:[-1.4,0,-1.4],rL:[-.1,0,0],rH:[0,-1.3,0],lU:[0,0,1.2],crouch:.4,sq:.9}),'out'],
   [.48,P({tor:[.1,-.3,0],rU:[-1.5,0,-1.5],rL:[0,0,0],rH:[0,-1.3,0],lU:[0,0,1.3],crouch:.35,spin:-Math.PI*2,sq:1}),'lin'],[.76,P({tor:[.1,-.3,0],rU:[-1.5,0,-1.5],rL:[0,0,0],rH:[0,-1.3,0],lU:[0,0,1.3],crouch:.35,spin:-Math.PI*4}),'out'],[1.05,P({spin:-Math.PI*4})]]},
 roll:{dur:.62,hit:-1,chain:9,step:[.04,.5,3.2],keys:[[0,REST],[.08,P({tor:[.6,0,0],head:[.5,0,0],rU:[-1.2,0,.4],lU:[-1.2,0,-.4],rL:[-1.6,0,0],lL:[-1.6,0,0],crouch:.8,sq:.85}),'out'],
   [.42,P({tor:[.9,0,0],head:[.6,0,0],rU:[-1.4,0,.4],lU:[-1.4,0,-.4],rL:[-1.8,0,0],lL:[-1.8,0,0],crouch:1,roll:Math.PI*2,ry:-.25,sq:.8}),'lin'],[.62,REST,'out']]},
 jump:{dur:.75,hit:-1,chain:9,step:[.12,.6,1.4],keys:[[0,REST],[.1,P({crouch:.6,sq:.85,tor:[.25,0,0]}),'out'],[.36,P({crouch:-.3,ry:1.2,sq:1.1,rU:[-2.6,0,-.3],lU:[-2.6,0,.3],tor:[-.15,0,0]}),'out'],[.6,P({crouch:.1,ry:0,sq:1}),'in'],[.68,P({crouch:.5,sq:.85}),'out'],[.75,REST]]}};
const EASE={in:t=>t*t*t,out:t=>1-(1-t)**3,lin:t=>t,io:t=>t*t*(3-2*t)};
const lerp=(a,b,t)=>a+(b-a)*t;
function mix(A,B,t){const o={};for(const k in REST){const a=A[k],b=B[k];o[k]=Array.isArray(a)?[lerp(a[0],b[0],t),lerp(a[1],b[1],t),lerp(a[2],b[2],t)]:lerp(a,b,t)}return o}
function sampleA(A,t){const K=A.keys;let i=0;while(i<K.length-2&&t>K[i+1][0])i++;const a=K[i],b=K[i+1],k=Math.max(0,Math.min(1,(t-a[0])/(b[0]-a[0])));return mix(a[1],b[1],(EASE[b[2]]||EASE.io)(k))}

Object.assign(ACT,{
 cleave1:{dur:.85,hit:.4,chain:.55,step:[.3,.44,1.0],keys:[[0,REST],[.24,P({tor:[-.12,.6,0],head:[-.1,0,0],rU:[-2.7,0,-.4],rL:[-.6,0,0],lU:[-2.5,0,.5],lL:[-.9,0,0],crouch:.2,lunge:-.4,sq:.94}),'out'],
   [.4,P({tor:[.45,-.5,0],rU:[-.6,0,.35],rL:[-.2,0,0],lU:[-.7,0,.65],lL:[-.6,0,0],crouch:.5,lunge:1,sq:1.06}),'in'],[.56,P({tor:[.5,-.6,0],rU:[-.45,0,.4],rL:[-.15,0,0],lU:[-.55,0,.7],lL:[-.5,0,0],crouch:.5,lunge:1}),'out'],[.85,REST]]},
 cleave2:{dur:.8,hit:.36,chain:.5,step:[.24,.4,.9],keys:[[0,P({tor:[.5,-.6,0],rU:[-.45,0,.4],lU:[-.55,0,.7],crouch:.5,lunge:1})],[.2,P({tor:[.05,1.15,0],rU:[-1.5,0,-1.2],rL:[-.3,0,0],rH:[0,-1.2,0],lU:[-1.4,0,-.5],lL:[-1.3,0,0],crouch:.3,lunge:-.3,sq:.95}),'out'],
   [.36,P({tor:[.12,-1.05,0],rU:[-1.5,0,1.0],rL:[-.1,0,0],rH:[0,-1.2,0],lU:[-1.4,0,1.3],lL:[-.9,0,0],crouch:.38,lunge:1,sq:1.04}),'in'],[.5,P({tor:[.12,-1.15,0],rU:[-1.45,0,1.1],rH:[0,-1.2,0],lU:[-1.3,0,1.35],lL:[-.9,0,0],crouch:.38,lunge:1}),'out'],[.8,REST]]},
 cast:{dur:.9,hit:.5,chain:.62,step:[.4,.55,.3],proj:'orb',keys:[[0,REST],[.3,P({tor:[-.15,.35,0],head:[-.15,0,0],rU:[-2.6,0,-.3],rL:[-.3,0,0],lU:[-1.0,0,.4],lL:[-1.3,0,0],sq:1.05,ry:.06}),'out'],
   [.5,P({tor:[.18,-.25,0],rU:[-1.3,0,-.1],rL:[-.1,0,0],lU:[-1.65,0,-.1],lL:[-.05,0,0],lH:[0,0,0],lunge:.5,crouch:.25,sq:.97}),'in'],[.62,P({tor:[.15,-.25,0],rU:[-1.25,0,-.1],lU:[-1.6,0,-.1],lunge:.5,crouch:.25}),'out'],[.9,REST]]},
 shoot:{dur:.85,hit:.56,chain:.66,step:[.6,.7,-.3],proj:'arrow',keys:[[0,REST],[.18,P({tor:[0,.8,0],head:[0,-.7,0],lU:[-1.55,0,-.0],lL:[-.05,0,0],rU:[-1.4,0,.5],rL:[-1.4,0,0],crouch:.15,lunge:.35}),'out'],
   [.52,P({tor:[-.05,.95,0],head:[0,-.85,0],lU:[-1.6,0,-.05],lL:[0,0,0],rU:[-1.45,0,.9],rL:[-2.4,0,0],crouch:.2,lunge:.4,sq:.98}),'io'],[.58,P({tor:[-.05,.95,0],head:[0,-.85,0],lU:[-1.6,0,-.05],rU:[-1.2,0,-.4],rL:[-1.0,0,0],crouch:.2,lunge:.4}),'out'],[.85,REST]]},
 dual1:{dur:.42,hit:.16,chain:.24,step:[.08,.2,.8],keys:[[0,REST],[.08,P({tor:[.1,.5,0],rU:[-1.0,0,-.4],rL:[-1.9,0,0],lU:[-.6,0,-.2],crouch:.3,lunge:-.2}),'out'],[.16,P({tor:[.2,-.45,0],rU:[-1.65,0,.25],rL:[-.05,0,0],lU:[-.3,0,-.3],crouch:.35,lunge:1}),'in'],[.42,REST]]},
 dual2:{dur:.42,hit:.16,chain:.24,step:[.08,.2,.8],keys:[[0,P({tor:[.2,-.45,0],rU:[-1.65,0,.25],crouch:.35,lunge:1})],[.08,P({tor:[.1,-.6,0],lU:[-1.0,0,.4],lL:[-1.9,0,0],rU:[-.7,0,.2],crouch:.3,lunge:.2}),'out'],[.16,P({tor:[.2,.45,0],lU:[-1.65,0,-.25],lL:[-.05,0,0],rU:[-.3,0,.3],crouch:.35,lunge:1}),'in'],[.42,REST]]},
 dual3:{dur:.7,hit:.32,chain:9,step:[.12,.34,1.6],keys:[[0,REST],[.16,P({tor:[-.1,0,0],rU:[-1.5,0,-1.4],lU:[-1.5,0,1.4],rL:[-.2,0,0],lL:[-.2,0,0],crouch:.55,sq:.85}),'out'],
   [.32,P({tor:[.3,0,0],rU:[-1.4,0,.9],lU:[-1.4,0,-.9],rL:[-.1,0,0],lL:[-.1,0,0],crouch:.2,ry:.25,lunge:1,sq:1.1}),'in'],[.45,P({tor:[.3,0,0],rU:[-1.3,0,1.0],lU:[-1.3,0,-1.0],crouch:.4,lunge:1}),'out'],[.7,REST]]}});
const MOV={melee:['combo1','combo2','combo3'],two:['cleave1','cleave2','combo3'],staff:['cast','cast','cast'],bow:['shoot','shoot','shoot'],dual:['dual1','dual2','dual3']};
scene.traverse(o=>{if(o.isLight)o.layers.enable(1)});
/* ---------- heroes ---------- */
const FACE0=1.05,HX=i=>((i%4)-1.5)*3.4,HZ=i=>-Math.floor(i/4)*4.4;
const GI={};const HEROES=STY.map((st,i)=>{const gi=GI[st.group]=(GI[st.group]||0);GI[st.group]++;const B=st.build();scene.add(B.root);B.root.traverse(m=>{if(m.isMesh)m.castShadow=true});
 const dm=mkDummy();scene.add(dm.g);return {st,B,gi,x:HX(gi),z:HZ(gi),face:FACE0,spd:0,ph:0,tt:Math.random()*5,act:null,q:null,dm,trail:mkTrail(i,B)}});
function mkDummy(){const g=new TH.Group(),m=new TH.MeshLambertMaterial({color:0x4a2e16}),p=new TH.Group();g.add(p);
 add(g,new TH.CylinderGeometry(.06,.06,1.2,6),new TH.MeshStandardMaterial({color:0x6a4a2a,roughness:.9}),0,.6,0);add(p,new TH.BoxGeometry(.5,.6,.3),m,0,1.1,0);add(p,new TH.BoxGeometry(.34,.34,.34),m,0,1.6,0);add(p,new TH.BoxGeometry(.9,.12,.12),m,0,1.25,0);
 const tg=add(p,new TH.CircleGeometry(.12,16),new TH.MeshBasicMaterial({color:0xc03030}),0,1.15,.155);return {g,p,vx:0,vz:0,ax:0,az:0,flash:0,mats:[m]}}
function mkTrail(i,B){const N=14,g=new TH.BufferGeometry(),pos=new Float32Array(N*6),col=new Float32Array(N*6);g.setAttribute('position',new TH.BufferAttribute(pos,3));g.setAttribute('color',new TH.BufferAttribute(col,3));const idx=[];for(let k=0;k<N-1;k++){const a=k*2;idx.push(a,a+1,a+2,a+1,a+3,a+2)}g.setIndex(idx);
 const m=new TH.Mesh(g,new TH.MeshBasicMaterial({vertexColors:true,transparent:true,blending:TH.AdditiveBlending,depthWrite:false,side:TH.DoubleSide}));m.frustumCulled=false;scene.add(m);return {m,N,pos,col,h:[],c:(()=>{const g=B.pulse&&B.pulse.length?(B.pulse[0].material.color):null;return g?[g.r,g.g,g.b]:[1,.95,.8]})()}}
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
function start(h,n){h.act={n,A:ACT[n],t:0,fired:{}};const m=moveVec();if(m&&S.sel>=0)h.face=Math.atan2(m[0],m[1])}
function press(m){for(const h of targets()){const a=h.act;const L=MOV[h.B.moves]||MOV.melee;if(m==='atk'){if(!a)start(h,L[0]);else{const k=L.indexOf(a.n);if(k>=0&&k<L.length-1)h.q=L[k+1]}}else if(!a||a.t>a.A.chain*.8||L.includes(a.n)&&a.t>a.A.hit)start(h,m)}}
function moveVec(){let ix=(keys.KeyD||keys.ArrowRight?1:0)-(keys.KeyA||keys.ArrowLeft?1:0)+stick[0],iy=(keys.KeyW||keys.ArrowUp?1:0)-(keys.KeyS||keys.ArrowDown?1:0)+stick[1];const l=Math.hypot(ix,iy);if(l<.15)return null;if(l>1){ix/=l;iy/=l}
 const fx=-Math.sin(S.yaw),fz=-Math.cos(S.yaw);return [fx*iy-fz*ix,fz*iy+fx*ix,Math.min(1,l)]}
/* ---------- per-frame ---------- */
const vT=new TH.Vector3(),vB=new TH.Vector3();
function setR(g,r){g.rotation.set(r[0],r[1],r[2])}
function stepHero(h,dt,ti){const B=h.B,o=B.o;h.tt+=dt;const m=S.sel===ti?moveVec():null,a=h.act;
 let want=m&&!a?(keys.ShiftLeft?5:2.6)*m[2]:0;h.spd+=(want-h.spd)*Math.min(1,dt*10);if(h.spd<.02)h.spd=0;
 if(m&&!a){const tf=Math.atan2(m[0],m[1]);let d=Math.atan2(Math.sin(tf-h.face),Math.cos(tf-h.face));h.face+=Math.sign(d)*Math.min(Math.abs(d),dt*12)}
 let vx=Math.sin(h.face)*h.spd,vz=Math.cos(h.face)*h.spd,pose=REST,w=0;
 if(a){a.t+=dt;const A=a.A;if(a.t>=A.dur){h.act=null;if(A.keys[A.keys.length-1][1].spin)B.root.rotation.y=h.face}else{
   if(h.q&&a.t>=A.chain){const n=h.q;h.q=null;start(h,n);return stepHero(h,0,ti)}
   const st=A.step;if(a.t>st[0]&&a.t<st[1]){const v=st[2]/(st[1]-st[0])*(1-((a.t-st[0])/(st[1]-st[0]))**2)*1.5;vx=Math.sin(h.face)*v;vz=Math.cos(h.face)*v}
   const hits=Array.isArray(A.hit)?A.hit:[A.hit];hits.forEach((ht,k)=>{if(ht>=0&&!a.fired[k]&&a.t>=ht){a.fired[k]=1;impact(h,A)}});
   pose=sampleA(A,a.t);w=Math.min(1,a.t/.06,(A.dur-a.t)/.12+.0)}}
 /* locomotion */
 const mv=Math.min(1,h.spd/1.5),run=Math.max(0,Math.min(1,(h.spd-2.6)/2.4));if(h.spd>.05)h.ph+=dt*h.spd*(3.2-run*.6);
 const sp=Math.sin(h.ph),br=Math.sin(h.tt*2.1);
 const L=P({tor:[.06+run*.25,sp*.12*mv,0],head:[-.04-run*.15,-sp*.08*mv,0],rU:[sp*.7*mv,0,.08+run*.1],rL:[-.25-run*.9-Math.max(0,sp)*.3*mv,0,0],lU:[-sp*.7*mv,0,-.08-run*.1],lL:[-.25-run*.9-Math.max(0,-sp)*.3*mv,0,0],sq:1+br*.012*(1-mv)});
 const Q=w>0?mix(L,pose,w):L;
 setR(B.tor,Q.tor);setR(B.head,Q.head);for(const k of ['rU','rL','rH','lU','lL','lH'])setR(B[k],Q[k]);
 /* legs: walk cycle blended with crouch/lunge stance */
 for(const [s,ph] of [['r',0],['l',Math.PI]]){const p=h.ph+ph,swing=-Math.sin(p)*(.55+run*.35)*mv,knee=Math.max(0,Math.cos(p+.4))*(1+run*.6)*mv+.05;
  const ld=s==='l',C=Q.crouch,Lg=Q.lunge;let th=swing-C*.55+(Lg>0?(ld?-.8:.5)*Lg:(ld?.3:-.4)*-Lg),kn=knee+C*1.1+(Lg>0?(ld?.6:.8)*Lg:.3*-Lg);if(w>0){th=lerp(swing,th,w);kn=lerp(knee,kn,w)}
  B[s+'T'].rotation.set(th,0,(s==='r'?-1:1)*.04);B[s+'K'].rotation.x=kn;B[s+'F'].rotation.x=-(th+kn)*.8}
 const legH=o.thL+o.shL,drop=legH-(Math.cos(Math.max(Math.abs(B.rT.rotation.x),Math.abs(B.lT.rotation.x)))*o.thL+o.shL*Math.cos(Math.max(B.rK.rotation.x,B.lK.rotation.x)*.6))*.9;
 B.hips.position.y=o.hipY-Math.max(0,drop)*.6+Math.abs(Math.cos(h.ph))*.05*mv+Q.ry;
 B.body.scale.set(1/Math.sqrt(Q.sq),Q.sq,1/Math.sqrt(Q.sq));B.body.rotation.set(Q.roll,0,0);B.body.position.y=Q.roll?Math.sin(Q.roll/2)*.35:0;
 B.hips.rotation.set(0,-Q.tor[1]*.35,0);
 if(B.cape){let sw=.15+h.spd*.12+Math.abs(Q.tor[0])*.3;B.cape.forEach((c,i)=>{c.rotation.x=(i?.12:sw)+Math.sin(h.tt*3+i)*.04+(i?sw*.25:0)})}
 h.x+=vx*dt;h.z+=vz*dt;if(S.sel<0){h.x+=(HX(h.gi)-h.x)*Math.min(1,dt*2);h.z+=(HZ(h.gi)-h.z)*Math.min(1,dt*2);if(!a&&!m){let d=Math.atan2(Math.sin(FACE0-h.face),Math.cos(FACE0-h.face));h.face+=d*Math.min(1,dt*3)}}
 B.root.position.set(h.x,0,h.z);B.root.rotation.y=h.face+Q.spin;
 /* trail */
 const T=h.trail,on=a&&a.A.hit!==-1&&w>.5&&(()=>{const hs=Array.isArray(a.A.hit)?a.A.hit:[a.A.hit];return hs.some(x=>a.t>x-.14&&a.t<x+.08)||a.n==='spin'&&a.t>.2&&a.t<.8})();
 if(on){B.w.updateWorldMatrix(true,false);vT.set(...B.tip).applyMatrix4(B.w.matrixWorld);vB.set(...B.base).applyMatrix4(B.w.matrixWorld);T.h.unshift([vT.clone(),vB.clone(),1])}
 for(const e of T.h)e[2]-=dt*5;T.h=T.h.filter(e=>e[2]>0).slice(0,T.N);
 for(let i=0;i<T.N;i++){const e=T.h[Math.min(i,T.h.length-1)];if(!e){T.pos.fill(0,i*6,i*6+6);T.col.fill(0,i*6,i*6+6);continue}const f=e[2]*(1-i/T.N);T.pos.set([e[0].x,e[0].y,e[0].z,e[1].x,e[1].y,e[1].z],i*6);T.col.set([T.c[0]*f,T.c[1]*f,T.c[2]*f,0,0,0],i*6)}
 T.m.geometry.attributes.position.needsUpdate=true;T.m.geometry.attributes.color.needsUpdate=true;
 /* dummy sits in front */
 const D=h.dm;if((S.sel<0&&h.st.group===S.group)||S.sel===ti){D.g.visible=true;if(!D.placed||S.sel<0){D.g.position.set(HX(h.gi)+Math.sin(FACE0)*2.3,0,HZ(h.gi)+Math.cos(FACE0)*2.3);D.g.rotation.y=FACE0+Math.PI;D.placed=1}}else D.g.visible=false;
 D.vx+=(-D.ax*60-D.vx*7)*dt;D.vz+=(-D.az*60-D.vz*7)*dt;D.ax+=D.vx*dt;D.az+=D.vz*dt;D.p.rotation.set(D.az,0,-D.ax);D.flash=Math.max(0,D.flash-dt*5);D.mats[0].emissive.setRGB(D.flash,D.flash*.8,D.flash*.6)}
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
function frame(now){const rdt=Math.min(.05,(now-lt)/1000);lt=now;let dt=rdt*S.slow;if(S.stop>0){S.stop-=rdt;dt*=.04}if(S.frozen)dt=0;
 HEROES.forEach((h,i)=>{h.B.root.visible=S.sel<0?h.st.group===S.group:S.sel===i;h.trail.m.visible=h.B.root.visible;stepHero(h,dt,i)});updFx(dt);
 S.shake=Math.max(0,S.shake-rdt*1.6);const sk=S.shake*S.shake*2,f=S.sel<0?{x:0,z:-(Math.ceil((GI[S.group]||1)/4)-1)*2.2}:HEROES[S.sel],tx=f.x,tz=f.z,ty=S.camY||1.0,cp=Math.cos(S.pitch),dist=S.sel<0?S.dist:S.dist*.62;
 cam.position.set(tx+Math.sin(S.yaw)*cp*dist+(Math.random()-.5)*sk,ty+Math.sin(S.pitch)*dist+(Math.random()-.5)*sk,tz+Math.cos(S.yaw)*cp*dist);cam.lookAt(tx,ty,tz);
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
window.LAB={S,cam,HEROES,ACT,start,press,setSel,step:(dt,n=1)=>{for(let k=0;k<n;k++){HEROES.forEach((h,i)=>stepHero(h,dt,i));updFx(dt)}},render:()=>{frame(performance.now())}};
