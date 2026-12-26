// Gegenproben für die beiden Erweiterungen. Alle alten Stichproben bleiben unverändert.
const assert=require('node:assert/strict');
const katex=require('../../docs/katex/katex.min.js');
const bild=Function('MTZ',require('fs').readFileSync(require.resolve('../../src/themen/quadratische-funktionen/bruecke.js'),'utf8')+';return brueckenBild')(require('../../src/shared/skizze.js'));
const seen=new Set();
function eq(x,y){
  if(Array.isArray(y)){
    assert.equal(x.length,y.length);
    return y.forEach((v,i)=>eq(x[i],v));
  }
  if(typeof y==='number')assert(typeof x==='number'&&Math.abs(x-y)<1e-6,x+' statt '+y);
  else assert.equal(x,y);
}
// Rückwärtsrechnung zu z = a(x − d)² + e: Jede Zeile muss für beide Lösungen stimmen, jede Umformung genau zur nächsten Zeile führen.
function zeilen(sol,xs){
  sol=sol.map(s=>s.replace(/^\$\{(.*)\}\$ \$/,(_,g)=>'$'+g));
  const js=w=>Number(Function('return '+w.replace(/\{,\}/g,'.').replace(/\\cdot/g,'*').replace(/(\d)\(/g,'$1*(').replace(/-\(/g,'-1*(').replace(/(\d)X/g,'$1*X').replace(/-X/g,'-1*X').replace(/\^2/g,'**2'))());
  const L=sol.filter(s=>/^\$.*\\quad \| /.test(s)).map(s=>s.slice(1,-1).split('\\quad | ')),i=sol.findIndex(s=>s.includes('\\quad | '));
  assert(L.length>1&&sol[i-1].endsWith(':'),'Einsetzen fehlt');
  const seiten=(g,x)=>g.split('=').map(w=>js(w.replace(/[xt]/g,'('+x+')').replace('\\pm ',x===xs[1]?'':'-')));
  assert(!sol.some(s=>/\\pm|\\mp/.test(s)),'± statt zwei Gleichungen');
  for(const [g] of L)if(!g.includes('^2')&&!/\\cdot/.test(g))eq(xs.filter(x=>{const [u,w]=seiten(g,x);return Math.abs(u-w)<1e-6}).length,1);
  for(const x of xs)for(const [g,op] of L){
    const [u,w]=seiten(g,x);if(!g.includes('^2')&&!/\\cdot/.test(g)&&Math.abs(u-w)>1e-6)continue;eq(u,w);
    const next=sol[sol.findIndex(s=>s.includes(g+'\\quad'))+1].slice(1,-1).split('\\quad')[0];
    if(next.startsWith('x_')||next.startsWith('t_'))continue;
    const r=seiten(next,x)[0];
    if(op.includes('sqrt'))eq(r*r,u);else if(op[0]===':')eq(r,u/js(op.slice(1)));else eq(r,u+js(op));
  }
  assert.equal(sol.filter(s=>/^\$[xt]_[12]=/.test(s)).length,2);
  xs.forEach((x,j)=>eq(js(sol.find(s=>s[3]===String(j+1)&&/^\$[xt]_/.test(s)).slice(1,-1).split('=').pop()),x));
}
// Gedruckten Term als Text und als Funktion lesen
function lies(s){
  const term=s.replace(/\{,\}/g,'.').match(/=([^$\\]+)\$?$/)[1];
  const js=term.replace(/^-(?=[x(])/,'-1*').replace(/([+-])(?=x|\()/g,'$11*').replace(/([\d)])(?=[x(])/g,'$1*').replace(/x(?=\()/g,'x*').replace(/\^2/g,'**2');
  assert(/^[x\d.*()+-]+$/.test(js),js);
  return [term,Function('x','return '+js)];
}
// Gedruckte Terme mit Brüchen und Wurzeln in Funktionen umwandeln
const zahl=s=>s.replace(/\{,\}/g,'.').replace(/\\frac\{(\d+)\}\{(\d+)\}/g,(_,z,n)=>'('+z+'/'+n+')').replace(/\\left|\\right|\\middle/g,'').replace(/\\cdot ?/g,'*');
const wertvon=s=>{
  const js=zahl(s).replace(/\\sqrt\{([\d.]+)\}/g,'W($1)').replace(/([\d)])(?=[x(W])/g,'$1*').replace(/x(?=\()/g,'x*').replace(/\^2/g,'**2').replace(/(^|[(+-])-(?=[xW(\d])/g,'$1-1*').replace(/-(?=[(xW])/g,'-1*');
  assert(/^[xW\d.*()+\/-]+$/.test(js),js);const g=Function('x','W','return '+js);return x=>g(x,Math.sqrt);
};
const koeff=g=>{const c=g(0),a=(g(1)+g(-1))/2-c;return [a,g(1)-a-c,c]}, istGanz=x=>Math.abs(x-Math.round(x))<1e-9;
const nullst=g=>{const [a,b,c]=koeff(g),D=b*b-4*a*c;return D<-1e-9?[]:D<1e-9?[-b/2/a]:[(-b+Math.sqrt(D))/2/a,(-b-Math.sqrt(D))/2/a]};
const nullst0=(m,n)=>m?1:n?0:9;   // Anzahl der Lösungen von mx + n = 0
const menge=(x,y)=>eq([...x].sort((p,q)=>p-q),[...y].sort((p,q)=>p-q));
// Rechenweg: Jede Gleichung in x stimmt an allen Lösungen (lineare an mindestens einer), die gedruckten Lösungen sind richtig und vollständig.
function gleichungen(sol,xs){
  let n=0;
  for(const s of sol){
    for(const [,g] of s.matchAll(/\$([^$]+)\$/g)){
      const w=g.split('\\quad |')[0],P=w.split('=');if(P.length!==2||!w.includes('x')||/x_|\\pm|p=|\\frac|[fgh]\(|y/.test(w)||P[0]==='x')continue;
      const [u,v]=P.map(wertvon),ok=xs.filter(x=>Math.abs(u(x)-v(x))<1e-6).length;assert(Math.abs(koeff(x=>u(x)-v(x))[0])>1e-9?ok===xs.length:ok,'Zeile stimmt nicht: '+s);n++;
    }
  }
  const W=[...sol.map(zahl).join('\n').matchAll(/x_[12](=|\\approx )([^,$]*)/g)].map(([,o,w])=>[o!=='=',wertvon(w.split('=').pop())(0)]);
  for(const [rund,w] of W)assert(xs.some(x=>Math.abs((rund?+x.toFixed(2):x)-w)<1e-6),'Lösung falsch: '+w);
  if(xs.length===2)for(const x of xs)assert(W.some(([rund,w])=>!rund&&Math.abs(w-x)<1e-6),'Lösung fehlt: '+x);
  if(xs.length===1)assert(zahl(sol.join(' ')).includes('x='+xs[0]+'$'));
  if(!xs.length)assert(/keine Nullstelle/.test(sol.join(' ')));
  return n;
}
function check(t,quad){
  // Beginnt die Aufgabe mit der Funktion, steht „Gegeben ist“ davor und der Auftrag in einer neuen Zeile. Zum Nachrechnen wieder nur die Gleichungen.
  assert(!/^\$(?:[fg]\(x\)|y)=[^$]*\$(?:\.|\n|, \$g)/.test(t.q),'„Gegeben ist“ fehlt: '+t.q);
  t={...t,q:t.q.replace(/^Gegeben ist (\$[^$]+\$)\.\n/,'$1\n').replace(/^Gegeben sind (\$[^$]+\$) und (\$[^$]+\$)\.\n/,'$1\n$2\n')};
  const {typ,q,sol,giv,ans:v,l,table,graph}=t;
  for(const s of [...t.einstieg?[t.einstieg]:[],q,...sol]){
    assert(s&&!/undefined|NaN|Infinity|Scheitel(?!punkt)|\+-|--/.test(s),s);
    const formulas=[...s.matchAll(/\$((?:\\\$|[^$])+?)\$(?![A-Z]\d)/g)];
    if(typ!=='B12')assert.equal(s.split('$').length%2,1);
    for(const [,tex] of formulas)if(!seen.has(tex)){
      katex.renderToString(tex,{strict:'error',throwOnError:true});seen.add(tex);
    }
  }
  const {a,b,c,n,k,d,e,U,V,A,pos,m,z,tr}=giv;
  const r=d-k,s=d+k, f=x=>a*(x-d)**2+e, j=l+1;
  if(quad){
    if(table&&typ!=='A07')eq(table.ys,table.xs.map(f));
    switch(typ){
      case 'A01':{
        const z=[...q.replace(/\{,\}/g,'.').matchAll(/\$(?:k=)?([\d.]+)\$/g)].map(m=>+m[1]);
        if(l===0){const [x,y=x]=z;return eq(v,[x*y,4*x*y,4])}
        if(l===1){assert(z[2]>1);return eq(v,[z[0]*z[2]*z[1]*z[2],z[0]*z[1]])}
        assert(v>1&&sol.at(-1).includes('positiv'));return eq(z[0]*v*v,z[1]);
      }
      case 'A03':if(l===2){
        // Beide Stücke liegen im Bild, das runde ohne Scheitelpunkt, das andere mit Knick.
        const i=v==='f'?0:1,K=graph.curves[i],P=graph.curves[1-i],[x1,x2]=graph.bereich[i],[y1,y2]=graph.bereich[1-i];
        assert(K[0]==='abs'&&x1<K[1]&&K[1]<x2&&typeof P[0]==='number'&&P[0]&&!(y1<=P[1]&&P[1]<=y2)&&(x2<y1||y2<x1));
        [x1,x2].forEach(x=>assert(Math.abs(x)<=3.5&&Math.abs(K[3]*Math.abs(x-K[1])+K[2])<=5));[y1,y2].forEach(x=>assert(Math.abs(x)<=3.5&&Math.abs(P[0]*(x-P[1])**2+P[2])<=5));return;
      }
      return eq(graph.curves[v==='f'?0:1],[A,U,V]);
      case 'H01':{
        // Nur mit Text und Bild prüfen: Der gewählte Graph erfüllt alle Angaben, der andere verletzt je nach Stufe genau eine.
        const i=v==='f'?0:1,wert=(K,x)=>K[0]*(x-K[1])**2+K[2],G=graph.curves,z=[...q.replace(/\{,\}/g,'.').matchAll(/\$([\d.]+)\$ m/g)].map(m=>+m[1]);
        assert(!/[fg]\(x\)/.test(q));G.forEach((K,j)=>{const [von,bis]=graph.bereich[j];eq(von,0);assert(bis<=7);for(let x=0;x<=bis;x+=.1)assert(wert(K,x)>-1e-9&&wert(K,x)<=6+1e-9,'unter der x-Achse')});
        if(!l){assert(G[0][0]*G[1][0]<0);return eq(G[i][0]>0,q.includes('Seil'))}
        const passt=K=>[Math.abs(wert(K,0)-z[0])<1e-6,Math.abs(K[2]-z[1])<1e-6,...l===2?[Math.abs(wert(K,z[2])-z[3])<1e-6]:[]],fehlt=passt(G[1-i]).filter(x=>!x).length;
        assert(G[i][0]<0&&passt(G[i]).every(Boolean));eq(fehlt,1);return assert(l<2||!passt(G[1-i])[2]);
      }
      case 'A07':{
        // a aus der gedruckten Tabelle: dividierte Differenzen, gleiche Schrittweite
        const {xs:X,ys:Y}=table,h=X[1]-X[0];assert(v);
        for(let i=2;i<X.length;i++){eq(X[i]-X[i-1],h);eq((Y[i]-2*Y[i-1]+Y[i-2])/(2*h*h),v)}
        assert.equal(h===1,l<2);assert(!/Differenz/.test(q+sol));return assert.equal(q.includes('Die Hälfte davon ist $a$'),l===0);
      }
      case 'B08':{
        // Alles aus dem gedruckten Term: Punkte im Ausschnitt, immer beide Seiten vom Scheitelpunkt.
        const g=lies(q.split('\n')[1])[1],[w,u,y]=graph.curves[0],F=graph.fenster,X=v.map(p=>p[0]);
        assert(v.length>=(l===2?4:3));v.forEach(([x,z])=>{eq(z,g(x));assert(F?x>=F.x.min&&x<=F.x.max&&z>=F.y.min&&z<=F.y.max:Math.abs(x)<=3.5&&Math.abs(z)<=5)});eq(g(u),y);
        assert.equal(!!graph.vor,l===0);eq(v.length,[7,5,7][l]);assert(!graph.bereich);X.forEach(x=>assert(X.includes(2*u-x)));if(l<2)eq(F.x.step||1,F.y.step||1),eq(F.x.box,F.y.box);
        // Jede Zeile beginnt beim Scheitelpunkt: s zur Seite, a mal s².
        sol.slice(1).forEach((z,i)=>{eq(+z.match(/^\$(\d)\$ zur Seite/)[1],i+1);eq(+z.match(/\^2=([^$]+)\$/)[1].replace('{,}','.'),w*(i+1)**2)});assert([[1],[-1,2,-2,.5,-.5],[1,-1,2,-2]][l].includes(w));
        if(l===2)assert(F.x.step===1&&F.y.step===2);
        return;
      }
      case 'B10':{
        const [w,x,y]=graph.curves[0],F=graph.fenster;assert(l===2||Math.abs(w)===1);const g=lies(q.match(/\$(?:f\(x\)|y)=[^$]+\$/)[0])[1],z=sol.join(' ');
        [0,1,2].forEach(i=>eq(g(i),w*(i-x)**2+y));eq(v,[x,y]);
        for(const [c,p] of [[F.x,x],[F.y,y]]){assert(c.min<0&&c.max>0&&c.min<p&&p<c.max);eq(Math.round(c.min/c.step),c.min/c.step)}
        assert.equal(x===0||y===0,l===0);assert(x||y);assert.equal(F.x.step,F.y.step);assert(l===2?[1,.5].includes(F.x.step)&&!/\(x[+-]/.test(q):F.x.step===1);
        assert(q.includes(F.x.step===1?'Ein Kästchen ist auf beiden':'Zwei Kästchen sind auf beiden'));
        if(x)assert(z.includes(Math.abs(x)/F.x.step+'$ Kästchen '+(x>0?'links':'rechts')));if(y)assert(z.includes(Math.abs(y)/F.y.step+'$ Kästchen '+(y>0?'unter':'über')));
        return;
      }
      case 'B11':{
        // Beide Gleichungen stehen in der Aufgabe. Der Lösungssatz und die Namen am Bild müssen zu den Kurven passen.
        const T=q.match(/^\$f\(x\)=(.+?)\$\n\$g\(x\)=(.+?)\$\n/).slice(1),[K,P]=graph.curves,wer=sol.at(-1).match(/durchgezogene Graph gehört zu \$([fg])\$, der gestrichelte zu \$([fg])\$/).slice(1);
        assert.equal(graph.namen,wer.join(''));assert(wer[0]!==wer[1]);assert.deepEqual(v,wer);
        wer.forEach((n,i)=>{const g=lies('y='+T['fg'.indexOf(n)])[1],[w,x,y]=graph.curves[i];[-2,0,1,3].forEach(u=>eq(g(u),w*(u-x)**2+y));assert(Math.abs(x)<=2&&Math.abs(y)<=4)});
        if(l===0)return assert(K[0]*P[0]<0&&K[1]!==P[1]);
        if(l===1)return assert(K[1]===P[1]&&K[2]===P[2]&&K[0]*P[0]>0&&K[0]!==P[0]);
        assert(K[0]===P[0]&&K[1]!==P[1]);return assert(T.filter(s=>/\)\(|x\(/.test(s)).length===1&&T.filter(s=>!s.includes('(')).length===1);
      }
      case 'B12':{
        const g=lies(q.match(/\$(?:f\(x\)|y)=[^$]+\$/)[0])[1],[neu,h]=lies(sol.at(-1));let u=0,w=0;
        for(const [,s,r] of q.matchAll(/\$(\d+)\$ Einheit(?:en)? nach (\w+)/g)){if(r==='rechts')u+=+s;else if(r==='links')u-=+s;else if(r==='oben')w+=+s;else w-=+s}
        assert.equal(!!u&&!!w,l>0);assert.equal(q.includes('ohne Klammern'),l===2);if(l===2)assert(!neu.includes('('));if(!l)assert(/^\$(?:f\(x\)|y)=x\^2\$/.test(q));
        return [-2,0,1,3].forEach(x=>{eq(h(x),g(x-u)+w);eq(v[0]*(x-v[1])**2+v[2],h(x))});
      }
      case 'B13':{
        const g=lies(q.match(/\$(?:f\(x\)|y)=[^$]+\$/)[0])[1],T=sol.filter(s=>/^\$(?:f\(x\)|y)=/.test(s)).map(s=>lies(s)[1]),z=q.match(/Geraden \$([xy])=(-?\d+)\$/);
        assert.equal(!!z,l===2);assert.equal(T.length,l===1?2:1);
        return [-2,0,1,3].forEach(x=>{if(l===0)eq(T[0](x),-g(x));else if(l===1){eq(T[0](x),-g(x));eq(T[1](x),g(-x))}else eq(T[0](x),z[1]==='x'?g(2*z[2]-x):2*z[2]-g(x))});
      }
      case 'C07':{
        // Nur mit dem gedruckten Term und Bereich: dicht abtasten, der offene Rand zählt nicht mit.
        const g=lies(q.split('\n')[1])[1],s=q.replace(/\{,\}/g,'.'),I=s.match(/\$\[(-?\d+);(-?\d+)\]\$/),O=s.match(/\$(-?\d+)(<x\\le |\\le x<)(-?\d+)\$/);assert.equal(!!O,l===2);assert.equal(!!I,l<2);
        const L=+(I?I[1]:O[1]),H=+(I?I[2]:O[3]),zu=[!O||O[2][0]!=='<',!O||O[2][0]==='<'],X=Array.from({length:(H-L)*4+1},(_,i)=>L+i/4),ys=X.map(g),innen=X.filter(x=>(x!==L||zu[0])&&(x!==H||zu[1])).map(g);
        const soll=[Math.min,Math.max].map(m=>{const y=m(...ys);return innen.includes(y)?y:null});eq(v.map(x=>x===null?'-':x),soll.map(x=>x===null?'-':x));
        assert.equal(d>L&&d<H,l!==1);if(!l)eq(d-L,H-d);
        const z=sol.join(' ').replace(/\{,\}/g,'.');['Minimum','Maximum'].forEach((w,i)=>{if(soll[i]===null)return assert(z.includes('kein '+w));
          const m=z.match(new RegExp('Das '+w+' ist \\$(-?[\\d.]+)\\$ bei (.*?)\\.( |$)'));eq(+m[1],soll[i]);eq([...m[2].matchAll(/x=(-?\d+)/g)].map(k=>+k[1]),X.filter((x,j)=>ys[j]===soll[i]&&(x!==L||zu[0])&&(x!==H||zu[1])))});
        return;
      }
      case 'D01':{
        // Den gedruckten Term auswerten und die Stufe am Aufbau erkennen: ablesen, sortieren, erst ausmultiplizieren.
        const [term,g]=lies(q.split('\n')[1]);[-2,0,1,3].forEach(x=>eq(v[0]*x*x+v[1]*x+v[2],g(x)));
        for(const s of sol.filter(s=>/^\$(f\(x\))?=.*x/.test(s)))[-2,1].forEach(x=>eq(lies(s)[1](x),g(x)));
        assert(v[0]);assert.equal(term.includes('('),l===2);
        const sortiert=/^-?[\d.]*x\^2([+-][\d.]*x)?([+-][\d.]+)?$/.test(term);
        if(l===0)assert(sortiert&&v.every(Boolean),term);
        if(l===1)assert(!sortiert,term);
        return;
      }
      case 'F03':case 'F04':case 'F07':case 'F08':case 'F10':case 'F11':case 'F12':case 'F13':case 'F14':{
        // Bereich F: Punkte, Nullstellen und Terme aus dem gedruckten Text lesen und unabhängig nachrechnen
        const Z=zahl(q),T=zahl(sol.join('\n')),pts=[...Z.matchAll(/\((-?[\d.]+)\|(-?[\d.]+)\)/g)].map(m=>[+m[1],+m[2]]);
        const zeile=s=>(s.match(/^\$(?:[fg]\(x\)|y)=([^$]+)\$$/)||[])[1],terme=q.split('\n').map(zeile).filter(Boolean);
        const mit=(t,o)=>wertvon(Object.entries(o).reduce((u,[k,w])=>u.split(k).join('('+w+')'),t)),ende=(i=1)=>wertvon(sol.map(zeile).filter(Boolean).at(-i).split('=').pop());
        const gleich=(g,h)=>[-2,-1,0,1,3].forEach(x=>eq(g(x),h(x))),wert=(re,u=Z)=>{const m=u.match(re);assert(m,re+' '+u);return wertvon(m[1])(0)};
        const Nst=()=>[...q.matchAll(/x(?:_[12])?=([^$]+)\$/g)].map(m=>wertvon(m[1])(0)),A=()=>wert(/a=(-?[\d.]+)/);
        if(typ==='F03'){const [t]=terme,[P]=pts,g=mit(t,{e:v});eq(g(P[0]),P[1]);gleich(ende(),g);if(l===0)assert.equal(t,'x^2+e');return assert.equal(istGanz(P[0]),l<2)}
        if(typ==='F04'){
          const [t]=terme;
          if(l<2){const [P]=pts,alle=[];for(let w=-30;w<=30;w++)if(Math.abs(mit(t,{d:w})(P[0])-P[1])<1e-9)alle.push(w);eq(alle.length,2);
            if(l===1)return menge(v,alle);assert(!t.includes('+')&&!/^-|^\d/.test(t));return eq(v,q.includes('rechts von')?Math.max(...alle):Math.min(...alle))}
          const x0=wert(/P\((-?\d+)\|h\)/),G=wertvon(t.split('x').join('('+x0+')').split('d').join('x')),E=v[0];
          return [['<',E-1],['=',E],['>',E+1]].forEach(([o,h])=>{const n=nullst(w=>G(w)-h).length,z=sol.map(zahl).find(u=>u.startsWith('$h'+o+E+'$'));assert(z,o);assert(z.includes(['kein','ein Wert','zwei'][n]),z)});
        }
        if(typ==='F07'){const {xs,ys}=table,g=x=>v[0]*(x-v[1])**2+v[2];xs.forEach((x,i)=>eq(g(x),ys[i]));gleich(ende(),g);
          if(l===0)return assert(q.includes('Scheitelpunkt ist')&&xs.length===3&&xs.includes(v[1]));
          if(l===1)return assert(!q.includes('Scheitelpunkt ist')&&xs.length===5&&xs.includes(v[1])&&xs[2]!==v[1]);
          return assert(!xs.includes(v[1])&&xs.includes(0)&&new Set(ys).size===ys.length)}
        if(typ==='F08'){const g=ende(),[p,o]=pts;eq(pts.length,2);pts.forEach(([x,y])=>eq(g(x),y));eq(koeff(g)[0],A());eq(v,koeff(g));
          if(l===0)return eq(p[0],0);if(l===1)return assert(p[0]&&o[0]&&o[0]-p[0]===1);return assert(o[0]-p[0]>=2&&!istGanz(A())&&T.includes('eindeutig'))}
        if(typ==='F10'){const R=Nst(),g=ende(),dop=q.includes('doppelte'),a0=A();R.forEach(x=>eq(g(x),0));eq(koeff(g)[0],a0);eq(nullst(g).length,dop?1:2);menge(v.slice(1),dop?[R[0],R[0]]:R);eq(v[0],a0);
          if(l===0)return assert(a0===1&&R.every(istGanz));if(l===1)return assert(a0<0&&R[0]*R[1]<0);return assert(dop||!istGanz(R[0]))}
        if(typ==='F11'){const R=Nst(),[P]=pts;assert(R.every(Boolean));
          if(v===false)return assert(l===2&&P[1]===0&&R.includes(P[0])&&T.includes('Nein'));
          const g=ende();R.forEach(x=>eq(g(x),0));eq(g(P[0]),P[1]);eq(v[0],koeff(g)[0]);assert.equal(P[0]===0,l===0);return assert.equal(T.includes('Ja,'),l===2)}
        if(typ==='F12'){const x0=wert(/\$x=(-?[\d.]+)\$/),K=l===2?wert(/Gerade \$y=(-?\d+)\$/):0,P=pts.at(-1),g=ende(),[ka,kb]=koeff(g);
          eq(g(x0),K);eq(-kb/2/ka,x0);eq(g(P[0]),P[1]);eq(v,[ka,x0,K]);gleich(ende(2),g);return assert(q.includes(['doppelte','berührt die $x$-Achse','Gerade'][l]))}
        if(typ==='F13'){
          if(l===0){const G=[...q.matchAll(/\$(?:[fg]\(x\)|y)=([^$]+)\$/g)].map(m=>wertvon(m[1])),[S]=pts;eq(G.length,2);G.forEach(g=>{const [ka,kb]=koeff(g);eq(g(S[0]),S[1]);eq(-kb/2/ka,S[0])});eq(v,false);return assert(T.includes('nicht eindeutig'))}
          if(l===1){const G=sol.map(zeile).filter(Boolean).map(t=>wertvon(t.split('=').pop()));assert(G.length>=2&&Math.abs(G[0](0.37)-G[1](0.37))>1e-9);G.forEach(g=>pts.forEach(([x,y])=>eq(g(x),y)));return assert(pts.every(p=>p[1]===0))}
          const L=q.split('\n').slice(1);eq(L.length,3);eq(new Set(v).size,3);
          return L.forEach((z,i)=>{const B=T.split('\n('+(i+1)+')')[1]||T.split('('+(i+1)+')')[1];
            if(z.includes('Nullstellen')){eq(v[i],'viele');return assert(B.split('\n(')[0].includes('unendlich'))}
            const [S,P]=[...zahl(z).matchAll(/\((-?[\d.]+)\|(-?[\d.]+)\)/g)].map(m=>[+m[1],+m[2]]),a0=(P[1]-S[1])/(P[0]-S[0])**2;eq(v[i],a0?1:0);assert(B.split('\n(')[0].includes(a0?'Genau eine':'keine'))})}
        // F14
        const [t]=terme,x0=wert(/\$x=(-?[\d.]+)\$/),L=t.includes('c')?'c':'b';
        if(v===null||v==='nie'){assert(l===2&&x0===0&&L==='b');const z=mit(t,{b:1})(0);eq(z,mit(t,{b:5})(0));assert.equal(v===null,z===0);return assert(T.includes(v?'gar keine':'nicht bestimmen'))}
        eq(mit(t,{[L]:v})(x0),0);return assert(l===0?L==='c':L==='b'&&x0!==0);
      }
      case 'G01':case 'G05':case 'G06':case 'G09':{
        // Bereich G: gedruckte Terme lesen, Schnittpunkte und Bereiche unabhängig nachrechnen
        const Z=zahl(q),T=zahl(sol.join('\n')),term=(u,h)=>{const m=u.match(new RegExp('^\\$'+h+'=([^$]+)\\$$','m'));return m&&wertvon(m[1])};
        const g1=term(q,'(?:f\\(x\\)|y)'),g2=term(q,'g\\(x\\)'),diff=g1&&g2&&(x=>g1(x)-g2(x)),nah=(x,y)=>Math.abs(x-y)<1e-9;
        const loes=g=>{const [A,B,C]=koeff(g);if(!nah(A,0))return nullst(g).sort((x,y)=>x-y);if(!nah(B,0))return [-C/B];return nah(C,0)?'alle':[]};
        // Rechenweg: Jede Gleichung mit x stimmt an allen gemeinsamen Stellen
        const wegOk=X=>{let n=0;for(const s of sol){const m=s.replace('\\sqrt{\\phantom{x}}','').match(/^\$\{?([^$]*x[^$]*?)\}?(?:\\quad \|[^$]*)?\$/),w=m&&m[1].split('=');if(!w||w.length!==2||/x_|\\pm|[fg]\(|^[pq]=|^y|S/.test(m[1])||w[0]==='x')continue;const [o,p]=w.map(wertvon);const k=X.filter(x=>nah(o(x),p(x))).length;assert(k===X.length||k&&nah(koeff(x=>o(x)-p(x))[0],0),'Zeile stimmt nicht: '+s);n++}return n};
        const punkte=X=>{eq(v.length,X.length);X.forEach((x,i)=>{eq(v[i][0],x);eq(v[i][1],g1(x));eq(g1(x),g2(x));assert(T.includes('('+ +x.toFixed(4)+'|'+ +g1(x).toFixed(4)+')$'),'Punkt fehlt '+x)})};
        if(typ==='G01'){
          eq(l,2);assert(graph.blank&&!graph.noAxes&&!/Achsen fest|Achsen passen/.test(q+T));const X=loes(diff),F=graph.fenster,P=[...T.matchAll(/\\approx \((-?[\d.]+)\|(-?[\d.]+)\)/g)].map(m=>[+m[1],+m[2]]),[A,B]=koeff(g1),x0=-B/2/A;
          eq(X.length,2);eq(P.length,2);X.forEach((x,i)=>{assert(!istGanz(2*x));assert(Math.abs(P[i][0]-x)<=.0501&&Math.abs(P[i][1]-g1(x))<=.0501);eq(graph.points[i][0],x);eq(graph.points[i][1],g1(x))});
          for(const [x,y] of [...X.map(x=>[x,g1(x)]),[x0,g1(x0)],[0,0]])assert(x>=F.x.min&&x<=F.x.max&&y>=F.y.min&&y<=F.y.max,'außerhalb');
          eq(F.x.max-F.x.min,7);eq(F.y.max-F.y.min,9);
          const [[ka,kd,ke],[,km,kn]]=graph.curves;return [-1,0,2].forEach(x=>{eq(ka*(x-kd)**2+ke,g1(x));eq(km*x+kn,g2(x))});
        }
        if(typ==='G05'){
          const X=loes(diff);eq(koeff(g1)[0],koeff(g2)[0]);if(l===0)eq(koeff(g1)[0],1);if(l===1)assert(!nah(koeff(g1)[0],1));if(l<2)assert(Array.isArray(X)&&X.length===1);
          if(X==='alle'){eq(v,'alle');return assert(T.includes('unendlich viele'))}
          if(!X.length){eq(v.length,0);const h=g2(0)-g1(0);return assert(T.includes('keinen gemeinsamen Punkt')&&T.includes('$'+Math.abs(h)+'$ Einheit')&&T.includes(h>0?'über dem':'unter dem'))}
          assert(wegOk(X)>=2);assert(T.includes('$x='+X[0]+'$'));return punkte(X);
        }
        if(typ==='G06'){
          const X=loes(diff),[A,B]=koeff(g1),[A2,B2]=koeff(g2);assert(!nah(A,A2));assert(wegOk(X)>=2);punkte(!l?X:X.includes(0)?[0,...X.filter(x=>x)]:[...X].reverse());   // S₁ gehört zu x₁, beim Ausklammern ist das 0
          if(l===0)return assert(nah(B,0)&&nah(B2,0)&&X.length===2&&X.every(istGanz)&&T.includes('x_1='+X[0]+',\\quad x_2='+X[1]));
          assert(!nah(B/A,B2/A2),'dieselbe Achse');if(l===1)return assert(X.length===2&&X.every(istGanz));
          assert.equal(T.includes('berühren'),X.length===1);assert.equal(T.includes('keinen gemeinsamen'),!X.length);return assert(X.length<2||X.every(x=>!istGanz(x)));
        }
        // G09: Bereich aus der letzten Zeile lesen und an vielen Stellen mit der Ungleichung vergleichen
        const o=T.replace(/\\le /g,'≤').replace(/\\ge /g,'≥').split('\n').at(-1),b1=o.match(/\$x([<≤])(-?[\d.]+)\$ oder \$x([>≥])(-?[\d.]+)\$/),b2=o.match(/\$(-?[\d.]+)([<≤])x([<≤])(-?[\d.]+)\$/);assert(b1||b2,o);
        const [u,w]=b1?[+b1[2],+b1[4]]:[+b2[1],+b2[4]],mit=/[≤≥]/.test(o),drin=x=>mit&&(nah(x,u)||nah(x,w))||(b1?x<u||x>w:x>u&&x<w);let soll;
        // Überall dieselbe einfache Frage, nie eine Ungleichung in der Aufgabe
        assert(/^Für welche \$x\$ liegt der Graph (ober|unter)halb der x-Achse\?( Lies am Bild ab\.)?$/.test(q.split('\n').at(-1))&&!/[<>]|\\[lg]e /.test(q));
        const h=l<2?x=>graph.curves[0][0]*(x-graph.curves[0][1])**2+graph.curves[0][2]:g1;soll=q.includes('oberhalb')?x=>h(x)>1e-9:x=>h(x)<-1e-9;
        if(l<2){
          const F=graph.fenster,p=graph.points.map(p=>p[0]);assert(!graph.blank&&!q.includes('='));
          graph.points.forEach(([x,y])=>{eq(h(x),0);eq(y,0);assert(istGanz(l?2*x:x)&&x>F.x.min&&x<F.x.max)});assert.equal(p.every(istGanz),!l);
          eq(F.x.max-F.x.min,l?7:14);assert(Math.abs(graph.curves[0][2])<F.y.max);
        }else{assert(!graph&&loes(g1).every(istGanz));eq(Math.abs(koeff(g1)[0]),1);assert(wegOk(loes(g1))>=1)}
        assert(!mit);for(let x=-15;x<=15;x+=.25)assert.equal(drin(x),soll(x),o+' bei '+x);eq(v,[u,w,!!b1]);return;
      }
      case 'D03':case 'D04':case 'D05':case 'D06':case 'D07':case 'D08':{
        // Brüche in Zahlen umwandeln, dann jeden gedruckten Term auswerten.
        const term=s=>(s.match(/^(?:\(\d\) )?\$(?:(?:[fg]\(x\)|y)?=)?([^$=]*x[^$=]*)\$$/)||[])[1],T=q.split('\n').map(term).filter(Boolean),X=[-2,0,1,3],gleich=(g,h)=>X.every(x=>Math.abs(g(x)-h(x))<1e-6);
        const koeff=g=>{const c=g(0),a=(g(1)+g(-1))/2-c;return [a,g(1)-a-c,c]},S=g=>{const [a,b]=koeff(g);return [-b/2/a,g(-b/2/a)]},ganz=x=>Math.abs(x-Math.round(x))<1e-9,L=sol.map(term).filter(Boolean),text=zahl(sol.join(' '));
        const punkt=(name,[x,y])=>{const m=text.match(new RegExp(name+'\\(([^|]+)\\|([^)]+(?:\\)?))\\)\\$'));assert(m,'Punkt fehlt: '+text);eq(wertvon(m[1])(0),x);eq(wertvon(m[2])(0),y)};
        if(typ==='D03'||typ==='D04'){
          const g=wertvon(T[0]),[a1,b1,c1]=koeff(g),s=S(g);eq(typ==='D03'?v.slice(1):v,s);punkt('S',s);L.forEach(x=>assert(gleich(wertvon(x),g),x));
          if(l===0)assert(a1===1&&ganz(b1/2));
          if(typ==='D03'){if(l===1)assert(Math.abs(a1)>1&&ganz(s[0]));if(l===2)assert(a1<0&&!ganz(s[0]));assert(L.length>=3)}
          else{if(l===1)assert(a1<0||!ganz(s[0]));if(l===2)assert(ganz(3*s[0])&&!ganz(s[0])&&L.length===3)}
          return;
        }
        if(typ==='D05'){
          if(l===2){const m=zahl(q).match(/=([\d.-]*)x\^2\+bx([+-]\d+)\$/),A=m[1]===''?1:m[1]==='-'?-1:+m[1];eq(v,[A,+m[2]]);
            const D=text.match(/d=\(?\\frac\{-b\}\{2\*\(?(-?[\d.]+)\)?\}=(-?)(?:\\frac\{b\}\{(\d)\}|b)\$/);assert(D,text);eq(+D[1],A);eq((D[2]?-1:1)/(D[3]||1),-1/(2*A));return assert(text.includes('P(0|'+m[2].replace('+','')+')'))}
          const [g,h]=T.map(wertvon),p=koeff(g),w=koeff(h);assert(p[0]===w[0]);
          if(!l){assert(p[1]===w[1]&&p[2]!==w[2]);return eq(v,[S(g)[0],p[2],S(h)[0],w[2]])}
          assert(p[1]!==w[1]&&p[2]===w[2]);punkt('S_f',S(g));punkt('S_g',S(h));return eq(v,[...S(g),...S(h),p[2]]);
        }
        if(typ==='D06'){
          if(l===2){const m=q.split('\n').slice(1).join().match(/^\$f\(x\)=(-?\d*)\(x-p\)\^2\+q\$,\$g\(x\)=(.*)\$$/),A=m[1]===''?1:m[1]==='-'?-1:+m[1],g=wertvon(m[2]);assert(gleich(x=>A*(x-v[0])**2+v[1],g));return assert(text.includes('p='+v[0]+'$')&&text.includes('q='+v[1]+'$'))}
          const g=wertvon(q.match(/\$(?:f\(x\)|y)=(.*?)\$/)[1]),W=T.slice(1),i=W.map(s=>gleich(wertvon(s),g));assert.equal(W.length,l+2);assert.equal(i.filter(Boolean).length,1);assert.equal(new Set(W).size,W.length);
          assert(sol.at(-1).includes(['erste','zweite','dritte'][i.indexOf(true)]));L.forEach(x=>assert(gleich(wertvon(x),g),x));return eq(v,koeff(g));
        }
        if(typ==='D07'){
          const g=wertvon(T[0]),ok=T.map(s=>gleich(wertvon(s),g)),i=ok.indexOf(false);assert(i>0&&ok.slice(i).every(x=>!x));L.forEach(x=>assert(gleich(wertvon(x),g),x));
          for(let n=i+1;n<T.length;n++)assert(gleich(wertvon(T[n]),wertvon(T[i])),'Folgezeile');assert(gleich(wertvon(L.at(-1)),g));
          if(l===2){eq(v,[i+1,...S(g)]);assert.equal(T.length,5);return assert(sol[0].includes('('+(i+1)+')'))}
          assert.equal(T.length,l?3:2);if(!l){eq(koeff(wertvon(T[1]))[1],0);return eq(v,koeff(g))}return eq(v,[koeff(g)[0],...S(g)]);
        }
        const g=wertvon(T[0]),s=S(g),c1=koeff(g)[2];T.forEach(x=>assert(gleich(wertvon(x),g),x));assert.equal(T.length,l?3:2);assert(!/(?<!f)\(x\)/.test(q));
        const N0=()=>{const m=text.match(/x_1=(-?[\d.]+),\\quad x_2=(-?[\d.]+)/);eq(g(+m[1]),0);eq(g(+m[2]),0);assert(+m[1]<+m[2])};
        if(!l){punkt('S',s);punkt('S_y',[0,c1]);return eq(v,[...s,c1])}
        if(l===2){N0();eq(v.slice(2),[s[1],c1]);assert(text.includes('Funktionswert ist $'+s[1]+'$ bei $x='+s[0]+'$')&&text.includes('f(0)='+c1+'$'));return assert.equal(q.includes('kleinsten'),koeff(g)[0]>0)}
        if(/Nullstellen/.test(q)){N0();return}return /Scheitelpunkts\?/.test(q)?punkt('S',s):punkt('S_y',[0,c1]);
      }
      case 'E03':case 'E04':case 'E05':case 'E06':case 'E09':case 'E10':case 'E12':case 'E14':case 'E15':{
        const G=q.split('\n').map(s=>(s.match(/^\$(?:[fgh]\(x\)|y)=(.+)\$$/)||[])[1]).filter(Boolean).map(wertvon),W=G.map(nullst),K=G.map(koeff),glatt=x=>istGanz(4*x),text=zahl(sol.join('\n'));
        const teile=()=>{const o=[];for(const s of sol){if(/^Für \$[fgh]\$/.test(s))o.push([]);o.at(-1).push(s)}return o}, gerundet=()=>assert.equal(text.includes('approx'),!!giv.tr);
        if(typ==='E03'&&l===2){assert.equal(W.map(x=>x.length).sort().join(),'0,1,2');gerundet();v.forEach((x,i)=>{menge(x,W[i]);gleichungen(teile()[i],W[i])});return assert(!glatt(W.find(x=>x.length===2)[0]))}
        if(typ==='E03'||typ==='E04'){
          menge(v,W[0]);assert.equal(W[0].length,2);assert(gleichungen(sol,W[0]));if(!l)eq(K[0][0],1);if(l===1)assert(typ==='E03'?K[0][0]!==1:K[0][0]<0);if(typ==='E04')assert(K[0][1]);
          if(l===2)gerundet();return assert.equal(glatt(W[0][0]),l<2);
        }
        if(typ==='E05'||typ==='E06'){
          let g=G[0];if(l===2){const [u,w]=q.split('\n')[1].slice(1,-1).split('=').map(wertvon),r=koeff(w);g=x=>u(x)-w(x);assert(r[2]&&!!r[1]===(typ==='E05'))}
          const xs=nullst(g);assert.equal(xs.length,2);menge(v,xs);assert(gleichungen(sol,xs));
          if(typ==='E05'){eq(g(0),0);assert(sol.includes('Klammere $x$ aus:'))}else assert(!/\(x\)/.test(q.replace('f(x)','')));assert.equal(xs.every(istGanz),l!==1);if(!l)eq(koeff(g)[0],1);return;
        }
        if(typ==='E09'){
          menge(v,W[0]);assert(gleichungen(sol,W[0])>=3);const p=K[0][1]/K[0][0];assert(K[0][2]);
          if(l===2)assert(Math.abs(K[0][0])<1&&istGanz(p)&&!istGanz(p/2)&&W[0].every(istGanz));else assert(istGanz(p/2));
          if(l===1){gerundet();assert(!glatt(W[0][0])&&/Vereinfache/.test(q)&&/sqrt\{\d+\*\d+\}/.test(text))}return;
        }
        if(typ==='E10'){
          const wort=['keine Nullstelle','genau eine Nullstelle','zwei Nullstellen'];
          if(!l){const z=[...q.matchAll(/die Zahl \$(-?\d+)\$/g)].map(m=>1+Math.sign(+m[1]));assert.equal(new Set(z).size,3);sol.forEach((s,i)=>assert(s.includes(wort[z[i]])));return eq(v,z)}
          const [A,B,C]=K[0],D=(B/A/2)**2-C/A;eq(v,Math.abs(D)<1e-9?1:1+Math.sign(D));eq(+text.match(/-q=.*=(-?[\d.]+)\$/)[1],+D.toFixed(4));if(l===2)assert(Math.abs(D)<.011);return assert(sol.at(-1).includes(wort[v]));
        }
        if(typ==='E12'){
          const art=([,B,C])=>B?C?'P':'A':'W',name={A:'Ausklammern',W:'Wurzelziehen',P:'pq-Formel'};
          if(l===1){eq(v,K.map(art));assert.equal(new Set(v).size,3);return sol.forEach((s,i)=>assert(s.includes(name[v[i]])))}
          if(!l){assert.equal(K.map(art).sort().join(),'A,W');return v.forEach((x,i)=>{menge(x,W[i]);assert(teile()[i][0].includes(name[art(K[i])]));gleichungen(teile()[i],W[i])})}
          const i=sol.findIndex(s=>s.startsWith('Weg 2'));menge(v,W[0]);gleichungen(sol.slice(0,i),W[0]);gleichungen(sol.slice(i),W[0]);return assert(sol[0].startsWith('Weg 1')&&/pq-Formel/.test(sol[i])&&/kürzer/.test(sol.at(-1)));
        }
        if(typ==='E14'){
          if(/Warum/.test(q)){const x=[...zahl(q).matchAll(/f\((-?[\d.]+)\)/g)].map(m=>+m[1]);assert.equal(l,2);assert.equal(x.length,3);eq(v,x.map(G[0]));eq(W[0],[x[1]]);assert(v[0]*v[2]>0);return x.forEach((u,i)=>assert(text.includes('f('+u+')='+v[i]+'$')))}
          const z=+q.match(/\^2-(\d+)/)[1];assert(v[0]**2<z&&v[1]**2>z);return eq(v[1]-v[0],10**-l);
        }
        const gleich=(p,g)=>[-1,0,2].forEach(x=>eq(wertvon(p)(x),g(x)));
        if(!l){const z=[...q.matchAll(/x_[12]=(-?\d+)/g)].map(m=>+m[1]);eq(v,[1,...z]);return gleich(sol.at(-1).slice(1,-1).split('=').pop(),x=>(x-z[0])*(x-z[1]))}
        if(l===1){menge(v.slice(1),W[0]);eq(v[0],K[0][0]);gleichungen(sol,W[0]);assert(K[0][0]!==1&&/\(x.*\)\(x.*\)/.test(sol.at(-1)));return gleich(sol.at(-1).slice(1,-1).split('=').pop(),G[0])}
        assert(W.some(x=>x.length<2));
        return W.forEach((x,i)=>{menge(v[i],x);const s=teile()[i];if(!x.length)return assert(/keine Produktform/.test(s.at(-1)));for(const p of s.at(-1).slice(1,-1).split('=').slice(1))gleich(p,G[i])});
      }
      case 'F09':{
        // Nur mit den gedruckten Punkten nachrechnen.
        const p=[...q.replace(/\{,\}/g,'.').matchAll(/[ABC]\(([^|]+)\|([^)]+)\)/g)].map(m=>[+m[1],+m[2]]),X=p.map(u=>u[0]),text=sol.join(' ');
        // Ein Punkt liegt immer auf der y-Achse, übrig bleiben zwei Gleichungen für a und b.
        assert.equal(p.length,3);assert(p.flat().every(x=>istGanz(l===2?2*x:x))&&v[0]);p.forEach(([x,y])=>eq(v[0]*x*x+v[1]*x+v[2],y));
        assert([['-1,0,1'],['0,1,2','-2,-1,0'],['-1,0,2','-2,0,1']][l].includes(X.join()),X.join());
        const G=sol.map(s=>(s.match(/^\$(-?[\d.{},]+=[^$x\\]*[ab][^$x\\]*)(?:\\quad[^$]*)?\$$/)||[])[1]).filter(Boolean);assert(G.length>=(l?7:6));
        for(const s of G){const [u,w]=s.replace(/\{,\}/g,'.').split('=').map(e=>Function('a','b','return '+e.replace(/([\d.])(?=[ab])/g,'$1*').replace(/-(?=[ab])/g,'-1*'))(v[0],v[1]));eq(u,w)}
        return;
      }
      case 'H02':{
        const [weit,hoch]=q.replace(/\{,\}/g,'.').match(/\$([\d.]+)\$ m breit und \$([\d.]+)\$ m hoch/).slice(1).map(Number);
        assert(hoch<=weit,'Bogen höher als breit');
        assert.equal(q.includes('Ursprung des Koordinatensystems liegt'),l===0);
        assert.equal(q.includes('Lege selbst'),l===1);assert.equal(q.includes('einmal in die Mitte und einmal'),l===2);
        if(l<2)return eq(v,[weit/2,hoch]);
        const [f,g]=['f','g'].map(n=>lies(sol.find(s=>s.startsWith('$'+n+'(x)=')))[1]);
        eq(f(weit/2),0);eq(f(-weit/2),0);eq(f(0),hoch);eq(g(0),0);eq(g(weit),0);eq(g(weit/2),hoch);
        return eq(v,[(f(1)-2*f(0)+f(-1))/2,weit/2,hoch]);
      }
      case 'H04':{
        const text=q.replace(/\{,\}/g,'.'),[,name,A0,D0,E0='0']=text.match(/\$([hLVT])\(t\)=(-?[\d.]*)\(t-([\d.]+)\)\^2(?:\+([\d.]+))?\$/),W=A0===''?1:+A0,D=+D0,E=+E0,anfang=+(W*D*D+E).toFixed(6),S=sol.join(' ').replace(/\{,\}/g,'.');
        assert.equal(name==='h',l<2);assert(D>0&&E>=0);
        if(!l){const z=+text.match(/die Zahl \$([\d.]+)\$/)[1];assert(z===D||z===E);assert(D!==E);eq(v,z);return assert(S.includes(z===D?'Nach $'+D+'$ s':'höchstens $'+E+'$ m'))}
        eq(v,[anfang,D,E]);assert(S.includes(name+'(0)=')&&S.includes('='+anfang+'$'));
        if(l===1)return assert(anfang>0&&W===-5);
        assert(W>0&&S.includes('\\le t\\le '+D));if(name==='L')assert(anfang<=100&&E>=5);if(name==='T')assert(anfang<=95&&E>=18);return;
      }
      case 'H06':{
        // Breite durch Abzählen in kleinen Schritten, Mauer aus dem Text
        const text=q.replace(/\{,\}/g,'.'),f=lies(q.split('\n')[1])[1],z=+text.match(/in \$([\d.]+)\$ m Höhe/)[1],W=text.match(/Bei \$x=(-?\d+)\$ steht eine senkrechte Mauer. Frei ist nur der Teil (links|rechts)/);
        assert.equal(!!W,l===2);let b=0,voll=0,hoch=0;const N=6e3,sch=60/N;
        for(let i=0;i<N;i++){const x=-20+(i+.5)*sch,y=f(x);hoch=Math.max(hoch,y);if(y>=z){voll+=sch;if(!W||(W[2]==='links'?x<+W[1]:x>+W[1]))b+=sch}}
        assert(Math.abs(b-v)<3*sch,b+' statt '+v);assert(!W||voll-b>.9&&b>.9);
        const ns=nullst(f);assert(Math.abs(ns[0]-ns[1])>=hoch*.99,'Bogen höher als breit');
        // Abstand immer als x_2 − x_1, an der Mauer mit ihrer Stelle
        const ab=sol[sol.length-1].replace(/\{,\}/g,'.');assert(l===2?ab.includes(W[2]==='links'?W[1]+'-x_1=':'x_2-'+W[1]+'='):ab.includes('x_2-x_1='),ab);
        return zeilen(sol,nullst(x=>f(x)-z).sort((p,q)=>p-q).map(x=>+x.toFixed(6)));
      }
      case 'H07':{
        const {mitte,halb,hoehe,links,rechts,fahrzeug}=t.bruecke;
        assert(t.einstieg.includes('Fahrbahn'));assert.equal(q.includes('linke Kante'),l!==1);
        const text=q.replace(/\{,\}/g,'.'),zahl=r=>+text.match(r)[1];eq(zahl(/([\d.]+)\$ m hoch/),fahrzeug);
        // Standard nennt nur die Breite, Experte dazu einen Abstand nach oben.
        if(l===1){eq(zahl(/([\d.]+)\$ m breit/),rechts-links);eq(links+rechts,2*mitte);assert(sol.some(s=>s.includes(':2=')))}
        else{eq(zahl(/linke Kante liegt bei \$x=([-\d.]+)/),links);eq(zahl(/die rechte bei \$x=([-\d.]+)/),rechts)}
        const abstand=l===2?zahl(/mindestens \$([\d.]+)/):0;
        const wert=x=>hoehe*(1-((x-mitte)/halb)**2);
        const niedrig=Math.min(wert(links),wert(rechts));
        assert(links<rechts&&links>=mitte-halb&&rechts<=mitte+halb);
        assert(fahrzeug>0&&sol.length>=6);
        eq(v,niedrig-fahrzeug>=abstand-1e-9);assert.equal(v,sol.at(-1).startsWith('Ja'));
        // Maße wie im Straßenverkehr, und die Skizze verrät vor der Rechnung weder das Ergebnis noch die Höhen.
        assert(fahrzeug>=2&&fahrzeug<=6.5&&rechts-links>=2&&rechts-links<=6,JSON.stringify(t.bruecke));
        const form=x=>bild({...t.bruecke,fahrzeug:x},false).replace(/[\d,]+ m(?= hoch|<)/g,'H');
        assert.equal(form(niedrig+.5),form(niedrig-.5));
        assert.equal((bild(t.bruecke,false).match(/>\? m</g)||[]).length,2);
        const fertig=bild(t.bruecke,true);
        assert(!/NaN|undefined|\?/.test(fertig));
        [wert(links),wert(rechts),fahrzeug].forEach(x=>assert(fertig.includes('>'+String(+x.toFixed(4)).replace('.',',')+' m<')));
        if(l===1)assert(bild(t.bruecke,false).includes('x = ?'));
        // Experte: Höhe genug ist immer da, nur der Abstand entscheidet.
        if(l===2)return assert(niedrig>fahrzeug&&Math.abs(niedrig-fahrzeug-abstand)>.09);
        return eq(Math.abs(niedrig-fahrzeug),.5);
      }
      case 'H10':{
        const text=q.replace(/\{,\}/g,'.'),ziel=+text.match(/(?:genau|mindestens) \$([\d.]+)\$ m/)[1];
        if(l===0){
          // Nur das Bild: Zeiten und Höhe müssen auf Karolinien liegen, der Term steht nicht im Text.
          assert(!text.includes('h(t)')&&graph.mode==='zeit');
          const [A,T,E]=graph.curves[0],kx=T>3.5?1:.5,ky=E>50?10:5;
          eq(A,-5);eq(E,5*T*T);assert.equal(v.length,2);assert(v[0]>0&&v[0]<v[1]&&q.includes('Ball')===E<=25);eq(ziel%ky,0);eq(graph.ziel,ziel);
          assert(2*T/kx<=14&&E/ky<=13,'Bild zu groß');assert(E-ziel>=ky/2,'zu nah am höchsten Punkt');
          return v.forEach((x,i)=>{eq(x%kx,0);eq(A*(x-T)**2+E,ziel);eq(graph.points[i],[x,ziel])});
        }
        const [T,E]=text.match(/\(t-([\d.]+)\)\^2\+([\d.]+)\$/).slice(1).map(Number),zeiten=[-1,1].map(s=>T+s*Math.sqrt((E-ziel)/5));
        eq(E,5*T*T);assert(zeiten[0]>0&&E<=185&&q.includes('Ball')===E<=25);eq(giv.zeiten,zeiten);zeilen(sol,zeiten);if(l===1)assert(sol[sol.length-1].includes('t_2-t_1='));
        const ab=text.match(/erst ab \$t=([\d.]+)/),bis=text.match(/vom Start bis \$t=([\d.]+)/);
        assert.equal(!!(ab||bis),l===2);
        // Dauer unabhängig durch Abzählen in kleinen Schritten
        const N=1e4,p=2*T/N;let zeit=0;
        for(let i=0;i<N;i++){const x=(i+.5)*p;if(-5*(x-T)**2+E>=ziel&&(!ab||x>=+ab[1])&&(!bis||x<=+bis[1]))zeit+=p}
        assert(Math.abs(zeit-v)<3*p,zeit+' statt '+v);
        if(l===2)assert(v>0&&v<zeiten[1]-zeiten[0]-1e-9,'Kamera schneidet nichts ab');
        return;
      }
      case 'H11':{
        const zahlen=q.match(/\d+/g).map(Number);
        if(l===0){assert(q.includes('Quadrat '));return eq(v*v,zahlen[0])}
        if(l===2){const [B,H,F]=zahlen;assert(q.includes('Rahmen')&&v>0);return eq((B+2*v)*(H+2*v),F)}
        eq(v[1]-v[0],zahlen[1]);return eq(v[0]*v[1],zahlen[0]);
      }
      case 'H12':{
        // Beste Maße unabhängig suchen: Basis und Standard mit zwei, Experte mit drei gleichen Zäunen in ganzen Metern
        const Z=+q.match(/(\d+) m Zaun/)[1],m=l===2?3:2;
        assert.equal(q.includes('A(x)='),l===0);assert.equal(q.includes('ganze Meter'),l===2);
        if(l===0)for(const x of [1,v[0],7])eq(lies(q.split('\n')[1].replace('A(x)','f(x)').replace(/\.$/,''))[1](x),x*(Z-2*x));
        let best=[0,0,0],zweite=0;
        for(let x=1;m*x<Z;x++){const F=x*(Z-m*x);if(F>best[2]){zweite=best[2];best=[x,Z-m*x,F]}else zweite=Math.max(zweite,F)}
        assert(best[2]>zweite,'zwei gleich gute Lösungen');if(l===2)assert(Z%6);
        return eq(v,best);
      }
      case 'H14':{
        const text=q.replace(/\{,\}/g,'.'),f=lies(q.split('\n')[1])[1],P=l<2?[text.match(/Bei \$x=(-?\d+)\$ misst man eine Höhe von \$([\d.]+)\$/).slice(1).map(Number)]:[...text.matchAll(/\$([\d.]+)\$ m bei \$x=(-?\d+)\$/g)].map(m=>[+m[2],+m[1]]);
        const F=P.map(([x,y])=>Math.abs(f(x)-y)),S=sol.join(' ').replace(/\{,\}/g,'.');P.forEach(([x,y])=>{assert(f(x)>0&&y>0);assert((S.includes('f('+x+')=')||S.includes('x='+x+'{:}'))&&S.includes('='+ +f(x).toFixed(6)+'$'))});
        if(!l){assert(text.includes('genau?'));return eq(v,F[0]<1e-9)}
        if(l===1)return eq(v,F[0]<=.3+1e-9);
        assert.equal(P.length,3);assert.equal(new Set(P.map(p=>p[0])).size,3);const sort=[...F].sort((p,q)=>q-p);assert(sort[0]-sort[1]>.04);
        F.forEach(x=>assert(S.includes('='+ +x.toFixed(6)+'$')));assert(S.includes('nur diese drei Stellen'));return eq(v,P[F.indexOf(sort[0])][0]);
      }
      case 'I04':{
        if(!l){
          const [w,u,y]=graph.curves[0],[,rel,z]=q.match(/\\(le|ge) (-?\d+)/);assert(!/f\(x\)=/.test(q));assert.equal(rel==='le',w<0);
          return eq(v,rel==='le'?y<=+z:y>=+z);
        }
        if(l===1){
          // Behauptung für jede Funktion einzeln prüfen: Gegenbeispiel heißt, der erste Teil gilt und der zweite nicht.
          const F=q.split('\n').slice(2).map(s=>lies(s)[1]);assert.equal(F.length,3);
          const gegen=F.map(f=>{const [w,,c]=koeff(f),N=nullst(f).length,s=f(-koeff(f)[1]/2/w);
            return q.includes('nach oben geöffnete Parabel')?w>0&&N!==2:q.includes('nach unten geöffnete Parabel')?w<0&&N!==2:q.includes('Zahl ohne')?c>0&&N>0:q.includes('Normalparabel')?w>1&&Math.abs(w)>=1:q.includes('Scheitelpunkt unter')?s<0&&N!==2:assert.fail(q)});
          assert.equal(gegen.filter(Boolean).length,1);return eq('fgh'[gegen.indexOf(true)],v);
        }
        const S=sol.join('\n');assert(q.includes('Zeige:'));
        if(giv.art===0){assert(S.includes('b\\ne r')&&S.includes('b=r'));for(const [B,C,r,s] of [[1,2,3,4],[2,1,2,5],[-1,0,4,4]]){const [w]=v,N=nullst0(B-r,C-s);assert(N<=1);assert(w)}return}
        if(giv.art===1){const f=lies(q.match(/\$f\(x\)=[^$]+\$/)[0])[1];for(const t of [.5,1,3])eq(f(v[1]+t),f(v[1]-t));for(const t of [0,2])eq(f(v[1]+t),v[0]*t*t+v[2]);return assert(S.includes('=' +String(v[0]).replace('.','{,}')+'t^2'))}
        if(giv.art===2){const E=+q.match(/px-(\d+)/)[1];eq(v,[E]);for(const p of [-7,-1,0,2,9])assert.equal(nullst(x=>x*x+p*x-E).length,2);return assert(S.includes('^2+'+E+'}'))}
        const f=lies(q.match(/\$f\(x\)=[^$]+\$/)[0])[1],g=lies(sol.find(s=>/^\$f\(x\)=\(/.test(s)))[1];for(const x of [-3,0,1.5,6]){eq(f(x),g(x));assert(f(x)>0)}return eq(f(v[0]),v[1]);
      }
      default:assert.fail(typ);
    }
  }
  const F=x=>a*b**x,u=m**z;
  switch(typ){
    case 'B11':{let K=tr?100*n:n*[100,64,256][l],y=K;for(let i=0;i<=j;i++)y+=y*(tr?n:l?25:10)/100;return eq(v,[y,y-K])}
    case 'B12':return eq(v,n*100*(1+(l===2?-n:n)/100)**2);
    case 'C01':return eq(v,b);
    case 'C09':return table.xs.forEach((x,i)=>eq(v[0]*v[1]**x,table.ys[i]));
    case 'C10':return eq(v,[m**giv.x,giv.x**m]);
    case 'C11':{   // Basis: linear oder exponentiell, erst ab Standard antiproportional (Paul, 26.12.2026)
      const y=table.ys,gleich=f=>y.slice(1).every((w,i)=>Math.abs(f(w,y[i])-f(y[1],y[0]))<1e-9),e=gleich((p,r)=>p/r);assert(y.every((w,i)=>w>0&&(!i||w<y[i-1])));
      assert.equal(/antiproportional/.test(q),l>0);assert.equal(l?y.every((w,i)=>w*table.xs[i]===y[0]):gleich((p,r)=>p-r),!e);
      assert(sol.at(-1).endsWith((e?'exponentiell':l?'antiproportional':'linear')+' ab.'));return eq(v,!e);
    }
    case 'D06':case 'D07':case 'D08':case 'D09':case 'D10':return [-1,0,1].forEach(x=>eq(v[0]*v[1]**x+v[2],({D06:(c===1?2:c)*n*b**x,D07:n*b**x+c,D08:n*(b>1?2:b)**(x+Math.sign(c)*j),D09:n*m**(-x),D10:n*b**((j+1)*x)})[typ]));
    case 'D12':return eq(v,F(j+k+1)/F(1));
    case 'E03':return eq(a*v**j,F(j));
    case 'E05':return eq(v,c>0);
    case 'E06':case 'E07':return [0,1,2].forEach(x=>eq(v[0]*v[1]**x+v[2],F(x)+c));
    case 'E08':return eq(v[0]*v[1],F(j+1));
    case 'F06':return eq(m**v,l===1||l===2&&c<0?u/m**j:u*m**j);
    case 'F07':return eq((m*m)**(v+c),u*u);
    case 'F09':case 'F10':return typ==='F10'&&c<0?eq(v,null):eq(n*m**v,n*u);
    case 'F11':return [0,1].forEach(x=>eq(v[0]*x+v[1],x+(c===j&&l===1?-c:c)+(l===1||l===2&&c<0?-1:1)*(x+j)));
    case 'F12':return eq(m**(v+j)+m**v,(m**j+1)*u);
    case 'F13':{eq(l,2);const w=l===2&&c<0?-1:1;eq(v.length,w>0?2:1);return v.forEach(x=>eq(m**(2*x)-(u+w)*m**x+u*w,0))}
    case 'F14':case 'G10':{const t=typ==='G10'?v[0]:v,B=l===2?1.5:2;eq(n*(2*B)**t,n*2**z*B**t);if(typ==='G10')eq(v[1],n*(2*B)**t);return}
    case 'G03':return eq(v[3],v[0]*v[2]**j);
    case 'G04':case 'G05':{assert(sol.length>=8&&sol.some(s=>s.includes('Zeitabschnitte')));const target=typ==='G04'?2:.5;return eq((tr?1+(target===2?1:-1)*n*j/100:target**(l?2:1))**(v/(tr?k:n)),target)}
    case 'G06':return eq((1+v/100)**giv.period,c>0?2:.5);
    case 'G08':return eq(.5**(v/n),tr&&l?n/20:.5**z);
    case 'G11':return eq(v,[a+n*(j+1),a*1.5**(j+1)]);
    case 'G12':return v.forEach(([x,y])=>{eq(y,graph.curves[0][2]**x+graph.curves[0][3]);eq(y,x*graph.curves[1][1]+graph.curves[1][2])});
    case 'H01':return eq(v,[a,b,l?c:0]);
    case 'H02':return v.forEach(([y,x])=>{const [,A,B,C]=graph.curves[0];eq(Math.log((y-C)/A)/Math.log(B),x)});
    case 'H03':return eq(v,[l?c:0,F(1)>F(0)]);
    case 'H04':return eq(v+c,u);
    case 'I01':return eq(v,table.ys[2]===table.ys[0]*2**table.xs[2]);
    case 'I02':return eq(v,table.ys.slice(1).map((y,i)=>y-table.ys[i]));
    case 'I03':return eq(v,Math.abs(table.ys[2]/table.ys[1]-table.ys[1]/table.ys[0])<=.02);
    case 'I04':return eq(v,Math.abs(c)<=2);
    case 'I05':return eq(v,F(j)<=Math.max(.5,F(j)+c));
    case 'I06':return eq(v,n*100*3**j/2**(j+k));
    default:assert.fail(typ);
  }
}
module.exports=check;
module.exports.alt=(MT,slug)=>{
  const quad=slug!=='exponential';
  const register=require('fs').readFileSync(require.resolve('../../steckbriefe/aufgabenregister.md'),'utf8').split(/^## /m)[quad?1:2];
  const rows=register.split(/\r?\n/).filter(s=>/^\| [A-I]\d\d /.test(s));
  assert.equal(new Set(rows.map(s=>s.split('|')[1])).size,quad?103:101);
  assert.equal(rows.filter(s=>s.includes('Umgesetzt · B')).length,quad?48:43);
  for(const t of MT.types){
    assert(rows.some(s=>s.startsWith('| '+t.id+' |')&&s.includes('Umgesetzt')&&s.includes('→ '+t.name+' |')),t.id);
    assert(t.film<(quad?8:9));
    if(!rows.some(s=>s.startsWith('| '+t.id+' |')&&s.includes('Umgesetzt · B')))continue;
    for(let d=t.nurExperte?2:0;d<3;d++){
      const items=MT.makeSheet({choice:t.choice,d,c:3,tr:false,seed:42}).groups.flatMap(g=>g.items);
      assert.equal(new Set(items.map(x=>JSON.stringify([x.q.replaceAll('f(x)','y'),x.table,x.graph?.curves]))).size,12,t.id);
    }
  }
  const snap=require('../snapshots/'+slug+'-v1.json');
  for(const [code,hash] of Object.entries(snap)){
    const sheet=MT.makeSheet(MT.previous(code));
    assert.equal(require('crypto').createHash('sha1').update(JSON.stringify(sheet)).digest('hex').slice(0,12),hash,slug+' '+code);
  }
};
