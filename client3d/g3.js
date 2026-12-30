import * as TH from 'three';
import {makeLoadScreen} from './loadslime.js';
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import {RoomEnvironment} from 'three/examples/jsm/environments/RoomEnvironment.js';
import {genBody,genHead,mkRig,geoFrom,cacheGet,cachePut} from './sculpt.js';
import SCW_SRC from './sculpt.worker.str.js';
import {heroLook,makeHero,disposeHero,adopt,stepGameHero} from './hero3d.js';
import {makeMobs,MOB,mobHeight} from './painted_mobs.js';
import {makeCrowd,guardLook,botLook,netLk} from './crowd.js';
import {GT,KIT} from './painted_kit.js';
import {makeTown} from './town.js';
import {elites} from './elites.js';
/* Dark Portals 3D renderer (optional). Reads the game's state (map, objs, buildings, E, P ...) and draws it with code-made graphics.
   Slice 1: ground, props, buildings, player body, ~25 mobs (other types fall back to their 2D sprite as a billboard), overlay labels. */
const G=window.G3;
const hs=(x,y)=>{let n=Math.sin(x*127.1+y*311.7)*43758.5453;return n-Math.floor(n)};
const sm=t=>t*t*(3-2*t);
function vn(x,y){const ix=Math.floor(x),iy=Math.floor(y),fx=sm(x-ix),fy=sm(y-iy);const a=hs(ix,iy),b=hs(ix+1,iy),c=hs(ix,iy+1),d=hs(ix+1,iy+1);return a+(b-a)*fx+(c-a)*fy+(a-b-c+d)*fx*fy}
const fbm=(x,y,o=4)=>{let s=0,a=.5,f=1;for(let i=0;i<o;i++){s+=a*vn(x*f,y*f);a/=2;f*=2}return s};
const mix=(a,b,t)=>a+(b-a)*t,cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x));
let R,scene,cam3,hemi,sun,ready=false,cv3,hero;
const SPR=11; /* longest spell reach is ~10 tiles: nothing further matters for play */
const QS=[{n:'Low',sight:.85,mobs:10,bills:6,shadow:0,pr:1.25,grass:.4,ppt:12},{n:'Medium',sight:1,mobs:20,bills:12,shadow:1024,pr:2,grass:1,ppt:20},{n:'High',sight:1.1,mobs:36,bills:24,shadow:2048,pr:2.5,grass:2,ppt:28}];
let qSel='auto',qLv=2,qCap=2,qT=0,ema=16;try{qSel=localStorage.getItem('dp.g3q')||'auto';if(qSel!=='auto')qLv=Math.max(0,['low','med','high'].indexOf(qSel))}catch(e){}
const mats=[];
function ramp(steps){const d=new Uint8Array(steps.map(v=>Math.round(v*255)));const t=new TH.DataTexture(d,steps.length,1,TH.RedFormat);t.minFilter=t.magFilter=TH.NearestFilter;t.needsUpdate=true;return t}
let RAMP;
function M(o){const m=new TH.MeshToonMaterial(o);m.gradientMap=RAMP;return m}
const colN=(s)=>new TH.Color(s);
/* ------------ ground (procedural painterly texture per 16x16-tile chunk) ------------ */
const CH=16;
const BASE={0:[22,58,108],1:[52,124,152],2:[200,176,116],3:[58,98,44],4:[36,70,38],5:[128,98,60],6:[140,136,128],7:[96,98,104],8:[40,42,56],9:[60,62,72]};
const BGR=[[58,98,44],[222,230,242],[128,140,110],[72,68,68],[216,186,112],[178,110,70],[38,122,54],[66,88,50]],BFO=[[36,70,38],[192,206,226],[100,116,96],[50,46,48],[192,162,94],[152,90,58],[24,92,46],[48,64,44]];
function tcol(x,y){x=cl(x,0,MW-1);y=cl(y,0,MH-1);const t=map[y*MW+x];if(t===3)return BGR[biomeAt(x,y)]||BASE[3];if(t===4)return BFO[biomeAt(x,y)]||BASE[4];return BASE[t]||BASE[3]}
const tt=(x,y)=>map[cl(y,0,MH-1)*MW+cl(x,0,MW-1)];
const hgt=t=>t===0?-.55:t===1?-.22:0;
const chunks=new Map(),jobs=[];
/* paint a chunk texture; yields every few rows so the game never hitches */
function* paintChunk(cx,cy,PPT,detail,ctxOut){
 const PX=CH*PPT,c=ctxOut.canvas,g2=c.getContext('2d'),im=g2.createImageData(PX,PX),d=im.data,x0=cx*CH,y0=cy*CH;
 for(let py=0;py<PX;py++){
  for(let px=0;px<PX;px++){
   const wx=x0+px/PPT,wy=y0+py/PPT;
   const wxw=wx+(vn(wx*.9+3,wy*.9)-.5)*.7,wyw=wy+(vn(wx*.9,wy*.9+7)-.5)*.7;
   const fx=wxw-.5,fy=wyw-.5,i0=Math.floor(fx),j0=Math.floor(fy);let tx=fx-i0,ty=fy-j0;tx=sm(cl((tx-.5)*2+.5));ty=sm(cl((ty-.5)*2+.5));
   const a=tcol(i0,j0),b=tcol(i0+1,j0),c2=tcol(i0,j0+1),dd=tcol(i0+1,j0+1);
   let r=mix(mix(a[0],b[0],tx),mix(c2[0],dd[0],tx),ty),gg=mix(mix(a[1],b[1],tx),mix(c2[1],dd[1],tx),ty),bl=mix(mix(a[2],b[2],tx),mix(c2[2],dd[2],tx),ty);
   const n1=fbm(wx*.7,wy*.7,3),n2=detail?fbm(wx*3.1+5,wy*3.1,2):.5;
   const k=.78+n1*.5+(n2-.5)*.22;r*=k;gg*=k;bl*=k;
   const tc=tt(Math.floor(wx),Math.floor(wy));
   if(tc<=1){const w=Math.sin(wx*6+wy*3+n2*5)*.5+.5,hl=Math.pow(w,6)*(tc===0?.25:.35);r+=hl*120;gg+=hl*150;bl+=hl*160}
   else if(tc===3||tc===4){const dk=cl((vn(wx*.3-5,wy*.3+2)-.55)*3);r*=1-dk*.25;gg*=1-dk*.2}
   const o=(py*PX+px)*4;d[o]=r;d[o+1]=gg;d[o+2]=bl;d[o+3]=255}
  if(detail&&(py&7)===7)yield}
 g2.putImageData(im,0,0);
 if(!detail)return;
 for(let j=0;j<CH;j++){for(let i=0;i<CH;i++){const X=x0+i,Y=y0+j;if(X<0||Y<0||X>=MW||Y>=MH)continue;const t=map[Y*MW+X];if(t===0||t===1)continue;const h0=hs(X,Y);
  if(t===3||t===4){const n=t===3?6:9;for(let k=0;k<n;k++){const hx=hs(X+k*.37,Y*1.3+k),hy=hs(X*1.7+k,Y+k*.61);g2.strokeStyle=hs(k,X*Y)<.5?'rgba(120,170,70,.5)':'rgba(25,55,28,.5)';g2.lineWidth=1.2;g2.beginPath();const px=(i+hx)*PPT,py=(j+hy)*PPT;g2.moveTo(px,py);g2.lineTo(px+(hx-.5)*4,py-4-hy*4);g2.stroke()}
   if(h0>.94){g2.fillStyle=['#c8b050','#b05078','#d8d8c8'][(X+Y)%3];g2.beginPath();g2.arc((i+.5)*PPT,(j+.5)*PPT,2,0,7);g2.fill()}}
  else if(t===5||t===7||t===8||t===6){if(h0>.75){g2.fillStyle=t===5?'rgba(150,120,80,.7)':'rgba(120,122,128,.7)';g2.beginPath();g2.ellipse((i+hs(X,Y+1))*PPT,(j+hs(X+2,Y))*PPT,2+hs(X,Y+4)*2,1.5+hs(X+4,Y)*1.5,0,0,7);g2.fill()}
   if(t===5&&hs(X+3,Y)>.62){const px=(i+.5)*PPT,py=(j+.5)*PPT,v=96+hs(X,Y+9)*40;g2.save();g2.translate(px,py);g2.rotate((hs(X,Y)-.5)*.9);const gr=g2.createLinearGradient(0,-PPT*.3,0,PPT*.3);gr.addColorStop(0,`rgb(${v+16},${v+14},${v+8})`);gr.addColorStop(1,`rgb(${v-18},${v-18},${v-14})`);g2.fillStyle=gr;g2.beginPath();g2.ellipse(0,0,PPT*(.34+hs(X+5,Y)*.2),PPT*.26,0,0,7);g2.fill();g2.strokeStyle='rgba(20,20,15,.45)';g2.lineWidth=1.2;g2.stroke();g2.restore()}
   if(t===6||t===7){g2.strokeStyle='rgba(20,20,25,.28)';g2.lineWidth=1;g2.strokeRect(i*PPT+1,j*PPT+1,PPT-2,PPT-2)}}}
  if((j&3)===3)yield}}
function runGen(gen){let r;do{r=gen.next()}while(!r.done&&false);return r}
function makeChunk(cx,cy){
 const x0=cx*CH,y0=cy*CH;
 const lo=document.createElement('canvas');lo.width=lo.height=CH*4;const gl=paintChunk(cx,cy,4,false,{canvas:lo});while(!gl.next().done);
 const tex=new TH.CanvasTexture(lo);tex.colorSpace=TH.SRGBColorSpace;tex.anisotropy=4;
 const N=CH*2,geo=new TH.PlaneGeometry(CH,CH,N,N),p=geo.attributes.position;
 for(let v=0;v<p.count;v++){const wx=x0+p.getX(v)+CH/2,wy=y0-p.getY(v)+CH/2,fx=wx-.5,fy=wy-.5,i0=Math.floor(fx),j0=Math.floor(fy),tx=sm(fx-i0),ty=sm(fy-j0);
  p.setZ(v,mix(mix(hgt(tt(i0,j0)),hgt(tt(i0+1,j0)),tx),mix(hgt(tt(i0,j0+1)),hgt(tt(i0+1,j0+1)),tx),ty))}
 geo.rotateX(-Math.PI/2);geo.computeVertexNormals();
 const mat=M({map:tex}),mesh=new TH.Mesh(geo,mat);mesh.position.set(x0+CH/2,0,y0+CH/2);mesh.receiveShadow=true;scene.add(mesh);
 const W=[];for(let j=0;j<CH;j++)for(let i=0;i<CH;i++){const X=x0+i,Y=y0+j;if(X>=0&&Y>=0&&X<MW&&Y<MH&&map[Y*MW+X]===9)W.push([X,Y])}
 let wm=null;if(W.length){const im2=new TH.InstancedMesh(new TH.BoxGeometry(1,1.8,1),M({map:brickTex()}),W.length),m4=new TH.Matrix4();W.forEach(([X,Y],k)=>{m4.setPosition(X+.5,.9,Y+.5);im2.setMatrixAt(k,m4)});im2.castShadow=im2.receiveShadow=true;scene.add(im2);wm=im2}
 const ch={mesh,tex,wm,dead:false};
 /* hi-res pass, spread over many frames */
 const hi=document.createElement('canvas');const pp=QS[qLv].ppt;hi.width=hi.height=CH*pp;ch.job=paintChunk(cx,cy,pp,true,{canvas:hi});ch.hi=hi;jobs.push(ch);
 return ch}
function stepJobs(){const t0=performance.now();while(jobs.length&&performance.now()-t0<5){const ch=jobs[0];if(ch.dead){jobs.shift();continue}const r=ch.job.next();if(r.done){jobs.shift();const t=new TH.CanvasTexture(ch.hi);t.colorSpace=TH.SRGBColorSpace;t.anisotropy=4;ch.mesh.material.map=t;ch.mesh.material.needsUpdate=true;ch.tex.dispose();ch.tex=t}}}
function dropChunk(ch){ch.dead=true;scene.remove(ch.mesh);ch.mesh.geometry.dispose();ch.mesh.material.dispose();ch.tex.dispose();if(ch.wm){scene.remove(ch.wm);ch.wm.dispose()}if(ch.grass){scene.remove(ch.grass);ch.grass.geometry!==GEO.blade&&ch.grass.geometry.dispose();ch.grass.dispose()}if(ch.batch)killBatch(ch)}
function chunkRebuildAll(){for(const [k,ch] of chunks)dropChunk(ch);chunks.clear();jobs.length=0}
/* grass blades (instanced) standing on grass/forest tiles */
function makeGrass(cx,cy){const q=QS[qLv],per=Math.round(3.5*q.grass);if(per<=0)return null;const x0=cx*CH,y0=cy*CH,pos=[];
 for(let j=0;j<CH;j++)for(let i=0;i<CH;i++){const X=x0+i,Y=y0+j;if(X<0||Y<0||X>=MW||Y>=MH)continue;const t=map[Y*MW+X];if(t!==3&&t!==4)continue;if(solid[Y*MW+X]||objAt.has(Y*MW+X))continue;for(let k=0;k<per;k++)pos.push(X+hs(X*3.1+k,Y*1.7),Y+hs(X*1.3,Y*2.9+k*3),X,Y,t,k)}
 const n=pos.length/6;if(!n)return null;if(!GEO.blade){GEO.blade=new TH.ConeGeometry(.05,.55,3);GEO.blade.translate(0,.275,0);GEO.grassMat=M({color:0xffffff})}
 const im=new TH.InstancedMesh(GEO.blade,GEO.grassMat,n),m4=new TH.Matrix4(),qt=new TH.Quaternion(),e=new TH.Euler(),sc=new TH.Vector3(),p=new TH.Vector3(),c=new TH.Color();
 for(let k=0;k<n;k++){const x=pos[k*6],z=pos[k*6+1],X=pos[k*6+2],Y=pos[k*6+3],t=pos[k*6+4],h=.55+hs(x*9,z*7)*1.0;e.set((hs(x,z)-.5)*.5,hs(z,x)*6.28,(hs(x+1,z)-.5)*.5);qt.setFromEuler(e);sc.set(1,h,1);p.set(x,0,z);m4.compose(p,qt,sc);im.setMatrixAt(k,m4);
  const bio=biomeAt(X,Y),base=(t===3?BGR:BFO)[bio]||[58,98,44],v=.55+hs(x*5,z*3)*.5;c.setRGB(base[0]/255*v*.9,base[1]/255*v*1.05,base[2]/255*v*.85);im.setColorAt(k,c)}
 im.receiveShadow=true;im.frustumCulled=true;scene.add(im);return im}
/* static props (trees/rocks/bushes/anvils) merged per chunk: a handful of draw calls instead of hundreds */
const propIdx=new Map();let propN=0;const STAT={tree:1,rock:1,bush:1,anvil:1};
function indexProps(){for(;propN<objs.length;propN++){const o=objs[propN];if(!STAT[o.t])continue;const k=((o.x/CH)|0)+','+((o.y/CH)|0);let a=propIdx.get(k);if(!a)propIdx.set(k,a=[]);a.push(o)}}
let batchMat=null,uPl={value:new TH.Vector3()},uDir={value:new TH.Vector2(.7071,.7071)};
function getBatchMat(){if(batchMat)return batchMat;batchMat=M({vertexColors:true});batchMat.onBeforeCompile=sh=>{sh.uniforms.uPl=uPl;sh.uniforms.uDir=uDir;sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vWP;').replace('#include <project_vertex>','#include <project_vertex>\nvWP=(modelMatrix*vec4(transformed,1.0)).xyz;');
  sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vWP;uniform vec3 uPl;uniform vec2 uDir;').replace('void main() {','void main() {\n float ddx=vWP.x-uPl.x,ddz=vWP.z-uPl.z,sx=(ddx*uDir.x+ddz*uDir.y)*1.4142,px2=abs(ddx*uDir.y-ddz*uDir.x)*1.4142;\n if(sx>-0.4&&sx<10.0&&px2<3.4&&vWP.y>1.3&&mod(floor(gl_FragCoord.x)+floor(gl_FragCoord.y),2.0)<1.0)discard;')};return batchMat}
function buildBatch(cx,cy){const list=propIdx.get(cx+','+cy);if(!list||!list.length)return null;const geos=[],geosB=[],sig=[];
 for(const o of list){const g=OB[o.t](o);g.position.set(o.x+.5,0,o.y+(o.t==='tree'?.9:.5));g.updateMatrixWorld(true);sig.push(o.dead?1:0);
  g.traverse(m=>{if(!m.isMesh)return;let ge=m.geometry.clone();ge.applyMatrix4(m.matrixWorld);if(ge.index)ge=ge.toNonIndexed();ge.deleteAttribute('uv');if(!ge.attributes.normal)ge.computeVertexNormals();
   if(!ge.attributes.color){const c=(m.material.color||new TH.Color(0x888888)),n=ge.attributes.position.count,a=new Float32Array(n*3);for(let i=0;i<n;i++){a[i*3]=c.r;a[i*3+1]=c.g;a[i*3+2]=c.b}ge.setAttribute('color',new TH.BufferAttribute(a,3))}
   (m.material.isMeshBasicMaterial?geosB:geos).push(ge)})}
 const meshes=[];if(geos.length){const mm=new TH.Mesh(mergeGeometries(geos,false),getBatchMat());mm.castShadow=mm.receiveShadow=true;scene.add(mm);meshes.push(mm)}
 if(geosB.length){const mb=new TH.Mesh(mergeGeometries(geosB,false),new TH.MeshBasicMaterial({vertexColors:true,fog:false}));scene.add(mb);meshes.push(mb)}
 return {meshes,sig:sig.join(''),list}}
function killBatch(ch){for(const m of ch.batch.meshes){scene.remove(m);m.geometry.dispose();if(m.material!==batchMat)m.material.dispose()}ch.batch=null}
function batchSig(list){let s='';for(const o of list)s+=o.dead?1:0;return s}
let sightR=26;
function updChunks(){const r=sightR+5,cx0=Math.floor((cam.x-r)/CH),cx1=Math.floor((cam.x+r)/CH),cy0=Math.floor((cam.y-r)/CH),cy1=Math.floor((cam.y+r)/CH);let made=0;indexProps();
 for(let cy=cy0;cy<=cy1;cy++)for(let cx=cx0;cx<=cx1;cx++){if(cx<0||cy<0||cx*CH>=MW||cy*CH>=MH)continue;const k=cx+','+cy;if(!chunks.has(k)&&made<1){const ch=makeChunk(cx,cy);ch.cx=cx;ch.cy=cy;ch.grass=makeGrass(cx,cy);chunks.set(k,ch);made++}}
 for(const [k,ch] of chunks){if(ch.cx<cx0-1||ch.cx>cx1+1||ch.cy<cy0-1||ch.cy>cy1+1){dropChunk(ch);chunks.delete(k)}}
 let built=0;for(const [k,ch] of chunks){if(!ch.batch&&!ch.nob&&built<1){const b=buildBatch(ch.cx,ch.cy);if(b)ch.batch=b;else ch.nob=true;built++}
  else if(ch.batch&&(G.fr&31)===0&&batchSig(ch.batch.list)!==ch.batch.sig&&built<1){killBatch(ch);built++}}
 stepJobs()}
/* ------------ code-drawn textures ------------ */
let BT=null;
function brickTex(){if(BT)return BT;const c=document.createElement('canvas');c.width=c.height=256;const g=c.getContext('2d');g.fillStyle='#1b2024';g.fillRect(0,0,256,256);for(let r=0;r<8;r++){const off=(r%2)*32;for(let k=-1;k<5;k++){const v=70+hs(k,r)*34;g.fillStyle=`rgb(${v-4},${v+6},${v+14})`;g.fillRect(k*64+off+2,r*32+2,60,28);const gr=g.createLinearGradient(0,r*32,0,r*32+32);gr.addColorStop(0,'rgba(255,255,255,.12)');gr.addColorStop(1,'rgba(0,0,0,.25)');g.fillStyle=gr;g.fillRect(k*64+off+2,r*32+2,60,28)}}
 const t=new TH.CanvasTexture(c);t.colorSpace=TH.SRGBColorSpace;t.wrapS=t.wrapT=TH.RepeatWrapping;return BT=t}
let WT_=null,RT=null;
function woodTex(){if(WT_)return WT_;const c=document.createElement('canvas');c.width=c.height=128;const g=c.getContext('2d');for(let i=0;i<6;i++){const v=hs(i,3)*22;g.fillStyle=`rgb(${116+v},${80+v*.6},${48+v*.3})`;g.fillRect(0,i*21.3,128,21.3);g.fillStyle='rgba(20,10,5,.65)';g.fillRect(0,i*21.3,128,2);for(let k=0;k<10;k++){g.strokeStyle=`rgba(40,22,10,${.1+hs(k,i)*.18})`;g.beginPath();let y=i*21.3+hs(i,k)*21;g.moveTo(0,y);for(let x=0;x<=128;x+=16){y+=(hs(x,k+i)-.5)*1.5;g.lineTo(x,y)}g.stroke()}}
 const t=new TH.CanvasTexture(c);t.colorSpace=TH.SRGBColorSpace;t.wrapS=t.wrapT=TH.RepeatWrapping;return WT_=t}
function roofTex(){if(RT)return RT;const c=document.createElement('canvas');c.width=c.height=128;const g=c.getContext('2d');g.fillStyle='#222';g.fillRect(0,0,128,128);for(let r=0;r<8;r++){for(let k=0;k<5;k++){const v=hs(k,r)*30;g.fillStyle=`rgb(${150+v},${70+v*.5},${50+v*.3})`;g.beginPath();g.roundRect?g.roundRect(k*28+(r%2)*14-6,r*16,28,16,6):g.rect(k*28+(r%2)*14-6,r*16,28,16);g.fill();g.strokeStyle='rgba(0,0,0,.4)';g.stroke()}}
 const t=new TH.CanvasTexture(c);t.colorSpace=TH.SRGBColorSpace;t.wrapS=t.wrapT=TH.RepeatWrapping;return RT=t}
function boxUV(g,ox,oy,oz,s=.5){const p=g.attributes.position,n=g.attributes.normal,uv=g.attributes.uv;for(let i=0;i<p.count;i++){const x=p.getX(i)+ox,y=p.getY(i)+oy,z=p.getZ(i)+oz,ax=Math.abs(n.getX(i)),ay=Math.abs(n.getY(i));if(ay>.5)uv.setXY(i,x*s,z*s);else if(ax>.5)uv.setXY(i,z*s,y*s);else uv.setXY(i,x*s,y*s)}}
/* ------------ geometry helpers ------------ */
function noisy(g,amp,sc){const p=g.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),n=fbm(x*sc+3.1,z*sc+y*sc,3)-.5,k=1+n*amp;p.setXYZ(i,x*k,y*k,z*k)}}
function paint(g,fn){const p=g.attributes.position,c=new Float32Array(p.count*3);for(let i=0;i<p.count;i++){const q=fn(p.getX(i),p.getY(i),p.getZ(i));c[i*3]=q[0];c[i*3+1]=q[1];c[i*3+2]=q[2]}g.setAttribute('color',new TH.BufferAttribute(c,3));return g}
const flat=g=>{const n=g.toNonIndexed();n.computeVertexNormals();return n};
const rg=(a,b,t)=>a.map((v,i)=>(v+(b[i]-v)*t)/255);
function pt(g,geo,m,x=0,y=0,z=0,rx=0,ry=0,rz=0,cast=true){const o=new TH.Mesh(geo,m);o.position.set(x,y,z);o.rotation.set(rx,ry,rz);o.castShadow=cast;g.add(o);return o}
/* ------------ props ------------ */
const GEO={};
const canopyMat=()=>GEO.cm||(GEO.cm=M({vertexColors:true})),barkMat=()=>GEO.bm||(GEO.bm=M({color:0x4a3626}));
const BIOTREE=[[[14,44,30],[56,98,48]],[[40,70,70],[170,200,200]],[[50,70,44],[110,130,90]],[[30,28,30],[70,56,50]],[[120,110,40],[190,170,70]],[[100,60,40],[170,100,60]],[[10,70,36],[40,140,60]],[[40,56,36],[80,100,58]]];
function treeGeo(bio,v){const k='t'+bio+'_'+v;if(GEO[k])return GEO[k];const [lo,hi]=BIOTREE[bio]||BIOTREE[0],gs=[];let sd=v*97+bio;const r=()=>{sd=(sd*16807)%2147483647;return sd/2147483647};
 if(bio===1||bio===2&&v%2||v===3){for(let i=0;i<5;i++){const g=new TH.ConeGeometry(1.4*(1-i*.17),1.5,7);g.translate(0,1.3+i*.85,0);noisy(g,.3,2);gs.push(paint(flat(g),(a,b,c)=>rg(lo,hi,cl((b-.4)/4.5+fbm(a,c,2)*.3))))}return GEO[k]={leaf:mergeGeometries(gs),h:5,pine:1}}
 if(bio===3||bio===5&&v===1){return GEO[k]={leaf:null,h:3.4,dead:1}}
 const n=5+((r()*3)|0);for(let i=0;i<n;i++){const g=new TH.IcosahedronGeometry(1.15+r()*.8,1);g.scale(1.25,.75,1.25);g.translate((r()-.5)*2.4,3.0+r()*1.1,(r()-.5)*2.4);noisy(g,.55,1.3);gs.push(paint(flat(g),(a,b,c)=>rg(lo,hi,cl((b-2.2)/2.4+(fbm(a*.8,c*.8,2)-.5)*.5))))}
 return GEO[k]={leaf:mergeGeometries(gs),h:4.4}}
function mkTree(o){const bio=biomeAt(o.x,o.y),v=((hs(o.x,o.y)*4)|0)%4,td=treeGeo(bio,v),g=new TH.Group(),s=.55+hs(o.x+1,o.y)*.3;
 if(o.dead){pt(g,new TH.CylinderGeometry(.25,.35,.5,6),barkMat(),0,.25,0);g.scale.setScalar(1);return g}
 pt(g,new TH.CylinderGeometry(.14,.3,td.pine?1.4:3.2,7),barkMat(),0,td.pine?.7:1.6,0);
 if(td.dead){for(let i=0;i<4;i++){const b=pt(g,new TH.CylinderGeometry(.04,.1,1.5,5),barkMat(),0,2.2,0);b.rotation.set((hs(i,o.x)-.5)*1.4,i*1.7,.9)}}
 else pt(g,td.leaf,canopyMat(),0,0,0);g.scale.setScalar(s);g.rotation.y=hs(o.x,o.y+3)*6.28;return g}
const ORE={copper:0xc47a44,iron:0x8c909a,coal:0x2c2c32,gold:0xe2b432,tin:0xb8bcc4,silver:0xdfe6ee,mithril:0x6aa0e8,adamant:0x58b86a,rune:0x58d8e0};
function mkRock(o){const g=new TH.Group(),ore=ORE[o.ore];const d=new TH.DodecahedronGeometry(.5,0);noisy(d,.45,2);d.scale(1,.8,1);const base=o.dead?[70,70,76]:[100,102,108];const m=pt(g,paint(flat(d),(a,b,c)=>rg(base.map(v=>v*.8),base.map(v=>v*1.2),cl(b+.5))),canopyMat(),0,.32,0);m.rotation.y=hs(o.x,o.y)*6;
 if(ore&&!o.dead)for(let i=0;i<5;i++){const c=pt(g,new TH.OctahedronGeometry(.1,0),new TH.MeshBasicMaterial({color:ore,fog:false}),(hs(i,o.x)-.5)*.6,.2+hs(o.y,i)*.4,(hs(i+9,o.y)-.5)*.6);}
 g.position.y=0;return g}
function mkBush(o){const g=new TH.Group(),gs=[];for(let i=0;i<4;i++){const q=new TH.IcosahedronGeometry(.4+hs(o.x+i,o.y)*.2,1);q.scale(1.2,.8,1.2);q.translate((hs(i,o.x)-.5)*.8,.3,(hs(o.y,i)-.5)*.8);noisy(q,.5,1.8);gs.push(paint(flat(q),(a,b,c)=>rg(o.dead?[60,50,30]:[16,56,32],o.dead?[110,90,50]:[54,104,48],cl(b/.8))))}pt(g,mergeGeometries(gs),canopyMat());return g}
function mkChest(o){const g=new TH.Group(),w=M({map:woodTex()}),i=M({color:0x2b2f36});pt(g,new TH.BoxGeometry(.7,.4,.5),w,0,.2,0);const lid=pt(g,new TH.CylinderGeometry(.25,.25,.7,8,1,false,0,Math.PI),w,0,.4,0,0,0,Math.PI/2);lid.rotation.set(0,Math.PI/2,Math.PI/2);lid.rotation.order='YXZ';lid.rotation.set(0,0,Math.PI/2);lid.rotation.y=Math.PI/2;if(o.dead){lid.rotation.x=-.9;lid.position.y=.45}
 pt(g,new TH.BoxGeometry(.1,.1,.06),new TH.MeshBasicMaterial({color:0xffd36b}),0,.35,.26);if(!o.dead)g.userData.emit={c:0xffd070,i:3,r:3,y:.8};return g}
function mkGate(o){const g=new TH.Group(),st=M({map:brickTex()});for(const x of [-.55,.55]){const b=new TH.BoxGeometry(.4,2.4,.5);boxUV(b,o.x+x,1.2,o.y);pt(g,b,st,x,1.2,0)}const t=new TH.BoxGeometry(1.7,.4,.55);boxUV(t,o.x,2.5,o.y);pt(g,t,st,0,2.5,0);
 const pm=new TH.MeshBasicMaterial({color:0x8a3aff,transparent:true,opacity:.6,blending:TH.AdditiveBlending,depthWrite:false,fog:false,side:TH.DoubleSide});const p=pt(g,new TH.PlaneGeometry(.9,2.1),pm,0,1.15,0,0,0,0,false);p.userData.pulse=1;g.userData.emit={c:0x9a50ff,i:10,r:7,y:1.4};return g}
function mkFire(o){const g=new TH.Group();for(let i=0;i<6;i++){const a=i/6*6.283;pt(g,new TH.CylinderGeometry(.06,.07,.7,6),M({color:0x4a3322}),Math.cos(a)*.25,.1,Math.sin(a)*.25,0,-a,1.25)}
 const fm=(c,op)=>new TH.MeshBasicMaterial({color:c,transparent:true,opacity:op,blending:TH.AdditiveBlending,depthWrite:false,fog:false});const fl=[];[[0xff5a10,.75,.34,.9],[0xffa020,.8,.22,.65],[0xfff0a0,.9,.12,.4]].forEach(([c,op,r,h],i)=>{const m=pt(g,new TH.ConeGeometry(r,h,7),fm(c,op),0,h/2+.08,0,0,0,0,false);m.userData={fl:i};fl.push(m)});
 g.userData.emit={c:0xff8a30,i:22,r:10,y:1};return g}
function mkAnvil(o){const g=new TH.Group(),m=M({color:0x3a3d46});pt(g,new TH.BoxGeometry(.5,.3,.3),m,0,.15,0);pt(g,new TH.BoxGeometry(.7,.18,.3),m,0,.42,0);pt(g,new TH.ConeGeometry(.12,.3,4),m,.45,.42,0,0,0,-Math.PI/2);return g}
function mkShroom(o){const g=new TH.Group();pt(g,new TH.CylinderGeometry(.06,.09,.3,6),M({color:0xd8e8e0}),0,.15,0);const c=pt(g,new TH.SphereGeometry(.22,8,6,0,6.283,0,1.6),new TH.MeshBasicMaterial({color:0x6af0e0,fog:false}),0,.3,0);g.userData.emit={c:0x70fff0,i:2.5,r:3.5,y:.5};return g}
const OB={tree:mkTree,rock:mkRock,bush:mkBush,chest:mkChest,gate:mkGate,fire:mkFire,anvil:mkAnvil,shroom:mkShroom};
const objM=new Map(),DYN={chest:1,gate:1,fire:1,shroom:1};
function updObjs(){const r=sightR+4,seen=new Set();for(const o of objs){if(!DYN[o.t]||Math.abs(o.x-cam.x)>r||Math.abs(o.y-cam.y)>r)continue;if(o.t==='fire'&&(o.dead||(o.exp&&o.exp<=clock)))continue;const f=OB[o.t];seen.add(o);let e=objM.get(o);if(e&&e.dead!==!!o.dead){scene.remove(e.g);objM.delete(o);e=null}
  if(!e){const g=f(o);g.position.set(o.x+.5,0,o.y+(o.t==='gate'?.9:.5));g.traverse(m=>{if(m.isMesh)m.receiveShadow=true});const an=[];g.traverse(m=>{if(m.userData.fl!==undefined||m.userData.pulse)an.push(m)});scene.add(g);e={g,dead:!!o.dead,an,emit:g.userData.emit};objM.set(o,e)}}
 for(const [o,e] of objM)if(!seen.has(o)){scene.remove(e.g);objM.delete(o)}}
/* ------------ buildings ------------ */
const bldM=new Map();

/* ------------ night lighting props: shared materials so one update drives every lamp and window ------------ */
let glowTex=null;function gTex(){if(!glowTex){const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d'),r=x.createRadialGradient(32,32,0,32,32,32);r.addColorStop(0,'rgba(255,255,255,1)');r.addColorStop(.35,'rgba(255,255,255,.45)');r.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=r;x.fillRect(0,0,64,64);glowTex=new TH.CanvasTexture(c)}return glowTex}
let NM=null;function nightMats(){if(!NM)NM={win:new TH.MeshBasicMaterial({color:0x6a5a3a,fog:false}),lamp:new TH.MeshBasicMaterial({color:0x7a6a4a,fog:false}),wglow:new TH.MeshBasicMaterial({map:gTex(),color:0xffb050,transparent:true,opacity:0,blending:TH.AdditiveBlending,depthWrite:false,fog:false,side:TH.DoubleSide}),lglow:new TH.SpriteMaterial({map:gTex(),color:0xffb860,transparent:true,opacity:0,blending:TH.AdditiveBlending,depthWrite:false,fog:false})};return NM}
function nightUpdate(){const m=nightMats(),n=G.dark>.3;m.win.color.setHex(n?0xffc464:0x6a5a3a);m.lamp.color.setHex(n?0xffe0a0:0x7a6a4a);const k=cl((G.dark-.15)*1.5,0,1);m.wglow.opacity=k*.55;m.lglow.opacity=k*.85}
function mkLamp(x,z){const N=nightMats(),g=new TH.Group(),iron=M({color:0x2a2a2e});pt(g,new TH.CylinderGeometry(.05,.07,1.6,6),iron,0,.8,0);pt(g,new TH.CylinderGeometry(.13,.13,.05,6),iron,0,.03,0);pt(g,new TH.BoxGeometry(.24,.3,.24),N.lamp,0,1.72,0,0,0,0,false);pt(g,new TH.ConeGeometry(.2,.16,4),iron,0,1.96,0,0,Math.PI/4,0);pt(g,new TH.BoxGeometry(.3,.04,.3),iron,0,1.54,0);
 const sp=new TH.Sprite(N.lglow);sp.scale.set(2.4,2.4,1);sp.position.y=1.72;g.add(sp);g.position.set(x,0,z);g.userData.lamp=true;return g}
/* buildings, city furniture, signposts and portals (town.js): built when near, a couple per frame, dropped when far */
let TOWN=null;const placeM=new Map();
function updBuildings(t,dt){if(!TOWN)TOWN=makeTown({M,boxUV,woodTex,brickTex,roofTex,nightMats,mkLamp,gTex});const R=sightR+8;let bud=2;
 const keep=new Set(),see=(o,x,y,key,make,r=R)=>{if(Math.abs(x-cam.x)>r||Math.abs(y-cam.y)>r)return;let e=placeM.get(o);if(e&&e.key!==key){scene.remove(e.g);TOWN.free(e.g);placeM.delete(o);e=null}if(!e){if(bud<=0)return;bud--;const g=make();scene.add(g);placeM.set(o,e={g,key})}keep.add(o);if(e.g.userData.tick)e.g.userData.tick(t,dt,G.dark)};
 for(const p of PTS)see(p,p.x,p.y,p.x+','+p.y+PT.open,()=>TOWN.portal(p,PT.open),R+6);
 for(const b of buildings){see(b,b.x,b.y,'b',()=>TOWN.building(b));const e=placeM.get(b);if(e)bldM.set(b,e.g);else bldM.delete(b)}
 for(const q of DECOR)see(q,q.x,q.y,'d',()=>TOWN.decor(q));for(const q of roadSigns())see(q,q.x,q.y,'s',()=>TOWN.sign(q));
 for(const [o,e] of placeM)if(!keep.has(o)){scene.remove(e.g);TOWN.free(e.g);placeM.delete(o);bldM.delete(o)}
 TOWN.tick(t)}
/* ------------ characters (articulated body: head, torso, upper/lower arms, hands, thighs, shins, boots) ------------ */
const ARM_STYLE=lv=>lv<=0?0:lv<=2?1:lv<=5?2:3;
function hexOf(c,def){try{return new TH.Color(c||def)}catch(e){return new TH.Color(def)}}
function mkHuman(o){const grp=new TH.Group(),root=new TH.Group();grp.add(root);const s=o.s||1,fm=o.sex===1,ws=fm?.84:1;
 const skin=M({flatShading:true,color:hexOf(o.skin,'#d9a47e')}),hair=M({color:hexOf(o.hair,'#3a2a1a'),flatShading:true}),shirt=M({flatShading:true,color:hexOf(o.shirt,'#7c3b24')}),pants=M({flatShading:true,color:hexOf(o.pants,'#3a3226')}),boot=M({color:0x2a1d18}),metal=M({color:0xaab2bd});
 const arm=o.arm|0,st=ARM_STYLE(arm),tor=st>=2?metal:shirt,tint=M({color:hexOf(o.armc,'#8d98a4').multiplyScalar(st>=3?.68:.5)}),plate=M({color:hexOf(o.armc,'#8d98a4').multiplyScalar(st>=3?.95:.78)}),leath=M({color:0x3a2616});
 const B={};const ad=(par,g,m,x,y,z)=>pt(par,g,m,x,y,z);
 B.hips=new TH.Group();B.hips.position.y=.99*s;root.add(B.hips);
 {const hp=ad(B.hips,new TH.SphereGeometry(.22*s,14,10),pants,0,-.01*s,0);hp.scale.set(fm?1.14:1,.72,fm?.88:.82)}
 B.torso=new TH.Group();B.torso.position.y=.1*s;B.hips.add(B.torso);
 const tm=st===0?shirt:st===1?M({color:hexOf(o.armc,'#7c4a24')}):tint;
 {const pr=(fm?[[.001,0],[.15,0],[.165,.08],[.17,.2],[.2,.33],[.235,.45],[.24,.52],[.2,.6],[.1,.64],[.001,.66]]:[[.001,0],[.165,0],[.18,.1],[.2,.22],[.25,.34],[.3,.46],[.3,.53],[.23,.6],[.1,.64],[.001,.66]]).map(([r,y])=>new TH.Vector2(r*s,y*s)),tg=new TH.LatheGeometry(pr,8),t3=new TH.Mesh(tg,tm);t3.scale.set(1,1,.74);t3.castShadow=true;B.torso.add(t3);
  if(false){const sk=new TH.Mesh(new TH.CylinderGeometry(.215*s,.31*s,.3*s,16,1,true),new TH.MeshToonMaterial({color:tm.color,gradientMap:RAMP,side:TH.DoubleSide}),0,0,0);sk.position.set(0,-.1*s,0);sk.scale.z=.85;sk.castShadow=true;B.hips.add(sk)}}
 ad(B.torso,new TH.CylinderGeometry((fm?.185:.23)*s,(fm?.185:.23)*s,.08*s,8),M({color:0x2a1d18}),0,.02*s,0);
 if(st>=2){for(const sx of [-1,1]){ad(B.torso,new TH.SphereGeometry(.15*s,8,6),tint,sx*.3*ws*s,.55*s,0)}}
 if(st===3){ad(B.torso,new TH.BoxGeometry(.4*s,.35*s,.06*s),tint,0,.35*s,.24*s)}
 B.head=new TH.Group();B.head.position.set(0,.7*s,0);B.head.scale.setScalar(.92);B.torso.add(B.head);
 {const hd=ad(B.head,new TH.SphereGeometry(.17*s,16,12),skin,0,.15*s,0);hd.scale.set(.93,1.06,1);const jw=ad(B.head,new TH.SphereGeometry(.11*s,10,8),skin,0,.06*s,.05*s);jw.scale.set(1,.8,.95);ad(B.torso,new TH.CylinderGeometry(.075*s,.085*s,.14*s,10),skin,0,.66*s,0)}
 if(!(o.helm>0)){const hc=ad(B.head,new TH.SphereGeometry(.185*s,10,8,0,6.283,0,1.5),hair,0,.17*s,-.01*s);ad(B.head,new TH.BoxGeometry(.3*s,.26*s,.1*s),hair,0,.12*s,-.12*s)}
 else{const hm=M({color:o.helm>=4?0xd0d6de:o.helm>=2?0x9aa2ae:0x7a6a50});ad(B.head,new TH.SphereGeometry(.2*s,10,8,0,6.283,0,1.7),hm,0,.17*s,0);ad(B.head,new TH.BoxGeometry(.06*s,.22*s,.08*s),hm,0,.1*s,.18*s)}
 const sd=o.seed|0,rr=(k)=>{const v=Math.sin((sd+1)*12.9898+k*78.233)*43758.5453;return v-Math.floor(v)},lite=!!o.lite,hsx=o.hs!=null?o.hs:(o.seed!=null?Math.floor(rr(1)*(fm?9:6)):0);
 const eyeW=new TH.MeshBasicMaterial({color:0xf4efe6}),eyeP=new TH.MeshBasicMaterial({color:0x14110e});
 for(const x of [-.06,.06]){ad(B.head,new TH.SphereGeometry(.03*s,6,5),eyeW,x*s,.17*s,.15*s);ad(B.head,new TH.SphereGeometry(.017*s,5,4),eyeP,x*s,.17*s,.172*s);if(!lite)ad(B.head,new TH.BoxGeometry(.06*s,.012*s,.02*s),hair,x*s,.215*s,.16*s,0,0,-x*1.5)}
 if(!lite){ad(B.head,new TH.ConeGeometry(.022*s,.06*s,4),skin,0,.14*s,.18*s,1.5);ad(B.head,new TH.BoxGeometry(.06*s,.01*s,.01*s),M({color:0x8a3a3a}),0,.095*s,.165*s);for(const x of [-1,1])ad(B.head,new TH.SphereGeometry(.035*s,5,4),skin,x*.17*s,.15*s,0);ad(B.torso,new TH.CylinderGeometry(.07*s,.08*s,.12*s,6),skin,0,.64*s,0);ad(B.torso,new TH.TorusGeometry(.12*s,.03*s,4,10),tm,0,.6*s,0,1.57)}
 if(!(o.helm>0)&&!lite){if(hsx===1)ad(B.head,new TH.BoxGeometry(.32*s,.5*s,.09*s),hair,0,-.02*s,-.15*s);else if(hsx===2){/* bald */ }else if(hsx===3){ad(B.head,new TH.SphereGeometry(.07*s,6,5),hair,0,.12*s,-.2*s);ad(B.head,new TH.ConeGeometry(.05*s,.3*s,5),hair,0,-.06*s,-.23*s,3.0)}else if(hsx===5){const N=10;for(let i=0;i<N;i++){const a=i/N*6.283,r=.13*s,up=.5+.5*Math.cos(a*2+.8);const c=ad(B.head,new TH.ConeGeometry(.07*s,(.2+.13*((i*7)%3)/2)*s,4),hair,Math.sin(a)*r,.3*s,Math.cos(a)*r*.9-.03*s);c.rotation.set(Math.cos(a)*.7,0,-Math.sin(a)*.7)}for(let i=-1;i<=1;i++){const c=ad(B.head,new TH.ConeGeometry(.055*s,.17*s,4),hair,i*.075*s,.25*s,.14*s);c.rotation.set(1.1,0,-i*.35)}const top=ad(B.head,new TH.ConeGeometry(.08*s,.26*s,4),hair,0,.4*s,-.02*s);top.rotation.z=.2}else if(hsx===6){ad(B.head,new TH.SphereGeometry(.1*s,8,6),hair,0,.36*s,-.09*s);ad(B.head,new TH.TorusGeometry(.085*s,.02*s,4,8),hair,0,.36*s,-.09*s)}else if(hsx===7){for(let i=0;i<6;i++){ad(B.head,new TH.SphereGeometry((.055-i*.003)*s,6,5),hair,(i%2?.012:-.012)*s,(.14-i*.085)*s,(-.19-i*.004)*s)}ad(B.head,new TH.BoxGeometry(.28*s,.2*s,.1*s),hair,0,.1*s,-.15*s)}else if(hsx===8){ad(B.head,new TH.BoxGeometry(.36*s,.26*s,.1*s),hair,0,.04*s,-.13*s);for(const k of [-1,1])ad(B.head,new TH.BoxGeometry(.06*s,.26*s,.26*s),hair,k*.17*s,.05*s,-.02*s);ad(B.head,new TH.BoxGeometry(.3*s,.05*s,.04*s),hair,0,.27*s,.15*s)}else if(hsx===4){for(let i=-2;i<=2;i++)ad(B.head,new TH.ConeGeometry(.04*s,.16*s,4),hair,i*.05*s,.36*s,-.02*s,0,0,i*.15)}}
if(fm&&!lite){for(const k of [-1,1]){const bu=ad(B.torso,new TH.SphereGeometry(.085*s,8,6),tm,k*.085*s,.4*s,.15*s);bu.scale.set(1,.9,.85)}ad(B.head,new TH.BoxGeometry(.05*s,.014*s,.012*s),M({color:0xb04a50}),0,.095*s,.166*s);for(const k of [-1,1]){ad(B.head,new TH.BoxGeometry(.04*s,.01*s,.012*s),eyeP,k*.058*s,.19*s,.15*s,0,0,-k*.35);ad(B.head,new TH.BoxGeometry(.012*s,.025*s,.012*s),eyeP,k*.075*s,.15*s,.143*s)}}
  if(o.beard&&!lite&&!fm){ad(B.head,new TH.SphereGeometry(.14*s,7,6),hair,0,.04*s,.07*s);ad(B.head,new TH.BoxGeometry(.2*s,.14*s,.1*s),hair,0,.08*s,.1*s)}
 if(o.hat&&!(o.helm>0)){const hm=M({color:hexOf(o.hatc,'#6a4a2a')});if(o.hat==='wizard'){ad(B.head,new TH.ConeGeometry(.2*s,.55*s,8),hm,0,.5*s,0);ad(B.head,new TH.CylinderGeometry(.3*s,.3*s,.03*s,12),hm,0,.24*s,0)}else if(o.hat==='straw'){ad(B.head,new TH.CylinderGeometry(.32*s,.32*s,.03*s,12),M({color:0xd8c070}),0,.27*s,0);ad(B.head,new TH.CylinderGeometry(.15*s,.17*s,.12*s,8),M({color:0xd8c070}),0,.33*s,0)}else if(o.hat==='hood'){ad(B.head,new TH.SphereGeometry(.21*s,9,7,0,6.283,0,2.1),hm,0,.16*s,-.02*s)}else if(o.hat==='cap'){ad(B.head,new TH.SphereGeometry(.19*s,9,6,0,6.283,0,1.3),hm,0,.2*s,0);ad(B.head,new TH.BoxGeometry(.22*s,.02*s,.12*s),hm,0,.22*s,.2*s)}}
 const limb=(par,x,y,len,rad,m,endm,hand)=>{const up=new TH.Group();up.position.set(x,y,0);par.add(up);ad(up,new TH.CylinderGeometry(rad,rad*.8,len,10),m,0,-len/2,0);ad(up,new TH.SphereGeometry(rad*1.02,10,8),m,0,0,0);
  const lo=new TH.Group();lo.position.y=-len;up.add(lo);ad(lo,new TH.SphereGeometry(rad*.82,8,6),m,0,0,0);ad(lo,new TH.CylinderGeometry(rad*.8,rad*(hand?.6:.6),len,10),m,0,-len/2,0);let ft=null;
  if(hand){const h=new TH.Group();h.position.y=-len;h.rotation.y=x>0?-Math.PI/2:Math.PI/2;lo.add(h);ad(h,new TH.SphereGeometry(rad*.8,8,6),endm,0,-rad*.4,0);if(!o.lite){for(let i=0;i<4;i++)ad(h,new TH.BoxGeometry(rad*.38,rad*1.5,rad*.5),endm,(i-1.5)*rad*.42,-rad*1.5,rad*.1);ad(h,new TH.BoxGeometry(rad*.4,rad*1.1,rad*.45),endm,(x>0?1:-1)*rad*.95,-rad*.8,rad*.4)}}
  else{ft=new TH.Group();ft.position.y=-len;lo.add(ft);ad(ft,new TH.BoxGeometry(rad*2.2,rad*1.0,rad*3.0),endm,0,-rad*.35,rad*.9);ad(ft,new TH.SphereGeometry(rad*1.1,8,6),endm,0,-rad*.4,rad*2.1);ad(ft,new TH.CylinderGeometry(rad*.85,rad*.85,rad*.9,8),endm,0,0,0)}
  return {up,lo,ft}};
 B.aL=limb(B.torso,-.35*ws*s,.58*s,.3*s,.068*s,st>=2?tint:shirt,skin,true);B.aR=limb(B.torso,.35*ws*s,.58*s,.3*s,.068*s,st>=2?tint:shirt,skin,true);
 B.lL=limb(B.hips,-.12*s,-.08*s,.44*s,.088*s,pants,boot,false);B.lR=limb(B.hips,.12*s,-.08*s,.44*s,.088*s,pants,boot,false);
 if(o.boots>0){for(const l of [B.lL,B.lR])ad(l.lo,new TH.CylinderGeometry(.1*s,.09*s,.22*s,7),M({color:o.boots>=3?0x8a8f98:0x6a4a2a}),0,-.3*s,0)}
 if(!lite){for(const a of [B.aL,B.aR]){ad(a.lo,new TH.SphereGeometry(.03*s,5,4),skin,.05*s,-.3*s,.04*s);ad(a.lo,new TH.CylinderGeometry(.075*s,.07*s,.05*s,6),st>=2?metal:M({color:0x4a3a2a}),0,-.25*s,0)}
  for(const l of [B.lL,B.lR]){ad(l.up,new TH.SphereGeometry(.09*s,6,5),st>=2?metal:pants,0,-.44*s,.02*s)}
  ad(B.torso,new TH.BoxGeometry(.07*s,.06*s,.02*s),M({color:0xd9a63a}),0,.02*s,.25*s);ad(B.hips,new TH.BoxGeometry(.1*s,.12*s,.06*s),M({color:0x5a3a22}),.22*s,-.02*s,.04*s);
  if(st>=1){ad(B.torso,new TH.BoxGeometry(.5*s,.1*s,.3*s),tint,0,.62*s,0)}
  {const rg=(y,r,m,t)=>{const q=ad(B.torso,new TH.TorusGeometry(r*s,t*s,5,18),m,0,y*s,0);q.rotation.x=Math.PI/2;q.scale.y=.74;return q};
   rg(.05,.205,leath,.03);
   if(st===1){for(const k of [-1,1]){const sp=ad(B.torso,new TH.BoxGeometry(.045*s,.55*s,.02*s),leath,k*.07*s,.36*s,.19*s);sp.rotation.z=k*.5}for(const a of [B.aL,B.aR])ad(a.lo,new TH.CylinderGeometry(.075*s,.07*s,.14*s,10),leath,0,-.14*s,0)}
   if(st===2){for(let i=0;i<5;i++)rg(.14+i*.095,[.21,.22,.235,.255,.27][i],plate,.011);ad(B.torso,new TH.BoxGeometry(.3*s,.5*s,.025*s),shirt,0,.24*s,.2*s);ad(B.torso,new TH.BoxGeometry(.3*s,.5*s,.025*s),shirt,0,.24*s,-.2*s);ad(B.torso,new TH.TorusGeometry(.1*s,.03*s,5,12),tint,0,.62*s,.01*s).rotation.x=Math.PI/2}
   if(st>=3){const bp=ad(B.torso,new TH.SphereGeometry(.27*s,14,10,0,6.283,0,1.7),plate,0,.18*s,.04*s);bp.scale.set(1.0,1.1,.78);ad(B.torso,new TH.BoxGeometry(.035*s,.42*s,.05*s),plate,0,.38*s,.26*s);
    for(let i=0;i<3;i++)ad(B.hips,new TH.BoxGeometry((.44-i*.04)*s,.07*s,.3*s),i%2?tint:plate,0,(-.06-i*.07)*s,.0);
    for(const k of [-1,1]){const pa=ad(B.torso,new TH.SphereGeometry(.17*s,10,8),plate,k*.31*ws*s,.57*s,0);pa.scale.set(1.15,.7,1.1);const pb=ad(B.torso,new TH.SphereGeometry(.13*s,10,8),tint,k*.33*ws*s,.5*s,0);pb.scale.set(1,.55,1)}
    for(const a of [B.aL,B.aR]){ad(a.lo,new TH.CylinderGeometry(.08*s,.075*s,.2*s,10),plate,0,-.17*s,0);ad(a.up,new TH.SphereGeometry(.075*s,8,6),plate,0,-.28*s,.02*s)}
    for(const l of [B.lL,B.lR]){ad(l.lo,new TH.CylinderGeometry(.1*s,.085*s,.3*s,10),plate,0,-.2*s,.01*s);const kc=ad(l.up,new TH.SphereGeometry(.1*s,8,6),plate,0,-.4*s,.04*s);kc.scale.set(1,.8,1);if(l.ft)ad(l.ft,new TH.BoxGeometry(.19*s,.08*s,.2*s),plate,0,-.03*s,.08*s)}}}
  if(o.helm>=2){ad(B.head,new TH.BoxGeometry(.035*s,.18*s,.03*s),M({color:0x9aa2ae}),0,.15*s,.19*s)}
  if(o.helm>=3){for(const k of [-1,1])ad(B.head,new TH.BoxGeometry(.03*s,.2*s,.16*s),M({color:0x9aa2ae}),k*.17*s,.1*s,.02*s)}
  if(o.helm>=4){ad(B.head,new TH.BoxGeometry(.26*s,.15*s,.05*s),M({color:0xb0b8c4}),0,.06*s,.16*s);ad(B.head,new TH.BoxGeometry(.2*s,.025*s,.02*s),M({color:0x101014}),0,.15*s,.2*s)}
  if(o.helm>=3){ad(B.head,new TH.BoxGeometry(.18*s,.03*s,.02*s),M({color:0x111111}),0,.15*s,.2*s);ad(B.head,new TH.BoxGeometry(.04*s,.16*s,.3*s),M({color:o.helm>=5?0xd04040:0xaab2bd}),0,.38*s,0)}
  if(o.pack||(o.seed!=null&&rr(5)>.7)){ad(B.torso,new TH.BoxGeometry(.32*s,.4*s,.16*s),M({color:0x6a4a2a}),0,.3*s,-.26*s);ad(B.torso,new TH.CylinderGeometry(.09*s,.09*s,.34*s,6),M({color:0x7a5a38}),0,.55*s,-.28*s,0,0,1.57)}
  if(o.apron){ad(B.torso,new TH.BoxGeometry(.38*s,.62*s,.03*s),M({color:hexOf(o.apron,'#e8e0d0')}),0,.1*s,.26*s)}}

 /* stylised low-poly adventurer pass (cloth/leather outfits): big head, cross strap + pauldron, trimmed bracers, collar, tall pale greaves */
 if(!lite&&st<2){B.head.position.y=.72*s;
  const strapC=M({color:0x7a4426}),strapD=M({color:0x4a2a16}),trim=M({color:0xe6dcc8}),red=M({color:0x9a2a2a});
  for(const z of [.185,-.185]){const sb=ad(B.torso,new TH.BoxGeometry(.065*s,.78*s,.03*s),strapC,0,.33*s,z*s);sb.rotation.z=.62*(z>0?1:-1)*-1;sb.scale.z=1}
  const bk=ad(B.torso,new TH.BoxGeometry(.05*s,.06*s,.035*s),M({color:0xd9a63a}),0,.33*s,.19*s);
  const pa=ad(B.torso,new TH.SphereGeometry(.19*s,8,6,0,6.283,0,1.7),M({color:0x4a3228,flatShading:true}),-.36*ws*s,.6*s,0);pa.scale.set(1.15,.8,1.15);const pr=ad(B.torso,new TH.TorusGeometry(.18*s,.016*s,4,10),M({color:0x2e1d18}),-.36*ws*s,.61*s,0);pr.rotation.x=Math.PI/2;pr.scale.y=.9;
  for(const a of [B.aL,B.aR]){ad(a.lo,new TH.CylinderGeometry(.08*s,.072*s,.26*s,8),M({color:0x3a2620,flatShading:true}),0,-.16*s,0);const t1=ad(a.lo,new TH.TorusGeometry(.078*s,.012*s,4,10),trim,0,-.1*s,0);t1.rotation.x=Math.PI/2;const t2=ad(a.lo,new TH.TorusGeometry(.074*s,.012*s,4,10),trim,0,-.22*s,0);t2.rotation.x=Math.PI/2}
  const co=ad(B.torso,new TH.TorusGeometry(.125*s,.02*s,4,12),red,0,.62*s,.02*s);co.rotation.x=Math.PI/2;if(!fm){for(const k of [-1,1]){const pe=ad(B.torso,new TH.SphereGeometry(.11*s,6,5),shirt,k*.11*s,.42*s,.16*s);pe.scale.set(1.1,.85,.7)}for(const y of [.12,.2,.28])ad(B.torso,new TH.BoxGeometry(.2*s,.012*s,.02*s),M({color:0xb4a898,flatShading:true}),0,y*s,(.2-y*.1)*s)}
  if(!(o.boots>0)){for(const l of [B.lL,B.lR]){ad(l.lo,new TH.CylinderGeometry(.092*s,.082*s,.26*s,6),M({color:0x2e1d18,flatShading:true}),0,-.31*s,0);ad(l.lo,new TH.CylinderGeometry(.115*s,.1*s,.07*s,6),M({color:0x4a3228,flatShading:true}),0,-.2*s,0)}}}
 B.hand=new TH.Group();B.hand.position.set(0,-.33*s,.02*s);B.aR.lo.add(B.hand);
 if(o.cape){const c=ad(B.torso,new TH.BoxGeometry(.5*s,.8*s,.05*s),M({color:hexOf(o.cape,'#5a2a1c'),side:TH.DoubleSide}),0,.25*s,-.25*s);c.rotation.x=.12}
 grp.traverse(m=>{if(m.isMesh){m.castShadow=true}});return {g:grp,root,B,s}}
function poseHuman(h,t,mv,swing,kind){const B=h.B,w=mv?Math.sin(t*9):0,a=mv?.75:0,run=mv?1:0;
 B.lL.up.rotation.x=w*a;B.lR.up.rotation.x=-w*a;B.lL.lo.rotation.x=mv?Math.max(0,-w)*1.0+.06:.02;B.lR.lo.rotation.x=mv?Math.max(0,w)*1.0+.06:.02;
 if(B.lL.ft){B.lL.ft.rotation.x=-(B.lL.up.rotation.x+B.lL.lo.rotation.x)*.55;B.lR.ft.rotation.x=-(B.lR.up.rotation.x+B.lR.lo.rotation.x)*.55}
 B.hips.position.y=(h.hy||.99)*h.s+(mv?Math.abs(Math.sin(t*9))*.05:Math.sin(t*1.8)*.006);B.hips.rotation.y=mv?-w*.1:0;B.hips.position.x=mv?w*.02:0;
 B.torso.rotation.y=mv?w*.16:0;B.torso.rotation.z=mv?w*.035:0;B.torso.rotation.x=mv?.08:0;const br=1+Math.sin(t*1.8)*.012;B.torso.scale.set(1,br,1);
 B.aL.up.rotation.x=-w*a*.85;B.aL.lo.rotation.x=-(.2+run*.45*Math.max(0,w));B.aL.up.rotation.z=.08;B.aR.up.rotation.z=-.08;
 if(swing>0){const k=swing;B.aR.up.rotation.x=1.2-3.6*Math.sin(k*Math.PI*.9);B.aR.lo.rotation.x=-.4-k*.8;B.torso.rotation.y=-.5+k*1.0}
 else{B.aR.up.rotation.x=w*a*.85-(kind==='bow'||kind==='staff'?.4:.15);B.aR.lo.rotation.x=-(.25+run*.4*Math.max(0,-w))}
 B.head.rotation.y=mv?-w*.1:Math.sin(t*.7)*.12;B.head.rotation.x=mv?-.06:Math.sin(t*.5)*.03}
/* weapons in hand */
const ENC_COL={atk:0xff4a3a,def:0x4a8aff,mag:0xc060ff,hp:0x44e068,mp:0x40c8ff,crit:0xffd040,spd:0xeeeeff};
function encCol(e){if(!e)return 0;const k=typeof e==='string'?e:(e.k||e.t||e.type||e.s);return ENC_COL[k]||0xffd060}
function wModel(kind,tier,wid,ench){const g=new TH.Group(),T=Math.min(4,tier|0),n=+String(wid||'').replace(/\D/g,'')||0,cols=[0xb8bec6,0xd8dde6,0x8ab8ff,0xffd870,0xe8a8ff],col=cols[T];
 const em=T>=2?new TH.Color(col).multiplyScalar(T>=3?.35:.25):new TH.Color(0);const steel=M({color:col,emissive:em}),dark=M({color:0x5a3a20}),wrap=M({color:0x2a1a12}),gold=M({color:0xd9a63a}),brass=M({color:0xb08a3a}),iron=M({color:0x3a3d44});
 const add=(geo,m,x,y,z,rx,ry,rz)=>pt(g,geo,m,x,y,z,rx,ry,rz),glow=(c,sz,op)=>{const sp=new TH.Sprite(new TH.SpriteMaterial({map:gTex(),color:c,transparent:true,opacity:op,blending:TH.AdditiveBlending,depthWrite:false,fog:false}));sp.scale.set(sz,sz,1);return sp};
 const edge=new TH.MeshBasicMaterial({color:col,fog:false}),ec=encCol(ench);let tip=new TH.Vector3(0,.8,0),fx=null,pulse=[];
 const grip=(len,y)=>{add(new TH.CylinderGeometry(.03,.03,len,8),wrap,0,y,0);for(let i=0;i<3;i++)add(new TH.TorusGeometry(.032,.008,4,8),gold,0,y-len*.3+i*len*.3,0,Math.PI/2)};
 const blade=(len,w,fuller)=>{const bg=new TH.BoxGeometry(w,len*.84,.03);add(bg,steel,0,len*.5+.12,0);const tp=add(new TH.ConeGeometry(w*.72,len*.2,4),steel,0,len*.92+.12,0,0,Math.PI/4);tp.scale.z=.4;if(fuller)add(new TH.BoxGeometry(w*.22,len*.66,.034),M({color:0x6a7078}),0,len*.46+.12,0);if(T>=2){for(const x of [-1,1])add(new TH.BoxGeometry(.012,len*.84,.034),edge,x*w*.5,len*.5+.12,0)}};
 if(kind==='sword'||kind==='steel'||kind==='mithril'){
  const L=kind==='mithril'?1.12:kind==='steel'?1.02:n>=2?.95:n===1?.82:.7,W=kind==='mithril'?.11:n>=2||kind==='steel'?.1:.085;blade(L,W,kind!=='sword'||n>=2);
  add(new TH.BoxGeometry(n>=1||kind!=='sword'?.34:.24,.05,.08),kind==='sword'&&n<2?iron:gold,0,.1,0);if(kind!=='sword'||n>=2){for(const x of [-1,1])add(new TH.SphereGeometry(.035,6,5),gold,x*.17,.1,0);add(new TH.BoxGeometry(.05,.1,.07),gold,0,.16,0)}
  grip(.2,-.02);add(new TH.SphereGeometry(.045,8,6),gold,0,-.15,0);tip.set(0,L*.9,0);
  if(kind==='mithril'){fx='mith';for(let i=0;i<3;i++)add(new TH.BoxGeometry(.03,.05,.036),edge,0,.4+i*.22,0);const gl=glow(0x7ab0ff,.9,.55);gl.position.set(0,L*.55,0);g.add(gl);pulse.push(gl)}
  g.rotation.set(Math.PI/2,Math.PI/2,0)}
 else if(kind==='dagger'){const L=n>=2?.5:.42;const bl=add(new TH.BoxGeometry(.06,L*.8,.025),steel,0,L*.5+.08,0);add(new TH.ConeGeometry(.045,L*.22,4),steel,0,L*.9+.08,0).scale.z=.4;if(n>=1){bl.rotation.z=.08;bl.position.x=.01}
  add(new TH.BoxGeometry(.2,.04,.06),gold,0,.08,0);grip(.14,-.02);add(new TH.SphereGeometry(.035,6,5),gold,0,-.1,0);if(T>=2)for(const x of [-1,1])add(new TH.BoxGeometry(.01,L*.8,.028),edge,x*.03,L*.5+.08,0);
  if(n>=2){fx='venom';const gl=glow(0x80e050,.5,.5);gl.position.set(0,.35,0);g.add(gl);pulse.push(gl)}tip.set(0,L,0);g.rotation.set(Math.PI/2,Math.PI/2,0)}
 else if(kind==='axe'){const hl=n>=2?1.15:n===1?1.0:.85;add(new TH.CylinderGeometry(.032,.04,hl,8),dark,0,hl*.4,0);add(new TH.CylinderGeometry(.045,.045,.08,8),iron,0,hl*.9,0);grip(.22,.02);
  const head=(sx)=>{const b=add(new TH.BoxGeometry(.3,.34*(n>=1?1.15:1),.05),steel,sx*.2,hl*.86,0);const e=add(new TH.ConeGeometry(.2*(n>=1?1.15:1),.1,4),steel,sx*.43,hl*.86,0);e.rotation.z=-sx*Math.PI/2;e.scale.z=.3;if(T>=2)add(new TH.BoxGeometry(.015,.36,.055),edge,sx*.47,hl*.86,0)};head(1);if(n>=2)head(-1);else if(n===1)add(new TH.ConeGeometry(.05,.22,5),steel,-.17,hl*.86,0,0,0,Math.PI/2);
  tip.set(.4,hl*.86,0);g.rotation.set(Math.PI/2,Math.PI/2,0)}
 else if(kind==='bow'){const R=n>=2?.62:n===1?.52:.46;const a=new TH.Mesh(new TH.TorusGeometry(R,.03,6,18,Math.PI*.95),dark);a.rotation.z=-Math.PI/2-Math.PI*.475;a.position.y=.45;a.castShadow=true;g.add(a);
  for(const s2 of [-1,1]){add(new TH.SphereGeometry(.04,6,5),n>=1?gold:dark,0,.45+s2*R*.97,-.01)}add(new TH.CylinderGeometry(.045,.045,.2,8),wrap,0,.45,.0,0,0,0).position.x=.0;
  add(new TH.CylinderGeometry(.006,.006,R*1.95,3),new TH.MeshBasicMaterial({color:0xeeeeee}),-.02,.45,0);
  add(new TH.CylinderGeometry(.01,.01,.75,4),new TH.MeshBasicMaterial({color:0xcfa96a}),-.02,.45,.0,0,0,0).rotation.x=Math.PI/2;
  if(T>=2){const gl=glow(col,.7,.4);gl.position.set(0,.45,0);g.add(gl);pulse.push(gl)}tip.set(0,.45+R,0);g.rotation.x=.1}
 else{const k=kind,pc={staff:0xffb040,fire:0xff6a2a,frost:0x70c8ff,venom:0x80e050}[k]||0xffb040,pm=new TH.MeshBasicMaterial({color:pc,fog:false}),H=1.5+(n>=1?.1:0);
  const pole=k==='fire'?iron:k==='frost'?M({color:0xaab8c8}):k==='venom'?M({color:0x3a4a2a}):dark;add(new TH.CylinderGeometry(.035,.05,H,8),pole,0,H*.42,0);
  for(let i=0;i<3;i++)add(new TH.TorusGeometry(.05,.012,4,8),k==='staff'?gold:iron,0,.1+i*.2,0,Math.PI/2);
  const topY=H*.42+H/2;
  if(k==='staff'){for(let i=0;i<4;i++){const a2=i*1.571;add(new TH.ConeGeometry(.03,.3,4),dark,Math.cos(a2)*.09,topY+.05,Math.sin(a2)*.09,Math.sin(a2)*.3,0,-Math.cos(a2)*.3)}add(new TH.SphereGeometry(n>=1?.14:.11,10,8),pm,0,topY+.12,0);fx='arc'}
  else if(k==='fire'){add(new TH.CylinderGeometry(.14,.07,.14,8,1,true),iron,0,topY+.02,0);const fl=add(new TH.ConeGeometry(.12,.4,7),pm,0,topY+.25,0);fl.scale.set(1,1,1);pulse.push(fl);add(new TH.ConeGeometry(.07,.28,6),new TH.MeshBasicMaterial({color:0xffe070,fog:false}),0,topY+.2,0);fx='fire'}
  else if(k==='frost'){for(let i=0;i<5;i++){const a2=i*1.26,c=add(new TH.OctahedronGeometry(.07+(i?0:.05),0),new TH.MeshBasicMaterial({color:i%2?0xcff4ff:0x70c8ff,fog:false}),Math.cos(a2)*(i?.1:0),topY+.12+(i?0:.1)+(i%2)*.05,Math.sin(a2)*(i?.1:0));c.scale.y=2}fx='frost'}
  else{add(new TH.SphereGeometry(.12,10,8),pm,0,topY+.1,0);for(let i=0;i<5;i++)add(new TH.TorusGeometry(.07,.016,4,8,Math.PI*1.5),M({color:0x4a6a2a}),0,.2+i*.22,0,Math.PI/2,0,i);for(let i=0;i<3;i++)add(new TH.ConeGeometry(.02,.1,4),M({color:0xd8e8c0}),Math.cos(i*2.1)*.09,topY+.06,Math.sin(i*2.1)*.09);fx='venom'}
  const gl=glow(pc,k==='fire'?1.2:.9,.55);gl.position.set(0,topY+.18,0);g.add(gl);pulse.push(gl);tip.set(0,topY+.2,0);g.rotation.x=.15}
 /* enchantment: coloured aura along the weapon + sparks (kind keeps its own element) */
 if(ec){const gl=glow(ec,kind==='bow'||kind==='fire'||kind==='frost'||kind==='venom'||kind==='staff'?.8:1.1,.5);gl.position.set(tip.x*.6,tip.y*.6,0);g.add(gl);pulse.push(gl);g.userData.ec=ec;if(!fx)fx='ench'}
 g.traverse(m=>{if(m.isMesh)m.castShadow=true});g.userData.tip=tip;g.userData.fx=fx;g.userData.pulse=pulse;g.userData.col=ec||({fire:0xff8a30,frost:0xbdf0ff,venom:0x90f060,mith:0x9ac8ff,arc:0xffc860}[fx])||col;return g}
/* weapon effects: pulse glows and spit particles from the tip (Medium and High only) */
const _wv=new TH.Vector3();
function weaponFx(a,t){const w=a.wm;if(!w)return;const u=w.userData;for(const p of u.pulse)if(p.material)p.material.opacity=.4+.2*Math.sin(t*5+p.id);else if(p.scale)p.scale.set(1+Math.sin(t*13)*.1,1+Math.sin(t*17+1)*.2,1+Math.sin(t*13)*.1);
 if(qLv<1||!u.fx||(G.fr&1))return;w.updateWorldMatrix(true,false);_wv.copy(u.tip).applyMatrix4(w.matrixWorld);const x=_wv.x,y=_wv.y,z=_wv.z,R=Math.random,fx=u.fx,c=u.col;
 if(fx==='fire'){if(R()<.8)sp3(x+(R()-.5)*.1,y,z+(R()-.5)*.1,(R()-.5)*.4,1.1,(R()-.5)*.4,.5,R()<.5?0xffd34a:0xff6a1a,.07,0);if(R()<.15)sp3(x,y+.1,z,(R()-.5)*.3,.5,(R()-.5)*.3,.9,0x3a2a22,.1,0)}
 else if(fx==='frost'){if(R()<.5)sp3(x+(R()-.5)*.3,y+(R()-.3)*.2,z+(R()-.5)*.3,(R()-.5)*.2,-.25,(R()-.5)*.2,.7,R()<.5?0xffffff:0xa0e0ff,.045,.3)}
 else if(fx==='venom'){if(R()<.4)sp3(x+(R()-.5)*.2,y,z+(R()-.5)*.2,(R()-.5)*.15,.6,(R()-.5)*.15,.8,R()<.5?0x9be86a:0x4aa030,.06,0)}
 else if(fx==='mith'){if(R()<.35){const k=R();sp3(x+(_wv.x-x)*k,y,z,(R()-.5)*.3,.4,(R()-.5)*.3,.5,0xbfe0ff,.04,0)}}
 else if(fx==='arc'||fx==='ench'){if(R()<.35)sp3(x+(R()-.5)*.3,y+(R()-.5)*.3,z+(R()-.5)*.3,(R()-.5)*.3,.5,(R()-.5)*.3,.6,c,.045,0)}}
/* ------------ mob templates ------------ */
/* ------------ billboard fallback: the game's own 2D sprite, drawn once per (type,dir,frame) and shared ------------ */
const billCache=new Map(),planeGeo={};
function billFor(e){const chick=e.chk>0||e.cx,key=e.t+'|'+(e.dir|0)+'|'+(Math.floor(clock*6)&3)+'|'+(e.flash>0?1:0)+'|'+(e.el||'')+'|'+(e.sc||1)+'|'+(chick?1:0)+'|'+(e.st|0);let b=billCache.get(key);if(b){billCache.delete(key);billCache.set(key,b);return b}
 const big=e.t==='wyrm'||(e.sc||1)>1.6||/dragon|drake|wyrm|giant|treant/.test(e.t),sz=big?192:96,c=document.createElement('canvas');c.width=c.height=sz;const ctx=c.getContext('2d'),old=g;ctx.imageSmoothingEnabled=false;ctx.setTransform(1,0,0,1,sz/2-e.x*T,sz*.78-e.y*T);g=ctx;try{drawEnemy(e)}catch(x){}g=old;
 const tex=new TH.CanvasTexture(c);tex.magFilter=TH.NearestFilter;tex.colorSpace=TH.SRGBColorSpace;b={mat:new TH.MeshBasicMaterial({map:tex,transparent:true,alphaTest:.1}),sz,tex};billCache.set(key,b);
 if(billCache.size>180){const k0=billCache.keys().next().value,o=billCache.get(k0);o.tex.dispose();o.mat.dispose();billCache.delete(k0)}return b}
function billMesh(sz){const k=sz;if(!planeGeo[k])planeGeo[k]=new TH.PlaneGeometry(sz/16,sz/16);const m=new TH.Mesh(planeGeo[k],new TH.MeshBasicMaterial());m.rotation.y=Math.PI/4;m.position.y=sz*.28/16;return m}
/* ------------ actors ------------ */
const ACT=new Map(),POOL=new Map();let T0=0;
function addActor(o,mk){let a=ACT.get(o);if(!a){a=mk();a.px=o.x;a.py=o.y;a.yaw=0;a.g.rotation.order='YXZ';scene.add(a.g);ACT.set(o,a)}a.seen=T0;return a}
function disposeActor(a){if(a.shared)return;a.g.traverse(m=>{if(m.isMesh&&!m.userData.keep){m.geometry.dispose();const mt=m.material;(Array.isArray(mt)?mt:[mt]).forEach(x=>x.dispose())}})}
function release(o,a){scene.remove(a.g);ACT.delete(o);if(a.pk){let p=POOL.get(a.pk);if(!p)POOL.set(a.pk,p=[]);if(p.length<8){p.push(a);return}}disposeActor(a)}
function faceUpdate(a,o,dt,dirv){const dx=o.x-a.px,dy=o.y-a.py;a.mv=Math.hypot(dx,dy)>.003;let t=null;if(a.mv)t=Math.atan2(dx,dy);else if(dirv){const v=DIR[dirv.dir|0];if(v)t=Math.atan2(v[0],v[1])}
 if(t!==null){let d=t-a.yaw;d=Math.atan2(Math.sin(d),Math.cos(d));const mx=(a.turn||3)*dt;a.yaw+=Math.abs(d)<mx?d:Math.sign(d)*mx}a.px=o.x;a.py=o.y;a.g.rotation.y=a.yaw}

/* ------------ sculpted heroes (players): generated once, cached in IndexedDB, shared geometry ------------ */
const SCG=new Map(),SCQ=[],SCP=new Set();let scLast=0;
const scKeys=lk=>{const st=ARM_STYLE(lk.arm|0);return {b:'b|'+(lk.sex|0)+'|'+st+'|'+((lk.boots|0)>=3?1:0),h:'h|'+(lk.sex|0)+'|'+(lk.hs!=null?lk.hs|0:0)+'|'+(lk.beard?1:0),m:'m|'+(lk.sex|0)+'|'+Math.min(5,lk.helm|0),st}};
function scInstall(k,d){const skinned=k[0]==='b',parts=d.parts.map(p=>({g:geoFrom(p,skinned),m:p.m}));SCG.set(k,{parts,inv:d.inv?[...Array(16)].map((_,i)=>new TH.Matrix4().fromArray(d.inv,i*16)):null})}
function scReq(k,pri){if(SCG.has(k))return;if(SCP.has(k)){if(pri){const i=SCQ.indexOf(k);if(i>0){SCQ.splice(i,1);SCQ.unshift(k)}}return}SCP.add(k);cacheGet(k).then(d=>{if(d&&d.parts){scInstall(k,d);SCP.delete(k)}else if(pri)SCQ.unshift(k);else SCQ.push(k)})}
function scGen(k){const a=k.split('|'),sex=+a[1];let d;
 if(a[0]==='b')d=genBody({sex,st:+a[2],bm:a[3]==='1'});else if(a[0]==='h')d=genHead({sex,kind:'hair',hs:+a[2],beard:a[3]==='1'});else d=genHead({sex,kind:'helm',helm:+a[2]});
 scInstall(k,d);SCP.delete(k);cachePut(k,d)}
let scW=null,scWB=0;try{scW=new Worker(URL.createObjectURL(new Blob([SCW_SRC],{type:'text/javascript'})));scW.onmessage=e=>{scWB=0;const {k,d,err}=e.data;if(err||!d){SCP.delete(k);console.warn('sculpt',err);return}scInstall(k,d);SCP.delete(k);cachePut(k,d)};scW.onerror=()=>{scW=null;scWB=0}}catch(e){scW=null}
function scTick(){if(!SCQ.length)return;if(scW){if(!scWB){scWB=1;scW.postMessage({k:SCQ.shift()})}return}const now=performance.now();if(!(ld&&ld.ph!==2)&&now-scLast<900)return;scGen(SCQ.shift());scLast=performance.now()}
G.scBusy=()=>SCQ.length+SCP.size;
G.solo=()=>{scene.children.forEach(c=>{if(!c.isLight&&!(G._sl||[]).includes(c)&&c!==sun.target)c.visible=false});const gp=new TH.Mesh(new TH.CircleGeometry(30,40),new TH.MeshStandardMaterial({color:0x5a6a4a,roughness:.95}));gp.rotation.x=-Math.PI/2;gp.position.set(cam.x,0,cam.y);gp.receiveShadow=true;scene.add(gp);G._sl.push(gp)};
G.scLine=(list,x,y)=>{G._sl&&G._sl.forEach(g=>scene.remove(g));const t0=performance.now();G._sl=list.map((lk,i)=>{const K=scKeys(lk);for(const k of [K.b,K.h,lk.helm>0?K.m:null])if(k&&!SCG.has(k))scGen(k);const h=mkSculpt(lk);h.g.position.set(x+(i%4)*1.6,0,y+Math.floor(i/4)*2.2);h.g.rotation.y=.4;scene.add(h.g);poseHuman(h,0,false,0,'');if(lk.wid){const fa={h};setWeapon(fa,lk.wid,lk.wt||0)}return h.g});return Math.round(performance.now()-t0)};
const SCM=new Map();
function scMat(name,c){const k=name+'|'+(c||'');let m=SCM.get(k);if(m)return m;const col=c?hexOf(c,'#888'):null;
 const P=(o)=>new TH.MeshPhysicalMaterial(Object.assign({vertexColors:true},o)),S2=(o)=>new TH.MeshStandardMaterial(Object.assign({vertexColors:true},o));
 const steel=()=>col.clone().lerp(new TH.Color(0xffffff),.35);
 m={skin:()=>P({color:col,roughness:.58,sheen:.35,sheenColor:0xff9a80,sheenRoughness:.5}),cloth:()=>P({color:col,roughness:.9,sheen:.6,sheenRoughness:.8,sheenColor:col.clone().lerp(new TH.Color(0xffffff),.4)}),
  pants:()=>P({color:col,roughness:.92,sheen:.5,sheenRoughness:.8,sheenColor:col.clone().lerp(new TH.Color(0xffffff),.4)}),leath:()=>P({color:0x5a3a2a,roughness:.55,sheen:.2}),leathD:()=>P({color:0x2e1f19,roughness:.6,sheen:.25}),
  glove:()=>P({color:0xe9e4dc,roughness:.85,sheen:.4}),mail:()=>S2({color:col.clone().lerp(new TH.Color(0x9098a4),.5),metalness:.85,roughness:.42}),metal:()=>S2({color:steel(),metalness:1,roughness:.2}),
  metalD:()=>S2({color:col.clone().lerp(new TH.Color(0xffffff),.2).multiplyScalar(.72),metalness:1,roughness:.3}),gold:()=>S2({color:0xd8a84a,metalness:1,roughness:.26}),hair:()=>P({color:col,roughness:.5,sheen:.8,sheenColor:0x8a7a6a,sheenRoughness:.35}),
  plume:()=>P({color:0xb02020,roughness:.8,sheen:1,sheenColor:0xff6060}),eye:()=>new TH.MeshPhysicalMaterial({color:0xf2eee8,roughness:.15,clearcoat:1}),iris:()=>new TH.MeshPhysicalMaterial({color:c||0x5a7a4a,roughness:.1,clearcoat:1}),pupil:()=>new TH.MeshBasicMaterial({color:0x080604})}[name]();
 SCM.set(k,m);return m}
const EYEG=new TH.SphereGeometry(.015,14,10),IRG=new TH.SphereGeometry(.0085,10,8),PUG=new TH.SphereGeometry(.0042,8,6),BRG=new TH.CapsuleGeometry(.0055,.026,4,8);
function scReady(lk){const K=scKeys(lk);scReq(K.b,1);scReq(K.h,1);if(lk.helm>0)scReq(K.m,1);return SCG.has(K.b)&&SCG.has(K.h)&&(!(lk.helm>0)||SCG.has(K.m))}
function mkSculpt(lk){const K=scKeys(lk),F=(lk.sex|0)===1,rg=mkRig(lk.sex|0,false),grp=new TH.Group();grp.add(rg.root);rg.root.scale.setScalar(.92*(lk.s||1));
 const bd=SCG.get(K.b),skel=new TH.Skeleton(rg.bones,bd.inv),I4=new TH.Matrix4(),metalC=lk.armc||'#8d98a4';
 const colOf=m=>m==='skin'?lk.skin||'#d9a47e':m==='cloth'?lk.shirt||'#d8d0c4':m==='pants'?lk.pants||'#a89a7c':m==='hair'?lk.hair||'#3a2a1a':(m==='metal'||m==='metalD'||m==='mail')?metalC:null;
 for(const p of bd.parts){const ms=new TH.SkinnedMesh(p.g,scMat(p.m,colOf(p.m)));ms.bind(skel,I4);ms.castShadow=true;ms.frustumCulled=false;ms.userData.keep=1;rg.root.add(ms)}
 const helm=lk.helm>0&&SCG.get(K.m),hair=SCG.get(K.h);
 for(const p of hair.parts){if(helm&&![1,3,7].includes(lk.hs|0))continue;const ms=new TH.Mesh(p.g,scMat(p.m,colOf(p.m)));ms.castShadow=true;ms.userData.keep=1;rg.head.add(ms)}
 if(helm)for(const p of helm.parts){const ms=new TH.Mesh(p.g,scMat(p.m,p.m==='metal'?(lk.helm>=4?'#c8d0dc':'#9aa2ae'):null));ms.castShadow=true;ms.userData.keep=1;rg.head.add(ms)}
 const ad=(g,m,x,y,z)=>{const q=new TH.Mesh(g,m);q.position.set(x,y,z);q.userData.keep=1;rg.head.add(q);return q};
 if(!(helm&&lk.helm>=4))for(const sx of [-1,1]){ad(EYEG,scMat('eye'),sx*.034,.158,.07);ad(IRG,scMat('iris','#4a6a3a'),sx*.034,.158,.0828).scale.z=.35;ad(PUG,scMat('pupil'),sx*.034,.158,.0852).scale.z=.3;
  if(!helm){const br=ad(BRG,scMat('hair',colOf('hair')),sx*.036,.192,F?.086:.096);br.rotation.z=Math.PI/2+sx*.18;br.rotation.y=sx*.25}}
 const B={hips:rg.hips,torso:rg.spine,head:rg.head,aL:{up:rg.ARM[0].up,lo:rg.ARM[0].fo},aR:{up:rg.ARM[1].up,lo:rg.ARM[1].fo},lL:{up:rg.LEG[0].th,lo:rg.LEG[0].sh,ft:rg.LEG[0].ft},lR:{up:rg.LEG[1].th,lo:rg.LEG[1].sh,ft:rg.LEG[1].ft}};
 B.hand=new TH.Group();B.hand.position.set(0,-.07,.02);rg.ARM[1].hd.add(B.hand);
 if(lk.cape){const c=new TH.Mesh(new TH.BoxGeometry(.46,.78,.03),M({color:hexOf(lk.cape,'#5a2a1c'),side:TH.DoubleSide}));c.position.set(0,.3,-.2);c.rotation.x=.12;c.castShadow=true;rg.spine.add(c)}
 return {g:grp,root:rg.root,B,s:1,hy:1.08,sculpt:1}}
function setWeapon(a,wid,wt,en){const kind=artWeap(wid);const k=kind+'|'+wt+'|'+wid+'|'+(en?encCol(en):0);if(a.wk===k)return;a.wk=k;if(a.wm){a.h.B.hand.remove(a.wm)}if(kind==='none'){a.wm=null;return}a.wm=wModel(kind,wt,wid,en);a.h.B.hand.add(a.wm);a.kind=kind}
/* far mobs: one instanced mesh of tinted capsules */
let MK=null,mkN=0;const mkCol=new Map(),_m4=new TH.Matrix4(),_sc=new TH.Vector3(),_q0=new TH.Quaternion();
function typeCol(t){let c=mkCol.get(t);if(!c){let h=0;for(let i=0;i<t.length;i++)h=(h*31+t.charCodeAt(i))%360;c=new TH.Color().setHSL(h/360,.45,.5);mkCol.set(t,c)}return c}
function markFar(e){if(mkN>=MK.instanceMatrix.count)return;const sc=Math.max(.6,(e.sc||1)*(e.r||.5)*1.6);_sc.set(sc,sc,sc);_m4.compose(new TH.Vector3(e.x,.55*sc,e.y),_q0,_sc);MK.setMatrixAt(mkN,_m4);MK.setColorAt(mkN,typeCol(e.t));mkN++}
/* ------------ light & weather ------------ */
function lighting(dt){const ph=((clock+90)/420)%1,k=Math.cos(ph*6.2832),dg=dunXAt(P.x,P.y),dark=dg?.9:cl(-k*1.3,0,1)*.62,d=Math.min(1,dark/.62);
 /* the arena's "painterly dusk" by day, its "night torchlight" at night */
 hemi.color.setHex(0x8fa8b8).lerp(_lc.setHex(0x6a7cb8),d);hemi.groundColor.setHex(0x22301c).lerp(_lc.setHex(0x1e2640),d);hemi.intensity=mix(1.0,1.5,d);
 sun.color.setHex(0xffd9a8).lerp(_lc.setHex(0x8098d8),d);sun.intensity=mix(1.5,1.5,d);R.toneMappingExposure=mix(.95,1.1,d);scene.environmentIntensity=mix(.65,.28,d);
 const bg=_bg.setHex(0x16231f).lerp(_lc.setHex(0x070a10),d);scene.background=bg;scene.fog.color.copy(bg);G.dark=d;
 const vq=Math.round((.5+.35*d)*20);if(vq!==vgQ&&vg3){vgQ=vq;const v=vq/20;vg3.style.background=`radial-gradient(ellipse at 50% 55%,rgba(0,0,0,0) ${Math.round(55-v*25)}%,rgba(0,0,0,${v}) 100%),rgba(${d>.5?'0,10,40,.1':'255,170,90,.06'})`}}
const _lc=new TH.Color(),_bg=new TH.Color();let vg3=null,vgQ=-1;
/* dynamic lights: a fixed pool of 4 (a changing light count would recompile every shader) assigned to the nearest emitters */
const LP=[];const em=[];
function lightPass(){em.length=0;
 for(const [o,e] of objM)if(e.emit)em.push({x:o.x+.5,y:e.emit.y,z:o.y+(o.t==='gate'?.9:.5),c:e.emit.c,i:e.emit.i,r:e.emit.r});
 for(const p of PTS)if(PT.open&&Math.abs(p.x-cam.x)<30&&Math.abs(p.y-cam.y)<30)em.push({x:p.x+1.6,y:2.6,z:p.y+1.6,c:new TH.Color(TOWN?TOWN.hue(p):'#a040ff').getHex(),i:34,r:15});
 for(const b of buildings)if(/Tower/.test(b.n)&&bldM.has(b))em.push({x:b.x+b.w/2+1.4,y:3,z:b.y+b.h+.6,c:0x8a6cff,i:12,r:9});
 for(const p of proj)em.push({x:p.x,y:1,z:p.y,c:projCol(p),i:4,r:5});
 if(G.dark>.25)for(const [b,g] of bldM)em.push({x:b.x+b.w+.35,y:1.7,z:b.y+b.h+.3,c:0xffb060,i:7*G.dark,r:8});
 if(dunXAt(P.x,P.y))em.push({x:P.x,y:1.7,z:P.y,c:0xffb868,i:16,r:13});else em.push({x:P.x,y:2.2,z:P.y,c:0xffe6c0,i:3+G.dark*5,r:9});
 for(const [h,e] of HM)if(h.k==='fire'&&hzPh(h).st>=1)em.push({x:h.x,y:.8,z:h.y,c:0xff6a20,i:10,r:6});
 for(const f of fxs)if(f.k==='flash')em.push({x:f.x,y:1.2,z:f.y,c:new TH.Color('rgb('+f.c+')').getHex(),i:30*(f.life/f.max),r:f.r*2});
 for(const q of em){const dx=q.x-cam.x,dz=q.z-cam.y;q.d=dx*dx+dz*dz}
 em.sort((a,b)=>a.d-b.d);
 for(let i=0;i<LP.length;i++){const L=LP[i],q=em[i];if(q&&q.d<sightR*sightR){L.visible=true;L.position.set(q.x,q.y,q.z);L.color.setHex(q.c);L.intensity=q.i;L.distance=q.r}else{L.intensity=0}}}
function projCol(p){try{return p.sp!=null?new TH.Color(spCol(SPELLS[p.sp])).getHex():rgbHex(projFx(p)[0])}catch(e){return 0xffaa33}}

/* ------------ dungeon hazards ------------ */
const HM=new Map();let GL=null;
function glowMat(c,o=.5){return new TH.MeshBasicMaterial({color:c,transparent:true,opacity:o,blending:TH.AdditiveBlending,depthWrite:false,fog:false,side:TH.DoubleSide})}
function mkHaz(h){const g=new TH.Group(),ud={};const dk=M({color:0x2a2a30});
 if(h.k==='spike'||h.k==='fire'){const f=h.k==='fire';pt(g,new TH.CylinderGeometry(h.r*.8,h.r*.85,.06,14),M({color:f?0x4a2a1a:0x3a3a40}),0,.03,0,0,0,0,false);
  ud.warn=new TH.Mesh(new TH.CircleGeometry(h.r*.8,16),glowMat(f?0xff5a20:0xff3030,.4));ud.warn.rotation.x=-Math.PI/2;ud.warn.position.y=.08;g.add(ud.warn);
  ud.sp=[];const n=f?4:6;for(let i=0;i<n;i++){const a=i/n*6.283,r=h.r*.45,m=f?new TH.Mesh(new TH.ConeGeometry(.18,.9,5),new TH.MeshBasicMaterial({color:i%2?0xffc040:0xff5a1a,transparent:true,opacity:.9,fog:false})):new TH.Mesh(new TH.ConeGeometry(.07,.8,4),M({color:0xd0d4da}));m.position.set(Math.cos(a)*r,0,Math.sin(a)*r);g.add(m);ud.sp.push(m)}}
 else if(h.k==='gas'){ud.puffs=[];for(let i=0;i<5;i++){const m=new TH.Mesh(new TH.SphereGeometry(h.r*.35,8,6),glowMat(0x6adc50,.16));g.add(m);ud.puffs.push(m)}}
 else if(h.k==='tele'){ud.rings=[];for(let i=0;i<3;i++){const m=new TH.Mesh(new TH.TorusGeometry(.3+i*.2,.03,5,20),glowMat(0xbe6eff,.8));m.rotation.x=Math.PI/2;g.add(m);ud.rings.push(m)}}
 else if(h.k==='dart'){const v=[[0,1],[0,-1],[1,0],[-1,0]][h.dir];pt(g,new TH.BoxGeometry(.5,.5,.5),dk,v[0]*.4,.8,v[1]*.4);pt(g,new TH.SphereGeometry(.07,5,4),new TH.MeshBasicMaterial({color:0xaa3333}),v[0]*.66,.8,v[1]*.66,0,0,0,false)}
 g.position.set(h.x,0,h.y);scene.add(g);return {g,ud}}
function updHaz(t){const r2=(sightR+2)*(sightR+2),seen=new Set();
 for(const h of HAZ){const dx=h.x-cam.x,dy=h.y-cam.y;if(dx*dx+dy*dy>r2)continue;seen.add(h);let e=HM.get(h);if(!e){e=mkHaz(h);HM.set(h,e)}const u=e.ud;
  if(h.k==='spike'||h.k==='fire'){const s=hzPh(h);u.warn.visible=s.st===1;if(s.st===1)u.warn.material.opacity=.25+.25*Math.sin(t*14);
   u.sp.forEach((m,i)=>{const up=s.st===2;if(h.k==='fire'){m.visible=up;if(up){const k=.7+Math.abs(Math.sin(t*9+i*2))*.9;m.scale.set(1,k,1);m.position.y=.4*k}}else{const k=up?1:.02;m.scale.y+=(k-m.scale.y)*.5;m.position.y=.4*m.scale.y}})}
  else if(h.k==='gas'){u.puffs.forEach((m,i)=>{const a=t*.6+i*1.3;m.position.set(Math.cos(a)*h.r*.4,.5+Math.sin(t*.8+i)*.25,Math.sin(a*1.2)*h.r*.4);m.scale.setScalar(1+.25*Math.sin(t+i))})}
  else if(h.k==='tele'){u.rings.forEach((m,i)=>{m.rotation.z=t*(1+i*.6);m.position.y=.1+i*.12;m.material.opacity=.5+.4*Math.sin(t*4+i)})}}
 for(const [h,e] of HM)if(!seen.has(h)){scene.remove(e.g);e.g.traverse(m=>{if(m.isMesh){m.geometry.dispose();(Array.isArray(m.material)?m.material:[m.material]).forEach(x=>x.dispose())}});HM.delete(h)}}

/* ------------ ground drops: glowing beam + ring + the item's emoji ------------ */
const DM=new Map(),emT=new Map();
function emojiTex(e){let t=emT.get(e);if(!t){const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d');x.font='46px sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillText(e,32,36);t=new TH.CanvasTexture(c);t.colorSpace=TH.SRGBColorSpace;emT.set(e,t)}return t}
function dropCol(d,it){const r=d.it.rar|0;return d.dth?0xff5a5a:r>=3?0xffc846:r===2?0xc882ff:r===1?0x6eb4ff:d.it.ench?0x78f0d2:(it.slot==='w'&&it.mag>0)?0x9682ff:0xffffff}
function updDrops(t){const seen=new Set(),r2=(sightR+1)*(sightR+1),now=Date.now();
 for(const d of NET.gnd.values()){const dx=d.x-cam.x,dy=d.y-cam.y;if(dx*dx+dy*dy>r2)continue;const it=ITEMS[d.it.id];if(!it)continue;seen.add(d);let e=DM.get(d);
  if(!e){const g=new TH.Group(),c=dropCol(d,it),beam=new TH.Mesh(new TH.CylinderGeometry(.09,.2,2.6,8,1,true),glowMat(c,.32)),ring=new TH.Mesh(new TH.TorusGeometry(.4,.03,5,20),glowMat(c,.8)),spr=new TH.Sprite(new TH.SpriteMaterial({map:emojiTex(it.e0),transparent:true,depthTest:false,fog:false})),sh=new TH.Mesh(new TH.CircleGeometry(.3,12),new TH.MeshBasicMaterial({color:0,transparent:true,opacity:.3,depthWrite:false}));
   beam.position.y=1.3;ring.rotation.set(Math.PI/2,Math.PI/2,0);ring.position.y=.06;spr.scale.set(.75,.75,1);sh.rotation.x=-Math.PI/2;sh.position.y=.03;g.add(beam,ring,spr,sh);scene.add(g);e={g,beam,ring,spr};DM.set(d,e)}
  const p=.5+.5*Math.sin(t*4+d.id);e.g.position.set(d.x,0,d.y);e.spr.position.y=.55+Math.sin(t*3+d.id)*.08;e.ring.scale.setScalar(1+p*.25);e.beam.material.opacity=.22+.2*p;const left=(d.endMs||now+1e6)-now;e.g.visible=!(left<30000&&((now/250)|0)%2)}
 for(const [d,e] of DM)if(!seen.has(d)){scene.remove(e.g);e.g.traverse(m=>{if(m.geometry)m.geometry.dispose();if(m.material)m.material.dispose()});DM.delete(d)}}
/* ------------ spell effects ------------ */
const P3=[];let PS3=null;const _c3=new TH.Color();
function sp3(x,y,z,vx,vy,vz,life,col,sz,g=0){if(P3.length<420)P3.push({x,y,z,vx,vy,vz,life,max:life,c:col,sz,g})}
function stepP3(dt){let k=0;for(let i=P3.length-1;i>=0;i--){const p=P3[i];p.life-=dt;if(p.life<=0){P3[i]=P3[P3.length-1];P3.pop();continue}p.x+=p.vx*dt;p.y+=p.vy*dt;p.z+=p.vz*dt;p.vy-=p.g*dt}
 for(const p of P3){const a=p.life/p.max,s=p.sz*(.4+a*.8);_sc.set(s,s,s);_m4.compose(new TH.Vector3(p.x,p.y,p.z),_q0,_sc);PS3.setMatrixAt(k,_m4);PS3.setColorAt(k,_c3.set(p.c));k++}PS3.count=k;if(k){PS3.instanceMatrix.needsUpdate=true;if(PS3.instanceColor)PS3.instanceColor.needsUpdate=true}}
function rgbHex(s){const a=s.split(',');return (a[0]<<16)|(a[1]<<8)|(a[2]|0)}
const KIND_COL={fire:[0xffd34a,0xff6a1a],ice:[0xd8f6ff,0x8ad0ff],dark:[0xd080ff,0x5a10a0],rock:[0xb0a080,0x6a5a40],arrow:[0xf0e0b0,0xa08050],poi:[0x9be86a,0x4aa030],bolt:[0xfff2a0,0xffd040],curse:[0xfff3b0,0xb08ae0],arc:[0xcfe4ff,0x8ab4ff]};
let LN=[],PJ3=[],DISC=[];
function spellSetup(){PS3=new TH.InstancedMesh(new TH.BoxGeometry(1,1,1),new TH.MeshBasicMaterial({fog:false}),420);PS3.count=0;PS3.frustumCulled=false;scene.add(PS3);
 for(let i=0;i<20;i++){const g=new TH.Group(),core=new TH.Mesh(new TH.IcosahedronGeometry(.13,1),new TH.MeshBasicMaterial({color:0xffffff,fog:false})),glow=new TH.Sprite(new TH.SpriteMaterial({map:gTex(),color:0xffaa33,transparent:true,opacity:.9,blending:TH.AdditiveBlending,depthWrite:false,fog:false})),ice=new TH.Group(),im=new TH.MeshPhongMaterial({color:0x9adcff,emissive:0x3a90d0,specular:0xffffff,shininess:90,flatShading:true,fog:false});for(const [x,y,z,k] of [[0,0,0,1],[.12,.09,-.12,.55],[-.13,-.05,-.1,.6],[.02,-.13,-.16,.5]]){const q=new TH.Mesh(new TH.OctahedronGeometry(.17*k,0),im);q.scale.z=2.4;q.position.set(x,y,z);ice.add(q)}
  const zap=new TH.Group(),zm=new TH.MeshBasicMaterial({color:0xfffbd0,fog:false});for(let k=0;k<6;k++)zap.add(new TH.Mesh(new TH.BoxGeometry(.028,.5,.028),zm));
  const hen=new TH.Group(),hp=(geo,c,x,y,z)=>{const q=new TH.Mesh(geo,new TH.MeshLambertMaterial({color:c,emissive:c,emissiveIntensity:.35}));q.position.set(x,y,z);hen.add(q);return q};hp(new TH.SphereGeometry(.2,10,8),0xf6f2e4,0,0,0).scale.z=1.25;hp(new TH.SphereGeometry(.12,8,7),0xf6f2e4,0,.2,.16);hp(new TH.ConeGeometry(.045,.13,5),0xf0a020,0,.19,.31).rotation.x=Math.PI/2;hp(new TH.BoxGeometry(.03,.09,.12),0xe03030,0,.33,.15);hp(new TH.ConeGeometry(.1,.26,5),0xe8e0cc,0,.1,-.28).rotation.x=-1.1;for(const x of [-1,1])hp(new TH.SphereGeometry(.12,7,6),0xe8e0cc,x*.2,.02,0).scale.set(.35,.8,1.2);
  const arr=new TH.Group(),sm=new TH.MeshBasicMaterial({color:0xc8a870,fog:false});arr.add(new TH.Mesh(new TH.BoxGeometry(.04,.04,.8),sm));{const h=new TH.Mesh(new TH.ConeGeometry(.08,.2,4),new TH.MeshBasicMaterial({color:0xe8f0f8,fog:false}));h.rotation.x=Math.PI/2;h.position.z=.48;arr.add(h);for(const r of [0,Math.PI/2]){const w=new TH.Mesh(new TH.BoxGeometry(.18,.015,.18),new TH.MeshBasicMaterial({color:0xf0f0f0,fog:false}));w.position.z=-.36;w.rotation.z=r;arr.add(w)}}const rk=new TH.Mesh(new TH.DodecahedronGeometry(.24,0),new TH.MeshLambertMaterial({color:0x8a7a62})),eye=new TH.Group();for(const x of [-.07,.07]){const q=new TH.Mesh(new TH.SphereGeometry(.05,6,5),new TH.MeshBasicMaterial({color:0xff50ff,fog:false}));q.position.set(x,.04,.16);eye.add(q)}g.add(core,glow,ice,arr,rk,eye,zap,hen);g.visible=false;scene.add(g);PJ3.push({g,core,glow,ice,arr,rk,eye,zap,hen})}
 for(let i=0;i<4;i++){const ls=[];for(let k=0;k<3;k++){const geo=new TH.BufferGeometry();geo.setAttribute('position',new TH.BufferAttribute(new Float32Array(18),3));const l=new TH.Line(geo,new TH.LineBasicMaterial({color:0xffffff,transparent:true,blending:TH.AdditiveBlending,fog:false,depthWrite:false}));l.frustumCulled=false;l.visible=false;scene.add(l);ls.push(l)}LN.push(ls)}
 for(let i=0;i<10;i++){const m=new TH.Mesh(new TH.CircleGeometry(1,24),glowMat(0xffffff,.2));m.rotation.x=-Math.PI/2;m.visible=false;scene.add(m);DISC.push(m)}}
function drawSpells(dt,t){let n=0;
 for(const p of proj){if(n>=PJ3.length)break;const J=PJ3[n++];J.g.visible=true;J.g.position.set(p.x,1,p.y);
  const fx=projFx(p),kd=fx[2],hx=rgbHex(fx[0]),cc=KIND_COL[kd]||KIND_COL.arc,sc=Math.min(1.3,(p.sz||(p.big?4.4:3.4))/3.5),solidP=kd==='arrow'||kd==='rock';J.g.rotation.y=Math.atan2(p.vx||0,p.vy||0);J.arr.visible=kd==='arrow';J.rk.visible=kd==='rock';J.eye.visible=kd==='dark';J.glow.visible=!solidP;if(J.rk.visible){J.rk.rotation.x=t*9;J.rk.rotation.z=t*5}
  J.core.material.color.setHex(cc[0]);J.glow.material.color.setHex(hx);J.glow.scale.setScalar(sc*1.75*(1+.12*Math.sin(t*18)));J.core.scale.setScalar(sc*(kd==='fire'?1+.25*Math.sin(t*25):1));J.ice.visible=kd==='ice';J.ice.rotation.z=t*7;J.zap.visible=kd==='bolt';if(J.zap.visible)for(const q of J.zap.children){q.rotation.set(Math.random()*6,Math.random()*6,Math.random()*6);q.position.set((Math.random()-.5)*.3,(Math.random()-.5)*.3,(Math.random()-.5)*.3)}J.hen.visible=kd==='curse';if(J.hen.visible){J.hen.scale.setScalar(sc);J.hen.rotation.x=Math.sin(t*12)*.35;J.hen.rotation.z=Math.sin(t*9)*.3}J.ice.scale.setScalar(sc);J.core.visible=kd!=='ice'&&kd!=='curse'&&!solidP;if(kd==='dark'){J.core.material.color.setHex(0x18041f);J.core.scale.setScalar(1.5*sc)}
  const v=Math.hypot(p.vx||0,p.vy||0)||1,bx=-(p.vx||0)/v,bz=-(p.vy||0)/v,R=Math.random;
  if(kd==='fire'){if(R()<.9)sp3(p.x+(R()-.5)*.2,1+(R()-.3)*.2,p.y+(R()-.5)*.2,bx*.8+(R()-.5)*.5,.9,bz*.8+(R()-.5)*.5,.45,R()<.5?cc[0]:cc[1],.12*sc,0);if(R()<.35)sp3(p.x,1.1,p.y,(R()-.5)*.3,.5,(R()-.5)*.3,.8,0x2a1a10,.16*sc,0)}
  else if(kd==='ice'){if(R()<.7)sp3(p.x+(R()-.5)*.4,1+(R()-.5)*.4,p.y+(R()-.5)*.4,(R()-.5)*.3,-.3,(R()-.5)*.3,.55,cc[R()<.5?0:1],.07*sc,.4)}
  else if(solidP){if(kd==='rock'&&R()<.5)sp3(p.x,1,p.y,(R()-.5)*.6,.2,(R()-.5)*.6,.5,cc[1],.06,3)}
  else if(kd==='dark'){for(let k=0;k<2;k++)sp3(p.x+(R()-.5)*.35,1+(R()-.5)*.35,p.y+(R()-.5)*.35,bx*1.2+(R()-.5)*.4,.35,bz*1.2+(R()-.5)*.4,.7,R()<.6?0x2a0838:cc[0],.13*sc,0)}
  else if(kd==='poi'){if(R()<.6)sp3(p.x+(R()-.5)*.3,1,p.y+(R()-.5)*.3,(R()-.5)*.2,.9,(R()-.5)*.2,.6,cc[R()<.5?0:1],.09*sc,0)}
  else if(kd==='bolt'){for(let k=0;k<2;k++){const a=R()*6.283;sp3(p.x+Math.cos(a)*.25,1+(R()-.5)*.3,p.y+Math.sin(a)*.25,Math.cos(a)*2,(R()-.5),Math.sin(a)*2,.18,cc[0],.06,0)}}
  else if(kd==='curse'){if(R()<.6)sp3(p.x+(R()-.5)*.5,1+(R()-.5)*.5,p.y+(R()-.5)*.5,(R()-.5)*.5,.6,(R()-.5)*.5,.5,cc[R()<.5?0:1],.07*sc,0)}
  else{if(R()<.5)sp3(p.x,1,p.y,(R()-.5)*.4,.2,(R()-.5)*.4,.35,cc[1],.06,0)}}
 for(let i=n;i<PJ3.length;i++)PJ3[i].g.visible=false;
 /* rings, flashes (ground glows) and lightning lines */
 let r=0,l=0;for(const f of fxs){const a=f.life/f.max;
  if(f.k==='ring'&&r<DISC.length){const m=DISC[r++];m.visible=true;m.position.set(f.x,.09,f.y);m.scale.setScalar(Math.max(.1,f.r*(1-a*.6)));m.material.color.set(f.c);m.material.opacity=a*.28}
  else if(f.k==='flash'&&r<DISC.length){const m=DISC[r++];m.visible=true;m.position.set(f.x,.1,f.y);m.scale.setScalar(f.r*(1.2-a*.3));m.material.color.setHex(f.c.indexOf(',')>0?rgbHex(f.c):0xffaa44);m.material.opacity=a*.5}
  else if(f.k==='line'&&l<LN.length){const ls=LN[l++];const x1=f.x,z1=f.y,x2=f.x2,z2=f.y2;ls.forEach((ln,k)=>{ln.visible=true;const pa=ln.geometry.attributes.position.array;for(let i=0;i<6;i++){const u=i/5,j=(i===0||i===5)?0:.35;pa[i*3]=x1+(x2-x1)*u+(Math.random()-.5)*j;pa[i*3+1]=1.0+(Math.random()-.5)*j*.6+k*.02;pa[i*3+2]=z1+(z2-z1)*u+(Math.random()-.5)*j}ln.geometry.attributes.position.needsUpdate=true;ln.material.color.set(k===0?0xffffff:f.c);ln.material.opacity=a});if(Math.random()<.5)sp3(x2,1,z2,(Math.random()-.5)*3,1.5,(Math.random()-.5)*3,.3,0xfff2a0,.07,3)}}
 for(let i=r;i<DISC.length;i++)DISC[i].visible=false;for(let i=l;i<LN.length;i++)LN[i].forEach(x=>x.visible=false);
 /* the game's own burst particles (hits, deaths, impacts) as small cubes */
 for(const p of parts){const z=(p.sz||2)*.045;sp3(p.x,.4+(p.h||0),p.y,0,0,0,.02,p.c,z,0)}
 stepP3(dt)}
/* invisible heroes: the whole model in one pale see-through material, put back afterwards */
let ghostM=null;
function ghostly(h,on){if(!!h.ghost===on)return;h.ghost=on;if(!ghostM)ghostM=new TH.MeshLambertMaterial({color:0xbfe4ff,emissive:0x3a78b0,transparent:true,opacity:.3,depthWrite:false,side:TH.DoubleSide});
 h.space.traverse(m=>{if(m.isMesh){if(on){m.userData.gm=m.material;m.userData.gv=m.visible;m.userData.gs=m.castShadow;m.castShadow=false;if(m.material.isMeshBasicMaterial)m.visible=false;else m.material=ghostM}else if(m.userData.gm){m.material=m.userData.gm;m.visible=m.userData.gv;m.castShadow=m.userData.gs;m.userData.gm=null}}else if(m.isSprite&&m!==h.orb)m.visible=!on})}
/* ------------ frame ------------ */
G.yaw=0;G.turn=d=>{G.yaw=(G.yaw+d)%6.2832};
let fxInit=false,PJ=[],RG=[],PS=null;const colC=new Map();
function ccol(c){let x=colC.get(c);if(!x){x=new TH.Color(c);colC.set(c,x)}return x}
function fxSetup(){fxInit=true;const sg=new TH.SphereGeometry(.2,8,6);for(let i=0;i<24;i++){const m=new TH.Mesh(sg,new TH.MeshBasicMaterial({color:0xffaa33,fog:false}));m.visible=false;scene.add(m);PJ.push(m)}
 const tg=new TH.TorusGeometry(1,.07,5,28);for(let i=0;i<10;i++){const m=new TH.Mesh(tg,new TH.MeshBasicMaterial({color:0xffffff,transparent:true,blending:TH.AdditiveBlending,depthWrite:false,fog:false}));m.rotation.x=Math.PI/2;m.visible=false;scene.add(m);RG.push(m)}
 PS=new TH.InstancedMesh(new TH.BoxGeometry(.09,.09,.09),new TH.MeshBasicMaterial({fog:false}),160);PS.count=0;PS.frustumCulled=false;scene.add(PS);
 MK=new TH.InstancedMesh(new TH.CapsuleGeometry(.28,.5,3,6),M({color:0xffffff}),220);MK.count=0;MK.frustumCulled=false;MK.castShadow=false;scene.add(MK);
 for(let i=0;i<4;i++){const L=new TH.PointLight(0xffffff,0,6,1.6);scene.add(L);LP.push(L)}}
function drawFx(){let n=0;for(const p of proj){if(n>=PJ.length)break;const m=PJ[n++];m.visible=true;m.position.set(p.x,1,p.y);m.material.color.set(projCol(p));const sz=p.sz?p.sz/3:1;m.scale.setScalar(sz)}for(let i=n;i<PJ.length;i++)PJ[i].visible=false;
 let r=0;for(const f of fxs){if(f.k!=='ring'||r>=RG.length)continue;const a=f.life/f.max,m=RG[r++];m.visible=true;m.position.set(f.x,.2,f.y);m.scale.setScalar(Math.max(.1,f.r*(1-a*.6)));m.material.color.set(f.c);m.material.opacity=a*.8}for(let i=r;i<RG.length;i++)RG[i].visible=false;
 let k=0;for(const p of parts){if(k>=160)break;_m4.makeTranslation(p.x,.4+(p.life||0)*.3,p.y);PS.setMatrixAt(k,_m4);PS.setColorAt(k,ccol(p.c));k++}PS.count=k;if(k){PS.instanceMatrix.needsUpdate=true;if(PS.instanceColor)PS.instanceColor.needsUpdate=true}}
const _v=new TH.Vector3();
/* ---- loading screen: a slime pumped full of air; it bursts when the world is built, which then fades in ---- */
let ld=null;
function ldStart(){if(ld||!document.body)return;const d=document.createElement('div');d.id='ld3';d.style.cssText='position:fixed;inset:0;z-index:95;background:radial-gradient(circle at 50% 55%,#182430,#05070a 70%);color:#e8dcc0;font-family:system-ui,sans-serif;pointer-events:all;touch-action:none;transition:opacity 1.1s ease-in';
 document.body.appendChild(d);ld={d,t:0,mx:1,ph:0,fr:0,L:null};
 try{ld.L=makeLoadScreen({root:d,audio:()=>typeof AC!=='undefined'?AC:null,vol:()=>(typeof muted!=='undefined'&&muted)||typeof VOL==='undefined'?0:VOL.sfx})}catch(e){d.textContent='Loading…'}
 try{R.compile(scene,cam3)}catch(e){}}
function ldEnd(){ld.ph=2;const d=ld.d,L=ld.L;d.style.pointerEvents='none';d.style.opacity='0';setTimeout(()=>{if(L)L.dispose();d.remove()},1200)}
function ldTick(dt){if(!ld)return;const L=ld.L;if(ld.ph===2){if(L&&ld.d.isConnected)try{L.tick(dt)}catch(e){}return}
 const rn=performance.now();dt=Math.min(.1,(rn-(ld.l||rn))/1000);ld.l=rn;ld.t+=dt;ld.fr++;ld.mx=Math.max(ld.mx,jobs.length+1);
 if(ld.ph===0){/* real progress from the build queue, held back a little so the pumping can be seen */
  if(L)L.set(Math.min(.97,Math.max(ld.t/9,Math.min(ld.t/3.5,1-jobs.length/ld.mx))));
  if(ld.fr>40&&((jobs.length===0&&chunks.size>0&&ld.t>3.2&&!(SCQ.length||SCP.size))||ld.t>40)){ld.ph=1;ld.t=0;if(L)L.set(1)}}
 if(L)try{L.tick(dt)}catch(e){ld.L=null;ldEnd();return}
 /* wait for the burst to be seen, but never hang on it */
 if(ld.ph===1&&(!L||L.state.since>.9||ld.t>6))ldEnd()}
const HENS=new WeakMap(),henFor=(who,p)=>{let h=HENS.get(who);if(!h)HENS.set(who,h={t:'chicken',hen:1,sc:1.25,ph:0,st:0,sw:0,flash:0});h.x=p.x;h.y=p.y;h.dir=p.dir|0;h._d=0;return h};
let MOBS=null,CROWD=null,gtLast=0,ME=null,fpsEl=null,fpsN=0,fpsT=0;
function fpsTick(now){let on=false;try{on=localStorage.getItem('dp.fps')==='1'}catch(e){}
 if(!on){if(fpsEl){fpsEl.remove();fpsEl=null}return}
 if(!fpsEl){fpsEl=document.createElement('div');fpsEl.id='fps3';fpsEl.style.cssText='position:fixed;left:50%;top:calc(env(safe-area-inset-top,0px) + 36px);transform:translateX(-50%);z-index:40;pointer-events:none;background:#000a;color:#9f9;font:12px monospace;padding:2px 8px;border-radius:8px;white-space:nowrap';document.body.appendChild(fpsEl);fpsN=0;fpsT=now}
 fpsN++;if(now-fpsT>=1000){fpsEl.textContent=Math.round(fpsN*1000/(now-fpsT))+' fps · '+QS[qLv].n+' · '+R.info.render.calls+' draws';fpsN=0;fpsT=now}}
G.fpsOn=()=>{try{return localStorage.getItem('dp.fps')==='1'}catch(e){return false}};G.setFps=v=>{try{localStorage.setItem('dp.fps',v?'1':'0')}catch(e){}if(!v&&fpsEl){fpsEl.remove();fpsEl=null}};
function frame(){const now=performance.now(),dt=Math.min(.1,(now-(G.lt||now))/1000||.016);G.lt=now;G.fr=(G.fr|0)+1;if(!ld)ldStart();ldTick(dt);scTick();
 if(!ready)return;
 /* auto quality from the real frame time */
 ema+=(dt*1000-ema)*.05;if(qSel==='auto'&&(G.fr%60)===0){if(ema>31&&qLv>0&&now-qT>4000){qLv--;qCap=Math.min(qCap,qLv);qT=now;chunkRebuildAll();applyQ()}else if(ema<17.5&&qLv<qCap&&now-qT>20000){qLv++;qT=now;chunkRebuildAll();applyQ()}}
 const q=QS[qLv];if(qLv===0&&(G.fr&1))return; /* 30 fps on Low */
 T0++;
 const dist=32*(3/Math.max(1,S));sightR=SPR*q.sight;const cd=dist*1.05;scene.fog.near=cd+sightR*.55;scene.fog.far=cd+sightR*1.35;cam3.far=cd+sightR*2.5;
 updChunks();updObjs();updBuildings(now/1000,dt);lighting(dt);
 const t=clock,sg2=(sightR+3)*(sightR+3);
 const cYw=Math.cos(G.yaw),sYw=Math.sin(G.yaw),cox=dist*.58*(cYw-sYw),coz=dist*.58*(sYw+cYw);cam3.position.set(cam.x+cox,dist*.64,cam.y+coz);uDir.value.set(cox,coz).normalize();cam3.lookAt(cam.x,.6,cam.y);if(G.ccs){G.ccs.a+=dt*.45;cam3.position.set(cam.x+Math.sin(G.ccs.a)*4.2,6.2,cam.y+Math.cos(G.ccs.a)*4.2);cam3.lookAt(cam.x,1.0,cam.y);cam3.setViewOffset(innerWidth,innerHeight,0,innerHeight*.2,innerWidth,innerHeight)}else if(cam3.view&&cam3.view.enabled)cam3.clearViewOffset()
 sun.position.set(cam.x-9,14,cam.y+6);sun.target.position.set(cam.x,0,cam.y);
 R.shadowMap.autoUpdate=false;sun.shadow.camera.left=-14*q.sight;sun.shadow.camera.right=14*q.sight;sun.shadow.camera.top=14*q.sight;sun.shadow.camera.bottom=-14*q.sight;sun.shadow.camera.updateProjectionMatrix();if(!(G.fr&1))R.shadowMap.needsUpdate=true;
 uPl.value.set(P.x,0,P.y);
 /* player: the hand-painted hero */
 const iAmHen=!!P&&!P.dead&&chickenForm();
 if(P&&!P.inside&&!iAmHen){const lk=heroLook(qLv===0),key=JSON.stringify(lk);
  if(!ME||ME.key!==key){const old=ME;ME=makeHero(scene,lk);if(old){adopt(ME,old);disposeHero(old)}}
  ME.space.visible=true;if(ME.trail)ME.trail.m.visible=true;stepGameHero(ME,{x:P.x,y:P.y,dir:P.dir,dead:P.dead,n:HEV.n,ev:HEV,work:HEV.work()},now);
  ghostly(ME,P.invT>0);if(ME.wm&&!(P.invT>0))weaponFx({wm:ME.wm},t)}
 else if(ME){ME.space.visible=false;if(ME.trail)ME.trail.m.visible=false}
 /* everyone else: painted heroes, nearest ones in full detail */
 if(!CROWD)CROWD=makeCrowd(scene);GT.value+=Math.min(.1,Math.max(0,(now-gtLast)/1000));gtLast=now;
 const who=[],seen=(o,x,y,sig,make,ex)=>{const dx=x-cam.x,dy=y-cam.y;if(dx*dx+dy*dy<sg2)who.push(Object.assign({o,x,y,sig,make,dir:o.dir|0,dead:o.dead?1:0,sw:Math.max(0,o.sw||o.swing||0),d2:(x-P.x)*(x-P.x)+(y-P.y)*(y-P.y)},ex))};
 for(const gd of guards)seen(gd,gd.x,gd.y,gd.gob?'gg'+(gd.hx|0):'g'+(gd.hx*7+gd.hy|0),()=>guardLook(gd));
 for(const b of bots)seen(b,b.x,b.y,'b'+b.name,()=>botLook(b),{aim:b.target?[b.target.x,b.target.y]:null});
 for(const o of NET.others.values())if(!o.ch||o.bd)seen(o,o.x,o.y,'o'+JSON.stringify(o.lk||0),()=>netLk(o),{dead:o.bd?1:0,sw:Math.max(0,o.swing||0),cast:o.actK==='bolt'||o.actK==='mend',cc:o.actC,aim:o.actK==='bolt'?o.aim:null,jn:o.jn|0,work:o.ac==='mine'||o.ac==='chop'?{kind:o.ac}:null});
 CROWD.update(who,now,qLv,wm=>weaponFx({wm},t));for(const w of who){const r=CROWD.get(w.o);if(r&&r.h)ghostly(r.h,!!w.o.iv)}
 /* mobs: nearest N as full 3D, the rest as billboards or far markers */
 const nr=[];for(const e of E){if(e.dead)continue;const dx=e.x-cam.x,dy=e.y-cam.y,d2=dx*dx+dy*dy;if(d2>sg2)continue;e._d=d2;nr.push(e)}nr.sort((a,b)=>a._d-b._d);mkN=0;let nB=0;
 /* monsters: the nearest as painted models, any not built yet as billboards or far markers */
 if(!MOBS)MOBS=makeMobs(scene);
 /* players turned into chickens are drawn as chickens */
 const hens=[];if(iAmHen&&!P.inside)hens.push(henFor(P,P));for(const o of NET.others.values())if(o.ch&&!o.bd)hens.push(henFor(o,o));if(hens.length)nr.unshift(...hens);
 const drawn=MOBS.update(nr,{q:qLv,max:q.mobs,near:[0,5,10][qLv],budget:3,px:P.x,py:P.y,dt,t,now,fr:G.fr,DIR,gore:P.gore!==false,gibc:typeof GIBC!=='undefined'?GIBC:null});
 elites(scene,nr,drawn,t,qLv);
 for(const e of nr){if(drawn.has(e))continue;if(e.hen)continue;const def=MOB[e.t],chick=e.chk>0||e.cx;
  if(nB<q.bills){nB++;let a=ACT.get(e);if(!a){const b=billFor(e),m=billMesh(b.sz),s=new TH.Group();s.add(m);a=addActor(e,()=>({g:s,m,shared:true,pk:null}))}a.seen=T0;const b=billFor(e);if(a.m.material!==b.mat)a.m.material=b.mat;a.m.rotation.y=Math.PI/4-G.yaw;a.g.position.set(e.x,0,e.y)}
  else markFar(e)}
 for(const [o,a] of ACT)if(a.seen!==T0)release(o,a);
 if(mkN||MK.count){MK.count=mkN;MK.instanceMatrix.needsUpdate=true;if(MK.instanceColor)MK.instanceColor.needsUpdate=true}
 /* animated props */
 for(const [o,e] of objM){for(const m of e.an){if(m.userData.fl!==undefined){const k=1+Math.sin(t*14+m.userData.fl*2)*.14+Math.random()*.08;m.scale.set(1/k*.9+.1,k,1/k*.9+.1);m.rotation.y+=dt*3}if(m.userData.pulse)m.material.opacity=.45+.2*Math.sin(t*4)}}
 nightUpdate();
 updHaz(t);updDrops(t);drawSpells(dt,t);lightPass();
 R.render(scene,cam3);fpsTick(now)}
/* ------------ labels / screen projection ------------ */
const _p=new TH.Vector3();
function projH(x,y,h){_p.set(x,h||0,y).project(cam3);return [(_p.x*.5+.5)*cv.width,(-_p.y*.5+.5)*cv.height]}
G.proj=(x,y)=>projH(x,y,0);G.projH=projH;
G.pick=(cx,cy)=>{const v=new TH.Vector3(cx/innerWidth*2-1,-(cy/innerHeight)*2+1,.5).unproject(cam3),dir=v.sub(cam3.position).normalize(),t=-cam3.position.y/dir.y;return {x:cam3.position.x+dir.x*t,y:cam3.position.z+dir.z*t}};
G.init=()=>{if(ready)return;
 cv3=document.createElement('canvas');cv3.id='c3';cv3.style.cssText='position:fixed;left:0;top:0;width:100%;height:100%;z-index:0;display:none';const c2=document.getElementById('c');c2.parentNode.insertBefore(cv3,c2);vg3=document.createElement('div');vg3.id='vg3';vg3.style.cssText='position:fixed;inset:0;pointer-events:none;z-index:0;display:none';c2.parentNode.insertBefore(vg3,c2);
 R=new TH.WebGLRenderer({canvas:cv3,antialias:true,powerPreference:'high-performance'});R.setPixelRatio(Math.min(devicePixelRatio||1,2));R.shadowMap.enabled=true;R.shadowMap.type=TH.PCFShadowMap;R.toneMapping=TH.ACESFilmicToneMapping;
 scene=new TH.Scene();scene.fog=new TH.Fog(0x1a2a2a,34,80);{const pm=new TH.PMREMGenerator(R);scene.environment=pm.fromScene(new RoomEnvironment(),.04).texture;scene.environmentIntensity=.6}cam3=new TH.PerspectiveCamera(30,1,.5,160);RAMP=ramp([.18,.3,.45,.6,.75,.88,1]);
 hemi=new TH.HemisphereLight(0xa8c0c8,0x2a3a22,.95);sun=new TH.DirectionalLight(0xffe0b0,1.9);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);Object.assign(sun.shadow.camera,{left:-18,right:18,top:18,bottom:-18,near:1,far:80});sun.shadow.bias=-.0006;sun.shadow.normalBias=.04;scene.add(hemi,sun,sun.target);
 fxSetup();spellSetup();ready=true;G.resize();applyQ()};
G.resize=()=>{if(!ready)return;R.setSize(innerWidth,innerHeight);R.setPixelRatio(Math.min(devicePixelRatio||1,QS[qLv].pr));cam3.aspect=innerWidth/innerHeight;cam3.fov=innerWidth<innerHeight?42:30;cam3.updateProjectionMatrix()};
G.setOn=(on)=>{if(on&&!ready)G.init();if(on&&!G.on&&ld&&ld.ph===2)ld=null;G.on=!!on&&ready;if(cv3)cv3.style.display=G.on?'block':'none';if(vg3)vg3.style.display=G.on?'block':'none';try{localStorage.setItem('dp.g3',G.on?'1':'0')}catch(e){}document.getElementById('c').style.background=G.on?'transparent':'';G.resize()};
G.hOf=e=>e.chk>0||e.cx?1:MOB[e.t]?mobHeight(e):2.2;function applyQ(){if(!ready)return;const q=QS[qLv];R.setPixelRatio(Math.min(devicePixelRatio||1,q.pr));R.setSize(innerWidth,innerHeight);const on=q.shadow>0;if(R.shadowMap.enabled!==on){R.shadowMap.enabled=on;scene.traverse(o=>{if(o.material){const m=o.material;(Array.isArray(m)?m:[m]).forEach(x=>x.needsUpdate=true)}})}
 if(on&&sun.shadow.mapSize.x!==q.shadow){sun.shadow.mapSize.set(q.shadow,q.shadow);if(sun.shadow.map){sun.shadow.map.dispose();sun.shadow.map=null}}G.q=q}
G.setQ=(v)=>{qSel=v;try{localStorage.setItem('dp.g3q',v)}catch(e){}qLv=v==='auto'?2:Math.max(0,['low','med','high'].indexOf(v));qCap=2;qT=performance.now();chunkRebuildAll();applyQ()};
G.qName=()=>qSel==='auto'?'Auto ('+QS[qLv].n+')':QS[qLv].n;G.qSel=()=>qSel;
G.cc=(on)=>{G.ccs=on?{a:.4}:null;return 0};G.dbg=()=>({ks:ME&&ME.key,yaw:ME?ME.face:null,swing:P.swing,bt:[...chunks.values()].map(c=>c.batch?c.batch.list.length:(c.nob?"n":"-")).join(","),ch:chunks.size,kids:scene.children.length,cam:cam3.position.toArray(),sr:sightR,q:qLv,fog:[scene.fog.near,scene.fog.far],far:cam3.far,hemi:hemi.intensity,exp:R.toneMappingExposure});
G.hero=()=>ME;G.crowd=()=>CROWD;G.mobs=()=>MOBS;G.info=()=>({geo:R.info.memory.geometries,tex:R.info.memory.textures,calls:R.info.render.calls,tris:R.info.render.triangles,q:QS[qLv].n});
G.lights=()=>({hemi,sun,scene,R,LP});
G.lineup=(list,x,y)=>{G._lu&&G._lu.forEach(g=>scene.remove(g));G._lu=list.map((o,i)=>{const h=mkHuman(o);h.g.position.set(x+(i%4)*1.7,0,y+Math.floor(i/4)*2.4);h.g.rotation.y=.5;scene.add(h.g);const fa={h};if(o.wid){setWeapon(fa,o.wid,o.wt||0,o.en);G._lf=G._lf||[];G._lf.push(fa)}poseHuman(h,0,false,0,fa.kind||'');return h.g})};
G.lineupFx=t=>{(G._lf||[]).forEach(a=>weaponFx(a,t))};
G.frame=frame;G.ready=()=>ready;

try{if(localStorage.getItem('dp.g3')!=='0')G.setOn(true)}catch(e){}
