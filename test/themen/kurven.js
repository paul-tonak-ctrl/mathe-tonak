/* Liest Aufgabe und Rechenweg nur aus dem gedruckten Text und rechnet alles selbst nach, unabhängig vom Generator. */
const assert=require('node:assert/strict'),fs=require('fs');
const MT=require('../../src/themen/kurven/gen.js'),KASTEN=require('../../src/themen/kurven/kasten.js');
global.MTK=require('../../src/shared/koord.js');
const MTB=require('../../src/themen/kurven/bilder.js');

const nah=(a,b)=>Math.abs(a-b)<=1e-6*Math.max(1,Math.abs(a),Math.abs(b));
/* TeX → JavaScript. v = Werte der Buchstaben, z. B. {x:2} */
function js(t){
  let s=t.replace(/\{,\}/g,'.').replace(/\\left|\\right|\\,/g,'').replace(/\\quad.*$/,''),o='';
  const gruppe=i=>{if(s[i]!=='{')return [s[i],i+1];let n=0,j=i;do{if(s[j]==='{')n++;if(s[j]==='}')n--;j++}while(n);return [s.slice(i+1,j-1),j]};
  for(let i=0;i<s.length;){
    let m;
    if(m=s.slice(i).match(/^\\[td]?frac/)){const [a,j]=gruppe(i+m[0].length),[b,k]=gruppe(j);o+='(('+js(a)+')/('+js(b)+'))';i=k}
    else if(s.startsWith('\\sqrt',i)){const [a,j]=gruppe(i+5);o+='Math.sqrt('+js(a)+')';i=j}
    else if(s.startsWith('\\cdot',i)){o+='*';i+=5}
    else if(s[i]==='^'){const [a,j]=gruppe(i+1);o+='**('+js(a)+')';i=j}
    else o+=s[i++];
  }
  return o.replace(/\s/g,'').replace(/([0-9)]|(?<![a-zM.])[a-z])(?=[a-z(M])/g,'$1*');
}
const cache=new Map();
function wert(t,x,m,n){
  let f=cache.get(t);
  if(!f){const e=js(t).replace(/(^|[(*\/+-])-(\d[\d.]*|[a-z])\*\*/g,'$1-1*$2**').replace(/(^|[(*\/+-])-\(/g,'$1-1*(');
    assert.match(e.replace(/Math\.sqrt/g,''),/^[0-9xmnt().+*\/-]+$/,t+' → '+e);f=Function('x','m','n','const t=x;return '+e);cache.set(t,f)}
  return f(x,m,n);
}
const formeln=s=>[...s.matchAll(/\$([^$]+)\$/g)].map(m=>m[1]);
/* Aus acht Werten die Vorfaktoren des Polynoms bestimmen (Gauß), an anderen Stellen prüfen. Danach lässt sich genau ableiten */
function polynom(f){
  const M=[-3,-2,-1,0,1,2,3,4].map(x=>[...Array(8)].map((_,e)=>x**e).concat(f(x)));
  for(let i=0;i<8;i++){let p=i;for(let j=i;j<8;j++)if(Math.abs(M[j][i])>Math.abs(M[p][i]))p=j;[M[i],M[p]]=[M[p],M[i]];
    for(let j=0;j<8;j++)if(j!==i){const q=M[j][i]/M[i][i];for(let k=i;k<9;k++)M[j][k]-=q*M[i][k]}}
  const c=M.map((z,i)=>{const v=z[8]/z[i],s=Math.round(v*60)/60;return Math.abs(s-v)<1e-7?s+0:+v.toFixed(7)});while(c.length>1&&!c.at(-1))c.pop();
  const g=horner(c);for(const x of [-4.5,3.7,5])assert.ok(Math.abs(g(x)-f(x))<1e-2,'kein Polynom');return g;
}
const horner=c=>Object.assign(x=>{let s=0;for(let i=c.length-1;i>=0;i--)s=s*x+c[i];return s},{c});
const ab=f=>{const {c}=f.c?f:polynom(f);return horner(c.length>1?c.slice(1).map((v,e)=>v*(e+1)):[0])};
/* Alle Nullstellen als Vielfache von 1/60, dazu jeder Vorzeichenwechsel */
const NST=new Map();
function nullstellen(g){
  const k=g.c&&g.c.join();if(k&&NST.has(k))return NST.get(k);
  const l=[];for(let i=-900;i<=900;i++)if(Math.abs(g(i/60))<1e-11)l.push(i/60);
  for(let i=16;i<=100;i++)for(const x of [i,-i])if(Math.abs(g(x))<1e-6)l.push(x);l.sort((a,b)=>a-b);
  let vor=0;for(let i=-1500;i<=1500;i++){const a=(i+.5)/100,v=g(a);if(v*vor<0)assert.ok(l.some(x=>Math.abs(x-a)<.02),'Nullstelle fehlt bei '+a);vor=v}
  if(k)NST.set(k,l);return l;
}
const vorz=(g,x)=>Math.sign(Math.abs(g(x))<1e-9?0:g(x)), wechsel=(g,x)=>[vorz(g,x-.1),vorz(g,x+.1)];
const zahl=s=>wert(s), WORT={positiv:1,negativ:-1}, VON={'von minus zu plus':[-1,1],'von plus zu minus':[1,-1]};
const IV=/\$\{x\\in ([[(])(-\\infty|[^;$]+);(\\infty|[^\])$]+)([\])])\}\$/;
const lies=([,l,a,b,r])=>({l,r,a:a==='-\\infty'?-Infinity:zahl(a),b:b==='\\infty'?Infinity:zahl(b)});

/* Zeilen einer Rechenkette (= …) bekommen ihre linke Seite zurück */
function ganz(sol){
  let links='',vor='';
  return sol.map(z=>{
    if(z.startsWith('$=')){assert.ok(links,'Rechenkette ohne Anfang: '+z);return '$'+links+z.slice(1)}
    const l=z.match(/^\$((?:[ftrgwA-Z]'*(?:\([^x=)]*\))?|x_\{?[\d;]+\}?|m|n))=/)?.[1];
    if(l){assert.ok(l!==vor||/;/.test(l),'linke Seite wiederholt: '+z);links=l}vor=l||'';return z});
}
/* F = { f, f', f'', f''' }, dazu weitere Namen. Prüft jede Formel der Form name(…)=…=… und die Wörter dahinter */
function zeilen(t,F){
  let n=0;
  for(const z of t.sol.concat(t.q.split('\n')))assert.ok(!/NaN|undefined|null|--|\+-|\+\+|(^|[^\d{,}])1x|(^|[^\d},])0x|Hochzahl|Scheitelstelle|Hochachse|Wurzelstelle/.test(z),z);
  for(const z of t.sol)for(const u of formeln(z)){
    const m=u.replace(/\\quad.*$/,'').match(/^([a-zA-Z]'*)\((.+?)\)=(.+)$/);if(!m||!F[m[1]]||z.includes('edingung: '))continue;n++;
    const g=F[m[1]],vgl=m[3].match(/(<0|>0|\\neq 0)$/)?.[1],teile=m[3].replace(/(<0|>0|\\neq 0)$/,'').split('=');
    if(m[2]==='x'||m[2]==='t'){for(const w of teile)for(const x of [-1.3,.4,2.2,3.1])assert.ok(nah(g(x),wert(w,x)),z);continue}
    const x=zahl(m[2]);for(const w of teile)assert.ok(nah(g(x),wert(w)),z+' soll '+g(x));
    if(vgl)assert.ok(vgl==='>0'?vorz(g,x)>0:vgl==='<0'?vorz(g,x)<0:vorz(g,x),z);assert.doesNotMatch(z,/(\$ ist|, also) (positiv|negativ)/);
  }
  assert.ok(n,'keine Rechnung');
}
/* Gleichung 0=… lösen: jede Zeile, jeder Strich, alle Lösungen. D = Funktion, die 0 werden soll */
function gleichung(sol,D){
  const xs=[],nst=nullstellen(D);let pq=null,p=null;
  sol.forEach((z,i)=>{
    const u=formeln(z)[0];if(!u||!z.startsWith('$'))return;
    const rein=u.replace(/\\quad.*$/,''),strich=u.match(/\\quad \|(.+)$/)?.[1];let m;
    if(m=rein.match(/^x(?:_\d)?=(.+)$/)){const w=m[1].split('=').map(zahl);assert.ok(w.every(v=>nah(v,w[0])),z);assert.ok(nst.some(x=>nah(x,w[0])),'keine Lösung: '+z);xs.push(w[0])}
    else if(m=u.match(/^p=(-?\d+),\\quad q=(-?\d+)$/)){pq=[+m[1],+m[2]];const g=formeln(sol[i-1])[0].split('=')[1];for(const x of [-1.7,.6,2.9])assert.ok(nah(wert(g,x),x*x+pq[0]*x+pq[1]),'p und q: '+z)}
    else if(m=rein.match(/^x_\{\d;\d\}=(.+)$/)){
      const [a1,a2]=rein.match(/\d/g).map(Number);assert.equal(a2,a1+1,z);if(m[1].includes('{p}'))return;
      const [a,b]=m[1].split('\\pm');assert.ok(nah(zahl(a),-pq[0]/2)&&nah(zahl(b)**2,pq[0]**2/4-pq[1]),z);
    }
    if(/x.*\\cdot|\\cdot.*x/.test(rein)&&!/^x/.test(rein))assert.match(rein,/^0=/,z);
    if(!strich||!/x/.test(rein))return;
    const [l,r]=rein.split('='),[L,Rr]=formeln(sol[i+1])[0].replace(/\\quad.*$/,'').split('=');p=(a,b,x)=>assert.ok(nah(a,wert(b,x)),'Strich '+z+' → '+sol[i+1]);
    if(/ausklammern/.test(strich)){for(const x of [-1.7,.6,2.9])p(wert(r,x),Rr,x);assert.ok(wert(strich.match(/^\\,(.+)\\text/)[1],1)!==0);return}
    if(/sqrt/.test(strich)){                                      // x²=Zahl, x²=0 oder (x−p)²=0
      const c=[l,r].find(s=>/x/.test(s)),k=wert([l,r].find(s=>!/x/.test(s))),w=Math.sqrt(k);assert.ok(Number.isInteger(w),z);
      if(/\(/.test(c)){assert.equal(k,0,z);for(const x of [-1.7,2.9])assert.ok(nah(wert(c,x),wert(Rr,x)**2),z);return}
      assert.ok(/^x(\^\{?\d\}?)$/.test(c),z);const nach=sol.slice(i+1).map(s=>formeln(s)[0]?.match(/^x_\d=(-?\d+)$/)).slice(0,w?2:1).map(q=>+q[1]);assert.deepEqual(nach,w?[-w,w]:[0],z);return;
    }
    const teil=strich.startsWith('{:}'),c=wert(strich.replace('{:}\\,','').replace(/^\+/,''));
    const op=v=>teil?v/c:v+c,dreh=/^x(_\d)?$/.test(L)&&/x/.test(r);   // x steht zuletzt links
    for(const x of [-1.7,.6,2.9]){if(dreh){assert.ok(nah(op(wert(l)),zahl(Rr)),'Strich '+z);assert.ok(nah(op(wert(r,x)),x),'Strich '+z)}else{p(op(wert(l,x)),L,x);p(op(wert(r,x)),Rr,x)}}
  });
  assert.deepEqual([...new Set(xs.map(x=>+x.toFixed(6)+0))].sort((a,b)=>a-b),nst.map(x=>+x.toFixed(6)+0),'Lösungen');
  // jede Gleichung 0=… hat nur Nullstellen von D
  for(const z of sol){const u=formeln(z)[0];if(!u||!/^\$0=.*x/.test(z))continue;const g=polynom(x=>wert(u.replace(/\\quad.*$/,'').slice(2),x));assert.ok(nullstellen(g).every(x=>nst.some(y=>nah(x,y))),z)}
  return nst;
}
/* Aussagen über den Vorzeichenwechsel */
function wechselSaetze(t,g,n){
  const da=[];
  for(const z of t.sol){
    let m=z.match(RegExp('^\\$'+n+'\\$ wechselt bei \\$(.+?)\\$ (von \\S+ zu \\S+)\\.'));if(m){assert.deepEqual(wechsel(g,zahl(m[1])),VON[m[2]],z);da.push(zahl(m[1]))}
    if(m=z.match(/bleibt(?: \$\S+\$)? (positiv|negativ)\. (?:Bei \$(.+?)\$ liegt|Dort beginnt)/)){const x=zahl(m[2]??z.match(/^Bei \$(.+?)\$/)[1]);assert.deepEqual(wechsel(g,x),[WORT[m[1]],WORT[m[1]]],z);assert.ok(nah(g(x),0),z)}
  }
  return da;
}
/* Probestellen: links und rechts jeder genannten Stelle, in jedem Bereich eine */
function proben(t,n,xs){
  const p=t.sol.map(z=>z.match(RegExp("^\\$"+n+"\\(([^x)]+)\\)=.*[<>]0\\$$"))).filter(Boolean).map(m=>zahl(m[1])).sort((a,b)=>a-b);
  assert.equal(p.length,xs.length+1,'Probestellen');p.forEach((x,i)=>assert.ok((i===0||x>xs[i-1])&&(i===xs.length||x<xs[i]),'Probestelle '+x));
}
const extremstellen=g=>nullstellen(g).map(x=>[x,wechsel(g,x)]).filter(([,[a,b]])=>a*b<0).map(([x,[a]])=>[x,a]);
/* Sätze mit Intervallen: ganz ℝ ohne Lücke, abwechselnd, Vorzeichen stimmt */
function intervalle(satz,g,wort){
  const l=satz.split(/(?=\$\{x)/).slice(1).map(s=>lies(s.match(IV))),w=[...satz.matchAll(RegExp(Object.keys(wort).join('|'),'g'))].map(m=>wort[m[0]]);
  assert.ok(l.length>1);assert.equal(w.length,l.length,satz);
  l.forEach((i,j)=>{
    assert.equal(i.a,j?l[j-1].b:-Infinity);if(j===l.length-1)assert.equal(i.b,Infinity);
    assert.equal(i.l,i.a===-Infinity?'(':'[');assert.equal(i.r,i.b===Infinity?')':']');if(j)assert.notEqual(w[j],w[j-1]);
    const A=Math.max(i.a,-9),B=Math.min(i.b,9);let null0=0;for(let k=1;k<200;k++){const v=vorz(g,A+(B-A)*k/200);if(!v)null0++;else assert.equal(v,w[j],satz)}assert.ok(null0<2);
  });
  return l.length;
}
const saetze=(t,re)=>t.sol.map(z=>z.match(re)).filter(Boolean);
/* Werte auf einem Stück: Grenzen und ob sie angenommen werden */
function werte(f,{l,a,b,r}){
  const p=nullstellen(ab(f)).filter(x=>x>a&&x<b).map(x=>[f(x),x,true]);for(let i=0;i<=600;i++){const x=a+(b-a)*i/600;p.push([f(x),x,!(i===0&&l==='('||i===600&&r===')')])}
  const ende=z=>{const y=z(...p.map(q=>q[0])),bei=p.filter(q=>nah(q[0],y));return {y,an:bei.some(q=>q[2]),xs:[...new Set(bei.filter(q=>q[2]).map(q=>+q[1].toFixed(4)+0))].sort((u,v)=>u-v)}};
  return {min:ende(Math.min),max:ende(Math.max)};
}
const PRUEF={
  C02(t,d,F){
    const s=t.sol.join('\n'),D=F["f'"],E=extremstellen(D),nst=gleichung(t.sol,D);
    assert.equal(E.length,d?E.length:1);assert.equal(d===2,nst.length>E.length,'Stelle ohne Extrempunkt nur in Experte');assert.ok(E.length);
    const l=[...t.sol.at(-1).matchAll(/den (Hochpunkt|Tiefpunkt) \$([HT])\((.+?)\|(.+?)\)\$/g)];
    assert.deepEqual(l.map(m=>[zahl(m[3]),m[1],m[2]]),E.map(([x,v])=>[x,...(v>0?['Hochpunkt','H']:['Tiefpunkt','T'])]));for(const m of l)assert.ok(nah(F.f(zahl(m[3])),zahl(m[4])),'y-Wert');
    if(!d)proben(t,"f'",nst);
    for(const m of saetze(t,/^\$f''\((.+?)\)=.*([<>])0\$\. Bei \$(.+?)\$ liegt ein (Hochpunkt|Tiefpunkt)\.$/)){assert.equal(m[1],m[3]);assert.equal(m[4],E.find(e=>nah(e[0],zahl(m[1])))[1]>0?'Hochpunkt':'Tiefpunkt')}
    if(d)assert.equal((s.match(/liegt ein (Hoch|Tief)punkt/g)||[]).length,E.length);
    if(d===2)for(const x of nst.filter(x=>!E.some(e=>e[0]===x))){assert.ok(nah(F["f''"](x),0)&&s.includes('Bei $'+x+'$ liegt kein Extrempunkt.'));const [u,v]=saetze(t,/^\$f'\((.+?)\)=.*[<>]0\$$/).map(m=>zahl(m[1]));assert.ok(u<x&&v>x&&!nst.some(y=>y>u&&y<v&&y!==x),'Probestellen')}
    wechselSaetze(t,D,"f'");
  },
  C01(t,d,F){
    const D=F["f'"],nst=gleichung(t.sol,D),E=extremstellen(D);proben(t,"f'",nst);
    assert.deepEqual(wechselSaetze(t,D,"f'").sort((a,b)=>a-b),E.map(e=>e[0]));
    for(const m of saetze(t,/wechselt bei \$(.+?)\$.*liegt ein (Hochpunkt|Tiefpunkt)/))assert.equal(m[2],E.find(e=>nah(e[0],zahl(m[1])))[1]>0?'Hochpunkt':'Tiefpunkt');
    assert.equal(intervalle(t.sol.at(-1),D,{steigt:1,'fällt':-1}),E.length+1);assert.equal(nst.length>E.length,d===2);assert.equal(/f'\(x\)=/.test(t.q),d!==1);
  },
  C03(t,d,F){
    const i=lies(t.q.match(/Intervall \$([[(])(.+?);(.+?)([\])])\$/)),nst=gleichung(t.sol,F["f'"]),s=t.sol.join('\n'),W=werte(F.f,i),innen=nst.filter(x=>x>i.a&&x<i.b);
    const offen=i.l+i.r!=='[]';if(d===2){assert.equal(innen.length<nst.length,!offen,'Experte: eine Stelle liegt außerhalb');assert.ok(innen.length);c03[+offen]++}else{assert.equal(innen.length,[0,2][d]);assert.ok(!offen)}
    for(const [n,w] of [['kleinste',W.min],['größte',W.max]]){
      const m=s.match(RegExp('Der '+n+' Wert ist \\$(.+?)\\$ an (der Stelle|den Stellen) (.+)\\.'));
      if(!w.an){assert.ok(!m&&s.includes('Einen '+n+'n Wert gibt es nicht')&&s.includes('nah an $'+w.y+'$'),s);continue}
      assert.ok(nah(zahl(m[1]),w.y),m[0]);assert.deepEqual(formeln(m[3]).map(zahl),w.xs,m[0]);assert.equal(m[2]==='den Stellen',w.xs.length>1);
    }
    for(const x of [...innen,i.a,i.b])assert.ok(s.includes('f('+x+')='),'Wert fehlt: '+x);
  },
  C04(t,d,F){
    const letzte=t.sol.map(z=>z.match(/^Die Wertemenge ist \$(.+)\$\.$/)).find(Boolean)[1],teil=/([[(])(-\\infty|-?[\d{},]+);(\\infty|-?[\d{},]+)([\])])/g;
    const ist=[...letzte.replace(/\{,\}/g,'.').matchAll(teil)].map(lies),ber=t.q.match(/x\\in (.+?)\$/),D=ber?[...ber[1].matchAll(teil)].map(lies):[{l:'(',r:')',a:-60,b:60}];
    assert.equal(D.length,1);if(d)assert.equal(D[0].l+D[0].r==='[]',d===1,'offener Rand nur in Experte');
    /* Jeder Wert auf einem Raster: genau dann in der Menge, wenn ihn f annimmt */
    const W=D.map(i=>werte(F.f,i)),drin=y=>W.some(w=>(y>w.min.y+1e-9||w.min.an&&nah(y,w.min.y))&&(y<w.max.y-1e-9||w.max.an&&nah(y,w.max.y)));
    const steht=y=>ist.some(i=>(y>i.a+1e-9||i.l==='['&&nah(y,i.a))&&(y<i.b-1e-9||i.r===']'&&nah(y,i.b)));
    for(let y=-300;y<=300;y++)assert.equal(steht(y/4),drin(y/4),letzte+' bei '+y/4);
    for(const i of ist)for(const y of [i.a,i.b])if(isFinite(y))for(const e of [-1e-4,0,1e-4])assert.equal(steht(y+e),drin(y+e),letzte+' bei '+y);
    assert.equal(ist.length,1);if(d)gleichung(t.sol,F["f'"]);else gleichung(t.sol,x=>x-nullstellen(F["f'"])[0]);
  },
  D02(t,d,F){
    const D=F["f''"],nst=gleichung(t.sol,D),E=wenden(t,F),leer=nst.filter(x=>nah(F["f'''"](x),0));
    for(const x of nst)assert.ok(t.sol.some(z=>z.startsWith("$f'''("+x+')=')),'dritte Ableitung fehlt bei '+x);assert.equal(leer.length>0,d===2);
    if(d<2)assert.ok(!t.sol.some(z=>/^\$f''\([^x]/.test(z)),'keine Probestellen nötig');else for(const x of leer){const [u,v]=saetze(t,/^\$f''\((.+?)\)=.*[<>]0\$$/).map(m=>zahl(m[1]));assert.ok(u<x&&v>x&&!nst.some(y=>y>u&&y<v&&y!==x),'Probestellen')}
    assert.equal(nst.length,[1,2,nst.length][d]);if(d<2)assert.equal(E.length,nst.length);else assert.ok(E.length<nst.length);
    const l=[...t.sol.at(-1).matchAll(/den (Links-Rechts|Rechts-Links)-Wendepunkt \$W(?:_(\d))?\((.+?)\|(.+?)\)\$/g)];
    assert.deepEqual(l.map(m=>[zahl(m[3]),m[1]]),E);l.forEach((m,i)=>{assert.ok(nah(F.f(zahl(m[3])),zahl(m[4])));assert.equal(m[2],l.length>1?String(i+1):undefined)});
    if(!l.length)assert.equal(t.sol.at(-1),'Der Graph hat keinen Wendepunkt. Er ist überall '+(D(9)>0?'links':'rechts')+'gekrümmt.');
    if(!d){const m=t.sol.join('\n').match(/Links von \$(.+?)\$ ist es eine (Rechts|Links)kurve, rechts davon eine (Rechts|Links)kurve/);assert.equal(m[2]+'-'+m[3],E[0][1]);assert.equal(zahl(m[1]),E[0][0])}
  },
  D03(t,d,F){
    const D=F["f''"],s=t.sol.join('\n'),E=wenden(t,F),x=d===1?gleichung(t.sol,D)[0]:+t.q.match(/Stelle \$x=(-?\d+)\$/)[1],ja=E.some(e=>nah(e[0],x))&&nah(F["f'"](x),0),Y=Math.round(F.f(x));
    const kurz=!d&&!ja;                                     // Basis ohne Sattelpunkt: Lösung endet, sobald eine Bedingung nicht erfüllt ist
    if(d===2)proben(t,"f''",[x]);else if(!kurz)assert.ok(s.includes("$f'''("+x+')='));assert.ok(s.includes("$f'("+x+')='));
    if(d===1){assert.equal(E.length,1);assert.ok(t.sol.at(-1).endsWith('$W('+x+'|'+Y+')$ ist '+(ja?'ein':'kein')+' Sattelpunkt.'))}
    else if(ja)assert.ok(/(Dort|Bei \S+) liegt ein /.test(s)),assert.equal(t.sol.at(-1),'Der Graph hat den Sattelpunkt $W('+x+'|'+Y+')$. Er ist zugleich ein '+E[0][1]+'-Wendepunkt.');
    else if(!d){
      assert.equal(t.sol.at(-1),'Der Graph hat an der Stelle $x='+x+'$ keinen Sattelpunkt.');const w=nah(F["f'"](x),0);
      assert.equal(s.includes('Die Tangente ist waagerecht.'),w);assert.equal(s.includes('Die Tangente ist nicht waagerecht.'),!w);assert.equal(s.includes('Das ist nicht $0$, also liegt dort kein Wendepunkt.'),w);assert.equal(s.includes("$f''("+x+')='),w);if(w)assert.ok(!nah(D(x),0));
    }
    else{assert.equal(d,2);assert.ok(s.includes('kein Wendepunkt, also auch kein Sattelpunkt'));proben(t,"f'",[0]);const v=wechsel(F["f'"],0);assert.ok(t.sol.at(-1).endsWith(v[0]>0?'den Hochpunkt $H(0|'+Y+')$.':'den Tiefpunkt $T(0|'+Y+')$.'));assert.ok(t.sol.at(-1).includes(v[0]>0?'von plus zu minus':'von minus zu plus'))}
    if(!d){assert.equal(s.includes('Sattelpunkt $W'),ja);d03.add(ja?'ja':nah(F["f'"](x),0)?'extrem':'steigung')}if(d===2)assert.ok(nah(F["f'''"](0),0));
  },
  D01(t,d,F){
    const D=F["f''"],W={'linksgekrümmt':1,'rechtsgekrümmt':-1},E=wenden(t,F);
    if(d<2){const nst=gleichung(t.sol,D);proben(t,"f''",nst);assert.equal(intervalle(t.sol.at(-1),D,W),nst.length+1);assert.equal(nst.length,d+1);return}
    const j=t.sol.findIndex(z=>z.startsWith("$f''(x)="));gleichung(t.sol.slice(0,j),F["f'"]);gleichung(t.sol.slice(j),D);
    intervalle(t.sol.find(z=>/^Der Graph von \$f\$ (steigt|fällt)/.test(z)),F["f'"],{steigt:1,'fällt':-1});intervalle(t.sol.find(z=>/^Der Graph von \$f\$ ist/.test(z)),D,W);
    const [,mo,kr]=t.q.match(/\$f\$ (steigt|fällt) und zugleich (\S+gekrümmt)/),i=lies(t.sol.at(-2).match(IV)),ok=x=>vorz(F["f'"],x)===(mo==='steigt'?1:-1)&&vorz(D,x)===W[kr];
    for(let x=-12.03;x<12;x+=.05)assert.equal(ok(x),x>i.a&&x<i.b,'Bereich bei '+x);assert.equal(i.l==='(',i.a===-Infinity);assert.equal(i.r===')',i.b===Infinity);
    const A=Math.max(i.a,-9),B=Math.min(i.b,9),u=F["f'"](A+.3),v=F["f'"](B-.3);
    const m=t.sol.at(-1).match(/dort (positiv|negativ) und wird (größer|kleiner)\. Der Graph (steigt|fällt) also immer (steiler|flacher)\.$/);
    assert.equal(m[1],u>0?'positiv':'negativ');assert.equal(m[2],v>u?'größer':'kleiner');assert.equal(m[3],mo);assert.equal(m[4],Math.abs(v)>Math.abs(u)?'steiler':'flacher');
  },
  D04(t,d,F){
    const T=+t.q.match(/\[0;(\d+)\]/)[1],letzte=t.sol.at(-1),max=(g,l)=>l.reduce((a,x)=>g(x)>g(a)+1e-9?x:a),raster=[...Array(T*20+1)].map((_,i)=>i/20);
    assert.ok(T<=12&&!/undefined/.test(t.q));for(const x of raster)assert.ok((F.r||F.f)(x)>=0,'Bestand oder Rate negativ');
    const EIN=/(Waffeln|Bücher|Aufrufe|Zentimeter|Menschen|Kilogramm|Grad|Prozentpunkte|Meter|Räder) pro (Minute|Stunde|Tag|Woche)|\d\$ Kilowatt\./;assert.match(letzte,EIN);
    // Größen, die es wirklich gibt: [kleinster, größter Wert der Funktion, größte Rate]
    const W0=Object.entries({Waffeln:[14,60],Bücherei:[18,120],Windrad:[80,900],Apfelringe:[50,70,15],Silo:[200,3100,500],Tauchroboter:[10,220,60]}).find(([k])=>t.q.includes(k));
    if(W0){const [u,o,q=1/0]=W0[1],m=Math.max(...raster.map(F.r||F.f));assert.ok(m>=u&&m<=o,W0[0]+' '+m);if(d)assert.ok(raster.every(x=>Math.abs(F["f'"](x))<=q+1e-9),W0[0]+' zu schnell')}
    assert.doesNotMatch(t.q,/Freibad|Solaranlage|Regenwasser|Wassertank|ein Bach|Heißluftballon/);
    const zs=[...letzte.matchAll(/\$(-?[\d{},]+)\$/g)].map(m=>zahl(m[1]));
    if(!d){const s=max(F.r,raster),e=t.q.match(/\$r\(x\)=(.*?)\(x-(\d+)\)\^2\+(.+?)\$/);assert.ok(t.sol.some(z=>z==='$r('+s+')='+(e[1]==='-'?'-':e[1]+'\\cdot ')+'('+s+'-'+e[2]+')^2+'+e[3]+'$'),'Einsetzen');assert.ok(/Verkauf am besten|Leistung am größten|meisten (?:Aufrufe|Bücher)/.test(letzte),letzte);gleichung(t.sol,x=>x-s);assert.ok(s>0&&s<T);assert.equal(t.sol.at(-2),'$'+s+'$ liegt im Intervall $[0;'+T+']$.');assert.deepEqual(zs,[s,F.r(s)].map(v=>+v.toFixed(6)));return}
    const R=F["f'"],s=gleichung(t.sol,F["f''"])[0],b=x=>Math.abs(R(x)),M=max(b,raster),W=wenden(t,F);assert.equal(W.length,1);assert.ok(s>0&&s<T);assert.doesNotMatch(t.sol.join('\n'),/Links-Rechts|Rechts-Links/,'Art ist hier nicht gefragt');
    for(const x of [0,s,T])assert.ok(t.sol.some(z=>z.startsWith("$f'("+x+')=')),'Rate bei '+x);
    if(d===1){assert.equal(M,s);assert.deepEqual(zs,[s,b(s)]);const auf=/steigt|wächst/.test(letzte);for(const x of raster)assert.ok(auf?R(x)>=-1e-9:R(x)<=1e-9);assert.ok(t.sol[0].includes(auf?'größte':'kleinste'));return}
    const wann=z=>/ganz am Anfang/.test(z)?0:/am Ende, also nach \$(\d+)\$/.test(z)?T:+z.match(/nach \$(\d+)\$/)[1],sagt=wann(t.q.match(/„(.+?)“/)[1]);
    assert.ok([0,s,T].includes(sagt));assert.equal(t.sol.at(-2),'Die Behauptung stimmt'+(sagt===M?'.':' nicht.'));assert.equal(wann(letzte),M);assert.equal(zs.at(-1),R(M));assert.equal(/nimmt also zu/.test(letzte),R(M)>0);
    assert.ok([0,s,T].filter(x=>nah(b(x),b(M))).length===1);
    const o=saetze(t,/^Vergleiche die Beträge, also die Zahlen ohne Vorzeichen: \$(\d+)\$, \$(\d+)\$ und \$(\d+)\$\. Am größten ist \$(\d+)\$/)[0].slice(1).map(Number);assert.deepEqual(o,[b(0),b(s),b(T),b(M)]);
  },
  D05(t,d,F){
    const s=t.sol.join('\n'),j=t.sol.findIndex(z=>z.startsWith('$m=')),R=F["f'"],w=zahl(t.sol[j].match(/^\$m=f'\((.+?)\)/)[1]),m=R(w),n=F.f(w)-m*w,E=nullstellen(F["f''"]);
    assert.ok(E.some(x=>nah(x,w)));for(const z of t.sol.filter(z=>z.startsWith('$m=')))for(const u of formeln(z)[0].slice(2).split('='))if(!u.startsWith('f'))assert.ok(nah(wert(u),m),z);
    assert.ok(s.includes('Setze den Punkt $('+w+'|'+Math.round(F.f(w))+')$ ein.'));
    let k=0;for(const z of t.sol){const u=formeln(z)[0];if(!z.startsWith('$')||!/n/.test(u.replace(/\\[a-z]+/g,'')))continue;k++;const [l,r]=u.replace(/\\quad.*$/,'').split('=');if(/^t/.test(l))for(const x of [.4,3])assert.ok(nah(wert(r,x,m,n),m*x+n),z);else assert.ok(nah(wert(l,0,m,n),wert(r,0,m,n)),z);
      const st=u.match(/\\quad \|(.+)$/);if(st)assert.ok(nah(zahl(st[1].replace(/^\+/,'')),-m*w),'Strich '+z)}assert.ok(k>=2);const ein=t.sol[t.sol.findIndex(z=>z.startsWith('Setze den Punkt'))+1];assert.ok(ein.includes(w<0?'('+w+')':w?String(w):'\\cdot 0')||m===1&&ein.includes('='+w+'+n'),'Einsetzen fehlt: '+ein);
    const T=[...s.matchAll(/\$t(?:_\d)?\(x\)=([^$n]+)\$/g)].map(q=>q[1]).filter(q=>!q.includes("f'"));assert.equal(T.length,d===2?4:1);for(const u of T.slice(0,3))for(const x of [-1.5,0,2])assert.ok(nah(wert(u,x),m*x+n),u);if(d===2)assert.ok(s.includes("$t_1(x)=f'("+w+')\\cdot (x-('+w+'))+f('+w+')$'));
    if(d){const a=t.sol.findIndex(z=>z.startsWith("$f''(x)=")),e=t.sol.findIndex(z=>/liegt ein Wendepunkt/.test(z));gleichung(t.sol.slice(a,e),F["f''"]);assert.equal(wenden(t,F).length,d);assert.doesNotMatch(t.sol.join('\n'),/Links-Rechts|Rechts-Links/)}
    if(!d){assert.ok(t.q.includes('$W('+w+'|'+Math.round(F.f(w))+')$'));assert.equal(t.sol.at(-1),'$t(x)='+T[0]+'$')}
    if(d===2){const v=E.find(x=>!nah(x,w)),z=-n/m,g=2*Math.abs(z),A=g*Math.abs(n)/2;for(const x of [-1.5,0,2])assert.ok(nah(wert(T[3],x),R(v)*(x-v)+F.f(v)),T[3]);
      gleichung(t.sol.slice(t.sol.indexOf('Schnittpunkte mit der x-Achse:')).filter(q=>!/^\$A=/.test(q)),x=>m*x+n);assert.ok(nah(zahl(s.match(/ist \$x_2=(.+?)\$/)[1]),-z));
      const c=s.match(/Grundseite: \$(.+?)\$/)[1].split('=').map(zahl);assert.ok(c.every(q=>nah(q,g)));const h=s.match(/bei \$(.+?)\$\. Die Höhe ist \$(.+?)\$/);assert.ok(nah(zahl(h[1]),n)&&nah(zahl(h[2]),Math.abs(n)));
      for(const q of t.sol.filter(q=>q.startsWith('$A=')))assert.ok(nah(zahl(q.slice(3,-1)),A),q);assert.ok(nah(zahl(t.sol.at(-1).match(/\$(.+?)\$/)[1]),A))}
  },
};
/* Stellen mit Vorzeichenwechsel von f″ und ihre Art. Jeder Satz dazu muss stimmen */
const c03=[0,0],d03=new Set();                                       // welche Fälle in D03 Basis vorkommen
function wenden(t,F){
  const D=F["f''"],E=extremstellen(D).map(([x,v])=>[x,v>0?'Links-Rechts':'Rechts-Links']);
  // Dritte Ableitung: < 0 heißt Links-Rechts, > 0 heißt Rechts-Links, ≠ 0 genügt, wenn die Art nicht gefragt ist
  const l3=saetze(t,/^\$f'''\((.+?)\)=.*?(<0|>0|\\neq 0)\$\. Bei \$(.+?)\$ liegt ein (?:(Links-Rechts|Rechts-Links)-)?Wendepunkt\.$/).map(m=>{assert.equal(m[1],m[3]);const e=E.find(e=>nah(e[0],zahl(m[1])));assert.ok(e,m[0]);if(m[4])assert.equal(m[4],m[2]==='<0'?'Links-Rechts':'Rechts-Links');else assert.equal(m[2],'\\neq 0');return [zahl(m[1]),m[4]||e[1]]});
  const l=t.sol.map(z=>z.match(/^\$f''\$ wechselt bei \$(.+?)\$ (von \S+ zu \S+)\. Dort liegt ein (\S+)-Wendepunkt\.$/)).filter(Boolean).map(m=>[zahl(m[1]),m[3]]).concat(l3);
  wechselSaetze(t,D,"f''");if(!['D03','D05'].includes(t.typ)||l.length)assert.deepEqual(l.sort((a,b)=>a[0]-b[0]),E);
  return E;
}
const funktionen=f=>{const a=ab(f),b=ab(a);return {f,"f'":a,"f''":b,"f'''":ab(b)}};
function check(t,d){
  // pq-Formel: x_{1;2} steht vor der Formel und beim Einsetzen, die Zeile danach beginnt mit = (Paul, 24.12.2026)
  t.sol.forEach((z,i)=>{if(/^\$x_\{\d;\d\}=-\\frac\{p\}/.test(z)){const n=z.slice(0,9);assert.ok(n.endsWith('=')&&t.sol[i+1].startsWith(n)&&t.sol[i+2].startsWith('$=')&&/^\$x_\d=/.test(t.sol[i+3]),'pq-Formel')}});
  assert.ok(!/x_\{?\d,|x_1,|(?<!y-)Achsenabschnitt/.test([t.q,...t.sol].join('\n')),'Schreibweise');
  t={...t,sol:ganz(t.sol)};
  if(t.typ==='D04'){const um=s=>s.replace(/\$([^$]+)\$/g,(m,f)=>'$'+f.replace(/(\\[a-z]+)|t/g,(z,b)=>b||'x')+'$');t={...t,q:um(t.q),sol:t.sol.map(um)}}   // t als x lesen
  const q=n=>formeln(t.q).find(z=>z.startsWith(n+'(x)='))?.slice(n.length+4),ft=q('f'),f1=q("f'"),f2=q("f''"),rt=q('r');
  const P=u=>polynom(x=>wert(u,x)),F=ft?funktionen(P(ft)):f1?{"f'":P(f1),"f''":ab(P(f1))}:f2?{"f''":P(f2),"f'''":ab(P(f2))}:rt?{r:P(rt)}:{};
  if(ft||f1||f2||rt)zeilen(t,F);
  // Vor jeder Gleichung 0=… steht, welche Ableitung 0 werden soll
  t.sol.forEach((z,i)=>{const m=z.match(/^(?:Notwendige )?[Bb]edingung: \$(f'+)\([xt]\)=0\$$/i);if(/^(Notwendige B|B)edingung/.test(z))assert.ok(m&&t.sol[i+1].startsWith('$0='),z);if(m){const r=formeln(t.sol[i+1])[0].replace(/\\quad.*$/,'').slice(2);for(const x of [-1.7,.6,2.9])assert.ok(nah(F[m[1]](x),wert(r,x)),t.sol[i+1])}});
  if(!(t.typ==='C04'&&d!==1)&&!(t.typ==='D03'&&d!==1)&&!(t.typ==='D04'&&!d)&&!(t.typ==='D05'&&!d))assert.ok(t.sol.some(z=>/^(Notwendige B|B)edingung: /.test(z)),'Bedingung fehlt');
  // Extrempunkte und Wendepunkte: erst die notwendige, dann die hinreichende Bedingung
  const nw=t.sol.findIndex(z=>z.startsWith('Notwendige Bedingung')),hin=t.sol.findIndex(z=>z.startsWith('Hinreichende Bedingung'));
  assert.equal(nw>=0&&hin>nw,['C02','D02'].includes(t.typ)||t.typ==='D03'&&d===1||['D04','D05'].includes(t.typ)&&d>0,'notwendig und hinreichend');assert.equal(nw<0,hin<0);
  saetzePruefen(t,F);PRUEF[t.typ](t,d,F);
}
/* Sätze mit Zahlen, die in den einzelnen Prüfungen oben nicht vorkommen. Jeder muss zur Aufgabe passen */
function saetzePruefen(t,F){
  const s=t.sol.join('\n'),D=F["f'"],q=t.q.replace(/\{,\}/g,'.'),I=[...q.matchAll(/([[(])(-?\d+);(-?\d+)([\])])/g)].map(lies),rand=(x,zu)=>I.some(i=>i.a===x&&(i.l==='[')===zu||i.b===x&&(i.r===']')===zu);
  for(const z of t.sol){
    let m;const soll=(re,f)=>{if(m=z.match(re)){const v=f(...m.slice(1));assert.ok(v,z)}};
    if(z.startsWith('Ein Produkt'))assert.equal(z,'Ein Produkt ist $0$, wenn ein Faktor $0$ ist.');
    if(z.startsWith('Das Quadrat'))assert.match(z,/^Das Quadrat ist nie negativ\. (Am kleinsten ist es, wenn die Klammer \$0\$ ist\.|Davor steht ein Minus\. Am größten ist \$r\(x\)\$ also, wenn die Klammer \$0\$ ist\.)$/);
    soll(/^Der Graph (steigt|fällt) also bis \$(.+?)\$ und (steigt|fällt) danach/,(a,x,b)=>{const w={steigt:1,'fällt':-1};return nah(D(zahl(x)),0)&&wechsel(D,zahl(x)).join()===[w[a],w[b]].join()});
    soll(/^Die Stelle \$(.+?)\$ liegt (nicht )?im Intervall/,(x,n)=>nah(D(zahl(x)),0)&&(I[0].a<zahl(x)&&zahl(x)<I[0].b)===!n);
    soll(/^Der Rand \$(.+?)\$ gehört (nicht )?zum/,(x,n)=>rand(zahl(x),!n));
    soll(/^Nähert sich \$x\$ diesem Rand, nähert sich \$f\(x\)\$ der Zahl \$(.+?)\$/,y=>[I[0].a,I[0].b].some(x=>rand(x,false)&&nah(F.f(x),zahl(y))));
    soll(/^Die Zahl \$(.+?)\$ am offenen Rand ändert daran nichts, denn sie liegt zwischen \$(.+?)\$ und \$(.+?)\$/,(y,a,b)=>zahl(a)<zahl(y)&&zahl(y)<zahl(b)&&[a,b].every(w=>s.includes('Wert ist $'+w+'$')));
    soll(/Der Wert \$(.+?)\$ kommt trotzdem vor, denn es ist auch \$f\((.+?)\)=/,(y,x)=>nah(F.f(zahl(x)),zahl(y))&&(rand(zahl(x),true)||I[0].a<zahl(x)&&zahl(x)<I[0].b));
    soll(/^Beide Ränder sind gleich weit/,()=>nah(F.f(I[0].a),F.f(I[0].b)));
    soll(/^Weiter weg vom Scheitelpunkt liegt \$(.+?)\$\. (.+)$/,(x,rest)=>{const o=I[0].a===zahl(x)?I[0].b:I[0].a,h=nullstellen(D)[0],y=formeln(rest).find(u=>u!=='f(x)');return Math.abs(zahl(x)-h)>Math.abs(o-h)&&nah(F.f(zahl(x)),zahl(y))&&rand(zahl(x),!/runde/.test(rest))});
    soll(/^Im Intervall lieg(?:t|en) (.+)\. Nicht im Intervall lieg(?:t|en) (.+)\.$/,(a,b)=>{const n=nullstellen(D),l=w=>formeln(w).map(zahl),in_=n.filter(x=>x>I[0].a&&x<I[0].b);return l(a).join()===in_.join()&&l(b).join()===n.filter(x=>x<I[0].a||x>I[0].b).join()&&l(a).length+l(b).length===n.length});
    soll(/^Der (größte|kleinste) Wert ist \$(.+?)\$\. Alle Zahlen dazwischen/,(a,y)=>{const w=[I[0].a,I[0].b].map(F.f);return nah(zahl(y),Math[a==='größte'?'max':'min'](...w))});
    soll(/^Der Scheitelpunkt ist .*\. Die Parabel ist nach (oben|unten) geöffnet\. \$(.+?)\$ ist also der (kleinste|größte) Wert/,(a,y,b)=>(F.f(99)>0)===(a==='oben')&&(a==='oben')===(b==='kleinste')&&nah(F.f(nullstellen(D)[0]),zahl(y)));
    soll(/^Einen (kleinsten|größten) Wert gibt es nicht\. Alle (kleineren|größeren) Zahlen/,(a,b)=>a.slice(0,2)===b.slice(0,2)&&(F.f(99)<0)===(a==='kleinsten'));
    soll(/^Der Scheitelpunkt ist \$S\((.+?)\|(.+?)\)\$/,(x,y)=>nah(D(zahl(x)),0)&&nah(F.f(zahl(x)),zahl(y)));
    soll(/Das ist also der (kleinste|größte) Wert\.$/,a=>(F.f(99)>0)===(a==='kleinste'));
    soll(/^\$x\^2\$ ist in beiden Teilen (.+?)\. \$f'\$ ist dort also (.+?), der Graph (.+?)\./,(a,b,c)=>a==='positiv'&&vorz(D,1.5)===WORT[b]&&(b==='positiv')===(c==='steigt'));
    soll(/^Für negative \$x\$ ist \$f'\$ (.+?), der Graph (.+?)\. Für positive \$x\$ ist \$f'\$ (.+?), der Graph (.+?)\./,(a,b,c,e)=>vorz(D,-1.5)===WORT[a]&&vorz(D,1.5)===WORT[c]&&(a==='positiv')===(b==='steigt')&&(c==='positiv')===(e==='steigt'));
    soll(/^Steigung im Wendepunkt \$W\((.+?)\|(.+?)\)/,(x,y)=>nah(F.f(zahl(x)),zahl(y))&&nah(F["f''"](zahl(x)),0));
    soll(/^Wendepunkt: \$W\((.+?)\|(.+?)\)/,(x,y)=>nah(F.f(zahl(x)),zahl(y))&&nah(F["f''"](zahl(x)),0));
    soll(/^Bei \$(.+?)\$ bleibt \$f'\$ (positiv|negativ)\. .* der Graph (steigt|fällt) einfach weiter/,(x,a,b)=>nah(D(zahl(x)),0)&&wechsel(D,zahl(x)).every(v=>v===WORT[a])&&(a==='positiv')===(b==='steigt'));
    soll(/^\$f'\$ wechselt bei \$(.+?)\$ .*(?:Dort liegt ein|einen|den) (Hochpunkt|Tiefpunkt)/,(x,a)=>nah(D(zahl(x)),0)&&(wechsel(D,zahl(x))[0]>0)===(a==='Hochpunkt'));
  }
}
const neu=require('./kurven-neu.js')({js,nah,formeln,polynom,ab,nullstellen,gleichung,zahl}),alt=typ=>/^[CD]/.test(typ),pruefe=(t,d)=>alt(t.typ)?check(t,d):neu(t,d);
const zahlen=svg=>[...svg.matchAll(/<text[^>]*>([^<]*)</g)].map(m=>m[1]);
module.exports=function(){
  let count=0;
  for(const b of MT.types)for(let d=0;d<3;d++){
    const seen=new Set();
    for(let i=0;i<250;i++){
      const t=MT.oneTask(b.id,d,i*7919+d);seen.add(t.q);
      try{
        pruefe(t,d);count++;if(!t.graph)continue;
        const g=MTB.svg(t.graph);assert.ok(!/NaN|Infinity|undefined/.test(g+MTB.text(t.graph)),'Bild');
        const [,w,h]=g.match(/width:([\d.]+)mm;height:([\d.]+)mm/).map(Number);assert.ok(w<=130&&h<=80,'Bild zu groß: '+w+' × '+h);
        const c=g.match(/<svg x="([\d.-]+)" y="([\d.-]+)" width="([\d.]+)" height="([\d.]+)"/).slice(1).map(Number);for(const [,x,y] of g.matchAll(/<circle cx="([\d.-]+)" cy="([\d.-]+)"/g))assert.ok(+x>=c[0]&&+x<=c[0]+c[2]&&+y>=c[1]&&+y<=c[1]+c[3],'Punkt außerhalb des Bildes');
        if(alt(b.id))assert.equal((g.match(/<circle/g)||[]).length,['punkte','intervall','menge','verlauf','sach'].includes(t.graph.art)?t.graph.p.length+(t.graph.offen||[]).length+(t.graph.art==='punkte'?(t.graph.flach||[]).length:0)+(t.graph.ganz?t.graph.b[0].slice(0,2).filter(x=>isFinite(x)&&x!==t.graph.p[0][0]).length:0):t.graph.w.length+[t.graph.flach??[]].flat().length);
      }catch(e){e.message=b.id+' Stufe '+d+' Nr. '+i+'\n'+t.q+'\n'+t.sol.join('\n')+'\n'+e.message;throw e}
    }
    assert.ok(seen.size>=25,b.id+' Stufe '+d+': nur '+seen.size+' verschiedene Aufgaben');
  }
  assert.deepEqual([...d03].sort(),['extrem','ja','steigung'],'D03 Basis: Fälle mit und ohne Sattelpunkt');
  assert.ok(c03[1]>50&&c03[0]>1.5*c03[1],'C03 Experte: offene Intervalle sind der Sonderfall');
  // Skizze auf dem Blatt: nur C01 Basis, ohne Zahlen
  for(const b of MT.types)for(let d=0;d<3;d++){const g=MT.oneTask(b.id,d,7).graph||{};assert.equal(!!g.blatt,b.id==='C01'&&!d);if(g.blatt)assert.ok(zahlen(MTB.aufgabe(g)).every(z=>!/\d/.test(z)))}
  // Die allgemeine Skizze enthält keine Zahlen
  for(const b of MT.types.filter(b=>MTB.hat(b.id)))for(let d=0;d<3;d++)assert.ok(zahlen(MTB.skizze(b.id,d,MT.oneTask(b.id,d,7))).every(z=>!/\d/.test(z))&&/gehört nicht zu den Zahlen/.test(MTB.skizzeText(b.id,d)));
  const da=[...new Set(MT.types.map(t=>t.block))];
  for(let c=0;c<100;c++)assert.equal(!!MT.decode(MT.encode({choice:c,d:0,c:0,seed:0})),c===0||da.includes(c)||MT.types.some(t=>t.choice===c),'Auswahl '+c);
  for(const choice of [0,...da,...MT.types.map(t=>t.choice)])for(let d=0;d<3;d++)for(let c=0;c<4;c++)for(const seed of [0,1,41,500,MT.VAR-1]){
    const s={choice,d,c,seed},code=MT.encode(s);
    assert.match(code,/^\d{6}$/);assert.deepEqual(MT.decode(code),s);
    const sheet=MT.makeSheet(s),seen=new Set();assert.equal(sheet.code,code);
    // a) und b) führen nie auf dieselbe Gleichung
    for(const g of sheet.groups){const [a,b]=g.items.map(t=>t.sol[t.sol.findIndex(z=>/edingung: /.test(z))+1]);if(g.items[0].sol.some(z=>/edingung: /.test(z)))assert.notEqual(a,b,'gleiche Rechnung in '+code)}
    for(const g of sheet.groups)for(const t of g.items){const b=MT.byId[t.typ];assert.ok(!choice||choice===b.block||choice===b.choice);assert.equal(t.typ,g.typ);seen.add(t.q);pruefe(t,d);count++}
    assert.equal(seen.size,MT.CNT[c],'doppelte Aufgabe in '+code);
  }
  count+=require('../doppelt.js')(MT.types,KASTEN);
  return {name:'Funktionsuntersuchung',count,bad:0};
};
if(require.main===module)console.log(module.exports());
