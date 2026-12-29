/* Funktionsuntersuchung, Typen vom 29.12.2026 (A, B, E, F, G, H). Rechnet wie kurven.js nur mit dem gedruckten Text, unabhängig vom Generator.
   h: Werkzeuge aus kurven.js. Aufruf von dort */
const assert=require('node:assert/strict');
module.exports=h=>{
const {js,nah,formeln,polynom,ab,nullstellen,gleichung,zahl}=h;
/* Zeilen einer Rechenkette (= …) bekommen ihre linke Seite zurück */
const ganz=sol=>{let l='';return sol.map(z=>{if(z.startsWith('$=')){assert.ok(l,'Rechenkette ohne Anfang: '+z);return '$'+l+z.slice(1)}const m=z.match(/^\$([^=$<>]+)=/);if(m)l=m[1];else if(!z.startsWith('$'))l='';return z})};
/* TeX mit mehreren Buchstaben ausrechnen */
const cache=new Map(),NAMEN='abcdmnuxy';
function W(t,env){
  let f=cache.get(t);
  if(!f){const e=js(t).replace(/(^|[(*\/+-])-(\d[\d.]*|[a-z])\*\*/g,'$1-1*$2**').replace(/(^|[(*\/+-])-(\(|Math)/g,'$1-1*$2');
    assert.match(e.replace(/Math\.sqrt/g,''),/^[0-9abcdmnuxy().+*\/-]+$/,t+' → '+e);f=Function(...NAMEN,'return '+e);cache.set(t,f)}
  return f(...[...NAMEN].map(n=>env[n]));
}
const ENV=[{m:.6,a:1.7,b:-.6,c:2.3,d:.9,n:-1.4,u:1.2,x:2.1,y:.7},{m:-1.2,a:2.9,b:1.6,c:-1.3,d:-.4,n:.8,u:.3,x:-1.6,y:-2.2}];
const rein=u=>u.replace(/\\quad.*$|\\approx.*$/g,'').replace(/\\text\{I+: \}/,'');
/* Jeder Umformungsstrich: beide Seiten werden so umgeformt, wie es rechts steht. Gilt für beliebige Werte der Buchstaben */
function striche(sol){
  let n=0;
  sol.forEach((z,i)=>{
    const u=formeln(z)[0],s=u&&u.match(/\\quad ?\|(.+)$/)?.[1];if(!s||!z.startsWith('$')||/leq|geq|[<>]/.test(rein(u))||/^p=/.test(u))return;n++;
    const [l,r]=rein(u).split('=');if(sol[i+1]==='Es gibt zwei Möglichkeiten. Die erste:'){for(const j of [i+2,i+5]){const [k,q]=rein(formeln(sol[j])[0]).split('=');for(const e of ENV)assert.ok(nah(W(k,e)**2,W(l,e))&&nah(W(q,e)**2,W(r,e)),z)}return}
    const nach=formeln(sol[i+1]||'')[0];assert.ok(nach,'nach dem Strich fehlt eine Zeile: '+z);const [L,R]=rein(nach).split('=');
    if(/sqrt/.test(s)){const N=sol.slice(i+1).flatMap(formeln).map(rein).filter(v=>/=/.test(v)).slice(0,2),q=[l,r].find(t=>/\^/.test(t)),k=[l,r].find(t=>t!==q);
      if(/_/.test(N[0])){const w=N.map(v=>v.split('=').at(-1)).filter((v,j)=>j<(W(k,ENV[0])===0?1:2));for(const v of w)for(const e of ENV)assert.ok(nah(W(v,e)**2,W(k,e)),'Wurzel '+z+' → '+v)}
      else {const v=N[0].split('='),m=+q.match(/\^\{?(\d)\}?$/)[1];for(const e of ENV){const o=v.find(t=>/[xu]/.test(t)&&nah(Math.abs(W(t,e)**m),Math.abs(W(q,e))));assert.ok(o,'Wurzel '+z+' → '+N[0])}}
      return}
    if(/ausklammern/.test(s)){for(const e of ENV){assert.ok(nah(W(r,e),W(R,e)),z);assert.match(R,/^[xu](\^\{?\d\}?)?\\cdot/)}return}
    const teil=s.startsWith('{:}'),c=s.replace('{:}\\,','').replace(/^\+/,''),op=(v,e)=>teil?v/W(c,e):v+W(c,e);
    for(const e of ENV){const a=op(W(l,e),e),b=op(W(r,e),e),P=W(L.replace(/_\d/g,''),e),Q=W(R.replace(/_\d/g,''),e);assert.ok(nah(a,P)&&nah(b,Q)||nah(a,Q)&&nah(b,P),'Strich '+z+' → '+sol[i+1])}
  });
  return n;
}
/* Funktionen im Rechenweg: jede Formel name(…)=…=… stimmt. F bekommt neue Namen, sobald sie zum ersten Mal mit x definiert sind */
function werte(t,F){
  let n=0;
  for(const z of t.sol){if(/edingung/.test(z))continue;for(const u0 of formeln(z)){
    const u=rein(u0),m=u.match(/^([a-zA-Z]'*)\((.+?)\)=(.+)$/);if(!m||/[abcfn]/.test(m[3].replace(/\\[a-z]+/g,''))||m[2]==='x'&&m[3]==='0')continue;
    const name=m[1],teile=m[3].replace(/(<0|>0|\\neq 0)$/,'').split('='),vgl=m[3].match(/(<0|>0|\\neq 0)$/)?.[1];
    if(/[A-Z]\(x\)-/.test(m[3])||/[fg]\(x\)/.test(m[3]))continue;
    if(m[2]==='x'){const p=polynom(x=>W(teile[0],{x}));
      if(!F[name]){const g=name.replace(/'$/,'');F[name]=name.endsWith("'")&&F[g]?ab(F[g]):p}
      for(const w of teile)for(const x of [-1.3,.4,2.2])assert.ok(nah(F[name](x),W(w,{x})),z+' passt nicht');n++;continue}
    if(!F[name]&&name[0]==='-')continue;if(!F[name])continue;if(m[2]==='-x'){for(const w of teile)for(const x of [-1.3,.4,2.2])assert.ok(nah(F[name](-x),W(w,{x})),z);n++;continue}const x=zahl(m[2]),y=F[name](x);n++;for(const w of teile)assert.ok(nah(y,W(w,{})),z+' soll '+y);
    if(vgl)assert.ok(vgl==='>0'?y>1e-9:vgl==='<0'?y<-1e-9:Math.abs(y)>1e-9,z);
  }}
  return n;
}
const Z=s=>[...s.matchAll(/-?\d+(?:\{,\}\d+)?/g)].map(m=>zahl(m[0])),zf=s=>zahl(s.replace(/\{,\}/g,'.')),q0=(t,n='f')=>formeln(t.q).find(z=>z.startsWith(n+'(x)='))?.slice(n.length+4);
const punkte=s=>[...s.matchAll(/\$([A-Z](?:_\w)?)\((-?[^|$]+)\|([^)$]+)\)\$/g)].map(m=>[m[1],zahl(m[2]),zahl(m[3])]),inter=s=>[...s.matchAll(/([[(])(-?\\infty|-?[\d{},]+);(\\infty|-?[\d{},]+)([\])])/g)].map(m=>[m[1],m[2]==='-\\infty'?-1/0:zf(m[2]),m[3]==='\\infty'?1/0:zf(m[3]),m[4]]);
/* größter Wert auf [a;b] mit feinem Raster und den Nullstellen der Ableitung */
const groesst=(f,a,b)=>{let m=[a,f(a)];for(let i=0;i<=6000;i++){const x=a+(b-a)*i/6000;if(f(x)>m[1]+1e-9)m=[x,f(x)]}return m};
const stimmt=t=>t.sol.some(z=>z==='Die Behauptung stimmt.'),letzte=t=>t.sol.at(-1);
const vielfach=(f,r)=>{let g=f,n=0;while(nah(g(r),0)&&n<9){g=ab(g);n++}return n};
const zwischen=(sol,von,bis)=>{const a=sol.findIndex(z=>von.test(z)),b=sol.findIndex((z,i)=>i>a&&bis.test(z));assert.ok(a>=0,'Abschnitt '+von);return sol.slice(a,b<0?undefined:b)};
const max=(t,f,a,b,x,v)=>{const m=groesst(f,a,b);assert.ok(nah(f(x),v)&&Math.abs(m[1]-v)<1e-4*Math.max(1,v)&&x>=a&&x<=b,'größter Wert '+m+' statt '+[x,v]);};
const F0=t=>({f:polynom(x=>W(q0(t),{x}))}),ablt=F=>{F["f'"]=ab(F.f);F["f''"]=ab(F["f'"]);F["f'''"]=ab(F["f''"]);return F};
const FA=t=>{const u=formeln(t.q).find(z=>z.startsWith('f_a(x)=')).slice(7);return (a,x)=>W(u,{a,x})};
const PA=(f,a)=>polynom(x=>f(a,x)),PROBE=[-5,-2.5,-1,-.3,0,.4,1,3,6];
/* Vorzeichenwechsel eines Polynoms, auch bei irrationalen Stellen */
const stellen=g=>{const l=[];const S=x=>Math.sign(Math.abs(g(x))<1e-9?0:g(x));let v=S(-40.0137),p=-40.0137;for(let x=-40;x<40;x+=.0137){const w=S(x);if(w&&v&&w!==v){let a=p,b=x;for(let i=0;i<60;i++){const m=(a+b)/2;if(S(m)===v)a=m;else b=m}l.push([(a+b)/2,v])}if(w){v=w}p=x}return l};
const P={
  A01(t,d){const c=F0(t).f.c,g=c.findLastIndex(v=>Math.abs(v)>1e-9);
    if(d<2){assert.deepEqual([t.e.g,t.e.l],[g,Math.round(c[g]*1e6)/1e6]);assert.ok(t.sol.join().includes('Der Grad ist also $'+g+'$')&&zahl(letzte(t).match(/Leitkoeffizient ist \$(.+?)\$\.$/)[1])===t.e.l)}
    else {const s=t.q.match(/Grad \$(\d+)\$/)[1];assert.equal(t.e.ok,g===+s);assert.equal(stimmt(t),g===+s)}},
  A02(t,d){const f=F0(t).f,c=f.c,g=c.findLastIndex(v=>Math.abs(v)>1e-9),r=Math.sign(c[g]),l=g%2?-r:r,s=t.sol.join('\n'),I=v=>v>0?'\\infty':'-\\infty';
    assert.ok(s.includes('Für $x\\to\\infty$ gilt $f(x)\\to'+I(r)+'$')&&s.includes('Für $x\\to-\\infty$ gilt $f(x)\\to'+I(l)+'$'),'Verhalten');
    if(d<2)assert.deepEqual(t.e.map(Math.sign),[r,l]);else{const m=t.q.match(/„Für \$x\\to(-?)\\infty\$ gilt \$f\(x\)\\to(-?)\\infty\$/);const ja=(m[1]?l:r)===(m[2]?-1:1);assert.equal(t.e.ok,ja);assert.equal(stimmt(t),ja);assert.equal(Math.sign(f(m[1]?-9.9:9.9)),m[2]?-1:1,'im Ausschnitt sieht es so aus')}},
  A03(t,d){const f=F0(t).f,i=inter(t.q)[0],X=[.7,1.9,3.3],g=X.every(x=>nah(f(x),f(-x))),u=X.every(x=>nah(f(x),-f(-x))),ok=!i||-i[1]===i[2],soll=!ok?2:g?0:u?1:2;assert.equal(t.e,soll);
    assert.ok(t.sol.some(z=>/^Der Graph ist /.test(z)&&(soll===2?/weder/:soll?/Ursprung\.$/:/y-Achse\.$/).test(z)&&(soll===2)===/weder/.test(z)),'Symmetrie')},
  A05(t,d){const F=F0(t),i=inter(t.q)[0],x=nullstellen(F.f).filter(v=>!i||(v>i[1]||v===i[1]&&i[0]==='[')&&(v<i[2]||v===i[2]&&i[3]===']'));assert.deepEqual(t.e.x,x);const p=punkte(t.sol.join('\n')),y=!i||(i[1]<0||i[1]===0&&i[0]==='[')&&(i[2]>0||i[2]===0&&i[3]===']');assert.equal(p.some(q=>q[0]==='S_y'&&q[1]===0&&nah(q[2],F.f(0))),y);if(y)assert.ok(nah(t.e.y,F.f(0)));assert.deepEqual(p.filter(q=>q[0][0]==='N').map(q=>q[1]),x);gleichung(zwischen(t.sol,/^Bedingung/,/gehör|Definitionsb|^Schnittpunkt|Ursprung/),F.f)},
  B01(t,d){const F=F0(t),x=nullstellen(F.f);assert.deepEqual(t.e,x);assert.deepEqual(formeln(letzte(t)).map(zahl),x);if(d===0)gleichung(t.sol,F.f)},
  B02(t,d){const F=F0(t);if(d===2){const r=+t.q.match(/x=(-?\d+)/)[1],n=vielfach(F.f,r),sagt=/berührt/.test(t.q.match(/„(.+)“/)[1]);assert.equal(t.e.n,n);assert.equal(t.e.ok,sagt===(n%2===0));assert.equal(stimmt(t),t.e.ok);return}
    const x=nullstellen(F.f);assert.deepEqual(t.e.map(e=>e[0]).sort((a,b)=>a-b),x);for(const [r,n] of t.e){assert.equal(vielfach(F.f,r),n);const z=t.sol.find(z=>z.includes('$'+r+'$ ist eine '));assert.equal(/berührt/.test(z),n%2===0,z)}},
  B03(t,d){const F=F0(t),m=t.q.match(/f\(x\)(\\leq|\\geq|<|>) ?(-?\d+)/)||t.q.match(/f\(x\)(\\leq|\\geq|<|>)(-?\d+)/),D=inter(t.q)[0],s=letzte(t),I=inter(s),e=[...s.matchAll(/x=(-?\d+)/g)].map(v=>+v[1]),wahr=y=>{const v=y-m[2];return Math.abs(v)<1e-9?/q/.test(m[1]):/leq|</.test(m[1])?v<0:v>0};
    for(let i=-480;i<=480;i++){const x=i/40;if(D&&(x<D[1]||x>D[2]))continue;const drin=I.some(([l,a,b,r])=>(x>a||x===a&&l==='[')&&(x<b||x===b&&r===']'))||e.includes(x);assert.equal(drin,wahr(F.f(x)),'Ungleichung bei '+x)}
    assert.equal(t.e.seg.length,I.length);assert.deepEqual(t.e.ein,e);t.e.seg.forEach((g,j)=>assert.deepEqual([g[0],g[1]],[I[j][1],I[j][2]]))},
  E01(t,d){const u=t.sol.flatMap(formeln).filter(z=>z.startsWith("f'(x)=")&&!/a|n/.test(z.slice(6).replace(/\\[a-z]+/g,''))).at(-1).slice(6),g=polynom(x=>W(u,{x})),s=[...t.q.matchAll(/An der Stelle \$x=(.+?)\$ hat er die Steigung \$(.+?)\$/g)][0],nst=nullstellen(g);
    assert.ok(nah(g(zahl(s[1])),zahl(s[2])),'Steigung');[-1,.5,2].forEach(x=>assert.ok(nah(t.e.reduce((v,c,e)=>v+c*x**e,0),g(x))&&nah(t.graph.gr[0].f(x),g(x))));
    const F=ab(g);if(d<2){const p=punkte(t.q);assert.deepEqual(p.map(q=>q[1]).sort((a,b)=>a-b),nst);for(const q of p)assert.equal(q[0],F(q[1])<0?'H':'T');if(d){const [A,B]=p,I=[...Array(2001)].reduce((v,_,i)=>v+g(A[1]+(B[1]-A[1])*(i+.5)/2001),0)*(B[1]-A[1])/2001;assert.ok(Math.abs(I-(B[2]-A[2]))<1e-3,'Höhenunterschied')}}
    else{const a=+t.q.match(/Stelle \$x=(-?\d+)\$ einen Sattel/)[1],b=+t.q.match(/Stelle \$x=(-?\d+)\$ einen (?:Hoch|Tief)/)[1];assert.equal(vielfach(g,a),2);assert.equal(vielfach(g,b),1);assert.equal(/einen Hochpunkt/.test(t.q),F(b)<0)}},
  E02(t,d){const g=polynom(x=>W(q0(t,"f'"),{x})),[,x,y]=punkte(t.q)[0],f=t.graph.gr[0].f,s=t.sol.join('\n');assert.ok(nah(f(x),y));for(const v of [-2,.3,1.7])assert.ok(Math.abs((f(v+1e-4)-f(v-1e-4))/2e-4-g(v))<1e-4,'Bild passt zu f′');
    const E=stellen(g);assert.equal((s.match(/Dort liegt ein (Hoch|Tief)punkt/g)||[]).length,E.length);for(const [r,v] of E)assert.ok(s.includes('wechselt bei $'+Math.round(r)+'$ von '+(v>0?'plus zu minus. Dort liegt ein Hoch':'minus zu plus. Dort liegt ein Tief')));gleichung(t.sol.slice(0,t.sol.findIndex(z=>/^\$f'\(-?\d/.test(z))),g)},
  E04(t,d){const F=ablt(F0(t)),s=t.sol.join('\n'),E=stellen(F["f'"]),N=t.graph.p.filter(p=>nah(p[1],0));for(const p of t.graph.p)assert.ok(Math.abs(F.f(p[0])-p[1])<1e-6,'Punkt '+p);
    const satz=t.sol.find(z=>/^Der Graph hat (den|die) (Hoch|Tief)/.test(z)),p=punkte(satz);assert.deepEqual(p.map(q=>[Math.round(q[1]*1e6)/1e6+0,q[0]]),E.map(([x,v])=>[Math.round(x*1e6)/1e6+0,v>0?'H':'T']));for(const q of p)assert.ok(nah(F.f(q[1]),q[2]));
    gleichung(zwischen(t.sol,/^Notwendige Bedingung: \$f'\(x/,/^Hinreichende/),F["f'"]);
    const nf=zwischen(t.sol,/^Bedingung: \$f\(x/,/^\$f(\(0\)|'\(x\))=/),X=nf.flatMap(formeln).map(u=>u.match(/^x(?:_\d)?=(.+?)(\\approx (.+))?$/)).filter(Boolean).map(m=>{const v=zahl(m[1].split('=').at(-1));if(m[3])assert.ok(Math.abs(zahl(m[3])-v)<.0051,m[0]);return v}),R=[...stellen(F.f).map(v=>v[0]),...stellen(F["f'"]).map(v=>v[0]).filter(x=>Math.abs(F.f(x))<1e-9)];
    assert.equal(new Set(X.map(x=>x.toFixed(5)*1+0)).size,R.length,'Anzahl der Nullstellen');for(const x of R)assert.ok(X.some(v=>Math.abs(v-x)<2e-3),'Nullstelle '+x);
    if(d===1){const w=stellen(F["f''"]);assert.equal(w.length,1);const q=punkte(letzte(t))[0];assert.ok(Math.abs(q[1]-w[0][0])<1e-6&&nah(F.f(q[1]),q[2]));gleichung(zwischen(t.sol,/^Notwendige Bedingung: \$f''/,/^Hinreichende/),F["f''"])}
    if(d){const r=F.f(99)>0,l=F.f(-99)>0;assert.ok(s.includes('Für $x\\to\\infty$ gilt $f(x)\\to'+(r?'':'-')+'\\infty$')&&s.includes('Für $x\\to-\\infty$ gilt $f(x)\\to'+(l?'':'-')+'\\infty$'))}
    if(d===2){const g=[.7,2.3].every(x=>nah(F.f(x),F.f(-x)));assert.equal(/ist symmetrisch zur y-Achse/.test(s),g)}},
  F01(t,d){const z=Z(t.q.replace(/\$[^$]*\$/g,'')),f=x=>d===2?(z[0]-2*x)*(z[1]-2*x)*x:d?x*(z[0]-2*x):x*(z[0]/2-x),T=d===2?Math.min(z[0],z[1])/2:z[0]/2,u=t.sol.flatMap(formeln).filter(v=>/^[AV]\(x\)=/.test(v)).at(-1).slice(5);
    for(const x of [.5,1.7,3])assert.ok(nah(W(u,{x}),f(x))&&nah(t.e.k.reduce((s,c,e)=>s+c*x**e,0),f(x)),'Zielfunktion');assert.deepEqual(inter(letzte(t)).map(i=>i.slice(1,3)),[[0,T]]);assert.equal(t.e.T,T);assert.ok(nah(f(T),0))},
  F02(t,d){let f,T;if(!d){const c=+t.q.match(/(\d+)-x\$/)[1];f=x=>x*(c-x);T=c}else if(d===1){const L=+t.q.match(/(\d+) m (?:Zaun|Seil)/)[1],n=+t.q.match(/ (\d) Stücke/)[1];assert.equal(n,/zwei Zwischenzäunen|Zwei weitere/.test(t.q)?4:3);f=x=>x*(L-n*x)/2;T=L/n}else{const a=+t.q.match(/(\d+) cm/)[1];f=x=>(a-2*x)**2*x;T=a/2}
    max(t,f,0,T,t.e.x,t.e.v);const z=Z(letzte(t).replace(/[²³]/g,''));assert.equal(z[0],t.e.x);assert.equal(z.at(-1),t.e.v);if(d===1)assert.equal(z[1],t.e.v/t.e.x);gleichung(zwischen(t.sol,/^Bedingung/,/^Andere|^\$[AV]\(|zugleich/),ab(polynom(f)))},
  F03(t,d){let f,T;if(!d){f=polynom(x=>W(q0(t,'G'),{x}));T=inter(t.q)[0][2]}else{const m=t.q.match(/höchstens \$(\d+)-x\$ Euro .* kostet (\d+) Euro und dazu (\d+) Euro/).map(Number);f=polynom(x=>x*(m[1]-x)-m[2]-m[3]*x);T=+(t.q.match(/höchstens (\d+) Stück/)?.[1]??m[1])}
    max(t,f,0,T,t.e.x,t.e.v);assert.ok(t.sol.some(z=>z.startsWith('Bei $'+t.e.x+'$ verkauften')&&z.endsWith('beträgt $'+t.e.v+'$ Euro.')));if(d===2)assert.equal(t.e.x,T);if(d)assert.equal(+letzte(t).match(/\$(\d+)\$/)[1],+t.q.match(/(\d+)-x/)[1]-t.e.x);gleichung(zwischen(t.sol,/^Bedingung/,/^So viele|^Vergleiche|^Der Preis/),ab(f))},
  F05(t,d){const f=polynom(x=>W(q0(t),{x})),g=polynom(x=>W(q0(t,'g'),{x})),[,a,b]=inter(t.q)[0];max(t,x=>Math.abs(f(x)-g(x)),a,b,t.e.x,t.e.v);assert.deepEqual(formeln(letzte(t)).map(v=>zahl(v.replace('x=',''))),[t.e.v,t.e.x]);if(d<2)for(let x=a+.01;x<b;x+=.1)assert.ok(f(x)>g(x),'f liegt oben')},
  F06(t,d){const f=polynom(x=>W(q0(t),{x})),A=d===2?u=>u*f(u)/2:d?u=>2*u*f(u):u=>u*f(u);if(d<2){const e=Math.sqrt(+t.q.match(/sqrt\{(\d+)\}/)[1]);assert.ok(Math.abs(f(e))<1e-4);max(t,A,0,e,t.e.x,t.e.v)}else{const I=inter(t.q);max(t,A,I[0][1],I[0][2],t.e.x,t.e.v);max(t,A,I[1][1],I[1][2],t.e.x2,t.e.v2);assert.ok(Math.abs(f(I[0][2]))<1e-4)}
    const u=letzte(t).match(/u=(.+?)\$ .*beträgt \$(.+?)\$/);assert.deepEqual([zahl(u[1]),zahl(u[2])],d===2?[t.e.x2,t.e.v2]:[t.e.x,t.e.v]);t={...t,sol:t.sol.map(z=>z.replace(/\$([^$]+)\$/g,(m,v)=>'$'+v.replace(/\\text\{[^}]*\}|\\[a-z]+|u/g,w=>w==='u'?'x':w)+'$'))};gleichung(zwischen(t.sol,/^Bedingung/,/^Nur|^Vergleiche/),ab(polynom(A)));werte({sol:t.sol.filter(z=>/^\$A/.test(z)&&!/f\(/.test(z))},{A:polynom(A)})},
  G01(t){const E=[],s=t.q,p=punkte(s),n=(a,x,y)=>E.push(a+x+'|'+y);let m;if(m=s.match(/geht durch \$P\((.+?)\|(.+?)\)\$ und hat dort die Steigung \$(.+?)\$/)){n('f',+m[1],+m[2]);n("f'",+m[1],+m[3])}if(m=s.match(/schneidet die y-Achse bei \$(.+?)\$/))n('f',0,+m[1]);if(m=s.match(/Bei \$x=(.+?)\$ hat \$f\$ eine Nullstelle/))n('f',+m[1],0);if(m=s.match(/Stelle \$x=(.+?)\$ ist die Tangente waagerecht/))n("f'",+m[1],0);
    for(const q of p)if(/^[HTW]$/.test(q[0])){n('f',q[1],q[2]);n("f'",q[1],0);if(q[0]==='W')n("f''",q[1],0)}if(m=s.match(/Bei \$x=(.+?)\$ berührt er/)){n('f',+m[1],0);n("f'",+m[1],0)}if(m=s.match(/Stelle \$x=(.+?)\$ hat er einen Wendepunkt/))n("f''",+m[1],0);if(m=s.match(/Stelle \$x=(.+?)\$ ist die Tangente parallel zur Geraden mit \$y=(.+?)\$/))n("f'",+m[1],W(m[2],{x:1})-W(m[2],{x:0}));
    if(m=s.match(/t\(x\)=(.+?)\$ ist die Wendetangente .* Stelle \$x=(.+?)\$/)){const x=+m[2];n('f',x,W(m[1],{x}));n("f'",x,W(m[1],{x:1})-W(m[1],{x:0}));n("f''",x,0)}
    assert.deepEqual(t.e.map(([a,x,v])=>a+x+'|'+v).sort(),E.sort());for(const [a,x,v] of t.e)assert.ok(t.sol.join('\n').includes('$'+a+'('+x+')='+v+'$'),a)},
  G02(t,d){const g=/y-Achse ist\./.test(t.q)||/zur y-Achse ist/.test(t.q),s=t.sol.join('\n'),p=punkte(t.q);if(d===2){const a=+t.q.match(/Geraden \$x=(-?\d+)\$/)[1],[Q,R]=p;assert.equal(Q[1],a);assert.deepEqual(t.e,{s:a,c:Q[2]});assert.ok(s.includes('Klammer ist dort $'+(R[1]-a)+'$')&&R[2]!==Q[2]);return}
    const n=+t.q.match(/Funktion (\d)\. Grades/)[1],u=t.sol.flatMap(formeln).find(z=>z.startsWith('f(x)=')).slice(5),f=x=>W(u,{a:1,b:1,c:1,d:1,x}),E=[];for(let e=n;e>=0;e-=2)E.push(e);for(const x of [.7,1.3])assert.ok(nah(f(x),E.reduce((v,e)=>v+x**e,0)),'Ansatz');assert.equal(t.e.ger,g);assert.equal(g,n%2===0);assert.equal(t.e.u,E.length-(d?1:0));
    const l=t.sol.slice(-2).map(z=>rein(formeln(z)[0]).split('='));for(const v of ENV){assert.ok(nah(W(l[0][1],v),W(l[1][1],v)),letzte(t));const c=+(t.q.match(/(?:y-Achse bei|Steigung) \$(-?\d+)\$/)?.[1]??NaN),k=E.map((e,i)=>d&&i===E.length-1?c:v['abcd'[i]]);assert.ok(nah(W(l[0][1],v),E.reduce((w,e,i)=>w+k[i]*p[0][1]**e,0)),'Einsetzen');assert.equal(+l[0][0],p[0][2])}},
  G03(t,d){const u=t.sol.flatMap(formeln).filter(z=>z.startsWith('f(x)=')).at(-1).slice(5),F=ablt({f:polynom(x=>W(u,{x}))}),q=t.q;let m;for(const [n,x,y] of punkte(q)){assert.ok(nah(F.f(x),y));if(/[HT]/.test(n)){assert.ok(nah(F["f'"](x),0));assert.ok(n==='H'?F["f''"](x)<0:F["f''"](x)>0)}if(n==='W')assert.ok(nah(F["f''"](x),0)&&F["f'''"](x))}
    if(m=q.match(/y-Achse bei \$(.+?)\$/))assert.ok(nah(F.f(0),+m[1]));if(m=q.match(/Stelle \$x=(.+?)\$ die Steigung \$(.+?)\$/))assert.ok(nah(F["f'"](+m[1]),+m[2]));if(m=q.match(/Ursprung die Steigung \$(.+?)\$/))assert.ok(nah(F["f'"](0),+m[1])&&nah(F.f(0),0));
    const an=formeln(q).concat(t.sol.flatMap(formeln)).find(z=>/^f\(x\)=.*a/.test(z)).slice(5);for(const x of [-1,2])assert.ok(nah(W(an,{a:0,b:0,c:0,d:0,...t.e,x}),F.f(x)),'Werte für a, b, …')},
  G04(t,d){const u=letzte(t).slice(6,-1),f=polynom(x=>W(u,{x})),n=+t.q.match(/(\d)\. Grades/)[1],N=nullstellen(f);assert.equal(f.c.findLastIndex(v=>Math.abs(v)>1e-9),n);assert.equal(N.reduce((s,r)=>s+vielfach(f,r),0),n);for(const [,x,y] of punkte(t.q))assert.ok(nah(f(x),y));let m;if(m=t.q.match(/y-Achse schneidet er bei \$(.+?)\$/))assert.ok(nah(f(0),zahl(m[1])));
    if(!d)assert.deepEqual(formeln(t.q.match(/Nullstellen (.+?)\. Ihr/)[1]).map(Number),N);else if(d===1){const [,a,b]=t.q.match(/berührt die x-Achse bei \$(.+?)\$ und schneidet sie bei \$(.+?)\$/);assert.deepEqual([vielfach(f,+a),vielfach(f,+b)],[2,1])}else assert.deepEqual([vielfach(f,punkte(t.q)[0][1]),vielfach(f,+t.q.match(/außerdem bei \$(.+?)\$/)[1])],[3,2])},
  H01(t,d){const f=FA(t),D=t.sol.flatMap(formeln).find(z=>z.startsWith("f_a'(x)=")).slice(8);for(const a of [-2.3,.7,3.1])for(const x of [-1.2,.8,1.9])assert.ok(Math.abs((f(a,x+1e-4)-f(a,x-1e-4))/2e-4-W(D,{a,x}))<1e-4*(1+Math.abs(W(D,{a,x}))),D);
    const grad=a=>Math.max(0,PA(f,a).c.findLastIndex(v=>Math.abs(v)>1e-6)),s=t.sol.join('\n'),all=grad(.37);if(!d)assert.ok(s.includes('Grad $'+all+'$'));else{assert.ok(s.includes('den Grad $'+all+'$'));for(const m of s.matchAll(/f_\{(-?\d+)\}\(x\)=([^$]+)\$\n([^\n]+)/g)){for(const x of [-1,.5,2])assert.ok(nah(W(m[2],{x}),f(+m[1],x)),m[0]);assert.equal(+m[3].match(/Grad \$(\d)\$/)[1],grad(+m[1]))}assert.equal([...s.matchAll(/f_\{/g)].length,d)}},
  H02(t,d){const f=FA(t),s=t.sol.join('\n'),anz=a=>{const p=PA(f,a),l=stellen(p).map(v=>v[0]);for(const [x] of stellen(ab(p)))if(Math.abs(p(x))<1e-6&&!l.some(v=>Math.abs(v-x)<1e-3))l.push(x);return l};
    if(!d){const x2=t.sol.map(z=>z.match(/^\$x_2=(.+)\$/)).find(Boolean)[1];for(const a of [-3,-1,2]){const l=anz(a).sort((u,v)=>u-v);assert.equal(l.length,2);assert.ok(l.some(x=>Math.abs(x-W(x2,{a}))<1e-4))}assert.equal(anz(0).length,1)}
    else if(d===1){const x3=t.sol.map(z=>z.match(/^\$x_3=(.+)\$/)).find(Boolean)[1];for(const a of [.5,2,5]){const l=anz(a);assert.equal(l.length,3);assert.ok(l.some(x=>Math.abs(x-W(x3,{a}))<1e-4))}for(const a of [0,-1,-4])assert.equal(anz(a).length,1)}
    else{const g=zahl(s.match(/\$a>(.+?)\$: vier/)[1]);assert.deepEqual([g+1,g,0,-g,-g-1].map(a=>anz(a).length),[4,3,2,1,0]);const [w1,w2]=[...s.matchAll(/vier Nullstellen, nämlich \$\\pm(.+?)\$ und \$\\pm(.+?)\$/g)][0].slice(1);const l=anz(g+1);for(const w of [w1,w2])assert.ok(l.some(x=>Math.abs(x-W(w,{a:g+1}))<1e-4))}},
  H03(t,d){extrem(t,FA(t),1,['H','T'])},H04(t,d){extrem(t,FA(t),2,['W'])},
  H05(t,d){const s=t.sol.join('\n'),k=x=>t.e.k.reduce((v,c,e)=>v+c*x**e,0),y=t.sol.filter(z=>/^\$y=/.test(z)).at(-1).slice(3,-1);for(const x of [-1.5,.7,2])assert.ok(nah(W(y,{x}),k(x)),y);
    if(!d){const m=t.q.match(/T_a\((.+?)\|(.+?)\)\$/);for(const a of [-2,.5,3])assert.ok(nah(k(W(m[1],{a})),W(m[2],{a})),'Ortskurve')}else{const f=FA(t);for(const a of [.6,1.5,2.4]){const p=PA(f,a),E=stellen(ab(p));assert.equal(E.length,d===1?1:2);for(const [x] of E)assert.ok(Math.abs(p(x)-k(x))<1e-4,'Ortskurve')}}}
};
/* Extrempunkte (n = 1) oder Wendepunkte (n = 2) einer Schar für viele a mit den genannten Punkten vergleichen */
function extrem(t,f,n,namen){
  const alle=[...t.sol.join('\n').matchAll(/\$([HTW])(?:_\w)?\(([^|$]+)\|([^$]+)\)\$/g)].map(m=>[m[1],m[2],m[3]]);assert.ok(alle.length);
  for(const a of PROBE){
    const p=PA(f,a),D=n>1?ab(ab(p)):ab(p),E=stellen(D).map(([x,v])=>[n>1?'W':v>0?'H':'T',x,p(x)]),wurzel=l=>l.some(q=>/sqrt/.test(q[1]));
    const g=alle.filter(q=>!/sqrt/.test(q[1])||a>0).filter((q,i,l)=>!(a>0&&wurzel(l)&&q===alle.at(-1)&&!/sqrt/.test(q[1])));let gilt=g;
    if(a<=0&&wurzel(alle))gilt=alle.at(-1)[1]==='0'?[alle.at(-1)]:[];
    if(!wurzel(alle)&&a===0&&/Fall \$a=0\$.*keinen Wendepunkt/.test(t.sol.join('\n')))gilt=[];
    const S=l=>l.map(q=>q[0]+(Math.round(q[1]*50)/50+0)+'|'+(Math.round(q[2]*1e2)/1e2+0)).sort();
    assert.deepEqual(S(gilt.map(q=>[q[0],W(q[1],{a}),W(q[2],{a})])),S(E),'für a='+a);
  }
}
/* Jede Gleichung im Text gilt, wenn man für die Buchstaben ihre Werte einsetzt. fn: bekannte Funktionen, env: a, b, … */
function gilt(t,fn,env){
  for(const z of t.sol)for(const u0 of formeln(z)){
    const u=rein(u0);if(!/=/.test(u)||/[<>_]|neq|geq|\\in|^[xu]=/.test(u))continue;
    const teile=u.split('=');for(const x of [-1.4,.6,2.3]){
      if(!/x/.test(u)&&x>0)break;
      const w=teile.map(p=>{const m=p.match(/^([A-Za-z]'*)\((.+)\)$/);return m&&fn[m[1]]?fn[m[1]](W(m[2],{...env,x})):W(p,{...env,x})});
      assert.ok(w.every(v=>nah(v,w[0])),z+' gilt nicht: '+w)}
  }
}
/* Scharen: jede Formel f_a…(…) stimmt für mehrere a, jede Gleichung 0=… hat nur richtige Lösungen. n = welche Ableitung 0 wird */
function schar(t,n){
  const f=FA(t);
  for(const z of t.sol){if(/edingung/.test(z))continue;for(const u0 of formeln(z)){
    const u=rein(u0).replace(/(>0|<0|\\neq 0)$/,''),vgl=rein(u0).match(/(>0|<0)$/)?.[1],m=u.match(/^f_\{?(a|-?\d+)\}?('*)\((.+?)\)=(.+)$/);
    if(m&&m[4]!=='0')for(const a0 of [.6,1.7,3.2])for(const v of ['+','-'])for(const x of [-1.3,2.1]){
      const a=m[1]==='a'?/^(Fall|Für) \$a<0/.test(z)?-a0:a0:+m[1];let p=PA(f,a);for(const _ of m[2])p=ab(p);const pm=s=>s.replace(/\\pm/g,v==='+'?'':'-').replace(/--/g,''),y=p(W(pm(m[3]),{a,x}));
      for(const w of m[4].split('=')){const q=W(pm(w),{a,x});assert.ok(Math.abs(q-y)<1e-4*(1+Math.abs(y)),z+' für a='+a+': '+q+' statt '+y)}
      if(vgl&&!/x/.test(m[4]))assert.ok(vgl==='>0'?y>0:y<0,z);
    }
    if(/^0=.*x/.test(u)&&n!==undefined)for(const a of [.6,2.3]){let D=PA(f,a);for(let i=0;i<n;i++)D=ab(D);
      for(const [x] of stellen(polynom(x=>W(u.slice(2),{a,x}))))assert.ok(Math.abs(D(x))<1e-3,z+' liefert eine falsche Lösung für a='+a)}
  }}
}
/* Beträge in Sätzen: Bedingungen enden mit = 0, der Satz vom Nullprodukt steht richtig da */
function feste(t){for(const z of t.sol){if(/^(Notwendige )?[Bb]edingung/.test(z))assert.match(z,/^(Notwendige )?[Bb]edingung: \$[a-zA-Z_]+'*\([xu]\)=0\$$/);if(/^Hinr/.test(z))assert.match(z,/=0\$ und .*neq 0\$$/);if(/^(Ein|Das) Produkt/.test(z))assert.match(z,/\$0\$, wenn (ein Faktor|die Klammer) \$0\$ ist\.$/)}}
return function(t,d){feste(t);
  for(const z of t.sol.concat(t.q.split('\n')))assert.ok(!/NaN|undefined|null|--|\+-|\+\+|(^|[^\d{,}])1[xa]|(^|[^\d},])0x/.test(z),z);
  assert.ok(!/x_\{?\d,|x_1,|(?<!y-)Achsenabschnitt/.test([t.q,...t.sol].join('\n')),'Schreibweise');
  t={...t,sol:ganz(t.sol)};striche(t.sol);
  const F=q0(t)&&!/[abc]/.test(q0(t).replace(/\\[a-z]+/g,''))?ablt(F0(t)):q0(t,"f'")?{"f'":polynom(x=>W(q0(t,"f'"),{x}))}:{};
  if(!['F06','G01','G02'].includes(t.typ)&&t.typ[0]!=='H')werte(t,F);
  P[t.typ](t,d);
  const T=t.typ;
  if(T==='E01')gilt(t,{"f'":x=>t.e.reduce((v,c,e)=>v+c*x**e,0)},d?{a:t.e.at(-1)}:{m:t.e[1],n:t.e[0]});
  if(T==='G03'){const u=t.sol.flatMap(formeln).filter(z=>z.startsWith('f(x)=')).at(-1).slice(5),G=ablt({f:polynom(x=>W(u,{x}))});gilt(t,G,{a:0,b:0,c:0,d:0,...t.e})}
  if(T==='G04')gilt(t,{f:polynom(x=>W(letzte(t).slice(6,-1),{x}))},{a:t.e.a});
  if(T==='G02'){const n=d<2?+t.q.match(/Funktion (\d)\./)[1]:4,s=d<2?0:t.e.s,E=[],p=punkte(t.q).at(-1),env={b:1.3,c:-.7,d:.4},L='abcd';for(let e=n;e>=0;e-=2)E.push(e);
    const c=d===2?t.e.c:d?+t.q.match(/(?:y-Achse bei|Steigung) \$(-?\d+)\$/)[1]:null;if(c!==null)env[L[E.length-1]]=c;const X=p[1]-s;env.a=(p[2]-E.slice(1).reduce((v,e,i)=>v+env[L[i+1]]*X**e,0))/X**n;
    const f=x=>E.reduce((v,e,i)=>v+env[L[i]]*(x-s)**e,0),D=x=>E.reduce((v,e,i)=>e?v+env[L[i]]*e*(x-s)**(e-1):v,0);gilt(t,{f,"f'":D},env)}
  if(T==='B01'&&d===1){const c=F.f.c,g=u=>(c[0]||0)+(c[2]||0)*u+(c[4]||0)*u*u,us=t.sol.map(z=>z.match(/^\$u_\d=(.+)\$$/)).filter(Boolean).map(m=>zahl(m[1].split('=').at(-1)));assert.equal(us.length,2);for(const u of us)assert.ok(nah(g(u),0),'u='+u);for(const z of t.sol){const u=rein(formeln(z)[0]||'');if(z.startsWith('$0=')&&/[ux]/.test(u))for(const k of us)if(k>=0||!/x/.test(u))assert.ok(nah(W(u.slice(2),{u:k,x:Math.sqrt(k)}),0),z)}
    for(const k of us)assert.ok(t.sol.some(z=>k<0?z.startsWith('$x^2='+k+'$ hat keine'):z.startsWith('$'+k+'=x^2')||z.startsWith('$x^2='+k)||z.startsWith('$0=x^2')||z.startsWith('$'+k+'=x^{2}')),'x² = '+k)}
  if(T==='B02'&&d===1||T==='B03'&&d<2)gleichung(zwischen(t.sol,/^Bedingung/,/^Der Faktor|^\$f\(-?\d/).map(z=>/sqrt\[3\]/.test(z)?z.replace(/\^\{?3\}?\\quad/,'^2\\quad').replace('[3]',''):z),F.f);
  if(T==='B03'&&d===2){const m=t.q.match(/f\(x\)\S+? ?(-?\d+)\$/),G=polynom(x=>F.f(x)-+m[1]);gleichung(zwischen(t.sol,/^Bedingung/,/^\$g\(-?\d/),G);for(const z of t.sol)for(const q of z.matchAll(/\$g\((-?[\d{},]+)\)=(.+?)(<0|>0)?\$/g))for(const w of q[2].split('='))assert.ok(nah(G(zahl(q[1])),W(w,{})),z)}
  if(T==='G01'&&d===2){const g=formeln(t.q).find(z=>z.startsWith('t(x)=')).slice(5);gilt({sol:t.sol.filter(z=>z.startsWith('$t('))},{t:x=>W(g,{x})},{})}
  if(T==='A02')for(const z of t.sol){const m=z.match(/^Der Exponent \$(\d+)\$ ist (un)?gerade\. \$x\^\{(\d+)\}/);if(m){assert.equal(m[1],m[3]);assert.equal(m[1]%2===1,!!m[2]);assert.equal(+m[1],F.f.c.findLastIndex(v=>Math.abs(v)>1e-9))}}
  if(T==='A01'&&d<2)for(const z of t.sol){let m=z.match(/^Die höchste Potenz ist \$x\^?\{?(\d*)\}?\$/);if(m)assert.equal(+(m[1]||1),t.e.g);if(m=z.match(/^Davor steht \$(.+?)\$/))assert.ok(z.endsWith('ist $'+m[1]+'$.'))}
  if(T==='F03'&&d){const m=t.q.match(/\$(\d+)-x\$ Euro .* kostet (\d+) Euro und dazu (\d+) Euro/).map(Number);gilt({sol:t.sol.filter(z=>/^(Einnahmen|Kosten):/.test(z))},{E:x=>x*(m[1]-x),K:x=>m[2]+m[3]*x},{})}
  if(T==='F03'||T==='F02')for(const z of t.sol)for(const q of z.matchAll(/^\$([GAV]'?)\((\d+)\)=(.+?)(>0)?\$/g))for(const w of q[3].split('='))assert.ok(nah(F[q[1]]?.(+q[2])??W(w,{}),W(w,{})),z);
  if(/^H0[234]$/.test(T)||T==='H05'&&d)schar(t,T==='H02'?0:T==='H04'?2:1);
  if(T==='H05'){const y=t.sol.filter(z=>/^\$y=/.test(z)),i=t.sol.findIndex(z=>/^Setze das in|^Diese Gleichung/.test(z)),k=x=>t.e.k.reduce((v,c,e)=>v+c*x**e,0);for(const z of t.sol.slice(i).filter(z=>/^\$y=/.test(z)))for(const x of [-1.2,.8])assert.ok(nah(W(z.slice(3,-1),{x}),k(x)),z);assert.ok(y.length)}
};
};
