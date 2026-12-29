/* Everyone who is not the player: other players, bots and guards as hand-painted heroes.
   (Shopkeepers live inside buildings, which are drawn in 2D, so they are not here.)
   The closest few get the full model (cloth cape, weapon trail, shadows); the rest a light one that animates less often. */
import {KIT} from './painted_kit.js';
import {makeHero,disposeHero,adopt,stepGameHero,shades} from './hero3d.js';
const NEAR=[0,3,6],MAX=[10,16,24];/* per quality Low, Medium, High */
/* ---------- looks ---------- */
const hash=s=>{let h=7;for(const c of String(s))h=(h*31+c.charCodeAt(0))>>>0;return h};
const SKINS=['#e8b890','#d9a47e','#c08458','#8a5a38','#f0c8a0'],HAIRS=['#3a2a1a','#6a3a1a','#1a1410','#b8863a','#8a3a22','#5a4a3a'];
const WOMEN=/^(Rosa|Elder|Vessa|Morgaine|Mara|Sela|Ilsa|Nyra|Tamsin|Mira|Lyra|Nyx)/;
function folk(name,o){const s=hash(name),f=o.f!=null?o.f:WOMEN.test(name)?1:0,sk=o.sk||SKINS[s%SKINS.length],hc=o.hc||HAIRS[(s>>3)%HAIRS.length],hr=shades(hc,.45,.3);
 return Object.assign({race:f?'humanF':'human',skin:'own',skinC:shades(sk,.62,.45),hair:hr,hstyle:f?['bun','braid','long','bob','pony'][s%5]:['short','short','spiky','pony','bald'][s%5],
  face:{f,brow:hr[1],iris:['#3a6ab0','#4a7a3a','#5a3a20'][s%3]},pants:['dleather','leather'],boots:['dleather','leather'],trim:'leather',weapon:'none',moves:'melee',
  beard:!f&&s%4===0?hr:null},o.c||{})}
const cloth=(col,kind)=>[shades(col,.45,.3),kind||'cloth'];
export function guardLook(gd){if(gd.gob)return {cfg:folk('gob'+(gd.hx|0),{f:0,sk:'#7fbf4a',c:{race:'orc',ears:1,hstyle:'bald',beard:null,chest:cloth('#6a4a22','leather'),pants:['leather','leather'],helm:null,pauld:{c:'leather',k:'leather',r:.17}}}),weap:'axe1',wt:0,sc:.8};
 return {cfg:folk('guard'+(gd.hx*7+gd.hy|0),{f:0,c:{chest:cloth('#7a2a22'),plate:'steel',tabard:shades('#a02a22',.45,.35),tassets:'steel',pauld:{c:'steel',r:.22,layers:1},gaunt:'steel',greaves:'steel',helm:'open',helmC:'steel',cape:shades('#a02a22',.45,.3),trim:'gold',hstyle:'short'}}),weap:'spear1',wt:0}}
export function botLook(b){const col=b.col||'#4a6a9a',job=(b.top&&b.top[0])||'melee',s=hash(b.name),c={chest:cloth(col),pauld:{c:'leather',k:'leather',r:.18}};let weap='sword0';
 if(job==='magic'){Object.assign(c,{robe:cloth(col),helm:'hood',helmC:shades(col,.45,.3),pauld:null});weap='staff1'}
 else if(job==='defense'){Object.assign(c,{plate:'iron',tabard:shades(col,.45,.3),pauld:{c:'iron',r:.23,layers:1},gaunt:'iron',greaves:'iron',helm:'open',helmC:'iron'});weap='sword2'}
 else if(job==='melee')Object.assign(c,{chest:['leather','leather'],tabard:shades(col,.45,.3),cape:shades(col,.45,.3),pauld:{c:'iron',k:'metal',r:.2}}),weap='sword3';
 else if(job==='mining'){c.helm='cap';c.helmC='iron';weap='axe1'}
 else if(job==='woodcut'){weap='axe1';c.hat='straw'}
 else if(job==='fishing'){c.hat='straw';weap='dagger1'}
 else {c.cape=shades(col,.45,.3);weap='dagger1'}
 return {cfg:folk(b.name,{c}),weap,wt:0}}
export function netLk(o){const l=o.lk||{},n=(v,d)=>v==null?d:v|0;return {sx:l.sx|0,hs:n(l.hs,5),hc:l.hc||'#3a2a1a',sk:l.sk||'#d9a47e',bd:l.br?1:0,arm:n(l.a,0),helm:n(l.h,-1),boots:n(l.b,-1),
 weap:l.w||null,wt:l.wt|0,ec:0,tint:l.ta||null}}
/* ---------- the crowd ---------- */
export function makeCrowd(scene){const REC=new Map(),POOL=[];let frame=0;
 const stash=h=>{h.space.visible=false;if(h.trail)h.trail.m.visible=false;POOL.push(h);while(POOL.length>10)disposeHero(POOL.shift())};
 const fromPool=key=>{const i=POOL.findIndex(h=>h.key===key);if(i<0)return null;const h=POOL.splice(i,1)[0];h.wx=h.last=null;h.seen=null;h.act=h.q=h.dead=h.jt=h.orbT=h.aim=undefined;h.act=null;h.q=null;h.spd=0;h.ft=null;if(h.cape)h.cape.p=null;h.space.visible=true;return h};
 /* list: [{o,d2,sig,make,x,y,dir,dead,sw,cast,aim,work}] */
 function update(list,now,qLv,fx){frame++;list.sort((a,b)=>a.d2-b.d2);let drawn=0,build=null,rank=0;
  for(const e of list){if(drawn>=MAX[qLv])break;let r=REC.get(e.o);
   if(e.dead&&(!r||!r.h||r.h.dead>2.5))continue;
   drawn++;if(!r)REC.set(e.o,r={jn:e.jn,h:null,n:0,ev:null,sw:e.sw,near:false,sig:null});r.seen=frame;
   r.near=rank<NEAR[qLv]&&e.d2<(r.near?110:70);rank++;
   if(e.sw>r.sw+.04){r.n++;r.ev=e.cast?{k:'cast',dur:.55,c:e.cc||'#8cf'}:{k:'atk',dur:.55};if(e.aim){r.ev.x=e.aim[0];r.ev.y=e.aim[1]}}r.sw=e.sw;
   if(e.jn!==r.jn){r.jn=e.jn;r.n++;r.ev={k:'jump',dur:.55}}
   const sig=(r.near?'N':'F')+e.sig;
   if(r.sig!==sig){const pri=r.h?1:0;if(!build||pri<build.pri)build={e,r,sig,pri}}}
  /* building a model costs some milliseconds: one per frame */
  if(build){const {e,r,sig}=build,lk=e.make();lk.lite=r.near?0:1;const key=JSON.stringify(lk),old=r.h;
   if(!old||old.key!==key){let h=fromPool(key);if(!h){h=makeHero(scene,lk);if(!r.near)h.space.traverse(m=>{m.castShadow=false})}
    if(old){adopt(h,old);h.seen=old.seen;stash(old)}r.h=h}r.sig=sig}
  let i=0;
  for(const [o,r] of REC){if(r.seen!==frame){if(r.h)stash(r.h);REC.delete(o);continue}}
  for(const e of list){const r=REC.get(e.o),h=r&&r.h;i++;if(!h)continue;
   h.space.visible=true;if(h.trail)h.trail.m.visible=true;
   const busy=r.near||h.wx==null||h.act||h.spd>0||e.dead||r.n!==h.seen&&h.seen!=null||Math.abs(e.x-h.wx)+Math.abs(e.y-h.wy)>.001;
   if(!busy&&(frame+i)%3)continue;
   stepGameHero(h,{x:e.x,y:e.y,dir:e.dir,dead:e.dead,n:r.n,ev:r.ev,work:e.work},now);
   if(r.near&&h.wm&&fx)fx(h.wm)}}
 return {update,size:()=>({live:REC.size,pool:POOL.length,near:[...REC.values()].filter(r=>r.near&&r.h).length}),get:o=>REC.get(o)}}
