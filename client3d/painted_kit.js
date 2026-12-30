import * as TH from 'three';
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js';
/* Hand-painted MMO hero kit: geometry, painted materials, weapons, hero builder and the animation system.
   Shared by the style lab (lab/painted.js) and the game (hero3d.js). The caller owns the hero's position:
   set h.x,h.z,h.face,h.spd (hero units), then call animHero(h,dt). Trail, cape and merged meshes are optional. */
/* lite = Low quality: fewer segments, no fingers, no glow sprites */
export const KIT={lite:false};
const sg=n=>KIT.lite?Math.max(5,Math.round(n*.55)):n;
/* ---------- geometry helpers ---------- */
export const add=(p,g,m,x=0,y=0,z=0)=>{const q=new TH.Mesh(g,m);q.position.set(x,y,z);q.castShadow=true;q.receiveShadow=true;p.add(q);return q};
export const J=(p,x=0,y=0,z=0)=>{const g=new TH.Group();g.position.set(x,y,z);p.add(g);return g};
function taper(w,h,d,kt=1,kb=1){const g=new TH.BoxGeometry(w,h,d),p=g.attributes.position;for(let i=0;i<p.count;i++){const k=p.getY(i)>0?kt:kb;p.setX(i,p.getX(i)*k);p.setZ(i,p.getZ(i)*(1+(k-1)*.6))}g.computeVertexNormals();return g}
function faceTex(px){const c=document.createElement('canvas');c.width=c.height=8;const g=c.getContext('2d');px.forEach((row,y)=>[...row].forEach((ch,x)=>{const col={'s':'#d9a47e','e':'#1a1410','w':'#ffffff','m':'#8a4a3a','h':'#2a1a10','b':'#3a2414','r':'#c08060'}[ch];if(col){g.fillStyle=col;g.fillRect(x,y,1,1)}}));const t=new TH.CanvasTexture(c);t.magFilter=TH.NearestFilter;t.minFilter=TH.NearestFilter;t.colorSpace=TH.SRGBColorSpace;return t}
/* ---------- hand-painted MMO kit ---------- */
function rigBase(o){const root=new TH.Group(),body=J(root),hips=J(body,0,o.hipY,0),tor=J(hips,0,o.torY,0),head=J(tor,0,o.headY,0),B={root,body,hips,tor,head,o};
 for(const s of ['r','l']){const sx=s==='r'?-1:1,U=J(tor,sx*o.shX,o.shY,0),L=J(U,0,-o.uaL,0),H=J(L,0,-o.laL,0);B[s+'U']=U;B[s+'L']=L;B[s+'H']=H;
  const T=J(hips,sx*o.hipX,0,0),K=J(T,0,-o.thL,0),F=J(K,0,-o.shL,0);B[s+'T']=T;B[s+'K']=K;B[s+'F']=F}
 return B}

const TEXC=new Map();
function ptex(base,dark,light,kind='cloth'){const k=base+dark+light+kind;if(TEXC.has(k))return TEXC.get(k);const c=document.createElement('canvas');c.width=c.height=128;const g=c.getContext('2d'),W=128;
 const gr=g.createLinearGradient(0,0,0,W);gr.addColorStop(0,light);gr.addColorStop(.42,base);gr.addColorStop(1,dark);g.fillStyle=gr;g.fillRect(0,0,W,W);
 const R=Math.random,st=(col,a,n,len,lw)=>{g.globalAlpha=a;g.strokeStyle=col;for(let i=0;i<n;i++){g.lineWidth=lw*(.5+R());g.beginPath();const x=R()*W,y=R()*W;g.moveTo(x,y);g.quadraticCurveTo(x+(R()-.5)*len,y+(R()-.5)*len*.4,x+(R()-.5)*len,y+(R()-.5)*len*.5);g.stroke()}g.globalAlpha=1};
 if(kind==='rust'){st(light,.12,14,60,10);st(dark,.14,14,60,10);for(let i=0;i<170;i++){g.fillStyle=['#a4521c','#c0702a','#5e2410','#7a3414'][i%4];g.globalAlpha=.35+R()*.5;g.beginPath();g.ellipse(R()*W,R()*W,1+R()*R()*9,1+R()*R()*6,R()*3,0,6.3);g.fill()}for(let i=0;i<90;i++){g.fillStyle='#1c0c06';g.globalAlpha=.6;g.fillRect(R()*W,R()*W,2,2)}g.globalAlpha=1}
 else if(kind==='scale'){st(light,.12,12,60,10);for(let y=0,r=0;y<W+12;y+=11,r++)for(let x=r%2?0:8;x<W+8;x+=16){g.strokeStyle=dark;g.globalAlpha=.75;g.lineWidth=2.5;g.beginPath();g.arc(x,y,8,0,Math.PI);g.stroke();g.strokeStyle=light;g.globalAlpha=.55;g.lineWidth=1.5;g.beginPath();g.arc(x,y-2,6,.5,2.6);g.stroke()}g.globalAlpha=1}
 else if(SHINY[kind]){st(light,.13,16,70,13);st(dark,.12,14,70,12);st(light,.3,7,26,1.6);g.globalAlpha=.3;g.fillStyle='#ffffff';g.fillRect(0,W*.12,W,W*.06);g.globalAlpha=.15;g.fillRect(0,W*.22,W,W*.03);g.globalAlpha=1;g.globalAlpha=.55;g.fillStyle=light;g.fillRect(0,0,W,5);g.globalAlpha=.45;g.fillStyle=dark;g.fillRect(0,W-9,W,9);g.globalAlpha=1;g.strokeStyle='#ffffff';g.globalAlpha=kind==='iron'?.18:.28;for(const [x,w] of [[18,9],[34,3],[86,6]]){g.lineWidth=w;g.beginPath();g.moveTo(x,W);g.lineTo(x+34,0);g.stroke()}g.globalAlpha=1}
 else if(kind==='leather'){st(dark,.14,24,46,10);st(light,.12,16,46,9);st(dark,.3,14,14,1.4);g.setLineDash([5,4]);g.strokeStyle=light;g.globalAlpha=.6;g.lineWidth=2;g.beginPath();g.moveTo(0,10);g.lineTo(W,10);g.moveTo(0,W-12);g.lineTo(W,W-12);g.stroke();g.setLineDash([]);g.globalAlpha=1}
 else if(kind==='fur'){for(let i=0;i<900;i++){g.strokeStyle=R()<.5?light:dark;g.globalAlpha=.5;g.lineWidth=1.5;g.beginPath();const x=R()*W,y=R()*W;g.moveTo(x,y);g.lineTo(x+(R()-.5)*6,y+4+R()*8);g.stroke()}g.globalAlpha=1}
 else if(kind==='skin'){st(light,.15,20,40,6);st(dark,.12,20,40,6)}
 else if(kind==='wood'){for(let i=0;i<30;i++){g.strokeStyle=R()<.5?dark:light;g.globalAlpha=.4;g.lineWidth=1+R()*2;g.beginPath();g.moveTo(R()*W,0);g.bezierCurveTo(R()*W,W*.3,R()*W,W*.6,R()*W,W);g.stroke()}g.globalAlpha=1}
 else if(kind==='hair'){for(let i=0;i<160;i++){g.strokeStyle=R()<.5?light:dark;g.globalAlpha=.45;g.lineWidth=1+R()*2.5;g.beginPath();const x=R()*W;g.moveTo(x,0);g.quadraticCurveTo(x+(R()-.5)*30,W*.5,x+(R()-.5)*20,W);g.stroke()}g.globalAlpha=1}
 else{for(let i=0;i<26;i++){const x=R()*W;g.globalAlpha=.13;g.strokeStyle=i%2?dark:light;g.lineWidth=5+R()*11;g.beginPath();g.moveTo(x,0);g.bezierCurveTo(x+(R()-.5)*22,W*.35,x+(R()-.5)*22,W*.7,x+(R()-.5)*34,W);g.stroke()}g.globalAlpha=1}
 const t=new TH.CanvasTexture(c);t.wrapS=TH.RepeatWrapping;t.colorSpace=TH.SRGBColorSpace;t.anisotropy=4;TEXC.set(k,t);return t}
/* painted material: lambert + painted texture + self light (so shadows stay colourful) + rim light */
const MATC=new Map();
function PM(base,dark,light,kind,o={}){const mk_=[base,dark,light,kind,o.transparent?1:0,o.alphaTest||0,o.side||0,o.rim||0,o.self!=null?o.self:'',o.glow||0].join();let c_=MATC.get(mk_);if(!c_)MATC.set(mk_,c_=PM0(base,dark,light,kind,o));return c_}
const BASICC=new Map();export const basic=c=>{let m=BASICC.get(c);if(!m)BASICC.set(c,m=new TH.MeshBasicMaterial({color:c}));return m};
function PM0(base,dark,light,kind,o={}){const sh_=SHINY[kind],p={map:ptex(base,dark,light,kind),transparent:!!o.transparent,alphaTest:o.alphaTest||0,side:o.side||TH.FrontSide};
 const m=sh_?new TH.MeshPhongMaterial(Object.assign(p,{specular:sh_[0],shininess:sh_[1]})):new TH.MeshLambertMaterial(p);
 const rim=new TH.Color(o.rim||0xffe8c0),self=o.self!=null?o.self:.2,glow=o.glow?new TH.Color(o.glow):null;
 m.onBeforeCompile=sh=>{sh.uniforms.rimC={value:rim};sh.uniforms.selfL={value:self};sh.uniforms.glowC={value:glow||new TH.Color(0)};sh.uniforms.gT=GT;
  sh.fragmentShader='uniform vec3 rimC;uniform float selfL;uniform vec3 glowC;uniform float gT;\n'+sh.fragmentShader.replace('#include <opaque_fragment>',
  'float rimF=pow(1.-clamp(dot(normalize(normal),normalize(vViewPosition)),0.,1.),2.6);outgoingLight+=diffuseColor.rgb*selfL+rimC*rimF*.35+glowC*(.12+.1*sin(gT*4.));\n#include <opaque_fragment>')};
 m.customProgramCacheKey=()=>'pm'+(glow?1:0)+(sh_?'s':'');return m}
export const GT={value:0};
export const C={steel:['#7f90a6','#2e3a4c','#d4e2f2'],iron:['#565a62','#222428','#9aa2ac'],gold:['#e0a838','#7a4810','#fff0a0'],dgold:['#b8822a','#5a3408','#ffe090'],leather:['#7a4a2a','#3a2010','#c08a5a'],dleather:['#4a3020','#1e120a','#8a6040'],
 red:['#b02828','#4a0c10','#ff8070'],blue:['#2a5ab0','#0c1a4a','#80b0ff'],green:['#3a8a4a','#123018','#a0f0a0'],purple:['#6a2aa0','#200a40','#c090ff'],white:['#d8d2c6','#7c7468','#fffaf0'],black:['#35303a','#0e0b10','#6c6272'],teal:['#2a8a8a','#0a3030','#90f0e0'],
 brown:['#5a3a20','#2a1808','#9a6a40'],fur:['#d8ccb8','#6a5a48','#ffffff'],brownfur:['#8a6040','#3a2010','#c8a070'],wood:['#8a5a30','#3a2010','#c08850']};
/* material finishes: a colour entry may carry a 4th value naming its surface */
Object.assign(C,{rusty:['#8a5436','#3a1c10','#b0805c','rust'],copper:['#c47038','#5e2a10','#ffc498','copper'],iron:['#70767f','#2a2d34','#c4ccd8','iron'],steel:['#9db0c6','#3c4a60','#ffffff','steel'],mithril:['#82b4ec','#284882','#f0faff','mith'],
 wyrm:['#4a9060','#143820','#b8f4c0','scale'],titan:['#c8942c','#583206','#ffe694','gold'],dragon:['#a83028','#3c080a','#ff9a70','scale'],celest:['#f2da92','#9c741c','#ffffff','mith'],fang:['#423c4a','#0e0a12','#a89cb4','scale'],ancient:['#6c5a86','#1e1230','#d4b4ff','mith']});
export const pm=(name,kind,o)=>{const c=C[name]||name;return PM(c[0],c[1],c[2],c[3]||(kind==='metal'?'shine':kind)||'cloth',o)};
/* polished surfaces get a moving highlight: [highlight colour, tightness] */
const SHINY={shine:[0x707884,34],copper:[0xffb080,46],iron:[0x9aa6b8,40],steel:[0xdde8ff,80],mith:[0x9cd0ff,95],gold:[0xffd878,55],scale:[0x808890,28]};
const skinM=(c)=>PM(c[0],c[1],c[2],'skin',{self:.28,rim:0xffd0b0});
export const SK={human:['#e0a880','#9a6040','#ffd8b8'],tan:['#c08458','#6a3a20','#f0b890'],orc:['#6a9a3a','#2a4a14','#b8e080'],elf:['#f0d0b8','#a08070','#fff0e0'],dwarf:['#d89878','#8a5038','#ffc8a8'],pale:['#e8d8d0','#8a7a78','#ffffff']};
function pFace(t,mode){const c=document.createElement('canvas');c.width=c.height=128;const g=c.getContext('2d');
 const eye=(x,y,iris,w=11,h=8)=>{if(mode==='blink'){g.strokeStyle='#2a1810';g.lineWidth=3.5;g.beginPath();g.ellipse(x,y-1,w,h*.45,0,.1,Math.PI-.1);g.stroke();return}if(mode==='yell')h*=.72;g.fillStyle='#fff8f0';g.beginPath();g.ellipse(x,y,w,h,0,0,7);g.fill();g.fillStyle=iris;g.beginPath();g.ellipse(x,y+1,w*.55,h*.85,0,0,7);g.fill();g.fillStyle='#101018';g.beginPath();g.ellipse(x,y+1,w*.25,h*.4,0,0,7);g.fill();g.fillStyle='#fff';g.fillRect(x-4,y-4,3,3);g.strokeStyle='#2a1810';g.lineWidth=2.5;g.beginPath();g.ellipse(x,y,w,h,0,Math.PI*1.05,Math.PI*1.95);g.stroke()};
 const brow=(x,y,a,col,w=14)=>{g.save();g.translate(x,y);g.rotate(a);g.fillStyle=col;g.fillRect(-w,-2.5,w*2,5);g.restore()};

 const ic=t.iris||'#3a6ab0';if(t.glow){eye(42,66,t.glow,10,5);eye(86,66,t.glow,10,5);g.fillStyle=t.glow;g.globalAlpha=.4;g.fillRect(28,58,72,16);g.globalAlpha=1}else{eye(42,66,ic,t.f?12:10,t.f?9:7);eye(86,66,ic,t.f?12:10,t.f?9:7)}
 const bc=t.brow||'#3a2414';{const an=t.angry||mode==='yell',yb=mode==='yell'?54:50;brow(42,yb,an?.28:-.08,bc);brow(86,yb,an?-.28:.08,bc)}
 g.fillStyle='rgba(120,50,30,.35)';g.beginPath();g.moveTo(64,70);g.lineTo(58,90);g.lineTo(70,90);g.fill();
 if(mode==='yell'){g.fillStyle='#4a1414';g.beginPath();g.ellipse(64,104,12,8,0,0,7);g.fill();g.fillStyle='#fff';g.fillRect(55,97,18,4)}
 else if(t.f){g.fillStyle='#c04a50';g.beginPath();g.ellipse(64,104,10,4,0,0,7);g.fill();g.fillStyle='rgba(255,120,120,.25)';g.beginPath();g.ellipse(32,88,10,6,0,0,7);g.ellipse(96,88,10,6,0,0,7);g.fill();g.strokeStyle='#201010';g.lineWidth=2;for(const x of [30,98]){g.beginPath();g.moveTo(x-6,58);g.lineTo(x-10,54);g.stroke()}}
 else{g.strokeStyle='#5a2a20';g.lineWidth=3;g.beginPath();g.moveTo(52,104);g.quadraticCurveTo(64,t.angry?100:108,76,104);g.stroke()}
 if(t.scar){g.strokeStyle='#a04040';g.lineWidth=3;g.beginPath();g.moveTo(90,44);g.lineTo(80,84);g.stroke()}
 if(t.paint){g.fillStyle=t.paint;g.globalAlpha=.7;g.fillRect(26,62,20,4);g.fillRect(82,62,20,4);g.fillRect(60,76,8,24);g.globalAlpha=1}
 const tx=new TH.CanvasTexture(c);tx.colorSpace=TH.SRGBColorSpace;return tx}
/* geometry kit */
const tp=(w,h,d,kt=1,kb=1)=>taper(w,h,d,kt,kb);
export const RB=(w,h,d,r=.04)=>new RoundedBoxGeometry(w,h,d,3,r);
export function lathe(pts,seg=12){return new TH.LatheGeometry(pts.map(p=>new TH.Vector2(p[0],p[1])),seg)}
const pauldronG=(r)=>{const g=new TH.SphereGeometry(r,14,10,0,Math.PI*2,0,1.75);return g};
function spikes(par,mat,n,r,len,x,y,z,sx){for(let i=0;i<n;i++){const a=(i/(n-1)-.5)*1.6,c=add(par,new TH.ConeGeometry(len*.22,len,6),mat,x+sx*Math.cos(a)*r*.4,y+Math.cos(a)*r*.75,z+Math.sin(a)*r*.75);c.rotation.set(Math.sin(a)*.9,0,-sx*.6-Math.cos(a)*.3)}}
/* lofted super-ellipse: rings [y,halfWidth,halfDepth,zOffset], smooth seam, painted UVs */
export function lo(rings,n=2.6,seg=24,bump){const P=[],U=[],I=[],y0=rings[0][0],y1=rings[rings.length-1][0],e=2/n;
 rings.forEach(r=>{for(let i=0;i<=seg;i++){const a=i/seg*Math.PI*2,c=Math.cos(a),q=Math.sin(a);let x=Math.sign(c)*Math.abs(c)**e*r[1],z=Math.sign(q)*Math.abs(q)**e*r[2]+(r[3]||0);if(bump)z+=bump(x,r[0],z);P.push(x,r[0],z);U.push(i/seg*2,Math.min(.99,Math.max(.01,(r[0]-y0)/(y1-y0))))}});
 for(let j=0;j<rings.length-1;j++)for(let i=0;i<seg;i++){const a=j*(seg+1)+i,b=a+seg+1;I.push(a,b,a+1,b,b+1,a+1)}
 const g=new TH.BufferGeometry();g.setAttribute('position',new TH.Float32BufferAttribute(P,3));g.setAttribute('uv',new TH.Float32BufferAttribute(U,2));g.setIndex(I);g.computeVertexNormals();
 const N=g.attributes.normal;for(let j=0;j<rings.length;j++){const a=j*(seg+1),b=a+seg,v=new TH.Vector3(N.getX(a)+N.getX(b),N.getY(a)+N.getY(b),N.getZ(a)+N.getZ(b)).normalize();N.setXYZ(a,v.x,v.y,v.z);N.setXYZ(b,v.x,v.y,v.z)}return g}
const SBP=[[0,.001],[.004,.8],[.04,.94],[.14,1.02],[.32,1.07],[.5,1.07],[.7,1.03],[.86,1],[.96,.92],[.996,.78],[1,.001]];
export const sb=(w,h,d,kt=1,kb=1,n=2.7)=>lo(SBP.map(([t,r])=>{const k=(kb+(kt-kb)*t)*r;return [(t-.5)*h,w*.5*k,d*.5*(1+(k-1)*.8)]}),n,20);
const chestR=(tw,F)=>F?[[.0,.38,.3],[.1,.36,.28],[.2,.385,.3],[.32,.47,.34,.01],[.44,.56,.38,.012],[.54,.6,.36],[.62,.52,.3],[.68,.3,.22],[.71,.14,.13]].map(r=>[r[0],r[1]*tw,r[2]*tw,r[3]||0]):[[.0,.4,.3],[.1,.41,.3],[.2,.45,.32,.006],[.32,.54,.36,.012],[.44,.62,.39,.014],[.54,.64,.37],[.62,.55,.31],[.68,.32,.24],[.71,.14,.13]].map(r=>[r[0],r[1]*tw,r[2]*tw,r[3]||0]);
const shell=(rs,a,b,k,add0=0)=>{const q=rs.filter(r=>r[0]>=a&&r[0]<=b).map(r=>[r[0],r[1]*k+add0,r[2]*k+add0,r[3]||0]),f=q[0],l=q[q.length-1];return [[f[0]-.005,f[1]*.93,f[2]*.93,f[3]],...q,[l[0]+.012,l[1]*.9,l[2]*.9,l[3]]]};
/* ---------- weapons ---------- */
export function glowSprite(col,s){const sp=new TH.Sprite(new TH.SpriteMaterial({map:GLT,color:col,transparent:true,blending:TH.AdditiveBlending,depthWrite:false}));sp.scale.set(s,s,1);return sp}
const GLT=(()=>{const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d'),gr=g.createRadialGradient(32,32,0,32,32,32);gr.addColorStop(0,'rgba(255,255,255,1)');gr.addColorStop(.3,'rgba(255,255,255,.5)');gr.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=gr;g.fillRect(0,0,64,64);return new TH.CanvasTexture(c)})();
const edgeUp=g=>{g.rotateX(Math.PI/2);g.rotateZ(Math.PI/2);return g};
function weapon(B,kind,o={}){const glow=o.glow,pw=o.pw!=null?o.pw:2,k=Math.min(1,pw/6),bl=pm(o.blade||'steel','metal',{glow:glow,self:+(.2+.09*Math.round(pw)).toFixed(2)}),gd=pm(o.guard||'gold','metal'),gr=pm('dleather','leather'),pulse=[];
 const W=J(B.rH,0,-.07,0);let tip=[0,0,1],base=[0,0,.2];
 /* a soft halo; stronger weapons get a bigger, brighter one */
 const halo=(to,p,s,op)=>{const sp=glowSprite(glow||0x60c0ff,s);sp.material.opacity=Math.min(1,op);sp.position.set(...p);to.add(sp);pulse.push(sp);return sp};
 const gl=(p,s)=>{if(!glow||(KIT.lite&&!o.anc))return;halo(W,p,s*(.22+.13*pw),.28+.12*pw)};
 /* sparks circling the head of the very best ones */
 const motes=(to,z,r,dz)=>{if(!glow||KIT.lite||pw<4.5)return;const n=pw>=6?9:4;for(let i=0;i<n;i++)halo(to,[0,0,z],pw>=6?.17:.11,1).userData.orbit={a:i/n*6.283,sp:1.6+(i%3)*.5,r:r*(.8+(i%3)*.25),z:z+(i%2?.12:-.08),dz}};
 if(kind==='sword'){add(W,new TH.CylinderGeometry(.035,.035,.24,8),gr,0,0,0).rotation.x=Math.PI/2;add(W,RB(.09,.4,.08,.03),gd,0,0,.14);add(W,new TH.SphereGeometry(.06,8,6),gd,0,0,-.14);
  add(W,edgeUp(tp(.13,.9,.04,.7,1)),bl,0,0,.64);add(W,edgeUp(new TH.ConeGeometry(.065,.18,4)).scale(1,1,1),bl,0,0,1.17).scale.set(.35,1,1);tip=[0,0,1.2];gl([0,0,.7],.9)}
 if(kind==='great'){add(W,new TH.CylinderGeometry(.04,.04,.46,8),gr,0,0,-.08).rotation.x=Math.PI/2;add(W,RB(.12,.6,.1,.04),gd,0,0,.18);for(const x of [-1,1])add(W,new TH.SphereGeometry(.07,8,6),gd,0,x*.32,.18);
  add(W,edgeUp(tp(.24,1.35,.06,.65,1)),bl,0,0,.92);add(W,edgeUp(new TH.ConeGeometry(.09,.3,4)),bl,0,0,1.73).scale.set(.35,1,1);add(W,new TH.OctahedronGeometry(.07),pm(o.gem||'red','metal',{glow:o.glow||0xff3030}),0,0,.3);tip=[0,0,1.8];base=[0,0,.3];gl([0,0,1.0],1.4)}
 if(kind==='axe2'){add(W,new TH.CylinderGeometry(.045,.05,1.5,8),pm(o.wood||'wood','wood'),0,0,.35).rotation.x=Math.PI/2;
  for(const s of [1,-1]){const sh=new TH.Shape();sh.moveTo(0,.08);sh.quadraticCurveTo(.25,.2,.42,.38);sh.quadraticCurveTo(.5,0,.42,-.38);sh.quadraticCurveTo(.25,-.2,0,-.08);const g=new TH.ExtrudeGeometry(sh,{depth:.05,bevelEnabled:true,bevelSize:.015,bevelThickness:.015,bevelSegments:1});g.translate(0,0,-.025);g.rotateX(Math.PI/2);g.rotateZ(Math.PI/2);if(s<0)g.scale(1,-1,1);add(W,g,bl,0,s*.03,.95)}
  add(W,new TH.CylinderGeometry(.07,.07,.2,8),gd,0,0,.95).rotation.x=Math.PI/2;add(W,new TH.ConeGeometry(.05,.2,6),gd,0,0,1.15).rotation.x=Math.PI/2;tip=[0,.4,.95];base=[0,.05,.95];gl([0,0,.95],1.2)}
 if(kind==='hammer'){add(W,new TH.CylinderGeometry(.04,.04,1.0,8),pm(o.wood||'wood','wood'),0,0,.3).rotation.x=Math.PI/2;add(W,RB(.26,.44,.26,.05),pm(o.blade||'steel','metal',{glow}),0,0,.82);
  for(const s of [-1,1])add(W,RB(.3,.06,.3,.02),gd,0,s*.24,.82);add(W,new TH.SphereGeometry(.07,8,6),gd,0,0,-.2);tip=[0,.26,.82];base=[0,-.26,.82];gl([0,0,.82],1.1)}
 if(kind==='dagger'){add(W,new TH.CylinderGeometry(.032,.032,.18,8),gr,0,0,0).rotation.x=Math.PI/2;add(W,RB(.06,.24,.06,.02),gd,0,0,.1);add(W,edgeUp(tp(.09,.5,.03,.4,1)),bl,0,0,.37);tip=[0,0,.66];base=[0,0,.14];gl([0,0,.36],.55)}
 if(kind==='axe'){add(W,new TH.CylinderGeometry(.038,.044,.92,8),pm(o.wood||'wood','wood'),0,0,.24).rotation.x=Math.PI/2;const sh=new TH.Shape();sh.moveTo(0,.07);sh.quadraticCurveTo(.2,.14,.32,.28);sh.quadraticCurveTo(.4,0,.32,-.28);sh.quadraticCurveTo(.2,-.14,0,-.07);const g=new TH.ExtrudeGeometry(sh,{depth:.05,bevelEnabled:true,bevelSize:.012,bevelThickness:.012,bevelSegments:1});g.translate(0,0,-.025);g.rotateX(Math.PI/2);g.rotateZ(Math.PI/2);g.rotateZ(Math.PI);add(W,g,bl,0,-.03,.6);add(W,new TH.CylinderGeometry(.06,.06,.16,8),gd,0,0,.6).rotation.x=Math.PI/2;add(W,new TH.ConeGeometry(.04,.14,6),gd,0,.11,.6);tip=[0,-.34,.6];base=[0,-.05,.6];gl([0,-.15,.6],.8)}
 if(kind==='mace'){add(W,new TH.CylinderGeometry(.034,.04,.82,8),pm(o.wood||'wood','wood'),0,0,.2).rotation.x=Math.PI/2;add(W,new TH.IcosahedronGeometry(.13,0),bl,0,0,.68);for(let i=0;i<6;i++){const a=i/6*6.283,c=add(W,new TH.ConeGeometry(.04,.13,5),gd,Math.cos(a)*.15,Math.sin(a)*.15,.68);c.rotation.z=a-Math.PI/2}add(W,new TH.ConeGeometry(.04,.13,5),gd,0,0,.86).rotation.x=Math.PI/2;add(W,new TH.SphereGeometry(.055,8,6),gd,0,0,-.22);tip=[0,0,.86];base=[0,0,.45];gl([0,0,.68],.8)}
 if(kind==='spear'){add(W,new TH.CylinderGeometry(.033,.037,2.0,8),pm(o.wood||'wood','wood'),0,0,.25).rotation.x=Math.PI/2;add(W,new TH.CylinderGeometry(.055,.055,.14,8),gd,0,0,1.24).rotation.x=Math.PI/2;add(W,edgeUp(tp(.16,.34,.04,.9,.4)),bl,0,0,1.47);add(W,edgeUp(new TH.ConeGeometry(.083,.26,4)),bl,0,0,1.76).scale.set(.35,1,1);tip=[0,0,1.88];base=[0,0,1.2];gl([0,0,1.55],.9)}
 if(kind==='staff'){add(W,new TH.CylinderGeometry(.034,.044,2.25,10),pm(o.wood||'wood','wood'),0,0,.0).rotation.x=Math.PI/2;const hd=J(W,0,0,1.15);
  for(let i=0;i<4;i++){const a=i/4*6.28,c=add(hd,new TH.ConeGeometry(.04,.28,5),gd,Math.cos(a)*.08,Math.sin(a)*.08,.08);c.rotation.set(Math.PI/2-Math.sin(a)*.5,0,0);c.rotation.y=Math.cos(a)*.5}
  const orb=add(hd,new TH.IcosahedronGeometry(.075+.014*Math.min(6,pw),1),new TH.MeshBasicMaterial({color:glow||0x60c0ff}),0,0,.16);pulse.push(orb);if(!KIT.lite||o.anc){halo(hd,[0,0,.16],.3+.19*pw,.35+.11*pw);if(pw>=3)halo(hd,[0,0,.16],.14+.04*pw,.85);if(pw>=5)halo(hd,[0,0,.16],.28*pw-.55,.24)}motes(hd,.16,.34,.1);if(o.anc)hd.scale.setScalar(1.3);tip=[0,0,1.33];base=[0,0,1.1]}
 if(kind==='bow'){const bw=J(B.lH,0,-.07,0),Rb=.82,arc=Math.PI*.6,ch=Rb*Math.sin(arc/2),sy=Rb*(1-Math.cos(arc/2));const g=new TH.TorusGeometry(Rb,.035,6,24,arc);g.rotateZ(-Math.PI/2-arc/2);g.rotateY(Math.PI/2);g.translate(0,Rb,0);const a=new TH.Mesh(g,pm(o.wood||'wood','wood'));a.castShadow=true;bw.add(a);
  for(const s2 of [-1,1]){const c=add(bw,new TH.ConeGeometry(.04,.2,5),gd,0,sy,s2*ch);c.rotation.x=s2*Math.PI/2}const sg=new TH.BufferGeometry();sg.setAttribute('position',new TH.Float32BufferAttribute([0,sy,ch,0,sy,0,0,sy,-ch],3));const sl=new TH.Line(sg,new TH.LineBasicMaterial({color:0xf4f0e0}));sl.frustumCulled=false;bw.add(sl);const ar=J(bw,0,sy,0);ar.userData.noMerge=1;add(ar,new TH.CylinderGeometry(.012,.012,.78,5),pm(o.wood||'wood','wood'),0,-.39,0);add(ar,new TH.ConeGeometry(.03,.1,5),pm('steel','metal'),0,-.82,0).rotation.x=Math.PI;for(const q of [0,1])add(ar,new TH.BoxGeometry(.004,.1,.05),pm('red','cloth'),0,-.07,0).rotation.y=q*Math.PI/2;ar.visible=false;B.str={g:sg,sy,ar};
  add(bw,new TH.CylinderGeometry(.045,.045,.18,8),gr,0,0,0).rotation.x=Math.PI/2;if(glow){const sp=glowSprite(glow,.5);bw.add(sp);pulse.push(sp)}B.bow=bw;tip=[0,0,.5];base=[0,0,.1]}
 if(kind==='daggers'){for(const H of [B.rH,B.lH]){const w2=H===B.rH?W:J(H,0,-.07,0);add(w2,new TH.CylinderGeometry(.03,.03,.16,8),gr,0,0,0).rotation.x=Math.PI/2;add(w2,RB(.05,.2,.06,.02),gd,0,0,.09);add(w2,edgeUp(tp(.08,.46,.03,.4,1)),bl,0,0,.34);if(glow){const sp=glowSprite(glow,.5);sp.position.set(0,0,.35);w2.add(sp);pulse.push(sp)}}tip=[0,0,.58]}
 if(o.shield){const sh=J(B.lL,-.0,-.18,0);const g=lathe([[.001,.06],[.3,.04],[.36,0],[.34,-.02],[.001,-.01]],16);const m=add(sh,g,pm(o.shield,'metal'),0,0,0);m.rotation.z=Math.PI/2;m.rotation.y=0;m.position.x=.08;
  const boss=add(sh,new TH.SphereGeometry(.09,10,8),gd,.14,0,0);const rim2=add(sh,new TH.TorusGeometry(.35,.03,6,24),gd,.07,0,0);rim2.rotation.y=Math.PI/2;if(o.emblem){const e=add(sh,new TH.OctahedronGeometry(.12),pm(o.emblem,'metal',{glow:glow}),.13,.12,0);e.scale.set(.4,1,.6)}}
  /* rare blades: light runs the whole length, then a wide aura and sparks */
 if(kind!=='staff'&&kind!=='bow'&&glow&&!KIT.lite||o.anc&&kind!=='staff'){const at=t=>[0,0,base[2]+(tip[2]-base[2])*t],hy=kind==='axe2'?.22:0;
  if(pw>=3)for(const t of [.35,.7,1])halo(W,at(t),.16+.06*pw,.2+.08*pw);
  if(pw>=5){halo(W,at(.6),.3*pw-.6,.26);if(hy)for(const s of [-1,1])halo(W,[0,s*hy,.95],.55,.85)}
  motes(W,at(.7)[2],hy?.5:.24,.22)}
 /* the ancient weapons are oversized */
 if(o.anc){if(kind==='staff')W.scale.set(1.45,1.45,1.12);else W.scale.set(1.6,1.6,kind==='spear'?1.25:1.5)}
 B.w=W;B.tip=tip;B.base=base;B.pulse=pulse;B.wk=kind;return W}
/* ---------- hero builder ---------- */
/* ---------- hero builder ---------- */
const RACE={human:{hipY:.86,torY:.04,headY:.76,shX:.38,shY:.62,uaL:.3,laL:.28,hipX:.13,thL:.4,shL:.38,tw:.62,hs:.215},
 humanF:{hipY:.86,torY:.04,headY:.74,shX:.32,shY:.6,uaL:.28,laL:.27,hipX:.12,thL:.42,shL:.4,tw:.5,hs:.21},
 orc:{hipY:.84,torY:.04,headY:.66,shX:.48,shY:.6,uaL:.34,laL:.32,hipX:.15,thL:.38,shL:.36,tw:.78,hs:.215},
 elf:{hipY:.94,torY:.04,headY:.76,shX:.32,shY:.62,uaL:.31,laL:.3,hipX:.12,thL:.45,shL:.43,tw:.52,hs:.205},
 dwarf:{hipY:.5,torY:.03,headY:.7,shX:.4,shY:.58,uaL:.25,laL:.23,hipX:.14,thL:.23,shL:.22,tw:.7,hs:.22}};
const hsN=o=>o.hs;
/* a skeleton: nothing but bones, on the same joints as everybody else */
function skeleton(B,cfg,o){const bn=pm(cfg.skinC,'cloth'),dk=basic(0x0c0808),hs=o.hs,tw=o.tw,s8=KIT.lite?6:9,kn=(p,r,x,y,z,a=1,b=1,c=1)=>{add(p,new TH.SphereGeometry(r,s8,s8-2),bn,x,y,z).scale.set(a,b,c)},A=new TH.Vector3(),D=new TH.Vector3(),UP=new TH.Vector3(0,1,0);
 const bone=(p,a,b,r,r2=r)=>{A.set(...a);D.set(...b).sub(A);const L=D.length(),m=add(p,new TH.CylinderGeometry(r2,r,L,KIT.lite?5:7),bn,(a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2);m.quaternion.setFromUnitVectors(UP,D.normalize());return m};
 /* skull */
 const H=B.head;kn(H,hs,0,hs*1.22,-hs*.08,.98,.98,1.12);kn(H,hs*.62,0,hs*.78,hs*.34,1.05,.72,.8);for(const x of [-1,1]){add(H,new TH.SphereGeometry(hs*.29,10,8),dk,x*hs*.38,hs*1.08,hs*.74).scale.set(1,1.08,.62);kn(H,hs*.16,x*hs*.72,hs*.82,hs*.48,1.3,.6,1.2);kn(H,hs*.2,x*hs*.36,hs*1.42,hs*.8,1.5,.4,.6);
  add(H,new TH.SphereGeometry(hs*.1,8,6),basic(cfg.eyeC||0xff5020),x*hs*.38,hs*1.08,hs*.9);if(!KIT.lite){const g=glowSprite(cfg.eyeC||0xff5020,hs*1.0);g.position.set(x*hs*.38,hs*1.08,hs*1.0);H.add(g)}}
 add(H,new TH.ConeGeometry(hs*.13,hs*.26,3),dk,0,hs*.8,hs*.85);add(H,RB(hs*.8,hs*.16,hs*.3,.01),dk,0,hs*.5,hs*.62);const jaw=J(H,0,hs*.5,0);for(const x of [-1,1])bone(jaw,[x*hs*.62,hs*.18,hs*.02],[x*hs*.42,-hs*.22,hs*.55],hs*.1);add(jaw,RB(hs*.95,hs*.24,hs*.28,.02),bn,0,-hs*.24,hs*.62);
 for(let i=-3;i<=3;i++){add(H,new TH.BoxGeometry(hs*.1,hs*.17,hs*.08),bn,i*hs*.125,hs*.56,hs*(.83-Math.abs(i)*.035));add(jaw,new TH.BoxGeometry(hs*.1,hs*.14,hs*.08),bn,i*hs*.125,-hs*.08,hs*(.76-Math.abs(i)*.035))}
 /* spine, ribs, collar and shoulder blades */
 const T=B.tor;for(let i=0;i<9;i++){const y=.02+i*.083,z=-.07-.045*Math.sin(i/8*3.1);kn(T,.043,0,y,z,1.15,.72,1);if(!KIT.lite)add(T,new TH.ConeGeometry(.02,.08,4),bn,0,y,z-.055).rotation.x=-2}
 for(let i=0;i<5;i++){const y=.29+i*.078,r=tw*[.3,.345,.36,.335,.26][i];for(const x of [-1,1]){const g=new TH.TorusGeometry(r,.019,5,KIT.lite?8:14,2.65);const q=add(T,g,bn,0,y,.015);q.rotation.set(Math.PI/2+.2,0,x>0?-1.4:Math.PI+1.4-2.65);q.scale.set(1,.68,1)}}
 bone(T,[0,.33,tw*.255],[0,.62,tw*.2],.034,.04);for(const x of [-1,1]){bone(T,[x*.03,.64,tw*.17],[x*o.shX,o.shY+.015,0],.024);const b=add(T,new TH.ConeGeometry(.1,.24,3),bn,x*tw*.24,.5,-tw*.26);b.scale.z=.25;b.rotation.set(Math.PI-.1,0,0)}
 /* pelvis */
 const P=B.hips;kn(P,.07,0,.0,-.05,1,1.1,.8);for(const x of [-1,1]){const w=add(P,new TH.TorusGeometry(.085,.032,6,s8+2),bn,x*.095,.03,-.005);w.rotation.set(.35,x*.75,0);w.scale.set(1,1.15,1);bone(P,[x*.06,-.05,.05],[0,-.075,.07],.024)}
 /* limbs: shafts with knobbly ends, two bones below elbow and knee */
 for(const s of ['r','l']){const sx=s==='r'?-1:1,U=B[s+'U'],L=B[s+'L'],h=B[s+'H'],Th=B[s+'T'],Kn=B[s+'K'],Ft=B[s+'F'];B[s+'P']=J(T,sx*o.shX,o.shY,0);
  kn(U,.062,0,0,0);bone(U,[0,-.02,0],[0,-o.uaL+.02,0],.03,.026);for(const q of [-1,1])kn(L,.036,q*.024,0,0);bone(L,[-.02,-.01,0],[-.024,-o.laL+.01,0],.019);bone(L,[.022,-.01,0],[.024,-o.laL+.01,0],.016);kn(L,.036,0,-o.laL,0,1.2,.7,.8);
  add(h,RB(.085,.07,.045,.015),bn,0,-.045,0);for(let q=0;q<4;q++){bone(h,[-sx*.03,-.07,(q-1.5)*.03],[-sx*.055,-.115,(q-1.5)*.033],.011);bone(h,[-sx*.055,-.115,(q-1.5)*.033],[-sx*.015,-.14,(q-1.5)*.03],.01)}bone(h,[-sx*.02,-.03,.03],[-sx*.06,-.07,.06],.012);
  kn(Th,.062,0,0,0);bone(Th,[0,0,0],[0,-o.thL+.02,0],.036,.03);for(const q of [-1,1])kn(Kn,.046,q*.03,.01,0);kn(Kn,.036,0,.01,.05);bone(Kn,[0,-.01,.01],[0,-o.shL+.01,0],.028,.024);bone(Kn,[sx*.045,-.03,-.01],[sx*.035,-o.shL+.01,-.005],.013);kn(Kn,.04,0,-o.shL,0);
  kn(Ft,.042,0,-.06,-.05,1,.9,1.2);for(let q=0;q<4;q++){bone(Ft,[(q-1.5)*.016,-.045,0],[(q-1.5)*.03,-.085,.13],.014);kn(Ft,.017,(q-1.5)*.032,-.09,.17,1,.8,1.8)}}
 /* what is left of its gear */
 const rag=pm(cfg.chest[0],'cloth',{side:TH.DoubleSide});add(P,lathe([[.17,-.03],[.185,.0],[.18,.05],[.165,.06]],12),pm('dleather','leather'),0,.03,0).scale.z=.75;for(let i=0;i<7;i++){const a=i*.9;add(P,new TH.ConeGeometry(.055,.26+(i%3)*.07,3),rag,Math.sin(a)*.165,-.13,Math.cos(a)*.12).rotation.x=Math.PI}
 if(cfg.plate){const im=pm(['#6a5a50','#241a16','#b0988a','rust'],'metal');for(const x of [-1,1]){const U=B[(x<0?'r':'l')+'P'],q=add(U,pauldronG(.18),im,x*.03,.04,0);q.scale.set(1.15,.8,1.05);q.rotation.z=x*.25;spikes(U,im,3,.17,.19,x*.04,.07,0,x);add(B[(x<0?'r':'l')+'L'],sb(.13,.2,.13,1.1,.95),im,0,-.15,0);add(B[(x<0?'r':'l')+'K'],sb(.14,.24,.14,1.05,.86),im,0,-.2,.01)}
  add(H,new TH.SphereGeometry(hs*1.2,16,10,0,6.284,0,1.35),im,0,hs*1.24,-hs*.06);add(H,new TH.TorusGeometry(hs*1.17,hs*.1,6,18),im,0,hs*1.46,-hs*.06).rotation.x=Math.PI/2;for(const x of [-1,1]){add(H,new TH.ConeGeometry(hs*.24,hs*1.2,7),bn,x*hs*1.25,hs*2.0,-hs*.05).rotation.z=-x*.5}}
 if(cfg.weapon==='bow'){const q=J(T,.08,.42,-.2);q.rotation.z=-.45;add(q,new TH.CylinderGeometry(.065,.055,.42,8),pm('dleather','leather'));for(let i=0;i<4;i++){add(q,new TH.CylinderGeometry(.008,.008,.3,4),pm('wood','wood'),(i-1.5)*.025,.28,(i%2)*.03);add(q,new TH.BoxGeometry(.004,.08,.04),pm('red','cloth'),(i-1.5)*.025,.4,(i%2)*.03)}}
 if(cfg.horns)for(const x of [-1,1])add(H,new TH.ConeGeometry(hs*.26,hs*1.3,7),dk,x*hs*.8,hs*2.2,0).rotation.z=-x*.6;
 if(cfg.cape)B.capeC=[cfg.cape,'gold',tw,o];
 B.fc={m:{},t:[]};weapon(B,cfg.weapon,cfg.wopt||{});B.moves=cfg.moves||'melee';B.cfg=cfg;B.shield=false;B.angry=true;return B}
export function hero(cfg){const R0=RACE[cfg.race],B=rigBase(R0),o=R0,F=cfg.race==='humanF';if(cfg.bones)return skeleton(B,cfg,o);
 const skin=skinM(cfg.skinC||SK[cfg.skin||'human']),ch=pm(...(cfg.chest||['white','cloth'])),tr=pm(cfg.trim||'gold','metal'),pa=pm(...(cfg.pants||['dleather','leather'])),bo=pm(...(cfg.boots||['dleather','leather']));
 const tw=o.tw,armM=cfg.arms?pm(...cfg.arms):ch;
 /* torso: V-shaped chest, belly, belt */
 const CR=chestR(tw,F),bust=F?(x,y,z)=>z>0?.075*Math.exp(-(((Math.abs(x)-tw*.23)/.085)**2+((y-.41)/.085)**2)):0:(x,y,z)=>z>0?.03*Math.exp(-(((Math.abs(x)-tw*.24)/.12)**2+((y-.46)/.09)**2)):0;
 add(B.tor,lo(CR,2.7,32,bust),ch,0,0,0);add(B.tor,new TH.CylinderGeometry(hsN(R0)*.46,hsN(R0)*.6,.2,14),skin,0,.74,0);
 if(cfg.plate){const p=pm(cfg.plate,'metal',{glow:cfg.pglow});const bb=(x,y,z)=>z>0?bust(x,y,z)*1.05+.03*Math.exp(-((x/.05)**2)):0;add(B.tor,lo(shell(CR,.2,.62,1.05,.014),2.7,32,bb),p,0,0,0);add(B.tor,lo(shell(CR.map(r=>[r[0]*.5+.09,...r.slice(1)]),.09,.2,.98,.01),2.7,28),p,0,0,0);
  const zf=tw*.43+(F?.05:.045);add(B.tor,RB(.13,.13,.05,.02),tr,0,.45,zf).rotation.z=Math.PI/4;add(B.tor,new TH.OctahedronGeometry(.045),basic(cfg.pglow||(cfg.wopt&&cfg.wopt.glow)||0xffe080),0,.45,zf+.03);
  add(B.tor,lathe([[tw*.3,.0],[tw*.33,.05],[tw*.27,.11],[tw*.24,.1],[tw*.29,.04],[tw*.27,0]],20),tr,0,.655,0);
  add(B.tor,lo([[.2,tw*.46,tw*.335],[.215,tw*.49,tw*.36],[.235,tw*.49,tw*.36],[.25,tw*.47,tw*.345]],2.7,28),tr,0,-.005,.006)}
 if(cfg.robe){const rm=pm(cfg.robe[0],cfg.robe[1],{side:TH.DoubleSide});const Rr=[];for(let i=0;i<=9;i++){const t=i/9;Rr.push([.1-t*(o.hipY+.02),.19+t*.2,.15+t*.21])}Rr.reverse();const rb=add(B.hips,lo(Rr,2.1,28),rm);const tb=add(B.hips,lo([[-.05,.402,.372],[-.02,.412,.382],[.03,.405,.375],[.06,.39,.36]],2.1,28),tr,0,.1-o.hipY,0);rb.frustumCulled=tb.frustumCulled=false;rb.userData.dyn=tb.userData.dyn=1;B.robe=[rb,tb].map(m=>({m,g:m.geometry,y0:m.position.y,base:m.geometry.attributes.position.array.slice()}))}
 if(cfg.tabard){B.tab=[1,-1].map(q=>{const g=J(B.hips,0,.1,q*tw*.33);add(g,sb(tw*.44,.52,.035,.9,1.12,5),pm(cfg.tabard),0,-.24,0);add(g,sb(tw*.5,.05,.045,1,1,5),tr,0,-.49,0);return g})}
 add(B.tor,lo([[.0,tw*.41,tw*.31],[.012,tw*.45,tw*.345],[.09,tw*.45,tw*.345],[.102,tw*.41,tw*.31]],2.7,28),pm('dleather','leather'));add(B.tor,RB(.14,.12,.05,.025),tr,0,.05,tw*.35);add(B.tor,RB(.12,.13,.09,.035),pm('leather','leather'),-tw*.36,-.01,tw*.22).rotation.y=-.6;
 add(B.hips,sb(tw*(F?.94:.86),.3,tw*.62,.9,1.02),pa,0,-.03,0);
 if(cfg.tassets){for(const x of [-1,0,1]){if(cfg.tabard&&!x)continue;const g=J(B.hips,x*.155,.05,tw*.31);(B.tas=B.tas||[]).push(g);g.userData.s=x;add(g,sb(.17,.27,.05,1,.82,4),pm(cfg.tassets,'metal'),0,-.13,0);add(g,sb(.18,.035,.06,1,1,4),tr,0,-.25,0)}for(const x of [-1,1]){const t=add(B.hips,sb(.055,.28,.24,1,.85,4),pm(cfg.tassets,'metal'),x*tw*.47,-.1,0);t.rotation.z=x*.16}}
 if(cfg.fur)add(B.tor,new TH.TorusGeometry(tw*.38,.09,8,16),pm(cfg.fur,'fur'),0,.68,0).rotation.x=Math.PI/2;
 /* head + face */
 const hs=o.hs,hd=add(B.head,new TH.SphereGeometry(hs,20,16),skin,0,hs*1.02,0);hd.scale.set(cfg.race==='orc'?1.1:1,1.05,1);
 if(cfg.race==='orc'||cfg.race==='dwarf')add(B.head,new TH.SphereGeometry(hs*.62,12,10),skin,0,hs*.5,hs*.35).scale.set(cfg.race==='orc'?1.35:1,.8,.9);
 const fcT=['','blink','yell'].map(m=>pFace(cfg.face||{},m)),ft=fcT[0],fc=new TH.Mesh(new TH.SphereGeometry(hs*1.012,24,18,Math.PI*.22,Math.PI*.56,Math.PI*.22,Math.PI*.5),new TH.MeshBasicMaterial({map:ft,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2}));fc.position.y=hs*.97;fc.scale.copy(hd.scale);fc.userData.dyn=1;B.head.add(fc);B.fc={m:fc.material,t:fcT};
 if(!cfg.skull&&!cfg.lizard)add(B.head,new TH.ConeGeometry(hs*.13,hs*.4,6),skin,0,hs*.95,hs*1.0).rotation.x=Math.PI/2.2;
 for(const x of [-1,1]){if(cfg.race==='elf'){const e=add(B.head,new TH.ConeGeometry(hs*.18,hs*1.3,5),skin,x*hs*1.05,hs*1.2,-hs*.1);e.rotation.set(-.3,0,-x*1.0)}else add(B.head,new TH.SphereGeometry(hs*.2,8,6),skin,x*hs*.98,hs*1.0,0).scale.set(.5,1,.7);
  if(cfg.race==='orc'){const t=add(B.head,new TH.ConeGeometry(hs*.1,hs*.45,6),pm('white','cloth'),x*hs*.42,hs*.5,hs*.62);t.rotation.set(.3,0,x*.3)}}
 const hm=cfg.hair?pm(cfg.hair,'hair'):null,H=cfg.hstyle||'short';
 const under=cfg.helm&&cfg.helm!=='circlet';
 if(hm&&(!under||H==='long'||H==='braid'||H==='pony')){if(!under&&H!=='mohawk'&&H!=='bald')add(B.head,new TH.SphereGeometry(hs*1.1,18,12,0,Math.PI*2,0,1.45),hm,0,hs*1.1,-hs*.06).scale.set(1,1,1.05);
  if(H==='long'||H==='braid'){add(B.head,RB(hs*2.1,hs*2.6,hs*.6,.08),hm,0,hs*.1,-hs*.78);for(const x of [-1,1])add(B.head,RB(hs*.5,hs*2.2,hs*.8,.08),hm,x*hs*.92,hs*.25,-hs*.2)}
  if(H==='braid'){for(let i=0;i<6;i++)add(B.head,new TH.SphereGeometry(hs*(.34-i*.03),10,8),hm,0,-hs*(.6+i*.42),-hs*1.05-i*.02)}
  if(H==='mohawk'){for(let i=0;i<6;i++){const c=add(B.head,new TH.ConeGeometry(hs*.22,hs*.9,6),hm,0,hs*(1.85-Math.abs(i-2.5)*.08),hs*(.7-i*.32));c.rotation.x=-.4-i*.12}}
  if(H==='spiky'){for(let i=0;i<9;i++){const a=(i/8-.5)*2.6,c=add(B.head,new TH.ConeGeometry(hs*.24,hs*.9,6),hm,Math.sin(a)*hs*.8,hs*1.75-Math.abs(a)*.03,Math.cos(a)*hs*.3-hs*.35);c.rotation.set(-.8+Math.abs(a)*.2,0,-a*.6)}}
  if(H==='bun'){add(B.head,new TH.SphereGeometry(hs*.48,14,10),hm,0,hs*1.75,-hs*.95)}
  if(H==='bob'){add(B.head,lo([[-.02,.001,.001],[0,.95,.8],[.5,1.22,1.0],[1.2,1.2,1.0],[1.7,.8,.7],[1.85,.001,.001]].map(r=>[r[0]*hs,r[1]*hs,r[2]*hs*.72]),2.2,22),hm,0,hs*.2,-hs*.45)}
  if(H==='pony'){add(B.head,new TH.CapsuleGeometry(hs*.3,hs*1.6,6,10),hm,0,hs*.6,-hs*1.15).rotation.x=.35}}
 if(cfg.beard){const bm=pm(cfg.beard,'hair');add(B.head,new TH.SphereGeometry(hs*.75,12,10),bm,0,hs*.32,hs*.42).scale.set(1.2,1.1,.85);if(cfg.race==='dwarf'){for(const x of [-1,1])for(let i=0;i<4;i++)add(B.head,new TH.SphereGeometry(hs*(.2-i*.02),8,6),bm,x*hs*.35,-hs*(.35+i*.3),hs*.62)}
  add(B.head,RB(hs*1.0,hs*.22,hs*.3,.05),bm,0,hs*.68,hs*.82)}
 /* helmets */
 if(cfg.helm){const hm2=pm(cfg.helmC||'steel','metal',{glow:cfg.pglow});
  if(cfg.helm==='horned'){add(B.head,new TH.SphereGeometry(hs*1.15,16,12,0,Math.PI*2,0,1.6),hm2,0,hs*1.12,0);add(B.head,new TH.TorusGeometry(hs*1.13,hs*.12,6,18),tr,0,hs*1.08,0).rotation.x=Math.PI/2;for(const x of [-1,1]){let p=B.head;for(let i=0;i<5;i++){const c=add(B.head,new TH.ConeGeometry(hs*(.28-i*.05),hs*.5,8),pm('white','cloth'),x*hs*(1.1+i*.22),hs*(1.3+i*.22+i*i*.03),0);c.rotation.z=-x*(1.0-i*.25)}}add(B.head,RB(hs*.18,hs*.6,hs*.1,.02),hm2,0,hs*.82,hs*1.12)}
  if(cfg.helm==='full'){add(B.head,lo([[-.1,.001,.001],[-.08,.86,.9],[.1,1.06,1.12],[.6,1.13,1.19],[1.3,1.16,1.18],[1.8,1.03,1.04],[2.12,.72,.74],[2.28,.001,.001]].map(r=>[r[0]*hs,r[1]*hs,r[2]*hs]),2.3,28),hm2,0,0,0);add(B.head,sb(hs*1.75,hs*.36,hs*.2,1,1,3.5),tr,0,hs*1.1,hs*1.08);add(B.head,new TH.BoxGeometry(hs*1.45,hs*.16,hs*.08),basic(0x101014),0,hs*1.1,hs*1.19);if(cfg.eyeGlow)for(const x of [-1,1])add(B.head,new TH.BoxGeometry(hs*.34,hs*.09,hs*.03),basic(cfg.eyeGlow),x*hs*.36,hs*1.1,hs*1.235);add(B.head,sb(hs*.16,hs*.9,hs*.14,1,.8),tr,0,hs*.6,hs*1.16);for(const x of [-1,1])for(let i=0;i<3;i++)add(B.head,new TH.BoxGeometry(hs*.07,hs*.34,hs*.04),basic(0x101014),x*hs*(.3+i*.2),hs*.55,hs*(1.19-i*.07));add(B.head,RB(hs*.2,hs*1.3,hs*2.3,.02),tr,0,hs*1.95,0);
   if(cfg.plume){let p=J(B.head,0,hs*2.2,-hs*.2);for(let i=0;i<6;i++){const s=add(p,RB(hs*.3,hs*.4,hs*.5,.04),pm(cfg.plume,'fur'),0,-i*hs*.15,-i*hs*.38);s.rotation.x=.3+i*.18}}}
  if(cfg.helm==='cap'){add(B.head,new TH.SphereGeometry(hs*1.14,20,12,0,Math.PI*2,0,1.45),hm2,0,hs*1.14,-hs*.03).scale.set(1,1,1.04);add(B.head,new TH.TorusGeometry(hs*1.13,hs*.09,8,24),pm('dleather','leather'),0,hs*1.28,-hs*.03).rotation.x=Math.PI/2-.08;add(B.head,new TH.SphereGeometry(hs*.14,8,6),tr,0,hs*2.28,-hs*.05)}
  if(cfg.helm==='open'){add(B.head,new TH.SphereGeometry(hs*1.17,22,14,0,Math.PI*2,0,1.5),hm2,0,hs*1.15,-hs*.02).scale.set(1,1.06,1.05);add(B.head,new TH.TorusGeometry(hs*1.16,hs*.1,8,24),tr,0,hs*1.24,-hs*.02).rotation.x=Math.PI/2-.06;add(B.head,sb(hs*.2,hs*.62,hs*.14,1,.8),hm2,0,hs*1.02,hs*1.17);add(B.head,sb(hs*.16,hs*.16,hs*1.9,1,1),tr,0,hs*2.34,-hs*.04);
   add(B.head,new TH.SphereGeometry(hs*1.2,20,8,Math.PI*1.08,Math.PI*.84,1.35,.75),pm(cfg.helmC||'steel','metal',{side:TH.DoubleSide,glow:cfg.pglow}),0,hs*1.12,-hs*.02)}
  if(cfg.helm==='hood'){const hd2=add(B.head,new TH.SphereGeometry(hs*1.26,28,16,Math.PI/2+.72,Math.PI*2-1.44,0,2.25),pm(cfg.helmC||'black','cloth',{side:TH.DoubleSide}),0,hs*1.02,-hs*.06);hd2.scale.set(1,1.06,1.08);add(B.head,new TH.SphereGeometry(hs*1.3,24,8,Math.PI/2-1.5,3.0,.0,.8),hd2.material,0,hs*1.04,-hs*.02).scale.set(1,1.04,1.1);add(B.tor,lathe([[tw*.2,.12],[tw*.34,.06],[tw*.46,-.02],[tw*.44,-.04],[tw*.3,.0]],22),hd2.material,0,.68,0);
   if(cfg.mask)add(B.head,new TH.SphereGeometry(hs*1.07,20,10,0,Math.PI*2,Math.PI*.54,Math.PI*.4),pm(cfg.mask,'cloth'),0,hs*1.0,0)}
  if(cfg.helm==='circlet'){add(B.head,new TH.TorusGeometry(hs*1.02,hs*.06,6,20),tr,0,hs*1.45,0).rotation.x=Math.PI/2-.15;add(B.head,new TH.OctahedronGeometry(hs*.16),basic(cfg.pglow||0x60c0ff),0,hs*1.5,hs*1.02)}
  if(cfg.helm==='hornedhelm2'){add(B.head,RB(hs*2.2,hs*1.6,hs*2.2,hs*.45),hm2,0,hs*1.4,0);for(const x of [-1,1]){const c=add(B.head,new TH.ConeGeometry(hs*.25,hs*1.4,8),pm('dgold','metal'),x*hs*1.2,hs*2.0,0);c.rotation.z=-x*.6}}}
 /* townsfolk bits */
 if(cfg.hat==='straw'){const m=pm(['#d8b45a','#8a6a22','#f6dc90'],'cloth',{side:TH.DoubleSide});add(B.head,new TH.CylinderGeometry(hs*1.9,hs*2.0,hs*.12,sg(20)),m,0,hs*1.72,0);add(B.head,new TH.CylinderGeometry(hs*.82,hs*1.04,hs*.75,sg(16)),m,0,hs*2.08,0);add(B.head,new TH.CylinderGeometry(hs*1.06,hs*1.07,hs*.18,sg(16)),pm('dleather','leather'),0,hs*1.84,0)}
 if(cfg.hat==='wizard'){const m=pm(cfg.hatC||'blue','cloth',{side:TH.DoubleSide});add(B.head,new TH.CylinderGeometry(hs*1.75,hs*1.85,hs*.1,sg(20)),m,0,hs*1.74,-hs*.05);add(B.head,new TH.ConeGeometry(hs*1.06,hs*2.1,sg(16)),m,0,hs*2.78,-hs*.12).rotation.x=-.16;add(B.head,new TH.TorusGeometry(hs*1.0,hs*.09,6,sg(20)),pm('gold','metal'),0,hs*1.88,-hs*.06).rotation.x=Math.PI/2}
 /* monster bits */
 if(cfg.skull){const dk=basic(0x14100e);for(const x of [-1,1])add(B.head,new TH.SphereGeometry(hs*.25,8,6),dk,x*hs*.37,hs*1.08,hs*.82).scale.set(1,1,.6);add(B.head,new TH.ConeGeometry(hs*.12,hs*.22,3),dk,0,hs*.74,hs*.99);for(let i=-2;i<=2;i++)add(B.head,new TH.BoxGeometry(hs*.1,hs*.2,hs*.1),skin,i*hs*.14,hs*.4,hs*.86);
  if(!cfg.plate&&!cfg.robe){for(let i=0;i<4;i++){const r=add(B.tor,new TH.TorusGeometry(tw*(.34+i*.035),.022,5,sg(20)),skin,0,.18+i*.11,.02);r.rotation.x=Math.PI/2;r.scale.y=.82}add(B.tor,RB(.06,.45,.05,.02),skin,0,.35,tw*.42)}}
 if(cfg.lizard){const sn=add(B.head,new TH.SphereGeometry(hs*.55,10,8),skin,0,hs*.68,hs*1.05);sn.scale.set(.95,.62,1.5);for(const x of [-1,1])add(B.head,new TH.SphereGeometry(hs*.07,6,5),basic(0x102010),x*hs*.22,hs*.86,hs*1.72);for(let i=0;i<4;i++)add(B.head,new TH.ConeGeometry(hs*.16,hs*.55,4),pm('red','leather'),0,hs*(2.05-i*.28),-hs*(.15+i*.4)).rotation.x=-.3-i*.35}
 if(cfg.horns)for(const x of [-1,1]){const m=pm(['#4a3028','#160c08','#a08070'],'leather');add(B.head,new TH.ConeGeometry(hs*.24,hs*.9,6),m,x*hs*.72,hs*1.95,0).rotation.z=-x*.55;add(B.head,new TH.ConeGeometry(hs*.12,hs*.55,6),m,x*hs*1.02,hs*2.45,hs*.08).rotation.set(.25,0,-x*.1)}
 if(cfg.crown){const m=pm('gold','metal');add(B.head,new TH.CylinderGeometry(hs*.82,hs*.76,hs*.3,sg(14),1,true),m,0,hs*1.9,0);for(let i=0;i<6;i++){const a=i*1.047;add(B.head,new TH.ConeGeometry(hs*.13,hs*.5,4),m,Math.sin(a)*hs*.8,hs*2.25,Math.cos(a)*hs*.8)}}
 if(cfg.claws)for(const s of ['r','l'])for(let i=-1;i<=1;i++)add(B[s+'H'],new TH.ConeGeometry(.022,.17,4),pm('white','cloth'),i*.04,-.14,.05).rotation.x=Math.PI-.35;
 if(cfg.wraps||cfg.torn){const m=pm(cfg.wraps?['#e0d4b0','#8a7a54','#fff6dc']:['#3a3a34','#14140e','#6a6a58'],'cloth');const ring=(p,r,y,tz,sq)=>{const q=add(p,new TH.TorusGeometry(r,cfg.wraps?.022:.016,5,sg(16)),m,0,y,0);q.rotation.set(Math.PI/2+tz,tz*.5,0);q.scale.y=sq||1};
  if(cfg.wraps){for(let i=0;i<4;i++)ring(B.tor,tw*(.36+i*.045),.14+i*.13,(i%2?.2:-.16),.74);for(const s of ['r','l']){ring(B[s+'L'],.1,-.1,.3);ring(B[s+'U'],.11,-.14,-.3);ring(B[s+'T'],.13,-.2,.3);ring(B[s+'K'],.11,-.16,-.3)}ring(B.head,hs*1.04,hs*1.35,.25);ring(B.head,hs*1.02,hs*.62,-.2)}
  else for(let i=0;i<7;i++){const a=i*.9;add(B.hips,new TH.ConeGeometry(.07,.3,3),m,Math.sin(a)*tw*.36,-.14,Math.cos(a)*.2).rotation.x=Math.PI}}
 if(cfg.tail){let p=J(B.hips,0,0,-.2);p.rotation.x=.9;for(let i=0;i<5;i++){add(p,new TH.CylinderGeometry(.075-i*.012,.09-i*.012,.2,8),skin,0,-.09,0);p=J(p,0,-.18,0);p.rotation.x=.18}add(p,new TH.ConeGeometry(.05,.14,5),skin,0,-.06,0).rotation.x=Math.PI}
 if(cfg.wings){const m=pm(cfg.wings,'leather',{side:TH.DoubleSide});B.wings=[1,-1].map(x=>{const w=J(B.tor,x*.12,o.shY*.9,-.24);const sh=new TH.Shape();sh.moveTo(0,0);sh.quadraticCurveTo(.5,.75,1.15,.55);sh.quadraticCurveTo(.9,.15,.9,-.45);sh.quadraticCurveTo(.7,-.05,.52,-.35);sh.quadraticCurveTo(.36,.02,.2,-.25);sh.lineTo(0,-.15);
   const g=new TH.ShapeGeometry(sh,6),uv=g.attributes.uv;for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)/1.15,uv.getY(i)+.5);const q=add(w,g,m);if(x<0)q.rotation.y=Math.PI;w.rotation.y=x*.35;return w})}
 if(cfg.ears)for(const x of [-1,1]){const e=add(B.head,new TH.ConeGeometry(hs*.34,hs*2.1,5),skin,x*hs*1.75,hs*1.3,-hs*.08);e.rotation.z=-x*1.25}
 /* shoulders */
 const pk=cfg.pauld;for(const s of ['r','l']){const sx=s==='r'?-1:1,UA=B[s+'U'],U=B[s+'P']=J(B.tor,sx*o.shX,o.shY,0);add(UA,new TH.SphereGeometry(.105,14,10),armM,0,0,0);
  if(pk){const pmM=pm(pk.c||'steel',pk.k||'metal',{glow:cfg.pglow}),r=pk.r||.22;const p=add(U,pauldronG(r),pmM,sx*.05,.05,0);p.scale.set(1.15,.85,1.05);p.rotation.z=sx*.25;
   if(pk.layers)for(let i=1;i<=pk.layers;i++){const q=add(U,new TH.SphereGeometry(r*(1-i*.12),14,8,0,Math.PI*2,.9,.5),pmM,sx*(.07+i*.03),.06-i*.08,0);q.scale.set(1.2,.9,1.1);q.rotation.z=sx*.4}
   add(U,new TH.TorusGeometry(r*.98,.022,6,18),tr,sx*.05,.02,0).rotation.set(Math.PI/2,sx*.25,0);
   if(pk.spikes)spikes(U,pm(pk.spikes,'metal'),pk.spikes2||3,r,r*1.1,sx*.06,.08,0,sx);if(pk.fur)add(U,new TH.TorusGeometry(r*.7,.07,8,14),pm(pk.fur,'fur'),sx*.02,-.06,0).rotation.x=Math.PI/2;
   if(pk.skull){add(U,new TH.SphereGeometry(r*.4,10,8),pm('white','cloth'),sx*(r*.9),.05,0).scale.set(.8,1,1)}if(pk.gem)add(U,new TH.OctahedronGeometry(r*.22),basic(pk.gem),sx*(r*.85),0,0)}
  add(UA,sb(.185,.34,.185,1,.86),armM,0,-.15,0);add(B[s+'L'],new TH.SphereGeometry(.082,12,9),armM,0,0,0);
  const gM=cfg.gaunt?pm(cfg.gaunt,'metal',{glow:cfg.pglow}):pm('dleather','leather');add(B[s+'L'],sb(.16,.3,.16,1.12,.98),gM,0,-.15,0);add(B[s+'L'],lathe([[.07,-.02],[.105,0],[.118,.05],[.108,.07],[.085,.05]],16),cfg.gaunt?tr:gM,0,-.12,0);{const hm3=cfg.gaunt||cfg.glove?gM:skin,hk=cfg.race==='orc'?1.2:1;add(B[s+'H'],RB(.13*hk,.13*hk,.11*hk,.045),hm3,0,-.055,0);if(!KIT.lite){for(let q=0;q<4;q++)add(B[s+'H'],new TH.CapsuleGeometry(.021*hk,.05*hk,3,8),hm3,-sx*.05*hk,-.075,(q-1.5)*.036*hk).rotation.x=0;for(let q=0;q<4;q++)add(B[s+'H'],new TH.CapsuleGeometry(.02*hk,.04*hk,3,8),hm3,-sx*.005,-.115*hk,(q-1.5)*.036*hk).rotation.z=Math.PI/2;add(B[s+'H'],new TH.CapsuleGeometry(.024*hk,.055*hk,3,8),hm3,-sx*.062*hk,-.035,.05*hk).rotation.x=.5}}
  add(B[s+'T'],sb(F?.235:.23,o.thL*1.08,.25,1.1,.78),pa,0,-o.thL*.47,0);
  const bM=cfg.greaves?pm(cfg.greaves,'metal',{glow:cfg.pglow}):bo;add(B[s+'K'],sb(.2,o.shL*1.04,.215,1.05,.86),bM,0,-o.shL*.5,0);add(B[s+'K'],lathe([[.08,-.02],[.115,0],[.13,.05],[.12,.075],[.095,.05]],16),cfg.greaves?tr:bo,0,-o.shL*.36,0);
  {const ft=add(B[s+'F'],lo([[-.12,.001,.001],[-.118,.075,.08],[-.06,.09,.1],[.06,.1,.085],[.16,.095,.06],[.21,.075,.042],[.228,.04,.02],[.23,.001,.001]],2.5,18),bM,0,-.035,.05);ft.geometry.rotateX(Math.PI/2);ft.geometry.scale(1,1,1);const so=add(B[s+'F'],RB(.165,.03,.32,.012),pm('dleather','leather'),0,-.1,.05)}if(cfg.greaves){add(B[s+'K'],new TH.SphereGeometry(.1,14,10),bM,0,.01,.035).scale.set(1,1,.85);add(B[s+'K'],new TH.ConeGeometry(.03,.09,6),tr,0,.02,.13).rotation.x=Math.PI/2}else add(B[s+'K'],new TH.SphereGeometry(.09,12,9),pa,0,0,.01)}
 /* cape */
 if(cfg.cape)B.capeC=[cfg.cape,cfg.trim||'gold',tw,o];
 if(cfg.pack)add(B.tor,RB(.36,.42,.18,.06),pm('leather','leather'),0,.36,-tw*.42);
 weapon(B,cfg.weapon,cfg.wopt||{});
 if(cfg.aura){B.aura={c:cfg.aura,p:[]}}
 B.moves=cfg.moves||'melee';B.cfg=cfg;B.shield=!!(cfg.wopt&&cfg.wopt.shield);B.angry=!!(cfg.face&&cfg.face.angry);return B}
/* ---------- animation ----------
   Poses drive the WEAPON (position + direction in torso space); arms, including the off hand on
   two-handed grips, are solved with IK. Channels are sampled with small delays (hips, torso, arm,
   weapon) so swings whip, and every change of move cross-fades from the last pose. */
const vec=a=>new TH.Vector3(a[0],a[1],a[2]);
function qB(z,y){const Z=vec(z).normalize(),Y=vec(y).addScaledVector(Z,-vec(y).dot(Z)).normalize(),X=new TH.Vector3().crossVectors(Y,Z);return new TH.Quaternion().setFromRotationMatrix(new TH.Matrix4().makeBasis(X,Y,Z))}
export const hnd=(p,z,y)=>({p,q:qB(z,y)});
const mir=(p,z,y)=>hnd([-p[0],p[1],p[2]],[-z[0],z[1],z[2]],[-y[0],y[1],y[2]]);
export const BODY={tor:[.04,0,0],crouch:0,lunge:0,ry:0,spin:0,roll:0,sq:1,dr:0,gr:0,rU:[-.1,0,-.12],rL:[-.35,0,0],lU:[-.1,0,.12],lL:[-.35,0,0]};
/* guard stance of each weapon style */
export const ST={
 melee:{w:hnd([-.34,.3,.34],[.18,.78,.6],[0,.6,-.78]),crouch:.12,tor:[.07,-.18,0],lU:[-.35,0,.3],lL:[-.95,0,0]},
 two:{w:hnd([.03,.33,.36],[.22,.86,.42],[0,.45,-.9]),crouch:.16,tor:[.08,-.25,0]},
 staff:{w:hnd([-.42,.3,.3],[.02,1,.05],[0,.05,-1]),crouch:.03,tor:[.02,-.08,0],lU:[-.12,0,.2],lL:[-.6,0,0]},
 bow:{l:hnd([.44,.2,.32],[-.1,.93,.35],[0,.35,-.93]),crouch:.06,tor:[.04,-.2,0]},
 dual:{w:hnd([-.27,.3,.38],[.3,.35,.88],[-.1,.93,-.35]),l:mir([-.3,.36,.28],[.3,.5,.8],[-.1,.85,-.5]),crouch:.34,tor:[.2,-.1,0]}};
for(const k in ST)ST[k]=Object.assign({},BODY,{w:null,l:null},ST[k]);
export const LIVE=null;/* a null key = the live idle/run pose */
const mk=(style,o)=>Object.assign({},ST[style],o);
export const act=(style,dur,hit,chain,step,keys,o={})=>Object.assign({dur,hit,chain,step,keys:keys.map(k=>[k[0],k[1]&&mk(style,k[1]),k[2]])},o);
const slash1=S0=>act(S0,.74,.27,.42,[.17,.32,.75],[[0,LIVE],
 [.19,{tor:[-.06,-.75,.08],w:hnd([-.42,.84,.02],[-.3,.72,-.62],[0,-.62,-.78]),crouch:.2,lunge:-.35,sq:.97},'out'],
 [.27,{tor:[.14,.15,0],w:hnd([-.14,.56,.55],[.05,.2,.98],[-.45,.88,-.15]),crouch:.32,lunge:1,sq:1.03},'in'],
 [.34,{tor:[.2,.62,-.06],w:hnd([.05,.32,.36],[.8,-.38,.45],[-.05,.8,.6]),crouch:.38,lunge:1},'lin'],
 [.46,{tor:[.2,.74,-.08],w:hnd([.06,.3,.3],[.88,-.42,.2],[.05,.55,.83]),crouch:.38,lunge:1},'out'],[.74,LIVE,'io']]);
const slash2=S0=>act(S0,.72,.25,.42,[.15,.3,.6],[[0,LIVE],
 [.17,{tor:[.04,.85,0],w:hnd([.14,.56,.28],[.75,.25,-.5],[-.55,.1,-.8]),crouch:.28,lunge:.45},'out'],
 [.25,{tor:[.1,.0,0],w:hnd([-.08,.52,.58],[.1,.06,1],[-1,.15,.1]),crouch:.34,lunge:1,sq:1.02},'in'],
 [.32,{tor:[.08,-.6,.05],w:hnd([-.5,.54,.36],[-.93,.12,.3],[-.32,.1,-.94]),crouch:.34,lunge:1},'lin'],
 [.44,{tor:[.08,-.78,.06],w:hnd([-.55,.58,.24],[-.95,.25,-.05],[.05,.1,-.98]),crouch:.32,lunge:.9},'out'],[.72,LIVE,'io']]);
const smash=S0=>act(S0,1.12,.56,.86,[.24,.56,1.7],[[0,LIVE],
 [.17,{tor:[.34,-.2,0],w:hnd([-.08,.3,.34],[-.1,.5,.85],[0,.85,-.5]),crouch:.85,sq:.88},'out'],
 [.4,{tor:[-.3,-.1,0],w:hnd([-.05,1.0,.1],[0,.3,-.95],[0,-.95,-.3]),crouch:-.1,ry:.55,sq:1.08},'out'],
 [.5,{tor:[-.05,0,0],w:hnd([-.05,.98,.32],[0,.95,.3],[0,.3,-.95]),crouch:.1,ry:.42},'in'],
 [.56,{tor:[.55,0,0],w:hnd([-.03,.38,.46],[0,-.12,.99],[0,.99,.12]),crouch:.95,lunge:.55,ry:0,sq:.86},'lin'],
 [.74,{tor:[.58,0,0],w:hnd([-.03,.36,.44],[0,-.18,.98],[0,.98,.18]),crouch:.92,lunge:.55,sq:.97},'out'],[1.12,LIVE,'io']],{shock:1});
const spinA=(S0,w,l)=>act(S0,1.1,[.3,.56],.95,[.1,.75,1.3],[[0,LIVE],
 [.17,{tor:[.1,-.9,0],w,l:l||ST[S0].l,crouch:.5,sq:.94},'out'],
 [.62,{tor:[.14,.1,0],w,l:l||ST[S0].l,crouch:.42,spin:Math.PI*3},'lin'],
 [.84,{tor:[.12,.35,0],w,l:l||ST[S0].l,crouch:.42,spin:Math.PI*4},'out'],[1.1,Object.assign({},{spin:Math.PI*4}),'io']]);
export const ACT={
 roll:{dur:.66,hit:-1,chain:.5,step:[.04,.52,3.4],keys:[[0,LIVE],[.09,Object.assign({},BODY,{w:null,l:null,tor:[.7,0,0],rU:[-1.2,0,.35],lU:[-1.2,0,-.35],rL:[-1.7,0,0],lL:[-1.7,0,0],crouch:1,sq:.95}),'out'],
   [.46,Object.assign({},BODY,{w:null,l:null,tor:[1.0,0,0],rU:[-1.4,0,.35],lU:[-1.4,0,-.35],rL:[-1.9,0,0],lL:[-1.9,0,0],crouch:1.1,roll:Math.PI*2}),'lin'],[.66,'L2','out']]},
 jump:{dur:.8,hit:-1,chain:.7,step:[.12,.62,1.5],keys:[[0,LIVE],[.12,{tor:[.3,0,0],crouch:.75,sq:.9},'out'],[.38,{tor:[-.08,0,0],crouch:-.1,ry:1.05,sq:1.06},'out'],[.62,{tor:[.05,0,0],crouch:.1,ry:0},'in'],[.69,{tor:[.22,0,0],crouch:.65,sq:.92},'out'],[.8,LIVE,'io']]}};
export const MOV={
 melee:{atk:['m1','m2','m3'],m1:slash1('melee'),m2:slash2('melee'),m3:smash('melee'),spin:spinA('melee',hnd([-.6,.52,.24],[-.85,.02,.5],[-.5,.05,-.85]))},
 two:{atk:['t1','t2','t3'],
  t1:act('two',.98,.4,.58,[.3,.44,.9],[[0,LIVE],[.27,{tor:[-.2,-.35,.05],w:hnd([-.05,1.12,.04],[-.2,.3,-.93],[0,-.93,-.3]),crouch:.12,lunge:-.4,sq:1.02},'out'],
   [.34,{tor:[-.05,-.15,0],w:hnd([-.04,.92,.34],[-.05,.98,.15],[0,.15,-.98]),crouch:.25,lunge:.5},'in'],[.4,{tor:[.35,.1,0],w:hnd([0,.48,.5],[.05,.06,1],[0,1,-.06]),crouch:.5,lunge:1,sq:.97},'lin'],
   [.47,{tor:[.48,.22,0],w:hnd([.03,.3,.4],[.22,-.5,.84],[.05,.86,.5]),crouch:.58,lunge:1},'lin'],[.62,{tor:[.5,.26,0],w:hnd([.04,.29,.38],[.26,-.55,.8],[.05,.83,.55]),crouch:.58,lunge:1},'out'],[.98,LIVE,'io']]),
  t2:act('two',1.0,.38,.6,[.26,.44,.9],[[0,LIVE],[.26,{tor:[.08,-1.0,.05],w:hnd([-.2,.42,.28],[-.85,.12,-.4],[.4,.1,-.9]),crouch:.45,lunge:-.3},'out'],
   [.38,{tor:[.14,.0,0],w:hnd([0,.42,.47],[-.05,.04,1],[-1,.12,-.05]),crouch:.5,lunge:1},'in'],[.46,{tor:[.12,.75,-.05],w:hnd([.1,.44,.33],[.97,.06,.1],[-.1,.08,.98]),crouch:.48,lunge:1},'lin'],
   [.62,{tor:[.1,.98,-.06],w:hnd([.1,.48,.28],[.9,.2,-.35],[.35,.1,.9]),crouch:.44,lunge:.9},'out'],[1.0,LIVE,'io']]),
  t3:smash('two'),spin:spinA('two',hnd([0,.42,.46],[-.15,.03,1],[-1,.12,-.15]))},
 staff:{atk:['c1','c2','c3'],
  c1:act('staff',.92,.44,.58,[.34,.48,.25],[[0,LIVE],[.28,{tor:[-.12,-.5,0],w:hnd([-.34,.72,.18],[-.15,.9,-.4],[0,-.4,-.9]),lU:[-1.5,0,-.1],lL:[-.3,0,0],lunge:-.25,crouch:.15},'out'],
   [.42,{tor:[.2,.4,0],w:hnd([-.12,.55,.52],[.05,.3,.95],[0,.95,-.3]),lU:[.35,0,.5],lL:[-.4,0,0],lunge:.8,crouch:.3},'in'],[.58,{tor:[.2,.45,0],w:hnd([-.11,.54,.51],[.06,.26,.96],[0,.96,-.26]),lU:[.4,0,.5],lL:[-.4,0,0],lunge:.8,crouch:.3},'out'],[.92,LIVE,'io']],{proj:'orb'}),
  c2:act('staff',.9,.42,.56,[.3,.45,.25],[[0,LIVE],[.25,{tor:[.12,.6,0],w:hnd([-.02,.3,.42],[.75,-.1,.6],[-.2,.95,.3]),lU:[-.3,0,.6],lL:[-.5,0,0],crouch:.4,lunge:.3},'out'],
   [.42,{tor:[-.04,-.35,0],w:hnd([-.32,.66,.46],[-.1,.6,.8],[-.1,.8,-.6]),lU:[-.9,0,.7],lL:[-.2,0,0],crouch:.15,lunge:.8},'in'],[.56,{tor:[-.06,-.4,0],w:hnd([-.34,.68,.45],[-.14,.64,.76],[-.1,.76,-.64]),lU:[-1,0,.75],lL:[-.2,0,0],crouch:.15,lunge:.8},'out'],[.9,LIVE,'io']],{proj:'orb'}),
  c3:act('staff',1.25,.62,1.0,[0,.01,0],[[0,LIVE],[.42,{tor:[-.2,0,0],w:hnd([-.2,.98,.24],[0,1,.05],[0,.05,-1]),lU:[-2.6,0,.4],lL:[-.3,0,0],crouch:-.05,ry:.16,sq:1.04},'out'],
   [.62,{tor:[.3,0,0],w:hnd([-.22,.3,.42],[0,1,.12],[0,.12,-1]),lU:[-.4,0,1.1],lL:[-.3,0,0],crouch:.6,lunge:.2,sq:.95},'in'],[.86,{tor:[.26,0,0],w:hnd([-.22,.3,.42],[0,1,.12],[0,.12,-1]),lU:[-.4,0,1.2],lL:[-.3,0,0],crouch:.55,lunge:.2},'out'],[1.25,LIVE,'io']],{shock:1,nova:1}),
  spin:spinA('staff',hnd([-.5,.5,.3],[-.7,.02,.7],[-.7,.05,-.7]))},
 bow:{atk:['b1','b2','b3'],
  b1:0,b2:0,b3:0,spin:spinA('bow',null,hnd([.5,.5,.3],[.3,.9,.2],[-.4,.3,-.85]))},
 dual:{atk:['d1','d2','d3'],
  d1:act('dual',.5,.16,.25,[.08,.2,.75],[[0,LIVE],[.09,{tor:[.12,-.6,0],w:hnd([-.42,.42,.02],[.1,.2,.97],[0,.97,-.2]),crouch:.45,lunge:-.2},'out'],[.16,{tor:[.24,.55,0],w:hnd([-.1,.52,.6],[.0,.06,1],[-.5,.85,0]),crouch:.45,lunge:1},'in'],[.25,{tor:[.25,.6,0],w:hnd([-.09,.52,.6],[0,.04,1],[-.5,.85,0]),crouch:.45,lunge:1},'out'],[.5,LIVE,'io']]),
  d2:act('dual',.5,.16,.25,[.08,.2,.6],[[0,LIVE],[.09,{tor:[.12,.6,0],l:mir([-.42,.55,.05],[-.3,.5,.8],[0,.8,-.5]),crouch:.45,lunge:.4},'out'],[.16,{tor:[.24,-.4,0],l:mir([-.02,.46,.58],[.45,.0,.9],[-.8,.5,.3]),crouch:.45,lunge:1},'in'],[.25,{tor:[.25,-.6,0],l:mir([.06,.4,.45],[.85,-.2,.45],[-.4,.5,.75]),crouch:.45,lunge:1},'out'],[.5,LIVE,'io']]),
  d3:act('dual',.86,.36,.68,[.14,.38,1.8],[[0,LIVE],[.17,{tor:[-.12,0,0],w:hnd([-.52,.82,.0],[-.4,.7,-.6],[0,-.65,-.75]),l:mir([-.52,.82,.0],[-.4,.7,-.6],[0,-.65,-.75]),crouch:.75,sq:.92},'out'],
   [.29,{tor:[.05,0,0],w:hnd([-.4,.8,.28],[-.15,.75,.65],[-.2,.62,-.75]),l:mir([-.4,.8,.28],[-.15,.75,.65],[-.2,.62,-.75]),crouch:.1,ry:.42,lunge:.6,sq:1.06},'out'],
   [.36,{tor:[.34,0,0],w:hnd([-.06,.46,.52],[.35,0,.94],[-.6,.8,.2]),l:mir([-.06,.52,.5],[.35,.05,.94],[-.6,.8,.2]),crouch:.45,ry:.1,lunge:1},'in'],
   [.45,{tor:[.42,0,0],w:hnd([.1,.3,.36],[.85,-.45,.3],[-.1,.5,.85]),l:mir([.1,.36,.34],[.85,-.45,.3],[-.1,.5,.85]),crouch:.7,lunge:1,sq:.95},'lin'],[.6,{tor:[.42,0,0],w:hnd([.11,.3,.33],[.9,-.42,.1],[0,.4,.9]),l:mir([.11,.36,.31],[.9,-.42,.1],[0,.4,.9]),crouch:.7,lunge:1},'out'],[.86,LIVE,'io']]),
  spin:spinA('dual',hnd([-.62,.52,.16],[-.9,.05,.4],[-.4,.1,-.9]),mir([-.62,.52,.16],[-.9,.05,.4],[-.4,.1,-.9]))}};
/* bow: body turns side-on, the off hand presses the bow out, the string hand draws to the chin */
function shot(sc,dr,o){const A=.92,d=[Math.sin(A),.02,Math.cos(A)],up=[0,1,0],nd=[-d[0],-d[1],-d[2]],aim={tor:[0,-A,0],l:hnd([.42,.73,.5],up,nd),crouch:.12,lunge:.35},T=t=>t*sc;
 return act('bow',T(1.05),T(.66),T(.78),[T(.66),T(.76),-.12],[[0,LIVE],[T(.14),{tor:[.03,-.35,0],l:ST.bow.l,rU:[-2.7,0,.2],rL:[-1.7,0,0],crouch:.08},'out'],
  [T(.3),Object.assign({},aim,{tor:[.03,-.7,0],l:hnd([.4,.6,.46],[-.1,1,.1],nd),dr:0,gr:1}),'io'],[T(.56),Object.assign({},aim,{dr,gr:1}),'io'],[T(.655),Object.assign({},aim,{dr:dr*1.03,gr:1}),'lin'],
  [T(.68),Object.assign({},aim,{dr:0,gr:0,rU:[-.9,0,-1.2],rL:[-1.5,0,0],tor:[-.03,-A-.08,0]}),'lin'],[T(.84),Object.assign({},aim,{dr:0,gr:0,rU:[-.7,0,-1.2],rL:[-1.2,0,0]}),'out'],[T(1.05),LIVE,'io']],Object.assign({proj:'arrow'},o))}
MOV.bow.b1=shot(1,1);MOV.bow.b2=shot(.72,.85);MOV.bow.b3=shot(1.35,1.15,{power:1});
export const actOf=(h,n)=>MOV[h.B.moves][n]||ACT[n];
const EASE={in:t=>t*t,out:t=>1-(1-t)**3,lin:t=>t,io:t=>t*t*(3-2*t)};
export const lerp=(a,b,t)=>a+(b-a)*t;
const HB=(a,b,t)=>{if(!a&&!b)return null;if(!a)return {p:b.p,q:b.q,k:(b.k==null?1:b.k)*t};if(!b)return {p:a.p,q:a.q,k:(a.k==null?1:a.k)*(1-t)};return {p:a.p.map((v,i)=>lerp(v,b.p[i],t)),q:a.q.clone().slerp(b.q,t),k:lerp(a.k==null?1:a.k,b.k==null?1:b.k,t)}};
function mix(A,B,t){const o={};for(const k in BODY){const a=A[k],b=B[k];o[k]=Array.isArray(a)?a.map((v,i)=>lerp(v,b[i],t)):lerp(a,b,t)}o.w=HB(A.w,B.w,t);o.l=HB(A.l,B.l,t);return o}
export const clonePose=q=>q&&Object.assign({},q);
function sampleA(A,t,L){t=Math.max(0,Math.min(A.dur,t));const K=A.keys,key=k=>{const p=K[k][1];if(!p)return L;if(p==='L2')return Object.assign({},L,{roll:Math.PI*2});return p.tor&&'w' in p?p:Object.assign({},L,p)};let i=0;while(i<K.length-2&&t>K[i+1][0])i++;const a=K[i],b=K[i+1],k=Math.max(0,Math.min(1,(t-a[0])/(b[0]-a[0])));return mix(key(i),key(i+1),(EASE[b[2]]||EASE.io)(k))}
/* overlapping action: hips lead, then torso, then hands */
function sampleW(A,t,L){const h=sampleA(A,t+.03,L),b=sampleA(A,t+.012,L),w=sampleA(A,t,L);return Object.assign({},w,{tor:b.tor,crouch:h.crouch,lunge:h.lunge})}
/* ---------- per-frame ---------- */
const mC=new TH.Matrix4(),vT=new TH.Vector3(),vB=new TH.Vector3(),vC=new TH.Vector3(),vD=new TH.Vector3(),qA=new TH.Quaternion(),qC=new TH.Quaternion(),mA=new TH.Matrix4(),mB=new TH.Matrix4(),DOWN=new TH.Vector3(0,-1,0),QI=new TH.Quaternion();
const setR=(g,r)=>g.rotation.set(r[0],r[1],r[2]);
/* arm IK in torso space: palm at p, hand orientation q, blended over the FK pose by k */
function armIK(B,s,p,q,k){const o=B.o,sx=s==='r'?-1:1,U=B[s+'U'],L=B[s+'L'],H=B[s+'H'],a=o.uaL,b=o.laL;
 vT.set(0,.06,0).applyQuaternion(q).add(p);/* wrist */ vT.sub(U.position);let d=vT.length();const mx=(a+b)*.995;if(d>mx){vT.multiplyScalar(mx/d);d=mx}if(d<.14){vT.setLength(.14);d=.14}
 vB.copy(vT).normalize();vC.set(sx*.75,-.75,-.35).normalize();vC.addScaledVector(vB,-vC.dot(vB)).normalize();
 const A=Math.acos(Math.max(-1,Math.min(1,(a*a+d*d-b*b)/(2*a*d))));vD.copy(vB).multiplyScalar(Math.cos(A)*a).addScaledVector(vC,Math.sin(A)*a);
 const up=new TH.Quaternion().setFromUnitVectors(DOWN,vC.copy(vD).normalize()),fo=new TH.Quaternion().setFromUnitVectors(DOWN,vC.copy(vT).sub(vD).normalize());
 const l=up.clone().invert().multiply(fo),h=fo.clone().invert().multiply(q);if(k>=1){U.quaternion.copy(up);L.quaternion.copy(l);H.quaternion.copy(h)}else{U.quaternion.slerp(up,k);L.quaternion.slerp(l,k);H.quaternion.slerp(h,k)}}
/* leg IK: ankle target in hips space, knee forward */
function legIK(B,s,t,pitch,yaw){const o=B.o,T=B[s+'T'],K=B[s+'K'],F=B[s+'F'],a=o.thL,b=o.shL,x=t.x-T.position.x,y=t.y,z=t.z,ph=Math.atan2(x,-y),r=Math.hypot(x,y);let d=Math.min((a+b)*.998,Math.max(.12,Math.hypot(r,z)));
 const al=Math.atan2(z,r),A=Math.acos(Math.max(-1,Math.min(1,(a*a+d*d-b*b)/(2*a*d)))),kn=Math.PI-Math.acos(Math.max(-1,Math.min(1,(a*a+b*b-d*d)/(2*a*b))));
 T.rotation.order='ZXY';T.rotation.set(-(al+A),0,ph);K.rotation.set(kn,0,0);F.rotation.set(al+A-kn+pitch,yaw,0);return -(al+A)}
const SHQ=qB([.2,1,0],[1,-.2,.12]);
function mkCape(B,space){const [c,tc,tw,o]=B.capeC,NX=9,NY=11,H=Math.min(o.hipY+.42,1.36)*.92,W0=tw*.92,W1=tw*1.55,n=NX*NY,g=new TH.PlaneGeometry(1,1,NX-1,NY-1);
 const cv2=document.createElement('canvas');cv2.width=128;cv2.height=160;const x=cv2.getContext('2d'),cc=C[c]||c,t2=C[tc]||(Array.isArray(tc)?tc:C.gold),gr=x.createLinearGradient(0,0,0,160);gr.addColorStop(0,cc[0]);gr.addColorStop(.5,cc[0]);gr.addColorStop(1,cc[1]);x.fillStyle=gr;x.fillRect(0,0,128,160);
 for(let i=0;i<9;i++){x.globalAlpha=.22;x.strokeStyle=i%2?cc[1]:cc[2];x.lineWidth=5+Math.random()*8;x.beginPath();const a=i*15+4;x.moveTo(a,0);x.bezierCurveTo(a+6,50,a-8,110,a+(i-4)*2,160);x.stroke()}
 x.globalAlpha=1;x.strokeStyle=t2[0];x.lineWidth=7;x.strokeRect(3,-10,122,167);x.strokeStyle=t2[2];x.lineWidth=2;x.strokeRect(5,-10,118,164);
 const tx=new TH.CanvasTexture(cv2);tx.colorSpace=TH.SRGBColorSpace;const mt=new TH.MeshLambertMaterial({map:tx,side:TH.DoubleSide,emissive:0xffffff,emissiveMap:tx,emissiveIntensity:.18}),m=new TH.Mesh(g,mt);m.castShadow=true;m.frustumCulled=false;space.add(m);
 return {m,g,NX,NY,H,W0,W1,tw,p:null,q:null}}
function stepCape(h,dt){const c=h.cape,B=h.B;if(!c)return;const {NX,NY}=c,N=NX*NY,M=mC.copy(h.space.matrixWorld).invert().multiply(B.tor.matrixWorld),loc=(i,j)=>{const u=i/(NX-1)*2-1,t=j/(NY-1),w=lerp(c.W0,c.W1,t)*.5;return vT.set(u*w,.67-Math.abs(u)*.05-t*c.H,-c.tw*(.3+.06*Math.cos(u*1.5))-t*.16)};
 if(!c.p){c.p=new Float64Array(N*3);for(let j=0;j<NY;j++)for(let i=0;i<NX;i++){loc(i,j).applyMatrix4(M);c.p.set([vT.x,vT.y,vT.z],(j*NX+i)*3)}c.q=c.p.slice()}
 const p=c.p,q=c.q;if(dt>0){const sub=2,sd=dt/sub,wx=Math.sin(h.tt*1.7)*.5,wz=Math.cos(h.tt*1.3)*.4;mA.copy(M).invert();
  for(let s=0;s<sub;s++){for(let j=1;j<NY;j++)for(let i=0;i<NX;i++){const k=(j*NX+i)*3;for(let a=0;a<3;a++){const v=(p[k+a]-q[k+a])*.965;q[k+a]=p[k+a];p[k+a]+=Math.max(-.05,Math.min(.05,v))*(a===1&&v>0?.8:1)+(a===1?-17:a===0?wx+Math.sin(h.tt*3+i+j*.6)*.7:wz)*sd*sd}}
   for(let i=0;i<NX;i++){loc(i,0).applyMatrix4(M);p.set([vT.x,vT.y,vT.z],i*3)}
   const con=(a,b,L,s0)=>{a*=3;b*=3;const dx=p[b]-p[a],dy=p[b+1]-p[a+1],dz=p[b+2]-p[a+2],d=Math.hypot(dx,dy,dz)||1e-6,f=(d-L)/d*s0,wa=a<NX*3?0:b<NX*3?1:.5,wb=b<NX*3?0:a<NX*3?1:.5;p[a]+=dx*f*wa;p[a+1]+=dy*f*wa;p[a+2]+=dz*f*wa;p[b]-=dx*f*wb;p[b+1]-=dy*f*wb;p[b+2]-=dz*f*wb};
   const LY=c.H/(NY-1);for(let it=0;it<5;it++){for(let j=0;j<NY;j++){const LX=lerp(c.W0,c.W1,j/(NY-1))/(NX-1);for(let i=0;i<NX;i++){if(i<NX-1)con(j*NX+i,j*NX+i+1,LX,.8);if(j<NY-1)con(j*NX+i,(j+1)*NX+i,LY,1);if(j<NY-2)con(j*NX+i,(j+2)*NX+i,LY*2,.25)}}
    /* stay outside the body and above the floor */
    for(let k=NX*3;k<N*3;k+=3){vT.set(p[k],p[k+1],p[k+2]).applyMatrix4(mA);const y=vT.y,rx=c.tw*(y>0?.62:.55),rz=c.tw*(y>0?.42:.46)+(y<0?Math.min(.12,-y*.2):0),e=Math.hypot(vT.x/rx,vT.z/rz);if(e<1){if(vT.z>-.02)vT.z=-.02;const e2=Math.hypot(vT.x/rx,vT.z/rz)||.01;if(e2<1){vT.z=-rz*Math.sqrt(Math.max(0,1-(vT.x/rx)**2))}vT.applyMatrix4(M);p[k]=vT.x;p[k+1]=vT.y;p[k+2]=vT.z}if(p[k+1]<.03)p[k+1]=.03}}}}
 c.g.attributes.position.array.set(p);c.g.attributes.position.needsUpdate=true;c.g.computeVertexNormals()}
/* ---------- frame step ---------- */
export function startAct(h,n,extra){h.snap=clonePose(h.Q||null);h.fade=1;h.act=Object.assign({n,A:ACT[n]||actOf(h,n),t:0,rt:0,fired:{}},extra||{});return h.act}
/* h: {B, space (Object3D the hero and cape live in), x,z,face,spd,turn,acc, ph,tt, act,q, hop, back, dead, seed, move()} */
export function animHero(h,dt){const B=h.B,o=B.o,sty=B.moves,G=ST[sty];h.tt+=dt;const a=h.act,leg=o.thL+o.shL,ank=.115,ks=(o.uaL+o.laL)/.58;
 let vx=Math.sin(h.face)*h.spd,vz=Math.cos(h.face)*h.spd;
 /* live pose: guard stance + run cycle + breathing */
 const moving=h.spd>.25&&!(h.dead>=0),mv=h.dead>=0?0:Math.min(1,h.spd/1.4),run=Math.max(0,Math.min(1,(h.spd-2.3)/2.4)),stride=lerp(1.12,2.15,run)*leg/.78;if(h.spd>.04)h.ph=(h.ph+dt*h.spd*(h.back?-1:1)/stride+1)%1;
 const f2=h.ph*Math.PI*2,sp=Math.sin(f2),br=Math.sin(h.tt*1.9),sh=Math.sin(h.tt*.55)*(1-mv),off=(e,dx,dy,dz)=>e&&{p:[e.p[0]+dx,e.p[1]+dy,e.p[2]+dz],q:e.q};
 const L=Object.assign({},G,{tor:[G.tor[0]*(1-mv*.5)+.05*mv+run*.26+br*.012+h.acc*.012,G.tor[1]*(1-mv)-sp*(.13+run*.1)*mv+sh*.04,G.tor[2]-Math.max(-.06,Math.min(.06,h.turn*.013))-sh*.025],
  crouch:G.crouch*(1-mv*.6)+run*.14+(1-mv)*(.02+br*.012),
  w:G.w&&off(G.w,(sty==='two'?0:-.03)*mv,br*.008+Math.abs(sp)*.025*mv-(sty==='two'?.04:.06)*run,(sty==='two'?.0:-sp*.09-.05*run)*mv),
  l:G.l&&off(G.l,0,br*.008+Math.abs(sp)*.02*mv,sp*.08*mv),
  rU:[G.rU[0]*(1-mv)+sp*(.55+run*.35)*mv,0,G.rU[2]],rL:[lerp(G.rL[0],-.45-run*1.0,mv),0,0],
  lU:[G.lU[0]*(1-mv)-sp*(.55+run*.35)*mv,0,lerp(G.lU[2],.14,mv)],lL:[lerp(G.lL[0],-.45-run*1.0,mv),0,0]});
 let Q=L,air=0;
 if(a){const A=a.A;if(a.warp){a.rt+=dt;a.t=a.warp(a.rt)}else a.t+=dt;
  if(h.q&&a.t>=A.chain){const n=h.q;h.q=null;startAct(h,n);return animHero(h,0)}
  if(a.warp?a.rt>=a.len:a.t>=A.dur){h.act=null;h.q=null}else{const st=A.step;if(a.t>st[0]&&a.t<st[1]){const u=(a.t-st[0])/(st[1]-st[0]),v=st[2]/(st[1]-st[0])*(1-u*u)*1.5;vx=Math.sin(h.face)*v;vz=Math.cos(h.face)*v}
   [].concat(A.hit).forEach((ht,k)=>{if(ht>=0&&!a.fired[k]&&a.t>=ht){a.fired[k]=1;h.fire=A}});
   Q=sampleW(A,a.t,L);
   /* in the game the hero may attack on the run: legs keep running, only the upper body strikes, and hops stay small */
   if(h.hop!=null&&Q.ry>0)Q.ry*=h.hop;
   if(a.run&&moving){Q.ry=0;Q.crouch=Math.min(Q.crouch,L.crouch+.12);Q.lunge=0;Q.sq=1}
   if(a.n==='spin'||a.n==='roll'||Q.ry>.1)air=1}}
 /* death: knees buckle, then the body falls back */
 let fall=0;if(h.dead>=0){const k=Math.min(1,h.dead/.4),f=Math.max(0,Math.min(1,(h.dead-.3)/.55));fall=f*f;
  Q=Object.assign({},BODY,{w:L.w,l:null,tor:[.55*k*(1-f)-.12*f,.25*k,.12*f],crouch:1.05*k*(1-f)+.1*f,lunge:0,rU:[-.5*f,0,-1.1*k],rL:[-.5,0,0],lU:[-.4*f,0,1.2*k],lL:[-.6,0,0]});
  if(Q.w){const sw=Q.w;Q.w={p:[sw.p[0]-.2*k,sw.p[1]-.05*k,sw.p[2]-.1*f],q:sw.q,k:1-f}}air=0}
 if(h.fade>0&&h.snap&&!(h.dead>=0)){h.fade=Math.max(0,h.fade-dt/(h.fadeT||.13));const e=h.fade*h.fade*(3-2*h.fade),s0=h.snap;s0.spin=0;s0.roll=0;const k0=Q.spin,k1=Q.roll;Q=mix(Q,s0,e);Q.spin=k0;Q.roll=k1}
 h.Q=Q;
 if(h.move)h.move(h,vx,vz,dt,a);
 const hd=h.face+Q.spin,sn=Math.sin(hd),cs=Math.cos(hd);B.root.position.set(h.x,0,h.z);B.root.rotation.y=hd;
 /* ---- feet: gait cycle while moving, planted feet with real steps otherwise ---- */
 const wd=o.hipX*(sty==='dual'?1.45:1.25),fr=sty==='bow'?.12:.15,Lg=Q.lunge;
 if(!h.ft)h.ft={r:{x:0,y:0,z:0,s:0,init:1},l:{x:0,y:0,z:0,s:0,init:1}};
 const loc={},run2=a&&a.run&&moving,gait=moving&&(!a||run2);
 for(const s of ['r','l']){const sx=s==='r'?-1:1,F=h.ft[s],O=h.ft[s==='r'?'l':'r'];let lx=sx*wd*(gait?.62:1),lz=s==='l'?fr+Math.max(0,Lg)*.4-Math.max(0,-Lg)*.02:-fr-Math.max(0,Lg)*.26-Math.max(0,-Lg)*.2,ly=0,pit=0;
  const W=(x,z)=>[h.x+x*cs+z*sn,h.z-x*sn+z*cs];
  if(air){ly=Q.ry+(a&&a.n==='spin'?0:.0);lz=s==='l'?.12+Q.ry*.12:-.12-Q.ry*.28;ly+=s==='r'?Q.ry*.18:Q.ry*.06;pit=Q.ry*.7;const w=W(lx,lz);F.x=w[0];F.z=w[1];F.y=ly;F.s=0;F.pit=pit}
  else if(gait||mv>.35&&!a&&!(h.dead>=0)){const u=(h.ph+(s==='l'?.5:0))%1,du=lerp(.6,.36,run),A=stride*du*.5;if(u<du){const k=u/du;lz=lerp(A,-A,k);pit=k<.18?-(1-k/.18)*(.22-.1*run):k>.72?(k-.72)/.28*.5:0;ly=k>.72?(k-.72)/.28*.05:0}else{const k=(u-du)/(1-du),e=k*k*(3-2*k);lz=lerp(-A,A,e);ly=Math.sin(Math.PI*k)*(.09+run*.17)+(1-k)*.05;pit=lerp(.75+run*.4,-.22,e)}
   const w=W(lx,lz),k=1-Math.exp(-dt*32);F.x=lerp(F.x,w[0],F.init?1:k);F.z=lerp(F.z,w[1],F.init?1:k);F.y=lerp(F.y,ly,F.init?1:k);F.pit=pit;F.s=0}
  else{const w=W(lx,lz);if(F.init){F.x=w[0];F.z=w[1];F.y=0}const d=Math.hypot(w[0]-F.x,w[1]-F.z);
   if(!F.s&&(d>.4||d>.09&&!O.s||F.y>.03)){F.s=1e-4;F.sx=F.x;F.sz=F.z;F.sy=F.y;F.D=Math.min(.24,.1+d*.16)*(a?.62:1)}
   if(F.s){F.s=Math.min(1,F.s+dt/F.D);const e=F.s*F.s*(3-2*F.s);F.x=lerp(F.sx,w[0],e);F.z=lerp(F.sz,w[1],e);F.y=F.sy*(1-e)+Math.sin(Math.PI*F.s)*Math.min(.13,.04+Math.hypot(w[0]-F.sx,w[1]-F.sz)*.16);F.pit=Math.sin(Math.PI*F.s)*.35;if(F.s>=1){F.s=0;F.y=0;F.pit=0}}else{F.y=0;F.pit=lerp(F.pit||0,s==='r'?Math.max(0,Lg)*.45:0,1-Math.exp(-dt*14))}}
  F.init=0;const dx=F.x-h.x,dz=F.z-h.z;loc[s]={x:dx*cs-dz*sn,z:dx*sn+dz*cs,y:F.y,pit:F.pit||0}}
 /* pelvis: weight over the feet, never higher than the legs can reach */
 const mid=(loc.r.z+loc.l.z)*.5,bias=(loc.l.x+loc.r.x)*.5,sway=sh*.045+(gait?-Math.cos(f2)*.022*mv*(1-run*.4):0);
 const bob=gait?-Math.cos(f2*2+.5)*lerp(.018,.045,run)*mv:0;let hyMax=9;for(const s of ['r','l']){const q=loc[s],dx=q.x-(s==='r'?-1:1)*o.hipX,hz=Math.hypot(dx,q.z-(a?mid*.7:0));hyMax=Math.min(hyMax,Math.sqrt(Math.max(.02,(leg*.996)**2-hz*hz))+ank+q.y+(q.pit>0?q.pit*.06:0))}
 const hyW=ank+leg*.985-Q.crouch*leg*.42+Q.ry+bob;h.hy=lerp(h.hy==null?hyW:h.hy,Math.min(hyW,air?9:hyMax),air||dt===0?1:1-Math.exp(-dt*30));
 B.hips.position.set(a&&!air&&!run2?bias*.6:sway,h.hy,a&&!air&&!run2?mid*.7:0);
 const hy2=Q.tor[1]*.45+(gait?sp*.12*mv:0);B.hips.rotation.set(run*.08+(a?Q.tor[0]*.18:0),hy2,sh*.05+(gait?Math.cos(f2)*.045*mv:0));
 const c0=.5;B.body.rotation.set(Q.roll,0,0);const sqx=1/Math.sqrt(Q.sq);B.body.scale.set(sqx,Q.sq,sqx);if(fall){B.body.rotation.x=-1.5*fall;B.body.position.set(0,.24*fall,.35*fall)}else if(Q.roll%(Math.PI*2)>.001){B.body.position.set(0,c0*(1-Math.cos(Q.roll)),-c0*Math.sin(Q.roll))}else B.body.position.set(0,0,0);
 B.tor.rotation.set(Q.tor[0]-B.hips.rotation.x*.5,Q.tor[1]-hy2,Q.tor[2]-B.hips.rotation.z);
 /* head keeps looking where the hero faces; idle glances */
 const gl=(1-mv)*(a?0:1)*Math.max(0,Math.sin(h.tt*.37+1)-.55)*1.3*Math.sin(h.tt*.9);if(h.dead>=0)B.head.rotation.set(.45*Math.min(1,h.dead/.4)*(1-fall)-.25*fall,.35*fall,0);else B.head.rotation.set(-Q.tor[0]*.65+.02+(Q.roll?.4:0),-Q.tor[1]*.82+gl,-Q.tor[2]*.6);
 /* legs */
 B.hips.updateMatrix();mA.copy(B.hips.matrix).invert();const th={};
 for(const s of ['r','l']){const q=loc[s];if(a&&a.n==='roll'&&Q.roll>.3&&Q.roll<5.6)vT.set((s==='r'?-1:1)*o.hipX,h.hy-leg*.42,.2);else vT.set(q.x,ank+q.y+Math.max(0,q.pit)*.05,q.z).setX(q.x);vT.applyMatrix4(mA);th[s]=legIK(B,s,vT.clone(),q.pit-B.hips.rotation.x,(s==='r'?-1:1)*(gait?.06:.24))}
 /* arms */
 for(const k of ['rU','rL','lU','lL'])setR(B[k],Q[k]);B.rH.rotation.set(.25,0,0);B.lH.rotation.set(0,0,0);
 const pos=e=>new TH.Vector3(e.p[0]*ks*(o.shX/.38*.35+.65),e.p[1]*o.shY/.62,e.p[2]*ks);
 if(Q.w){armIK(B,'r',pos(Q.w),Q.w.q,Q.w.k==null?1:Q.w.k)}
 if(sty==='two'&&Q.w&&!(a&&a.A.free)&&!(h.dead>=0)){const gz=B.wk==='axe2'?-.3:-.2;armIK(B,'l',pos(Q.w).add(vD.set(0,0,gz).applyQuaternion(Q.w.q)),Q.w.q,(Q.w.k==null?1:Q.w.k))}
 else if(Q.l)armIK(B,'l',pos(Q.l),Q.l.q,Q.l.k==null?1:Q.l.k);
 if(B.shield&&!(a&&(a.n==='roll'))){const k=a&&a.n==='spin'?.4:lerp(1,.55,run);B.lU.quaternion.slerp(qC.setFromEuler(new TH.Euler(-.55,0,.22)),k);qA.copy(B.lU.quaternion).invert().multiply(SHQ);B.lL.quaternion.slerp(qA,k)}
 /* bow string + string hand */
 if(B.str){B.root.updateMatrixWorld(true);const y=B.str.sy+Q.dr*.27,sa=B.str.g.attributes.position;h.sv=(h.sv||0);if(Q.gr<.5&&h.lgr>.5)h.sv=.05;h.sv*=Math.exp(-dt*9);const yy=(Q.gr>.5?y:B.str.sy+h.sv*Math.sin(h.tt*90));sa.setY(1,yy);sa.needsUpdate=true;B.str.ar.position.y=yy;B.str.ar.visible=Q.gr>.45;h.lgr=Q.gr;
  if(Q.gr>.01){vT.set(0,y,0).applyMatrix4(B.bow.matrixWorld);B.tor.worldToLocal(vT);armIK(B,'r',vT.clone(),qB([0,1,0],[-.4,0,-.9]),Q.gr)}}
 /* shoulder plates follow the arm only partly */
 for(const s of ['r','l'])if(B[s+'P'])B[s+'P'].quaternion.copy(QI).slerp(B[s+'U'].quaternion,.32);
 const fw=Math.min(th.r,th.l),bk=Math.max(th.r,th.l);if(B.tab){B.tab[0].rotation.x=Math.min(-.04,fw*.8+.12);B.tab[1].rotation.x=Math.max(.05,bk*.8+.1)}if(B.tas)for(const g of B.tas){const s=g.userData.s;g.rotation.x=Math.min(-.08,(s<0?th.r:s>0?th.l:fw)*.8+.1)}
 if(B.robe){const LP=['r','l'].map(s=>{const T=B[s+'T'],a=o.thL,k=new TH.Vector3(0,-a,0).applyEuler(T.rotation).add(T.position),q=loc[s];vT.set(q.x,ank+q.y,q.z).applyMatrix4(mB.copy(B.hips.matrix).invert());return [T.position.x,0,0,k.x,k.y,k.z,vT.x,vT.y,vT.z]}),
  lz=(p,y)=>y>p[4]?p[5]*Math.max(0,Math.min(1,y/p[4])):lerp(p[5],p[8],Math.max(0,Math.min(1,(y-p[4])/(p[7]-p[4]||-1)))),sm=(x,y,k)=>Math.log(Math.exp(x*k)+Math.exp(y*k))/k;
  for(const R0 of B.robe){const A=R0.g.attributes.position,b0=R0.base;for(let i=0;i<A.count;i++){const x=b0[i*3],y=b0[i*3+1]+R0.y0,z=b0[i*3+2],t=Math.min(1,Math.max(0,(.1-y)/o.hipY)),z0=lz(LP[0],y),z1=lz(LP[1],y),u=Math.max(0,Math.min(1,x/.34*.5+.5)),zs=lerp(z0,z1,u*u*(3-2*u)),f=z>=0?1:-1,far=f>0?sm(z0,z1,14):-sm(-z0,-z1,14),leg0=lerp(far,zs,.12),edge=Math.min(1,Math.abs(z)/(.16+t*.1));
    const nz=f>0?sm(z,leg0+.15,16):-sm(-z,-leg0+.13,16);A.setXYZ(i,x*(1+t*.05),Math.max(y,-h.hy+.035)-R0.y0,lerp(z+(z0+z1)*.5*t,nz,edge)+Math.sin(h.tt*2.4+x*9)*.012*t)}A.needsUpdate=true;R0.g.computeVertexNormals()}}
 /* face: blinking, shouting on strikes */
 if(B.fc){const bl=h.dead>.3||(h.tt+(h.seed||0))%3.7<.11,ye=a&&a.A.hit!==-1&&!a.A.proj&&a.t>[].concat(a.A.hit)[0]-.1&&a.t<[].concat(a.A.hit)[0]+.22,t=B.fc.t[ye?2:bl?1:0];if(B.fc.m.map!==t)B.fc.m.map=t}
 B.root.updateWorldMatrix(true,true);if(B.capeC&&!h.cape&&!KIT.lite)h.cape=mkCape(B,h.space);stepCape(h,dt);
}
export function mkTrail(scene,B){const N=40,g=new TH.BufferGeometry(),pos=new Float32Array(N*6),col=new Float32Array(N*6);g.setAttribute('position',new TH.BufferAttribute(pos,3));g.setAttribute('color',new TH.BufferAttribute(col,3));const idx=[];for(let k=0;k<N-1;k++){const a=k*2;idx.push(a,a+1,a+2,a+1,a+3,a+2)}g.setIndex(idx);
 const m=new TH.Mesh(g,new TH.MeshBasicMaterial({vertexColors:true,transparent:true,blending:TH.AdditiveBlending,depthWrite:false,side:TH.DoubleSide,fog:false}));m.frustumCulled=false;scene.add(m);return {m,N,pos,col,h:[],c:(()=>{const g=B.pulse&&B.pulse.length?(B.pulse[0].material.color):null;return g?[g.r,g.g,g.b]:[1,.95,.8]})()}}
export function stepTrail(h,dt){const T=h.trail,B=h.B,a=h.act,sty=B.moves,on=a&&!(h.dead>=0)&&a.A.hit!==-1&&!a.A.proj&&!a.A.nova&&!a.A.free&&([].concat(a.A.hit).some(x=>a.t>x-.075&&a.t<x+.1)||a.n==='spin'&&a.t>.17&&a.t<.84);
 const src=sty==='dual'&&(a&&a.n==='d2')?B.lH:null;
 /* follow the blade's arc: fill the gap between frames by turning the blade, not by cutting straight across */
 if(on&&dt>0){const Mw=src?mA.copy(src.matrixWorld).multiply(mC.makeTranslation(0,-.07,0)):B.w.matrixWorld;vT.set(...B.tip).applyMatrix4(Mw);vB.set(...B.base).lerp(vC.set(...B.tip),.55).applyMatrix4(Mw);const l0=T.h[0];
  if(l0&&l0[2]>.6){const d0=l0[0].clone().sub(l0[1]),d1=vT.clone().sub(vB),n=Math.min(8,1+Math.ceil(d0.angleTo(d1)/.18));for(let k=1;k<n;k++){const u=k/n,base=l0[1].clone().lerp(vB,u),dir=d0.clone().lerp(d1,u).setLength(d0.length()+(d1.length()-d0.length())*u);T.h.unshift([base.clone().add(dir),base,1])}}T.h.unshift([vT.clone(),vB.clone(),1])}
 for(const e of T.h)e[2]-=dt*(T.fade||6);T.h=T.h.filter(e=>e[2]>0).slice(0,T.N);
 for(let i=0;i<T.N;i++){const e=T.h[Math.min(i,T.h.length-1)];if(!e){T.pos.fill(0,i*6,i*6+6);T.col.fill(0,i*6,i*6+6);continue}const f=e[2]*e[2]*(1-i/T.N)*(T.a||.6);T.pos.set([e[0].x,e[0].y,e[0].z,e[1].x,e[1].y,e[1].z],i*6);T.col.set([T.c[0]*f,T.c[1]*f,T.c[2]*f,0,0,0],i*6)}
 T.m.geometry.attributes.position.needsUpdate=true;T.m.geometry.attributes.color.needsUpdate=true}
/* ---------- draw-call saver: every rigid part is skinned 100% to its joint, one mesh per material ---------- */
export function batchHero(B,space){const bones=[],groups=new Map(),done=[];const I=new TH.Matrix4();
 const walk=o=>{if(o.userData.noMerge)return;for(const c of o.children)walk(c);
  if(!o.isMesh||o.userData.dyn||o.children.length||B.pulse.includes(o))return;const par=o.parent;let bi=bones.indexOf(par);if(bi<0)bi=bones.push(par)-1;
  o.updateMatrix();const src=o.geometry,g=new TH.BufferGeometry();for(const k of ['position','normal','uv'])g.setAttribute(k,src.attributes[k].clone());
  const n=g.attributes.position.count;g.setIndex(src.index?Array.from(src.index.array):[...Array(n).keys()]);g.applyMatrix4(o.matrix);
  const si=new Uint16Array(n*4),sw=new Float32Array(n*4);for(let i=0;i<n;i++){si[i*4]=bi;sw[i*4]=1}g.setAttribute('skinIndex',new TH.BufferAttribute(si,4));g.setAttribute('skinWeight',new TH.BufferAttribute(sw,4));
  let l=groups.get(o.material);if(!l)groups.set(o.material,l=[]);l.push(g);done.push(o)};
 walk(B.root);for(const o of done){o.parent.remove(o);o.geometry.dispose()}
 const skel=new TH.Skeleton(bones,bones.map(()=>new TH.Matrix4()));B.skin=[];
 for(const [mat,l] of groups){const g=mergeGeometries(l);l.forEach(x=>x.dispose());const m=new TH.SkinnedMesh(g,mat);m.bind(skel,I);m.castShadow=m.receiveShadow=true;m.frustumCulled=false;space.add(m);B.skin.push(m)}
 B.skel=skel}
