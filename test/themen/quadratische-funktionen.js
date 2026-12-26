// Klasse 9. Die Funktionsgleichungen aus Aufgabe und Lösung zurücklesen.
// Unabhängig vom Generator über Werte, Differenzen, Diskriminante und Punktproben prüfen.
const assert=require('node:assert/strict');
const MT=require('../../src/themen/quadratische-funktionen/gen.js');
const KASTEN=require('../../src/themen/quadratische-funktionen/kasten.js');
const TT=require('../../src/shared/terme.js');
const katex=require('../../docs/katex/katex.min.js');
const near=(x,y)=>assert(Math.abs(x-y)<1e-7,x+' ≠ '+y);
const tex=s=>s.replaceAll('{,}','.');
const sample=(s,x)=>{
  const expr=tex(s).replace(/^-([xt(])/,"-1*$1").replace(/\^2/g,'**2').replace(/([0-9xt)])(?=[x(t])/g,'$1*').replace(/\)\(/g,')*(');
  if(!/^[\d.()+\-*xt]+$/.test(expr))throw Error('Unerwarteter Term '+expr);
  return Function('x','t','return '+expr)(x,x);
};
const formats=new Set();
function checkTex(line){
  assert(!line.includes('undefined')&&!line.includes('NaN')&&!line.includes('Infinity'));
  assert.equal(line.split('$').length%2,1);
  for(const [,s] of line.matchAll(/\$([^$]*)\$/g)){
    assert(!s.includes('−')&&!s.includes('+-'));
    if(!formats.has(s)){
      katex.renderToString(s,{throwOnError:true,strict:'error'});
      formats.add(s);
    }
  }
}
// Regeln für alle Typen (Paul, 26.12.2026)
function regeln(t){
  const zeilen=t.sol.flatMap(s=>s.split('\n')),b=MT.byId[t.typ],k=KASTEN[t.typ];
  for(const s of zeilen.concat(t.q.split('\n')))assert(!/^(\(\d\) )?\$=.*[xt]/.test(s.replace(/\\[a-z]+/g,'')),'linke Seite fehlt: '+s);
  assert(!/\d[xt]\(/.test(zeilen.filter(s=>/^\$0=|=0\$$/.test(s)).join()),'mehr als x ausgeklammert');
  // Fehlt p oder q, braucht man keine pq-Formel. Nur E12 Experte verlangt sie zum Vergleich.
  if(!(t.typ==='E12'&&t.l===2))for(const s of zeilen)assert(!/^\$p=.*q=/.test(s)||!/p=0,|q=0\$/.test(s),'pq-Formel unnötig: '+s);
  zeilen.forEach((s,i)=>{if(/^Klammere \$[xt]\$ aus:$/.test(s))assert(/^\$0=[xt]\([^()]*\)\$$/.test(zeilen[i+1])&&zeilen[i+2]==='Ein Produkt ist null, wenn ein Faktor null ist.')});
  if(!t.graph)for(const s of [t.tip||b.tip,b.trap,...typeof k==='function'?k(t.l):k])assert(!/\b(im|am) Bild\b/i.test(s),'Bild fehlt: '+t.typ+' '+s);
}
function check(t,tr){
  regeln(t);
  if(t.extraTask)return require("./vertiefung.js")(t,true);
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
  const {typ,q,sol,giv:v,ans:z,l}=t;
  const {a,d,e,x,y,m,n,target}=v;
  const b=-2*a*d,c=a*d*d+e;
  const f=u=>(a*u+b)*u+c, g=u=>m*u+n;
  const lines=tex(sol.join('\n')), printed=tex(q);
  const number=u=>String(+u.toFixed(8));
  const point=(u,w)=>'('+number(u)+'|'+number(w)+')';
  const has=s=>assert(lines.includes(s),'Fehlt: '+s);
  const compare=(s,fn)=>[-3,0,.5,2].forEach(u=>near(sample(s,u),fn(u)));
  assert(q&&sol.length);assert(!/\(\(-?[\d.]+\)|\\cdot\([\d.]+\)\^/.test(lines),'doppelte Klammern');[q,...sol].forEach(checkTex);
  if(!['A02','B01','F02','H03'].includes(typ)){
    for(const [,name,s] of (printed+'\n'+lines).matchAll(/\$([fgh])\([xt]\)=([^$]+)\$/g)){
      if((typ==='G03'||typ==='G04')&&s==='g(x)'||typ==='B06'&&s==='\\ldots')continue;
      if((typ==='C09'||typ==='E13'||typ==='H09')&&Number(s)===target)continue;
      // Ansatz mit unbekanntem a: den gesuchten Faktor einsetzen
      const expr=s.replace(/^a(?=[(x])/,number(a)+'*');
      const fn=name!=='g'?f:typ==='B03'?u=>v.b*u*u:typ==='A06'?g0=>m*g0+e:typ==='A09'?u=>f(u)+u-v.pts[0][0]:g;
      compare(expr,fn);
    }
  }
  if(t.table){
    const {xs,ys,holes}=t.table;
    assert.equal(xs.length,ys.length);
    xs.forEach((u,j)=>{near(f(u),ys[j]);if(j)assert(u>xs[j-1])});
    for(const j of holes)near(xs[j],(xs[j-1]+xs[j+1])/2);
    assert.deepEqual(z.ys,ys);
  }
  if(t.graph?.mode==='skizze'){
    // C02 und E01: Punkte liegen auf der Parabel und im Bild, vor der Lösung ist nur Gegebenes zu sehen.
    const G=t.graph;G.points.forEach(([u,w])=>{near(f(u),w);assert(u>=G.x.min&&u<=G.x.max&&w>=G.y.min&&w<=G.y.max,'Punkt außerhalb des Bildes')});
    if(typ==='C02'){assert.equal(G.vor,l===2?2:1);assert(G.points.slice(0,G.vor).every(([u])=>u!==z.v));near(G.weit,Math.abs(v.u-d))}
    else{assert(G.blank&&!G.vor&&l>0);assert.deepEqual(G.hoehen,l===2?[e-1,e,e+1]:[]);assert(G.hoehen.every(k=>k>=G.y.min&&k<=G.y.max))}
  }else if(t.graph){
    for(const [u,w] of [...t.graph.points,...t.graph.given||[]]){
      near(f(u),w);assert(t.graph.rand?Math.abs(u)<=7&&Math.abs(w)<=18:Math.abs(u)<=3.5*t.graph.scale&&Math.abs(w)<=4.5,'Punkt außerhalb des Bildes');
    }
    const edge=3.5*t.graph.scale;
    assert(Math.min(f(-edge),f(edge),e)<4.5&&Math.max(f(-edge),f(edge),e)>-4.5);
  }
  const roots=(xs,m0,n0,domain=()=>true)=>{
    const D=(b-m0)**2-4*a*(c-n0);
    const all=D<0?[]:D===0?[(m0-b)/(2*a)]:[1,-1].map(s=>(m0-b+s*Math.sqrt(D))/(2*a));
    assert.equal(xs.length,all.filter(domain).length);
    assert.equal(new Set(xs).size,xs.length);
    for(const u of xs){
      near(f(u),m0*u+n0);assert(domain(u));if(!tr&&!(typ==='E07'&&l===2))assert(Number.isInteger(u*16));
    }
  };
  // Prüft auch die gedruckte Normalisierung und alle numerischen pq-Ergebniszeilen.
  const pq=(dm,dn)=>{
    const norm=[...lines.matchAll(/\$0=([^$\\]+)(?:\\quad [^$]*)?\$/g)];
    const p=(b-dm)/a,q=(c-dn)/a;
    if(p||a!==1){
      assert(norm.length);
      compare(norm[0][1],u=>f(u)-dm*u-dn);
      if(q)compare(norm.at(-1)[1],u=>(f(u)-dm*u-dn)/a);
    }
    // Ohne Zahl allein: x ausklammern und Nullprodukt.
    if(p&&!q){
      const s=[...lines.matchAll(/\$0=([xt]\([^$]*\))\$/g)];assert.equal(s.length,1,'Ausklammern fehlt');compare(s[0][1],u=>f(u)-dm*u-dn);
      assert(/_1=0\$ oder \$0=/.test(lines)&&!lines.includes('\\pm'));return has('_2='+number(-p)+'$');
    }
    // Ohne linearen Summanden wird umgestellt, sonst mit der pq-Formel gerechnet.
    if(!p){if(!lines.includes('$'+number(-q)+'=x^2\\quad'))has('^2='+number(-q));assert(!lines.includes('p='))}
    else has('p='+number(p)+',\\quad q='+number(q));
    const r=p*p/4-q;
    // x_{1;2} nur bei der Formel und beim Einsetzen, danach beginnt die Zeile mit = (Paul, 24.12.2026)
    assert(!/_\{1,2\}/.test(lines));
    if(p){const i=lines.split('\n').findLastIndex(s=>/^\$[xt]_\{1;2\}=/.test(s));assert.equal((lines.match(/_\{1;2\}=/g)||[]).length,2);if(r>=0)assert.equal(lines.split('\n')[i+1],'$='+number(-p/2)+'\\pm\\sqrt{'+number(r)+'}$')}
    if(r<0){has('Keine reelle Lösung');return}
    // pq-Formel, Experte: Die Wurzel bleibt stehen, gerundet wird nur mit Taschenrechner.
    const exakt=typ==='E07'&&l===2&&r>0;
    if(exakt){
      assert(!Number.isInteger(Math.sqrt(r)));
      has('x_1='+number(-p/2)+'+\\sqrt{'+number(r)+'},\\quad x_2='+number(-p/2)+'-\\sqrt{'+number(r)+'}');
      assert.equal(lines.includes('\\approx'),tr);if(!tr)return;
    }
    // Zwei einzelne Gleichungen statt ±: Der Rechenweg steht da, verglichen wird sein Ergebnis.
    const teile=lines.split('\n').filter(s=>/^\$[xt]_[12](?!,)/.test(s)).flatMap(s=>s.slice(1,-1).split(',\\quad ')).filter(s=>!exakt||s.includes('\\approx'));
    const vals=teile.map(s=>{const m=s.match(/^[xt]_([12]).*(=|\\approx)(-?[\d.]+)$/);assert(m,s);return m});
    if(!exakt&&r)vals.forEach(([s,i])=>{const w=s.replace(/^[xt]_\d=/,'').split(/=|\\approx/);assert.equal(w.length,2,'Rechenweg fehlt');near(Function('return '+w[0].replace(/\\sqrt\{([\d.]+)\}/g,'Math.sqrt($1)'))(),-p/2+(i==='1'?1:-1)*Math.sqrt(r))});
    assert.equal(vals.length,r?2:1);
    vals.forEach(([,idx,op,val])=>{
      const expected=-p/2+(idx==='1'?1:-1)*Math.sqrt(r);
      near(+val,op==='='?expected:+expected.toFixed(2));
    });
  };
  // Klammer auflösen steht immer in einer eigenen Zeile.
  const klammerZeile=()=>{const L=lines.split('\n'),i=L.findIndex(s=>/^\$-?[\d.]+=.*\(x[+-][\d.]+\)\^2/.test(s));assert(i>=0&&!L[i+1].includes(')^2')&&/=.*x\^2/.test(L[i+1]),'Klammer nicht aufgelöst')};
  switch(typ){
    case 'A02':
      if(l===2){near(z.parameter,v.b);has('k='+v.b);assert(v.c!==0)}
      else{
        const expr=printed.split('f(x)=')[1].split('$')[0];
        const diff=sample(expr,1)-2*sample(expr,0)+sample(expr,-1);
        assert.equal(z.quad,!!diff);has(z.quad?'Quadratisch':'Linear');
        compare(lines.split('f(x)=')[1].split('$')[0],u=>sample(expr,u));
      }break;
    case 'A04':case 'A05':case 'A10':case 'B09':
      assert(t.table);if(typ==='A04'||typ==='A05')t.table.xs.forEach(u=>near(f(u),(typ==='A04'?1:a)*u*u));if(typ==='A05')assert(a);
      // Experte: A05 mit Randwerten und verschiedenen Einheiten, A10 mit selbst berechneter Schrittweite.
      if(typ==='A05'){const r=printed.match(/\$(-?[\d.]+)\\le x\\le ([\d.]+)\$/);assert.equal(!!r,l===2);if(r){assert.equal(+r[1],-r[2]);assert.equal(t.table.xs[0],+r[1]);assert.equal(t.table.xs.at(-1),+r[2])}}
      if(typ==='A10'){const r=printed.match(/von \$(-?[\d.]+)\$ bis \$(-?[\d.]+)\$/);assert.equal(!!r,l===2);if(r){const h=(r[2]-r[1])/4;assert(h!==1);t.table.xs.forEach((u,i)=>near(u,+r[1]+i*h));has(':4='+number(h))}}
      if(typ==='B09'&&l===2)has('d=-\\frac{'+number(b)+'}');
      if(t.graph)assert.deepEqual(t.graph.points,t.table.xs.map(u=>[u,f(u)]));break;
    case 'A06':
      v.xs.forEach((u,j)=>{near(z.ys[j],f(u));near(z.zs[j],m*u+e)});
      for(const [name,vs] of [['f',z.ys],['g',z.zs]])has('\\Delta '+name+':\\ '+vs.slice(1).map((w,j)=>w-vs[j]).join(',\\;'));
      break;
    case 'A08':near(z.y,f(x));has('='+number(z.y));break;
    case 'A09':v.pts.forEach(([u,w],j)=>{
      assert.equal(z.matches[j][0],w===f(u));
      if(l===2)assert.equal(z.matches[j][1],w===f(u)+u-v.pts[0][0]);
    });break;
    case 'B01':near(z.dy,f(0)-v.from);has(z.dy>0?'nach oben':'nach unten');break;
    case 'B02':case 'B07':near(z.d,-b/(2*a));has('x='+number(d));if(typ==='B07'){has('Scheitelpunkt: $S'+point(d,e));has('Symmetrieachse: $x='+number(d)+'$')}break;
    case 'B03':assert.equal(z.cmp,Math.sign(Math.abs(f(1))-Math.abs(v.b)));has(z.cmp===0?'Gleich breit':z.cmp>0?'f ist schmaler':'g ist schmaler');break;
    case 'B05':near(z.dy,e);assert(q.endsWith('aus der Normalparabel?'));has(d<0?'nach links':'nach rechts');has(e<0?'nach unten':'nach oben');break;
    case 'B06':near(z.a,a);has('S'+point(d,e));assert(printed.includes(d<0?'nach links':'nach rechts'));break;
    case 'C01':assert(t.graph.points.every(([x,y])=>Number.isInteger(2*x)&&Number.isInteger(2*y)));roots(z.xs,0,0);near(z.y,f(0));has('S_y'+point(0,f(0)));z.xs.forEach((x,i)=>has('x_'+(i+1)+'='+number(x)));has('S'+point(d,e));break;
    case 'C02':near((v.u+z.v)/2,d);near(z.y,y);assert(/\$ Einheit(en)? (links|rechts) von der Symmetrieachse/.test(lines)&&/\$ Einheit(en)? (links|rechts) davon/.test(lines)&&!lines.includes('2\\cdot'));has(l===2?'x_2='+number(d):"P'"+point(z.v,y));has('='+number(z.v)+'$');break;
    case 'C03':near(z.d,(v.u+v.v)/2);has('x='+number(d));assert.equal(!!t.table,l===2);
      if(t.table){const {xs,ys}=t.table,i=ys.findIndex((y,i)=>ys.indexOf(y,i+1)>=0),j=ys.indexOf(ys[i],i+1);assert.equal(new Set(ys).size,3);near((xs[i]+xs[j])/2,z.d);assert(!xs.includes(z.d));has('P'+point(xs[i],ys[i]))}break;
    case 'C04':assert.equal(z.left,f(d-1)<f(d)?'steigend':'fallend');assert.notEqual(z.left,z.right);has(z.left);has(z.right);break;
    case 'C05':
      if(l===2){
        assert.equal(tex(z.w),a>0?'('+number(e)+';'+number(f(v.hi))+']':'['+number(f(v.hi))+';'+number(e)+')');
      }else assert.equal(tex(z.w),a>0?'['+e+';\\infty)':'(-\\infty;'+e+']');
      has('W='+tex(z.w));has('D='+z.domain);break;
    case 'C06':case 'F05':
      near(f(z.d),z.e);near(f(z.d-1),f(z.d+1));
      if(typ==='F05'){assert(!printed.includes('allgemein'));if(l)has('Probe am Spiegelpunkt')}
      if(x!==undefined){near(f(x),y);near(z.a,(y-e)/(x-d)**2);has('a='+number(a))}
      else has(f(d)<f(d+1)?'Minimum':'Maximum');break;
    case 'C08':if(v.exclude){assert.equal(z.y,null);has('Kein Schnittpunkt')}else{near(z.y,c);has('S_y'+point(0,c))}break;
    case 'C10':has('S'+point(d,e));has('x='+d);assert(printed.includes('Scheitelpunkt $S$')&&printed.includes('Symmetrieachse')&&!/Gib S|Achsenschnitt/.test(printed));if(l){roots(z.xs,0,0);pq(0,0);has('S_y'+point(0,c));has('W=');if(l===1&&d)klammerZeile()}break;
    case 'D02':
      assert.deepEqual(z.coeff,[a,b,c]);
      sol.forEach(s=>compare(tex(s).slice(1,-1).split('=').at(-1),f));assert(!sol.at(-1).includes('(x')||sol.at(-1).split('(x').length===2);break;
    case 'E01':
      if(l===2){near(z.e,e);near(z.a,a);has('k='+e)}
      else assert.equal(z.count,1+Math.sign(b*b-4*a*c));break;
    case 'E02':
      if(l===2){   // gerundeter Wert ist keine Nullstelle, die Wurzeln sind es
        const [x]=v.candidates,w=[...lines.matchAll(/x_[12]=(-?)\\sqrt\{(\d+)\}/g)];assert(printed.includes('$'+number(x)+'$'));assert(Math.abs(f(x))>1e-9&&Math.abs(f(x))<1);
        assert(lines.includes('='+number(+f(x).toFixed(4))+'$'));assert.equal(w.length,2);w.forEach(m=>near(f((m[1]?-1:1)*Math.sqrt(+m[2])),0));break;
      }
      v.candidates.forEach((u,i)=>{assert.equal(z.ok[i],f(u)===0);assert(lines.split('\n').some(s=>s.startsWith('$f('+number(u)+')=')&&s.endsWith('='+number(f(u))+'$')),'Einsetzen fehlt');assert(lines.includes((f(u)===0?'also ist':'keine Nullstelle')))});break;
    case 'C09':case 'E07':case 'E13':
      if(typ==='E07'){
        assert(c!==0,'q = 0 gehört zum Ausklammern');
        if(l===0)assert(a===1&&Number.isInteger(d)&&z.xs.length===2&&z.xs.every(Number.isInteger));
        if(l===1)assert(a!==1&&!Number.isInteger(d)&&z.xs.length===2);
        assert.equal(q.includes('genau'),l===2);
      }
      roots(z.xs,0,target,u=>typ!=='C09'||l<2||u>=d);if(typ!=='E13')pq(0,target);if(typ==='C09'&&l)klammerZeile();break;
    case 'F01':case 'F06':near(f(z.d),z.e);near(z.a,f(d+1)-f(d));has('S'+point(d,e));
      if(typ==='F01'){
        assert.equal(Math.abs(a),1);
        if(l===0)assert(a===1&&(d===0)!==(e===0),'S liegt nicht auf genau einer Achse');
        else assert(d!==0&&e!==0);
        assert.equal(Number.isInteger(d),l<2);
        if(l===2)compare([...lines.matchAll(/f\(x\)=([^$]+)/g)].at(-1)[1],f);
      }
      if(typ==='F06'&&l===2){
        const pts=t.graph.points;
        assert.equal(pts.length,3);near(pts[1][0]+pts[2][0],2*d);
        near(pts[1][1],pts[2][1]);has('f('+number(pts[2][0])+')=');
        assert(pts.every(([u,w])=>Number.isInteger(2*u/t.graph.scale)&&Number.isInteger(2*w)));
      }break;
    case 'F02':
      if(x===0)assert.equal(z.possible,y===0?'all':'none');else{near(z.a*x*x,y);has('='+number(a))}break;
    case 'G01':case 'G03':
      roots(z.points.map(p=>p[0]),m,n);
      z.points.forEach(([u,w])=>{near(g(u),w);has(point(+u.toFixed(2),+w.toFixed(2)))});
      if(typ==='G03'){assert(q.includes('Setze dafür die Funktionsgleichungen gleich.')&&sol[0]==='$f(x)=g(x)$');pq(m,n);if(!l)assert(!lines.includes('p='))}else assert(!lines.includes('Höhen'));break;
    case 'G02':
      assert.equal(z.ok,f(x)===y&&g(x)===y);has('='+number(f(x))+'$');has('='+number(g(x))+'$');
      // Stufen: kleine positive Zahlen, negative Stelle, gleiche Höhe an der Stelle, aber eine andere als behauptet.
      if(l===0)assert(x>0&&y>0&&a===1&&b===0);
      if(l===1)assert(x<0&&(f(x)===y||g(x)===y));
      if(l===2){assert(f(x)===g(x)&&f(x)!==y&&q.includes('behauptet'));has('S'+point(x,f(x)));break}
      has(z.ok?'Ja':'Nein');break;
    case 'G04':if(l)assert(sol[0]==='$f(x)=g(x)$'&&/\\quad \| /.test(sol[1]),'f(x) = g(x) fehlt');assert.equal(z.count,1+Math.sign((b-m)**2-4*a*(c-n)));has(['Passante','Tangente','Sekante'][z.count]);break;
    case 'H03':{
      const width=+printed.match(/ist \$([\d.]+)\$ m breit/)[1];
      const ground=printed.includes('am Boden,')?0:+printed.match(/liegen \$([\d.]+)\$/)[1];
      const peak=+printed.match(/höchste Stelle liegt \$([\d.]+)\$/)[1];
      near(width,2*v.w);assert(peak-ground<=width,'Bogen höher als breit');near(z.e,peak);near(z.d,printed.includes('am linken Ende')?width/2:0);
      near(f(d-width/2),ground);near(f(d+width/2),ground);
      near(z.a*(width/2)**2+peak,ground);has('S'+point(d,e));compare([...lines.matchAll(/f\(x\)=([^$]+)/g)].at(-1)[1],f);break;
    }
    case 'H05':near(z.height,(f(x)-v.road)*(l===2?100:1));assert(z.height>0);has(number(z.height));break;
    case 'H08':near(z.d,-b/(2*a));near(z.e,f(z.d));near(z.gain,z.e-c);assert(a<0&&z.d>0&&c>0);assert(q.includes('Ball')?e<=25:e<=185);has('S'+point(d,e));break;
    case 'H09':pq(0,target);near(f(z.t),target);assert(z.t>d&&z.t>0);assert(q.includes('Ball')?e<=25:e<=185);has('Nach $'+z.t+'$ s');break;
    default:assert.fail('Ungeprüfter Typ '+typ);
  }
}

module.exports=function(){
  let count=0,bad=0;
  require("./vertiefung.js").alt(MT,"quadratische-funktionen");
  for(const t of MT.types)for(let d=0;d<3;d++)for(const tr of [false,true]){
    const k=KASTEN[t.id]||[t.tip,t.method],s=typeof k==='function'?k(d,tr):k;
    assert(s&&s.length&&s.length<5,'Kasten fehlt: '+t.id);
    for(const l of s.concat(t.tip,t.method,t.trap,[0,1].map(i=>MT.oneTask(t.id,d,tr,i).tip||[]).flat())){assert(!/Scheitel(?!punkt)|y=f/.test(l),l);for(const u of [l,TT.yText(l)])for(const m of u.matchAll(/\$([^$]+)\$/g))katex.renderToString(m[1],{throwOnError:true,strict:'error'});}
    count++;
  }
  for(const g of [0,1].flatMap(seed=>MT.makeSheet({choice:MT.byId.E07.choice,d:1,tr:false,c:3,seed}).groups)){assert.equal(new Set(g.items.map(t=>!!t.y)).size,1);count++}

  assert.equal(new Set(MT.types.map(t=>t.id)).size,88);
  for(let n=0;n<1000000;n++){
    const code=String(n).padStart(6,'0'),s=MT.decode(code);
    if(n>=(MT.types.length+MT.blocks.length)*24*MT.VAR)assert.equal(s,null);else assert.equal(MT.encode(s),code);
  }
  for(const t of MT.types)for(let l=0;l<3;l++)for(const tr of [false,true])for(let i=0;i<32;i++){
    const it=MT.oneTask(t.id,l,tr,i);
    try{check(it,tr)}catch(err){if(++bad<=5)console.error(it,err)}
    count++;
  }
  for(let choice=0;choice<MT.blocks.length+MT.types.length;choice++)for(let d=0;d<3;d++)for(let c=0;c<4;c++){
    const s={choice,d,c,tr:c%2===1,seed:MT.VAR-1};
    const sheet=MT.makeSheet(s);
    assert.equal(sheet.groups.length*2,MT.CNT[c]);
    assert.deepEqual(MT.decode(sheet.code),s);
    assert.deepEqual(MT.makeSheet(MT.decode(sheet.code)),sheet);
    if(!choice){
      const stories=sheet.groups.flatMap(g=>g.items).filter(t=>!MT.byId[t.typ].kern);
      assert(stories.every(t=>MT.ANWENDUNG[t.typ]));
      assert(stories.length<=(d&&MT.CNT[c]>=6?1:0));
      const areas=sheet.groups.map(g=>MT.byId[g.typ].block);
      assert.equal(new Set(areas).size,areas.length);
      assert(areas.some(b=>b<=3)&&areas.some(b=>b>=4));
    }
    for(const g of sheet.groups){
      if(choice>=MT.blocks.length)assert.equal(MT.byId[g.typ].choice,choice);
      else if(choice)assert.equal(MT.byId[g.typ].block,choice);
      for(const t of g.items){try{check(t,s.tr)}catch(err){console.error(t);throw err}count++}
    }
    for(const g of sheet.grund.concat(sheet.mehr))for(const it of g.items){assert.equal(TT.check(it),'');count++}
  }
  // Kern und Zusatz: genug Kerntypen je Bereich, Gemischt und ganze Bereiche nur aus dem Kern, jeder Typ einzeln wählbar.
  const kern=MT.types.filter(t=>t.kern);assert.equal(kern.length,22);assert(!MT.byId.B10.kern&&!MT.byId.B13.kern&&kern.every(t=>!t.nurExperte&&!t.id.startsWith('H')));
  for(let b=1;b<MT.blocks.length;b++)assert(kern.filter(t=>t.block===b).length>=3,MT.blocks[b]);
  assert.deepEqual(MT.REIHENFOLGE.slice().sort(),kern.map(t=>t.id).sort());
  assert.deepEqual(MT.types.filter(t=>t.aus).map(t=>t.id),['A07']);assert(MT.types.every(t=>!t.aus||!t.kern));
  assert(MT.UEBERSICHT.every(id=>MT.byId[id].kern));for(let b=1;b<MT.blocks.length;b++)assert.equal(MT.UEBERSICHT.filter(id=>MT.byId[id].block===b).length,3);
  // Blatt aus eigener Auswahl: Nummer hin und zurück, jeder gewählte Typ kommt vor, sonst keiner.
  let z=1;const zz=n=>(z=z*48271%2147483647)%n;
  for(let k=0;k<1500;k++){
    const m=1+zz(MT.MAXWAHL),l=new Set();while(l.size<m)l.add(MT.REIHENFOLGE[zz(22)]);
    const s={choice:0,wahl:MT.REIHENFOLGE.filter(id=>l.has(id)),d:zz(3),tr:!!zz(2),c:zz(4),seed:zz(99)},sheet=MT.makeSheet(s);
    assert(/^\d{10}$/.test(sheet.code));assert.deepEqual(MT.decode(sheet.code),s);assert.deepEqual(MT.makeSheet(MT.decode(sheet.code)),sheet);
    assert.deepEqual(MT.makeSheet({...s,seed:s.seed+99}),sheet);
    assert.deepEqual([...new Set(sheet.groups.map(g=>g.typ))].sort(),s.wahl.slice().sort());assert.equal(sheet.groups.length,Math.max(MT.CNT[s.c]/2,m));
    for(const g of sheet.groups)for(const t of g.items){check(t,s.tr);count++}
  }
  assert.equal(MT.decode('0000000000'),null);assert.equal(MT.decode('9999999999'),null);assert.equal(MT.previous('0482193517'),null);
  const da=new Set(),apps=new Set();
  for(let d=0;d<3;d++)for(let c=0;c<4;c++)for(let seed=0;seed<MT.VAR;seed++){
    const items=MT.makeSheet({choice:0,d,c,tr:false,seed}).groups.flatMap(g=>g.items),extra=items.filter(t=>!MT.byId[t.typ].kern);
    assert(extra.length<=(d&&MT.CNT[c]>=6?1:0)&&extra.every(t=>MT.ANWENDUNG[t.typ]));items.forEach(t=>da.add(t.typ));extra.forEach(t=>apps.add(t.typ));count++;
    if(seed<60)for(let b=1;b<MT.blocks.length;b++)for(const g of MT.makeSheet({choice:b,d,c,tr:false,seed}).groups)assert(MT.byId[g.typ].kern&&MT.byId[g.typ].block===b);
  }
  assert(kern.every(t=>da.has(t.id)));assert.equal(apps.size,Object.keys(MT.ANWENDUNG).length);
  for(const t of MT.types)for(const g of MT.makeSheet({choice:t.choice,d:2,c:1,tr:false,seed:3}).groups)assert.equal(g.typ,t.id);
  // Normalbreite ablesen, Standard: Auf jedem Blatt ist mindestens eine Parabel gespiegelt. Koeffizienten, Standard: b) ohne x oder ohne Zahl.
  for(let seed=0;seed<60;seed++){
    for(const g of MT.makeSheet({choice:MT.byId.F01.choice,d:1,tr:false,c:1,seed}).groups){assert.equal(g.items[1].giv.a,-1);count++}
    for(const g of MT.makeSheet({choice:MT.byId.D01.choice,d:1,tr:false,c:1,seed}).groups){assert(g.items[0].ans.every(Boolean)&&g.items[1].ans.filter(v=>v===0).length===1);count++}
  }
  // pq-Formel: Vor der Wurzel steht −p/2, unter der Wurzel p/2 (KI-Schüler, 25.12.2026)
  let wurzelZeilen=0;
  const zahl=s=>+s.replace(/[()]/g,'').replace('{,}','.').replace(',','.');
  for(let d=0;d<3;d++)for(let s=0;s<80;s++)for(const z of MT.oneTask('E07',d,s).sol.join('\n').matchAll(/_\{1;2\}=(-?[\d{},]+)\\pm\\sqrt\{(\(?-?[\d{},]+\)?)\^2/g)){assert.equal(zahl(z[1]),-zahl(z[2]),z[0]);wurzelZeilen++;count++}
  assert(wurzelZeilen>150);
  // Gezeichnete Parabeln: a) und b) zeigen nie dieselbe Funktion.
  for(const id of ['A05','B09'])for(let d=0;d<3;d++)for(let seed=0;seed<60;seed++)
    for(const g of MT.makeSheet({choice:MT.byId[id].choice,d,tr:false,c:1,seed}).groups){
      const [u,w]=g.items.map(t=>[t.giv.a,t.giv.d,t.giv.e].join());assert.notEqual(u,w);count++;
    }
  count+=require('../doppelt.js')(MT.types,KASTEN);
  return {name:'Quadratische Funktionen (Klasse 9)',count,bad};
};
