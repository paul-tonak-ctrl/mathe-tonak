/* Liest nur den gedruckten Text, berechnet das Dreieck daraus selbst und rechnet jede Zeile der Lösung nach. Dazu die Skizzen: vor der Lösung nur Zahlen aus der Aufgabe. */
const assert=require('node:assert/strict');
global.MTDR=require('../../src/shared/dreieck.js');
const MT=require('../../src/themen/trigonometrie/gen.js'),BILD=require('../../src/themen/trigonometrie/skizzen.js'),{fehler}=require('../shared/dreieck.js');
const D=Math.PI/180,GR={alpha:'A',beta:'B',gamma:'C',delta:'D',varepsilon:'E',varphi:'F',kappa:'K',lambda:'L',mu:'M',rho:'R',sigma:'S',tau:'T',psi:'Y'};
const formeln=s=>[...s.matchAll(/\$([^$]+)\$/g)].map(m=>m[1]),zahl=s=>+s.replace('{,}','.').replace(',','.');
/* TeX → JavaScript. Längen in cm, Winkel im Bogenmaß; Seiten- und Winkelnamen werden in V nachgeschlagen */
function js(t){
  let s=t.replace(/\\quad.*$/,'').replace(/\{,\}/g,'.').replace(/\\,\\text\{(mm|cm|dm|m)\}/g,(m,e)=>'*'+{mm:.1,cm:1,dm:10,m:100}[e]).replace(/\\left|\\right/g,'').replace(/\{:\}/g,'/').replace(/\^\{\\circ\}/g,'*D');
  s=s.replace(/\\([a-z]+)_([12])/g,(m,g,i)=>{assert.ok(GR[g],t);return 'V["w'+GR[g]+i+'"]'}).replace(/\\(sin|cos)\(/g,'Math.$1(').replace(/\^2/g,'**2');
  for(let v;v!==s;){v=s;s=s.replace(/\\sqrt\{([^{}]*)\}/g,'Math.sqrt($1)').replace(/\\[dt]?frac\{([^{}]*)\}\{([^{}]*)\}/g,'(($1)/($2))')}
  s=s.replace(/\\(sin|cos|tan)\^\{-1\}/g,'Math.a$1').replace(/\\(sin|cos|tan) ?(\\[a-z]+|[\d.]+\*D)/g,'Math.$1($2)');
  s=s.replace(/\\cdot/g,'*').replace(/\\([a-z]+)/g,(m,g)=>{assert.ok(GR[g],t);return 'V["w'+GR[g]+'"]'});
  s=s.replace(/(^|[^A-Za-z".\[])([A-Z]{2}|[abc])(?![A-Za-z"])/g,'$1V["$2"]').replace(/(^|[^A-Za-z".\[])([A-Z]{2}|[abc])(?![A-Za-z"])/g,'$1V["$2"]');
  assert.match(s,/^[\d.+*\/()\s\-DVMathsincoa"\[\]A-Zbwqr]+$/,t+' → '+s);return s;
}
const wert=(t,V)=>{const x=Function('V','D','return '+js(t))(V,D);assert.ok(Number.isFinite(x),t+' nicht berechenbar');return x};
/* Prüft a=b≈c …; bei ≈ ist der nächste Wert auf zwei Nachkommastellen gerundet (Winkel: in Grad) */
function stimmt(f,V){
  const teile=f.replace(/\\quad.*$/,'').split(/(=|\\approx)/);if(teile.length<3)return true;
  for(let i=2;i<teile.length;i+=2){
    const a=wert(teile[i-2],V),b=wert(teile[i],V),grad=/\\circ|^\\[a-z]+$/.test(teile[i]+(teile[i-2].includes('^{-1}')?'\\circ':''))&&!/\\(sin|cos|tan) /.test(teile[i]),e=grad?D:1;
    if(teile[i-1]==='='){if(Math.abs(a-b)>1e-9*Math.max(1,Math.abs(a)))return false}
    else{if(Math.abs(a-b)>.00501*e)return false;for(const z of teile[i].match(/\d+(\{,\}\d+)?(?=\\|$)/g)||[])if(!/\{:\}/.test(z))assert.match(z,/^\d+(\{,\}\d\d)?$/,f)}
  }
  return true;
}
const paar=(a,b)=>[a,b].sort().join('');
/* Alle Größen eines rechtwinkligen Dreiecks aus den Winkeln bei x und einer Länge */
function dreieck(n,recht,x,w,name,laenge){
  const V={},y=[...n].find(q=>q!==recht&&q!==x),roh={[paar(x,y)]:1,[paar(recht,y)]:Math.sin(w),[paar(recht,x)]:Math.cos(w)};
  const voll=name&&name.length===1?paar(...[...'ABC'].filter(q=>q!==name.toUpperCase())):name,k=name?laenge/roh[voll]:1;
  for(const p in roh)V[p]=k*roh[p];V['w'+x]=w;V['w'+y]=Math.PI/2-w;V['w'+recht]=Math.PI/2;
  if(n==='ABC')for(const q of 'ABC')V[q.toLowerCase()]=V[paar(...[...'ABC'].filter(z=>z!==q))];
  return V;
}
function lies(q){                                             // Dreieck, rechter Winkel, gegebene Größen
  const n=/Dreieck \$([A-Z]{3})\$/.exec(q)[1],recht=(/rechte Winkel bei \$([A-Z])\$/.exec(q)||[])[1],laengen={},winkel={};
  for(const m of q.matchAll(/\$([abc])=([\d{},]+)\\,\\text\{(mm|cm|dm|m)\}\$/g))laengen[m[1]]=zahl(m[2])*{mm:.1,cm:1,dm:10,m:100}[m[3]];
  for(const m of q.matchAll(/Seite \$([A-Z]{2})\$ ist \$([\d{},]+)\$ cm/g))laengen[m[1]]=zahl(m[2]);
  for(const m of q.matchAll(/\$\\([a-z]+)=(\d+)\^\{\\circ\}\$/g))winkel[GR[m[1]]]=+m[2]*D;
  for(const m of q.matchAll(/Winkel \$\\([a-z]+)\$(?: bei \$([A-Z])\$)? ist \$(\d+)\^\{\\circ\}\$/g)){if(m[2])assert.equal(GR[m[1]],m[2],q);winkel[GR[m[1]]]=+m[3]*D}
  for(const m of q.matchAll(/Außenwinkel bei \$([A-Z])\$ ist \$(\d+)/g))winkel[m[1]]=(180-m[2])*D;
  return {n,recht,laengen,winkel};
}
const rolle=(n,recht,x,s)=>!s.includes(recht)?'Hypotenuse':s.includes(x)?'Ankathete':'Gegenkathete';
const vollName=s=>s.length===1?paar(...[...'ABC'].filter(z=>z!==s.toUpperCase())):s;
const alle=(z,V,t)=>{for(const f of z.flatMap(formeln))assert.ok(stimmt(f,V),t.typ+' falsch: '+f+' in '+t.q)};
/* Rollen in Sätzen wie „a ist die Gegenkathete von α“ */
function rollenSaetze(z,g){
  let k=0;
  for(const s of z)for(const m of s.matchAll(/\$([A-Z]{2}|[abc])\$ (?:ist|liegt dem rechten Winkel gegenüber und ist|beginnt bei \$[A-Z]\$ und ist|berührt \$[A-Z]\$ nicht und ist) die (Hypotenuse|Gegenkathete|Ankathete)(?: von \$\\([a-z]+)\$)?/g)){
    const x=m[3]?GR[m[3]]:[...g.n].find(q=>q!==g.recht);assert.equal(rolle(g.n,g.recht,x,vollName(m[1])),m[2],s);k++}
  return k;
}
/* ---- Beliebige Dreiecke ABC, unabhängig gerechnet über Koordinaten und Kosinussatz ---- */
const andere=x=>[...'ABC'].filter(q=>q!==x);
/* Aus drei Seiten alle Größen */
function ausSeiten(l){
  const V={a:l.a,b:l.b,c:l.c};assert.ok(V.a<V.b+V.c&&V.b<V.a+V.c&&V.c<V.a+V.b,'kein Dreieck '+JSON.stringify(l));
  for(const x of 'ABC'){const [p,q]=andere(x).map(y=>V[y.toLowerCase()]),o=V[x.toLowerCase()];V['w'+x]=Math.acos((p*p+q*q-o*o)/(2*p*q))}
  return V;
}
/* Seite und zwei Winkel */
function ausWinkeln(name,v,w){
  const W={...w},fehlt=[...'ABC'].find(x=>!(x in W));if(fehlt)W[fehlt]=Math.PI-Object.values(w).reduce((x,y)=>x+y);assert.ok(Object.values(W).every(x=>x>0));
  const k=v/Math.sin(W[name.toUpperCase()]);return ausSeiten({a:k*Math.sin(W.A),b:k*Math.sin(W.B),c:k*Math.sin(W.C)});
}
/* Zwei Seiten und ein nicht eingeschlossener Winkel bei x: alle Dreiecke. Ecke y liegt auf dem Strahl von x aus, Abstand t mit t² − 2·t·b·cos w + b² = a² */
function alleDreiecke(laengen,x,w){
  const a=laengen[x.toLowerCase()],y=andere(x).find(q=>q.toLowerCase() in laengen),b=laengen[y.toLowerCase()],z=andere(x).find(q=>q!==y),h=b*Math.sin(w),q=a*a-h*h;
  if(q<-1e-9)return [];const m=b*Math.cos(w),k=q<1e-9?0:Math.sqrt(q);
  return [...new Set([m+k,m-k].map(t=>+t.toFixed(9)))].filter(t=>t>1e-6).map(t=>ausSeiten({[x.toLowerCase()]:a,[y.toLowerCase()]:b,[z.toLowerCase()]:t}));
}
function liesAllg(q){
  const g=lies(q);g.neben={};
  for(const m of q.matchAll(/Nebenwinkel von \$\\([a-z]+)\$ ist \$(\d+)\^/g)){g.neben[GR[m[1]]]=+m[2];g.winkel[GR[m[1]]]=(180-m[2])*D}
  return g;
}
const inGrad=v=>v/D;
/* Winkelsatz am Ende */
function winkelErgebnis(t,V){const m=/Winkel \$\\([a-z]+)\$ ist \$([\d{},]+)\^\{\\circ\}\$ groß\.$/.exec(t.sol.at(-1));assert.ok(m,t.sol.at(-1));assert.ok(Math.abs(zahl(m[2])-inGrad(V['w'+GR[m[1]]]))<.00501,t.q+' → '+m[2]);return GR[m[1]]}
/* Zwei Seiten und der eingeschlossene Winkel bei x */
function ausSWS(l,x,w){const [p,q]=andere(x).map(y=>l[y.toLowerCase()]),v=Math.hypot(p-q*Math.cos(w),q*Math.sin(w));return ausSeiten({...l,[x.toLowerCase()]:v})}
const grossWinkel=V=>[...'ABC'].reduce((p,q)=>V['w'+p]>V['w'+q]?p:q);
const PRUEFE={
  D01(t,d){
    const g=liesAllg(t.q),[x]=Object.keys(g.winkel);assert.equal(Object.keys(g.laengen).length,2);assert.ok(!(x.toLowerCase() in g.laengen));assert.equal(Object.keys(g.neben).length,+(d===2));
    if(d===1)assert.ok(g.winkel[x]>Math.PI/2);const V=ausSWS(g.laengen,x,g.winkel[x]);alle(t.sol,V,t);assert.ok(t.sol.at(-1).includes('Seite $'+x.toLowerCase()+'$'));ergebnis(t,V);
    if(!d)assert.ok(Number.isInteger(+V[x.toLowerCase()].toFixed(9)));
  },
  D02(t,d){
    const g=liesAllg(t.q),V=ausSeiten(g.laengen);alle(t.sol,V,t);const y=winkelErgebnis(t,V);
    if(d===2){assert.equal(y,grossWinkel(V));assert.match(t.q,/text\{mm\}/)}else assert.equal(y,GR[/Gesucht ist \$\\([a-z]+)\$/.exec(t.q)[1]]);
    if(d===1)assert.match(t.sol.at(-2),V['w'+y]>Math.PI/2?/größer.*stumpf/:/kleiner.*spitz/);if(!d)assert.ok([60,120].includes(Math.round(inGrad(V['w'+y])*1e6)/1e6));
  },
  D03(t,d){
    const g=liesAllg(t.q),text=t.sol.join('\n'),art=(V,x)=>{const w=inGrad(V['w'+x]);return Math.abs(w-90)<1e-6?'ein rechter Winkel':w>90?'stumpf':'spitz'};assert.ok(!/\\cos/.test(text),'D03 geht ohne Kosinussatz');
    if(d<2){
      const V=ausSeiten(g.laengen),y=grossWinkel(V),v=formeln(t.sol.find(z=>/^\$[abc]\^2[<>=][abc]\^2\+[abc]\^2\$$/.test(z)))[0],[l,z,r]=v.split(/([<>=])/),x=wert(l,V)-wert(r,V);
      assert.ok(z==='='?Math.abs(x)<1e-9:z==='<'?x<-1e-6:x>1e-6,v);alle(t.sol.filter(q=>!q.includes(v)),V,t);assert.equal(l[0].toUpperCase(),y);
      assert.match(text,z==='='?/gilt nur im rechtwinkligen Dreieck/:z==='>'?/länger. Der Winkel ist also weiter geöffnet/:/kürzer. Der Winkel ist also weniger weit geöffnet/);
      if(!d)assert.equal(GR[/Ihr gegenüber liegt \$\\([a-z]+)\$/.exec(t.q)[1]],y);else assert.ok(!/längste Seite/.test(t.q));
      const e=/^Der Winkel \$\\([a-z]+)\$ ist (.*)\.$/.exec(t.sol.at(-1));assert.equal(GR[e[1]],y);assert.equal(e[2],art(V,y));(PRUEFE.D03.f??=new Set()).add(d+e[2]);return;
    }
    const x=/Wie lang ist \$([abc])\$/.exec(t.q)[1],F=[...t.sol.slice(4).join('\n').matchAll(new RegExp('\\$'+x+'=(\\d+)\\\\,.* (spitz|stumpf)\\.','g'))];
    for(const m of t.q.split('Entscheide')[1].split('\n')[0].matchAll(/=(\d+)/g))assert.ok(F.some(f=>f[1]===m[1]));
    delete g.laengen[x];assert.equal(F.length,2);alle(t.sol.slice(0,4),{...g.laengen,[x]:Math.hypot(...Object.values(g.laengen)),['w'+x.toUpperCase()]:Math.PI/2},t);
    for(const f of F)assert.equal(art(ausSeiten({...g.laengen,[x]:+f[1]}),x.toUpperCase()),f[2]);assert.notEqual(F[0][2],F[1][2]);
  },
  D04(t,d){
    const g=liesAllg(t.q),L=Object.keys(g.laengen),W=Object.keys(g.winkel),text=t.sol.join(' ');
    assert.ok(!/passt|Lösungsweg/.test(t.q));
    if(d===2){
      assert.equal(L.length,0);if(W.length===3)assert.ok(Math.abs(Object.values(g.winkel).reduce((x,y)=>x+y)-Math.PI)<1e-9);
      const y=/um \$([abc])\$ zu/.exec(t.q)[1],m=t.sol.slice(1,4).join(' ').match(new RegExp('\\$'+y+'=(\\d+)','g')).map(z=>+z.match(/\d+/)[0]);assert.equal(m[1],2*m[0]);
      const V=ausWinkeln(y,m[0],W.length===3?{A:g.winkel.A,B:g.winkel.B}:g.winkel);alle(t.sol.slice(4).filter(z=>!/Jetzt/.test(z)),V,t);return;
    }
    const ges=/Gesucht ist \$(\\?[a-z]+)\$/.exec(t.q)[1],name=ges[0]==='\\'?'w'+GR[ges.slice(1)]:ges,bekannt=new Set([...L,...W.map(x=>'w'+x)]),paarda=[...'ABC'].some(x=>bekannt.has(x.toLowerCase())&&bekannt.has('w'+x));
    let V;if(L.length===3)V=ausSeiten(g.laengen);else if(L.length===1)V=ausWinkeln(L[0],g.laengen[L[0]],g.winkel);
    else{const x=W[0];if(x.toLowerCase() in g.laengen){const T=alleDreiecke(g.laengen,x,g.winkel[x]);assert.equal(T.length,1);V=T[0]}else V=ausSWS(g.laengen,x,g.winkel[x])}
    assert.ok(!bekannt.has(name));alle(t.sol,V,t);
    /* Unbekannte in einer Gleichung */
    const offen=f=>[...new Set([...f.replace(/\\(dfrac|sin|cos|cdot|circ)/g,' ').matchAll(/\\([a-z]+)|(?<![a-z\\])([abc])(?![a-z])/g)].map(m=>m[1]?'w'+GR[m[1]]:m[2]))].filter(x=>!bekannt.has(x));
    const eq=t.sol.map(z=>/^\$[^$]+\$$/.test(z)?z.slice(1,-1):0).filter(Boolean);
    if(!d){assert.equal(eq.length,1);assert.deepEqual(offen(eq[0]),[name]);assert.equal(/Der Sinussatz passt/.test(text),paarda);assert.equal(/Der Kosinussatz passt/.test(text),!paarda);assert.equal(/cos/.test(eq[0]),!paarda);return}
    assert.ok(!paarda);const erst=/sofort den (Sinus|Kosinus)satz/.exec(t.q)[1];assert.equal(/cos/.test(eq[0]),erst==='Kosinus');const o=offen(eq[0]);assert.equal(o.length,2);assert.ok(o.includes(name));
    const auch=/auch \$(\\?[a-z]+)\$ unbekannt/.exec(t.sol[1])[1];assert.ok(o.includes(auch));for(const f of eq.slice(1)){const n=offen(f);assert.equal(n.length,1,f);bekannt.add(n[0])}assert.ok(bekannt.has(name));
  },
  D07(t,d){
    const verrat=/[Ss]inussatz|Kosinus|\\cos|\\sin|Winkelsumme/;assert.ok(!verrat.test(t.q),t.q);assert.ok(t.q.startsWith('Berechne die gesuchte Größe.'));
    /* Andere Ecken auf ABC abbilden, das Dreieck berechnen und die Namen zurückübersetzen */
    const g=liesAllg(t.q),n=[...g.n],zu=Object.fromEntries(n.map((x,i)=>[x,'ABC'[i]])),gegen=l=>l.length===1?l.toUpperCase():n.find(x=>!l.includes(x));assert.equal(d===2,g.n!=='ABC');
    const L=Object.fromEntries(Object.entries(g.laengen).map(([k,v])=>[(zu[gegen(k)]).toLowerCase(),v])),W=Object.fromEntries(Object.entries(g.winkel).map(([k,v])=>[zu[k],v])),nl=Object.keys(L).length,nw=Object.keys(W).length;assert.equal(nl+nw,3,t.q);
    let V,fall;
    if(nl===3){V=ausSeiten(L);fall='SSS'}else if(nl===1){V=ausWinkeln(Object.keys(L)[0],Object.values(L)[0],W);fall='W'}
    else{const [x]=Object.keys(W);if(x.toLowerCase() in L){const T=alleDreiecke(L,x,W[x]);assert.equal(T.length,1,'nicht eindeutig: '+t.q);V=T[0];fall='SSW'}else{V=ausSWS(L,x,W[x]);fall='SWS'}}
    const U={};for(const x of n){const name=d===2?paar(...n.filter(y=>y!==x)):x.toLowerCase();U[name]=V[zu[x].toLowerCase()];U['w'+x]=V['w'+zu[x]]}
    /* Der zweite Winkel zum Sinuswert wird ausgeschlossen und ist es zu Recht */
    const zwei=/\\([a-z]+)_2/.exec(t.sol.join(' '));if(zwei){const y=GR[zwei[1]],a=U['w'+y];assert.ok(a<Math.PI/2);U['w'+y+1]=a;U['w'+y+2]=Math.PI-a;assert.ok(Object.values(W)[0]+Math.PI-a>Math.PI);assert.ok(t.sol.some(z=>/Das ist mehr als .* Also gilt nur der erste Wert/.test(z)))}
    alle(t.sol,U,t);
    /* Die Lösung beginnt mit der Entscheidung und ihrem Grund */
    const kos=fall==='SSS'||fall==='SWS',grund={SSS:/^Alle drei Seiten sind bekannt/,SWS:/^Zwei Seiten und der Winkel dazwischen sind bekannt/,SSW:/gegenüber bekannt/,W:/gegenüber bekannt|^Eine Seite und zwei Winkel sind bekannt/}[fall];
    assert.match(t.sol[0],grund);assert.match(t.sol[0],kos?/also (zuerst )?Kosinussatz\.$/:/also (zuerst )?Sinussatz\.$/);assert.equal(/zuerst/.test(t.sol[0]),d===2);assert.equal(t.giv.satz,kos?'kos':'sin');
    const nennt=/^Zur Seite \$([^$]+)\$ ist auch der Winkel \$\\([a-z]+)\$/.exec(t.sol[0]);if(nennt){assert.equal(gegen(nennt[1]),GR[nennt[2]]);assert.ok(nennt[1] in g.laengen&&GR[nennt[2]] in g.winkel)}
    const erste=t.sol.find(z=>/\\sin|\\cos/.test(z));assert.equal(/\\cos/.test(erste),kos);if(d<2)assert.ok(!t.sol.some(z=>(kos?/\\sin/:/\\cos/).test(z)));
    /* Winkelsumme nur, wenn ein Winkel fehlt */
    if(d<2)assert.equal(t.sol.some(z=>/fehlt noch der Winkel/.test(z)),d===1&&fall==='W');
    /* gesucht ist, was am Ende dasteht, und es war nicht gegeben */
    const s=/Gesucht ist die Länge (?:von|der Seite) \$([^$]+)\$/.exec(t.q),e=t.sol.at(-1);
    if(s){assert.ok(!(s[1] in g.laengen));assert.ok(e.includes('Seite $'+s[1]+'$'));ergebnis(t,U);const r=/ist \$([\d{},]+)\$ cm/.exec(e)[1];assert.ok(!Object.values(g.laengen).includes(zahl(r)),'Ergebnis sieht aus wie gegeben')}
    else{const y=GR[/Gesucht ist (?:der Winkel )?\$\\([a-z]+)\$/.exec(t.q)[1]];assert.ok(!(y in g.winkel));assert.equal(winkelErgebnis(t,U),y)}
    if(d===2){assert.equal(!!s,fall==='SSW');assert.ok(['SWS','SSW'].includes(fall));
      /* Weiterrechnen mit gerundeten Werten gibt dasselbe Ergebnis */
      const r2=v=>+(v+1e-9).toFixed(2),r=zahl(/ist \$([\d{},]+)/.exec(e)[1]);
      if(s){const [x]=Object.keys(g.winkel),a=g.laengen[Object.keys(g.laengen).find(l=>gegen(l)===x)],w3=r2(inGrad(U['w'+gegen(s[1])]));assert.equal(r2(a*Math.sin(w3*D)/Math.sin(g.winkel[x])),r)}
      else{const [x]=Object.keys(g.winkel),y=GR[/ist der Winkel \$\\([a-z]+)/.exec(t.q)[1]],nm=q=>paar(...n.filter(z=>z!==q)),c=r2(U[nm(x)]);assert.equal(r2(inGrad(Math.asin(U[nm(y)]*Math.sin(g.winkel[x])/c))),r)}
    }
    (PRUEFE.D07.f??=new Set()).add(d+fall+!!s);
  },
  D05(t,d){
    const g=liesAllg(t.q),gl=/\$([abc])=([abc])=(\d+)/.exec(t.q);if(gl)g.laengen[gl[1]]=g.laengen[gl[2]]=+gl[3];assert.equal(!!gl,!d);const [x]=Object.keys(g.winkel);
    const V=d===1?ausSeiten(g.laengen):ausSWS(g.laengen,x,g.winkel[x]);
    const z=t.sol.filter(q=>!/Alle Längen stehen in cm\.$/.test(q)||/Beginne/.test(q));alle(z,V,t);if(d===1)assert.equal(GR[/Beginne mit \$\\([a-z]+)/.exec(t.sol[0])[1]],grossWinkel(V));
    // Am Ende stehen genau alle Größen, die in der Aufgabe fehlen
    const da=formeln(t.sol.at(-1)).map(q=>q.split(/=|\\approx/)[0].trim()).map(q=>q[0]==='\\'?'w'+GR[q.slice(1)]:q).sort(),soll=['a','b','c','wA','wB','wC'].filter(q=>!(q in g.laengen)&&!(q[0]==='w'&&q[1] in g.winkel&&d<2)).sort();assert.deepEqual(da,soll,t.q);
    const w=formeln(t.sol.at(-1)).filter(q=>/circ/.test(q)).map(q=>zahl(/([\d{},]+)\^/.exec(q)[1])).concat(d<2&&x?inGrad(g.winkel[x]):[]);assert.ok(Math.abs(w.reduce((p,q)=>p+q)-180)<1e-9,'Winkelsumme '+t.q);
  },
  C01(t,d){
    const W1={a:7,b:8,c:9},W2={a:6,b:11,c:8},ende=formeln(t.sol.at(-1))[0],n=lies(t.q).n;
    if(d===1){                                                // eigene Namen für zwei Seiten und zwei Winkel
      const sn=[...t.q.matchAll(/\$([A-Z]{2})=([a-z])\$/g)].map(m=>[m[1],m[2]]),wn=[...t.q.matchAll(/Winkel bei \$([A-Z])\$ heißt \$\\([a-z]+)\$/g)].map(m=>[m[1],m[2]]);assert.equal(sn.length+wn.length,4);
      for(const l of [W1,W2]){
        const V0=ausSeiten(l),V={},ecke=Object.fromEntries([...n].map((q,i)=>[q,'ABC'[i]]));
        for(const [p,x] of sn)V[x]=V0[ecke[[...n].find(q=>!p.includes(q))].toLowerCase()];for(const [q,x] of wn)V['w'+GR[x]]=V0['w'+ecke[q]];
        const [p,q]=ende.replace(/(?<![a-z\\])[a-z](?![a-z])/g,x=>x in V?String(V[x]):x).split('=').map(u=>wert(u,V));assert.ok(Math.abs(p-q)<1e-9,t.q+ende);
        assert.deepEqual([...new Set(ende.replace(/\\(dfrac|sin|circ)/g,'').match(/\\[a-z]+|(?<![a-z\\])[a-z](?![a-z])/g))].sort(),[...sn.map(m=>m[1]),...wn.map(m=>'\\'+m[1])].sort());
        for(const [,x,g] of t.sol[0].matchAll(/\$([a-z])\$ liegt.*von \$\\([a-z]+)\$/g))assert.ok(Math.abs(V[x]/Math.sin(V['w'+GR[g]])-V0.a/Math.sin(V0.wA))<1e-9);
      }
      return;
    }
    const neben=/\$\\([a-z]+)\$ der Nebenwinkel von \$\\([a-z]+)\$/.exec(t.q);assert.equal(!!neben,d===2);
    for(const l of [W1,W2]){const V=ausSeiten(l);if(neben)V['w'+GR[neben[1]]]=Math.PI-V['w'+GR[neben[2]]];alle(t.sol,V,t);
      if(!d){const lueck=/gilt: \$([^$]+)\$/.exec(t.q)[1];assert.ok(/\?/.test(lueck)&&!/\?/.test(ende));assert.ok(ende.startsWith(lueck.split('=')[0]))}}
    if(neben){const nur=[...t.q.split('sollen nur')[1].matchAll(/\$([^$]+)\$/g)].map(m=>m[1]);assert.deepEqual([...new Set(ende.replace(/\\dfrac|\\sin/g,'').match(/\\[a-z]+|[abc]/g))].sort(),nur.sort())}
  },
  C02(t,d){
    const g=liesAllg(t.q),[l]=Object.keys(g.laengen);assert.equal(Object.keys(g.laengen).length,1);assert.equal(Object.keys(g.winkel).length,2);assert.equal(Object.keys(g.neben).length,+(d===2));
    const V=ausWinkeln(l,g.laengen[l],g.winkel);alle(t.sol,V,t);const z=/Länge von \$([abc])\$/.exec(t.q)[1];assert.notEqual(z,l);assert.ok(t.sol.at(-1).includes('Seite $'+z+'$'));ergebnis(t,V);
    assert.equal(z.toUpperCase() in g.winkel,d!==1);
  },
  C03(t,d){
    const g=liesAllg(t.q),[x]=Object.keys(g.winkel),T=alleDreiecke(g.laengen,x,g.winkel[x]),y=GR[/Gesucht ist \$\\([a-z]+)\$/.exec(t.q)[1]],stumpf=/ist stumpf/.test(t.q);
    assert.equal(d===1,g.winkel[x]>Math.PI/2);assert.equal(d===1,/Begründe, warum nur ein Winkel passt/.test(t.q));
    if(d===1){
      // Beide Gründe stimmen: Winkelsumme und Vergleich der Seiten (Paul, 25.12.2026)
      const m=t.sol.join('\n').match(/: \$([abc])\$ ist kürzer als \$([abc])\$, also muss \$\\([a-z]+)\$ kleiner als \$\\([a-z]+)\$ sein\. Das gilt nur für \$\\([a-z]+)_1\$\./);
      assert.ok(m&&g.laengen[m[1]]<g.laengen[m[2]]);assert.equal(GR[m[3]],m[1].toUpperCase());assert.equal(GR[m[4]],m[2].toUpperCase());assert.equal(m[5],m[3]);assert.equal(m[2].toUpperCase(),x);
      assert.ok(/Begründung: Alle drei Winkel/.test(t.sol.join()));
    }assert.equal(d===2,stumpf);const da=T.filter(V=>!stumpf||V['w'+y]>Math.PI/2);assert.equal(da.length,1,t.q);
    const V=da[0],s=Math.asin(Math.sin(V['w'+y]));V['w'+y+1]=s;V['w'+y+2]=Math.PI-s;alle(t.sol,V,t);assert.equal(winkelErgebnis(t,V),y);
  },
  C04(t,d){
    const g=liesAllg(t.q),[x]=Object.keys(g.winkel),anzahl=s=>/kein Dreieck/.test(s)?0:/genau ein Dreieck/.test(s)?1:/zwei Dreiecke/.test(s)?2:-1;
    if(d<2){
      const T=alleDreiecke(g.laengen,x,g.winkel[x]);assert.equal(anzahl(t.sol.at(-1)),T.length,t.q);assert.deepEqual(t.giv.anz,[T.length]);if(!d)assert.ok(T.length<2);
      const y=andere(x).find(q=>q.toLowerCase() in g.laengen),V={...g.laengen,['w'+x]:g.winkel[x]},sw=g.laengen[y.toLowerCase()]*Math.sin(g.winkel[x])/g.laengen[x.toLowerCase()];
      if(d)assert.equal(GR[/Winkel \$\\([a-z]+)\$\. Wie/.exec(t.q)[1]],y);
      if(!T.length){assert.ok(sw>1.05);for(const f of t.sol.flatMap(formeln).slice(2,3))assert.ok(Math.abs(wert(f.split('\\approx')[0].split('=')[1],V)-sw)<1e-9&&Math.abs(zahl(f.split(/\\approx |=/).at(-1))-sw)<.00501);assert.match(t.sol.join(),/nie größer als \$1\$.*zu kurz/);return}
      V['w'+y]=T[0]['w'+y];V['w'+y+1]=Math.asin(sw);V['w'+y+2]=Math.PI-Math.asin(sw);alle(t.sol,V,t);
      if(T.length===2){const z=T.map(q=>q['w'+y]).sort((p,q)=>p-q);assert.ok(Math.abs(z[0]-V['w'+y+1])<1e-6&&Math.abs(z[1]-V['w'+y+2])<1e-6);}
      // Zusatz mit Erklärung (Paul, 26.12.2026): warum zwei Winkel, wann der zweite nicht geht
      const text=t.sol.join('\n');assert.match(text,/Taschenrechner zeigt nur den spitzen Winkel.*\n\$\\sin (\\[a-z]+)=\\sin\(180\^\{\\circ\}-\1\)\$/);assert.match(text,/ergeben zusammen \$180/);assert.match(text,T.length===2?/Beide Summen sind kleiner.*\nBeide Winkel sind möglich/:/zweite Summe ist schon größer.*_2\$ passt also in kein Dreieck/);
      return;
    }
    const a=x.toLowerCase(),faelle=[.../Fälle (.*?)\. Bestimme/.exec(t.q)[1].matchAll(/\$([abc])=([\d{},]+)/g)].map(m=>{assert.equal(m[1],a);return zahl(m[2])});assert.equal(faelle.length,2);
    delete g.laengen[a];const b=Object.keys(g.laengen)[0],y=b.toUpperCase(),teil=t.sol.join('\n').split(/\nFall /).slice(1);assert.equal(teil.length,2);
    teil.forEach((z,i)=>{
      const T=alleDreiecke({[b]:g.laengen[b],[a]:faelle[i]},x,g.winkel[x]),q=g.laengen[b]*Math.sin(g.winkel[x])/faelle[i];assert.equal(anzahl(z),T.length,t.q);assert.equal(t.giv.anz[i],T.length);assert.ok(z.startsWith('$'+a+'='+faelle[i]));
      const f=formeln(z.split('\n')[1])[0];assert.ok(Math.abs(wert(f.split('=')[1],{})-q)<1e-9&&Math.abs(zahl(f.split('=')[2])-q)<1e-9);
      if(T.length){const m=new RegExp('\\\\'+Object.keys(GR).find(k=>GR[k]===y)+'=(\\d+)\\^').exec(z.split('\n').at(-1));assert.ok(Math.abs(m[1]-inGrad(T[0]['w'+y]))<1e-4,z)}
    });
  },
  A01(t,d){
    const {n,recht}=lies(t.q);
    if(d<2){
      const x=/vom Winkel (?:bei \$([A-Z])\$|\$\\([a-z]+)\$)/.exec(t.q),e=x[1]||GR[x[2]];assert.notEqual(e,recht);
      for(const r of ['Hypotenuse','Gegenkathete','Ankathete']){const s=new RegExp(r+': \\$([A-Z]{2})\\$').exec(t.sol.join('\n'))[1];assert.equal(rolle(n,recht,e,s),r,t.q)}
    }else{
      const s=/„\$([A-Z]{2})\$ ist immer die (\w+)\./.exec(t.q),z=t.sol.join('\n');let k=0;
      for(const m of z.matchAll(/Winkel bei \$([A-Z])\$: .*\nFür ihn ist \$([A-Z]{2})\$ die (\w+)\./g)){k++;assert.equal(m[2],s[1]);assert.equal(rolle(n,recht,m[1],s[1]),m[3])}assert.equal(k,2);
      assert.equal(rolle(n,recht,/nur für den Winkel bei \$([A-Z])\$/.exec(z)[1],s[1]),s[2]);assert.ok(!/nur die Hypotenuse \$([A-Z]{2})\$/.exec(z)[1].includes(recht));
    }
  },
  A02(t,d){
    const {n,recht}=lies(t.q),x=[...n].find(q=>q!==recht),V=dreieck(n,recht,x,34.7*D),W=dreieck(n,recht,x,17.3*D),immer=f=>stimmt(f,V)&&stimmt(f,W);
    for(const f of t.sol.flatMap(formeln))assert.ok(immer(f),f);rollenSaetze(t.sol,{n,recht});
    const erg=formeln(t.sol.at(-1));
    if(d===2){const m=/^\$([A-Z]{2})\$ ist die (\w+) von \$\\([a-z]+)\$ und die (\w+) von \$\\([a-z]+)\$/.exec(t.sol[1]);assert.equal(rolle(n,recht,GR[m[3]],m[1]),m[2]);assert.equal(rolle(n,recht,GR[m[5]],m[1]),m[4])}
    if(d===0)assert.ok(erg[0].startsWith(/Schreibe \$([^$]+)\$/.exec(t.q)[1]+'='));
    else if(d===1){const s=/sollen nur \$(\\[a-z]+)\$, \$([A-Z]{2})\$ und \$([A-Z]{2})\$/.exec(t.q);assert.deepEqual([...new Set(erg[0].match(/[A-Z]{2}/g))].sort(),[s[2],s[3]].sort());assert.ok(erg[0].includes(s[1]))}
    else{const ziel=/immer gleich \$([^$]+)\$/.exec(t.q)[1],l=formeln(t.q.split('\n')[1]);assert.equal(l.length,3);assert.deepEqual(l.filter(f=>immer(f+'='+ziel)).sort(),erg.sort());assert.equal(erg.length,2)}
  },
  A03(t,d){
    const g0=/\\alpha=(\d+)/.exec(t.q);alle(t.sol,g0?{wA:g0[1]*D}:{},t);const L=formeln(t.q).filter(f=>/^[\d{},]+$/.test(f)).map(zahl),[a,b]=formeln(t.sol.join('\n')).filter(f=>f.includes('dfrac')).map(f=>f.split(/=|\\approx/).at(-1));
    if(d<2){
      const [,z,n]=/ist die (\w+) \$[\d{},]+\$ cm und die (\w+)/.exec(t.q),w=z==='Ankathete'?Math.acos(L[0]/L[1]):n==='Ankathete'?Math.atan(L[0]/L[1]):Math.asin(L[0]/L[1]);assert.equal(a,b,t.q);assert.ok(w>0);
      if(d){const g=+/\\alpha=(\d+)/.exec(t.q)[1]*D,q=z==='Ankathete'?Math.cos(g):n==='Ankathete'?Math.tan(g):Math.sin(g);assert.ok(Math.abs(L[0]-q*L[1])<.00501&&Math.abs(L[2]-q*L[3])<.00501);assert.equal(zahl(a),+(q+1e-12).toFixed(2))}
      else{assert.ok(Math.abs(L[0]/L[1]-L[2]/L[3])<1e-12);const f=/ (\$\\(sin|cos|tan) \\alpha\$)\.$/.exec(t.sol.at(-1))[2];assert.equal(f,n==='Ankathete'?'tan':z==='Ankathete'?'cos':'sin')}
    }else{
      const [,z,n]=/(?:die|Verhältnis) (Gegenkathete|Ankathete) (?:und die|zu) (Hypotenuse)/.exec(t.q);assert.ok(t.sol[0].includes(z)&&t.sol[0].includes(n));
      assert.notEqual(a,b);const [k,h,u,v]=[...t.sol[0].matchAll(/\$(\d+)\$/g)].map(m=>+m[1]);
      if(/um je/.test(t.q)){const e=+/um je \$(\d+)/.exec(t.q)[1];assert.deepEqual([u,v],[k+e,h+e]);assert.ok(k<h&&u<v)}else{assert.ok(/verdopple/.test(t.q)&&u===2*h&&k<h)}
    }
  },
  A06(t,d){
    const g=lies(t.q.split('\n(1)')[0]),zeilen=t.q.split('\n').filter(z=>/^\(\d\)/.test(z)).map(z=>formeln(z)[0]);rollenSaetze(t.sol,g);
    if(!d){
      const [l]=Object.keys(g.laengen).filter(x=>x!=='c'),x=GR[/\\(alpha|beta)=/.exec(zeilen[0])[1]],p=g.laengen[l]/g.laengen.c;assert.ok(p<1);
      const w=rolle(g.n,g.recht,x,vollName(l))==='Gegenkathete'?Math.asin(p):Math.acos(p),V=dreieck(g.n,g.recht,x,w,l,g.laengen[l]);
      assert.ok(!stimmt(zeilen[0],V)&&wert(zeilen[0].split('=')[1],V)>1);alle(t.sol,V,t);assert.match(t.sol[0],/Zeile \(1\) ist falsch/);return;
    }
    if(d===2){                                                // echte Rechnung: genau eine Zeile bringt den Fehler, danach geht es folgerichtig weiter
      assert.ok(!/RAD|DEG/.test(t.q+t.sol.join()));const L=Object.entries(g.laengen),ges=/berechnet \$\\?([a-z]+)\$:/.exec(t.q)[1],y=Object.keys(g.winkel)[0]||GR[ges],r=Object.fromEntries(L.map(([n,l])=>[rolle(g.n,g.recht,y,vollName(n)),l]));
      const V=dreieck(g.n,g.recht,y,g.winkel[y]??(r.Hypotenuse?r.Gegenkathete?Math.asin(r.Gegenkathete/r.Hypotenuse):Math.acos(r.Ankathete/r.Hypotenuse):Math.atan(r.Gegenkathete/r.Ankathete)),L[0][0],L[0][1]);
      const erste=zeilen.findIndex(z=>!stimmt(z,V))+1,sagt=/Schon Zeile \((\d)\) ist falsch|erste Fehler steht in Zeile \((\d)\)/.exec(t.sol[0]);assert.equal(+(sagt[1]||sagt[2]),erste,t.q);alle(t.sol,V,t);
      if(L.length===2){assert.equal(winkelErgebnis(t,V),y);assert.equal(erste,3);assert.equal(zahl(/([\d{},]+)\^/.exec(zeilen[2])[1]),zahl(/[\d{},]+$/.exec(zeilen[1])[0]))}
      else{ergebnis(t,V);assert.ok(stimmt(zeilen.at(-1).replace(/^[abc]/,zeilen.at(-2).split('=')[1]),V));
        if(erste===1){const [p,q]=zeilen[0].split('='),k=wert(p,V)/wert(q.replace(new RegExp('(?<![a-z])'+ges+'(?![a-z])'),'1'),V),x=/^.dfrac\{[abc]\}/.test(q)?k:1/k;for(const z of zeilen.slice(1))assert.ok(stimmt(z,{...V,[ges]:x}),z)}else assert.equal(erste,3)}
      (PRUEFE.A06.f??=new Set()).add(L.length+''+erste);return;
    }
    const x=Object.keys(g.winkel)[0],[l]=Object.keys(g.laengen),V=dreieck(g.n,g.recht,x,g.winkel[x],l,g.laengen[l]);alle(t.sol,V,t);
    assert.ok(stimmt(zeilen[0],V)&&!stimmt(zeilen[1],V)&&!stimmt(zeilen[2],V));assert.ok(stimmt(zeilen[2].replace(/^[abc]/,zeilen[1].split('=')[1]),V));ergebnis(t,V);
  },
  B06(t,d){
    const {winkel}=lies(t.q);let a=winkel.A,b=winkel.B??a,h;
    if(!d){assert.match(t.q,/\$AC\$ und \$BC\$ gleich lang/);h=+/nämlich \$(\d+)\$/.exec(t.q)[1]*Math.sin(a)}else h=+/ist \$(\d+)\$ cm lang/.exec(t.q)[1];
    const s=Math.abs(h/Math.tan(a)),r=h/Math.tan(b),V={CD:h,AD:s,BD:r,AB:a>Math.PI/2?r-s:r+s,AC:h/Math.sin(a),BC:h/Math.sin(b),wA:a,wB:b};
    assert.equal(d===2,a>Math.PI/2);alle(t.sol,V,t);const z=t.q.match(/Berechne (?:die Länge von|ihre Länge) \$([A-Z]{2})\$/)[1];assert.match(t.sol.at(-1),new RegExp('\\$'+z+'\\$'));ergebnis(t,V);
  }
};
for(const id of ['B01','B02','B03'])PRUEFE[id]=(t,d)=>{
  const g=lies(t.q),x=Object.keys(g.winkel)[0],[l]=Object.keys(g.laengen),V=dreieck(g.n,g.recht,x,g.winkel[x],l,g.laengen[l]);
  assert.equal(Object.keys(g.laengen).length,1);assert.equal(Object.keys(g.winkel).length,1);alle(t.sol,V,t);assert.equal(rollenSaetze(t.sol,g),2);
  const z=/Gesucht ist die Länge von \$([^$]+)\$/.exec(t.q)[1],r=[l,z].map(s=>rolle(g.n,g.recht,x,vollName(s)));assert.ok(t.sol.at(-1).includes('$'+z+'$'));
  assert.ok(id==='B01'?r[0]==='Hypotenuse':id==='B02'?r[1]==='Hypotenuse':!r.includes('Hypotenuse'));
  if(id!=='B03'&&d===2)assert.notEqual(g.n,'ABC');ergebnis(t,V);
};
PRUEFE.B04=(t,d)=>{
  const g=lies(t.q),x=GR[/Gesucht ist \$\\([a-z]+)\$/.exec(t.q)[1]],s=Object.entries(g.laengen),r=Object.fromEntries(s.map(([n,l])=>[rolle(g.n,g.recht,x,vollName(n)),l]));assert.equal(s.length,2);
  const w=r.Hypotenuse?r.Gegenkathete?Math.asin(r.Gegenkathete/r.Hypotenuse):Math.acos(r.Ankathete/r.Hypotenuse):Math.atan(r.Gegenkathete/r.Ankathete),V=dreieck(g.n,g.recht,x,w,s[0][0],s[0][1]);
  for(const [n,l] of s)assert.ok(Math.abs(V[n]-l)<1e-9);alle(t.sol,V,t);rollenSaetze(t.sol,g);assert.equal(d===2,new Set(t.q.match(/\\text\{\w+\}/g)).size===2);
  const e=/ist \$([\d{},]+)\^\{\\circ\}\$ groß\.$/.exec(t.sol.at(-1))[1];assert.ok(Math.abs(zahl(e)-w/D)<.00501);assert.ok(d?/^\d+(\{,\}\d\d?)?$/.test(e):/^(30|45|60)$/.test(e));
};
/* Letzter Satz: „… $a$ ist $12{,}34$ cm lang.“ */
function ergebnis(t,V){
  const m=/\$([A-Z]{2}|[abc])\$ ist \$([\d{},]+)\$ cm lang\.$/.exec(t.sol.at(-1));assert.ok(m,t.sol.at(-1));
  assert.ok(Math.abs(zahl(m[2])-V[m[1]])<.00501,t.q+' → '+m[2]+' statt '+V[m[1]]);if(!/approx/.test(t.sol.join('')))assert.ok(Math.abs(zahl(m[2])-V[m[1]])<1e-9);
}
const zahlen=s=>s.replace(/\{,\}/g,',').match(/\d+(,\d+)?/g)||[],texte=s=>[...s.matchAll(/<text[^>]*>([^<]*)</g)].map(m=>m[1]);
/* Die Skizze passt ungefähr zu den Angaben (Paul, 26.12.2026): Jeder gegebene Winkel ist höchstens 10° daneben, spitz bleibt spitz und stumpf stumpf.
   Gemessen wird in der fertigen Zeichnung, der wahre Winkel kommt aus dem Aufgabentext. */
function skizzeWinkel(t,d){
  let W;if(t.typ==='A03'){const m=/\\alpha=(\d+)/.exec(t.q);W=m?{'':m[1]*D}:{}}else W=liesAllg(t.q.split('\n(1)')[0]).winkel;
  if(!Object.keys(W).length)return 0;
  const [b]=BILD.bilderT(t,false),{P}=MTDR.layout([b],320,200).teile[0];let k=0;
  for(const [x,w] of Object.entries(W)){
    const i=x?(t.bild.allg||t.bild.e||['A','B','C']).indexOf(x):0;assert.ok(i>=0,t.q);const [p,q]=[0,1,2].filter(j=>j!==i).map(j=>[P[j][0]-P[i][0],P[j][1]-P[i][1]]);
    const da=Math.acos((p[0]*q[0]+p[1]*q[1])/Math.hypot(...p)/Math.hypot(...q))/D,soll=w/D;k++;
    assert.ok(Math.abs(da-soll)<=10.01&&(da-90)*(soll-90)>=0,`${t.typ} ${d}: Winkel bei ${x} ist ${soll}°, gezeichnet ${da.toFixed(1)}°`);
    if(!t.bild.allg&&!t.bild.abc)assert.ok(Math.abs(da-soll)>=1,'taugt zum Nachmessen: '+t.q);
  }
  return k;
}
/* Fragt die Aufgabe, ob ein Winkel spitz oder stumpf ist, zeigt die Skizze es nicht */
const neutral=(t,d)=>{if(t.typ==='D03'||t.typ==='D02'&&d===1)assert.equal(Math.round(Math.max(...BILD.bilderT(t,false)[0].w)),80,t.typ)};
module.exports=function(){
  let count=0,winkel=0;const gesehen={};
  for(const b of MT.types)for(let d=0;d<3;d++)for(let i=0;i<400;i++){
    const t=MT.oneTask(b.id,d,i*31+d);count++;assert.ok(!/NaN|undefined|Infinity|--/.test(t.q+t.sol.join('')),t.q);
    PRUEFE[b.id](t,d);(gesehen[b.id+d]??=new Set()).add(t.q+JSON.stringify(t.bild));
    winkel+=skizzeWinkel(t,d);neutral(t,d);
    if(i<60){
      const vor=BILD.skizzeT(t,false),da=BILD.skizzeT(t,true),q=new Set(zahlen(t.q));assert.ok(!/NaN|undefined/.test(vor.svg+da.svg+vor.text+da.text));
      for(const n of texte(vor.svg).flatMap(zahlen))assert.ok(q.has(n),t.typ+' Skizze verrät '+n+': '+t.q);
      assert.ok(!texte(da.svg).some(s=>s.includes('?')),t.typ+' am Ende noch offen');
      if(t.giv.erg){assert.ok(texte(vor.svg).some(s=>s.includes('?')));const e=formeln(t.sol.at(-1)).flatMap(zahlen).at(-1);assert.ok(texte(da.svg).flatMap(zahlen).includes(e),t.typ+' Ergebnis fehlt im Bild: '+e)}
      const auf=BILD.blattT(t,false);assert.equal(!auf,d===2&&['A03','B01','B02'].includes(b.id)||d>0&&b.id==='D07');
      if(i<60)for(const [f,h] of [[false,176],[true,176],...(auf?[BILD.BILD_MM(b.id,d),[45,50,55,60][i%4]].flatMap(mm=>[[false,4*mm],[true,4*mm]]):[])]){const e=fehler(BILD.bilderT(t,f),320,b.id==='B06'&&h===176?190:h);assert.deepEqual(e,[],b.id+' '+d+' '+f+' '+JSON.stringify(t.bild))}
    }
  }
  for(const k in gesehen)assert.ok(gesehen[k].size>=12,k+' hat zu wenig Varianten: '+gesehen[k].size);
  assert.deepEqual([...PRUEFE.D07.f].sort(),['0SSSfalse','0SSWfalse','0SWStrue','0Wtrue','1SSSfalse','1SSWfalse','1SWStrue','1Wtrue','2SSWtrue','2SWSfalse']);
  assert.ok(winkel>12000,'Skizzen geprüft: '+winkel);assert.deepEqual([...PRUEFE.A06.f].sort(),['11','13','23']);assert.equal(PRUEFE.D03.f.size,6);
  // Zusatz (Paul, 26.12.2026): nur einzeln wählbar, nicht in „Gemischt“, auf Bereichsblättern oder in der Übersicht
  assert.deepEqual(MT.types.filter(t=>!t.kern).map(t=>t.id),['C04','D03']);assert.equal(MT.KERN.length,17);
  {const l=/uebersicht:\[([^\]]+)\]/.exec(require('node:fs').readFileSync(require('node:path').join(__dirname,'../../src/themen/trigonometrie/app.html'),'utf8'))[1].match(/\w\d\d/g);assert.equal(l.length,12);assert.ok(l.every(id=>MT.byId[id].kern))}
  // Knopf „Sinussatz oder Kosinussatz?“: feste Nummer 99, 98 ist noch frei; nichts auf dem Blatt verrät den Satz von D07
  assert.equal(MT.GRUPPE.choice,99);assert.equal(MT.byId.D07.choice,25);assert.equal(MT.decode(MT.encode({choice:98,d:0,c:0,seed:0})),null);
  const KA=require('../../src/themen/trigonometrie/kasten.js');for(let d=0;d<3;d++){const z=[MT.byId.D07.name,MT.tipp('D07',d),MT.byId.D07.trap,...BILD.skizzeT(MT.oneTask('D07',d,5),false).text];assert.ok(!/inussatz/.test(z.join('')));for(const s of KA.D07(d))assert.equal(/Sinussatz/.test(s),/Kosinussatz/.test(s))}
  for(const choice of [0,99,25])for(let d=0;d<3;d++)for(let c=0;c<4;c++)for(let seed=0;seed<829;seed+=41){
    const s=MT.makeSheet({choice,d,c,seed}),z=s.groups.filter(g=>g.typ==='D07');count++;if(choice)assert.ok(z.length);
    for(const g of z){assert.deepEqual(g.items.map(t=>t.giv.satz).sort(),['kos','sin'],'nur ein Satz in '+s.code);assert.equal(g.items[0].q.split('\n')[0],g.items[1].q.split('\n')[0])}
    if(choice===99){assert.deepEqual([...new Set(s.groups.map(g=>g.typ))],['D04','D07']);assert.ok(z.length>=s.groups.length/2)}
  }
  // Vorprüfung 25.12.2026: Verhältnis zuerst mit Namen, Kosinussatz vor jedem Einsetzen, Längen bis 100 cm, a) und b) nie mit demselben Text
  for(let i=0;i<150;i++)for(let d=0;d<3;d++){
    const z=MT.oneTask('B06',d,i*7+1).sol,k=z.map((s,j)=>/=\\dfrac\{(?:CD|AD|\d)/.test(s)&&/\\quad \|\\cdot/.test(s)?j:-1).filter(j=>j>=0);count++;
    assert.equal(k.length,d?2:1);for(const j of k)assert.match(z[j-1],/=\\[dt]?frac\{(CD|AD)\}\{(AC|AD|BD)\}\$$/);
    for(const s of MT.oneTask('D05',1,i*7+1).sol.join('\n').split(/Genauso|Beginne/).slice(1))assert.match(s.split('\n')[1],/^\$[abc]\^2=[abc]\^2\+[abc]\^2-/);
    for(const id of ['B01','B02','B03'])assert.ok(MT.oneTask(id,d,i*7+1).giv.erg<=100);
    assert.match(MT.oneTask('D01',0,i*7+1).sol.join(),/\\cdot 0\{,\}5\$/);
  }
  for(const t of MT.types)for(let d=0;d<3;d++)for(let c=0;c<4;c++)for(let seed=0;seed<829;seed+=83)for(const g of MT.makeSheet({choice:t.choice,d,c,seed}).groups){count++;assert.notEqual(g.items[0].q,g.items[1].q,t.id+' '+d)}
  // Blattnummer hin und zurück; Bereiche ohne Aufgaben haben keine Nummer, für die nächsten 18 Kerntypen ist Platz
  for(let n=0;n<1e6;n+=101){const s=String(n).padStart(6,'0'),k=MT.decode(s);if(k)assert.equal(MT.encode(k),s);count++}
  assert.equal(MT.decode(MT.encode({choice:5,d:0,c:0,seed:0})),null);assert.ok(MT.encode({choice:MT.blocks.length+38,d:2,c:3,seed:828}).length===6);
  const wahl=[0,99,...new Set(MT.types.map(t=>t.block)),...MT.types.map(t=>t.choice)];
  for(const choice of wahl)for(let d=0;d<3;d++)for(let c=0;c<4;c++)for(const seed of [0,411,828]){
    const s=MT.makeSheet({choice,d,c,seed}),q=s.groups.flatMap(g=>g.items);count++;assert.equal(q.length,MT.CNT[c]);
    assert.equal(new Set(q.map(t=>t.q+(t.typ==='A01'?JSON.stringify(t.bild):''))).size,q.length,'doppelte Aufgabe in '+s.code);
    if(choice<MT.blocks.length||choice===99)assert.ok(q.every(t=>MT.byId[t.typ].kern));if(choice&&choice<MT.blocks.length)assert.ok(s.groups.every(g=>MT.byId[g.typ].block===choice&&g.typ!=='D07'));
    if(!choice&&c)assert.ok(new Set(s.groups.map(g=>MT.byId[g.typ].block)).size>1);
    assert.deepEqual(MT.makeSheet(MT.decode(s.code)),s);
  }
  count+=require('../doppelt.js')(MT.types,require('../../src/themen/trigonometrie/kasten.js'));
  return {name:'Trigonometrie',count,bad:0};
};
