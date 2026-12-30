/* ---------- state ---------- */
let P,E=[],bots=[],proj=[],floats=[],parts=[],boss=null,clock=0,bossTimer=75,cam={x:CX,y:CY+2};
const input={x:0,y:0,run:false,atk:false};
const DIR=[[0,1],[-1,0],[1,0],[0,-1]];
const Net={h:{},on(t,f){(this.h[t]=this.h[t]||[]).push(f)},emit(t,d){(this.h[t]||[]).forEach(f=>f(d))},
  send(t,d){/* SERVER PHASE: ws.send(JSON.stringify({t,d})) – local build just echoes */Net.emit('sent:'+t,d)}};
Net.on('chat',m=>chat(`<b style="color:${m.col||'#9cf'}">${m.from}:</b> ${m.text}`));
function chat(html){const c=$('#chat'),d=document.createElement('div');d.innerHTML=html;c.appendChild(d);while(c.children.length>7)c.firstChild.remove();setTimeout(()=>d.remove(),14000)}
const sys=(t,c='#ffd36b')=>chat(`<span style="color:${c}">${t}</span>`);
function toast(t,c){const e=$('#toast');e.textContent=t;e.style.color=c||'';e.style.transition='none';e.style.opacity=1;e.style.transform='translate(-50%,0)';requestAnimationFrame(()=>{e.style.transition='opacity 1.6s .6s,transform 2.2s';e.style.opacity=0;e.style.transform='translate(-50%,-30px)'})}
/* audio */
let AC,muted=false;
const VOL={sfx:1,mus:1};try{const a=localStorage.getItem('dp.vs'),b=localStorage.getItem('dp.vm');if(a!=null)VOL.sfx=+a;if(b!=null)VOL.mus=+b}catch(e){}
function setVol(k,v){v=Math.max(0,Math.min(1,v/100));VOL[k]=v;try{localStorage.setItem(k==='sfx'?'dp.vs':'dp.vm',v)}catch(e){}if(k==='mus'&&typeof MG!=='undefined'&&MG&&AC)MG.gain.setTargetAtTime(v,AC.currentTime,.05)}
function tone(f,d,ty='square',v=.06,delay=0,f2){if(muted||VOL.sfx<=0)return;v*=VOL.sfx;try{AC=AC||new(window.AudioContext||window.webkitAudioContext)();const t=AC.currentTime+delay,o=AC.createOscillator(),g=AC.createGain();o.type=ty;o.frequency.setValueAtTime(f,t);if(f2)o.frequency.exponentialRampToValueAtTime(f2,t+d);g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(g).connect(AC.destination);o.start(t);o.stop(t+d)}catch(e){}}
/* a cute little "haa / huu / hoo": a buzzy voice through two vowel filters */
const VOWELS=[[850,1300],[380,820],[520,900]];let ouchT=0;
function ouch(base=430){if(muted||VOL.sfx<=0||performance.now()-ouchT<140)return;ouchT=performance.now();try{AC=AC||new(window.AudioContext||window.webkitAudioContext)();const t=AC.currentTime+.07,d=.2,f=base*(.9+Math.random()*.25),v=VOWELS[Math.floor(Math.random()*3)],o=AC.createOscillator(),g=AC.createGain();o.type='sawtooth';o.frequency.setValueAtTime(f,t);o.frequency.linearRampToValueAtTime(f*1.18,t+.05);o.frequency.exponentialRampToValueAtTime(f*.72,t+d);g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(.3*VOL.sfx,t+.03);g.gain.exponentialRampToValueAtTime(.0001,t+d);for(const q of v){const b=AC.createBiquadFilter();b.type='bandpass';b.frequency.value=q;b.Q.value=5;o.connect(b);b.connect(g)}g.connect(AC.destination);o.start(t);o.stop(t+d)}catch(e){}}
const cling=()=>{tone(2650,.09,'sine',.05);tone(3970,.13,'sine',.028);tone(5300,.05,'triangle',.015)};
/* the death noise: a low rattling raspberry with a squeak at the end */
function fart(){if(muted||VOL.sfx<=0)return;try{AC=AC||new(window.AudioContext||window.webkitAudioContext)();const t=AC.currentTime,d=.85,o=AC.createOscillator(),l=AC.createOscillator(),lg=AC.createGain(),am=AC.createGain(),lp=AC.createBiquadFilter(),g=AC.createGain();o.type='sawtooth';o.frequency.setValueAtTime(125,t);o.frequency.linearRampToValueAtTime(82,t+.25);o.frequency.linearRampToValueAtTime(105,t+.45);o.frequency.exponentialRampToValueAtTime(52,t+d);l.type='square';l.frequency.setValueAtTime(34,t);l.frequency.linearRampToValueAtTime(17,t+d);lg.gain.value=.45;am.gain.value=.55;l.connect(lg).connect(am.gain);lp.type='lowpass';lp.frequency.value=620;lp.Q.value=4;g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(.22*VOL.sfx,t+.04);g.gain.setValueAtTime(.2*VOL.sfx,t+.6);g.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(am).connect(lp).connect(g).connect(AC.destination);o.start(t);l.start(t);o.stop(t+d);l.stop(t+d);tone(230,.13,'sawtooth',.035,d+.03,390)}catch(e){}}
const SFX={hit:p=>{cling();ouch(p)},fart,miss:()=>tone(500,.07,'triangle',.04,0,300),crit:p=>{cling();tone(1980,.16,'sine',.045,.02);tone(300,.1,'sawtooth',.05,0,80);ouch(p&&p*1.15)},
 lvl:()=>[523,659,784,1047].forEach((f,i)=>tone(f,.25,'triangle',.08,i*.1)),pick:()=>tone(880,.08,'triangle',.05,0,1320),chop:()=>tone(120,.06,'square',.06,0,80),
 splash:()=>tone(700,.15,'sine',.04,0,200),bolt:()=>tone(900,.18,'sawtooth',.04,0,200),hurt:()=>tone(150,.2,'sawtooth',.08,0,50),heal:()=>{tone(660,.15,'sine',.05);tone(880,.2,'sine',.05,.1)},bawk:()=>{tone(520,.07,'square',.04,0,780);tone(430,.1,'square',.04,.08,300)},baa:()=>{tone(330,.32,'sawtooth',.035,0,290);tone(335,.32,'square',.015,0,285);tone(300,.16,'sawtooth',.03,.3,250)},boss:()=>[110,98,82].forEach((f,i)=>tone(f,.5,'sawtooth',.09,i*.35))};
const sfx=(k,a)=>SFX[k]&&SFX[k](a);
/* big things grunt low, small ones squeak */
const ouchPitch=e=>{const h=(e&&(e.mhp||e.hp))||50;return h>1200?230:h>300?330:h>60?430:540};
/* ---------- player ---------- */
let UID=1000;const uid=()=>++UID;
const newPlayer=name=>{const s0={id:'sword0',n:1,u:uid()},a0={id:'arm0',n:1,u:uid()};return{name,x:CX+.5,y:CY+1.5,hp:30,mp:15,st:30,xp:Object.fromEntries(SK.map(s=>[s[0],0])),inv:[{id:'bread',n:3},{id:'ipotion',n:2},s0,a0],gold:25,eq:{w:s0.u,a:a0.u,h:null,b:null},q:{},done:{},kills:0,play:0,dir:0}};
const lv=k=>lvOf(P.xp[k]);
const TITLES={melee:['Fighter','Swordsman','Warlord','Blademaster'],defense:['Defender','Sentinel','Bulwark','Iron Titan'],magic:['Apprentice','Mage','Sorcerer','Archmage'],agility:['Runner','Scout','Pathfinder','Windwalker'],vitality:['Hardy One','Survivor','Unyielding','Immortal'],woodcut:['Woodcutter','Lumberjack','Forester','Treewarden'],mining:['Digger','Miner','Delver','Stonebreaker'],fishing:['Angler','Fisherman','Seafarer','Sea Lord'],cooking:['Cook','Chef','Gourmet','Master Chef'],crafting:['Smith','Blacksmith','Armorer','Grandsmith']};
const PAIRS={'defense+melee':'Knight','magic+melee':'Spellblade','agility+melee':'Duelist','agility+magic':'Trickster','defense+vitality':'Juggernaut','crafting+mining':'Artisan','cooking+fishing':'Seaside Chef','defense+magic':'Warmage','crafting+woodcut':'Carpenter'};
function titleOf(xp){const a=SK.map(s=>[s[0],lvOf(xp[s[0]]||0)]).sort((p,q)=>q[1]-p[1]);const [k1,l1]=a[0],[k2,l2]=a[1];if(l1<10)return null;
 if(l2>=10&&l2>=l1*.7){const pk=[k1,k2].sort().join('+');if(PAIRS[pk])return PAIRS[pk]}return TITLES[k1][l1>=75?3:l1>=50?2:l1>=25?1:0]}
const TINTS=[null,'#5ac85a','#5a9aff','#b46aff','#ff9a1a','#ff4a4a','#4af0ff','#ffd34a','#ff7ad9'];
function hsl2hex(h,s,l){const f=n=>{const k=(n+h/30)%12,a=s*Math.min(l,1-l);return Math.round(255*(l-a*Math.max(-1,Math.min(k-3,9-k,1))))};return '#'+((1<<24)+(f(0)<<16)+(f(8)<<8)+f(4)).toString(16).slice(1)}
function shade(hex,f){const n=parseInt(hex.slice(1),16),r=Math.min(255,Math.round((n>>16&255)*f)),g2=Math.min(255,Math.round((n>>8&255)*f)),b2=Math.min(255,Math.round((n&255)*f));return '#'+((1<<24)+(r<<16)+(g2<<8)+b2).toString(16).slice(1)}
function tintFor(l){const t=Math.min(9,Math.floor(l/10));return !t?null:t===9?hsl2hex((clock*60)%360,.8,.6):TINTS[t]}
const wTier=s=>s?Math.min(4,(s.rar?(s.rar|0)+1:0)+(s.ench?1:0)):0,icoG=s=>{const e=ITEMS[s.id].e,t=ITEMS[s.id].slot?wTier(s):0;return t&&typeof e==='string'&&e.startsWith('<img')?e.replace('class="ico"','class="ico g'+t+'"'):e};
const eqTint=()=>{const w=eqE('w'),a=eqE('a');return{tw:w?tintFor(ITEMS[w.id].mag?lv('magic'):lv('melee')):null,ta:a?tintFor(lv('defense')):null}};

const maxHp=()=>20+lv('vitality')*5+lv('defense')*2+G().hp,maxSt=()=>20+lv('agility')*4,maxMp=()=>10+lv('magic')*4+G().mp;
const RM=[1,1.25,1.5,2],RF=[0,1,2,4],RARC=['#e8e0d0','#5aa8ff','#b46aff','#ff9a1a'],RARN=['','Rare ','Unique ','Legendary '],RVAL=[1,2.5,6,20];
const ENCH={atk:['Might','ATK'],def:['Warding','DEF'],mag:['Sorcery','MAG'],hp:['Vitality','HP'],mp:['the Mind','MP'],crit:['Precision','CRIT%'],spd:['Swiftness','SPD%']};
const EQK=['w','a','h','b','r1','r2','n1','n2'],isEq=s=>!!s&&!!s.u&&EQK.some(k=>P.eq[k]===s.u),eqE=k=>{const u=P.eq[k];return u?P.inv.find(i=>i.u===u)||null:null},eqId=k=>{const e=eqE(k);return e?e.id:null};
const eqTier=k=>{const id=eqId(k);if(!id)return -1;const it=ITEMS[id];return it.tier!=null?it.tier:(ARMI[id]||0)};
const JM=[1,2,3.5,6],JST={hpr:['Vigor',.5,'❤ regen/s'],mpr:['Wisdom',.4,'🔷 regen/s'],mag:['Sorcery',2,'MAG'],atk:['Might',2,'ATK'],cast:['Arcane Haste',2,'% cast speed'],aspd:['Swiftness',2,'% attack speed']},CSET=[['Clucking',{spd:2,crit:2}],['Eggs',{hp:6,def:-1}],['Feathers',{spd:3,def:-2}],['the Rooster',{atk:2,mp:-3}]];
const cursedWorn=()=>['r1','r2','n1','n2'].some(k=>{const e=eqE(k);return e&&e.cur});
function jewelStat(s){const b=ITEMS[s.id],m=JM[b.jtier|0],o={};if(s.cur){const c=CSET[(s.cur-1)%CSET.length][1];for(const k in c)o[k]=Math.round(c[k]*m*10)/10;return o}for(const t of (s.jt||[])){const j=JST[t];if(j)o[t]=Math.round(j[1]*m*10)/10}return o}
const JBASE=['hpr','mpr','mag','atk'],JSPD=['cast','aspd'];
function rollJewel(s,src){const b=ITEMS[s.id],t=b.jtier|0,got=[],base=n=>{while(got.length<n){const k=pick(JBASE);if(!got.includes(k))got.push(k)}};
 if(src==='boss'){got.push(...JSPD,...JBASE)}/* final boss platinum: ALL bonuses */
 else if(src==='elite'){if(t>=3){got.push(...JSPD);base(4)}else{got.push(pick(JSPD));if(t>=2)base(2)}}/* elite & boss drops only carry casting / attack speed */
 else base(t>=3?2:1);
 s.jt=got;if(src!=='smith'&&src!=='boss'&&Math.random()<.15)s.cur=1+ri(0,CSET.length-1);if(s.cur)delete s.jt}
function bossJewel(ch){if(Math.random()>=ch)return;const js=addItem((Math.random()<.5?'ring':'amu')+3);if(js&&typeof js==='object'){rollJewel(js,'boss');fl(P.x,P.y-1.3,'💍','#fff');sys('💍 FINAL BOSS JEWEL: '+nameOf(js)+' (all bonuses!)','#ffd34a');toast('💍 '+nameOf(js),'#ffd34a');announceGear&&announceGear(js,'You found')}}
function statOf(s){const b=ITEMS[s.id],r=s.rar|0,o={atk:0,def:0,mag:0,hp:0,mp:0,crit:0,spd:0,hpr:0,mpr:0,cast:0,aspd:0};if(b.jtier!=null){const j=jewelStat(s);for(const k in j)o[k]=(o[k]||0)+j[k];return o}
 if(b.slot==='w'){if(b.mag){o.mag=Math.round(b.mag*RM[r])+RF[r];o.atk=Math.round((b.atk||0)*RM[r])}else o.atk=Math.round((b.atk||0)*RM[r])+RF[r]}
 else o.def=Math.round((b.def||0)*RM[r])+RF[r];
 if(s.ench)o[s.ench.t]+=s.ench.v;return o}
const nameOf=s=>{const b=ITEMS[s.id];if(b.jtier!=null)return (s.cur?'Cursed ':'')+b.n+(s.cur?' of '+CSET[(s.cur-1)%CSET.length][0]:(s.jt&&s.jt[0]&&JST[s.jt[0]]?' of '+JST[s.jt[0]][0]+(s.jt[1]&&JST[s.jt[1]]?' & '+JST[s.jt[1]][0]:''):''));return b.slot?RARN[s.rar|0]+b.n+(s.ench?' of '+ENCH[s.ench.t][0]:''):b.n};
const valOf=s=>{const b=ITEMS[s.id];return b.slot?Math.round(b.v*RVAL[s.rar|0]+(s.ench?b.v*.5:0)):b.v};
function statLine(s){const o=statOf(s);const ln=Object.keys(o).filter(k=>o[k]).map(k=>{const lb=JST[k]?JST[k][2]:ENCH[k]?ENCH[k][1]:k.toUpperCase();return lb[0]==='%'?(o[k]>0?'+':'')+o[k]+lb:lb+' '+(o[k]>0?'+':'')+o[k]}).join(' · ');return ln+(s.cur?' · 🐔 CURSED (chicken, cannot be removed) – the Witch can lift it':'')}
/* weapon glow: staffs/wands = arcane violet, enchanted = teal, rarity colours otherwise */
function wGlow(s){if(!s)return null;const it=ITEMS[s.id];if(!it||it.slot!=='w')return null;if(ANC[s.id])return ANC[s.id].col;const r=s.rar|0;if(r>=3)return'255,200,70';if(r===2)return'200,130,255';if(r===1)return'110,180,255';if(s.ench)return'120,240,210';if(it.mag>0)return'150,130,255';return null}
const isDrunk=()=>(P.beers|0)>=3&&P.drunkT>0;
function G(){const g={atk:0,def:0,mag:0,hp:0,mp:0,crit:0,spd:0,hpr:0,mpr:0,cast:0,aspd:0};for(const k of EQK){const e=eqE(k);if(e){const o=statOf(e);for(const x in g)g[x]+=o[x]}}if(isDrunk()){g.atk=Math.round(g.atk*1.3);g.mag=Math.round(g.mag*1.3)}return g}
const W_=()=>({atk:G().atk,mag:G().mag}),A_=()=>({def:G().def});
function gainXp(k,a){if(P.rested>Date.now())a*=1.2;const o=lv(k);P.xp[k]+=a;const n=lv(k);if(n>o){const s=SK.find(s=>s[0]===k);toast(`${s[2]} ${s[1]} level ${n}!`);sys(`${s[2]} ${s[1]} is now level ${n}!`,'#7dff9b');sfx('lvl');netSaveSoon();burst(P.x,P.y-.5,'#ffd36b',24);
  if(k==='magic'&&n===5)sys('🔮 You learned Mend! (hotbar 2)','#9cf');if(k==='magic'&&Math.floor(n/10)>Math.floor(o/10)){const sp=SPELLS[Math.min(9,Math.floor(n/10))];sys(`✨ Your spell evolved: ${sp.e} ${sp.n}!`,'#d9a6ff');toast(sp.e+' '+sp.n+'!')}if(k==='vitality'||k==='defense')P.hp=Math.min(maxHp(),P.hp+5)}}
const count=id=>P.inv.reduce((s,i)=>s+(i.id===id?i.n:0),0);
function addItem(id,n=1,extra,refuse){const it=ITEMS[id];const full=()=>{if(refuse){toast('Bag full!','#f66');return false}return true};
 if(it.slot){const s={id,n:1,u:uid(),...(extra||{})};if(P.inv.length>=24){if(!full())return false;queueMicrotask(()=>dropToFloor(s,'🎒 Bag full – it fell on the floor'));return s}P.inv.push(s);return s}
 const t=P.inv.find(i=>i.id===id);if(t){t.n+=n;return true}
 if(P.inv.length>=24){if(!full())return false;dropToFloor({id,n},'🎒 Bag full – it fell on the floor');return true}P.inv.push({id,n});return true}
function take(id,n=1){for(let i=0;i<P.inv.length&&n>0;i++){const s=P.inv[i];if(s.id!==id)continue;const t=Math.min(n,s.n);s.n-=t;n-=t;if(!s.n){P.inv.splice(i,1);i--}}}
const canStand=(x,y,r=.28)=>walkable(Math.floor(x-r),Math.floor(y-r))&&walkable(Math.floor(x+r),Math.floor(y-r))&&walkable(Math.floor(x-r),Math.floor(y+r))&&walkable(Math.floor(x+r),Math.floor(y+r));
function moveEnt(e,dx,dy){if(canStand(e.x+dx,e.y))e.x+=dx;if(canStand(e.x,e.y+dy))e.y+=dy}
function fl(x,y,s,c='#fff'){floats.push({x,y,s,c,life:1})}
function burst(x,y,c,n=8,sp=3){for(let i=0;i<n;i++){const a=rnd(0,6.28),v=rnd(.3,1)*sp;parts.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-1,life:rnd(.3,.7),c,sz:rnd(1,2.5)})}}
function onEvent(k){for(const q of QUESTS){const s=P.q[q.id];if(s&&!s.ok&&q.k===k){s.n++;if(s.n>=q.n){s.ok=1;sys(`📜 Quest "${q.t}" complete! Return to Elder Maren.`,'#9cf');toast('Quest complete!')}}}}
/* ---------- gear rolls & drops ---------- */
const TOUGH=new Set(['rooster','golem','ogre','wraith','troll','demon','wyrm','guard']);
const GEAR_DROPS={slime:[.01,['sword1','hm0','bt0']],goblin:[.04,['sword1','hm0','bt0','dagger1']],bat:[.01,['hm0','bt0']],wolf:[.03,['sword1','arm1','hm0','bt0','hm1']],spider:[.05,['hm1','bt1','dagger1','bt0']],skeleton:[.05,['sword1','arm1','sword2','hm1','bt1','dagger1']],
 orc:[.07,['sword2','arm1','arm2','hm2','bt2','axe1','mace1','dagger1']],bandit:[.10,['dagger1','axe1','mace1','hm2','bt2','spear1','arm2','sword2']],ogre:[.10,['sword2','arm2','sword3','arm3','hm3','bt3','axe2','spear1','mace1']],
 wraith:[.10,['sword3']],golem:[.12,['mace1','axe2','hm3','bt3','arm3','great1','hm4','bt4']],troll:[.12,['sword3','arm3','sword4','hm4','bt4','hm5','bt5','axe2','great1']],
 demon:[.15,['sword4','arm4','arm3','hm5','bt5','sword5','arm5','hm6','bt6','great1']],rooster:[.5,['sword3','arm3','hm3','bt3','axe2','hm4','bt4','mace1','spear1']],wyrm:[1,['arm3','sword4','scalearm','arm4','hm4','bt4','hm5','bt5','sword5','arm5']],guard:[.12,['sword2','arm2','sword3','hm2','bt2']],npc:[.04,['sword1','arm1']]};
const ENDGAME=['sword6','arm6','hm7','bt7','axe3','staff5','sword7','arm7','hm8','bt8','staff6','hm6','bt6'];
function rollGear(s,src,tough,leg){if(ITEMS[s.id]&&ITEMS[s.id].jtier!=null)return rollJewel(s,src);const smith=src==='smith',k=smith?1:.1,q=Math.random(),b=ITEMS[s.id];
 s.rar=q<.011*k?2:q<.111*k?1:0;/* legendary (rar 3) only from the Ashen Wyrm */
 if(Math.random()<(smith?.30:tough?.10:.03)){const t=b.slot!=='w'?pick(['def','hp','spd','mp']):b.mag?pick(['mag','mp','crit']):pick(['atk','crit','hp']);
  s.ench={t,v:t==='hp'?ri(5,12):t==='mp'?ri(4,8):(t==='crit'||t==='spd')?ri(3,6):ri(1,3)}}
 return s}
function announceGear(s,verb){const r=s.rar|0;if(!r&&!s.ench)return;const nmx=nameOf(s)+(s.ench?' ✨':'');sys(`${r>=2?'🌟 ':'🎁 '}${verb} ${nmx} (${statLine(s)})`,RARC[r]);if(r===3){toast('🌟 LEGENDARY '+ITEMS[s.id].n+'!',RARC[3]);sfx('lvl')}else if(r===2){toast('💜 UNIQUE '+ITEMS[s.id].n+'!',RARC[2])}else if(r===1||s.ench)sfx('pick')}
function dropGear(src,tough){const d=GEAR_DROPS[src];if(!d||Math.random()>=d[0])return;const s=addItem((src==='demon'&&Math.random()<.14)||(src==='golem'&&Math.random()<.03)||(src==='wyrm'&&Math.random()<.5)?pick(ENDGAME):pick(d[1]));if(!s)return;rollGear(s,'mob',tough);fl(P.x,P.y-1,'🎁','#fff');sys('🎁 Loot: '+nameOf(s)+(s.ench?' ✨':''),RARC[s.rar|0]);announceGear(s,'You found')}
/* ---------- actions (gathering) ---------- */
let act=null;
function stopAct(){act=null}
function startAct(kind,ref,dur){act={kind,ref,t:0,dur};P.path=null}
function updAct(dt){if(!act)return;act.t+=dt;if(act.kind!=='cook'&&Math.random()<dt*5)burst(act.ref.x+.5,act.ref.y+.5,act.kind==='fish'?'#bfe6ff':'#ddd',1,1.2);
 if(act.t<act.dur)return;act.t=0;const a=act;
 if(a.kind==='fish'||a.kind==='mine'){if(P.st<5){toast('😮‍💨 Too tired – rest to recover stamina','#f99');return stopAct()}P.st-=5}
 if(a.kind==='chop'){sfx('chop');const l=lv('woodcut');if(Math.random()<clamp(.35+l*.02,.35,.92)){if(!addItem('log'))return stopAct();gainXp('woodcut',12);fl(a.ref.x+.5,a.ref.y,'+🪵','#ffd9a0');onEvent('log');sfx('pick');if(--a.ref.hp<=0){a.ref.dead=clock+28;solid[idx(a.ref.x,a.ref.y)]=0;stopAct()}}}
 else if(a.kind==='mine'){sfx('chop');const l=lv('mining'),iron=a.ref.ore==='iron';if(Math.random()<clamp(.3+l*.02-(iron?.1:0),.2,.9)){if(!addItem(a.ref.ore))return stopAct();gainXp('mining',iron?42:15);fl(a.ref.x+.5,a.ref.y,'+'+ITEMS[a.ref.ore].e0,'#fff');onEvent('ore');sfx('pick');
   if(Math.random()<.004+l*.0003){addItem('gem');sys('💎 You found an Ember Gem!','#ff9bff');sfx('lvl')}
   if(--a.ref.hp<=0){a.ref.dead=clock+32;solid[idx(a.ref.x,a.ref.y)]=0;stopAct()}}}
 else if(a.kind==='fish'){sfx('splash');const l=lv('fishing');if(Math.random()<clamp(.4+l*.02,.4,.9)){let f='shrimp';if(l>=20&&Math.random()<.3)f='salmon';else if(l>=8&&Math.random()<.45)f='trout';
   if(!addItem(f))return stopAct();gainXp('fishing',{shrimp:12,trout:35,salmon:80}[f]);fl(a.ref.x+.5,a.ref.y,'+'+ITEMS[f].e0,'#bfe6ff');onEvent('fish');sfx('pick')}}
 else if(a.kind==='bush'){gainXp('vitality',3);addItem('berry',ri(1,2));fl(a.ref.x+.5,a.ref.y,'+🍇','#f9a');sfx('pick');a.ref.dead=clock+20;stopAct()}
 else if(a.kind==='cook'){const raw=P.inv.find(i=>ITEMS[i.id].raw);if(!raw)return stopAct();const it=ITEMS[raw.id];take(raw.id);
   if(Math.random()<Math.max(.06,.55-lv('cooking')*.025-(P.inv.length?0:0))){fl(P.x,P.y-.5,'Burnt!','#999')}else{addItem(it.raw);gainXp('cooking',8+it.v*3);fl(P.x,P.y-.7,'+'+ITEMS[it.raw].e0,'#ffd36b');sfx('pick')}
   if(!P.inv.some(i=>ITEMS[i.id].raw))stopAct()}}
function startInteract(t){const d=Math.atan2(t.y+.5-P.y,t.x+.5-P.x);P.dir=Math.abs(Math.cos(d))>Math.abs(Math.sin(d))?(Math.cos(d)>0?2:1):(Math.sin(d)>0?0:3);
 if(t.kind==='npc')return openNpc(t.ref);
 if(t.kind==='bld')return openBld(t.ref);
 const o=t.ref;
 if(t.kind==='fish'){return startAct('fish',{x:t.x,y:t.y},Math.max(1.2,2.6-lv('fishing')*.03))}
 if(o.t==='tree'){if(o.dead)return;return startAct('chop',o,Math.max(.9,2.2-lv('woodcut')*.03))}
 if(o.t==='rock'){if(o.dead)return;if(o.ore==='iron'&&lv('mining')<8)return toast('Need Mining 8 for iron','#f66');return startAct('mine',o,Math.max(.9,2.4-lv('mining')*.03))}
 if(o.t==='shroom'){if(o.dead)return;o.dead=1e9;objAt.delete(idx(o.x,o.y));if(addItem('shroom')){fl(o.x+.5,o.y,'+🍄','#e9a8ff');toast('🍄 Magic Shroom! Eat it from your bag… if you dare.','#e9a8ff');sfx('pick')}else{o.dead=0;objAt.set(idx(o.x,o.y),o);toast('Bag full','#f66')}return}
 if(o.t==='bush'){if(o.dead)return;return startAct('bush',o,.9)}
 if(o.t==='fire'){if(!P.inv.some(i=>ITEMS[i.id].raw)){if(count('log'))return addWood(o);return toast('Nothing to cook (add logs to feed the fire)','#fc6')}return startAct('cook',o,1.3)}
 if(o.t==='gate')return useGate(o);
 if(o.t==='chest')return chestOpen(o);
 if(o.t==='anvil')return openPanel('forge')}
function findTarget(){let best=null,bd=9;
 for(const n of npcs){const d=Math.hypot(n.x+.5-P.x,n.y+.5-P.y);if(d<2.1&&d<bd){bd=d;best={kind:'npc',ref:n,x:n.x,y:n.y}}}
 for(const o of objs){if(o.dead)continue;const d=Math.hypot(o.x+.5-P.x,o.y+.5-P.y);if(d<1.8&&d<bd){bd=d;best={kind:'obj',ref:o,x:o.x,y:o.y}}}
 if(!best){const px=Math.floor(P.x),py=Math.floor(P.y),f=DIR[P.dir];const c=[[px+f[0],py+f[1]],[px+1,py],[px-1,py],[px,py+1],[px,py-1]];for(const [x,y] of c)if(isWater(x,y))return{kind:'fish',x,y}}
 return best}
/* ---------- criminal flags / PvP ---------- */
let stance=false;
const FL={blue:1,orange:2,red:3},FCOL={orange:'#ff9a2a',red:'#ff4a4a',blue:'#5ab0ff'};
const flagOf=a=>(a.fT>clock&&a.flag)?a.flag:null,isCrim=a=>{const f=flagOf(a);return f==='orange'||f==='red'};
const AX=a=>a.npc?a.x+.5:a.x,AY=a=>a.npc?a.y+.5:a.y,dA=(a,b)=>Math.hypot(AX(a)-AX(b),AY(a)-AY(b)),nm=a=>a===P?P.name:a.name;
function spoils(A,V){const vg=V===P?P.gold:(V.gold||0),g=Math.floor(vg*.1);if(V===P)P.gold-=g;else V.gold=vg-g;if(A===P)P.gold+=g;else A.gold=(A.gold||0)+g;
 const sx=V===P?P.xp:V.xp,ax=A===P?P.xp:A.xp;let tot=0,top=null,tb=0;for(const s of SK){const k=s[0],t=Math.floor((sx[k]||0)*.01);if(t<=0)continue;sx[k]-=t;tot+=t;if(t>tb){tb=t;top=s}if(A===P)gainXp(k,t);else ax[k]=(ax[k]||0)+t}
 if(A===P)sys(`🏴‍☠️ Spoils from ${V.name}: +${g}g and 1% of their skills (+${tot} xp${top?', mostly '+top[1]:''}).`,'#ffd36b');
 else if(V===P)sys(`💀 ${A.name} took ${g}g and 10% of your skills!`,'#f66')}
function setFlag(a,f,dur){const cur=flagOf(a);if(cur&&FL[cur]>FL[f])return;if(cur===f){a.fT=Math.max(a.fT,clock+dur);return}a.flag=f;a.fT=clock+dur;
 if(a===P){sys({orange:'🟠 You are now a CRIMINAL (orange) for 60s.',red:'🔴 You are now a MURDERER (red) until you die or are killed! Guards will hunt you.',blue:'🔵 You are flagged lawful (blue) for attacking a murderer.'}[f],FCOL[f])}}
function actorHit(A,V,dmg,sp){if(V.dead||V===A||(V===P&&(P.dead||P.inside||shopSt)))return;const vf=flagOf(V);
 if(!A.guard){if(vf==='red')setFlag(A,'blue',90);else if(vf!=='orange')setFlag(A,'orange',60)}
 if(V.remote){if(V.hp>0)netPvp(V,dmg,sp);return}
 if((V.isBot||V.npc)&&A!==V){V.target=A;V.tT=clock+15}if(V.guard){V.fightWho=A;V.fightT=clock+20}
 if(V===P)return playerHit(dmg,A);
 V.hp-=dmg;V.flash=.15;if(A!==P)fl(AX(V),AY(V)-.8,'-'+dmg,'#f88');if(V.hp<=0)killActor(A,V)}
function killActor(A,V){const vf=flagOf(V);const pa=x=>x===P||x.isBot;if(pa(A)&&pa(V))spoils(A,V);
 if(vf==='red'){if(A===P){const b=100*Math.max(1,V.vic||1);P.gold+=b;sys(`💰 Bounty collected: ${b}g for ${nm(V)}!`,'#ffd36b');toast('💰 +'+b+'g bounty')}else if(A.guard)sys(`⚖️ A guard struck down the murderer ${nm(V)}.`,'#9cf');V.vic=0;V.flag=null;V.fT=0}
 else if(vf==='orange'){V.flag=null;V.fT=0}
 else if(!A.guard){setFlag(A,'red',Infinity);A.vic=(A.vic||0)+1;if(A!==P)sys(`🔴 ${nm(A)} murdered ${nm(V)} and is now wanted!`,'#ff6a6a')}
 if(A===P&&V!==P){if(V.guard)dropGear('guard',true);else if(V.npc)dropGear('npc',false)}
 if(V!==P){if(V.isBot&&Math.hypot(AX(V)-P.x,AY(V)-P.y)<12)sfx('fart');V.flag=null;V.fT=0;V.vic=0;V.dead=clock+(V.npc?60:25);burst(AX(V),AY(V)-.4,'#f55',14);if(A===P){P.kills++;P.pvpK=(P.pvpK|0)+1}}}
function steer(e,tx,ty,sp,dt){const dx=tx-e.x,dy=ty-e.y,m=Math.hypot(dx,dy)||1,vx=dx/m*sp*dt,vy=dy/m*sp*dt,ox=e.x,oy=e.y;moveEnt(e,vx,vy);
 if(Math.abs(e.x-ox)+Math.abs(e.y-oy)<sp*dt*.3){e.sd=e.sd||(Math.random()<.5?1:-1);moveEnt(e,-vy*e.sd*1.3,vx*e.sd*1.3)}else if(Math.random()<.02)e.sd=0;
 e.dir=Math.abs(dx)>Math.abs(dy)?(dx>0?2:1):(dy>0?0:3)}
function updNpcs(dt){for(const n of npcs){if(n.dead){if(clock>n.dead){n.dead=0;n.hp=n.mhp;n.flag=null;n.target=null}continue}
 n.cd-=dt;n.sw-=dt;n.flash-=dt;if(n.hp<n.mhp)n.hp=Math.min(n.mhp,n.hp+dt*2);
 if(n.target&&!n.target.dead&&clock<n.tT){if(dA(n,n.target)<1.5&&n.cd<=0){n.cd=1.4;n.sw=.25;actorHit(n,n.target,4)}}else n.target=null}}
function updGuards(dt){for(const g of guards){if(g.dead){if(clock>g.dead){g.dead=0;g.hp=g.mhp;g.x=g.hx;g.y=g.hy;g.flag=null}continue}
 g.cd-=dt;g.sw-=dt;g.flash-=dt;g.tt=(g.tt||0)-dt;
 if(g.tt<=0){g.tt=.4;let best=null,bd=18;if(!(clock<g.giveT))for(const c of [...bots,P]){if(c.dead||flagOf(c)!=='red')continue;if(Math.hypot(AX(c)-g.hx,AY(c)-g.hy)>26)continue;const d=dA(g,c);if(d<bd){bd=d;best=c}}g.tgt=best}
 let t=g.tgt;if(g.fightWho&&clock<g.fightT&&!g.fightWho.dead)t=g.fightWho;
 if(t&&(t.dead||(t===g.tgt&&flagOf(t)!=='red'&&t!==g.fightWho)))t=null;
 if(t&&(dA(g,t)>24||Math.hypot(g.x-g.hx,g.y-g.hy)>26)){g.tgt=null;g.fightWho=null;g.giveT=clock+8;t=null}
 g.mv=false;
 if(t){const d=dA(g,t);if(d>1.1){steer(g,AX(t),AY(t),6,dt);g.mv=true}else if(g.cd<=0){g.cd=.9;g.sw=.25;g.dir=Math.abs(AX(t)-g.x)>Math.abs(AY(t)-g.y)?(AX(t)>g.x?2:1):(AY(t)>g.y?0:3);actorHit(g,t,t===P?30:60)}}
 else if(Math.hypot(g.hx-g.x,g.hy-g.y)>.6){steer(g,g.hx,g.hy,3,dt);g.mv=true}
 if(!t&&g.hp<g.mhp)g.hp=Math.min(g.mhp,g.hp+dt*20)}}
/* ---------- combat ---------- */
const ESPEC={slime:{hp:10,dmg:2,spd:1.5,ag:4,xp:10,tiles:[TL.GRASS],n:50,gold:[1,3]},wolf:{hp:26,dmg:5,spd:3.1,ag:6,xp:32,tiles:[TL.FOREST],n:34,gold:[2,6]},
 skeleton:{hp:46,dmg:9,spd:2.1,ag:6,xp:60,tiles:[TL.DARK,TL.STONE],n:30,gold:[4,12]},orc:{hp:90,dmg:14,spd:2.6,ag:6,xp:140,tiles:[],n:0,gold:[10,25]},ogre:{hp:220,dmg:26,spd:2.2,ag:6,xp:380,tiles:[],n:0,gold:[25,60]},wraith:{hp:140,dmg:20,spd:3,ag:7,xp:260,tiles:[],n:0,gold:[15,40]},
 troll:{hp:450,dmg:40,spd:2.2,ag:7,xp:900,tiles:[],n:0,gold:[60,140]},demon:{hp:700,dmg:58,spd:2.8,ag:8,xp:1600,tiles:[],n:0,gold:[120,300]},
 goblin:{hp:28,dmg:5,spd:2.6,ag:6,xp:30,tiles:[],n:0,gold:[2,8]},bat:{hp:14,dmg:4,spd:3.6,ag:7,xp:22,tiles:[],n:0,gold:[1,4]},spider:{hp:80,dmg:15,spd:3,ag:6,xp:120,tiles:[],n:0,gold:[8,20]},bandit:{hp:170,dmg:22,spd:2.6,ag:7,xp:300,tiles:[],n:0,gold:[30,80]},golem:{hp:1000,dmg:48,spd:1.7,ag:5,xp:1400,tiles:[],n:0,gold:[100,250]},
 sheep:{hp:16,dmg:0,spd:1.1,ag:0,xp:4,tiles:[],n:0,gold:[0,2],pass:1,rad:3},chicken:{hp:6,dmg:0,spd:1.4,ag:0,xp:2,tiles:[],n:0,gold:[0,1],pass:1,rad:3},rooster:{hp:700,dmg:34,spd:3.1,ag:9,xp:1500,tiles:[],n:0,gold:[250,600]},
 wyrm:{hp:350,dmg:18,spd:2.6,ag:14,xp:800,tiles:[],n:0,gold:[100,200]}};
ESPEC.wizard={hp:9000,dmg:70,spd:2.4,ag:13,xp:25000,tiles:[],n:0,gold:[3000,5000]};

/* ---- v0.6.5: all art mobs + magic abilities. ab: bolt fire frost spit curse summon drain blink shield nova split heal ---- */
(function(){const X=(n,hp,dmg,spd,ag,xp,g0,g1,ab,sm,lt)=>{ESPEC[n]={hp,dmg,spd,ag,xp,tiles:[],n:0,gold:[g0,g1],ab:ab||[],sm,lt}};
 for(const n of ['cow','pig','deer','rabbit','camel'])ESPEC[n]={hp:18,dmg:0,spd:1.2,ag:0,xp:4,tiles:[],n:0,gold:[0,2],pass:1,rad:3};
 X('fire_slime',30,6,1.7,5,24,2,6,['fire']);X('ice_slime',30,5,1.6,5,24,2,6,['frost']);X('toxic_slime',40,6,1.6,5,30,2,7,['spit']);X('shadow_slime',45,8,2.2,6,40,3,8,['blink']);X('gold_slime',60,4,2.4,6,120,40,120);X('crystal_slime',80,10,1.5,6,60,4,12,['shield'],0,[['gem',.03]]);
 X('fox',22,6,3.3,6,30,2,6);X('boar',70,13,2.8,6,70,4,10,0,0,[['pelt',.5]]);X('hyena',55,12,3.2,7,80,4,10);X('mushroom_man',85,13,1.9,6,90,5,14,['spit'],0,[['shroom',.15]]);X('goblin_shaman',60,10,2.4,7,90,6,16,['bolt','heal']);X('skeleton_archer',70,13,2.3,9,110,6,16,['bolt'],0,[['bone',.5]]);
 X('fire_ant',50,12,3.2,6,70,3,9);X('beetle',120,15,2,5,100,6,15);X('centipede',90,16,3,6,110,6,16,['spit']);X('scorpion',100,18,2.6,6,130,8,20,['spit']);X('venus_trap',150,22,.9,5,160,8,22,['spit']);X('cultist',120,18,2.4,8,180,12,32,['curse','summon'],'skeleton',[['essence',.2]]);
 X('bear',260,30,2.4,6,350,12,30,0,0,[['pelt',.6]]);X('panther',200,32,3.6,7,380,14,32);X('dire_wolf',240,28,3.4,7,360,12,30,0,0,[['pelt',.6]]);X('snow_wolf',200,26,3.4,7,320,10,26,0,0,[['pelt',.6]]);
 X('zombie',340,28,1.6,5,300,10,26,['drain'],0,[['bone',.6]]);X('ghoul',300,30,2.2,6,380,14,34,['drain','curse'],0,[['essence',.25]]);X('mummy',380,32,1.8,6,420,16,38,['curse'],0,[['essence',.3]]);X('imp',160,24,3,9,300,14,34,['fire','blink'],0,[['essence',.3]]);X('assassin',220,40,3.3,7,500,30,80,['blink'],0,[['iron',.4],['hpotion',.2]]);X('lizardman',320,34,2.6,7,450,16,40,['spit']);
 X('harpy',180,26,3.4,9,380,12,30,['bolt'],0,[['feather',.7]]);X('vulture',150,22,3.5,7,260,8,22,0,0,[['feather',.6]]);X('ice_bat',80,14,3.6,8,160,4,12,['frost']);X('fire_bat',80,15,3.6,8,170,4,12,['fire']);X('wisp',120,26,3,9,330,10,30,['blink','bolt'],0,[['essence',.5]]);X('ghost',260,32,2.8,9,520,20,50,['blink','drain'],0,[['essence',.6]]);
 X('skeleton_knight',420,38,2.2,6,550,18,44,['shield'],0,[['bone',.6],['iron',.3]]);X('frost_spider',240,28,3,7,420,14,34,['frost'],0,[['pelt',.5]]);X('treant',800,44,1.5,6,700,30,70,['heal'],0,[['log',.9]]);X('thorn_horror',500,42,2,6,650,24,60,['spit']);X('sand_golem',900,46,1.6,5,800,40,90,0,0,[['iron',.7]]);X('iron_golem',1200,52,1.5,5,1000,60,130,['shield'],0,[['iron',.9]]);
 X('yeti',700,55,2.6,7,1100,40,90,0,0,[['pelt',.8]]);X('polar_bear',650,52,2.6,7,1000,36,80,0,0,[['pelt',.8]]);X('frost_giant',1400,70,2,8,2200,80,180,['nova','frost'],0,[['gem',.12],['tusk',.8]]);X('fire_giant',1500,74,2,8,2400,90,200,['nova','fire'],0,[['gem',.14],['tusk',.8]]);
 X('orc_warlord',1100,62,2.6,8,1900,70,160,['summon'],'orc',[['tusk',.9],['iron',.6],['gem',.08]]);X('lich',1200,65,2.4,10,2800,120,260,['summon','curse','blink'],'skeleton_knight',[['essence',1,3],['gem',.2]]);
 X('crystal_golem',1600,60,1.6,6,2000,90,200,['shield','nova'],0,[['gem',.25]]);X('ice_golem',1500,58,1.6,6,1900,80,180,['frost','nova'],0,[['gem',.15]]);X('lava_golem',1700,66,1.6,6,2100,90,200,['fire','nova'],0,[['gem',.18],['iron',.7]]);
 X('lava_hound',600,50,3.4,8,1200,40,100,['fire']);X('jelly_king',1200,50,1.8,6,1800,70,160,['split'],0,[['gel',1,6],['gem',.1]]);X('phoenix',900,60,3.2,9,2600,100,240,['fire','heal'],0,[['feather',1,3],['essence',.8],['gem',.2]]);
 X('ice_wyrm',2200,85,2.4,10,5000,200,420,['frost','nova'],0,[['scale',.6],['gem',.4]]);X('lava_drake',2400,95,2.6,10,5500,220,460,['fire','nova'],0,[['scale',.6],['gem',.4]]);X('shadow_drake',2300,90,2.8,10,5500,220,460,['blink','curse','fire'],0,[['scale',.6],['gem',.4],['essence',1,4]]);
 X('dragon',6000,150,2.0,14,60000,600,1200,[],0,[['scale',1,4],['gem',.8]]);
})();
/* player status effects from mob magic: slow, poison */
/* which magic a monster throws; the looks are in MFX (d.js) */
function mobKind(t,fx){if(fx==='slow')return 'ice';if(fx==='psn')return 'poi';if(fx==='curse')return 'dark';if(fx==='hen')return 'hen';
 if(/archer|bandit|goblin$|lizard/.test(t))return 'arrow';if(/fire|imp|lava|demon|phoenix|hound|wyrm$|dragon/.test(t))return 'fire';if(/ice|frost|snow|yeti|polar/.test(t))return 'ice';
 if(/spider|toxic|venus|scorp|mushroom|slime|thorn|goblin|snake/.test(t))return 'poi';if(/shadow|wraith|lich|ghost|cult|ghoul|skel|zomb|mummy|assassin/.test(t))return 'dark';
 if(/ogre|troll|golem|bear|giant|boar/.test(t))return 'rock';if(/crystal|harpy|wisp|spirit|wolf|storm|bat/.test(t))return 'bolt';return /orc/.test(t)?'fire':'arc'}
let henT=0;
function playerFx(fx){if(!P||P.dead)return;if(fx==='hen'){/* elite curse: a few seconds as a chicken, then safe from it for a while */if(P.chicken||clock<henT)return;henT=clock+22;P.chicken=1;P.chickT=4;P.chase=null;sfx('bawk');burst(P.x,P.y-.4,'#fff',24);toast('🐔 BAWK! Cursed for 4 seconds','#ffe27a');return}
 if(fx==='slow'){P.slowT=4;fl(P.x,P.y-1.2,'❄ Slowed','#8cf')}else if(fx==='curse'){P.slowT=5;P.curseT=5;fl(P.x,P.y-1.2,'☠ Cursed','#c9f')}else if(fx==='psn'){P.psnT=5;fl(P.x,P.y-1.2,'☣ Poisoned','#8d4')}}
function mobDie(e){const s=ESPEC[e.t];if(s&&s.ab&&s.ab.includes('split')&&!e.child){for(let i=0;i<2;i++){const m=mkEnemy(e.t,e.x+(i?.6:-.6),e.y);m.mhp=m.hp=Math.round(e.mhp*.35);m.child=1;m.temp=1;m.st=1;m.sc=.7;m.xm=.3;if(!solid[idx(Math.floor(m.x),Math.floor(m.y))])E.push(m)}}}
function mobAb(e,s,d,dt){const ab=s.ab,sh=(a,k,sp,dm,fx)=>{proj.push({mk:k||mobKind(e.t,fx),x:e.x,y:e.y-.5,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp,dmg:Math.round(s.dmg*dm),life:2.4,own:'e',fx,big:dm>1.2?1:0});sfx('bolt')};
 const a0=Math.atan2(P.y-e.y,P.x-e.x);e.ab1=(e.ab1||0)-dt*(e.el?1.5:1);
 if(e.ab1<=0&&d<10&&d>1.6){
  if(ab.includes('fire')){e.ab1=3.4;sh(a0,'fire',4.2,1.5);return}
  if(ab.includes('frost')){e.ab1=2.8;sh(a0,0,5,.9,'slow');return}
  if(ab.includes('spit')){e.ab1=3;sh(a0,0,4.6,.8,'psn');return}
  if(ab.includes('bolt')){e.ab1=2.2;sh(a0,0,5.5,.9);return}
  if(ab.includes('curse')){e.ab1=4;sh(a0,0,5,.8,'curse');return}}
 if(ab.includes('blink')){e.ab2=(e.ab2||rnd(2,6))-dt;if(e.ab2<=0&&d>3&&d<12){e.ab2=rnd(5,8);const a=a0+Math.PI+rnd(-.8,.8),nx=P.x+Math.cos(a)*1.4,ny=P.y+Math.sin(a)*1.4;if(!solid[idx(Math.floor(nx),Math.floor(ny))]&&!isWater(Math.floor(nx),Math.floor(ny))){burst(e.x,e.y-.4,'#b46aff',10,4);e.x=nx;e.y=ny;burst(e.x,e.y-.4,'#b46aff',10,4)}}}
 if(ab.includes('shield')){e.ab3=(e.ab3||rnd(3,8))-dt;if(e.ab3<=0){e.ab3=12;e.shield=clock+3;fl(e.x,e.y-1.4,'🛡','#6af')}}
 if(ab.includes('summon')&&s.sm){e.ab4=(e.ab4||8)-dt;if(e.ab4<=0){e.ab4=15;let n=0;for(const o of E)if(o.own===e&&!o.dead)n++;if(n<3)for(let i=0;i<2;i++){const m=mkEnemy(s.sm,e.x+(i?1.1:-1.1),e.y+.8);m.temp=1;m.st=1;m.own=e;m.xm=.4;if(!solid[idx(Math.floor(m.x),Math.floor(m.y))])E.push(m)}if(n<3)fl(e.x,e.y-1.4,'☠ Rise!','#c9f')}}
 if(ab.includes('nova')){e.nv=(e.nv==null?rnd(4,8):e.nv)-dt;if(e.nv<=0&&e.novaT==null){e.nv=9;e.novaT=1;fxs.push({k:'ring',x:e.x,y:e.y,r:3.6,life:1,max:1,c:'#ff7a3a'});fl(e.x,e.y-1.5,'⚠','#fc6')}if(e.novaT>0){e.novaT-=dt;if(e.novaT<=0){e.novaT=null;if(d<3.8)playerHit(s.dmg*1.4)}}}
 if(ab.includes('heal')){e.ab5=(e.ab5||3)-dt;if(e.ab5<=0){e.ab5=3;for(const o of E)if(!o.dead&&o!==e&&Math.hypot(o.x-e.x,o.y-e.y)<6&&o.hp<o.mhp)o.hp=Math.min(o.mhp,o.hp+o.mhp*.06);if(e.hp<e.mhp)e.hp=Math.min(e.mhp,e.hp+e.mhp*.03)}}}
const FASTM=new Set(['wolf','bat','spider','chicken','sheep']);
const NOSC=['wyrm','wizard','rooster','chicken','sheep','cow','pig','deer','rabbit','camel','dragon'];
/* difficulty = distance from the capital, but eased near villages so newcomers can hunt safely around any town */
function diffAt(x,y){let d=Math.hypot(x-CX,y-CY);for(const v of VIL){const dv=Math.hypot(x-v.x,y-v.y);d=Math.min(d,dv*1.4+15)}return d}
function mkEnemy(t,x,y){const s=ESPEC[t],k=NOSC.includes(t)?1:1+clamp((diffAt(x,y)-24)/150,0,1)*.9,hp=Math.round(s.hp*k),e={t,x,y,hx:x,hy:y,hp,mhp:hp,cd:0,st:0,dir:0,flash:0,dead:0,ph:Math.random()*9,fire:3};if(k>1.02)e.dm=1+(k-1)*.7;return e}
const RACES=['slime','goblin','wolf','bat','skeleton','spider','orc','bandit','ogre','wraith','golem','troll','demon'];
function makeElites(){for(const t of RACES){const L=E.filter(e=>e.t===t&&!e.el);if(L.length<2)continue;const n=Math.max(2,Math.round(L.length/40));for(let i=0;i<n;i++){const e=L.splice(ri(0,L.length-1),1)[0];if(!e)break;const sh=i%2===1;e.el=sh?'shaman':'boss';const s=ESPEC[t];e.mhp=e.hp=Math.round(s.hp*(sh?3.5:6));e.dm=sh?1.2:1.7;e.xm=sh?4:6;e.sc=sh?1.15:1.4;e.fire=2}}}
function spawnVillageMobs(){const ok=(x,y)=>inb(x,y)&&reach[idx(x,y)]&&!solid[idx(x,y)]&&!objAt.has(idx(x,y))&&!safeAt(x+.5,y+.5)&&!VIL.some(w=>Math.hypot(x-w.x,y-w.y)<VIL_R+13)&&Math.hypot(x-CX,y-CY)>=TOWN_R+14;
 for(const v of VIL)for(const [t,n] of v.mobs){let k=0,tries=0;const N=Math.round(n*.8);while(k<N&&tries++<8000){const a=rnd(0,6.283),r=rnd(VIL_R+14,VIL_R+34),x=Math.floor(v.x+Math.cos(a)*r),y=Math.floor(v.y+Math.sin(a)*r);if(!ok(x,y))continue;E.push(mkEnemy(t,x+.5,y+.5));k++}}
 let k=0,tries=0;while(k<110&&tries++<20000){const a=rnd(0,6.283),r=rnd(TOWN_R+14,TOWN_R+34),x=Math.floor(CX+Math.cos(a)*r),y=Math.floor(CY+Math.sin(a)*r);if(!ok(x,y))continue;const t=pickMob(30,map[idx(x,y)]);if(!t)continue;E.push(mkEnemy(t,x+.5,y+.5));k++}}
function pickMob(d,t,x,y){if(x!=null)d=Math.min(d,diffAt(x,y));const g=t===TL.GRASS||t===TL.SAND,f=t===TL.FOREST,st=t===TL.STONE;let L;
 if(d<40)L=g?[['slime',3],['goblin',1],['fox',1.5],['cow',.3],['pig',.3],['rabbit',.4]]:f?(d>=30?[['wolf',1],['bat',2],['boar',1],['deer',.3]]:[['bat',1],['rabbit',.3]]):[];
 else if(d<70)L=g?[['slime',2],['goblin',2],['orc',1],['toxic_slime',.4],['shadow_slime',.5],['hyena',1],['goblin_shaman',.35],['fire_ant',1],['fire_slime',.3],['ice_slime',.3],['beetle',1],['mushroom_man',.4],['crystal_slime',.3],['gold_slime',.15],['deer',.3],['camel',.2]]:f?[['wolf',2],['orc',1],['spider',2],['bat',1],['boar',1],['venus_trap',.5],['centipede',.5],['scorpion',.3],['fox',1]]:[['skeleton',3],['bat',1],['skeleton_archer',.4],['cultist',.2]];
 else if(d<100)L=g?[['orc',2],['ogre',1],['bandit',2],['bear',1],['panther',1],['lizardman',1],['assassin',.6],['harpy',1],['cultist',1],['vulture',1],['imp',.6]]:f?[['orc',1],['ogre',2],['wolf',1],['spider',2],['dire_wolf',1],['treant',1],['thorn_horror',1],['frost_spider',1],['snow_wolf',1],['bear',1]]:st?[['golem',1],['wraith',1],['skeleton',1],['sand_golem',1],['iron_golem',.5],['skeleton_knight',1],['ghoul',1],['zombie',1],['mummy',1]]:[['skeleton',1],['wraith',2],['ghost',1],['wisp',1],['zombie',1],['ghoul',1],['ice_bat',1],['fire_bat',1]];
 else if(d<130)L=(g||f)?[['ogre',2],['troll',1],['bandit',1],['yeti',1],['polar_bear',1],['orc_warlord',.8],['panther',1],['assassin',1],['phoenix',.2],['lava_hound',.8],['jelly_king',.4],['treant',1]]:st?[['golem',2],['troll',1],['crystal_golem',.8],['ice_golem',.8],['lava_golem',.8],['iron_golem',1],['frost_giant',.5],['fire_giant',.5]]:[['wraith',2],['troll',1],['ghost',1.5],['lich',.4],['ghoul',1],['mummy',1],['skeleton_knight',1]];
 else if(d<170)L=(g||f)?[['troll',2],['demon',1],['frost_giant',1],['fire_giant',1],['orc_warlord',1],['yeti',1],['lava_hound',1],['phoenix',.4],['jelly_king',.6]]:st?[['golem',1],['crystal_golem',1],['ice_golem',1],['lava_golem',1],['fire_giant',1],['frost_giant',1],['iron_golem',1]]:[['demon',1],['lich',1],['ghost',1.5],['wraith',1]];
 else L=(g||f)?[['demon',2],['troll',1],['ice_wyrm',.6],['lava_drake',.6],['shadow_drake',.5],['fire_giant',1],['frost_giant',1],['lich',.6],['phoenix',.5]]:[['demon',1],['lich',1.2],['ice_wyrm',.6],['lava_drake',.6],['shadow_drake',.8],['lava_golem',1],['crystal_golem',1]];
 let tot=0;for(const x of L)tot+=x[1];if(!tot)return null;let r=Math.random()*tot;for(const x of L){if((r-=x[1])<0)return x[0]}return L[0][0]}
function spawnSheep(){const ok=(x,y)=>inb(x,y)&&reach[idx(x,y)]&&!solid[idx(x,y)]&&!objAt.has(idx(x,y))&&[TL.GRASS,TL.FOREST,TL.PLAZA].includes(map[idx(x,y)]),add=(x,y)=>E.push(mkEnemy('sheep',x+.5,y+.5));
 let n=0,tr=0;while(n<90&&tr++<150000){const x=ri(3,MW-4),y=ri(3,MH-4);if(ok(x,y)){const gx=x+rnd(-1.5,1.5);add(x,y);n++;if(Math.random()<.5&&ok(x+1,y)){add(x+1,y);n++}}}
 n=0;tr=0;while(n<7&&tr++<9000){const a=rnd(0,6.283),r=rnd(5,TOWN_R-3),x=Math.floor(CX+Math.cos(a)*r),y=Math.floor(CY+Math.sin(a)*r);if(ok(x,y)){add(x,y);n++}}
 for(const v of VIL){n=0;tr=0;while(n<2&&tr++<3000){const a=rnd(0,6.283),r=rnd(3,VIL_R-2),x=Math.floor(v.x+Math.cos(a)*r),y=Math.floor(v.y+Math.sin(a)*r);if(ok(x,y)){add(x,y);n++}}}}
function spawnChickens(){const ok=(x,y)=>inb(x,y)&&reach[idx(x,y)]&&!solid[idx(x,y)]&&!objAt.has(idx(x,y))&&[TL.GRASS,TL.FOREST,TL.SAND,TL.PLAZA,TL.PATH].includes(map[idx(x,y)]),add=(x,y)=>E.push(mkEnemy('chicken',x+.5,y+.5));
 let n=0,tr=0;while(n<60&&tr++<150000){const x=ri(3,MW-4),y=ri(3,MH-4);if(ok(x,y)){add(x,y);n++}}
 n=0;tr=0;while(n<6&&tr++<9000){const a=rnd(0,6.283),r=rnd(4,TOWN_R-3),x=Math.floor(CX+Math.cos(a)*r),y=Math.floor(CY+Math.sin(a)*r);if(ok(x,y)){add(x,y);n++}}
 for(const v of VIL){n=0;tr=0;while(n<2&&tr++<3000){const a=rnd(0,6.283),r=rnd(3,VIL_R-2),x=Math.floor(v.x+Math.cos(a)*r),y=Math.floor(v.y+Math.sin(a)*r);if(ok(x,y)){add(x,y);n++}}}}
let roosterT=45,shroomSpawnT=60,illT=0;const ills=[],ILLT=['slime','wolf','skeleton','orc','ogre','troll','demon','chicken','goblin','bat','spider','golem'];
function spawnRooster(){if(E.some(e=>e.t==='rooster'&&!e.dead))return;E=E.filter(e=>e.t!=='rooster');let x,y,t=0;do{x=ri(5,MW-5);y=ri(5,MH-5);t++}while(t<9000&&(!reach[idx(x,y)]||solid[idx(x,y)]||objAt.has(idx(x,y))||Math.hypot(x-CX,y-CY)<60||safeAt(x,y)));if(t>=9000)return;
 E.push(mkEnemy('rooster',x+.5,y+.5));let n=0,tr=0;while(n<4&&tr++<400){const a=rnd(0,6.283),d=rnd(2,5),cx=Math.floor(x+Math.cos(a)*d),cy=Math.floor(y+Math.sin(a)*d);if(inb(cx,cy)&&reach[idx(cx,cy)]&&!solid[idx(cx,cy)]&&!objAt.has(idx(cx,cy))){E.push(mkEnemy('chicken',cx+.5,cy+.5));n++}}
 const dx=x-P.x,dy=y-P.y,dist=Math.round(Math.hypot(dx,dy)),dir=Math.abs(dx)>Math.abs(dy)?(dx>0?'east':'west'):(dy>0?'south':'north');
 sys(`🐓 Sir Cluckington, the Rooster Lord, struts about guarding his flock ${dist} tiles ${dir} of you!`,'#ffb347');toast('🐓 A Rooster Lord has appeared!','#ffb347');sfx('boss')}
function spawnShroom(){if(objs.filter(o=>o.t==='shroom'&&!o.dead).length>=22)return;let x,y,t=0;do{x=ri(4,MW-5);y=ri(4,MH-5);t++}while(t<4000&&(!reach[idx(x,y)]||solid[idx(x,y)]||objAt.has(idx(x,y))||safeAt(x,y)||(map[idx(x,y)]!==TL.FOREST&&map[idx(x,y)]!==TL.GRASS)));if(t>=4000)return;const o={x,y,t:'shroom',hp:1,dead:0};objs.push(o);objAt.set(idx(x,y),o)}
const chickenForm=()=>!!P.chicken||cursedWorn();
function cursePlayer(o){if(inFireZone(P.x,P.y)||inFireZone(o.x,o.y))return toast('🔥 No fighting by the fire','#ffb84a');if(typeof netSend==='function')netSend({t:'curse',to:o.id});setFlag(P,'orange',60);sys('🐔 You cursed '+(o.name||'a player')+'! You are flagged criminal for 60s.','#ffe27a')}
function eatShroom(){if(P.shroomT>0)return toast('You are already tripping!');if(P.chicken)return toast('🐔 Bawk! (you are already a chicken)','#fc6');P.shroomT=45;ills.length=0;P.hp=maxHp();toast('🍄 The world begins to melt…','#e9a8ff');sys('🍄 You ate a Magic Shroom. Colors sing. Your legs disagree with you. You feel INVINCIBLE (x3 damage, fast, endless mana)… but the controls feel backwards. (Afterwards… something feathery awaits.)','#e9a8ff');sfx('lvl')}
function shroomTick(dt){if(!(P.shroomT>0))return;const b0=P.shroomT;P.shroomT-=dt;P.mp=maxMp();P.st=maxSt();P.hp=Math.min(maxHp(),P.hp+maxHp()*.04*dt);
 if(P.shroomT<=0){P.shroomT=0;ills.length=0;P.chicken=1;sys('🐔 The trip ends… and you have FEATHERS. You are a CHICKEN until you sleep at an inn or rent a cottage (or die). No spells, portals or shops.','#ffb347');toast('🐔 BAWK! You are a chicken!','#ffb347');sfx('bawk');burst(P.x,P.y-.4,'#fff',24);return}
 illT-=dt;if(illT<=0&&ills.length<7){illT=rnd(.7,1.6);const a=rnd(0,6.283),d=rnd(3,8);ills.push({x:P.x+Math.cos(a)*d,y:P.y+Math.sin(a)*d,t:pick(ILLT),ph:Math.random()*9,life:rnd(5,10),dir:ri(0,3),vx:rnd(-.5,.5),vy:rnd(-.5,.5)})}
 for(let i=ills.length-1;i>=0;i--){const m=ills[i];m.life-=dt;m.x+=m.vx*dt;m.y+=m.vy*dt;if(Math.hypot(m.x-P.x,m.y-P.y)<1.1){burst(m.x,m.y-.4,hsl2hex((clock*200)%360,.9,.6),16);fl(m.x,m.y-.8,pick(['?!','boo','bawk','wow','🌈']),'#e9a8ff');sfx('pick');ills.splice(i,1)}else if(m.life<=0)ills.splice(i,1)}
 if(Math.random()<dt*.15)fl(P.x,P.y-1.1,pick(['whoa…','so colorful','the walls are breathing','bawk?','🌈','is that a slime?']),'#e9a8ff')}
function spawnEnemies(){let c=0,tries=0;while(c<1900&&tries++<600000){const x=ri(3,MW-4),y=ri(3,MH-4),k=idx(x,y);if(!reach[k]||solid[k]||objAt.has(k)||safeAt(x,y))continue;const d=Math.hypot(x-CX,y-CY);if(d<TOWN_R+14||VIL.some(v=>Math.hypot(x-v.x,y-v.y)<VIL_R+13))continue;const t=pickMob(d,map[k],x,y);if(!t)continue;E.push(mkEnemy(t,x+.5,y+.5));c++}}
let skNow='melee';
function hurtEnemy(e,d,src='p'){if(e.dead)return;if(src==='p')e.sk=skNow;if(e.shield>clock)d=Math.max(1,Math.round(d*.15));if(meleeT===clock)bloodHit(e);if(src==='p'&&P.shroomT>0)d*=3;if(NET.sim){if(src==='p')netHit(e,d);e.flash=.18;e.hp=Math.max(1,e.hp-d);if(e.t==='wyrm'&&src==='p')P.bossDmg=(P.bossDmg||0)+d;if(e.dragon&&src==='p')P.dragDmg=(P.dragDmg||0)+d;return}if(e.t==='chicken'||e.t==='sheep'){e.flee=5;if(Math.random()<.4)sfx('bawk')}e.hp-=d;e.flash=.18;e.st=1;if(e.t==='wyrm'&&src==='p')P.bossDmg=(P.bossDmg||0)+d;if(e.dragon&&src==='p')P.dragDmg=(P.dragDmg||0)+d;if(e.hp<=0)killEnemy(e)}
const ELN=e=>e.nm?e.nm:(e.el==='shaman'?'Shaman ':e.el==='elite'?'Elite ':'Chief ')+e.t[0].toUpperCase()+e.t.slice(1);
const MAGIC_AB=['bolt','fire','frost','curse','summon','nova','drain','blink','heal'];const MAGIC_MOB=t=>{const s=ESPEC[t];return !!s&&(t==='wizard'||t==='demon'||t==='wraith'||(s.ab||[]).some(a=>MAGIC_AB.includes(a)))};
function killEnemy0(e){if(!NET.sim)mobDie(e);if(meleeT===clock)goreKill(e);if(e.dun)dunKill(e);e.dead=clock+(e.temp?1e9:e.t==='wizard'?1e9:e.dun?ri(480,720):e.t==='wyrm'||e.t==='rooster'?1e9:ri(90,140)*(e.el?4:1));P.kills++;const s=ESPEC[e.t],xm=e.xm||1;gainXp(e.sk==='magic'?'magic':'melee',s.xp*.4*xm);if(e.el&&e.el!=='lord'&&!e.dun){const g2=ri(...s.gold)*4;P.gold+=g2;fl(e.x,e.y-1.2,'+'+g2+'g','#ffd36b');toast('☠️ '+ELN(e)+' slain!','#ffd36b');dropGear(e.t,true);dropGear(e.t,true)}onEvent(e.t);burst(e.x,e.y-.4,'#fff',14);
 const g=ri(...s.gold);P.gold+=g;fl(e.x,e.y-.6,'+'+g+'g','#ffd36b');const dr=(id,p,n=1)=>{if(id!=='hpotion'&&id!=='potion'&&p<1)p/=3;if(Math.random()<p&&addItem(id,n)){fl(e.x+.3,e.y-1,'+'+ITEMS[id].e0,'#fff')}};
 if(e.t!=='wyrm')dropGear(e.t,TOUGH.has(e.t));
 if(e.t==='troll'){dr('tusk',.8,3);dr('iron',.7,3);dr('gem',.08);dr('hpotion',.3)}if(e.t==='demon'){dr('essence',.8,3);dr('gem',.12);dr('scale',.1);dr('hpotion',.4);dr('potion',.3)}
 dr('hpotion',e.t==='slime'?0:.04);if(s.lt)for(const [id,p,n] of s.lt){if(p>=1)addItem(id,ri(p,n||p)) ;else dr(id,p,n||1)}
 {const hp0=s.hp,jc=(e.el?.06:.02);if(!e.temp&&!s.pass&&Math.random()<jc){const t=hp0<80?0:hp0<400?(Math.random()<.6?0:1):hp0<1500?(Math.random()<.6?1:2):hp0<4000?(Math.random()<.7?2:3):(Math.random()<.4?2:3),id=(Math.random()<.5?'ring':'amu')+t,js=addItem(id);if(js&&typeof js==='object'){rollJewel(js,e.el&&e.el!=='lord'?'elite':'drop');fl(P.x,P.y-1,'💍','#ffd36b');sys('💍 Jewelry drop: '+nameOf(js),'#ffd36b')}}}
 if(MAGIC_MOB(e.t)&&!e.temp){const h=s.hp;dr('potion',.1);if(Math.random()<.025){const st=addItem(h<150?'staff':h<600?'staff2':h<1200?'staff3':h<2500?'staff4':'staff5');if(st){rollGear(st,'mob',false);fl(P.x,P.y-1,'🎁','#fff');sys('🎁 Loot: '+nameOf(st),RARC[st.rar|0]);announceGear(st,'You found')}}}
 if(e.t==='sheep'){dr('wool',.9,2);dr('mutton',.7);sfx('baa')}if(e.t==='chicken'){dr('drum',.5);dr('egg',.6);dr('feather',.7,2);sfx('bawk')}if(e.t==='rooster'){dr('rfeather',1,3);dr('gegg',.6);dr('drum',1,3);dr('egg',1,3);sys('🐓 The Rooster Lord falls! The flock is free.','#ffb347')}
 if(e.t==='goblin'){dr('bread',.2);dr('copper',.15)}if(e.t==='bat')dr('pelt',.3);if(e.t==='spider'){dr('pelt',.5);dr('gem',.02);dr('essence',.05)}if(e.t==='bandit'){dr('iron',.4);dr('bread',.3);dr('hpotion',.15);dr('gem',.03)}if(e.t==='golem'){dr('iron',.9,3);dr('gem',.2);dr('copper',.6,3)}
 if(e.t==='orc'){dr('tusk',.6);dr('iron',.25)}if(e.t==='ogre'){dr('tusk',.8,2);dr('iron',.6,2);dr('gem',.05)}if(e.t==='wraith'){dr('essence',.6);dr('gem',.04);dr('potion',.1)}
 if(e.t==='slime'){dr('gel',.6);dr('potion',.03)}if(e.t==='wolf'){dr('pelt',.55);dr('bread',.1)}if(e.t==='skeleton'){dr('bone',.7);dr('gem',.012)}
 if(e.t==='wyrm'){boss=null;if((P.bossDmg||0)>=40){dropGear('wyrm',true);dropGear('wyrm',true);bossJewel(.15);addItem('scale',ri(1,3));if(Math.random()<.5)addItem('gem');P.gold+=ri(...s.gold);gainXp('magic',200);gainXp('melee',200);sys('🐉 You helped slay the Ember Wyrm! Rewards granted.','#ff9bff');toast('🐉 WYRM SLAIN!')}else sys('The Ember Wyrm was slain by others… you did too little to earn loot.','#f99');}}
/* v0.5.9: mob item loot lands on the floor instead of going straight into the bag (gold/xp stay direct) */
function killEnemy(e){if(!FLOORLOOT)return killEnemy0(e);const before=new Map(P.inv.map(s=>[s,s.n]));killEnemy0(e);
 const out=[];for(const s of [...P.inv]){if(!before.has(s)){if(!isEq(s)){P.inv.splice(P.inv.indexOf(s),1);const it={...s};delete it.u;out.push(it)}}else if(!ITEMS[s.id].slot&&s.n>before.get(s)){const k=s.n-before.get(s);s.n-=k;out.push({id:s.id,n:k})}}
 if(out.length)groundSpawn(out,e.x,e.y,{mob:1})}
let FLOORLOOT=true;
function playerHit(d,by){if(P.dead||P.inside||shopSt||P.god||inFireZone(P.x,P.y))return;const df=A_().def||0;let dmg=Math.max(Math.ceil(d*.12),Math.round(d*(1-df/(df+60))-Math.min(lv('defense')*.12,d*.2)+rnd(-1,1)));if(P.shield&&P.shield.v>0){const ab=Math.min(P.shield.v,dmg);P.shield.v-=ab;dmg-=ab;fl(P.x,P.y-.8,'🛡️'+ab,'#6af');if(dmg<=0){sfx('hit');return}}
 P.hp-=dmg;P.hurt=5;fl(P.x,P.y-.8,'-'+dmg,'#f55');sfx('hurt');gainXp('defense',2+dmg);gainXp('vitality',1+dmg*.6);burst(P.x,P.y-.4,'#d33',5);
 if(P.hp<=0){sfx('fart');if(by&&by.remote){netDeathDrop();netDied(by,null)}else{netDeathDrop();if(by&&by.act)killActor(by,P)}P.flag=null;P.fT=0;P.vic=0;P.dead=2.2;P.deaths=(P.deaths|0)+1;netSaveSoon();if(by&&by.act)P.pvpD=(P.pvpD|0)+1;if(!(by&&by.isBot)){P.gold=Math.floor(P.gold*.9);sys('💀 You were knocked out and lost 10% gold.','#f66')}P.path=null;stopAct();P.chase=null}}
function faceV(){const l=Math.hypot(P.fx||0,P.fy||0);if(l>.1)return [P.fx/l,P.fy/l];const a=DIR[P.dir]||[0,1];return [a[0],a[1]]}
/* no auto-targeting: melee only hits what is in front of you */
function inFront(x,y,r){const dx=x-P.x,dy=y-P.y,d=Math.hypot(dx,dy);if(d>r)return false;if(d<.45)return true;const f=faceV();return (dx*f[0]+dy*f[1])/d>.35}
function frontEnemy(r){let b=null,bd=r;for(const e of E){if(e.dead||!inFront(e.x,e.y,r))continue;const d=Math.hypot(e.x-P.x,e.y-P.y);if(d<bd){bd=d;b=e}}return b}
function nearestEnemy(r,fr=P){let b=null,bd=r;for(const e of E){if(e.dead)continue;const d=Math.hypot(e.x-fr.x,e.y-fr.y);if(d<bd){bd=d;b=e}}return b}
const actorsList=()=>[...bots,...guards,...npcs,...netRem()];
let wardT=0;
function wardMsg(){if(clock>wardT){wardT=clock+1.5;toast('🛡️ The town ward forbids fighting monsters here','#9cf')}}
/* melee swing time: base 1.1s (2x slower than before), scaled by weapon type + damage so a dagger is quicker than a Titan Axe */
/* what the hero just did, for the 3D model */
const HEV={n:0,k:'',dur:0,x:null,y:null,work:()=>act};
function hev(k,dur,x,y,c){if(k==='cast'||k==='atk'&&x!=null)breakInvis('Attacking revealed you!');HEV.c=c;HEV.n++;HEV.k=k;HEV.dur=dur;HEV.x=x==null?null:x;HEV.y=y==null?null:y}
function meleeCd(){return .55/(1+Math.min(.6,G().aspd/100))}
function playerAttack(){if(P.dead||P.cd>0)return;if(inFireZone(P.x,P.y)){P.chase=null;P.cd=.4;toast('🔥 Peace by the campfire: no fighting while the wood burns','#ffb84a');return}let t=null;
 if(P.chase&&!P.chase.dead&&Math.hypot(AX(P.chase)-P.x,AY(P.chase)-P.y)<1.9)t=P.chase;
 if(!t){t=nearestEnemy(1.7);
  /* a criminal in reach goes before animals and anything farther away; innocents only with PvP on and nothing else near */
  let a=null,bd=1.7;for(const q of actorsList()){if(q.dead||!(isCrim(q)||(stance&&!t)))continue;const d=Math.hypot(AX(q)-P.x,AY(q)-P.y);if(d<bd){bd=d;a=q}}
  if(a&&(!t||(ESPEC[t.t]&&ESPEC[t.t].pass)||safeAt(P.x,P.y)||bd<=Math.hypot(t.x-P.x,t.y-P.y)))t=a}
 if(t&&ESPEC[t.t]&&!ESPEC[t.t].pass&&safeAt(P.x,P.y)){P.chase=null;wardMsg();return}

 if(t&&!ESPEC[t.t]&&(inFireZone(P.x,P.y)||inFireZone(AX(t),AY(t)))){P.chase=null;toast('🔥 No fighting by the fire','#ffb84a');return}
 stopAct();
 if(!t){P.cd=meleeCd();P.swing=.25;hev('atk',P.cd);netAct('swing');sfx('miss');return}
 const tx=AX(t),ty=AY(t),dx=tx-P.x,dy=ty-P.y;P.dir=Math.abs(dx)>Math.abs(dy)?(dx>0?2:1):(dy>0?0:3);P.cd=meleeCd();P.swing=.25;hev('atk',P.cd,tx,ty);netAct('swing');
 const hit=Math.random()<clamp(.78+lv('melee')*.01,.78,.97);
 if(!hit){fl(tx,ty-.7,'Miss','#aaa');sfx('miss');if(!t.act)gainXp('melee',1);return}
 const crit=Math.random()<.08+lv('agility')*.002+G().crit/100;let d=(1+lv('melee')*.55+(W_().atk||0))*rnd(.8,1.2);if(crit)d*=2;d=Math.max(1,Math.round(d));
 if(t.act){actorHit(P,t,d);fl(tx,ty-.7,(crit?'💥':'')+d,crit?'#ffb62e':'#fff');sfx(crit?'crit':'hit',430);burst(tx,ty-.4,'#fff',4);if(isCrim(t))gainXp('melee',1);return}
 meleeT=clock;hurtEnemy(t,d);ancHit(t,d);fl(tx,ty-.7,(crit?'💥':'')+d,crit?'#ffb62e':'#fff');sfx(crit?'crit':'hit',ouchPitch(t));gainXp('melee',2+d*.5);burst(tx,ty-.4,'#fff',4);
 for(const o of E){if(o===t||o.dead||ESPEC[o.t].pass)continue;if(Math.hypot(o.x-P.x,o.y-P.y)<1.8||Math.hypot(o.x-tx,o.y-ty)<1.4){const d2=Math.max(1,Math.round(d*.75));hurtEnemy(o,d2);fl(o.x,o.y-.7,d2,'#fff');burst(o.x,o.y-.4,'#fff',3);gainXp('melee',1)}}}
const CD={bolt:0,mend:0,eat:0,fire:0,hpot:0,mpot:0,jump:0},CDM={bolt:.9};
const DOTC={burn:'#ff8a2a',poison:'#7be24a',slow:'#8fe8ff'},fxs=[];
const SPELLS=[{n:'Arcane Bolt',e:'🔮',c:'#8cf'},{n:'Venom Bolt',e:'☠️',c:'#5ac85a',dot:['poison',.14,6]},{n:'Frost Bolt',e:'❄️',c:'#5a9aff',slow:[.5,4]},{n:'Chain Bolt',e:'⚡',c:'#b46aff',chain:6,spd:8,dm:.9},
 {n:'Fireball',e:'🔥',c:'#ff9a1a',aoe:2,dot:['burn',.16,4],spd:14,dm:1.6},{n:'Inferno',e:'🌋',c:'#ff4a4a',aoe:2.6,dot:['burn',.22,5],spd:13,dm:1.9},{n:'Blizzard Shard',e:'🌨️',c:'#4af0ff',aoe:3,slow:[.55,5]},
 {n:'Storm Call',e:'🌩️',c:'#ffd34a',aoe:3,chain:9,spd:8,dm:1.05},{n:'Plague Nova',e:'☣️',c:'#ff7ad9',aoe:3.5,dot:['poison',.25,7]},{n:'Meteor',e:'☄️',c:null,aoe:4,dot:['burn',.3,5],slow:[.5,3]},
 {n:'Chicken Curse',e:'🐔',c:'#ffe27a',chk:1,spd:11,dm:.0001},
 {n:'Ancient Flame',e:'🔥',c:'#ff7a1a',dot:['burn',.12,5],hid:1},{n:'Ancient Venom',e:'☠️',c:'#7aff5a',dot:['poison',.1,6],hid:1},{n:'Ancient Stun',e:'💫',c:'#fff3a0',stun:1.6,hid:1}];
const ANC={anc_staff:{lm:.08,stun:.05,fire:1,col:'170,120,255'},anc_axe:{lh:.07,stun:.04,fire:1,col:'255,110,40'},anc_spear:{lh:.04,lm:.05,stun:.08,poi:1,col:'120,255,90'}};
function ancHit(e,d){const a=ANC[eqId('w')];if(!a||e.dead)return;if(a.lh){const h=Math.max(1,Math.round(d*a.lh));P.hp=Math.min(maxHp(),P.hp+h);fl(P.x,P.y-1,'+'+h,'#ff6a8a')}if(a.lm){const m=Math.max(1,Math.round(d*a.lm));P.mp=Math.min(maxMp(),P.mp+m);fl(P.x+.3,P.y-1.1,'+'+m,'#6ab8ff')}if(a.fire)applyFx(e,SPELLS[11],d);if(a.poi)applyFx(e,SPELLS[12],d);if(a.stun&&Math.random()<a.stun&&!CHK_IMM.includes(e.t)&&e.t!=='dragon'){applyFx(e,SPELLS[13],0);fl(e.x,e.y-1,'💫','#fff3a0')}if(typeof ancBurst==='function')ancBurst(e,a)}
const spReq=t=>t>=10?99:t*10,CHK_IMM=['wyrm','dragon'];let chkCd=0;
const spellTier=()=>P.dev?(P.devT|0):((P.book&&P.book.ea)|0),spCol=sp=>sp.c||hsl2hex((clock*80)%360,.85,.6);
const healAmt=it=>it.pot?Math.max(it.heal,Math.round(maxHp()*.35)):it.heal,manaAmt=it=>Math.max(it.mana,Math.round(maxMp()*.35));
function applyFx(e,sp,dmg){if(e.dead)return;if(sp.stun){e.stn=Math.max(e.stn||0,sp.stun);e.st=0;return}if(sp.chk){if(CHK_IMM.includes(e.t))return;e.chk=300;e.dots=[];e.slow=null;e.st=0;return}if(sp.dot){e.dots=e.dots||[];const d=e.dots.find(x=>x.k===sp.dot[0]),dps=Math.max(1,dmg*sp.dot[1]);if(d){d.left=sp.dot[2];d.dps=Math.max(d.dps,dps)}else e.dots.push({k:sp.dot[0],dps,left:sp.dot[2]})}if(sp.slow)e.slow={m:sp.slow[0],left:sp.slow[1]}}
function spellAoe(p,hit){const sp=SPELLS[p.sp],col=spCol(sp);fxs.push({k:'ring',x:p.x,y:p.y,r:sp.aoe,life:.45,max:.45,c:col});burst(p.x,p.y,col,24,5);let n=0;
 for(const e of E){if(e.dead||hit.has(e))continue;if(Math.hypot(e.x-p.x,e.y-p.y)<=sp.aoe){const d2=Math.round(p.dmg*.6);hurtEnemy(e,d2);fl(e.x,e.y-.7,d2,col);applyFx(e,sp,d2);hit.add(e);n++}}if(n)gainXp('magic',2*n);sfx('hit')}
function spellHit(p,e0){skNow='magic';try{spellHit0(p,e0)}finally{skNow='melee'}}
function spellHit0(p,e0){const sp=SPELLS[p.sp],col=spCol(sp),hit=new Set([e0]);if(typeof spImpact==='function')spImpact(p.sp,p.x,p.y,sp.aoe?1.2:.8);if(sp.chk){if(CHK_IMM.includes(e0.t)){fl(e0.x,e0.y-.7,'immune','#fff');return}applyFx(e0,sp,1);fl(e0.x,e0.y-.7,'🐔 Bawk!',col);burst(p.x,p.y,col,16);sfx('bawk');gainXp('magic',6);return}hurtEnemy(e0,p.dmg);ancHit(e0,p.dmg);fl(e0.x,e0.y-.7,p.dmg,col);applyFx(e0,sp,p.dmg);gainXp('magic',4);burst(p.x,p.y,col,10);sfx('hit',ouchPitch(e0));
 if(sp.aoe)spellAoe(p,hit);
 if(sp.chain){let from=e0;for(let k=0;k<sp.chain;k++){let best=null,bd=5.5;for(const e of E){if(e.dead||hit.has(e))continue;const d=Math.hypot(e.x-from.x,e.y-from.y);if(d<bd){bd=d;best=e}}if(!best)break;
  fxs.push({k:'line',x:from.x,y:from.y-.4,x2:best.x,y2:best.y-.4,life:.3,max:.3,c:col});const d2=Math.round(p.dmg*.7);hurtEnemy(best,d2);fl(best.x,best.y-.7,d2,col);applyFx(best,sp,d2);hit.add(best);gainXp('magic',2);from=best}}}
/* who a spell goes for: the one being chased, else the nearest criminal (anyone with PvP on), else the nearest monster */
function spellTarget(r){const near=a=>Math.hypot(AX(a)-P.x,AY(a)-P.y),c=P.chase;if(c&&!c.dead&&near(c)<r)return c;const m=nearestEnemy(r);let b=null,bd=r;
 for(const a of [...bots,...netRem()]){if(a.dead||!(isCrim(a)||stance))continue;const d=near(a);if(d<bd){bd=d;b=a}}return b&&(!m||bd<=near(m)||(ESPEC[m.t]&&ESPEC[m.t].pass))?b:m}
function spellActor(p){for(const a of [...bots,...netRem(),...guards,...npcs]){if(a.dead||!(a===p.tg||isCrim(a)||(stance&&!a.guard&&!a.npc)))continue;if(Math.hypot(AX(a)-p.x,AY(a)-.3-p.y)<.75&&(flagOf(a)==='red'||!safeAt(AX(a),AY(a)))&&!inFireZone(AX(a),AY(a)))return a}return null}
function spellHitActor(p,a){const sp=SPELLS[p.sp],col=spCol(sp),d=Math.max(1,Math.round(p.dmg*.6));spImpact(p.sp,p.x,p.y,sp.aoe?1.2:.8);burst(p.x,p.y,col,10);actorHit(P,a,d,1);fl(AX(a),AY(a)-.7,d,col);sfx('hit',430);if(isCrim(a))gainXp('magic',2)}
function castBolt(){if(chickenForm())return toast('🐔 Bawk! (chickens cannot cast)','#fc6');if(safeAt(P.x,P.y)){const q=spellTarget(8+spellTier()*.3);if(!q||ESPEC[q.t]||flagOf(q)!=='red')return wardMsg()}if(inFireZone(P.x,P.y))return toast('🔥 Peace by the campfire: no attack magic while the wood burns','#ffb84a');const tier=spellTier(),sp=SPELLS[tier],cost=4+tier*2;if(P.dead||CD.bolt>0)return;if(tier===10&&!P.dev&&chkCd>0)return toast('🐔 Curse recharging: '+Math.ceil(chkCd)+'s','#6af');if(P.mp<cost)return toast('Not enough mana','#6af');const t=spellTarget(8+tier*.3);let a=DIR[P.dir],vx=a[0],vy=a[1];
 if(t){const d=Math.hypot(AX(t)-P.x,AY(t)-P.y)||1;vx=(AX(t)-P.x)/d;vy=(AY(t)-P.y)/d;P.dir=Math.abs(vx)>Math.abs(vy)?(vx>0?2:1):(vy>0?0:3)}
 if(!P.dev&&lv('magic')<spReq(tier))return toast(sp.n+' needs Magic '+spReq(tier),'#6af');if(fizzle(spReq(tier))){P.mp-=Math.ceil(cost/2);CDM.bolt=.7;CD.bolt=.7;return}if(tier===10)chkCd=120;P.mp-=cost;CDM.bolt=(.9+tier*.04)/(1+Math.min(.5,lv('magic')*.005)+Math.min(.6,G().cast/100));CD.bolt=CDM.bolt;P.swing=.25;hev('cast',CDM.bolt,t?AX(t):null,t?AY(t):null,sp.c);netAct('bolt',tier,vx,vy);if(typeof spImpact==='function')spImpact(tier,P.x,P.y-.3,.35);proj.push({x:P.x,y:P.y-.3,vx:vx*(sp.spd||9),vy:vy*(sp.spd||9),dmg:Math.round((3+lv('magic')*.9+(W_().mag||0))*rnd(.9,1.15)*(sp.dm||1)),life:1.1*9/(sp.spd||9)+.1,own:'p',tg:t,sp:tier,sz:3+tier*.5});if(t)gainXp('magic',2+tier);sfx('bolt')}
function castMend(){if(chickenForm())return toast('🐔 Bawk! (chickens cannot cast)','#fc6');if(CD.mend>0||P.dead)return;if(lv('magic')<5)return toast('Mend unlocks at Magic 5','#6af');const tier=spellTier(),cost=8+tier;if(P.mp<cost)return toast('Not enough mana','#6af');if(P.hp>=maxHp())return;
 P.mp-=cost;hev('mend',.75,null,null,'#8f8');netAct('mend',tier);CD.mend=2/(1+Math.min(.6,G().cast/100));const h=Math.round(10+lv('magic')*1.5),col=spCol(SPELLS[tier]);P.hp=Math.min(maxHp(),P.hp+h);if(tier>=2)P.hot={left:5,per:2+tier*.9};gainXp('magic',8);gainXp('vitality',3);fl(P.x,P.y-.8,'+'+h,'#6f6');burst(P.x,P.y-.4,col,12+tier*3);fxs.push({k:'ring',x:P.x,y:P.y,r:1.2+tier*.15,life:.5,max:.5,c:col});sfx('heal')}
function eatBest(){if(CD.eat>0||P.dead)return;let b=null;for(const i of P.inv){const it=ITEMS[i.id];if(it.heal&&!it.pot&&(!b||it.heal>ITEMS[b.id].heal))b=i}
 if(!b)return toast('No food!','#f66');if(P.hp>=maxHp())return;const h=ITEMS[b.id].heal;take(b.id);P.hp=Math.min(maxHp(),P.hp+h);fl(P.x,P.y-.8,'+'+h,'#6f6');gainXp('vitality',h*.25);sfx('heal');CD.eat=1.1}
function doJump(){if(P.dead||CD.jump>0)return;const a=DIR[P.dir]||[0,1];let L=null;
 for(const n of [1,2]){const x=Math.floor(P.x+a[0]*n),y=Math.floor(P.y+a[1]*n);if(walkable(x,y)){L=[x+.5,y+.5];break}}
 if(!L){let bd=9;for(let dy=-3;dy<=3;dy++)for(let dx=-3;dx<=3;dx++){const x=Math.floor(P.x)+dx,y=Math.floor(P.y)+dy;if(walkable(x,y)){const d=Math.hypot(dx,dy)+(dx*a[0]+dy*a[1]>0?-.5:0);if(d<bd){bd=d;L=[x+.5,y+.5]}}}}
 if(!L)return toast('Nowhere to jump','#f66');
 burst(P.x,P.y,'#cde',8);hev('jump',.55);P.x=L[0];P.y=L[1];P.path=null;P.chase=null;CD.jump=1;burst(P.x,P.y,'#cde',10);sfx('bolt');netAct('jump')}
/* Invisibility Potion: two minutes unseen by monsters and other players; attacking ends it. Dungeon creatures are not fooled. */
const hidden=(p,e)=>p.invT>0&&!(e&&e.dun);
function drinkInvis(){if(P.dead||(CD.ipot||0)>0)return;if(!count('ipotion'))return toast('No invisibility potions (15g at any shop)','#f66');if(isCrim(P))return toast('🔴 Criminals cannot hide','#f66');if(P.invT>110)return toast('You are already invisible','#bfe8ff');
 take('ipotion');P.invT=ITEMS.ipotion.invis;P.ivn=((P.ivn|0)+1)%1e6;P.chase=null;CD.ipot=1.5;burst(P.x,P.y-.4,'#bfe8ff',22);sfx('heal');toast('👻 Invisible for 2 minutes. Attacking breaks it','#bfe8ff');if(dunXAt(P.x,P.y))sys('👻 The creatures of this dungeon can still sense you.','#fc6')}
function breakInvis(why){if(!P||!(P.invT>0))return;P.invT=0;burst(P.x,P.y-.4,'#bfe8ff',14);toast('👻 '+why,'#ffd36b')}
function invisTick(dt){if(!(P.invT>0))return;const o=P.invT;P.invT-=dt;if(P.dead||isCrim(P))return breakInvis('You are visible again');if(o>15&&P.invT<=15)toast('👻 Invisibility ends in 15 seconds','#ffd36b');if(P.invT<=0){P.invT=1e-9;breakInvis('You are visible again')}}
function drinkHp(){if(CD.hpot>0||P.dead)return;if(!count('hpotion'))return toast('No health potions','#f66');if(P.hp>=maxHp())return toast('Health is full');const h=healAmt(ITEMS.hpotion);take('hpotion');P.hp=Math.min(maxHp(),P.hp+h);fl(P.x,P.y-.8,'+'+h,'#ff7a7a');burst(P.x,P.y-.4,'#ff6a6a',12);gainXp('vitality',h*.15);sfx('heal');CD.hpot=1.5}
function drinkMp(){if(CD.mpot>0||P.dead)return;if(!count('potion'))return toast('No mana potions','#f66');if(P.mp>=maxMp())return toast('Mana is full');const m=manaAmt(ITEMS.potion);take('potion');P.mp=Math.min(maxMp(),P.mp+m);fl(P.x,P.y-.8,'+'+m+' MP','#6af');burst(P.x,P.y-.4,'#6ab0ff',12);sfx('heal');CD.mpot=1.5}
const FIRE_R=2,FIRE_MAX=600;
function fireList(){return objs.filter(o=>o.t==='fire'&&!o.dead&&(!o.exp||o.exp>clock))}
const NOFLEE=new Set(['sheep','chicken','cow','pig','rabbit','deer','camel']);
function fireNear(x,y,r){for(const o of objs){if(o.t==='fire'&&!o.dead&&(!o.exp||o.exp>clock)&&Math.abs(x-(o.x+.5))<=r&&Math.abs(y-(o.y+.5))<=r)return o}return null}
function inFireZone(x,y){for(const o of objs){if(o.t==='fire'&&!o.dead&&(!o.exp||o.exp>clock)&&Math.abs(x-(o.x+.5))<=FIRE_R&&Math.abs(y-(o.y+.5))<=FIRE_R)return o}return null}
function addWood(o){if(!count('log'))return toast('Need a log','#f66');if((o.exp-clock)>FIRE_MAX-60)return toast('🔥 The fire is blazing already');take('log');o.exp=Math.min(clock+FIRE_MAX,Math.max(o.exp,clock)+90);if(typeof netSend==='function'&&NET.on)netSend({t:'fire',x:o.x,y:o.y,w:1});burst(o.x+.5,o.y+.5,'#fa3',10);sfx('pick');toast('🪵 Wood added · burns '+Math.ceil(o.exp-clock)+'s','#ffb84a');CD.fire=.6}
function lightFire(){if(CD.fire>0||P.dead)return;if(!count('log'))return toast('Need a log','#f66');const f=DIR[P.dir],x=Math.floor(P.x)+f[0],y=Math.floor(P.y)+f[1];{const fo=objAt.get(idx(x,y));if(fo&&fo.t==='fire')return addWood(fo)}if(!walkable(x,y)||objAt.has(idx(x,y)))return toast('Can\'t light here');
 take('log');const o={x,y,t:'fire',hp:1,dead:0,exp:clock+90};objs.push(o);objAt.set(idx(x,y),o);if(typeof netSend==='function'&&NET.on)netSend({t:'fire',x,y});gainXp('cooking',3);CD.fire=1;burst(x+.5,y+.5,'#fa3',10);sfx('pick');toast('🔥 Campfire lit (90s) · safe zone 4×4. Add wood to keep it burning')}
/* ---------- enemies / bots / boss ---------- */
function updPassive(e,s,dt){e.flash-=dt;let tx=null,ty=null,sp=s.spd;e.mv=false;
 if(e.flee>0){e.flee-=dt;const dx=e.x-P.x,dy=e.y-P.y,m=Math.hypot(dx,dy)||1;tx=e.x+dx/m*3;ty=e.y+dy/m*3;sp*=2.3}
 else{if(Math.random()<dt*.5){e.wx=e.hx+rnd(-s.rad,s.rad);e.wy=e.hy+rnd(-s.rad,s.rad)}if(e.wx!=null){tx=e.wx;ty=e.wy;sp*=.6;if(Math.hypot(tx-e.x,ty-e.y)<.2)e.wx=null}}
 if(tx!=null){const dx=tx-e.x,dy=ty-e.y,m=Math.hypot(dx,dy)||1,vx=dx/m*sp*dt,vy=dy/m*sp*dt,ox=e.x,oy=e.y;moveEnt(e,vx,vy);if(e.x===ox&&e.y===oy&&m>.3){moveEnt(e,vx*1.5,0);moveEnt(e,0,vy*1.5)}e.mv=e.x!==ox||e.y!==oy;if(Math.abs(dx)>.05)e.dir=dx>0?2:1}
 if(Math.random()<dt*.02&&Math.hypot(e.x-P.x,e.y-P.y)<9){const sh=e.t==='sheep';fl(e.x,e.y-.6,sh?'meh':'bawk','#fff');if(Math.random()<.3)sfx(sh?'baa':'bawk')}}
function updEnemies(dt){if(NET.sim)return netMobs(dt);for(const e of E){if(e.dead){if(clock>e.dead&&e.t!=='wyrm'&&e.t!=='rooster'&&Math.hypot(e.hx-P.x,e.hy-P.y)>6){e.dead=0;e.hp=e.mhp;e.x=e.hx;e.y=e.hy;e.st=0}continue}
  if(Math.abs(e.x-P.x)>40||Math.abs(e.y-P.y)>40)continue;
  if(e.chk>0){e.chk-=dt;e.st=0;e.sw=0;continue}
  if(e.stn>0){e.stn-=dt;e.st=0;e.sw=0;continue}
  if(!e.dragon&&!e.mb&&e.t!=='wyrm'&&!NOFLEE.has(e.t)){const fo=fireNear(e.x,e.y,FIRE_R+2.5);if(fo){const dx=e.x-(fo.x+.5),dy=e.y-(fo.y+.5),m=Math.hypot(dx,dy)||1;e.st=0;e.sw=0;moveEnt(e,dx/m*3.2*dt,dy/m*3.2*dt);if(Math.random()<dt*.5)fl(e.x,e.y-.7,'!','#ffb84a');continue}}
  if(e.dots&&e.dots.length){let col='#ccc';for(let i=e.dots.length-1;i>=0;i--){const d=e.dots[i];d.left-=dt;e.dotA=(e.dotA||0)+d.dps*dt;col=DOTC[d.k];if(d.left<=0)e.dots.splice(i,1)}
   if(e.dotA>=1){const dm=Math.floor(e.dotA);e.dotA-=dm;skNow='magic';hurtEnemy(e,dm,'p');skNow='melee';if(e.dead)continue;e.dotS=(e.dotS||0)+dm;if(clock>(e.dotT||0)){fl(e.x,e.y-.7,e.dotS,col);e.dotS=0;e.dotT=clock+.8;gainXp('magic',.5)}}
   if(Math.random()<dt*10)parts.push({x:e.x+rnd(-.3,.3),y:e.y-.4,vx:rnd(-.3,.3),vy:-1.2,life:.5,c:col,sz:2})}
  if(e.slow){e.slow.left-=dt;if(Math.random()<dt*6)parts.push({x:e.x+rnd(-.3,.3),y:e.y,vx:0,vy:-.5,life:.4,c:DOTC.slow,sz:2});if(e.slow.left<=0)e.slow=null}
  const s=ESPEC[e.t];if(s.pass){updPassive(e,s,dt);continue}if(e.dragon)dragonAI(e,s,dt);e.cd-=dt;e.flash-=dt;e.sw=(e.sw||0)-dt;const d=Math.hypot(P.x-e.x,P.y-e.y),hd=Math.hypot(e.hx-e.x,e.hy-e.y);
  if(!P.dead&&e.st===0&&!hidden(P,e)&&d<s.ag&&!safeAt(P.x,P.y)&&!inFireZone(P.x,P.y))e.st=1;
  if(e.st===1&&(P.dead||hidden(P,e)||d>s.ag*(e.t==='wyrm'||e.t==='wizard'?2.2:1.5)||hd>(e.t==='wyrm'?60:e.t==='wizard'?24:13)||safeAt(P.x,P.y)||inFireZone(P.x,P.y)))e.st=2;
  if(e.t==='wyrm'&&e.st===2){e.st=0;e.hx=e.x;e.hy=e.y}
  let tx=null,ty=null,sp=s.spd*(e.slow?e.slow.m:1)*(FASTM.has(e.t)||e.el||e.t==='wyrm'||e.t==='rooster'?1:.65);
  if(e.st===1){tx=P.x;ty=P.y;if(d<1.05){if(e.cd<=0){e.cd=e.t==='wyrm'?1.6:1.2;e.sw=.25;if(Math.random()<.88-clamp(lv('agility')*.003,0,.25)){const dd=s.dmg*(e.dm||1)*rnd(.8,1.2);playerHit(dd);if(s.ab&&s.ab.includes('drain'))e.hp=Math.min(e.mhp,e.hp+dd*.5)}else{fl(P.x,P.y-.8,'Dodge!','#9cf');gainXp('agility',3);sfx('miss')}}tx=null}
   if(s.ab)mobAb(e,s,d,dt);
   /* every elite knows the Chicken Curse: slow and easy to see coming */
   if(e.el){e.hnT=(e.hnT==null?rnd(4,9):e.hnT)-dt;if(e.hnT<=0&&d<8&&d>1.2){e.hnT=rnd(14,20);const a=Math.atan2(P.y-e.y,P.x-e.x);proj.push({x:e.x,y:e.y-.5,vx:Math.cos(a)*4.4,vy:Math.sin(a)*4.4,dmg:Math.max(1,Math.round(s.dmg*.2)),life:2.6,own:'e',fx:'hen',mk:'hen'});sfx('bawk')}}
   if(e.el==='shaman'){e.fire-=dt;if(e.fire<=0&&d<8&&d>1.5){e.fire=2.4;const a=Math.atan2(P.y-e.y,P.x-e.x);proj.push({x:e.x,y:e.y-.5,vx:Math.cos(a)*5,vy:Math.sin(a)*5,dmg:Math.round(s.dmg*.9),life:2,own:'e',mk:mobKind(e.t)==='arrow'?'arc':mobKind(e.t)});sfx('bolt');for(const o of E){if(!o.dead&&o!==e&&o.t===e.t&&Math.hypot(o.x-e.x,o.y-e.y)<6&&o.hp<o.mhp)o.hp=Math.min(o.mhp,o.hp+o.mhp*.08)}}}
   if(e.t==='wizard'){e.fire-=dt;e.nova=(e.nova||6)-dt;
    if(e.fire<=0&&d<14&&d>1.5){e.fire=1.8;const a0=Math.atan2(P.y-e.y,P.x-e.x);for(const o of [-.35,0,.35])proj.push({mk:o<0?'ice':o>0?'bolt':'fire',x:e.x,y:e.y-.5,vx:Math.cos(a0+o)*6,vy:Math.sin(a0+o)*6,dmg:Math.round(s.dmg*.7),life:2.5,own:'e'});sfx('bolt')}
    if(e.nova<=0){e.nova=9;e.novaT=.9;fxs.push({k:'ring',x:e.x,y:e.y,r:4.2,life:.9,max:.9,c:'#b46aff'});fl(e.x,e.y-1.5,'⚠ NOVA','#c9f')}
    if(e.novaT>0){e.novaT-=dt;if(e.novaT<=0&&d<4.4)playerHit(s.dmg*1.3)}
    for(const [k,f] of [['p1',.66],['p2',.33]])if(!e[k]&&e.hp<e.mhp*f){e[k]=1;sys('💀 "Rise, my servants!"','#c9f');for(let i=0;i<4;i++){const a=i*1.57,m=dunMob('wraith',e.x+Math.cos(a)*3,e.y+Math.sin(a)*3,4);m.temp=1;m.st=1;if(!solid[idx(Math.floor(m.x),Math.floor(m.y))])E.push(m)}}}
   if(e.t==='wyrm'){e.fire-=dt;if(e.fire<=0&&d<9&&d>2){e.fire=3;const a=Math.atan2(P.y-e.y,P.x-e.x);proj.push({x:e.x,y:e.y-.5,vx:Math.cos(a)*5,vy:Math.sin(a)*5,dmg:10,life:2,own:'e',mk:'fire'});sfx('bolt')}}}
  else if(e.st===2){tx=e.hx;ty=e.hy;sp*=1.3;e.hp=Math.min(e.mhp,e.hp+dt*e.mhp*.05);if(hd<.4)e.st=0}
  else if(Math.random()<dt*.4){e.wx=e.hx+rnd(-2.5,2.5);e.wy=e.hy+rnd(-2.5,2.5)}
  if(e.st===0&&e.wx!=null){tx=e.wx;ty=e.wy;sp*=.5;if(Math.hypot(tx-e.x,ty-e.y)<.2)e.wx=null}
  if(tx!=null){const dx=tx-e.x,dy=ty-e.y,m=Math.hypot(dx,dy)||1,vx=dx/m*sp*dt,vy=dy/m*sp*dt;
   if(!safeAt(e.x+vx,e.y+vy)||e.t==='wyrm'){const ox=e.x,oy=e.y;moveEnt(e,vx,vy);if(e.x===ox&&e.y===oy&&m>.3){moveEnt(e,vx*1.5,0);moveEnt(e,0,vy*1.5)}}
   e.dir=Math.abs(dx)>Math.abs(dy)?(dx>0?2:1):(dy>0?0:3)}}}
const BN=['Aldric','Mira','Thorn','Lyra','Gus','Zed','Nyx','Pebble'],BC=['#c33','#3a8','#a5a','#e90','#39c','#8a5','#c66','#69f'];
const BSPEC=[['melee',35,'defense',28],['magic',30,'agility',22],['mining',24,'crafting',20],['fishing',26,'cooking',18],['woodcut',22,'crafting',14],['melee',32,'magic',27],['agility',34,'melee',28],['defense',31,'vitality',29]];
function botXp(sp){const o={};for(const s of SK)o[s[0]]=xpAt(ri(2,8));o[sp[0]]=xpAt(sp[1]);o[sp[2]]=xpAt(sp[3]);return o}
function spawnBots(){for(let i=0;i<8;i++)bots.push({xp:botXp(BSPEC[i]),gold:ri(150,400),top:[BSPEC[i][0],BSPEC[i][2]],isBot:true,act:true,name:BN[i],col:BC[i],x:CX+rnd(-5,5),y:CY+rnd(2,6),dir:0,tx:null,ty:null,wait:rnd(0,3),ph:Math.random()*9,hp:60,mhp:60,dead:0,flag:null,fT:0,vic:0,cd:0,sw:0,flash:0,target:null,tT:0,pk:i===5||i===6,pt:rnd(50,110)})}
function updBots(dt){for(const b of bots){
 if(b.dead){if(clock>b.dead){b.dead=0;b.hp=b.mhp;b.x=CX+rnd(-4,4);b.y=CY+rnd(2,6);b.flag=null;b.fT=0;b.vic=0;b.target=null;b.tx=null}continue}
 b.cd-=dt;b.sw-=dt;b.flash-=dt;b.gt=(b.gt||0)-dt;if(b.gt<=0){b.gt=rnd(15,30);b.xp[pick(b.top)]+=ri(40,120);b.gold+=ri(3,15)}
 if(b.hp<b.mhp&&!b.target)b.hp=Math.min(b.mhp,b.hp+dt*1.5);
 if(b.pk&&!b.target){b.pt-=dt;if(b.pt<=0){b.pt=rnd(80,170);const c=bots.filter(o=>o!==b&&!o.dead&&!o.pk&&dA(b,o)<18);if(!P.dead&&!isCrim(P)&&dA(b,P)<16&&Math.random()<.5)c.push(P);if(c.length){b.target=pick(c);b.tT=clock+30}}}
 if(b.target&&(b.target.dead||clock>b.tT))b.target=null;
 if(b.target){const t=b.target,d=dA(b,t);if(d>1.1)steer(b,AX(t),AY(t),3.2,dt);else if(b.cd<=0){b.cd=1.3;b.sw=.25;if(Math.random()<.8)actorHit(b,t,ri(4,8))}continue}
 if(boss&&!boss.dead){const d=Math.hypot(boss.x-b.x,boss.y-b.y);if(d>2.2){b.tx=boss.x+rnd(-1.5,1.5);b.ty=boss.y+rnd(-1.5,1.5)}else{if(boss.hp>boss.mhp*.12)boss.hp=Math.max(boss.mhp*.12,boss.hp-1.4*dt)}}
 else if(b.wait>0){b.wait-=dt}else if(b.tx==null){let tries=0,x,y;do{x=b.x+rnd(-9,9);y=b.y+rnd(-9,9);tries++}while(tries<10&&(!canStand(x,y)||Math.hypot(x-CX,y-CY)>18));b.tx=x;b.ty=y}
 if(b.tx!=null){const dx=b.tx-b.x,dy=b.ty-b.y,m=Math.hypot(dx,dy);if(m<.3){b.tx=null;b.wait=rnd(2,7)}else{moveEnt(b,dx/m*2.6*dt,dy/m*2.6*dt);b.dir=Math.abs(dx)>Math.abs(dy)?(dx>0?2:1):(dy>0?0:3)}}}}
function spawnBoss(){let x,y,t=0;do{x=ri(5,MW-5);y=ri(5,MH-5);t++}while(t<9000&&(!reach[idx(x,y)]||solid[idx(x,y)]||Math.hypot(x-CX,y-CY)<70||safeAt(x,y)));if(t>=9000)return;
 const e=mkEnemy('wyrm',x+.5,y+.5);e.born=clock;E.push(e);boss=e;P.bossDmg=0;sfx('boss');{const hub=[{n:'the capital',x:CX,y:CY},...VIL.map(v=>({n:v.name,x:v.x,y:v.y}))].sort((a,b)=>Math.hypot(a.x-x,a.y-y)-Math.hypot(b.x-x,b.y-y))[0];sys('🐉 The EMBER WYRM has awoken in the wilds, '+Math.round(Math.hypot(hub.x-x,hub.y-y))+' tiles from '+hub.n+'! Heroes are rushing to fight it.','#ff7a3a')}toast('🐉 EMBER WYRM AWAKENS');}
function updProj(dt){for(let i=proj.length-1;i>=0;i--){const p=proj[i];p.x+=p.vx*dt;p.y+=p.vy*dt;p.life-=dt;let rm=p.life<=0||!inb(Math.floor(p.x),Math.floor(p.y))||(solid[idx(Math.floor(p.x),Math.floor(p.y))]&&isWater(Math.floor(p.x),Math.floor(p.y))===false&&!objAt.has(idx(Math.floor(p.x),Math.floor(p.y))));if(p.own!=='p'&&inFireZone(p.x,p.y)){rm=true;if(Math.random()<.5)burst(p.x,p.y,'#fc8',4)}
  if(p.own==='p'){let hit=null;for(const e of E){if(!e.dead&&Math.hypot(e.x-p.x,e.y-.3-p.y)<.7){hit=e;break}}const who=hit||SPELLS[p.sp].chk?null:spellActor(p);if(hit){spellHit(p,hit);rm=true}else if(who){spellHitActor(p,who);rm=true}else if(SPELLS[p.sp].chk){if(NET.on&&NET.others)for(const o of NET.others.values()){if(!o.dead&&Math.hypot(o.x-p.x,o.y-.3-p.y)<.8){cursePlayer(o);burst(p.x,p.y,'#ffe27a',16);rm=true;break}}}else if(rm&&SPELLS[p.sp].aoe)spellAoe(p,new Set())}
  else if(p.own==='o'){const h=E.find(e=>!e.dead&&Math.hypot(e.x-p.x,e.y-.3-p.y)<.7)||[P,...netRem()].find(a=>a.id!==p.by&&!(a.dead>0)&&(isCrim(a)||SPELLS[p.sp].chk)&&Math.hypot(a.x-p.x,a.y-.3-p.y)<.7);if(h){netSpellLands(p,h);rm=true}else if(rm&&SPELLS[p.sp].aoe)netSpellLands(p,null)}
  else if(NET.sim){/* looks only: the server deals the damage */if([P,...netRem()].some(a=>!(a.dead>0)&&Math.hypot(a.x-p.x,a.y-.3-p.y)<.6)){spImpact(p.mk||'arc',p.x,p.y,.7);rm=true}}
  else if(!P.dead&&Math.hypot(P.x-p.x,P.y-.3-p.y)<.6){playerHit(p.dmg);if(p.fx)playerFx(p.fx);spImpact(p.mk||'arc',p.x,p.y,.7);burst(p.x,p.y,p.fx==='slow'?'#8cf':p.fx==='psn'?'#8d4':p.fx==='curse'?'#c9f':'#f93',10);rm=true}
  if(rm)proj.splice(i,1);else if(Math.random()<.5)parts.push({x:p.x,y:p.y,vx:0,vy:0,life:.25,c:p.sp!=null?spCol(SPELLS[p.sp]):'rgb('+projFx(p)[0]+')',sz:2})}}
/* ---------- main update ---------- */
let goal=null,chaseT=0;
function setPath(tx,ty,adj){const p=bfs(Math.floor(P.x),Math.floor(P.y),tx,ty,40000,adj);return p}
function updPlayer(dt){
 if(P.dead){P.dead-=dt;if(P.dead<=0){P.dead=0;{const sp=P.spawn||{x:CX+.5,y:CY+1.5};P.x=sp.x;P.y=sp.y}P.hp=Math.ceil(maxHp()*.5);P.path=null;P.chicken=0;P.shroomT=0;ills.length=0}return}
 P.cd-=dt;P.swing-=dt;P.hurt-=dt;for(const k in CD)CD[k]-=dt;if(chkCd>0)chkCd-=dt;if(P.chickT>0){P.chickT-=dt;if(P.chickT<=0){P.chickT=0;if(P.chicken){P.chicken=0;sys('✨ The curse wears off. You are human again!','#9fe3ff');toast('✨ Human again','#9fe3ff')}}}
 const rv=P.shroomT>0?-1:1;let vx=input.x*rv,vy=input.y*rv;if(G3.on&&G3.yaw){const cy=Math.cos(G3.yaw),sy=Math.sin(G3.yaw),ox=vx;vx=ox*cy-vy*sy;vy=ox*sy+vy*cy}const mag=Math.hypot(vx,vy);
 if(mag>.15){P.path=null;goal=null;P.chase=null;if(act)stopAct();if(mag>1){vx/=mag;vy/=mag}}else{vx=vy=0}
 if(P.chase&&P.chase.act&&!stance&&!isCrim(P.chase))P.chase=null;
 if(P.chase&&P.chase.remote&&(P.chase.hp<=0||P.chase.bd||NET.others.get(P.chase.id)!==P.chase))P.chase=null;
 if(P.chase){if(P.chase.dead)P.chase=null;else{const d=Math.hypot(AX(P.chase)-P.x,AY(P.chase)-P.y);if(d<1.5){P.path=null;playerAttack()}else{chaseT-=dt;if(chaseT<=0||!P.path){chaseT=.35;P.path=setPath(Math.floor(AX(P.chase)),Math.floor(AY(P.chase)),true)}}}}
 if(!mag&&P.path&&P.path.length){const L=P.path[P.path.length-1];if(!P.sk||Math.hypot(P.x-P.sk.x,P.y-P.sk.y)>.2){P.sk={x:P.x,y:P.y,t:0}}else{P.sk.t+=dt;if(P.sk.t>1.3){P.sk=null;if(!P.rep){P.rep=1;const np=setPath(L[0],L[1],!!goal);if(np&&np.length)P.path=np;else{P.path=null;goal=null}}else{P.rep=0;P.path=null;goal=null;toast('🚧 Path blocked','#fc9')}}}}
 if(!P.path)P.sk=null;
 if(!mag&&P.path){if(P.path.length){const [tx,ty]=P.path[0],dx=tx+.5-P.x,dy=ty+.5-P.y,d=Math.hypot(dx,dy);if(d<.14)P.path.shift();else{vx=dx/d;vy=dy/d}}
  if(!P.path.length){P.path=null;P.rep=0;if(goal){const g=goal;goal=null;startInteract(g)}}}
 if(P.drunkT>0){P.drunkT-=dt;if(P.drunkT<=0){P.beers=0;P.drunkT=0;toast('🍺 You sober up','#9fe3ff')}}
 if(P.passT>0){P.passT-=dt;vx=vy=0;P.path=null;goal=null;if(P.passT<=0)toast('🥴 You wake up with a headache','#fc6')}
 if((vx||vy)&&isDrunk()){const w=clock*3.3;vx+=Math.sin(w)*.7;vy+=Math.cos(w*.8)*.7;const m2=Math.hypot(vx,vy);if(m2>1){vx/=m2;vy/=m2}}
 const moving=vx||vy;if(input.atk&&!P.chase)playerAttack();
 const sprint=input.run&&moving&&P.st>0&&!P.tired;
 if(P.slowT>0)P.slowT-=dt;if(P.psnT>0){P.psnT-=dt;P.psnA=(P.psnA||0)+dt;if(P.psnA>=1){P.psnA=0;playerHit(4+Math.round(maxHp()*.012))}}
 if(P.tired&&P.st>maxSt()*.25)P.tired=false;if(P.st<=0)P.tired=true;
 let sp=(P.shroomT>0?1.6:(chickenForm()?1.15:1))*(P.hasteT>0?1.4:1)*(P.dev?3:1)*3.3*(1+Math.min(.25,lv('agility')*.004+G().spd/100))*(sprint?1.7:1)*(act?0:1)*(P.slowT>0?.55:1);
 if(moving){moveEnt(P,vx*sp*dt,vy*sp*dt);P.fx=vx;P.fy=vy;P.dir=Math.abs(vx)>Math.abs(vy)?(vx>0?2:1):(vy>0?0:3);P.d8=((Math.round(Math.atan2(vx,vy)/.7854)%8)+8)%8;P.walk=(P.walk||0)+dt*(sprint?12:8);P.play+=0}
 if(sprint){P.st-=7*dt;P.agT=(P.agT||0)+dt;if(P.agT>1.4){P.agT=0;gainXp('agility',3)}}else{P.st=Math.min(maxSt(),P.st+(act&&(act.kind==='fish'||act.kind==='mine')?.6:moving?2.5:5.5)*dt)}
 if(moving&&!sprint){P.wT=(P.wT||0)+dt;if(P.wT>6){P.wT=0;gainXp('agility',1)}}
 if(P.hurt<=0){const r=(.35+lv('vitality')*.04)*dt;if(P.hp<maxHp()){P.hp=Math.min(maxHp(),P.hp+r);P.rg=(P.rg||0)+r;if(P.rg>8){P.rg=0;gainXp('vitality',2)}}}
 {const gg=G();P.mp=Math.min(maxMp(),P.mp+(.35+lv('magic')*.05+gg.mpr)*dt);if(gg.hpr>0&&P.hp<maxHp())P.hp=Math.min(maxHp(),P.hp+gg.hpr*dt)}P.hp=Math.min(P.hp,maxHp());
 if(P.hot&&P.hot.left>0){P.hot.left-=dt;P.hp=Math.min(maxHp(),P.hp+P.hot.per*dt)}
 updAct(dt);P.play+=dt}
/* ---- cottage rentals (real-time minutes) ---- */
const HPRICE={10:20,20:35,30:50,45:70,60:90};
function occOf(b){if(b.occ&&b.occ.exp>Date.now())return b.occ;b.occ=null;return null}
function rentLeft(){return P.rent?Math.max(0,P.rent.exp-Date.now()):0}
function rentHouse(b,m){const now=Date.now();if(occOf(b))return toast('Occupied','#f66');if(NET.ws){if(P.gold<HPRICE[m])return toast('Not enough gold','#f66');NET.hq={id:b.id,m};return netSend({t:'hrq',id:b.id,m})}if(rentLeft()>0&&P.rent.id!==b.id)return toast('You already rent another cottage','#f66');
 const left=rentLeft(),add=m*60000;if(left+add>61*60000)return toast('Max 60 minutes at a time','#f66');const cost=HPRICE[m];if(P.gold<cost)return toast('Not enough gold','#f66');
 P.gold-=cost;P.rent={id:b.id,exp:now+left+add};sfx('pick');toast(`🏠 Cottage rented for ${m} min`)}
function enterHouse(b){if(!(P.rent&&P.rent.id===b.id&&rentLeft()>0))return;P.inside=b.id;P.insideT=0;P.insideSince=Date.now();P.path=null;P.chase=null;stopAct();closePanel();portCh=null;save()}
function leaveHouse(msg){const b=houses[P.inside]||houses[0],mins=(Date.now()-(P.insideSince||Date.now()))/60000;P.inside=null;P.x=b.dx+.5;P.y=b.dy+.5;P.path=null;cam.x=P.x;cam.y=P.y;
 if(mins>=3){P.rested=Date.now()+15*60000;sys('😌 Well rested! +20% skill xp for 15 minutes.','#9fe3ff')}if(msg)sys(msg,'#fc9')}
function insideTick(dt){P.insideT+=dt;if(P.chicken&&P.insideT>8){P.chicken=0;P.chickT=0;sys('😴 After a good rest you wake up human again!','#9fe3ff');toast('🧍 You are human again!')}const f=dt*.025;P.hp=Math.min(maxHp(),P.hp+maxHp()*f);P.mp=Math.min(maxMp(),P.mp+maxMp()*f);P.st=Math.min(maxSt(),P.st+maxSt()*f*2);
 if(rentLeft()<=0)leaveHouse('⏰ Your rent ran out – the landlady shows you out.')}
let portCh=null;const PORT_CD=30*60*1000;
function trackVillage(){if(Math.hypot(P.x-CX,P.y-CY)<TOWN_R)P.lastV={x:CX+.5,y:CY+2.5,n:'Hearthmoor Town'};else{const v=VIL.find(v=>Math.hypot(P.x-v.x,P.y-v.y)<VIL_R);if(v)P.lastV={x:v.x+.5,y:v.y+1.5,n:v.name}}}
function castPortal(){if(P.dead)return;if(chickenForm())return toast('🐔 Bawk! (a chicken cannot open portals)','#fc6');if(portCh){portCh=null;return toast('Portal cancelled')}const rem=(P.portAt||0)-Date.now();if(rem>0)return toast(`🌀 Portal recharging: ${Math.ceil(rem/60000)} min`,'#c9f');
 portCh={left:4,x:P.x,y:P.y,hp:P.hp,to:MAINTOWN};toast('🌀 Opening portal to '+MAINTOWN.n+'… stand still','#c9f')}
const MAINTOWN={n:'the main town',x:CX+.5,y:CY+1.5};
function readScroll(){if(P.dead)return;if(chickenForm())return toast('🐔 Bawk!','#fc6');if(portCh)return toast('Already channelling');if(!count('tscroll'))return toast('No scrolls','#f66');portCh={left:3,x:P.x,y:P.y,hp:P.hp,to:MAINTOWN,scroll:1};toast('📜 Reading scroll… stand still','#c9f')}
function updPortal(dt){trackVillage();if(!portCh)return;if(P.dead||P.hp<portCh.hp-.01||Math.hypot(P.x-portCh.x,P.y-portCh.y)>.6){portCh=null;return toast('Portal interrupted','#f66')}
 portCh.hp=P.hp;portCh.left-=dt;if(Math.random()<dt*30)parts.push({x:P.x+rnd(-.5,.5),y:P.y,vx:0,vy:-2,life:.6,c:'#b46aff',sz:2});
 if(portCh.left<=0){const v=portCh.to||MAINTOWN;if(portCh.scroll)take('tscroll');burst(P.x,P.y-.4,'#b46aff',30,5);fxs.push({k:'ring',x:P.x,y:P.y,r:2,life:.6,max:.6,c:'#b46aff'});P.x=v.x;P.y=v.y;P.path=null;P.chase=null;cam.x=P.x;cam.y=P.y;burst(P.x,P.y-.4,'#b46aff',30,5);fxs.push({k:'ring',x:P.x,y:P.y,r:2,life:.6,max:.6,c:'#b46aff'});if(!portCh.scroll)P.portAt=Date.now()+PORT_CD;sys('🌀 Portal to '+v.n+(portCh.scroll?'.':'. Recharges in 30 min.'),'#c9f');portCh=null;sfx('lvl')}}
function update(dt){clock+=dt;hazTick(dt);suppTick(dt);xTick(dt);netStep(dt);updPortal(dt);roosterT-=dt;if(roosterT<=0){spawnRooster();roosterT=rnd(300,540)}shroomSpawnT-=dt;if(shroomSpawnT<=0){spawnShroom();shroomSpawnT=rnd(60,150)}shroomTick(dt);if(P.inside)insideTick(dt);else if(shopSt)shopTick(dt);else updPlayer(dt);updEnemies(dt);updBots(dt);updNpcs(dt);updGuards(dt);updProj(dt);
 for(let i=objs.length-1;i>=0;i--){const o=objs[i];if(o.exp&&clock>o.exp){objs.splice(i,1);objAt.delete(idx(o.x,o.y));continue}
  if(o.dead&&clock>o.dead){o.dead=0;if(o.t==='tree'){o.hp=ri(2,4);solid[idx(o.x,o.y)]=1}else if(o.t==='rock'){o.hp=ri(2,3);solid[idx(o.x,o.y)]=1}else o.hp=1}}
 for(const o of objs)if(o.hp===1&&(o.t==='tree'||o.t==='rock')&&!o.init){o.init=1;o.hp=o.t==='tree'?ri(2,4):ri(2,3)}
 bossTimer-=dt;if(!boss&&bossTimer<=0){bossTimer=300;spawnBoss()}
 if(boss&&clock-boss.born>360){E.splice(E.indexOf(boss),1);boss=null;sys('The Ember Wyrm retreated into the mountains.','#f99')}
 for(let i=fxs.length-1;i>=0;i--){fxs[i].life-=dt;if(fxs[i].life<=0)fxs.splice(i,1)}
 for(let i=floats.length-1;i>=0;i--){const f=floats[i];f.life-=dt;f.y-=dt*.8;if(f.life<=0)floats.splice(i,1)}
 for(let i=parts.length-1;i>=0;i--){const p=parts[i];p.life-=dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=5*dt;if(p.life<=0)parts.splice(i,1)}
 cam.x+=(P.x-cam.x)*Math.min(1,dt*8);cam.y+=(P.y-cam.y)*Math.min(1,dt*8)}
/* ---------- save ---------- */
function svRep(k,v){if(k==='path'||k==='chase'||k==='dev'||k==='devBak'||k==='devT'||k==='god'||k==='thT')return undefined;if(k==='xp'&&this===P&&P.devBak)return P.devBak;return v}
function save(){netSave();try{P.wanted=flagOf(P)==='red'?Math.max(1,P.vic|0):0;if(!NET.on)localStorage.setItem('emberfall.v1',JSON.stringify(P,svRep))}catch(e){}}
function load(){if(NET.on)return NET.save;try{const s=JSON.parse(localStorage.getItem('emberfall.v1'));if(s&&s.xp)return s}catch(e){}return null}

const DADJ=["I told the dragon a joke about fire. It was a real scorcher, he didn't laugh.", "Why don't skeletons fight? They have no guts.", "I'm reading a book on anti-gravity. It's impossible to put down.", "What do you call a fake noodle? An impasta.", "Why did the scarecrow get promoted? Outstanding in his field.", "I used to hate stairs, but then I started taking them for granted.", "Why do dragons sleep all day? They like to hunt knights.", "What do you call a sleeping bull? A bulldozer.", "I only know 25 letters of the alphabet. I don't know y.", "Why did the slime cross the road? To get to the other slide.", "Did you hear about the claustrophobic goblin? He wanted more space.", "What's brown and sticky? A stick.", "I would tell you a construction joke, but I'm still working on it.", "Why can't you trust atoms? They make up everything.", "What do you call cheese that isn't yours? Nacho cheese.", "How does a wizard fix his roof? With magic shingles.", "Why was the math book sad? Too many problems.", "I'm afraid of elevators, so I'm taking steps to avoid them.", "What do you call a bear with no teeth? A gummy bear.", "What did the ocean say to the beach? Nothing, it just waved.", "I got a job at the bakery because I kneaded dough.", "Why did the orc bring a ladder to the tavern? He heard the drinks were on the house.", "How do you organize a space party? You planet.", "What do you call a lazy kangaroo? A pouch potato.", "What did one wall say to the other? I'll meet you at the corner.", "Why did the bag of gold go to therapy? Too many cents-itive issues.", "What do you get when you cross a vampire and a teacher? Lots of blood tests.", "I used to be a banker, but I lost interest.", "Why are ghosts bad liars? You can see right through them.", "What did the zero say to the eight? Nice belt.", "What do you call a pile of kittens? A meowtain.", "Why did the knight run around his bed? To catch up on his sleep.", "How do you make a tissue dance? Put a little boogie in it.", "What's a wizard's favorite snack? Spell-nuts.", "I couldn't figure out why the baseball kept getting larger. Then it hit me.", "What do you call a dinosaur with an extensive vocabulary? A thesaurus.", "I invented a new word: plagiarism.", "Why did the cow go to space? To see the mooooon.", "What did the grape say when stepped on? Nothing, it just let out a little wine.", "My wife told me to stop acting like a flamingo. So I had to put my foot down.", "I'm on a seafood diet. I see food and I eat it.", "What do you call a fish wearing a bowtie? Sofishticated.", "Why did the pirate buy a hook? He was tired of getting caught up.", "What do you call a troll that doesn't bathe? Stinky bridge.", "Don't trust stairs. They're always up to something.", "Why do bees have sticky hair? Honeycombs.", "I once met a bard who juggled flaming torches. I was impressed, but also a little burned.", "What's a mage's favorite room? The mana-sion.", "Why did the healer cross the road? To mend the other side.", "How do you catch a unique rabbit? Unique up on it. How do you catch a tame one? Tame way.", "Why was the sword so sad? It had a bad edge.", "What do you call a chicken staring at lettuce? A chicken sees a salad.", "Why did the potion go to school? To become a little brew-ter.", "Knock knock. Who's there? Orc. Orc who? Orc-ward silence, isn't it?", "What do goblins eat for breakfast? Gob-lin cereal.", "Why don't ogres go to the gym? They're already well-rounded.", "If a chicken crosses the road and I turn it into a chicken, is that a cross-curse?", "I'd tell you a portal joke, but you'd just walk out on it.", "What's a rogue's favorite music? Heavy medal.", "Why did the bat get promoted? It really hung in there.","Why don't skeletons fight each other? They don't have the guts.","I'd tell you a joke about stairs, but it's an up-and-down thing.","Why did the scarecrow get promoted? He was outstanding in his field.","What do you call a fake noodle? An impasta!","I used to be a baker, but I couldn't make enough dough.","Why can't a bicycle stand up on its own? It's two-tired.","I only know 25 letters of the alphabet. I don't know y.","What do you call cheese that isn't yours? Nacho cheese!","Why did the golem go to therapy? Too many rock-bottom moments.","I'm reading a book on anti-gravity. It's impossible to put down.","What's a wizard's favourite snack? Spell-nuts. Mostly pretzels, though.","Why was the slime so calm? It just went with the flow. Ew.","My sword has a great sense of humour. It's very sharp-witted.","What do you call a sleeping bull? A bulldozer!","Why do dragons never win at poker? They always show their flames.","I asked the mushroom to the party. He said I'm a fun-gi!","Dungeons are great for dates. Lots of atmosphere, no witnesses.","What did the ocean say to the shore? Nothing, it just waved.","Why did the knight bring a ladder? He heard the drinks were on the house.","I'm on a seafood diet. I see food, and I run away from it. Mostly.","What do you call a bear with no teeth? A gummy bear!","Why did the orc cross the road? To prove he wasn't chicken.","Never trust stairs. They're always up to something.","What do you call a lazy kangaroo? A pouch potato.","Why did the potion go to school? To get a little more mana-ged.","Did you hear about the bank robber who stole a bar of soap? He made a clean getaway.","I'd make a pun about wood, but it would be a bit of a stump-er.","What do you call a ghost's favourite fruit? Boo-berries.","Why was the cow in the dungeon? It wanted to see the moo-nster.","What's a rogue's favourite type of music? Pick-pocket rock.","Why don't eggs tell jokes? They'd crack each other up.","I told my wife she was drawing her eyebrows too high. She looked surprised.","Why did the chicken join a band? It had the drumsticks.","What do you call a pig that does karate? A pork chop!","My bag of holding is great. I just can't find anything in it.","Why did the healer get lost? Wrong turn at the mend-ow.","What do bees use to style their hair? Honeycombs.","Why did the archer fail maths? He kept missing the point.","What do you call a fish wearing a bowtie? Sofishticated.","The inn's soup is great. Don't ask what's in it. I said don't ask.","A goblin walks into a tavern. He's mugged by the bartender. Nobody is surprised.","What did the wall say to the other wall? Meet you at the corner.","I got a job at the bank. No interest, but great account-ability.","Why did the broom get promoted? It swept the competition.","I would tell you a UDP joke, but you might not get it.","What's brown and sticky? A stick. Sorry, my quest log is also empty.","Why are ghosts bad liars? You can see right through them.","How does a dwarf greet you? 'Ore-right there?'","Why did the bard get kicked out of the library? Too many loud notes.","What's a pirate's favourite letter? Arrr, but his true love is the sea.","Why did the rat get a lawyer? He had a squeak-y record.","I tried to catch some fog yesterday. Mist.","I'm not lazy, I'm in energy-saving mode. Like a sleepy slime.","What do you call two monkeys sharing an Amazon account? Prime mates.","Parallel lines have so much in common. It's a shame they'll never meet.","What did the sheep say to the wolf? Nothing. Sheep don't talk. Baaad idea.","Why did the torch go to the party? It was lit.","What do you call a dragon that works in a bank? A fire-nancial advisor.","Why did the traveller get so tired? He kept taking a wrong tur-n and a nap.","How do you organise a space party? You planet.","Why did the cookie go to the healer? It felt crummy.","I'm terrified of elevators, so I'm going to start taking steps to avoid them.","I used to hate facial hair, but then it grew on me.","Why can't you trust atoms? They make up everything.","What's the best thing about Switzerland? I don't know, but the flag is a big plus."];let _djq=[];
function dadJoke(){if(!_djq.length){_djq=DADJ.map((_,i)=>i);for(let i=_djq.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[_djq[i],_djq[j]]=[_djq[j],_djq[i]]}}return DADJ[_djq.pop()]}
const NPCI={guard:['Halt! Who goes there? Oh, it is just you. Good.','Stand back, citizen! I am protecting you from… that pigeon.','By order of the Crown, I must tell you a joke.'],inn:['Welcome, welcome! Mind the floor, it is mostly beer.','Ah, a customer! Or a very lost wizard.'],smith:['Hammer time! Sorry, I have been waiting all day for that.','Welcome to the forge. It is hot. Like my puns.'],mage:['Greetings, apprentice! I only turned three people into frogs this week.','Ah, a visitor. Do not touch the glowing things. Or the dull ones.'],witch:['Heh heh heh… come in, dearie. Ignore the cauldron. It bites.','Ooh, fresh customer! I mean… welcome!'],bank:['Welcome to the bank! We have interest. Mostly in your gold.','Please keep your gold in the box. The box is mine.'],def:['Well hello there, adventurer!','Ah! Excellent timing. I was getting bored.','Oh, a customer! Quick, look busy.']};
function npcQuip(name,a,role){const j=dadJoke(),r=NPCI[role||(a&&a.guard?'guard':'def')]||NPCI.def,intro=r[Math.floor(Math.random()*r.length)];sys('🗨 '+name+': "'+intro+' '+j+'"','#ffe9a8');setTimeout(()=>toast('🗨 '+name+': '+j,'#ffe9a8'),450);if(a&&typeof fl==='function')fl(a.x,a.y-1,'😄','#ffe9a8');return j}
