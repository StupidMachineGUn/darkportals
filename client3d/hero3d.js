/* Hand-painted heroes in the game (the player and everyone else): turns game state (gear, creator look, actions) into the shared kit's hero. */
import * as TH from 'three';
import {KIT,GT,hero,batchHero,animHero,startAct,mkTrail,stepTrail,glowSprite,act,hnd,LIVE,ST,MOV} from './painted_kit.js';
export const SCALE=.92;
const HAIR_STYLE=['short','long','bald','pony','mohawk','spiky','bun','braid','bob'];
export const shades=(hex,d=.5,l=.4)=>{const c=new TH.Color(hex),h=x=>'#'+x.getHexString();return [h(c),h(c.clone().multiplyScalar(d)),h(c.clone().lerp(new TH.Color(0xffffff),l))]};
/* armour colour by armour level 0..8 (cloth, copper, iron, steel, wyrm, titan, mithril, dragon, celestial) */
const METAL=[null,'copper','iron','steel','wyrm','titan','mithril','dragon','celest'];
const BOOT=['leather','copper','iron','steel','wyrm','titan','mithril','dragon','celest'];
/* weapon id -> model, blade colour, built-in glow */
const WEAP={sword0:['sword','rusty'],sword1:['sword','copper'],sword2:['sword','iron'],sword3:['sword','steel'],sword4:['sword','steel',0x40e0ff],sword5:['sword','mithril',0x80c0ff],sword6:['sword','fang',0xff5030],sword7:['sword','celest',0xffe070],
 dagger1:['dagger','steel'],axe1:['axe','iron'],axe2:['axe2','steel'],axe3:['axe2','titan',0xff9030],mace1:['mace','iron'],spear1:['spear','steel'],great1:['great','steel'],
 staff:['staff',null,0xffb040,'wood'],staff1:['staff',null,0xffb040,'wood'],staff2:['staff',null,0xff6a2a,['#7a2a1a','#2a0a06','#c8603a']],staff3:['staff',null,0xc060ff,['#2a3a8a','#0c1038','#7a90e0']],staff4:['staff',null,0x70c8ff,['#a8d0e8','#4a7090','#ffffff']],staff5:['staff',null,0x9040ff,['#2c2036','#0a0610','#6a5080']],staff6:['staff',null,0xffe070,'celest'],
 anc_staff:['staff',null,0xb070ff,'ancient'],anc_axe:['axe2','ancient',0xff7030],anc_spear:['spear','ancient',0xb070ff]};
const TIERGLOW=[0,0,0x8ab8ff,0xffd870,0xe8a8ff];
/* how strong a weapon is, 0..6; rarity and enchantment (wt) add on top. Drives how much it glows. */
const POWER={sword0:0,sword1:0,axe1:.5,sword2:.5,staff:1,staff1:1,dagger1:1,mace1:1,spear1:1,sword3:1.5,staff2:2,axe2:2,great1:2,staff3:3,sword4:3,staff4:3.5,sword5:3.5,sword6:4,axe3:4,staff5:4.5,sword7:5,staff6:5,anc_staff:6,anc_axe:6,anc_spear:6};
const FX={0xff6a2a:'fire',0x70c8ff:'frost',0x80e050:'venom'};
function weaponOf(lk){if(!lk.weap)return null;const d=WEAP[lk.weap]||[/^staff/.test(lk.weap)?'staff':'sword','steel'];
 const anc=/^anc_/.test(lk.weap),pw=Math.min(8,(POWER[lk.weap]??1)+(lk.wt|0)*.8),own=anc||d[0]==='staff';
 const glow=lk.ec||(own&&d[2])||TIERGLOW[lk.wt]||d[2]||(pw>=1?0xbcd4ff:0);return {kind:d[0],blade:d[1]||'steel',wood:d[3],glow,pw,anc,fx:lk.ec?'ench':FX[d[2]]||(d[0]==='staff'?'arc':lk.wt>=3||anc?'ench':null)}}
function cfgOf(lk){if(lk.cfg)return {c:JSON.parse(JSON.stringify(lk.cfg)),w:weaponOf(lk)};const a=lk.arm,female=lk.sx===1,w=weaponOf(lk);
 const tier=a<=0?1:a===1?2:a<=3?3:a<=6?4:5,metal=METAL[a]||'steel',tint=lk.tint?shades(lk.tint,.3,.45):null,cloth=tint||['white','red','blue','blue','green','red','blue','black','white'][Math.max(0,a)];
 const c={race:female?'humanF':'human',skin:'own',skinC:shades(lk.sk,.62,.45),hair:shades(lk.hc,.45,.3),hstyle:HAIR_STYLE[lk.hs]||'short',beard:!female&&lk.bd?shades(lk.hc,.45,.3):null,
  face:{f:female?1:0,brow:shades(lk.hc,.45)[1],iris:'#3a6ab0'},chest:[cloth,'cloth'],pants:['leather','leather'],boots:['dleather','leather'],trim:tier>=4?'gold':tier===3?'gold':'leather'};
 if(tier===1){c.chest=[tint||'white','cloth']}
 if(tier===2)Object.assign(c,{chest:['leather','leather'],plate:metal,pauld:{c:metal,k:'metal',r:.18},pants:['dleather','leather'],cape:tint||'leather',tassets:null});
 if(tier>=3)Object.assign(c,{plate:metal,tassets:metal,pauld:{c:metal,r:tier===3?.23:tier===4?.27:.3,layers:tier===3?1+(a>2):tier===4?2:3},gaunt:metal,greaves:metal,cape:tint||(tier===3?'blue':tier===4?'red':a===7?'black':'white')});
 if(tier===3&&a>=3)c.tabard=tint||'blue';
 if(tier>=4){c.pauld.spikes=a===7?'black':metal;c.pauld.spikes2=tier===4?4:5;if(a>=5)c.tabard=tint||(a===6?'blue':'red')}
 if(a===6)c.pglow=0x60a0ff;if(a===7)c.pglow=0xff5020;if(a===8){c.pglow=0xffe080;c.aura=0xffe8a0;c.pauld.gem=0xfff0b0;delete c.tabard}
 if(lk.boots>=2){c.greaves=BOOT[lk.boots]}else if(lk.boots>=0)c.boots=[BOOT[lk.boots],'leather'];
 const h=lk.helm;if(h>=0){c.helm=h<2?'cap':h<4?'open':h===6?'horned':'full';c.helmC=BOOT[h];if(h>=7){c.plume=h===7?'red':'white';c.eyeGlow=h===7?0xff7030:0xffe080}}
 if(w){c.weapon=w.kind;c.wopt={blade:w.blade,glow:w.glow||undefined,guard:{sword0:'rusty',sword1:'copper',sword2:'iron',sword3:'steel',axe1:'iron',mace1:'iron',dagger1:'iron',spear1:'iron'}[lk.weap]||'gold',wood:w.wood,pw:w.pw,anc:w.anc,gem:'red'}}
 else c.weapon='none';
 c.moves=movesOf(w);
 return {c,w}}
const movesOf=w=>!w?'melee':/staff/.test(w.kind)?'staff':/great|axe2|spear/.test(w.kind)?'two':'melee';
/* everything that changes the model; a new key rebuilds the hero */
export function heroLook(lite){const ap=(P&&P.app)||{},w=eqE('w'),a=eqId('a'),db=Math.min(9,Math.floor(lv('defense')/10));
 return {sx:ap.sx|0,hs:ap.hs!=null?ap.hs:5,hc:ap.hc||'#3a2a1a',sk:ap.sk||'#d9a47e',bd:ap.bd?1:0,arm:a?armLv(a):-1,helm:(ap.nh||G3.ccs)?-1:eqTier('h'),boots:eqTier('b'),
  weap:eqId('w')||null,wt:wTier(w),ec:w&&w.ench?encOf(w.ench):0,tint:!a||!db?null:db===9?'#ffe9a0':TINTS[db],lite:lite?1:0}}
const ENC={atk:0xff4a3a,def:0x4a8aff,mag:0xc060ff,hp:0x44e068,mp:0x40c8ff,crit:0xffd040,spd:0xeeeeff};
const encOf=e=>ENC[typeof e==='string'?e:(e.k||e.t||e.type||e.s)]||0xffd060;
export function makeHero(scene,lk){KIT.lite=!!lk.lite;const {c,w}=cfgOf(lk);if(w){c.weapon=w.kind;c.wopt=c.wopt||{blade:w.blade,glow:w.glow||undefined,pw:w.pw,anc:w.anc,guard:'iron',gem:'red'};c.moves=c.moves||movesOf(w)}const B=hero(c);
 const sc=SCALE*(lk.sc||1),space=new TH.Group();space.scale.setScalar(sc);scene.add(space);space.add(B.root);
 B.root.traverse(m=>{if(m.isMesh){m.castShadow=m.receiveShadow=true}});batchHero(B,space);
 const h={B,space,scene,lk,sc,key:JSON.stringify(lk),x:0,z:0,face:0,spd:0,turn:0,acc:0,ph:0,tt:0,hop:.35,seed:0,act:null,q:null,combo:0,comboT:0,seen:null,aura:[]};
 if(!lk.lite&&w&&w.kind!=='staff'){h.trail=mkTrail(scene,B);h.trail.fade=9;h.trail.a=.42}
 if(!lk.lite){h.orb=glowSprite('#88ccff',.55);h.orb.visible=false;space.add(h.orb)}
 if(!lk.lite&&c.aura)for(let i=0;i<7;i++){const s=glowSprite(c.aura,.22);space.add(s);h.aura.push(s)}
 if(w&&B.w&&w.fx){const u=B.w.userData;u.fx=w.fx;u.pulse=[];u.tip=new TH.Vector3(...B.tip);u.col=w.glow||0xffc860;h.wm=B.w}
 return h}
export function disposeHero(h){h.scene.remove(h.space);if(h.trail){h.scene.remove(h.trail.m);h.trail.m.geometry.dispose();h.trail.m.material.dispose()}
 h.space.traverse(o=>{if(o.isMesh){o.geometry.dispose();if(o.userData.dyn&&o.material.isMeshBasicMaterial){o.material.dispose();h.B.fc.t.forEach(t=>t.dispose())}}else if(o.isSprite)o.material.dispose();else if(o.isLine){o.geometry.dispose();o.material.dispose()}});
 if(h.cape){h.cape.m.material.map.dispose();h.cape.m.material.dispose()}h.B.skel.dispose()}
/* carry position and motion over to a rebuilt hero so changing gear does not snap */
export function adopt(h,o){for(const k of ['x','z','face','spd','ph','tt','wx','wy','last','dir','combo','comboT','seen','dead'])h[k]=o[k];h.act=null}
/* ---------- moves the lab does not have: casting with a free hand, healing ---------- */
const FREE={};
function freeAct(style,n){const k=style+n;if(FREE[k])return FREE[k];
 /* a two-handed weapon drops to the side while one hand casts */
 const w=style==='two'?hnd([-.5,.22,.14],[-.35,.25,.9],[.1,.95,-.25]):ST[style].w;return FREE[k]=n==='cast'?act(style,.7,.24,.5,[0,.01,0],[[0,LIVE],
   [.13,{tor:[-.14,.6,0],w,l:hnd([.5,.92,-.12],[0,.8,.6],[0,.6,-.8]),crouch:.14,lunge:-.3},'out'],
   [.24,{tor:[.18,-.55,0],w,l:hnd([.14,.68,.72],[0,.2,1],[0,1,-.2]),crouch:.32,lunge:.8},'in'],
   [.46,{tor:[.16,-.58,0],w,l:hnd([.14,.68,.7],[0,.2,1],[0,1,-.2]),crouch:.3,lunge:.8},'out'],[.7,LIVE,'io']],{free:1,proj:'orb'})
  :act(style,.85,.3,.6,[0,.01,0],[[0,LIVE],
   [.3,{tor:[-.14,0,0],w,l:hnd([.66,.98,.16],[0,1,.1],[0,.1,-1]),crouch:-.02,sq:1.03},'out'],
   [.58,{tor:[-.14,0,0],w,l:hnd([.68,1.0,.14],[0,1,.1],[0,.1,-1]),crouch:-.02,sq:1.03},'lin'],[.85,LIVE,'io']],{free:1,proj:'orb'})}
/* fit a move into `len` seconds with the strike landing after `strike` seconds */
function timed(h,n,A,len,strike){const hit=[].concat(A.hit)[0],warp=t=>t<strike?t/strike*hit:hit+(t-strike)/Math.max(.05,len-strike)*(A.dur-hit);
 const a=startAct(h,n,{A,warp,len,run:n!=='jump'});h.fadeT=.08;return a}
function trigger(h,k,dur,strike){const sty=h.B.moves,staff=sty==='staff';
 if(k==='atk'||k==='work'){const L=MOV[sty].atk;h.combo=h.tt-h.comboT<1.6?(h.combo+1)%L.length:0;h.comboT=h.tt;const n=L[h.combo];timed(h,n,MOV[sty][n],dur,strike||Math.min(.17,dur*.32))}
 else if(k==='cast'){const len=Math.max(.45,Math.min(.75,dur));if(staff){const n=(h.combo=(h.combo+1)%2)?'c1':'c2';timed(h,n,MOV.staff[n],len,.18)}else timed(h,'cast',freeAct(sty,'cast'),len,.16)}
 else if(k==='mend')timed(h,'mend',freeAct(sty,'mend'),.75,.26);
 else if(k==='jump'){h.fadeT=.08;startAct(h,'jump',{len:.55,warp:t=>t/.55*.8})}}
const turnTo=(h,a,dt,rate)=>{const d=Math.atan2(Math.sin(a-h.face),Math.cos(a-h.face)),s=d*(1-Math.exp(-dt*rate));h.face+=s;return dt>0?s/dt:0};
/* S = what the game says about this person: {x,y,dir,dead, n (event counter), ev:{k,dur,x,y,c}, work} */
export function stepGameHero(h,S,now){const dt=Math.min(.1,Math.max(0,(now-(h.last||now))/1000)),sc=h.sc;KIT.lite=!!h.lk.lite;
 const first=h.wx==null;h.last=now;if(first){h.wx=S.x;h.wy=S.y;h.dir=S.dir|0;const v=DIR[S.dir|0]||[0,1];h.face=Math.atan2(v[0],v[1])}
 let dx=S.x-h.wx,dy=S.y-h.wy,d=Math.hypot(dx,dy);h.wx=S.x;h.wy=S.y;
 const ev=h.seen!=null&&S.n!==h.seen?S.ev:null;h.seen=S.n;
 /* a jump moves the player at once: the model flies the distance */
 if(ev&&ev.k==='jump'){h.jx=-dx;h.jy=-dy;h.jt=0;d=0;dx=dy=0}
 else if(d>1.5){h.ft=null;if(h.cape)h.cape.p=null;h.act=null;h.spd=0;d=0;dx=dy=0}
 let ox=0,oy=0;if(h.jt!=null){h.jt+=dt;const k=Math.min(1,Math.max(0,(h.jt-.07)/.33)),e=k*k*(3-2*k);ox=h.jx*(1-e);oy=h.jy*(1-e);if(k>=1)h.jt=null}
 h.x=(S.x+ox)/sc;h.z=(S.y+oy)/sc;
 const raw=dt>0?Math.min(5.6,d/dt/sc):0,ps=h.spd;if(dt>0)h.spd+=(raw-h.spd)*(1-Math.exp(-dt*(raw>h.spd?14:18)));if(h.spd<.05&&!raw)h.spd=0;
 h.acc+=(Math.max(-12,Math.min(12,dt>0?(h.spd-ps)/dt:0))-h.acc)*(1-Math.exp(-dt*8));
 if(S.dead){if(h.dead==null){h.dead=0;h.act=null;h.q=null}else h.dead+=dt}else h.dead=undefined;
 if(h.dead==null){if(ev){h.hop=ev.k==='jump'?1:.35;trigger(h,ev.k,ev.dur,ev.strike);if(ev.k==='cast'||ev.k==='mend'){h.orbT=0;h.orbLen=h.act.len;if(h.orb)h.orb.material.color.set(ev.c||'#8cf')}h.aim=ev.x!=null?[ev.x,ev.y]:null}
  /* chopping and mining have no game event: swing while the work runs */
  const wk=S.work;if(!ev&&!h.act&&wk&&(wk.kind==='chop'||wk.kind==='mine')&&d<.001){const r=wk.ref;h.aim=r?[r.x+.5,r.y+.5]:null;h.hop=.35;trigger(h,'work',.8)}}
 let turn=0;const mf=d>.002?Math.atan2(dx,dy):null;
 if(h.dead!=null){}
 else if(h.act&&h.aim&&h.act.n!=='jump'){turn=turnTo(h,Math.atan2(h.aim[0]-S.x,h.aim[1]-S.y),dt,22)}
 else if(mf!=null)turn=turnTo(h,mf,dt,13);
 else if((S.dir|0)!==h.dir||h.act){const v=DIR[S.dir|0];if(v)turn=turnTo(h,Math.atan2(v[0],v[1]),dt,13);if(!v||Math.abs(Math.atan2(v[0],v[1])-h.face)<.05)h.dir=S.dir|0}
 if(mf!=null){h.dir=S.dir|0}
 h.back=mf!=null&&Math.cos(mf-h.face)<-.2;
 h.turn+=(turn-h.turn)*(1-Math.exp(-dt*8));
 animHero(h,dt);h.fire=null;
 if(h.trail)stepTrail(h,dt);
 /* spell light in the casting hand */
 if(h.orb){const on=h.orbT!=null&&h.dead==null;if(on){h.orbT+=dt;const k=h.orbT/h.orbLen;if(k>=1)h.orbT=null;h.B.lH.updateWorldMatrix(true,false);h.orb.position.set(0,-.1,0).applyMatrix4(h.B.lH.matrixWorld);h.space.worldToLocal(h.orb.position);h.orb.material.opacity=Math.sin(Math.min(1,k)*Math.PI)}h.orb.visible=on&&h.B.moves!=='staff'}
 h.B.pulse.forEach((s,j)=>{const o=s.userData.orbit;if(o){const a=o.a+h.tt*o.sp;s.position.set(Math.cos(a)*o.r,Math.sin(a)*o.r,o.z+Math.sin(a*1.7+o.a)*o.dz)}if(s.isSprite){const q=1+.15*Math.sin(h.tt*5+j);s.scale.setScalar((s.userData.s0||(s.userData.s0=s.scale.x))*q)}});
 h.aura.forEach((s,i)=>{const k=(h.tt*.45+i/h.aura.length)%1,a=i*2.4+h.tt*.6;s.position.set(h.x+Math.cos(a)*.55,.1+k*1.7,h.z+Math.sin(a)*.55);s.material.opacity=Math.sin(k*Math.PI)*.8})}
