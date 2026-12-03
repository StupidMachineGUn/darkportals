import * as T from 'three';
/* Dark Portals 3D test: isometric voxel arena, waves. Sprites -> voxels via front/back/side visual hull. */
const $=s=>document.querySelector(s);
const S=1/12; // voxel size
const MAP=26;
const imgs={};
function loadAll(){return Promise.all(Object.keys(ARTD).map(k=>new Promise(r=>{const i=new Image();i.onload=()=>{imgs[k]=i;r()};i.src=ARTD[k].src})))}
function cellData(k,col,row,w,h){const c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d');g.drawImage(imgs[k],col*w,row*h,w,h,0,0,w,h);return g.getImageData(0,0,w,h).data}
const px=(d,w,x,y)=>{const o=(y*w+x)*4;return d[o+3]>100?[d[o],d[o+1],d[o+2]]:null};
/* ---- voxelize ---- */
function hull(F,B,R,L,w,h){ // returns {list:[{i,j,k,c}],w,h}
 const solid=new Uint8Array(w*h*w),col=[];
 const id=(i,j,k)=>(j*w+k)*w+i;
 for(let j=0;j<h;j++)for(let i=0;i<w;i++){if(!px(F,w,i,j))continue;for(let k=0;k<w;k++){if(px(R,w,k,j)||px(L,w,w-1-k,j))solid[id(i,j,k)]=1}}
 const has=(i,j,k)=>i>=0&&j>=0&&k>=0&&i<w&&j<h&&k<w&&solid[id(i,j,k)];
 const out=[];
 for(let j=0;j<h;j++)for(let i=0;i<w;i++)for(let k=0;k<w;k++){if(!solid[id(i,j,k)])continue;
  const nr=!has(i+1,j,k),nl=!has(i-1,j,k),nf=!has(i,j,k+1),nb=!has(i,j,k-1),nu=!has(i,j+1,k),nd=!has(i,j-1,k);
  if(!(nr||nl||nf||nb||nu||nd))continue;
  let c=null;
  if(nr)c=px(R,w,k,j);else if(nl)c=px(L,w,w-1-k,j);
  if(nf||(!c&&!nb))c=px(F,w,i,j)||c;
  if(nb&&!nf)c=px(B,w,w-1-i,j)||c;
  c=c||px(F,w,i,j)||[120,120,120];
  out.push([i,j,k,c]);}
 out.solid=solid;out.dw=w;out.dh=h;return out}
const VC={};
function voxMob(name){if(VC[name])return VC[name];const [w,h]=ARTD.mobs.cell,row=ARTD.names_idx.mobs[name];
 const F=cellData('mobs',0,row,w,h),B=cellData('mobs',2,row,w,h),R=cellData('mobs',4,row,w,h),L=cellData('mobs',6,row,w,h);
 return VC[name]={v:hull(F,B,R,L,w,h),w,h}}
function voxChar(rowName){const key='c:'+rowName;if(VC[key])return VC[key];const [w,h]=ARTD.chars8.cell,row=ARTD.names_idx.chars8[rowName];
 const F=cellData('chars8',0,row,w,h),B=cellData('chars8',12,row,w,h),R=cellData('chars8',6,row,w,h),L=cellData('chars8',18,row,w,h);
 return VC[key]={v:hull(F,B,R,L,w,h),w,h}}
function voxProp(name){const key='p:'+name;if(VC[key])return VC[key];const [w,h]=ARTD.props.cell,row=Math.floor(ARTD.names_idx.props[name]/8),col=ARTD.names_idx.props[name]%8;
 const F=cellData('props',col,row,w,h),out=[],D=5;
 for(let j=0;j<h;j++)for(let i=0;i<w;i++){const c=px(F,w,i,j);if(!c)continue;for(let k=0;k<D;k++){const edge=k===0||k===D-1;const e=i===0||j===0||!px(F,w,i-1,j)||!px(F,w,i+1,j)||!px(F,w,i,j-1)||!px(F,w,i,j+1);if(edge||e)out.push([i,h-1-j,k-2,c.map(v=>Math.round(v*(k===0?1:.85)))])}}
 return VC[key]={v:out,w,h,prop:true}}
const BOX=new T.BoxGeometry(S*.98,S*.98,S*.98);
const MAT=new T.MeshLambertMaterial({vertexColors:false});
function buildMesh(m,flip){ // m = {v,w,h}
 const n=m.v.length,im=new T.InstancedMesh(BOX,new T.MeshLambertMaterial(),n),M=new T.Matrix4(),C=new T.Color();
 const ch=m.prop?0:0;
 m.v.forEach((q,a)=>{const [i,j,k,c]=q;const jj=m.prop?j:m.h-1-j;M.setPosition((i-m.w/2+.5)*S,(jj+.5)*S,(k-m.w/2+.5)*S);im.setMatrixAt(a,M);C.setRGB(c[0]/255,c[1]/255,c[2]/255,T.SRGBColorSpace);im.setColorAt(a,C)});
 im.instanceMatrix.needsUpdate=true;im.instanceColor.needsUpdate=true;return im}
/* ---- flat (billboard) look ---- */
let mode=0,flatMode=false;const TX={};
function frameTex(sheet,col,row,w,h){const k=sheet+col+'_'+row;if(TX[k])return TX[k];const c=document.createElement('canvas');c.width=w;c.height=h;c.getContext('2d').drawImage(imgs[sheet],col*w,row*h,w,h,0,0,w,h);const t=new T.CanvasTexture(c);t.magFilter=T.NearestFilter;t.minFilter=T.NearestFilter;t.colorSpace=T.SRGBColorSpace;return TX[k]=t}
const SYN=new Set(['wraith','golem','spider','ghost','wisp','harpy','phoenix','vulture','scorpion','beetle','centipede','fire_ant','frost_spider','ice_golem','lava_golem','sand_golem','crystal_golem','iron_golem','treant','mushroom_man','venus_trap','thorn_horror']);
function synthTex(sheet,row,cw,ch,d,fi){const k='syn'+row+'_'+d+'_'+fi;if(TX[k])return TX[k];
 const src=document.createElement('canvas');src.width=cw;src.height=ch;src.getContext('2d').drawImage(imgs[sheet],fi*cw,row*ch,cw,ch,0,0,cw,ch);
 const c=document.createElement('canvas');c.width=cw;c.height=ch;const g=c.getContext('2d');g.imageSmoothingEnabled=false;
 if(d===0)g.drawImage(src,0,0);
 else if(d===1){g.drawImage(src,0,0);g.globalCompositeOperation='source-atop';g.fillStyle='rgba(10,10,30,.38)';g.fillRect(0,0,cw,ch)}
 else{const sg=d===2?1:-1,nw=Math.round(cw*.72),x0=Math.round((cw-nw)/2),sh=Math.round(ch*.45);
  g.save();if(sg<0){g.translate(cw,0);g.scale(-1,1)}
  g.drawImage(src,0,sh,cw,ch-sh,x0,sh,nw,ch-sh);          /* body turned (narrower) */
  g.drawImage(src,0,0,cw,sh,x0+2,0,nw,sh);                 /* head turns toward facing side */
  g.restore();g.globalCompositeOperation='source-atop';g.fillStyle='rgba(0,0,20,.12)';g.fillRect(0,0,cw,ch)}
 const t=new T.CanvasTexture(c);t.magFilter=T.NearestFilter;t.minFilter=T.NearestFilter;t.colorSpace=T.SRGBColorSpace;return TX[k]=t}
const PG=new T.PlaneGeometry(1,1);
function flatMesh(tex,w,h){const m=new T.Mesh(PG,new T.MeshLambertMaterial({map:tex,alphaTest:.5,side:T.DoubleSide}));m.scale.set(w,h,1);m.rotation.y=Math.PI/4;m.visible=false;scene.add(m);return m}
const fprops=[];

/* ---- smooth low-poly: surface nets on a blurred, downsampled voxel density ---- */
function lowGeo(m){if(m.lg)return m.lg;const f=1,w=m.w,h=m.h,sol=m.v.solid;
 const X=Math.ceil(w/f)+2,Y=Math.ceil(h/f)+2,Z=X;let d=new Float32Array(X*Y*Z);const I=(a,b,c)=>(b*Z+c)*X+a;
 const cs=new Float32Array(X*Y*Z*3),cn=new Float32Array(X*Y*Z);
 for(let j=0;j<h;j++)for(let i=0;i<w;i++)for(let k=0;k<w;k++){if(!sol[(j*w+k)*w+i])continue;const a=(i/f|0)+1,b=(j/f|0)+1,c=(k/f|0)+1;d[I(a,b,c)]+=1/(f*f*f)}
 for(const [i,j,k,col] of m.v){const a=(i/f|0)+1,b=(j/f|0)+1,c=(k/f|0)+1,q=I(a,b,c);cs[q*3]+=col[0];cs[q*3+1]+=col[1];cs[q*3+2]+=col[2];cn[q]++}
 const bl=new Float32Array(d.length);for(let b=1;b<Y-1;b++)for(let c=1;c<Z-1;c++)for(let a=1;a<X-1;a++){let t=0;for(let y=-1;y<2;y++)for(let z=-1;z<2;z++)for(let x=-1;x<2;x++)t+=d[I(a+x,b+y,c+z)]*(x||y||z?1:3);bl[I(a,b,c)]=t/29}
 d=bl;const iso=.45,vid=new Int32Array((X-1)*(Y-1)*(Z-1)).fill(-1),V=(a,b,c)=>(b*(Z-1)+c)*(X-1)+a,pos=[],col=[];
 const cc=[[0,0,0],[1,0,0],[0,1,0],[1,1,0],[0,0,1],[1,0,1],[0,1,1],[1,1,1]],ed=[[0,1],[2,3],[4,5],[6,7],[0,2],[1,3],[4,6],[5,7],[0,4],[1,5],[2,6],[3,7]];
 const colorAt=(a,b,c)=>{let r=0,g=0,bb=0,n=0;for(let y=-1;y<2;y++)for(let z=-1;z<2;z++)for(let x=-1;x<2;x++){const q=I(Math.max(0,Math.min(X-1,a+x)),Math.max(0,Math.min(Y-1,b+y)),Math.max(0,Math.min(Z-1,c+z)));if(cn[q]){const wgt=(x||y||z)?1:3;r+=cs[q*3]/cn[q]*wgt;g+=cs[q*3+1]/cn[q]*wgt;bb+=cs[q*3+2]/cn[q]*wgt;n+=wgt}}return n?[r/n,g/n,bb/n]:[128,128,128]};
 const wp=(a,b,c)=>[((a-1)*f+f/2-w/2)*S,(((Y-2-b)*f+f/2))*S+0,((c-1)*f+f/2-w/2)*S];
 for(let b=0;b<Y-1;b++)for(let c=0;c<Z-1;c++)for(let a=0;a<X-1;a++){const v=cc.map(o=>d[I(a+o[0],b+o[1],c+o[2])]);let ins=0;for(const x of v)if(x>iso)ins++;if(ins===0||ins===8)continue;
  let sx=0,sy=0,sz=0,n=0;for(const [p,q] of ed){if((v[p]>iso)!==(v[q]>iso)){const t=(iso-v[p])/(v[q]-v[p]);sx+=cc[p][0]+(cc[q][0]-cc[p][0])*t;sy+=cc[p][1]+(cc[q][1]-cc[p][1])*t;sz+=cc[p][2]+(cc[q][2]-cc[p][2])*t;n++}}
  const gx=a+sx/n,gy=b+sy/n,gz=c+sz/n;vid[V(a,b,c)]=pos.length/3;
  // world: x from a, y flipped (sprite j grows downward), z from c
  pos.push(((gx-1)*f+f/2-w/2+.5)*S,((Y-2-gy)*f+f/2+.5)*S,((gz-1)*f+f/2-w/2+.5)*S);
  const cl=colorAt(Math.round(gx),Math.round(gy),Math.round(gz));col.push(cl[0]/255,cl[1]/255,cl[2]/255)}
 const idx=[],q=(a,b,c,dd,flip)=>{const A=vid[a],B=vid[b],C=vid[c],D=vid[dd];if(A<0||B<0||C<0||D<0)return;if(flip)idx.push(A,C,B,A,D,C);else idx.push(A,B,C,A,C,D)};
 for(let b=1;b<Y-1;b++)for(let c=1;c<Z-1;c++)for(let a=1;a<X-1;a++){const s0=d[I(a,b,c)]>iso;
  if(s0!==(d[I(a+1,b,c)]>iso))q(V(a,b-1,c-1),V(a,b,c-1),V(a,b,c),V(a,b-1,c),s0);
  if(s0!==(d[I(a,b+1,c)]>iso))q(V(a-1,b,c-1),V(a-1,b,c),V(a,b,c),V(a,b,c-1),s0);
  if(s0!==(d[I(a,b,c+1)]>iso))q(V(a-1,b-1,c),V(a,b-1,c),V(a,b,c),V(a-1,b,c),s0)}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('color',new T.Float32BufferAttribute(col,3));g.setIndex(idx);g.computeVertexNormals();return m.lg=g}
function lowMesh(m){const mt=new T.MeshLambertMaterial({vertexColors:true,flatShading:true,side:T.DoubleSide});return new T.Mesh(lowGeo(m),mt)}
const WEAP=['sword','steel','mithril','dagger','axe','bow','staff','fire','frost','venom'],WIC=['🗡️','⚔️','🔱','🔪','🪓','🏹','🪄','🔥','❄️','☠️'];let wi=0;
let wfm=null;
function slashTex(){const c=document.createElement('canvas');c.width=c.height=128;const g=c.getContext('2d');g.strokeStyle='rgba(255,255,255,.95)';g.lineWidth=9;g.lineCap='round';g.beginPath();g.arc(64,100,70,-Math.PI/2-1.1,-Math.PI/2+1.1);g.stroke();g.strokeStyle='rgba(180,220,255,.5)';g.lineWidth=18;g.beginPath();g.arc(64,100,64,-Math.PI/2-.9,-Math.PI/2+.9);g.stroke();return new T.CanvasTexture(c)}
/* ---- scene ---- */
const R=new T.WebGLRenderer({antialias:false,powerPreference:'high-performance'});R.setPixelRatio(Math.min(devicePixelRatio,2));document.body.prepend(R.domElement);
const scene=new T.Scene();scene.background=new T.Color(0x10131c);scene.fog=new T.Fog(0x10131c,30,60);
const cam=new T.OrthographicCamera(-1,1,1,-1,.1,200);
let zoom=6.2;
function resize(){R.setSize(innerWidth,innerHeight);const a=innerWidth/innerHeight;cam.left=-zoom*a;cam.right=zoom*a;cam.top=zoom;cam.bottom=-zoom;cam.updateProjectionMatrix()}
addEventListener('resize',resize);
scene.add(new T.HemisphereLight(0xcfd8ff,0x4a4336,2.2));
const sun=new T.DirectionalLight(0xfff0d0,2.4);sun.position.set(-6,12,4);scene.add(sun);
const flicker=new T.PointLight(0xff9a3a,60,9);scene.add(flicker);
/* ground from the game's tiles */
function ground(){const sz=16,cv=document.createElement('canvas');cv.width=cv.height=MAP*sz;const g=cv.getContext('2d');g.imageSmoothingEnabled=false;
 const t=ARTD.tiles;const tile=(n)=>{const i=t.names.indexOf(n);const c=document.createElement('canvas');c.width=c.height=16;c.getContext('2d').drawImage(imgs.tiles,(i%t.cols)*16,((i/t.cols)|0)*16,16,16,0,0,16,16);return c};
 const m=[0,1,2,3].map(v=>tile('meadow:'+v)),d=[0,1,2,3].map(v=>tile('dirt:'+v)),c=[0,1,2,3].map(v=>tile('cobble:'+v));
 for(let y=0;y<MAP;y++)for(let x=0;x<MAP;x++){const r=Math.hypot(x-MAP/2+.5,y-MAP/2+.5);const set=r<4?c:r<9?d:m;g.drawImage(set[(x*7+y*13+((x*y)%5))&3],x*sz,y*sz)}
 const tex=new T.CanvasTexture(cv);tex.magFilter=T.NearestFilter;tex.colorSpace=T.SRGBColorSpace;
 const p=new T.Mesh(new T.PlaneGeometry(MAP,MAP),new T.MeshLambertMaterial({map:tex}));p.rotation.x=-Math.PI/2;scene.add(p)}
/* shadow blob */
const shG=new T.CircleGeometry(.5,14),shM=new T.MeshBasicMaterial({color:0,transparent:true,opacity:.35,depthWrite:false});
function shadow(r){const s=new T.Mesh(shG,shM);s.rotation.x=-Math.PI/2;s.position.y=.02;s.scale.set(r*2,r*2,1);return s}
/* props (scenery from the sprite pack) */
const flames=[];
function addProp(name,x,z,sc=1){const m=voxProp(name),im=buildMesh(m);const g=new T.Group();g.add(im);im.rotation.y=Math.PI/4;g.position.set(x,0,z);g.scale.setScalar(sc*.85);g.rotation.y=0;scene.add(g);const s=shadow(m.w*S*.22);s.position.set(x,.02,z);scene.add(s);
 const pi=ARTD.names_idx.props[name],[pw,ph]=ARTD.props.cell,fw=pw*S*sc*.85,fh=ph*S*sc*.85,fm=flatMesh(frameTex('props',pi%8,Math.floor(pi/8),pw,ph),fw,fh);fm.position.set(x,fh/2,z);const fc=Math.floor(Math.random()*4);fm.rotation.y=[Math.PI/4,0,Math.PI/2,Math.PI/4+Math.PI][fc];if(fc)fm.material.color.setScalar(fc===3?.7:.9);fprops.push({g,fm});return g}
/* ---- entities ---- */
const E=[];let P;const FLY=new Set(['bat','ice_bat','fire_bat','ghost','wisp','harpy','phoenix','vulture','dragon','wyrm','ice_wyrm','lava_drake','shadow_drake']);
const NAMES=()=>ARTD.mobs.names;
const WAVE_POOL=['slime','wolf','skeleton','goblin','bat','spider','bandit','orc','zombie','fire_slime','ice_slime','snow_wolf','boar','hyena','imp','ghoul','cultist','assassin','troll','ogre','wraith','golem','mummy','lizardman','skeleton_knight','skeleton_archer','harpy','scorpion','beetle','dire_wolf','lava_hound','yeti','demon','wizard','lich','iron_golem','treant','fire_giant','frost_giant'];
const BOSS=['orc_warlord','jelly_king','ice_wyrm','lava_drake','shadow_drake','dragon','wyrm'];
function mk(model,scale,hp,dmg,spd,name,fly,sp){
 const g=new T.Group(),inner=new T.Group();const im=buildMesh(model);inner.add(im);g.add(inner);inner.scale.setScalar(scale);
 const sh=shadow(model.w*S*.35*scale);scene.add(sh);
 const bar=new T.Mesh(new T.PlaneGeometry(1,.09),new T.MeshBasicMaterial({color:0xee3333,depthTest:false,fog:false}));const bg=new T.Mesh(new T.PlaneGeometry(1.04,.13),new T.MeshBasicMaterial({color:0x111,depthTest:false,fog:false}));
 const hb=new T.Group();bg.renderOrder=10;bar.renderOrder=11;hb.add(bg);bar.position.z=.02;bar.material.transparent=true;bg.material.transparent=true;hb.add(bar);hb.visible=false;scene.add(hb);
 const e={g,inner,im,sh,hb,bar,hp,max:hp,dmg,spd,name,fly,scale,h:model.h*S*scale,w:model.w*S*scale,vx:0,vz:0,t:Math.random()*9,cd:0,flash:0,dead:false,kb:[0,0]};
 e.lp=lowMesh(model);e.lp.visible=false;inner.add(e.lp);e.sp=sp;e.fm=flatMesh(frameTex(sp.sheet,0,sp.row,sp.cw,sp.ch),sp.cw*S*scale,sp.ch*S*scale);scene.add(g);return e}
function spawnMob(name,hpm=1,sc=1){const m=voxMob(name),idx=NAMES().indexOf(name);
 const a=Math.random()*6.28,r=MAP/2-1.5;const e=mk(m,sc,Math.round((14+idx*.9)*hpm*(1+wave*.12)),3+idx*.12+wave*.4,1.4+Math.random()*.5+Math.min(wave*.03,.6),name,FLY.has(name),{sheet:'mobs',row:ARTD.names_idx.mobs[name],cw:m.w,ch:m.h,syn:SYN.has(name)});
 e.g.position.set(Math.cos(a)*r,0,Math.sin(a)*r);e.hb.userData.w=Math.max(.8,e.w*.7);E.push(e);return e}
function mkPlayer(){const m=voxChar('A:steel');P=mk(m,1.5,100,12,3.6,'You',false,{sheet:'chars8',row:ARTD.names_idx.chars8['A:steel'],cw:m.w,ch:m.h,c8:1});P.player=true;E.push(P);wfm=flatMesh(frameTex('w8',0,0,m.w,m.h),m.w*S*1.5,m.h*S*1.5);wfm.material.polygonOffset=true;const sl=new T.Mesh(new T.PlaneGeometry(1,1),new T.MeshBasicMaterial({map:slashTex(),transparent:true,depthWrite:false,fog:false}));sl.rotation.x=-Math.PI/2;sl.scale.set(P.rng*2.2,P.rng*2.2,1);sl.position.set(0,0,-P.rng*.5);const sg=new T.Group();sg.add(sl);sg.position.y=.12;sg.visible=false;scene.add(sg);P.slash=sg;P.rng=1.9;P.acd=.5;P.nova=0;P.kills=0;P.g.position.set(0,0,0);P.hb.visible=true;}
/* swing weapon (voxel sword that spins) */
const sword=new T.Group();{const bl=new T.Mesh(new T.BoxGeometry(.12,.12,1.1),new T.MeshLambertMaterial({color:0xcfd6e6,emissive:0x334}));bl.position.z=.7;const hl=new T.Mesh(new T.BoxGeometry(.4,.1,.1),new T.MeshLambertMaterial({color:0xd9a441}));hl.position.z=.12;sword.add(bl,hl);sword.visible=false;scene.add(sword)}
/* debris */
const deb=[];const dG=new T.BoxGeometry(S*1.3,S*1.3,S*1.3);
function burst(e,n=26){const m=e.im;const C=new T.Color();for(let a=0;a<n;a++){const q=Math.floor(Math.random()*m.count);m.getColorAt(q,C);const mm=new T.Mesh(dG,new T.MeshLambertMaterial({color:C.clone()}));mm.position.copy(e.g.position);mm.position.y+=e.h*.5*Math.random()+.1;mm.userData={v:new T.Vector3((Math.random()-.5)*5,Math.random()*5+2,(Math.random()-.5)*5),t:.9};scene.add(mm);deb.push(mm)}}
/* input */
const keys={};addEventListener('keydown',e=>{keys[e.code]=1;if(e.code==='Space')doNova()});addEventListener('keyup',e=>keys[e.code]=0);
let joy=null,jv=[0,0];
const jb=$('#joy'),jk=$('#knob');
addEventListener('pointerdown',e=>{if(e.target.closest('.btn,#up'))return;if(e.clientX<innerWidth*.6||!joy){joy={id:e.pointerId,x:e.clientX,y:e.clientY};jb.style.cssText=`display:block;left:${e.clientX-50}px;top:${e.clientY-50}px`;jk.style.cssText=''}});
addEventListener('pointermove',e=>{if(!joy||e.pointerId!==joy.id)return;let dx=e.clientX-joy.x,dy=e.clientY-joy.y;const l=Math.hypot(dx,dy),m=46;if(l>m){dx*=m/l;dy*=m/l}jv=[dx/m,dy/m];jk.style.transform=`translate(${dx}px,${dy}px)`});
const endj=e=>{if(joy&&e.pointerId===joy.id){joy=null;jv=[0,0];jb.style.display='none'}};addEventListener('pointerup',endj);addEventListener('pointercancel',endj);
$('#bN').onpointerdown=e=>{e.stopPropagation();doNova()};
function doNova(){if(!P||P.dead||P.nova>0||state!=='play')return;P.nova=6;P.spin=.5;for(const e of E)if(!e.dead&&e!==P&&dist(e,P)<3.2){hit(e,P.dmgv()*2.2,P);}$('#bN').classList.add('cd')}
/* game */
let wave=0,state='title',left=0,spawnQ=[],spawnT=0,upg={dmg:0,hp:0,spd:0},shake=0,time=0;
const dist=(a,b)=>Math.hypot(a.g.position.x-b.g.position.x,a.g.position.z-b.g.position.z);
function hit(e,d,from){if(e.dead)return;e.hp-=d;e.flash=.12;const dx=e.g.position.x-from.g.position.x,dz=e.g.position.z-from.g.position.z,l=Math.hypot(dx,dz)||1;e.kb=[dx/l*(from===P?4:0),dz/l*(from===P?4:0)];
 if(e.player){shake=.25;flashRed()}if(e.hp<=0){e.dead=true;burst(e,e.player?60:26);e.g.visible=false;e.sh.visible=false;e.hb.visible=false;if(!e.player){P.kills++;left--;if(Math.random()<.14){P.hp=Math.min(P.max,P.hp+12)}}else{lose()}}}
function flashRed(){const f=$('#fl');f.style.opacity=.5;setTimeout(()=>f.style.opacity=0,90)}
P0();function P0(){}
function startWave(){wave++;state='play';const n=4+wave*2;spawnQ=[];const lim=Math.min(WAVE_POOL.length,6+wave*3);
 if(wave%5===0){spawnQ.push([BOSS[Math.min(BOSS.length-1,wave/5-1)],6,2.2])}
 for(let i=0;i<n;i++){spawnQ.push([WAVE_POOL[(Math.random()*lim)|0],1,1])}
 left=spawnQ.length;spawnT=0;$('#wv').textContent='Wave '+wave;banner('Wave '+wave+(wave%5===0?' · BOSS':''))}
function banner(t){const b=$('#bn');b.textContent=t;b.style.opacity=1;setTimeout(()=>b.style.opacity=0,1400)}
function endWave(){state='up';P.hp=Math.min(P.max,P.hp+P.max*.3);const o=$('#up');o.style.display='flex';
 const opts=[['⚔️ +25% damage',()=>upg.dmg++],['❤️ +30 max HP',()=>{upg.hp++;P.max+=30;P.hp+=30}],['👟 +12% speed',()=>upg.spd++]];
 o.innerHTML='<div class=t>Wave '+wave+' cleared!</div>';opts.forEach(([t,f])=>{const b=document.createElement('button');b.className='btn big';b.textContent=t;b.onclick=()=>{f();o.style.display='none';startWave()};o.appendChild(b)})}
function lose(){state='dead';const o=$('#up');o.style.display='flex';o.innerHTML='<div class=t>You fell on wave '+wave+'</div><div class=s>Kills: '+P.kills+'</div>';const b=document.createElement('button');b.className='btn big';b.textContent='🔁 Try again';b.onclick=()=>location.reload();o.appendChild(b)}
function loop(ts){requestAnimationFrame(loop);const dt=Math.min(.05,(ts-(loop.l||ts))/1000);loop.l=ts;time+=dt;
 if(state==='title'){orbit(dt);R.render(scene,cam);return}
 update(dt);R.render(scene,cam)}
function orbit(dt){cam.position.set(14,14,14);cam.lookAt(0,.8,0);P.g.rotation.y+=dt*.8;}
function update(dt){
 /* player move */
 let mx=(keys.KeyD||keys.ArrowRight?1:0)-(keys.KeyA||keys.ArrowLeft?1:0)+jv[0],my=(keys.KeyS||keys.ArrowDown?1:0)-(keys.KeyW||keys.ArrowUp?1:0)+jv[1];
 const ml=Math.hypot(mx,my);if(ml>1){mx/=ml;my/=ml}
 const wx=(mx-my)*.7071,wz=(mx+my)*.7071*-1+0; // screen right=(1,0,-1)/√2 ; screen down=(1,0,1)/√2
 const rx=(mx*1+my*1)*.7071,rz=(-mx+my)*.7071;
 if(state==='play'||state==='up'){P.vx=rx*P.spd*(1+upg.spd*.12);P.vz=rz*P.spd*(1+upg.spd*.12);}
 if(P.dead){}else{
 P.g.position.x=Math.max(-MAP/2+1,Math.min(MAP/2-1,P.g.position.x+(P.vx+P.kb[0])*dt));P.g.position.z=Math.max(-MAP/2+1,Math.min(MAP/2-1,P.g.position.z+(P.vz+P.kb[1])*dt));
 if(Math.hypot(P.vx,P.vz)>.2)P.g.rotation.y=Math.atan2(P.vx,P.vz);}
 P.kb[0]*=.85;P.kb[1]*=.85;
 P.dmgv=()=>12*(P.wmul||1)*(1+upg.dmg*.25);
 /* spawning */
 if(state==='play'&&spawnQ.length){spawnT-=dt;if(spawnT<=0){const q=spawnQ.shift();spawnMob(q[0],q[1],q[2]);spawnT=.45}}
 if(state==='play'&&left<=0&&!spawnQ.length)endWave();
 /* auto attack */
 P.acd-=dt;P.nova=Math.max(0,P.nova-dt);if(P.nova===0)$('#bN').classList.remove('cd');
 if(state==='play'&&!P.dead&&P.acd<=0){let b=null,bd=P.rng+1;for(const e of E)if(!e.dead&&e!==P){const d=dist(e,P);if(d<bd){bd=d;b=e}}
  if(b){P.acd=.5/(1+upg.spd*.05);P.swing=.22;P.sa=Math.atan2(b.g.position.x-P.g.position.x,b.g.position.z-P.g.position.z);P.g.rotation.y=P.sa;for(const e of E)if(!e.dead&&e!==P&&dist(e,P)<P.rng+.3){const a=Math.atan2(e.g.position.x-P.g.position.x,e.g.position.z-P.g.position.z);let da=Math.abs(((a-P.sa+Math.PI*3)%(Math.PI*2))-Math.PI);if(da<1.3)hit(e,P.dmgv(),P)}}}
 /* sword anim */
 const sw=P.swing>0||P.spin>0;sword.visible=sw;if(P.swing>0){P.swing-=dt;const k=1-P.swing/.22;sword.position.copy(P.g.position);sword.position.y=.8;sword.rotation.y=P.sa-1.2+k*2.4}
 if(P.spin>0){P.spin-=dt;sword.position.copy(P.g.position);sword.position.y=.8;sword.rotation.y=time*28;sword.scale.setScalar(2.4)}else sword.scale.setScalar(1);
 /* mobs */
 for(const e of E){if(e.dead||e===P)continue;e.t+=dt;const dx=P.g.position.x-e.g.position.x,dz=P.g.position.z-e.g.position.z,d=Math.hypot(dx,dz)||1;
  const reach=.8+e.w*.4;
  if(d>reach){e.g.position.x+=(dx/d*e.spd+e.kb[0])*dt;e.g.position.z+=(dz/d*e.spd+e.kb[1])*dt}else{e.g.position.x+=e.kb[0]*dt;e.g.position.z+=e.kb[1]*dt;e.cd-=dt;if(e.cd<=0&&!P.dead){e.cd=1;hit(P,e.dmg,e);e.lunge=.15}}
  e.kb[0]*=.85;e.kb[1]*=.85;
  for(const o of E){if(o===e||o.dead||o===P)continue;const ox=e.g.position.x-o.g.position.x,oz=e.g.position.z-o.g.position.z,od=Math.hypot(ox,oz);const mn=(e.w+o.w)*.25;if(od<mn&&od>0){e.g.position.x+=ox/od*(mn-od)*.5;e.g.position.z+=oz/od*(mn-od)*.5}}
  e.g.rotation.y=Math.atan2(dx,dz);
  e.inner.position.y=(e.fly?.6+Math.sin(e.t*5)*.15:Math.abs(Math.sin(e.t*7))*.12)+(e.lunge>0?(e.lunge-=dt,.2):0);
  e.inner.rotation.z=Math.sin(e.t*7)*.08;
  e.sh.position.set(e.g.position.x,.02,e.g.position.z)}
 /* weapon overlay + slash (flat look) */
 {const sp=P.sp;wfm.visible=false;P.slash.visible=false;if(mode===1&&P.fm.visible){const tier=Math.min(4,wave>>1),row=ARTD.names_idx.w8['W:'+WEAP[wi]+':'+tier],ry=P.g.rotation.y,fx=Math.sin(ry),fz=Math.cos(ry),fr=(fx-fz)*.7071,fd=(fx+fz)*.7071,d=Math.abs(fd)>Math.abs(fr)?(fd>0?0:1):(fr>0?2:3),k=[0,4,2,6][d],mv=Math.hypot(P.vx,P.vz)>.2,col=k*3+(mv?[1,0,2,0][((time*6)|0)&3]:0),behind=k>=4&&k<=6;
  wfm.material.map=frameTex('w8',col,row,sp.cw,sp.ch);wfm.material.needsUpdate=true;wfm.visible=true;wfm.position.copy(P.fm.position);const o=behind?-.03:.03;wfm.position.x+=o;wfm.position.z+=o;wfm.position.y+=0;
  if(P.swing>0||P.spin>0){P.slash.visible=true;P.slash.position.x=P.g.position.x;P.slash.position.z=P.g.position.z;P.slash.rotation.y=(P.spin>0?time*20:P.sa)+Math.PI;P.slash.children[0].material.opacity=P.spin>0?.9:Math.max(.15,P.swing/.22)}}}
 sword.visible=sword.visible&&mode!==1;
 /* common visuals */
 for(const e of E){if(e.dead)continue;if(e.flash>0)e.flash-=dt;e.im.material.emissive.setRGB(e.flash>0?.6:0,e.flash>0?.6:0,e.flash>0?.6:0);
  e.hb.visible=e.hp<e.max||e.player;e.hb.position.set(e.g.position.x,e.h+.6+(e.fly?.6:0),e.g.position.z);e.hb.quaternion.copy(cam.quaternion);e.hb.scale.x=Math.max(.8,e.w);e.bar.scale.x=Math.max(.001,e.hp/e.max);e.bar.position.x=-(1-e.hp/e.max)*.5;e.hb.children[1].material.color.set(e.player?0x33cc33:0xee3333)}
 P.inner.position.y=Math.abs(Math.sin(time*9))*.08*(Math.hypot(P.vx,P.vz)>.2?1:0);P.sh.position.set(P.g.position.x,.02,P.g.position.z);
 for(let i=E.length-1;i>=0;i--)if(E[i].dead&&E[i]!==P){scene.remove(E[i].g);scene.remove(E[i].fm);E[i].im.dispose();E.splice(i,1)}
 for(let i=deb.length-1;i>=0;i--){const m=deb[i],u=m.userData;u.v.y-=14*dt;m.position.addScaledVector(u.v,dt);if(m.position.y<.05){m.position.y=.05;u.v.multiplyScalar(.3)}u.t-=dt;if(u.t<0){scene.remove(m);m.material.dispose();deb.splice(i,1)}}

 /* flat look */
 flatMode=mode===1;const fp=mode>0;for(const q of fprops){q.fm.visible=fp;q.g.visible=!fp}
 for(const e of E){if(e.dead){e.fm.visible=false;continue}const sp=e.sp;e.im.visible=mode===0;e.lp.visible=mode===2;e.fm.visible=flatMode;if(mode===2){const c=e.flash>0?.6:0;e.lp.material.emissive.setRGB(c,c,c)}if(!flatMode)continue;
  const ry=e.g.rotation.y,fx=Math.sin(ry),fz=Math.cos(ry),fr=(fx-fz)*.7071,fd=(fx+fz)*.7071;
  const d=Math.abs(fd)>Math.abs(fr)?(fd>0?0:1):(fr>0?2:3);const mv=e.player?Math.hypot(e.vx,e.vz)>.2:(e.fly||Math.hypot(P.g.position.x-e.g.position.x,P.g.position.z-e.g.position.z)>1.3);
  const fi=mv?((time*5)|0)&1:0;let col;if(sp.c8){const k=[0,4,2,6][d];col=k*3+(mv?[1,0,2,0][((time*6)|0)&3]:0)}else col=d*2+fi;
  const tx=(sp.syn)?synthTex(sp.sheet,sp.row,sp.cw,sp.ch,d,fi):frameTex(sp.sheet,col,sp.row,sp.cw,sp.ch);if(e.fm.material.map!==tx){e.fm.material.map=tx;e.fm.material.needsUpdate=true}
  e.fm.material.emissive.setRGB(e.flash>0?.6:0,e.flash>0?.6:0,e.flash>0?.6:0);
  e.fm.position.set(e.g.position.x,e.h*.5+e.inner.position.y,e.g.position.z)}
 /* camera */
 shake=Math.max(0,shake-dt);const sx=(Math.random()-.5)*shake,sz=(Math.random()-.5)*shake;
 const cx=P.g.position.x+sx,cz=P.g.position.z+sz;cam.position.set(cx+14,14,cz+14);cam.lookAt(cx,.5,cz);
 flicker.position.set(3,1.2,-.5);flicker.intensity=55+Math.sin(time*13)*10+Math.random()*8;
 $('#hp').style.width=Math.max(0,P.hp/P.max*100)+'%';$('#kl').textContent='💀 '+P.kills+'  👾 '+Math.max(0,left)}
$('#bW').onpointerdown=e=>{e.stopPropagation();wi=(wi+1)%WEAP.length;$('#bW').textContent=WIC[wi];if(P){const r=wi>=5?3.2:1.9;P.rng=r;P.wmul=wi>=5?.8:1}};
$('#bL').onpointerdown=e=>{e.stopPropagation();mode=(mode+1)%3;$('#bL').textContent=['🧊 Voxel','🖼️ Flat','🔷 Smooth'][mode]};
/* init */
(async()=>{await loadAll();
 const NI={};for(const k of Object.keys(ARTD)){const m={};ARTD[k].names.forEach((n,i)=>m[n]=i);NI[k]=m}ARTD.names_idx=NI
 resize();ground();
 // scenery: every few props from the pack, ring around the arena
 const ring=['oak','oak_dark','pine','birch','autumn','rock','bush','berry_bush','stump','flowers_red','tombstone','barrel','crate','lamp','sign','statue','well','anvil','tent_camp','ruins','cottage_red','windmill','dead_tree','cactus','pine','snow_pine','crystal_blue','giant_mushroom','palm','swamp_tree','cherry','fence_h','portal_blue','house_big'];
 let ri=0;for(let a=0;a<46;a++){const ang=a/46*6.283,r=MAP/2-.2+Math.random()*.8;addProp(ring[ri++%ring.length],Math.cos(ang)*r*.98,Math.sin(ang)*r*.98,.8+Math.random()*.4)}
 addProp('campfire',3,-.5,.9);addProp('tent_camp',-2.6,-2.2,.9);addProp('anvil',2.5,-2.4,.7);addProp('barrel',2.8,2,.6);addProp('crate',-2.6,2.6,.6);
 mkPlayer();scene.add(P.g);
 // title showcase: all mobs lined up shown as a quick parade is too heavy; show player
 $('#ld').style.display='none';$('#st').style.display='flex';
 $('#go').onclick=()=>{$('#st').style.display='none';P.hb.visible=true;orbit=()=>{};startWave()};
 requestAnimationFrame(loop);
 window.dbg={voxMob,E,spawnMob,get wave(){return wave}};
})();
