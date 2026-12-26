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
scene.add(new TH.HemisphereLight(0xc8d4f0,0x40362c,.9));
const sun=new TH.DirectionalLight(0xfff0d8,2.4);sun.position.set(5,9,4);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);Object.assign(sun.shadow.camera,{left:-16,right:16,top:16,bottom:-16,near:1,far:40});sun.shadow.bias=-.0004;sun.shadow.normalBias=.02;scene.add(sun,sun.target);
const rim=new TH.DirectionalLight(0x8aa8ff,1.3);rim.position.set(-6,5,-6);scene.add(rim);
{const c=document.createElement('canvas');c.width=c.height=128;const g=c.getContext('2d');g.fillStyle='#4b5a44';g.fillRect(0,0,128,128);for(let i=0;i<4;i++)for(let j=0;j<4;j++){g.fillStyle=(i+j)%2?'#526148':'#47553f';g.fillRect(i*32,j*32,32,32)}
 const t=new TH.CanvasTexture(c);t.wrapS=t.wrapT=TH.RepeatWrapping;t.repeat.set(30,30);t.magFilter=TH.NearestFilter;t.colorSpace=TH.SRGBColorSpace;const gr=new TH.Mesh(new TH.PlaneGeometry(120,120),new TH.MeshStandardMaterial({map:t,roughness:.95}));gr.rotation.x=-Math.PI/2;gr.receiveShadow=true;scene.add(gr)}
const ramp=new TH.DataTexture(new Uint8Array([80,80,80,255,160,160,160,255,230,230,230,255,255,255,255,255]),4,1,TH.RGBAFormat);ramp.minFilter=ramp.magFilter=TH.NearestFilter;ramp.needsUpdate=true;
/* ---------- geometry helpers ---------- */
const add=(p,g,m,x=0,y=0,z=0)=>{const q=new TH.Mesh(g,m);q.position.set(x,y,z);q.castShadow=true;q.receiveShadow=true;p.add(q);return q};
const J=(p,x=0,y=0,z=0)=>{const g=new TH.Group();g.position.set(x,y,z);p.add(g);return g};
function taper(w,h,d,kt=1,kb=1){const g=new TH.BoxGeometry(w,h,d),p=g.attributes.position;for(let i=0;i<p.count;i++){const k=p.getY(i)>0?kt:kb;p.setX(i,p.getX(i)*k);p.setZ(i,p.getZ(i)*(1+(k-1)*.6))}g.computeVertexNormals();return g}
function faceTex(px){const c=document.createElement('canvas');c.width=c.height=8;const g=c.getContext('2d');px.forEach((row,y)=>[...row].forEach((ch,x)=>{const col={'s':'#d9a47e','e':'#1a1410','w':'#ffffff','m':'#8a4a3a','h':'#2a1a10','b':'#3a2414','r':'#c08060'}[ch];if(col){g.fillStyle=col;g.fillRect(x,y,1,1)}}));const t=new TH.CanvasTexture(c);t.magFilter=TH.NearestFilter;t.minFilter=TH.NearestFilter;t.colorSpace=TH.SRGBColorSpace;return t}
/* ---------- three styles ---------- */
function rigBase(o){const root=new TH.Group(),body=J(root),hips=J(body,0,o.hipY,0),tor=J(hips,0,o.torY,0),head=J(tor,0,o.headY,0),B={root,body,hips,tor,head,o};
 for(const s of ['r','l']){const sx=s==='r'?-1:1,U=J(tor,sx*o.shX,o.shY,0),L=J(U,0,-o.uaL,0),H=J(L,0,-o.laL,0);B[s+'U']=U;B[s+'L']=L;B[s+'H']=H;
  const T=J(hips,sx*o.hipX,0,0),K=J(T,0,-o.thL,0),F=J(K,0,-o.shL,0);B[s+'T']=T;B[s+'K']=K;B[s+'F']=F}
 return B}
const STY=[
 {name:'Voxel',desc:'pure cubes, pixel face',build(){const o={hipY:.82,torY:.04,headY:.78,shX:.33,shY:.66,uaL:.34,laL:.32,hipX:.13,thL:.4,shL:.38},B=rigBase(o);
   const L=c=>new TH.MeshToonMaterial({color:c,gradientMap:ramp}),skin=L(0xd9a47e),shirt=L(0x3a7ac8),pants=L(0x3a3a5a),boot=L(0x4a3020),hair=L(0x3a2414),iron=L(0xb8c0cc);
   add(B.tor,new TH.BoxGeometry(.56,.72,.3),shirt,0,.36,0);add(B.tor,new TH.BoxGeometry(.58,.08,.32),L(0x6a4020),0,.04,0);add(B.hips,new TH.BoxGeometry(.54,.2,.29),pants,0,-.02,0);
   const ft=faceTex(['hhhhhhhh','hhhhhhhh','hsssssh','swesswes','ssssssss','sssrrsss','ssmmmmss','ssssssss'].map(r=>r.padEnd(8,'s')));
   const hm=[L(0xd9a47e),L(0xd9a47e),hair,skin,new TH.MeshToonMaterial({map:ft,gradientMap:ramp}),hair];add(B.head,new TH.BoxGeometry(.52,.52,.52),hm,0,.26,0);add(B.head,new TH.BoxGeometry(.55,.14,.55),hair,0,.48,-.01);add(B.head,new TH.BoxGeometry(.55,.36,.12),hair,0,.34,-.23);
   for(const s of ['r','l']){add(B[s+'U'],new TH.BoxGeometry(.22,.36,.22),shirt,0,-.15,0);add(B[s+'L'],new TH.BoxGeometry(.2,.34,.2),skin,0,-.15,0);add(B[s+'H'],new TH.BoxGeometry(.21,.12,.21),skin,0,-.04,0);
    add(B[s+'T'],new TH.BoxGeometry(.25,.42,.25),pants,0,-.2,0);add(B[s+'K'],new TH.BoxGeometry(.24,.3,.24),pants,0,-.14,0);add(B[s+'F'],new TH.BoxGeometry(.25,.14,.36),boot,0,-.02,.05)}
   const w=J(B.rH,0,-.06,0);add(w,new TH.BoxGeometry(.06,.06,.22),L(0x5a3a1a),0,0,0);add(w,new TH.BoxGeometry(.3,.06,.06),L(0x7a5a2a),0,0,.12);for(let i=0;i<6;i++)add(w,new TH.BoxGeometry(.1,.04,.12),iron,0,0,.2+i*.12);add(w,new TH.BoxGeometry(.06,.04,.08),iron,0,0,.92);
   B.w=w;B.tip=[0,0,.95];B.base=[0,0,.22];return B}},
 {name:'Chunky',desc:'rounded blocks, chibi, shiny steel',build(){const o={hipY:.62,torY:.04,headY:.6,shX:.34,shY:.5,uaL:.26,laL:.22,hipX:.13,thL:.3,shL:.26},B=rigBase(o);
   const RB=(w,h,d,r=.05)=>new RoundedBoxGeometry(w,h,d,3,r),P=(c,o2={})=>new TH.MeshPhysicalMaterial(Object.assign({color:c,roughness:.6,sheen:.3},o2)),steel=new TH.MeshStandardMaterial({color:0xdde6f0,metalness:1,roughness:.18}),gold=new TH.MeshStandardMaterial({color:0xd8a84a,metalness:1,roughness:.3});
   const skin=P(0xe6b894),cloth=P(0xb03030),dark=P(0x2e2620),hair=P(0xe8c060,{roughness:.5,sheen:1,sheenColor:0xfff0a0});
   add(B.tor,RB(.58,.52,.4,.1),cloth,0,.26,0);add(B.tor,RB(.6,.36,.42,.08),steel,0,.34,.0);add(B.tor,RB(.62,.08,.44,.03),gold,0,.16,0);add(B.hips,RB(.52,.22,.36,.08),dark,0,0,0);
   add(B.head,RB(.66,.62,.6,.16),skin,0,.32,0);add(B.head,RB(.7,.26,.64,.12),hair,0,.6,-.02);add(B.head,RB(.7,.4,.2,.08),hair,0,.4,-.24);
   for(const x of [-1,1]){add(B.head,RB(.1,.13,.04,.02),new TH.MeshBasicMaterial({color:0x1a1410}),x*.13,.33,.3);add(B.head,RB(.05,.05,.02,.01),new TH.MeshBasicMaterial({color:0xffffff}),x*.13+.02,.36,.32);add(B.head,RB(.14,.04,.03,.01),hair,x*.13,.43,.3).rotation.z=-x*.15}
   add(B.head,RB(.12,.04,.03,.015),P(0xa05050),0,.18,.3);
   for(const s of ['r','l']){const sx=s==='r'?-1:1;add(B[s+'U'],RB(.22,.28,.22,.08),cloth,0,-.11,0);add(B[s+'U'],RB(.32,.18,.32,.07),steel,sx*.02,.02,0);add(B[s+'L'],RB(.2,.24,.2,.07),steel,0,-.1,0);add(B[s+'H'],RB(.2,.16,.2,.07),skin,0,-.05,0);
    add(B[s+'T'],RB(.24,.32,.26,.08),dark,0,-.14,0);add(B[s+'K'],RB(.24,.28,.26,.08),steel,0,-.1,0);add(B[s+'F'],RB(.26,.14,.34,.06),dark,0,-.03,.05)}
   const w=J(B.rH,0,-.07,0);add(w,RB(.07,.07,.24,.03),dark,0,0,0);add(w,RB(.34,.08,.08,.03),gold,0,0,.13);add(w,RB(.14,.05,.7,.025),steel,0,0,.52);const edge=add(w,new TH.BoxGeometry(.02,.055,.66),new TH.MeshBasicMaterial({color:0x9fd8ff}),0,0,.52);edge.position.x=-.07;
   B.w=w;B.tip=[0,0,.88];B.base=[0,0,.2];return B}},
 {name:'Block Knight',desc:'tapered low-poly blocks, real proportions, plate + cape',build(){const o={hipY:.98,torY:.06,headY:.72,shX:.3,shY:.62,uaL:.32,laL:.3,hipX:.12,thL:.47,shL:.46},B=rigBase(o);
   const F=(c,o2={})=>new TH.MeshStandardMaterial(Object.assign({color:c,roughness:.8,flatShading:true},o2)),plate=new TH.MeshStandardMaterial({color:0xc8d2de,metalness:1,roughness:.22,flatShading:true}),plateD=new TH.MeshStandardMaterial({color:0x7d8896,metalness:1,roughness:.32,flatShading:true}),gold=new TH.MeshStandardMaterial({color:0xd8a84a,metalness:1,roughness:.3,flatShading:true});
   const cloth=F(0x2a4a8a),leath=F(0x3a2a20),skin=F(0xd9a47e);
   add(B.tor,taper(.5,.66,.3,1.25,.85),plate,0,.33,0);add(B.tor,taper(.12,.5,.05,1,.6),plateD,0,.36,.17);add(B.tor,new TH.BoxGeometry(.52,.07,.32),gold,0,.03,0);add(B.hips,taper(.46,.24,.28,1,1.1),plateD,0,-.04,0);
   add(B.hips,taper(.4,.3,.04,1,1.15),cloth,0,-.2,.15);
   add(B.head,taper(.3,.34,.32,.92,1),plate,0,.18,0);add(B.head,new TH.BoxGeometry(.31,.04,.33),gold,0,.09,0);add(B.head,new TH.BoxGeometry(.26,.035,.02),new TH.MeshBasicMaterial({color:0x101014}),0,.2,.165);add(B.head,new TH.BoxGeometry(.04,.12,.04),new TH.MeshStandardMaterial({color:0xb02020,roughness:.8}),0,.42,-.02);
   {const pl=J(B.head,0,.36,-.04);for(let i=0;i<4;i++)add(pl,new TH.BoxGeometry(.05,.06,.1),new TH.MeshStandardMaterial({color:0xc02828,roughness:.8,flatShading:true}),0,.02-i*.04,-.06-i*.08).rotation.x=.4+i*.2}
   for(const s of ['r','l']){const sx=s==='r'?-1:1;add(B[s+'U'],taper(.17,.32,.17,1.05,.9),plate,0,-.14,0);add(B[s+'U'],taper(.28,.16,.26,.8,1.15),plate,sx*.03,.01,0);add(B[s+'U'],new TH.BoxGeometry(.3,.03,.28),gold,sx*.03,-.07,0);
    add(B[s+'L'],taper(.15,.3,.15,1,.85),plateD,0,-.14,0);add(B[s+'L'],new TH.BoxGeometry(.18,.08,.18),plate,0,-.02,0);add(B[s+'H'],new TH.BoxGeometry(.13,.12,.13),plate,0,-.05,0);
    add(B[s+'T'],taper(.2,.46,.22,1.15,.9),plate,0,-.22,0);add(B[s+'K'],new TH.BoxGeometry(.17,.1,.18),plateD,0,0,.02);add(B[s+'K'],taper(.16,.44,.17,1,.85),plate,0,-.22,0);add(B[s+'F'],taper(.16,.1,.32,1,1.1),plateD,0,-.04,.06)}
   const cape=[];{let par=J(B.tor,0,.6,-.17);for(let i=0;i<5;i++){const seg=J(par,0,i?-.16:0,0);add(seg,new TH.BoxGeometry(.52+i*.03,.16,.03),cloth,0,-.08,0);cape.push(seg);par=seg}}B.cape=cape;
   const w=J(B.rH,0,-.06,0);add(w,new TH.BoxGeometry(.05,.05,.24),leath,0,0,0);add(w,new TH.BoxGeometry(.36,.06,.06),gold,0,0,.13);add(w,taper(.1,.04,.9,1,1),plate,0,0,.62);add(w,new TH.ConeGeometry(.07,.16,4),plate,0,0,1.14).rotation.x=Math.PI/2;
   add(B.lH,new TH.BoxGeometry(.06,.46,.44),plateD,0,-.05,.06);add(B.lH,new TH.BoxGeometry(.065,.36,.34),cloth,.0,-.05,.06);
   B.w=w;B.tip=[0,0,1.18];B.base=[0,0,.2];return B}}];

/* ---------- extra styles ---------- */
const outline=(root,mat=OLM)=>{const ms=[];root.traverse(m=>{if(m.isMesh&&!m.userData.ol)ms.push(m)});for(const m of ms){const o=new TH.Mesh(m.geometry,OLM);o.userData.ol=1;o.scale.setScalar(1);o.onBeforeRender=()=>{};o.position.copy(m.position);o.rotation.copy(m.rotation);o.scale.copy(m.scale).multiplyScalar(1);o.userData.ol=1;o.renderOrder=-1;o.castShadow=false;m.parent.add(o);o.material=mat}};
const OLM=new TH.ShaderMaterial({side:TH.BackSide,uniforms:{w:{value:.022}},vertexShader:`uniform float w;void main(){vec3 p=position+normal*w;gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}`,fragmentShader:`void main(){gl_FragColor=vec4(.06,.05,.08,1.);}`});
function sword(par,mat,gm,hm,len=.75){const w=J(par,0,-.06,0);add(w,new TH.CylinderGeometry(.035,.035,.22,8),hm,0,0,0).rotation.x=Math.PI/2;add(w,new RoundedBoxGeometry(.32,.07,.07,2,.03),gm,0,0,.13);add(w,new RoundedBoxGeometry(.11,.035,len,2,.016),mat,0,0,.17+len/2);add(w,new TH.ConeGeometry(.055,.14,4),mat,0,0,.24+len).rotation.x=Math.PI/2;return w}
const steel=()=>new TH.MeshStandardMaterial({color:0xe2eaf4,metalness:1,roughness:.16}),goldM=()=>new TH.MeshStandardMaterial({color:0xe0b050,metalness:1,roughness:.28});
STY.push(
 {name:'Bean',desc:'one smooth capsule body, stubby limbs, glossy toy',build(){const o={hipY:.5,torY:.0,headY:.66,shX:.34,shY:.36,uaL:.16,laL:.15,hipX:.14,thL:.2,shL:.2},B=rigBase(o);
   const G=c=>new TH.MeshPhysicalMaterial({color:c,roughness:.35,clearcoat:.7,clearcoatRoughness:.25}),body=G(0x45b8ff),limb=G(0x2a8ee0),face=G(0xffe2c8);
   const cap=add(B.tor,new TH.CapsuleGeometry(.36,.62,10,24),body,0,.5,0);cap.scale.set(1,1,.86);
   add(B.tor,new TH.SphereGeometry(.26,28,18),face,0,.84,.2).scale.set(1,.62,.42);
   for(const x of [-1,1]){add(B.tor,new TH.SphereGeometry(.065,16,12),new TH.MeshPhysicalMaterial({color:0x101018,roughness:.1,clearcoat:1}),x*.1,.86,.31).scale.z=.5;add(B.tor,new TH.SphereGeometry(.022,10,8),new TH.MeshBasicMaterial({color:0xffffff}),x*.1+.02,.88,.34)}
   add(B.tor,new TH.TorusGeometry(.06,.014,8,16,Math.PI),new TH.MeshBasicMaterial({color:0x6a2a2a}),0,.77,.31).rotation.z=Math.PI;
   for(const s of ['r','l']){add(B[s+'U'],new TH.CapsuleGeometry(.085,.12,6,12),limb,0,-.09,0);add(B[s+'L'],new TH.SphereGeometry(.1,16,12),face,0,-.08,0);
    add(B[s+'T'],new TH.CapsuleGeometry(.1,.12,6,12),limb,0,-.1,0);add(B[s+'F'],new TH.SphereGeometry(.12,16,12),limb,0,-.06,.04).scale.set(1,.6,1.3)}
   B.w=sword(B.rL,steel(),goldM(),limb,.6);B.w.position.y=-.14;B.tip=[0,0,.95];B.base=[0,0,.22];return B}},
 {name:'Micro-Voxel',desc:'built from hundreds of tiny cubes, 3D pixel art',build(){const o={hipY:.84,torY:.04,headY:.74,shX:.3,shY:.62,uaL:.33,laL:.3,hipX:.12,thL:.42,shL:.38},B=rigBase(o),V=.055,cg=new TH.BoxGeometry(V*.93,V*.93,V*.93),mt=new TH.MeshStandardMaterial({roughness:.75}),tmp=new TH.Object3D(),col=new TH.Color();
   const vox=(par,nx,ny,nz,oy,cf)=>{const L=[];for(let x=0;x<nx;x++)for(let y=0;y<ny;y++)for(let z=0;z<nz;z++){const sh=x===0||y===0||z===0||x===nx-1||y===ny-1||z===nz-1;if(!sh)continue;const c=cf(x,y,z,nx,ny,nz);if(c!=null)L.push([x,y,z,c])}
    const im=new TH.InstancedMesh(cg,mt,L.length);L.forEach(([x,y,z,c],i)=>{tmp.position.set((x-(nx-1)/2)*V,oy-(y)*V,(z-(nz-1)/2)*V);tmp.updateMatrix();im.setMatrixAt(i,tmp.matrix);col.setHex(c).offsetHSL(0,0,(Math.random()-.5)*.04);im.setColorAt(i,col)});im.castShadow=true;im.receiveShadow=true;par.add(im);return im};
   const skin=0xe0a880,tun=0x4a8a3a,trim=0xd8b050,pants=0x5a4630,boot=0x3a2618,hair=0x8a3a1a;
   vox(B.tor,10,12,5,.66,(x,y,z)=>y===11?0x6a4020:(x===4||x===5)&&z===4&&y<6?trim:tun);vox(B.hips,10,4,5,.06,()=>pants);
   vox(B.head,9,9,9,.48,(x,y,z,nx,ny,nz)=>{if(y<2||(z<3&&y<6)||(z<2))return hair;if(z===nz-1){if(y===4&&(x===2||x===6))return 0x1a1410;if(y===4&&(x===3||x===5))return 0xffffff;if(y===7&&x>2&&x<6)return 0xa05040}if(y>6&&z>5&&(x===0||x===nx-1))return skin;return (x===0||x===nx-1)&&y<5?hair:skin});
   for(const s of ['r','l']){vox(B[s+'U'],4,6,4,0,(x,y)=>y<2?trim:tun);vox(B[s+'L'],4,5,4,0,(x,y)=>y>3?skin:0x6a4a2a);vox(B[s+'H'],4,2,4,0,()=>skin);
    vox(B[s+'T'],5,8,5,.02,()=>pants);vox(B[s+'K'],5,6,5,0,(x,y)=>y>2?boot:pants);vox(B[s+'F'],5,2,7,-.0,()=>boot).position.z=.06}
   const w=J(B.rH,0,-.08,0);vox(w,2,2,4,.03,()=>0x5a3a1a);const gd=vox(w,7,1,1,.0,()=>trim);gd.position.z=.12;const bl=vox(w,2,1,14,.0,(x,y,z)=>z===13?0xffffff:0xc8d4e0);bl.position.z=.55;
   B.w=w;B.tip=[0,0,.92];B.base=[0,0,.2];return B}},
 {name:'Clay',desc:'soft round shapes, matte clay, cute big head',build(){const o={hipY:.56,torY:.02,headY:.52,shX:.27,shY:.42,uaL:.2,laL:.18,hipX:.11,thL:.24,shL:.24},B=rigBase(o);
   const C=c=>new TH.MeshPhysicalMaterial({color:c,roughness:.95,sheen:.5,sheenColor:0xffffff,sheenRoughness:.9});
   const lump=(r,ws,hs,n=.04)=>{const g=new TH.SphereGeometry(r,ws,hs),p=g.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),k=1+n*Math.sin(x*23+y*17)*Math.sin(z*19+y*7);p.setXYZ(i,x*k,y*k,z*k)}g.computeVertexNormals();return g};
   const skin=C(0xf0c0a0),cl=C(0xe86a5a),pa=C(0x6a7ad8),bo=C(0x5a4038),ha=C(0x7a4a2a);
   add(B.tor,lump(.27,24,18),cl,0,.24,0).scale.set(1,1.05,.85);add(B.hips,lump(.24,20,14),pa,0,0,0).scale.set(1,.7,.85);
   add(B.head,lump(.33,28,20,.02),skin,0,.3,0);add(B.head,lump(.35,24,16,.06),ha,0,.4,-.06).scale.set(1,.75,1);
   for(const x of [-1,1]){add(B.head,new TH.SphereGeometry(.045,14,10),C(0x201818),x*.11,.32,.29);add(B.head,new TH.SphereGeometry(.05,12,8),C(0xff9a8a),x*.19,.22,.24).scale.z=.4;add(B.head,new TH.SphereGeometry(.035,10,8),skin,x*.33,.3,0)}
   add(B.head,new TH.SphereGeometry(.04,12,8),C(0xe8a888),0,.26,.33);
   for(const s of ['r','l']){add(B[s+'U'],lump(.085,14,10),cl,0,-.09,0).scale.y=1.4;add(B[s+'L'],lump(.075,14,10),skin,0,-.08,0).scale.y=1.4;add(B[s+'H'],lump(.085,14,10),skin,0,-.04,0);
    add(B[s+'T'],lump(.1,14,10),pa,0,-.11,0).scale.y=1.3;add(B[s+'K'],lump(.09,14,10),pa,0,-.1,0).scale.y=1.3;add(B[s+'F'],lump(.11,14,10),bo,0,-.04,.05).scale.set(1,.65,1.35)}
   B.w=sword(B.rH,C(0xc8d0e0),C(0xe0b050),bo,.55);B.tip=[0,0,.86];B.base=[0,0,.2];return B}},
 {name:'Toon Outline',desc:'cel shading with ink outlines, comic hero',build(){const o={hipY:.86,torY:.05,headY:.7,shX:.32,shY:.62,uaL:.3,laL:.28,hipX:.12,thL:.42,shL:.4},B=rigBase(o);
   const T=c=>new TH.MeshToonMaterial({color:c,gradientMap:ramp}),RB=(w,h,d,r)=>new RoundedBoxGeometry(w,h,d,3,r);
   const skin=T(0xf0b888),coat=T(0x8a3ac8),belt=T(0x3a2a1a),pants=T(0x2a2a4a),hair=T(0xff7a2a),boot=T(0x5a3a2a),gold=T(0xffc840);
   add(B.tor,taper(.56,.62,.32,1.2,.85),coat,0,.32,0);add(B.tor,new TH.BoxGeometry(.58,.08,.34),belt,0,.04,0);add(B.tor,new TH.BoxGeometry(.08,.08,.04),gold,0,.04,.18);add(B.hips,RB(.48,.22,.3,.06),pants,0,-.02,0);
   add(B.head,RB(.38,.42,.38,.12),skin,0,.22,0);for(let i=0;i<7;i++){const c=add(B.head,new TH.ConeGeometry(.08,.3,4),hair,(i-3)*.06,.42+Math.abs(i-3)*-.02,-.05-Math.abs(i-3)*.02);c.rotation.set(-.5-.1*Math.abs(i-3),0,(i-3)*-.25)}
   for(const x of [-1,1]){add(B.head,new TH.BoxGeometry(.07,.09,.02),new TH.MeshBasicMaterial({color:0xffffff}),x*.08,.24,.19);add(B.head,new TH.BoxGeometry(.035,.05,.02),new TH.MeshBasicMaterial({color:0x1a1030}),x*.08,.23,.2);add(B.head,new TH.BoxGeometry(.1,.025,.02),hair,x*.08,.31,.195).rotation.z=-x*.25}
   add(B.head,new TH.BoxGeometry(.1,.02,.02),new TH.MeshBasicMaterial({color:0x5a2020}),0,.12,.195);
   for(const s of ['r','l']){add(B[s+'U'],RB(.17,.32,.17,.06),coat,0,-.13,0);add(B[s+'L'],RB(.15,.3,.15,.05),skin,0,-.13,0);add(B[s+'H'],RB(.16,.13,.16,.05),T(0xffffff),0,-.05,0);
    add(B[s+'T'],RB(.2,.44,.21,.07),pants,0,-.2,0);add(B[s+'K'],RB(.19,.42,.2,.07),boot,0,-.2,0);add(B[s+'F'],RB(.2,.12,.34,.05),boot,0,-.04,.06)}
   B.w=sword(B.rH,T(0xe8f0ff),gold,belt,.8);outline(B.root);B.tip=[0,0,1.12];B.base=[0,0,.2];return B}},
 {name:'Faceted',desc:'rounded low-poly gems, flat-shaded, warm palette',build(){const o={hipY:.82,torY:.04,headY:.7,shX:.31,shY:.6,uaL:.3,laL:.28,hipX:.12,thL:.4,shL:.38},B=rigBase(o);
   const F=c=>new TH.MeshStandardMaterial({color:c,roughness:.7,flatShading:true}),ico=(r,d=1)=>new TH.IcosahedronGeometry(r,d);
   const skin=F(0xd8a070),cl=F(0x2a8a7a),cl2=F(0xe8c860),pa=F(0x4a3a5a),bo=F(0x6a3a2a),ha=F(0x2a1a18);
   add(B.tor,ico(.3),cl,0,.34,0).scale.set(1,1.15,.65);add(B.tor,ico(.18,0),cl2,0,.5,.12).scale.set(1.2,.5,.4);add(B.hips,ico(.25),pa,0,0,0).scale.set(1,.6,.7);
   add(B.head,ico(.2,1),skin,0,.2,0).scale.set(.95,1.1,1);add(B.head,ico(.215,1),ha,0,.27,-.04).scale.set(1,.8,1);
   for(const x of [-1,1])add(B.head,ico(.03,0),F(0x101010),x*.07,.22,.18);
   for(const s of ['r','l']){add(B[s+'U'],ico(.1,1),cl,0,-.14,0).scale.set(.9,1.7,.9);add(B[s+'U'],ico(.13,0),cl2,0,.0,0).scale.set(1.1,.7,1.1);add(B[s+'L'],ico(.085,1),skin,0,-.13,0).scale.set(.9,1.7,.9);add(B[s+'H'],ico(.08,0),skin,0,-.05,0);
    add(B[s+'T'],ico(.12,1),pa,0,-.2,0).scale.set(.9,1.8,.9);add(B[s+'K'],ico(.1,1),bo,0,-.19,0).scale.set(.9,1.9,.9);add(B[s+'F'],ico(.1,0),bo,0,-.04,.06).scale.set(1,.6,1.6)}
   B.w=sword(B.rH,steel(),goldM(),bo,.72);B.tip=[0,0,1.05];B.base=[0,0,.2];return B}});

/* ---------- game-genre styles ---------- */
const cvTex=(w,h,fn,near=true)=>{const c=document.createElement('canvas');c.width=w;c.height=h;fn(c.getContext('2d'),w,h);const t=new TH.CanvasTexture(c);if(near){t.magFilter=t.minFilter=TH.NearestFilter}t.colorSpace=TH.SRGBColorSpace;return t};
const paint=(base,dark,light)=>cvTex(64,64,(g,w,h)=>{const gr=g.createLinearGradient(0,0,0,h);gr.addColorStop(0,light);gr.addColorStop(.55,base);gr.addColorStop(1,dark);g.fillStyle=gr;g.fillRect(0,0,w,h);
 for(let i=0;i<70;i++){g.strokeStyle=Math.random()<.5?light+'55':dark+'55';g.lineWidth=1+Math.random()*3;g.beginPath();const x=Math.random()*w,y=Math.random()*h;g.moveTo(x,y);g.lineTo(x+(Math.random()-.5)*20,y+(Math.random()-.5)*8);g.stroke()}},false);
const psx=m=>{m.onBeforeCompile=sh=>{sh.vertexShader=sh.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\n{vec2 res=vec2(170.,128.);vec4 q=gl_Position;q.xy=floor(q.xy/q.w*res+.5)/res*q.w;gl_Position=q;}')};return m};
const ditherTex=(c1,c2)=>cvTex(16,16,(g)=>{for(let x=0;x<16;x++)for(let y=0;y<16;y++){g.fillStyle=((x+y)%2&&((x*7+y*3)%5<2))?c2:c1;g.fillRect(x,y,1,1)}});
STY.push(
 {name:'PS1 Retro',desc:'late-90s console look: few polygons, wobbly snapped vertices, tiny pixel textures',build(){const o={hipY:.86,torY:.04,headY:.7,shX:.3,shY:.62,uaL:.32,laL:.3,hipX:.12,thL:.42,shL:.4},B=rigBase(o);
   const T=(a,b)=>psx(new TH.MeshLambertMaterial({map:ditherTex(a,b)})),skin=T('#c89070','#a87050'),jack=T('#6a5a3a','#4a3a24'),pants=T('#3a4a5a','#2a3440'),boot=T('#2a2018','#1a1410'),hair=T('#2a1a10','#3a2a18');
   const face=psx(new TH.MeshLambertMaterial({map:cvTex(16,16,g=>{g.fillStyle='#c89070';g.fillRect(0,0,16,16);g.fillStyle='#2a1a10';g.fillRect(0,0,16,4);g.fillStyle='#fff';g.fillRect(3,7,3,2);g.fillRect(10,7,3,2);g.fillStyle='#204';g.fillRect(4,7,2,2);g.fillRect(11,7,2,2);g.fillStyle='#804030';g.fillRect(6,12,4,1)})}));
   const cy=(r1,r2,h)=>new TH.CylinderGeometry(r1,r2,h,5);
   add(B.tor,cy(.27,.2,.62),jack,0,.32,0).scale.z=.65;add(B.hips,cy(.22,.24,.22),pants,0,-.02,0).scale.z=.7;
   add(B.head,new TH.BoxGeometry(.3,.34,.3),[skin,skin,hair,skin,face,hair],0,.18,0);add(B.head,new TH.BoxGeometry(.33,.1,.33),hair,0,.36,-.01);
   for(const s of ['r','l']){add(B[s+'U'],cy(.08,.07,.32),jack,0,-.15,0);add(B[s+'L'],cy(.07,.055,.3),skin,0,-.14,0);add(B[s+'H'],new TH.BoxGeometry(.11,.11,.11),skin,0,-.05,0);
    add(B[s+'T'],cy(.11,.09,.42),pants,0,-.2,0);add(B[s+'K'],cy(.09,.07,.4),pants,0,-.2,0);add(B[s+'F'],new TH.BoxGeometry(.14,.1,.28),boot,0,-.04,.05)}
   const w=J(B.rH,0,-.06,0),bl=psx(new TH.MeshLambertMaterial({color:0xb0b8c0}));add(w,new TH.BoxGeometry(.05,.05,.22),boot,0,0,0);add(w,new TH.BoxGeometry(.28,.05,.05),T('#a08030','#806020'),0,0,.12);add(w,new TH.BoxGeometry(.08,.02,.75),bl,0,0,.52);
   B.w=w;B.tip=[0,0,.9];B.base=[0,0,.2];return B}},
 {name:'Hand-painted MMO',desc:'huge shoulders and hands, painted gradient textures, chunky heroic fantasy',build(){const o={hipY:.74,torY:.04,headY:.76,shX:.4,shY:.6,uaL:.3,laL:.28,hipX:.14,thL:.36,shL:.34},B=rigBase(o);
   const Pm=(b,d,l)=>new TH.MeshToonMaterial({map:paint(b,d,l),gradientMap:ramp}),plate=Pm('#3a8a6a','#1a4a3a','#9af0c0'),gold=Pm('#d8a040','#7a4a10','#fff0a0'),leath=Pm('#7a4a2a','#3a2010','#c08a5a'),skin=Pm('#d89a70','#8a5a40','#ffd0b0'),fur=Pm('#e8e0d0','#8a8070','#ffffff');
   add(B.tor,taper(.6,.64,.4,1.35,.8),plate,0,.34,0);add(B.tor,new TH.BoxGeometry(.66,.1,.44),gold,0,.07,0);add(B.tor,new TH.SphereGeometry(.12,8,6),gold,0,.38,.21).scale.z=.4;add(B.hips,taper(.5,.26,.34,1,1.1),leath,0,-.04,0);
   add(B.tor,new TH.TorusGeometry(.26,.08,6,12),fur,0,.66,0).rotation.x=Math.PI/2;
   add(B.head,new TH.SphereGeometry(.17,12,10),skin,0,.16,.0);add(B.head,new TH.SphereGeometry(.185,12,8,0,Math.PI*2,0,1.5),plate,0,.2,-.01);for(const x of [-1,1]){add(B.head,new TH.ConeGeometry(.05,.26,6),gold,x*.17,.32,0).rotation.z=-x*.7;add(B.head,new TH.BoxGeometry(.04,.025,.02),new TH.MeshBasicMaterial({color:0x101010}),x*.06,.17,.16)}
   add(B.head,new TH.BoxGeometry(.16,.12,.08),Pm('#8a4a20','#4a2010','#c07040'),0,.04,.12);
   for(const s of ['r','l']){const sx=s==='r'?-1:1;const pd=add(B[s+'U'],new TH.SphereGeometry(.24,10,8,0,Math.PI*2,0,1.7),plate,sx*.06,.04,0);pd.scale.set(1.1,.85,1);for(let i=0;i<3;i++)add(B[s+'U'],new TH.ConeGeometry(.05,.2,5),gold,sx*(.1+i*.05),.2-i*.02,(i-1)*.1).rotation.z=sx*-.5;
    add(B[s+'U'],taper(.18,.3,.18,1,.9),leath,0,-.16,0);add(B[s+'L'],taper(.22,.3,.22,.8,1.25),plate,0,-.15,0);add(B[s+'H'],new TH.BoxGeometry(.22,.18,.22),gold,0,-.07,0);
    add(B[s+'T'],taper(.24,.36,.24,1.1,.9),leath,0,-.17,0);add(B[s+'K'],taper(.24,.34,.26,.9,1.2),plate,0,-.17,0);add(B[s+'F'],new TH.BoxGeometry(.28,.14,.38),gold,0,-.04,.06)}
   const w=J(B.rH,0,-.08,0);add(w,new TH.CylinderGeometry(.04,.04,.4,6),leath,0,0,.0).rotation.x=Math.PI/2;add(w,new TH.BoxGeometry(.06,.5,.34),Pm('#c0d8f0','#405a80','#ffffff'),0,0,.32);add(w,new TH.ConeGeometry(.08,.3,4),gold,0,0,.62).rotation.x=Math.PI/2;
   B.w=w;B.tip=[0,.2,.4];B.base=[0,-.2,.3];return B}},
 {name:'Anime Cel',desc:'big expressive eyes, two-tone cel shading, bright spiky hair',build(){const o={hipY:.68,torY:.04,headY:.6,shX:.24,shY:.5,uaL:.25,laL:.23,hipX:.1,thL:.33,shL:.33},B=rigBase(o);
   const r2=new TH.DataTexture(new Uint8Array([120,120,120,255,255,255,255,255]),2,1,TH.RGBAFormat);r2.minFilter=r2.magFilter=TH.NearestFilter;r2.needsUpdate=true;const T=c=>new TH.MeshToonMaterial({color:c,gradientMap:r2});
   const skin=T(0xffe0cc),top=T(0xf4f4f8),scarf=T(0xe02840),skirt=T(0x2a3a7a),hair=T(0x3ac8e8),boot=T(0x3a2a3a);
   add(B.tor,new TH.CapsuleGeometry(.16,.24,6,12),top,0,.25,0).scale.z=.75;add(B.tor,new TH.TorusGeometry(.12,.05,8,14),scarf,0,.47,0).rotation.x=Math.PI/2;{const t=add(B.tor,new TH.BoxGeometry(.08,.3,.03),scarf,.08,.3,-.13);t.rotation.z=.2}
   add(B.hips,new TH.CylinderGeometry(.16,.24,.24,10),skirt,0,-.04,0);
   const eye=cvTex(64,64,g=>{g.fillStyle='#ffe0cc';g.fillRect(0,0,64,64);for(const x of [16,48]){g.fillStyle='#fff';g.beginPath();g.ellipse(x,36,9,12,0,0,7);g.fill();g.fillStyle='#2a6ad8';g.beginPath();g.ellipse(x,38,7,10,0,0,7);g.fill();g.fillStyle='#102040';g.beginPath();g.ellipse(x,39,4,6,0,0,7);g.fill();g.fillStyle='#fff';g.fillRect(x-5,31,4,4);g.fillStyle='#201018';g.fillRect(x-10,23,20,3)}g.fillStyle='#c05060';g.fillRect(30,54,5,2)},false);
   const hd=add(B.head,new TH.SphereGeometry(.2,24,18),skin,0,.2,0);const fc=add(B.head,new TH.SphereGeometry(.201,24,18,Math.PI*.3,Math.PI*.4,Math.PI*.3,Math.PI*.42),new TH.MeshBasicMaterial({map:eye,transparent:false}),0,.2,0);fc.rotation.y=0;
   add(B.head,new TH.SphereGeometry(.215,16,12,0,Math.PI*2,0,1.45),hair,0,.23,-.01);for(let i=0;i<9;i++){const a=(i/8-.5)*2.6,c=add(B.head,new TH.ConeGeometry(.06,.26,5),hair,Math.sin(a)*.16,.36-Math.abs(a)*.04,Math.cos(a)*.06-.06);c.rotation.set(-.6+Math.abs(a)*.2,0,-a*.55)}
   for(let i=0;i<3;i++){const c=add(B.head,new TH.ConeGeometry(.05,.18,4),hair,(i-1)*.08,.33,.15);c.rotation.set(2.3,0,(i-1)*.3)}
   for(const s of ['r','l']){add(B[s+'U'],new TH.CapsuleGeometry(.055,.17,4,8),top,0,-.11,0);add(B[s+'L'],new TH.CapsuleGeometry(.045,.17,4,8),skin,0,-.11,0);add(B[s+'H'],new TH.SphereGeometry(.055,10,8),skin,0,-.04,0);
    add(B[s+'T'],new TH.CapsuleGeometry(.065,.22,4,8),skin,0,-.15,0);add(B[s+'K'],new TH.CapsuleGeometry(.062,.24,4,8),boot,0,-.16,0);add(B[s+'F'],new TH.BoxGeometry(.11,.08,.2),boot,0,-.03,.04)}
   B.w=sword(B.rH,T(0xe8f4ff),T(0xffd040),boot,.62);{const m2=OLM.clone();m2.uniforms.w.value=.012;outline(B.root,m2)}B.tip=[0,0,.95];B.base=[0,0,.2];return B}},
 {name:'Pixel Sprite 3D',desc:'3D model rendered to a tiny pixel sprite in a 3D world (HD-2D / Dead Cells technique)',sprite:1,build(){const B=STY[1].build();B.root.traverse(m=>m.layers.set(1));
   const rt=new TH.WebGLRenderTarget(56,72,{magFilter:TH.NearestFilter,minFilter:TH.NearestFilter});const pl=new TH.Mesh(new TH.PlaneGeometry(1.9,2.45),new TH.MeshBasicMaterial({map:rt.texture,transparent:true,alphaTest:.5,side:TH.DoubleSide}));
   pl.castShadow=true;pl.customDepthMaterial=new TH.MeshDepthMaterial({map:rt.texture,alphaTest:.5,depthPacking:TH.RGBADepthPacking});scene.add(pl);
   const oc=new TH.OrthographicCamera(-.95,.95,1.225,-1.225,.1,30);oc.layers.set(1);B.sprite={rt,pl,oc};return B}},
 {name:'Stylized Hero',desc:'smooth heroic proportions, glossy materials, gradient hair (modern battle-royale look)',build(){const o={hipY:.95,torY:.06,headY:.72,shX:.3,shY:.6,uaL:.31,laL:.29,hipX:.12,thL:.45,shL:.44},B=rigBase(o);
   const Pm=(c,o2={})=>new TH.MeshPhysicalMaterial(Object.assign({color:c,roughness:.45,clearcoat:.3,sheen:.4},o2)),skin=Pm(0xc8865a,{roughness:.55}),jak=Pm(0xf0a020),dark=Pm(0x2a3040),pants=Pm(0x40506a),wht=Pm(0xf0f0f0);
   const hairT=cvTex(4,64,(g)=>{const gr=g.createLinearGradient(0,0,0,64);gr.addColorStop(0,'#ff4aa0');gr.addColorStop(1,'#6a2ad8');g.fillStyle=gr;g.fillRect(0,0,4,64)},false);
   add(B.tor,new TH.CapsuleGeometry(.2,.32,8,16),jak,0,.34,0).scale.set(1.15,1,.75);add(B.tor,new TH.BoxGeometry(.3,.06,.05),dark,0,.4,.15);add(B.hips,new TH.CapsuleGeometry(.17,.08,6,12),pants,0,0,0).scale.set(1.1,1,.8);
   add(B.head,new TH.SphereGeometry(.17,24,18),skin,0,.18,0).scale.set(.95,1.1,1);const hr=new TH.MeshPhysicalMaterial({map:hairT,roughness:.35,clearcoat:.6});
   add(B.head,new TH.SphereGeometry(.18,20,14,0,Math.PI*2,0,1.55),hr,0,.23,-.02).scale.set(1,1.1,1.05);for(let i=0;i<5;i++){const c=add(B.head,new TH.CapsuleGeometry(.055,.16,4,8),hr,(i-2)*.06,.36,.05);c.rotation.set(.9,0,(i-2)*-.25)}
   for(const x of [-1,1]){add(B.head,new TH.SphereGeometry(.032,12,8),wht,x*.06,.2,.15);add(B.head,new TH.SphereGeometry(.018,10,8),Pm(0x2a1a10,{roughness:.1}),x*.06,.2,.177);add(B.head,new TH.CapsuleGeometry(.009,.045,3,6),dark,x*.06,.25,.162).rotation.z=Math.PI/2+x*.2}
   add(B.head,new TH.CapsuleGeometry(.009,.05,3,6),Pm(0x8a3a3a),0,.11,.168).rotation.z=Math.PI/2;add(B.head,new TH.SphereGeometry(.025,8,6),skin,0,.16,.17);
   for(const s of ['r','l']){add(B[s+'U'],new TH.CapsuleGeometry(.075,.2,6,12),jak,0,-.15,0);add(B[s+'L'],new TH.CapsuleGeometry(.06,.2,6,12),skin,0,-.14,0);add(B[s+'H'],new TH.SphereGeometry(.07,12,10),dark,0,-.05,0);
    add(B[s+'T'],new TH.CapsuleGeometry(.09,.3,6,12),pants,0,-.22,0);add(B[s+'K'],new TH.CapsuleGeometry(.075,.3,6,12),pants,0,-.22,0);add(B[s+'F'],new TH.CapsuleGeometry(.075,.16,6,12),wht,0,-.05,.07).rotation.x=Math.PI/2}
   B.w=sword(B.rH,new TH.MeshPhysicalMaterial({color:0x60e0ff,emissive:0x2090c0,roughness:.2,clearcoat:1}),goldM(),dark,.8);B.tip=[0,0,1.1];B.base=[0,0,.2];return B}},
 {name:'Dark ARPG',desc:'grim hooded rogue, dark worn leather and iron, glowing eyes and red rim light',build(){const o={hipY:.92,torY:.05,headY:.7,shX:.28,shY:.6,uaL:.31,laL:.29,hipX:.11,thL:.44,shL:.43},B=rigBase(o);
   const S2=(c,o2={})=>new TH.MeshStandardMaterial(Object.assign({color:c,roughness:.85},o2)),cloak=S2(0x2a2428),leath=S2(0x3a2a20),iron=S2(0x4a4c54,{metalness:.9,roughness:.45}),dk=S2(0x141214);
   add(B.tor,taper(.44,.64,.28,1.15,.85),leath,0,.32,0);add(B.tor,new TH.BoxGeometry(.46,.06,.3),iron,0,.12,0);add(B.hips,taper(.4,.24,.26,1,1.1),dk,0,-.03,0);
   for(const x of [-1,1])add(B.tor,new TH.BoxGeometry(.06,.6,.3),iron,x*.02,.34,0).rotation.z=x*.5;
   const hood=add(B.head,new TH.ConeGeometry(.24,.5,7,1,true),cloak,0,.26,-.03);hood.material.side=TH.DoubleSide;add(B.head,new TH.SphereGeometry(.2,10,8),cloak,0,.18,-.05);add(B.head,new TH.SphereGeometry(.15,10,8),dk,0,.16,.04);
   for(const x of [-1,1]){add(B.head,new TH.BoxGeometry(.04,.015,.02),new TH.MeshBasicMaterial({color:0xff3020}),x*.05,.18,.18);const gl=new TH.Sprite(new TH.SpriteMaterial({color:0xff3020,transparent:true,opacity:.6,blending:TH.AdditiveBlending,depthWrite:false}));gl.scale.set(.09,.05,1);gl.position.set(x*.05,.18,.2);B.head.add(gl)}
   const cape=[];{let par=J(B.tor,0,.62,-.15);for(let i=0;i<6;i++){const seg=J(par,0,i?-.17:0,0);add(seg,new TH.BoxGeometry(.5+i*.05,.17,.03),cloak,0,-.085,0);cape.push(seg);par=seg}}B.cape=cape;
   for(const s of ['r','l']){add(B[s+'U'],taper(.15,.32,.15,1,.9),leath,0,-.14,0);add(B[s+'U'],new TH.BoxGeometry(.22,.12,.2),iron,0,0,0);add(B[s+'L'],taper(.14,.3,.14,1,.8),iron,0,-.14,0);add(B[s+'H'],new TH.BoxGeometry(.11,.11,.11),dk,0,-.05,0);
    add(B[s+'T'],taper(.18,.44,.19,1.1,.9),dk,0,-.21,0);add(B[s+'K'],taper(.15,.43,.16,1,.85),leath,0,-.21,0);add(B[s+'F'],new TH.BoxGeometry(.14,.1,.28),dk,0,-.04,.05)}
   const w=J(B.rH,0,-.06,0);add(w,new TH.BoxGeometry(.05,.05,.22),leath,0,0,0);add(w,new TH.BoxGeometry(.22,.05,.05),iron,0,0,.12);add(w,taper(.08,.03,.7,1,1),S2(0x8a8e98,{metalness:1,roughness:.3}),0,0,.5);
   const lr=new TH.PointLight(0xff3a20,1.2,3);lr.position.set(0,1.6,-.6);B.root.add(lr);
   B.w=w;B.tip=[0,0,.86];B.base=[0,0,.2];return B}});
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
scene.traverse(o=>{if(o.isLight)o.layers.enable(1)});
/* ---------- heroes ---------- */
const FACE0=1.05,HX=i=>((i%4)-1.5)*3.4,HZ=i=>-Math.floor(i/4)*4.4;
const HEROES=STY.map((st,i)=>{const B=st.build();scene.add(B.root);B.root.traverse(m=>{if(m.isMesh)m.castShadow=true});
 const dm=mkDummy();scene.add(dm.g);return {st,B,x:HX(i),z:HZ(i),face:FACE0,spd:0,ph:0,tt:Math.random()*5,act:null,q:null,dm,trail:mkTrail(i)}});
function mkDummy(){const g=new TH.Group(),m=new TH.MeshLambertMaterial({color:0x4a2e16}),p=new TH.Group();g.add(p);
 add(g,new TH.CylinderGeometry(.06,.06,1.2,6),new TH.MeshStandardMaterial({color:0x6a4a2a,roughness:.9}),0,.6,0);add(p,new TH.BoxGeometry(.5,.6,.3),m,0,1.1,0);add(p,new TH.BoxGeometry(.34,.34,.34),m,0,1.6,0);add(p,new TH.BoxGeometry(.9,.12,.12),m,0,1.25,0);
 const tg=add(p,new TH.CircleGeometry(.12,16),new TH.MeshBasicMaterial({color:0xc03030}),0,1.15,.155);return {g,p,vx:0,vz:0,ax:0,az:0,flash:0,mats:[m]}}
function mkTrail(i){const N=14,g=new TH.BufferGeometry(),pos=new Float32Array(N*6),col=new Float32Array(N*6);g.setAttribute('position',new TH.BufferAttribute(pos,3));g.setAttribute('color',new TH.BufferAttribute(col,3));const idx=[];for(let k=0;k<N-1;k++){const a=k*2;idx.push(a,a+1,a+2,a+1,a+3,a+2)}g.setIndex(idx);
 const m=new TH.Mesh(g,new TH.MeshBasicMaterial({vertexColors:true,transparent:true,blending:TH.AdditiveBlending,depthWrite:false,side:TH.DoubleSide}));m.frustumCulled=false;scene.add(m);return {m,N,pos,col,h:[],c:[[.8,.9,1],[1,.9,.5],[.7,.85,1],[.6,.9,1],[1,1,1],[1,.8,.7],[.9,.6,1],[1,.85,.5]][i%8]}}
/* ---------- fx ---------- */
const FX=[];const spG=new TH.BoxGeometry(.07,.07,.07);
function sparks(p,n,c){for(let i=0;i<n;i++){const m=new TH.Mesh(spG,new TH.MeshBasicMaterial({color:c,transparent:true}));m.position.copy(p);scene.add(m);const a=Math.random()*6.28,u=Math.random()*2-.3;FX.push({m,t:0,life:.35+Math.random()*.25,v:new TH.Vector3(Math.cos(a)*3,2+u*2.5,Math.sin(a)*3)})}}
function shock(x,z){const m=new TH.Mesh(new TH.RingGeometry(.4,.55,32),new TH.MeshBasicMaterial({color:0xffe0a0,transparent:true,side:TH.DoubleSide,blending:TH.AdditiveBlending}));m.rotation.x=-Math.PI/2;m.position.set(x,.04,z);scene.add(m);FX.push({m,t:0,life:.5,ring:1});
 for(let i=0;i<14;i++){const c=new TH.Mesh(new TH.BoxGeometry(.12,.12,.12),new TH.MeshStandardMaterial({color:0x6a5a40,roughness:.9}));c.position.set(x,.1,z);scene.add(c);const a=i/14*6.28;FX.push({m:c,t:0,life:.6,v:new TH.Vector3(Math.cos(a)*3.5,3+Math.random()*2,Math.sin(a)*3.5),rock:1})}}
function updFx(dt){for(let i=FX.length-1;i>=0;i--){const f=FX[i];f.t+=dt;const k=f.t/f.life;if(k>=1){scene.remove(f.m);FX.splice(i,1);continue}
 if(f.ring){const s=1+k*6;f.m.scale.set(s,s,s);f.m.material.opacity=1-k}else{f.v.y-=12*dt;f.m.position.addScaledVector(f.v,dt);if(f.m.position.y<.05){f.m.position.y=.05;f.v.y*=-.3}f.m.rotation.x+=dt*8;if(f.m.material.opacity!==undefined)f.m.material.opacity=1-k}}}
/* ---------- state + input ---------- */
const S={sel:-1,yaw:-.15,pitch:.5,dist:22,shake:0,stop:0,slow:1,frozen:false};
const keys={};let stick=[0,0];
addEventListener('keydown',e=>{keys[e.code]=1;const m={KeyJ:'atk',Space:'atk',KeyK:'spin',KeyL:'roll',KeyI:'jump'}[e.code];if(m){press(m);e.preventDefault()}});addEventListener('keyup',e=>keys[e.code]=0);
const targets=()=>S.sel<0?HEROES:[HEROES[S.sel]];
function start(h,n){h.act={n,A:ACT[n],t:0,fired:{}};const m=moveVec();if(m&&S.sel>=0)h.face=Math.atan2(m[0],m[1])}
function press(m){for(const h of targets()){const a=h.act;if(m==='atk'){if(!a)start(h,'combo1');else if(a.n.startsWith('combo')&&a.n!=='combo3')h.q='combo'+(+a.n.slice(5)+1)}else if(!a||a.t>a.A.chain*.8||a.n.startsWith('combo')&&a.t>a.A.hit)start(h,m)}}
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
 h.x+=vx*dt;h.z+=vz*dt;if(S.sel<0){h.x+=(HX(ti)-h.x)*Math.min(1,dt*2);h.z+=(HZ(ti)-h.z)*Math.min(1,dt*2);if(!a&&!m){let d=Math.atan2(Math.sin(FACE0-h.face),Math.cos(FACE0-h.face));h.face+=d*Math.min(1,dt*3)}}
 B.root.position.set(h.x,0,h.z);B.root.rotation.y=h.face+Q.spin;
 /* trail */
 const T=h.trail,on=a&&a.A.hit!==-1&&w>.5&&(()=>{const hs=Array.isArray(a.A.hit)?a.A.hit:[a.A.hit];return hs.some(x=>a.t>x-.14&&a.t<x+.08)||a.n==='spin'&&a.t>.2&&a.t<.8})();
 if(on){B.w.updateWorldMatrix(true,false);vT.set(...B.tip).applyMatrix4(B.w.matrixWorld);vB.set(...B.base).applyMatrix4(B.w.matrixWorld);T.h.unshift([vT.clone(),vB.clone(),1])}
 for(const e of T.h)e[2]-=dt*5;T.h=T.h.filter(e=>e[2]>0).slice(0,T.N);
 for(let i=0;i<T.N;i++){const e=T.h[Math.min(i,T.h.length-1)];if(!e){T.pos.fill(0,i*6,i*6+6);T.col.fill(0,i*6,i*6+6);continue}const f=e[2]*(1-i/T.N);T.pos.set([e[0].x,e[0].y,e[0].z,e[1].x,e[1].y,e[1].z],i*6);T.col.set([T.c[0]*f,T.c[1]*f,T.c[2]*f,0,0,0],i*6)}
 T.m.geometry.attributes.position.needsUpdate=true;T.m.geometry.attributes.color.needsUpdate=true;
 /* dummy sits in front */
 const D=h.dm;if(S.sel<0||S.sel===ti){D.g.visible=true;if(!D.placed||S.sel<0){D.g.position.set(HX(ti)+Math.sin(FACE0)*2,0,HZ(ti)+Math.cos(FACE0)*2);D.g.rotation.y=FACE0+Math.PI;D.placed=1}}else D.g.visible=false;
 D.vx+=(-D.ax*60-D.vx*7)*dt;D.vz+=(-D.az*60-D.vz*7)*dt;D.ax+=D.vx*dt;D.az+=D.vz*dt;D.p.rotation.set(D.az,0,-D.ax);D.flash=Math.max(0,D.flash-dt*5);D.mats[0].emissive.setRGB(D.flash,D.flash*.8,D.flash*.6)}
function impact(h,A){const D=h.dm,dx=D.g.position.x-h.x,dz=D.g.position.z-h.z,d=Math.hypot(dx,dz);
 if(A.shock)shock(h.x+Math.sin(h.face)*1.3,h.z+Math.cos(h.face)*1.3);
 if(d<2.6){const k=(A.shock?.9:.5)/(d||1);D.vx+=dx*k*3;D.vz+=dz*k*3;D.flash=1;sparks(new TH.Vector3(D.g.position.x,1.2,D.g.position.z),10,0xfff0b0);S.stop=A.shock?.12:.07;S.shake=A.shock?.35:.14}else S.shake=Math.max(S.shake,A.shock?.25:.04)}
function resize(){R.setSize(innerWidth,innerHeight,false);cam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix()}addEventListener('resize',resize);resize();
let lt=performance.now();
function frame(now){const rdt=Math.min(.05,(now-lt)/1000);lt=now;let dt=rdt*S.slow;if(S.stop>0){S.stop-=rdt;dt*=.04}if(S.frozen)dt=0;
 HEROES.forEach((h,i)=>{h.B.root.visible=S.sel<0||S.sel===i;h.trail.m.visible=h.B.root.visible;stepHero(h,dt,i)});updFx(dt);
 S.shake=Math.max(0,S.shake-rdt*1.6);const sk=S.shake*S.shake*2,f=S.sel<0?{x:0,z:-(Math.ceil(STY.length/4)-1)*2.2}:HEROES[S.sel],tx=f.x,tz=f.z,ty=1.0,cp=Math.cos(S.pitch),dist=S.sel<0?S.dist:S.dist*.62;
 cam.position.set(tx+Math.sin(S.yaw)*cp*dist+(Math.random()-.5)*sk,ty+Math.sin(S.pitch)*dist+(Math.random()-.5)*sk,tz+Math.cos(S.yaw)*cp*dist);cam.lookAt(tx,ty,tz);
 sun.position.set(tx+5,9,tz+4);sun.target.position.set(tx,0,tz);
 for(const h of HEROES){const sp=h.B.sprite;if(!sp)continue;sp.pl.visible=h.B.root.visible;if(!sp.pl.visible)continue;const c=new TH.Vector3(h.x,1.15,h.z),d=cam.position.clone().sub(c).setY(0).normalize();sp.pl.position.set(h.x,1.22,h.z);sp.pl.lookAt(cam.position.x,1.22,cam.position.z);
  sp.oc.position.copy(c).addScaledVector(d,8).setY(1.15+2.2);sp.oc.lookAt(c.x,c.y,c.z);const bg=scene.background,fg=scene.fog;scene.background=null;scene.fog=null;R.setRenderTarget(sp.rt);R.setClearColor(0,0);R.clear();R.render(scene,sp.oc);R.setRenderTarget(null);scene.background=bg;scene.fog=fg}
 R.render(scene,cam);if(!S.noLoop)requestAnimationFrame(frame)}
requestAnimationFrame(frame);
/* ---------- UI ---------- */
const $=id=>document.getElementById(id);
{const box=$('styles');box.innerHTML='<button class="bt sty">👀 Compare all</button>'+STY.map(s=>'<button class="bt sty">'+s.name+'</button>').join('');document.querySelectorAll('.sty').forEach((b,j)=>b.onclick=()=>setSel(j-1))}
const setSel=i=>{S.sel=i;document.querySelectorAll('.sty').forEach((b,j)=>b.classList.toggle('on',j-1===i));$('stdesc').textContent=i<0?'All styles side by side: every button plays on all of them.':STY[i].name+': '+STY[i].desc+'. Move with WASD / stick.';S.yaw=i<0?-.15:S.yaw};
setSel(-1);
for(const [id,m] of [['bA','atk'],['bSpin','spin'],['bRoll','roll'],['bJump','jump']])$(id).onclick=()=>press(m);
$('bSlow').onclick=()=>{S.slow=S.slow===1?.25:1;$('bSlow').classList.toggle('on',S.slow!==1)};
let drag=null;cv.addEventListener('pointerdown',e=>{drag={x:e.clientX,y:e.clientY};cv.setPointerCapture(e.pointerId)});cv.addEventListener('pointermove',e=>{if(!drag)return;S.yaw-=(e.clientX-drag.x)*.008;S.pitch=Math.max(.05,Math.min(1.2,S.pitch+(e.clientY-drag.y)*.005));drag={x:e.clientX,y:e.clientY}});cv.addEventListener('pointerup',()=>drag=null);
cv.addEventListener('wheel',e=>{S.dist=Math.max(3,Math.min(16,S.dist+e.deltaY*.006))},{passive:true});
const js=$('js'),kn=$('kn');let jid=null;const jm=e=>{const r=js.getBoundingClientRect();let dx=(e.clientX-r.left-r.width/2)/(r.width/2),dy=(e.clientY-r.top-r.height/2)/(r.height/2);const l=Math.hypot(dx,dy);if(l>1){dx/=l;dy/=l}stick=[dx,-dy];kn.style.transform=`translate(${dx*34}px,${dy*34}px)`};
js.addEventListener('pointerdown',e=>{jid=e.pointerId;js.setPointerCapture(jid);jm(e);e.stopPropagation()});js.addEventListener('pointermove',e=>{if(e.pointerId===jid)jm(e)});const je=e=>{if(e.pointerId===jid){jid=null;stick=[0,0];kn.style.transform=''}};js.addEventListener('pointerup',je);js.addEventListener('pointercancel',je);
window.LAB={S,HEROES,ACT,start,press,setSel,step:(dt,n=1)=>{for(let k=0;k<n;k++){HEROES.forEach((h,i)=>stepHero(h,dt,i));updFx(dt)}},render:()=>{frame(performance.now())}};
