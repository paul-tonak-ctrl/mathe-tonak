/* #10 · Ableitungen. Kennungen wie im Katalog (D35 …). Gebaut ist bisher der Bereich Ableitungsregeln.
   Aufgabe: { typ, q (erste Zeile Auftrag, danach die Funktion), sol (Zeilen), giv (Zahlen der Aufgabe), graph? }
   Neue Typen immer HINTEN an die Liste types anhängen: Ihre Stelle steckt in der Blattnummer. */
var MT=(function(){
'use strict';
const TT=typeof MTT!=='undefined'?MTT:require('../../shared/terme.js');
const blocks=['Gemischt','Änderungsrate und Ableitung','Ableitungsregeln','Graphen von f und f′','Tangenten','Produkt- und Kettenregel'];
const types=[
  [2,'D35','Potenzregel','Schreibe den Exponenten als Faktor nach vorne. Mache den Exponenten danach um 1 kleiner.','Beides gehört dazu: Faktor nach vorne und Exponent um 1 kleiner. Aus $x$ wird $1$.'],
  [2,'D37','Summen und Vorfaktoren ableiten','Leite jeden Summanden einzeln ab. Die Vorzeichen bleiben stehen. Eine Zahl ohne $x$ fällt weg.','Der Vorfaktor bleibt stehen und wird mit dem Exponenten multipliziert.'],
  [2,'D38','Erst umformen, dann ableiten','Löse zuerst die Klammern auf und fasse zusammen. Leite erst danach ab.','Klammern darfst du nicht einzeln ableiten und dann multiplizieren.'],
  [2,'D39','Brüche mit x im Nenner ableiten','Schreibe den Bruch zuerst als Potenz mit negativem Exponenten. Beim Ableiten wird er um 1 kleiner: Aus $-2$ wird $-3$.','Um 1 kleiner heißt bei negativen Exponenten: Der Betrag wird größer.'],
  [2,'D56','Wurzeln ableiten','Schreibe $\\sqrt{x}$ als $x^{\\frac{1}{2}}$. Dann gilt die Potenzregel wie immer.','$\\frac{1}{2}-1=-\\frac{1}{2}$. Der negative Exponent bringt die Wurzel in den Nenner.']
].map(([block,id,name,tip,trap],i)=>({block,id,name,tip,trap,choice:blocks.length+i,kern:true}));
const byId=Object.fromEntries(types.map(t=>[t.id,t])), KERN=types.filter(t=>t.kern).map(t=>t.id);
/* Bis zu 100 Auswahlen × 3 Stufen × 4 Längen × 829 Varianten. Ein Taschenrechner wird hier nie gebraucht. */
const VAR=829,CNT=[4,6,8,12];
const gibtEs=c=>c<blocks.length?!c||types.some(t=>t.block===c):!!types[c-blocks.length];
const encode=({choice,d,c,seed})=>String(((choice*3+d)*4+c)*VAR+seed).padStart(6,'0');
function decode(code){
  if(!/^\d{6}$/.test(code))return null;
  const n=Math.floor(+code/VAR),choice=Math.floor(n/12);
  return gibtEs(choice)?{choice,d:Math.floor(n/4)%3,c:n%4,seed:+code%VAR}:null;
}

/* ---- Schreibhilfen ---- */
const S=s=>'$'+s+'$', F="f'(x)=";
const ggt=(a,b)=>b?ggt(b,a%b):Math.abs(a);
const kurz=([n,d])=>{const g=ggt(n,d)*(d<0?-1:1);return [n/g,d/g]};
const br=([n,d],gross)=>d===1?String(n):'\\'+(gross?'d':'t')+'frac{'+n+'}{'+d+'}';       // n ≥ 0
const pot=e=>e===1?'x':'x^{'+e+'}';
/* Summe aus [Vorzeichen, Text] */
const summe=l=>l.map(([v,t],i)=>(v<0?'-':i?'+':'')+t).join('');
/* Summand c·x^e, c = [Zähler, Nenner] */
const glied=(c,e)=>{c=kurz(c);const a=[Math.abs(c[0]),c[1]];return [Math.sign(c[0]),e===0?br(a):(a[0]===1&&a[1]===1?'':br(a))+pot(e)]};
const poly=l=>summe(l.filter(([c])=>c[0]).map(([c,e])=>glied(c,e)));
const abl=l=>l.filter(([,e])=>e).map(([[n,d],e])=>[kurz([n*e,d]),e-1]);
/* Summand c/x^k */
const bruch=(c,k)=>[Math.sign(c),'\\dfrac{'+Math.abs(c)+'}{'+pot(k)+'}'];
const nenner=l=>summe(l.map(([[c],e])=>e<0?bruch(c,-e):glied([c,1],e)));
/* Zwischenschritt der Potenzregel für einen Summanden: 2·4x³, 0, 1 */
function schritt([[n,d],e]){
  const v=Math.sign(n),a=[Math.abs(n),d],eins=a[0]===1&&d===1;
  if(e===0)return [v,'0'];
  if(e===1)return [v,br(a)];
  if(e<0)return [v,br(a)+'\\cdot ('+e+')\\cdot '+pot(e-1)];
  return [v,(eins?'':br(a)+'\\cdot ')+e+pot(e-1)];
}
const komma=v=>String(+v.toFixed(6)).replace('.','{,}');
const nz=(R,m)=>R.sign()*R.int(1,m);

/* ---- D35 · Potenzregel ---- */
function d35(R,d,i){
  const weg=(f,n)=>[S(f+"'(x)="+n+'\\cdot x^{'+n+'-1}'),S(f+"'(x)="+n+pot(n-1))];
  if(d===2){
    const n=R.int(3,20),minus=i%2,k=minus&&n%2===0?-n:n,s=minus?'(-1)':'1';
    return {q:'Gegeben ist die Funktion $f(x)=x^n$. Dabei ist $n$ eine natürliche Zahl und mindestens $1$. Gib die Ableitung allgemein an. Bestimme dann $n$ so, dass die Bedingung gilt, und gib für dieses $n$ die Ableitung an.\nBedingung: '+S("f'("+(minus?-1:1)+')='+k),
      sol:[S(F+'n\\cdot x^{n-1}'),S("f'("+(minus?-1:1)+')=n\\cdot '+s+'^{n-1}'),
        ...(minus?[S('(-1)^{n-1}')+' ist '+S('1')+' oder '+S('-1')+'.','Also ist '+S('n='+n)+'.','Probe: '+S(n+'\\cdot (-1)^{'+(n-1)+'}='+k)]:[S("f'(1)=n"),'Also ist '+S('n='+n)+'.']),
        S(F+n+pot(n-1))],giv:{n,k,x:minus?-1:1}};
  }
  const a=d?R.int(5,12):R.int(2,6);let b=d?R.int(5,12):R.int(2,6);
  if(a===b)return null;
  if(d&&i%2===0)b=1;
  return {q:"Bestimme die Ableitungen $f'(x)$ und $g'(x)$.\n"+S('f(x)='+pot(a))+' und '+S('g(x)='+pot(b)),
    sol:[...weg('f',a),...(b===1?[S('g(x)=x^1'),S("g'(x)=1\\cdot x^0"),S("g'(x)=1")]:weg('g',b))],giv:{a,b}};
}
/* ---- D37 · Summen und Vorfaktoren ---- */
const EINFACH="Bestimme die Ableitung $f'(x)$.";
function d37(R,d,i){
  if(!d){
    const n=R.int(i%2?3:2,5),b=R.int(2,9),l=[[[1,1],n],[[b,1],i%2?2:1]];
    return {q:EINFACH+'\n'+S('f(x)='+poly(l)),sol:[...l.map(t=>'Aus '+S(poly([t]))+' wird '+S(poly(abl([t])))+'.'),S(F+poly(abl(l)))],giv:{l}};
  }
  if(d===1){
    const n=R.int(3,5),m=R.int(2,n-1),l=[[[R.int(2,5),1],n],[[-R.int(2,9),1],m],[[R.pick([1,1,2,3,5,7]),1],1],[[nz(R,9),1],0]];
    if(R.f()<.5){l[1][0]=[-l[1][0][0],1];l[2][0]=[-l[2][0][0],1]}
    return {q:EINFACH+'\n'+S('f(x)='+poly(l)),sol:[S(F+summe(l.map(schritt))),S(F+poly(abl(l)))],giv:{l}};
  }
  const B=[[1,2],[1,3],[2,3],[1,4],[3,4],[2,5],[3,2],[5,6]],es=R.shuffle([2,3,4,5]).slice(0,3),l=[[[nz(R,9),1],0],...es.map(e=>{const [n,q]=R.pick(B);return [[R.sign()*n,q],e]})];
  const geordnet=es.every((e,j)=>!j||e<es[j-1]);
  if(geordnet||new Set(l.map(t=>t[0].map(Math.abs).join())).size<4)return null;
  if(l.slice(1).filter(t=>t[1]%t[0][1]===0||ggt(t[1],t[0][1])>1).length<2)return null;            // meist lässt sich kürzen
  const g=abl(l);if(g.some(([c])=>c[1]>4))return null;
  return {q:"Bestimme die Ableitung $f'(x)$. Kürze die Brüche und ordne nach der Größe der Exponenten.\n"+S('f(x)='+poly(l)),
    sol:[S(F+summe(l.map(schritt))),S(F+poly(g)),S(F+poly([...g].sort((a,b)=>b[1]-a[1])))],giv:{l}};
}
/* ---- D38 · Erst umformen ---- */
const plus=a=>(a<0?'':'+')+a;
function d38(R,d){
  if(!d){
    const a=R.int(2,6),b=nz(R,9);
    return {q:"Löse zuerst die Klammer auf. Bestimme dann die Ableitung $f'(x)$.\n"+S('f(x)='+a+'x\\cdot (x'+plus(b)+')'),
      sol:[S('f(x)='+a+'x\\cdot x'+(b<0?'-':'+')+a+'x\\cdot '+Math.abs(b)),S('f(x)='+poly([[[a,1],2],[[a*b,1],1]])),S(F+2*a+'x'+plus(a*b))],giv:{p:0,k:[a,0,1,b]}};
  }
  const p=d===2?R.int(2,5):1,q=nz(R,9),r=nz(R,9),s=p*r+q;
  if(!s||s===p&&d===2||q===r&&d===1)return null;
  const L=[S('f(x)='+poly([[[p,1],2],[[p*r,1],1],[[q,1],1],[[q*r,1],0]])),S('f(x)='+poly([[[p,1],2],[[s,1],1],[[q*r,1],0]])),S(F+2*p+'x'+plus(s))];
  const f=S('f(x)=('+(p===1?'':p)+'x'+plus(q)+')\\cdot (x'+plus(r)+')');
  if(d===1)return {q:"Forme den Term zuerst um. Bestimme dann die Ableitung $f'(x)$.\n"+f,sol:L,giv:{k:[p,q,1,r]}};
  return {q:"Jonas leitet jede Klammer einzeln ab und multipliziert die Ergebnisse. Bestimme $f'(x)$, indem du zuerst ausmultiplizierst. Zeige mit der Stelle $x=0$, dass Jonas nicht recht hat.\n"+f+'\nJonas erhält '+S(F+p+'\\cdot 1='+p)+'.',
    sol:[...L,S("f'(0)="+2*p+'\\cdot 0'+plus(s)+'='+s),`An der Stelle $0$ ist die Steigung ${S(s)} und nicht ${S(p)}. Klammern darf man nicht einzeln ableiten und dann multiplizieren.`],giv:{k:[p,q,1,r],jonas:p}};
}
/* ---- D39 · Brüche mit x im Nenner ---- */
function d39(R,d){
  const NN='\\quad (x\\neq 0)';
  if(!d){
    const n=R.f()<.6?R.int(1,4):R.int(1,12);
    return {q:"Schreibe den Term als Potenz. Bestimme dann die Ableitung $f'(x)$.\n"+S('f(x)=\\dfrac{1}{'+pot(n)+'}'+NN),
      sol:[S('f(x)=x^{-'+n+'}'),S(F+'-'+n+'\\cdot x^{-'+n+'-1}'),S(F+'-'+(n>1?n:'')+'x^{-'+(n+1)+'}'),S(F+'-\\dfrac{'+n+'}{'+pot(n+1)+'}')],giv:{l:[[[1,1],-n]]}};
  }
  if(d===1){
    const m=R.int(2,4),n=R.int(1,m-1),l=[[[R.int(2,9),1],-m],[[nz(R,9),1],-n]],g=abl(l);
    if(R.f()<.5)l.reverse(),g.reverse();
    if(l[0][0][0]<0)return null;
    return {q:"Bestimme die Ableitung $f'(x)$. Schreibe das Ergebnis ohne negative Exponenten.\n"+S('f(x)='+nenner(l)+NN),
      sol:[S('f(x)='+poly(l)),S(F+summe(l.map(schritt))),S(F+poly(g)),S(F+nenner(g))],giv:{l}};
  }
  const m=R.int(2,3),k=m+R.int(1,3),j=R.int(1,m-1),b=nz(R,9),c=nz(R,9),z=[[[1,1],k],[[b,1],j],[[c,1],0]],l=z.map(([a,e])=>[a,e-m]),g=abl(l);
  return {q:"Teile zuerst jeden Summanden im Zähler durch den Nenner. Bestimme dann die Ableitung $f'(x)$. Schreibe das Ergebnis ohne negative Exponenten.\n"+S('f(x)=\\dfrac{'+poly(z)+'}{'+pot(m)+'}'+NN),
    sol:[S('f(x)='+summe(z.map(t=>{const [v,s]=glied(...t);return [v,'\\dfrac{'+s+'}{'+pot(m)+'}']}))),S('f(x)='+poly(l)),S(F+poly(g)),S(F+nenner(g))],giv:{l}};
}
/* ---- D56 · Wurzeln ---- */
const H='\\frac{1}{2}',W='\\sqrt{x}';
const halb=a=>a%2?'\\dfrac{'+a+'}{2\\cdot '+W+'}':'\\dfrac{'+a/2+'}{'+W+'}';
const vor=a=>a===1?'':a;
function d56(R,d,i){
  const hoch=a=>vor(a)+'x^{'+H+'}';
  if(!d){
    const a=i%2?R.int(2,14):R.f()<.5?R.int(1,4):R.int(1,14);
    return {q:"Schreibe die Wurzel als Potenz. Bestimme dann die Ableitung $f'(x)$ für $x>0$.\n"+S('f(x)='+vor(a)+W+'\\quad (x\\geq 0)'),
      sol:[S('f(x)='+hoch(a)),S(F+(a===1?'':a+'\\cdot ')+H+'\\cdot x^{'+H+'-1}'),S(F+(a===2?'':a%2?'\\frac{'+a+'}{2}\\cdot ':a/2+'\\cdot ')+'x^{-'+H+'}'),S(F+halb(a))],giv:{a,b:0}};
  }
  if(d===1){
    const w=R.int(1,4),k=R.int(1,4),a=2*w*k,b=nz(R,9),s=w*w,B=[Math.sign(b),Math.abs(b)],zeig=Math.abs(b)===1?'x':Math.abs(b)+'x',v=b<0?'-':'+';
    if(a>16)return null;
    return {q:"Bestimme die Ableitung $f'(x)$ für $x>0$. Berechne dann die Steigung an der angegebenen Stelle.\n"+S('f(x)='+a+W+v+zeig+'\\quad (x\\geq 0)')+'\nStelle '+S('x='+s),
      sol:[S('f(x)='+hoch(a)+v+zeig),S(F+a+'\\cdot '+H+'\\cdot x^{-'+H+'}'+v+B[1]),S(F+halb(a)+v+B[1]),S("f'("+s+')=\\dfrac{'+a/2+'}{\\sqrt{'+s+'}}'+v+B[1]),S("f'("+s+')='+k+v+B[1]+'='+(k+b))],giv:{a,b,s}};
  }
  const a=2*R.int(1,4)+(i%2?0:R.int(0,1)),b=i%2?R.int(1,9):0,z=b?'+'+vor(b)+'x':'',f=x=>a*Math.sqrt(x)+b*x;
  const sek=x=>S('\\dfrac{f('+komma(x)+')-f(0)}{'+komma(x)+'}=\\dfrac{'+komma(f(x))+'}{'+komma(x)+'}='+komma(f(x)/x));
  return {q:"Bestimme $f'(x)$ für $x>0$. Berechne die Sekantensteigungen zwischen $0$ und $0{,}01$ sowie zwischen $0$ und $0{,}0001$. Erkläre damit, warum es an der Stelle $0$ keine Ableitung gibt.\n"+S('f(x)='+a+W+z+'\\quad (x\\geq 0)'),
    sol:[S('f(x)='+hoch(a)+z),S(F+a+'\\cdot '+H+'\\cdot x^{-'+H+'}'+(b?'+'+b:'')),S(F+halb(a)+(b?'+'+b:'')),sek(.01),sek(.0001),
      'Die Sekantensteigungen wachsen immer weiter und nähern sich keiner Zahl. Deshalb gibt es an der Stelle $0$ keine Ableitung.'],giv:{a,b},graph:{a,b}};
}
const BAU={D35:d35,D37:d37,D38:d38,D39:d39,D56:d56};
/* i = laufende Variante (a, b, …), damit auf einem Blatt nicht immer dieselbe Form steht */
function task(R,typ,d,i=R.int(0,59)){
  for(let n=0;n<5000;n++){const t=BAU[typ](R,d,i);if(t)return {typ,...t}}
  throw Error('keine Aufgabe gefunden: '+typ);
}
/* Welche Typen kommen auf das Blatt? „Gemischt“ und Bereiche: nur Kern, in der Reihenfolge der Liste */
function folge(R,choice,n){
  const one=types[choice-blocks.length];
  if(one)return Array(n).fill(one);
  const pool=types.filter(t=>t.kern&&(!choice||t.block===choice)),out=[];let v=[];
  while(out.length<n){if(!v.length)v=R.shuffle(pool);out.push(v.pop())}
  return out.sort((a,b)=>a.choice-b.choice);
}
function makeSheet(s){
  const code=encode(s),R=TT.makeRng(+code),n=CNT[s.c],groups=[],seen=new Set(),lauf={};
  for(const b of folge(R,s.choice,n/2)){
    const items=[];lauf[b.id]??=R.int(0,59);
    for(let versuch=0;items.length<2;versuch++){
      const t=task(R,b.id,s.d,lauf[b.id]);
      if(seen.has(t.q)&&versuch<300)continue;
      lauf[b.id]++;seen.add(t.q);items.push(t);
    }
    groups.push({typ:b.id,title:b.name,items});
  }
  const G=R.shuffle(['T10','T12','T4']),basics=Array.from({length:Math.ceil(n/4)+3},(_,i)=>TT.grund(R,G[i%3],s.d,{v:'x',noGap:true}));
  return {code,groups,grund:basics.slice(0,-3),mehr:basics.slice(-3)};
}
return {types,byId,blocks,KERN,CNT,VAR,encode,decode,makeSheet,oneTask:(typ,d,seed)=>task(TT.makeRng(seed),typ,d)};
})();
if(typeof module!=='undefined')module.exports=MT;
