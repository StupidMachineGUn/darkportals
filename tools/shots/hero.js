/* Test bench for the in-game hero: mocked game state, stepped clock, tiled contact sheet. Run through hero.py. */
import * as TH from 'three';
import {heroLook,makeHero,disposeHero,adopt,stepGameHero} from '../../client3d/hero3d.js';
const W=window,gear={};
W.P={app:{sx:0,hs:0,hc:'#3a2a1a',sk:'#d9a47e',bd:1},x:10,y:10,dir:0,dead:0};W.DIR=[[0,1],[-1,0],[1,0],[0,-1]];W.G3={};W.TINTS=[null,'#5ac85a','#5a9aff','#b46aff','#ff9a1a','#ff4a4a','#4af0ff','#ffd34a','#ff7ad9'];
let work=null;W.HEV={n:0,k:'',dur:0,x:null,y:null,work:()=>work};
W.eqId=k=>gear[k]||null;W.eqE=k=>gear[k]?{id:gear[k],ench:k==='w'?gear.ench:null}:null;W.armLv=id=>({arm0:0,arm1:1,arm2:2,arm3:3,scalearm:4,arm4:5,arm5:6,arm6:7,arm7:8})[id]||0;
W.eqTier=k=>gear[k]?+gear[k].replace(/\D/g,''):-1;W.wTier=()=>gear.wt|0;W.lv=()=>gear.def||1;
const R=new TH.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});document.body.style.margin=0;document.body.appendChild(R.domElement);R.setSize(innerWidth,innerHeight);R.shadowMap.enabled=true;R.shadowMap.type=TH.PCFShadowMap;R.toneMapping=TH.ACESFilmicToneMapping;R.toneMappingExposure=.95;
const scene=new TH.Scene();scene.background=new TH.Color(0x2a3a30);const hemi=new TH.HemisphereLight(0x8fa8b8,0x22301c,1),sun=new TH.DirectionalLight(0xffd9a8,1.5);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);Object.assign(sun.shadow.camera,{left:-4,right:4,top:4,bottom:-4});scene.add(hemi,sun,sun.target);
const gr=new TH.Mesh(new TH.PlaneGeometry(400,400),new TH.MeshLambertMaterial({color:0x6a5a40}));gr.rotation.x=-Math.PI/2;gr.receiveShadow=true;scene.add(gr);
let H=null,now=1000;const cam=new TH.PerspectiveCamera(30,1,.1,200);
function sync(){const lk=heroLook(!!gear.lite),key=JSON.stringify(lk);if(!H||H.key!==key){const o=H;H=makeHero(scene,lk);if(o){adopt(H,o);disposeHero(o)}}}
W.T={
 gear(g){for(const k in gear)delete gear[k];Object.assign(gear,g)},
 reset(){if(H){disposeHero(H);H=null}Object.assign(P,{x:10,y:10,dir:0,dead:0});work=null;HEV.n++;HEV.k='';sync();T.step(40)},
 ev(k,dur,x,y){HEV.n++;HEV.k=k;HEV.dur=dur;HEV.x=x;HEV.y=y},
 step(n,vx=0,vy=0){for(let i=0;i<n;i++){now+=1000/60;P.x+=vx/60;P.y+=vy/60;if(P.dead)P.dead=Math.max(.01,P.dead-1/60);sync();stepGameHero(H,{x:P.x,y:P.y,dir:P.dir,dead:P.dead,n:HEV.n,ev:HEV,work:HEV.work()},now)}},
 cell(i,cols,rows,yaw=.5,dist=6.2){const w=innerWidth/cols,h=innerHeight/rows,x=(i%cols)*w,y=innerHeight-h-Math.floor(i/cols)*h;cam.aspect=w/h;cam.updateProjectionMatrix();
  cam.position.set(P.x+Math.sin(yaw)*dist,dist*.45+1,P.y+Math.cos(yaw)*dist);cam.lookAt(P.x,.95,P.y);sun.position.set(P.x-3,6,P.y+4);sun.target.position.set(P.x,0,P.y);
  R.setViewport(x,y,w,h);R.setScissor(x,y,w,h);R.setScissorTest(true);R.render(scene,cam)},
 info(){return {calls:R.info.render.calls,tris:R.info.render.triangles,geo:R.info.memory.geometries,tex:R.info.memory.textures,hand:H.wm?1:0}}};
