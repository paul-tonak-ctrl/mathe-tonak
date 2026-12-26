/* #10 · Ableitungen. Kennungen wie im Katalog (D35 …). Gebaut sind Änderungsrate und Ableitung, Ableitungsregeln, Graphen von f und f′, Tangenten sowie Produkt- und Kettenregel.
   Aufgabe: { typ, q (erste Zeile Auftrag, danach die Funktion), sol (Zeilen), giv (Zahlen der Aufgabe), graph? }
   Neue Typen immer HINTEN an die Liste types anhängen: Ihre Stelle steckt in der Blattnummer. */
var MT=(function(){
'use strict';
const TT=typeof MTT!=='undefined'?MTT:require('../../shared/terme.js');
const blocks=['Gemischt','Änderungsrate und Ableitung','Ableitungsregeln','Graphen von f und f′','Tangenten','Produkt- und Kettenregel'];
const types=[
  [2,'D35','Potenzregel',['Welcher Exponent steht am $x$?','Welcher Exponent steht am $x$?','Schreibe $x^3$ in Gedanken als $x\\cdot x\\cdot x$. Wie oft steht $x$ in deiner Funktion insgesamt als Faktor da?'],'Nach vorne kommt der alte Exponent, nicht der neue: Aus $x^4$ wird $4x^3$, nicht $3x^3$.'],
  [2,'D37','Summen und Vorfaktoren ableiten','Aus wie vielen Summanden besteht die Funktion?','Addiere Vorfaktor und Exponent nicht: Aus $4x^2$ wird $8x$ und nicht $6x$.'],
  [2,'D38','Erst umformen, dann ableiten','Stehen hier schon einzelne Summanden oder noch ein Produkt?','Klammern darfst du nicht einzeln ableiten und dann multiplizieren.'],
  [2,'D39','Brüche mit x im Nenner ableiten','Wo steht das $x$, im Zähler oder im Nenner?','Rechne beim Exponenten in die richtige Richtung: $-4-1$ ist $-5$ und nicht $-3$.'],
  [2,'D56','Wurzeln ableiten','Welcher Exponent gehört zu einer Wurzel?','Leite nicht einfach den Term unter der Wurzel ab: Die Ableitung von $\\sqrt{x}$ ist nicht $\\sqrt{1}$.'],
  [1,'D03','Sekantensteigung ablesen','Um wie viel ändern sich $x$ und $y$ von $P$ nach $Q$?','Ziehe oben und unten in derselben Reihenfolge ab. Sonst stimmt das Vorzeichen nicht.'],
  [1,'D04','Mittlere Änderungsrate berechnen',['Stell dir die Sekante vor: Welche zwei Punkte des Graphen verbindet sie?','Stell dir die Sekante vor: Welche zwei Punkte des Graphen verbindet sie?','Schreibe zuerst nur $f(b)$ und $f(a)$ auf. Was fällt weg, wenn du sie subtrahierst?'],'Das Intervall $[2;5]$ hat die Länge $5-2=3$ und nicht $5$.'],
  [1,'D12','Sekantenfolge untersuchen','Der zweite Punkt rückt immer näher an den ersten. Was passiert dabei mit der Steigung?','Setze nicht $h=0$ ein. Dann stünde $0$ im Nenner.'],
  [1,'D16','Ableitung an einer Stelle herleiten',['Schreibe zuerst nur $f(a+h)$ auf. Welche binomische Formel steckt darin?','Welche Zahl steht im Zähler einmal mit Plus und einmal mit Minus?','Multipliziere die beiden kleinen Nenner miteinander. Das ist der gemeinsame Nenner.'],'Vergiss den Nenner $h$ nicht. Er steht in jeder Zeile, bis du gekürzt hast.'],
  [1,'D41','Steigung an einer Stelle berechnen','Welche Funktion gibt die Steigung an?','$f(2)$ ist die Höhe des Graphen bei $x=2$ und nicht seine Steigung.'],
  [3,'D24','Graph der Ableitung zeichnen',["Ist $f$ eine Funktion 1. Grades, dann ist $f'$ nur eine Zahl. Wie sieht der Graph dazu aus?","Ist $f$ eine Funktion 2. Grades, dann ist $f'$ eine Funktion 1. Grades. Wie sieht der Graph von $f'$ also aus?","Ist $f$ eine Funktion 3. Grades, dann ist $f'$ eine Funktion 2. Grades. Wie sieht der Graph von $f'$ also aus?"],'Übertrage nicht die y-Werte von $f$ nach unten. Auch wenn der Graph von $f$ weit oben liegt, kann seine Steigung $0$ oder negativ sein.'],
  [3,'D25','Graph der Ableitung auswählen',['Fahre mit dem Finger auf dem Graphen von $f$ von links bis zur y-Achse. Geht es dabei nach oben oder nach unten?','Lies am Bild ab: Welche y-Werte haben die drei Geraden genau über oder unter dem Scheitelpunkt?','Lies am Bild ab, wo $g$ und $h$ die x-Achse schneiden. Welche Steigung müsste $f$ an diesen Stellen haben?'],'Die Steigung von $f$ ist der y-Wert der Ableitung. Vergleiche sie nicht mit der Steigung der anderen Graphen.'],
  [3,'D26','Steigen und Fallen bestimmen',["Skizziere den Graphen von $f'$. Für welche $x$ liegt er über der x-Achse?",'Die beiden Nullstellen teilen die x-Achse in drei Bereiche. Welche Zahlen liegen in welchem Bereich?','Ein Quadrat ist nie negativ. Welcher Teil des Terms entscheidet also über das Vorzeichen?'],"Es kommt auf das Vorzeichen von $f'$ an, nicht darauf, ob der Graph von $f'$ steigt."],
  [4,'D63','Tangente aufstellen',"Eine Gerade ist durch einen Punkt und ihre Steigung festgelegt. Was davon liefert dir $f$, was liefert dir $f'$?","$f'(a)$ sagt nur, wie steil der Graph ist. Der Punkt selbst liegt auf dem Graphen von $f$."],
  [4,'D65','Waagerechte Tangenten finden',['Stellen sind $x$-Werte. Der Graph ist eine Parabel. In welchem Punkt verläuft sie waagerecht?','Stellen sind $x$-Werte. Eine waagerechte Gerade hat eine Gleichung wie $y=3$, ohne $x$.',"Stellen sind $x$-Werte. Was haben die beiden Summanden von $f'(x)$ gemeinsam?"],"Setzt du die Stelle in $f'$ ein, kommt immer $0$ heraus. Die Höhe der Tangente liefert nur $f$."],
  [4,'D66','Stellen mit gegebener Steigung finden',['Stellen sind $x$-Werte. Welche Funktion gibt dir an jeder Stelle die Steigung an?','Stellen sind $x$-Werte. Ein Graph kann an mehreren Stellen dieselbe Steigung haben.','Stellen sind $x$-Werte. Untersuche die beiden Steigungen nacheinander.'],'Die gegebene Steigung ist kein y-Wert von $f$. Mit $f(x)=12$ findest du nicht die Stellen mit der Steigung $12$.'],
  [5,'D48','Ableitungsregel erkennen','Probiere es in Gedanken mit $x=2$: Schreibe auf, was du der Reihe nach rechnest. Womit hörst du auf?','Ein Malzeichen allein reicht nicht. In $x^3+4x$ steckt auch ein Mal, zuletzt wird aber addiert.'],
  [5,'D49','Produktregel anwenden',['Welche Klammer nennst du $u(x)$, welche $v(x)$?','Wo steht das Malzeichen? Was steht davor, was dahinter?','Für eine der beiden Ableitungen brauchst du noch eine zweite Regel. Welcher Faktor hat eine Klammer mit Exponent?'],"Es sind immer zwei Summanden. $u'(x)\\cdot v'(x)$ allein ist falsch."],
  [5,'D51','Kettenregel anwenden','Was ist innen, was ist außen?','Bei $(2x+1)^3$ ist $3\\cdot (2x+1)^2$ noch nicht die ganze Ableitung. Der Faktor $2$ fehlt.'],
  [2,'D95','Allgemeine Wurzeln ableiten','Welcher Exponent gehört zu dieser Wurzel?','Beim Abziehen von $1$ ändert sich nur der Zähler des Exponenten, der Nenner bleibt gleich.']
].map(([block,id,name,tip,trap],i)=>({block,id,name,tip,trap,choice:blocks.length+i,kern:true}));
const tipp=(id,d)=>[byId[id].tip].flat()[d]??byId[id].tip;                     // ein Tipp für alle Stufen oder je Stufe einer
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
/* Rechenkette (Paul, 23.12.2026): Sobald Zahlen eingesetzt sind, steht m oder f'(2) nur noch in der ersten Zeile. Danach beginnt jede Zeile mit = */
const kette=(links,...z)=>z.map((s,i)=>S((i?'':links)+'='+s));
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
  if(d===2){                                               // erst mit einem Potenzgesetz zusammenfassen (Paul, 26.12.2026: „Bestimme n“ war zu schwer)
    const [a,b,c,e]=[R.int(2,6),R.int(2,6),R.int(2,5),R.int(2,4)],n=a+b,m=c*e;
    if(n===m)return null;
    return {q:"Schreibe jede Funktion zuerst als eine einzige Potenz. Bestimme dann die Ableitungen $f'(x)$ und $g'(x)$.\n"+S('f(x)='+pot(a)+'\\cdot '+pot(b))+' und '+S('g(x)=('+pot(c)+')^{'+e+'}'),
      sol:[S('f(x)=x^{'+a+'+'+b+'}'),S('f(x)='+pot(n)),...weg('f',n),S('g(x)=x^{'+c+'\\cdot '+e+'}'),S('g(x)='+pot(m)),...weg('g',m)],giv:{a:n,b:m}};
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
  if(d===1)return {q:"Multipliziere zuerst aus. Bestimme dann die Ableitung $f'(x)$.\n"+f,sol:L,giv:{k:[p,q,1,r]}};
  return {q:"Jonas leitet jede Klammer einzeln ab und multipliziert die Ergebnisse. Bestimme $f'(x)$, indem du zuerst ausmultiplizierst. Zeige mit der Stelle $x=0$, dass Jonas nicht recht hat.\n"+f+'\nJonas erhält '+S(F+p+'\\cdot 1='+p)+'.',
    sol:[...L,S("f'(0)="+2*p+'\\cdot 0'+plus(s)+'='+s),`An der Stelle $0$ ist die Steigung ${S(s)} und nicht ${S(p)}. Klammern darf man nicht einzeln ableiten und dann multiplizieren.`],giv:{k:[p,q,1,r],jonas:p}};
}
/* ---- D39 · Brüche mit x im Nenner ---- */
function d39(R,d){
  const NN='\\quad (x\\neq 0)';
  if(!d){
    const n=R.f()<.6?R.int(1,4):R.int(1,12);
    return {q:"Schreibe den Term mithilfe der Potenzgesetze als Potenz. Bestimme dann die Ableitung $f'(x)$.\n"+S('f(x)=\\dfrac{1}{'+pot(n)+'}'+NN),
      sol:[S('f(x)=x^{-'+n+'}'),S(F+'-'+n+'\\cdot x^{-'+n+'-1}'),S(F+'-'+(n>1?n:'')+'x^{-'+(n+1)+'}'),S(F+'-\\dfrac{'+n+'}{'+pot(n+1)+'}')],giv:{l:[[[1,1],-n]]}};
  }
  if(d===1){
    const m=R.int(2,4),n=R.int(1,m-1),l=[[[R.int(2,9),1],-m],[[nz(R,9),1],-n]],g=abl(l);
    if(R.f()<.5)l.reverse(),g.reverse();
    if(l[0][0][0]<0)return null;
    return {q:"Leite die Funktion $f$ ab. Nutze dazu die Potenzgesetze. Schreibe das Ergebnis ohne negative Exponenten.\n"+S('f(x)='+nenner(l)+NN),
      sol:[S('f(x)='+poly(l)),S(F+summe(l.map(schritt))),S(F+poly(g)),S(F+nenner(g))],giv:{l}};
  }
  const m=R.int(2,3),k=m+R.int(1,3),j=R.int(1,m-1),b=nz(R,9),c=nz(R,9),z=[[[1,1],k],[[b,1],j],[[c,1],0]],l=z.map(([a,e])=>[a,e-m]),g=abl(l);
  return {q:"Teile zuerst jeden Summanden im Zähler durch den Nenner. Nutze dazu die Potenzgesetze. Bestimme dann die Ableitung $f'(x)$. Schreibe das Ergebnis ohne negative Exponenten.\n"+S('f(x)=\\dfrac{'+poly(z)+'}{'+pot(m)+'}'+NN),
    sol:[S('f(x)='+summe(z.map(t=>{const [v,s]=glied(...t);return [v,'\\dfrac{'+s+'}{'+pot(m)+'}']}))),S('f(x)='+poly(l)),S(F+summe(l.map(schritt))),S(F+poly(g)),S(F+nenner(g))],giv:{l}};
}
/* ---- D56 · Wurzeln ---- */
const H='\\frac{1}{2}',W='\\sqrt{x}';
const halb=a=>a%2?'\\dfrac{'+a+'}{2\\cdot '+W+'}':'\\dfrac{'+a/2+'}{'+W+'}';
const vor=a=>a===1?'':a;
function d56(R,d,i){
  const hoch=a=>vor(a)+'x^{'+H+'}';
  if(!d){
    const a=i%2?R.int(2,14):R.f()<.5?R.int(1,4):R.int(1,14);
    return {q:"Schreibe die Wurzel mithilfe der Potenzgesetze als Potenz. Bestimme dann die Ableitung $f'(x)$.\n"+S('f(x)='+vor(a)+W+'\\quad (x>0)'),
      sol:[S('f(x)='+hoch(a)),S(F+(a===1?'':a+'\\cdot ')+H+'\\cdot x^{'+H+'-1}'),S(F+(a===2?'':a%2?'\\frac{'+a+'}{2}\\cdot ':a/2+'\\cdot ')+'x^{-'+H+'}'),S(F+halb(a))],giv:{a,b:0}};
  }
  if(d===1){                                                 // nie Stelle 1: Dort ist jede Wurzel 1, ein falscher Exponent fiele nicht auf
    const w=2+i%3,k=R.int(1,4),a=2*w*k,b=nz(R,9),s=w*w,B=[Math.sign(b),Math.abs(b)],zeig=Math.abs(b)===1?'x':Math.abs(b)+'x',v=b<0?'-':'+';
    if(a>16)return null;
    return {q:"Leite die Funktion $f$ ab. Nutze dazu die Potenzgesetze. Berechne dann die Steigung an der angegebenen Stelle.\n"+S('f(x)='+a+W+v+zeig+'\\quad (x>0)')+'\nStelle '+S('x='+s),
      sol:[S('f(x)='+hoch(a)+v+zeig),S(F+a+'\\cdot '+H+'\\cdot x^{-'+H+'}'+v+B[1]),S(F+halb(a)+v+B[1]),...kette("f'("+s+')','\\dfrac{'+a/2+'}{\\sqrt{'+s+'}}'+v+B[1],k+v+B[1],k+b)],giv:{a,b,s}};
  }
  const a=2*R.int(1,4)+(i%2?0:R.int(0,1)),b=i%2?R.int(1,9):0,z=b?'+'+vor(b)+'x':'',f=x=>a*Math.sqrt(x)+b*x;
  const fw=x=>S('f('+komma(x)+')='+a+'\\cdot \\sqrt{'+komma(x)+'}'+(b?'+'+(b===1?'':b+'\\cdot ')+komma(x):'')+'='+komma(f(x)));
  const sek=x=>S('\\dfrac{f('+komma(x)+')-f(0)}{'+komma(x)+'}=\\dfrac{'+komma(f(x))+'}{'+komma(x)+'}='+komma(f(x)/x));
  return {q:"Die Funktion $f$ hat auch an der Stelle $0$ einen Funktionswert. Bestimme $f'(x)$ für $x>0$. Berechne die Sekantensteigungen zwischen $0$ und $0{,}01$ sowie zwischen $0$ und $0{,}0001$. Erkläre damit, warum es an der Stelle $0$ trotzdem keine Ableitung gibt.\n"+S('f(x)='+a+W+z+'\\quad (x\\geq 0)'),
    sol:[S('f(x)='+hoch(a)+z),S(F+a+'\\cdot '+H+'\\cdot x^{-'+H+'}'+(b?'+'+b:'')),S(F+halb(a)+(b?'+'+b:'')),S('f(0)=0'),fw(.01),sek(.01),fw(.0001),sek(.0001),
      'Die Sekantensteigungen wachsen immer weiter und nähern sich keiner Zahl. Deshalb gibt es an der Stelle $0$ keine Ableitung.'],giv:{a,b},graph:{art:'wurzel',a,b}};
}
/* ---- D95 · Allgemeine Wurzeln, immer x > 0 ---- */
const wz=(n,m)=>'\\sqrt'+(n===2?'':'['+n+']')+'{'+pot(m)+'}';                          // n-te Wurzel aus x^m
const ho=(n,m)=>'x^{'+(m<0?'-':'')+'\\frac{'+Math.abs(m)+'}{'+n+'}}';                    // x^(m/n)
const REST='\\quad (x>0)';
function d95(R,d,i){
  if(d===2){
    const n=R.int(3,5),m=R.int(2,n-1),k=R.int(1,3),a=n*k,b=nz(R,6),B=Math.abs(b),v=b<0?'-':'+',w=b<0?'+':'-';
    if(ggt(m,n)>1||n===5&&m===3)return null;
    return {q:'Leite die Funktion $f$ ab. Nutze dazu die Potenzgesetze. Schreibe das Ergebnis wieder mit Wurzeln.\n'+S('f(x)='+a+wz(n,m)+v+'\\dfrac{'+B+'}{'+W+'}'+REST),
      sol:[S('f(x)='+a+ho(n,m)+v+vor(B)+ho(2,-1)),S(F+a+'\\cdot \\frac{'+m+'}{'+n+'}\\cdot x^{\\frac{'+m+'}{'+n+'}-1}'+w+(B===1?'':B+'\\cdot ')+H+'\\cdot x^{-'+H+'-1}'),
        S(F+k*m+ho(n,m-n)+w+(B===2?'':B%2?'\\frac{'+B+'}{2}':B/2)+ho(2,-3)),S(F+'\\dfrac{'+k*m+'}{'+wz(n,n-m)+'}'+w+'\\dfrac{'+(B%2?B:B/2)+'}{'+(B%2?'2\\cdot ':'')+wz(2,3)+'}')],giv:{a,n,m,b}};
  }
  // Basis: Wurzel aus x, jede zweite mit passendem Vorfaktor. Standard: Wurzel aus einer Potenz, jede dritte mit Exponent über 1.
  const n=d?R.int(3,7):i%2?R.int(3,5):R.int(3,9),a=d||i%2===0?1:n*R.int(1,3),m=!d?1:i%3===2?n+R.int(1,3):R.int(2,n-1),A=a===1?'':a+'\\cdot ',c=a*m;
  if(ggt(m,n)>1||n===5&&m===3)return null;                                           // fünfte Wurzel aus x³ ist das Beispiel im Fenster „Potenzgesetze“
  const z=a>1?c/n:'\\frac{'+m+'}{'+n+'}',r=n-m,ende=r>0?'\\dfrac{'+(a>1?c/n:m)+'}{'+(a>1?'':n+'\\cdot ')+wz(n,r)+'}':'\\dfrac{'+m+'}{'+n+'}\\cdot '+wz(n,-r);
  return {q:(d?'Leite die Funktion $f$ ab. Nutze dazu die Potenzgesetze. Schreibe das Ergebnis wieder mit einer Wurzel.':"Schreibe die Wurzel mithilfe der Potenzgesetze als Potenz. Bestimme dann die Ableitung $f'(x)$.")+'\n'+S('f(x)='+vor(a)+wz(n,m)+REST),
    sol:[S('f(x)='+vor(a)+ho(n,m)),S(F+A+'\\frac{'+m+'}{'+n+'}\\cdot x^{\\frac{'+m+'}{'+n+'}-1}'),S(F+(z===1?'':z+'\\cdot ')+ho(n,-r)),S(F+ende)],giv:{a,n,m}};
}
/* ---- D03 · Sekantensteigung ablesen (Bild auf dem Blatt) ---- */
const kl=v=>v<0?'('+komma(v)+')':komma(v);                 // negative Zahlen in Klammern
const punkt=(n,p)=>S(n+'('+p.map(komma).join('|')+')');
const mSchritte=(P,Q)=>kette('m','\\dfrac{y_2-y_1}{x_2-x_1}','\\dfrac{'+komma(Q[1])+'-'+kl(P[1])+'}{'+komma(Q[0])+'-'+kl(P[0])+'}','\\dfrac{'+komma(Q[1]-P[1])+'}{'+komma(Q[0]-P[0])+'}',komma((Q[1]-P[1])/(Q[0]-P[0])));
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
    return {q:L.t+' '+L.f+' Lies die Punkte zuerst ab.',sol:[`Ein Kästchen steht nach rechts für ${S(komma(L.sx))} ${L.nx} und nach oben für ${S(L.sy)} ${L.ny}.`,punkt('P',P)+' und '+punkt('Q',Q),...mSchritte(P,Q),L.a(S(komma(b)))],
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
      sol:[...kette('m','\\dfrac{f(b)-f(a)}{b-a}',...(c?['\\dfrac{b^2+'+c+'-(a^2+'+c+')}{b-a}']:[]),'\\dfrac{'+k+'b^2-'+k+'a^2}{b-a}',...(v>1?['\\dfrac{'+v+'\\cdot (b^2-a^2)}{b-a}']:[])),'Im Zähler steht die dritte binomische Formel.',
        ...kette('','\\dfrac{'+V+'(b+a)\\cdot (b-a)}{b-a}',v>1?V+'(b+a)':'b+a'),'Für das Intervall '+S('['+a+';'+b+']')+':',S('m='+(v>1?V+'('+b+'+'+a+')':b+'+'+a)+'='+v*(a+b))],giv:{k:[c,0,v],a,b}};
  }
  const k=d?[0,nz(R,5),1]:[R.int(0,6),0,R.pick([1,1,2])],a=d?-R.int(1,3):R.int(1,3),b=d?R.int(1,4):a+R.int(1,4),f=wertVon(k),A=f(a),B=f(b),m=(B-A)/(b-a);
  if(!m||b>5||Math.max(A,B)>40)return null;
  return {q:'Berechne die mittlere Änderungsrate von $f$ im angegebenen Intervall.\n'+S('f(x)='+ganz(k))+', Intervall '+S('['+a+';'+b+']'),
    sol:[S('f('+a+')='+ein(k,a)+'='+A),S('f('+b+')='+ein(k,b)+'='+B),...kette('m','\\dfrac{f('+b+')-f('+a+')}{'+b+'-'+kl(a)+'}','\\dfrac{'+B+'-'+kl(A)+'}{'+(b-a)+'}',m)],giv:{k,a,b},graph:{art:'poly',k,p:[a,b]}};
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
  const fw=h=>S('f('+komma(a+h)+')='+ein(k,a+h)+'='+komma(f(a+h)));
  if(d===1)return {q:WO+'Berechne ihre Steigung für ${h=1}$, für ${h=0{,}1}$ und für ${h=0{,}01}$. Welche Steigung hat die Tangente an der Stelle $a$?\n'+kopf,
    sol:[fw(0),...[1,.1,.01].flatMap(h=>[fw(h),z(h)]),`Die Steigungen nähern sich der Zahl ${S(s)}. Die Tangente hat die Steigung ${S(s)}.`],giv:{k,a},graph};
  return {q:WO+'Nähere dich der Stelle $a$ von beiden Seiten: Berechne die Steigung für ${h=0{,}1}$ und ${h=0{,}01}$, dann für ${h=-0{,}1}$ und ${h=-0{,}01}$. Begründe damit, welche Steigung die Tangente an der Stelle $a$ hat.\n'+kopf,
    sol:[fw(0),'Von rechts:',...[.1,.01].flatMap(h=>[fw(h),z(h)]),'Von links:',...[-.1,-.01].flatMap(h=>[fw(h),z(h)]),`Beide Seiten nähern sich der Zahl ${S(s)}. Die Tangente hat die Steigung ${S(s)}.`],giv:{k,a},graph:{...graph,p:[a-2,a,a+2]}};
}
/* ---- D16 · h-Methode ---- */
function d16(R,d,i){
  const kopf="Bestimme die Ableitung an der angegebenen Stelle mit der h-Methode.",gegen=(t,z)=>`Für $h\\to 0$ nähert sich ${t} der Zahl ${S(z)}.`,F0=a=>S('\\dfrac{f('+a+'+h)-f('+a+')}{h}'),g=z=>S('=\\dfrac{'+z+'}{h}'+(z.includes('dfrac')?'\\rule[-2.7em]{0pt}{5.6em}':''));   // Doppelbrüche brauchen Abstand zur nächsten Zeile (Paul, 26.12.2026)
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
  const ab=(s,...z)=>kette("f'("+s+')',...z);
  if(!d){
    const a=i%2?R.int(2,4):1,b=nz(R,9),s=R.int(1,6);
    return {q:"Berechne mithilfe der Ableitung $f'(x)$ die Steigung des Graphen an der angegebenen Stelle.\n"+S('f(x)='+ganz([0,b,a]))+', Stelle '+S('x='+s),
      sol:[S(F+2*a+'x'+plus(b)),...ab(s,2*a+'\\cdot '+s+plus(b),2*a*s+b),`Die Steigung an der Stelle ${S(s)} ist ${S(2*a*s+b)}.`],giv:{s,m:2*a*s+b}};
  }
  if(d===1){
    const s=-R.int(1,4),b=nz(R,9),m=3*s*s+b;
    return {q:'Berechne die Steigung des Graphen an der angegebenen Stelle.\n'+S('f(x)='+poly([[[1,1],3],[[b,1],1]]))+', Stelle '+S('x='+s),
      sol:[S(F+'3x^{2}'+plus(b)),...ab(s,'3\\cdot ('+s+')^2'+plus(b),'3\\cdot '+s*s+plus(b),m),`Die Steigung an der Stelle ${S(s)} ist ${S(m)}.`],giv:{s,m}};
  }
  const n=R.int(2,3),p=R.int(1,4),q=nz(R,5),c=nz(R,6),T=kurz([3*p,n*n]),U=kurz([Math.abs(2*q),n]),v=q<0?'-':'+',N=Math.max(T[1],U[1])%Math.min(T[1],U[1])?T[1]*U[1]:Math.max(T[1],U[1]),t=T[0]*N/T[1],u=U[0]*N/U[1],E=kurz([t+Math.sign(q)*u,N]),x='\\frac{1}{'+n+'}';
  if(E[1]===1)return null;
  const z=[3*p+'\\cdot ('+x+')^2'+v+Math.abs(2*q)+'\\cdot '+x,3*p+'\\cdot \\frac{1}{'+n*n+'}'+v+br(U),br(T)+v+br(U),'\\tfrac{'+t+'}{'+N+'}'+v+'\\tfrac{'+u+'}{'+N+'}',(E[0]<0?'-':'')+br([Math.abs(E[0]),E[1]])];
  return {q:'Berechne die Ableitung an der angegebenen Stelle. Gib das Ergebnis als Bruch an.\n'+S('f(x)='+poly([[[p,1],3],[[q,1],2],[[c,1],0]]))+', Stelle '+S('x='+x),
    sol:[S(F+poly([[[3*p,1],2],[[2*q,1],1]])),...ab(x,...z.filter((s,j)=>z.indexOf(s)===j))],giv:{n}};
}
/* ---- Graphen von f und f′: k = [Zahl, vor x, vor x², vor x³], Kommazahlen ---- */
const term=k=>summe(k.map((c,e)=>[c,e]).reverse().filter(([c])=>c).map(([c,e])=>[c,(Math.abs(c)===1&&e?'':komma(Math.abs(c)))+(e?pot(e):'')]))||'0';
const an=(k,x)=>k.reduce((s,c,e)=>s+c*x**e,0);
const vz=v=>v>0?'positiv':'negativ';
/* ---- D24 · f′ aus dem Graphen von f zeichnen ---- */
function d24(R,d,i){
  const st=(x,...z)=>S("f'("+x+')='+z.filter((s,j)=>z.indexOf(s)===j).join('=')),ENDE=" Zeichne damit den Graphen der Ableitung $f'$ in das leere Koordinatensystem.\n";
  if(!d){
    const m=R.sign()*R.pick([.5,1,2]),n=R.int(-3,3),xs=[-1,0,2];
    if(xs.some(x=>Math.abs(m*x+n)>4))return null;            // alle Stellen sind im Bild zu sehen
    return {q:'Der Graph der Funktion $f$ ist eine Gerade. Welche Steigung hat er an den Stellen $-1$, $0$ und $2$?'+ENDE+S('f(x)='+term([n,m])),
      sol:['Eine Gerade hat überall dieselbe Steigung.',...xs.map(x=>st(x,komma(m))),`Der Graph von $f'$ ist eine waagerechte Gerade in der Höhe ${S(komma(m))}.`],giv:{m,xs},graph:{art:'steigung',k:[n,m],p:xs}};
  }
  if(d===1){
    const a=i%2?-1:1,s=nz(R,2),e=R.int(-3,3),k=[a*s*s+e,-2*a*s,a],l=[-2*a*s,2*a],xs=[s-1,s,s+1];
    return {q:'Bestimme die Steigung des Graphen von $f$ an den angegebenen Stellen.'+ENDE+S('f(x)='+term(k))+', Stellen '+S('{'+xs.join(';\\,')+'}'),
      sol:[S(F+term(l)),...xs.map(x=>st(x,2*a+'\\cdot '+kl(x)+plus(-2*a*s),an(l,x))),'Zeichne die Gerade durch '+xs.map(x=>S('('+x+'|'+an(l,x)+')')).join(', ').replace(/, (?=[^,]*$)/,' und ')+'.',
        `Bei ${S('x='+s)} hat $f$ den Scheitelpunkt. Dort ist $f'$ gleich $0$.`],giv:{xs},graph:{art:'steigung',k,p:xs}};
  }
  const [z,n]=R.pick([[1,3],[-1,3],[1,6],[-1,6]]),c=R.int(-2,2),l=[0,0,3*z/n],xs=[-2,-1,0,1,2],auf=z>0,v=n===3?(auf?'':'-'):(auf?'':'-')+'0{,}5\\cdot ';
  if(8*Math.abs(z/n)+Math.abs(c)>4)return null;
  return {q:'Der Graph von $f$ hat bei $x=0$ eine waagerechte Tangente. Bestimme die Steigung an den Stellen $-2$, $-1$, $0$, $1$ und $2$. Zeichne damit den Graphen der Ableitung $f\'$.\n'+S('f(x)='+poly([[[z,n],3],[[c,1],0]]))+`\nWarum liegt $f'$ nirgends ${auf?'unter':'über'} der x-Achse?`,
    sol:[S(F+term(l))+', also '+S("f'(0)=0"),...[-2,-1].map(x=>st(x,v+kl(x)+'^2',komma(an(l,x)))+' und '+st(-x,komma(an(l,x)))),`Der Graph von $f'$ berührt die x-Achse bei $0$. Er liegt nirgends ${auf?'darunter':'darüber'}, weil der Graph von $f$ nirgends ${auf?'fällt':'steigt'}.`],giv:{xs},graph:{art:'steigung',k:[c,0,0,z/n],p:xs}};
}
/* ---- D25 · Graph der Ableitung auswählen ---- */
function d25(R,d){
  const gl=(n,k)=>S(n+'(x)='+term(k)),w=(n,k,x)=>S(n+'('+x+')='+komma(an(k,x))),da=(n,k,x)=>w(n,k,x)+' ist '+vz(an(k,x))+'.';
  if(!d){
    const a=R.sign()*R.pick([.5,1]),c=R.int(-2,2),f=[c,0,0,a],gut=[0,0,3*a],falsch=[0,3*a],[g,h]=R.shuffle([gut,falsch]),ja=g===gut?'g':'h',nein=ja==='g'?'h':'g';
    return {q:'Einer der Graphen von $g$ und $h$ gehört zur Ableitung von $f$. Entscheide, welcher es ist. Begründe mit der Steigung von $f$ für negative $x$.\n'+gl('f',f)+', '+gl('g',g)+', '+gl('h',h),
      sol:[`Der Graph von $f$ ${a>0?'steigt':'fällt'} auch für negative $x$. Die Ableitung ist dort also ${vz(a)}.`,da('g',g,-1),da('h',h,-1),`Der Graph von ${S(ja)} gehört zur Ableitung von $f$.`],giv:{ja,nein},graph:{art:'wahl',alle:{f,g,h},x:[-2,2]}};
  }
  if(d===1){
    const a=R.sign(),s=nz(R,2),e=-a*R.int(1,4),f=[a*s*s+e,-2*a*s,a],gut=[-2*a*s,2*a],null0=[2*a*s,2*a],dreh=[2*a*s,-2*a],[g,h,k]=R.shuffle([gut,null0,dreh]),alle={g,h,k},n=t=>Object.keys(alle).find(x=>alle[x]===t),rest=['g','h','k'].filter(x=>alle[x]!==null0);
    return {q:'Welche der Geraden $g$, $h$ und $k$ ist der Graph der Ableitung von $f$? Begründe mit dem Scheitelpunkt von $f$ und mit dem Verlauf rechts davon.\n'+gl('f',f)+', '+gl('g',g)+', '+gl('h',h)+', '+gl('k',k),
      sol:[`Der Scheitelpunkt von $f$ liegt bei ${S('x='+s)}. Dort muss die Ableitung $0$ sein.`,['g','h','k'].map(x=>w(x,alle[x],s)).join(', '),`Damit scheidet ${S(n(null0))} aus.`,
        `Rechts vom Scheitelpunkt ${a>0?'steigt':'fällt'} $f$. Die Ableitung ist dort ${vz(a)}.`,rest.map(x=>w(x,alle[x],s+1)).join(', '),`Damit scheidet auch ${S(n(dreh))} aus.`,`Die Gerade ${S(n(gut))} gehört zur Ableitung von $f$.`],
      giv:{ja:n(gut)},graph:{art:'wahl',alle:{f,g,h,k},x:s>0?[-3,6]:[-6,3]}};
  }
  const a=R.sign()*R.pick([.5,1]),s=R.sign()*R.pick(Math.abs(a)===1?[1,2]:[2,3]),b=-2*a*s,c=R.int(-2,2),f=[c,b,a],gut=[b,2*a],halb=[b,a],[g,h]=R.shuffle([gut,halb]),ja=g===gut?'g':'h',nein=ja==='g'?'h':'g';
  if(Math.abs(an(f,s))>4.5)return null;
  return {q:'Die Geraden $g$ und $h$ schneiden die y-Achse im selben Punkt. Tim hält beide für passend. Entscheide, welche Gerade wirklich zur Ableitung von $f$ gehört. Erkläre, was Tim übersehen hat.\n'+gl('f',f)+', '+gl('g',g)+', '+gl('h',h)+`\nTim sagt: „Beide passen zur Ableitung, denn $f$ hat bei $0$ die Steigung ${S(b)}.“`,
    sol:['An der Stelle $0$ passen beide Geraden:',w('g',g,0)+', '+w('h',h,0),`Der Scheitelpunkt von $f$ liegt bei ${S('x='+s)}. Dort muss die Ableitung $0$ sein.`,w('g',g,s)+', '+w('h',h,s),
      `Nur die Gerade ${S(ja)} passt. Tim hat nur eine Stelle geprüft. Am Scheitelpunkt passt ${S(nein)} nicht.`],giv:{ja,nein},graph:{art:'wahl',alle:{f,g,h},x:s>0?[-3,6]:[-6,3]}};
}
/* ---- D26 · Aus f′ auf Steigen und Fallen schließen ---- */
function d26(R,d,i){
  const U='\\infty',iv=(a,b)=>'${x\\in '+(a===null?'(-'+U:'['+a)+';'+(b===null?U+')':b+']')+'}$',tut=v=>v>0?'steigt':'fällt',KLAMMER='Bei $\\infty$ steht immer eine runde Klammer.',kopf="Von der Funktion $f$ kennst du nur die Ableitung $f'$. ";
  if(!d){
    const m=nz(R,3),s=nz(R,4),n=-m*s,t=term([n,m]),z=x=>`${S("f'("+x+')='+(Math.abs(m)===1?(m<0?'-':'')+(m<0?kl(x):x):m+'\\cdot '+kl(x))+plus(n)+'='+(m*x+n))}, also ${vz(m*x+n)}.`;
    return {q:kopf+'In welchem Intervall steigt der Graph von $f$ und in welchem fällt er?\n'+S(F+t),
      sol:[S(F+'0'),S(t+'=0\\quad |'+plus(-n)),...(m===1?[]:[S(term([0,m])+'='+-n+'\\quad |{:}\\,'+kl(m))]),S('x='+s),'Links davon: '+z(s-1),'Rechts davon: '+z(s+1),`Die Stelle ${S(s)} gehört zu beiden Intervallen, deshalb steht dort eine eckige Klammer. ${KLAMMER}`,
        `Der Graph von $f$ ${tut(-m)} für ${iv(null,s)} und ${tut(m)} für ${iv(s,null)}.`],giv:{},graph:{art:'vorzeichen',k:[n,m],n:[s],z:[-m,m].map(Math.sign)}};
  }
  const fak=p=>'(x'+plus(-p)+')',a=i%2?-1:1,v=a<0?'-':'';
  if(d===1){
    const p=nz(R,4),q=p+R.int(2,4);if(q>4||!q)return null;
    const g=x=>a*(x-p)*(x-q),mitte=[1,-1,2,3,0].find(x=>x>p&&x<q)??p+1,z=x=>`${S("f'("+x+')='+v+(a<0||x-p>=0?kl(x-p):'('+(x-p)+')')+'\\cdot '+kl(x-q)+'='+g(x))}, also ${vz(g(x))}.`;
    return {q:kopf+'In welchen Intervallen steigt der Graph von $f$ und in welchen fällt er?\n'+S(F+v+fak(p)+'\\cdot '+fak(q)),
      sol:[S(F+'0'),'Ein Produkt ist $0$, wenn ein Faktor $0$ ist.',S('x'+plus(-p)+'=0')+' oder '+S('x'+plus(-q)+'=0'),S('x_1='+p)+', '+S('x_2='+q),'Setze aus jedem Bereich eine Zahl ein:',z(p-1),z(mitte),z(q+1),KLAMMER,
        `Der Graph von $f$ ${tut(a)} für ${iv(null,p)}, ${tut(-a)} für ${iv(p,q)} und ${tut(a)} für ${iv(q,null)}.`],giv:{},graph:{art:'vorzeichen',k:[a*p*q,-a*(p+q),a],n:[p,q],z:[a,-a,a]}};
  }
  const p=nz(R,3),q=p+R.sign()*R.int(2,3);if(!q||Math.abs(q)>4)return null;          // p doppelt, q einfach
  const g=x=>a*(x-p)**2*(x-q),lo=Math.min(p,q),hi=Math.max(p,q),z=x=>`${S("f'("+x+')='+v+kl(x-p)+'^2\\cdot '+kl(x-q)+'='+g(x))}, also ${vz(g(x))}.`,danach=p>q?a:-a;
  return {q:kopf+'Untersuche, in welchen Intervallen der Graph von $f$ steigt und in welchen er fällt.\n'+S(F+v+fak(p)+'^2\\cdot '+fak(q))+`\nWas passiert an der Stelle ${S('x='+p)}?`,
    sol:[S(F+'0'),'Ein Produkt ist $0$, wenn ein Faktor $0$ ist.',S('x'+plus(-p)+'=0')+' oder '+S('x'+plus(-q)+'=0'),`Die Nullstellen von $f'$ sind ${S(lo)} und ${S(hi)}.`,'Setze aus jedem Bereich eine Zahl ein:',z(lo-1),z(lo+1),z(hi+1),`Bei ${S('x='+p)} wechselt das Vorzeichen nicht.`,`Der Graph von $f$ ${tut(-a)} für ${iv(null,q)} und ${tut(a)} für ${iv(q,null)}.`,
      `Bei ${S('x='+p)} hat er nur eine waagerechte Tangente und ${tut(danach)} danach weiter.`],giv:{},graph:{art:'vorzeichen',k:[-a*p*p*q,a*(p*p+2*p*q),-a*(2*p+q),a],n:[q],z:[-a,a],flach:p}};
}
/* ---- Tangenten: k wie oben, Rechenzeichen mit Strich ---- */
const STR='\\quad |',DURCH=v=>STR+'{:}\\,'+kl(v),WURZEL=STR+'\\sqrt{\\ }';
/* Zahl in einen Term einsetzen: (-1)^3-2·(-1) */
const setz=(k,x)=>summe(k.map((c,e)=>[c,e]).reverse().filter(([c])=>c).map(([c,e])=>[c,e?(Math.abs(c)===1?'':Math.abs(c)+'\\cdot ')+kl(x)+(e>1?'^'+e:''):Math.abs(c)]));
const mx=(m,x)=>m===1?String(x):m===-1?'-'+kl(x):m+'\\cdot '+kl(x);
/* Geradengleichung aus Punkt (s|y) und Steigung m */
function geradeAus(s,y,m){
  const n=y-m*s,a=m*s;
  return [S('t(x)='+term([0,m])+'+n'),`Setze den Punkt ${S('('+s+'|'+y+')')} ein.`,S(y+'='+mx(m,s)+'+n'),...(String(a)===mx(m,s)?[]:[S(y+'='+a+'+n')]).map(z=>z),S('n='+n)].map((z,i,l)=>i===l.length-2?z.slice(0,-1)+STR+plus(-a)+'$':z);
}
/* ---- D63 · Tangente aufstellen ---- */
function d63(R,d){
  const kopf='Bestimme die Gleichung der Tangente $t$ an den Graphen von $f$ an der angegebenen Stelle.';
  if(d<2){
    const s=d?-R.int(1,2):R.int(1,4),k=d?[0,nz(R,6),0,1]:[R.pick([0,0,-3,-2,-1,1,2,3]),0,1],l=k.slice(1).map((c,e)=>c*(e+1)),y=an(k,s),m=an(l,s),n=y-m*s;
    if(!m||!y)return null;
    return {q:kopf+'\n'+S('f(x)='+term(k))+', Stelle '+S('x='+s),sol:['Idee: '+S('t(x)=mx+n'),S('y=f('+s+')='+setz(k,s)+'='+y),S(F+term(l)),S("m=f'("+s+')='+setz(l,s)+'='+m),...geradeAus(s,y,m),S('t(x)='+term([n,m]))],
      giv:{s},graph:{art:'tangente',k,s:[s],t:[[n,m]],punkt:1}};
  }
  const a=R.int(1,2),s=R.int(1,3),c=s*s*R.int(2,s===1?9:5),y=a*s+c/s,m=a-c/s/s,n=y-m*s;
  if(m>=0||c>24)return null;
  const e=kurz([n,-m]);
  return {q:kopf+' Berechne außerdem, wo die Tangente die x-Achse schneidet.\n'+S('f(x)='+vor(a)+'x+\\dfrac{'+c+'}{x}\\quad (x>0)')+', Stelle '+S('x='+s),
    sol:['Idee: '+S('t(x)=mx+n'),S('y=f('+s+')='+(a>1?a+'\\cdot ':'')+s+'+\\dfrac{'+c+'}{'+s+'}='+y),S(F+a+'-\\dfrac{'+c+'}{x^{2}}'),S("m=f'("+s+')='+a+'-\\dfrac{'+c+'}{'+s+'^2}='+m),...geradeAus(s,y,m),S('t(x)='+term([n,m])),
      'Schnittpunkt mit der x-Achse:',S('0='+term([n,m])+STR+'+'+term([0,-m])),...(m===-1?[]:[S(term([0,-m])+'='+n+DURCH(-m))]),`Die Tangente schneidet die x-Achse bei ${S('x='+br(e,1))}.`],
    giv:{s},graph:{art:'tangente',a,c,s:[s],t:[[n,m]],punkt:1}};
}
/* ---- D65 · Waagerechte Tangenten ---- */
function d65(R,d){
  if(!d){
    const s=nz(R,4),e=nz(R,5),k=[s*s+e,-2*s,1];
    return {q:'An welcher Stelle hat der Graph von $f$ eine waagerechte Tangente? Gib auch die Gleichung dieser Tangente an.\n'+S('f(x)='+term(k)),
      sol:[S(F+term([-2*s,2])),S(F+'0'),S(term([-2*s,2])+'=0'+STR+plus(2*s)),S('2x='+2*s+DURCH(2)),S('x='+s),S('f('+s+')='+setz(k,s)+'='+e),`Die waagerechte Tangente liegt an der Stelle ${S('x='+s)}. Ihre Gleichung ist ${S('y='+e)}.`],giv:{},graph:{art:'tangente',k,s:[s],t:[[e,0]]}};
  }
  const p=R.int(1,2),q=p*p;
  if(d===1){
    const a=R.sign(),c=R.int(-3,3),k=[c,-3*a*q,0,a],l=[-3*a*q,0,3*a],u=an(k,p),v=an(k,-p);
    return {q:'Bestimme alle waagerechten Tangenten an den Graphen von $f$. Gib ihre Gleichungen an.\n'+S('f(x)='+term(k)),
      sol:[S(F+term(l)),S(F+'0'),S(term(l)+'=0'+STR+plus(3*a*q)),S(term([0,0,3*a])+'='+3*a*q+DURCH(3*a)),S('x^2='+q+WURZEL),S('x_1='+p)+', '+S('x_2='+-p),S('f('+p+')='+setz(k,p)+'='+u),S('f('+-p+')='+setz(k,-p)+'='+v),
        `Die waagerechten Tangenten sind ${S('y='+u)} an der Stelle ${S(p)} und ${S('y='+v)} an der Stelle ${S(-p)}.`],giv:{},graph:{art:'tangente',k,s:[p,-p],t:[[u,0],[v,0]]}};
  }
  const c=R.int(-6,6),k=[c,0,-2*q,0,1],u=an(k,p);
  return {q:'Bestimme alle Stellen mit waagerechter Tangente und die Gleichungen dieser Tangenten. Begründe, warum es weniger Tangenten als Stellen gibt.\n'+S('f(x)='+term(k)),
    sol:[S(F+term([0,-4*q,0,4])),S(F+'0'),S(term([0,-4*q,0,4])+'=0'+DURCH(4)),S(term([0,-q,0,1])+'=0'+STR+'\\,x\\text{ ausklammern}'),S('x\\cdot (x^2-'+q+')=0'),S('x=0')+' oder '+S('x^2-'+q+'=0'),S('x=0')+' oder '+S('x^2='+q+WURZEL),S('x_1=0')+', '+S('x_2='+p)+', '+S('x_3='+-p),S('f(0)='+c),S('f('+p+')='+setz(k,p)+'='+u),S('f('+-p+')='+setz(k,-p)+'='+u),
      `Es gibt nur zwei Tangenten: ${S('y='+c)} und ${S('y='+u)}. Die Gerade ${S('y='+u)} berührt den Graphen an zwei Stellen.`],giv:{},graph:{art:'tangente',k,s:[0,p,-p],t:[[c,0],[u,0]]}};
}
/* ---- D66 · Stellen mit gegebener Steigung ---- */
function d66(R,d){
  if(!d){
    const s=nz(R,5),b=nz(R,8),m=2*s+b;
    return {q:'An welcher Stelle hat der Graph von $f$ die angegebene Steigung?\n'+S('f(x)='+term([0,b,1]))+', Steigung '+S(m),
      sol:[S(F+term([b,2])),S(F+m),S(term([b,2])+'='+m+STR+plus(-b)),S('2x='+2*s+DURCH(2)),S('x='+s),`An der Stelle ${S('x='+s)} hat der Graph die Steigung ${S(m)}.`],giv:{}};
  }
  const p=R.int(1,d===1?4:3),q=p*p;
  if(d===1){
    const c=R.int(-4,4),k=[c,0,0,1],P=x=>S('('+x+'|'+an(k,x)+')');
    return {q:'An welchen Stellen hat der Graph von $f$ die angegebene Steigung? Gib auch die Punkte auf dem Graphen an.\n'+S('f(x)='+term(k))+', Steigung '+S(3*q),
      sol:[S(F+'3x^{2}'),S(F+3*q),S('3x^2='+3*q+DURCH(3)),S('x^2='+q+WURZEL),S('x_1='+p)+', '+S('x_2='+-p),...[p,-p].map(x=>S('f('+x+')='+setz(k,x)+'='+an(k,x))),`Der Graph hat in den Punkten ${P(p)} und ${P(-p)} die Steigung ${S(3*q)}.`],giv:{}};
  }
  const b=R.int(1,9),m=3*q+b,w=R.int(-2,b-1),r=kurz([b-w,3]),l=term([b,0,3]);
  return {q:'Untersuche, an welchen Stellen der Graph von $f$ die beiden angegebenen Steigungen hat. Welche Steigung ist die kleinste, die vorkommt?\n'+S('f(x)='+term([0,b,0,1]))+', Steigungen '+S(m)+' und '+S(w),
    sol:[S(F+l),`Steigung ${S(m)}:`,S(l+'='+m+STR+-b),S('3x^2='+3*q+DURCH(3)),S('x^2='+q+WURZEL),S('x_1='+p)+', '+S('x_2='+-p),`An den Stellen ${S(p)} und ${S(-p)} hat der Graph die Steigung ${S(m)}.`,`Steigung ${S(w)}:`,S(l+'='+w+STR+-b),S('3x^2='+(w-b)+DURCH(3)),S('x^2=-'+br(r,1)),
      `Ein Quadrat ist nie negativ. Die Steigung ${S(w)} kommt nirgends vor.`,`${S('3x^2')} ist mindestens ${S(0)}. Die kleinste Steigung ist also ${S(b)} an der Stelle ${S(0)}.`],giv:{}};
}
/* ---- Produkt- und Kettenregel ---- */
const lin=(a,b)=>poly([[[a,1],1],[[b,1],0]]), quad=(c,b=0)=>poly([[[1,1],2],[[b,1],1],[[c,1],0]]);
const hoch=(t,n)=>'('+t+')^{'+n+'}', innen=(t,n)=>`Innen steht ${S(t)}, außen steht „hoch ${S(n)}“.`;
/* ---- D48 · Regel erkennen. Produkte enthalten sin oder cos oder eine Klammer mit hohem Exponenten: Ausmultiplizieren erspart die Produktregel dann nicht (Paul, 23.12.2026) ---- */
const TRIG=['\\sin(x)','\\cos(x)'];
function d48(R,d,i){
  if(d===2){
    const n=4+(i>>1)%4,t=lin(R.int(2,5),nz(R,9)),u=i%2?R.pick(TRIG):pot(R.int(1,5)),v=hoch(t,n);
    return {q:'Hier brauchst du zwei Regeln. Welche Regel kommt zuerst, welche danach? Gib alle Teile an, die du dafür brauchst. Du musst nicht ableiten.\n'+S('f(x)='+u+'\\cdot '+v),
      sol:[`Zuletzt wird ${S(u)} mit ${S(v)} multipliziert. Deshalb kommt zuerst die Produktregel.`,S('u(x)='+u)+' und '+S('v(x)='+v),`In ${S(v)} steckt ${S(t)} in „hoch ${S(n)}“. Für die Ableitung von $v$ kommt danach die Kettenregel.`,innen(t,n)],giv:{}};
  }
  const A=d?(()=>{const n=R.int(4,7),t=R.f()<.6?lin(R.int(2,5),nz(R,9)):quad(nz(R,9));
      return {t:hoch(t,n),w:x=>`Bei ${x} wird zuerst ${S(t)} berechnet und dann hoch ${S(n)} genommen.`,e:x=>`Bei ${x} brauchst du die Kettenregel. ${innen(t,n)}`}})()
    :(()=>{const v=R.f()<.6?'+':'-';
      return {t:pot(R.int(2,5))+v+R.int(2,9)+(R.f()<.5?'x':'\\cdot '+R.pick(TRIG)),w:x=>`Bei ${x} wird zuletzt ${v==='+'?'addiert':'subtrahiert'}.`,e:x=>`Bei ${x} brauchst du die Summenregel.`}})();
  const u=d?R.pick([W,W,pot(R.int(2,5))]):R.f()<.5?pot(R.int(3,5)):lin(R.int(2,5),nz(R,9)),v=R.pick(TRIG),k=t=>/[+-]/.test(t)?'('+t+')':t;
  const B={t:k(u)+'\\cdot '+k(v)+(u===W?'\\quad (x\\geq 0)':''),w:x=>`Bei ${x} werden zuletzt zwei Faktoren multipliziert.`,e:x=>`Bei ${x} brauchst du die Produktregel mit ${S('u(x)='+u)} und ${S('v(x)='+v)}.`};
  const [f,g]=R.f()<.5?[A,B]:[B,A];
  return {q:(d?'Entscheide für jede Funktion, ob du die Produktregel oder die Kettenregel brauchst. Gib bei der Produktregel $u$ und $v$ an, bei der Kettenregel die innere und die äußere Funktion.'
      :'Entscheide für jede Funktion, ob du zuerst die Summenregel oder die Produktregel brauchst. Begründe. Gib bei der Produktregel auch $u$ und $v$ an.')+'\n'+S('f(x)='+f.t)+'\n'+S('g(x)='+g.t),
    sol:[f.w('$f$'),f.e('$f$'),g.w('$g$'),g.e('$g$')],giv:{}};
}
/* ---- D49 · Produktregel. Ab Standard erspart Ausmultiplizieren die Produktregel nicht (Paul, 25.12.2026) ---- */
function d49(R,d){
  const teile=(u,u1,v,v1)=>[S('u(x)='+u)+' und '+S("u'(x)="+u1),S('v(x)='+v)+' und '+S("v'(x)="+v1),S(F+"u'(x)\\cdot v(x)+u(x)\\cdot v'(x)")],P=(...l)=>poly(l.map(([c,e])=>[[c,1],e]));
  if(!d){
    const a=R.int(2,5),b=nz(R,9),c=nz(R,9),u=lin(a,b),v=lin(1,c);
    return {q:"Bestimme $f'(x)$ mit der Produktregel.\n"+S(`f(x)=(${u})\\cdot (${v})`),
      sol:[...teile(u,a,v,1),S(F+a+`\\cdot (${v})+(${u})\\cdot 1`),S(F+P([a,1],[a*c,0],[a,1],[b,0])),S(F+P([2*a,1],[a*c+b,0]))],giv:{}};
  }
  const k=t=>/[+-]/.test(t)?'('+t+')':t;
  if(d===1){
    const art=R.int(0,2),a=R.int(2,5),n=R.int(2,5),sin=R.f()<.5,[u,u1]=art===0?[pot(n),P([n,n-1])]:art===1?[lin(a,nz(R,9)),String(a)]:[quad(nz(R,9)),'2x'];
    const v=TRIG[sin?0:1],v1=sin?TRIG[1]:'-'+TRIG[0];
    return {q:"Bestimme $f'(x)$ mit der Produktregel.\n"+S('f(x)='+k(u)+'\\cdot '+v),
      sol:[...teile(u,u1,v,v1),S(F+u1+'\\cdot '+v+'+'+k(u)+'\\cdot '+k(v1)),...(sin?[]:[S(F+u1+'\\cdot '+v+'-'+k(u)+'\\cdot '+TRIG[0])])],giv:{}};
  }
  const m=R.int(1,3),n=R.int(4,6),a=R.int(2,4),b=nz(R,5);
  if(b%a===0||a===4&&b%2===0)return null;                  // aus der Klammer lässt sich keine Zahl ausklammern
  const t=lin(a,b),u=pot(m),u1=m===1?'1':P([m,m-1]),h=hoch(t,n-1),v1=n*a+'\\cdot '+h,aus=x=>S(F+h+'\\cdot ('+x+')');
  // u′·v + u·v′ = Klammer^(n−1) · (u′·Klammer + u·n·a)
  return {q:"Bestimme $f'(x)$ mit der Produktregel. Klammere am Ende "+S(h)+' aus und fasse zusammen.\n'+S('f(x)='+u+'\\cdot '+hoch(t,n)),
    sol:[S('u(x)='+u)+' und '+S("u'(x)="+u1),S('v(x)='+hoch(t,n))+' und '+S("v'(x)="+n+'\\cdot '+h+'\\cdot '+a+'='+v1),S(F+"u'(x)\\cdot v(x)+u(x)\\cdot v'(x)"),
      S(F+u1+'\\cdot '+hoch(t,n)+'+'+u+'\\cdot '+v1),aus((m===1?t:u1+'\\cdot ('+t+')')+'+'+P([n*a,m])),...(m===1?[]:[aus(P([m*a,m],[m*b,m-1],[n*a,m]))]),aus(P([m*a+n*a,m],[m*b,m-1]))],giv:{}};
}
/* ---- D51 · Kettenregel ---- */
function d51(R,d){
  const weg=(t,n,m)=>[`Außen: Aus „hoch ${S(n)}“ wird ${S(n+'\\cdot '+hoch(t,n-1))}.`,`Innen: Aus ${S(t)} wird ${S(m)}.`,S(F+n+'\\cdot '+hoch(t,n-1)+'\\cdot '+(m[0]==='-'?'('+m+')':m))];
  if(d<2){
    const n=R.int(3,d?6:7),a=d?R.int(2,5):1,t=lin(a,nz(R,9));
    return {q:"Bestimme $f'(x)$ mit der Kettenregel.\n"+S('f(x)='+hoch(t,n)),sol:[...weg(t,n,String(a)),S(F+n*a+'\\cdot '+hoch(t,n-1))],giv:{}};
  }
  const [z,N]=R.pick([[1,2],[1,2],[3,2],[1,3],[2,3]]),v=R.sign(),n=R.int(4,6),s=N*R.int(1,4),w=R.pick([1,1,-1,2]),c=w-v*z*s/N,k=v*n*z/N,b=br([z,N]);
  if(!c||Math.abs(c)>9||k%1)return null;
  const mit=x=>c<0?b+x+c:c+(v<0?'-':'+')+b+x,t=mit('x'),K=k===1?'':k===-1?'-':k+'\\cdot ';
  return {q:"Bestimme $f'(x)$ mit der Kettenregel. Berechne dann die Steigung an der angegebenen Stelle.\n"+S('f(x)='+hoch(t,n))+', Stelle '+S('x='+s),
    sol:[...weg(t,n,(v<0?'-':'')+b),S(F+K+hoch(t,n-1)),...kette("f'("+s+')',K+hoch(mit('\\cdot '+s),n-1),K+kl(w)+'^{'+(n-1)+'}',k*w**(n-1)),`An der Stelle ${S(s)} ist die Steigung ${S(k*w**(n-1))}.`],giv:{}};
}
const BAU={D48:d48,D49:d49,D51:d51,D63:d63,D65:d65,D66:d66,D24:d24,D25:d25,D26:d26,D03:d03,D04:d04,D12:d12,D16:d16,D41:d41,D35:d35,D37:d37,D38:d38,D39:d39,D56:d56,D95:d95};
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
  const wo=s.choice<blocks.length?s.choice:types[s.choice-blocks.length].block,G=R.shuffle(wo!==2&&wo?['T4','T6','T13']:['T10','T12','T4']),basics=Array.from({length:Math.ceil(n/4)+3},(_,i)=>TT.grund(R,G[i%3],s.d,{v:'x',noGap:true}));
  return {code,groups,grund:basics.slice(0,-3),mehr:basics.slice(-3)};
}
return {types,byId,tipp,blocks,KERN,CNT,VAR,encode,decode,makeSheet,oneTask:(typ,d,seed)=>task(TT.makeRng(seed),typ,d)};
})();
if(typeof module!=='undefined')module.exports=MT;
