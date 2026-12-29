/* Liest Aufgabe und Rechenweg nur aus dem gedruckten Text und rechnet selbst nach: jede Zeile mit =, jede Umformung mit Strich, jede Ableitung,
   dazu das Ergebnis aus dem Aufgabentext (numerisch), unabhängig vom Generator. Das Lesen der Formeln liefert test/themen/integrale.js. */
const assert=require('node:assert/strict');
const {wert:lies,formeln,teile,nah,nullst:suche,NAMEN}=require('./integrale.js');
const MT=require('../../src/themen/e-funktion/gen.js'),KASTEN=require('../../src/themen/e-funktion/kasten.js');
global.MTK=require('../../src/shared/koord.js');
const MTB=require('../../src/themen/e-funktion/bilder.js');
["f''","f'''","B''","B'''"].forEach(n=>NAMEN.add(n));

const wert=(t,...r)=>lies(t.replace(/k([xt])(?![a-z])/g,'k\\cdot $1'),...r);
const nullst=(f,a,b)=>suche(f,a,b,700);                                      // Lösungen liegen mindestens 0,1 auseinander
const PROBEN=[.37,1.3,2.1,-.8], STR=/\\quad \|(.+)$/, H=1e-4, abl=g=>x=>(g(x+H)-g(x-H))/2/H;
const roh=s=>s.replace(/\\displaystyle/g,''), nurZahl=t=>!/(?<![a-zA-Z\\])[a-zA-Z](?![a-zA-Z])/.test(t.replace(/\\[a-z]+/g,' ').replace(/(?<![a-zA-Z])e(?![a-z])/g,' ').replace(/[fB]'*(?=\()/g,' '));
const zeilenOhneText=t=>t.sol.map(z=>z.startsWith('$')?formeln(z)[0]:null);
/* alles, was in Worten steht oder eine allgemeine Regel ist */
const REGEL=/\\to|\\in |\\neq|<|>|\\geq|\\pm|\|\d|u\(x\)|u'\(x\)|v'\(x\)|\\ldots|mx\+n|\(\\ln\(x\)\)'|^p=|^\\left|G-\(G-B|=k\\cdot \(G-B|=k\\cdot B\(t\)|=B\(0\)\\cdot e\^\{kt\}|=a\\cdot e\^x$|^m=\\frac\{B|^S_y|^f'\(x\)=f\(x\)$|^f'\(x\)=0$|=mx|^f''+\(x\)=0$|^B'+\(t\)=0$|'\(t\)=0$|^[fB]'+\([xt]\)=0$/;
function pruef(t){
  for(const z of t.sol.concat(t.q.split('\n')))assert.ok(!/NaN|undefined|\bnull\}|Infinity|--|\+-|\+\+|-\+|(^|[^\d{,}])1[xt](?![a-z])|(^|[^\d},.])0[xt](?![a-z])|(^|[^\d},])1e\^|\\cdot -|[(=]\+|\\frac\{-1\}|\{\d+\}\{1\}|Hochzahl|e\^\{[^{}]\}|\+0(?![\d{])/.test(z),z);
  const F={},V={},S={x:[],t:[]};let n=0;
  // Zahlen für k, a, b … aus der Aufgabe oder aus ihrer Zeile im Rechenweg
  for(const u of t.sol.flatMap(formeln)){const m=u.match(/^([a-zCGDk])=(.+)$/);if(m&&!'xtuepqm'.includes(m[1])){const r=teile(m[2].split(/\s*\\approx/)[0]).at(-1);if(nurZahl(r))V[m[1]]=wert(r,0)}}
  if(t.typ==='B01'&&t.e.iv){const [a,b]=t.e.iv;V.a=a===-Infinity?b-1.3:a+1.3}
  if(t.typ==='F04'&&t.e.iv)V.z=(t.e.iv[0]+2*t.e.iv[1])/3;
  if(t.typ==='E03'&&t.e.k){const m=t.q.match(/Nach \$(\d+)\$ \S+ ist der Bestand \$(\d+)/);if(m){V.k=t.e.k[0];V.a=m[2]*Math.exp(-V.k*m[1])}}
  if(t.typ==='F03'&&t.e.k)V.k=t.e.k[0];
  const w=(s,x)=>wert(s,x,{...V,u:Math.exp(x)},F),gleich=(z,l,e=1e-6)=>{for(const v of l)assert.ok(nah(v,l[0],e),z+' → '+l);n++};
  for(const u of formeln(t.q).concat(t.sol.flatMap(formeln))){const m=u.match(/^([fB]'*)\((x|t)\)=([^=]+)$/);if(m&&!F[m[1]]&&!REGEL.test(u)&&(nurZahl(m[3].replace(/(?<![a-z\\])[xt](?![a-z])/g,''))||/kt|kx|k\\cdot/.test(m[3])&&V.k!==undefined))F[m[1]]=x=>w(m[3],x)}
  if(F.f)for(const g of ["f'","f''","f'''"]){const v=F[g.slice(0,-1)];if(v){if(F[g]&&!/^Sind|„/.test(t.q))for(const x of PROBEN)if(isFinite(v(x)))gleich('Ableitung '+g,[abl(v)(x),F[g](x)],1e-4);F[g]??=abl(v)}}
  if(F.B)for(const g of ["B'","B''","B'''"]){const v=F[g.slice(0,-1)];if(F[g])for(const x of PROBEN)gleich('Ableitung '+g,[abl(v)(x),F[g](x)],1e-4);else F[g]=abl(v)}
  const zl=zeilenOhneText(t);
  for(const u of t.sol.flatMap(formeln)){const m=u.replace(STR,'').match(/^([xtu])(?:_\d)?=(.+)$/);if(m&&!REGEL.test(u)){const r=teile(m[2].split('\\approx')[0]).at(-1);if(!/(?<![a-z\\])[xt](?![a-z])/.test(r)&&!/^e\^x$/.test(r))(S[m[1]]||(S.u=S.u||[])).push(w(r,0))}}
  (S.u||[]).forEach(v=>v>0&&S.x.push(Math.log(v)));
  let letzter=null,pq=null;
  t.sol.forEach((z,i)=>formeln(z).forEach((u,k)=>{
    const allein=z.startsWith('$')&&!k,strich=u.match(STR)?.[1],rein=u.replace(STR,'');let m;
    if(m=u.match(/^p=(-?\d+),\\quad q=(-?\d+)$/)){pq=[+m[1],+m[2]];const v=teile(zl[i-1]).find(s=>s!=='0');for(const x of PROBEN){const X=/u/.test(v)?Math.exp(x):x;gleich(z,[w(v,x),X*X+pq[0]*X+pq[1]])}letzter=null;return}
    if(m=u.match(/^(?:[xu]_\{1;2\})?=(-?\d+(?:\{,\}\d+)?)\\pm\\sqrt\{(.+)\}$/)){gleich(z,[w(m[1]),-pq[0]/2]);gleich(z,[w(m[2]),pq[0]**2/4-pq[1]]);return}
    if(m=u.match(/^([uv])\(([xt])\)=(.+),\\(?:quad| )\s?\1'\(\2\)=(.+)$/)){if(/mx/.test(u))return;for(const x of PROBEN)if(isFinite(w(m[3],x)))gleich(z,[abl(y=>w(m[3],y))(x),w(m[4],x)],1e-4);return}
    if(m=u.match(/^\((.+)\)'=(.+)$/)){if(/\\ln\(x\)$/.test(m[1]))return;const T=teile(m[2]);for(const x of PROBEN)gleich(z,[abl(y=>w(m[1],y))(x),...T.map(s=>w(s,x))],1e-4);return}
    if(m=rein.match(/^(.+?)([<>])(.+)$/)){                                                    // Ungleichungen: gleiche Wahrheit nach der Umformung
      if(!allein||!/x/.test(rein)||/f'|\\ln|f\(/.test(rein))return;const wahr=(s,x)=>{const m=s.replace(STR,'').match(/^(.+?)([<>])(.+)$/);const d=w(m[1],x)-w(m[3],x);return m[2]==='>'?d>1e-9:d<-1e-9};
      if(strich)for(let x=-9.75;x<10;x+=.5)assert.equal(wahr(u,x),wahr(zl[i+1],x),z+' → '+zl[i+1]);n++;return}
    if(/^\$[^$]+\$ hat keine Lösung, denn/.test(z)){n++;return}
    if(!u.includes('=')||REGEL.test(rein))return void(allein&&(letzter=null));
    if(!allein&&/^Setze|^Ansatz|^Aus |^Gleich|^Nutze|^Multipl|^Mia|behaupt|^Bei \$|^Prüfe|gilt also nicht|hat keine Lösung, denn|^Beide T|^Die Zahl|^Klammere|gibt es kein|^Es gilt (?:auch )?\$[fB]'/.test(z)&&!/^Es gilt \$\\ln|^Es gilt \$e/.test(z))return;
    const fort=rein[0]==='=';let T=teile(rein).flatMap(s=>s.split('\\approx'));const rund=rein.includes('\\approx');
    if(fort){assert.ok(allein,z);if(letzter===null)return;T=[letzter,...T.slice(1)]}
    if(allein)letzter=T.filter(Boolean).at(rund?-2:-1);
    const V0=T.filter(s=>!nurZahl(s.replace(/(?<![a-zA-Z\\])[xtu](?![a-zA-Z])/g,'')));
    const kopf=T[0].match(/^([a-zA-Z](?:_\d)?|B\(0\)|G-B\(0\)|f\^\{\(\d+\)\}\(x\)|B\(1\)-B\(0\))$/)?.[1];
    if(kopf&&!/^[xtu]/.test(kopf)&&V[kopf]===undefined)T=T.slice(1);                          // neue Größe
    if(/^f\^\{|^t\(x\)$/.test(T[0]))T=T.slice(1);
    if(V0.some(s=>(s.match(/(?<![a-zA-Z\\])[a-zA-Z](?![a-zA-Z])/g)||[]).some(c=>!'xtue'.includes(c)&&V[c]===undefined&&!(c==='f'||c==='B')))||/B\(/.test(rein)&&!F.B||/f'*\(/.test(rein)&&!F.f&&!F["f'"])return;
    if(T.length<2)return;
    if(/^[xtu]_?\d?$/.test(T[0])&&nurZahl(T.slice(1).join('='))){const W=T.slice(1).map(s=>w(s,0));if(rund)assert.ok(Math.abs(W.at(-1)-W.at(-2))<.00501,z);gleich(z,W.slice(0,rund?-1:undefined));return}
    const W=x=>T.map(s=>w(s,x));
    if(rund){const l=W(0);assert.ok(Math.abs(l.at(-1)-l.at(-2))<.00501,z+' → '+l);gleich(z,l.slice(0,-1));return}
    if(PROBEN.every(x=>!W(x).every(isFinite)||W(x).every(v=>nah(v,W(x)[0],1e-6))))n++;
    else{
      const v=/(?<![a-zA-Z\\])t(?![a-z])/.test(rein)?'t':'x',L=S[v];
      assert.ok(!fort&&T.length===2,'Kette falsch: '+z+' → '+W(.37));
      assert.ok(L.some(x=>nah(...W(x),1e-6))||!t.e.x?.length&&/keine Lösung/.test(t.sol.join())||t.typ==='E05'&&!L.length,'Gleichung stimmt für keine Lösung: '+z+' '+L);n++}
    if(strich&&!/ausklammern/.test(strich)){
      const j=zl.findIndex((s,j)=>j>i&&s),[l2,r2]=teile(zl[j].replace(STR,'').split('\\approx')[0]),op=strich.match(/^([+-])(.+)$/),du=strich.match(/^\{:\}\\,(.+)$/),mal=strich.match(/^\\cdot (.+)$/),ln=strich==='\\ln',wz=strich==='\\sqrt{\\ }';
      assert.ok(op||du||mal||ln||wz,z);let geprueft=0;
      for(const x of [...PROBEN,...S.x,...S.t]){
        const A=W(x).map(y=>op?y+(op[1]==='+'?1:-1)*w(op[2],x):du?y/w(du[1],x):mal?y*w(mal[1],x):ln?Math.log(y):Math.sqrt(y)),B=[l2,r2].map(s=>/^[xtu]_\d$/.test(s)?(s[0]==='u'?Math.exp(x):x):w(s,x));
        if(![...A,...B].every(isFinite))continue;if(wz)for(const l of [A,B])l.forEach((v,i)=>l[i]=Math.abs(v));
        assert.ok(nah(A[0],B[0],1e-6)&&nah(A[1],B[1],1e-6)||nah(A[1],B[0],1e-6)&&nah(A[0],B[1],1e-6)||nah(A[0]-A[1],0,1e-7)&&nah(B[0]-B[1],0,1e-7),'Umformung '+z+' → '+zl[j]);geprueft++}
      assert.ok(geprueft,'Umformung nicht geprüft: '+z)}
  }));
  return {n,F};
}

/* ---- Ergebnis aus dem Aufgabentext, je Aufgabentyp ---- */
const fkt=(q,n)=>{for(const u of formeln(q)){const m=u.match(new RegExp('^'+n+'\\((?:x|t)\\)=(.+)$'));if(m)return x=>wert(m[1],x)}throw Error('Funktion '+n+' fehlt')};
const Z=s=>+s.replace('{,}','.').replace('{','').replace('}',''), num=(q,re)=>{const m=q.match(re);assert.ok(m,'nicht gefunden: '+re);return Z(m[1])}, N='(-?\\d+(?:\\{,\\}\\d+)?)';
/* Nullstellen, auch Berührstellen: Stellen mit Vorzeichenwechsel und Stellen, an denen der Betrag auf 0 fällt */
const alleNull=(f,a=-12.013,b=12.017)=>{const L=nullst(f,a,b);const g=abl(f);for(const x of nullst(g,a,b))if(Math.abs(f(x))<1e-9&&!L.some(y=>Math.abs(x-y)<1e-3))L.push(x);return L.sort((p,q)=>p-q)};
const sort=l=>l.map(x=>x[0]).sort((a,b)=>a-b), passtF=(z,f,g,x=PROBEN)=>x.forEach(v=>isFinite(f(v))&&assert.ok(nah(f(v),g(v),1e-4),z+' bei '+v+': '+f(v)+' '+g(v)));
const texF=(p,x=PROBEN)=>x.forEach(v=>isFinite(p[0](v))&&assert.ok(nah(p[0](v),wert(p[1],v),1e-7),'Schreibweise '+p[1]));
const gleichung=t=>{const [l,r]=teile(formeln(t.q).at(-1));return x=>wert(l,x)-wert(r,x)};
/* Wurzeln von e-Gleichungen: durch e^(größter Exponent) teilen ist nicht nötig, das Raster ist fein */
const loes=t=>{const L=alleNull(gleichung(t),-13.013,16.017).filter((x,i,l)=>!i||x-l[i-1]>1e-3);return L};
const istGl=t=>{const L=loes(t),S=sort(t.e.x),g=gleichung(t);S.forEach(x=>assert.ok(Math.abs(g(x))<1e-6*Math.max(1,Math.abs(wert(teile(formeln(t.q).at(-1))[0],x))),'keine Lösung: '+x));const im=S.filter(x=>Math.abs(x)<13);
  assert.ok(L.filter(x=>Math.abs(g(x-.01))>1e-7||Math.abs(g(x+.01))>1e-7).every(x=>im.some(s=>Math.abs(s-x)<2e-3)),'Lösung fehlt: '+L+' / '+S);assert.equal(new Set(S.map(x=>x.toFixed(6))).size,S.length)};
const raten=t=>{const F=fkt(t.q,'B');return [F,abl(F)]};
const ERG={
  A01:(t,d)=>{if(d<2){const f=fkt(t.q,'f');if(t.e.s)return [[abl(f)(t.e.s[0]),wert(t.e.s[1],0)],[num(t.q,/Steigung \$(-?\d+)/),t.e.s[0]]];if(t.e.t)return [t.e.t,[f(0),abl(f)(0)]];const x=wert(t.q.match(/x=(.+?)\$\./)[1],0);return [[t.e.y[0],t.e.y[0]],[f(x),abl(f)(x)]]}
    if(t.e.m){const a=num(t.q,/f\(0\)=(-?\d+)/);return [[t.e.a,t.e.m],[a,a*num(t.q,/ln\((\d+)\)/)]]}
    const [,x,y]=t.q.match(/P\((.+)\|(-?\d+)\)/);return [t.e.a*Math.exp(wert(x,0)),+y]},
  A03:t=>{const [a,b]=formeln(t.q).filter(u=>u!=='x>0'),x=[.4,2.2];texF([typeof t.e.a[0]==='function'?t.e.a[0]:()=>t.e.a[0],typeof t.e.a[0]==='function'?t.sol.join('').match(/\\frac\{x\^\d\}\{\d+\}/)[0]:t.e.a[1]],x);return [[...x.map(v=>typeof t.e.a[0]==='function'?t.e.a[0](v):t.e.a[0]),t.e.b[0]],[...x.map(v=>wert(a,v)),wert(b,0)]]},
  A04:t=>{const f=fkt(t.q,'f'),[a,b]=t.e.iv;for(let x=-15.05;x<15;x+=.1)assert.equal(isFinite(f(x)),x>a&&x<b,'Definitionsbereich bei '+x)},
  A05:t=>{const u=formeln(t.q).at(-1);if(t.e.f){passtF('Term',x=>Math.log(t.e.f(x)),x=>wert(u,x),[10.3,12.7,31]);return}return [Math.log(t.e.v),wert(u,0)]},
  B01:t=>{if(!t.e.iv)return istGl(t);const [l,r]=teile(formeln(t.q).at(-1));for(let a=-15.05;a<15;a+=.7){const g=x=>wert(l,x,{a})-wert(r,x,{a});assert.equal(nullst(g,-14.01,14.02).length,a>t.e.iv[0]&&a<t.e.iv[1]?1:0,'a='+a)}},
  B02:istGl,B03:istGl,B04:istGl,
  B08:t=>{if(t.e.b!==undefined){const X=[...t.q.matchAll(/x_\d=([^$]+)\$/g)].map(m=>wert(m[1],0));return [X.map(x=>Math.exp(2*x)+t.e.b*Math.exp(x)+t.e.c),X.map(()=>0)]}
    if(/^Mit welchem/.test(t.q))assert.ok(t.sol.at(-1).includes(MT.VERF[t.e.v].replace(' e ',' $e$ ')));return istGl(t)},
  C01:t=>{const f=fkt(t.q,'f');passtF('Ableitung',t.e.f[0],abl(f));if(t.e.ja===undefined)texF(t.e.f);else assert.equal(!!t.e.ja,PROBEN.every(x=>nah(abl(f)(x),f(x),1e-5)))},
  C02:t=>{if(t.e.f){passtF('Ableitung',t.e.f[0],abl(fkt(t.q,'f')));texF(t.e.f);return}return [[t.e.a,t.e.a*t.e.k],[num(t.q,/P\(0\|(-?\d+)/),num(t.q,new RegExp('Steigung \\$'+N))]]},
  C03:t=>{const f=fkt(t.q,'f');passtF('Ableitung',t.e.f[0],abl(f));texF(t.e.f);if(t.e.x0!==undefined)return [abl(f)(t.e.x0),0]},
  C04:t=>{passtF('Ableitung',t.e.f[0],abl(fkt(t.q,'f')));texF(t.e.f)},
  C05:t=>{if(t.e.f2&&!t.e.f1){passtF("f''",t.e.f2[0],abl(fkt(t.q,"f'")));return texF(t.e.f2)}const f=fkt(t.q,'f');if(t.e.f1){passtF("f'",t.e.f1[0],abl(f));passtF("f''",t.e.f2[0],abl(t.e.f1[0]));texF(t.e.f1);return texF(t.e.f2)}
    // Taylor: f = P·e^(±x), die n-te Ableitung von (x+b)e^(mx) ist m^n·(x+b+n/m)·e^(mx)
    const m=Math.sign(Math.log(Math.abs(f(40)/f(30)))),n=t.e.n;assert.ok(t.q.includes('$'+n)||t.q.includes(n+'. Ableitung'));passtF('n-te',t.e.fn[0],x=>m**n*(f(x)/Math.exp(m*x)+n*m)*Math.exp(m*x));texF(t.e.fn)},
  C07:t=>{const f=fkt(t.q,'f'),x=t.e.iv?[...Array(60)].map((_,i)=>-15.05+i*.5):[.4,1.3,2.6];if(t.e.iv)x.forEach(v=>assert.equal(isFinite(f(v)),v>t.e.iv[0]&&v<t.e.iv[1]));passtF('Ableitung',abl(f),t.e.f[0],x.filter(v=>isFinite(f(v-H))&&isFinite(f(v+H))));texF(t.e.f,x.filter(v=>isFinite(f(v))))},
  D01:t=>{const f=fkt(t.q,'f'),L=alleNull(f,-7.513,7.517);if(t.e.art)t.e.x.forEach(([x],i)=>assert.equal(f(x-.01)*f(x+.01)<0?'schneidet':'berührt',t.e.art[i]));t.e.x.forEach(([x])=>assert.ok(Math.abs(f(x))<1e-9));assert.ok(L.length===t.e.x.length||L.every(x=>sort(t.e.x).some(y=>Math.abs(x-y)<.02)),L+' / '+sort(t.e.x))},
  D02:t=>{const f=fkt(t.q,'f');[200,-200].forEach((x,i)=>{const g=t.e.g[i],v=f(x);assert.ok(isFinite(g)?Math.abs(v-g)<1e-6:Math.sign(v)===Math.sign(g)&&Math.abs(v)>1e6,'Grenzwert '+x);if(isFinite(g)&&t.e.s)assert.equal(f(x/20)>g?'oben':'unten',t.e.s)});assert.ok(t.e.g.includes(t.e.a));if(t.e.S!==undefined)return [f(t.e.S),t.e.a]},
  D03:(t,d)=>{const f=fkt(t.q,'f'),L=nullst(abl(f),-9.013,9.017).filter(x=>(abl(f)(x-.05))*(abl(f)(x+.05))<0&&Math.abs(abl(f)(x+.05))>1e-7),P=t.e.p.slice().sort((a,b)=>a[0]-b[0]);
    assert.ok(P.length===L.length&&P.every((p,i)=>Math.abs(p[0]-L[i])<1e-3&&nah(p[1][0],f(p[0]))&&nah(p[1][0],wert(p[1][1],0))&&p[2]===(f(p[0])>f(p[0]+.1)?'H':'T')),'Extrempunkte '+L);
    if(d){const s=t.sol.join(' '),teil=w=>(s.match(new RegExp(w+' für (.+?)\\.(?: |$)'))||['',''])[1];for(let x=-8.3;x<8;x+=.55){const da=w=>[...teil(w).matchAll(/([[(])(-?\\infty|-?\d+(?:\{,\}\d+)?);(-?\\infty|-?\d+(?:\{,\}\d+)?)/g)].some(m=>{const v=u=>u==='\\infty'?1/0:u==='-\\infty'?-1/0:Z(u);return x>v(m[2])&&x<v(m[3])});const m=f(x+.001)-f(x);if(Math.abs(m)>1e-9&&!L.some(y=>Math.abs(x-y)<.05))assert.ok(da('steigt')===m>0&&da('fällt')===m<0,'Monotonie bei '+x)}}},
  D05:t=>{const f=fkt(t.q,'f'),h=x=>(f(x+1e-3)-2*f(x)+f(x-1e-3))*1e6,L=nullst(h,-8.013,8.017).filter(x=>h(x-.1)*h(x+.1)<0&&Math.abs(h(x-.1))>1e-3&&Math.abs(h(x+.1))>1e-3),P=t.e.p.slice().sort((a,b)=>a[0]-b[0]);
    P.forEach(p=>assert.ok(h(p[0]-.1)*h(p[0]+.1)<0&&(h(p[0]-.1)>0)===p[2]<0&&nah(p[1][0],f(p[0]))&&nah(p[1][0],wert(p[1][1],0)),'Wendepunkt '+p));assert.ok(L.every(x=>P.some(p=>Math.abs(p[0]-x)<.01)),'Wendepunkte '+L)},
  D07:t=>{const f=fkt(t.q,'f'),g=t.graph.gr[0].f;PROBEN.forEach(x=>assert.ok(nah(f(x),g(x))));for(const [x,y] of t.graph.p)assert.ok(nah(f(x),y))},
  E01:t=>{const [B,r]=raten(t);if(t.e.D!==undefined)return [[t.e.r[0],wert(t.e.r[1],0),t.e.D],[r(0),r(0),B(1)-B(0)]];const T=/B'\(0\)/.test(t.q)?0:num(t.q,/nach \$(\d+)\$/);return [[t.e.r[0],wert(t.e.r[1],0)],[r(T),r(T)]]},
  E02:(t,d)=>{texF(t.e.B);const B=t.e.B[0],r=abl(B),ab=/ab\. (Stelle|Bestimme)/.test(t.q)?-1:1;if(!d)return [[B(0),r(0),r(0)],[num(t.q,/Zu Beginn ist der Bestand \$(\d+)/),t.e.r,B(0)*num(t.q,new RegExp('Änderungsrate \\$'+N))]];
    const T=d===1?0:num(t.q,/Nach \$(\d+)\$/),b=num(t.q,/ist der Bestand \$(\d+)/),R=num(t.q,new RegExp('Rate von \\$'+N))*ab;if(d===2)assert.ok(nah(t.e.B0[0],B(0))&&nah(wert(t.e.B0[1],0),B(0))&&nah(t.e.k,R/b));return [[B(T),r(T),r(T+1)/B(T+1)],[b,R,R/b]]},
  E03:(t,d)=>{const k=t.e.k[0];assert.ok(nah(wert(t.e.k[1],0),k)&&nah(wert(t.e.r[1],0),t.e.r[0]));if(!d){const a=num(t.q,/B\(t\)=(\d+)/),T=num(t.q,/Nach \$(\d+)\$/);return [[Math.exp(k*T),t.e.r[0]],[/verdoppelt/.test(t.q)?2:.5,k*a]]}
    const [,t1,y1,t2,y2]=t.q.match(/Nach \$(\d+)\$ \S+ ist der Bestand \$(\d+)\$, nach \$(\d+)\$ \S+ ist er \$(\d+)/).map(Number);return [[k,t.e.r[0],d===2?t.e.M:0],[Math.log(y2/y1)/(t2-t1),k*y2,d===2?(y2-y1)/(t2-t1):0]]},
  E05:(t,d)=>{const [B,r]=raten(t),T=d===2?num(t.q,new RegExp('\\[0;'+N)):60,g=d?r:x=>-B(x);let m=0;for(let i=0;i<=6000;i++){const x=T*i/6000;if(g(x)<g(m)-1e-12)m=x}assert.ok(Math.abs(t.e.t-m)<=T/3000+1e-6,'Zeitpunkt '+m);return [[t.e.y[0],wert(t.e.y[1],0)],[(d?r:B)(t.e.t),(d?r:B)(t.e.t)]]},
  F01:(t,d)=>{const [B]=raten(t),G=B(1e4);if(!d){assert.equal(t.e.v,G>B(0)?'steigt':'sinkt');return [[t.e.a,t.e.G],[B(0),G]]}if(d===1){const T=num(t.q,new RegExp('nach \\$'+N+'\\$ \\S+ noch'));return [[t.e.a,t.e.G,t.e.x[0],wert(t.e.x[1],0)],[B(0),G,Math.abs(G-B(T)),Math.abs(G-B(T))]]}return [[t.e.b0[0],wert(t.e.b0[1],0),t.e.a,t.e.G],[B(0),B(0),B(num(t.q,/Zeitpunkt \$t=(\d+)/)),G]]},
  F02:(t,d)=>{texF(t.e.B);const B=t.e.B[0],r=abl(B),G=B(1e4),q=t.q;if(d===1){const [,k,g,b]=q.match(new RegExp("B'\\(t\\)="+N+'\\\\cdot \\((\\d+)-B.*B\\(0\\)=(-?\\d+)')).slice(0);return [[G,B(0),r(0),t.e.r,r(2)],[+g,+b,Z(k)*(g-b),r(0),Z(k)*(g-B(2))]]}
    const a=num(q,/Zu Beginn ist der Wert \$(-?\d+)/),g=num(q,/Grenze \$(\d+)/);if(!d)return [[G,B(0),B(3)],[g,a,g-(g-a)*wert(q.match(/Faktor \$(.+?)\$/)[1],3)]];const R=num(q,new RegExp('Rate von \\$'+N))*(/ sinkt der Wert/.test(q)?-1:1);return [[G,B(0),r(0)],[g,a,R]]},
  F03:(t,d)=>{const q=t.q;if(d===1){const G=num(q,/Grenze \$(\d+)/),y0=num(q,/Zu Beginn beträgt der Wert \$(\d+)/),T=num(q,/Nach \$(\d+)\$/),y=num(q,/Nach \$\d+\$ \S+ beträgt der Wert \$(\d+)/);assert.equal(/B\(t\)=\d+-C/.test(q),y0<G);return [[t.e.C,G+(y0-G)*Math.exp(-t.e.k[0]*T),wert(t.e.k[1],0)],[Math.abs(G-y0),y,t.e.k[0]]]}
    if(!d){const [,G,z,A]=q.match(/B\(t\)=(\d+)([+-])(\d+)e/),T=num(q,/Nach \$(\d+)\$/),y=num(q,/beträgt der Wert \$(\d+)/);return [[G-(z==='-'?1:-1)*A*Math.exp(-t.e.k[0]*T),wert(t.e.k[1],0)],[y,t.e.k[0]]]}
    const G=num(q,/Grenze \$(\d+)/),[,t1,y1,t2,y2]=q.match(/Nach \$(\d+)\$ \S+ beträgt der Wert \$(-?\d+)\$, nach \$(\d+)\$ \S+ beträgt er \$(-?\d+)/).map(Number),v=(y2-G)/(y1-G);assert.ok(v>0&&v<1);assert.equal(/B\(t\)=\d+-C/.test(q),y1<G);const k=-Math.log(v)/(t2-t1);return [[t.e.k[0],wert(t.e.k[1],0)],[k,k]]},
  F04:(t,d)=>{const [B]=raten(t),G=B(1e4);if(d===2){assert.ok(nah(Math.min(B(0),G),t.e.iv[0])&&nah(Math.max(B(0),G),t.e.iv[1])&&t.e.up===(G>B(0)));const z=(2*G+B(0))/3;return [B(t.e.t(z)),z]}const T=t.e.t[0];assert.ok(nah(wert(t.e.t[1],0),T));return d?[Math.abs(G-B(T)),num(t.q,/höchstens \$(\d+)/)]:[B(T),num(t.q,/beträgt der Wert \$(-?\d+)/)]}
};
module.exports=function(){
  let count=0;const N=+process.env.N||250,eng={B04:14};
  for(const b of MT.types)assert.ok(!b.name.includes('$'),b.id+': Namen stehen auch dort, wo keine Formeln gesetzt werden');
  for(const b of MT.types)for(let d=0;d<3;d++){
    const seen=new Set();
    for(let i=0;i<N;i++){
      const t=MT.oneTask(b.id,d,i*7919+d);seen.add(t.q+t.sol.join());
      try{
        const {n}=pruef(t),r=ERG[b.id](t,d);assert.ok(n||b.id==='B08'&&!d||t.e.ja===0,'keine Zeile geprüft');count+=n;
        if(r){const [x,y]=r.map(v=>[].concat(v));assert.ok(x.length===y.length&&x.every((v,i)=>nah(v,y[i],1e-5)),'Ergebnis '+x+', nachgerechnet '+y);count++}
        if(t.graph)for(const g of [MTB.svg(t.graph),...(b.id==='D07'?MTB.aufgabe(t):[])]){assert.ok(!/NaN|Infinity|undefined/.test(g),'Bild');const [,w,h]=g.match(/width:([\d.]+)mm;height:([\d.]+)mm/).map(Number);assert.ok(w<=130&&h<=80,'Bild zu groß: '+w+' × '+h);
          const c=g.match(/<svg x="([\d.-]+)" y="([\d.-]+)" width="([\d.]+)" height="([\d.]+)"/).slice(1).map(Number);for(const [,x,y] of g.matchAll(/<circle cx="([\d.-]+)" cy="([\d.-]+)"/g))assert.ok(+x>=c[0]&&+x<=c[0]+c[2]&&+y>=c[1]&&+y<=c[1]+c[3],'Punkt außerhalb des Bildes');
          assert.ok(MTB.text(t.graph).length>10)}
        if(b.id==='D07')assert.ok(+MTB.aufgabe(t)[0].match(/width:([\d.]+)mm/)[1]<=75,'Zeichnung breiter als das Rechenfeld');
      }catch(e){e.message=b.id+' Stufe '+d+' Nr. '+i+'\n'+t.q+'\n'+t.sol.join('\n')+'\n'+e.message;throw e}
      count++;
    }
    assert.ok(seen.size>=Math.min(18,N/10),b.id+' Stufe '+d+': nur '+seen.size+' verschiedene Aufgaben');
  }
  for(const b of MT.types)if(MTB.hat(b.id)){const z=[...MTB.skizze(b.id).matchAll(/<text[^>]*>([^<]*)</g)].map(m=>m[1]);assert.ok(z.every(x=>!/\d/.test(x)),b.id)}
  const da=[...new Set(MT.types.map(t=>t.block))];
  for(let c=0;c<100;c++)assert.equal(!!MT.decode(MT.encode({choice:c,d:0,c:0,seed:0})),c===0||da.includes(c)||MT.types.some(t=>t.choice===c),'Auswahl '+c);
  for(const choice of [0,...da,...MT.types.map(t=>t.choice)])for(let d=0;d<3;d++)for(let c=0;c<4;c++)for(const seed of [0,1,41,500,MT.VAR-1]){
    const s={choice,d,c,seed},code=MT.encode(s);
    assert.match(code,/^\d{6}$/);assert.deepEqual(MT.decode(code),s);
    const sheet=MT.makeSheet(s),seen=new Set();assert.equal(sheet.code,code);
    for(const g of sheet.groups)for(const t of g.items){const b=MT.byId[t.typ];assert.ok(!choice&&b.kern||choice===b.block||choice===b.choice,'Auswahl');assert.equal(t.typ,g.typ);seen.add(t.q+t.sol.join());count++}
    assert.equal(seen.size,MT.CNT[c],'doppelte Aufgabe in '+code);
  }
  count+=require('../doppelt.js')(MT.types,KASTEN);
  return {name:'e-Funktion',count,bad:0};
};
if(process.env.ALLE){for(const b of MT.types.filter(t=>t.id.match(process.env.ALLE)))for(let d=0;d<3;d++)for(let i=0;i<(+process.env.N||60);i++){const t=MT.oneTask(b.id,d,i*7919+d);try{const {n}=pruef(t);const r=ERG[b.id](t,d);if(r){const [x,y]=r.map(v=>[].concat(v));assert.ok(x.length===y.length&&x.every((v,i)=>nah(v,y[i],1e-5)),'Ergebnis '+x+', nachgerechnet '+y)}if(!n&&b.id!=='B08'&&t.e.ja!==0)throw Error('nichts geprüft')}catch(e){console.log(b.id,d,i,t.q.split('\n').pop().slice(0,110),'\n   ',e.message.slice(0,260));break}}}
else if(require.main===module)console.log(module.exports());
