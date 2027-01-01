/* Liest jede Aufgabe nur aus dem gedruckten Text (und dem Bild dazu) und rechnet sie selbst nach, unabhängig vom Generator.
   Dazu: jede Gleichungskette im Rechenweg stimmt, Gleichungen mit x passen zur Lösung, Bilder und Texte sind vollständig, Blattnummern lassen sich lesen.
   ALLE=^C N=300 node test/themen/bedingt.js zeigt je Typ den ersten Fehler. */
const assert=require('node:assert/strict');
const MT=require('../../src/themen/bedingt/gen.js'),KASTEN=require('../../src/themen/bedingt/kasten.js');
global.MTK=require('../../src/shared/koord.js');
const MTB=require('../../src/themen/bedingt/bilder.js');
const nah=(a,b,s='')=>assert.ok(Math.abs(a-b)<1e-9,s+': '+a+' ≠ '+b), w=p=>Array.isArray(p)?p[0]/p[1]:p, sum=l=>l.reduce((a,b)=>a+b,0);
/* TeX → Zahl, x wird eingesetzt */
const wert=(t,x)=>{let s=t.replace(/\\(?:quad|,|;| )/g,'').replace(/\{,\}/g,'.').replace(/\\cdot/g,'*').replace(/\\%/g,'/100');if(x!==undefined)s=s.replace(/(\d)([x(])/g,'$1*$2').replace(/x/g,'('+x+')');for(let v;v!==s;){v=s;s=s.replace(/\\frac\{([^{}]*)\}\{([^{}]*)\}/g,'(($1)/($2))')}return /^[-+*/().\d\s]+$/.test(s)&&/\d/.test(s)?Function('return '+s.replace(/--/g,'- -'))():NaN};
const norm=s=>s.replace(/\\mid\s*/g,'|').replace(/\\cap\s*/g,'&').replace(/\\cup\s*/g,'∪').replace(/\\overline\{(\w)\}/g,'!$1').replace(/\s/g,'');
/* alle gegebenen P(…)=Zahl aus dem Text, sonst undefined */
const gegeben=q=>Object.fromEntries([...norm(q).matchAll(/(P\([^()]*\))=((?:\\frac\{\d+\}\{\d+\})|\d+(?:\{,\}\d+)?)/g)].map(m=>[m[1],wert(m[2])]));
/* letzter Wert der Rechenkette, die mit P(…) beginnt */
const erg=(t,lhs)=>{let v,an=false;for(const z of t.sol){const m=norm(z).match(/^\$(.*?)\$$/);if(!m){an=false;continue}if(m[1].startsWith(lhs+'='))an=true;else if(m[1][0]!=='=')an=false;if(an){const e=wert(m[1].split('=').at(-1));if(!Number.isNaN(e))v=e}}assert.ok(v!==undefined,lhs+' fehlt in '+t.sol.join(' / '));return v};
const proz=q=>[...q.matchAll(/(\d+(?:\{,\}\d+)?)\\,\\%/g)].map(m=>wert(m[1])/100), zahlen=s=>(s.match(/\d+/g)||[]).map(Number);
const feld=t=>t.blatt.v.map(z=>z.map(v=>parseFloat(v))), P2=(V)=>{const [[a,b],[c,d]]=V,n=a+b+c+d;return {A:a+b,B:a+c,'!A':c+d,'!B':b+d,'A|B':a/(a+c),'B|A':a/(a+b),'!A|B':c/(a+c),'!B|A':b/(a+b),'A|!B':b/(b+d),'B|!A':c/(c+d),'!A|!B':d/(b+d),'!B|!A':d/(c+d),n,a,b,c,d}};
const zweig=p=>p==='?'?null:Array.isArray(p)?p[0]/p[1]:+String(p).replace(',','.');
/* Baum mit zwei Stufen als Zahlen; fehlende Äste werden ergänzt */
const lies=g=>{const o={};for(const k of g.k){o[k.t]=zweig(k.p);if(k.k){let [x,y]=k.k.map(j=>zweig(j.p));if(x===null)x=1-y;if(y===null)y=1-x;nah(x+y,1,'Äste');k.k.forEach((j,i)=>o[j.t+'|'+k.t]=[x,y][i])}}nah(g.k.reduce((a,k)=>a+zweig(k.p),0),1,'erste Stufe');return o};
const def=q=>Object.fromEntries([...q.matchAll(/\$([A-Z])\$ bedeutet „([^“]*)“/g)].map(m=>[m[1],m[2]])), ding=s=>s.replace(/^\S+ /,'');
const uni=s=>s.replace(/(\w)\u0305/g,'!$1').replace(/∩/g,'&').replace(/\s/g,'');
/* Baum zur Lösung passt zu den drei Werten */
const passtBaum=(g,X,Y,a,r,s)=>{const b=lies(g);nah(b[X],a,'Ast '+X);if(r!==null)nah(b[Y+'|'+X],r,'Ast '+Y+'|'+X);if(s!==null)nah(b[Y+'|!'+X],s,'Ast '+Y+'|!'+X)};
const mengen=q=>Object.fromEntries([...q.matchAll(/\$([AB])=\\\{([\d;]+)\\\}\$/g)].map(m=>[m[1],m[2].split(';').map(Number)]));
const regel=s=>{const k=zahlen(s)[0];return /ungerade/.test(s)?x=>x%2:/gerade/.test(s)?x=>x%2===0:/größer/.test(s)?x=>x>k:/höchstens/.test(s)?x=>x<=k:/durch 3/.test(s)?x=>x%3===0:assert.fail(s)};
const alleZ=q=>/Würfel/.test(q)?6:+q.match(/mit (\d+) gleich/)[1], R=n=>Array.from({length:n},(_,i)=>i+1);
/* Tests: Anteil krank, Trefferquote, Fehlalarmquote aus dem Text */
const testwerte=(q)=>{const [p,se,x]=proz(q);return {p,se,f:/ohne \S+ negativ/.test(q)?1-x:x}};
const urteil=(t,ja,re,nein)=>{const s=t.sol.join(' ');assert.ok(ja?re.test(s)&&!nein.test(s):nein.test(s)&&!re.test(s),'Urteil '+ja+': '+s)};
const AB_JA=/sind \$A\$ und \$B\$ unabhängig|\$A\$ und \$B\$ sind unabhängig\.$/, AB_NEIN=/\$A\$ und \$B\$ (sind )?abhängig/;
const NACH={
  A01:(t,d)=>{const D=def(t.q);
    if(t.e.zwei){const z=t.q.split('\n').slice(1,3);z.forEach((s,i)=>{if(/ und /.test(s))assert.equal(uni(t.e.zwei[i]),'P(A&B)');else{const g=s.match(/, die (.*?),/)[1],b=Object.keys(D).find(k=>g.includes(ding(D[k])));assert.equal(uni(t.e.zwei[i]),'P('+(b==='A'?'B|A':'A|B')+')')}});const p=proz(t.q);nah(p[0],p[1]);assert.ok(p[0]<.5);return}
    if(t.e.w){const [,x,b]=norm(t.q).match(/P\((!?\w)\|(!?\w)\)/),soll=t.sol.at(-1);assert.ok(soll.includes(t.e.w));const [v,h]=t.e.w.split(' unter allen ');[[x,v],[b,h]].forEach(([e,s])=>assert.ok(e[0]==='!'||s.includes(ding(D[e])),e+': '+s));return}
    const s=t.q.split('\n')[1],b=(s.match(/werden nur [^,]*, die (.*?)\./)||s.match(/unter allen [^,]*, die (.*?)\./)||s.match(/^(?:Er|Sie|Es) (.*?)\./))[1],[,x,c]=uni(t.e.t).match(/^P\((!?\w)\|(!?\w)\)$/);
    assert.ok(!b.includes(ding(D[x.at(-1)])),'Bedingung: '+b);if(c[0]!=='!')assert.ok(b.includes(ding(D[c])),b);assert.ok(norm(t.sol.at(-1)).includes(uni(t.e.t)))},
  A02:(t,d)=>{const z=zahlen(t.q.replace(/200 Seiten/g,''));if(d===0)nah(erg(t,'P(B|A)'),z[2]/z[1]);
    if(d===1){const [N,m,k]=z;nah(erg(t,'P(B|A)'),k/(N-m));assert.ok(k<N-m)}
    if(d===2){const [a,b,u]=proz(t.q);nah(erg(t,'P(A|B)'),(a+b-u)/b);assert.ok(u<1&&u>=Math.max(a,b))}},
  A03:(t,d)=>{const V=P2(feld(t));if(d===1)nah(V.n,100);for(const [,l] of norm(t.q).matchAll(/P\(([^()]*\|[^()]*)\)/g)){const u={'!A|A∪B':V.c/(V.n-V.d),'!B|A∪B':V.b/(V.n-V.d),'A&B|A∪B':V.a/(V.n-V.d),'!A&!B|!A∪!B':V.d/(V.n-V.a)}[l]??V[l];nah(erg(t,'P('+l+')'),u,l)}},
  A04:(t,d)=>{if(t.blatt){const V=P2(feld(t)),l=[...norm(t.q).matchAll(/P\(([^()]*)\)/g)].map(m=>m[1]),g=gegeben(t.q);nah(V[l[0]],g['P('+l[0]+')']);assert.equal(l[1],l[0].replace('|','|!'));nah(erg(t,'P('+l[1]+')'),V[l[1]]);assert.ok(Math.abs(V[l[1]]-g['P('+l[1]+')'])>1e-9);nah(g['P('+l[1]+')'],1-g['P('+l[0]+')']);nah(erg(t,'P('+l[2]+')'),V[l[2]]);assert.equal(l[2],'!'+l[0]);return}
    if(/Prozent/.test(t.q))return nah(erg(t,'P(!A|B)'),1-proz(t.q)[0]);
    const g=gegeben(t.q),z=norm(t.q).match(/Berechne\$(P\([^)]*\))/)[1],k=Object.keys(g)[0];assert.ok(k.split('|')[1]===z.split('|')[1]&&k!==z);nah(erg(t,z),1-g[k])},
  B01:(t,d)=>{if(d===2){const l=[];let k=t.blatt.k;while(k){l.push(k[0]);k=k[0].k}const n=l.map(x=>x.t),s=`P(${n[2]}|${n[0]}&${n[1]})`;nah(erg(t,s),zweig(l[2].p));assert.equal(uni(t.e.t),s);assert.ok(norm(t.q).includes(`P(${n[2]}|${n[1]})`));return}
    const b=lies(t.blatt),l=norm(t.q).match(/P\(([^)]*)\)/)[1];nah(erg(t,'P('+l+')'),b[l])},
  B02:(t,d)=>{if(d===0){const [a,r,s]=proz(t.q);passtBaum(t.graph,'A','B',a,r,s)}else if(d===1){const V=P2(feld(t));passtBaum(t.graph,'A','B',V.A/V.n,V['B|A'],V['B|!A'])}else{const g=gegeben(t.q),c=g['P(A&B)'],b=g['P(B)'];passtBaum(t.graph,'B','A',b,c/b,(g['P(A)']-c)/(1-b))}},
  B03:(t,d)=>{const g=gegeben(t.q);if(d===0){const b=g['P(A)']!==undefined?'A':'B',x=b==='A'?'B':'A';nah(erg(t,'P(A&B)'),g[`P(${b})`]*g[`P(${x}|${b})`])}
    if(d===1){const [a,r]=proz(t.q);nah(erg(t,'P(!A&B)'),(1-a)*r)}
    if(d===2){const n=norm(t.q).match(/P\(A&(!?B)&C\)\$\.$/)[1],b=g['P(B|A)'],p=g['P(A)']*(n==='B'?b:1-b)*g[`P(C|A&${n})`];nah(erg(t,`P(A&${n}&C)`),p);assert.ok(g['P(C)']>=p-1e-9&&g['P(C)']<=1-g['P(A)']*(n==='B'?b:1-b)+p+1e-9)}},
  B04:(t,d)=>{if(d===0){const b=lies(t.blatt);nah(erg(t,'P(B)'),b.A*b['B|A']+b['!A']*b['B|!A'])}
    if(d===1){const [a,x,s]=proz(t.q);nah(erg(t,'P(B)'),a*(1-x)+(1-a)*s);passtBaum(t.graph,'A','B',a,1-x,s)}
    if(d===2){const n=zahlen(t.q.split('.')[0]),r=proz(t.q);assert.equal(n.length,3);nah(erg(t,'P(F)'),sum(n.map((x,i)=>x*r[i]))/sum(n))}},
  C01:(t,d)=>{if(d===0){const g=gegeben(t.q),z=norm(t.q).match(/Berechne\$P\((\w)\|(\w)\)/),[,x,b]=z;nah(erg(t,`P(${x}|${b})`),g[`P(${x})`]*g[`P(${b}|${x})`]/g[`P(${b})`])}
    if(d===1){const [a,r,s]=proz(t.q);nah(erg(t,'P(A|B)'),a*r/(a*r+(1-a)*s));passtBaum(t.graph,'A','B',a,r,s)}
    if(d===2){const p=proz(t.q),k=[0,1,2].map(i=>p[i]*(1-p[i+3])),j=['erst','zweit','dritt'].findIndex(s=>new RegExp(s+'en ').test(t.q.split('\n')[0]));assert.ok(j>=0);nah(sum(p.slice(0,3)),1);nah(erg(t,'P(G|F)'),k[j]/sum(k))}},
  C02:(t,d)=>{const b=lies(t.blatt),B=b.A*b['B|A']+b['!A']*b['B|!A'],g=t.graph,x=b.A*b['B|A']/B,y=B<1-1e-9?b.A*b['!B|A']/(1-B):null;passtBaum(g,'B','A',B,x,y);if(y===null)assert.ok(!g.k[1].k);nah(erg(t,'P(B)'),B);if(d===2)assert.ok(y===null||y===0||Math.abs(y-1)<1e-9)},
  C04:(t,d)=>{if(d===0){const z=zahlen(t.q.replace(/200 Seiten/g,'').split('Jemand')[0]),[n,k,m]=z;nah(proz(t.q)[0],k/n);nah(erg(t,'P(A|B)'),k/m);assert.ok(k<m)}
    if(d===1){const g=gegeben(t.q.split('So wurde')[0]),s=g['P(A)']*g['P(B|A)'],z=t.q.split('\n'),e1=wert(z[1].split('=')[1]),f=Math.abs(e1-s)>1e-9?1:2;[1,2].forEach(i=>{const T=z[i].match(/\$(.*)\$/)[1].split('=').slice(1).map(x=>wert(x));nah(T[0],T[1],z[i])});nah(erg(t,'P(A|B)'),s/g['P(B)']);assert.ok(t.sol[0].startsWith(f===1?'Schritt 1 ist falsch':'Schritt 1 stimmt. Schritt 2 ist falsch'),t.sol[0]);assert.ok(Math.abs(wert(z[2].split('=').at(-1).replace('$',''))-s/g['P(B)'])>1e-9)}
    if(d===2){const g=gegeben(t.q),[,x,y]=norm(t.q).match(/großist\$P\((\w)\|(\w)\)/);nah(t.e.k,g[`P(${x})`]/g[`P(${y})`]);assert.ok(norm(t.sol.join(' ')).includes(`$P(${x}|${y})$ist${t.e.k}-malsogroßwie`))}},
  D01:(t,d)=>{const z=zahlen(t.q);if(d===0)nah(erg(t,t.q.includes('Sensitivität')?'P(T|K)':'P(!T|!K)'),z[1]/z[0]);if(d===0)assert.ok(/Sensitivität/.test(t.q)?/ (mit) \S+ zeigt er \d+ als positiv/.test(t.q):/ohne \S+ zeigt er \d+ als negativ/.test(t.q),t.q);
    if(d===1){nah(erg(t,'P(T|K)'),1-z[1]/z[0]);nah(erg(t,'P(!T|!K)'),1-z[3]/z[2])}
    if(d===2){const [n,f,m,M]=z;assert.ok(f<n);nah(t.e.p,1-f/m);nah(t.e.r,1-f/M)}},
  D02:(t,d)=>{if(d===0){const [a,b]=zahlen(t.q);return nah(erg(t,'P(K|T)'),a/(a+b))}const {p,se,f}=testwerte(t.q),v=p*se/(p*se+(1-p)*f);nah(erg(t,'P(K|T)'),v);const V=P2(t.graph.v);nah(V.a/(V.a+V.c),v);nah(V.n,1000);
    if(d===2)urteil(t,Math.abs(proz(t.q)[3]-v)<1e-9,/Werbung stimmt\./,/Werbung stimmt nicht/)},
  D03:(t,d)=>{if(d===0){const [o,m]=zahlen(t.q),g=/wirklich/.test(t.q);return nah(erg(t,g?'P(!K|!T)':'P(K|!T)'),(g?o:m)/(o+m))}const [p,se,sp,gr]=proz(t.q),v=p*(1-se)/(p*(1-se)+(1-p)*sp);nah(erg(t,'P(K|!T)'),v);const V=P2(t.graph.v);nah(V.b/(V.b+V.d),v);if(d===2)urteil(t,v<gr-1e-9,/erfüllt die Vorschrift\./,/erfüllt die Vorschrift nicht/)},
  D04:(t,d)=>{const v=(k,se,f)=>k*se/(k*se+(1-k)*f);if(d===2){const [s,f]=proz(t.q);return nah(v(w(t.e.x),s,f),.5)}
    let a,b,se,f;if(d===0){[,a,,b]=zahlen(t.q.split('In Gruppe')[1]);a/=1000;b/=1000;se=1;f=proz(t.q)[0]}else[se,f,a,b]=proz(t.q);nah(w(t.e.p),v(a,se,f));nah(w(t.e.r),v(b,se,f));assert.ok(t.sol.at(-1).startsWith('In Gruppe '+(w(t.e.r)>w(t.e.p)?2:1)))},
  E01:(t,d)=>{let a,b,s;if(d===0){const g=gegeben(t.q);[a,b,s]=[g['P(A)'],g['P(B)'],g['P(A&B)']];assert.ok(s<Math.min(a,b)&&a+b-s<1)}else if(d===1){const V=P2(feld(t));[a,b,s]=[V.A/V.n,V.B/V.n,V.a/V.n]}else{const n=alleZ(t.q),D=def(t.q),A=R(n).filter(regel(D.A)),B=R(n).filter(regel(D.B));[a,b,s]=[A.length/n,B.length/n,A.filter(x=>B.includes(x)).length/n]}
    nah(erg(t,'P(A)\\cdotP(B)'),a*b);nah(d===0?s:erg(t,'P(A&B)'),s);urteil(t,Math.abs(a*b-s)<1e-9,/\$B\$ sind unabhängig/,/\$B\$ sind abhängig/)},
  E02:(t,d)=>{const g=gegeben(t.q);if(d===0){const a=Object.keys(g).length?[g['P(A)'],g['P(B)']]:[...t.q.matchAll(/\$(0\{,\}\d+)\$/g)].map(m=>wert(m[1]));return nah(erg(t,'P(A&B)'),a[0]*a[1])}
    if(d===1){const a=g['P(A&B)']!==undefined?[g['P(A)']??g['P(B)'],g['P(A&B)']]:[...t.q.matchAll(/\$(0\{,\}\d+)\$/g)].map(m=>wert(m[1]));nah(t.e.p,a[1]/a[0]);assert.ok(t.e.p<1);return nah(wert(t.sol.at(-1).split('=')[0].slice(1)),t.e.p)}
    const a=g['P(A)']??g['P(B)'];nah(a+t.e.p-a*t.e.p,g['P(A∪B)']);nah(wert(t.sol.at(-1).split('=')[0].slice(1)),t.e.p)},
  E03:(t,d)=>{if(d===2){const g=gegeben(t.q),a=g['P(A)'],b=g['P(B)'];nah(t.e.p,a+b);nah(t.e.r,a+b-a*b);assert.ok(a+b<1);return}
    const n=alleZ(t.q),M=mengen(t.q);if(d===1)M.B=zahlen(t.e.b);const pr=(A,B)=>[A.length*B.length/n/n,A.filter(x=>B.includes(x)).length/n],[m,s]=pr(M.A,M.B);assert.ok([...M.A,...M.B].every(x=>x>=1&&x<=n));nah(erg(t,'P(A)\\cdotP(B)'),m);
    if(d===1){nah(m,s);assert.equal(M.B.length,+t.q.match(/genau (\d)/)[1]);t.e.opt.forEach(o=>{const [x,y]=pr(M.A,zahlen(o));assert.equal(Math.abs(x-y)<1e-9,o===t.e.b)});assert.equal(new Set(t.e.opt).size,3)}
    else{urteil(t,s===0,/schließen einander aus/,/schließen einander nicht aus/);urteil(t,Math.abs(m-s)<1e-9,/\$B\$ sind unabhängig/,/\$B\$ sind abhängig/)}},
  E05:(t,d)=>{if(d<2){const [n,k,m,l]=zahlen(t.q);nah(w(t.e.p),k/n);nah(w(t.e.r),l/m);urteil(t,Math.abs(k/n-l/m)>1e-9,/Anteile sind verschieden/,/Anteile sind gleich/);if(d)assert.ok(k/n>l/m)}else{const V=P2(feld(t));nah(erg(t,'P(A)\\cdotP(B)'),V.A*V.B/V.n/V.n);nah(erg(t,'P(A&B)'),V.a/V.n);urteil(t,V.A*V.B===V.a*V.n,/sind \$A\$ und \$B\$ unabhängig/,/sind \$A\$ und \$B\$ abhängig/)}},
  F01:(t,d)=>{const [a,b,g]=proz(t.q),s=t.sol.join(' ');if(d<2||a!==b){const x=(g-b)/(a-b);if(d<2){assert.ok(x>0&&x<1);nah(t.e.x,x);assert.ok(s.includes(String(+(100*x).toFixed(6)).replace('.','{,}')+'\\,\\%'))}else{assert.ok(x>1);assert.match(s,/nicht größer als \$1\$/)}}else urteil(t,a===g,/Das stimmt immer/,/Das ist falsch/)},
  F02:(t,d)=>{let a,r,g;if(d===0){const G=gegeben(t.q);[a,r,g]=[G['P(A)'],G['P(B|A)'],G['P(B)']]}else[a,r,g]=proz(t.q);const x=(g-a*r)/(1-a);nah(t.e.x,x);const ok=x>0&&x<1;if(d<2)assert.ok(ok);else urteil(t,ok,/Meldung ist möglich/,/Meldung ist falsch/)},
  F04:(t,d)=>{if(d===1){const z=zahlen(t.q.replace(/200 Seiten/g,'').split('\n')[0]),[N,a,b,x,y]=z;nah(N,100);nah(w(t.e.p),x/b);nah(w(t.e.r),y/b);assert.ok(y<=Math.min(a,b)&&x>=a+b-100&&x<y);return}
    const g=gegeben(t.q),a=g['P(A)'],b=g['P(B)'];if(d===0){const s=b*g['P(A|B)'];nah(erg(t,'P(A&B)'),s);assert.ok(a+b-s<=1+1e-9);urteil(t,s<a,/Angaben passen zusammen/,/Angaben passen nicht zusammen/)}else{nah(w(t.e.o),Math.min(a,b)/b);nah(w(t.e.u),Math.max(0,a+b-1)/b)}}
};
function ketten(t){
  let letzter=null,n=0;const x=t.typ==='E02'?t.e.p:'x' in t.e?w(t.e.x):undefined;
  if(t.typ==='F01'&&t.e.w)return 0;                                                              // dort entsteht absichtlich eine falsche Gleichung
  for(const z of t.sol)for(const [,roh] of z.matchAll(/\$([^$]+)\$/g)){
    const u=roh.replace(/\\quad \|.*$/,'').replace(/P\([^()]*\)/g,'P');
    if(/[<>]/.test(u)){const [a,b]=u.split(/[<>]/).map(s=>wert(s));if(!Number.isNaN(a+b)){assert.ok(u.includes('<')?a<b:a>b,z);n++}continue}
    if(!/=/.test(u)||/\\leq/.test(u)){if(!z.startsWith('$='))letzter=null;continue}
    if(/x/.test(u.replace(/\\\w+/g,''))&&!u.includes('P')){const [a,b]=u.split('=').map(s=>wert(s,x));nah(a,b,z);n++;letzter=null;continue}
    const V=u.split('=').map(s=>s.trim()?wert(s):NaN).filter(v=>!Number.isNaN(v));
    if(z.startsWith('$=')&&letzter!==null)V.forEach(v=>{nah(v,letzter,z);n++});
    V.slice(1).forEach(v=>{nah(v,V[0],z);n++});if(V.length)letzter=V.at(-1);else if(!z.startsWith('$='))letzter=null;
  }
  return n;
}
function pruef(t,d){
  for(const z of t.sol.concat(t.q))assert.ok(!/NaN|undefined|null|Infinity|\+-|--|\{,\}\d{5}|  |(^|\D)1 (Personen|Räder|Hunde|Pflanzen|Zahlen)\b/.test(z.replace(/\\,/g,'')),z);
  assert.match(t.q.split('\n')[0],/[.:?“]$/,t.q);NACH[t.typ](t,d);const n=ketten(t);
  for(const g of [t.blatt,t.graph].filter(Boolean)){const s=MTB.svg(g);assert.ok(/^<svg/.test(s)&&!/NaN|undefined|null/.test(s),s);const b=+s.match(/width:([\d.]+)mm/)[1];assert.ok(b<=75,t.typ+' Bild '+b+' mm breit');assert.ok(MTB.text(g));
    JSON.stringify(g).replace(/"p":"([\d,]+)"/g,(_,p)=>assert.ok(p.length<=5,'Ast '+p))}
  return n+1;
}
module.exports=()=>{
  let count=0;
  for(const b of MT.types)for(let d=0;d<3;d++){const V=new Set();for(let s=0;s<250;s++){const t=MT.oneTask(b.id,d,s*131+7);count+=pruef(t,d);V.add(t.q+JSON.stringify(t.blatt||''))}assert.ok(V.size>=17,`${b.id} Stufe ${d}: nur ${V.size} verschiedene Aufgaben`);assert.ok(!/\$/.test(b.name),b.name);if(MTB.hat(b.id,d))assert.match(MTB.skizze(b.id),/^<svg/)}
  for(let c=0;c<1e6;c+=997){const k=String(c).padStart(6,'0'),s=MT.decode(k);if(!s)continue;assert.equal(MT.encode(s),k);MT.makeSheet(s).groups.forEach(g=>g.items.forEach(t=>{count+=pruef(t,s.d)}));count++}
  count+=require('../doppelt.js')(MT.types,KASTEN);
  return {name:'Bedingte Wahrscheinlichkeit (Klasse 11/12)',count,bad:0};
};
if(require.main===module){const re=new RegExp(process.env.ALLE||'.'),N=+process.env.N||200;for(const b of MT.types.filter(b=>re.test(b.id)))for(let d=0;d<3;d++){let f=0,erst='';for(let s=0;s<N;s++){let t;try{t=MT.oneTask(b.id,d,s*131+7);pruef(t,d)}catch(e){if(!f++)erst=String(e.message).slice(0,400)+'\n   AUFGABE '+(t&&t.q)+'\n   '+(e.stack.match(/bedingt\.js:\d+/g)||[]).slice(0,3)}}if(f)console.log(b.id,d,f+'/'+N,erst)}
  try{console.log(module.exports())}catch(e){console.log(String(e.stack).slice(0,900))}}
