(()=>{/* random gear, actions and movement: run through hero.py, expects no errors, stable geometry count, finite pose */
const W=['sword0','sword7','dagger1','axe1','axe3','mace1','spear1','great1','staff','staff6','anc_axe',null],A=[null,'arm0','arm1','arm2','arm3','scalearm','arm4','arm5','arm6','arm7'],E=['atk','cast','mend','jump'];
const R=n=>Math.floor(Math.random()*n),base=[];let bad=0,n=0;T.gear({});T.reset();
for(let it=0;it<500;it++){if(Math.random()<.2){const g={lite:Math.random()<.2,wt:R(5)};const w=W[R(W.length)],a=A[R(A.length)];if(w)g.w=w;if(a)g.a=a;if(Math.random()<.6)g.h='hm'+R(9);if(Math.random()<.6)g.b='bt'+R(9);if(Math.random()<.2)g.ench='atk';P.app={sx:R(2),hs:R(9),hc:'#6a4020',sk:'#9a6a44',bd:R(2),nh:0};T.gear(g)}
 if(Math.random()<.5)T.ev(E[R(4)],.3+Math.random()*.5,P.x+R(3)-1,P.y+R(3)-1);
 if(Math.random()<.02)P.dead=1;if(Math.random()<.02)P.x+=20;
 T.step(1+R(25),Math.random()<.5?R(9)-4:0,Math.random()<.5?R(9)-4:0);if(it%50===0){T.cell(0,1,1);const i=T.info();base.push(i.geo+'/'+i.tex);if(!isFinite(i.tris))bad++}n++}
T.gear({});T.reset();T.cell(0,1,1);return JSON.stringify({n,bad,geoTex:base,end:T.info()})})()
