/* Hellish dressing for elite monsters: burning feet, a scorched rune ring and obsidian shards circling them.
   One instanced mesh per ingredient for all elites together, so it costs three draw calls. */
import * as TH from 'three';
import {mobHeight} from './painted_mobs.js';
const HOT={shaman:[0x30ff60,0xc0ffa0],boss:[0xff4a08,0xffc040],elite:[0xff1420,0xff8040],lord:[0xa030ff,0xf0a0ff]};
let K=null;const M4=new TH.Matrix4(),P=new TH.Vector3(),Q=new TH.Quaternion(),E=new TH.Euler(),S=new TH.Vector3(),C=new TH.Color();
function ringTex(){const c=document.createElement('canvas');c.width=c.height=128;const g=c.getContext('2d');g.translate(64,64);const r=g.createRadialGradient(0,0,8,0,0,62);r.addColorStop(0,'rgba(255,255,255,.75)');r.addColorStop(.6,'rgba(255,255,255,.22)');r.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=r;g.fillRect(-64,-64,128,128);g.strokeStyle='#fff';g.lineWidth=3;for(const q of [56,44]){g.beginPath();g.arc(0,0,q,0,6.3);g.stroke()}g.lineWidth=2.5;g.beginPath();for(let i=0;i<=5;i++){const a=i*4*Math.PI/5-Math.PI/2;g[i?'lineTo':'moveTo'](Math.cos(a)*44,Math.sin(a)*44)}g.stroke();return new TH.CanvasTexture(c)}
function init(scene){const inst=(g,m,n)=>{const q=new TH.InstancedMesh(g,m,n);q.frustumCulled=false;q.count=0;q.setColorAt(0,C.set(0xffffff));scene.add(q);return q},add={transparent:true,blending:TH.AdditiveBlending,depthWrite:false,fog:false};
 /* a flame tongue: wide and bright low down, fading to nothing at a swaying tip */
 const f=new TH.LatheGeometry([[.12,0],[.44,.12],[.5,.28],[.36,.52],[.17,.78],[.01,1]].map(p=>new TH.Vector2(...p)),8);{const p=f.attributes.position,c=new Float32Array(p.count*3);for(let i=0;i<p.count;i++){const y=p.getY(i),k=Math.pow(1-y,1.5)*Math.min(1,.25+y*5);c.fill(k,i*3,i*3+3);p.setX(i,p.getX(i)+Math.sin(y*3)*.12*y)}f.setAttribute('color',new TH.BufferAttribute(c,3))}const r=new TH.PlaneGeometry(2,2);r.rotateX(-Math.PI/2);
 K={f:inst(f,new TH.MeshBasicMaterial({color:0xffffff,opacity:.62,vertexColors:true,side:TH.DoubleSide,...add}),340),s:inst(new TH.OctahedronGeometry(1),new TH.MeshPhongMaterial({color:0x2a2030,specular:0xffffff,shininess:60,flatShading:true}),140),r:inst(r,new TH.MeshBasicMaterial({map:ringTex(),opacity:.85,...add}),24)}}
const put=(m,i,x,y,z,sx,sy,sz,rx,ry,rz,c)=>{M4.compose(P.set(x,y,z),Q.setFromEuler(E.set(rx,ry,rz)),S.set(sx,sy,sz));m.setMatrixAt(i,M4);m.setColorAt(i,C.set(c))};
export function elites(scene,list,drawn,t,q){if(!K)init(scene);let nf=0,ns=0,nr=0;const nfl=q?12:6;
 for(const e of list){if(nr>=24)break;if(!(e.el||e.mb)||e.chk>0||e.cx||!drawn.has(e))continue;const [c,c2]=HOT[e.el]||HOT.boss,H=Math.min(7,mobHeight(e)),r=.3+H*.24,sd=(e.id||e.hx*7+e.hy)%97;
  put(K.r,nr++,e.x,.07,e.y,r*1.75,1,r*1.75,0,t*.5+sd,0,c);
  for(let i=0;i<nfl&&nf<340;i++){const a=i/nfl*6.283+sd,fk=.6+.4*Math.sin(t*11+i*2.3+sd)+.25*Math.sin(t*23+i*5),h=(.45+H*.26)*fk;put(K.f,nf++,e.x+Math.cos(a)*r,.02,e.y+Math.sin(a)*r,.3+H*.06,Math.max(.1,h),.3+H*.06,Math.sin(t*5+i)*.12,a,Math.cos(t*6+i)*.12,i&1?c:c2)}
  /* sparks climbing off the body */
  for(let i=0;i<(q?6:0)&&nf<340;i++){const k=(t*(.5+i*.07)+i*.17+sd)%1,a=i*2.1+t*1.3;put(K.f,nf++,e.x+Math.cos(a)*r*(.75-k*.3),.2+k*(H+.5),e.y+Math.sin(a)*r*(.75-k*.3),.07*(1-k)+.02,.18*(1-k)+.03,.07*(1-k)+.02,0,a,0,c2)}
  const n=q?5:3;for(let i=0;i<n&&ns<140;i++){const a=t*.9+i/n*6.283+sd,b=.11+H*.028;put(K.s,ns++,e.x+Math.cos(a)*r*1.45,H*.55+Math.sin(t*1.7+i*2)*.18,e.y+Math.sin(a)*r*1.45,b*.45,b*1.7,b*.45,.35,-a,.5,0xffffff)}}
 for(const [m,n] of [[K.f,nf],[K.s,ns],[K.r,nr]]){m.count=n;if(n){m.instanceMatrix.needsUpdate=true;m.instanceColor.needsUpdate=true}}}
