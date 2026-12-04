import * as T from 'three';
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js';
/* Dark Portals style lab: everything procedural (noise + code-drawn textures), no painted assets. */
const $=s=>document.querySelector(s);
let seed=7;const rnd=()=>{seed=(seed*16807)%2147483647;return (seed-1)/2147483646};
const hs=(x,y)=>{let n=Math.sin(x*127.1+y*311.7)*43758.5453;return n-Math.floor(n)};
const sm=t=>t*t*(3-2*t);
function vn(x,y){const ix=Math.floor(x),iy=Math.floor(y),fx=sm(x-ix),fy=sm(y-iy);const a=hs(ix,iy),b=hs(ix+1,iy),c=hs(ix,iy+1),d=hs(ix+1,iy+1);return a+(b-a)*fx+(c-a)*fy+(a-b-c+d)*fx*fy}
const fbm=(x,y,o=4)=>{let s=0,a=.5,f=1;for(let i=0;i<o;i++){s+=a*vn(x*f,y*f);a/=2;f*=2}return s};
const mix=(a,b,t)=>a+(b-a)*t,cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x));
const col=(r,g,b)=>`rgb(${r|0},${g|0},${b|0})`;
/* ---------- renderer ---------- */
const R=new T.WebGLRenderer({antialias:true,powerPreference:'high-performance'});R.setPixelRatio(Math.min(devicePixelRatio,2));R.shadowMap.enabled=true;R.shadowMap.type=T.PCFSoftShadowMap;R.toneMapping=T.ACESFilmicToneMapping;document.body.prepend(R.domElement);
const scene=new T.Scene(),cam=new T.PerspectiveCamera(30,1,.5,200);
function resize(){R.setSize(innerWidth,innerHeight);cam.aspect=innerWidth/innerHeight;cam.fov=innerWidth<innerHeight?42:30;cam.updateProjectionMatrix()}addEventListener('resize',resize);
/* ---------- materials (toon so we can swap shading ramps per style) ---------- */
const mats=[];
function ramp(steps){const d=new Uint8Array(steps.map(v=>Math.round(v*255)));const t=new T.DataTexture(d,steps.length,1,T.RedFormat);t.minFilter=t.magFilter=T.NearestFilter;t.needsUpdate=true;return t}
const RAMPS={soft:ramp([.18,.3,.45,.6,.75,.88,1]),toon:ramp([.3,.62,1]),night:ramp([.08,.16,.3,.5,.75,1])};
function M(o){const m=new T.MeshToonMaterial(o);m.gradientMap=RAMPS.soft;mats.push(m);return m}
function canvasTex(w,h,draw,rep){const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;if(rep){t.wrapS=t.wrapT=T.RepeatWrapping}return t}
/* ground: grass/moss/dirt path/slabs/tufts/flowers - all from noise */
const W=36,PN=1024;
const pathX=z=>-5+.55*z+2.2*Math.sin(z*.38);
const pathD=(x,z)=>Math.abs(x-pathX(z));
function groundTex(){return canvasTex(PN,PN,(g,w,h)=>{const im=g.createImageData(w,h),d=im.data;
 for(let py=0;py<h;py++)for(let px=0;px<w;px++){const x=(px/w-.5)*W,z=(py/h-.5)*W;
  const n1=fbm(x*.35,z*.35,5),n2=fbm(x*1.7+9,z*1.7,3),n3=fbm(x*5,z*5,2);
  let r=mix(34,62,n1),gg=mix(60,98,n1),b=mix(30,44,n1);                        // grass
  const moss=cl((fbm(x*.6+4,z*.6,4)-.5)*3+.5);r=mix(r,52,moss*.4);gg=mix(gg,112,moss*.45);b=mix(b,38,moss*.3);
  const dark=cl((fbm(x*.25-5,z*.25+2,3)-.55)*4);r*=1-dark*.35;gg*=1-dark*.3;b*=1-dark*.2;
  const pd=pathD(x,z)+(n2-.5)*1.6+(n3-.5)*.5,pm=cl((2.1-pd)*1.3);                 // dirt path
  const dr=mix(118,150,n2),dg=mix(92,112,n2),db=mix(52,68,n2);r=mix(r,dr,pm);gg=mix(gg,dg,pm);b=mix(b,db,pm);
  const dust=pm*cl((n3-.45)*3);r+=dust*14;gg+=dust*12;b+=dust*6;
  const tex=(n3-.5)*22;r+=tex;gg+=tex;b+=tex*.6;
  const o=(py*w+px)*4;d[o]=r;d[o+1]=gg;d[o+2]=b;d[o+3]=255}
 g.putImageData(im,0,0);
 const ppu=w/W,P=(x,z)=>[(x/W+.5)*w,(z/W+.5)*h];
 // flat stone slabs on the path
 for(let i=0;i<30;i++){const z=-8+rnd()*24,x=pathX(z)+(rnd()-.5)*2.6,[a,b]=P(x,z),sw=(.7+rnd()*.9)*ppu,sh=(.5+rnd()*.6)*ppu;g.save();g.translate(a,b);g.rotate((rnd()-.5)*.8);
  const gr=g.createLinearGradient(0,-sh/2,0,sh/2),v=110+rnd()*30;gr.addColorStop(0,col(v+14,v+14,v+8));gr.addColorStop(1,col(v-18,v-18,v-14));g.fillStyle=gr;g.beginPath();g.ellipse(0,0,sw/2,sh/2,0,0,7);g.fill();g.strokeStyle='rgba(20,20,15,.45)';g.lineWidth=1.5;g.stroke();g.restore()}
 // grass tufts + clover strokes
 for(let i=0;i<9000;i++){const x=(rnd()-.5)*W,z=(rnd()-.5)*W;if(pathD(x,z)<1.6)continue;const [a,b]=P(x,z),l=3+rnd()*6,v=rnd();g.strokeStyle=v<.5?`rgba(${70+rnd()*30},${130+rnd()*40},${50},.55)`:`rgba(${25},${55+rnd()*25},${28},.5)`;g.lineWidth=1.2;g.beginPath();g.moveTo(a,b);g.lineTo(a+(rnd()-.5)*4,b-l);g.stroke()}
 // little stones, mushrooms caps, wildflowers
 for(let i=0;i<260;i++){const x=(rnd()-.5)*W,z=(rnd()-.5)*W,[a,b]=P(x,z);g.fillStyle=col(95+rnd()*40,92+rnd()*35,85+rnd()*30);g.beginPath();g.ellipse(a,b,2+rnd()*4,1.5+rnd()*3,0,0,7);g.fill()}
 for(let i=0;i<120;i++){const x=(rnd()-.5)*W,z=(rnd()-.5)*W;if(pathD(x,z)<1.2)continue;const [a,b]=P(x,z);g.fillStyle=rnd()<.6?'rgb(150,110,210)':'rgb(220,215,170)';g.beginPath();g.arc(a,b,1.8,0,7);g.fill()}
 })}
function brickTex(){return canvasTex(512,512,(g,w,h)=>{g.fillStyle='#1b2024';g.fillRect(0,0,w,h);const rows=8,bh=h/rows;
 for(let r=0;r<rows;r++){const off=(r%2)*w/8;for(let c=-1;c<5;c++){const bw=w/4,x=c*bw+off,y=r*bh,v=60+rnd()*34,tint=rnd()*14;g.fillStyle=col(v-6+tint*.3,v+4,v+14+tint);g.fillRect(x+2,y+2,bw-4,bh-4);
  const gr=g.createLinearGradient(0,y,0,y+bh);gr.addColorStop(0,'rgba(255,255,255,.12)');gr.addColorStop(.25,'rgba(255,255,255,0)');gr.addColorStop(1,'rgba(0,0,0,.28)');g.fillStyle=gr;g.fillRect(x+2,y+2,bw-4,bh-4)}}
 for(let i=0;i<5000;i++){g.fillStyle=`rgba(${rnd()<.5?0:255},${rnd()<.5?0:255},${rnd()<.5?0:255},.06)`;g.fillRect(rnd()*w,rnd()*h,2,2)}
 const mg=g.createLinearGradient(0,h*.7,0,h);mg.addColorStop(0,'rgba(60,110,50,0)');mg.addColorStop(1,'rgba(60,110,50,.35)');g.fillStyle=mg;g.fillRect(0,0,w,h)},1)}
function slabTex(){return canvasTex(512,512,(g,w,h)=>{g.fillStyle='#14171b';g.fillRect(0,0,w,h);for(let i=0;i<60;i++){const x=rnd()*w,y=rnd()*h,r=22+rnd()*34;g.save();g.translate(x,y);g.rotate(rnd()*3);const v=50+rnd()*34;g.fillStyle=col(v,v+4,v+10);g.beginPath();for(let k=0;k<6;k++){const a=k/6*6.283;g.lineTo(Math.cos(a)*r*(.8+rnd()*.3),Math.sin(a)*r*(.8+rnd()*.3))}g.closePath();g.fill();g.strokeStyle='rgba(0,0,0,.5)';g.lineWidth=2;g.stroke();g.restore()}
 for(let i=0;i<4000;i++){g.fillStyle=`rgba(255,255,255,${rnd()*.05})`;g.fillRect(rnd()*w,rnd()*h,2,2)}},1)}
function woodTex(){return canvasTex(256,256,(g,w,h)=>{const pl=5,ph=h/pl;for(let i=0;i<pl;i++){const v=rnd()*20;g.fillStyle=col(112+v,74+v*.6,42+v*.3);g.fillRect(0,i*ph,w,ph);for(let k=0;k<26;k++){g.strokeStyle=`rgba(40,22,10,${.1+rnd()*.18})`;g.lineWidth=1;g.beginPath();let y=i*ph+rnd()*ph;g.moveTo(0,y);for(let x=0;x<=w;x+=16){y+=(rnd()-.5)*1.5;g.lineTo(x,y)}g.stroke()}g.fillStyle='rgba(20,10,5,.7)';g.fillRect(0,i*ph,w,2)}},1)}
function boxUV(g,ox,oy,oz,s=.5){const p=g.attributes.position,n=g.attributes.normal,uv=g.attributes.uv;for(let i=0;i<p.count;i++){const x=p.getX(i)+ox,y=p.getY(i)+oy,z=p.getZ(i)+oz,ax=Math.abs(n.getX(i)),ay=Math.abs(n.getY(i));if(ay>.5)uv.setXY(i,x*s,z*s);else if(ax>.5)uv.setXY(i,z*s,y*s);else uv.setXY(i,x*s,y*s)}}
/* ---------- helpers ---------- */
const solids=[]; // {x1,x2,z1,z2} aabb or {x,z,r}
function mesh(g,m,x=0,y=0,z=0,cast=true,rec=true){const o=new T.Mesh(g,m);o.position.set(x,y,z);o.castShadow=cast;o.receiveShadow=rec;scene.add(o);return o}
function noisy(g,amp,sc,f){const p=g.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),n=fbm(x*sc+3.1,z*sc+y*sc,3)-.5;const l=Math.hypot(x,y,z)||1;const k=1+n*amp;p.setXYZ(i,x*k,y*(f||1)*k,z*k)}}
function paint(g,fn){const p=g.attributes.position,c=new Float32Array(p.count*3);for(let i=0;i<p.count;i++){const q=fn(p.getX(i),p.getY(i),p.getZ(i));c[i*3]=q[0];c[i*3+1]=q[1];c[i*3+2]=q[2]}g.setAttribute('color',new T.BufferAttribute(c,3));return g}
function flat(g){const n=g.toNonIndexed();n.computeVertexNormals();return n}
const rg=(a,b,t)=>a.map((v,i)=>(v+(b[i]-v)*t)/255);
/* ---------- scenery builders ---------- */
const matBrick=M({map:brickTex()}),matWood=M({map:woodTex()}),matIron=M({color:0x2b2f36});
function wallSeg(x1,z1,x2,z2,h,th,broken){const len=Math.hypot(x2-x1,z2-z1),n=Math.ceil(len/1.4),dx=(x2-x1)/n,dz=(z2-z1)/n;
 for(let i=0;i<n;i++){const cx=x1+dx*(i+.5),cz=z1+dz*(i+.5),hh=broken?h*(.45+rnd()*.55):h,ax=Math.abs(dx)>Math.abs(dz);
  const g=ax?new T.BoxGeometry(Math.abs(dx)+.02,hh,th):new T.BoxGeometry(th,hh,Math.abs(dz)+.02);boxUV(g,cx,hh/2,cz);mesh(g,matBrick,cx,hh/2,cz);
  const cap=ax?new T.BoxGeometry(Math.abs(dx)+.1,.22,th+.18):new T.BoxGeometry(th+.18,.22,Math.abs(dz)+.1);boxUV(cap,cx,hh,cz);mesh(cap,matBrick,cx,hh+.1,cz);
  solids.push(ax?{x1:cx-Math.abs(dx)/2,x2:cx+Math.abs(dx)/2,z1:cz-th/2,z2:cz+th/2}:{x1:cx-th/2,x2:cx+th/2,z1:cz-Math.abs(dz)/2,z2:cz+Math.abs(dz)/2})}}
function pillar(x,z,h=3.4){const g=new T.BoxGeometry(.9,h,.9);boxUV(g,x,h/2,z);mesh(g,matBrick,x,h/2,z);const b=new T.BoxGeometry(1.15,.4,1.15);boxUV(b,x,.2,z);mesh(b,matBrick,x,.2,z);const c=new T.BoxGeometry(1.1,.35,1.1);boxUV(c,x,h,z);mesh(c,matBrick,x,h+.1,z);solids.push({x1:x-.55,x2:x+.55,z1:z-.55,z2:z+.55})}
function fence(x1,z1,x2,z2){const len=Math.hypot(x2-x1,z2-z1),n=Math.round(len/.45),dx=(x2-x1)/n,dz=(z2-z1)/n;
 for(let i=0;i<=n;i++){const x=x1+dx*i,z=z1+dz*i;mesh(new T.CylinderGeometry(.04,.04,2.1,5),matIron,x,1.05,z);const s=mesh(new T.ConeGeometry(.09,.3,5),matIron,x,2.25,z)}
 const ax=Math.abs(dx)>Math.abs(dz);for(const y of [.5,1.7]){const g=ax?new T.BoxGeometry(len,.07,.07):new T.BoxGeometry(.07,.07,len);mesh(g,matIron,(x1+x2)/2,y,(z1+z2)/2)}
 solids.push({x1:Math.min(x1,x2)-.1,x2:Math.max(x1,x2)+.1,z1:Math.min(z1,z2)-.1,z2:Math.max(z1,z2)+.1})}
const canopyMat=M({vertexColors:true}),barkMat=M({color:0x4a3626}),pineMat=M({vertexColors:true});
function tree(x,z,s=1,kind='oak'){
 if(kind==='pine'){const gs=[];for(let i=0;i<5;i++){const g=new T.ConeGeometry(1.5*s*(1-i*.17),1.6*s,7);g.translate(0,(1+i*.9)*s,0);noisy(g,.35,2,1);gs.push(paint(flat(g),(a,b,c)=>rg([12,40,34],[40,84,52],cl((b/s-.2)/5+fbm(a,c,2)*.3)).map(v=>v)))}
  mesh(new T.CylinderGeometry(.12*s,.2*s,1.2*s,5),barkMat,x,.6*s,z);mesh(mergeGeometries(gs),pineMat,x,0,z);solids.push({x,z,r:.35*s});return}
 const gs=[];const blobs=5+((rnd()*3)|0);
 for(let i=0;i<blobs;i++){const g=new T.IcosahedronGeometry((1.2+rnd()*.9)*s,1);g.scale(1.25,.75,1.25);g.translate((rnd()-.5)*2.6*s,(3.1+rnd()*1.2)*s,(rnd()-.5)*2.6*s);noisy(g,.55,1.3,1);gs.push(paint(flat(g),(a,b,c)=>{const t=cl((b/s-2.2)/2.4+(fbm(a*.8,c*.8,2)-.5)*.5);return rg([14,44,30],[56,98,48],t)}))}
 mesh(new T.CylinderGeometry(.22*s,.42*s,3.4*s,7),barkMat,x,1.7*s,z);
 for(let i=0;i<3;i++){const b=mesh(new T.CylinderGeometry(.07*s,.14*s,1.6*s,5),barkMat,x,2.6*s,z);b.rotation.set((rnd()-.5)*1.2,rnd()*6,.8)}
 mesh(mergeGeometries(gs),canopyMat,x,0,z);solids.push({x,z,r:.5*s})}
function bush(x,z,s=1){const gs=[];for(let i=0;i<4;i++){const g=new T.IcosahedronGeometry((.7+rnd()*.4)*s,1);g.scale(1.2,.8,1.2);g.translate((rnd()-.5)*1.4*s,.55*s+rnd()*.3*s,(rnd()-.5)*1.4*s);noisy(g,.5,1.8,1);gs.push(paint(flat(g),(a,b,c)=>rg([16,52,32],[52,100,48],cl(b/(1.3*s)+(fbm(a*2,c*2,2)-.5)*.5))))}mesh(mergeGeometries(gs),canopyMat,x,0,z);}
function rock(x,z,s=1,c=[62,64,70]){const g=new T.DodecahedronGeometry(.55*s,0);noisy(g,.5,2,.7);const m=mesh(paint(flat(g),(a,b,cc)=>rg(c.map(v=>v*.8),c.map(v=>v*1.15),cl(b/s+.5))),canopyMat,x,.25*s,z);m.rotation.y=rnd()*6}
function crate(x,z,s=1,ry=0){const g=new T.BoxGeometry(1.5*s,1.5*s,1.5*s);boxUV(g,x,0,z,.6);const m=mesh(g,matWood,x,.75*s,z);m.rotation.y=ry;
 for(const [sx,sz] of [[1,1],[1,-1],[-1,1],[-1,-1]])for(const sy of [1,-1]){const c=new T.Mesh(new T.BoxGeometry(.22*s,.22*s,.22*s),matIron);c.position.set(sx*.7*s,sy*.7*s,sz*.7*s);c.castShadow=true;m.add(c)}
 solids.push({x1:x-.85*s,x2:x+.85*s,z1:z-.85*s,z2:z+.85*s})}
function mushroom(x,z,s=1){const st=mesh(new T.CylinderGeometry(.07*s,.1*s,.3*s,6),M({color:0xd8cfb8}),x,.15*s,z);const g=new T.SphereGeometry(.22*s,8,5,0,6.283,0,1.6);g.scale(1,.7,1);const m=mesh(g,M({color:0xb0452c}),x,.3*s,z);for(let i=0;i<4;i++){const d=new T.Mesh(new T.SphereGeometry(.035*s,5,4),M({color:0xf3e8d0}));const a=rnd()*6,r=.12*s;d.position.set(Math.cos(a)*r,.12*s,Math.sin(a)*r);m.add(d)}}
function grass(){const g=new T.ConeGeometry(.05,.55,3);g.translate(0,.275,0);const N=7000,im=new T.InstancedMesh(g,M({vertexColors:false,color:0xffffff}),N),Mx=new T.Matrix4(),C=new T.Color(),q=new T.Quaternion(),s=new T.Vector3(),p=new T.Vector3(),e=new T.Euler();let n=0;
 while(n<N){const x=(rnd()-.5)*(W-4),z=(rnd()-.5)*(W-4);if(pathD(x,z)<2.1||z<-8.2)continue;if(solids.some(o=>o.r?Math.hypot(x-o.x,z-o.z)<o.r+.3:(x>o.x1-.3&&x<o.x2+.3&&z>o.z1-.3&&z<o.z2+.3)))continue;
  e.set((rnd()-.5)*.5,rnd()*6,(rnd()-.5)*.5);q.setFromEuler(e);const h=.6+rnd()*1.1;s.set(1,h,1);p.set(x,0,z);Mx.compose(p,q,s);im.setMatrixAt(n,Mx);const t=rnd();C.setRGB(mix(.05,.15,t),mix(.2,.36,t),mix(.06,.1,t));im.setColorAt(n,C);n++}
 im.receiveShadow=true;scene.add(im)}
/* campfire */
const fire=new T.Group();let flames=[],sparks=[],fireLight;
function campfire(x,z){fire.position.set(x,0,z);scene.add(fire);
 for(let i=0;i<7;i++){const l=new T.Mesh(new T.CylinderGeometry(.09,.1,1.1,6),M({color:0x4a3322}));l.castShadow=true;const a=i/7*6.283;l.position.set(Math.cos(a)*.35,.12,Math.sin(a)*.35);l.rotation.z=1.25;l.rotation.y=-a;fire.add(l)}
 for(let i=0;i<8;i++){const r=new T.Mesh(new T.DodecahedronGeometry(.13+rnd()*.06,0),M({color:0x6f7075}));const a=i/8*6.283;r.position.set(Math.cos(a)*.7,.1,Math.sin(a)*.7);r.castShadow=true;fire.add(r)}
 const fm=(c,o)=>new T.MeshBasicMaterial({color:c,transparent:true,opacity:o,blending:T.AdditiveBlending,depthWrite:false,fog:false});
 [[0xff5a10,.75,.5,1.2],[0xffa020,.8,.33,.9],[0xfff0a0,.9,.18,.55]].forEach(([c,o,r,h],i)=>{const m=new T.Mesh(new T.ConeGeometry(r,h,7),fm(c,o));m.position.y=h/2+.1;m.userData={h,i};fire.add(m);flames.push(m)});
 for(let i=0;i<26;i++){const s=new T.Mesh(new T.BoxGeometry(.04,.04,.04),fm(0xffc060,.9));s.userData={t:rnd()*2,v:.6+rnd()*.8,a:rnd()*6,r:rnd()*.35};fire.add(s);sparks.push(s)}
 fireLight=new T.PointLight(0xff8a30,40,14,1.6);fireLight.position.set(x,1.1,z);scene.add(fireLight);solids.push({x,z,r:.6})}
/* hero built from primitives */
const hero=new T.Group();let legL,legR,coat,armR;
function buildHero(){const cm=M({color:0x7c3b24}),trim=M({color:0x2c7f86}),skin=M({color:0xd8a47c}),dk=M({color:0x2a1d18}),hat=M({color:0x6a3020});
 const add=(m,p,par=hero)=>{m.castShadow=true;m.position.set(...p);par.add(m);return m};
 legL=new T.Group();legR=new T.Group();legL.position.set(-.16,.8,0);legR.position.set(.16,.8,0);hero.add(legL,legR);
 for(const l of [legL,legR]){add(new T.Mesh(new T.CylinderGeometry(.09,.08,.7,6),dk),[0,-.38,0],l);add(new T.Mesh(new T.BoxGeometry(.17,.12,.3),dk),[0,-.73,.05],l)}
 coat=add(new T.Mesh(new T.CylinderGeometry(.32,.55,1.25,9),cm),[0,1.2,0]);
 add(new T.Mesh(new T.CylinderGeometry(.325,.33,.1,9),trim),[0,1.55,0]);add(new T.Mesh(new T.TorusGeometry(.34,.04,5,12),dk),[0,1.38,0]).rotation.x=Math.PI/2;
 add(new T.Mesh(new T.CylinderGeometry(.3,.36,.9,8,1,true),M({color:0x5a2a1c,side:T.DoubleSide})),[0,1.2,-.2]);
 add(new T.Mesh(new T.SphereGeometry(.18,10,8),skin),[0,1.95,0]);
 add(new T.Mesh(new T.CylinderGeometry(.5,.5,.05,12),hat),[0,2.08,0]);const cone=add(new T.Mesh(new T.ConeGeometry(.28,.75,10),hat),[0,2.48,0]);cone.rotation.x=-.2;
 armR=new T.Group();armR.position.set(.38,1.6,0);hero.add(armR);add(new T.Mesh(new T.CylinderGeometry(.07,.07,.6,6),cm),[0,-.25,0],armR);
 const sw=new T.Group();sw.position.set(-.4,1.0,-.05);sw.rotation.z=.25;hero.add(sw);add(new T.Mesh(new T.BoxGeometry(.06,.9,.03),M({color:0x9aa6b4})),[0,-.35,0],sw);add(new T.Mesh(new T.BoxGeometry(.22,.05,.06),M({color:0xc89a3a})),[0,.1,0],sw);
 hero.scale.setScalar(1.1);scene.add(hero)}
/* ---------- build world ---------- */
function build(){
 const gm=M({map:groundTex()});const gp=mesh(new T.PlaneGeometry(W,W),gm,0,0,0,false,true);gp.rotation.x=-Math.PI/2;
 const fl=mesh(new T.PlaneGeometry(W,12),M({map:(()=>{const t=slabTex();t.repeat.set(5,2);return t})()}),0,.02,-14.5,false,true);fl.rotation.x=-Math.PI/2;
 wallSeg(-14,-8.6,4,-8.6,3.2,1.1,true);wallSeg(4,-8.6,4,2,3.2,1.1,true);wallSeg(4,2,4,10,3.0,1.1,true);
 pillar(-14,-8.6,3.8);pillar(4,-8.6,4.2);pillar(-3,-8.6,3.6);
 fence(-13.6,-5.5,-13.6,3);pillar(-13.6,-6,3.2);pillar(-13.6,3.4,3.2);
 for(let i=0;i<8;i++)rock(-1.5+rnd()*4,-7.4+rnd()*1.2,.5+rnd()*.7,[66,68,74]);
 crate(9,-2.5,1,.1);crate(9.4,-.4,1,-.1);crate(11,1.5,1,.2);crate(8.9,1.9,.9,.05);
 tree(-9,6,1.5);tree(-12,12,1.6);tree(-4,-4,1.3);tree(-15,-1,1.4);tree(16,-5,1.5);tree(-7,-5.5,1.2);
 for(let i=0;i<14;i++){const a=rnd()*6,r=5+rnd()*12,x=Math.cos(a)*r,z=Math.sin(a)*r+4;if(Math.abs(x)<16&&z>-6&&z<17&&x<4&&z<9&&pathD(x,z)>2.5&&!solids.some(o=>o.r?Math.hypot(x-o.x,z-o.z)<2:(x>o.x1-2&&x<o.x2+2&&z>o.z1-2&&z<o.z2+2)))tree(x,z,.9+rnd()*.5,i%3===0?'pine':'oak')}
 for(let i=0;i<10;i++)bush((rnd()-.5)*30,(rnd()-.2)*26+2,.8+rnd()*.7);
 for(let i=0;i<10;i++)rock((rnd()-.5)*30,(rnd()-.2)*26,.4+rnd()*.6);
 for(let i=0;i<18;i++){const x=(rnd()-.5)*28,z=(rnd()-.3)*24;if(pathD(x,z)>1.7)mushroom(x,z,.8+rnd()*.8)}
 campfire(pathX(1.5)+2.2,1.5);
 grass();buildHero();hero.position.set(pathX(5)-1,0,5)}
/* ---------- lights / styles ---------- */
const hemi=new T.HemisphereLight(0x9fb8c4,0x2a3a22,1),sun=new T.DirectionalLight(0xffe0b0,2);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);Object.assign(sun.shadow.camera,{left:-16,right:16,top:16,bottom:-16,near:1,far:70});sun.shadow.bias=-.0006;sun.shadow.normalBias=.04;scene.add(hemi,sun,sun.target);
const STYLES=[
 {n:'Painterly dusk',bg:0x16231f,fog:[26,70],hemi:[0x8fa8b8,0x22301c,.8],sun:[0xffd9a8,1.5,[-9,14,6]],ramp:'soft',fire:46,exp:.95,vig:.55,tint:'rgba(255,170,90,.06)'},
 {n:'Storybook toon',bg:0x6fa8c8,fog:[40,95],hemi:[0xcfe6ff,0x4a6a3a,1.0],sun:[0xfff3d6,2.0,[-8,16,8]],ramp:'toon',fire:20,exp:1.15,vig:.18,tint:'rgba(255,255,255,0)'},
 {n:'Night torchlight',bg:0x070a10,fog:[34,75],hemi:[0x4a5a9a,0x141a2a,.7],sun:[0x6a80c0,1.0,[-7,14,5]],ramp:"night",fire:160,exp:.95,vig:.85,tint:'rgba(0,10,40,.1)'}];
let style=0;
function applyStyle(i){style=i;const s=STYLES[i];scene.background=new T.Color(s.bg);scene.fog=new T.Fog(s.bg,s.fog[0],s.fog[1]);hemi.color.setHex(s.hemi[0]);hemi.groundColor.setHex(s.hemi[1]);hemi.intensity=s.hemi[2];sun.color.setHex(s.sun[0]);sun.intensity=s.sun[1];sun.userData.off=s.sun[2];for(const m of mats){m.gradientMap=RAMPS[s.ramp];m.needsUpdate=true}R.toneMappingExposure=s.exp;$('#vg').style.background=`radial-gradient(ellipse at 50% 55%,rgba(0,0,0,0) ${55-s.vig*25}%,rgba(0,0,0,${s.vig}) 100%),${s.tint}`;$('#sn').textContent=(i+1)+'/3 · '+s.n;document.querySelectorAll('.pb').forEach((b,k)=>b.classList.toggle('on',k===i))}
/* ---------- input / loop ---------- */
const keys={};addEventListener('keydown',e=>keys[e.code]=1);addEventListener('keyup',e=>keys[e.code]=0);
let joy=null,jv=[0,0];const jb=$('#joy'),jk=$('#knob');
addEventListener('pointerdown',e=>{if(e.target.closest('.pb'))return;joy={id:e.pointerId,x:e.clientX,y:e.clientY};jb.style.cssText=`display:block;left:${e.clientX-50}px;top:${e.clientY-50}px`;jk.style.transform=''});
addEventListener('pointermove',e=>{if(!joy||e.pointerId!==joy.id)return;let dx=e.clientX-joy.x,dy=e.clientY-joy.y;const l=Math.hypot(dx,dy),m=46;if(l>m){dx*=m/l;dy*=m/l}jv=[dx/m,dy/m];jk.style.transform=`translate(${dx}px,${dy}px)`});
const endj=e=>{if(joy&&e.pointerId===joy.id){joy=null;jv=[0,0];jb.style.display='none'}};addEventListener('pointerup',endj);addEventListener('pointercancel',endj);
function collide(p,r){for(const o of solids){if(o.r){const dx=p.x-o.x,dz=p.z-o.z,d=Math.hypot(dx,dz),mn=o.r+r;if(d<mn&&d>0){p.x=o.x+dx/d*mn;p.z=o.z+dz/d*mn}}else{const cx=cl(p.x,o.x1,o.x2),cz=cl(p.z,o.z1,o.z2),dx=p.x-cx,dz=p.z-cz,d=Math.hypot(dx,dz);if(d<r){if(d>0){p.x=cx+dx/d*r;p.z=cz+dz/d*r}else p.x+=r}}}}
let t=0,face=0,last=0;
function loop(ts){requestAnimationFrame(loop);const dt=Math.min(.05,(ts-last)/1000||.016);last=ts;t+=dt;
 let mx=(keys.KeyD||keys.ArrowRight?1:0)-(keys.KeyA||keys.ArrowLeft?1:0)+jv[0],my=(keys.KeyS||keys.ArrowDown?1:0)-(keys.KeyW||keys.ArrowUp?1:0)+jv[1];const ml=Math.hypot(mx,my);if(ml>1){mx/=ml;my/=ml}
 const vx=(mx+my)*.7071*3.4,vz=(-mx+my)*.7071*3.4,mv=Math.hypot(vx,vz)>.2;
 hero.position.x=cl(hero.position.x+vx*dt,-W/2+1,W/2-1);hero.position.z=cl(hero.position.z+vz*dt,-W/2+1,W/2-1);collide(hero.position,.4);
 if(mv){let a=Math.atan2(vx,vz),d=a-face;d=Math.atan2(Math.sin(d),Math.cos(d));face+=d*Math.min(1,dt*12);hero.rotation.y=face}
 const sw=mv?Math.sin(t*9)*.7:0;legL.rotation.x=sw;legR.rotation.x=-sw;armR.rotation.x=-sw*.6;hero.position.y=mv?Math.abs(Math.sin(t*9))*.06:0;coat.scale.x=1+Math.sin(t*2)*.01;
 for(const f of flames){const k=1+Math.sin(t*14+f.userData.i*2)*.14+Math.random()*.08;f.scale.set(1/k*.9+.1,k,1/k*.9+.1);f.rotation.y+=dt*3}
 for(const s of sparks){const u=s.userData;u.t+=dt*u.v;if(u.t>2){u.t=0;u.a=Math.random()*6;u.r=Math.random()*.35}s.position.set(Math.cos(u.a+u.t)*u.r,.3+u.t*1.2,Math.sin(u.a+u.t)*u.r);s.material.opacity=Math.max(0,1-u.t/2)}
 fireLight.intensity=STYLES[style].fire*(.9+Math.sin(t*17)*.06+Math.sin(t*7.3)*.05+Math.random()*.05);
 const p=hero.position;cam.position.set(p.x+19,p.y+21,p.z+19);cam.lookAt(p.x,p.y+1,p.z);
 const o=sun.userData.off||[-9,14,6];sun.position.set(p.x+o[0],o[1],p.z+o[2]);sun.target.position.copy(p);
 R.render(scene,cam)}
build();resize();applyStyle(0);
document.querySelectorAll('.pb').forEach((b,k)=>b.onpointerdown=e=>{e.stopPropagation();applyStyle(k)});
$('#ld').style.display='none';requestAnimationFrame(loop);
window.dbg={applyStyle,hero};
