import * as TH from 'three';
/* Sculpted heroes for the game.
   Body = signed-distance sculpt (round cones + ellipsoids, smooth union), meshed with surface nets,
   projected onto the exact surface and skinned to a 16-bone rig. Armour, clothes, hair and helmets are
   offset shells of the same field clipped by region fields. Generated variants are cached in IndexedDB. */
export const SC_VER=4;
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
function sample(prims,box,h){const nx=Math.ceil((box[3]-box[0])/h)+1,ny=Math.ceil((box[4]-box[1])/h)+1,nz=Math.ceil((box[5]-box[2])/h)+1,F=new Float32Array(nx*ny*nz),B=8;
 for(let bk=0;bk<nz;bk+=B)for(let bj=0;bj<ny;bj+=B)for(let bi=0;bi<nx;bi+=B){const cx=box[0]+(bi+B/2)*h,cy=box[1]+(bj+B/2)*h,cz=box[2]+(bk+B/2)*h,hb=B*h*.87;
  const L=prims.filter(p=>Math.hypot(p.cx-cx,p.cy-cy,p.cz-cz)-p.R-hb<(p.sub?p.k:CAP+p.k));
  for(let k=bk;k<Math.min(nz,bk+B);k++)for(let j=bj;j<Math.min(ny,bj+B);j++)for(let i=bi;i<Math.min(nx,bi+B);i++){const x=box[0]+i*h,y=box[1]+j*h,z=box[2]+k*h;F[i+nx*(j+ny*k)]=L.length?evalList(L,x,y,z):smax(CAP,-y,.006)}}
 return {F,nx,ny,nz,o:[box[0],box[1],box[2]],h}}
function sampleFn(fn,bx,h){const nx=Math.ceil((bx[3]-bx[0])/h)+1,ny=Math.ceil((bx[4]-bx[1])/h)+1,nz=Math.ceil((bx[5]-bx[2])/h)+1,G=new Float32Array(nx*ny*nz);
 for(let k=0;k<nz;k++)for(let j=0;j<ny;j++)for(let i=0;i<nx;i++)G[i+nx*(j+ny*k)]=Math.min(CAP,fn(bx[0]+i*h,bx[1]+j*h,bx[2]+k*h));return {Gr:{nx,ny,nz,o:[bx[0],bx[1],bx[2]],h},G}}
const EDG=[[0,1],[2,3],[4,5],[6,7],[0,2],[1,3],[4,6],[5,7],[0,4],[1,5],[2,6],[3,7]];
function nets(Gr,G,fnF){const {nx,ny,nz,o,h}=Gr,cx=nx-1,cy=ny-1,cell=new Int32Array(cx*cy*(nz-1)).fill(-1),P=[],cv=new Float32Array(8),g=(i,j,k)=>G[i+nx*(j+ny*k)];
 for(let k=0;k<nz-1;k++)for(let j=0;j<ny-1;j++)for(let i=0;i<nx-1;i++){let m=0;for(let c=0;c<8;c++){const v=g(i+(c&1),j+((c>>1)&1),k+((c>>2)&1));cv[c]=v;if(v<0)m|=1<<c}if(m===0||m===255)continue;
  let sx=0,sy=0,sz=0,n=0;for(const [a,b] of EDG){if(((m>>a)&1)===((m>>b)&1))continue;const t=cv[a]/(cv[a]-cv[b]);sx+=(a&1)+((b&1)-(a&1))*t;sy+=((a>>1)&1)+(((b>>1)&1)-((a>>1)&1))*t;sz+=((a>>2)&1)+(((b>>2)&1)-((a>>2)&1))*t;n++}
  cell[i+cx*(j+cy*k)]=P.length/3;P.push(o[0]+(i+sx/n)*h,o[1]+(j+sy/n)*h,o[2]+(k+sz/n)*h)}
 const I=[],ci=(i,j,k)=>cell[i+cx*(j+cy*k)],quad=(a,b,c,d,f)=>{if(a<0||b<0||c<0||d<0)return;if(f)I.push(a,b,c,a,c,d);else I.push(a,c,b,a,d,c)};
 for(let k=1;k<nz-1;k++)for(let j=1;j<ny-1;j++)for(let i=1;i<nx-1;i++){const s0=g(i,j,k)<0;
  if(s0!==(g(i+1,j,k)<0))quad(ci(i,j-1,k-1),ci(i,j,k-1),ci(i,j,k),ci(i,j-1,k),s0);
  if(s0!==(g(i,j+1,k)<0))quad(ci(i-1,j,k-1),ci(i-1,j,k),ci(i,j,k),ci(i,j,k-1),s0);
  if(s0!==(g(i,j,k+1)<0))quad(ci(i-1,j-1,k),ci(i,j-1,k),ci(i,j,k),ci(i-1,j,k),s0)}
 const N=new Float32Array(P.length);for(let v=0;v<P.length;v+=3){let x=P[v],y=P[v+1],z=P[v+2];const fn=fnF(x,y,z);for(let it=0;it<2;it++){const f=fn(x,y,z),G2=grad(fn,x,y,z),l2=(G2[0]**2+G2[1]**2+G2[2]**2)/(.003*.003)+1e-12,st=f/l2/.003;x-=Math.max(-h,Math.min(h,G2[0]*st));y-=Math.max(-h,Math.min(h,G2[1]*st));z-=Math.max(-h,Math.min(h,G2[2]*st))}
  P[v]=x;P[v+1]=y;P[v+2]=z;const G3=grad(fn,x,y,z),l=Math.hypot(G3[0],G3[1],G3[2])||1;N[v]=G3[0]/l;N[v+1]=G3[1]/l;N[v+2]=G3[2]/l}
 for(let t=0;t<I.length;t+=3){const a=I[t]*3,b=I[t+1]*3,c=I[t+2]*3,ux=P[b]-P[a],uy=P[b+1]-P[a+1],uz=P[b+2]-P[a+2],vx=P[c]-P[a],vy=P[c+1]-P[a+1],vz=P[c+2]-P[a+2],nx2=uy*vz-uz*vy,ny2=uz*vx-ux*vz,nz2=ux*vy-uy*vx;
  if(nx2*(N[a]+N[b]+N[c])+ny2*(N[a+1]+N[b+1]+N[c+1])+nz2*(N[a+2]+N[b+2]+N[c+2])<0){const q=I[t+1];I[t+1]=I[t+2];I[t+2]=q}}
 return {P:new Float32Array(P),N,I:I.length>65000*3||P.length/3>65535?new Uint32Array(I):new Uint16Array(I)}}
const noise=(x,y,z,f)=>Math.sin(x*f+1.3)*Math.sin(y*f*1.13+.7)*Math.sin(z*f*.91+2.1);
/* ---------------- rig ---------------- */
export function mkRig(sex,bind){const F=sex===1,SX=F?.29:.33,root=new TH.Group(),bones=[],mkB=(par,x,y,z)=>{const b=new TH.Bone();b.position.set(x,y,z);par.add(b);bones.push(b);return b};
 const hips=mkB(root,0,1.08,0),spine=mkB(hips,0,.1,0),chest=mkB(spine,0,.36,0),head=mkB(spine,0,.7,0),ARM=[],LEG=[];
 for(const sx of [-1,1]){const up=mkB(spine,sx*SX,.56,0),fo=mkB(up,0,-.3,0),hd=mkB(fo,0,-.3,0);if(bind)up.rotation.z=sx*.5;ARM.push({up,fo,hd,sx})}
 for(const sx of [-1,1]){const th=mkB(hips,sx*.115,-.08,0),sh=mkB(th,0,-.46,0),ft=mkB(sh,0,-.46,0);LEG.push({th,sh,ft,sx})}
 root.updateMatrixWorld(true);return {root,bones,hips,spine,chest,head,ARM,LEG,SX}}
const H=1.08,S=1.18,Hd=1.88;
function bodyPrims(F,rg){const {hips,spine,chest,head,ARM,LEG,SX,bones}=rg,P=[],BI=b=>bones.indexOf(b),add=(p,b,k,sub)=>{p.bone=BI(b);p.k=k;p.sub=!!sub;P.push(p);return p};
 const W=(b,x=0,y=0,z=0)=>b.localToWorld(V(x,y,z)),axes=b=>{const e=b.matrixWorld.elements;return [V(e[0],e[1],e[2]).normalize(),V(e[4],e[5],e[6]).normalize(),V(e[8],e[9],e[10]).normalize()]};
 if(!F){add(el(V(0,H-.005,0),[.165,.11,.105]),hips,.05);for(const s of [-1,1])add(el(V(s*.07,H-.06,-.05),[.085,.1,.075]),hips,.04);
  add(el(V(0,S+.07,.01),[.15,.13,.1]),spine,.06);add(el(V(0,S+.2,0),[.158,.125,.1]),spine,.07);add(el(V(0,S+.38,0),[.172,.17,.112]),chest,.06);
  for(const s of [-1,1])add(el(V(s*.078,S+.44,.06),[.088,.062,.05]),chest,.03);add(el(V(0,S+.53,-.01),[.205,.075,.09]),spine,.05)}
 else{add(el(V(0,H-.005,0),[.182,.12,.11]),hips,.05);for(const s of [-1,1])add(el(V(s*.075,H-.06,-.055),[.095,.105,.085]),hips,.045);
  add(el(V(0,S+.07,.005),[.145,.125,.095]),spine,.06);add(el(V(0,S+.2,0),[.122,.11,.085]),spine,.06);add(el(V(0,S+.37,0),[.145,.155,.1]),chest,.06);
  for(const s of [-1,1])add(el(V(s*.068,S+.41,.072),[.066,.064,.058]),chest,.035);add(el(V(0,S+.53,-.01),[.17,.065,.08]),spine,.05)}
 for(const s of [-1,1])add(rc(V(0,S+.64,-.015),V(s*(SX-.04),S+.565,-.01),F?.042:.05,F?.034:.04),spine,.04);
 add(rc(V(0,S+.12,-.1*(F?.9:1)),V(0,S+.48,-.11),.008,.008),spine,.025,true);
 const NR=F?.043:.052;add(rc(V(0,S+.55,0),V(0,S+.66,.004),NR,NR*.96),spine,.04);add(rc(V(0,S+.66,.004),V(0,S+.77,.014),NR*.96,NR*.9),head,.03);
 const hs=F?.95:1;add(el(V(0,Hd+.19,-.01),[.088*hs,.105*hs,.1*hs]),head,.04);add(el(V(0,Hd+(F?.105:.1),.025),[.07*hs*(F?.97:1),(F?.078:.085)*hs,.08*hs]),head,.045);
 add(el(V(0,Hd+(F?.045:.035),.06),F?[.022,.018,.022]:[.032,.026,.028]),head,.03);for(const s of [-1,1])add(el(V(s*.05,Hd+.135,.05),[.03,.022,.03]),head,.03);
 add(el(V(0,Hd+.182,.07),F?[.058,.011,.024]:[.066,.016,.03]),head,.025);
 add(rc(V(0,Hd+.17,.087),V(0,Hd+(F?.13:.122),F?.102:.106),.009,F?.012:.016),head,.015);for(const s of [-1,1])add(el(V(s*.013,Hd+.12,.095),[.012,.009,.01]),head,.01);
 for(const s of [-1,1])add(el(V(s*.087,Hd+.14,-.005),[.012,.03,.02]),head,.012);
 add(el(V(0,Hd+.086,.084),[.022,.008,.011]),head,.012);add(el(V(0,Hd+.071,.082),[.02,F?.0095:.008,.011]),head,.012);
 for(const s of [-1,1])add(el(V(s*.034,Hd+.16,.081),[.02,.02,.02]),head,.012,true);
 for(const s of [-1,1])add(el(V(s*.034,Hd+.172,.072),[.018,.007,.015]),head,.005);
 for(const A of ARM){const sh=W(A.up),el2=W(A.fo),wr=W(A.hd),k=F?.86:1,ua=axes(A.up),fa=axes(A.fo),ha=axes(A.hd);
  add(el(W(A.up,0,-.04,0),[.056*k,.075*k,.06*k],ua),A.up,.045);add(rc(sh,el2,.052*k,.04*k),A.up,.03);
  add(el(W(A.up,0,-.16,.012),[.04*k,.09,.044*k],ua),A.up,.02);add(el(W(A.up,0,-.15,-.014),[.042*k,.1,.04*k],ua),A.up,.02);
  add(rc(el2,wr,.042*k,.027*k),A.fo,.025);add(el(W(A.fo,0,-.085,0),[.044*k,.1,.04*k],fa),A.fo,.02);
  add(el(W(A.hd,0,-.065,.004),[.02*k,.07,.044*k],ha),A.hd,.02);add(el(W(A.hd,0,-.115,.006),[.017*k,.035,.04*k],ha),A.hd,.015);
  add(rc(W(A.hd,0,-.025,.03),W(A.hd,0,-.075,.052),.013*k,.01*k),A.hd,.012)}
 for(const L of LEG){const hp=W(L.th),kn=W(L.sh),an=W(L.ft),ta=axes(L.th),sa=axes(L.sh);
  add(rc(hp,kn,F?.1:.095,F?.058:.055),L.th,.04);add(el(W(L.th,0,-.2,.022),[.075,.17,.075],ta),L.th,.03);if(F)add(el(W(L.th,-L.sx*.03,-.08,0),[.07,.12,.08],ta),L.th,.04);
  add(el(W(L.sh,0,0,.012),[.044,.04,.042],sa),L.sh,.04);add(rc(kn,an,.051,.031),L.sh,.03);add(el(W(L.sh,0,-.13,-.028),[F?.047:.052,.12,.052],sa),L.sh,.03);
  add(el(V(an.x,.04,an.z-.035),[.035,.045,.04]),L.ft,.03);add(rc(V(an.x,.05,an.z),V(an.x,.035,an.z+.13),.04,.03),L.ft,.03);add(el(V(an.x,.025,an.z+.15),[.042,.024,.045]),L.ft,.02);
  for(const s of [-1,1])add(el(V(an.x+s*.03,an.y,an.z),[.012,.018,.012]),L.sh,.01)}
 return P}
const tintR=(R,fnc)=>{const n=R.P.length/3,C=new Float32Array(n*3);for(let v=0;v<n;v++){const c=fnc(R.P[v*3],R.P[v*3+1],R.P[v*3+2]);C[v*3]=c[0];C[v*3+1]=c[1];C[v*3+2]=c[2]}R.C=C;return R};
const PRIMS={};function primsFor(sex){if(!PRIMS[sex]){const rg=mkRig(sex,true);PRIMS[sex]={rg,P:bodyPrims(sex===1,rg)}}return PRIMS[sex]}
/* ---------------- body + clothing/armour (skinned) ----------------
   st: 0 clothes, 1 leather, 2 chainmail + steel, 3 full plate. bm: metal boots */
export function genBody(o){const F=o.sex===1,{rg,P}=primsFor(o.sex|0),{ARM,LEG,SX,bones}=rg,h=o.h||.0145;
 const W=(b,x=0,y=0,z=0)=>b.localToWorld(V(x,y,z));
 const addP=P.filter(p=>!p.sub),near=(x,y,z,r=.09)=>P.filter(p=>Math.hypot(p.cx-x,p.cy-y,p.cz-z)-p.R<r+p.k),bodyAt=(x,y,z)=>{const L=near(x,y,z);return (a,b,c)=>evalList(L,a,b,c)};
 const weights=(Pp)=>{const n=Pp.length/3,SI=new Uint16Array(n*4),SW=new Float32Array(n*4),acc=new Float32Array(16);
  for(let v=0;v<n;v++){const x=Pp[v*3],y=Pp[v*3+1],z=Pp[v*3+2];let dm=1e9;const ds=addP.map(p=>{const d=p.f(x,y,z);if(d<dm)dm=d;return d});acc.fill(0);ds.forEach((d,i)=>{acc[addP[i].bone]+=Math.exp(-(d-dm)/.016)});
   const ord=[...acc.keys()].sort((a,b)=>acc[b]-acc[a]).slice(0,4);let s=0;for(const b of ord)s+=acc[b];ord.forEach((b,i)=>{SI[v*4+i]=b;SW[v*4+i]=acc[b]/s})}return {SI,SW}};
 const GR=sample(P,[-.82,-.01,-.24,.82,2.2,.27],h),parts=[];
 const push=(R,m)=>{if(!R.I.length)return;const w=weights(R.P);parts.push({m,P:R.P,N:R.N,I:R.I,C:R.C,SI:w.SI,SW:w.SW})};
 {const R=nets(GR,GR.F,bodyAt);tintR(R,(x,y,z)=>{let r=1,g=1,b=1;const lip=Math.exp(-((x/.024)**2+((y-(Hd+.078))/.011)**2))*(z>.072?1:0)*(F?1.25:.8);r-=lip*.1;g-=lip*.34;b-=lip*.27;
  for(const s of [-1,1]){const bl=Math.exp(-(((x-s*.05)/.03)**2+((y-(Hd+.12))/.025)**2))*(z>.04?1:0);g-=bl*.08;b-=bl*.07}const n=noise(x,y,z,60)*.015;return [r+n,g+n,b+n]});push(R,'skin')}
 const {nx,ny,o:O}=GR;
 const layer=(off,Rf,m,clr)=>{const fnF=(x0,y0,z0)=>{const b=bodyAt(x0,y0,z0);return (x,y,z)=>smax(b(x,y,z)-off,Rf(x,y,z),.006)};const G=new Float32Array(GR.F.length);
  for(let i=0;i<G.length;i++){const ii=i%nx,jj=((i/nx)|0)%ny,kk=(i/(nx*ny))|0,x=O[0]+ii*h,y=O[1]+jj*h,z=O[2]+kk*h,r=Rf(x,y,z);G[i]=r>.04?Math.max(.04,r):smax(GR.F[i]-off,r,.006)}
  const R=nets(GR,G,fnF);tintR(R,(x,y,z)=>{const n=1+noise(x,y,z,140)*.05+noise(x,y,z,37)*.04;return clr?clr(x,y,z,n):[n,n,n]});push(R,m)};
 const J={sh:ARM.map(a=>W(a.up)),el:ARM.map(a=>W(a.fo)),wr:ARM.map(a=>W(a.hd)),kn:LEG.map(l=>W(l.sh)),an:LEG.map(l=>W(l.ft))},AY=J.an[0].y,KY=J.kn[0].y;
 const armT=(x,y,z,lim)=>{let best=1;for(let i=0;i<2;i++){const s=J.sh[i],u=(x-s.x)*Math.sin(.5)*ARM[i].sx-(y-s.y)*Math.cos(.5),side=Math.abs(x)-(SX-.025);if(Math.sign(x)===ARM[i].sx)best=Math.min(best,Math.min(u-lim,side))}return best>.9?-1:best};
 const neckY=(x,z,dz=0)=>S+.605-dz-(z>0?.075*Math.max(0,1-Math.abs(x)/(F?.07:.06)):0);
 const AR=[0,1].map(i=>{const e=J.el[i],wv=J.wr[i],d=wv.clone().sub(e),len=d.length();d.normalize();const s=J.sh[i],du=e.clone().sub(s),ul=du.length();du.normalize();return {e,wv,d,len,s,du,ul,sx:ARM[i].sx}});
 const per=f=>(x,y,z)=>{const A=AR[x<0?0:1],t=(x-A.e.x)*A.d.x+(y-A.e.y)*A.d.y+(z-A.e.z)*A.d.z;return Math.max(f(A,t,x,y,z),SX-A.sx*x)};
 const perU=f=>(x,y,z)=>{const A=AR[x<0?0:1],t=(x-A.s.x)*A.du.x+(y-A.s.y)*A.du.y+(z-A.s.z)*A.du.z;return Math.max(f(A,t,x,y,z),SX-.04-A.sx*x)};
 const legs=(lo,hi)=>(x,y,z)=>Math.max(y-hi,lo-y,Math.abs(x)-.3);
 const sph=(c,r)=>(x,y,z)=>Math.hypot(x-c.x,y-c.y,z-c.z)-r;
 const both=(f0,f1)=>(x,y,z)=>x<0?f0(x,y,z):f1(x,y,z);
 const ring=(f,w)=>(x,y,z)=>Math.abs(f(x,y,z))-w;
 const st=o.st|0,bm=!!o.bm;
 /* base clothes */
 if(st<3)layer(.012,(x,y,z)=>Math.max((H+.02)-y,y-neckY(x,z),armT(x,y,z,st===2?.3:.24)),'cloth');
 layer(.011,legs(AY+.19,H+.08),'pants',(x,y,z,n)=>{const f=.92+.08*Math.cos((y-.6)*70)**8;return [n*f,n*f,n*f]});
 if(!bm||st<3){layer(.021,(x,y,z)=>Math.max(y-(AY+.25),Math.abs(x)-.3),bm?'metal':'leathD');layer(.032,legs(AY+.2,AY+.27),bm?'gold':'leath')}
 if(st===0){layer(.026,legs(H+.04,H+.105),'leathD')}
 if(st===1){layer(.024,(x,y,z)=>Math.max((H+.0)-y,y-neckY(x,z,.035),armT(x,y,z,.02)),'leath');
  layer(.032,legs(H+.03,H+.1),'leathD');
  {const A=V(.21,H+.07,0),B=V(-(SX-.06),S+.6,0),dx=B.x-A.x,dy=B.y-A.y,l=Math.hypot(dx,dy),nx2=-dy/l,ny2=dx/l;layer(.03,(x,y,z)=>Math.max(Math.abs((x-A.x)*nx2+(y-A.y)*ny2)-.026,(H+.05)-y,y-(S+.66),Math.abs(x)-(SX+.02)),'leathD')}
  {const c=J.sh[0].clone().add(V(-.01,.035,0));layer(.05,(x,y,z)=>Math.max(sph(c,.14)(x,y,z),(c.y-.1)-y),'leath');layer(.058,(x,y,z)=>Math.max(ring(sph(c,.135),.012)(x,y,z),(c.y-.1)-y),'leathD')}
  layer(.017,per((A,t)=>Math.max(.07-t,t-(A.len-.012))),'leathD');layer(.024,per((A,t)=>Math.min(Math.abs(t-.085),Math.abs(t-(A.len-.04)))-.012),'leath');
  layer(.006,per((A,t)=>-.012-(t-A.len)),'glove')}
 if(st===2){layer(.022,(x,y,z)=>Math.max((H-.07)-y,y-neckY(x,z,.01),armT(x,y,z,.22)),'mail',(x,y,z,n)=>{const r=.82+.18*Math.abs(Math.sin(y*260)*Math.sin((x+z)*260));return [n*r,n*r,n*r]});
  layer(.034,legs(H+.03,H+.1),'leathD');layer(.036,legs(H+.055,H+.075),'gold');
  for(const i of [0,1]){const c=J.sh[i].clone().add(V(ARM[i].sx*.01,.035,0)),f=(x,y,z)=>Math.max(sph(c,.15)(x,y,z),(c.y-.11)-y,-ARM[i].sx*x);layer(.055,f,'metal');layer(.062,(x,y,z)=>Math.max(ring(sph(c,.145),.01)(x,y,z),(c.y-.11)-y,-ARM[i].sx*x),'gold')}
  layer(.022,per((A,t)=>Math.max(.05-t,t-(A.len-.015))),'metal');layer(.028,per((A,t)=>Math.abs(t-(A.len-.03))-.01),'gold');
  layer(.009,per((A,t)=>-.012-(t-A.len)),'leathD');
  for(const i of [0,1]){const k=J.kn[i].clone().add(V(0,0,.03));layer(.034,(x,y,z)=>Math.max(sph(k,.075)(x,y,z),Math.sign(k.x)!==Math.sign(x)?1:-1),'metal')}}
 if(st===3){layer(.014,(x,y,z)=>Math.max((H-.1)-y,y-neckY(x,z,.0),armT(x,y,z,.62)),'mail');
  const bp=(x,y,z)=>Math.max((H+.02)-y,y-(S+.6-(z>0?.03*Math.max(0,1-Math.abs(x)/.08):0)),armT(x,y,z,.02));
  layer(.038,bp,'metal',(x,y,z,n)=>{const r=1-.18*Math.exp(-((x/.012)**2))*(z>0?1:0);return [n*r,n*r,n*r]});
  layer(.044,(x,y,z)=>Math.max(ring((x2,y2,z2)=>y2-(H+.035),.012)(x,y,z),Math.abs(x)-.3,armT(x,y,z,.02)),'gold');
  layer(.046,legs(H-.14,H+.03),'metal',(x,y,z,n)=>{const r=.85+.15*(((H+.03-y)/.055)%1>.85?0:1);return [n*r,n*r,n*r]});
  for(const i of [0,1]){const sx=ARM[i].sx,c=J.sh[i].clone().add(V(sx*.015,.04,0));
   layer(.06,(x,y,z)=>Math.max(sph(c,.17)(x,y,z),(c.y-.14)-y,-sx*x),'metal');layer(.075,(x,y,z)=>Math.max(sph(c,.11)(x,y,z),(c.y-.06)-y,-sx*x),'metalD');
   layer(.067,(x,y,z)=>Math.max(ring(sph(c,.165),.01)(x,y,z),(c.y-.14)-y,-sx*x),'gold')}
  layer(.026,perU((A,t)=>Math.max(.12-t,t-(A.ul-.05))),'metal');
  for(const i of [0,1]){const c=J.el[i];layer(.034,(x,y,z)=>Math.max(sph(c,.065)(x,y,z),Math.sign(c.x)!==Math.sign(x)?1:-1),'metalD')}
  layer(.026,per((A,t)=>Math.max(.05-t,t-(A.len-.01))),'metal');layer(.031,per((A,t)=>Math.abs(t-(A.len-.025))-.009),'gold');
  layer(.013,per((A,t)=>-.01-(t-A.len)),'metal');
  layer(.028,legs(KY+.06,H-.13),'metal');
  for(const i of [0,1]){const k=J.kn[i].clone().add(V(0,0,.025));layer(.04,(x,y,z)=>Math.max(sph(k,.075)(x,y,z),Math.sign(k.x)!==Math.sign(x)?1:-1),'metalD')}
  layer(.028,legs(AY+.03,KY-.05),'metal');layer(.022,(x,y,z)=>Math.max(y-(AY+.04),Math.abs(x)-.3),'metal')}
 const inv=new Float32Array(16*16);rg.root.updateMatrixWorld(true);bones.forEach((b,i)=>inv.set(b.matrixWorld.clone().invert().elements,i*16));
 return {parts,inv}}
/* ---------------- head pieces (rigid, head-bone local) ---------------- */
export function genHead(o){const F=o.sex===1,{P}=primsFor(o.sex|0),HP=P.filter(p=>Math.hypot(p.cx,p.cy-(Hd+.12),p.cz-.02)-p.R<.25+p.k),bodyH=(x,y,z)=>evalList(HP,x,y,z);
 const hs=F?.95:1,cran=el(V(0,Hd+.19,-.01),[.088*hs,.105*hs,.1*hs]),parts=[];
 const mesh=(fn,bx,h,m,nz)=>{const {Gr,G}=sampleFn(fn,bx,h),R=nets(Gr,G,()=>fn);if(!R.I.length)return;tintR(R,(x,y,z)=>{const n=1+(m==='hair'?Math.sin(x*400+z*90)*.04+noise(x,y,z,160)*.03:noise(x,y,z,160)*(nz||.05));return [n,n,n]});for(let i=1;i<R.P.length;i+=3)R.P[i]-=Hd;parts.push({m,P:R.P,N:R.N,I:R.I,C:R.C})};
 const BX=[-.17,Hd-.36,-.2,.17,Hd+.42,.18];
 if(o.kind==='hair'){const t=o.hs|0;if(t===2)return {parts};
  const cap=(x,y,z,lift=0)=>cran.f(x,y,z)-.016-lift-(noise(x,y,z,60)*.0025+noise(x,y,z,23)*.002);
  const line=(z,front,side,back)=>{const zf=z>0?Math.min(1,z/.07):Math.max(-1,z/.08);return zf>0?side+(front-side)*zf:side+(back-side)*(-zf)};
  let fn;
  if(t===1){const back=el(V(0,Hd+.02,-.07),[.105,.22,.065]),locks=[-1,1].map(s=>rc(V(s*.083,Hd+.18,.005),V(s*.077,Hd-.07,-.025),.032,.02));
   fn=(x,y,z)=>{let d=cran.f(x,y,z)-.018-noise(x,y,z,70)*.004;d=smin(d,back.f(x,y,z),.05);for(const l of locks)d=smin(d,l.f(x,y,z),.03);const fr=Math.min(1,Math.max(0,(z-.035)/.03)),ln=(Hd-.35)+(Hd+.225-(Hd-.35))*fr;d=smax(d,ln-y,.01);return smax(d,-(bodyH(x,y,z)-.003),.004)}}
  else if(t===8){fn=(x,y,z)=>{let d=cran.f(x,y,z)-.03-noise(x,y,z,70)*.004;d=smin(d,el(V(0,Hd+.1,-.02),[.11,.1,.1]).f(x,y,z),.04);const fr=Math.min(1,Math.max(0,(z-.04)/.03)),ln=(Hd+.05)+(Hd+.215-(Hd+.05))*fr;d=smax(d,ln-y,.01);return smax(d,-(bodyH(x,y,z)-.003),.004)}}
  else if(t===4){fn=(x,y,z)=>{let d=cran.f(x,y,z)-.05-noise(x,y,z,90)*.006;d=smax(d,Math.abs(x)-.022,.008);d=smax(d,(Hd+.12)-y,.01);return smax(d,-(bodyH(x,y,z)-.003),.004)}}
  else{const extra=[];if(t===3)extra.push(rc(V(0,Hd+.22,-.105),V(0,Hd-.06,-.14),.036,.018));if(t===6)extra.push(el(V(0,Hd+.29,-.07),[.052,.05,.052]));
   if(t===7)for(let i=0;i<7;i++)extra.push(el(V((i%2?.008:-.008),Hd+.14-i*.055,-.12-i*.006),[.03-i*.002,.034,.026]));
   if(t===5)for(let i=0;i<11;i++){const a=i/11*6.283,b=.5+.35*(i%3),dx=Math.sin(a)*Math.sin(b),dy=Math.cos(b),dz=Math.cos(a)*Math.sin(b)*.9-.2,o2=V(dx*.08,Hd+.19+dy*.09,dz*.08-.01);extra.push(rc(o2,V(o2.x+dx*.09,o2.y+dy*.09+.02,o2.z+dz*.08),.03,.004))}
   fn=(x,y,z)=>{let d=cap(x,y,z);for(const e of extra)d=smin(d,e.f(x,y,z),.02);const ln=line(z,Hd+.225,Hd+.165,Hd+.075);d=smax(d,ln-y-(extra.length&&z<-.04?.4:0),.01);return smax(d,-(bodyH(x,y,z)-.003),.004)}}
  mesh(fn,BX,.0075,'hair');
  if(o.beard&&!F){const mouth=el(V(0,Hd+.078,.095),[.02,.0075,.03]);const bf=(x,y,z)=>{let d=bodyH(x,y,z)-.015-noise(x,y,z,120)*.0025;const top=Hd+.1+.02*Math.min(1,Math.max(0,(Math.abs(x)-.035)/.04));
    d=smax(d,Math.max(y-top,(Hd-.03)-y,-.005-z),.008);d=smax(d,-mouth.f(x,y,z),.006);return smax(d,-(bodyH(x,y,z)-.002),.003)};
   mesh(bf,[-.12,Hd-.07,-.04,.12,Hd+.17,.2],.0065,'hair')}}
 if(o.kind==='helm'){const t=o.helm|0;if(!t)return {parts};
  const dome=(off,cut)=>(x,y,z)=>smax(cran.f(x,y,z)-off,cut-y,.008);
  if(t===1)mesh((x,y,z)=>smax(cran.f(x,y,z)-.024,Math.max((z>.03?Hd+.205:Hd+.14)-y,-1),.01),BX,.008,'leathD',.02);
  else if(t===2){mesh(dome(.028,Hd+.19),BX,.008,'metal',.015);mesh((x,y,z)=>smax(cran.f(x,y,z)-.034,Math.abs(y-(Hd+.2))-.012,.004),BX,.008,'gold',.01);
   mesh(rc(V(0,Hd+.215,.112),V(0,Hd+.12,.122),.011,.009).f,BX,.006,'metal',.01)}
  else if(t===3){const fn=(x,y,z)=>{let d=bodyH(x,y,z)-.03;d=smax(d,(Hd+.04)-y,.01);const face=Math.max(-(z-.02),Math.abs(x)-.055,y-(Hd+.205),(Hd+.02)-y);d=smax(d,-face,.012);return smax(d,-(bodyH(x,y,z)-.006),.004)};
   mesh(fn,BX,.008,'metal',.015);mesh((x,y,z)=>smax(cran.f(x,y,z)-.037,Math.abs(x)-.012,.004)+(y<Hd+.2?1:0),BX,.007,'gold',.01)}
  else{const fn=(x,y,z)=>{let d=bodyH(x,y,z)-.034;d=smin(d,cran.f(x,y,z)-.038,.03);d=smax(d,(Hd-.01)-y,.01);const slit=Math.max(Math.abs(y-(Hd+.16))-.01,Math.abs(x)-.065,.02-z);d=smax(d,-slit,.004);
    const brv=Math.max(Math.abs(x)-.008,-(z-.04),Math.abs(y-(Hd+.09))-.05);return d};
   mesh(fn,BX,.008,'metal',.015);mesh((x,y,z)=>{const d=smax(bodyH(x,y,z)-.04,Math.abs(x)-.01,.004);return smax(d,(Hd+.02)-y,.01)},BX,.007,'gold',.01);
   if(t>=5)mesh(rc(V(0,Hd+.31,-.02),V(0,Hd+.2,-.2),.03,.012).f,[-.06,Hd+.1,-.26,.06,Hd+.38,.05],.007,'plume',.1)}}
 return {parts}}
/* ---------------- IndexedDB cache ---------------- */
let dbp=null;const db=()=>dbp||(dbp=new Promise(r=>{try{const q=indexedDB.open('dp-sculpt',1);q.onupgradeneeded=()=>q.result.createObjectStore('v');q.onsuccess=()=>r(q.result);q.onerror=()=>r(null)}catch(e){r(null)}}));
export async function cacheGet(k){const d=await db();if(!d)return null;return new Promise(r=>{try{const q=d.transaction('v').objectStore('v').get(SC_VER+'|'+k);q.onsuccess=()=>r(q.result||null);q.onerror=()=>r(null)}catch(e){r(null)}})}
export async function cachePut(k,v){const d=await db();if(!d)return;try{d.transaction('v','readwrite').objectStore('v').put(v,SC_VER+'|'+k)}catch(e){}}
/* ---------------- runtime: instantiate an actor from generated data ---------------- */
export function geoFrom(p,skinned){const g=new TH.BufferGeometry();g.setAttribute('position',new TH.BufferAttribute(p.P,3));g.setAttribute('normal',new TH.BufferAttribute(p.N,3));if(p.C)g.setAttribute('color',new TH.BufferAttribute(p.C,3));
 if(skinned){g.setAttribute('skinIndex',new TH.BufferAttribute(p.SI,4));g.setAttribute('skinWeight',new TH.BufferAttribute(p.SW,4))}g.setIndex(new TH.BufferAttribute(p.I,1));g.computeBoundingSphere();return g}
