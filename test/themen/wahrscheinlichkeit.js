/* Liest jede Aufgabe nur aus dem gedruckten Text (und dem Bild dazu) und rechnet sie durch Abzählen selbst nach, unabhängig vom Generator.
   Dazu: jede Gleichungskette im Rechenweg stimmt, Bilder und Texte sind vollständig, Blattnummern lassen sich lesen.
   ALLE=^C N=300 node test/themen/wahrscheinlichkeit.js zeigt je Typ den ersten Fehler. */
const assert=require('node:assert/strict');
const MT=require('../../src/themen/wahrscheinlichkeit/gen.js'),KASTEN=require('../../src/themen/wahrscheinlichkeit/kasten.js');
global.MTK=require('../../src/shared/koord.js');
const MTB=require('../../src/themen/wahrscheinlichkeit/bilder.js');
const nah=(a,b,s='')=>assert.ok(Math.abs(a-b)<1e-9,s+': '+a+' ≠ '+b), w=p=>Array.isArray(p)?p[0]/p[1]:p, sum=l=>l.reduce((a,b)=>a+b,0);
/* TeX → Zahl */
const wert=t=>{let s=t.replace(/\\(?:quad|,|;| )/g,'').replace(/\{,\}/g,'.').replace(/\\cdot/g,'*').replace(/\{:\}/g,'/').replace(/\\%/g,'/100');for(let v;v!==s;){v=s;s=s.replace(/\\frac\{([^{}]*)\}\{([^{}]*)\}/g,'(($1)/($2))')}return /^[-+*/().\d\s]+$/.test(s)?Function('return '+s.replace(/--/g,'- -'))():NaN};
/* Zahlen aus einem Text: 0{,}5, \frac{1}{2} oder 12 */
const Z='(-?(?:\\\\frac\\{\\d+\\}\\{\\d+\\}|\\d+(?:\\{,\\}\\d+)?))', find=(s,r)=>{const m=s.match(new RegExp(r.replace(/#/g,Z)));assert.ok(m,'„'+r+'“ fehlt in: '+s);return m.slice(1).map(v=>wert(v))};
const zahlen=s=>(s.match(/\d+/g)||[]).map(Number), fakt=n=>Array.from({length:n},(_,i)=>i+1);
const FARBE={rot:'Rot',blau:'Blau',grün:'Grün',weiß:'Weiß',schwarz:'Schwarz'}, stamm=f=>Object.keys(FARBE).find(k=>f.toLowerCase().startsWith(k));
/* Kugeln aus „liegen 2 blaue und 4 weiße Kugeln.“ */
const kugeln=q=>{const s=q.match(/liegen? (.*?)\./)[1],o=[];for(const m of s.matchAll(/(\d+) (rote|blaue|grüne|weiße|schwarze)/g))for(let i=0;i<m[1];i++)o.push(FARBE[stamm(m[2])]);assert.ok(o.length>1,q);return o};
/* alle gleich wahrscheinlichen Zugfolgen */
const folgen=(K,n,zurueck)=>{let L=[[]];for(let k=0;k<n;k++)L=L.flatMap(f=>K.map((_,i)=>i).filter(i=>zurueck||!f.includes(i)).map(i=>[...f,i]));return L.map(f=>f.map(i=>K[i]))};
const anteil=(L,f)=>L.filter(f).length/L.length;
/* Bedingung an eine Zahl in Worten */
const beding=s=>{let m;if(/durch 3 teilbar/.test(s))return x=>x%3===0;if(/ungerade/.test(s))return x=>x%2===1;if(/gerade/.test(s))return x=>x%2===0;m=s.match(/(größer als|kleiner als|mindestens|höchstens) (\d+)/);return {'größer als':x=>x>m[2],'kleiner als':x=>x<m[2],mindestens:x=>x>=m[2],'höchstens':x=>x<=m[2]}[m[1]]};
const beding2=s=>{let m;if(m=s.match(/rote Zahl (?:ist )?um (\d+) größer/))return (a,b)=>a-b===+m[1];if(m=s.match(/blaue Zahl (?:ist )?um (\d+) größer/))return (a,b)=>b-a===+m[1];if(m=s.match(/Produkt ist (\d+)/))return (a,b)=>a*b===+m[1];
  if(/beide Zahlen (?:sind )?gleich/i.test(s))return (a,b)=>a===b;if(/verschieden sind/.test(s))return (a,b)=>a!==b;if(/rote Zahl größer/.test(s))return (a,b)=>a>b;if(m=s.match(/um genau (\d+) unterscheiden/))return (a,b)=>Math.abs(a-b)===+m[1];
  if(m=s.match(/Summe mindestens (\d+)/))return (a,b)=>a+b>=m[1];if(m=s.match(/Summe ist größer als (\d+)/))return (a,b)=>a+b>m[1];if(/Summe ist ungerade/.test(s))return (a,b)=>(a+b)%2===1;if(/Produkt ist ungerade/.test(s))return (a,b)=>a*b%2===1;if(/doppelt so groß/.test(s))return (a,b)=>b===2*a;
  if(m=s.match(/Summe (?:ist )?(\d+)/))return (a,b)=>a+b===+m[1];throw Error(s)};
const paare=n=>fakt(n).flatMap(a=>fakt(n).map(b=>[a,b])), feld=t=>{const b=t.blatt,o={};b.z.forEach((z,i)=>b.s.forEach((s,j)=>o[z+s]=b.v[i][j]));return [o.AB,o['A!B'],o['!AB'],o['!A!B']]};
/* Ziehen bis zum Treffer: [g, m] */
const treffer=q=>{let m;if(m=q.match(/Von (\d+) Schlüsseln.*(?:passt nur einer|passen (\d+)) ins/)){const g=+(m[2]||1);return [g,m[1]-g]}m=q.match(/(\d+) (?:Gewinnlos\w*|volle \S+|reife\w* \S+) und (\d+) /);return [+m[1],+m[2]]};
const vt=t=>t.blatt.x.map((x,i)=>[x,wert(String(t.blatt.p[i]).replace(',','.'))]), gleichMenge=(a,b,s)=>assert.deepEqual([...a].map(String).sort(),[...b].map(String).sort(),s);
/* Ereignis in Worten als Wahrheitstafel über (A, B) */
const inhalt=(t)=>{const m=t.q.match(/\$A\$ bedeutet „\S+ \S+ (.*?)“ und \$B\$ bedeutet „\S+ \S+ (.*?)“/);return [m[1],m[2]]};
const wahr=(satz,[a,b],nicht)=>{let m;if(/Genau eine/.test(satz))return (x,y)=>x!==y;if(/Höchstens eine/.test(satz))return (x,y)=>!(x&&y);
  const teil=s=>{const l=[[a,x=>x],[b,(x,y)=>y],[nicht[0],x=>!x],[nicht[1],(x,y)=>!y]].filter(e=>s.includes(e[0])).sort((u,v)=>v[0].length-u[0].length);return l.length?l[0][1]:null},S=satz.replace(/ Auch beides.*/,'').replace(/\.$/,''),o=S.split(/ (und|oder) /);const T=[teil(o[0]),o[2]&&teil(o[2])];assert.ok(T[0]&&T[1]!==null,satz);
  return !o[1]?T[0]:o[1]==='und'?(x,y)=>T[0](x,y)&&T[1](x,y):(x,y)=>T[0](x,y)||T[1](x,y)};
const NICHT={};[['fährt gern Rad','fährt nicht gern Rad'],['schwimmt gern','schwimmt nicht gern'],['kommt pünktlich','kommt zu spät'],['hat freie Plätze','hat keine freien Plätze'],['ist beschädigt','ist unbeschädigt'],['ist schwer','ist leicht'],['blüht','blüht nicht'],['braucht Wasser','braucht kein Wasser'],['ist gebraucht','ist neu'],['hat einen Kratzer','hat keinen Kratzer'],['hat ein Haustier','hat kein Haustier'],['spielt ein Instrument','spielt kein Instrument'],['hat einen Balkon','hat keinen Balkon'],['hat einen Keller','hat keinen Keller'],['ist scharf','ist nicht scharf'],['enthält Nüsse','enthält keine Nüsse'],['dauert länger als eine Stunde','dauert höchstens eine Stunde'],['braucht Würfel','braucht keine Würfel'],['leuchtet','leuchtet nicht'],['ist warm','ist nicht warm']].forEach(([a,b])=>{NICHT[a]=b;NICHT[b]=a});
/* Ereignis in Zeichen */
const zeichen=s=>{const j=s.replace(/\\overline\{([^{}]*)\}/g,'!($1)').replace(/\\cap/g,'&&').replace(/\\cup/g,'||');return Function('A','B','return !!('+j+')')}, gleichT=(f,g,s)=>{for(const x of [true,false])for(const y of [true,false])assert.equal(!!f(x,y),!!g(x,y),s)};
const BW=[[true,true],[true,false],[false,true],[false,false]];
const euroZ=s=>wert(s);

const NACH={
  A01(t){const q=t.q;let m;
    if(m=q.match(/(?:mit den Zahlen|stehen die Buchstaben) (.*?)\. Du/))return gleichMenge(new Set(m[1].split(/, | und /)),t.e.m);
    if(/höchstens/.test(q)){const K=kugeln(q),T=FARBE[stamm(q.match(/ersten Mal (\S+)/)[1])],max=[0,0,'zweimal','dreimal','viermal'].indexOf(q.match(/höchstens (\w+mal)/)[1]),n=Math.min(max,K.length);
      return gleichMenge(new Set(folgen(K,n,0).map(f=>{const i=f.indexOf(T);return f.slice(0,i<0?n:i+1).map(x=>x[0]).join('')})),t.e.m)}
    const k=s=>[...s.matchAll(/\((\w)\)/g)].map(x=>x[1]);let a,b;
    if(/Münze/.test(q))a=['K','Z'],b=q.match(/Zahlen (.*?)\./)[1].split(/, | und /);else if(/Los/.test(q))a=k(q),b=zahlen(q.match(/Zahl (.*?)\./)[1]);else if(/labyrinth/.test(q))a=['L','R'],b=zahlen(q.match(/Türen (.*?)\./)[1]);else{const l=k(q);a=l.slice(0,-2);b=l.slice(-2)}
    gleichMenge(a.flatMap(x=>b.map(y=>x+y)),t.e.m)},
  A02(t){const q=t.q,e=q.match(/„(.*?)“/)[1];if(t.q.includes('vier Karten')){const K=zahlen(q.match(/Zahlen (.*?)\. Du/)[1]);return gleichMenge(K.flatMap(a=>K.filter(b=>b!==a&&beding2(e)(a,b)).map(b=>`(${a}|${b})`)),t.e.m)}
    const n=+q.match(/1 bis (\d+)/)[1];if(/Glücksräder/.test(q))return gleichMenge(paare(n).filter(p=>beding2(e)(...p)).map(p=>`(${p.join('|')})`),t.e.m);gleichMenge(fakt(n).filter(beding(e)),t.e.m)},
  A03(t){const k=inhalt(t),s=t.q.match(/Zeichen: „(.*)“/)[1];gleichT(wahr(s,k,k.map(x=>NICHT[x])),zeichen(t.sol.map(z=>z.match(/^\$(.*)\$$/)).filter(Boolean)[0][1]),t.q)},
  A04(t){const k=inhalt(t),f=zeichen(t.q.match(/Ereignis \$(.*)\$ in/)[1]),l=t.e.opt.map(o=>{try{gleichT(wahr(o,k,k.map(x=>NICHT[x])),f);return 1}catch(e){return 0}});assert.equal(sum(l),1,t.q);assert.ok(l[t.e.opt.indexOf(t.e.w)]&&t.sol.at(-1).includes(t.e.w))},
  A06(t){const q=t.q;if(t.e.w){const s=q.match(/„(.*?)“/)[1],m=s.match(/^\S+ \S+ (.*?) (?:und|oder) (.*?)\./),k=[m[1],m[2]],f=wahr(s,k,k.map(x=>NICHT[x])),l=t.e.opt.map(o=>BW.every(([x,y])=>!!wahr(o,k,k.map(x=>NICHT[x]))(x,y)===!f(x,y)));assert.ok(sum(l.map(Number))===1&&l[t.e.opt.indexOf(t.e.w)],q);return}
    const n=zahlen(q)[0],s=q.match(/zu „(.*?)“/)[1],[k,l]=zahlen(s),f=/ und /.test(s)?x=>x>=k&&x<=l:/^Mind/.test(s)?x=>x>=k:/^Höch/.test(s)?x=>x<=k:/^Mehr/.test(s)?x=>x>k:x=>x<k,g=t.e.a?t.e.a==='höchstens'?x=>x<=t.e.k:x=>x>=t.e.k:x=>x<=t.e.u||x>=t.e.o;for(let x=0;x<=n;x++)assert.equal(g(x),!f(x),q)},
  B01(t){const q=t.q;let m;if(m=q.match(/Nach (\d+) .*? genau \$(\d+).*insgesamt (\d+) .*? genau \$(\d+)/)){const [,n,a,N,b]=m.map(Number);return nah(w(t.e.h),(N*b-n*a)/100/(N-n),q)}
    const l=zahlen(q.replace('ersten','').replace('Ein Würfel','')); if(l.length===4)return nah(w(t.e.h),(l[0]+l[2])/(l[1]+l[3]),q);nah(w(t.e.h),l[1]/l[0],q)},
  B02(t){const q=t.q,l=zahlen(q);if(t.e.ja===undefined){const a=q.match(/Danach .*?(\d+) von (\d+)/)||q.match(/(\d+) von (\d+)/);return nah(w(t.e.h),a[1]/a[2],q)}nah(w(t.e.h),l[1]/l[0],q);assert.equal(!!t.e.ja,/lost aus|lost \d|zufällig/.test(q),q)},
  B06(t){const q=t.q;if(t.e.s){const n=+q.match(/je (\d+)/)[1],s=[+q.match(/„Die Summe (\d+)/)[1],+q.match(/wie die Summe (\d+)/)[1]],p=s.map(v=>anteil(paare(n),([a,b])=>a+b===v));p.forEach((v,i)=>nah(v,w(t.e.p[i]),q));return assert.equal(p[0]===p[1],!!t.e.ja)}
    if(t.e.x){const l=zahlen(q.match(/Zahlen (.*?)\. Beurt/)[1]);assert.deepEqual([...new Set(l)],t.e.x);t.e.x.forEach((x,i)=>nah(anteil(l,v=>v===x),w(t.e.p[i]),q));return assert.equal(new Set(t.e.p.map(w)).size===1,!!t.e.ja)}
    if(/liegen (\d+) \S+e[ ,]/.test(q)&&!/Lose/.test(q)){const K=kugeln(q),F=FARBE[stamm(q.match(/für (\S+) an/)[1])];nah(w(t.e.p),anteil(K,k=>k===F),q);const je=[...new Set(K)].map(f=>anteil(K,k=>k===f));return assert.equal(new Set(je).size===1&&je.length===3,!!t.e.ja,q)}nah(w(t.e.p),1/zahlen(q)[0],q);assert.ok(t.e.ja)},
  B07(t){const q=t.q,s=q.match(/dafür, dass (.*)\./)[1];if(/Glücksräder/.test(q))return nah(w(t.e.p),anteil(paare(+q.match(/je (\d+)/)[1]),p=>beding2(s)(...p)),q);nah(w(t.e.p),anteil(fakt(+q.match(/1 bis (\d+)/)[1]),beding(s)),q)},
  B08(t){const q=t.q;if(t.e.s!==undefined&&t.e.r===undefined){const l=q.split('\n')[1].slice(1,-1).split(';\\quad ').map(wert);nah(sum(l),t.e.s,q);return assert.equal(Math.abs(sum(l)-1)<1e-9&&l.every(x=>x>=0),!!t.e.ja,q)}
    if(t.e.r!==undefined){const [a,b,d]=find(q,'P\\(a\\)=#\\$, \\$P\\(b\\)=#\\$ und \\$P\\(d\\)=#'),P={a,b,d,c:1-a-b-d};nah(P.c,t.e.r,q);const m=q.match(/auf \$(\w)\$ oder \$(\w)\$/);return nah(P[m[1]]+P[m[2]],t.e.s,q)}
    const l=[...q.match(/Wahrscheinlichkeiten (.*?)\. Best/)[1].matchAll(/\$(.*?)\$/g)].map(m=>m[1]),f=x=>l.map(s=>wert(s.replace(/(\d)t/g,'$1*t').replace(/t/g,'('+x+')'))),o=w(t.e.o);for(const x of [0,o/2,o])assert.ok(f(x).every(v=>v>-1e-9)&&Math.abs(sum(f(x))-1)<1e-9,q);for(const x of [-.01,o+.01])assert.ok(f(x).some(v=>v<0),q)},
  C01(t){baumOk(t,t.graph)},
  C03(t){const q=t.q;if(t.blatt){const s=q.match(/Pfad (\w+)/)[1],a=t.blatt.k.find(k=>k.t===s[0]),b=a.k.find(k=>k.t===s[1]);return nah(w(t.e.p),w(a.p)*w(b.p),q)}const K=kugeln(q),m=q.match(/zuerst (\S+) und dann (\S+)\./),f=m?[m[1],m[2]]:q.match(/Wahrscheinlichkeit für (.*) in dieser/)[1].split(', ');nah(w(t.e.p),anteil(folgen(K,f.length,/zurück und mischst/.test(q)),l=>f.every((x,i)=>l[i]===x)),q)},
  C04(t){const q=t.q;if(t.blatt){const E=t.blatt.k.flatMap(a=>a.k.map(b=>[a.t+b.t,w(b.e)])),m=q.match(/(mindestens|genau) einmal (\w)/);nah(sum(E.map(e=>e[1])),1,q);const f=m?s=>{const n=[...s].filter(c=>c===m[2]).length;return m[1]==='genau'?n===1:n>0}:/verschiedene/.test(q)?s=>s[0]!==s[1]:s=>s[0]===s[1];return nah(w(t.e.p),sum(E.filter(e=>f(e[0])).map(e=>e[1])),q)}
    if(/höchstens dreimal|nach dem dritten/.test(q)){const [g,m]=treffer(q),K=[...Array(g).fill(1),...Array(m).fill(0)],spaet=/erst im zweiten oder dritten/.test(q);return nah(w(t.e.p),anteil(folgen(K,3,0),l=>{const i=l.indexOf(1);return spaet?i===1||i===2:i===0||i===1}),q)}
    const K=kugeln(q),m=q.match(/genau eine (\S+)/),F=m&&FARBE[stamm(m[1])];nah(w(t.e.p),anteil(folgen(K,2,0),l=>m?l.filter(x=>x===F).length===1:l[0]===l[1]),q)},
  C05(t){const q=t.q;if(typeof t.e.p==='number')return nah(t.e.p,1-find(q,'Wahrscheinlichkeit \\$#')[0],q);const K=kugeln(q),n=/dreimal/.test(q)?3:2,m=q.match(/mindestens eine (\S+)/),F=m&&FARBE[stamm(m[1])];nah(w(t.e.p),anteil(folgen(K,n,0),l=>m?l.includes(F):new Set(l).size===2),q)},
  C06(t){const q=t.q,m=q.match(/zweimal (Rot|Blau|Grün|Weiß|Schwarz)/),z=q.match(/zuerst (\S+) und dann (Rot|Blau|Grün|Weiß|Schwarz)/),f=m?[m[1],m[1]]:[z[1],z[2]];
    if(t.e.r){const r=+q.match(/Genau (\d+) davon/)[1],F=FARBE[stamm(q.match(/davon sind ([^ ,]+)/)[1])],G=FARBE[stamm(q.match(/anderen sind (\S+?)\./)[1])];for(const n of [r+1,r+4,20]){const K=[...Array(r).fill(F),...Array(n-r).fill(G)],[a,b]=[1,0].map(x=>anteil(folgen(K,2,x),l=>l[0]===f[0]&&l[1]===f[1]));assert.equal(a>b?'mit':'ohne',t.e.mehr,q)}return}
    const K=kugeln(q),[a,b]=[1,0].map(x=>anteil(folgen(K,2,x),l=>l[0]===f[0]&&l[1]===f[1]));nah(w(t.e.m),a,q);nah(w(t.e.o),b,q);assert.equal(a>b?'mit':'ohne',t.e.mehr,q)},
  D01(t){const q=t.q;let [a,b,c,e]=t.e.v,m;assert.deepEqual(t.graph.v,[[a,b],[c,e]]);if(m=q.match(/Von (\d+) .*? haben (\d+) .*?und (\d+) .*?\. (\d+) haben beides/)){assert.deepEqual([a+b+c+e,a+b,a+c,a],m.slice(1).map(Number),q);assert.ok(e>0)}else if(m=q.match(/Von (\d+) .*?\$(\d+)\\,\\%\$.*?\$(\d+)\\,\\%\$.*?\. (\d+) haben keines/)){const [,N,p,r,k]=m.map(Number);assert.deepEqual([a+b+c+e,a+b,a+c,e],[N,N*p/100,N*r/100,k],q)}else assert.deepEqual(t.blatt.v,[[a,b],[c,e]]);assert.ok([a,b,c,e].every(x=>x>0&&x%1===0))},
  D02(t){const V=feld(t),q=t.q;let i,m=q.match(/Berechne \$P\((.*)\)\$/);if(m){const f=zeichen(m[1]);i=BW.findIndex(x=>f(...x))}else i=/weder/.test(q)?3:/, aber kein/.test(q)?(()=>{const A=q.match(/\$A\$ bedeutet „hat (.*?)“/)[1];return q.includes('es '+A+', aber')||q.includes('er '+A+', aber')||q.includes('sie '+A+', aber')?1:2})():0;nah(w(t.e.p),V[i]/sum(V),q)},
  D03(t){const V=feld(t),q=t.q;let f;if(/mindestens eines von beiden nicht/.test(q))f=(a,b)=>!a||!b;else if(/trifft „/.test(q)&&/oder „kein/.test(q))f=(a,b)=>a||!b;else f=(a,b)=>a||b;nah(w(t.e.p),sum(V.filter((_,i)=>f(...BW[i])))/sum(V),q);
    if(t.e.fehler){const [z]=find(q,'beides“ als \\$#');nah(z,(t.e.fehler==='fehlt'?V[1]+V[2]:2*V[0]+V[1]+V[2])/sum(V),q);assert.ok(z<1)}},
  D04(t){const q=t.q;if(/mit \$/.test(q)){const [a,b,c]=find(q,'Wahrscheinlichkeit \\$#\\$.*? mit \\$#\\$.*? mit \\$#\\$');return nah(t.e.p,a+b-c,q)}if(/nicht gleichzeitig/.test(q)){const [a,b]=find(q,'P\\(A\\)=#\\$ und \\$P\\(B\\)=#');return nah(t.e.p,a+b,q)}const m=q.match(/Immer wenn \$(\w)\$/)[1],[k,g]=find(q,`P\\(${m}\\)=#\\$ und \\$P\\(\\w\\)=#`);assert.ok(k<g);nah(w(t.e.p),g,q)},
  D05(t){const q=t.q;if(/^Es gilt/.test(q)){const [a,b,c]=find(q,'P\\(A\\)=#\\$, \\$P\\(B\\)=#\\$ und \\$P\\(A\\\\cup B\\)=#');return nah(t.e.x,a+b-c,q)}if(/^Von/.test(q)){const [N,a,b,k]=zahlen(q);return nah(t.e.x,a+b-(N-k),q)}const [a,b,g]=find(q,'Wahrscheinlichkeit \\$#\\$.*?Wahrscheinlichkeit \\$#\\$.*?beträgt \\$#');nah(t.e.x,(a+b-g)/2,q);assert.ok(t.e.x<Math.min(a,b)&&a+b-t.e.x<=1)},
  E01(t){const q=t.q;if(t.e.n){const l=[...q.matchAll(/Lose bringen (.*?)\./g)].map(m=>/keinen/.test(m[1])?1:zahlen(m[1]).length);assert.equal(l.length,3);assert.equal(sum(l),t.e.n,q);return assert.equal(l.every(x=>x===1),!!t.e.ja,q)}
    if(!t.e.m){const l=[...q.matchAll(/(?:ei) (Rot|Blau|Grün|Weiß|Schwarz) (bekommst|verlierst) du (keinen|\d+)/g)];assert.equal(l.length,3,q);return l.forEach((m,i)=>assert.deepEqual(t.e.w[i],[m[1][0],m[3]==='keinen'?0:(m[2]==='verlierst'?-1:1)*m[3]],q))}
    const n=+q.match(/1 bis (\d+)/)[1];let m,f;if(m=q.match(/von (\d+) entfernt/))f=x=>Math.abs(x-m[1]);else if(m=q.match(/Teilen durch (\d+)/))f=x=>x%m[1];else{m=q.match(/größer als (\d+), .*?sonst bekommst du (\d+)/);f=x=>x>m[1]?x:+m[2]}gleichMenge(new Set(fakt(n).map(f)),t.e.m,q)},
  E02(t){const q=t.q;let P={};const dazu=(x,p)=>P[x]=(P[x]||0)+p;let m;
    if(m=q.match(/Punktzahlen (.*?)\. /)){const l=zahlen(m[1]);assert.equal(l.length,zahlen(q)[0]);l.forEach(x=>dazu(x,1/l.length))}
    else if(/Felder \$a\$/.test(q)){const p=find(q,'Wahrscheinlichkeiten \\$#\\$, \\$#\\$, \\$#\\$ und \\$#'),l=[...q.matchAll(/Für ((?:\$\w\$(?:, | und )?)+) gibt es (?:jeweils )?(keinen|\d+) Punkt/g)];let n=0;l.forEach(m=>[...m[1].matchAll(/\$(\w)\$/g)].forEach(k=>{n++;dazu(m[2]==='keinen'?0:m[2],p['abcd'.indexOf(k[1])])}));assert.equal(n,4,q)}
    else{const n=+q.match(/je (\d+)/)[1],f=/Unterschied/.test(q)?(a,b)=>Math.abs(a-b):/die größere der/.test(q)?Math.max:Math.min;paare(n).forEach(p=>dazu(f(...p),1/n/n))}
    gleichMenge(Object.keys(P),t.e.x,q);t.e.x.forEach((x,i)=>nah(P[x],w(t.e.p[i]),q));assert.deepEqual(t.graph.x,t.e.x);t.graph.p.forEach((p,i)=>nah(typeof p==='string'?+p.replace(',','.'):w(p),w(t.e.p[i])))},
  E03(t){const q=t.q,s=q.match(/Berechne \$P\((.*?)\)\$/)[1].replace(/\\leq ?/g,'<=').replace(/\\geq ?/g,'>='),f=x=>{const m=s.match(/^(?:(-?\d+)(<=?))?X(<=?|>=?|=)(-?\d+)$/);const g=(a,o,b)=>({'<':a<b,'<=':a<=b,'>':a>b,'>=':a>=b,'=':a===b})[o];return (m[1]===undefined||g(+m[1],m[2],x))&&g(x,m[3],+m[4])};
    if(t.blatt)return nah(t.e.p,sum(vt(t).filter(([x])=>f(x)).map(x=>x[1])),q);
    const l=[...q.matchAll(/P\(X\\leq (\d+)\)=(\d\{,\}\d+)/g)].map(m=>[+m[1],wert(m[2])]),zeug=[[l[0][0],l[0][1]],[l[1][0],l[1][1]-l[0][1]],[l[2][0],l[2][1]-l[1][1]],[l[2][0]+1,1-l[2][1]]],zeug2=zeug.map(([x,p],i)=>[i===0?x:i<3?l[i-1][0]+1:x,p]);for(const z of [zeug,zeug2])nah(t.e.p,sum(z.filter(([x])=>f(x)).map(x=>x[1])),q)},
  E04(t){let P;if(t.blatt)P=vt(t);else{const x=zahlen(t.q.match(/Werte (.*?) annehmen/)[1]),k=[...t.q.matchAll(/\)=(\d\{,\}\d+)/g)].map(m=>wert(m[1])).concat(1);P=x.map((v,i)=>[v,k[i]-(k[i-1]||0)])}nah(sum(P.map(p=>p[1])),1);P.forEach(([x,p],i)=>{assert.equal(t.graph.x[i],x);nah(t.graph.p[i],p,t.q);assert.ok(p>0)})},
  F01(t){let P;if(t.blatt)P=vt(t);else{const x=zahlen(t.q.match(/kostet (?:je nach Größe )?(\d+, \d+ oder \d+) Euro/)[1]),[a,b]=find(t.q,'Wahrscheinlichkeit \\$#\\$ .*?Wahrscheinlichkeit \\$#');P=x.map((v,i)=>[v,[a,b-a,1-b][i]])}nah(sum(P.map(p=>p[1])),1);nah(t.e.E,sum(P.map(([x,p])=>x*p)),t.q)},
  F02(t){const q=t.q;if(t.e.w){const [v,E]=find(q,'0 oder # Punkte. .*?beträgt # ');assert.ok(E<v&&E%1===0&&t.e.w.includes(E+' Punkte'));return}if(t.blatt){const P=vt(t),E=sum(P.map(([x,p])=>x*p));nah(t.e.E,E,q);return nah(t.e.o,sum(P.filter(([x])=>x>E).map(x=>x[1])),q)}const [p,v]=find(q,'Wahrscheinlichkeit \\$#\\$ nichts aus und sonst # ');assert.ok(p>.5);nah(t.e.E,v*(1-p),q)},
  F03(t){const q=t.q,s=find(q,'kostet # Euro')[0];let m;if(m=q.match(/zusätzlich (\d+).*insgesamt (\d+)/))return assert.deepEqual(t.e.g,[+m[1],m[2]-s,-s],q);const l=zahlen(q.match(/Ausgezahlt werden (?:entweder )?(.*?) Euro/)[1]),f=/Gebühr/.test(q)?find(q,'davon # Euro')[0]:0;assert.deepEqual(t.e.g,l.map(x=>x-s-(x?f:0)),q)},
  F04(t){const q=t.q,s=find(q,'kostet # Euro')[0];let E,m;if(/Münze/.test(q))E=find(q,'du # Euro')[0]/2;else if(m=q.match(/Von (\d+) .*?zah(?:lt|len) (eines|zwei je) (\d+) Euro aus, (\d+) Lose zahlen je (\d+)/))E=((m[2]==='eines'?1:2)*m[3]+m[4]*m[5])/m[1];else{const [p,a]=find(q,'Wahrscheinlichkeit \\$#\\$ bekommst du # ');E=p*a}nah(t.e.E,E-s,q);assert.equal(t.e.w,Math.abs(E-s)<1e-9?'fair':E>s?'Vorteil für dich':'Vorteil für den Anbieter',q)},
  F05(t){const q=t.q;let m;if(t.e.u!==undefined){const [n,a]=find(q,'Von # .*?eine # Euro');nah(w(t.e.s),100*a/n,q);return assert.ok(t.e.u<100*a/n&&t.e.o>100*a/n&&t.e.o-t.e.u===1)}if(m=q.match(/hat (\d+) .*?(Ein|Zwei|Drei) Feld\S* zah(?:lt|len)(?: je)? (\d+) Euro aus, (\d+) Felder zahlen je (\d+)/))return nah(t.e.s,({Ein:1,Zwei:2,Drei:3}[m[2]]*m[3]+m[4]*m[5])/m[1],q);if(/Los/.test(q)){const [p,a]=find(q,'Wahrscheinlichkeit \\$#\\$. Dann zahlt es # ');return nah(t.e.s,p*a,q)}const [n,a]=find(q,'hat # .*?du # Euro');nah(t.e.s,a/n,q)}
};
/* Jede Verzweigung ergibt 1, und jede Wahrscheinlichkeit passt zu dem, was noch da ist */
function baumOk(t,g){
  const mit=/zurück und mischst/.test(t.q),bis=/höchstens dreimal|nach dem dritten/.test(t.q);let V;
  if(bis){const [a,b]=treffer(t.q);V={};const k=g.k;V[k[0].t]=a;V[k[1].t]=b}else{V={};kugeln(t.q).forEach(f=>V[f[0]]=(V[f[0]]||0)+1)}
  const lauf=(k,v,tief)=>{const N=sum(Object.values(v));nah(sum(k.map(a=>w(a.p))),1,t.q);k.forEach((a,i)=>{nah(w(a.p),v[a.t]/N,t.q);const ende=bis?i===0||tief===3:tief===2;if(a.k)assert.ok(!ende,t.q);else assert.ok(ende,t.q);if(a.k)lauf(a.k,mit?v:{...v,[a.t]:v[a.t]-1},tief+1)})};lauf(g.k,V,1);
}
/* Ketten im Rechenweg: aufeinanderfolgende Zeilen mit = haben denselben Wert */
function ketten(t){
  let letzter=null,n=0;
  for(const z of t.sol)for(const [,roh] of z.matchAll(/\$([^$]+)\$/g)){
    const u=roh.replace(/\\quad \|.*$/,'').replace(/P\(X[^()]*(?:\(X\))?\)/g,'P');if(!/[=<>]/.test(u)||/\\neq|\\[lg]eq/.test(u)){letzter=null;continue}
    const T=u.replace(/([<>])\s*0$/,'').split('=').map(s=>s.trim()),W=T.map(s=>s?wert(s.replace(/^-\\frac/,'-1\\cdot \\frac')):NaN).filter(x=>!Number.isNaN(x));
    const V=W;
    if(z.startsWith('$=')&&letzter!==null)V.forEach(v=>{nah(v,letzter,z);n++});
    V.slice(1).forEach(v=>{nah(v,V[0],z);n++});if(V.length)letzter=V.at(-1);else if(!z.startsWith('$='))letzter=null;
  }
  return n;
}
function pruef(t){
  const alles=t.sol.concat(t.q);for(const z of alles)assert.ok(!/NaN|undefined|null|Infinity|\+-|--|\{,\}\d{5}|(^|\D)1 (Karten|Kugeln|Punkte|Lose|Euros|Felder)\b|  /.test(z.replace(/\\,/g,'')),z);
  assert.ok(!/Ast\b|Äste/.test(t.q)||t.typ==='C01',t.q);assert.match(t.q.split('\n')[0],/[.:?“]$|\$ in Worten\.$/,t.q);
  NACH[t.typ](t);const n=ketten(t);
  for(const g of [t.blatt,t.graph].filter(Boolean)){const s=MTB.svg(g);assert.ok(/^<svg/.test(s)&&!/NaN|undefined|null/.test(s),s);const b=+s.match(/width:([\d.]+)mm/)[1];assert.ok(b<=80,t.typ+' Bild '+b+' mm breit');if(t.typ!=='D01'||!/neu/.test(JSON.stringify(g)))assert.ok(MTB.text(g))}
  return n+1;
}
module.exports=()=>{
  let count=0;
  for(const b of MT.types)for(let d=0;d<3;d++){const V=new Set();for(let s=0;s<250;s++){const t=MT.oneTask(b.id,d,s*131+7);count+=pruef(t);V.add(t.q+JSON.stringify(t.blatt||''))}assert.ok(V.size>=17,`${b.id} Stufe ${d}: nur ${V.size} verschiedene Aufgaben`);assert.ok(!/\$/.test(b.name),b.name)}
  for(let c=0;c<1e6;c+=997){const k=String(c).padStart(6,'0'),s=MT.decode(k);if(!s)continue;assert.equal(MT.encode(s),k);const B=MT.makeSheet(s);B.groups.forEach(g=>g.items.forEach(t=>{count+=pruef(t)}));count++}
  count+=require('../doppelt.js')(MT.types,KASTEN);
  return {name:'Wahrscheinlichkeiten (Klasse 11/12)',count,bad:0};
};
if(require.main===module){const re=new RegExp(process.env.ALLE||'.'),N=+process.env.N||200;for(const b of MT.types.filter(b=>re.test(b.id)))for(let d=0;d<3;d++){let f=0,erst='';for(let s=0;s<N;s++){const t=MT.oneTask(b.id,d,s*131+7);try{pruef(t)}catch(e){if(!f++)erst=String(e.message).slice(0,500)+'\n   AUFGABE '+t.q+'\n   '+(e.stack.match(/wahrscheinlichkeit\.js:\d+/g)||[]).slice(0,3)}}if(f)console.log(b.id,d,f+'/'+N,erst)}
  try{console.log(module.exports())}catch(e){console.log(String(e.stack).slice(0,900))}}
