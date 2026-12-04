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
const hero=new T.Group();let legL,legR,coat,armR,hand,coatMat;
function buildHero(){const cm=coatMat=M({color:0x7c3b24}),trim=M({color:0x2c7f86}),skin=M({color:0xd8a47c}),dk=M({color:0x2a1d18}),hat=M({color:0x6a3020});
 const add=(m,p,par=hero)=>{m.castShadow=true;m.position.set(...p);par.add(m);return m};
 legL=new T.Group();legR=new T.Group();legL.position.set(-.16,.8,0);legR.position.set(.16,.8,0);hero.add(legL,legR);
 for(const l of [legL,legR]){add(new T.Mesh(new T.CylinderGeometry(.09,.08,.7,6),dk),[0,-.38,0],l);add(new T.Mesh(new T.BoxGeometry(.17,.12,.3),dk),[0,-.73,.05],l)}
 coat=add(new T.Mesh(new T.CylinderGeometry(.32,.55,1.25,9),cm),[0,1.2,0]);
 add(new T.Mesh(new T.CylinderGeometry(.325,.33,.1,9),trim),[0,1.55,0]);add(new T.Mesh(new T.TorusGeometry(.34,.04,5,12),dk),[0,1.38,0]).rotation.x=Math.PI/2;
 add(new T.Mesh(new T.CylinderGeometry(.3,.36,.9,8,1,true),M({color:0x5a2a1c,side:T.DoubleSide})),[0,1.2,-.2]);
 add(new T.Mesh(new T.SphereGeometry(.18,10,8),skin),[0,1.95,0]);
 add(new T.Mesh(new T.CylinderGeometry(.5,.5,.05,12),hat),[0,2.08,0]);const cone=add(new T.Mesh(new T.ConeGeometry(.28,.75,10),hat),[0,2.48,0]);cone.rotation.x=-.2;
 armR=new T.Group();armR.position.set(.38,1.6,0);hero.add(armR);hand=new T.Group();hand.position.set(0,-.58,.03);armR.add(hand);add(new T.Mesh(new T.CylinderGeometry(.07,.07,.6,6),cm),[0,-.25,0],armR);
 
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
function applyStyle(i){style=i;const s=STYLES[i];scene.background=new T.Color(s.bg);scene.fog=new T.Fog(s.bg,s.fog[0],s.fog[1]);hemi.color.setHex(s.hemi[0]);hemi.groundColor.setHex(s.hemi[1]);hemi.intensity=s.hemi[2];sun.color.setHex(s.sun[0]);sun.intensity=s.sun[1];sun.userData.off=s.sun[2];for(const m of mats){m.gradientMap=RAMPS[s.ramp];m.needsUpdate=true}R.toneMappingExposure=s.exp;$('#vg').style.background=`radial-gradient(ellipse at 50% 55%,rgba(0,0,0,0) ${55-s.vig*25}%,rgba(0,0,0,${s.vig}) 100%),${s.tint}`;}

/* =================== GAME: mobs, weapons, loot, UI, bag =================== */
const P=hero.position;
const ST={hp:100,max:100,mp:50,mpMax:50,xp:0,lvl:1,gold:0,kills:0,wave:0,dmgB:0,weapon:null,armor:null,bag:[],pot:2,dead:false,sel:-1};
let uid=1;
const RAR=[{n:'Common',c:'#c9ccd2',m:1,e:0x000000},{n:'Magic',c:'#5aa6ff',m:1.3,e:0x1a4a9a},{n:'Rare',c:'#ffc23d',m:1.7,e:0x9a6a10}];
const WT={sword:{n:'Sword',dmg:14,cd:.55,rng:2.5,arc:1.4,melee:1},axe:{n:'Axe',dmg:22,cd:.95,rng:2.4,arc:6.3,melee:1},dagger:{n:'Dagger',dmg:8,cd:.27,rng:1.8,arc:1.1,melee:1,crit:.25},staff:{n:'Staff',dmg:17,cd:.85,rng:9.5,mana:5,proj:'bolt'},bow:{n:'Bow',dmg:13,cd:.62,rng:11,proj:'arrow'}};
const AT={cloth:{n:'Cloth Robe',def:2,c:0x6a4a8a},leather:{n:'Leather Coat',def:5,c:0x7c4a24},mail:{n:'Chain Mail',def:8,c:0x8d98a4},plate:{n:'Plate Armor',def:12,c:0xc2c9d4}};
const PRE=['Worn','Enchanted','Ancient'];
const mkW=(type,rar)=>({id:uid++,k:'weapon',type,rar,name:PRE[rar]+' '+WT[type].n,dmg:Math.round(WT[type].dmg*RAR[rar].m)});
const mkA=(type,rar)=>({id:uid++,k:'armor',type,rar,name:PRE[rar]+' '+AT[type].n,def:Math.round(AT[type].def*RAR[rar].m)});
const rollRar=(b=0)=>{const r=rnd(),pr=.04+ST.wave*.012+b,pm=.25+ST.wave*.02+b;return r<pr?2:r<pr+pm?1:0};
/* ----- procedural item icons ----- */
const ICO={};
function icon(it){const key=it.k+(it.type||'')+(it.rar||0);if(ICO[key])return ICO[key];const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d');
 const rc=RAR[it.rar||0];const gr=g.createRadialGradient(32,32,4,32,32,32);gr.addColorStop(0,rc.c+'66');gr.addColorStop(1,'#0000');g.fillStyle=gr;g.fillRect(0,0,64,64);g.lineJoin='round';g.lineCap='round';
 const L=(x1,y1,x2,y2,w,col)=>{g.strokeStyle=col;g.lineWidth=w;g.beginPath();g.moveTo(x1,y1);g.lineTo(x2,y2);g.stroke()};
 const t=it.type;
 if(it.k==='weapon'){g.save();g.translate(32,32);g.rotate(-Math.PI/4);
  if(t==='sword'){L(0,-24,0,10,8,'#d5dce6');L(0,-24,0,10,2,'#fff');L(-9,10,9,10,4,'#d9a63a');L(0,10,0,22,5,'#6a4426')}
  else if(t==='dagger'){L(0,-14,0,8,7,'#d5dce6');L(-6,8,6,8,3,'#d9a63a');L(0,8,0,18,4,'#6a4426')}
  else if(t==='axe'){L(0,-22,0,24,4,'#7a5230');g.fillStyle='#b9c2cf';g.beginPath();g.moveTo(2,-20);g.quad?0:0;g.lineTo(16,-24);g.lineTo(16,-4);g.lineTo(2,-8);g.closePath();g.fill();g.strokeStyle='#445';g.lineWidth=1.5;g.stroke()}
  else if(t==='staff'){L(0,-12,0,26,4,'#7a5230');g.fillStyle=rc.c;g.shadowColor=rc.c;g.shadowBlur=10;g.beginPath();g.arc(0,-18,8,0,7);g.fill();g.shadowBlur=0}
  else if(t==='bow'){g.rotate(Math.PI/4);g.strokeStyle='#8a5a2c';g.lineWidth=5;g.beginPath();g.arc(8,32,26,-1.9,-1.2+0);g.stroke();g.beginPath();g.arc(32,32,24,-2.4,2.4,true);g.stroke();g.strokeStyle='#eee';g.lineWidth=1.5;g.beginPath();g.moveTo(32+24*Math.cos(2.4),32+24*Math.sin(2.4));g.lineTo(32+24*Math.cos(-2.4),32+24*Math.sin(-2.4));g.stroke()}
  g.restore()}
 else if(it.k==='armor'){const col='#'+AT[t].c.toString(16).padStart(6,'0');g.fillStyle=col;g.strokeStyle='#0008';g.lineWidth=2;g.beginPath();g.moveTo(20,12);g.lineTo(44,12);g.lineTo(54,24);g.lineTo(46,30);g.lineTo(46,54);g.lineTo(18,54);g.lineTo(18,30);g.lineTo(10,24);g.closePath();g.fill();g.stroke();g.fillStyle='#0003';g.fillRect(18,40,28,4);g.fillStyle='#ffffff30';g.fillRect(22,14,6,38)}
 else if(it.k==='potion'){g.fillStyle='#d83a3a';g.beginPath();g.arc(32,40,15,0,7);g.fill();g.fillStyle='#ff9a9a66';g.beginPath();g.arc(27,35,5,0,7);g.fill();g.fillStyle='#bfe3ff';g.fillRect(27,14,10,14);g.fillStyle='#8a5a2c';g.fillRect(26,10,12,6);g.strokeStyle='#0008';g.lineWidth=2;g.strokeRect(27,14,10,14)}
 return ICO[key]=c.toDataURL()}
/* ----- weapon models in hand ----- */
function wModel(type,rar){const g=new T.Group(),col=[0xc9ccd2,0x5aa6ff,0xffc23d][rar],steel=M({color:0xd0d6de}),dark=M({color:0x6a4426}),gold=M({color:0xd9a63a}),glow=new T.MeshBasicMaterial({color:col,fog:false});
 const add=(geo,m,x,y,z,rx=0,rz=0)=>{const o=new T.Mesh(geo,m);o.position.set(x,y,z);o.rotation.set(rx,0,rz);o.castShadow=true;g.add(o);return o};
 if(type==='sword'){add(new T.BoxGeometry(.09,1.0,.03),steel,0,.62,0);add(new T.ConeGeometry(.045,.16,4),steel,0,1.2,0);add(new T.BoxGeometry(.32,.06,.07),gold,0,.1,0);add(new T.CylinderGeometry(.035,.035,.28,6),dark,0,-.08,0);if(rar)add(new T.BoxGeometry(.02,.8,.04),glow,0,.62,0)}
 if(type==='dagger'){add(new T.BoxGeometry(.07,.5,.025),steel,0,.34,0);add(new T.ConeGeometry(.035,.12,4),steel,0,.66,0);add(new T.BoxGeometry(.2,.05,.06),gold,0,.08,0);add(new T.CylinderGeometry(.03,.03,.2,6),dark,0,-.05,0);if(rar)add(new T.BoxGeometry(.015,.4,.035),glow,0,.34,0)}
 if(type==='axe'){add(new T.CylinderGeometry(.04,.04,1.2,6),dark,0,.45,0);const h=add(new T.BoxGeometry(.5,.38,.06),steel,.2,.95,0);add(new T.ConeGeometry(.19,.14,4),steel,.5,.95,0,0,-Math.PI/2).scale.set(1,1,.35);add(new T.BoxGeometry(.5,.38,.065),new T.MeshBasicMaterial({color:col,transparent:true,opacity:rar?.35:0,fog:false}),.2,.95,0)}
 if(type==='staff'){add(new T.CylinderGeometry(.04,.05,1.7,6),dark,0,.7,0);add(new T.SphereGeometry(.14,10,8),glow,0,1.65,0);const l=new T.PointLight(col,6,5);l.position.set(0,1.65,0);g.add(l);for(let i=0;i<3;i++){const c=new T.Mesh(new T.ConeGeometry(.05,.3,4),gold);c.position.set(Math.cos(i*2.1)*.12,1.45,Math.sin(i*2.1)*.12);c.rotation.set(Math.sin(i*2.1)*.5,0,-Math.cos(i*2.1)*.5);g.add(c)}}
 if(type==='bow'){const arc=new T.Mesh(new T.TorusGeometry(.55,.035,5,16,Math.PI),dark);arc.rotation.z=Math.PI/2;arc.position.set(0,.5,0);arc.rotation.y=0;arc.castShadow=true;g.add(arc);arc.rotation.set(0,0,-Math.PI/2);arc.position.set(0,.5,0);
  const st=new T.Mesh(new T.CylinderGeometry(.008,.008,1.1,3),new T.MeshBasicMaterial({color:0xeeeeee}));st.position.set(.0,.5,0);g.add(st);const rm=new T.Mesh(new T.SphereGeometry(.05,6,5),glow);rm.position.set(.0,.5,.0);if(rar)g.add(rm)}
 return g}
let curW=null;
function equipW(it){ST.weapon=it;if(curW)hand.remove(curW);curW=wModel(it.type,it.rar);if(it.type==='staff'||it.type==='bow'){curW.rotation.x=.15;curW.position.set(0,-.05,0)}else{curW.rotation.x=1.25}hand.add(curW)}
function equipA(it){ST.armor=it;coatMat.color.setHex(it?AT[it.type].c:0x7c3b24)}
/* ----- mobs (all built from primitives) ----- */
const mobMats=[];
function Mm(o){const m=M(o);mobMats.push(m);return m}
function pt(g,geo,m,x,y,z,rx=0,ry=0,rz=0){const o=new T.Mesh(geo,m);o.position.set(x,y,z);o.rotation.set(rx,ry,rz);o.castShadow=true;g.add(o);return o}
function limb(par,x,y,z,len,rad,m){const g=new T.Group();g.position.set(x,y,z);par.add(g);pt(g,new T.CylinderGeometry(rad,rad*.85,len,6),m,0,-len/2,0);return g}
function humanoid(o){const g=new T.Group(),sk=Mm({color:o.skin}),cl=Mm({color:o.cloth}),dk=Mm({color:o.dark||0x2a2018});const s=o.s||1;
 const bh=.9*s;pt(g,new T.CylinderGeometry(.28*s*(o.w||1),.34*s*(o.w||1),bh,8),cl,0,.95*s+.1,0);
 if(o.belly)pt(g,new T.SphereGeometry(.38*s,8,6),cl,0,.95*s,.1*s);
 const lL=limb(g,-.15*s,.62*s,0,.6*s,.1*s,dk),lR=limb(g,.15*s,.62*s,0,.6*s,.1*s,dk);
 pt(g,new T.SphereGeometry(.22*s*(o.hs||1),10,8),sk,0,1.62*s+.1,0);
 const aR=limb(g,.36*s*(o.w||1),1.38*s+.1,0,.65*s,.08*s,sk),aL=limb(g,-.36*s*(o.w||1),1.38*s+.1,0,.65*s,.08*s,sk);
 return {g,lL,lR,aR,aL,sk,cl,s}}
const MOBS={
 slime:{n:'Slime',hp:26,dmg:5,spd:1.7,r:.65,xp:6,gold:[1,3],build(){const g=new T.Group(),m=Mm({color:0x57c05a,transparent:true,opacity:.88});const b=pt(g,new T.SphereGeometry(.62,12,9),m,0,.45,0);b.scale.set(1,.75,1);for(const x of [-.2,.2]){pt(g,new T.SphereGeometry(.1,8,6),Mm({color:0xffffff}),x,.65,.5);pt(g,new T.SphereGeometry(.05,6,5),Mm({color:0x111111}),x,.65,.58)}
  return {g,anim(t,mv,e){const k=Math.abs(Math.sin(t*5+e.ph));b.scale.set(1+(1-k)*.12,.55+k*.35,1+(1-k)*.12);b.position.y=.3+k*.25}}}},
 wolf:{n:'Wolf',hp:32,dmg:7,spd:3.7,r:.6,xp:9,gold:[1,4],build(){const g=new T.Group(),f=Mm({color:0x6c6f78}),d=Mm({color:0x3b3d44}),w=Mm({color:0xe8e8e8});
  pt(g,new T.BoxGeometry(.5,.5,1.1),f,0,.7,0);pt(g,new T.BoxGeometry(.42,.4,.45),f,0,.85,.7);pt(g,new T.BoxGeometry(.24,.2,.3),d,0,.78,1.05);for(const x of [-.14,.14]){pt(g,new T.ConeGeometry(.08,.2,4),d,x,1.12,.62);pt(g,new T.SphereGeometry(.035,5,4),Mm({color:0xffd060}),x*1.3,.92,.93)}pt(g,new T.CylinderGeometry(.06,.1,.6,5),f,0,.8,-.75,-1.0);
  const legs=[];for(const [x,z] of [[-.17,.4],[.17,.4],[-.17,-.4],[.17,-.4]])legs.push(limb(g,x,.5,z,.5,.07,d));
  return {g,anim(t,mv,e){const s=mv?Math.sin(t*14+e.ph)*.8:0;legs.forEach((l,i)=>l.rotation.x=i%3===0?s:-s);g.position.y=mv?Math.abs(Math.sin(t*14))*.05:0}}}},
 goblin:{n:'Goblin',hp:30,dmg:7,spd:2.8,r:.5,xp:8,gold:[2,5],build(){const h=humanoid({skin:0x7fb03f,cloth:0x6b4a2a,s:.8,hs:1.3});for(const x of [-1,1]){const e=pt(h.g,new T.ConeGeometry(.08,.34,4),h.sk,x*.3,1.5,0,0,0,-x*1.4)}pt(h.aR,new T.CylinderGeometry(.06,.1,.7,6),Mm({color:0x7a5230}),0,-.55,.2,1.2).castShadow=true;return {g:h.g,anim(t,mv,e){const s=mv?Math.sin(t*10+e.ph)*.7:0;h.lL.rotation.x=s;h.lR.rotation.x=-s;h.aR.rotation.x=-s*.6-.2}}}},
 skeleton:{n:'Skeleton',hp:44,dmg:9,spd:2.1,r:.5,xp:11,gold:[2,6],build(){const h=humanoid({skin:0xe6e0cc,cloth:0xcfc9b4,s:1,w:.85,dark:0xd7d1bc});const b=Mm({color:0x3a1a1a});for(const x of [-.07,.07])pt(h.g,new T.SphereGeometry(.05,6,5),Mm({color:0xff3a2a}),x,1.7,.18);const sw=wModel('sword',0);sw.scale.setScalar(.8);sw.position.set(0,-.6,0);sw.rotation.x=1.3;h.aR.add(sw);return {g:h.g,anim(t,mv,e){const s=mv?Math.sin(t*9+e.ph)*.7:0;h.lL.rotation.x=s;h.lR.rotation.x=-s;h.aR.rotation.x=-s*.6}}}},
 bat:{n:'Bat',hp:18,dmg:5,spd:3.4,r:.45,xp:7,gold:[1,3],fly:1,build(){const g=new T.Group(),m=Mm({color:0x3a2a4a}),wm=Mm({color:0x2a1c38,side:T.DoubleSide});pt(g,new T.SphereGeometry(.25,8,6),m,0,0,0);for(const x of [-.1,.1]){pt(g,new T.ConeGeometry(.05,.15,4),m,x,.26,0);pt(g,new T.SphereGeometry(.03,5,4),Mm({color:0xff3030}),x,.05,.2)}
  const wings=[-1,1].map(s=>{const w=new T.Group();g.add(w);const p=pt(w,new T.PlaneGeometry(.9,.45),wm,s*.45,0,0,-Math.PI/2+.2,0,0);p.castShadow=true;return w});
  return {g,anim(t,mv,e){const a=Math.sin(t*20+e.ph)*.8;wings[0].rotation.z=a;wings[1].rotation.z=-a}}}},
 ogre:{n:'Ogre',hp:130,dmg:20,spd:1.5,r:1.0,xp:40,gold:[10,20],build(){const h=humanoid({skin:0xb08860,cloth:0x5a4a3a,s:1.6,w:1.2,belly:1,hs:.8});pt(h.aR,new T.CylinderGeometry(.14,.2,1.5,7),Mm({color:0x6a4426}),0,-1.0,.4,1.2);return {g:h.g,anim(t,mv,e){const s=mv?Math.sin(t*5+e.ph)*.5:0;h.lL.rotation.x=s;h.lR.rotation.x=-s;h.aR.rotation.x=-s*.4;h.g.position.y=mv?Math.abs(Math.sin(t*5))*.08:0}}}},
 golem:{n:'Stone Golem',hp:520,dmg:30,spd:1.3,r:1.6,xp:200,gold:[60,120],boss:1,build(){const g=new T.Group(),st=Mm({color:0x6d7075}),mo=Mm({color:0x3f6a3a}),gl=new T.MeshBasicMaterial({color:0xff8a20,fog:false});const rk=(r,x,y,z,m=st)=>{const q=new T.DodecahedronGeometry(r,0);noisy(q,.3,2,1);return pt(g,flat(q),m,x,y,z)};
  rk(.9,0,2.0,0);rk(.55,0,3.0,.1);rk(.45,-1.2,2.3,0);rk(.45,1.2,2.3,0);rk(.4,0,1.2,0,mo);for(const x of [-.17,.17])pt(g,new T.SphereGeometry(.09,6,5),gl,x,3.02,.55);
  const aL=limb(g,-1.25,2.5,0,1.3,.3,st),aR=limb(g,1.25,2.5,0,1.3,.3,st),lL=limb(g,-.45,1.1,0,1.1,.33,st),lR=limb(g,.45,1.1,0,1.1,.33,st);for(const a of [aL,aR])pt(a,new T.DodecahedronGeometry(.4,0),st,0,-1.3,0);
  return {g,anim(t,mv,e){const s=mv?Math.sin(t*3+e.ph)*.4:0;lL.rotation.x=s;lR.rotation.x=-s;aL.rotation.x=-s*.7+(e.slam>0?-2:0);aR.rotation.x=s*.7+(e.slam>0?-2:0)}}}}
};
/* ----- state: enemies, loot, projectiles, fx ----- */
const EN=[],LOOT=[],PRJ=[],FX=[];
function spawnEnemy(type,wv){const d=MOBS[type];let x,z,ok=false;for(let i=0;i<12&&!ok;i++){const a=rnd()*6.283,r=13+rnd()*5;x=cl(P.x+Math.cos(a)*r,-W/2+2,W/2-2);z=cl(P.z+Math.sin(a)*r,-6.5,W/2-2);ok=!solids.some(o=>o.r?Math.hypot(x-o.x,z-o.z)<o.r+1:(x>o.x1-1&&x<o.x2+1&&z>o.z1-1&&z<o.z2+1))}
 const mn=mobMats.length;const b=d.build();const e={type,d,g:b.g,anim:b.anim,hp:Math.round(d.hp*(1+wv*.14)),max:0,dmg:d.dmg*(1+wv*.08),spd:d.spd*(1+Math.min(.3,wv*.015)),r:d.r,ph:rnd()*6,t:rnd()*5,cd:0,flash:0,kb:[0,0],fly:d.fly,slam:0,slamCd:3,mats:mobMats.slice(mn)};e.max=e.hp;e.g.position.set(x,0,z);scene.add(e.g);
 const bar=new T.Group(),bg=new T.Mesh(new T.PlaneGeometry(1,.12),new T.MeshBasicMaterial({color:0x111111,depthTest:false,transparent:true,fog:false})),fg=new T.Mesh(new T.PlaneGeometry(1,.09),new T.MeshBasicMaterial({color:0xdd3a3a,depthTest:false,transparent:true,fog:false}));bg.renderOrder=20;fg.renderOrder=21;fg.position.z=.01;bar.add(bg,fg);bar.visible=false;scene.add(bar);e.bar=bar;e.fg=fg;e.bw=d.boss?2.4:Math.max(.9,d.r*1.6);EN.push(e);return e}
function dmgNum(pos,txt,color='#fff',big){const v=pos.clone();v.y+=2;v.project(cam);const el=document.createElement('div');el.className='dn';el.textContent=txt;el.style.cssText=`left:${(v.x*.5+.5)*innerWidth}px;top:${(-v.y*.5+.5)*innerHeight}px;color:${color};font-size:${big?26:18}px`;document.body.appendChild(el);setTimeout(()=>el.remove(),800)}
const cubeG=new T.BoxGeometry(.12,.12,.12);
function puff(pos,color,n=10,up=3){for(let i=0;i<n;i++){const m=new T.Mesh(cubeG,new T.MeshBasicMaterial({color,fog:false}));m.position.copy(pos);m.position.y+=.6+rnd()*.6;m.userData={v:new T.Vector3((rnd()-.5)*4,rnd()*up+1,(rnd()-.5)*4),t:.7};scene.add(m);FX.push(m)}}
function ring(x,z,r,color,dur=.45){const m=new T.Mesh(new T.TorusGeometry(1,.09,6,32),new T.MeshBasicMaterial({color,transparent:true,opacity:.9,blending:T.AdditiveBlending,depthWrite:false,fog:false}));m.rotation.x=Math.PI/2;m.position.set(x,.2,z);m.userData={ring:1,t:dur,d:dur,r};scene.add(m);FX.push(m)}
const flashEl=$('#fl');let shake=0;
function hurtE(e,dmg,crit,from){if(e.dead)return;e.hp-=dmg;e.flash=.1;const dx=e.g.position.x-from.x,dz=e.g.position.z-from.z,l=Math.hypot(dx,dz)||1;const kb=e.d.boss?1.5:5;e.kb=[dx/l*kb,dz/l*kb];dmgNum(e.g.position,Math.round(dmg),crit?'#ffd34a':'#fff',crit);e.bar.visible=true;
 if(e.hp<=0){e.dead=true;ST.kills++;puff(e.g.position,e.mats[0]?e.mats[0].color.getHex():0xaaaaaa,e.d.boss?40:14);gainXp(e.d.xp);drop(e);scene.remove(e.g);scene.remove(e.bar);for(const m of e.mats){const i=mats.indexOf(m);if(i>=0)mats.splice(i,1);m.dispose()}}}
function hurtP(d,src){if(ST.dead)return;const def=ST.armor?ST.armor.def:0;const v=Math.max(1,Math.round(d*100/(100+def*6)));ST.hp-=v;shake=.25;dmgNum(P,v,'#ff5a4a');flashEl.style.opacity=.45;setTimeout(()=>flashEl.style.opacity=0,90);if(ST.hp<=0){ST.hp=0;ST.dead=true;$('#dead').style.display='flex';$('#dl').textContent='Wave '+ST.wave+' · '+ST.kills+' kills · '+ST.gold+' gold'}}
const need=l=>Math.round(30*Math.pow(l,1.5));
function gainXp(x){ST.xp+=x;while(ST.xp>=need(ST.lvl)){ST.xp-=need(ST.lvl);ST.lvl++;ST.max+=12;ST.hp=Math.min(ST.max,ST.hp+ST.max*.4);ST.mpMax+=5;ST.mp=ST.mpMax;ST.dmgB+=.05;ring(P.x,P.z,5,0xffd060,.8);toast('⭐ Level '+ST.lvl+'!')}}
/* ----- loot ----- */
const lootGeo=new T.OctahedronGeometry(.28,0);
function drop(e){const p=e.g.position,d=e.d;const g=d.gold[0]+Math.floor(rnd()*(d.gold[1]-d.gold[0]+1));for(let i=0;i<Math.min(5,1+g/4|0);i++)addLoot({k:'gold',v:Math.ceil(g/Math.min(5,1+g/4|0))},p,0xffd34a);
 const pw=d.boss?1:.15+ST.wave*.008,pa=d.boss?1:.09,pp=.2;
 if(rnd()<pw)addLoot(mkW(Object.keys(WT)[(rnd()*5)|0],rollRar(d.boss?.45:0)),p);
 if(rnd()<pa)addLoot(mkA(Object.keys(AT)[(rnd()*4)|0],rollRar(d.boss?.45:0)),p);
 if(rnd()<pp)addLoot({k:'potion'},p,0xe04a4a);
 if(d.boss){addLoot(mkA(Object.keys(AT)[2+((rnd()*2)|0)],rollRar(.5)),p)}}
function addLoot(it,p,color){const c=color||parseInt(RAR[it.rar||0].c.slice(1),16),m=new T.Mesh(it.k==='gold'?new T.CylinderGeometry(.18,.18,.05,10):lootGeo,new T.MeshBasicMaterial({color:c,fog:false}));m.position.set(p.x+(rnd()-.5)*1.4,.5,p.z+(rnd()-.5)*1.4);m.userData={it,t:rnd()*6,vy:3};if(it.k!=='gold'){const l=new T.PointLight(c,3,3);m.add(l)}scene.add(m);LOOT.push(m)}
function toast(t){const el=document.createElement('div');el.className='ts';el.textContent=t;$('#toasts').appendChild(el);setTimeout(()=>el.remove(),2200)}
function pick(it){if(it.k==='gold'){ST.gold+=it.v;return true}if(it.k==='potion'){ST.pot++;toast('🧪 Health potion');return true}if(ST.bag.length>=20){toast('Bag full!');return false}ST.bag.push(it);toast((it.k==='weapon'?'⚔️ ':'🛡️ ')+it.name);return true}
/* ----- player combat ----- */
let acd=0,swing=0,swingT=0,pend=null,novaCd=0,potCd=0,face2=0;
const nearest=(r)=>{let b=null,bd=r;for(const e of EN){if(e.dead)continue;const d=Math.hypot(e.g.position.x-P.x,e.g.position.z-P.z)-e.r;if(d<bd){bd=d;b=e}}return b};
const wDmg=()=>(ST.weapon.dmg)*(1+ST.dmgB);
function attack(){const w=WT[ST.weapon.type];const tgt=nearest(w.rng);if(!tgt)return;if(w.mana&&ST.mp<w.mana)return;acd=w.cd;if(w.mana)ST.mp-=w.mana;
 face=Math.atan2(tgt.g.position.x-P.x,tgt.g.position.z-P.z);hero.rotation.y=face;swing=.22;swingT=.22;pend={w,tgt,t:.09}}
function doHit(){const {w,tgt}=pend;pend=null;
 if(w.melee){let any=false;for(const e of EN){if(e.dead)continue;const dx=e.g.position.x-P.x,dz=e.g.position.z-P.z,d=Math.hypot(dx,dz);if(d>w.rng+e.r)continue;let da=Math.abs(Math.atan2(dx,dz)-face);da=Math.min(da,6.283-da);if(da>w.arc/2)continue;const crit=rnd()<(w.crit||.08);hurtE(e,wDmg()*(crit?2:1)*(.9+rnd()*.2),crit,P);any=true}
  const sl=new T.Mesh(new T.RingGeometry(w.rng*.5,w.rng,20,1,-w.arc/2,w.arc),new T.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.6,side:T.DoubleSide,blending:T.AdditiveBlending,depthWrite:false,fog:false}));sl.rotation.x=-Math.PI/2;sl.rotation.z=0;sl.position.set(P.x,.9,P.z);const pv=new T.Group();pv.add(sl);pv.position.set(P.x,.9,P.z);sl.position.set(0,0,0);pv.rotation.y=face-Math.PI/2;pv.userData={t:.18,fade:1,m:sl.material};scene.add(pv);FX.push(pv)}
 else{const bolt=w.proj==='bolt',m=bolt?new T.Mesh(new T.SphereGeometry(.2,10,8),new T.MeshBasicMaterial({color:[0xffb040,0x60b0ff,0xffe060][ST.weapon.rar],fog:false})):new T.Group();
  if(!bolt){const sh=new T.Mesh(new T.CylinderGeometry(.02,.02,.9,4),M({color:0x8a6a40}));sh.rotation.x=Math.PI/2;const tip=new T.Mesh(new T.ConeGeometry(.06,.18,4),M({color:0xd0d6de}));tip.rotation.x=Math.PI/2;tip.position.z=.5;m.add(sh,tip)}
  const dx=tgt.g.position.x-P.x,dz=tgt.g.position.z-P.z,l=Math.hypot(dx,dz)||1;m.position.set(P.x+dx/l*.6,1.4,P.z+dz/l*.6);m.userData={vx:dx/l*(bolt?13:20),vz:dz/l*(bolt?13:20),t:1.1,dmg:wDmg(),bolt};if(!bolt)m.rotation.y=Math.atan2(dx,dz);scene.add(m);PRJ.push(m)}}
function nova(){if(ST.dead||novaCd>0||ST.mp<20)return;ST.mp-=20;novaCd=6;ring(P.x,P.z,4.5,0xffc060,.5);ring(P.x,P.z,3,0xffffff,.4);shake=.3;swing=.4;swingT=.4;for(const e of EN){if(e.dead)continue;if(Math.hypot(e.g.position.x-P.x,e.g.position.z-P.z)<4.5+e.r)hurtE(e,wDmg()*2.4,false,P)}}
function usePot(){if(ST.dead||ST.pot<1||potCd>0||ST.hp>=ST.max)return;ST.pot--;potCd=1;ST.hp=Math.min(ST.max,ST.hp+ST.max*.4);dmgNum(P,'+'+Math.round(ST.max*.4),'#6aff8a');puff(P,0x6aff8a,8)}
/* ----- waves ----- */
let waveQ=[],spT=0,waveWait=2,banner=0;
function nextWave(){ST.wave++;const w=ST.wave,pool=['slime'];if(w>=2)pool.push('wolf','slime');if(w>=3)pool.push('goblin','bat');if(w>=4)pool.push('skeleton');if(w>=6)pool.push('ogre');waveQ=[];const n=4+w*2;for(let i=0;i<n;i++)waveQ.push(pool[(rnd()*pool.length)|0]);if(w%5===0)waveQ.push('golem');if(w>=6&&w%5!==0)waveQ.push('ogre');showBanner('Wave '+w+(w%5===0?' — BOSS':''))}
function showBanner(t){const b=$('#bn');b.textContent=t;b.style.opacity=1;setTimeout(()=>b.style.opacity=0,1800)}
/* ----- UI: HUD + bag ----- */
const HUD={};for(const k of ['hpf','mpf','xpf','hpt','mpt','lv','gd','kl','wv','wbtn','nbtn','pbtn','pc','nc']){HUD[k]=$('#'+k)}
let lastW=null;
function hud(){HUD.hpf.style.width=ST.hp/ST.max*100+'%';HUD.mpf.style.width=ST.mp/ST.mpMax*100+'%';HUD.xpf.style.width=ST.xp/need(ST.lvl)*100+'%';HUD.hpt.textContent=Math.ceil(ST.hp)+'/'+ST.max;HUD.mpt.textContent=Math.floor(ST.mp)+'/'+ST.mpMax;HUD.lv.textContent='Lv '+ST.lvl;HUD.gd.textContent='🪙 '+ST.gold;HUD.kl.textContent='💀 '+ST.kills;HUD.wv.textContent='Wave '+ST.wave+' · '+(EN.filter(e=>!e.dead).length+waveQ.length)+' left';HUD.pc.textContent=ST.pot;HUD.nc.style.height=Math.max(0,novaCd/6)*100+'%';
 if(lastW!==ST.weapon){lastW=ST.weapon;HUD.wbtn.style.backgroundImage=`url(${icon(ST.weapon)})`;HUD.wbtn.style.borderColor=RAR[ST.weapon.rar].c}}
const bagEl=$('#bag');let bagOpen=false;
function statsText(){const w=ST.weapon,a=ST.armor;return `Lv ${ST.lvl} · Dmg ${Math.round(wDmg())} · Def ${a?a.def:0}`}
function itemText(it){if(it.k==='weapon')return `<b style="color:${RAR[it.rar].c}">${it.name}</b><br>Damage ${it.dmg}${WT[it.type].proj?' · ranged':''} · speed ${(1/WT[it.type].cd).toFixed(1)}/s`;if(it.k==='armor')return `<b style="color:${RAR[it.rar].c}">${it.name}</b><br>Defense ${it.def}`;return '<b>Health Potion</b><br>Restores 40% HP'}
function renderBag(){const slot=(it,cls='')=>`<div class="sl ${cls}" ${it?`style="border-color:${RAR[it.rar||0].c};background-image:url(${icon(it)})" data-id="${it.id||'p'}"`:''}></div>`;
 let h=`<div class=bh><span>🎒 Bag</span><button class=x id=bx>✕</button></div><div class=eq><div><small>Weapon</small>${slot(ST.weapon,'big')}</div><div><small>Armor</small>${slot(ST.armor,'big')}</div><div class=st>${statsText()}<br>🪙 ${ST.gold}<br>🧪 ${ST.pot}</div></div><div class=grid>`;
 h+=`<div class="sl" ${ST.pot?`style="border-color:#e04a4a;background-image:url(${icon({k:'potion'})})" data-id="pot"`:''}>${ST.pot?`<i>${ST.pot}</i>`:''}</div>`;
 for(let i=0;i<19;i++){const it=ST.bag[i];h+=slot(it)}h+=`</div><div id=det>${ST.sel===null||ST.sel===-1?'Tap an item':''}</div>`;bagEl.innerHTML=h;
 $('#bx').onclick=toggleBag;
 const pickSlot=(el)=>{const id=el.dataset.id;if(!id)return;ST.sel=id;showDet()};
 bagEl.querySelectorAll('.sl').forEach(el=>el.onclick=()=>pickSlot(el));if(ST.sel&&ST.sel!==-1)showDet()}
function showDet(){const d=$('#det');if(!d)return;if(ST.sel==='pot'){d.innerHTML=itemText({k:'potion'})+`<div class=ab><button id=ac>Use</button></div>`;$('#ac').onclick=()=>{usePot();renderBag()};return}
 const it=ST.bag.find(x=>String(x.id)===String(ST.sel))||(ST.weapon&&String(ST.weapon.id)===String(ST.sel)?ST.weapon:null)||(ST.armor&&String(ST.armor.id)===String(ST.sel)?ST.armor:null);if(!it){d.textContent='';return}
 const eq=it===ST.weapon||it===ST.armor;let cmp='';if(!eq){const cur=it.k==='weapon'?ST.weapon:ST.armor;if(cur){const a=it.k==='weapon'?it.dmg-cur.dmg:it.def-cur.def;cmp=` <span style="color:${a>=0?'#6aff8a':'#ff7a6a'}">(${a>=0?'+':''}${a})</span>`}}
 d.innerHTML=itemText(it)+cmp+`<div class=ab>${eq?'<i>equipped</i>':'<button id=ac>Equip</button><button id=ad>Sell 🪙'+(10+it.rar*25)+'</button>'}</div>`;
 if(!eq){$('#ac').onclick=()=>{const i=ST.bag.indexOf(it);ST.bag.splice(i,1);if(it.k==='weapon'){ST.bag.push(ST.weapon);equipW(it)}else{if(ST.armor)ST.bag.push(ST.armor);equipA(it)}ST.sel=it.id;renderBag()};$('#ad').onclick=()=>{ST.bag.splice(ST.bag.indexOf(it),1);ST.gold+=10+it.rar*25;ST.sel=-1;renderBag()}}}
function toggleBag(){bagOpen=!bagOpen;bagEl.style.display=bagOpen?'block':'none';if(bagOpen){ST.sel=-1;renderBag()}}
$('#bagb').onpointerdown=e=>{e.stopPropagation();toggleBag()};HUD.wbtn.onpointerdown=e=>{e.stopPropagation();toggleBag()};
HUD.nbtn.onpointerdown=e=>{e.stopPropagation();nova()};HUD.pbtn.onpointerdown=e=>{e.stopPropagation();usePot()};
$('#styb').onpointerdown=e=>{e.stopPropagation();applyStyle((style+1)%3)};
$('#retry').onclick=()=>location.reload();
addEventListener('keydown',e=>{if(e.code==='KeyB')toggleBag();if(e.code==='Space')nova();if(e.code==='KeyQ')usePot()});
/* ----- input / loop ----- */
const keys={};addEventListener('keydown',e=>keys[e.code]=1);addEventListener('keyup',e=>keys[e.code]=0);
let joy=null,jv=[0,0];const jb=$('#joy'),jk=$('#knob');
addEventListener('pointerdown',e=>{if(e.target.closest('.ui')||bagOpen)return;joy={id:e.pointerId,x:e.clientX,y:e.clientY};jb.style.cssText=`display:block;left:${e.clientX-50}px;top:${e.clientY-50}px`;jk.style.transform=''});
addEventListener('pointermove',e=>{if(!joy||e.pointerId!==joy.id)return;let dx=e.clientX-joy.x,dy=e.clientY-joy.y;const l=Math.hypot(dx,dy),m=46;if(l>m){dx*=m/l;dy*=m/l}jv=[dx/m,dy/m];jk.style.transform=`translate(${dx}px,${dy}px)`});
const endj=e=>{if(joy&&e.pointerId===joy.id){joy=null;jv=[0,0];jb.style.display='none'}};addEventListener('pointerup',endj);addEventListener('pointercancel',endj);
function collide(p,r){for(const o of solids){if(o.r){const dx=p.x-o.x,dz=p.z-o.z,d=Math.hypot(dx,dz),mn=o.r+r;if(d<mn&&d>0){p.x=o.x+dx/d*mn;p.z=o.z+dz/d*mn}}else{const cx=cl(p.x,o.x1,o.x2),cz=cl(p.z,o.z1,o.z2),dx=p.x-cx,dz=p.z-cz,d=Math.hypot(dx,dz);if(d<r){if(d>0){p.x=cx+dx/d*r;p.z=cz+dz/d*r}else p.x+=r}}}}
let t=0,face=0,last=0,hudT=0;
function loop(ts){requestAnimationFrame(loop);const dt=Math.min(.05,(ts-last)/1000||.016);last=ts;t+=dt;
 if(!ST.dead){
 let mx=(keys.KeyD||keys.ArrowRight?1:0)-(keys.KeyA||keys.ArrowLeft?1:0)+jv[0],my=(keys.KeyS||keys.ArrowDown?1:0)-(keys.KeyW||keys.ArrowUp?1:0)+jv[1];if(bagOpen){mx=0;my=0}const ml=Math.hypot(mx,my);if(ml>1){mx/=ml;my/=ml}
 const vx=(mx+my)*.7071*3.6,vz=(-mx+my)*.7071*3.6,mv=Math.hypot(vx,vz)>.2;
 P.x=cl(P.x+vx*dt,-W/2+1,W/2-1);P.z=cl(P.z+vz*dt,-W/2+1,W/2-1);collide(P,.4);
 if(mv&&swing<=0){let a=Math.atan2(vx,vz),d=a-face;d=Math.atan2(Math.sin(d),Math.cos(d));face+=d*Math.min(1,dt*12);hero.rotation.y=face}
 const sw=mv?Math.sin(t*9)*.7:0;legL.rotation.x=sw;legR.rotation.x=-sw;P.y=mv?Math.abs(Math.sin(t*9))*.06:0;
 acd-=dt;novaCd=Math.max(0,novaCd-dt);potCd-=dt;
 if(swing>0){swing-=dt;const k=1-swing/swingT;armR.rotation.x=1.4-3.6*Math.sin(k*Math.PI*.9)}else armR.rotation.x=-sw*.6+.1;
 if(pend){pend.t-=dt;if(pend.t<=0)doHit()}
 if(acd<=0&&!bagOpen)attack();
 ST.mp=Math.min(ST.mpMax,ST.mp+dt*(2.2+ST.lvl*.1));const nf=Math.hypot(P.x-fire.position.x,P.z-fire.position.z)<3.5;ST.hp=Math.min(ST.max,ST.hp+dt*(nf?6:.8))}
 /* waves */
 if(!ST.dead){if(waveQ.length){spT-=dt;if(spT<=0){spawnEnemy(waveQ.shift(),ST.wave);spT=Math.max(.35,1.1-ST.wave*.05)}}else if(!EN.some(e=>!e.dead)){waveWait-=dt;if(waveWait<=0){nextWave();waveWait=4}}}
 /* enemies */
 for(const e of EN){if(e.dead)continue;e.t+=dt;const p=e.g.position,dx=P.x-p.x,dz=P.z-p.z,d=Math.hypot(dx,dz)||1,reach=e.r+.55+(e.d.boss?.4:0);let mv=false;
  if(!ST.dead&&d>reach){p.x+=dx/d*e.spd*dt;p.z+=dz/d*e.spd*dt;mv=true}
  p.x+=e.kb[0]*dt;p.z+=e.kb[1]*dt;e.kb[0]*=.86;e.kb[1]*=.86;
  for(const o of EN){if(o===e||o.dead)continue;const ox=p.x-o.g.position.x,oz=p.z-o.g.position.z,od=Math.hypot(ox,oz),mn=(e.r+o.r)*.8;if(od<mn&&od>.001){p.x+=ox/od*(mn-od)*.4;p.z+=oz/od*(mn-od)*.4}}
  if(!e.fly)collide(p,e.r*.8);
  e.cd-=dt;if(!ST.dead&&d<reach+.15&&e.cd<=0&&!e.d.boss){e.cd=e.type==='ogre'?1.5:1;hurtP(e.dmg,e);e.lunge=.15}
  if(e.d.boss){e.slamCd-=dt;if(e.slam>0){e.slam-=dt;if(e.slam<=0){ring(p.x,p.z,5,0xff8040,.5);shake=.4;if(Math.hypot(P.x-p.x,P.z-p.z)<5)hurtP(e.dmg,e)}}else if(d<5.5&&e.slamCd<=0){e.slam=.7;e.slamCd=3.5;ring(p.x,p.z,5,0xff4020,.7)}else if(d<reach+.15&&e.cd<=0){e.cd=1.6;hurtP(e.dmg*.5,e)}}
  e.g.rotation.y=Math.atan2(dx,dz);e.anim(t,mv,e);if(e.fly)e.g.position.y=1.2+Math.sin(t*4+e.ph)*.25;if(e.lunge>0){e.lunge-=dt;p.x+=dx/d*.05;p.z+=dz/d*.05}
  if(e.flash>0){e.flash-=dt;for(const m of e.mats)m.emissive.setRGB(.55,.55,.55)}else if(e.flash<=0&&e.flash>-1){e.flash=-2;for(const m of e.mats)m.emissive.setRGB(0,0,0)}
  e.bar.position.set(p.x,(e.d.boss?4.2:e.d.r>.9?3.0:2.0)+(e.fly?1.2:0),p.z);e.bar.quaternion.copy(cam.quaternion);e.bar.scale.x=e.bw;e.fg.scale.x=Math.max(.001,e.hp/e.max);e.fg.position.x=-(1-e.hp/e.max)*.5}
 for(let i=EN.length-1;i>=0;i--)if(EN[i].dead)EN.splice(i,1);
 /* projectiles */
 for(let i=PRJ.length-1;i>=0;i--){const m=PRJ[i],u=m.userData;m.position.x+=u.vx*dt;m.position.z+=u.vz*dt;u.t-=dt;let hit=false;for(const e of EN){if(e.dead)continue;if(Math.hypot(e.g.position.x-m.position.x,e.g.position.z-m.position.z)<e.r+.35){const crit=rnd()<.1;hurtE(e,u.dmg*(crit?2:1),crit,P);hit=true;if(u.bolt){ring(m.position.x,m.position.z,1.4,0xff9040,.25);for(const o of EN)if(!o.dead&&o!==e&&Math.hypot(o.g.position.x-m.position.x,o.g.position.z-m.position.z)<1.8)hurtE(o,u.dmg*.5,false,m.position)}break}}
  if(hit||u.t<=0){scene.remove(m);PRJ.splice(i,1)}}
 /* loot */
 for(let i=LOOT.length-1;i>=0;i--){const m=LOOT[i],u=m.userData;u.t+=dt;u.vy-=12*dt;m.position.y=Math.max(.5+Math.sin(u.t*3)*.12*(u.vy<=0?1:0),m.position.y+u.vy*dt*(u.vy>0?1:0));if(u.vy<=0)u.vy=0;m.rotation.y+=dt*2.5;
  const dd=Math.hypot(m.position.x-P.x,m.position.z-P.z),mg=u.it.k==='gold'?3.2:1.7;if(dd<mg&&!ST.dead){if(dd>.8&&u.it.k==='gold'){m.position.x+=(P.x-m.position.x)*dt*6;m.position.z+=(P.z-m.position.z)*dt*6}else if(pick(u.it)){scene.remove(m);LOOT.splice(i,1);if(bagOpen)renderBag()}}}
 /* fx */
 for(let i=FX.length-1;i>=0;i--){const m=FX[i],u=m.userData;u.t-=dt;if(u.ring){const k=1-u.t/u.d;m.scale.setScalar(.3+u.r*k);m.material.opacity=.9*(1-k)}else if(u.fade){u.m.opacity=.6*(u.t/.18)}else{u.v.y-=12*dt;m.position.addScaledVector(u.v,dt);if(m.position.y<.05){m.position.y=.05;u.v.multiplyScalar(.3)}}if(u.t<=0){scene.remove(m);if(m.material)m.material.dispose();FX.splice(i,1)}}
 /* fire + camera */
 for(const f of flames){const k=1+Math.sin(t*14+f.userData.i*2)*.14+Math.random()*.08;f.scale.set(1/k*.9+.1,k,1/k*.9+.1);f.rotation.y+=dt*3}
 for(const s of sparks){const u=s.userData;u.t+=dt*u.v;if(u.t>2){u.t=0;u.a=Math.random()*6;u.r=Math.random()*.35}s.position.set(Math.cos(u.a+u.t)*u.r,.3+u.t*1.2,Math.sin(u.a+u.t)*u.r);s.material.opacity=Math.max(0,1-u.t/2)}
 fireLight.intensity=STYLES[style].fire*(.9+Math.sin(t*17)*.06+Math.sin(t*7.3)*.05+Math.random()*.05);
 shake=Math.max(0,shake-dt);const sx=(Math.random()-.5)*shake,sz=(Math.random()-.5)*shake;
 cam.position.set(P.x+19+sx,P.y+21,P.z+19+sz);cam.lookAt(P.x+sx,P.y+1,P.z+sz);
 const o=sun.userData.off||[-9,14,6];sun.position.set(P.x+o[0],o[1],P.z+o[2]);sun.target.position.set(P.x,0,P.z);
 hudT+=dt;if(hudT>.1){hudT=0;hud()}
 R.render(scene,cam)}
build();resize();applyStyle(0);
equipW(mkW('sword',0));equipA(null);
$('#ld').style.display='none';requestAnimationFrame(loop);
window.dbg={ST,EN,spawnEnemy,mkW,mkA,pick,equipW,equipA,nextWave,MOBS,applyStyle,toggleBag,get shot(){return 0}};
