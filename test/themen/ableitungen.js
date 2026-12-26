/* Liest Aufgabe und Rechenweg nur aus dem gedruckten Text und leitet zahlenmäßig ab, unabhängig vom Generator. */
const assert=require('node:assert/strict');
const MT=require('../../src/themen/ableitungen/gen.js');
const TT=require('../../src/shared/terme.js');
global.MTK=require('../../src/shared/koord.js');
const BILD=require('../../src/themen/ableitungen/bilder.js');
/* Jedes Bild nur einmal zeichnen */
const fertigeBilder=new Map();
const MTB={...BILD,svg(g,fertig){const k=fertig+JSON.stringify(g);if(!fertigeBilder.has(k))fertigeBilder.set(k,BILD.svg(g,fertig));return fertigeBilder.get(k)}};

const STELLEN=[.7,1.3,2.1], nah=(a,b)=>Math.abs(a-b)<=1e-5*Math.max(1,Math.abs(a),Math.abs(b));
/* TeX → JavaScript: Brüche, Wurzeln und Hochstellungen mit passenden Klammern. v = Werte der Buchstaben, f = Funktion */
function js(t){
  let s=t.replace(/\\rule\[.*?\]\{.*?\}\{.*?\}/g,'').replace(/\{,\}/g,'.').replace(/\\quad.*$/,''),o='';
  const gruppe=i=>{if(s[i]!=='{')return [s[i],i+1];let n=0,j=i;do{if(s[j]==='{')n++;if(s[j]==='}')n--;j++}while(n);return [s.slice(i+1,j-1),j]};
  for(let i=0;i<s.length;){
    let m;
    if(m=s.slice(i).match(/^\\[td]?frac/)){const [a,j]=gruppe(i+m[0].length),[b,k]=gruppe(j);o+='(('+js(a)+')/('+js(b)+'))';i=k}
    else if(m=s.slice(i).match(/^\\sqrt\[(\d)\]/)){const [a,j]=gruppe(i+m[0].length);o+='(('+js(a)+')**(1/'+m[1]+'))';i=j}
    else if(s.startsWith('\\sqrt',i)){const [a,j]=gruppe(i+5);o+='Q('+js(a)+')';i=j}
    else if(s.startsWith('f(',i)){o+='F(';i+=2}
    else if(m=s.slice(i).match(/^\\(sin|cos)/)){o+=m[1]==='sin'?'Z':'C';i+=4}
    else if(s.startsWith('\\cdot',i)){o+='*';i+=5}
    else if(s[i]==='^'){const [a,j]=gruppe(i+1);o+='**('+js(a)+')';i=j}
    else o+=s[i++];
  }
  return o.replace(/\s/g,'').replace(/([0-9)]|[a-z])(?=[a-z(QFZC])/g,'$1*');
}
/* Jeder Term wird nur einmal übersetzt, das spart den größten Teil der Laufzeit */
const terme=new Map();
function uebersetzt(t){
  if(terme.has(t))return terme.get(t);
  const e=js(t).replace(/(^|[(*\/+-])-(\d+|[a-z])\*\*/g,'$1-1*$2**').replace(/(^|[(*\/+-])-\(/g,'$1-1*(');
  assert.match(e,/^[0-9xnhabQFZC().+*\/-]+$/,t+' → '+e);
  const f=Function('x','n','h','a','b','Q','F','Z','C','return '+e);terme.set(t,f);return f;
}
const wert=(t,x,n,v={},f)=>uebersetzt(String(t))(x,n,v.h,v.a,v.b,Math.sqrt,f,Math.sin,Math.cos);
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
      const bild=MTB.svg(t.graph,false),w=[...bild.matchAll(/<text[^>]* x="(-?[\d.]+)" y="(-?[\d.]+)" text-anchor="middle">([\d,]+)</g)].map(m=>[+m[1],+m[2],+m[3].replace(',','.')]);
      for(const [x,y,z] of w)assert.ok(y>0&&x>0?nah(z,Math.round(x/50)*u):nah(z,Math.round(-(y-11)/50)*v),z+' an der Achse');assert.ok(w.length>=8)}
    else {[P,Q]=pkt(t.q);assert.deepEqual(k,[P,Q])}
    const m=(Q[1]-P[1])/(Q[0]-P[0]),g=t.sol.map(z=>formeln(z)[0]).filter(z=>/^m=/.test(z)&&!/_/.test(z));assert.ok(t.sol.some(z=>/y_2-y_1/.test(z)));assert.equal(g.length,3);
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
    assert.equal(n,[0,3,4][d]);
    if(d){const w=t.sol.flatMap(formeln).map(u=>u.match(/^f\((.+?)\)=/)?.[1]).filter(Boolean).map(x=>+(wert(x)-A).toFixed(6));assert.deepEqual(w,[0,...hs],'Funktionswerte ausgerechnet')}assert.ok(nah(zahlen(satz)[0],abl));if(!d)assert.ok(nah(+satz.match(/'\(\d+\)=(-?\d+)/)[1],abl));return;
  }
  // D16: Jede Zeile ist derselbe Term in h
  let n=0;for(const z of t.sol.concat(t.q.split('\n').filter(l=>l.startsWith('Hilfe'))))for(const u of formeln(z)){
    if(u.startsWith('\\dfrac{f(')||u.startsWith('=')){n++;for(const h of [.37,-.21])assert.ok(nah(wert(u.replace(/^=/,''),0,0,{h},f),(f(A+h)-f(A))/h),z)}
    else if(/^\(.*=/.test(u))for(const h of [.37,-.21])assert.ok(nah(...u.split('=').map(w=>wert(w,0,0,{h}))),z);
  }
  for(const z of t.sol)assert.equal(/dfrac\{\\dfrac/.test(z),z.includes('\\rule'),'Abstand bei Doppelbrüchen');
  assert.ok(n>=5);const e=satz.match(/^\$f'\((-?\d+)\)=(.+)\$$/);assert.equal(+e[1],A);assert.ok(nah(wert(e[2]),abl));
  const gegen=zahlen(t.sol.at(-2)).at(-1);assert.ok(nah(gegen,d===2?A*A:abl));
}
/* Bereich Graphen: Terme aus dem Text lesen, Kurven aus dem gezeichneten SVG. Ein Kästchen sind 50 Einheiten */
const kurven=svg=>[...svg.matchAll(/<path d="(M[^"]+)" fill="none" stroke="[^"]+" stroke-width="(\d+)"/g)].map(m=>[...m[1].matchAll(/[ML](-?[\d.]+) (-?[\d.]+)/g)].map(p=>[p[1]/50,-p[2]/50]));
const passt=(punkte,f,box=1)=>punkte.length>2&&punkte.every(([x,y])=>Math.abs(f(x/box)-y)<.02*Math.max(1,Math.abs(y))||Math.abs(y)>9);
const steig=(f,x)=>(f(x-2e-3)-8*f(x-1e-3)+8*f(x+1e-3)-f(x+2e-3))/12e-3;
const NULL="f'(x)=0";
function graphen(t,d){
  const T={},s=t.sol.join('\n');
  for(const z of formeln(t.q)){const m=z.match(/^([fghk]'?)\(x\)=(.+)$/);if(m)T[m[1]]=x=>wert(m[2],x)}
  for(const z of t.sol.concat(t.q))assert.ok(!/NaN|undefined|--|\+-|\+\+|(^|[^\d{,}])1x|(^|[^\d}])0x|Hochzahl/.test(z),z);
  const vor=kurven(MTB.svg(t.graph,false)),nach=kurven(MTB.svg(t.graph,true));
  /* Jede Zeile der Form n(x0)=… = … nachrechnen, dazu „ist positiv“ und „also negativ“ */
  let zeilen=0;const fs=t.typ==='D26'?T["f'"]:x=>steig(T.f,x);
  const soll=(n,x)=>n==="f'"?fs(x):T[n](x);
  for(const z of t.sol)for(const u of formeln(z)){
    const m=u.match(/^([fghk]'?)\((-?\d+|x)\)=(.+)$/);if(!m||t.typ==='D26'&&u===NULL)continue;zeilen++;
    for(const w of m[3].split('='))for(const x of m[2]==='x'?[-1.3,.4,2.2]:[+m[2]])assert.ok(Math.abs(soll(m[1],x)-wert(w,x))<1e-5,z);
    const v=z.match(/(?:ist|also) (positiv|negativ)\.$/);if(v)assert.equal(v[1],soll(m[1],+m[2])>0?'positiv':'negativ',z);
  }
  assert.ok(zeilen>=2);
  if(t.typ==='D26'){                                        // erst die Bedingung, dann jeder Faktor einzeln
    assert.equal(t.sol[0],'$'+NULL+'$');
    if(d){const o=t.sol.find(z=>z.includes(' oder ')),x=formeln(o).map(u=>-wert(u.slice(1,-2)));assert.ok(x.length===2&&x[0]!==x[1]&&x.every(w=>Math.abs(fs(w))<1e-9),o)}
  }
  if(t.typ==='D24'){
    const xs=t.q.match(/Stellen ([^.?\n]+?)(?:[.?]|\n|$)/g).map(z=>[...z.matchAll(/(?<![\d}])-?\d+/g)].map(m=>+m[0])).find(l=>l.length),da=[...s.matchAll(/f'\((-?\d+)\)=/g)].map(m=>+m[1]);
    assert.deepEqual(da.sort((a,b)=>a-b),xs);assert.equal(xs.length,[3,3,5][d]);assert.equal(vor.length,1);assert.equal(nach.length,2);
    assert.ok(passt(vor[0],T.f)&&passt(nach[0],T.f)&&passt(nach[1],fs),'Zeichnung');
    const k=kreise(t.graph,true);assert.equal(k.length,xs.length);assert.equal(kreise(t.graph,false).length,0);
    k.forEach(([x,y],i)=>{assert.equal(x,xs[i]);assert.ok(Math.abs(y-fs(x))<1e-3&&Math.abs(y)<=4)});
    for(const x of xs)assert.ok(Math.abs(T.f(x))<=4+1e-9);
    if(!d)assert.equal(wert(s.match(/Höhe \$(.+?)\$/)[1]),Math.round(fs(1)*2)/2);
    if(d===1){const x=+s.match(/Bei \$x=(-?\d+)\$/)[1];assert.ok(Math.abs(fs(x))<1e-6&&Math.abs(T.f(x))<=4);const p=[...s.matchAll(/\$\((-?\d+)\|(-?\d+)\)\$/g)];assert.equal(p.length,3);for(const m of p)assert.ok(nah(+m[2],Math.round(fs(+m[1])))&&Math.abs(fs(+m[1])-m[2])<1e-6)}
    if(d===2){const auf=fs(1)>0;assert.equal(/nirgends unter/.test(t.q),auf);assert.equal(/darunter, weil der Graph von \$f\$ nirgends fällt/.test(s),auf);assert.equal(/darüber, weil der Graph von \$f\$ nirgends steigt/.test(s),!auf)}
    return;
  }
  if(t.typ==='D25'){
    const n=Object.keys(T);assert.deepEqual(n,d===1?['f','g','h','k']:['f','g','h']);
    const ja=n.slice(1).filter(x=>[-1.4,.3,2.1].every(u=>Math.abs(T[x](u)-fs(u))<1e-5));assert.equal(ja.length,1);
    assert.match(t.sol.at(-1),d===2?RegExp('^Nur die Gerade \\$'+ja[0]+'\\$ passt'):RegExp('\\$'+ja[0]+'\\$ gehört zur Ableitung'));
    const x0=d&&+s.match(/liegt bei \$x=(-?\d+)\$/)[1],orte=[...s.matchAll(/\$[ghk]\((-?\d+)\)=/g)].map(m=>+m[1]);   // geprüft wird genau dort, wo der Text es sagt
    assert.deepEqual(orte,[[-1,-1],[x0,x0,x0,x0+1,x0+1],[0,0,x0,x0]][d]);
    for(const m of s.matchAll(/scheidet (?:auch )?\$(.)\$ aus/g))assert.notEqual(m[1],ja[0]);
    for(const b of [vor,nach]){assert.equal(b.length,n.length);b.forEach((k,i)=>assert.ok(passt(k,T[n[i]],d?1:3),'Zeichnung '+n[i]))}
    // Jeder Name steht näher an seinem Graphen als an den anderen
    const box=d?1:3,L=[...MTB.svg(t.graph,false).matchAll(/<text[^>]* x="(-?[\d.]+)" y="(-?[\d.]+)"[^>]*>([fghk])</g)].map(m=>[m[3],m[1]/50,-m[2]/50+.2]);assert.equal(L.length,n.length);
    for(const [name,x,y] of L){const ab=vor.map(k=>Math.min(...k.map(p=>Math.hypot(p[0]-x,p[1]-y)))),i=n.indexOf(name);assert.ok(ab.every((v,j)=>j===i||v>ab[i]+.1),'Name '+name+' nicht eindeutig '+ab.map(v=>v.toFixed(2)))}
    if(d){const x=+s.match(/liegt bei \$x=(-?\d+)\$/)[1];assert.ok(Math.abs(fs(x))<1e-6);if(d===1){assert.equal(/\$f\$\. Die|steigt \$f\$/.test(s)&&/rechts|Rechts/.test(s),true);assert.equal(/Scheitelpunkt steigt/.test(s),fs(x+1)>0);assert.equal(/dort positiv/.test(s),fs(x+1)>0)}
      else assert.ok(Math.abs(wert(t.q.match(/Steigung \$(.+?)\$\.“/)[1])-fs(0))<1e-6)}
    else {assert.equal(/steigt auch für negative/.test(s),fs(-1)>0);assert.equal(/dort also positiv/.test(s),fs(-1)>0)}
    return;
  }
  // D26: Intervalle selbst bestimmen, Vorzeichen auf einem feinen Raster
  const satz=t.sol.find(z=>z.startsWith('Der Graph von $f$ ')),iv=[...satz.matchAll(/(steigt|fällt) für \$\{x\\in ([[(])(-\\infty|-?\d+);(-?\d+|\\infty)([\])])\}\$/g)];
  assert.equal(iv.length,[2,3,2][d]);let ende=null;
  iv.forEach((m,i)=>{
    const a=m[3]==='-\\infty'?-12:+m[3],b=m[4]==='\\infty'?12:+m[4];
    assert.equal(m[2],m[3]==='-\\infty'?'(':'[');assert.equal(m[5],m[4]==='\\infty'?')':']');
    assert.equal(m[3]==='-\\infty',i===0);assert.equal(m[4]==='\\infty',i===iv.length-1);if(i)assert.equal(a,ende);ende=b;
    for(let x=a+.05;x<b;x+=.1){const y=fs(x);assert.ok(m[1]==='steigt'?y>0:y<0,satz+' bei '+x)}
    if(i)assert.notEqual(m[1],iv[i-1][1]);
  });
  for(const b of [vor,nach]){assert.equal(b.length,1);assert.ok(passt(b[0],fs),'Zeichnung')}
  assert.ok(!/steigt|fällt/.test(MTB.svg(t.graph,false)));
  const tx=[...MTB.svg(t.graph,true).matchAll(/<text[^>]* x="(-?[\d.]+)"[^>]*>f (steigt|fällt)</g)];assert.equal(tx.length,iv.length);tx.forEach((m,i)=>{assert.equal(m[2],iv[i][1]);assert.equal(fs(m[1]/50+.1)>0,m[2]==='steigt')});
  if(d<2){for(const u of formeln(s)){const m=u.match(/^x(?:_\d)?=(-?\d+)$/);if(m)assert.ok(Math.abs(fs(+m[1]))<1e-9,u);
    const g=u.match(/^([^=]+)=([^=\\]+)\\quad/);if(g&&!d){const x=+s.match(/\$x=(-?\d+)\$/)[1];assert.ok(nah(wert(g[1],x),wert(g[2])),u)}}}
  else {const p=+t.q.match(/Stelle \$x=(-?\d+)\$/)[1];assert.ok(fs(p)===0&&fs(p-.1)*fs(p+.1)>0);assert.match(t.sol.at(-1),RegExp('\\$x='+p+'\\$.*'+(fs(p+.1)>0?'steigt':'fällt')+' danach weiter'))}
}
/* Bereich Tangenten: Stellen selbst suchen, jede Gleichung mit f′(x) − Steigung vergleichen */
function tangenten(t,d){
  const s=t.sol.join('\n'),satz=t.sol.at(-1),T={},ft=t.q.match(/\$f\(x\)=(.+?)\$/)[1],f=x=>wert(ft,x),fs=x=>steig(f,x),nah3=(a,b)=>Math.abs(a-b)<1e-5*Math.max(1,Math.abs(a));
  for(const z of t.sol.concat(t.q))assert.ok(!/NaN|undefined|--|\+-|\+\+|(^|[^\d{,}])1x|(^|[^\d}])0x|Hochzahl/.test(z),z);
  for(const z of t.sol)for(const u of formeln(z)){                       // f(3)=…, f'(x)=…, f'(3)=…
    const m=u.match(/^(?:[ym]=)?(f'?)\((-?\d+|x)\)=(.+)$/);if(!m||t.typ!=='D63'&&/^f'\(x\)=-?\d+$/.test(u))continue;
    for(const w of m[3].split('='))for(const x of m[2]==='x'?[.6,1.7,2.4]:[+m[2]])assert.ok(nah3((m[1]==='f'?f:fs)(x),wert(w,x)),z);
  }
  /* Gleichung in x ist gleichwertig zu D(x)=0: Der Quotient ist überall gleich */
  const gleich=(z,D)=>{const g=z.split(' oder ').map(u=>formeln(u)[0].replace(/\\quad.*/,'').split('=')),q=x=>g.reduce((p,[l,r])=>p*(wert(l,x)-wert(r,x)),1)/D(x);assert.ok(nah3(q(.37),q(1.91))&&nah3(q(.37),q(-2.63))&&Math.abs(q(.37))>1e-9,z)};
  const gl=t.sol.filter(z=>/^\$[^=]*x[^=]*=/.test(z)&&!/^\$(f|t|x_|y)/.test(z)&&!/^\$x=/.test(z)||/^\$0=/.test(z)),stellen=[...s.matchAll(/\$x(?:_\d)?=(-?\d+)\$/g)].map(m=>+m[1]);
  const bild=()=>{const b=MTB.svg(t.graph,true),v=MTB.svg(t.graph,false);assert.equal(kurven(v).length,1,'Lösung verraten');return [kurven(b),kreise(t.graph,true)]};
  const strich=z=>{const m=z.match(/^\$(.+?)=(.+?)\\quad \|([+-]\S*)\$$/);if(m)return m};
  if(t.typ==='D63'){
    const a=+t.q.match(/Stelle \$x=(-?\d+)\$/)[1],m=fs(a),n=f(a)-m*a,tt=s.match(/\$t\(x\)=([^$n]+)\$/)[1];
    for(const x of [-1.5,0,2])assert.ok(nah3(wert(tt,x),m*x+n),tt);
    assert.ok(s.includes('Setze den Punkt $('+a+'|'+Math.round(f(a))+')$ ein.'));
    let k=0;for(const z of t.sol){const u=formeln(z)[0]?.replace(/\\quad.*/,'');if(!u||!/n/.test(u))continue;k++;const [l,r]=u.split('=');if(/^t/.test(l))for(const x of [.4,3])assert.ok(nah3(wert(r,x,n),m*x+n),z);else assert.ok(nah3(wert(l,0,n),wert(r,0,n)),z)}
    assert.ok(k>=3&&s.includes('$n='+Math.round(n)+'$'));
    const st=t.sol.map(strich).find(x=>x&&/n$/.test(x[2]));assert.ok(st&&nah3(wert(st[3]),-m*a),'Strich');
    if(d===2){for(const z of gl)gleich(z,x=>m*x+n);assert.ok(gl.length);const x=wert(satz.match(/bei \$x=(.+)\$\.$/)[1]);assert.ok(nah3(m*x+n,0));assert.ok(/x>0/.test(t.q))}
    assert.equal(a<0,d===1);
    const [b,p]=bild();assert.equal(b.length,2);assert.equal(p.length,1);return;
  }
  const w0=[...(t.q.match(/Steigung(?:en)? \$.*$/)?.[0]||'').matchAll(/\$(-?\d+)\$/g)].map(m=>+m[1]),ziel=t.typ==='D65'?[0]:w0;
  assert.equal(ziel.length,t.typ==='D66'&&d===2?2:1);
  /* alle Stellen mit Vorzeichenwechsel von f′ − m auf einem feinen Raster suchen */
  const suche=m=>{const l=[];for(let i=-6005;i<6000;i+=10){const x=i/1000,a=fs(x)-m,b=fs(x+.01)-m;if(a*b<0)l.push(Math.round(x+.005))}return l};
  let i=ziel[0];
  for(const z of t.sol){const m=z.match(/^Steigung \$(-?\d+)\$:$/);if(m)i=+m[1];if(gl.includes(z))gleich(z,x=>fs(x)-i)}
  assert.ok(gl.length>=[2,2,2][d]);
  if(t.typ==='D65'||d<2)assert.equal(t.sol[1],"$f'(x)="+ziel[0]+'$','Bedingung zuerst');
  assert.ok(!/\dx\\cdot \(/.test(t.sol.join('\n')),'nur x ausklammern, nie mit einer Zahl davor');
  if(t.typ==='D65'&&d===2)for(const x of suche(0))assert.ok(x===0||t.sol.some(z=>z.startsWith('$x=0$ oder $x^2='+x*x+'\\quad')));
  if(t.typ==='D66'&&d===2)assert.ok(t.sol.includes('An den Stellen $'+Math.max(...suche(ziel[0]))+'$ und $'+Math.min(...suche(ziel[0]))+'$ hat der Graph die Steigung $'+ziel[0]+'$.'));
  const orte=suche(ziel[0]);assert.deepEqual([...new Set(stellen)].sort((a,b)=>a-b),orte);assert.equal(orte.length,t.typ==='D65'?d+1:d?2:1);
  for(const x of orte)assert.ok(nah3(fs(x),ziel[0]));
  for(const z of gl){const u=formeln(z)[0],m=u.match(/\|(.+)$/);if(!m||/sqrt|ausklammern/.test(m[1]))continue;const [l,r]=u.replace(/\\quad.*/,'').split('='),j=t.sol.indexOf(z),v=formeln(t.sol[j+1])[0].replace(/\\quad.*/,'').split('=');
    const teil=m[1].startsWith('{:}'),c=wert(m[1].replace('{:}\\,',''));for(const x of [.7,2.2]){if(/^x=/.test(v.join('='))&&!teil)break;assert.ok(nah3(teil?wert(l,x)/c:wert(l,x)+c,wert(v[0],x))&&nah3(teil?wert(r)/c:wert(r)+c,wert(v[1],x)),'Strich '+z)}}
  if(t.typ==='D65'){
    const y=[...satz.matchAll(/\$y=(-?\d+)\$/g)].map(m=>+m[1]),soll=orte.map(f).map(Math.round);
    assert.deepEqual([...new Set(y)].sort((a,b)=>a-b),[...new Set(soll)].sort((a,b)=>a-b));
    if(d===1)for(const m of satz.matchAll(/\$y=(-?\d+)\$ an der Stelle \$(-?\d+)\$/g))assert.equal(+m[1],Math.round(f(+m[2])));
    if(d===2){assert.equal(new Set(soll).size,2);const v=+satz.match(/Gerade \$y=(-?\d+)\$/)[1];assert.equal(soll.filter(x=>x===v).length,2)}
    const [b,p]=bild();assert.equal(b.length,1+new Set(soll).size);assert.equal(p.length,orte.length);assert.equal(kreise(t.graph,false).length,0);return;
  }
  assert.ok(!t.graph);
  if(d===1)for(const x of orte)assert.ok(satz.includes('$('+x+'|'+Math.round(f(x))+')$'));
  if(d===2){assert.equal(suche(ziel[1]).length,0);for(let x=-3;x<=3;x+=.1)assert.ok(fs(x)>ziel[1]);const m=satz.match(/kleinste Steigung ist also \$(\d+)\$ an der Stelle \$0\$/);assert.ok(nah3(fs(0),+m[1]));for(let x=-3;x<=3;x+=.1)assert.ok(fs(x)>=fs(0)-1e-6);assert.ok(s.includes('Die Steigung $'+ziel[1]+'$ kommt nirgends vor'))}
}
/* Bereich Produkt- und Kettenregel: Art der letzten Rechnung aus dem Term lesen, u, v und jede Zeile nachrechnen */
function bau(s){
  s=s.replace(/\\quad.*$/,'');let n=0,art='pot',mal=-1,plus;
  for(let i=0;i<s.length;i++){if('({'.includes(s[i]))n++;else if(')}'.includes(s[i]))n--;else if(!n&&i&&'+-'.includes(s[i])&&art!=='summe'){art='summe';plus=s[i]==='+'}else if(!n&&s.startsWith('\\cdot',i))mal=i}
  const ohne=x=>x.replace(/^\((.*)\)$/,'$1').trim();
  if(art==='summe')return {art,plus};
  if(mal>0)return {art:'produkt',u:ohne(s.slice(0,mal).trim()),v:ohne(s.slice(mal+5).trim())};
  const m=s.match(/^\((.+)\)\^\{(\d)\}$/);assert.ok(m,s);return {art:'kette',i:m[1],n:m[2]};
}
function regeln(t,d,F){
  const s=t.sol.join('\n'),ft=n=>formeln(t.q).find(z=>z.startsWith(n+'(x)=')).slice(5);
  for(const z of t.sol.concat(t.q))assert.ok(!/NaN|undefined|--|\+-|\+\+|(^|[^\d{,}])1x|(^|[^\d}])0x|Hochzahl/.test(z),z);
  if(t.typ==='D48'){
    const w=b=>b.art==='summe'?[b.plus?'zuletzt addiert.':'zuletzt subtrahiert.','die Summenregel.']:b.art==='kette'?['zuerst $'+b.i+'$ berechnet und dann hoch $'+b.n+'$','die Kettenregel. Innen steht $'+b.i+'$, außen steht „hoch $'+b.n+'$“.']:['zuletzt zwei','die Produktregel mit $u(x)='+b.u+'$ und $v(x)='+b.v+'$.'];
    // Ausmultiplizieren darf die Produktregel nicht ersparen
    for(const n of ['f','g'].slice(0,d===2?1:2)){const b=bau(ft(n));if(b.art==='produkt')assert.ok(/\\(sin|cos)/.test(b.u+b.v)||bau(b.v).n>=4,'Produktregel unnötig')}
    if(d===2){const b=bau(ft('f'));assert.equal(b.art,'produkt');const k=bau(b.v);assert.equal(k.art,'kette');
      assert.equal(t.sol[1],'$u(x)='+b.u+'$ und $v(x)='+b.v+'$');assert.ok(t.sol[0].includes('$'+b.u+'$ mit $'+b.v+'$')&&/zuerst die Produktregel/.test(t.sol[0])&&/danach die Kettenregel/.test(t.sol[2])&&t.sol[2].includes('$'+k.i+'$ in „hoch $'+k.n+'$“'));assert.equal(t.sol[3],'Innen steht $'+k.i+'$, außen steht „hoch $'+k.n+'$“.');return}
    const B=['f','g'].map(n=>bau(ft(n)));assert.deepEqual(B.map(b=>b.art).sort(),d?['kette','produkt']:['produkt','summe']);assert.equal(t.sol.length,4);
    B.forEach((b,i)=>{const [x,y]=w(b),n='Bei $'+'fg'[i]+'$ ';assert.ok(t.sol[2*i].startsWith(n)&&t.sol[2*i].includes(x)&&t.sol[2*i+1].startsWith(n+'brauchst du ')&&t.sol[2*i+1].endsWith(y),n)});
    assert.equal(/sqrt/.test(t.q),/geq 0/.test(t.q));return;
  }
  const f=F.f,T={};let k=0,letzte='',vor='';
  if(t.typ==='D49'){for(const z of t.sol)for(const u of formeln(z)){const m=u.match(/^([uv]'?)\(x\)=(.+)$/);if(m){const l=m[2].split('=');T[m[1]]=l.at(-1);for(const x of STELLEN)for(const w of l)assert.ok(nah(wert(w,x),wert(l[0],x)),z)}}
    // Ausmultiplizieren darf die Produktregel ab Standard nicht ersparen (Paul, 25.12.2026)
    if(d===1)assert.ok(/^\\(sin|cos)\(x\)$/.test(T.v));if(d===2){const b=bau(T.v);assert.equal(b.art,'kette');assert.ok(+b.n>=4&&!/=.*[+-].*\)\\cdot/.test(formeln(t.q).at(-1)))}
    for(const x of STELLEN){assert.ok(nah(wert(T.u,x)*wert(T.v,x),f(x)));for(const n of 'uv')assert.ok(nah(dif(y=>wert(T[n],y),x),wert(T[n+"'"],x)),n+"'")}
    assert.ok(t.sol.includes("$f'(x)=u'(x)\\cdot v(x)+u(x)\\cdot v'(x)$"));
    // Zeile nach der Formel: genau u′, v, u, v′ eingesetzt
    const kl=x=>/[+-]/.test(x.replace(/^\(.*\)\^\{\d\}$|\\cdot \(.*\)\^\{\d\}$/,''))?'('+x+')':x;assert.equal(t.sol[3],"$f'(x)="+kl(T["u'"])+'\\cdot '+kl(T.v)+'+'+kl(T.u)+'\\cdot '+kl(T["v'"])+'$')}
  for(const z of t.sol)for(const u of formeln(z)){
    let m;if(m=u.match(/^(f'?)\(x\)=(.+)$/)){k++;assert.notEqual(u,vor,'doppelt');vor=u;const a=m[2].replace(/[uv]'?\(x\)/g,n=>'('+T[n.slice(0,-3)]+')');for(const x of STELLEN)assert.ok(nah(m[1]==='f'?f(x):dif(f,x),wert(a,x)),z);if(m[1]!=='f')letzte=m[2]}
    else if(m=u.match(/^f'\((\d+)\)=(.+)$/)){k++;for(const w of m[2].split('='))assert.ok(nah(dif(f,+m[1]),wert(w)),z)}
  }
  if(t.typ==='D49'){
    if(d===1){assert.ok(!/\+-|\(-/.test(letzte));assert.equal(t.sol.length,/cos/.test(T.v)?5:4);return}
    if(d===2){const h=formeln(t.q).find(z=>/^\(/.test(z)),m=letzte.match(/^(.*?)\\cdot \((.*)\)$/);assert.equal(m[1],h);assert.equal(+h.at(-2),+T.v.at(-2)-1);assert.ok(!/cdot|\(/.test(m[2]));const g=m[2].split(/(?<=.)[+-]/).map(z=>z.match(/x(\^\{\d\})?/)?.[0]||'');assert.equal(g.length,2);assert.equal(new Set(g).size,2);assert.ok(k>=4);return}
    assert.ok(!/[(]/.test(letzte));const glieder=letzte.replace(/\{\d\}/g,'').split(/(?<=.)[+-]/),art=glieder.map(g=>g.replace(/\d/g,''));assert.equal(new Set(art).size,art.length,'nicht zusammengefasst');
    assert.ok(k>=4);return;
  }
  const b=bau(ft('f'));assert.equal(b.art,'kette');
  const a=s.match(/Außen: Aus „hoch \$(\d)\$“ wird \$(.+)\$\./),i=s.match(/Innen: Aus \$(.+)\$ wird \$(.+)\$\./);assert.equal(a[1],b.n);assert.equal(i[1],b.i);
  for(const x of STELLEN){assert.ok(nah(wert(a[2],x),b.n*wert(b.i,x)**(b.n-1)));assert.ok(nah(dif(y=>wert(b.i,y),x),wert(i[2],x)))}
  assert.ok(letzte.split('\\cdot').length<=2);assert.equal(i[2]==='1',d===0);assert.equal(/frac/.test(t.q),d===2);
  if(d===2){const x=+t.q.match(/Stelle \$x=(\d+)\$/)[1],m=t.sol.at(-1).match(/Stelle \$(\d+)\$ ist die Steigung \$(-?\d+)\$/);assert.equal(+m[1],x);assert.ok(nah(+m[2],dif(f,x)));assert.equal(k,5)}else assert.equal(k,2);
}
/* Zeilen einer Rechenkette (= …) bekommen für die Prüfung wieder ihre linke Seite. m oder f'(2) darf darin nicht wiederholt werden (Paul, 23.12.2026) */
function check(t,d){
  if(t.typ!=='D16'){
    let links='',vor='';
    t={...t,sol:t.sol.map(z=>{
      if(z.startsWith('$=')){assert.ok(links,'Rechenkette ohne Anfang: '+z);return '$'+links+z.slice(1)}
      const l=z.match(/^\$(m|f'\([^x)]+\))=/)?.[1];if(l){assert.notEqual(l,vor,'linke Seite wiederholt: '+z);links=l}vor=l||'';return z})};
  }
  if(t.typ==='D63')assert.ok(t.sol[0]==='Idee: $t(x)=mx+n$'&&/^\$y=f\(/.test(t.sol[1])&&/^\$m=f'\(/.test(t.sol[3]),'zuerst die Idee, dann y= und m=');
  t={...t,sol:t.sol.filter(z=>!z.startsWith('Idee: '))};
  const F={},{giv}=t;let n=giv.n;
  for(const z of formeln(t.q)){const m=z.match(/^([fg])\(x\)=(.*)$/);if(m&&!F[m[1]])F[m[1]]=x=>wert(m[2],x,n)}
  if(MT.byId[t.typ].block===3)return graphen(t,d);
  if(MT.byId[t.typ].block===4)return tangenten(t,d);
  if(MT.byId[t.typ].block===5)return regeln(t,d,F);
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
      }else if(m=f.match(/^f\((0|0\{,\}0*1)\)=(.*)$/)){t.fw=(t.fw||0)+1;for(const teil of m[2].split('='))assert.ok(nah(F.f(wert(m[1])),wert(teil)),z)}
      else if(m=f.match(/^n=(\d+)$/))assert.equal(+m[1],n);
      else if(/=/.test(f)&&!/n/.test(f)){const [a,b]=f.split('=');assert.ok(nah(wert(a),wert(b)),z)}
    }
  }
  assert.ok(zeilen&&letzte.f);
  const e=letzte.f,s=t.sol.join('\n');
  // Merkmale der freigegebenen Stufen
  const PR={
    D35(){assert.ok(letzte.g);if(d===2){for(const k of 'fg')assert.ok(formeln(t.sol.join('\n')).some(u=>RegExp('^'+k+'\\(x\\)=x\\^\\{?\\d+\\}?$').test(u)),'erst eine Potenz');assert.match(t.q,/x\^\{?\d\}?\\cdot x.*\(x\^\{?\d\}?\)\^/)}else{const g=formeln(t.q).at(-1);if(!d)assert.ok(giv.a<=6&&giv.b<=6);else assert.ok(giv.a>=5&&(g==='g(x)=x'||giv.b>=5))}},
    D41(){const x=wert(t.q.match(/Stelle \$x=(.+)\$/)[1]),z=t.sol.filter(l=>/f'\(/.test(l)&&!/\(x\)/.test(l)).at(-1).match(/=(.+)\$/)[1];
      assert.ok(nah(wert(z),x>0?dif(F.f,x):dif(u=>F.f(u+x-1),1)));assert.equal(/mithilfe der Ableitung/.test(t.q),d===0);assert.ok(d===1?x<0:x>0);assert.equal(/frac/.test(z),d===2);
      if(d<2)assert.ok(t.sol.at(-1).endsWith('ist $'+z+'$.'))},
    D37(){const f=formeln(t.q).at(-1).slice(5),z=(f.match(/[+-]/g)||[]).length+(f[0]==='-'?0:1);if(!d)assert.ok(z===2&&!f.includes('-'));else assert.equal(z,4);
      assert.equal(/frac/.test(f),d===2);if(d===2){const ex=[...e.matchAll(/x(?:\^\{(\d)\})?/g)].map(m=>+(m[1]||1));assert.deepEqual(ex,[...ex].sort((a,b)=>b-a));assert.equal(ex.length,3);
        for(const m of e.matchAll(/frac\{(\d+)\}\{(\d+)\}/g)){for(let i=2;i<10;i++)assert.ok(m[1]%i||m[2]%i,'nicht gekürzt')}}},
    D38(){assert.equal((t.q.match(/\(x|\(\dx/g)||[]).length>=1,true);assert.ok(!e.includes('('));if(d===2){const p=+t.q.match(/=(\d+)\$\.$/)[1];assert.ok(!nah(dif(u=>F.f(u-1),1),p));assert.ok(t.sol.at(-1).includes('nicht $'+p+'$'))}},
    D39(){assert.ok(!/\{-/.test(e)&&/dfrac/.test(e)&&/neq 0/.test(t.q))},
    D56(){assert.ok(/sqrt/.test(e)&&!/\^/.test(e)&&/x>0/.test(t.q));assert.equal(/geq 0/.test(t.q),d===2);if(d===1){const x=+t.q.match(/Stelle \$x=(\d+)\$/)[1];assert.ok(x>1&&Number.isInteger(Math.sqrt(x)));assert.ok(nah(dif(F.f,x),+t.sol.at(-1).match(/=(-?\d+)\$$/)[1]))}
      if(d===2){assert.equal(t.sek,2);assert.equal(t.fw,3,'Funktionswerte ausgerechnet');assert.ok(t.graph)}},
    D95(){assert.ok(/\(x>0\)/.test(t.q)&&!/geq/.test(t.q));assert.ok(/sqrt/.test(e)&&!/\^\{-|\^\{\\frac/.test(e),e);assert.equal(t.sol.length,4);
      const w=[...t.q.matchAll(/sqrt(?:\[(\d)\])?\{x(?:\^\{(\d+)\})?\}/g)].map(m=>[+(m[1]||2),+(m[2]||1)]);assert.equal(w.length,d===2?2:1);
      const [n,m]=w[0];assert.ok(n>2&&(d?m>1:m===1));for(let i=2;i<10;i++)assert.ok(n%i||m%i);if(d===2)assert.deepEqual(w[1],[2,1])}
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
  const wahl=[0,1,2,3,4,5,...MT.types.map(t=>t.choice)];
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
    if(choice<6&&c===3)assert.equal(new Set(sheet.groups.map(g=>g.typ)).size,choice?Math.min(6,MT.types.filter(b=>b.block===choice||b.choice===choice).length):6);
    for(const g of sheet.grund.concat(sheet.mehr))for(const it of g.items){assert.equal(TT.check(it),'');count++}
  }
  for(const c of ['999999',MT.encode({choice:26,d:0,c:0,seed:0}),MT.encode({choice:60,d:0,c:0,seed:0})])assert.equal(MT.decode(c),null);
  count+=require('../doppelt.js')(MT.types,Function(require('fs').readFileSync(require('path').join(__dirname,'../../src/themen/ableitungen/kasten.js'),'utf8')+';return KASTEN')());
  return {name:'Ableitungen',count,bad:0};
};
