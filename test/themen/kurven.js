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
/* Aus sieben Werten die Vorfaktoren des Polynoms bestimmen (Gauß), an anderen Stellen prüfen. Danach lässt sich genau ableiten */
function polynom(f){
  const M=[-3,-2,-1,0,1,2,3].map(x=>[...Array(7)].map((_,e)=>x**e).concat(f(x)));
  for(let i=0;i<7;i++){let p=i;for(let j=i;j<7;j++)if(Math.abs(M[j][i])>Math.abs(M[p][i]))p=j;[M[i],M[p]]=[M[p],M[i]];
    for(let j=0;j<7;j++)if(j!==i){const q=M[j][i]/M[i][i];for(let k=i;k<8;k++)M[j][k]-=q*M[i][k]}}
  const c=M.map((z,i)=>+(z[7]/z[i]).toFixed(7)+0);while(c.length>1&&!c.at(-1))c.pop();
  const g=horner(c);for(const x of [-4.5,3.7,5])assert.ok(Math.abs(g(x)-f(x))<1e-3,'kein Polynom');return g;
}
const horner=c=>Object.assign(x=>{let s=0;for(let i=c.length-1;i>=0;i--)s=s*x+c[i];return s},{c});
const ab=f=>{const {c}=f.c?f:polynom(f);return horner(c.length>1?c.slice(1).map((v,e)=>v*(e+1)):[0])};
/* Alle Nullstellen als Vielfache von 1/60, dazu jeder Vorzeichenwechsel */
const NST=new Map();
function nullstellen(g){
  const k=g.c&&g.c.join();if(k&&NST.has(k))return NST.get(k);
  const l=[];for(let i=-900;i<=900;i++)if(Math.abs(g(i/60))<1e-7)l.push(i/60);
  let vor=0;for(let i=-1500;i<=1500;i++){const a=(i+.5)/100,v=g(a);if(v*vor<0)assert.ok(l.some(x=>Math.abs(x-a)<.02),'Nullstelle fehlt bei '+a);vor=v}
  if(k)NST.set(k,l);return l;
}
const vorz=(g,x)=>Math.sign(Math.abs(g(x))<1e-9?0:g(x)), wechsel=(g,x)=>[vorz(g,x-.01),vorz(g,x+.01)];
const zahl=s=>wert(s), WORT={positiv:1,negativ:-1}, VON={'von minus zu plus':[-1,1],'von plus zu minus':[1,-1]};
const IV=/\$\{x\\in ([[(])(-\\infty|[^;$]+);(\\infty|[^\])$]+)([\])])\}\$/;
const lies=([,l,a,b,r])=>({l,r,a:a==='-\\infty'?-Infinity:zahl(a),b:b==='\\infty'?Infinity:zahl(b)});

/* Zeilen einer Rechenkette (= …) bekommen ihre linke Seite zurück */
function ganz(sol){
  let links='',vor='';
  return sol.map(z=>{
    if(z.startsWith('$=')){assert.ok(links,'Rechenkette ohne Anfang: '+z);return '$'+links+z.slice(1)}
    const l=z.match(/^\$((?:[ftrgwA-Z]'*(?:\([^x=)]*\))?|x_\{?[\d,]+\}?|m|n))=/)?.[1];
    if(l){assert.notEqual(l,vor,'linke Seite wiederholt: '+z);links=l}vor=l||'';return z});
}
/* F = { f, f', f'', f''' }, dazu weitere Namen. Prüft jede Formel der Form name(…)=…=… und die Wörter dahinter */
function zeilen(t,F){
  let n=0;
  for(const z of t.sol.concat(t.q.split('\n')))assert.ok(!/NaN|undefined|null|--|\+-|\+\+|(^|[^\d{,}])1x|(^|[^\d},])0x|Hochzahl|Scheitelstelle|Hochachse|Wurzelstelle/.test(z),z);
  for(const z of t.sol)for(const u of formeln(z)){
    const m=u.replace(/\\quad.*$/,'').match(/^([a-zA-Z]'*)\((.+?)\)=(.+)$/);if(!m||!F[m[1]])continue;n++;
    const g=F[m[1]],teile=m[3].split('=');
    if(m[2]==='x'||m[2]==='t'){for(const w of teile)for(const x of [-1.3,.4,2.2,3.1])assert.ok(nah(g(x),wert(w,x)),z);continue}
    const x=zahl(m[2]);for(const w of teile)assert.ok(nah(g(x),wert(w)),z+' soll '+g(x));
    const v=z.match(/(?:\$ ist|, also) (positiv|negativ)/);if(v&&z.indexOf(u)<v.index)assert.equal(vorz(g,x),WORT[v[1]],z);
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
    else if(m=rein.match(/^x_\{\d,\d\}=(.+)$/)){
      if(m[1].includes('{p}'))return;
      const [a,b]=m[1].split('\\pm');assert.ok(nah(zahl(a),-pq[0]/2)&&nah(zahl(b)**2,pq[0]**2/4-pq[1]),z);
    }
    if(!strich||!/x/.test(rein))return;
    const [l,r]=rein.split('='),[L,Rr]=formeln(sol[i+1])[0].replace(/\\quad.*$/,'').split('=');p=(a,b,x)=>assert.ok(nah(a,wert(b,x)),'Strich '+z+' → '+sol[i+1]);
    if(/ausklammern/.test(strich)){for(const x of [-1.7,.6,2.9])p(wert(r,x),Rr,x);assert.ok(wert(strich.match(/^\\,(.+)\\text/)[1],1)!==0);return}
    if(/sqrt/.test(strich)){                                      // x²=Zahl, x²=0 oder (x−p)²=0
      const c=[l,r].find(s=>/x/.test(s)),k=wert([l,r].find(s=>!/x/.test(s))),w=Math.sqrt(k);assert.ok(Number.isInteger(w),z);
      if(/\(/.test(c)){for(const x of [-1.7,2.9])assert.ok(nah(wert(c,x),wert(Rr,x)**2),z);return}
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
    if(m=z.match(/bleibt(?: \$\S+\$)? (positiv|negativ)\. (?:Bei \$(.+?)\$ liegt|Dort beginnt)/)){const x=zahl(m[2]??z.match(/^Bei \$(.+?)\$/)[1]);assert.deepEqual(wechsel(g,x),[WORT[m[1]],WORT[m[1]]],z)}
  }
  return da;
}
/* Probestellen: links und rechts jeder genannten Stelle, in jedem Bereich eine */
function proben(t,n,xs){
  const p=t.sol.map(z=>z.match(RegExp("^\\$"+n+"\\(([^x)]+)\\)=.*, also"))).filter(Boolean).map(m=>zahl(m[1])).sort((a,b)=>a-b);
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
    for(const m of saetze(t,/^\$f''\((.+?)\)=.*\$ ist (positiv|negativ)\. Bei \$(.+?)\$ liegt ein (Hochpunkt|Tiefpunkt)\.$/)){assert.equal(m[1],m[3]);assert.equal(m[4],E.find(e=>nah(e[0],zahl(m[1])))[1]>0?'Hochpunkt':'Tiefpunkt')}
    if(d)assert.equal((s.match(/liegt ein (Hoch|Tief)punkt/g)||[]).length,E.length);
    if(d===2)for(const x of nst.filter(x=>!E.some(e=>e[0]===x))){assert.ok(nah(F["f''"](x),0)&&s.includes('Bei $'+x+'$ liegt kein Extrempunkt.'));const [u,v]=saetze(t,/^\$f'\((.+?)\)=.*, also/).map(m=>zahl(m[1]));assert.ok(u<x&&v>x&&!nst.some(y=>y>u&&y<v&&y!==x),'Probestellen')}
    wechselSaetze(t,D,"f'");
  },
  C01(t,d,F){
    const D=F["f'"],nst=gleichung(t.sol,D),E=extremstellen(D);proben(t,"f'",nst);
    assert.deepEqual(wechselSaetze(t,D,"f'").sort((a,b)=>a-b),E.map(e=>e[0]));
    for(const m of saetze(t,/wechselt bei \$(.+?)\$.*hat \$f\$ einen (Hochpunkt|Tiefpunkt)/))assert.equal(m[2],E.find(e=>nah(e[0],zahl(m[1])))[1]>0?'Hochpunkt':'Tiefpunkt');
    assert.equal(intervalle(t.sol.at(-1),D,{steigt:1,'fällt':-1}),E.length+1);assert.equal(nst.length>E.length,d===2);assert.equal(/f'\(x\)=/.test(t.q),d!==1);
  },
  C03(t,d,F){
    const i=lies(t.q.match(/Intervall \$([[(])(.+?);(.+?)([\])])\$/)),nst=gleichung(t.sol,F["f'"]),s=t.sol.join('\n'),W=werte(F.f,i),innen=nst.filter(x=>x>i.a&&x<i.b);
    assert.equal(innen.length,[0,2,1][d]);assert.equal(i.l+i.r==='[]',d<2);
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
    assert.equal(D.length,d===2?2:1);
    /* Jeder Wert auf einem Raster: genau dann in der Menge, wenn ihn f annimmt */
    const W=D.map(i=>werte(F.f,i)),drin=y=>W.some(w=>(y>w.min.y+1e-9||w.min.an&&nah(y,w.min.y))&&(y<w.max.y-1e-9||w.max.an&&nah(y,w.max.y)));
    const steht=y=>ist.some(i=>(y>i.a+1e-9||i.l==='['&&nah(y,i.a))&&(y<i.b-1e-9||i.r===']'&&nah(y,i.b)));
    for(let y=-300;y<=300;y++)assert.equal(steht(y/4),drin(y/4),letzte+' bei '+y/4);
    for(const i of ist)for(const y of [i.a,i.b])if(isFinite(y))for(const e of [-1e-4,0,1e-4])assert.equal(steht(y+e),drin(y+e),letzte+' bei '+y);
    if(d)gleichung(d===2?[]:t.sol,d===2?()=>1:F["f'"]);else assert.ok(t.sol.includes('$x='+nullstellen(F["f'"])[0]+'$'));
    if(d===2){assert.equal(ist.length===2,t.sol.at(-1).includes('ist eine Lücke'));for(const m of saetze(t,/^Das ergibt die Werte \$(.+?)\$/))assert.ok(letzte.includes(m[1])||ist.length===1);
      for(const [j,w] of W.entries()){const m=[...saetze(t,/^Das ergibt die Werte \$(.+?)\$/)[j][1].matchAll(teil)].map(lies)[0];assert.ok(nah(m.a,w.min.y)&&nah(m.b,w.max.y));assert.equal(m.l==='[',w.min.an);assert.equal(m.r===']',w.max.an)}}
  },
  /*BEREICH-D*/
};
const funktionen=f=>{const a=ab(f),b=ab(a);return {f,"f'":a,"f''":b,"f'''":ab(b)}};
function check(t,d){
  t={...t,sol:ganz(t.sol)};
  const q=n=>formeln(t.q).find(z=>z.startsWith(n+'(x)='))?.slice(n.length+4),ft=q('f'),f1=q("f'"),f2=q("f''");
  const P=u=>polynom(x=>wert(u,x)),F=ft?funktionen(P(ft)):f1?{"f'":P(f1),"f''":ab(P(f1))}:f2?{"f''":P(f2)}:{};
  if(ft||f1||f2)zeilen(t,F);
  PRUEF[t.typ](t,d,F);
}
const zahlen=svg=>[...svg.matchAll(/<text[^>]*>([^<]*)</g)].map(m=>m[1]);
module.exports=function(){
  let count=0;
  for(const b of MT.types)for(let d=0;d<3;d++){
    const seen=new Set();
    for(let i=0;i<250;i++){
      const t=MT.oneTask(b.id,d,i*7919+d);seen.add(t.q);
      try{
        check(t,d);
        const g=MTB.svg(t.graph);assert.ok(!/NaN|Infinity|undefined/.test(g+MTB.text(t.graph)),'Bild');
        const [,w,h]=g.match(/width:([\d.]+)mm;height:([\d.]+)mm/).map(Number);assert.ok(w<=130&&h<=80,'Bild zu groß: '+w+' × '+h);
        assert.equal((g.match(/<circle/g)||[]).length,['punkte','intervall','menge','verlauf'].includes(t.graph.art)?t.graph.p.length+(t.graph.offen||[]).length+(t.graph.art==='punkte'?(t.graph.flach||[]).length:0):t.graph.w.length+[t.graph.flach??[]].flat().length);
      }catch(e){e.message=b.id+' Stufe '+d+' Nr. '+i+'\n'+t.q+'\n'+t.sol.join('\n')+'\n'+e.message;throw e}
      count++;
    }
    assert.ok(seen.size>=25,b.id+' Stufe '+d+': nur '+seen.size+' verschiedene Aufgaben');
  }
  // Die allgemeine Skizze enthält keine Zahlen
  for(const b of MT.types)assert.ok(zahlen(MTB.skizze(b.id)).every(z=>!/\d/.test(z))&&/gehört nicht zu den Zahlen/.test(MTB.skizzeText(b.id)));
  const da=[...new Set(MT.types.map(t=>t.block))];
  for(let c=0;c<100;c++)assert.equal(!!MT.decode(MT.encode({choice:c,d:0,c:0,seed:0})),c===0||da.includes(c)||MT.types.some(t=>t.choice===c),'Auswahl '+c);
  for(const choice of [0,...da,...MT.types.map(t=>t.choice)])for(let d=0;d<3;d++)for(let c=0;c<4;c++)for(const seed of [0,1,41,500,MT.VAR-1]){
    const s={choice,d,c,seed},code=MT.encode(s);
    assert.match(code,/^\d{6}$/);assert.deepEqual(MT.decode(code),s);
    const sheet=MT.makeSheet(s),seen=new Set();assert.equal(sheet.code,code);
    for(const g of sheet.groups)for(const t of g.items){const b=MT.byId[t.typ];assert.ok(!choice||choice===b.block||choice===b.choice);assert.equal(t.typ,g.typ);seen.add(t.q);check(t,d);count++}
    assert.equal(seen.size,MT.CNT[c],'doppelte Aufgabe in '+code);
  }
  count+=require('../doppelt.js')(MT.types,KASTEN);
  return {name:'Funktionsuntersuchung',count,bad:0};
};
if(require.main===module)console.log(module.exports());
