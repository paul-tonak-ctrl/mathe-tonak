// Kontrollrechnung aus Angaben, ausgegebenen Termen, Tabellen und Koordinaten.
const assert=require('node:assert/strict');
const MT=require('../../src/themen/exponential/gen.js');
const KASTEN=require('../../src/themen/exponential/kasten.js');
const TT=require('../../src/shared/terme.js');
const katex=require('../../docs/katex/katex.min.js');
function eq(x,y){
  if(Array.isArray(y)){assert.equal(x.length,y.length);y.forEach((v,i)=>eq(x[i],v));return}
  if(typeof y==='number')assert(typeof x==='number'&&Math.abs(x-y)<1e-7,x+' ≠ '+y);
  else assert.equal(x,y);
}
const plain=s=>s.replaceAll('{,}','.');
const money=v=>Math.sign(v)*Math.floor(Math.abs(v)*100+.5000000001)/100;
function check(t,render){
  if(t.extraTask)return require("./vertiefung.js")(t,false);
  // Beginnt die Aufgabe mit der Funktion, steht „Gegeben ist“ davor und der Auftrag in einer neuen Zeile. Zum Nachrechnen wieder nur die Gleichungen.
  assert(!/^\$(?:[fg]\(x\)|y)=[^$]*\$(?:\.|\n|, \$g)/.test(t.q),'„Gegeben ist“ fehlt: '+t.q);
  t={...t,q:t.q.replace(/^Gegeben ist (\$[^$]+\$)\.\n/,'$1\n').replace(/^Gegeben sind (\$[^$]+\$) und (\$[^$]+\$)\.\n/,'$1\n$2\n')};
  // Eine Schreibweise je Aufgabe: y = … oder f(x) = …, nie beides. Zum Nachrechnen zurück zu f(x).
  for(const s of [t.q,...t.sol])assert(!/y=f\(/.test(s),'doppelte Schreibweise');
  if(t.y){
    assert(!/\bf\b/.test([t.q,...t.sol].join()),'y und f(x) gemischt');
    const back=s=>s.replace(/\$x=([^$:]+)\{:\}\\quad y=/g,'$$f($1)=').replace(/\$y=(?=[^$]*x)/g,'$$f(x)=');
    t={...t,q:back(t.q),sol:t.sol.map(back)};
  }else assert(!/\$y=[^$]*x/.test([t.q,...t.sol].join()),'y und f(x) gemischt');
  if(t.neu)return neu(t,render);
  const {q,sol,typ,ans,giv,table,graph,l}=t;
  const {a,b,c,n,limit,strict,target}=giv;
  const f=x=>{
    let v=a;
    if(!Number.isInteger(x))return a*Math.exp(x*Math.log(b))+c;
    for(let i=0;i<Math.abs(x);i++)v=x<0?v/b:v*b;
    return v+c;
  };
  assert(sol.length>0&&q&&ans!==undefined);
  for(const s of [q,...sol]){
    assert(!/NaN|undefined|Infinity/.test(s),s);
    assert.equal(s.split('$').length%2,1);
    if(render)for(const m of s.matchAll(/\$([^$]+)\$/g))katex.renderToString(m[1],{throwOnError:true,strict:'error'});
    const printed=plain(s);
    for(const m of printed.matchAll(/f\(x\)=(-?)(?:(\d+(?:\.\d+)?)\\cdot )?([\d.]+)\^\{x\}([+-][\d.]+)?/g)){
      const A=(m[1]?-1:1)*Number(m[2]||1);
      for(const x of [-1,0,1,2])eq(A*Number(m[3])**x+Number(m[4]||0),f(x));
    }
    const step=printed.match(/f\(([-.\d]+)\)=.*?(=|\\approx )([-.\d]+)\$/);
    if(step)eq(+step[3],step[2]==='='?f(+step[1]):money(f(+step[1])));
  }
  if(graph)for(const [x,y] of graph.points){eq(y,f(x));assert(y<=8*graph.step&&y>=0)}
  if(table&&!['A06','A07'].includes(typ))table.xs.forEach((x,i)=>eq(table.ys[i],f(x)));
  const rate=100*(b-1);
  switch(typ){
    case 'A01':{
      const [u,v]=[...q.matchAll(/\$([\d.]+)\$/g)].map(m=>+m[1]);
      eq(ans,[v-u,100*(v-u)/u,...(l===2?[100*(u-v)/v]:[])]);break;
    }
    case 'A02':case 'A04':{
      const p=+plain(q).match(/\$([\d.]+)\\/)[1]/100;
      const factor=1+(q.includes('sinkt um')?-p:p);
      eq(ans,typ==='A02'?factor:[factor,p,...(l===2?[factor/2,p/2]:[])]);break;
    }
    case 'A03':eq(ans,100*(+plain(q).match(/b=([\d.]+)/)[1]-1));break;
    case 'A05':{
      if(l===2){
        const [,s,p,A,B]=plain(q).match(/beide (\d+)\sMB.*?\$([\d.]+)\\.*?seines (\S+) .*?seines (\S+) /);
        assert.deepEqual([A,B].sort(),['aktuellen','ursprünglichen']);
        eq(ans,[A==='ursprünglichen'?'A':'B',+s+2*s*p/100,s*(1+p/100)**2]);
        for(const v of ans.slice(1))assert(plain(sol.join()).includes('='+v+'$ MB'),'Ergebnis fehlt');break;
      }
      const linear=!q.includes('aktuellen');eq(ans,[linear,linear?a+2*(f(1)-a):f(2)]);break;
    }
    case 'A06':{
      const y=table.ys;
      const same=fn=>y.slice(1).every((v,i)=>Math.abs(fn(v,y[i])-fn(y[1],y[0]))<1e-8);
      eq(ans,same((x,y)=>x-y)?0:same((x,y)=>x/y)?1:2);break;
    }
    case 'A07':eq(ans,Math.max(0,table.ys.findIndex((v,i)=>Math.abs(v-money(f(i)))>1e-7)));break;
    case 'A08':eq(ans,[a,b,+q.match(/B\((\d+)\)/)[1]]);break;
    case 'A09':eq(ans,(f(n)-a)/a*100);break;
    case 'A10':{
      const {u,v,w}=giv;
      const bad=[u-(f(1)-a),v-(a+u),w-v*b].map(v=>Math.abs(v)>1e-7);
      eq(bad.filter(Boolean).length,1);eq(ans,[bad.indexOf(true)+1,f(2)]);break;
    }
    case 'B01':case 'E01':case 'E02':case 'E04':{
      const pts=table?table.xs.flatMap((x,i)=>table.hidden.includes(i)?[]:[[x,table.ys[i]]]):graph?graph.points:
        [...plain(q).matchAll(/\((\d+)\|([-\d.]+)\)/g)].map(m=>[+m[1],+m[2]]);
      const [[x,y],[u,v]]=pts,B=((v-c)/(y-c))**(1/(u-x));
      eq(ans,[(y-c)/B**x,B,...(typ==='E04'?[c]:[])]);break;
    }
    case 'B02':case 'B03':case 'B04':eq(ans,[a,b]);if(typ!=='B04')eq(b>1,typ==='B02');break;
    case 'B05':eq(ans,f(t.context?4:n));break;
    case 'B06':eq(ans,t.context?giv.m===f(2):strict?f(n)>limit+1e-8:f(n)>=limit-1e-8);break;
    case 'B07':eq(ans,f(n)-f(giv.j));break;
    case 'B09':eq(ans,100*((+plain(q).match(/sind es \$([\d.]+)/)[1]/plain(q).match(/Beginn (\d+) mg/)[1])**(1/n)-1));break;
    case 'B10':{
      const m=plain(q).match(/In (\d+) h.*?\$([\d.]+)\$.*?für (\d+) h/);eq(ans,(+m[2])**(+m[3]/+m[1]));break;
    }
    case 'C02':eq(ans,a!==0&&b!==1&&b>0);break;
    case 'C03':case 'C08':eq(ans,graph.points.map(p=>p[1]));break;
    case 'C04':eq(ans,giv.list.every((v,i)=>Math.abs(v-f(i))<1e-7));assert(plain(q).endsWith(giv.list.map(v=>'$'+v+'$').join(' · ')));break;
    case 'C05':eq(ans,[n,f(n)]);break;
    case 'C06':eq(ans,f(n));break;
    case 'C07':eq(ans,Math.abs(giv.y-f(n))<1e-7);break;
    case 'D01':eq(ans,f(2)>f(1));break;
    case 'D02':eq(ans,[c,Math.sign(f(2)-c)]);break;
    case 'D03':eq(ans,[c,f(2)>f(1)]);break;
    case 'D04':eq(ans,f(0));break;
    case 'D05':eq(ans,(f(0)-c)*c<0);break;
    case 'F01':eq(ans,[a,b,b>1?(strict?'>':'\\ge '):(strict?'<':'\\le '),limit]);break;
    case 'F02':assert((f(ans[0])-limit)*(f(ans[1])-limit)<0);eq(ans[1]-ans[0],1);break;
    case 'F03':case 'F04':case 'F05':case 'F08':case 'G07':
      if(ans===null)assert((target-c)/a<=0);
      else eq(f(ans),t.context?limit:target);break;
    case 'G01':eq(f(ans)/a,b>1?2:.5);break;
    case 'G02':eq(ans,f(+q.match(/nach (\d+)/)[1]/(l===2?60:1)/giv.T));break;
    case 'G09':{
      const meets=x=>strict?(f(x)-limit)*Math.sign(rate)>0:(f(x)-limit)*Math.sign(rate)>=0;
      assert(Number.isInteger(ans)&&ans>=0&&meets(ans)&&(!ans||!meets(ans-1)));break;
    }
    default:assert.fail(typ);
  }
}
/* Stufen nach dem Katalog (Paul, 25.12.2026): nur aus dem gedruckten Text und dem Bild nachgerechnet */
function neu(t,render){
  const {typ,l,ans,graph}=t,q=plain(t.q),S=t.sol.map(plain),s=S.join('\n'),ende=S.at(-1),fall=typ+l;
  for(const z of [t.q,...t.sol]){
    assert(!/NaN|undefined|Infinity|\+-|--/.test(z)&&!/Runde (?!auf)|Schritt/.test(z),z);assert.equal(z.split('$').length%2,1);
    if(render)for(const m of z.matchAll(/\$([^$]+)\$/g))katex.renderToString(m[1],{throwOnError:true,strict:'error'});
  }
  const fn=z=>{const m=/f\(x\)=(-?)(?:([\d.]+)\\cdot )?([\d.]+)\^\{x\}([+-][\d.]+)?/.exec(z);return {a:(m[1]?-1:1)*Number(m[2]||1),b:+m[3],c:Number(m[4]||0)}};
  if(typ==='B08'){
    const [,p,wie]=/um \$([\d.]+)\\,\\%\$ (zu|ab)\./.exec(q),n=+/Nach (\d) Tag/.exec(q)[1],y=+/sind es \$([\d.]+)\$ Kilogramm/.exec(q)[1],x=y/(1+(wie==='zu'?1:-1)*p/100)**n,rund=/Runde auf ganze Kilogramm\.$/.test(q);
    if(rund){assert(l===2&&Math.abs(x-ans)<.35);eq(+/approx ([\d.]+)\$/.exec(s)[1],money(x))}else{eq(x,ans);assert(Number.isInteger(y));eq(+/=a\\cdot ([\d.]+)\\quad/.exec(s)[1],y/ans)}
    assert.equal(n>1,l>0);return assert.equal(ende,'Zu Beginn waren es '+(rund?'rund ':'')+'$'+ans+'$ kg.');
  }
  if(typ==='F07'){
    const [L,E]=q.split('\n').at(-1).slice(1,-1).split('=');striche(t);
    assert(Math.abs(rechne(L,ans)-rechne(E,ans))<1e-7*Math.max(1,rechne(E,ans)),q);assert(S.at(-1)==='$x='+ans+'$'||S.at(-1)==='$'+ans+'=x$');
    const [B,C]=[L,E].map(z=>/^[\d.]+(?=\^|$)/.exec(z)?.[0]);
    if(l===0)assert(B===C&&/x/.test(L)&&!/x/.test(E));if(l===1)assert(B!==C&&!/\^/.test(E));if(l===2)assert(/^\\left\(\\frac/.test(L)&&/x/.test(E));
    return assert.equal(/derselben Basis/.test(q),l>0);
  }
  if(typ==='F09'){
    const {a,b,c}=fn(q),wurzel=c=>c/a<0?Math.log(-c/a)/Math.log(b):null;
    const pruef=(c,v,z)=>{
      const w=wurzel(c);if(w===null){eq(v,null);assert(z.some(x=>{const m=/^\$(-[\d.]+)=[\d.]+\^\{x\}\$$/.exec(x);return m&&Math.abs(+m[1]+c/a)<1e-9})&&/keine Nullstelle\.$/.test(z.at(-1)));return}
      eq(v,w);striche({typ,sol:z.map(x=>x.replaceAll('.','{,}').replace(/\{,\}$/,'.')),ans:w});const e=z.at(-1);
      if(/approx/.test(e)){assert(t.giv&&/Runde auf zwei/.test(q)&&!Number.isInteger(w));eq(+/approx ([-\d.]+)\$/.exec(e)[1],money(w))}else{eq(+/\)=(-?\d+)\$, denn/.exec(e)[1],Math.round(w));const m=/denn \$([\d.]+)\^\{(-?\d+)\}=([\d.]+)\$/.exec(e);assert(Math.abs(m[1]**m[2]-m[3])<1e-9)}
    };
    if(l===1)return pruef(c,ans,S);
    assert(/\+c\$/.test(q));const cs=[...q.matchAll(/\$c=([-\d.]+)\$/g)].map(m=>+m[1]);assert.equal(cs.length,2);assert.equal(ans.filter(v=>v===null).length,1);
    const j=S.findIndex((z,i)=>i&&/^Für \$c=/.test(z));cs.forEach((c,i)=>{const z=i?S.slice(j):S.slice(0,j);assert.equal(z[0],'Für $c='+c+'$:');pruef(c,ans[i],z.slice(1))});return;
  }
  if(typ==='D01'){
    if(l<2){const {a,b,c}=fn(q),auf=a*b>a;eq(ans,auf);eq(c,0);assert.equal(ende,'Die Funktion ist streng '+(auf?'steigend.':'fallend.'));assert(l?Math.abs(a)>1:a===1);assert.equal(/Richtung/.test(s),l===1);return}
    const b=+/a\\cdot ([\d.]+)\^/.exec(q)[1],auf=/streng steigend\?/.test(q),z=/für \$a([<>])0\$ streng (steigend|fallend)\.$/.exec(ende);
    assert.equal(z[2]==='steigend',auf);for(const a of [-3,-1,1,2])assert.equal((a*b-a>0)===auf,z[1]==='>'?a>0:a<0);return eq(ans,z[1]==='>'?1:-1);
  }
  if(typ==='D04'){
    if(l===1){const {a,b,c}=fn(q);assert(a*c<0&&b>0);eq(ans,a+c);return assert.equal(ende,'Der Schnittpunkt mit der y-Achse ist $S_y(0|'+(a+c)+')$.')}
    const a=fn(q).a,y=+/S_y\(0\|(-?\d+)\)/.exec(q)[1],w=S.map(z=>/^\$([^$=]+)=([^$]+)\$$/.exec(z.replace(/\\quad[^$]*/,''))).filter(Boolean);
    eq(ans,y-a);for(const [,u,v] of w)assert.equal(rechne(u,0,ans),rechne(v,0,ans));assert.equal(w.length,4);const e=fn(ende);eq([e.a,e.c],[a,ans]);return assert(ende.startsWith('Es ist $c='+ans+'$'));
  }
  if(typ==='C05'){
    const P=graph.points;for(const [x,y] of P){assert(Math.abs(y-t.giv.a*t.giv.b**x)<1e-7&&y<=8*graph.step&&y>=0)}
    if(l===1){
      const x=+/nach (\d) /.exec(q)[1],y=+/(?:sind|ist) es \$([\d.]+)\$ m?g\?/.exec(q)[1],p=P.find(p=>p[0]===x),r=P.find(p=>p[1]===y);
      assert.deepEqual(ans,[p,r]);assert(x!==r[0]);[[1,p],[3,r]].forEach(([i,[u,v]])=>assert(S[i].startsWith('Nach '+u+' ')&&S[i].includes('$'+v+'$')&&S[i-1].includes('('+u+'|'+v+')')));return;
    }
    const z=+/genau \$([\d.]+)\$/.exec(q)[1],i=P.findIndex((p,j)=>j<3&&(p[1]-z)*(P[j+1][1]-z)<0);
    assert.deepEqual(ans,[P[i][0],P[i+1][0]]);assert(ende.startsWith('Zwischen $'+ans[0]+'$ und $'+ans[1]+'$ ')&&graph.xstep>1&&P.every((p,j)=>p[0]===2*j*graph.xstep));return assert(z%graph.step===0&&z<=8*graph.step);
  }
  if(typ==='G02'){
    const T=+/(?:Halbwerts|Verdopplungs)zeit (?:beträgt|von) (\d+) h/.exec(q)[1],Z=+/[nN]ach (\d+) Stunden/.exec(q)[1],m=+/(\d+) mg/.exec(q)[1],b=/Halbwertszeit/.test(q)?.5:2,n=Z/T;
    assert(l?n>=(l>1?4:3):n<=2);assert(Number.isInteger(n)&&S[0].includes(Z+':'+T+'='+n));eq(ans,l<2?m*b**n:m/b**n);assert(Number.isInteger(ans));
    return assert(ende.includes('$'+ans+'$ mg')&&ende.startsWith(l<2?'Nach '+Z+' Stunden':'Zu Beginn'));
  }
  assert.fail(fall);
}
/* TeX-Term mit x (und c) ausrechnen */
const rechne=(w,x,c)=>{
  let z=w.replace(/\{,\}/g,'.').replace(/\\left|\\right/g,'').replace(/\\cdot /g,'*').replace(/\\frac\{([^}]*)\}\{([^}]*)\}/g,'(($1)/($2))').replace(/\^\{([^}]*)\}/g,'**($1)');
  z=z.replace(/(\d|\))(?=[(xc])/g,'$1*').replace(/(^|[(*])-(\(|x)/g,'$1-1*$2').replace(/(^|[^\d.)])-([\d.]+\*)/g,'$1(-1)*$2');return Function('x','c','return '+z)(x,c);
};
// Umformungsschritte: Jede Gleichung stimmt für die Lösung, und der Strich führt genau zur nächsten Zeile
function striche({typ,sol,ans}){
  const js=(w,x)=>Number(Function('x','return '+w.replace(/\{,\}/g,'.').replace(/\\log_\{([^}]*)\}\(([^)]*)\)/g,'(Math.log($2)/Math.log($1))').replace(/\(\\frac\{([^}]*)\}\{([^}]*)\}\)\^x/g,'(($1)/($2))**x').replace(/\\frac\{([^}]*)\}\{([^}]*)\}/g,'(($1)/($2))').replace(/\\cdot /g,'*').replace(/([\d.]+)\^\{([^}]*)\}/g,'(($1)**($2))').replace(/([\d.]+)\^x/g,'($1**x)').replace(/(\d|\))\(/g,'$1*(').replace(/-\(/g,'-1*('))(x));
  let n=0;
  sol.forEach((z,i)=>{
    const m=/^\$(.*?)\\quad \| (.*)\$$/.exec(z);if(!m)return;n++;
    if(ans===null||typ==='D05')return;
    if(typ==='F07'){const [u,w]=m[1].split('=').map(s=>rechne(s,ans)),op=m[2],[v,y]=/^\$([^$]*?)(?:\\quad.*)?\$/.exec(sol[i+1])[1].split('=').map(s=>rechne(s,ans)),g=a=>op[0]===':'?a/rechne(op.slice(1)):a+rechne(op,ans);assert([w-u,g(u)-v,g(w)-y].every(d=>Math.abs(d)<1e-9),z+' → '+sol[i+1]);return}
    const [u,w]=m[1].split('=').map(s=>js(s,ans));assert(Math.abs(u-w)<1e-6*Math.max(1,Math.abs(u)),z);
    const next=/^\$([^$]*?)(?:\\quad.*)?\$/.exec(sol[i+1])[1].split('=').map(s=>js(s,ans)),op=m[2],lg=/^\\log_\{(.*)\}$/.exec(op);
    const g=v=>lg?Math.log(v)/Math.log(js(lg[1])):op[0]===':'?v/js(op.slice(1),ans):v+js(op,ans);
    for(const v of next)assert(Math.abs(g(u)-v)<6e-3*Math.max(1,Math.abs(v)),z+' → '+sol[i+1]);
  });
  assert(typ==='D05'||n>=(ans===null||typ==='F07'?1:2),typ+': Umformungsschritt fehlt');
}
/* Vorprüfung vom 24.12.2026: ganze Sätze, das Einsetzen und das Ergebnis stehen da. Nur aus dem gedruckten Text gelesen. */
const SATZ={A03:/Der Bestand nimmt um .* (zu|ab)\.$/,A06:/Die Werte ändern sich (linear|exponentiell|weder linear noch exponentiell)\.$/,A09:/(zu|ab)genommen\.$/,B05:/^Nach .* sind es .* mg\.$/,
  C05:/^(Nach|Zu Beginn).* (sind|ist) es .* m?g\.$/,G01:/^Die (Halbwerts|Verdopplungs)zeit beträgt .* Stunden?\.$/,G02:/^Nach .*(Stunden|Minuten) .*(übrig|mg)\.$/,G09:/^(Nach|Schon zu Beginn)/,G11:/^Nach \d Tagen wiegt Kultur [AB] mehr\.$/,D01:/^Die Funktion ist streng (steigend|fallend)\.$/,D04:/^Der Schnittpunkt mit der y-Achse ist \$S_y\(0\|/};
function saetze(MT){
  let n=0;const sieger=new Set();
  for(const id of [...Object.keys(SATZ),'A02','B08','B02','B03','E02','E04','F02','G04','G05'])for(let l=0;l<3;l++)for(let i=0;i<120;i++){
    const t=MT.oneTask(id,l,i%4>1,i*31+7),S=t.sol.map(plain),s=S.join('\n'),q=plain(t.q);n++;
    assert(!/Runde (?!auf)|Schritt/.test(q+s),id+': '+q+s);
    if(t.neu)continue;                                      // eigene Prüfung in neu()
    if(SATZ[id])assert.match(S.at(-1),SATZ[id],id);
    if(id==='A06')assert.equal(/ (linear|exponentiell|weder)/.exec(S.at(-1))[1],['linear','exponentiell','weder'][t.ans]);
    if(id==='A09'){const p=+/([\d.]+)\\,/.exec(S.at(-1))[1];assert(Math.abs(p-Math.abs(t.ans))<=.0050001);assert(S[2].includes('-1='))}
    if(id==='B05')assert(S.at(-1).includes('$'+money(t.ans)+'$ mg'));
    if(id==='C05'){const [x,y]=t.ans;assert(S[0].includes('('+x+'|'+y+')')&&S[1].includes('$'+y+'$')&&(x===0?S[1].startsWith('Zu Beginn'):S[1].startsWith('Nach '+x+' ')))}
    if(id==='G01'){eq(+/\$(\d+)\$ Stunden?\.$/.exec(S.at(-1))[1],t.ans);const [u,v]=[/Bestand \$([\d.]+)/,/davon ist \$([\d.]+)/].map(r=>+r.exec(s)[1]);eq(v/u,S[1].startsWith('Die Hälfte')?.5:2)}
    if(id==='G02')assert(S.at(-1).includes('$'+t.ans+'$ mg')&&S.at(-1).includes(/nach (\d+ \S+?n)\b/.exec(q)[1]));
    if(id==='G09'){
      const [,w,L]=/ersten Mal (\S+(?: als)?) \$([\d.]+)/.exec(q),ok={'mehr als':v=>v>L,'mindestens':v=>v>=L,'weniger als':v=>v<L,'höchstens':v=>v<=L}[w],W=[...s.matchAll(/f\((\d)\)=[^$]*=([\d.]+)\$/g)].map(m=>+m[2]);
      assert(ok(W.at(-1))&&(W.length<2||!ok(W[0])),q);assert(S.at(-1).includes(w)&&(t.ans===0||S.at(-1).startsWith('Nach '+t.ans+' ')));
    }
    if(id==='G11'){const [f,g]=['f','g'].map(h=>+new RegExp(h+'\\(\\d\\)=[^$]*[=x] ?([\\d.]+)\\$').exec(s)[1]);eq(f,t.ans[0]);eq(g,money(t.ans[1]));const A=S.at(-1).includes('Kultur A');assert.equal(A,f>g);sieger.add(l+''+A)}
    if(id==='E04'&&l){const m=/([-\d.]+)=a\\cdot ([\d.]+)\\quad/.exec(s);eq(m[1]/m[2],t.ans[0]);assert(s.includes('Probe mit'))}
    if((id==='G04'||id==='G05')&&!t.giv.tr){const h=+/In (\d+) h/.exec(q)[1],m=/^\$\\log_\{([\d.]+)\}\(([\d.]+)\)=([\d.]+)\$, denn/m.exec(s);eq(m[1]**m[3],+m[2]);eq(h*m[3],t.ans)}
  }
  assert.equal(sieger.size,6,'G11: beide Kulturen müssen in jeder Stufe gewinnen können');
  return n;
}
/* Pauls Hinweise vom 26.12.2026: Standard und Experte unterscheiden sich in den Zahlen, jede Umformung steht da, 4^x > 0 als einzige Begründung, keine Pfeile */
function hinweise(MT){
  let n=0;
  for(const tr of [false,true]){
    const [st,ex]=[1,2].map(l=>new Set(Array.from({length:200},(_,i)=>{const {b,n}=MT.oneTask('B08',l,tr,i).giv;return b+'^'+n})));
    assert([...st].every(p=>!ex.has(p)),'B08: Standard und Experte mit denselben Zahlen');n++;
  }
  const L=b=>z=>Math.log(z)/Math.log(b),wert=(w,x,y)=>Function('x','y','L','return '+w.replace(/\\left|\\right/g,'').replace(/\^\{([^{}]*)\}/g,'**($1)').replace(/\\log_\{([\d.]+)\}/g,'L($1)').replace(/\\frac\{([^{}]*)\}\{([^{}]*)\}/g,'(($1)/($2))').replace(/\\cdot /g,'*'))(x,y,L);
  for(const typ of ['F12','F14','G10','H01'])for(let l=0;l<3;l++)for(let i=0;i<60;i++){
    const t=MT.oneTask(typ,l,!!(i%2),i*7919+1),{a,b,c}=t.giv;let x=typ==='H01'?1.3:[].concat(t.ans)[0],y=typ==='H01'?a*b**x+(l?c:0):0,striche=0;n++;
    for(const z of t.sol.map(plain)){
      if(/^Vertausche/.test(z))[x,y]=[y,x];if(/\\quad \|/.test(z))striche++;
      for(const [,f] of z.matchAll(/\$([^$]+)\$/g)){const g=f.replace(/\\quad.*/,'').replace(/^f\^\{-1\}\(x\)/,'y');if(!/=/.test(g)||/[fg]\(/.test(g))continue;const v=g.split('=').map(w=>wert(w,x,y));assert(v.every(u=>Math.abs(u-v[0])<1e-6*Math.max(1,Math.abs(v[0]))),typ+': '+z)}
    }
    assert(striche>=(typ==='H01'&&l?3:2),typ+': Umformungsschritt fehlt');
    if(typ==='F12')for(const w of ['Zerlege','Setze das ein','in beiden Summanden','Klammere'])assert(t.sol.some(z=>z.includes(w)),w);
  }
  for(const t of MT.types)for(let l=t.nurExperte?2:0;l<3;l++)for(let i=0;i<40;i++){
    const x=MT.oneTask(t.id,l,!!(i%2),i*31+7),s=x.sol.join('\n');n++;
    assert(!/→|⇒|Rightarrow|immer positiv|nie null/.test(s),t.id+': '+s);
    if(['D05','F08','F10','G07'].includes(t.id)&&(x.ans===null||x.ans===false))assert(/\^\{x\}>0\$ für jedes \$x\$\./.test(x.sol.at(-1)),t.id);
    if(t.id==='G06'&&x.giv.tr)assert.match(x.sol.at(-1),/^Die M(enge|asse) nimmt pro Stunde um rund .* (zu|ab)\.$/);
  }
  for(const id of ['H01','H02','H03'])assert(!MT.byId[id].kern&&!MT.UEBERSICHT.includes(id),id+' ist Zusatz');
  return n;
}
module.exports=function(){
  let count=saetze(MT)+hinweise(MT),bad=0;
  for(const typ of ['F07','F08','F09','F10','G07','D05'])for(let l=0;l<3;l++)for(let i=0;i<150;i++){
    const t=MT.oneTask(typ,l,!!(i%2),i*7919+1);if(t.neu)continue;count++;try{striche(t)}catch(e){if(++bad<=4)console.error(t.sol,t.ans,e.message)}
  }
  require("./vertiefung.js").alt(MT,"exponential");
  function verify(t,render=false){
    try{check(t,render)}catch(e){if(++bad<=4)console.error(t,e)}count++;
  }
  assert.equal(new Set(MT.types.map(t=>t.id)).size,88);
  for(const t of MT.types)for(let d=0;d<3;d++)for(const tr of [false,true]){
    const k=KASTEN[t.id]||[t.method],s=typeof k==='function'?k(d,tr):k;
    assert(s&&s.length&&s.length<5,'Kasten fehlt: '+t.id);
    for(const l of s.concat(t.tip,t.method,t.trap)){assert(!/Scheitel(?!punkt)|y=f/.test(l),l);for(const u of [l,TT.yText(l)])for(const m of u.matchAll(/\$([^$]+)\$/g))katex.renderToString(m[1],{throwOnError:true,strict:'error'});}
    count++;
  }
  count+=require('../doppelt.js')(MT.types,KASTEN);
  // Kasten: Nach einer Formel beginnt der nächste Satz in einer neuen Zeile, kurze Angaben wie x = 0 bleiben im Satz.
  const umbruch=Function(require('fs').readFileSync(require.resolve('../../src/shared/kasten.js'),'utf8')+';return umbruch')();
  for(const id of ['F08','G07'])assert(KASTEN[id](1,false).map(umbruch).join('|').includes('$x=\\log_b(z)$.\nFrage dich'),id);
  assert(!umbruch('Auf der y-Achse ist $x=0$. Weil').includes('\n'));assert.equal(umbruch('Es gilt $f(x)=2x$. Setze $x=1$ ein.'),'Es gilt $f(x)=2x$.\nSetze $x=1$ ein.');count+=4;
  for(const g of [0,1].flatMap(seed=>MT.makeSheet({choice:MT.byId.E04.choice,d:1,tr:false,c:3,seed}).groups)){assert.equal(new Set(g.items.map(t=>!!t.y)).size,1);count++}

  const sub=MT.byId.F13;
  for(const d of [0,1]){
    assert.throws(()=>MT.oneTask('F13',d,false,1),/Experte/);
    assert.throws(()=>MT.makeSheet({choice:sub.choice,d,tr:true,c:0,seed:1}),/Experte/);
    for(const choice of [0,6,8])assert(!MT.poolFor(choice,d).includes(sub));
  }
  for(let i=0;i<1e6;i++){
    const code=String(i).padStart(6,'0'),s=MT.decode(code);
    if(s?.choice===sub.choice)eq(s.d,2);
    if(i<(MT.types.length+MT.blocks.length)*24*MT.VAR)eq(MT.encode(s),code);else eq(s,null);
  }
  for(const t of MT.types)for(let l=t.nurExperte?2:0;l<3;l++)for(const tr of [false,true])for(let i=0;i<64;i++)
    verify(MT.oneTask(t.id,l,tr,i),i<3);
  for(let choice=0;choice<MT.blocks.length+MT.types.length;choice++)for(let d=0;d<3;d++)for(let c=0;c<4;c++){
    if(choice===sub.choice&&d!==2)continue;
    const s={choice,d,c,tr:c%2===0,seed:MT.VAR-1},sheet=MT.makeSheet(s);
    assert.deepEqual(MT.decode(sheet.code),s);
    eq(sheet.groups.length*2,MT.CNT[c]);
    for(const g of sheet.groups)for(const t of g.items){
      if(choice>=MT.blocks.length)eq(MT.byId[t.typ].choice,choice);
      else if(!t.context)assert(MT.poolFor(choice,d).includes(MT.byId[t.typ]));
      verify(t,t.context);
    }
    if([0,6].includes(choice)&&!sheet.groups.some(g=>g.title)&&c<2)assert.equal(new Set(sheet.groups.map(g=>MT.byId[g.typ].block)).size,sheet.groups.length);
    for(const g of [...sheet.grund,...sheet.mehr])for(const x of g.items){assert.equal(TT.check(x),'');count++}
  }
  // Kern und Zusatz: Gemischt und Bereiche nur aus dem Kern (außer der Situation in vier Teilen), jeder Typ einzeln wählbar.
  const kern=MT.types.filter(t=>t.kern),OHNE=[1,2,3,4,5],MIT=[1,2,3,5,7,8];
  assert.equal(kern.length,31);assert(kern.every(t=>!t.nurExperte));
  assert.deepEqual(MT.REIHENFOLGE.slice().sort(),kern.map(t=>t.id).sort());
  for(const b of new Set([...OHNE,...MIT])){assert(kern.filter(t=>t.block===b).length>=4);assert(MT.UEBERSICHT.filter(id=>MT.byId[id].block===b).length>=3)}
  assert(MT.UEBERSICHT.every(id=>MT.byId[id].kern));
  assert.deepEqual(MT.UEBERSICHT.map(id=>MT.byId[id].block),MT.UEBERSICHT.map(id=>MT.byId[id].block).sort((a,b)=>a-b));
  const da={0:new Set(),6:new Set()};
  for(const choice of [0,1,2,3,4,5,6,7,8])for(let d=0;d<3;d++)for(let c=0;c<4;c++)for(let seed=0;seed<60;seed++){
    const g=MT.makeSheet({choice,d,c,tr:!!(seed%2),seed}).groups.filter(g=>!g.title);
    assert(g.every(g=>MT.byId[g.typ].kern));if(da[choice])g.forEach(g=>da[choice].add(g.typ));
    if(choice===6)assert(g.some(g=>['F08','F09','G07'].includes(g.typ)));count++;
  }
  // F07 geht ohne Logarithmus. Der Platz für „Gleichungen lösen“ ist in „Gemischt“ aber für eine Gleichung mit Logarithmus reserviert.
  for(const [choice,B] of [[0,[1,2,3,4]],[6,MIT]])assert.deepEqual([...da[choice]].sort(),kern.filter(t=>B.includes(t.block)&&t.id!=='F07').map(t=>t.id).sort());
  // Ohne Logarithmus darf ihn kein Kerntyp der Bereiche 1 bis 5 brauchen.
  for(const t of kern.filter(t=>t.block<6))for(let d=0;d<3;d++)for(let i=0;i<40;i++){const x=MT.oneTask(t.id,d,!!(i%2),i);assert(!/\\log|\\ln|Logarithm/i.test([x.q,...x.sol].join()),t.id)}
  // „Prozent und Wachstum“ schreibt immer „Wachstumsfaktor“.
  for(const t of MT.types.filter(t=>t.block===1)){assert(!/(^|[^s])Faktor|Gesamtfaktor/.test([t.name,t.tip,t.method,t.trap].join()),t.id);for(let d=0;d<3;d++)for(let i=0;i<60;i++){const x=MT.oneTask(t.id,d,!!(i%2),i);assert(!/(^|[^s])Faktor|Gesamtfaktor/.test([x.q,...x.sol].join()),t.id+x.q)}}
  // Blatt aus eigener Auswahl: Nummer hin und zurück, jeder gewählte Typ kommt vor, sonst keiner.
  let z=1;const zz=n=>(z=z*48271%2147483647)%n,N=MT.REIHENFOLGE.length;
  for(let k=0;k<1500;k++){
    const m=1+zz(MT.MAXWAHL),l=new Set();while(l.size<m)l.add(MT.REIHENFOLGE[zz(N)]);
    const s={choice:0,wahl:MT.REIHENFOLGE.filter(id=>l.has(id)),d:zz(3),tr:!!zz(2),c:zz(4),seed:zz(99)},sheet=MT.makeSheet(s);
    assert(/^\d{10}$/.test(sheet.code));assert.deepEqual(MT.decode(sheet.code),s);assert.deepEqual(MT.makeSheet(MT.decode(sheet.code)),sheet);
    assert.deepEqual([...new Set(sheet.groups.map(g=>g.typ))].sort(),s.wahl.slice().sort());eq(sheet.groups.length,Math.max(MT.CNT[s.c]/2,m));
    for(const g of sheet.groups)for(const t of g.items)verify(t);
  }
  // Jede Auswahl hat genau eine Nummer: alle Plätze der Reihe nach.
  let platz=0;for(;;platz++){const code=String(platz*24*99).padStart(10,'0'),s=MT.decode(code);if(!s)break;if(MT.encode(s)!==code)assert.fail(code);count++}
  let alle=0,v=1;for(let k=1;k<=MT.MAXWAHL;k++){v=v*(N-k+1)/k;alle+=v}
  eq(platz,alle);eq(MT.decode('9999999999'),null);eq(MT.previous('0000000001'),null);
  return {name:'Exponentialfunktionen',count,bad};
};
