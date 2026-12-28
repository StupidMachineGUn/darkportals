/* Deaths: a slain monster's own model comes apart at its joints (slimes splat), with blood, bone or
   feather chunks and stains on the ground. With gore switched off it just crumples where it stood. */
import * as TH from 'three';
const G=13,CHUNKS=240,STAINS=90,LIFE=5.5;
export function makeDeaths(scene,dispose){const dying=[],ch=[],st=[],M=new TH.Matrix4(),Q=new TH.Quaternion(),E=new TH.Euler(),V=new TH.Vector3(),S=new TH.Vector3(),col=new TH.Color(),R=Math.random;
 const inst=(geo,mat,n)=>{const m=new TH.InstancedMesh(geo,mat,n);m.frustumCulled=false;M.makeScale(0,0,0);for(let i=0;i<n;i++){m.setMatrixAt(i,M);m.setColorAt(i,col.set(0xffffff))}m.visible=false;scene.add(m);return m};
 const CH=inst(new TH.DodecahedronGeometry(1,0),new TH.MeshLambertMaterial({color:0xffffff}),CHUNKS);
 const sg=new TH.CircleGeometry(1,11);{const p=sg.attributes.position;for(let i=1;i<p.count;i++){const k=.65+.55*((i*7)%5)/5;p.setXY(i,p.getX(i)*k,p.getY(i)*k)}}sg.rotateX(-Math.PI/2);
 const SN=inst(sg,new TH.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.62,depthWrite:false}),STAINS);
 let ci=0,si=0;
 const chunk=(x,y,z,vx,vy,vz,s,c)=>{const i=ci++%CHUNKS;ch[i]={x,y,z,vx,vy,vz,s,t:0,life:2.5+R()*2.5,rx:R()*6,rz:R()*6,rest:false};CH.setColorAt(i,col.set(c));CH.instanceColor.needsUpdate=true;CH.visible=true};
 const stain=(x,z,r,c)=>{const i=si++%STAINS;st[i]={x,z,r,t:0,y:.025+(i%9)*.0016};SN.setColorAt(i,col.set(c).multiplyScalar(.6));SN.instanceColor.needsUpdate=true;SN.visible=true};
 /* break the skeleton up: every joint becomes a loose piece turning about its own middle */
 function split(a,px,pz,gore){const space=a.hero?a.hero.space:a.space,root=a.hero?a.hero.B.root:a.root,skel=a.hero?a.hero.B.skel:a.skel,bones=skel.bones;
  space.updateWorldMatrix(true,true);const box=bones.map(()=>new TH.Box3());
  space.traverse(m=>{if(!m.isSkinnedMesh||m.skeleton!==skel)return;const p=m.geometry.attributes.position,ix=m.geometry.attributes.skinIndex;for(let i=0;i<p.count;i++)box[ix.getX(i)].expandByPoint(V.fromBufferAttribute(p,i))});
  const wp=space.getWorldPosition(new TH.Vector3()),sc=space.getWorldScale(new TH.Vector3()).x||1,iq=space.getWorldQuaternion(new TH.Quaternion()).invert(),mid=new TH.Box3().setFromPoints(bones.map(b=>b.getWorldPosition(new TH.Vector3()))).getCenter(new TH.Vector3());
  const parts=[];for(const b of bones)space.attach(b);
  bones.forEach((b,i)=>{if(box[i].isEmpty())return;const c=box[i].getCenter(new TH.Vector3()),h=box[i].getSize(new TH.Vector3()).multiply(b.scale).multiplyScalar(.5),r=Math.max(.03,(h.x+h.y+h.z-Math.max(h.x,h.y,h.z))/2);
   const at=c.clone().multiply(b.scale).applyQuaternion(b.quaternion).add(b.position);
   /* outward from the middle of the body and away from whoever struck, in the model's own frame */
   const w=at.clone().applyMatrix4(space.matrixWorld);let dx=w.x-mid.x,dz=w.z-mid.z,d=Math.hypot(dx,dz)||1;const ax=mid.x-px,az=mid.z-pz,ad=Math.hypot(ax,az)||1;
   const v=gore?new TH.Vector3(dx/d*(.6+R()*1.8)+ax/ad*(.8+R()*1.4),1.8+R()*3.2,dz/d*(.6+R()*1.8)+az/ad*(.8+R()*1.4)):new TH.Vector3((R()-.5)*.5,0,(R()-.5)*.5);
   parts.push({b,c,r,at,s:b.scale.clone(),q:b.quaternion.clone(),v:v.applyQuaternion(iq).divideScalar(sc),w:new TH.Vector3(R()-.5,R()-.5,R()-.5).multiplyScalar(gore?16:3),rest:false})});
  if(root&&!bones.includes(root))root.visible=false;
  return {a,parts,sc,floor:-wp.y/sc,t:0,splat:parts.length<3,mid}}
 function kill(a,e,o){const gore=o.gore!==false,cols=(o.gibc&&o.gibc[e.hen||e.chk>0||e.cx?'chicken':e.t])||['#a01818','#d03030'];
  const d=split(a,o.px,o.py,gore);if(a.bs){a.bs.center.copy(d.mid);a.bs.radius=9}dying.push(d);while(dying.length>10)dispose(dying.shift().a);
  if(!gore)return;const s=Math.min(2.6,d.sc*(e.sc||1)>1?d.sc:Math.max(.7,d.sc)),n=Math.round((o.q>0?20:9)*Math.min(1.8,s)),ax=e.x-o.px,az=e.y-o.py,ad=Math.hypot(ax,az)||1;
  for(let i=0;i<n;i++){const g=R()*6.283,v=.5+R()*2.6;chunk(e.x,.4+R()*.8*s,e.y,Math.cos(g)*v+ax/ad,1.5+R()*4,Math.sin(g)*v+az/ad,(.025+R()*.055)*Math.min(1.7,s),cols[i%3?0:1])}
  stain(e.x,e.y,.45*s,cols[0]);for(let i=0;i<4;i++)stain(e.x+(R()-.5)*1.6*s,e.y+(R()-.5)*1.6*s,(.09+R()*.14)*s,cols[0])}
 const spin=new TH.Quaternion(),off=new TH.Vector3();
 function step(dt){dt=Math.min(.05,dt||.016);
  for(let k=dying.length-1;k>=0;k--){const d=dying[k];d.t+=dt;if(d.t>LIFE){dispose(d.a);dying.splice(k,1);continue}
   const sink=Math.max(0,d.t-(LIFE-1.3))*.45/d.sc;
   for(const p of d.parts){if(d.splat){const f=Math.min(1,d.t*4);p.b.scale.set(p.s.x*(1+f*.7),p.s.y*(1-f*.86),p.s.z*(1+f*.7));p.at.y+=(d.floor+p.r*(1-f*.86)-p.at.y)*Math.min(1,dt*12)}
    else if(!p.rest){p.v.y-=G/d.sc*dt;p.at.addScaledVector(p.v,dt);const wl=p.w.length();if(wl>.01)p.q.premultiply(spin.setFromAxisAngle(off.copy(p.w).divideScalar(wl),wl*dt));
     const low=d.floor+p.r;if(p.at.y<=low){p.at.y=low;if(p.v.y<-1.6/d.sc){p.v.y*=-.32;p.v.x*=.55;p.v.z*=.55;p.w.multiplyScalar(.5)}else p.rest=true}}
    off.copy(p.c).multiply(p.b.scale).applyQuaternion(p.q);p.b.quaternion.copy(p.q);p.b.position.copy(p.at).sub(off);p.b.position.y-=sink}}
  let live=false;for(let i=0;i<ch.length;i++){const c=ch[i];if(!c)continue;c.t+=dt;if(c.t>c.life){M.makeScale(0,0,0);CH.setMatrixAt(i,M);ch[i]=null;continue}live=true;
   if(!c.rest){c.vy-=G*dt;c.x+=c.vx*dt;c.y+=c.vy*dt;c.z+=c.vz*dt;c.rx+=dt*9;c.rz+=dt*7;if(c.y<=c.s*.6){c.y=c.s*.6;c.rest=true;if(R()<.25)stain(c.x,c.z,c.s*1.8,'#'+col.fromArray(CH.instanceColor.array,i*3).getHexString())}}
   const s=c.s*Math.min(1,(c.life-c.t)*2);M.compose(V.set(c.x,c.y,c.z),Q.setFromEuler(E.set(c.rx,0,c.rz)),S.set(s,s,s));CH.setMatrixAt(i,M)}
  if(CH.visible){CH.instanceMatrix.needsUpdate=true;CH.visible=live}
  live=false;for(let i=0;i<st.length;i++){const s=st[i];if(!s)continue;s.t+=dt;if(s.t>14){M.makeScale(0,0,0);SN.setMatrixAt(i,M);st[i]=null;continue}live=true;const r=s.r*Math.min(1,.35+s.t*3)*Math.min(1,(14-s.t)/3);M.compose(V.set(s.x,s.y,s.z),Q.identity(),S.set(r,1,r));SN.setMatrixAt(i,M)}
  if(SN.visible){SN.instanceMatrix.needsUpdate=true;SN.visible=live}}
 return {kill,step,size:()=>dying.length}}
