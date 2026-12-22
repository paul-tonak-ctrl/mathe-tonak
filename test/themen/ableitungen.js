/* Liest Aufgabe und Rechenweg nur aus dem gedruckten Text und leitet zahlenmäßig ab, unabhängig vom Generator. */
const assert=require('node:assert/strict');
const MT=require('../../src/themen/ableitungen/gen.js');
const TT=require('../../src/shared/terme.js');
global.MTK=require('../../src/shared/koord.js');
const MTB=require('../../src/themen/ableitungen/bilder.js');

const STELLEN=[.7,1.3,2.1], nah=(a,b)=>Math.abs(a-b)<=1e-5*Math.max(1,Math.abs(a),Math.abs(b));
/* TeX → JavaScript: Brüche, Wurzeln und Hochstellungen mit passenden Klammern. v = Werte der Buchstaben, f = Funktion */
function js(t){
  let s=t.replace(/\{,\}/g,'.').replace(/\\quad.*$/,''),o='';
  const gruppe=i=>{if(s[i]!=='{')return [s[i],i+1];let n=0,j=i;do{if(s[j]==='{')n++;if(s[j]==='}')n--;j++}while(n);return [s.slice(i+1,j-1),j]};
  for(let i=0;i<s.length;){
    let m;
    if(m=s.slice(i).match(/^\\[td]?frac/)){const [a,j]=gruppe(i+m[0].length),[b,k]=gruppe(j);o+='(('+js(a)+')/('+js(b)+'))';i=k}
    else if(s.startsWith('\\sqrt',i)){const [a,j]=gruppe(i+5);o+='Q('+js(a)+')';i=j}
    else if(s.startsWith('f(',i)){o+='F(';i+=2}
    else if(s.startsWith('\\cdot',i)){o+='*';i+=5}
    else if(s[i]==='^'){const [a,j]=gruppe(i+1);o+='**('+js(a)+')';i=j}
    else o+=s[i++];
  }
  return o.replace(/\s/g,'').replace(/([0-9)]|[a-z])(?=[a-z(QF])/g,'$1*');
}
function wert(t,x,n,v={},f){
  const e=js(t).replace(/(^|[(*\/+-])-(\d+|[a-z])\*\*/g,'$1-1*$2**');
  assert.match(e,/^[0-9xnhabQF().+*\/-]+$/,t+' → '+e);
  return Function('x','n','h','a','b','Q','F','return '+e)(x,n,v.h,v.a,v.b,Math.sqrt,f);
}
const formeln=s=>[...s.matchAll(/\$([^$]+)\$/g)].map(m=>m[1]);
const dif=(f,x)=>{const h=1e-4*x;return (f(x-2*h)-8*f(x-h)+8*f(x+h)-f(x+2*h))/(12*h)};
const zahl=t=>/^[-+0-9.{},]+$/.test(t);

/* Bereich Änderungsrate: Punkte aus dem Text oder aus der Zeichnung lesen, jede Zeile mit eigenen Zahlen nachrechnen */
const kreise=(g,fertig)=>[...MTB.svg(g,fertig).matchAll(/<circle cx="(-?[\d.]+)" cy="(-?[\d.]+)" r="9"/g)].map(m=>[m[1]/50+0,-m[2]/50+0]);
function rate(t,d,f){
  const s=t.sol.join('\n'),satz=t.sol.at(-1),zahlen=z=>[...z.matchAll(/\$(-?[\d{},]+)\$/g)].map(m=>wert(m[1])),pkt=z=>[...z.matchAll(/([PQ])\(([^|$]+)\|([^)$]+)\)/g)].map(m=>[wert(m[2]),wert(m[3])]);
  for(const z of t.sol)assert.ok(!/NaN|undefined|--|\+-|\+\+|(^|[^\d{,}])1h/.test(z),z);
  if(t.typ==='D03'){
    let P,Q=[];
    if(d===2){
      [P]=pkt(t.q);const [,x,lo,hi]=t.q.match(/x=(\d+)\$.*\$([\d{},]+)\$ und \$([\d{},]+)\$/).map((z,i)=>i?wert(z):0),m=[lo,hi].map(y=>(y-P[1])/(x-P[0]));
      const g=t.sol.filter(z=>z.includes('m='));assert.equal(g.length,2);g.forEach((z,i)=>{for(const u of formeln(z)[0].split('=').slice(1))assert.ok(nah(wert(u),m[i]),z)});
      zahlen(satz).forEach((v,i)=>assert.ok(nah(v,m[i])));assert.equal(zahlen(satz).length,2);assert.ok(lo<hi);
      assert.deepEqual(kreise(t.graph,false),[P]);return;
    }
    const k=kreise(t.graph,false);assert.equal(k.length,2);assert.ok(k.flat().every(w=>Number.isInteger(w)),'Punkt nicht auf dem Gitter');
    if(d){const [u,v]=zahlen(t.sol[0]);[P,Q]=k.map(p=>[p[0]*u,p[1]*v]);const L=pkt(t.sol[1]);assert.ok(L.every((p,i)=>p.every((w,j)=>nah(w,[P,Q][i][j]))));assert.equal(L.length,2);
      // Beschriftung der Achsen passt zur Angabe „Ein Kästchen steht für …“
      const bild=MTB.svg(t.graph,false),w=[...bild.matchAll(/<text x="(-?[\d.]+)" y="(-?[\d.]+)" text-anchor="middle">([\d,]+)</g)].map(m=>[+m[1],+m[2],+m[3].replace(',','.')]);
      for(const [x,y,z] of w)assert.ok(y>0&&x>0?nah(z,Math.round(x/50)*u):nah(z,Math.round(-(y-11)/50)*v),z+' an der Achse');assert.ok(w.length>=8)}
    else {[P,Q]=pkt(t.q);assert.deepEqual(k,[P,Q])}
    const m=(Q[1]-P[1])/(Q[0]-P[0]),g=t.sol.map(z=>formeln(z)[0]).filter(z=>/^m=/.test(z)&&!/_/.test(z));assert.equal(g.length,3);
    for(const z of g)assert.ok(nah(wert(z.slice(2)),m),z);
    assert.ok(nah(zahlen(satz)[0],d?Math.abs(m):m));if(d)assert.equal(/ ab\.$/.test(satz),m<0);return;
  }
  const stelle=t.q.match(/Stelle \$(?:a|x)=(-?\d+)\$/),A=stelle&&+stelle[1];
  if(t.typ==='D04'){
    const [,a,b]=t.q.match(/Intervall \$\[(-?\d+);(-?\d+)\]\$/).map(Number),soll=(f(b)-f(a))/(b-a);assert.ok(a<b);let zahl=0;
    for(const z of t.sol)for(const u of formeln(z)){
      let m;if(m=u.match(/^f\((-?\d+)\)=(.*)$/)){for(const w of m[2].split('='))assert.ok(nah(wert(w),f(+m[1])),z);continue}
      if(!u.startsWith('m='))continue;
      for(const w of u.slice(2).split('=')){const frei=/[ab]/.test(w.replace(/\\[a-z]+/g,''));if(!frei)zahl++;for(const [p,q] of frei?[[1.3,4.1],[-2.2,.7]]:[[a,b]])assert.ok(nah(wert(w,0,0,{a:p,b:q},f),(f(q)-f(p))/(q-p)),z)}
    }
    assert.ok(zahl&&nah(wert(satz.match(/=([^=]+)\$$/)[1]),soll));assert.equal(a<0,d===1);
    if(d===2)assert.ok(!/frac/.test(t.sol.at(-3)));else kreise(t.graph).forEach(([x,y],i)=>assert.ok(x*[a,b][i]>=0));
    return;
  }
  const abl=A>0?dif(f,A):dif(u=>f(u+A-1),1);
  if(t.typ==='D12'){
    const q=[...t.q.matchAll(/\$h=(-?[\d{},]+)\$: Steigung \$(-?[\d{},]+)\$/g)].map(m=>[wert(m[1]),wert(m[2])]);assert.equal(q.length,d?0:3);
    for(const [h,m] of q)assert.ok(nah((f(A+h)-f(A))/h,m));
    let n=0;const hs=[[],[1,.1,.01],[.1,.01,-.1,-.01]][d];for(const z of t.sol)for(const u of formeln(z)){
      const m=u.match(/^\\dfrac\{f\((.+?)\)-f\(.+?\)\}\{(.+?)\}=/);
      if(m){const h=wert(m[2]);assert.equal(h,hs[n]);n++;assert.ok(nah(wert(m[1])-A,h));for(const w of u.split('='))assert.ok(nah(wert(w,0,0,{},f),(f(A+h)-f(A))/h),z)}
      else if(/=/.test(u)&&!/'/.test(u)){const w=u.split('=').map(y=>wert(y,0,0,{},f));assert.ok(w.every(y=>nah(y,w[0])),z)}
    }
    assert.equal(n,[0,3,4][d]);assert.ok(nah(zahlen(satz)[0],abl));if(!d)assert.ok(nah(+satz.match(/'\(\d+\)=(-?\d+)/)[1],abl));return;
  }
  // D16: Jede Zeile ist derselbe Term in h
  let n=0;for(const z of t.sol.concat(t.q.split('\n').filter(l=>l.startsWith('Hilfe'))))for(const u of formeln(z)){
    if(u.startsWith('\\dfrac{f(')||u.startsWith('=')){n++;for(const h of [.37,-.21])assert.ok(nah(wert(u.replace(/^=/,''),0,0,{h},f),(f(A+h)-f(A))/h),z)}
    else if(/^\(.*=/.test(u))for(const h of [.37,-.21])assert.ok(nah(...u.split('=').map(w=>wert(w,0,0,{h}))),z);
  }
  assert.ok(n>=5);const e=satz.match(/^\$f'\((-?\d+)\)=(.+)\$$/);assert.equal(+e[1],A);assert.ok(nah(wert(e[2]),abl));
  const gegen=zahlen(t.sol.at(-2)).at(-1);assert.ok(nah(gegen,d===2?A*A:abl));
}
function check(t,d){
  const F={},{giv}=t;let n=giv.n;
  for(const z of formeln(t.q)){const m=z.match(/^([fg])\(x\)=(.*)$/);if(m&&!F[m[1]])F[m[1]]=x=>wert(m[2],x,n)}
  if(t.typ==='D35'&&d===2){                                 // n aus der Bedingung selbst suchen
    const [,x,k]=t.q.match(/\$f'\((-?1)\)=(-?\d+)\$/).map(Number),alle=[];
    for(let i=1;i<=60;i++)if(i*x**(i-1)===k)alle.push(i);
    assert.deepEqual(alle,[n]);
  }
  if(MT.byId[t.typ].block===1&&t.typ!=='D41')return rate(t,d,F.f);
  assert.ok(F.f);
  let letzte={},zeilen=0,vor=null;
  for(const z of t.sol){
    assert.ok(!/NaN|undefined|--|\+-|\+\+|(^|[^\d{,}])1x|\b0x/.test(z),z);
    const aus=z.match(/^Aus \$(.+)\$ wird \$(.+)\$\.$/);
    if(aus){for(const x of STELLEN)assert.ok(nah(dif(u=>wert(aus[1],u),x),wert(aus[2],x)),z);continue}
    for(const f of formeln(z)){
      let m;
      if(m=f.match(/^([fg])('?)\(x\)=(.*)$/)){
        for(const x of STELLEN){const soll=m[2]?dif(F[m[1]],x):F[m[1]](x);assert.ok(nah(soll,wert(m[3],x,n)),z)}
        if(m[2])letzte[m[1]]=m[3];zeilen++;assert.notEqual(f,vor,'Zeile doppelt: '+z);vor=f;
      }else if(m=f.match(/^f'\((-?\d+|\\frac\{1\}\{\d\})\)=(.*)$/)){
        const x=wert(m[1]),soll=x>0?dif(F.f,x):(dif(u=>F.f(u+x-1),1));
        for(const teil of m[2].split('='))assert.ok(nah(soll,wert(teil,x,n)),z);
      }else if(m=f.match(/^\\dfrac\{f\((.+)\)-f\(0\)\}\{(.+?)\}=(.*)$/)){
        const x=wert(m[1]);assert.ok(f.includes('}{'+m[1]+'}='),z);
        for(const teil of f.slice(f.indexOf('}{'+m[1]+'}=')+m[1].length+4).split('='))assert.ok(nah((F.f(x)-F.f(0))/x,wert(teil)),z);
        t.sek=(t.sek||0)+1;
      }else if(m=f.match(/^n=(\d+)$/))assert.equal(+m[1],n);
      else if(/=/.test(f)&&!/n/.test(f)){const [a,b]=f.split('=');assert.ok(nah(wert(a),wert(b)),z)}
    }
  }
  assert.ok(zeilen&&letzte.f);
  const e=letzte.f,s=t.sol.join('\n');
  // Merkmale der freigegebenen Stufen
  const PR={
    D35(){if(d<2){assert.ok(letzte.g);const g=formeln(t.q).at(-1);if(!d)assert.ok(giv.a<=6&&giv.b<=6);else assert.ok(giv.a>=5&&(g==='g(x)=x'||giv.b>=5))}},
    D41(){const x=wert(t.q.match(/Stelle \$x=(.+)\$/)[1]),z=t.sol.filter(l=>/f'\(/.test(l)&&!/\(x\)/.test(l)).at(-1).match(/=(.+)\$/)[1];
      assert.ok(nah(wert(z),x>0?dif(F.f,x):dif(u=>F.f(u+x-1),1)));assert.equal(/mithilfe der Ableitung/.test(t.q),d===0);assert.ok(d===1?x<0:x>0);assert.equal(/frac/.test(z),d===2);
      if(d<2)assert.ok(t.sol.at(-1).endsWith('ist $'+z+'$.'))},
    D37(){const f=formeln(t.q).at(-1).slice(5),z=(f.match(/[+-]/g)||[]).length+(f[0]==='-'?0:1);if(!d)assert.ok(z===2&&!f.includes('-'));else assert.equal(z,4);
      assert.equal(/frac/.test(f),d===2);if(d===2){const ex=[...e.matchAll(/x(?:\^\{(\d)\})?/g)].map(m=>+(m[1]||1));assert.deepEqual(ex,[...ex].sort((a,b)=>b-a));assert.equal(ex.length,3);
        for(const m of e.matchAll(/frac\{(\d+)\}\{(\d+)\}/g)){for(let i=2;i<10;i++)assert.ok(m[1]%i||m[2]%i,'nicht gekürzt')}}},
    D38(){assert.equal((t.q.match(/\(x|\(\dx/g)||[]).length>=1,true);assert.ok(!e.includes('('));if(d===2){const p=+t.q.match(/=(\d+)\$\.$/)[1];assert.ok(!nah(dif(u=>F.f(u-1),1),p));assert.ok(t.sol.at(-1).includes('nicht $'+p+'$'))}},
    D39(){assert.ok(!/\{-/.test(e)&&/dfrac/.test(e)&&/neq 0/.test(t.q))},
    D56(){assert.ok(/sqrt/.test(e)&&!/\^/.test(e)&&/geq 0/.test(t.q)&&/x>0/.test(t.q));if(d===1){const x=+t.q.match(/Stelle \$x=(\d+)\$/)[1];assert.ok(Number.isInteger(Math.sqrt(x)));assert.ok(nah(dif(F.f,x),+t.sol.at(-1).match(/=(-?\d+)\$$/)[1]))}
      if(d===2){assert.equal(t.sek,2);assert.ok(t.graph)}}
  };
  PR[t.typ]();
  assert.ok(!/Hochzahl/.test(t.q+s));
}
module.exports=function(){
  let count=0;
  for(const b of MT.types)for(let d=0;d<3;d++)for(let i=0;i<300;i++){
    const t=MT.oneTask(b.id,d,i*7919+d);
    try{check(t,d)}catch(e){e.message=b.id+' Stufe '+d+' Nr. '+i+'\n'+t.q+'\n'+t.sol.join('\n')+'\n'+e.message;throw e}
    count++;
  }
  const wahl=[0,1,2,...MT.types.map(t=>t.choice)];
  for(const choice of wahl)for(let d=0;d<3;d++)for(let c=0;c<4;c++)for(const seed of [0,1,41,500,MT.VAR-1]){
    const s={choice,d,c,seed},code=MT.encode(s);
    assert.match(code,/^\d{6}$/);assert.deepEqual(MT.decode(code),s);
    const sheet=MT.makeSheet(s),seen=new Set();
    assert.equal(sheet.code,code);
    for(const g of sheet.groups)for(const t of g.items){
      const b=MT.byId[t.typ];assert.ok(!choice||choice===b.block||choice===b.choice);assert.equal(t.typ,g.typ);
      if(choice<6)assert.ok(b.kern);
      seen.add(t.q+JSON.stringify(t.graph));check(t,d);if(t.graph)for(const y of [false,true])assert.ok(!/NaN|Infinity/.test(MTB.svg(t.graph,y)+MTB.text(t.graph,y)));count++;
    }
    assert.equal(seen.size,MT.CNT[c],'doppelte Aufgabe in '+code);
    if(choice<6&&c===3)assert.equal(new Set(sheet.groups.map(g=>g.typ)).size,choice?5:6);
    for(const g of sheet.grund.concat(sheet.mehr))for(const it of g.items){assert.equal(TT.check(it),'');count++}
  }
  for(const c of ['999999',MT.encode({choice:3,d:0,c:0,seed:0}),MT.encode({choice:60,d:0,c:0,seed:0})])assert.equal(MT.decode(c),null);
  return {name:'Ableitungen',count,bad:0};
};
