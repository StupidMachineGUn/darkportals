import * as TH from 'three';
/* Smooth sculpted hero: the body is a signed-distance field (smooth union of round cones and ellipsoids),
   meshed with surface nets, projected onto the exact surface, skinned to a 16-bone rig with
   distance-based weights. Clothes, hair and beard are offset shells of the same field, clipped by region fields. */
const CAP=.07;
const smin=(a,b,k)=>{const h=Math.max(k-Math.abs(a-b),0)/k;return Math.min(a,b)-h*h*k*.25};
const smax=(a,b,k)=>-smin(-a,-b,k);
const V=(x,y,z)=>new TH.Vector3(x,y,z);
const AX=[V(1,0,0),V(0,1,0),V(0,0,1)];
function rc(a,b,r1,r2){const bax=b.x-a.x,bay=b.y-a.y,baz=b.z-a.z,l2=bax*bax+bay*bay+baz*baz,rr=r1-r2,a2=l2-rr*rr,il2=1/l2,s=Math.sign(rr);
 const f=(x,y,z)=>{const pax=x-a.x,pay=y-a.y,paz=z-a.z,yy=pax*bax+pay*bay+paz*baz,zz=yy-l2,qx=pax*l2-bax*yy,qy=pay*l2-bay*yy,qz=paz*l2-baz*yy,x2=qx*qx+qy*qy+qz*qz,y2=yy*yy*l2,z2=zz*zz*l2,k=s*rr*rr*x2;
  if(Math.sign(zz)*a2*z2>k)return Math.sqrt(x2+z2)*il2-r2;if(Math.sign(yy)*a2*y2<k)return Math.sqrt(x2+y2)*il2-r1;return (Math.sqrt(x2*a2*il2)+yy*rr)*il2-r1};
 return {f,cx:(a.x+b.x)/2,cy:(a.y+b.y)/2,cz:(a.z+b.z)/2,R:Math.sqrt(l2)/2+Math.max(r1,r2)}}
function el(c,r,ax){const [u,v,w]=ax||AX,[rx,ry,rz]=r;
 const f=(x,y,z)=>{const dx=x-c.x,dy=y-c.y,dz=z-c.z,lx=(dx*u.x+dy*u.y+dz*u.z)/rx,ly=(dx*v.x+dy*v.y+dz*v.z)/ry,lz=(dx*w.x+dy*w.y+dz*w.z)/rz,k0=Math.sqrt(lx*lx+ly*ly+lz*lz),k1=Math.sqrt(lx*lx/(rx*rx)+ly*ly/(ry*ry)+lz*lz/(rz*rz));return k1<1e-9?-Math.min(rx,ry,rz):k0*(k0-1)/k1};
 return {f,cx:c.x,cy:c.y,cz:c.z,R:Math.max(rx,ry,rz)}}
const evalList=(L,x,y,z)=>{let d=CAP;for(const p of L){const v=p.f(x,y,z);d=p.sub?smax(d,-v,p.k):smin(d,v,p.k)}return smax(d,-y,.006)};
function grad(fn,x,y,z,e=.0015){return [fn(x+e,y,z)-fn(x-e,y,z),fn(x,y+e,z)-fn(x,y-e,z),fn(x,y,z+e)-fn(x,y,z-e)]}
/* scalar grid with per-block primitive culling */
function sample(prims,box,h){const nx=Math.ceil((box[3]-box[0])/h)+1,ny=Math.ceil((box[4]-box[1])/h)+1,nz=Math.ceil((box[5]-box[2])/h)+1,F=new Float32Array(nx*ny*nz),B=8;
 for(let bk=0;bk<nz;bk+=B)for(let bj=0;bj<ny;bj+=B)for(let bi=0;bi<nx;bi+=B){const cx=box[0]+(bi+B/2)*h,cy=box[1]+(bj+B/2)*h,cz=box[2]+(bk+B/2)*h,hb=B*h*.87;
  const L=prims.filter(p=>Math.hypot(p.cx-cx,p.cy-cy,p.cz-cz)-p.R-hb<(p.sub?p.k:CAP+p.k));
  for(let k=bk;k<Math.min(nz,bk+B);k++)for(let j=bj;j<Math.min(ny,bj+B);j++)for(let i=bi;i<Math.min(nx,bi+B);i++){const x=box[0]+i*h,y=box[1]+j*h,z=box[2]+k*h;F[i+nx*(j+ny*k)]=L.length?evalList(L,x,y,z):smax(CAP,-y,.006)}}
 return {F,nx,ny,nz,o:[box[0],box[1],box[2]],h}}
const EDG=[[0,1],[2,3],[4,5],[6,7],[0,2],[1,3],[4,6],[5,7],[0,4],[1,5],[2,6],[3,7]];
/* surface nets over grid values G (same layout as F); fn = exact field for projection + normals */
function nets(Gr,G,fnF){const {nx,ny,nz,o,h}=Gr,cx=nx-1,cy=ny-1,cell=new Int32Array(cx*cy*(nz-1)).fill(-1),P=[],cv=new Float32Array(8),g=(i,j,k)=>G[i+nx*(j+ny*k)];
 for(let k=0;k<nz-1;k++)for(let j=0;j<ny-1;j++)for(let i=0;i<nx-1;i++){let m=0;for(let c=0;c<8;c++){const v=g(i+(c&1),j+((c>>1)&1),k+((c>>2)&1));cv[c]=v;if(v<0)m|=1<<c}if(m===0||m===255)continue;
  let sx=0,sy=0,sz=0,n=0;for(const [a,b] of EDG){if(((m>>a)&1)===((m>>b)&1))continue;const t=cv[a]/(cv[a]-cv[b]);sx+=(a&1)+((b&1)-(a&1))*t;sy+=((a>>1)&1)+(((b>>1)&1)-((a>>1)&1))*t;sz+=((a>>2)&1)+(((b>>2)&1)-((a>>2)&1))*t;n++}
  cell[i+cx*(j+cy*k)]=P.length/3;P.push(o[0]+(i+sx/n)*h,o[1]+(j+sy/n)*h,o[2]+(k+sz/n)*h)}
 const I=[],ci=(i,j,k)=>cell[i+cx*(j+cy*k)],quad=(a,b,c,d,f)=>{if(a<0||b<0||c<0||d<0)return;if(f)I.push(a,b,c,a,c,d);else I.push(a,c,b,a,d,c)};
 for(let k=1;k<nz-1;k++)for(let j=1;j<ny-1;j++)for(let i=1;i<nx-1;i++){const s0=g(i,j,k)<0;
  if(s0!==(g(i+1,j,k)<0))quad(ci(i,j-1,k-1),ci(i,j,k-1),ci(i,j,k),ci(i,j-1,k),s0);
  if(s0!==(g(i,j+1,k)<0))quad(ci(i-1,j,k-1),ci(i-1,j,k),ci(i,j,k),ci(i,j,k-1),s0);
  if(s0!==(g(i,j,k+1)<0))quad(ci(i-1,j-1,k),ci(i,j-1,k),ci(i,j,k),ci(i-1,j,k),s0)}
 /* project onto the exact surface, take analytic normals */
 const N=new Float32Array(P.length);for(let v=0;v<P.length;v+=3){let x=P[v],y=P[v+1],z=P[v+2];const fn=fnF(x,y,z);for(let it=0;it<2;it++){const f=fn(x,y,z),G2=grad(fn,x,y,z),l2=(G2[0]**2+G2[1]**2+G2[2]**2)/(.003*.003)+1e-12,st=f/l2/.003;x-=Math.max(-h,Math.min(h,G2[0]*st));y-=Math.max(-h,Math.min(h,G2[1]*st));z-=Math.max(-h,Math.min(h,G2[2]*st))}
  P[v]=x;P[v+1]=y;P[v+2]=z;const G3=grad(fn,x,y,z),l=Math.hypot(...G3)||1;N[v]=G3[0]/l;N[v+1]=G3[1]/l;N[v+2]=G3[2]/l}
 /* fix winding against the normals */
 for(let t=0;t<I.length;t+=3){const a=I[t]*3,b=I[t+1]*3,c=I[t+2]*3,ux=P[b]-P[a],uy=P[b+1]-P[a+1],uz=P[b+2]-P[a+2],vx=P[c]-P[a],vy=P[c+1]-P[a+1],vz=P[c+2]-P[a+2],nx2=uy*vz-uz*vy,ny2=uz*vx-ux*vz,nz2=ux*vy-uy*vx;
  if(nx2*(N[a]+N[b]+N[c])+ny2*(N[a+1]+N[b+1]+N[c+1])+nz2*(N[a+2]+N[b+2]+N[c+2])<0){const q=I[t+1];I[t+1]=I[t+2];I[t+2]=q}}
 return {P:new Float32Array(P),N,I}}
/* ------------------------------------------------------------------ */
const CACHE=new Map();
export function buildHero(o){const key=(o.sex|0)+'|'+(o.clothed?1:0)+'|'+(o.beard?1:0);const t0=performance.now();
 const F=o.sex===1,SX=F?.29:.33;
 /* ---------- rig in bind pose (A-pose) ---------- */
 const root=new TH.Group(),bones=[],mkB=(par,x,y,z)=>{const b=new TH.Bone();b.position.set(x,y,z);par.add(b);bones.push(b);return b};
 const hips=mkB(root,0,1.08,0),spine=mkB(hips,0,.1,0),chest=mkB(spine,0,.36,0),head=mkB(spine,0,.7,0),ARM=[],LEG=[];
 for(const sx of [-1,1]){const up=mkB(spine,sx*SX,.56,0),fo=mkB(up,0,-.3,0),hd=mkB(fo,0,-.3,0);up.rotation.z=sx*.5;ARM.push({up,fo,hd,sx})}
 for(const sx of [-1,1]){const th=mkB(hips,sx*.115,-.08,0),sh=mkB(th,0,-.46,0),ft=mkB(sh,0,-.46,0);LEG.push({th,sh,ft,sx})}
 root.updateMatrixWorld(true);
 const W=(b,x=0,y=0,z=0)=>b.localToWorld(V(x,y,z)),axes=b=>{const e=b.matrixWorld.elements;return [V(e[0],e[1],e[2]).normalize(),V(e[4],e[5],e[6]).normalize(),V(e[8],e[9],e[10]).normalize()]};
 const H=1.08,S=1.18,Hd=1.88,BI=b=>bones.indexOf(b);
 const P=[],add=(p,b,k,sub)=>{p.bone=BI(b);p.k=k;p.sub=!!sub;P.push(p);return p};
 /* torso */
 if(!F){add(el(V(0,H-.005,0),[.165,.11,.105]),hips,.05);for(const s of [-1,1])add(el(V(s*.07,H-.06,-.05),[.085,.1,.075]),hips,.04);
  add(el(V(0,S+.07,.01),[.15,.13,.1]),spine,.06);add(el(V(0,S+.2,0),[.158,.125,.1]),spine,.07);add(el(V(0,S+.38,0),[.172,.17,.112]),chest,.06);
  for(const s of [-1,1])add(el(V(s*.078,S+.44,.06),[.088,.062,.05]),chest,.03);add(el(V(0,S+.53,-.01),[.205,.075,.09]),spine,.05)}
 else{add(el(V(0,H-.005,0),[.182,.12,.11]),hips,.05);for(const s of [-1,1])add(el(V(s*.075,H-.06,-.055),[.095,.105,.085]),hips,.045);
  add(el(V(0,S+.07,.005),[.145,.125,.095]),spine,.06);add(el(V(0,S+.2,0),[.122,.11,.085]),spine,.06);add(el(V(0,S+.37,0),[.145,.155,.1]),chest,.06);
  for(const s of [-1,1])add(el(V(s*.068,S+.41,.072),[.066,.064,.058]),chest,.035);add(el(V(0,S+.53,-.01),[.17,.065,.08]),spine,.05)}
 for(const s of [-1,1])add(rc(V(0,S+.64,-.015),V(s*(SX-.04),S+.565,-.01),F?.042:.05,F?.034:.04),spine,.04);
 add(rc(V(0,S+.12,-.1*(F?.9:1)),V(0,S+.48,-.11),.008,.008),spine,.025,true);/* spine groove */
 const NR=F?.043:.052;add(rc(V(0,S+.55,0),V(0,S+.66,.004),NR,NR*.96),spine,.04);add(rc(V(0,S+.66,.004),V(0,S+.77,.014),NR*.96,NR*.9),head,.03);
 /* head */
 const hs=F?.95:1;add(el(V(0,Hd+.19,-.01),[.088*hs,.105*hs,.1*hs]),head,.04);add(el(V(0,Hd+(F?.105:.1),.025),[.07*hs*(F?.97:1),(F?.078:.085)*hs,.08*hs]),head,.045);
 add(el(V(0,Hd+(F?.045:.035),.06),F?[.022,.018,.022]:[.032,.026,.028]),head,.03);for(const s of [-1,1])add(el(V(s*.05,Hd+.135,.05),[.03,.022,.03]),head,.03);
 add(el(V(0,Hd+.182,.07),F?[.058,.011,.024]:[.066,.016,.03]),head,.025);
 add(rc(V(0,Hd+.17,.087),V(0,Hd+(F?.13:.122),F?.102:.106),.009,F?.012:.016),head,.015);for(const s of [-1,1])add(el(V(s*.013,Hd+.12,.095),[.012,.009,.01]),head,.01);
 for(const s of [-1,1]){add(el(V(s*.087,Hd+.14,-.005),[.012,.03,.02]),head,.012);add(el(V(s*.095,Hd+.145,0),[.008,.016,.01]),head,.004,true)}
 add(el(V(0,Hd+.086,.084),[.022,.008,.011]),head,.012);add(el(V(0,Hd+.071,.082),[.02,F?.0095:.008,.011]),head,.012);
 for(const s of [-1,1])add(el(V(s*.034,Hd+.16,.081),[.02,.02,.02]),head,.012,true);
 for(const s of [-1,1])add(el(V(s*.034,Hd+.172,.072),[.018,.007,.015]),head,.005);
 /* arms */
 for(const A of ARM){const sh=W(A.up),el2=W(A.fo),wr=W(A.hd),k=F?.86:1,ua=axes(A.up),fa=axes(A.fo),ha=axes(A.hd);
  add(el(W(A.up,0,-.04,0),[.056*k,.075*k,.06*k],ua),A.up,.045);add(rc(sh,el2,.052*k,.04*k),A.up,.03);
  add(el(W(A.up,0,-.16,.012),[.04*k,.09,.044*k],ua),A.up,.02);add(el(W(A.up,0,-.15,-.014),[.042*k,.1,.04*k],ua),A.up,.02);
  add(rc(el2,wr,.042*k,.027*k),A.fo,.025);add(el(W(A.fo,0,-.085,0),[.044*k,.1,.04*k],fa),A.fo,.02);
  add(el(W(A.hd,0,-.065,.004),[.02*k,.07,.044*k],ha),A.hd,.02);add(el(W(A.hd,0,-.115,.006),[.017*k,.035,.04*k],ha),A.hd,.015);
  add(rc(W(A.hd,0,-.025,.03),W(A.hd,0,-.075,.052),.013*k,.01*k),A.hd,.012)}
 /* legs */
 for(const L of LEG){const hp=W(L.th),kn=W(L.sh),an=W(L.ft),ta=axes(L.th),sa=axes(L.sh);
  add(rc(hp,kn,F?.1:.095,F?.058:.055),L.th,.04);add(el(W(L.th,0,-.2,.022),[.075,.17,.075],ta),L.th,.03);if(F)add(el(W(L.th,-L.sx*.03,-.08,0),[.07,.12,.08],ta),L.th,.04);
  add(el(W(L.sh,0,.0,.012),[.044,.04,.042],sa),L.sh,.04);add(rc(kn,an,.051,.031),L.sh,.03);add(el(W(L.sh,0,-.13,-.028),[F?.047:.052,.12,.052],sa),L.sh,.03);
  add(el(V(an.x,.04,an.z-.035),[.035,.045,.04]),L.ft,.03);add(rc(V(an.x,.05,an.z),V(an.x,.035,an.z+.13),.04,.03),L.ft,.03);add(el(V(an.x,.025,an.z+.15),[.042,.024,.045]),L.ft,.02);
  for(const s of [-1,1])add(el(V(an.x+s*.03,an.y+.0,an.z),[.012,.018,.012]),L.sh,.01)}
 const body=(x,y,z)=>evalList(P,x,y,z),addP=P.filter(p=>!p.sub),near=(x,y,z,r=.09)=>P.filter(p=>Math.hypot(p.cx-x,p.cy-y,p.cz-z)-p.R<r+p.k),bodyAt=(x,y,z)=>{const L=near(x,y,z);return (a,b,c)=>evalList(L,a,b,c)};
 const HP=near(0,1.88+.12,.02,.25),bodyH=(x,y,z)=>evalList(HP,x,y,z);
 /* ---------- skin weights from primitive distances ---------- */
 const weights=(Pp)=>{const n=Pp.length/3,SI=new Uint16Array(n*4),SW=new Float32Array(n*4),acc=new Float32Array(16);
  for(let v=0;v<n;v++){const x=Pp[v*3],y=Pp[v*3+1],z=Pp[v*3+2];let dm=1e9;const ds=addP.map(p=>{const d=p.f(x,y,z);if(d<dm)dm=d;return d});acc.fill(0);ds.forEach((d,i)=>{acc[addP[i].bone]+=Math.exp(-(d-dm)/.016)});
   const ord=[...acc.keys()].sort((a,b)=>acc[b]-acc[a]).slice(0,4);let s=0;for(const b of ord)s+=acc[b];ord.forEach((b,i)=>{SI[v*4+i]=b;SW[v*4+i]=acc[b]/s})}
  return {SI,SW}};
 const skel=new TH.Skeleton(bones);
 const mkMesh=(R,mat,rigid)=>{const g=new TH.BufferGeometry();g.setAttribute('position',new TH.BufferAttribute(R.P,3));g.setAttribute('normal',new TH.BufferAttribute(R.N,3));g.setIndex(R.I);
  if(R.C)g.setAttribute('color',new TH.BufferAttribute(R.C,3));
  if(rigid){g.applyMatrix4(rigid.matrixWorld.clone().invert());const m=new TH.Mesh(g,mat);m.castShadow=m.receiveShadow=true;rigid.add(m);return m}
  const {SI,SW}=weights(R.P);g.setAttribute('skinIndex',new TH.BufferAttribute(SI,4));g.setAttribute('skinWeight',new TH.BufferAttribute(SW,4));
  const m=new TH.SkinnedMesh(g,mat);m.castShadow=m.receiveShadow=true;m.frustumCulled=false;root.add(m);m.bind(skel);return m};
 const noise=(x,y,z,f)=>Math.sin(x*f+1.3)*Math.sin(y*f*1.13+.7)*Math.sin(z*f*.91+2.1);
 const tint=(R,fnc)=>{const n=R.P.length/3,C=new Float32Array(n*3);for(let v=0;v<n;v++){const c=fnc(R.P[v*3],R.P[v*3+1],R.P[v*3+2]);C[v*3]=c[0];C[v*3+1]=c[1];C[v*3+2]=c[2]}R.C=C;return R};
 /* ---------- body mesh ---------- */
 const box=[-.82,-.01,-.24,.82,2.2,.27],GR=sample(P,box,.0105);
 const mats=o.mats,meshes=[];
 const bodyR=nets(GR,GR.F,bodyAt);
 tint(bodyR,(x,y,z)=>{let r=1,g=1,b=1;const lip=Math.exp(-((x/.024)**2+((y-(Hd+.078))/.011)**2))*(z>.072?1:0)*(F?1.25:.8);r-=lip*.1;g-=lip*.34;b-=lip*.27;
  for(const s of [-1,1]){const bl=Math.exp(-(((x-s*.05)/.03)**2+((y-(Hd+.12))/.025)**2))*(z>.04?1:0);g-=bl*.08;b-=bl*.07}
  const kn=y<.6&&y>.42?Math.exp(-(((y-.5)/.03)**2))*(z>0?.5:0):0;g-=kn*.04;b-=kn*.05;const n=noise(x,y,z,60)*.015;return [r+n,g+n,b+n]});
 meshes.push(mkMesh(bodyR,mats.skin));
 /* ---------- clothing shells ---------- */
 const J={sh:ARM.map(a=>W(a.up)),el:ARM.map(a=>W(a.fo)),wr:ARM.map(a=>W(a.hd)),an:LEG.map(l=>W(l.ft))},AY=J.an[0].y;
 const layer=(off,Rf,mat,clr)=>{const fnF=(x0,y0,z0)=>{const b=bodyAt(x0,y0,z0);return (x,y,z)=>smax(b(x,y,z)-off,Rf(x,y,z),.006)};const G=new Float32Array(GR.F.length),{nx,ny,o:O,h}=GR;
  for(let i=0;i<G.length;i++){const ii=i%nx,jj=((i/nx)|0)%ny,kk=(i/(nx*ny))|0,x=O[0]+ii*h,y=O[1]+jj*h,z=O[2]+kk*h,r=Rf(x,y,z);G[i]=r>.04?Math.max(.04,r):smax(GR.F[i]-off,r,.006)}
  const R=nets(GR,G,fnF);if(!R.I.length)return;tint(R,(x,y,z)=>{const n=1+noise(x,y,z,140)*.05+noise(x,y,z,37)*.04;return clr?clr(x,y,z,n):[n,n,n]});meshes.push(mkMesh(R,mat))};
 if(o.clothed){
  const armT=(x,y,z,lim)=>{let best=1;for(let i=0;i<2;i++){const s=J.sh[i],d=V(Math.sin(.5)*ARM[i].sx,-Math.cos(.5),0),u=(x-s.x)*d.x+(y-s.y)*d.y,side=Math.abs(x)-(SX-.025);if(Math.sign(x)===ARM[i].sx)best=Math.min(best,Math.min(u-lim,side))}return best>.9?-1:best};
  const neckY=(x,z)=>S+.605-(z>0?.075*Math.max(0,1-Math.abs(x)/(F?.07:.06)):0);
  layer(.012,(x,y,z)=>Math.max((H+.02)-y,y-neckY(x,z),armT(x,y,z,.24)),mats.tunic);
  layer(.011,(x,y,z)=>Math.max(y-(H+.08),(AY+.19)-y,Math.abs(x)-.3),mats.pants,(x,y,z,n)=>{const f=.92+.08*Math.cos((y-.6)*70)**8;return [n*f,n*f,n*f]});
  layer(.021,(x,y,z)=>Math.max(y-(AY+.25),Math.abs(x)-.3),mats.leathD);
  layer(.032,(x,y,z)=>Math.max(y-(AY+.27),(AY+.2)-y,Math.abs(x)-.3),mats.leath);
  layer(.026,(x,y,z)=>Math.max(y-(H+.105),(H+.04)-y,Math.abs(x)-.3),mats.leathD);
  {const A=V(.21,H+.07,0),B=V(-(SX-.06),S+.6,0),dx=B.x-A.x,dy=B.y-A.y,l=Math.hypot(dx,dy),nx=-dy/l,ny=dx/l;
   layer(.021,(x,y,z)=>Math.max(Math.abs((x-A.x)*nx+(y-A.y)*ny)-.026,(H+.05)-y,y-(S+.66),Math.abs(x)-(SX+.02)),mats.leathD)}
  {const c=J.sh[0].clone().add(V(-.01,.035,0));layer(.048,(x,y,z)=>Math.max(Math.hypot(x-c.x,y-c.y,z-c.z)-.14,(c.y-.1)-y),mats.leath);
   layer(.056,(x,y,z)=>Math.max(Math.abs(Math.hypot(x-c.x,y-c.y,z-c.z)-.135)-.012,(c.y-.1)-y),mats.leathD)}
  {const AR=[0,1].map(i=>{const e=J.el[i],wv=J.wr[i],d=wv.clone().sub(e),len=d.length();d.normalize();return {e,wv,d,len,sx:ARM[i].sx}}),
   per=f=>(x,y,z)=>{const A=AR[x<0?0:1],t=(x-A.e.x)*A.d.x+(y-A.e.y)*A.d.y+(z-A.e.z)*A.d.z;return Math.max(f(A,t,x,y,z),SX-A.sx*x)};
   layer(.017,per((A,t)=>Math.max(.07-t,t-(A.len-.012))),mats.leathD);
   layer(.024,per((A,t)=>Math.min(Math.abs(t-.085),Math.abs(t-(A.len-.04)))-.012),mats.leath);
   layer(.006,per((A,t)=>-.012-(t-A.len)),mats.glove)}}
 /* ---------- hair, beard, eyes, brows (rigid on the head bone) ---------- */
 const HG=[-.16,Hd-(F?.3:.1),-.17,.16,Hd+.36,.17],cran=el(V(0,Hd+.19,-.01),[.088*hs,.105*hs,.1*hs]);
 const hairF=F?(()=>{const back=el(V(0,Hd+.02,-.07),[.105,.22,.065]),locks=[-1,1].map(s=>rc(V(s*.083,Hd+.18,.005),V(s*.077,Hd-.07,-.025),.032,.02));
   return (x,y,z)=>{let d=cran.f(x,y,z)-.018-noise(x,y,z,70)*.004;d=smin(d,back.f(x,y,z),.05);for(const l of locks)d=smin(d,l.f(x,y,z),.03);
    const fr=Math.min(1,Math.max(0,(z-.035)/.03)),line=(Hd-.35)+(Hd+.225-(Hd-.35))*fr;d=smax(d,line-y,.01);return smax(d,-(bodyH(x,y,z)-.003),.004)}})()
  :(x,y,z)=>{let d=cran.f(x,y,z)-.017-(noise(x,y,z,85)*.006+noise(x,y,z,31)*.004);const zf=z>0?Math.min(1,z/.07):Math.max(-1,z/.08),line=zf>0?Hd+.165+(.06)*zf:Hd+.165-.09*(-zf);d=smax(d,line-y,.01);return smax(d,-(bodyH(x,y,z)-.003),.004)};
 const sampleF=(fn,bx,h)=>{const nx=Math.ceil((bx[3]-bx[0])/h)+1,ny=Math.ceil((bx[4]-bx[1])/h)+1,nz=Math.ceil((bx[5]-bx[2])/h)+1,G=new Float32Array(nx*ny*nz);for(let k=0;k<nz;k++)for(let j=0;j<ny;j++)for(let i=0;i<nx;i++)G[i+nx*(j+ny*k)]=Math.min(CAP,fn(bx[0]+i*h,bx[1]+j*h,bx[2]+k*h));return {Gr:{nx,ny,nz,o:[bx[0],bx[1],bx[2]],h},G}};
 {const {Gr,G}=sampleF(hairF,HG,.0075),R=nets(Gr,G,()=>hairF);tint(R,(x,y,z)=>{const n=1+noise(x,y,z,160)*.05;return [n,n,n]});meshes.push(mkMesh(R,mats.hair,head))}
 if(!F&&o.beard){const mouth=el(V(0,Hd+.078,.095),[.02,.0075,.03]);const bf=(x,y,z)=>{let d=bodyH(x,y,z)-.015-noise(x,y,z,120)*.0025;const top=Hd+.1+.02*Math.min(1,Math.max(0,(Math.abs(x)-.035)/.04));
   d=smax(d,Math.max(y-top,(Hd-.03)-y,-.005-z),.008);d=smax(d,-mouth.f(x,y,z),.006);return smax(d,-(bodyH(x,y,z)-.002),.003)};
  const {Gr,G}=sampleF(bf,[-.12,Hd-.07,-.04,.12,Hd+.17,.2],.006),R=nets(Gr,G,()=>bf);tint(R,(x,y,z)=>{const n=1+noise(x,y,z,180)*.05;return [n,n,n]});meshes.push(mkMesh(R,mats.hair,head))}
 const hl=head.matrixWorld.clone().invert(),toH=v=>v.clone().applyMatrix4(hl);
 for(const s of [-1,1]){const c=toH(V(s*.034,Hd+.158,.07));const e=new TH.Mesh(new TH.SphereGeometry(.015,16,12),mats.eye);e.position.copy(c);head.add(e);
  const ir=new TH.Mesh(new TH.SphereGeometry(.0085,12,8),mats.iris);ir.position.copy(c).add(V(0,0,.0128));ir.scale.z=.35;head.add(ir);const pu=new TH.Mesh(new TH.SphereGeometry(.0042,8,6),mats.pupil);pu.position.copy(c).add(V(0,0,.0152));pu.scale.z=.3;head.add(pu);
  const br=new TH.Mesh(new TH.CapsuleGeometry(.0055,.026,4,8),mats.hair);br.position.copy(toH(V(s*.036,Hd+.192,F?.086:.096)));br.rotation.z=Math.PI/2+s*.18;br.rotation.y=s*.25;head.add(br)}
 return {root,bones,hips,spine,chest,head,ARM,LEG,SX,meshes,skel,ms:Math.round(performance.now()-t0),verts:meshes.reduce((a,m)=>a+m.geometry.attributes.position.count,0)}}
