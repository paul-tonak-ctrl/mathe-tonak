/* Liest jede Aufgabe nur aus dem gedruckten Text (und dem Bild dazu) und rechnet sie selbst nach, unabhängig vom Generator:
   Die Binomialverteilung entsteht hier Versuch für Versuch, ohne Formel. Dazu: jede Gleichungskette und jede Gleichung mit n, p oder x im Rechenweg stimmt,
   Bilder und Texte sind vollständig, Blattnummern lassen sich lesen.
   ALLE=^C N=300 node test/themen/binomial.js zeigt je Typ den ersten Fehler. */
const assert=require('node:assert/strict');
const MT=require('../../src/themen/binomial/gen.js'),KASTEN=require('../../src/themen/binomial/kasten.js');
global.MTK=require('../../src/shared/koord.js');
const MTB=require('../../src/themen/binomial/bilder.js');
const nah=(a,b,s='',t=1e-9)=>assert.ok(Math.abs(a-b)<t,s+': '+a+' ≠ '+b), w=p=>Array.isArray(p)?p[0]/p[1]:p, sum=l=>l.reduce((a,b)=>a+b,0), R=(a,b)=>Array.from({length:Math.max(0,b-a+1)},(_,i)=>a+i);
/* Verteilung Versuch für Versuch */
const SP={},vert=(n,p)=>SP[n+'|'+p]||=(()=>{let l=[1];for(let i=0;i<n;i++){const m=Array(i+2).fill(0);l.forEach((v,k)=>{m[k]+=v*(1-p);m[k+1]+=v*p});l=m}return l})();
const pr=(n,p,f)=>sum(vert(n,p).filter((_,k)=>f(k)));
/* Anzahl der Reihenfolgen durch Ausprobieren */
const zaehl=(n,f)=>{let c=0;for(let i=0;i<1<<n;i++){const s=i.toString(2).padStart(n,'0');if(f(s,[...s].filter(x=>x==='1').length))c++}return c};
/* TeX → Zahl, Buchstaben werden eingesetzt */
const ueber=(n,k)=>{let z=1;for(let i=0;i<k;i++)z=z*(n-i)/(i+1);return Math.round(z)};
function wert(t,V={}){
  let s=t.replace(/\\(?:quad|,|;| )/g,'').replace(/\{,\}/g,'.').replace(/\\cdot/g,'*').replace(/\\%/g,'/100').replace(/\\left|\\right/g,'').replace(/\\ln/g,'L').replace(/\\binom\{(\d+)\}\{(\d+)\}/g,(_,n,k)=>'('+ueber(+n,+k)+')');
  for(const k in V)s=s.replace(new RegExp('(\\d|\\))'+k+'(?![a-z])','g'),'$1*('+V[k]+')').replace(new RegExp('(?<![a-zA-Z\\\\])'+k+'(?![a-z])','g'),'('+V[k]+')');
  for(let v;v!==s;){v=s;s=s.replace(/\\frac\{([^{}]*)\}\{([^{}]*)\}/g,'(($1)/($2))').replace(/\\sqrt\{([^{}]*)\}/g,'W($1)').replace(/\^\{([^{}]*)\}/g,'**($1)')}
  s=s.replace(/\^(\d+|\([^()]*\))/g,'**$1').replace(/--/g,'- -');
  return /^[-+*/().\d\sLW]+$/.test(s)&&/\d/.test(s)?Function('L','W','return '+s)(Math.log,Math.sqrt):NaN;
}
const proz=q=>[...q.matchAll(/(\d+(?:\{,\}\d+)?)\\,\\%/g)].map(m=>wert(m[1])/100), zahlen=s=>(s.match(/\d+/g)||[]).map(Number), dez=s=>[...s.matchAll(/\d+(?:\{,\}\d+)?/g)].map(m=>wert(m[0]));
const gl=(q,name)=>{const m=q.match(new RegExp('(?<![A-Za-z\\\\])'+name.replace(/\\/g,'\\\\')+'=(\\\\frac\\{\\d+\\}\\{\\d+\\}|\\d+(?:\\{,\\}\\d+)?)'));return m?wert(m[1]):undefined};
/* n und p aus dem Text: erst Formel, sonst Sachtext */
const ANZ=/sät (\d+)|schießt (\d+) Pfeile|wird (\d+)-mal|verschickt (\d+)|öffnet (\d+)|gibt es (\d+) Res|druckt (\d+)|bei (\d+) Fragen|jede der (\d+) Personen|Wochenende (\d+) /;
const modell=q=>{const m=q.match(ANZ);return {n:gl(q,'n')??+(m||[]).slice(1).find(Boolean),p:gl(q,'p')??proz(q)[0]}};
/* „mindestens 3, aber weniger als 7“ → Bedingung für X. Prozentzahlen sind Anteile von n */
const bed=(s,n)=>{const l=[...s.matchAll(/(höchstens|weniger als|mindestens|mehr als|genau) \$?(\d+)(\\,\\%)?/g)].map(([,a,z,pz])=>{const g=pz?n*z/100:+z;return {höchstens:x=>x<=g+1e-9,'weniger als':x=>x<g-1e-9,mindestens:x=>x>=g-1e-9,'mehr als':x=>x>g+1e-9,genau:x=>Math.abs(x-g)<1e-9}[a]});assert.ok(l.length,'kein Wort in: '+s);return x=>l.every(f=>f(x))};
/* P(a ≤ X ≤ b) und Ähnliches aus TeX */
const tex=s=>{const m=s.replace(/\s/g,'').match(/^P\((?:(\d+)\\le)?([XY])(?:(\\le|\\ge|=|<|>)(\d+))?\)$/);assert.ok(m,'nicht lesbar: '+s);const g=+m[4],f={'\\le':x=>x<=g,'\\ge':x=>x>=g,'=':x=>x===g,'<':x=>x<g,'>':x=>x>g}[m[3]];return x=>(!m[1]||x>=+m[1])&&f(x)};
const nachWort=q=>q.split('dafür, dass ')[1].split('. ')[0];
/* steht der Wert im Rechenweg? r = halbe letzte Stelle */
const steht=(t,v,r=.000051)=>assert.ok(dez(t.sol.join(' ')).concat([...t.sol.join(' ').matchAll(/\\frac\{\d+\}\{\d+\}/g)].map(m=>wert(m[0]))).some(z=>Math.abs(z-v)<r),`${v} fehlt in ${t.sol.join(' / ')}`);
const letzt=(t,re)=>assert.match(t.sol.at(-1),re), sigma=(n,p)=>Math.sqrt(n*p*(1-p));
const regel=s=>{const k=zahlen(s)[0];return /ungerade/.test(s)?x=>x%2===1:/gerade/.test(s)?x=>x%2===0:/größer/.test(s)?x=>x>k:/höchstens/.test(s)?x=>x<=k:/durch 3/.test(s)?x=>x%3===0:assert.fail(s)};
const mengen=s=>[...s.matchAll(/\\\{([\d;]*)\\\}/g)].map(m=>m[1].split(';').filter(Boolean).map(Number));
const lage=(t,f,wo=1e-9)=>{const {n,p}=modell(t.q),v=pr(n,p,f);nah(t.e.p,v,'P',1e-9);steht(t,v);return v};
const tab=t=>t.blatt.p.map(v=>+String(v).replace(',','.')), cdf=q=>Object.fromEntries([...q.matchAll(/P\(X\\le (\d+)\)\\approx (\d(?:\{,\}\d+)?)/g)].map(m=>[m[1],wert(m[2])]));
const werte=(t,a,b)=>{assert.deepEqual([t.e.a,t.e.b],[a,b]);const s=t.sol.slice(-2).join(' ');[a,b].forEach(v=>assert.ok(zahlen(s).includes(v)||zahlen(t.sol.slice(-4).join(' ')).includes(v),s))};
/* kleinstes n mit P(mindestens k Treffer) ≥ c */
const kleinste=(p,k,c)=>{for(let n=k;n<400;n++)if(1-sum(vert(n,p).slice(0,k))>=c-1e-12)return n;assert.fail('kein n')};
const wieoft=q=>{const c=q.match(/von mindestens \$(.*?)\$/)[1],s=q.split('. ').slice(1).join('. ');return {c:/%/.test(c)?proz(c)[0]:wert(c),k:/mindestens (zwei|zweimal) /.test(s)?2:/mindestens (drei|dreimal) /.test(s)?3:1,p:wert(q.match(/mit (?:der|einer) Wahrscheinlichkeit (?:von )?\$(.*?)\$/)[1])}};

const NACH={
  A01:(t,d)=>{if(d===1){const [a,b]=proz(t.q),[,F1,F2,F3]=t.q.match(/zeigt (\S+) mit .*?, (\S+) mit .*? und sonst (\S+)\./),aus=t.q.match(/außer (\S+)\./)[1],W={[F1]:a,[F2]:b,[F3]:1-a-b};nah(t.e.r,W[aus]);nah(t.e.p,1-W[aus]);steht(t,1-W[aus]);steht(t,W[aus]);return}
    const n=/Würfel/.test(t.q)?6:+t.q.match(/hat (\d+) gleich/)[1],l=[...t.q.matchAll(/„Die Zahl ist ([^“]*)“/g)].map(m=>regel(m[1])),T=R(1,n).filter(l[0]),N=R(1,n).filter(x=>!l[0](x)),M=mengen(t.sol.join(' '));
    if(!d){assert.deepEqual(M,[T,N]);assert.deepEqual(t.e.T,T);nah(w(t.e.p),T.length/n);steht(t,T.length/n)}else{const Q=R(1,n).filter(l[1]);assert.deepEqual(M,[T,Q,T.filter(x=>Q.includes(x)),N.filter(x=>!Q.includes(x)),N]);assert.deepEqual([t.e.beide,t.e.keine],[M[2],M[3]]);assert.ok(M[2].length&&M[3].length)}},
  A02:(t,d)=>{const s=t.q,u=/so lange geworfen|, bis sie|Minuten lang|, bis jemand/.test(s)?'nicht fest':/nicht zurückgelegt|danach nur noch|am letzten mit/.test(s)?'nicht gleich':/dieses einen Wurfs|im selben Schulbus|selben Schulbus|Regentag/.test(s)?'nicht unabhängig':'Ja';assert.ok(t.e.w.includes(u),s+' → '+t.e.w);assert.ok(t.e.opt.includes(t.e.w)&&new Set(t.e.opt).size===3);letzt(t,u==='Ja'?/^Das ist eine/:/^Das ist keine/);if(u==='Ja')assert.ok(t.sol[1].includes('$n='+(s.match(/(\d+)(?:-mal| Münzen| Personen| Freispiele)/)||[])[1]+'$'),t.sol[1]+s)},
  A03:(t,d)=>{const P=proz(t.q)[0];if(d<2){const {n}=modell(t.q),nie=/, die (nicht|das gelbe Feld verfehlen|verlieren|später|keine|eingehalten|gerade|falsch|am selben Tag ungelesen)/.test(t.q);assert.equal(nie,d===1,t.q);assert.equal(t.e.n,n);nah(t.e.p,nie?1-P:P);if(nie)assert.ok(t.q.includes('Am Ende sind es'))}
    else{const n=+t.q.match(/(\d+) (Töpfen|Runden|Uhren)/)[1];assert.equal(t.e.n,n);nah(t.e.p,/mindestens ein/.test(t.q)?1-(1-P)**2:P*P)}steht(t,t.e.n);steht(t,t.e.p)},
  A04:(t,d)=>{if(d<2){const [a,b]=zahlen(t.q);nah(w(t.e.p),a/(a+b));nah(w(t.e.r),/ohne Zurücklegen/.test(t.q)?(a-1)/(a+b-1):a/(a+b));assert.equal(t.e.ja,!/ohne Zurücklegen/.test(t.q));letzt(t,t.e.ja?/ist eine Bernoulli/:/ist keine Bernoulli/);steht(t,w(t.e.r));return}
    const [N,a]=zahlen(t.q),tol=dez(t.q.split('kleiner als')[1])[0],x=a/N*(a-1)/(N-1),y=(a/N)**2;nah(t.e.p,x);assert.equal(t.e.ja,y-x<tol);steht(t,x);steht(t,y);letzt(t,y-x<tol?/^Ja/:/^Nein/)},
  B01:(t,d)=>{const F=[...t.q.matchAll(/P\(\\text\{([TN]+)\}\)/g)].map(m=>m[1]),c=(f,x)=>[...f].filter(y=>y===x).length;if(d<2){const {p}=modell(t.q),v=[...F[0]].reduce((a,x)=>a*(x==='T'?p:1-p),1);nah(w(t.e.p),v);assert.equal(t.e.f,F[0]);steht(t,v,1e-7)}else{assert.deepEqual([t.e.a,t.e.b],[c(F[0],'T'),c(F[0],'N')]);assert.equal(t.e.ja,c(F[0],'T')===c(F[1],'T'));letzt(t,t.e.ja?/^Ja/:/^Nein/);assert.notEqual(F[0],F[1])}},
  B02:(t,d)=>{const k=+t.q.match(/genau (\d+)/)[1],n=+t.q.match(/bei (\d+)/)[1];if(d<2){assert.equal(t.e.m,zaehl(n,(s,c)=>c===k));if(!d){const l=t.sol.join(', ').match(/\b[TN]{3,}\b/g);assert.equal(new Set(l).size,t.e.m);assert.ok(l.every(s=>s.length===n&&[...s].filter(c=>c==='T').length===k))}steht(t,t.e.m)}else{assert.equal(t.e.m,zaehl(n,(s,c)=>c===k&&s[0]==='1'));assert.equal(t.e.r,zaehl(n,(s,c)=>c===k&&s[0]==='0'));steht(t,t.e.m);steht(t,t.e.r)}},
  B03:(t,d)=>{const k=+t.q.match(/P\(X=(\d+)\)/)[1];if(!d){const n={zwei:2,drei:3,vier:4}[t.q.match(/Bei (\S+) unabh/)[1]],p=dez(t.q.split('wahrscheinlichkeit $')[1])[0],term=t.q.match(/P\(X=\d+\)=(.*)\$\.$/)[1];nah(wert(term),vert(n,p)[k]);assert.equal(t.e.c,zaehl(n,(s,c)=>c===k));assert.equal(new Set(t.sol.at(-1).split(', ')).size,t.e.c);return}
    const {n,p}=modell(t.q),z=t.sol.at(-1).match(/\)=(.*)\$$/)[1];nah(wert(z),vert(n,p)[k]);
    if(d===1){const H='⁰¹²³⁴⁵⁶⁷⁸⁹',les=s=>wert(s.replace(/,/g,'{,}').replace(/ · /g,'*').replace(/[⁰¹²³⁴-⁹]+/g,x=>'^{'+[...x].map(c=>H.indexOf(c)).join('')+'}'));t.e.opt.forEach(o=>{if(o===t.e.t)nah(les(o),vert(n,p)[k]);else assert.ok(Math.abs(les(o)-vert(n,p)[k])>1e-9,o)})}
    else{const f=t.q.match(/=(\\binom.*)\$\.$/)[1];assert.ok(Math.abs(wert(f)-vert(n,p)[k])>1e-12,t.q);const T=s=>s.split('\\cdot ').map(x=>x.trim()),a=T(f),b=T(z),i=a.findIndex((x,j)=>x!==b[j]);assert.equal(a.filter((x,j)=>x!==b[j]).length,1);assert.equal(t.e.w,t.e.opt[i])}},
  B04:(t,d)=>{const {n,p}=modell(t.q);if(!d){const k=+t.q.match(/P\(X=(\d+)\)/)[1];nah(w(t.e.p),vert(n,p)[k]);steht(t,w(t.e.p),1e-9);return}lage(t,bed(nachWort(t.q),n));if(d===2)nah(t.e.k,n*proz(nachWort(t.q))[0])},
  C01:(t,d)=>{const {n}=modell(t.q),l=R(0,n).filter(bed(nachWort(t.q),n));assert.deepEqual([t.e.a,t.e.b],[l[0],l.at(-1)]);const f=tex(t.sol.at(-1).replace(/\$/g,''));assert.deepEqual(R(0,n).filter(f),l)},
  C02:(t,d)=>{const {n,p}=modell(t.q);if(!d)return lage(t,tex(t.q.match(/Berechne \$(.*?)\$/)[1]));if(d===1)return lage(t,bed(nachWort(t.q),n));assert.match(t.q,/weniger \S+ als erwartet/);lage(t,x=>x<n*p-1e-9)},
  C03:(t,d)=>{const {n,p}=modell(t.q);if(!d)return lage(t,tex(t.q.match(/Berechne \$(.*?)\$/)[1]));const f=bed(nachWort(t.q),n);lage(t,f);if(d===2){assert.equal(t.e.j,n-R(0,n).find(f));assert.match(t.q,/Rechne mit \$Y\$/)}},
  C04:(t,d)=>{if(!d){const g=cdf(t.q),[a,b]=zahlen(t.q);assert.equal(Object.keys(g).length,3);nah(t.e.p,g[b]-g[a-1],'',1e-9);steht(t,t.e.p);return}const {n,p}=modell(t.q);if(d===1)return lage(t,bed(nachWort(t.q),n));const c=+t.q.match(/um höchstens (\d)/)[1];lage(t,x=>Math.abs(x-n*p)<=c+1e-9)},
  C06:(t,d)=>{if(d===1){const T=tab(t),f=tex(t.q.match(/Berechne \$(.*?)\$/)[1]),v=sum(T.map((x,i)=>f(i)?x-(i?T[i-1]:0):0));nah(t.e.p,v,'',1e-9);steht(t,v);assert.ok(T.every((x,i)=>!i||x>=T[i-1]));return}
    const g=cdf(t.q),k=Math.max(...Object.keys(g)),x=g[k]-g[k-1];if(!d){nah(t.e.p,x);steht(t,x)}else{nah(t.e.u,x-.01);nah(t.e.o,x+.01);steht(t,x-.01);steht(t,x+.01)}},
  D01:(t,d)=>{const p=t.blatt.p,m=Math.max(...p);nah(sum(p),1,'Summe',.05);if(!d){const k=+t.q.match(/P\(X=(\d+)\)/)[1];nah(t.e.p,p[k]);assert.equal(t.e.k,p.indexOf(m));assert.equal(p.filter(v=>v===m).length,1);steht(t,p[k])}else if(d===1){const v=sum(p.filter((_,k)=>bed(t.q.split('\n')[0],p.length-1)(k)));nah(t.e.p,v);steht(t,v)}else{const l=R(0,p.length-1).filter(k=>p[k]===m);assert.deepEqual(l,[t.e.a,t.e.b]);nah(t.e.p,2*m);steht(t,2*m)}},
  D02:(t,d)=>{const T=tab(t),r=d?T.map((v,i)=>v-(i?T[i-1]:0)):T,y=d===2?r.slice().reverse():r;assert.equal(t.graph.p.length,y.length);y.forEach((v,i)=>nah(v,t.graph.p[i],'Säule '+i));nah(sum(y),1)},
  D03:(t,d)=>{if(!d){const n=gl(t.q,'n'),P=dez(t.q.split('\n')[0]),f=p=>sum(vert(n,p).map((v,k)=>Math.abs(v-t.blatt.p[k]))),b=P.sort((a,c)=>f(a)-f(c))[0];assert.ok(f(b)<.06);nah(t.e.p,b);assert.ok(t.sol.at(-1).includes('$p='+String(b).replace('.','{,}')+'$'));assert.ok(t.e.w.endsWith(String(b).replace('.',',')));return}
    if(d===1){const n=t.blatt.p.length-1,c=dez(t.q.split('genau die Höhe')[1])[0];assert.equal(t.e.n,n);nah((1-t.e.p)**n,c);vert(n,t.e.p).forEach((v,k)=>nah(v,t.blatt.p[k],'Säule',.0001));steht(t,t.e.p);return}
    const c=dez(t.q.split('P(X=0)=')[1])[0],[m,n]=[...t.q.matchAll(/\$n=(\d)\$/g)].map(x=>+x[1]);assert.ok(m!==n);nah((1-t.e.p)**m,c);nah((1-t.e.r)**n,c);steht(t,t.e.p);steht(t,t.e.r)},
  D04:(t,d)=>{const n=gl(t.q,'n');if(!d){const k=+t.q.match(/P\(X=(\d+)\)/)[1];assert.equal(t.e.y,n-k);assert.ok(t.q.includes('$P(Y='+(n-k)+')$'));nah(t.e.p,dez(t.q.split('\\approx')[1])[0]);return}
    const p=.3,V=vert(n,p),Y=vert(n,1-p),z=t.sol.map(s=>s.replace(/\$/g,'')).find(s=>/^P\(.*\)=P\(/.test(s)),[a,b]=z.split(/(?<=\))=/);assert.ok(t.q.includes(a),a);nah(sum(V.filter((_,k)=>tex(a)(k))),sum(Y.filter((_,k)=>tex(b)(k))),z);if(d===1){assert.ok(b.includes((t.e.z==='≤'?'\\le ':'\\ge ')+t.e.y));nah(t.e.p,1-dez(t.q.split('Wahrscheinlichkeit $')[1])[0])}else assert.ok(b.includes(`${t.e.a}\\le Y\\le ${t.e.b}`))},
  E01:(t,d)=>{const {n,p}=modell(t.q);nah(t.e.m,sum(vert(n,p).map((v,k)=>v*k)),'μ',1e-6);steht(t,t.e.m);if(d===1){assert.equal(t.e.ja,Number.isInteger(t.e.m));assert.ok(t.sol.some(s=>s.startsWith(t.e.ja?'Ja':'Nein')))}if(d===2){const V=vert(n,p),m=V.indexOf(Math.max(...V));assert.equal(t.e.k,m);assert.ok(Math.round(n*p)!==m);assert.ok(t.q.includes('wahrscheinlichsten ist $X='+Math.round(n*p)+'$'));steht(t,V[m]);steht(t,V[Math.round(n*p)])}},
  E02:(t,d)=>{if(d===2){const n=+t.q.match(/(\d+)(?:-mal| Lose)/)[1],eins=/nur Gewinne|nur rote|auf jeder Seite/.test(t.q);assert.deepEqual([t.e.p,t.e.m,t.e.s],[+eins,eins?n:0,0]);return}const {n,p}=modell(t.q),V=vert(n,p),m=sum(V.map((v,k)=>v*k)),v=sum(V.map((x,k)=>x*(k-m)**2));nah(t.e.v,v,'V',1e-6);nah(t.e.s,Math.sqrt(v),'σ',1e-6);steht(t,v);steht(t,Math.sqrt(v),.0051)},
  E03:(t,d)=>{const z=dez(t.q);if(!d){const P=[...t.q.matchAll(/\$n=(\d+)\$ und \$p=(0\{,\}\d+)\$/g)].map(m=>[+m[1],wert(m[2])]);assert.equal(P.length,2);nah(t.e.a,P[0][0]*P[0][1]);nah(t.e.b,P[1][0]*P[1][1]);P.forEach(([n,p])=>nah(t.e.v,n*p*(1-p)))}else if(d===1){const [a,b,p]=z;nah(t.e.f,b/a);nah(t.e.k,sigma(b,p)/sigma(a,p));steht(t,b*p);steht(t,b*p*(1-p))}else{const n=z[0];nah(t.e.v,Math.max(...R(0,1000).map(i=>n*i/1000*(1-i/1000))));nah(t.e.p,.5);steht(t,t.e.v)}},
  E04:(t,d)=>{const {n,p}=modell(t.q),m=n*p,s=sigma(n,p);if(d<2){const c=/2\\sigma/.test(t.q)?2:1;if(!d){nah(t.e.a,m-c*s);nah(t.e.b,m+c*s);assert.ok(t.sol.at(-1).includes(`[${t.e.a};${t.e.b}]`))}else{const l=R(0,n).filter(k=>Math.abs(k-m)<=c*s);werte(t,l[0],l.at(-1))}}else{const l=R(0,n).filter(k=>Math.abs(k-m)<3*s-1e-9);werte(t,l[0],l.at(-1))}},
  E05:(t,d)=>{let v,c=/2\\sigma/.test(t.q)?2:/3\\sigma/.test(t.q)?3:1,soll=[0,.683,.954,.997][c];if(!d){const m=gl(t.q,'\\mu'),s=gl(t.q,'\\sigma'),[a,b]=zahlen(t.q),g=cdf(t.q);nah(a,m-c*s);nah(b,m+c*s);v=g[b]-g[a-1];nah(v,pr(t.e.n,t.e.pp,x=>x>=a&&x<=b),'TR',.00011)}else{const {n,p}=modell(t.q);v=pr(n,p,x=>Math.abs(x-n*p)<=c*sigma(n,p));if(/außerhalb/.test(t.q)){v=1-v;soll=1-soll}}
    nah(t.e.p,100*v,'%',1e-6);assert.equal(t.e.w,v>soll?'mehr':'weniger');letzt(t,v>soll?/mehr|größer/:/weniger|kleiner/);assert.ok(proz(t.q).some(x=>Math.abs(x-[0,.683,.954,.997][c])<1e-9));steht(t,100*v,.0101)},
  F01:(t,d)=>{const m=gl(t.q,'\\mu')??+t.q.match(/Erwartungswert soll \$(\d+)/)?.[1],n=gl(t.q,'n'),p=gl(t.q,'p')??proz(t.q)[0],x=n?m/n:m/p;nah(t.e.x,x);if(d===2){const ja=n?x<=1:Number.isInteger(+x.toFixed(9));assert.equal(t.e.ja,ja);letzt(t,ja?/^Ja/:/^Nein/)}else if(!n)assert.ok(Number.isInteger(t.e.x));steht(t,x,1e-9)},
  F02:(t,d)=>{const m=gl(t.q,'\\mu'),s=gl(t.q,'\\sigma'),v=s===undefined?gl(t.q,'V\\(X\\)'.replace(/\\/g,''))??wert(t.q.match(/V\(X\)=([\d{},]+)/)[1]):s*s,q=v/m;if(d<2){nah(t.e.n*t.e.p,m);nah(t.e.n*t.e.p*(1-t.e.p),v);assert.ok(Number.isInteger(t.e.n));steht(t,t.e.p);steht(t,t.e.n)}else{nah(t.e.s,q);const ja=q<1&&Number.isInteger(+(m/(1-q)).toFixed(7));assert.equal(t.e.ja,ja);letzt(t,ja?/^Ja/:/^Nein/)}},
  F03:(t,d)=>{const c=dez(t.q.split(', ist $')[1])[0];if(!d)nah(/kein(e|en)? /.test(t.q)?(1-t.e.p)**2:t.e.p**2,c);else if(d===1)nah(1-(1-t.e.p)**(/viermal/.test(t.q)?4:3),c);else{[t.e.a,t.e.b].forEach(p=>{nah(2*p*(1-p),c);steht(t,p)});assert.ok(t.e.a<t.e.b)}if(d<2)steht(t,t.e.p)},
  F05:(t,d)=>{if(!d){const c=dez(t.q.split('\\ge')[1])[0];assert.equal(t.e.k,tab(t).findIndex(v=>v>=c));return}const {n,p}=modell(t.q),c=d===1?dez(t.q.split('\\ge')[1])[0]:proz(t.q)[1],V=vert(n,p);let k=0,s=V[0];while(s<c)s+=V[++k];assert.equal(t.e.k,k);if(d===2){const m=+t.q.match(/passen (\d+)/)[1];assert.equal(t.e.x,Math.ceil(k/m));assert.ok(t.sol.at(-1).includes(' '+t.e.x+' '))}},
  G01:(t,d)=>{if(d===2){const [p,c]=proz(t.q),n=+t.q.match(/Für \$n=(\d+)/)[1],v=1-(1-p)**n;nah(Math.round(v*100)/100,c);assert.equal(t.e.n,kleinste(p,1,c));assert.equal(t.e.ja,v>=c);letzt(t,t.e.ja?/^Ja/:/^Nein/);return}const {c,k,p}=wieoft(t.q);assert.equal(k,1);assert.equal(t.e.n,kleinste(p,1,c));letzt(t,new RegExp('muss mindestens '+t.e.n+'\\D'))},
  G02:(t,d)=>{const {c,k,p}=wieoft(t.q);assert.equal(k,d===2?3:2);assert.equal(t.e.n,kleinste(p,k,c));assert.ok(t.sol.some(s=>new RegExp('muss mindestens '+t.e.n+'\\D').test(s)))},
  G03:(t,d)=>{if(d===2){const p=wert(t.q.match(/Wahrscheinlichkeit \$(.*?)\$/)[1]),c=wert(t.q.match(/P\(X=1\)=(.*?)\$/)[1]);assert.deepEqual(t.e.l,R(1,60).filter(n=>Math.abs(vert(n,p)[1]-c)<1e-12));t.e.l.forEach(n=>assert.ok(zahlen(t.sol.at(-1)).includes(n)||n===1));return}
    const c=wert(t.q.match(/Mit der Wahrscheinlichkeit \$(.*?)\$/)[1]),p=gl(t.q,'p');nah(/alle Versuche/.test(t.q)?p**t.e.n:/kein Versuch/.test(t.q)?(1-p)**t.e.n:1-(1-p)**t.e.n,c);letzt(t,new RegExp('='+t.e.n+'\\$'))}
};
/* Werte für n, p und x in den Gleichungen des Rechenwegs */
const ein=t=>{const e=t.e,o={};if(t.typ==='F01'){const m=gl(t.q,'\\mu')??+t.q.match(/soll \$(\d+)/)[1],n=gl(t.q,'n');o.n=n??e.x;o.p=m/o.n}if(t.typ==='F02'&&'n' in e){o.n=e.n;o.p=e.p}if(t.typ==='F02'&&'s' in e){o.p=1-e.s;o.n=gl(t.q,'\\mu')/o.p}if(t.typ==='F03')'a' in e?o.x=e.a:o.p=e.p;if(t.typ==='G03'&&e.n)o.n=e.n;if(t.typ==='E03'&&e.p===.5&&!e.k)o.p=.5;if(t.typ==='D03'&&'n' in e&&!('r' in e)&&!e.w)o.p=e.p;return o};
function ketten(t){
  const V=ein(t);let letzter=null,n=0;
  for(const z of t.sol)for(const [,roh] of z.matchAll(/\$([^$]+)\$/g)){
    if(/^n=\d+:\\quad/.test(roh)&&/=.*=/.test(roh)===false&&!/[<>]/.test(roh))continue;
    const u=roh.replace(/^n=\d+:\\quad /,'').replace(/\\quad \|.*$/,'').replace(/P\([^()]*(?:\\text\{[^{}]*\})?\)/g,'P');
    if(/\\(le|ge)\b|\\ldots|\\{|\\pm|\[|x_|k\)|\\ne/.test(u)||/^[ab]\b/.test(u)){if(!/^=|^\\approx/.test(u))letzter=null;continue}
    const T=u.split(/(\\approx|=|<|>)/).map(s=>s.trim());
    for(let i=0;i<T.length;i+=2){
      const v=T[i]?wert(T[i],V):NaN,op=i?T[i-1]:null,vor=i===0?null:i===2&&!T[0]?letzter:wert(T[i-2],V);
      if(op&&!Number.isNaN(v)&&vor!==null&&!Number.isNaN(vor)){n++;if(op==='<')assert.ok(vor<v,z);else if(op==='>')assert.ok(vor>v,z);else{const st=(T[i].match(/\{,\}(\d+)/)||[,''])[1].length;nah(vor,v,z+' in '+t.sol.join(' / '),op==='='?1e-7:.51*10**-Math.min(4,st)+1e-9)}}
    }
    const E=T.filter((_,i)=>i%2===0).map(s=>s?wert(s,V):NaN).filter(v=>!Number.isNaN(v));letzter=E.length?E.at(-1):/^=|^\\approx/.test(u)?letzter:null;
  }
  return n;
}
function pruef(t,d){
  for(const z of t.sol.concat(t.q))assert.ok(!/NaN|undefined|null|Infinity|\+-|--|\{,\}\d{7}|  |(^|\D)1 (Personen|Kartons|Kisten|Packungen|Nieten|Treffern|Versuche|Samen keimen)\b/.test(z.replace(/\\,/g,'')),z);
  assert.match(t.q.split('\n')[0],/[.:?“]$/,t.q);NACH[t.typ](t,d);const n=ketten(t);
  /* vier gerundete Stellen brauchen den Taschenrechner. Sind die Werte gegeben, nicht */
  if(!MT.mitTr(t.typ,d)&&/\\approx 0\{,\}\d{4}/.test(t.sol.join()))assert.match(t.q,/\\approx|Runde|ohne Taschenrechner/,'Taschenrechner nötig? '+t.q);
  for(const g of [t.blatt,t.graph].filter(Boolean)){const s=MTB.svg(g);assert.ok(/^<svg/.test(s)&&!/NaN|undefined|null/.test(s),s);const b=+s.match(/width:([\d.]+)mm/)[1];assert.ok(b<=75,t.typ+' Bild '+b+' mm breit');assert.ok(MTB.text(g));if(g.art==='hist')assert.ok(g.p.every(v=>v>=0&&v<=1)&&sum(g.p)>.97,'Säulen '+g.p)}
  return n+1;
}
module.exports=()=>{
  let count=0;
  for(const b of MT.types)for(let d=0;d<3;d++){const V=new Set();for(let s=0;s<250;s++){const t=MT.oneTask(b.id,d,s*131+7);count+=pruef(t,d);V.add(t.q+JSON.stringify(t.blatt||''))}assert.ok(V.size>=17,`${b.id} Stufe ${d}: nur ${V.size} verschiedene Aufgaben`);assert.ok(!/\$/.test(b.name),b.name);if(MTB.hat(b.id,d))assert.match(MTB.skizze(b.id),/^<svg/)}
  for(let c=0;c<1e6;c+=997){const k=String(c).padStart(6,'0'),s=MT.decode(k);if(!s)continue;assert.equal(MT.encode(s),k);MT.makeSheet(s).groups.forEach(g=>g.items.forEach(t=>{count+=pruef(t,s.d)}));count++}
  count+=require('../doppelt.js')(MT.types,KASTEN);
  return {name:'Binomialverteilung (Klasse 11/12)',count,bad:0};
};
if(require.main===module){const re=new RegExp(process.env.ALLE||'.'),N=+process.env.N||200;for(const b of MT.types.filter(b=>re.test(b.id)))for(let d=0;d<3;d++){let f=0,erst='';const V=new Set();for(let s=0;s<N;s++){let t;try{t=MT.oneTask(b.id,d,s*131+7);V.add(t.q+JSON.stringify(t.blatt||''));pruef(t,d)}catch(e){if(!f++)erst=String(e.message).slice(0,400)+'\n   AUFGABE '+(t&&t.q)+'\n   '+(e.stack.match(/binomial\.js:\d+/g)||[]).slice(0,3)}}if(f)console.log(b.id,d,f+'/'+N,erst);if(V.size<17)console.log(b.id,d,'nur',V.size,'verschiedene')}
  if(!process.env.ALLE)try{console.log(module.exports())}catch(e){console.log(String(e.stack).slice(0,900))}}
