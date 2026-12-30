/* Hand-painted monsters and animals. Human-shaped ones use the hero kit and its moves; the rest are built here.
   Every builder returns {root, pose(t,moving,enemy,windUp,strike)}; parts are merged per material, one bone per moving group. */
import * as TH from 'three';
import {KIT,add,J,pm,lo,basic,glowSprite,batchHero} from './painted_kit.js';
import {makeHero,disposeHero,stepGameHero,shades} from './hero3d.js';
import {makeDeaths} from './painted_death.js';
/* ---------- little helpers ---------- */
const P=(c,k,o)=>pm(shades('#'+new TH.Color(c).getHexString(),k==='fur'?.72:.42,k==='fur'?.16:.38),k||'skin',o);/* fur strokes need close shades or they turn to speckle */
const G=c=>basic(c);
const sph=(r,a=14,b=10)=>new TH.SphereGeometry(r,KIT.lite?Math.max(6,a>>1):a,KIT.lite?Math.max(4,b>>1):b);
function ball(p,r,m,x=0,y=0,z=0,sx=1,sy=1,sz=1){const q=add(p,sph(r),m,x,y,z);q.scale.set(sx,sy,sz);return q}
function cone(p,r,h,m,x=0,y=0,z=0,rx=0,ry=0,rz=0,seg=7){const q=add(p,new TH.ConeGeometry(r,h,seg),m,x,y,z);q.rotation.set(rx,ry,rz);return q}
/* a tapered limb from the joint along -y */
function limb(p,r0,r1,len,m,x=0,y=0,z=0){const q=add(p,new TH.CylinderGeometry(r0,r1,len,KIT.lite?6:10),m,x,y-len/2,z);ball(p,r0*1.02,m,x,y,z);ball(p,r1*1.02,m,x,y-len,z);return q}
/* rod between two points */
const _u=new TH.Vector3(0,1,0),_d=new TH.Vector3();
function rod(p,a,b,r0,r1,m){_d.set(b[0]-a[0],b[1]-a[1],b[2]-a[2]);const l=_d.length(),q=add(p,new TH.CylinderGeometry(r1,r0,l,6),m,(a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2);q.quaternion.setFromUnitVectors(_u,_d.normalize());return q}
const eyes=(p,c,x,y,z,r=.045)=>{for(const s of [-1,1]){ball(p,r*1.35,P('#181014'),s*x,y,z-.012,1,1,.7);ball(p,r,G(c),s*x,y,z+r*.45)}};
/* bat-like wing in the x-y plane, root at 0, reaching toward side s */
function wing(p,s,w,h,m,bone){const sh=new TH.Shape();sh.moveTo(0,0);sh.quadraticCurveTo(w*.45,h*.95,w,h*.55);sh.quadraticCurveTo(w*.8,h*.1,w*.78,-h*.45);sh.quadraticCurveTo(w*.62,-h*.05,w*.48,-h*.35);sh.quadraticCurveTo(w*.34,0,w*.2,-h*.25);sh.quadraticCurveTo(w*.1,-h*.02,0,-h*.12);
 const g=new TH.ShapeGeometry(sh,6),uv=g.attributes.uv;for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)/w,uv.getY(i)/h+.5);
 const q=add(p,g,m);q.scale.x=1;if(s<0){g.scale(-1,1,1);const ix=g.index.array;for(let i=0;i<ix.length;i+=3){const t=ix[i];ix[i]=ix[i+2];ix[i+2]=t}g.computeVertexNormals()}
 if(bone){rod(p,[0,0,0],[s*w*.45,h*.55,0],.035,.028,bone);rod(p,[s*w*.45,h*.55,0],[s*w,h*.55,0],.028,.012,bone)}return q}
const sn=Math.sin,abs=Math.abs;
/* ---------- four legs: wolves, bears, boars, farm animals, drakes ---------- */
const QUAD={wolf:{},fox:{tail:1.5,ear:1.5,snout:1.1,leg:.9},boar:{chunk:1.25,leg:.7,tusk:1,ear:.8,mane:1,tail:.4},bear:{chunk:1.45,leg:.85,round:1,snout:.75,tail:.2,head:1.2},panther:{chunk:.85,snout:.7,tail:1.6},hound:{spikes:1},
 cow:{chunk:1.35,leg:.95,horns:1,spots:1,snout:.9,head:1.1,tail:.9},sheep:{wool:1,leg:.75,snout:.7,tail:.25},pig:{chunk:1.25,leg:.55,pig:1,tail:.3,snout:.45},rabbit:{long:.7,leg:.5,rab:1,tail:.2,snout:.5,head:1.25},
 deer:{chunk:.8,leg:1.35,antler:1,neck:1.5,tail:.3},camel:{chunk:1.15,leg:1.45,neck:1.8,humps:1,tail:.5},drake:{chunk:1.1,leg:.9,dragon:1,neck:1.7,tail:2.2}};
function quad(o){const k=QUAD[o.k]||{},ch=k.chunk||1,lg=k.leg||1,f=P(o.c1,o.k==='sheep'?'skin':'fur'),d=P(o.c2||o.c1,'fur'),dk=P('#201418'),iv=P('#efe6cc'),root=new TH.Group();
 const hy=.3+.36*lg,body=J(root,0,hy,0),L=k.long||1,face=o.k==='sheep'?d:f;
 ball(body,.29*ch,f,0,.04,.28*L,1,1.05,1.1);ball(body,.26*ch,f,0,0,-.3*L,1,1,1.15);const belly=add(body,new TH.CylinderGeometry(.26*ch,.25*ch,.56*L,12),f,0,.01,0);belly.rotation.x=Math.PI/2;
 ball(body,.2*ch,d,0,-.09,.05,.9,.7,1.9*L);
 if(k.wool)for(let i=0;i<22;i++){const a=i*2.399,u=(i/21)*2-1;ball(body,.17,P(o.c1,'fur'),Math.cos(a)*.24,.08+Math.sin(a)*.2,u*.36,1,1,1)}
 if(k.spots)for(const [x,y,z,r] of [[.25,.12,.2,.14],[-.24,.14,-.22,.17],[.12,.26,-.28,.12]])ball(body,r,dk,x*ch,y*ch,z,.7,.7,1.2);
 if(k.humps)for(const z of [.2,-.24])ball(body,.2,f,0,.3,z,.9,1.1,1);
 if(k.mane||k.spikes||k.dragon)for(let i=0;i<6;i++)cone(body,.055,k.dragon?.24:.18,k.spikes?G(o.eye||0xff6020):k.dragon?P(o.c2,'metal'):d,0,.3*ch-abs(i-2)*.012,.42-i*.17,-.45);
 /* neck and head */
 const nk=(k.neck||1),neck=J(body,0,.12,.46*L),hz=.14*nk,hh=.2*nk;if(nk>1.2)rod(neck,[0,-.04,-.04],[0,hh,hz],.16*ch,.1,f);else ball(neck,.19*ch,f,0,.08,.03,1,1,1.1);
 const head=J(neck,0,hh,hz),hs=(k.head||1);head.scale.setScalar(hs);ball(head,.19,face,0,.02,.06,1.05,.95,1.05);
 const sl=.22*(k.snout||1);ball(head,.11,face,0,-.04,.19+sl*.35,.95,.72,1+sl*2.2);ball(head,.045,dk,0,.0,.22+sl*1.05,1.2,.8,.8);
 const jaw=J(head,0,-.09,.12);ball(jaw,.09,d,0,-.02,.08+sl*.3,.85,.45,1+sl*2);for(const s of [-1,1])cone(jaw,.016,.07,iv,s*.045,.035,.12+sl*.8);
 eyes(head,o.eye||0xffd040,.1,.07,.21,.028);
 for(const s of [-1,1]){if(k.rab){ball(head,.06,f,s*.08,.32,0,.8,3.6,.6);ball(head,.035,P('#e8a0a8'),s*.08,.32,.035,.6,4,.4)}else if(k.round)ball(head,.07,d,s*.14,.19,0,1,1,.6);else cone(head,.065*(k.ear||1),.17*(k.ear||1),d,s*.12,.2,0,0,0,-s*.35,5);
  if(k.tusk)cone(head,.028,.16,iv,s*.09,-.07,.3,.5,0,-s*.5);if(k.horns)cone(head,.04,.22,iv,s*.19,.18,.02,0,0,-s*1.0);
  if(k.antler){const a=[s*.08,.15,0],b=[s*.24,.42,-.04];rod(head,a,b,.028,.018,iv);rod(head,[s*.16,.29,-.02],[s*.14,.45,.1],.018,.008,iv);rod(head,b,[s*.34,.55,0],.018,.008,iv);rod(head,b,[s*.2,.6,-.08],.018,.008,iv)}
  if(k.dragon)cone(head,.045,.3,iv,s*.11,.2,-.08,-.9,0,-s*.3)}
 if(k.pig)ball(head,.08,P('#e8909a'),0,-.03,.3,1,.85,.5);
 /* tail */
 const tail=J(body,0,.08,-.52*L),tl=.34*(k.tail||1);if(k.rab||k.wool)ball(tail,.11,P('#f4f0e8','fur'),0,0,-.02);else{rod(tail,[0,0,0],[0,.08*(k.tail>1?0:1),-tl],.07*ch,.025,d);if(o.k==='fox'||o.k==='wolf')ball(tail,.11,o.k==='fox'?P('#f4ece0','fur'):d,0,.05,-tl*.85,.9,.9,1.6);if(k.dragon)cone(tail,.09,.2,d,0,0,-tl-.05,-1.57)}
 /* legs: front pair, back pair */
 const legs=[];for(const [x,z] of [[-1,.34],[1,.34],[-1,-.36],[1,-.36]]){const th=J(body,x*.19*ch,-.05,z*L),up=hy*.47,kn=J(th,0,-up,0);limb(th,.1*ch,.065*ch,up,f);limb(kn,.065*ch,.05,hy-up-.1,o.k==='sheep'?d:f);ball(kn,.075,k.horns||k.antler||k.humps||k.pig?dk:d,0,-(hy-up-.09),.03,1,.65,1.25);legs.push({th,kn,front:z>0,ph:(x>0?0:Math.PI)+(z>0?0:Math.PI*.6)})}
 let wings=null;if(k.dragon){const wm=P(o.c2,'leather',{side:TH.DoubleSide}),bn=P(o.c1,'skin');wings=[-1,1].map(s=>{const w=J(body,s*.2,.24,.12);w.rotation.order='YZX';wing(w,s,1.25,.75,wm,bn);return w})}
 return {root,pose:(t,mv,e,w,s)=>{const sp=mv?11:0;for(const l of legs){const a=sn(t*sp+l.ph);l.th.rotation.x=(mv?a*.6:0)+(l.front?-s*.9+w*.25:s*.5-w*.35);l.kn.rotation.x=mv?Math.max(0,-Math.cos(t*sp+l.ph))*.8:(l.front?s*.5:w*.5)}
  body.position.y=hy+(mv?abs(sn(t*sp))*.05:sn(t*2)*.008)-w*.09+s*.06;body.rotation.x=w*.12-s*.14+(mv?sn(t*sp*2)*.03:0);
  neck.rotation.x=w*.55-s*.45+sn(t*1.7)*.04;head.rotation.x=-w*.35+s*.15;head.rotation.y=mv||w||s?0:sn(t*.7)*.3;jaw.rotation.x=w*.5+(s>.4?.1:s*1.4)+(mv?.08:0);
  tail.rotation.y=sn(t*(mv?9:2.5))*.35;tail.rotation.x=-w*.3;if(wings)for(let i=0;i<2;i++){const sg=i?1:-1;wings[i].rotation.z=sg*(sn(t*(mv?7:2.2))*.3+.25+w*.6-s*.7);wings[i].rotation.y=sg*.45}}}}
/* ---------- slimes ---------- */
export function blob(o){const root=new TH.Group(),sc=1,m=P(o.c1,'skin',{transparent:true,self:.36});m.opacity=.84;m.depthWrite=true;const b=J(root);
 const R=[[0,.02],[.01,.5],[.09,.66],[.24,.68],[.42,.6],[.6,.45],[.74,.28],[.82,.12],[.85,.005]];add(b,lo(R.map(r=>[r[0],r[1],r[1]]),2,KIT.lite?14:24),m);
 ball(b,.17,P(o.c1,'skin',{self:.55}),0,.26,-.08);for(const s of [-1,1]){ball(b,.085,G(0xffffff),s*.19,.46,.53,1,1.15,.7);ball(b,.045,G(0x181018),s*.18,.45,.59,1,1.2,.7)}
 const mouth=ball(b,.09,P('#40101c'),0,.27,.62,1.3,.45,.5);ball(b,.07,G(0xffffff),-.26,.62,.33,1,.6,.5);
 if(o.crown){const gd=P('#f0c030','metal');add(b,new TH.CylinderGeometry(.24,.22,.12,10),gd,0,.86,0);for(let i=0;i<5;i++){const a=i*1.2566;cone(b,.055,.18,gd,sn(a)*.2,.98,Math.cos(a)*.2)}ball(b,.05,G(0xff3060),0,.86,.24)}
 return {root,pose:(t,mv,e,w,s)=>{const k=abs(sn(t*(mv?5:2.2))),a=mv?1:.3;const sy=1+(k-.5)*.3*a-w*.35+s*.35;b.scale.set(1/Math.sqrt(sy),sy,1/Math.sqrt(sy)+s*.25);b.position.y=mv?k*.3:s*.2;b.position.z=s*.25;mouth.scale.y=.45+w*.6+s*1.1}}}
/* ---------- bats ---------- */
function bat(o){const root=new TH.Group(),f=P(o.c1,'fur'),wm=P(o.c2,'leather',{side:TH.DoubleSide}),b=J(root);
 ball(b,.22,f,0,0,0,1,1.05,1);const hd=J(b,0,.14,.1);ball(hd,.15,f);for(const s of [-1,1]){cone(hd,.07,.24,f,s*.11,.18,0,0,0,-s*.4,4);cone(hd,.016,.08,P('#efe6cc'),s*.045,-.08,.13,Math.PI)}eyes(hd,0xff3830,.065,.03,.13,.028);
 const ws=[-1,1].map(s=>{const w=J(b,s*.14,.04,0);wing(w,s,.8,.45,wm,f);return w});for(const s of [-1,1])limb(b,.025,.015,.14,f,s*.08,-.18,0);
 return {root,pose:(t,mv,e,w,s)=>{const a=sn(t*(w?26:18))*.75;ws[0].rotation.z=-a;ws[1].rotation.z=a;ws[0].rotation.y=-s*.7;ws[1].rotation.y=s*.7;b.position.set(0,sn(t*18)*.05+w*.3-s*.55,s*.45-w*.15);b.rotation.x=s*.6-w*.4}}}
/* ---------- golems and treants ---------- */
function golem(o){const root=new TH.Group(),st=P(o.c1,o.leaf?'wood':'cloth'),dk=P(new TH.Color(o.c1).multiplyScalar(.6),o.leaf?'wood':'cloth'),mo=P('#4a7a3a','fur'),gl=G(o.eye||0xff9a30);
 const rock=(p,r,x,y,z,m=st,sx=1,sy=1,sz=1)=>{const q=add(p,new TH.DodecahedronGeometry(r,o.leaf?1:0),m,x,y,z);q.scale.set(sx,sy,sz);q.rotation.set(x*3+y,y*2,z*4+x);return q};
 const hips=J(root,0,.8,0);rock(hips,.26,0,0,0,dk,1.3,.9,1);const tor=J(hips,0,.15,0);rock(tor,.5,0,.42,0,st,1.15,1,.85);rock(tor,.24,-.2,.2,.14,dk);rock(tor,.2,.24,.62,-.12,mo,1.2,.6,1);
 ball(tor,.09,gl,0,.42,.45,1,1.3,.4);for(const [x,y] of [[-.14,.3],[.15,.56],[.1,.24]])add(tor,new TH.BoxGeometry(.14,.025,.02),gl,x,y,.43).rotation.z=x*5;
 const hd=J(tor,0,.9,.14);rock(hd,.22,0,.04,0,st,1.1,.95,1);rock(hd,.13,0,.13,.1,dk,1.6,.6,1);eyes(hd,o.eye||0xff9a30,.085,.03,.2,.035);
 if(o.leaf){const lf=P(o.leaf,'fur');for(const [x,y,z,r] of [[0,.5,-.05,.42],[.36,.32,0,.28],[-.34,.36,-.05,.3],[.08,.72,-.1,.26]])ball(hd,r,lf,x,y,z,1,.8,1);for(const s of [-1,1])rod(hd,[s*.1,.1,0],[s*.45,.5,.05],.06,.025,dk)}
 const arms=[-1,1].map(s=>{const a=J(tor,s*.66,.66,0);rock(a,.27,0,.04,0,st,1.1,1,1);limb(a,.13,.11,.42,dk);const el=J(a,0,-.46,0);rock(el,.21,0,-.18,0,st,1,1.4,1);rock(el,.22,0,-.48,.03,st);return {a,el,s}});
 const legs=[-1,1].map(s=>{const l=J(hips,s*.27,-.1,0);limb(l,.14,.13,.4,dk);rock(l,.2,0,-.5,0,st,1,1.2,1);rock(l,.18,0,-.68,.09,dk,1.2,.6,1.4);return l});
 return {root,pose:(t,mv,e,w,s)=>{const a=mv?sn(t*4)*.45:0;legs[0].rotation.x=a;legs[1].rotation.x=-a;hips.position.y=.8+(mv?abs(sn(t*4))*.06:sn(t*1.4)*.012)-s*.1;
  tor.rotation.x=-w*.25+s*.45;tor.rotation.y=mv?sn(t*4)*.12:0;for(const m of arms){m.a.rotation.x=(mv?-a*m.s*.9:sn(t*1.4+m.s)*.05)-w*2.7-s*1.25;m.a.rotation.z=m.s*(.12-w*.1);m.el.rotation.x=-w*.5-.15}hd.rotation.x=w*.15-s*.2}}}
/* ---------- ghosts, wraiths, wisps ---------- */
function ghost(o){const root=new TH.Group(),m=P(o.c1,'cloth',{transparent:true,self:.6,side:TH.DoubleSide});m.opacity=.72;m.depthWrite=true;const b=J(root,0,.2,0);
 const R=[];const N=11;for(let i=0;i<N;i++){const t=i/(N-1),r=i===0?.34:.46-t*.3+(i<3?(i%2)*.06:0);R.push([.05+t*1.25,r,r*.8])}const skirt=J(b);add(skirt,lo(R,2,KIT.lite?12:20),m);
 for(let i=0;i<7;i++){const a=i*.898;cone(skirt,.09,.38,m,sn(a)*.32,-.08,Math.cos(a)*.26,Math.PI)}
 const hd=J(b,0,1.42,.05);ball(hd,.27,m,0,0,0,1,1.08,1);ball(hd,.3,m,0,.06,-.09,1.05,1.1,.9);ball(hd,.2,P('#141020'),0,-.02,.13,1,1.1,.7);eyes(hd,o.eye||0xffe060,.08,.01,.25,.04);
 const arms=[-1,1].map(s=>{const a=J(b,s*.3,1.16,0);limb(a,.12,.07,.36,m);const el=J(a,0,-.36,0);limb(el,.08,.05,.3,m);for(let i=-1;i<=1;i++)cone(el,.02,.18,P('#d8e0e8'),i*.04,-.4,.02,Math.PI);return {a,el,s}});
 return {root,pose:(t,mv,e,w,s)=>{b.position.y=.3+sn(t*2.3)*.14+w*.15;b.rotation.x=(mv?.22:0)-w*.3+s*.4;skirt.rotation.y=sn(t*2.7)*.25;skirt.scale.x=1+sn(t*5)*.05;
  for(const m2 of arms){m2.a.rotation.x=-.55+sn(t*3+m2.s)*.2-w*1.9-s*.9;m2.a.rotation.z=m2.s*(.35+w*.5-s*.3);m2.el.rotation.x=-.5+w*.3+s*.4}hd.rotation.x=-w*.15}}}
function wisp(o){const root=new TH.Group(),c=o.c1,b=J(root,0,.9,0),m=P(c,'skin',{transparent:true,self:.8});m.opacity=.55;m.depthWrite=false;ball(b,.2,G(0xf0ffff));ball(b,.32,m);eyes(b,0x103040,.08,.03,.3,.035);
 const orb=[0,1,2,3].map(i=>{const q=J(b);ball(q,.07,G(c),.45,0,0);cone(q,.05,.2,G(c),.45,0,-.12,-1.57);return q});if(!KIT.lite){const sp=glowSprite(c,1.5);b.add(sp)}
 return {root,pose:(t,mv,e,w,s)=>{b.position.set(0,.9+sn(t*3)*.15+w*.2,s*.6);b.scale.setScalar(1+w*.35-s*.15);orb.forEach((q,i)=>{q.rotation.set(sn(t+i)*.5,t*(2.5+w*8)+i*1.57,0)})}}}
/* ---------- spiders and scorpions ---------- */
function spider(o){const root=new TH.Group(),f=P(o.c1,'fur'),d=P(o.c2,'skin'),b=J(root,0,.44,0),sc=o.sting;
 if(!sc){const ab=J(b,0,.06,-.18);ball(ab,.36,f,0,.04,-.18,1,.92,1.2);for(let i=0;i<3;i++)ball(ab,.09,P('#a03028'),0,.34-i*.03,-.04-i*.17,1.2,.5,.8)}else for(let i=0;i<3;i++)ball(b,.27-i*.035,f,0,0,-.1-i*.24,1.2,.65,1);
 ball(b,.22,d,0,0,.14,1,.85,1.05);eyes(b,0xff2830,.06,.08,.33,.035);eyes(b,0xff2830,.13,.12,.27,.022);
 const fang=[-1,1].map(s=>{const k=J(b,s*.08,-.06,.3);cone(k,.035,.18,P('#e8dcc0'),0,-.07,.03,Math.PI+.4);return {k,s}});
 const legs=[];for(let i=0;i<8;i++){const s=i%2?1:-1,k=i>>1,l=J(b,s*.16,0,.18-k*.12);l.rotation.order='YZX';const ang=(k-1.4)*.5,knee=[s*.36,.26,0];rod(l,[0,0,0],knee,.045,.035,d);ball(l,.042,f,...knee);rod(l,knee,[s*.66,-.42,0],.033,.012,d);legs.push({l,s,k,ang})}
 let tail=null,claws=null;if(sc){tail=[];let p=J(b,0,.08,-.62);for(let i=0;i<5;i++){ball(p,.12-i*.012,f,0,.07,-.04);tail.push(p);p=J(p,0,.15,-.08)}ball(p,.1,d,0,.04,0);cone(p,.045,.22,P('#e0a030','metal'),0,.06,.14,1.9);
  claws=[-1,1].map(s=>{const c=J(b,s*.2,0,.28);rod(c,[0,0,0],[s*.2,.05,.24],.06,.05,d);ball(c,.13,f,s*.2,.05,.32,.8,.7,1.2);cone(c,.055,.26,f,s*.14,.05,.54,1.57,0,s*.2);cone(c,.045,.22,d,s*.28,.05,.52,1.57,0,-s*.25);return {c,s}})}
 return {root,pose:(t,mv,e,w,s)=>{for(const g of legs){const a=mv?sn(t*15+g.k*1.9+(g.s>0?Math.PI:0)):0,front=g.k===0&&!sc;g.l.rotation.y=g.s*g.ang+a*.25;g.l.rotation.z=g.s*(Math.max(0,a)*.25+(front?w*.9+s*.2:0))}
  b.position.y=.44+sn(t*2)*.01-w*.05;b.position.z=s*.28;b.rotation.x=sc?w*.1:-w*.35+s*.25;for(const k of fang)k.k.rotation.z=k.s*(w*.6+sn(t*6)*.08);
  if(tail)tail.forEach((p,i)=>{p.rotation.x=(i?.34:-.1)-w*.16+s*.42+sn(t*2+i*.6)*.03});if(claws)for(const c of claws){c.c.rotation.y=c.s*(w*.6-s*.45);c.c.rotation.x=-w*.4}}}}
/* ---------- beetles, ants, centipedes ---------- */
function insect(o){const root=new TH.Group(),f=P(o.c1,'metal'),d=P(o.c2,'leather');
 if(o.seg){const segs=[];for(let i=0;i<o.seg;i++){const s=J(root,0,.22,.3-i*.27);ball(s,.19-i*.008,i?f:d,0,0,0,1.1,.85,1);for(const x of [-1,1]){rod(s,[x*.14,0,0],[x*.34,.04,0],.028,.022,d);rod(s,[x*.34,.04,0],[x*.44,-.2,0],.022,.008,d)}segs.push(s)}
  const h=segs[0];eyes(h,0xffc030,.08,.07,.16,.032);const jaws=[-1,1].map(x=>{const j=J(h,x*.08,-.03,.14);cone(j,.04,.24,P('#e8dcc0'),x*.02,0,.1,1.57,0,x*.3);rod(j,[0,.1,0],[x*.18,.38,.2],.016,.006,d);return {j,x}});
  return {root,pose:(t,mv,e,w,s)=>{segs.forEach((g,i)=>{g.position.x=sn(t*(mv?9:3)-i*.7)*.1;const up=i<3?(3-i)/3:0;g.position.y=.22+w*up*.5-s*up*.05;g.position.z=.3-i*.27+s*up*.35-w*up*.1});for(const k of jaws)k.j.rotation.y=k.x*(w*.6-s*.4)}}}
 const ant=o.ant,b=J(root,0,.3,0);if(ant){ball(b,.24,f,0,.04,-.34,1,.9,1.25);ball(b,.14,d,0,0,0,1,.9,1.2)}else{ball(b,.4,f,0,.06,-.12,1,.72,1.2);add(b,new TH.BoxGeometry(.02,.03,.82),d,0,.35,-.12);for(const x of [-1,1])ball(b,.07,G(ant?0:0xa0f0c0),x*.2,.3,.05,1,.3,1.6)}
 const h=J(b,0,0,ant?.24:.4);ball(h,.17,ant?f:d,0,0,.04);eyes(h,ant?0x181010:0xffc030,.09,.06,.17,.035);const jaws=[-1,1].map(x=>{const j=J(h,x*.07,-.05,.16);cone(j,.04,.26,d,0,0,.11,1.57,0,x*.35);rod(j,[0,.1,-.04],[x*.16,.36,.14],.014,.006,d);return {j,x}});if(!ant)cone(h,.07,.34,d,0,.2,.16,.7);
 const legs=[];for(let i=0;i<6;i++){const s=i%2?1:-1,k=i>>1,l=J(b,s*.18,-.02,.16-k*.2);rod(l,[0,0,0],[s*.28,.12,(1-k)*.08],.035,.028,d);rod(l,[s*.28,.12,(1-k)*.08],[s*.46,-.28,(1-k)*.16],.028,.01,d);legs.push({l,s,k})}
 return {root,pose:(t,mv,e,w,s)=>{for(const g of legs)g.l.rotation.y=mv?sn(t*15+g.k*2.1+(g.s>0?Math.PI:0))*.4:0;b.rotation.x=-w*.4+s*.3;b.position.z=s*.3;h.rotation.x=w*.2-s*.2;for(const k of jaws)k.j.rotation.y=k.x*(w*.7-s*.35+sn(t*5)*.06)}}}
/* ---------- birds ---------- */
export function bird(o){const root=new TH.Group(),f=P(o.c1,'fur'),d=P(o.c2,'fur'),yk=P(o.beak||'#e8a828','leather'),b=J(root,0,.45,0),gl=o.tail&&o.fly;
 ball(b,.27,f,0,0,0,.95,.92,1.25);ball(b,.18,d,0,.06,-.16,1,.7,1.2);const nk=J(b,0,.16,.2);ball(nk,.13,f,0,.07,.04,.9,1.3,.9);const h=J(nk,0,.22,.1);ball(h,.15,f);
 cone(h,.065,.22,yk,0,-.02,.2,1.57,0,0,5);const jaw=J(h,0,-.06,.1);cone(jaw,.035,.13,yk,0,-.01,.07,1.57,0,0,4);eyes(h,o.eye||0x101010,.075,.04,.12,.028);
 if(o.comb){const r=P('#d02828');for(let i=0;i<3;i++)ball(h,.055,r,0,.16-i*.012,.07-i*.07,.6,1.1,1);ball(h,.04,r,0,-.13,.1,.7,1.4,.7)}
 if(o.fly&&!gl)ball(nk,.14,P('#e0d0b0','fur'),0,-.02,0,1.2,.5,1.2);
 const tm=o.tail?P(o.tail,'fur',{self:gl?.8:.3}):d;for(let i=-2;i<=2;i++){const l=(o.tail?.8:.4)-abs(i)*.08;cone(b,.07,l,i&1?f:tm,i*.08,.08+(o.comb?.14:0),-.3-l*.35,-1.9+(o.comb?.7:0),i*.2,0,4)}
 const ws=[-1,1].map(s=>{const w=J(b,s*.22,.1,0);if(o.fly){const wm=J(w);wm.rotation.x=-1.35;wing(wm,s,.95,.55,P(o.c2,'fur',{side:TH.DoubleSide}),f)}else ball(w,.17,d,s*.05,-.06,-.04,.35,.85,1.25);return w});
 const legs=o.fly?null:[-1,1].map(s=>{const l=J(b,s*.11,-.18,0);limb(l,.03,.025,.24,yk);for(const a of [-.5,0,.5])rod(l,[0,-.25,0],[sn(a)*.12,-.27,Math.cos(a)*.12],.018,.01,yk);return l});
 if(o.fly)for(const s of [-1,1]){limb(b,.035,.025,.18,yk,s*.1,-.2,.02);for(const a of [-.4,.4])cone(b,.02,.1,P('#302820'),s*.1+a*.05,-.42,.07,2.4)}
 if(gl&&!KIT.lite){const sp=glowSprite(o.tail,1.6);b.add(sp)}
 return {root,pose:(t,mv,e,w,s)=>{if(o.fly){const a=sn(t*(w?18:9))*.65;ws[0].rotation.z=-a;ws[1].rotation.z=a;b.position.set(0,.45+sn(t*9)*.07+w*.35-s*.45,s*.4);b.rotation.x=s*.5-w*.3}
  else{legs.forEach((l,i)=>l.rotation.x=mv?sn(t*13+i*3.14)*.8:0);const a=mv?abs(sn(t*16))*.4:0;ws[0].rotation.z=-a-w*1.3-s*.6;ws[1].rotation.z=a+w*1.3+s*.6;b.position.set(0,.45+w*.12,s*.25)}
  nk.rotation.x=(mv||o.fly?0:Math.max(0,sn(t*1.3))**8*1.3)-w*.5+s*.9;jaw.rotation.x=w*.5+s*.3}}}
/* ---------- snapping plants ---------- */
function trap(o){const root=new TH.Group(),gr=P('#3a7a30','leather'),lf=P('#4a9a3a','fur',{side:TH.DoubleSide}),jm=P('#c02a3a','skin',{side:TH.DoubleSide}),iv=P('#f0ecd0');
 for(let i=0;i<5;i++){const a=i*1.2566,l=J(root,0,.08,0);l.rotation.y=a;ball(l,.3,lf,0,.02,.38,.5,.12,1.3)}
 const st=J(root);rod(st,[0,0,0],[0,.45,-.14],.11,.08,gr);const up=J(st,0,.45,-.14);rod(up,[0,0,0],[0,.5,.14],.08,.065,gr);const hd=J(up,0,.52,.16);
 const jaws=[-1,1].map(s=>{const j=J(hd,0,0,-.18),m=add(j,new TH.SphereGeometry(.38,14,8,0,Math.PI*2,0,Math.PI/2),jm,0,0,.26);if(s<0)m.rotation.x=Math.PI;ball(j,.3,P('#e05060'),0,s*.02,.24,1,.12,1);for(let i=0;i<7;i++){const a=(i-3)*.42;cone(j,.035,.16,iv,sn(a)*.35,-s*.05,.26+Math.cos(a)*.35,s>0?Math.PI:0,0,0,4)}return {j,s}});
 return {root,pose:(t,mv,e,w,s)=>{const op=.3+abs(sn(t*2))*.2+w*.7-s*.45;for(const k of jaws)k.j.rotation.x=-k.s*Math.max(.04,op);st.rotation.x=sn(t*1.3)*.07-w*.35+s*.65;up.rotation.x=-w*.3+s*.55;hd.rotation.y=w||s?0:sn(t*1.1)*.35}}}
/* ---------- mushroom folk ---------- */
function shroom(o){const root=new TH.Group(),stem=P('#e8dcc0'),cap=P(o.c1,'skin'),b=J(root,0,.34,0);
 add(b,lo([[-.04,.22,.2],[.08,.29,.26],[.3,.24,.22],[.52,.2,.19],[.6,.24,.22]],2,16),stem);eyes(b,0x201018,.09,.34,.22,.04);const mouth=ball(b,.06,P('#601820'),0,.2,.25,1.3,.5,.5);
 const cp=J(b,0,.58,0);add(cp,lo([[0,.5,.5],[.06,.6,.6],[.18,.56,.56],[.34,.4,.4],[.44,.2,.2],[.48,.005,.005]],2,22),cap);ball(cp,.45,P('#c8b898'),0,.03,0,1,.12,1);
 for(const [a,y,r] of [[0,.3,.1],[1.7,.22,.08],[3.3,.34,.09],[4.7,.2,.07],[.8,.42,.06]])ball(cp,r,P('#fff4e0'),sn(a)*(.62-y*.8),y+.02,Math.cos(a)*(.62-y*.8),1,.55,1);
 const arms=[-1,1].map(s=>{const a=J(b,s*.24,.3,0);limb(a,.07,.055,.3,stem);return {a,s}}),legs=[-1,1].map(s=>{const l=J(b,s*.13,0,0);limb(l,.09,.08,.26,stem);ball(l,.1,stem,0,-.29,.05,1,.6,1.3);return l});
 return {root,pose:(t,mv,e,w,s)=>{const a=mv?sn(t*8):0;legs[0].rotation.x=a*.6;legs[1].rotation.x=-a*.6;b.rotation.z=mv?a*.1:sn(t*1.5)*.03;b.rotation.x=-w*.3+s*.7;for(const m of arms){m.a.rotation.z=m.s*(.5+w*1.6);m.a.rotation.x=-s*1.4+(mv?a*m.s*.4:0)}cp.scale.set(1+w*.12,1-w*.15+sn(t*2)*.02,1+w*.12);mouth.scale.y=.5+w+s}}}
const FAM={q:quad,b:blob,bat,g:golem,gh:ghost,wi:wisp,sp:spider,in:insect,bd:bird,vt:trap,mu:shroom};
/* ---------- the table: family, options ---------- */
const q=(k,c1,c2,s,x)=>['q',Object.assign({k,c1,c2,s},x)],f1=(f,o)=>[f,o];
const h=(skin,cloth,o)=>['h',Object.assign({skin,cloth},o)];
export const MOB={
 slime:f1('b',{c1:'#57c05a'}),fire_slime:f1('b',{c1:'#e8643a'}),ice_slime:f1('b',{c1:'#7ad0f0'}),toxic_slime:f1('b',{c1:'#9ae83a'}),shadow_slime:f1('b',{c1:'#5a4a86'}),gold_slime:f1('b',{c1:'#e6c040'}),crystal_slime:f1('b',{c1:'#c07ae8'}),jelly_king:f1('b',{c1:'#ff7ac8',s:2.4,crown:1}),
 wolf:q('wolf','#70747e','#40424a',1),snow_wolf:q('wolf','#e4e8ee','#a8b0c0',1),dire_wolf:q('wolf','#44444e','#24242c',1.3,{eye:0xff4040}),lava_hound:q('hound','#7a3a2a','#3a1a14',1.2,{eye:0xff6a20}),hyena:q('wolf','#b89050','#5a4020',1),boar:q('boar','#7a5444','#3a2418',.95),bear:q('bear','#6a442a','#40281a',1.3),polar_bear:q('bear','#eef0f4','#c0c8d4',1.3,{eye:0x202020}),panther:q('panther','#30303a','#18181e',1.05,{eye:0x80ff60}),fox:q('fox','#dc7c34','#8a4418',.75),
 cow:q('cow','#f0ece0','#4a3a30',1.1,{eye:0x202020}),sheep:q('sheep','#f2eee2','#4a3a30',.9,{eye:0x202020}),pig:q('pig','#eaa0a6','#c87880',.85,{eye:0x202020}),rabbit:q('rabbit','#b89c7c','#8a7858',.5,{eye:0x202020}),deer:q('deer','#a8703c','#70481e',1,{eye:0x202020}),camel:q('camel','#c8a064','#8a6a3a',1.1,{eye:0x202020}),
 wyrm:q('drake','#4a7a3a','#2a4422',2,{eye:0xff6020}),dragon:q('drake','#b03428','#541410',2.3,{eye:0xffd030}),
 goblin:h('#7fb03f','#6b4a2a',{s:.78,ears:1,bald:1,weapon:'axe',glow:'#ffd040'}),goblin_shaman:h('#5aa04a','#3a5a8a',{s:.78,ears:1,hood:1,robe:1,weapon:'staff',glow:'#60e0ff'}),
 skeleton:h('#e6e0cc','#b8b09a',{skull:1,weapon:'sword',blade:'iron'}),skeleton_archer:h('#e6e0cc','#6a5a3a',{skull:1,weapon:'bow'}),skeleton_knight:h('#e6e0cc','#6a6f7a',{skull:1,plate:'iron',helm:'open',weapon:'sword',s:1.12}),
 orc:h('#6a9a4a','#5a3a2a',{race:'orc',s:1.12,weapon:'axe',bald:1,pauld:'leather'}),orc_warlord:h('#5a8a40','#7a2a22',{race:'orc',s:1.45,plate:'iron',helm:'horned',weapon:'axe2',cape:'red'}),
 ogre:h('#b08860','#5a4a3a',{race:'orc',s:1.55,bulk:1.3,bald:1,weapon:'mace'}),troll:h('#6a9080','#4a4a3a',{race:'orc',s:1.55,bulk:1.2,ears:1,glow:'#ff8030'}),
 zombie:h('#8aaa70','#54546a',{glow:'#e0ffa0',torn:1}),ghoul:h('#9aaab0','#3a3a40',{bald:1,ears:1,glow:'#ff5050',claws:1}),mummy:h('#cfc4a0','#bfb28c',{wraps:1,bald:1,glow:'#50e0ff'}),
 bandit:h('#d9a47e','#6a2e2a',{hood:1,mask:1,weapon:'dagger'}),cultist:h('#caa080','#5a1e5a',{hood:1,robe:1,weapon:'staff',glow:'#d060ff'}),assassin:h('#caa080','#26262e',{hood:1,mask:1,weapon:'dagger',cape:'black'}),
 imp:h('#c8503a','#6a2a1a',{s:.68,ears:1,horns:1,bald:1,wings:'#7a2a1a',tail:1,glow:'#ffe040',claws:1}),wizard:h('#d9a47e','#3a3a8a',{robe:1,hat:'blue',beard:'#d8d8d8',weapon:'staff',s:1.15}),
 lich:h('#b0c0c8','#33244e',{skull:1,robe:1,crown:1,weapon:'staff',s:1.2,glow:'#60ff90',cape:'purple'}),
 lizardman:h('#4a9a68','#6a5a2a',{lizard:1,bald:1,tail:1,glow:'#ffd040',weapon:'spear',s:1.05}),
 demon:h('#b82e2a','#3a1a1a',{s:1.45,bulk:1.15,weapon:'sword',horns:1,wings:'#5a1a2a',tail:1,bald:1,glow:'#ffd020',pauld:'black'}),
 fire_giant:h('#d0682e','#4a2a1a',{race:'orc',s:2,bulk:1.25,weapon:'axe2',horns:1,beard:'#e04a10',glow:'#ffe060',pauld:'dgold'}),frost_giant:h('#a8d0e8','#4a5a7a',{race:'orc',s:2,bulk:1.25,weapon:'axe2',beard:'#eef6ff',glow:'#80e0ff',pauld:'steel'}),
 bat:f1('bat',{c1:'#4a3660',c2:'#342448'}),ice_bat:f1('bat',{c1:'#70a8c8',c2:'#487898'}),fire_bat:f1('bat',{c1:'#9a442c',c2:'#642616'}),
 golem:f1('g',{c1:'#7a7d84',s:1.15}),ice_golem:f1('g',{c1:'#9ad0e8',eye:0x40a0ff,s:1.15}),lava_golem:f1('g',{c1:'#54382c',eye:0xff5a10,s:1.25}),sand_golem:f1('g',{c1:'#c8aa70',s:1.15}),crystal_golem:f1('g',{c1:'#b070e0',eye:0xf0c0ff,s:1.15}),iron_golem:f1('g',{c1:'#8c929e',s:1.25}),treant:f1('g',{c1:'#6a4626',eye:0xa0ff40,s:1.55,leaf:'#3f8a38'}),
 wraith:f1('gh',{c1:'#6a5a9a',s:1.1,eye:0xff5070}),spirit:f1('gh',{c1:'#9ac8d8'}),ghost:f1('gh',{c1:'#c8d8e8',eye:0x60e0ff}),wisp:f1('wi',{c1:'#60d8ff'}),
 spider:f1('sp',{c1:'#32323a',c2:'#52302e',s:1}),cave_spider:f1('sp',{c1:'#4a4a34',c2:'#242420',s:.8}),scorpion:f1('sp',{c1:'#a8742e',c2:'#5e3c18',s:1,sting:1}),
 beetle:f1('in',{c1:'#2e6a50',c2:'#1a2a20'}),fire_ant:f1('in',{c1:'#c8441c',c2:'#5a1c10',ant:1}),centipede:f1('in',{c1:'#b4522c',c2:'#5a2a1a',seg:7}),
 harpy:f1('bd',{c1:'#a8826c',c2:'#6a4a3a',fly:1,s:1.15}),vulture:f1('bd',{c1:'#4a3c30',c2:'#2c2218',fly:1,s:1.2,beak:'#b8a890'}),phoenix:f1('bd',{c1:'#ff7a20',c2:'#ffa830',fly:1,s:1.6,tail:'#ff5a10',eye:0xffffff}),
 chicken:f1('bd',{c1:'#f2f0e6',c2:'#d8d4c4',s:.75}),rooster:f1('bd',{c1:'#b84a2a',c2:'#3a5a3a',s:.95,comb:1,tail:'#2a7a5a'}),
 venus_trap:f1('vt',{s:1.1}),mushroom_man:f1('mu',{c1:'#c83a30'}),
 frost_spider:f1('sp',{c1:'#a8d0e8',c2:'#4a7090',s:1.2}),thorn_horror:f1('g',{c1:'#4a5a28',eye:0xff4060,s:1.3,leaf:'#6a7a28'}),yeti:h('#e4eef6','#c8d8e8',{race:'orc',s:1.7,bulk:1.35,bald:1,claws:1,glow:'#60c0ff'}),
 ice_wyrm:q('drake','#8ac4e4','#3a6a9a',1.8,{eye:0x80f0ff}),lava_drake:q('drake','#c0441c','#4a1608',1.6,{eye:0xffd030}),shadow_drake:q('drake','#4a3466','#1c1030',1.6,{eye:0xd060ff})};
/* human-shaped monsters: a config for the hero kit */
const HEX=c=>shades(c,.45,.3);
function humanCfg(o){const sk=shades(o.skin,.6,.4),c=HEX(o.cloth),lizard=o.lizard;
 const k={race:o.race||'human',skin:'own',skinC:sk,hair:HEX('#2a1c14'),hstyle:o.bald||o.skull||o.hood||o.hat?'bald':'short',face:{f:0,brow:sk[1],iris:'#3a2414',glow:o.glow,angry:1},
  chest:[c,o.skull||o.wraps?'cloth':'leather'],pants:o.skull?[HEX(o.skin),'cloth']:['dleather','leather'],boots:o.skull?[HEX(o.skin),'cloth']:['dleather','leather'],trim:'leather',weapon:o.weapon||'none',
  moves:o.weapon==='staff'?'staff':o.weapon==='bow'?'bow':/axe2|spear/.test(o.weapon||'')?'two':'melee',wopt:{blade:o.blade||(o.weapon==='staff'?null:'iron'),glow:o.weapon==='staff'?new TH.Color(o.glow||'#ffb040').getHex():undefined,guard:'iron',gem:'red'}};
 if(o.zombie)k.arms=[sk,'skin'];if(o.robe)k.robe=[c,'cloth'];if(o.hood){k.helm='hood';k.helmC=HEX(o.cloth);if(o.mask)k.mask=HEX('#1c1c22')}
 if(o.plate)Object.assign(k,{plate:o.plate,tassets:o.plate,pauld:{c:o.plate,r:.23,layers:1},gaunt:o.plate,greaves:o.plate});if(o.pauld&&!k.pauld)k.pauld={c:o.pauld,k:o.pauld==='leather'?'leather':'metal',r:.21,spikes:o.pauld==='leather'?undefined:o.pauld,spikes2:3};
 if(o.helm){k.helm=o.helm;k.helmC='iron'}if(o.cape)k.cape=o.cape;if(o.beard)k.beard=HEX(o.beard);if(o.hat){k.hat='wizard';k.hatC=HEX(o.cloth)}
 for(const x of ['ears','horns','skull','wraps','tail','crown','claws','torn'])if(o[x])k[x]=1;if(o.wings)k.wings=HEX(o.wings);if(lizard)k.lizard=1;if(o.skull&&!o.robe){k.bones=1;k.eyeC=new TH.Color(o.glow||'#ff5a20').getHex()}return k}
/* elites are scorched, red-eyed, horned and spiked versions of their kind */
const char_=(c,to,k)=>{const a=parseInt(c.slice(1),16),b=parseInt(to.slice(1),16),q=n=>Math.round((a>>n&255)*(1-k)+(b>>n&255)*k);return '#'+(1<<24|q(16)<<16|q(8)<<8|q(0)).toString(16).slice(1)},HELL={shaman:['#06280e','#50ff70'],boss:['#4a0e02','#ff6a10'],elite:['#4c0206','#ff2020'],lord:['#220648','#e060ff']};
function hellish([fam,o],el){const [dk,ey]=HELL[el]||HELL.boss,q={...o},eye=new TH.Color(ey).getHex();
 if(fam==='h'){if(o.skull)q.skin=char_(o.skin,'#5a2018',.45);else q.skin=char_(o.skin,dk,.8);q.cloth=char_(o.cloth,'#140608',.7);q.glow=ey;q.horns=1;if(!o.hood&&!o.hat&&!o.helm)q.bald=1;if(!o.robe){q.pauld='black';if(!o.weapon)q.claws=1}if(el!=='elite'&&!o.wings)q.cape=el==='shaman'?'green':'black';q.elite=1}
 else{for(const k of ['c1','c2'])if(o[k])q[k]=char_(o[k],dk,.84);q.eye=eye;if(o.leaf)q.leaf=char_(o.leaf,dk,.6)}return [fam,q]}
/* where the health bar goes */
const TALL={q:1.15,b:1,bat:1.7,g:2.1,gh:2,wi:1.5,sp:1,in:.8,bd:1,vt:1.3,mu:1.4,h:2.05};
export function mobHeight(e){const [f,o]=MOB[e.t];return (TALL[f]+(o.k==='deer'||o.k==='camel'||o.k==='drake'?.7:0)+(o.fly?.9:0))*(o.s||1)*(e.sc||1)}
/* ---------- the herd: builds, pools and animates the nearest monsters ---------- */
export function makeMobs(scene){const ACT=new Map(),POOL=new Map(),flashM=new TH.MeshLambertMaterial({color:0xffe8d8,emissive:0x806858});let frame=0,pooled=0;
 function build(e,def,full){const [fam,o]=def,sc=(o.s||1)*(e.sc||1);KIT.lite=!full;let a;
  if(fam==='h'){const hr=makeHero(scene,{cfg:humanCfg(o),weap:null,sc,lite:full?0:1});if(o.bulk)hr.B.root.scale.set(o.bulk,1,o.bulk);a={hero:hr,g:hr.space,sc,n:0,prev:0,wound:false}}
  else{const r=FAM[fam](o),g=new TH.Group(),space=new TH.Group();space.scale.setScalar(sc);g.add(space);space.add(r.root);const B={root:r.root,pulse:[]};r.root.traverse(m=>{if(m.isSprite)m.userData.keep=1});batchHero(B,space);scene.add(g);a={g,space,root:r.root,pose:r.pose,skel:B.skel,fly:fam==='bat'||!!o.fly,h:1.2*sc}}
  /* one roomy bounding sphere per monster, so off-screen ones cost nothing */
  a.bs=new TH.Sphere(new TH.Vector3(0,1,0),3);a.meshes=[];a.g.traverse(m=>{if(m.isSkinnedMesh){m.boundingSphere=a.bs;m.frustumCulled=true}if(m.isMesh){a.meshes.push(m);m.userData.m0=m.material;if(!full)m.castShadow=false}});a.fl=false;return a}
 function dispose(a){if(a.hero)disposeHero(a.hero);else{scene.remove(a.g);a.g.traverse(m=>{if(m.isMesh)m.geometry.dispose();else if(m.isSprite)m.material.dispose()});a.skel.dispose()}}
 function stash(a){a.g.visible=false;if(a.fl){a.fl=false;for(const q of a.meshes)q.material=q.userData.m0}let p=POOL.get(a.key);if(!p)POOL.set(a.key,p=[]);if(p.length<6&&pooled<30){p.push(a);pooled++}else dispose(a)}
 function revive(a,e){a.g.visible=true;if(a.hero){const hr=a.hero;hr.wx=hr.last=hr.seen=hr.jt=null;hr.act=hr.q=null;hr.spd=0;hr.dead=undefined}a.n=0;a.prev=0;a.wound=false}
 const deaths=makeDeaths(scene,dispose);
 function die(a,e,o){ACT.delete(e);if(a.fl){a.fl=false;for(const q of a.meshes)q.material=q.userData.m0}deaths.kill(a,e,o)}
 /* list: enemies nearest first. Returns the set of those drawn here. */
 function update(list,o){frame++;let budget=o.budget||3,drawn=0;const done=new Set();
  /* killed since the last frame: the model is handed over to be taken apart, never pooled */
  for(const [e,a] of ACT)if(e.dead&&(e.hp<=0||e.killed))die(a,e,o);deaths.step(o.dt);
  for(const e of list){if(drawn>=o.max)break;/* the Chicken Curse turns any monster into a chicken */
   const hexed=e.chk>0||e.cx,t=hexed?'chicken':e.t,def=MOB[t];if(!def)continue;
   const full=o.q>0&&(!!e.mb||e.t==='wyrm'||e.t==='dragon'||e.t==='wizard'||drawn<o.near),hell=!hexed&&(e.el||e.mb&&'boss')||'',key=t+'|'+(hexed?1:e.sc||1)+'|'+(full?1:0)+hell;let a=ACT.get(e);
   if(!a||a.key!==key){let b=null;const p=POOL.get(key);if(p&&p.length){b=p.pop();pooled--;revive(b,e)}else if(budget>0){budget--;b=build(hexed?{sc:1}:e,hell?hellish(def,hell):def,full);b.key=key}
    if(b){if(a){stash(a)}b.px=e.x;b.py=e.y;b.yaw=a?a.yaw:null;ACT.set(e,a=b)}}
   if(!a)continue;drawn++;done.add(e);a.seen=frame;
   const near=e._d<196,sw=e.sw>0?e.sw:0,strike=sw?Math.sin(Math.PI*Math.min(1,1-sw/.25)):0,inReach=e.st===1&&Math.hypot(o.px-e.x,o.py-e.y)<1.3,wu=(inReach&&e.cd>0&&e.cd<.35)?1-e.cd/.35:0;
   const mv=Math.hypot(e.x-a.px,e.y-a.py)>.003||!!e.mv;
   if(a.hero){const hr=a.hero;
    /* wind up just before the blow is due; if it arrives unannounced (online), swing then */
    let ev=null;if(wu>0&&!a.wound){a.wound=true;a.n++;ev={k:'atk',dur:.7,strike:.3,x:o.px,y:o.py}}
    else if(sw>a.prev+.04){if(!a.wound){a.n++;ev={k:'atk',dur:.55,x:o.px,y:o.py}}a.wound=false}
    if(ev)a.ev=ev;else if(!inReach)a.wound=false;a.prev=sw;a.px=e.x;a.py=e.y;
    if(near||hr.act||((o.fr+(e.id|0))&1)===0){stepGameHero(hr,{x:e.x,y:e.y,dir:e.dir,dead:0,n:a.n,ev:a.ev,work:null},o.now);
     a.bs.center.set(hr.x,1,hr.z);const wg=hr.B.wings;if(wg){const f=Math.sin(o.t*(hr.spd>.3?9:3))*.3;wg[0].rotation.y=.35+f;wg[1].rotation.y=-.35-f}}}
   else{const dx=e.x-a.px,dy=e.y-a.py;a.px=e.x;a.py=e.y;
    let want=null;if(wu||sw)want=Math.atan2(o.px-e.x,o.py-e.y);else if(Math.hypot(dx,dy)>.003)want=Math.atan2(dx,dy);else if(e.st===1)want=Math.atan2(o.px-e.x,o.py-e.y);else{const v=o.DIR[e.dir|0];if(v)want=Math.atan2(v[0],v[1])}
    if(a.yaw==null)a.yaw=want||0;else if(want!=null){const d=Math.atan2(Math.sin(want-a.yaw),Math.cos(want-a.yaw)),mx=(wu||sw?12:5)*o.dt;a.yaw+=Math.abs(d)<mx?d:Math.sign(d)*mx}
    a.g.position.set(e.x,a.fly?.9+Math.sin(o.t*4+e.ph)*.2:0,e.y);a.g.rotation.y=a.yaw;
    if(near||sw||wu||(o.fr&1)===0)a.pose(o.t+(e.ph||0),mv||e.st===1&&!inReach,e,wu,strike)}
   const fl=e.flash>0;if(fl!==a.fl){a.fl=fl;for(const q of a.meshes)q.material=fl&&!q.userData.dyn?flashM:q.userData.m0}}
  for(const [e,a] of ACT)if(a.seen!==frame){stash(a);ACT.delete(e)}
  return done}
 return {update,get:e=>ACT.get(e),size:()=>({live:ACT.size,pool:pooled,dying:deaths.size()})}}
