/* #10 · Ableitungen. Kennungen wie im Katalog (D35 …). Gebaut sind Änderungsrate und Ableitung sowie Ableitungsregeln.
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
  [2,'D56','Wurzeln ableiten','Schreibe $\\sqrt{x}$ als $x^{\\frac{1}{2}}$. Dann gilt die Potenzregel wie immer.','$\\frac{1}{2}-1=-\\frac{1}{2}$. Der negative Exponent bringt die Wurzel in den Nenner.'],
  [1,'D03','Sekantensteigung ablesen','Teile den Unterschied der y-Werte durch den Unterschied der x-Werte. Lies vorher beide Achsen genau ab.','Ein Kästchen steht nicht immer für 1. Ziehe oben und unten in derselben Reihenfolge ab.'],
  [1,'D04','Mittlere Änderungsrate berechnen','Berechne zuerst die beiden Funktionswerte an den Grenzen. Teile dann ihren Unterschied durch die Länge des Intervalls.','Teile durch die Länge des Intervalls, nicht durch die rechte Grenze.'],
  [1,'D12','Sekantenfolge untersuchen','Der zweite Punkt rückt immer näher an den ersten. Welcher Zahl kommen die Steigungen dabei immer näher?','Setze nicht $h=0$ ein. Dann stünde $0$ im Nenner.'],
  [1,'D16','Ableitung an einer Stelle herleiten','Schreibe die Steigung der Sekante zwischen $a$ und $a+h$ auf. Kürze zuerst $h$. Erst danach geht $h$ gegen $0$.','Klammere $h$ erst aus, bevor du kürzt. Aus Summen darfst du nicht kürzen.'],
  [1,'D41','Steigung an einer Stelle berechnen','Zuerst ableiten, dann einsetzen. Setze negative Zahlen in Klammern.',"Setze die Stelle in $f'(x)$ ein, nicht in $f(x)$."]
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
      'Die Sekantensteigungen wachsen immer weiter und nähern sich keiner Zahl. Deshalb gibt es an der Stelle $0$ keine Ableitung.'],giv:{a,b},graph:{art:'wurzel',a,b}};
}
/* ---- D03 · Sekantensteigung ablesen (Bild auf dem Blatt) ---- */
const kl=v=>v<0?'('+komma(v)+')':komma(v);                 // negative Zahlen in Klammern
const punkt=(n,p)=>S(n+'('+p.map(komma).join('|')+')');
const mSchritte=(P,Q)=>[S('m=\\dfrac{y_2-y_1}{x_2-x_1}'),S('m=\\dfrac{'+komma(Q[1])+'-'+kl(P[1])+'}{'+komma(Q[0])+'-'+kl(P[0])+'}'),S('m=\\dfrac{'+komma(Q[1]-P[1])+'}{'+komma(Q[0]-P[0])+'}'),S('m='+komma((Q[1]-P[1])/(Q[0]-P[0])))];
const LAGEN=[
  {t:'Der Graph zeigt die Höhe eines Heißluftballons.',f:'Um wie viele Meter pro Minute steigt der Ballon zwischen $P$ und $Q$ im Mittel?',nx:'Minuten',ny:'Meter',sx:2,sy:50,m:[15,60],a:z=>`Der Ballon steigt im Mittel um ${z} Meter pro Minute.`},
  {t:'Der Graph zeigt die Wassermenge in einem Becken, das gefüllt wird.',f:'Um wie viele Liter pro Minute nimmt die Wassermenge zwischen $P$ und $Q$ im Mittel zu?',nx:'Minuten',ny:'Liter',sx:5,sy:20,m:[2,12],a:z=>`Die Wassermenge nimmt im Mittel um ${z} Liter pro Minute zu.`},
  {t:'Der Graph zeigt, wie weit Mia auf einer Radtour schon gefahren ist.',f:'Wie viele Kilometer pro Stunde fährt Mia zwischen $P$ und $Q$ im Mittel?',nx:'Stunden',ny:'Kilometer',sx:.5,sy:10,m:[12,25],a:z=>`Mia fährt im Mittel ${z} Kilometer pro Stunde.`},
  {t:'Der Graph zeigt die Wassermenge in einer Regentonne, die geleert wird.',f:'Um wie viele Liter pro Minute nimmt die Wassermenge zwischen $P$ und $Q$ im Mittel ab?',nx:'Minuten',ny:'Liter',sx:2,sy:20,m:[5,25],ab:1,a:z=>`Die Wassermenge nimmt im Mittel um ${z} Liter pro Minute ab.`}
];
const glatt=v=>Math.abs(v*100-Math.round(v*100))<1e-9;
function d03(R,d,i){
  if(!d){
    const P=[R.int(-4,1),R.int(-3,5)],Q=[P[0]+R.pick([2,4,4,5]),R.int(-3,5)],m=(Q[1]-P[1])/(Q[0]-P[0]);
    if(Q[0]>5||!m||Math.abs(m)>3||!glatt(m))return null;
    return {q:'Die Punkte $P$ und $Q$ liegen auf dem Graphen einer Funktion $f$. Berechne die Steigung der Sekante durch $P$ und $Q$.\n'+punkt('P',P)+' und '+punkt('Q',Q),
      sol:[...mSchritte(P,Q),'Die Sekante hat die Steigung '+S(komma(m))+'.'],giv:{P,Q},graph:{art:'sekante',P,Q,c:R.sign()*.25}};
  }
  if(d===1){
    const L=LAGEN[i%4],p=[R.int(1,3),R.int(1,9)],q=[R.int(4,8),R.int(1,9)],P=[p[0]*L.sx,p[1]*L.sy],Q=[q[0]*L.sx,q[1]*L.sy],m=(Q[1]-P[1])/(Q[0]-P[0]),b=Math.abs(m);
    if((m<0)!==!!L.ab||b<L.m[0]||b>L.m[1]||!glatt(m))return null;
    const X=9*L.sx,s=P[0]+Q[0],c=R.sign()*.5*b/Math.max(s,2*X-s),f=x=>P[1]+m*(x-P[0])+c*(x-P[0])*(x-Q[0]);
    if(f(0)<0||f(0)>10*L.sy||L.ab&&f(8.5*L.sx)<0)return null;
    return {q:L.t+' '+L.f+' Lies die Punkte zuerst ab.',sol:[`Ein Kästchen steht nach rechts für ${S(komma(L.sx))} ${L.nx} und nach oben für ${S(L.sy)} ${L.ny}.`,punkt('P',P)+' und '+punkt('Q',Q),...mSchritte(P,Q).slice(1),L.a(S(komma(b)))],
      giv:{P,Q},graph:{art:'stand',P,Q,c,sx:L.sx,sy:L.sy,nx:L.nx,ny:L.ny}};
  }
  const P=[R.int(1,3),R.int(1,8)],x=P[0]+R.pick([2,4,5]),mitte=R.int(1,8),r=R.pick([.1,.2]),lo=mitte-r,hi=mitte+r,D=x-P[0];
  if(Math.abs(mitte-P[1])<2||x>7||!glatt((lo-P[1])/D)||!glatt((hi-P[1])/D))return null;
  const z=y=>S('m=\\dfrac{'+komma(y)+'-'+P[1]+'}{'+x+'-'+P[0]+'}=\\dfrac{'+komma(y-P[1])+'}{'+D+'}='+komma((y-P[1])/D));
  return {q:'Den Punkt $P$ kannst du genau ablesen, den Punkt $Q$ nur ungefähr. Zwischen welchen Werten liegt die Steigung der Sekante durch $P$ und $Q$?\n'+punkt('P',P)+`. Der Punkt $Q$ liegt an der Stelle ${S('x='+x)}, sein y-Wert liegt zwischen ${S(komma(lo))} und ${S(komma(hi))}.`,
    sol:['Kleinster y-Wert:',z(lo),'Größter y-Wert:',z(hi),`Die Steigung liegt zwischen ${S(komma((lo-P[1])/D))} und ${S(komma((hi-P[1])/D))}.`],giv:{P,x,lo,hi},graph:{art:'bereich',P,x,lo,hi}};
}
/* ---- D04 · Mittlere Änderungsrate ---- */
const wertVon=k=>x=>k[0]+k[1]*x+k[2]*x*x;                 // k = [Zahl, vor x, vor x²]
const ganz=k=>poly([[[k[2],1],2],[[k[1],1],1],[[k[0],1],0]]);
/* Zahl einsetzen: (-1)^2-3·(-1)+2 */
const ein=(k,x)=>summe([[Math.sign(k[2]),(Math.abs(k[2])===1?'':Math.abs(k[2])+'\\cdot ')+kl(x)+'^2'],...(k[1]?[[Math.sign(k[1]),(Math.abs(k[1])===1?'':Math.abs(k[1])+'\\cdot ')+kl(x)]]:[]),...(k[0]?[[Math.sign(k[0]),Math.abs(k[0])]]:[])]);
function d04(R,d,i){
  if(d===2){
    const v=i%2?R.int(2,5):1,c=i%2?0:R.int(0,6),a=R.int(1,6),b=a+R.int(2,5),k=v===1?'':v,V=v===1?'':v+'\\cdot ',C=c?'+'+c:'';
    return {q:'Bestimme einen möglichst einfachen Term für die mittlere Änderungsrate im Intervall $[a;b]$. Dabei ist $a$ kleiner als $b$. Setze dann das angegebene Intervall ein.\n'+S('f(x)='+k+'x^{2}'+C)+', Intervall '+S('['+a+';'+b+']'),
      sol:[S('m=\\dfrac{f(b)-f(a)}{b-a}'),...(c?[S('m=\\dfrac{b^2+'+c+'-(a^2+'+c+')}{b-a}')]:[]),S('m=\\dfrac{'+k+'b^2-'+k+'a^2}{b-a}'),...(v>1?[S('m=\\dfrac{'+v+'\\cdot (b^2-a^2)}{b-a}')]:[]),'Im Zähler steht die dritte binomische Formel.',
        S('m=\\dfrac{'+V+'(b+a)\\cdot (b-a)}{b-a}'),S('m='+(v>1?V+'(b+a)':'b+a')),'Für das Intervall '+S('['+a+';'+b+']')+':',S('m='+(v>1?V+'('+b+'+'+a+')':b+'+'+a)+'='+v*(a+b))],giv:{k:[c,0,v],a,b}};
  }
  const k=d?[0,nz(R,5),1]:[R.int(0,6),0,R.pick([1,1,2])],a=d?-R.int(1,3):R.int(1,3),b=d?R.int(1,4):a+R.int(1,4),f=wertVon(k),A=f(a),B=f(b),m=(B-A)/(b-a);
  if(!m||b>5||Math.max(A,B)>40)return null;
  return {q:'Berechne die mittlere Änderungsrate von $f$ im angegebenen Intervall.\n'+S('f(x)='+ganz(k))+', Intervall '+S('['+a+';'+b+']'),
    sol:[S('f('+a+')='+ein(k,a)+'='+A),S('f('+b+')='+ein(k,b)+'='+B),S('m=\\dfrac{f('+b+')-f('+a+')}{'+b+'-'+kl(a)+'}'),S('m=\\dfrac{'+B+'-'+kl(A)+'}{'+(b-a)+'}'),S('m='+m)],giv:{k,a,b},graph:{art:'poly',k,p:[a,b]}};
}
/* ---- D12 · Sekantenfolge ---- */
function d12(R,d){
  const k=[d===2?0:R.int(0,3),d===2?nz(R,3):0,1],a=R.int(1,4),f=wertVon(k),s=2*a+k[1],kopf=S('f(x)='+ganz(k))+', Stelle '+S('a='+a),sek=h=>(f(a+h)-f(a))/h;
  if(s===0)return null;
  const graph={art:'poly',k,p:[a,a+1,a+2],tang:a};
  const WO='Eine Sekante verläuft durch die Punkte des Graphen an den Stellen $a$ und $a+h$. ';
  if(!d)return {q:WO+'Welcher Zahl nähern sich die Steigungen, wenn $h$ immer kleiner wird? Was gibt diese Zahl an?\n'+kopf+[1,.1,.01].map(h=>'\n'+S('h='+komma(h))+': Steigung '+S(komma(sek(h)))).join(''),
    sol:['Der Abstand zu '+S(s)+' wird immer kleiner:',...[1,.1,.01].map(h=>S(komma(sek(h))+'-'+s+'='+komma(h))),`Die Steigungen nähern sich der Zahl ${S(s)}. Das ist die Steigung der Tangente an der Stelle ${S(a)}, also ${S("f'("+a+')='+s)}.`],giv:{k,a},graph};
  const z=h=>S('\\dfrac{f('+komma(a+h)+')-f('+a+')}{'+komma(h)+'}=\\dfrac{'+komma(f(a+h))+'-'+kl(f(a))+'}{'+komma(h)+'}='+komma(sek(h)));
  if(d===1)return {q:WO+'Berechne ihre Steigung für ${h=1}$, für ${h=0{,}1}$ und für ${h=0{,}01}$. Welche Steigung hat die Tangente an der Stelle $a$?\n'+kopf,
    sol:[z(1),z(.1),z(.01),`Die Steigungen nähern sich der Zahl ${S(s)}. Die Tangente hat die Steigung ${S(s)}.`],giv:{k,a},graph};
  return {q:WO+'Nähere dich der Stelle $a$ von beiden Seiten: Berechne die Steigung für ${h=0{,}1}$ und ${h=0{,}01}$, dann für ${h=-0{,}1}$ und ${h=-0{,}01}$. Begründe damit, welche Steigung die Tangente an der Stelle $a$ hat.\n'+kopf,
    sol:[S('f('+a+')='+ein(k,a)+'='+f(a)),'Von rechts:',z(.1),z(.01),'Von links:',z(-.1),z(-.01),`Beide Seiten nähern sich der Zahl ${S(s)}. Die Tangente hat die Steigung ${S(s)}.`],giv:{k,a},graph:{...graph,p:[a-2,a,a+2]}};
}
/* ---- D16 · h-Methode ---- */
function d16(R,d,i){
  const kopf="Bestimme die Ableitung an der angegebenen Stelle mit der h-Methode.",gegen=(t,z)=>`Für $h\\to 0$ nähert sich ${t} der Zahl ${S(z)}.`,F0=a=>S('\\dfrac{f('+a+'+h)-f('+a+')}{h}'),g=z=>S('=\\dfrac{'+z+'}{h}');
  if(!d){
    const a=R.int(1,9),c=i%2?R.int(1,5):0,C=c?'+'+c:'',q=a*a;
    return {q:kopf+'\n'+S('f(x)=x^{2}'+C)+', Stelle '+S('x='+a),
      sol:[F0(a),g('('+a+'+h)^2'+C+'-'+(c?'('+a+'^2'+C+')':a+'^2')),g(q+'+'+2*a+'h+h^2'+C+'-'+(q+c)),g(2*a+'h+h^2'),g('h\\cdot ('+2*a+'+h)'),S('='+2*a+'+h'),gegen(S(2*a+'+h'),2*a),S("f'("+a+')='+2*a)],giv:{a}};
  }
  if(d===1){
    const a=(i%2?-1:1)*R.int(1,6),q=a**3,b=3*a*a,e=3*a,t=b+'h'+plus(e)+'h^2+h^3',u=b+plus(e)+'h+h^2';
    return {q:kopf+' Die Hilfe in der Aufgabe darfst du verwenden.\n'+S('f(x)=x^{3}')+', Stelle '+S('x='+a)+'\nHilfe: '+S('('+a+'+h)^3='+q+'+'+t),
      sol:[F0(a),g('('+a+'+h)^3-'+kl(a)+'^3'),g(q+'+'+t+(q<0?'+':'-')+Math.abs(q)),g(t),g('h\\cdot ('+u+')'),S('='+u),gegen(S(u),b),S("f'("+a+')='+b)],giv:{a}};
  }
  const a=R.int(2,8),c=i%2?R.int(2,5):1,[n,m]=kurz([c,a*a]),N=a+'\\cdot ('+a+'+h)',h=vor(c)+'h';
  return {q:kopf+' Bringe dazu die Brüche im Zähler auf einen gemeinsamen Nenner.\n'+S('f(x)=\\dfrac{'+c+'}{x}\\quad (x>0)')+', Stelle '+S('x='+a),
    sol:[F0(a),g('\\dfrac{'+c+'}{'+a+'+h}-\\dfrac{'+c+'}{'+a+'}'),g('\\dfrac{'+c*a+'-'+(c>1?c+'\\cdot ':'')+'('+a+'+h)}{'+N+'}'),g('\\dfrac{-'+h+'}{'+N+'}'),S('=\\dfrac{-'+c+'}{'+N+'}'),'Für $h\\to 0$ nähert sich der Nenner der Zahl '+S(a*a)+'.',S("f'("+a+')=-'+br([n,m],1))],giv:{a}};
}
/* ---- D41 · Steigung an einer Stelle ---- */
function d41(R,d,i){
  const ab=s=>S("f'("+s[0]+')='+s[1]);
  if(!d){
    const a=i%2?R.int(2,4):1,b=nz(R,9),s=R.int(1,6);
    return {q:"Berechne mithilfe der Ableitung $f'(x)$ die Steigung des Graphen an der angegebenen Stelle.\n"+S('f(x)='+ganz([0,b,a]))+', Stelle '+S('x='+s),
      sol:[S(F+2*a+'x'+plus(b)),ab([s,2*a+'\\cdot '+s+plus(b)]),ab([s,2*a*s+b]),`Die Steigung an der Stelle ${S(s)} ist ${S(2*a*s+b)}.`],giv:{s,m:2*a*s+b}};
  }
  if(d===1){
    const s=-R.int(1,4),b=nz(R,9),m=3*s*s+b;
    return {q:'Berechne die Steigung des Graphen an der angegebenen Stelle.\n'+S('f(x)='+poly([[[1,1],3],[[b,1],1]]))+', Stelle '+S('x='+s),
      sol:[S(F+'3x^{2}'+plus(b)),ab([s,'3\\cdot ('+s+')^2'+plus(b)]),ab([s,'3\\cdot '+s*s+plus(b)]),ab([s,m]),`Die Steigung an der Stelle ${S(s)} ist ${S(m)}.`],giv:{s,m}};
  }
  const n=R.int(2,3),p=R.int(1,4),q=nz(R,5),c=nz(R,6),T=kurz([3*p,n*n]),U=kurz([Math.abs(2*q),n]),v=q<0?'-':'+',N=Math.max(T[1],U[1])%Math.min(T[1],U[1])?T[1]*U[1]:Math.max(T[1],U[1]),t=T[0]*N/T[1],u=U[0]*N/U[1],E=kurz([t+Math.sign(q)*u,N]),x='\\frac{1}{'+n+'}';
  if(E[1]===1)return null;
  const z=[3*p+'\\cdot ('+x+')^2'+v+Math.abs(2*q)+'\\cdot '+x,3*p+'\\cdot \\frac{1}{'+n*n+'}'+v+br(U),br(T)+v+br(U),'\\tfrac{'+t+'}{'+N+'}'+v+'\\tfrac{'+u+'}{'+N+'}',(E[0]<0?'-':'')+br([Math.abs(E[0]),E[1]])];
  return {q:'Berechne die Ableitung an der angegebenen Stelle. Gib das Ergebnis als Bruch an.\n'+S('f(x)='+poly([[[p,1],3],[[q,1],2],[[c,1],0]]))+', Stelle '+S('x='+x),
    sol:[S(F+poly([[[3*p,1],2],[[2*q,1],1]])),...z.filter((s,j)=>z.indexOf(s)===j).map(s=>ab([x,s]))],giv:{n}};
}
const BAU={D03:d03,D04:d04,D12:d12,D16:d16,D41:d41,D35:d35,D37:d37,D38:d38,D39:d39,D56:d56};
/* i = laufende Variante (a, b, …), damit auf einem Blatt nicht immer dieselbe Form steht */
function task(R,typ,d,i=R.int(0,59)){
  for(let n=0;n<5000;n++){const t=BAU[typ](R,d,i);if(t)return {typ,...t}}
  throw Error('keine Aufgabe gefunden: '+typ);
}
/* Welche Typen kommen auf das Blatt? „Gemischt“ und Bereiche: nur Kern. „Gemischt“ wechselt zwischen den Bereichen */
function folge(R,choice,n){
  const one=types[choice-blocks.length];
  if(one)return Array(n).fill(one);
  const kern=types.filter(t=>t.kern&&(!choice||t.block===choice)),da=[...new Set(kern.map(t=>t.block))],out=[],vorrat={};let runde=[];
  while(out.length<n){
    if(!runde.length)runde=da.length>1?R.shuffle(da):da.slice();
    const b=runde.pop();
    if(!vorrat[b]?.length)vorrat[b]=R.shuffle(kern.filter(t=>t.block===b));
    out.push(vorrat[b].pop());
  }
  return out.sort((a,b)=>a.block-b.block||a.choice-b.choice);
}
function makeSheet(s){
  const code=encode(s),R=TT.makeRng(+code),n=CNT[s.c],groups=[],seen=new Set(),lauf={};
  for(const b of folge(R,s.choice,n/2)){
    const items=[];lauf[b.id]??=R.int(0,59);
    for(let versuch=0;items.length<2;versuch++){
      const t=task(R,b.id,s.d,lauf[b.id]);
      const key=t.q+JSON.stringify(t.graph);
      if(seen.has(key)&&versuch<300)continue;
      lauf[b.id]++;seen.add(key);items.push(t);
    }
    groups.push({typ:b.id,title:b.name,items});
  }
  const wo=s.choice<blocks.length?s.choice:types[s.choice-blocks.length].block,G=R.shuffle(wo===1?['T4','T6','T13']:['T10','T12','T4']),basics=Array.from({length:Math.ceil(n/4)+3},(_,i)=>TT.grund(R,G[i%3],s.d,{v:'x',noGap:true}));
  return {code,groups,grund:basics.slice(0,-3),mehr:basics.slice(-3)};
}
return {types,byId,blocks,KERN,CNT,VAR,encode,decode,makeSheet,oneTask:(typ,d,seed)=>task(TT.makeRng(seed),typ,d)};
})();
if(typeof module!=='undefined')module.exports=MT;
