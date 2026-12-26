const assert=require('node:assert/strict');
const MT=require('../../src/themen/lgs/gen.js');
const TT=require('../../src/shared/terme.js');

// Unabhängig vom Generator die gedruckten Terme auswerten (v = Werte für x, y, z; k = Parameter).
function value(term,v,k){
  const expr=term.replace(/\\[td]?frac\{(-?\d+)\}\{(\d+)\}/g,'($1/$2)').replace(/\{,\}/g,'.').replace(/\\cdot /g,'*')
    .replace(/(\d|\))(?=[xyzk(])/g,'$1*').replace(/k(?=[xy])/g,'k*').replace(/[xyz]/g,x=>'('+v['xyz'.indexOf(x)]+')').replace(/k/g,'('+k+')');
  assert.match(expr,/^[0-9().+*/-]+$/,term);
  return Function('return '+expr)();
}
const gleich=(a,b)=>Math.abs(a-b)<1e-9;
// Gleichung als [a, b, c] für ax + by = c, aus dem gedruckten Text gelesen
function lies(eq,k=0){
  const [l,r]=eq.split('\\quad')[0].split('='),f=(x,y)=>value(l,[x,y],k)-value(r,[x,y],k),c=f(0,0);
  return [f(1,0)-c,f(0,1)-c,-c];
}
const formeln=s=>[...s.matchAll(/\$([^$]+)\$/g)].map(m=>m[1]);
const GL=/^(?:(I{1,3}'*|\$\([^$]*\)\$:) )?\$([^$]*=[^$]*)\$( stimmt(?: nicht)?)?$/;   // Zeile mit einer Gleichung, wie in loesung.js
const zeilen=sol=>sol.flatMap(z=>z.split('\n'));
const systemAus=(q,k)=>q.split('\n').filter(z=>/^I{1,2} \$/.test(z)).map(z=>lies(formeln(z)[0],k));
const paar=s=>formeln(s).filter(f=>/^S?\([^xk]*\|[^x]*\)$/.test(f)).map(f=>f.replace(/^S?\(|\)$/g,'').split('|').map(z=>value(z,[])));
const loese=([[a,b,c],[d,e,f]])=>{const D=a*e-b*d;return gleich(D,0)?null:[(c*e-b*f)/D,(a*f-c*d)/D]};
const anzahl=s=>{const [[a,b,c],[d,e,f]]=s;return loese(s)?'one':gleich(a*f,c*d)&&gleich(b*f,c*e)?'same':'none'};
const zahlen=s=>(s.match(/\d+/g)||[]).map(Number);

/* Jede Zeile des Rechenwegs: stimmt für die Lösung, und die Umformung hinter dem Strich führt wirklich zur nächsten Zeile.
   Steht ein System da (I, II …), wird der ganze Block bis zum Trennstrich mit dem nächsten verglichen. */
const NAME=/\\text\{(I+)\}('*)/g;
function koeff(eq,n){                                       // Koeffizienten und rechte Seite, für zwei oder drei Variablen
  const [l,r]=eq.split('='),f=p=>value(l,p)-value(r,p),o=Array(n).fill(0),c=f(o);
  return [...o.map((_,i)=>f(o.map((_,k)=>+(k===i)))-c),-c];
}
const vielfach=(a,b)=>a.every((w,i)=>gleich(w,b[i]));
function rechenweg(sol,v){
  const n=v.length,Z=zeilen(sol);
  for(const z of Z)for(const f of formeln(z)){
    const eq=f.split('\\quad')[0];if(!eq.includes('='))continue;
    const teile=eq.split('\\neq '),kette=teile[0].split('=').map(s=>value(s,v));
    assert.ok(kette.every(w=>gleich(w,kette[0])),z);
    if(teile[1])assert.ok(!gleich(kette[0],value(teile[1],v)),z);
  }
  // Blöcke: zusammenhängende Gleichungszeilen
  const P=Z.map(z=>{const m=GL.exec(z);if(!m)return z;const [eq,op]=m[2].split('\\quad|\\,');return {name:m[1]||'',eq,op,z}});
  P.forEach((a,i)=>{
    if(typeof a==='string'||!a.op)return;
    const o=a.op;
    if(!o.includes('\\text')){
      // Nachfolger: bei einem System die gleichnamige Zeile mit einem Strich mehr, sonst die nächste Zeile
      const b=a.name&&P[i+1]?.name!==a.name+"'"?P.slice(i+1).find(x=>x.name===a.name+"'"):P[i+1];
      assert.ok(b?.eq,'nichts nach '+a.z);
      if(a.name&&b.name)assert.equal(b.name,a.name+"'",a.z);
      const A=koeff(a.eq,n),B=koeff(b.eq,n),links=(e,p)=>value(e.split('=')[0],p),nullen=Array(n).fill(0);
      if(o.startsWith('{:}'))assert.ok(vielfach(A.map(w=>w/value(o.slice(5),v)),B),'Teilen: '+a.z);
      else if(o.startsWith('\\cdot'))assert.ok(vielfach(A.map(w=>w*value(o.slice(6),v)),B),'Malnehmen: '+a.z);
      else {
        assert.ok(vielfach(A,B),'Umformung: '+b.z);
        const e=x=>nullen.map((_,k)=>+(k===x));
        for(const p of [nullen,...nullen.map((_,k)=>e(k))])assert.ok(gleich(links(a.eq,p)+value('0'+o,p),links(b.eq,p))||gleich(links(a.eq,p)+value('0'+o,p),value(b.eq.split('=')[1],p)),'Strich: '+a.z+' '+b.z);
      }
      return;
    }
    // Verrechnen, Gleichsetzen oder Einsetzen: Ergebnis steht direkt nach dem Trennstrich
    let von=i;while(P[von-1]?.eq&&P[von-1].name)von--;
    let bis=i;while(P[bis+1]?.eq)bis++;
    assert.equal(P[bis+1],'---',a.z);
    const block=Object.fromEntries(P.slice(von,bis+1).map(x=>[x.name,x])),namen=[...o.matchAll(NAME)].map(m=>m[1]+m[2]);
    assert.equal(namen.length,2);for(const N of namen)assert.ok(block[N],N+' fehlt bei '+a.z);
    const [A,B]=namen.map(N=>block[N]);
    if(o.includes('=')){const c=P[bis+2];assert.equal(c.eq,A.eq.split('=')[1]+'='+B.eq.split('=')[1]);assert.equal(A.eq.split('=')[0],B.eq.split('=')[0]);return}
    if(o.includes(' in ')){
      const c=koeffFrei(P[bis+2].eq,n),w=/^([xyz])=|=([xyz])$/.exec(A.eq),j='xyz'.indexOf(w[1]||w[2]),term=w[1]?A.eq.split('=')[1]:A.eq.split('=')[0];
      const mit=p=>{const q=p.slice();q[j]=value(term,p);return q};
      for(const p of [[0,0],[1,0],[0,1],[2,5]]){const [l,r]=B.eq.split('=');assert.ok(gleich(value(l,mit(p)),c(p)[0])&&gleich(value(r,mit(p)),c(p)[1]),'Einsetzen: '+a.z)}
      return;
    }
    const m=o.match(/^(?:(\d+)\\cdot )?\\text\{I+\}'*([+-])(?:(\d+)\\cdot )?\\text\{I+\}'*$/);assert.ok(m,o);
    const f=+(m[1]||1),g=(m[2]==='+'?1:-1)*(m[3]||1),neu=P[bis+2],ziel=neu?.name?P.slice(bis+2).find(x=>x.name===a.name+"'"):neu;
    assert.ok(ziel,a.z);
    assert.ok(vielfach(koeff(A.eq,n).map((w,k)=>f*w+g*koeff(B.eq,n)[k]),koeff(ziel.eq,n)),'Verrechnen: '+a.z+' → '+ziel.z);
  });
  // Namen nur, solange mindestens zwei Variablen dastehen (Paul, 24.12.2026). Ausnahme: gegebene Gleichungen ohne Strich
  P.forEach(x=>{if(x.name?.includes("'")&&!x.name.startsWith('$'))assert.ok(new Set(x.eq.match(/[xyz]/g)).size>1,x.z)});
  // Trennstrich nur zwischen Gleichungen
  P.forEach((x,i)=>{if(x==='---')assert.ok(P[i-1]?.eq&&P[i+1]?.eq)});
}
const koeffFrei=eq=>{const [l,r]=eq.split('=');return p=>[value(l,p),value(r,p)]};
/* Einsetzen und Probe (Paul, 23.12.2026): erst die Gleichung mit Variablen, direkt darunter dieselbe mit den Zahlen */
function untereinander(sol,v){
  let n=0;
  for(const e of sol){
    const m=e.match(/^(?:Probe in (I+)|(.+) in (I+'?) einsetzen):\n/);if(!m)continue;
    const [,g,h,aus]=e.split('\n'),G=GL.exec(g),H=GL.exec(h);assert.ok(G&&H,e);assert.equal(G[1],m[1]||m[3]);
    const da=m[1]?[0,1,2]:formeln(m[2]).map(w=>'xyz'.indexOf(w)),erwartet=G[2].replace(/(\d|\})?([xyz])/g,(a,z,w)=>da.includes('xyz'.indexOf(w))?(z?z+'\\cdot ':'')+'#':a);
    const ist=H[2].split('\\quad')[0],muster=new RegExp('^'+erwartet.split('#').map(t=>t.replace(/[\\^$.*+?()[\]{}|]/g,'\\$&')).join('(\\([^()]*\\)|-?(?:\\d|\\\\tfrac|[{}])+)')+'$'),w=ist.match(muster);
    assert.ok(w,'nicht darunter: '+e);
    const vars=[...G[2].matchAll(/[xyz]/g)].map(x=>'xyz'.indexOf(x[0])).filter(i=>da.includes(i));
    vars.forEach((i,k)=>assert.ok(gleich(value(w[k+1],[]),v[i]),e));
    if(aus){const [a,b]=formeln(aus)[0].split('=');assert.equal(a,b);assert.ok(gleich(value(a,[]),value(ist.split('=')[0],[])))}
    n++;
  }
  return n;
}
/* Situation aus dem Text lesen: Anzahl, Wert je Stück, Summe */
function situation(q){
  const s=q.split('$')[0],n=zahlen(s);
  if(/Kinokarten/.test(s))return {n:n[0],a:n[1],b:n[2],s:n[3]};
  if(/Scheine/.test(s))return {n:n[0],a:5,b:10,s:n[3]};
  const [a,b]=/Fahrräder/.test(s)?[2,3]:[2,4];
  return {n:n[0],a,b,s:n[1]};
}
const TARIF=/nimmt (\d+) € \S+ und (\d+) € .*? (\d+) € \S+ und (\d+) €/;
/* Probe in drei Zeilen: Gleichung, darunter mit den Zahlen, darunter das Ergebnis, etwa 2 = 2 oder -19 ≠ -16 */
function probeZeilen(z,r,p,name){
  assert.equal(z.length,3,z.join(' '));assert.ok(z[0].startsWith(name+' $'));assert.deepEqual(lies(formeln(z[0])[0]),r);
  const [l,c]=formeln(z[1])[0].split('='),w=r[0]*p[0]+r[1]*p[1],ok=gleich(w,r[2]);assert.ok(!/[xy]/.test(l)&&gleich(value(l,[]),w)&&gleich(value(c,[]),r[2]),z[1]);
  const [a,b]=formeln(z[2])[0].split(ok?'=':'\\neq ');assert.ok(!/cdot|\d[+-]/.test(a)&&gleich(value(a,[]),w)&&gleich(value(b,[]),r[2]),z[2]);assert.ok(z[2].endsWith(ok?' stimmt':' stimmt nicht'));
}
const PR={
  A1(t,d,s,out){
    const ps=paar(t.q.split('\n')[d?0:3]),ok=ps.map(p=>s.map(r=>gleich(r[0]*p[0]+r[1]*p[1],r[2])));
    if(!d){
      // zwei Paare, jedes für sich geprüft (Paul, 24.12.2026)
      assert.equal(ps.length,2);assert.notDeepEqual(...ps);assert.equal(ok.filter(o=>o[0]&&o[1]).length,1);assert.equal(t.sol.length,8);
      ps.forEach((p,i)=>{const [kopf,a,b,satz]=t.sol.slice(4*i);assert.deepEqual(paar(kopf),[p]);
        [a,b].forEach((z,j)=>probeZeilen(z.split('\n'),s[j],p,['I','II'][j]));
        assert.deepEqual(paar(satz),[p]);assert.ok(satz.startsWith(ok[i][0]&&ok[i][1]?'Beide Gleichungen stimmen':ok[i][0]?'II stimmt nicht':ok[i][1]?'I stimmt nicht':'Keine Gleichung stimmt'));assert.equal(/ist die Lösung/.test(satz),ok[i][0]&&ok[i][1])});
      return;
    }
    const p=ps[0],o=ok[0];
    o.forEach((_,j)=>{const z=t.sol[j].split('\n');assert.equal(z[0],'Einsetzen in '+['I','II'][j]+':');probeZeilen(z.slice(1),s[j],p,['I','II'][j])});
    assert.ok(t.sol[2].includes(o[0]&&o[1]?'erfüllt beide':!o[0]&&!o[1]?'erfüllt keine':'erfüllt nur Gleichung '+(o[0]?'I ':'II ')));
    if(d===2)assert.ok(p.some(w=>!Number.isInteger(w)));
  },
  A2(t,d,s){const v=loese(s);assert.deepEqual(paar(t.sol.at(-1))[0],v);assert.equal(Number.isInteger(v[0]),d<2);assert.ok(v.every(w=>w>=0))},
  A3(t,d,s){
    if(d===1){const ps=paar(t.q),v=loese(s);assert.ok(ps.every(p=>gleich(p[0]*s[0][0]+p[1]*s[0][1],s[0][2])));assert.ok(ps.some(p=>String(p)===String(v)));ps.forEach((p,i)=>{const z=t.sol[i].split('\n');assert.deepEqual(paar(z[0]),[p]);probeZeilen(z.slice(1),s[1],p,'II')});assert.deepEqual(paar(t.sol.at(-1))[0],v);return}
    const r=d?s[0]:lies(formeln(t.q)[0]);if(d)assert.equal(anzahl(s),'same');
    const ps=paar(t.sol.find(z=>z.startsWith('Zum')));assert.equal(ps.length,2);assert.notDeepEqual(...ps);
    for(const p of ps)assert.ok(gleich(r[0]*p[0]+r[1]*p[1],r[2]));
  },
  B1(t,d,s){
    const v=loese(s);assert.deepEqual(paar(t.sol.at(-1))[0],v);
    bild(t,s,v);if(!d)assert.ok(t.graph.lines.every(l=>l.m));                  // Basis: keine waagerechte Gerade (Paul, 24.12.2026)
    t.sol.slice(0,2).forEach((z,i)=>{for(const p of paar(z))assert.ok(gleich(s[i][0]*p[0]+s[i][1]*p[1],s[i][2])&&Math.abs(p[1])<=6&&Math.abs(p[0])<=7,z)});
    if(d===2)assert.ok(/x=-?\d\$/.test(t.q));
  },
  B2(t){
    const eq=t.sol.slice(1).filter(z=>/^also|senkrecht|waagerecht/.test(z)).map(z=>lies(formeln(z).at(-1)));assert.equal(eq.length,2);
    bild(t,eq,loese(eq));assert.deepEqual(paar(t.sol[0])[0],loese(eq));
  },
  B3(t,d,s,out){
    const k=anzahl(s);
    if(d<2){assert.ok(t.sol.at(-1).includes({one:'genau eine Lösung',none:'keine Lösung',same:'unendlich viele'}[k]));return}
    assert.notEqual(k,'same');assert.equal(out.includes('nicht recht'),k==='one');
    if(k==='one'){const v=loese(s);assert.ok(Math.abs(v[0])>5);assert.deepEqual(paar(out)[0],v)}
    t.graph.lines.forEach((l,i)=>assert.ok(gleich(-l.m*s[i][1],s[i][0])&&gleich(l.b*s[i][1],s[i][2])));
  },
  C1(t,d,s){const [a,b]=t.q.split('\n').slice(1).map(z=>formeln(z)[0].split('=')[0]);assert.equal(a,b);assert.equal(/^\d/.test(a),d===2);assert.equal(/x/.test(a)&&!/y/.test(a),d===1||d===2&&/x/.test(a))},
  C2(t,d){assert.equal(/^[xy]=/.test(formeln(t.q)[0]),d<2)},
  C3:(t,d,s)=>stufe(s,d,-1),C4:(t,d,s)=>stufe(s,d,1),
  D1(t,d,s,out){
    if(d===2){
      const wege=out.split(/Weg \d:/).slice(1).map(w=>w.split('\n').filter(z=>GL.test(z)).at(-1)),f=wege.map(z=>lies(formeln(z)[0]));assert.equal(f.length,2);
      const weg=[...out.matchAll(/Weg \d: \$([xy])\$ fällt weg/g)].map(m=>'xy'.indexOf(m[1]));weg.forEach((j,i)=>assert.ok(!f[i][j]));
      const v=loese(s);for(const r of f)assert.ok((!r[0]!==!r[1])&&gleich(r[0]*v[0]+r[1]*v[1],r[2]));
      assert.deepEqual(paar(t.sol.at(-1))[0],v);return;
    }
    const q=t.q.split('\n').slice(1).map(z=>formeln(z)[0]),allein=q.map(z=>/^[xy]=/.test(z)),n=t.sol[0];
    if(n[0]==='G')assert.ok(allein[0]&&allein[1]&&!d);
    else if(n[0]==='E')assert.ok(allein[0]&&!allein[1]&&d===1);
    else {const g=n[0]==='A'?-1:1,j=/Vor \$x/.test(out)?0:1;assert.ok(!allein[0]&&!allein[1]);assert.ok(gleich(s[0][j],g*s[1][j]))}
  },
  D2(t,d,s,out){
    const z=t.q.split('\n').filter(l=>/^[①-⑤]/.test(l)),v=loese(s),nr=out.match(/Zeile ([①-⑤]) ist falsch/)[1];
    if(!v){assert.equal(anzahl(s),'same');assert.equal(nr,'③');for(const p of paar(t.sol.at(-1)))assert.ok(gleich(s[0][0]*p[0]+s[0][1]*p[1],s[0][2]));return}
    const erste=z.findIndex(l=>{const [a,b]=formeln(l).at(-1).split('=');return !gleich(value(a,v),value(b,v))});
    assert.equal(z[erste][0],nr);
    // danach folgerichtig: Die Folgezeilen haben alle dieselbe (falsche) Lösung
    const g=t.sol.indexOf('Richtig:');rechenweg(t.sol.slice(g),v);assert.deepEqual(paar(t.sol.at(-1))[0],v);
  },
  D3(t,d,s,out){
    if(d===2){
      const a=[-60,60].flatMap(n=>n),alle=Array.from({length:201},(_,i)=>i-100).map(k=>[k,anzahl(systemAus(t.q,k))]);
      const k=+out.match(/Für \$k=(-?\d+)\$/)[1],b=alle.filter(x=>x[0]!==k);
      assert.equal(alle.find(x=>x[0]===k)[1],/unendlich viele Lösungen, für/.test(t.q)?'same':'none');
      assert.ok(b.every(x=>x[1]===(/unendlich viele Lösungen, für/.test(t.q)?'none':'one')));return;
    }
    const k=anzahl(s);assert.ok(out.includes({one:'genau eine Lösung',none:'keine Lösung',same:'unendlich viele'}[k]));
    assert.match(t.q,/^Wie viele Lösungen hat das System\?/);
    if(k==='same')for(const p of paar(t.sol.at(-1)))assert.ok(gleich(s[0][0]*p[0]+s[0][1]*p[1],s[0][2]));
    if(k==='one')assert.deepEqual(paar(t.sol.at(-1))[0],loese(s));
  },
  E1(t,d){
    const g=t.sol.map(z=>formeln(z).at(-1)).filter(f=>f?.includes('=')).map(f=>lies(f)),v=t.v,u=situation(t.q);
    assert.ok(v.every(w=>Number.isInteger(w)&&w>0));assert.equal(v[0]+v[1],u.n);
    if(d<2){assert.equal(u.a*v[0]+u.b*v[1],u.s);
      if(!d)assert.deepEqual(g,[/für die Anzahl der/.test(t.q)?[1,1,u.n]:[u.a,u.b,u.s]]);else assert.deepEqual(g,[[1,1,u.n],[u.a,u.b,u.s]]);return}
    const satz=t.q.split('$')[0].split('. ').find(z=>/ mehr |so viele/.test(z)),namen=t.q.match(/Anzahl der (.*?), \$y\$ die Anzahl der (.*?)\./).slice(1);
    const erst=namen.map(n=>satz.indexOf(n)),[p,q]=erst[0]<erst[1]?[0,1]:[1,0];         // p ist die größere Gruppe
    if(/so viele/.test(satz))assert.equal(v[p],(/dreimal/.test(satz)?3:2)*v[q]);
    else {const w=[u.a,u.b],mehr=satz.match(/(\d+) (Räder|Rad|Beine|Plätze|€) mehr/)[1];assert.equal(w[p]*v[p]-w[q]*v[q],+mehr)}
    assert.deepEqual(loese(systemAus(t.sol.join('\n'))),v);
  },
  E2(t,d,s){const v=loese(s);assert.deepEqual(paar(t.sol.at(-1))[0],v);if(d===1){const u=situation(t.sol[1]);assert.deepEqual(s,[[1,1,u.n],[u.a,u.b,u.s]])}
    if(!d){const n=zahlen(t.sol[1]);assert.deepEqual(n,[s[0][2],v[0]])}
    if(d===2){const [,g,a,h,b]=t.sol[1].match(TARIF).map(Number);assert.ok(gleich(a*v[0]+g,v[1])&&gleich(b*v[0]+h,v[1]))}},
  E3(t,d){
    const u=situation(t.q);
    if(d===2){assert.equal(t.sol.at(-1).includes('nicht zusammen'),(u.a+u.b)*u.n/2!==u.s);return}
    const y=(u.s-u.a*u.n)/(u.b-u.a),x=u.n-y,e=t.sol.at(-1);
    if(!Number.isInteger(y))assert.ok(e.startsWith('Halbe'));else if(x<0)assert.ok(e.startsWith('Eine negative')&&zahlen(e).includes(u.b*u.n));else assert.ok(e.includes(`Es sind ${x} `)&&e.includes(`und ${y} `));
  },
  E4(t,d,s,out){
    const e=t.sol.at(-1);let v;
    if(!d){const u=situation(t.q);v=loese([[1,1,u.n],[u.a,u.b,u.s]]);assert.ok(e.includes(`Es sind ${v[0]} `)&&e.includes(`und ${v[1]} `))}
    else if(d===2){
      const [,g,a,h,b]=t.q.match(TARIF).map(Number),x=(h-g)/(a-b),nach=[a*(x+1)+g,b*(x+1)+h],N=t.q.match(/(Verleih|Halle|Anbieter) [AB]/g).slice(0,2);v=[x,a*x+g];
      const gut=N[nach[0]<nach[1]?0:1];assert.ok(e.startsWith(gut)&&e.includes('mehr als '+x+' ')&&t.q.includes('Ab wann ist '+gut+' günstiger'));
      assert.deepEqual(loese(systemAus(out)),v);
    }else{
      const n=zahlen(t.q);
      v=/lange Seite/.test(t.q)?[(n[0]/2+n[1])/2,(n[0]/2-n[1])/2]:/Kerzen/.test(t.q)?(k=>[n[0]/(k+1),k*n[0]/(k+1)])(/dreimal/.test(t.q)?3:4):[(n[0]+n[1])/3,(2*n[0]-n[1])/3];
      assert.ok(zahlen(e).includes(v[0])&&zahlen(e).includes(v[1]));assert.deepEqual(loese(systemAus(out)),v);
    }
    assert.ok(v.every(w=>Number.isInteger(w)&&w>0));assert.deepEqual(t.v,v);
  }
};
// Basis: sofort rechnen. Standard: genau eine Gleichung vervielfachen. Experte: beide.
function stufe(s,d,g){
  const f=[0,1].map(j=>{const [a,b]=[s[0][j],s[1][j]];return a===g*b?0:a*b*g>0&&(a%b===0||b%a===0)?1:2});
  assert.ok(d===0?f.includes(0):d===1?f.includes(1)||f.includes(0):true);
}
function bild(t,s,v){
  const {x,y,lines}=t.graph;assert.deepEqual([x,y],v);assert.ok(Math.abs(x)<7&&Math.abs(y)<6);
  lines.forEach((l,i)=>l.x!==undefined?assert.ok(gleich(s[i][1],0)&&l.x===x):assert.ok(gleich(l.m*x+l.b,y)&&gleich(s[i][0],-l.m*s[i][1])&&Math.abs(l.b)<=5));
}
function check(t,d){
  const out=t.sol.join('\n');
  assert.ok(!/NaN|undefined|Infinity|[+-]0[^,{]|--|\+-/.test((t.q+(/^(A|C5)/.test(t.typ)?'':out.replace(/^---$/gm,''))).replace(/\{,\}/g,',')),t.q+'\n'+out);
  assert.ok(!/ (x|y) (in|nach|fällt)/.test(' '+out));
  assert.ok(!/beseitig/i.test(t.q+out));                                   // unklares Wort (Paul, 23.12.2026)
  assert.ok(!/(?<!y-)Achsenabschnitt/.test(t.q+out));
  if(t.v&&t.typ!=='A3')untereinander(t.sol,t.v);
  if(/^C/.test(t.typ))assert.equal(t.sol.filter(z=>z.startsWith('Probe')).length,1);
  if(/^C5/.test(t.typ)){rechenweg(t.sol,t.v);return drei(t,d)}
  const s=/^D3$/.test(t.typ)&&d===2?null:systemAus(t.q);
  PR[t.typ](t,d,s,out);
  if(/^C/.test(t.typ)){
    const v=loese(s);assert.deepEqual(paar(out).at(-1),v);rechenweg(t.sol,v);
    assert.ok(t.sol.at(-1).startsWith('Probe in II'));
    // Die Probe setzt wirklich in die gedruckte Gleichung II ein
    const [l,r]=formeln(t.sol.at(-1).split('\n')[1])[0].split('='),[a,b]=formeln(t.q.split('\n').at(-1))[0].split('=');assert.ok(gleich(value(l,v),value(a,v))&&gleich(value(r,v),value(b,v)));
  }
  if(t.typ==='A2'||t.typ==='B1'||t.typ==='D1'&&d===2)t.typ==='A2'?0:rechenweg(t.typ==='B1'?t.sol.filter(z=>z.startsWith('Lösung')):t.sol,loese(s));
  if(t.typ==='E4')rechenweg(t.sol,t.v);
  if(t.typ==='B1'||t.typ==='B2')for(const z of t.sol)if(z.startsWith('Probe')){const [a,b]=formeln(z)[0].split('=');assert.ok(gleich(value(a,t.v),value(b,t.v)),z)}
  if(t.typ==='E3'&&t.giv.art)rechenweg(t.sol,t.v);
  if(t.typ==='A2')for(const z of t.sol)for(const f of formeln(z))if(/^[-\d(\\][^xy|]*=/.test(f)){const [a,b]=f.split('\\neq '),k=a.split('=').map(w=>value(w,[]));assert.ok(k.every(w=>gleich(w,k[0]))&&(!b||!gleich(k[0],value(b,[]))),z)}
}
// Drei Variablen: Einsetzen und Determinante
function drei(t,stufe){
  const {v,rows}=t,[[a,b,c],[d,e,f],[g,h,i]]=rows;
  assert.ok(a*(e*i-f*h)-b*(d*i-f*g)+c*(d*h-e*g));
  const q=t.q.split('\n').slice(1),start=stufe<2?q.pop():'';assert.equal(q.length,3);
  // Basis und Standard nennen genau den ersten Schritt der Lösung, und danach ist z weg (Paul, 26.12.2026)
  if(stufe<2){
    const s=/^Beginne mit \$([^$]+)\$ und \$([^$]+)\$\.$/.exec(start),erst=t.sol.find(z=>z.includes('\nII ')).split('\n').slice(1).map(z=>/\\quad\|\\,(.+)\$$/.exec(z)[1]);assert.deepEqual([s[1],s[2]],erst);
    s.slice(1).forEach((f,j)=>{const m=/^(?:(\d+)\\cdot )?\\text\{I\}([+-])(?:(\d+)\\cdot )?\\text\{(I+)\}$/.exec(f);assert.equal(m[4],['II','III'][j]);assert.equal((+m[1]||1)*c+(m[2]==='-'?-1:1)*(+m[3]||1)*[rows[1][2],i][j],0,start)});
    if(t.typ!=='C5a')assert.ok(!start.includes(t.typ==='C5b'?'-':'+'));
  }else assert.ok(!/Beginne/.test(t.q));
  q.forEach((s,j)=>{const [l,r]=formeln(s)[0].split('=');for(let k=0;k<=3;k++){const p=v.map((_,m)=>+(k===m));assert.equal(value(l,p)-value(r,p)+0,(k<3?rows[j][k]:0)-rows[j][3])}});
  assert.equal(t.sol.at(-2),'Lösung: $('+v.join('|')+')$');
  const p=t.sol.at(-1).split('\n');assert.equal(p.length,7);
  untereinander([0,1,2].map(i=>'Probe in '+['I','II','III'][i]+':\n'+p[1+2*i]+'\n'+p[2+2*i]),v);q.forEach((z,i)=>assert.equal(p[1+2*i],z));
}
module.exports=function(){
  let count=0;
  const crypto=require('node:crypto');
  for(const [code,hash] of Object.entries(require('../snapshots/lgs-v1.json'))){
    const old=MT.makeSheet(MT.previous(code));
    assert.equal(crypto.createHash('sha1').update(JSON.stringify(old)).digest('hex').slice(0,12),hash);
    assert.ok(old.groups.every(g=>g.items.every(t=>MT.byId[t.typ])));
    count++;
  }
  // Wortwahl, und Kasten, Tipp und Achtung sagen nicht dasselbe (Paul, 23.12.2026)
  const KASTEN=Function(require('node:fs').readFileSync(require('node:path').join(__dirname,'../../src/themen/lgs/kasten.js'),'utf8')+';return KASTEN')();
  for(const b of MT.types)for(let d=0;d<3;d++){
    const k=KASTEN[b.id],saetze=[(typeof k==='function'?k(d,false):k).join(' '),b.tip,b.trap].map(t=>t.split(/(?<=[.?!]) /).map(x=>x.replace(/[^a-zäöüß0-9 ]/gi,'').toLowerCase()));
    assert.ok(!/beseitig/i.test(JSON.stringify([b.tip,b.trap,k])+String(k)),b.id);
    for(const [i,j] of [[0,1],[0,2],[1,2]])for(const x of saetze[i])for(const y of saetze[j]){
      const w=new Set(x.split(' ')),u=[...new Set(y.split(' '))],n=u.filter(z=>w.has(z)).length;
      assert.ok(n<.7*Math.min(w.size,u.length)||Math.min(w.size,u.length)<4,b.id+': „'+x+'“ / „'+y+'“');
    }
    count++;
  }
  for(const b of MT.types)for(let d=0;d<3;d++)for(let i=0;i<150;i++){
    const t=MT.oneTask(b.id,d,i%2===1,i*7919+d);
    try{check(t,d)}catch(e){e.message=b.id+' Stufe '+d+' Nr. '+i+'\n'+t.q+'\n'+t.sol.join('\n')+'\n'+e.message;throw e}
    count++;
  }
  for(let choice=0;choice<MT.blocks.length+MT.types.length;choice++)
    for(let d=0;d<3;d++)for(const tr of [false,true])for(let c=0;c<4;c++)
      for(const seed of [0,41,MT.VAR-1]){
        const s={choice,d,tr,c,seed},code=MT.encode(s);
        assert.match(code,/^\d{6}$/);
        assert.deepEqual(MT.decode(code),s);
        const sheet=MT.makeSheet(s),seen=new Set(),bl=sheet.groups.map(g=>MT.byId[g.typ].block);
        assert.equal(sheet.code,code);
        if(!choice)assert.ok(bl.includes(3)&&!bl.includes(6)&&bl.filter(b=>b===5).length<=Math.ceil(bl.length/5));
        for(const g of sheet.groups)for(const t of g.items){
          const b=MT.byId[t.typ];
          assert.ok(!choice||choice===b.block||choice===b.choice);
          if(choice<6)assert.ok(MT.KERN.includes(b.id));                    // Zusatz nur einzeln
          assert.equal(t.typ,g.typ);
          seen.add(t.q+JSON.stringify(t.graph?.lines));
          check(t,d);count++;
        }
        assert.equal(seen.size,MT.CNT[c]);
        for(const g of sheet.grund.concat(sheet.mehr))for(const it of g.items){
          assert.equal(TT.check(it),'');count++;
        }
      }
  assert.equal(MT.decode('999999'),null);
  // Meine Übersicht: jeder Kerntyp genau einmal, nach Bereichen geordnet
  assert.deepEqual(MT.REIHENFOLGE.slice().sort(),MT.KERN.slice().sort());assert.deepEqual(MT.UEBERSICHT.slice().sort(),MT.KERN.slice().sort());
  {const b=MT.UEBERSICHT.map(id=>MT.byId[id].block);assert.deepEqual(b,b.slice().sort());assert.deepEqual([...new Set(b)],[1,2,3,4,5])}
  // Blatt aus eigener Auswahl: alle Auswahlen, Nummer hin und zurück, jeder gewählte Typ kommt vor, sonst keiner
  let z=1;const zz=n=>(z=z*48271%2147483647)%n,N=MT.REIHENFOLGE.length,nummern=new Set();
  for(let m=1;m<2**N;m++){
    const wahl=MT.REIHENFOLGE.filter((_,i)=>m>>i&1),s={choice:0,wahl,d:zz(3),tr:!!zz(2),c:zz(4),seed:zz(99)},code=MT.encode(s);
    assert.match(code,/^\d{10}$/);assert.ok(!nummern.has(code));nummern.add(code);
    if(wahl.length>MT.MAXWAHL){assert.equal(MT.decode(code),null);continue}
    assert.deepEqual(MT.decode(code),s);
    if(m%5)continue;
    const sheet=MT.makeSheet(s),typen=sheet.groups.map(g=>g.typ);
    assert.equal(sheet.code,code);assert.equal(typen.length,Math.max(MT.CNT[s.c]/2,wahl.length));assert.deepEqual([...new Set(typen)],wahl);
    for(const g of sheet.groups)for(const t of g.items){check(t,s.d);count++}
  }
  assert.equal(MT.decode('9999999999'),null);assert.equal(MT.decode('0000000000'),null);
  return {name:'Lineare Gleichungssysteme',count,bad:0};
};
