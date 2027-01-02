/* Liest jede Aufgabe nur aus dem gedruckten Text (und dem Bild dazu) und rechnet sie selbst nach, unabhängig vom Generator:
   Winkel über den Kosinussatz, Flächen über Heron, lineare Abhängigkeit über die Determinante. Dazu: jede Gleichungskette im Rechenweg stimmt,
   auch Zeile für Zeile in Vektoren, Bilder und Texte sind vollständig, Blattnummern lassen sich lesen.
   ALLE=^C N=300 node test/themen/vektoren.js zeigt je Typ den ersten Fehler. */
const assert=require('node:assert/strict');
const MT=require('../../src/themen/vektoren/gen.js'),KASTEN=require('../../src/themen/vektoren/kasten.js'),MTB=require('../../src/themen/vektoren/bilder.js');
const nah=(a,b,s='',t=1e-9)=>assert.ok(Math.abs(a-b)<t,s+': '+a+' ≠ '+b), I3=[0,1,2], map=(f,...l)=>I3.map(i=>f(...l.map(v=>v[i])));
const minus=(a,b)=>map((x,y)=>x-y,a,b), plus=(a,b)=>map((x,y)=>x+y,a,b), mal=(r,a)=>a.map(x=>r*x), skalar=(a,b)=>map((x,y)=>x*y,a,b).reduce((x,y)=>x+y,0), lang=a=>Math.hypot(...a);
const det=(a,b,c)=>a[0]*(b[1]*c[2]-b[2]*c[1])-b[0]*(a[1]*c[2]-a[2]*c[1])+c[0]*(a[1]*b[2]-a[2]*b[1]);
/* Kreuzprodukt über die Determinanten mit den drei Achsen */
const kreuz=(a,b)=>[[1,0,0],[0,1,0],[0,0,1]].map(e=>det(a,b,e)+0), null0=a=>lang(a)<1e-9, parallel=(a,b)=>null0(kreuz(a,b));
const winkel=(a,b)=>{const p=lang(a),q=lang(b),c=lang(minus(a,b));return Math.acos(Math.max(-1,Math.min(1,(p*p+q*q-c*c)/(2*p*q))))*180/Math.PI};
const heron=(a,b)=>{const [p,q,r]=[lang(a),lang(b),lang(minus(a,b))],s=(p+q+r)/2;return Math.sqrt(Math.max(0,s*(s-p)*(s-q)*(s-r)))};
const gleichV=(a,b,s='')=>{assert.equal(a.length,3);I3.forEach(i=>nah(a[i],b[i],s+' Zeile '+(i+1),1e-7))};
/* TeX → Zahl. V: Werte für Buchstaben */
const MERK=new Map(), wert=(t,V={})=>{let k=t;for(const n in V)k+='|'+n+V[n];let w=MERK.get(k);if(w===undefined){if(MERK.size>2e5)MERK.clear();MERK.set(k,w=rechne(t,V))}return w};
const RE={}, re=(s,f='g')=>RE[s]||=new RegExp(s,f);
function rechne(t,V){
  let s=t.replace(/\\,\\text\{m\}(\^2)?/g,'').replace(/\\(?:quad|qquad|,|;| )/g,'').replace(/\{,\}/g,'.').replace(/\\cdot/g,'*').replace(/\\lvert ?([^\\]+?)\\rvert/g,'B($1)').replace(/\\cos\((\d+)\^\{\\circ\}\)/g,'C($1)');
  for(const k in V)s=s.replace(re('(\\d|\\))'+k+'(?![a-z_])'),'$1*('+V[k]+')').replace(re('(?<![a-zA-Z\\\\])'+k+'(?![a-z_])'),'('+V[k]+')');
  for(let v;v!==s;){v=s;s=s.replace(/\\frac\{([^{}]*)\}\{([^{}]*)\}/g,'(($1)/($2))').replace(/\\sqrt\{([^{}]*)\}/g,'W($1)').replace(/\^\{([^{}]*)\}/g,'**($1)')}
  s=s.replace(/\^2/g,'**2').replace(/--/g,'- -');for(let v;v!==s;){v=s;s=s.replace(/(^|[-+*/(])-(\d+(?:\.\d+)?)\*\*2/g,'$1-($2**2)')}
  return /^[-+*/().\d\sWBC]+$/.test(s)&&/\d/.test(s)?Function('W','B','C','return '+s)(Math.sqrt,Math.abs,x=>Math.cos(x*Math.PI/180)):NaN;
}
const PM=/\\begin\{pmatrix\}(.*?)\\end\{pmatrix\}/g, NAME='\\\\(?:overrightarrow\\{[A-Z]\'?[A-Z]\'?\\}|vec\\{[a-z]\\})';
const spalte=(s,V)=>s.replace(/\\begin\{pmatrix\}|\\end\{pmatrix\}/g,'').split('\\\\').map(x=>wert(x,V));
const punkte=(q,V)=>Object.fromEntries([...q.matchAll(/([A-Z]'?)(?:_\d)?\(([^()|]*(?:\([^()]*\)[^()|]*)?\|[^|]*\|[^|$]*)\)(?=[$,])/g)].map(m=>[m[1],m[2].split('|').map(x=>wert(x,V))]));
const vektoren=(q,V)=>Object.fromEntries([...q.matchAll(new RegExp('(?<=^|\\$|\\\\quad )('+NAME+')=(\\\\begin\\{pmatrix\\}.*?\\\\end\\{pmatrix\\})','g'))].map(m=>[m[1].replace(/\\(?:vec|overrightarrow)\{|\}/g,''),spalte(m[2],V)]));
const alle=(t,V)=>({...punkte(t.q,V),...vektoren(t.q,V)}), ab=(o,n)=>minus(o[n[1]],o[n[0]]);
const zahlen=s=>[...s.replace(/\{,\}/g,'.').matchAll(/-?\d+(?:\.\d+)?/g)].map(m=>+m[0]), ende=t=>t.sol.at(-1), letzt=(t,re)=>assert.match(ende(t),re);
/* steht das Ergebnis im Rechenweg? */
const steht=(t,k,V)=>{const o=k.length===3&&[...[...t.sol.join(' ').matchAll(/\$[A-Z]'?(?:_\d)?\([^$]*?\)\$/g)].flatMap(m=>Object.values(punkte(m[0],V))),...[...t.sol.join(' ').matchAll(PM)].map(m=>spalte(m[1],V))];assert.ok(o.some(x=>x.every((z,i)=>Math.abs(z-k[i])<1e-9)),k+' fehlt in '+t.sol.join(' / '))};
const zahl=(t,x)=>assert.ok([...t.sol.join(' ').matchAll(/-?(?:\\frac\{[^{}]*(?:\{\d+\})?\}\{\d+\}|\\sqrt\{\d+\}|\d+(?:\{,\}\d+)?)/g)].some(m=>Math.abs(wert(m[0])-x)<1e-9),x+' fehlt in '+t.sol.join(' / '));
/* alle t in Vierteln, für die f(t) null wird: Suche ohne Umformen */
const nullst=(f,a=-40,b=40)=>{const l=[];for(let i=a*4;i<=b*4;i++)if(Math.abs(f(i/4))<1e-9)l.push(i/4);return l};
const eins=(t,f)=>assert.deepEqual(nullst(f),[t+0]);
/* Alle Einträge sind linear in t: einmal bei 0 und 1 lesen, dazwischen rechnen, bei 2 prüfen */
const auf=t=>{const A=alle(t,{t:0}),B=alle(t,{t:1}),f=V=>Object.fromEntries(Object.keys(A).map(k=>[k,map((x,y)=>x+V*(y-x),A[k],B[k])])),C=alle(t,{t:2});for(const k in C)gleichV(f(2)[k],C[k],k);return f};
const NACH={
  A01:(t,d)=>{const o=punkte(t.q),s=MTB.svg(t.graph);if(d===0){gleichV(t.e.k,o.P);assert.deepEqual(t.graph.p.map(p=>p.k),[o.P])}else{const [a,b]=d===1?['A','B']:['P','Q'];gleichV(t.e.A,o[a]);gleichV(t.e.B,o[b]);assert.deepEqual(t.graph.p.map(p=>p.k),[o[a],o[b]])}
    const B=([x,y,z])=>[2*y-x,2*z-x],z=(s.match(/<circle/g)||[]).length;assert.equal(z,t.graph.p.length);if(d===2){assert.deepEqual(B(o.P),B(o.Q));letzt(t,/nicht|Nein/)}
    for(const p of t.graph.p){const [x,y]=B(p.k);assert.ok(s.includes(`<circle cx="${375+50*x}" cy="${375-50*y}"`),'Punkt im Bild');assert.ok(Math.abs(x)<=7&&y<=7&&y>=-6)}},
  A02:(t,d)=>{const {oben,seite}=t.blatt,l=oben.map(([n,x,y])=>[n,seite.filter(s=>s[1]===y).map(s=>[x,y,s[2]])]);
    if(d<2){l.forEach(([n,k])=>{assert.equal(k.length,1);gleichV(n==='B'?t.e.B:t.e.A,k[0]);steht(t,k[0])});return}
    const [a,b]=l.map(x=>x[1]);assert.equal(a.length,2);a.concat(b).forEach(k=>steht(t,k));assert.ok(t.e.A[2]<t.e.B[2]);steht({sol:a.map(k=>`$A(${k.join('|')})$`)},t.e.A);steht({sol:b.map(k=>`$A(${k.join('|')})$`)},t.e.B)},
  A04:(t,d)=>{const o=alle(t);if(d===0){gleichV(t.e.v,o.P);steht(t,o.P)}else{const k=d===1?mal(-1,o.QO):plus(o.S,o.v);gleichV(t.e.k,k);steht(t,k)}},
  A05:(t,d)=>{const V={r:3,s:-7,t:11},o=punkte(t.q),[,n]=t.q.match(/overrightarrow\{(AB|BA)\}/);gleichV(d===1?t.e.u:t.e.v,ab(o,n));steht(t,t.e.v);if(d===1)gleichV(t.e.v,mal(-1,t.e.u));if(d===2)gleichV(minus(plus(o.B,[3,-7,11]),plus(o.A,[3,-7,11])),t.e.v)},
  A06:(t,d)=>{if(d===2){const o=alle(t,{a:t.e.a,b:t.e.b});gleichV(ab(o,'AB'),o.AB);zahl(t,t.e.a);zahl(t,t.e.b);return}const o=alle(t),k=d===0?plus(o.A,o.AB):minus(o.Q,o.PQ);gleichV(t.e.k,k);steht(t,k)},
  B01:(t,d)=>{let v;if(d===2){v=[0,0,0];for(const [,n,r] of t.q.matchAll(/(\d+) m nach (\S+?)[,.]? /g)){const i={Osten:0,Westen:0,Norden:1,Süden:1,oben:2,unten:2}[r];v[i]+=(/Westen|Süden|unten/.test(r)?-1:1)*n}}else{const o=alle(t);v=plus(o.a,o.b)}gleichV(t.e.v,v);steht(t,v);
    if(d===2)v.forEach((x,i)=>x&&assert.ok(ende(t).includes(`${Math.abs(x)} m nach ${[['Osten','Westen'],['Norden','Süden'],['oben','unten']][i][x>0?0:1]}`),ende(t)));if(t.graph){const o=alle(t);assert.deepEqual(t.graph.v.map(x=>[x.a,x.b]),[[[0,0,0],o.a],[o.a,v],[[0,0,0],v]])}},
  B02:(t,d)=>{const o=alle(t),v=d===1?(x=>minus(o[x[2]],o[x[1]]))(t.q.match(/von der Spitze von \$\\vec\{(.)\}\$ zur Spitze von \$\\vec\{(.)\}/)):minus(o.a,o.b);gleichV(t.e.v,v);steht(t,v);if(d===2)assert.ok(!map((x,y)=>x===y,v,spalte([...t.q.matchAll(PM)][1][1])).every(Boolean),'kein Fehler in der Aufgabe')},
  B03:(t,d)=>{const o=alle(t);if(d<2){const r=wert(t.q.match(/Berechne \$(.*?)\\cdot/)[1].replace(/^-$/,'-1'));gleichV(t.e.v,mal(r,o.a));steht(t,t.e.v);if(d===1)nah(t.e.r,lang(t.e.v)/lang(o.a),'Länge')}
    else{const f={halb:.5,doppelt:2,dreimal:3,viermal:4,genauso:1}[t.q.match(/ist (halb|doppelt|dreimal|viermal|genauso) so lang|ist (halb|doppelt|dreimal|viermal|genauso)|(halb|doppelt|dreimal|viermal|genauso) (?:so )?lang/).slice(1).find(Boolean)];nah(t.e.r,f);steht(t,mal(f,o.a));steht(t,mal(-f,o.a))}},
  B04:(t,d)=>{const o=alle(t);if(d<2){const v=I3.map(i=>wert(t.q.match(/Berechne \$(.*?)\$/)[1].replace(/\\vec\{([ab])\}/g,(_,n)=>'('+o[n][i]+')')));gleichV(t.e.v,v);steht(t,v);return}
    const E={A:[0,0,0],B:[1,0,0],C:[1,1,0],D:[0,1,0],E:[0,0,1],F:[1,0,1],G:[1,1,1],H:[0,1,1]},m=t.q.match(/Mitte der (?:Fläche|Kante|Strecke) \$([A-H]+)\$/)[1],M=mal(1/m.length,[...m].map(x=>E[x]).reduce(plus)),P=n=>n==='M'?M:E[n],[,a,b]=t.q.match(/overrightarrow\{(.)(.)\}/);gleichV(t.e.f,minus(P(b),P(a)));gleichV(t.blatt.p[0].k,M)},
  C01:(t,d)=>{const M=V=>{const o=punkte(t.q,{t:V});return mal(.5,plus(o.A,o.B))};gleichV(t.e.k,M(0));if(d<2)steht(t,M(0));else{const ja=!null0(minus(M(0),M(1)));assert.equal(t.e.ja,ja);letzt(t,ja?/^Ja/:/^Nein/);steht(t,M(2),{t:2})}},
  C02:(t,d)=>{const o=punkte(t.q);if(d===2){const B=minus(mal(2,o.M),o.A),C=minus(mal(2,o.N),B);gleichV(t.e.k,C);gleichV(t.e.b,B);steht(t,B);steht(t,C)}else{const k=minus(mal(2,o.M),o.A||o.B);gleichV(t.e.k,k);steht(t,k)}},
  C04:(t,d)=>{const o=alle(t);if(d<2){nah(Math.sqrt(t.e.n),lang(o.a));nah(wert(ende(t).replace(/^\$=?|\$/g,'').split('=').at(-1)),lang(o.a));return}const s=lang(o.a)+lang(o.b),z=lang(plus(o.a,o.b));nah(t.e.s,s);nah(Math.sqrt(t.e.z),z);assert.equal(t.e.ja,Math.abs(s-z)<1e-9);assert.match(t.sol.slice(-2).join(' '),t.e.ja?/stimmt|richtig/:/falsch/)},
  C05:(t,d)=>{const o=punkte(t.q),l=lang(ab(o,'AB'));if(d===0)nah(t.e.x,l);else if(d===1){const f=wert(t.q.match(/entspricht \$(.*?)\$/)[1]);nah(t.e.x,l*f);zahl(t,l*f)}else{const g=wert(t.q.match(/ist \$(.*?)\$ m lang/)[1]);assert.equal(t.e.ja,g>=l);letzt(t,t.e.ja?/^Ja/:/^Nein/);nah(Math.sqrt(t.e.n),l)}},
  C07:(t,d)=>{const o=alle(t,{t:1}),L=d===1?+t.q.match(/Länge \$(\d+)\$ hat/)[1]:1,v=mal(L/lang(o.a),o.a);gleichV(t.e.v,v);steht(t,v);if(d===2)steht(t,mal(-1,v))},
  D01:(t,d)=>{if(d===2){const F=auf(t);assert.equal(nullst(V=>lang(F(V).a))[0],t.e.t);for(const V of [1.3,-7.1])assert.ok(!parallel(F(V).a,F(V).b));assert.ok(null0(F(t.e.t).a));letzt(t,new RegExp('t='+t.e.t+'\\$.*linear abhängig'));return}
    const o=alle(t),ja=parallel(o.a,o.b);assert.equal(t.e.ja,ja);if(ja){gleichV(mal(t.e.r,o.a),o.b);zahl(t,t.e.r)}letzt(t,ja?/^Ja|linear abhängig/:/nicht kollinear|linear unabhängig|^Nein/)},
  D02:(t,d)=>{if(d===2){const G=auf(t),F=V=>{const o=G(V);return lang(kreuz(ab(o,'AB'),ab(o,'AC')))};eins(t.e.t,F);const o=auf(t)(t.e.t),z=null0(ab(o,'AC'))||null0(ab(o,'BC'));assert.equal(/Zwei/.test(t.e.w),z);letzt(t,z?/fallen zusammen/:/Geraden/);return}
    const o=punkte(t.q),p=parallel(ab(o,'AB'),ab(o,'AC'));assert.equal(t.e.ja,d===0?p:!p);letzt(t,p?/liegen auf einer Geraden|kein Dreieck/:/nicht auf einer Geraden/)},
  D03:(t,d)=>{const S=V=>[...t.q.matchAll(PM)].map(m=>spalte(m[1],V)),p=(x,y,[a,b,c])=>gleichV(plus(mal(x,a),mal(y,b)),c);if(d<2){p(t.e.x,t.e.y,S());assert.ok(!parallel(...S()));return}
    const S0=S({t:0}),S1=S({t:1});eins(t.e.t,V=>lang(kreuz(S0[0],map((x,y)=>x+V*(y-x),S0[2],S1[2]))));for(const y of [0,1,-2.5])p(t.e.z+t.e.f*y,y,S({t:t.e.t}));assert.ok(parallel(...S({t:0})))},
  D04:(t,d)=>{const {a,b,c}=alle(t),D=det(a,b,c);if(d===1){assert.equal(t.e.ja,Math.abs(D)>1e-9);letzt(t,t.e.ja?/linear unabhängig/:/linear abhängig/);return}nah(D,0);gleichV(plus(mal(t.e.r,a),mal(t.e.s,b)),c);assert.ok(!parallel(a,b)&&!parallel(a,c)&&!parallel(b,c),'zwei sind kollinear')},
  E01:(t,d)=>{const {a,b}=alle(t);nah(t.e.s,skalar(a,b));zahl(t,t.e.s);if(d===2){const f=t.q.match(/=(-?\d+)\$ mit/);assert.ok(f?+f[1]!==t.e.s:/=\\begin\{pmatrix\}[^$]*\$ mit/.test(t.q))}},
  E02:(t,d)=>{const [x,y]=[...t.q.matchAll(/rvert=(\d+)/g)].map(m=>+m[1]);if(d===2){nah(t.e.s,x*y);zahl(t,x*y);zahl(t,-x*y)}else{const w=+t.q.match(/alpha=(\d+)/)[1];nah(t.e.s,x*y*Math.cos(w*Math.PI/180));zahl(t,t.e.s)}},
  E04:(t,d)=>{if(d===2){nah(t.e.w,winkel(...Object.values(alle(t,{t:2}))),'',1e-6);nah(t.e.u,winkel(...Object.values(alle(t,{t:-3}))),'',1e-6);zahl(t,t.e.w);zahl(t,t.e.u);return}const {a,b}=alle(t),w=winkel(a,b);nah(t.e.w,w,'',1e-5);nah(+ende(t).replace('{,}','.').match(/[\d.]+/)[0],w,'',d?.0051:1e-5)},
  E05:(t,d)=>{if(d===2){const F=auf(t);for(const V of [1.3,-7,20])nah(skalar(F(V).a,F(V).b),0);assert.deepEqual(nullst(V=>lang(F(V).a)),[t.e.t]);return}const {a,b}=alle(t),s=skalar(a,b);nah(t.e.s,s);assert.equal(t.e.ja,s===0);assert.match(t.sol.slice(-2).join(' '),s===0?/Skalarprodukt ist \$?0/:/nicht \$?0/)},
  E06:(t,d)=>{if(d===0){const F=auf(t);eins(t.e.t,V=>skalar(F(V).a,F(V).b));return}const o=alle(t);if(d===1){const b=[t.e.x,t.e.y,t.e.z];nah(skalar(o.a,b),0);assert.ok(b.every(Boolean));steht(t,b);return}const n=kreuz(o.a,o.b);assert.ok(parallel(n,t.e.n)&&t.e.n[2]===1);nah(Math.sqrt(t.e.L),lang(t.e.n));steht(t,t.e.n);assert.ok(t.sol.join().includes(`\\sqrt{${t.e.L}}`))},
  F01:(t,d)=>{const L=o=>[ab(o,'AB'),ab(o,'AC'),ab(o,'BC')].map(lang);if(d===0){const o=punkte(t.q),[x,y]=L(o);assert.equal(t.e.gs,Math.abs(x-y)<1e-9);assert.equal(t.e.re,Math.abs(winkel(ab(o,'AB'),ab(o,'AC'))-90)<1e-6);assert.match(t.sol.join(),t.e.gs?/Seiten sind gleich lang/:/nicht gleich lang/);letzt(t,t.e.re?/rechter Winkel|rechten Winkel/:/kein rechter/);return}
    if(d===1){const o=punkte(t.q),l=L(o).sort((a,b)=>a-b),g=new Set(l.map(x=>x.toFixed(9))).size,w=l[2]**2-l[0]**2-l[1]**2;assert.ok(l[0]+l[1]-l[2]>1e-9);assert.equal(t.e.se,['gleichseitig','gleichschenklig','ungleichseitig'][g-1]);assert.equal(t.e.wi,Math.abs(w)<1e-9?'rechtwinklig':w<0?'spitzwinklig':'stumpfwinklig');assert.ok(t.sol.join(' ').includes(t.e.se)&&t.sol.join(' ').includes(t.e.wi));return}
    const G=auf(t),F=V=>L(G(V)),f=V=>{const [x,y,z]=F(V);return (x-y)*(x-z)*(y-z)};let n=0;t.e.l.forEach(([x])=>nah(f(x),0,'t='+x,1e-7));assert.equal(new Set(t.e.l.map(x=>x[0].toFixed(6))).size,t.e.l.length);for(let V=-30.005,x=f(V),y;V<30;V+=.02,x=y){y=f(V+.02);if(x*y<0)n++};assert.equal(n,t.e.l.length,'Anzahl der Lösungen');t.e.l.forEach(([x])=>assert.ok(!parallel(ab(auf(t)(x),'AB'),ab(auf(t)(x),'AC'))))},
  F02:(t,d)=>{const o=punkte(t.q),w=d===0?winkel(ab(o,'AB'),ab(o,'AC')):winkel(ab(o,'BA'),ab(o,'BC'));nah(t.e.w,w,'',1e-5);letzt(t,new RegExp('='+t.e.w+'\\^'));if(d===2)nah(+t.q.match(/erhält \$([\d.]+)/)[1],180-w,'',1e-5)},
  F03:(t,d)=>{const o=alle(t);if(d===0){nah(winkel(ab(o,'AB'),ab(o,'AC')),90,'',1e-6);nah(t.e.f,heron(ab(o,'AB'),ab(o,'AC')),'',1e-6);zahl(t,t.e.f)}else if(d===1){nah(t.e.f,2*heron(o.u,o.v),'',1e-6);zahl(t,t.e.f)}
    else{const m=wert(t.q.match(/entspricht \$(.*?)\$/)[1]),F=heron(ab(o,'AB'),ab(o,'AC'))+heron(ab(o,'AC'),ab(o,'AD'));nah(t.e.F,F,'',1e-6);nah(t.e.f,F*m*m,'',1e-6);zahl(t,t.e.f);nah(det(ab(o,'AB'),ab(o,'AC'),ab(o,'AD')),0)}},
  F04:(t,d)=>{const o=punkte(t.q);if(d===2){const P=[['A','B','C'],['B','A','C'],['C','A','B']].map(([g,x,y])=>minus(plus(o[x],o[y]),o[g]));assert.equal(t.e.l.length,3);P.forEach((p,i)=>{gleichV(t.e.l[i],p);steht(t,p)});assert.ok(!parallel(ab(o,'AB'),ab(o,'AC')));return}const k=d===0?plus(o.A,ab(o,'BC')):plus(o.A,ab(o,'DC'));gleichV(t.e.k,k);steht(t,k)},
  F05:(t,d)=>{const art=o=>{const u=o.AB||ab(o,'AB'),v=o.AD||ab(o,'AD'),r=Math.abs(skalar(u,v))<1e-9,g=Math.abs(lang(u)-lang(v))<1e-9;assert.ok(!parallel(u,v));if(o.C)gleichV(ab(o,'AB'),ab(o,'DC'));return r?g?'Quadrat':'Rechteck':g?'Raute':'Parallelogramm'};
    if(d<2){assert.equal(t.e.w,art(alle(t)));letzt(t,new RegExp(t.e.w));return}const F=V=>art(auf(t)(V)),w=Math.sqrt(t.e.k);assert.equal(F(0),t.e.k?'Rechteck':'Quadrat');if(t.e.k){assert.equal(F(w),'Raute');assert.equal(F(-w),'Raute')}for(const V of [.37,-9.13,12.7])assert.equal(F(V),'Parallelogramm')},
  G01:(t,d)=>{const {a,b}=vektoren(t.q),v=kreuz(a,b);gleichV(t.e.v,v);steht(t,v);if(d===2){const c=vektoren(t.q).c;assert.ok(parallel(c,v)&&!null0(minus(c,v)))}},
  G02:(t,d)=>{if(d===2){const F=+t.q.match(/Fläche \$(\d+)\$/)[1],f=V=>{const o=vektoren(t.q,{t:V});return 2*heron(o.a,o.b)},w=Math.sqrt(t.e.k);assert.equal(t.e.F,F);nah(f(w),F,'',1e-6);nah(f(-w),F,'',1e-6);return}const o=alle(t),F=d===0?2*heron(o.a,o.b):heron(ab(o,'AB'),ab(o,'AC'));nah(d===0?t.e.f:Math.sqrt(t.e.n)/2,F,'',1e-6);zahl(t,F)},
  G03:(t,d)=>{if(d===0){const k=spalte(t.q.match(/=(\\begin.*?\\end\{pmatrix\})/)[1]);gleichV(t.e.v,mal(-1,k));steht(t,t.e.v);return}if(d===1){const {a,b}=vektoren(t.q);nah(t.e.s,skalar(a,b));assert.ok(parallel(a,b)&&t.e.s!==0);gleichV(mal(t.e.k,a),b);zahl(t,t.e.s);return}
    const G=auf(t),F=V=>{const {a,b}=G(V);return lang(kreuz(a,b))};eins(t.e.t,F);const {a,b}=G(t.e.t);gleichV(mal(t.e.k,a),b)}
};
/* Werte für die Buchstaben im Rechenweg. Mehrere Belegungen, wenn eine Gleichung nur für eine Lösung stimmt */
function belegung(t,d){
  const e=t.e,w=x=>({t:x});
  if(t.typ==='A05')return [{r:3,s:-7,t:11}];if(t.typ==='A06'&&d===2)return [{a:e.a,b:e.b}];
  if(t.typ==='D01'&&d<2)return [{r:e.r}];if(t.typ==='D01')return [{t:e.t,s:0},w(1.7)];if(t.typ==='D02')return [w(e.t),w(1.7)];
  if(t.typ==='D03')return [{x:d<2?e.x:e.z+e.f*1.3,y:d<2?e.y:1.3,t:e.t}];
  if(t.typ==='D04'){if(d!==1)return [{r:e.r,s:e.s}];const {a,b,c}=alle(t);if(e.ja)return [{x:0,y:0,z:0}];const Z=I3.map(i=>[a[i],b[i],c[i]]),n=[[0,1],[0,2],[1,2]].map(([i,j])=>kreuz(Z[i],Z[j])).find(n=>!null0(n));return [1,2,3,-1].map(z=>({x:n[0]/n[2]*z,y:n[1]/n[2]*z,z}))}
  if(t.typ==='E06'){if(d===2)return [{x:e.n[0],y:e.n[1],z:1}];if(d===1)return [{x:e.x,y:e.y,z:e.z}]}
  if(/E04|C07/.test(t.typ)&&d===2)return [w(1.7),w(-1.7),w(0)];if(t.typ==='C01')return [w(1.7)];
  if(t.typ==='F01'&&d===2)return [w(1.7),...e.l.map(x=>w(x[0]))];if(e.k!==undefined&&/F05|G02/.test(t.typ))return [w(1.7),w(0),w(Math.sqrt(e.k)),w(-Math.sqrt(e.k))];
  return 't' in e?[w(e.t),w(1.7)]:[{}];
}
/* Namen durch Zahlen ersetzen: Zeile i jedes Vektors, vorher Kreuzprodukte, Skalarprodukte und Längen */
function einsetzen(u,N,V,i){
  const S=NAME+'|#\\d+#',L=[],ref=v=>'#'+(L.push(v)-1)+'#',von=s=>s[0]==='#'?L[+s.slice(1,-1)]:N[s.replace(/\\(?:vec|overrightarrow)\{|\}/g,'')]||(s==='\\vec{0}'?[0,0,0]:null),z=x=>x===null||x.some?.(Number.isNaN)?'?':'('+x+')';
  u=u.replace(/\\vec\{0\}/g,()=>ref([0,0,0])).replace(PM,(_,x)=>ref(spalte(x,V)));
  const paar=(m,f)=>{u=u.replace(re(m.replace(/@/g,'('+S+')')),(...m)=>f(m))};
  paar('@\\\\times @',([g,a,b])=>von(a)&&von(b)?ref(kreuz(von(a),von(b))):'?');u=u.replace(/\((#\d+#)\)/g,'$1');
  paar('\\\\lvert @\\+@\\\\rvert',([g,a,b])=>von(a)&&von(b)?'('+lang(plus(von(a),von(b)))+')':'?');
  paar('@\\\\cdot @',([g,a,b])=>von(a)&&von(b)?z(skalar(von(a),von(b))):'?');
  u=u.replace(re('\\\\lvert (?:(-?\\d+|r)\\\\cdot )?('+S+')\\\\rvert'),(_,r,a)=>von(a)?'('+(r?Math.abs(r):1)*lang(von(a))+')':'?');
  return u.replace(re(S),a=>von(a)?'('+von(a)[i]+')':'?');
}
function ketten(t,d){
  let n=0;const Bel=belegung(t,d),text=t.q.split('\n').slice(1).join('\n').replace(/(?:sagt|behauptet|rechnet): „?\$[^$]*=[^$]*\$/,'')+'\n'+t.q.split('\n')[0];
  const Ns=Bel.map(V=>{const N={...alle({q:text},V),...vektoren(t.sol.join('\n').replace(/\\quad \|.*?\$/g,'$'),V)},o=punkte(t.q+' '+t.sol.join(' '),V);delete N.e;
    for(const a in o)N['O'+a]??=o[a];for(const a in o)for(const b in o)if(a!==b)N[a+b]??=minus(o[b],o[a]);return N});
  const fehl=new Map(),gut=new Set();
  Bel.forEach((V,j)=>{let letzter=null;
    t.sol.forEach((z,zi)=>{for(const [mi,[,roh]] of [...z.matchAll(/\$([^$]+)\$/g)].entries())for(const [ti,u0] of roh.split(',\\quad ').entries()){
      const u=u0.replace(/\\quad \|.*$/,'').trim();
      if(/\\ne|\\approx|_\d|\\angle|^[A-Z]'?\(|\\sqrt\{\\ \}/.test(u)||t.typ==='B04'&&d===2){letzter=null;continue}
      const T=u.split(/(=|<|>)/).map(s=>s.trim()),Z=T.map((s,k)=>k%2?s:s?I3.map(i=>wert(einsetzen(s,Ns[j],V,i),V)):null),ok=x=>x&&!x.some(Number.isNaN);
      for(let k=2;k<T.length;k+=2){const a=k===2&&!T[0]?letzter:Z[k-2],b=Z[k],id=[zi,mi,ti,k].join();if(!ok(a)||!ok(b))continue;
        const r=T[k-1]==='='?I3.every(i=>Math.abs(a[i]-b[i])<1e-7):T[k-1]==='<'?a[0]<b[0]:a[0]>b[0];if(r)gut.add(id);else fehl.set(id,z+'  ['+a+' / '+b+']')}
      const E=Z.filter((_,k)=>k%2===0).filter(ok);letzter=E.length?E.at(-1):/^=/.test(u)?letzter:null;
    }});
  });
  for(const [id,z] of fehl)assert.ok(gut.has(id),'Kette: '+z+' in '+t.sol.join(' / '));
  return gut.size;
}
const KAUM=/^(A0[125]|B04|A04)$/;                                                // fast nur Text oder Bild
function pruef(t,d){
  for(const z of t.sol.concat(t.q))assert.ok(!/NaN|undefined|null|Infinity|\+-|--|\{,\}\d{5}|  |\+0t|(^|[^\d])1t|\bScheitel/.test(z.replace(/\\,/g,'')),z);
  assert.match(t.q.split('\n')[0],/[.:?“]$/,t.q);NACH[t.typ](t,d);const n=ketten(t,d);assert.ok(n||KAUM.test(t.typ)||/^(G03|B03)$/.test(t.typ),'keine Kette geprüft: '+t.sol.join(' / '));
  for(const g of [t.blatt,t.graph].filter(Boolean)){const s=MTB.svg(g);assert.ok(/^<svg/.test(s)&&!/NaN|undefined|null/.test(s),s);assert.ok(+s.match(/width:([\d.]+)mm/)[1]<=75);if(g.art!=='ansichten')assert.ok(MTB.text(g))}
  return n+1;
}
module.exports=()=>{
  let count=0;
  for(const b of MT.types)for(let d=0;d<3;d++){const V=new Set();for(let s=0;s<250;s++){const t=MT.oneTask(b.id,d,s*131+7);count+=pruef(t,d);V.add(t.q+JSON.stringify(t.blatt||''))}assert.ok(V.size>=17,`${b.id} Stufe ${d}: nur ${V.size} verschiedene Aufgaben`);assert.ok(!/\$/.test(b.name),b.name);if(MTB.hat(b.id,d)){assert.match(MTB.skizze(b.id,d),/^<svg/);assert.ok(MTB.skizzeText(b.id,d))}}
  for(let c=0;c<1e6;c+=997){const k=String(c).padStart(6,'0'),s=MT.decode(k);if(!s)continue;assert.equal(MT.encode(s),k);MT.makeSheet(s).groups.forEach(g=>g.items.forEach(t=>{count+=pruef(t,s.d)}));count++}
  count+=require('../doppelt.js')(MT.types,KASTEN);
  return {name:'Vektoren (Klasse 11/12)',count,bad:0};
};
if(require.main===module){const re=new RegExp(process.env.ALLE||'.'),N=+process.env.N||200;for(const b of MT.types.filter(b=>re.test(b.id)))for(let d=0;d<3;d++){let f=0,erst='';const V=new Set();for(let s=0;s<N;s++){let t;try{t=MT.oneTask(b.id,d,s*131+7);V.add(t.q+JSON.stringify(t.blatt||''));pruef(t,d)}catch(e){if(!f++)erst=String(e.message).slice(0,500)+'\n   AUFGABE '+(t&&t.q)+'\n   '+(e.stack.match(/vektoren\.js:\d+/g)||[]).slice(0,3)}}if(f)console.log(b.id,d,f+'/'+N,erst);if(V.size<17)console.log(b.id,d,'nur',V.size,'verschiedene')}
  if(!process.env.ALLE)try{console.log(module.exports())}catch(e){console.log(String(e.stack).slice(0,900))}}
