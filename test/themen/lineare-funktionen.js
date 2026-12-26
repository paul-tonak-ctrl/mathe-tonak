/* Lineare Funktionen (Klasse 8). Liest nur den gedruckten Text, die Wertetabelle und das gezeichnete Bild und rechnet unabhängig vom Generator nach. */
const fs=require('fs'),path=require('path'),assert=require('node:assert/strict');
const MT=require('../../src/themen/lineare-funktionen/gen.js'),TT=require('../../src/shared/terme.js');
global.MTK=require('../../src/shared/koord.js');
const MTB=require('../../src/themen/lineare-funktionen/bilder.js');
const KASTEN=new Function(fs.readFileSync(path.join(__dirname,'../../src/themen/lineare-funktionen/kasten.js'),'utf8')+';return KASTEN')();
const nah=(a,b,e=1e-6)=>Math.abs(a-b)<e;
/* TeX → Zahl; env: Werte der Buchstaben */
const terme=new Map();
function wert(t,env={}){
  let f=terme.get(t);
  if(!f){
    let e=t.replace(/\{,\}/g,'.').replace(/\\cdot/g,'*').replace(/\\left|\\right/g,'').replace(/\s/g,'');
    for(let v;v!==e;){v=e;e=e.replace(/\\d?frac\{([^{}]*)\}\{([^{}]*)\}/,'(($1)/($2))')}
    e=e.replace(/([0-9)])(?=[a-z(])/g,'$1*').replace(/([a-z])(?=\()/g,'$1*');
    assert.match(e,/^[0-9a-z().+*\/-]+$/,t+' → '+e);
    f=Function('e','with(e){return '+e.replace(/--/g,'- -')+'}');terme.set(t,f);
  }
  return f(env);
}
const formeln=s=>[...s.matchAll(/\$([^$]+)\$/g)].map(m=>m[1]);
/* „Bei $x=5$ …“ nennt nur eine Stelle und ist keine Rechnung */
const rechnung=l=>formeln(/^(Bei|Gehe bei|Vergleiche bei) /.test(l)?l.replace(/^(Bei|Gehe bei|Vergleiche bei) \$[xy]=[^$]*\$/,''):l);
const zahlen=s=>formeln(s).filter(f=>/^-?[\d{},]+$|^-?\\d?frac\{\d+\}\{\d+\}$/.test(f)).map(f=>wert(f));
const punkte=s=>[...s.matchAll(/\$([A-Z]?)(?:_y)?\(([^|$]+)\|([^$]+)\)\$/g)].map(m=>({n:m[1],x:wert(m[2]),y:wert(m[3])}));
/* Geraden aus dem Text: Name → [m, n], aus zwei eingesetzten Werten bestimmt */
function geraden(s){
  const G={};
  for(const f of formeln(s)){const m=f.match(/^([a-z])\(([xts])\)=(.+)$/);if(!m||/[a-z]/.test(m[3].replace(/\\d?frac|\\cdot/g,'').replaceAll(m[2],'')))continue;
    const w=x=>wert(m[3],{[m[2]]:x}),n=w(0);assert(nah(w(3)-n,3*(w(1)-n)),'nicht linear '+f);G[m[1]]??=[w(1)-n,n]}   // die erste Angabe gilt, f(x)=9 danach ist nur ein Wert
  return G;
}
/* Jede Rechenzeile: „a = b = c“ muss stimmen, Funktionsnamen werden mit der Geraden der Aufgabe ausgerechnet */
function zeile(l,G,env){
  let n=0;
  for(const f of rechnung(l)){
    const [kern]=f.split('\\quad');
    if(/_|\\le|\\ne|[<>|]/.test(kern)||!/=|\\approx/.test(kern))continue;
    const rund=/\\approx/.test(kern);let W;
    try{W=kern.split(/=|\\approx/).map(t=>{const m=t.trim().match(/^([a-z])\((.+)\)$/);if(!m||!G[m[1]])return wert(t,env);const v=wert(m[2],env);return G[m[1]][0]*v+G[m[1]][1]})}catch(e){if(e instanceof ReferenceError)continue;throw e}   // Buchstabe ohne Wert
    if(W.some(v=>v===undefined||Number.isNaN(v)))continue;
    for(const v of W)assert(nah(v,W[0],rund?.051:1e-6),'Rechenzeile falsch: '+l);n++;
  }
  return n;
}
const enden=(t,re)=>assert.match(t.sol.at(-1),re),letzteG=t=>Object.values(geraden(t.sol.slice().reverse().find(l=>/^\$f\(x\)=[^$]*\$/.test(l)&&Object.keys(geraden(l)).length)))[0];
/* Zeilen, die mit = beginnen, setzen die Rechnung darüber fort: linke Seite ergänzen */
const voll=sol=>{let l='';return sol.map(z=>{const m=z.match(/^\$(m|[fg]\([^x]+?\))=/);if(m){assert.notEqual(m[1],l,'linke Seite wiederholt: '+z);l=m[1]}else if(z.startsWith('$=')){assert(l,'Kette ohne Anfang: '+z);return '$'+l+z.slice(1)}else l='';return z})};
const linear=(x,y)=>x.every((v,k)=>k<2||nah((y[k]-y[0])*(x[1]-x[0]),(y[1]-y[0])*(v-x[0])));
const gleichG=(a,b)=>assert(nah(a[0],b[0])&&nah(a[1],b[1]),'Gerade '+a+' statt '+b);
const durch=(p,q)=>{const m=(q.y-p.y)/(q.x-p.x);return [m,p.y-m*p.x]};
const PRUEF={
  LF06(t,d){const {x,y}=t.tab,s=t.sol.at(-1);if(d<2){const ja=x.every((v,k)=>v?nah(y[k]/v,y.at(-1)/x.at(-1)):y[k]===0);assert.equal(/^Ja/.test(s),ja);if(ja)assert(nah(wert(formeln(s).at(-1).slice(2),{x:1}),y.at(-1)/x.at(-1)));return}
    const q=x.map((v,k)=>y[k]/v),j=q.findIndex((v,k)=>q.filter(w=>nah(v,w)).length===1),m=q[(j+1)%4];assert.equal(q.filter(w=>nah(w,m)).length,3);assert.deepEqual(zahlen(s).map(v=>+v.toFixed(4)),[x[j],+(m*x[j]).toFixed(4)])},
  LF12(t,d){const {x,y}=t.tab,s=t.sol.at(-1);if(d<2){const ja=linear(x,y);assert.equal(/^Ja/.test(s),ja);if(ja)assert(nah(wert(formeln(s)[0].slice(2)),(y[1]-y[0])/(x[1]-x[0])));return}
    assert(!linear(x,y));const g=geraden(t.q).f,passt=x.every((v,k)=>Math.round(g[0]*v)===y[k]);assert.equal(/^Die Funktion passt\./.test(s),passt);if(!passt)assert(x.some((v,k)=>Math.abs(g[0]*v-y[k])>1.2));
    assert.deepEqual(zahlen(t.sol.find(l=>/^Gerundet/.test(l))),x.map(v=>Math.round(g[0]*v)))},
  LF15(t,d,g){const l=t.sol.find(l=>/^\$m=/.test(l));gleichG(formeln(l).map(f=>wert(f.slice(2))),g.f);if(d===1)assert(nah(punkte(t.sol.at(-1))[0].y,g.f[1]))},
  LF18(t,d,g){if(d<2){for(const [n,[m]] of Object.entries(g))assert(t.sol.includes(`Der Graph von $${n}$ ${m>0?'steigt':m<0?'fällt':'verläuft waagerecht'}.`));return}
    const k=t.q.match(/f\(x\)=\(([^)]+)\)x/)[1],a=+formeln(t.sol.at(-1))[1].slice(2);assert.equal(wert(k,{a}),0);assert(wert(k,{a:a+1})>0&&wert(k,{a:a-1})<0);assert.equal(t.hilfen.length,4)},
  LF20(t,d,g){const x=wert(t.q.match(/\$f\((.+?)\)\$/)[1]);assert(nah(wert(t.sol.at(-1).split('=')[1].replace('$','')),g.f[0]*x+g.f[1]))},
  LF21(t,d,g){const w=[...t.q.matchAll(/f\(x\)=(-?[\d{},]+)\$/g)].map(m=>wert(m[1]));if(d<2)assert(nah(g.f[0]*wert(t.sol.at(-1).match(/x=([^$]+)/)[1])+g.f[1],w[0]));
    else for(const v of w)assert(t.sol.includes(`$f(x)=${v}$ gilt für ${v===g.f[1]?'alle':'kein'} $x$.`))},
  LF25(t,d,g){const P=punkte(t.q),bis=d===2?+t.q.match(/x\\le (\d+)/)[1]:99,auf=P.filter(p=>nah(g.f[0]*p.x+g.f[1],p.y)&&p.x<=bis);if(d<2)assert.equal(/^Ja/.test(t.sol.at(-1)),auf.length===1);else {assert.equal(auf.length,1);assert(t.sol.at(-1).startsWith(`Nur $${auf[0].n}$`))}},
  LF27(t,d,g){const p=punkte(t.sol.at(-1))[0];assert.equal(p.x,0);if(d<2)assert(nah(p.y,g.f[1]));else {const [l,r]=formeln(t.q).find(f=>f.includes('=')).split('=');assert(nah(wert(l,{x:0,y:p.y}),wert(r,{x:0,y:p.y})))}},
  LF29(t,d,g){assert(nah(g.f[0]*wert(t.sol.at(-1).match(/x=([^$]+)/)[1])+g.f[1],0))},
  LF37(t,d,g){if(d<2){assert(t.tab.leer);t.tab.x.forEach((x,k)=>assert(nah(t.tab.y[k],g.f[0]*x+g.f[1])));gleichG(t.graph.g[0],g.f);if(d)assert.deepEqual(t.graph.g[0].slice(3),[-2,4]);return}
    const {x,y}=t.tab,ok=[0,1,2,3,4].filter(j=>{const r=[0,1,2,3,4].filter(k=>k!==j);return linear(r.map(k=>x[k]),r.map(k=>y[k]))});assert.equal(ok.length,1);const j=ok[0],[a,b]=[0,1,2,3,4].filter(k=>k!==j),m=(y[b]-y[a])/(x[b]-x[a]);assert.deepEqual(zahlen(t.sol.at(-2)),[x[j],y[a]+m*(x[j]-x[a])]);gleichG(t.graph.g[0],[m,y[a]-m*x[a]])},
  LF24(t,d){const [m,n]=t.graph.g[0],a=+t.q.match(/f\((-?\d+)\)/)[1],w=wert(t.q.match(/f\(x\)=([^$]+)/)[1]),s=d===2?t.sol[2]:t.sol.at(-1),x=wert(s.match(/x=([^$]+)/)[1]);assert(nah(m*x+n,w));assert(nah(wert(s.match(/f\(-?\d+\)(?:=|\\approx )([^$]+)/)[1]),m*a+n,d===2?.051:1e-6));
    if(d<2)assert(Number.isInteger(m*a+n)&&Number.isInteger(x));else assert(Number.isInteger(x*2)&&!nah((m*a+n)*2%1,0));assert(!t.graph.p.some(p=>p[0]===a||nah(p[0],x)))},
  LF31(t,d){assert(nah(wert(formeln(d===2?t.sol.at(-1):t.sol.at(-1))[0].slice(2)),t.graph.g[0][0]));if(d===2)for(const p of punkte(t.q))assert(nah(t.graph.g[0][0]*p.x+t.graph.g[0][1],p.y))},
  LF39(t,d,g){gleichG(t.graph.g[0],g.f);for(const p of punkte(t.sol.join(' ')))assert(nah(g.f[0]*p.x+g.f[1],p.y));if(d===2)assert(Math.abs(g.f[1])>7&&t.graph.x.min>0)},
  LF41(t,d){gleichG(letzteG(t),t.graph.g[0]);assert.equal(t.graph.x.min>0,d===2)},
  LF42(t,d){const g=letzteG(t);t.tab.x.forEach((x,k)=>assert(nah(g[0]*x+g[1],t.tab.y[k])));assert.equal(t.tab.x.includes(0),d<2)},
  LF32(t,d){const P=punkte(t.q),m=durch(P[0],P.at(-1))[0];if(d===2)assert.equal(P[0].x,P[1].x);assert(nah(wert(t.sol.at(-1).match(/m=([^$]+)/)[1]),m))},
  LF45(t,d){const p=punkte(t.q)[0],g=letzteG(t);let m;if(d<2)m=wert(t.q.match(/m=([^$]+)/)[1]);else {const [b,h]=zahlen(t.q);m=(/steigt/.test(t.q)?1:-1)*h/b}gleichG(g,[m,p.y-m*p.x])},
  LF47(t,d){const [a,b]=punkte(t.q);gleichG(letzteG(t),durch(a,b));assert.equal(a.x===0,d===0)},
  LF55(t,d,g){if(d===2){                                      // g als Gleichung mit y oder durch zwei Punkte, ohne Parameter
      const P=punkte(t.q),gl=t.q.match(/gilt \$(\d)y([+-]\d+)x=(-?\d+)\$/),h=gl?[-gl[2]/gl[1],gl[3]/gl[1]]:durch(P[0],P[1]);assert.doesNotMatch(t.q,/\$a\$|a[+-]/);
      const art=!nah(h[0],g.f[0])?'schn':nah(h[1],g.f[1])?'gleich':'par';assert.equal(t.sol.at(-1),{schn:'Die Geraden schneiden sich in einem Punkt.',gleich:'$f$ und $g$ sind dieselbe Gerade.',par:'Die Geraden sind parallel. Sie haben keinen gemeinsamen Punkt.'}[art]);(PRUEF.LF55.f??=new Set()).add(art+!!gl);
      if(gl)gleichG([wert(t.sol[3].match(/^\$y=(.+)\$$/)[1],{x:1})-h[1],wert(t.sol[3].match(/^\$y=(.+)\$$/)[1],{x:0})],h);return}
    const lage=x=>!nah(x[0],g.f[0])?'schn':nah(x[1],g.f[1])?'gleich':'par';if(!d){assert.equal(lage(g.g),/parallel/.test(t.sol.at(-1))?'par':'schn');return}
    for(const n of 'ghk')assert(t.sol.includes({schn:`$${n}$ schneidet $f$ in einem Punkt.`,gleich:`$${n}$ ist dieselbe Gerade wie $f$.`,par:`$${n}$ ist parallel zu $f$.`}[lage(g[n])]))},
  LF57(t,d,g){const s=punkte(t.sol.at(-1))[0];for(const n of 'fg')assert(nah(g[n][0]*s.x+g[n][1],s.y));gleichG(t.graph.g[0],g.f);gleichG(t.graph.g[1],g.g);assert(Number.isInteger(s.x)&&Number.isInteger(s.y)&&s.x<t.graph.x.max&&s.y<t.graph.y.max)},
  LF59(t,d,g){const s=punkte(t.sol.at(-1))[0];for(const n of 'fg')assert(nah(g[n][0]*s.x+g[n][1],s.y))},
  LF63(t,d){const f=geraden(t.q),[[m,n]]=Object.values(f);if(d<2){assert.deepEqual(zahlen(t.q),[n,+m.toFixed(6)]);assert(t.sol.some(l=>zahlen(l)[0]===n)&&t.sol.some(l=>nah(zahlen(l)[0],Math.abs(m))));assert.equal(m<0,d===1);return}
    const [h,k]=zahlen(t.q),v=geraden(t.sol.join(' ')).v;gleichG(v,[m,n+m*(k-h)]);assert(n+m*(k-h)>0)},
  LF64(t,d){const g=letzteG(t),z=zahlen(t.q);assert(z.some(v=>nah(v,g[1])));if(d<2)assert(z.some(v=>nah(v,Math.abs(g[0]))));assert.equal(g[0]<0,d>0);
    if(d===1)for(const v of z)assert(nah(v,g[1])||nah(v,-g[0])||zahlen(t.sol.at(-1)).includes(v));
    if(d===2){const [n,k,b]=/^Der|^Eine|^In/.test(t.q)?z:[];assert(nah(-g[0],b/k)&&g[1]===n);assert(nah(n/-g[0],+t.sol.at(-1).match(/x\\le (\d+)/)[1]))}},
  LF66(t,d,g){const z=zahlen(t.q),s=t.sol.at(-1);if(!d){assert(nah(g.f[0]*zahlen(s)[0],z.at(-1)));assert.equal(g.f[0],z[0])}
    else if(d===1){const [n,m]=/Woche legt|Kletter/.test(t.q)?z:z,L=letzteG(t);gleichG(L,[m,n]);assert(nah(m*zahlen(s)[0]+n,z[2]))}
    else {const [r,h,a,e]=z;assert.deepEqual(zahlen(s),[h,(e-a)/r,h+(e-a)/r,e/r])}},
  LF74(t,d){const s=t.sol.at(-1);let a,b;
    if(!d){[a,b]=t.graph.g}else {const z=zahlen(t.q);[a,b]=d===1?[[z[1],z[0]],[z[3],z[2]]]:[[z[1],z[0]],[z[2],0]];const G=geraden(t.sol.slice(0,2).join(' '));gleichG(G.f,a);gleichG(G.g,b)}
    const x=(b[1]-a[1])/(a[0]-b[0]),p=(g,v)=>g[0]*v+g[1];
    if(d===2){assert(nah(x,Math.round(x))&&p(a,Math.round(x)+1)<p(b,Math.round(x)+1));assert.equal(zahlen(s)[0],Math.round(x)+1);assert(zahlen(t.sol.find(l=>/^Bei/.test(l))).some(v=>nah(v,p(a,x),.0051)));return}
    const m=s.match(/weniger als \$(\d+)\$ \S+ ist \S+ ([AB])/);assert(nah(+m[1],x));assert.equal(m[2],p(a,x-1)<p(b,x-1)?'A':'B');assert(s.match(/mehr als \$\d+\$ \S+ ist \S+ ([AB])/)[1]!==m[2])}
};
/* Buchstaben mit Wert, damit auch Gleichungszeilen nachgerechnet werden: der letzte Wert „x = …“ (m, n, a, y) der Lösung */
function belegung(sol){const e={};for(const l of sol)for(const f of rechnung(l)){const m=f.match(/^([xmnay])=(-?[^=a-z]*(?:\\d?frac\{-?\d+\}\{-?\d+\})?)$/);if(m)try{e[m[1]]=wert(m[2])}catch(_){}}return e}
module.exports=function(){
  let count=0,bad=0,zeilen=0;const formel=new Set();const seite=path.join(__dirname,'../../docs/8/lineare-funktionen/index.html');
  const versuch=(wo,f)=>{count++;try{f()}catch(e){bad++;if(bad<15)console.log('FEHLER Lineare Funktionen',wo,e.message.split('\n')[0])}};
  const PLURAL=/\$1\$ (Stunden|Minuten|Wochen|Tagen|Seiten|Einheiten|Fotos)|undefined|NaN|null|Äste|Hochzahl|\.\.|  /;
  for(const b of MT.types)for(let d=0;d<3;d++){
    const viele=new Set();let stand=0;
    for(let i=0;i<250;i++){
      const t=MT.oneTask(b.id,d,i*6007+17);t.sol=voll(t.sol);const wo=b.id+' '+d+' '+i+' '+t.q;viele.add(t.q+JSON.stringify([t.tab,t.graph]));
      versuch(wo,()=>{
        const g=b.id==='LF24'?{f:t.graph.g[0]}:geraden(t.q);PRUEF[b.id](t,d,g);
        /* Wird m aus zwei Punkten berechnet, steht vorher die Formel da (Paul, 26.12.2026) */
        const e=t.sol.findIndex(l=>/frac\{-?[\d{},]+-[^}]*\}\{-?[\d{},]+-/.test(l));if(e>=0){formel.add(b.id+d);assert(t.sol.slice(0,e).some(l=>l.includes('\\dfrac{y_2-y_1}{x_2-x_1}')),'Formel für m fehlt vor den Zahlen')}
        const alles=[t.q,...t.sol].join('\n');assert.doesNotMatch(alles,PLURAL);assert.doesNotMatch(alles,/Schritt|Graph (ist|von \$.\$ ist) konstant|[^e]Tabelle/);assert.doesNotMatch(t.q,/^\$/,'beginnt mit der nackten Gleichung');
        if(/LF(21|29)/.test(b.id)&&(d<2||b.id==='LF29'))assert.match(t.sol[0],/^\$f\(x\)=/);if(b.id==='LF59')assert.equal(t.sol[0],'$f(x)=g(x)$');for(const [k,l] of t.sol.entries())assert.notEqual(l.split('\\quad')[0].replace('$',''),(t.sol[k-1]||'').split('\\quad')[0].replace('$',''),'Zeile doppelt');assert.equal((alles.match(/\$/g).length)%2,0);assert.doesNotMatch(alles,/[+-]-|\\cdot -|\d\.\d/);
        const env=belegung(t.sol);if(b.id==='LF18')delete env.m;if(b.id==='LF74'||/LF5[79]/.test(b.id))delete env.y;
        if(!['LF21','LF18'].includes(b.id)||d<2)for(const l of t.sol){const n=zeile(l,{...geraden(t.sol.join(' ')),...g},b.id==='LF27'&&d===2?{...env,x:0}:env);zeilen+=n;stand+=n}
      });
      if(t.graph&&i<60)versuch(wo+' Bild',()=>{
        const v=MTK.draw(MTB.spec(t.graph,false)),f=MTK.draw(MTB.spec(t.graph,true));
        assert(v.w===80&&f.w===80,'nicht 80 mm breit '+v.w+'/'+f.w);assert(v.w===f.w&&v.h===f.h,'Bild springt '+[v.w,f.w,v.h,f.h]);assert(f.h<=100);
        const s=MTB.spec(t.graph,false);if(t.graph.vor!=='bild')assert(!s.graphs&&!s.points,'verrät den Graphen');
        for(const p of t.graph.p.concat(t.graph.loesP||[]))assert(t.graph.g.some(([m,n])=>nah(m*p[0]+n,p[1])),'Punkt nicht auf der Geraden');
        for(const [x,y] of t.graph.p)assert(x>=t.graph.x.min&&x<=t.graph.x.max&&y>=t.graph.y.min&&y<=t.graph.y.max,'Punkt außerhalb');
      });
    }
    versuch(b.id+' '+d,()=>{assert(viele.size>=12,'nur '+viele.size+' verschiedene Aufgaben');const k=KASTEN[b.id](d);assert.doesNotMatch([MT.tipp(b.id,d),b.trap,...k].join(' '),/Schritt|[^e]Tabelle/);assert.equal(MT.tipp(b.id,d).split('$').length%2,1);assert(k.length>1&&k.every(z=>z.split('$').length%2))});
  }
  /* Blätter: Nummer hin und zurück, Auswahl, Grundlagen, keine doppelte Aufgabe */
  const N=MT.blocks.length+MT.types.length;
  for(let choice=0;choice<N;choice++)for(let d=0;d<3;d++)for(let c=0;c<4;c++)for(const seed of [0,411,828])versuch('Blatt '+[choice,d,c,seed],()=>{
    const s={choice,d,c,seed},nr=MT.encode(s);assert.match(nr,/^\d{6}$/);assert.deepEqual(MT.decode(nr),s);
    const sh=MT.makeSheet(s),a=sh.groups.flatMap(g=>g.items);assert.equal(a.length,MT.CNT[c]);assert.equal(new Set(a.map(t=>t.q+JSON.stringify([t.tab,t.graph]))).size,a.length,'Aufgabe doppelt');
    for(const g of sh.groups){const b=MT.byId[g.typ];if(choice>=MT.blocks.length)assert.equal(b.choice,choice);else if(choice)assert.equal(b.block,choice)}
    if(!choice&&c===3)assert.equal(new Set(sh.groups.map(g=>MT.byId[g.typ].block)).size,6);
    for(const g of sh.grund.concat(sh.mehr))for(const it of g.items)assert.equal(TT.check(it),'')
  });
  for(const nr of ['999999','12345','abcdef',String(N*12*MT.VAR)])versuch('Nummer '+nr,()=>assert.equal(MT.decode(nr),null));
  if(fs.existsSync(seite))versuch('Seite',()=>{const h=fs.readFileSync(seite,'utf8');for(const x of ['<title>Lineare Funktionen · Klasse 8 · mathe-tonak</title>','<span>Mathematik Klasse 8</span>','const THEMA=7,'])assert(h.includes(x),x);assert.doesNotMatch(h,/Klasse 11 und 12<|Ableitung \$/)});
  versuch('Formel für m',()=>assert.deepEqual([...formel].sort(),['LF121','LF312','LF320','LF321','LF322','LF412','LF421','LF422','LF470','LF471','LF472','LF552']));
  versuch('LF55 Experte',()=>assert.equal(PRUEF.LF55.f.size,6));
  versuch('Rechenzeilen',()=>assert(zeilen>20000,'nur '+zeilen));
  count+=require('../doppelt.js')(MT.types,Function(require('fs').readFileSync(require('path').join(__dirname,'../../src/themen/lineare-funktionen/kasten.js'),'utf8')+';return KASTEN')());
  return {name:'Lineare Funktionen (Klasse 8), '+zeilen+' Rechenzeilen',count,bad};
};
if(require.main===module)console.log(module.exports());
