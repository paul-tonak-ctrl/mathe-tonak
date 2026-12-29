/* #14 · e-Funktion. Kennungen wie im Katalog (A01 …), gebaut ist der Kern. Festlegungen: regeln/e-funktion.md
   Aufgabe: { typ, q (erste Zeile Auftrag), sol (Zeilen), e (Ergebnisse für antworten.js), graph (Bild am Ende der Lösung) }
   Ergebnisse in e: Zahl v zusammen mit ihrer Schreibweise in TeX, also [v, 'tex'], damit der Test beides kennt. Bilder: shared/graph.js.
   Eine 1 am Ende heißt Zusatz: nur im Leistungskurs. Diese Typen stehen unter „Weitere Aufgaben“ und kommen in „Gemischt“ nicht vor.
   Neue Typen immer HINTEN an die Liste types anhängen: Ihre Stelle steckt in der Blattnummer. */
var MT=(function(){
'use strict';
const MTR=typeof MTP!=='undefined'?MTP:require('../../shared/polynom.js');
const blocks=['Gemischt','e und ln','Gleichungen lösen','Ableiten','Funktionen untersuchen','Wachstum und Zerfall','Begrenztes Wachstum'];
const AB=20;
const types=[
  [1,'A01','Steigung der e-Funktion',['Was ist das Besondere an der Ableitung von $e^x$?','Wie sieht eine Funktion aus, die mit ihrer Ableitung übereinstimmt?','Die Funktion hat die Form $a\\cdot e^x$, außer es ist nach einer linearen Funktion gefragt.'],'Die Steigung stimmt bei $e^x$ überall mit dem y-Wert überein, nicht mit dem x-Wert.'],
  [1,'A03','Terme mit e und ln vereinfachen',['Der natürliche Logarithmus fragt nach dem Exponenten zur Basis $e$.','Bringe die Zahl vor dem Logarithmus zuerst an eine andere Stelle.','Im Exponenten steht eine Differenz. Welches Potenzgesetz passt dazu?'],'$e^{2\\cdot \\ln(3)}$ ist nicht $2\\cdot 3$. Die $2$ gehört in den Exponenten.'],
  [1,'A04','Definitionsbereich bei ln',['Wovon gibt es keinen Logarithmus?','Vor $x$ steht vielleicht ein Minus. Bringe $x$ auf die Seite, auf der es positiv wird.','Der Term im Logarithmus gehört zu einer Parabel. Ist sie nach oben oder nach unten geöffnet?'],'Auch $\\ln(0)$ gibt es nicht. Die Grenze selbst gehört deshalb nicht dazu.'],
  [1,'A05','Logarithmen zusammenfassen',['Aus einer Summe von Logarithmen wird ein Produkt. Was wird aus einer Differenz?','Was machst du zuerst mit den Zahlen vor den Logarithmen?','Kannst du den Term im Logarithmus als Produkt schreiben oder die Wurzel ziehen?'],'$\\ln(6)-\\ln(2)$ ist nicht $\\ln(6-2)$.'],
  [2,'B01','Gleichungen mit ln lösen',['Wie bekommst du die e-Funktion allein auf eine Seite?','Welche Werte kann $e^{\\ldots}$ überhaupt annehmen?','Rechne mit $a$ wie mit einer Zahl. Wann ist die rechte Seite positiv?'],'Den Logarithmus wendest du erst an, wenn vor $e$ keine Zahl mehr steht.'],
  [2,'B02','Exponenten vergleichen',['Links und rechts steht die gleiche Basis. Was folgt daraus?','Welche Art von Gleichung entsteht aus den Exponenten?','Fasse die linke Seite zuerst zu einer einzigen Potenz zusammen.'],'Die Exponenten darfst du nur vergleichen, wenn auf jeder Seite genau eine Potenz steht.'],
  [2,'B03','Gleichungen durch Ausklammern lösen',['Welcher Faktor steckt in jedem Summanden?','Schreibe die höhere Potenz als Produkt, zum Beispiel $e^{3x}=e^{2x}\\cdot e^x$.','Bringe alles auf eine Seite, bevor du ausklammerst.'],'Teile nie durch $x$. Es könnte $x=0$ sein, und durch $0$ darfst du nicht teilen. Die Lösung $x=0$ ginge verloren.'],
  [2,'B04','Gleichungen durch Substitution lösen',['Es gilt $e^{2x}=(e^x)^2$. Welche Art von Gleichung entsteht?','Du findest zwei Werte für $u$. Kann $e^x$ beide annehmen?','Multiplizierst du $e^{-x}$ mit $e^x$, kommt $1$ heraus.'],'Mit $u$ bist du noch nicht fertig. Gesucht ist $x$.'],
  [2,'B08','Das passende Verfahren wählen',['Zähle, wie viele verschiedene Potenzen von $e$ vorkommen.','Sieh nach, ob ein Faktor in jedem Summanden steckt oder ob $e^{2x}$, $e^x$ und eine Zahl vorkommen.','Sortiere zuerst: Gleiche Potenzen von $e$ gehören zusammen.'],'Eine Summe darfst du nicht Glied für Glied logarithmieren.'],
  [3,'C01','Summen mit e-Funktion ableiten',['Jeder Summand wird für sich abgeleitet.','Kommt im Exponenten von $e$ überhaupt ein $x$ vor?','Leite die Funktion ab und lege beide Terme nebeneinander.'],'$e^x$ ist keine Potenz von $x$. Der Exponent wandert beim Ableiten nicht nach vorn.'],
  [3,'C02','e-Funktionen mit der Kettenregel ableiten',['Was steht im Exponenten, und wie lautet davon die Ableitung?','Achte auf das Vorzeichen vor $x$ im Exponenten.','Hier stecken zwei verschiedene Exponenten oder eine unbekannte Zahl im Term. Geh der Reihe nach vor.'],'Der Exponent selbst ändert sich beim Ableiten nicht.'],
  [3,'C03','Quadratische Exponenten ableiten (Leistungskurs)',['Der Exponent ist hier eine quadratische Funktion. Wie leitest du sie ab?','Leite zuerst die Klammer mit dem Quadrat allein ab.','Multipliziere den Exponenten aus, bevor du ihn ableitest.'],'Die innere Ableitung enthält hier selbst ein $x$. Sie ist keine feste Zahl.',1],
  [3,'C04','Produkte mit e ableiten',['Aus welchen beiden Faktoren besteht $f(x)$?','Für den zweiten Faktor brauchst du zusätzlich die Kettenregel.','Statt durch $e^x$ zu teilen, kannst du mit $e^{-x}$ multiplizieren.'],'Leite nicht beide Faktoren gleichzeitig ab. $u\'(x)\\cdot v\'(x)$ ist nicht die Ableitung.'],
  [3,'C05','Höhere Ableitungen',['Die zweite Ableitung ist die Ableitung der ersten.','Nach dem ersten Ableiten steht wieder ein Produkt da.','Vergleiche nur die Klammern der ersten drei Ableitungen.'],'Fasse nach jedem Ableiten zusammen, sonst werden die Terme immer länger.'],
  [3,'C07','ln ableiten (Leistungskurs)',['Welche Ableitung hat $\\ln(x)$?','Welche Zahlen darfst du für $x$ einsetzen? Achte auf den Term im Logarithmus.','Entscheide zuerst: Ist es ein Produkt oder eine Verkettung?'],'$\\frac{1}{x}$ allein reicht nicht, wenn im Logarithmus mehr als $x$ steht.',1],
  [4,'D01','Nullstellen bei e-Funktionen',['Welcher Faktor kann null werden und welcher nie?','Gibt es ein Produkt, oder musst du nach $e^x$ auflösen?','Ein Faktor steht im Quadrat. Kann er negativ werden?'],'$e^x=0$ hat keine Lösung, auch nicht $x=0$. Es ist $e^0=1$.'],
  [4,'D02','Verhalten für große und kleine x',['Setze in Gedanken $x=100$ und $x=-100$ in den Exponenten ein.','Was wächst schneller: die Potenz von $x$ oder die e-Funktion?','Eine Asymptote darf der Graph schneiden. Welche Gleichung gehört dazu?'],'Der Grenzwert gehört immer nur zu einer Richtung. Die andere Seite kann sich ganz anders verhalten.'],
  [4,'D03','Extrempunkte und Monotonie',['An einer Extremstelle ist die Steigung null. Welcher Faktor von $f\'(x)$ kann das leisten?','Du brauchst die Produktregel zweimal.','Nicht jede Nullstelle von $f\'$ gehört zu einem Extrempunkt.'],'Setze die Extremstelle für den y-Wert in $f(x)$ ein, nicht in eine Ableitung.'],
  [4,'D05','Wendepunkte',['Bei welcher Ableitung suchst du die Nullstellen?','Nach jeder Ableitung kannst du $e^{\\ldots}$ ausklammern. Was bleibt in der Klammer?','Prüfe jede gefundene Stelle einzeln. Vielleicht fällt eine weg.'],'Ein Wendepunkt braucht auch einen y-Wert. Die Stelle allein genügt nicht.'],
  [4,'D07','Graphen skizzieren',['Welcher Zahl nähert sich $f(x)$, wenn $x$ immer größer wird?','Zwischen Nullstelle und Asymptote muss der Graph einmal umkehren.','Eine doppelte Nullstelle ist zugleich ein Extrempunkt.'],'Zeichne den Graphen auf der flachen Seite nicht bis auf die Asymptote.'],
  [5,'E01','Änderungsrate berechnen und deuten',['Was gibt die Ableitung einer Bestandsfunktion an?','Der Exponent wird beim Einsetzen zu einer einfachen Zahl.','Bleibt die Änderungsrate während der ersten Zeiteinheit gleich?'],'$B(t)$ ist die Menge, $B\'(t)$ ist ihre Änderung pro Zeiteinheit. Beide haben verschiedene Einheiten.'],
  [5,'E02','Rate proportional zum Bestand',['Welche Funktion ist bis auf einen Faktor ihre eigene Ableitung?','Teile die Rate durch den Bestand zum selben Zeitpunkt.','Die Messwerte gehören nicht zum Zeitpunkt $0$. Welche Zahl findest du trotzdem sofort?'],'Bei Abnahme ist $k$ negativ.'],
  [5,'E03','k aus Messwerten bestimmen',['Was ist nach dieser Zeit aus dem Anfangswert geworden?','Setze beide Messwerte ein. Der Anfangswert steht schon im Term.','Eine Rate gilt für einen Augenblick, die andere für den ganzen Zeitraum.'],'Aus der Verdopplung folgt nicht $k=2$. Der Wachstumsfaktor steht im Logarithmus.'],
  [5,'E05','Wann ist die Änderung am stärksten?',['Welche Größe soll möglichst klein oder null werden: $B$, $B\'$ oder $B\'\'$?','Gesucht ist ein Tiefpunkt von $B\'$, nicht von $B$.','Der Zeitraum ist begrenzt. Liegt die gefundene Stelle überhaupt darin?'],'Am größten Wert ist die Änderungsrate null. Dort ist der Rückgang nicht am stärksten.'],
  [6,'F01','Start, Grenze und Verlauf ablesen',['Was wird aus $e^{\\ldots}$, wenn sehr viel Zeit vergeht?','Welcher Teil des Terms beschreibt den Abstand zur Grenze?','Bei welchem $t$ wird der Exponent null?'],'Der Startwert ist nicht die Zahl vor $e$. Beide Summanden zählen.'],
  [6,'F02','Begrenztes Wachstum aufstellen',['Wie weit ist der Startwert von der Grenze entfernt?','Die Änderungsrate hängt vom Abstand zur Grenze ab. Wo steht im Text die Zahl $k$?','Die Rate am Anfang ist $k$ mal der Abstand am Anfang.'],'Liegt der Startwert über der Grenze, steht vor der e-Funktion ein Plus.'],
  [6,'F03','k beim begrenzten Wachstum',['Rechne nicht mit den Werten selbst, sondern mit ihrem Abstand zur Grenze.','Wie verändert sich der Abstand zwischen den beiden Messungen?','Kann ein Wert, der sich der Grenze nähert, auf der anderen Seite landen?'],'Ziehe zuerst die Grenze ab. Vorher darfst du den Logarithmus nicht anwenden.'],
  [6,'F04','Wann ist ein Wert erreicht?',['Gegeben ist ein Wert von $B$. Was ist gesucht?','„Höchstens“ führt zu einem Zeitpunkt, ab dem es immer stimmt.','Welche Werte liegen zwischen Start und Grenze?'],'Die Grenze selbst wird nie erreicht.'],
].map(([block,id,name,tip,trap,zusatz],i)=>({block,id,name,tip,trap,choice:AB+i,kern:!zusatz}));
const {S,STR,komma,summe,an,abl,kl,em:breit,nz,kette:kette0,iv,inIv,und,pq,loese}=MTR.hilfen(60);
const BAU={};
/* Breite: Bei einem Bruch zählt nur der längere Teil */
const em=t=>breit(t.replace(/\{,\}/g,',').replace(/\\frac\{([^{}]*)\}\{([^{}]*)\}/g,(_,a,b)=>breit(a)>breit(b)?a:b)), passt=z=>[...z.matchAll(/\$([^$]+)\$/g)].every(([,f])=>em(f)<=(f.includes('\\quad |')?17.7:19));
/* ---- Schreibhilfen. Ein Term P·e^(mx+n) besteht aus P = [Zahl, vor x, vor x²], m und n ---- */
const kette=(l,...z)=>kette0(l,...z.map(String));
const lin=(m,n=0,v='x')=>summe([[m,(Math.abs(m)===1?'':komma(Math.abs(m)))+v],[n,komma(Math.abs(n))]].filter(([c])=>c))||'0';
const hochE=t=>'e^'+(t.length===1?t:'{'+t+'}');
const ex=(m,n=0,v='x')=>hochE(lin(m,n,v)), E=k=>k===0?'1':k===1?'e':hochE(komma(k));       // e^(mx+n) und e^k mit fester Zahl k
const ce=(c,s)=>s==='1'?komma(c):c===1?s:c===-1?'-'+s:komma(c)+s;                        // Zahl mal e^…
const pl=c=>(c<0?'-':'+')+komma(Math.abs(c)), mal=v=>STR+'{:}\\,'+kl(v);
const poly=(P,v='x')=>summe(P.map((c,i)=>[c,i]).reverse().filter(([c])=>c).map(([c,i])=>[c,(i&&Math.abs(c)===1?'':komma(Math.abs(c)))+(i?v+(i>1?'^'+i:''):'')]))||'0';
const viele=P=>P.filter(c=>c).length>1, inKl=(P,v)=>viele(P)||poly(P,v)[0]==='-'?'('+poly(P,v)+')':poly(P,v);
const kurzP=P=>{P=P.slice();while(P.length>1&&!P.at(-1))P.pop();return P};
const pe=(P,m,n=0,v='x')=>(P=kurzP(P)).length===1?ce(P[0],ex(m,n,v)):(viele(P)?'('+poly(P,v)+')':poly(P,v))+'\\cdot '+ex(m,n,v);
const setz=(P,x)=>summe(P.map((c,i)=>[c,i]).reverse().filter(([c])=>c).map(([c,i],j)=>[c,i===1&&c===1&&!j?komma(x):i?(Math.abs(c)===1?'':komma(Math.abs(c))+'\\cdot ')+kl(x)+(i>1?'^'+i:''):komma(Math.abs(c))]));
const gl=(l,r,op='')=>S(l+'='+r+(op&&STR+op)), LN='\\ln', ln=a=>'\\ln('+(typeof a==='number'?komma(a):a)+')', br=(a,b)=>'\\frac{'+a+'}{'+b+'}';
const x1=(L,n='x')=>L.length>1?L.map((t,i)=>n+'_'+(i+1)+'='+t):[n+'='+L[0]];
const eMal=(P,m)=>{const Q=abl(P);return kurzP(P.map((c,i)=>m*c+(Q[i]||0)))};             // Klammer der Ableitung von P·e^(mx)
/* Ableitung mit der Produktregel: eingesetzt, dann zusammengefasst */
function produkt(n,P,m,v='x'){
  const U=kurzP(abl(P)),e=ex(m,0,v),b=Math.abs(m)===1&&(m===1||viele(P)||P.at(-1)>0)?(m>0?'+':'-')+inKl(P,v)+'\\cdot '+e:'+'+inKl(P,v)+'\\cdot '+(m<0?'('+ce(m,e)+')':ce(m,e));
  const lang=pe(U,m,0,v)+b, kurz='('+poly(U,v)+(m>0?'+':'-')+(Math.abs(m)===1?'':komma(Math.abs(m))+'\\cdot ')+inKl(P,v)+')\\cdot '+e;   // zu breit: e^… gleich ausklammern
  return kette(n+'('+v+')',em(n+'('+v+')='+lang)>19?kurz:lang,pe(eMal(P,m),m,0,v));
}
const uv=(P,m,v='x')=>[S('u('+v+')='+poly(P,v)+",\\quad u'("+v+')='+poly(kurzP(abl(P)),v)),S('v('+v+')='+ex(m,0,v)+",\\quad v'("+v+')='+ce(m,ex(m,0,v)))];
const PRODUKT="Produktregel: $f'(x)=u'(x)\\cdot v(x)+u(x)\\cdot v'(x)$", KETTE="Kettenregel: innere Ableitung mal äußere Ableitung";
/* P·e^(mx) an der Stelle x ausrechnen. mit = Vergleich mit 0, danach = Folgerung */
function stelle(n,P,m,x,danach='',mit=''){
  const v=an(P,x),r=(v?ce(v,E(m*x)):'0')+mit,l=n+'('+komma(x)+')=';
  if(x===0)return [S(l+r)+danach];
  let t=l+(P.length===1?ce(P[0],E(m*x)):(viele(P)?'('+setz(P,x)+')':setz(P,x))+'\\cdot '+E(m*x));
  if(em(t)>19)t=l+'('+summe(P.map((c,j)=>c*x**j).reverse().filter(c=>c).map(c=>[c,komma(Math.abs(c))]))+')\\cdot '+E(m*x);   // zu breit: Produkte gleich ausrechnen
  if(P.length===1)return [S(t+mit)+danach];
  return em(t+'='+r)<=19?[S(t+'='+r)+danach]:[S(t),S('='+r)+danach];
}
const wert=(P,m,x)=>an(P,x)*Math.exp(m*x), punkt=(n,P,m,x)=>S(n+'('+komma(x)+'|'+(an(P,x)?ce(an(P,x),E(m*x)):'0')+')');
const NIE=(m=1,n=0,v='x')=>`Es gilt ${S(ex(m,n,v)+'>0')} für jedes $${v}$.`;
const EF=(P,m)=>x=>an(P,x)*Math.exp(m*x), rund=v=>komma(Math.round(v*100)/100), etwa=v=>'\\approx '+rund(v);
const LK='Für den Leistungskurs: ', FN=(auftrag,t)=>auftrag+'\n'+S('f(x)='+t);
const ab=(n,t)=>S(n+'(x)='+t);

/* ==== 1 · e und ln ==== */
BAU.A01=(R,d,i)=>{
  if(!d){
    if(i%2){const c=nz(R,9),t=c===1?'x+1':poly([c,c]);if(c===1)return null;
      return {q:FN('Bestimme die Gleichung der Tangente an den Graphen von $f$ an der Stelle $x=0$.',ce(c,'e^x')),sol:['Idee: $t(x)=mx+n$',"Der Faktor bleibt beim Ableiten stehen, und $e^x$ bleibt $e^x$.",ab("f'",ce(c,'e^x')),...kette("m=f'(0)",ce(c,'e^0'),c),...kette('n=f(0)',ce(c,'e^0'),c),S('t(x)='+t)],e:{t:[c,c]},
        graph:{xs:[-3,2],eng:1,gr:[{f:x=>c*Math.exp(x),from:-3,to:2,name:'f'},{f:x=>c*x+c,from:-3,to:2,name:'t',col:1}],p:[[0,c]],text:'Die Tangente berührt den Graphen auf der y-Achse. Ihre Steigung ist so groß wie der y-Wert.'}}}
    const L=R.int(0,1),k=L?R.int(2,12):nz(R,6),x=L?ln(k):komma(k),y=L?String(k):E(k),X=L?Math.log(k):k;
    return {q:FN(`Berechne den y-Wert und die Steigung des Graphen von $f$ an der Stelle $x=${x}$.`,'e^x'),sol:['Die Ableitung von $e^x$ ist wieder $e^x$.',ab("f'",'e^x'),...kette('f('+x+')',hochE(x),y),...kette("f'("+x+')',hochE(x),y),'Der y-Wert und die Steigung sind gleich. Das gilt bei $e^x$ an jeder Stelle.'],e:{y:[Math.exp(X),y]}};
  }
  const a=nz(R,9),n=R.int(2,6),G="Gleich ihrer Ableitung sind nur Funktionen der Form $f(x)=a\\cdot e^x$.";
  if(d===1)return {q:`Für eine Funktion $f$ gilt $f'(x)=f(x)$ für jedes $x$. Außerdem ist $f(0)=${a}$. Gib die Funktionsgleichung an und berechne die Steigung an der Stelle $x=${ln(n)}$.`,
    sol:[G,'Setze $x=0$ ein. Es gilt $e^0=1$.',S('f(0)=a\\cdot e^0=a'),`Aus $f(0)=${a}$ folgt $a=${a}$.`,ab('f',ce(a,'e^x')),ab("f'",ce(a,'e^x')),...kette("f'("+ln(n)+')',ce(a,hochE(ln(n))),a+'\\cdot '+n,a*n)],e:{a,m:a*n},graph:{xs:[-3,2],eng:1,gr:[{f:x=>a*Math.exp(x),from:-3,to:2,name:'f'}],p:[[0,a]],text:'Der Graph schneidet die y-Achse bei '+S(a)+'. Dort ist auch die Steigung '+S(a)+'.'}};
  if(i%3===2){
    const p=nz(R,4),m=nz(R,5),b=m*(1-p),q=p+1,y=m*q+b;
    return {q:`Ella behauptet: „Sind bei einer Funktion der y-Wert und die Steigung an der Stelle $x=${p}$ gleich, dann gilt $f'(x)=f(x)$ für jedes $x$.“ Widerlege das mit einer linearen Funktion, die die Steigung $${m}$ hat.`,
      sol:['Ansatz: '+S('f(x)='+lin(m)+'+n'),`Der y-Wert bei $x=${p}$ soll auch $${m}$ sein.`,S(m+'='+m+'\\cdot '+kl(p)+'+n'+STR+pl(-m*p)),S('n='+b),ab('f',poly([b,m])),`Bei $x=${p}$ sind y-Wert und Steigung beide $${m}$. Prüfe eine andere Stelle:`,...kette('f('+q+')',setz([b,m],q),y),`Die Steigung ist dort immer noch $${m}$. Es gilt also nicht $f'(x)=f(x)$ für jedes $x$.`,'Die Behauptung ist falsch.'],e:{},
      graph:{xs:[Math.min(p,0)-1,Math.max(p,0)+2],eng:1,gr:[{f:x=>m*x+b,name:'f'}],p:[[p,m]],text:'Nur im markierten Punkt stimmen y-Wert und Steigung überein.'}};
  }
  return {q:`Für eine Funktion $f$ gilt $f'(x)=f(x)$ für jedes $x$. Ihr Graph geht durch den Punkt ${S('P('+ln(n)+'|'+a*n+')')}. Bestimme die Funktionsgleichung.`,
    sol:[G,'Setze die Koordinaten von $P$ ein.',S(a*n+'=a\\cdot '+hochE(ln(n))),`Es gilt ${S(hochE(ln(n))+'='+n)}.`,S(a*n+'=a\\cdot '+n+mal(n)),S('a='+a),ab('f',ce(a,'e^x'))],e:{a},graph:{xs:[-3,2],eng:1,gr:[{f:x=>a*Math.exp(x),from:-3,to:2,name:'f'}],p:[[Math.log(n),a*n,'P']],text:'Der Graph geht durch '+S('P')+' und schneidet die y-Achse bei '+S(a)+'.'}};
};
const ZWEI='Vereinfache beide Terme so weit wie möglich.';
BAU.A03=(R,d,i)=>{
  if(!d){const k=nz(R,9),a=R.int(2,20);
    return {q:ZWEI+'\n'+S(ln(E(k)==='e'?'e':E(k)))+' und '+S(hochE(ln(a))),sol:['$\\ln$ und die e-Funktion heben sich gegenseitig auf.',S(ln(E(k))+'='+k),S(hochE(ln(a))+'='+a)],e:{a:[k,''+k],b:[a,''+a]}}}
  const n=R.int(2,3),b=R.int(2,n===2?9:4),k=R.int(2,9),w=2*R.int(1,4)+1;
  if(d===1){
    const p=i%2?n:-1,A=p>0?[hochE(p+'\\cdot '+ln(b)),hochE(ln(b+'^'+p)),b+'^'+p,b**p]:[hochE('-'+ln(k)),hochE(ln(k+'^{-1}')),k+'^{-1}',br(1,k)];
    const B=R.int(0,1)?[ln(br(1,E(k))),ln(E(-k)),-k]:[ln('\\sqrt{'+E(w)+'}'),ln(hochE(br(w,2))),br(w,2)];
    return {q:ZWEI+'\n'+S(A[0])+' und '+S(B[0]),sol:['Schreibe den Faktor vor dem Logarithmus als Exponenten.',...kette(...A),B[2]===-k?'Schreibe den Bruch als Potenz von $e$.':'Schreibe die Wurzel als Potenz von $e$.',...kette(...B)],e:{a:p>0?[b**p,''+b**p]:[1/k,br(1,k)],b:B[2]===-k?[-k,''+-k]:[w/2,B[2]]}};
  }
  const c=R.int(2,12),x=i%2,o=x?'x':b,g=(p,q)=>{let a=p,z=q;while(z)[a,z]=[z,a%z];return a},Z=b**n,t=g(Z,c),r=x?br('x^'+n,c):c/t===1?''+Z/t:br(Z/t,c/t);
  if(!x&&c===b)return null;
  return {q:'Vereinfache beide Terme so weit wie möglich.'+(x?' Dabei ist $x>0$.':'')+'\n'+S(hochE(n+'\\cdot '+ln(o)+'-'+ln(c)))+' und '+S(ln(E(k)+'\\cdot \\sqrt{e}')),
    sol:['Die Differenz im Exponenten wird zu einem Bruch.',...kette(hochE(n+'\\cdot '+ln(o)+'-'+ln(c)),br(hochE(n+'\\cdot '+ln(o)),hochE(ln(c))),br(o+'^'+n,c),r),'Schreibe die Wurzel als Potenz und addiere die Exponenten.',...kette(ln(E(k)+'\\cdot \\sqrt{e}'),ln(E(k)+'\\cdot '+hochE(br(1,2))),ln(hochE(br(2*k+1,2))),br(2*k+1,2))],
    e:{a:x?[v=>v**n/c,'x^'+n+'/'+c]:[Z/c,r],b:[k+.5,br(2*k+1,2)]}};
};
const DEF='Bestimme den größtmöglichen Definitionsbereich von $f$.', POS='Im Logarithmus muss eine positive Zahl stehen.', GR=(l,r,op='',z='>')=>S(l+z+r+(op&&STR+op));
BAU.A04=(R,d,i)=>{
  if(!d){const m=R.int(1,5),x=nz(R,7),n=-m*x;return {q:FN(DEF,ln(lin(m,n))),sol:[POS,GR(lin(m,n),0,pl(-n)),...(m>1?[GR(lin(m),-n,'{:}\\,'+m)]:[]),GR('x',x),`Der Definitionsbereich ist ${inIv(x,Infinity,'(',')')}.`],e:{iv:[x,Infinity]}}}
  if(d===1){
    if(i%2){const a=nz(R,6),b=R.int(1,8);if(-a>=b)return null;const g='x'+pl(a),h=b+'-x';
      return {q:FN(DEF,ln(g)+'+'+ln(h)),sol:['In beiden Logarithmen muss eine positive Zahl stehen.','Erster Logarithmus:',GR(g,0,pl(-a)),GR('x',-a),'Zweiter Logarithmus:',GR(h,0,'+x'),GR(b,'x'),'Beides muss gleichzeitig gelten.',`Der Definitionsbereich ist ${inIv(-a,b,'(',')')}.`],e:{iv:[-a,b]}}}
    const m=R.int(2,5),x=nz(R,6),n=m*x;return {q:FN(DEF,ln(n+'-'+m+'x')),sol:[POS,GR(n+'-'+m+'x',0,'+'+m+'x'),GR(n,m+'x','{:}\\,'+m),GR(x,'x'),`Der Definitionsbereich ist ${inIv(-Infinity,x,'(',')')}.`],e:{iv:[-Infinity,x]}};
  }
  const p=R.int(-6,4),q=p+2*R.int(1,4),P=[-p*q,p+q,-1];if(!P[0])return null;
  return {q:FN(DEF,ln(poly(P))),sol:[POS,'Berechne die Nullstellen des Terms im Logarithmus.',...loese(P).z,`Die Parabel ist nach unten geöffnet. Zwischen den Nullstellen liegt sie über der x-Achse.`,`Der Definitionsbereich ist ${inIv(p,q,'(',')')}.`],e:{iv:[p,q]},
    graph:{xs:[p-1,q+1],eng:1,gr:[{f:x=>an(P,x)}],p:[[p,0],[q,0]],text:'Das Bild zeigt den Term im Logarithmus. Nur zwischen den Nullstellen ist er positiv.'}};
};
const EINER='Fasse zu einem einzigen Logarithmus zusammen.', MINUS='Aus einer Differenz wird ein Quotient.', PLUS='Aus einer Summe wird ein Produkt.', VOR='Schreibe die Faktoren vor den Logarithmen als Exponenten.';
BAU.A05=(R,d,i)=>{
  const a=R.int(2,9),b=R.int(2,9),c=R.int(2,9);
  if(!d){const M=i%2,q=M?ln(a*b)+'-'+ln(b):ln(a)+'+'+ln(b),v=M?a:a*b;return {q:EINER+'\n'+S(q),sol:[M?MINUS:PLUS,...kette(q,ln(M?br(a*b,b):a+'\\cdot '+b),ln(v))],e:{v}}}
  if(d===1){
    if(i%2){const n=R.int(2,3),s=R.int(0,1);return {q:EINER+' Dabei ist $x>0$.\n'+S(n+'\\cdot '+ln('x')+(s?'+':'-')+ln(b)),sol:[VOR,S(n+'\\cdot '+ln('x')+'='+ln('x^'+n)),s?PLUS:MINUS,...kette(ln('x^'+n)+(s?'+':'-')+ln(b),ln(s?b+'x^'+n:br('x^'+n,b)))],e:{f:x=>s?b*x**n:x**n/b,t:s?b+'*x^'+n:'x^'+n+'/'+b}}}
    const v=a*a*b/c;if(v%1||v===1||b===c)return null;const q='2\\cdot '+ln(a)+'+'+ln(b)+'-'+ln(c);
    return {q:EINER+'\n'+S(q),sol:[VOR,S('2\\cdot '+ln(a)+'='+ln(a+'^2')+'='+ln(a*a)),PLUS+' '+MINUS,...kette(ln(a*a)+'+'+ln(b)+'-'+ln(c),ln(br(a*a+'\\cdot '+b,c)),ln(v))],e:{v}};
  }
  if(i%2){const s=R.sign(),k=R.int(2,5),t=ln('x^2-'+a*a);
    return {q:EINER+` Dabei ist $x>${a}$.\n`+S((k>3?'':ln(k)+'+')+t+'-'+ln('x'+pl(s*a))),sol:['Nutze die dritte binomische Formel.',S('x^2-'+a*a+'=(x+'+a+')\\cdot (x-'+a+')'),MINUS,S(t+'-'+ln('x'+pl(s*a))),...kette('',ln(br('(x+'+a+')\\cdot (x-'+a+')','x'+pl(s*a))),ln('x'+pl(-s*a))),...(k>3?[]:[PLUS,...kette(ln(k)+'+'+ln('x'+pl(-s*a)),ln(poly([-s*a*k,k])))])],e:k>3?{f:x=>x-s*a,t:poly([-s*a,1])}:{f:x=>k*(x-s*a),t:poly([-s*a*k,k])}}}
  const v=a*b/c;if(v%1||v===1||b===c||a===c)return null;const q=br(1,2)+'\\cdot '+ln(a*a)+'+'+ln(b)+'-'+ln(c);
  return {q:EINER+'\n'+S(q),sol:['Der Faktor $\\frac{1}{2}$ wird zu einer Wurzel.',...kette(br(1,2)+'\\cdot '+ln(a*a),ln('\\sqrt{'+a*a+'}'),ln(a)),PLUS+' '+MINUS,...kette(ln(a)+'+'+ln(b)+'-'+ln(c),ln(br(a+'\\cdot '+b,c)),ln(v))],e:{v}};
};

/* ==== 2 · Gleichungen. e.x = Lösungen als [Wert, TeX], v = Verfahren ==== */
const LOES='Löse die Gleichung.', KEINE='Die Gleichung hat keine Lösung.', PRIM=[2,3,5,6,7,10,11,13,15];
const lnGl=(m,c)=>[gl(ex(m),c,LN),...(m===1?[]:[gl(lin(m),ln(c),'{:}\\,'+kl(m))])];
const lnX=(m,c)=>c===1?[0,'0']:[Math.log(c)/m,m===1?ln(c):m===-1?'-'+ln(c):m<0?'-'+br(ln(c),-m):br(ln(c),m)];
const lnZeilen=(m,c)=>[...lnGl(m,c),S('x='+lnX(m,c)[1])];
const minusTerm=(P,n)=>P[n]<0?'+'+poly(P.map((c,i)=>i===n?-c:0)):'-'+poly(P.map((c,i)=>i===n?c:0));      // Umformung, die ein Glied wegbringt
const f0=t=>S(t+'=0'), mitU=z=>z.map(s=>s.replace(/x/g,'u'));
/* quadratische Gleichung x² + bx + c = 0, auch ohne Lösung */
const quad=(b,c)=>{const w=b*b/4-c;if(w>=0)return pq(b,c);const h=-b/2;return {z:[S('p='+b+',\\quad q='+c),S('x_{1;2}=-\\frac{p}{2}\\pm\\sqrt{\\left(\\frac{p}{2}\\right)^2-q}'),S('x_{1;2}='+h+'\\pm\\sqrt{'+kl(-h||0)+'^2-'+kl(c)+'}'),S('='+h+'\\pm\\sqrt{'+w+'}'),'Aus einer negativen Zahl kannst du keine Wurzel ziehen.'],x:[]}};
BAU.B01=(R,d,i)=>{
  if(!d){const a=R.int(1,6),m=R.pick([1,2,3,4,5,-1,-2]),c=R.pick(PRIM),L=lnX(m,c);if(a*c>60||a===1&&m===1)return null;
    return {q:LOES+'\n'+S(ce(a,ex(m))+'='+a*c),sol:[...(a>1?[gl(ce(a,ex(m)),a*c,'{:}\\,'+a)]:[]),...lnZeilen(m,c)],e:{x:[L],v:0}}}
  if(d===1){
    const a=R.int(2,5),m=R.int(2,5),n=nz(R,5),c=i%4===3?-R.int(1,4):R.pick([2,3,5,6,7]),k=R.int(1,12),s=R.sign(),r=k+s*a*c,t=ex(-m,n).replace(/e\^\{.*/,hochE(n+'-'+m+'x'));
    if(n<0||r===0||Math.abs(r)>40)return null;
    return {q:LOES+'\n'+S(k+(s<0?'-':'+')+a+t+'='+r),sol:[gl(k+(s<0?'-':'+')+a+t,r,'-'+k),gl(ce(s*a,t),s*a*c,'{:}\\,'+kl(s*a)),...(c<0?[S(t+'='+c),`Es gilt ${S(t+'>0')} für jedes $x$.`,KEINE]:[gl(t,c,LN),gl(n+'-'+m+'x',ln(c),'+'+m+'x'),gl(n,ln(c)+'+'+m+'x','-'+ln(c)),gl(n+'-'+ln(c),m+'x','{:}\\,'+m),S('x='+br(n+'-'+ln(c),m))])],e:{x:c<0?[]:[[(n-Math.log(c))/m,br(n+'-'+ln(c),m)]],v:0}};
  }
  const c=R.int(1,4),m=R.pick([1,2,3,-1,-2]),b=nz(R,8),s=i%2,F=ce(c,ex(m)),Q=c===1?(s?b+'-a':'a'+pl(-b)):br(s?b+'-a':'a'+pl(-b),c),lx=m===1?ln(Q):m===-1?'-'+ln(Q):m<0?'-'+br(1,-m)+'\\cdot '+ln(Q):br(1,m)+'\\cdot '+ln(Q);
  return {q:LK+'Für welche Zahlen $a$ hat die Gleichung eine Lösung? Gib die Lösung an.\n'+S(s?F+'+a='+b:F+pl(b)+'=a'),
    sol:[s?gl(F+'+a',b,'-a'):gl(F+pl(b),'a',pl(-b)),...(c>1?[gl(F,s?b+'-a':'a'+pl(-b),'{:}\\,'+c)]:[]),S(ex(m)+'='+Q),NIE(m)+' Also muss auch die rechte Seite positiv sein.',...(s?[GR(b+'-a',0,'+a'),GR(b,'a')]:[GR('a'+pl(-b),0,pl(b)),GR('a',b)]),`Für ${S('a\\in '+(s?iv(-Infinity,b,'(',')'):iv(b,Infinity,'(',')')))} gibt es genau eine Lösung:`,S('x='+lx),'Für alle anderen Zahlen $a$ gibt es keine Lösung.'],
    e:{iv:s?[-Infinity,b]:[b,Infinity],m,x:[],v:0}};
};
const BASIS='Links und rechts steht die Basis $e$. Also müssen die Exponenten gleich sein.';
BAU.B02=(R,d,i)=>{
  if(!d){const n=R.int(1,3),k=R.int(1,4),m=n+k,x=nz(R,5),a=nz(R,6)*(i%3?1:0),b=a+k*x;if(Math.abs(b)>15)return null;
    return {q:LOES+'\n'+S(ex(m,a)+'='+ex(n,b)),sol:[BASIS,gl(lin(m,a),lin(n,b),'-'+lin(n)),gl(lin(k,a),b,a?pl(-a):k>1?'{:}\\,'+k:''),...(a&&k>1?[gl(lin(k),b-a,'{:}\\,'+k)]:[]),S('x='+x)].filter((z,j,l)=>z!==l[j+1]),e:{x:[[x,''+x]],v:3}}}
  const p=R.int(-5,4),q=p+2*R.int(i%5===4?0:1,4);
  if(d===1){const b=nz(R,6),s=p+q,r=p*q,m=s+b,n=-r;if(!m||!n||!s)return null;const P=[0,b,1];             // x² + bx = mx + n
    return {q:LOES+'\n'+S(hochE(poly(P))+'='+ex(m,n)),sol:[BASIS,gl(poly(P),lin(m,n),(m<0?'+':'-')+lin(Math.abs(m))),gl(poly([0,-s,1]),n,pl(-n)),f0(poly([r,-s,1])),...quad(-s,r).z],e:{x:(p===q?[p]:[p,q]).map(v=>[v,''+v]),v:3}}}
  const leer=i%3===2,b=2*nz(R,3),c=leer?-(b*b/4+R.pick([1,2,3,4,5])):null,s=p+q,B=leer?b:-s,C=leer?c:-p*q;if(!B||!C)return null;     // e^(x²) · e^(Bx) = e^C
  const T=i%2?br('e^{x^2}',ex(-B)):'e^{x^2}\\cdot '+ex(B),r=quad(B,-C);
  return {q:LOES+'\n'+S(T+'='+E(C)),sol:[i%2?'Beim Teilen von Potenzen werden die Exponenten subtrahiert.':'Beim Multiplizieren von Potenzen werden die Exponenten addiert.',S(hochE(poly([0,B,1]))+'='+E(C)),BASIS,gl(poly([0,B,1]),C,pl(-C)),f0(poly([-C,B,1])),...r.z,...(r.x.length?[]:[KEINE])],e:{x:r.x.map(v=>[v,''+v]),v:3}};
};
const NP=f=>`${f} ist nie $0$. Also muss die Klammer $0$ sein.`;
BAU.B03=(R,d,i)=>{
  if(!d){const m=R.int(1,3),x=nz(R,7),k=R.int(1,3),n=-k*x,e=ex(m);return {q:LOES+'\n'+S((k>1?k:'')+'x\\cdot '+e+(n>0?'+':'')+ce(n,e)+'=0'),
    sol:[`Klammere ${S(e)} aus.`,f0(e+'\\cdot ('+lin(k,n)+')'),NP(S(e)),gl(lin(k,n),0,pl(-n)),...(k>1?[gl(k+'x',-n,'{:}\\,'+k)]:[]),S('x='+x)],e:{x:[[x,''+x]],v:1}}}
  if(d===1){
    if(i%2){const k=R.int(1,2),x=nz(R,8),a=ex(R.int(1,2)),K=k>1?k:'',n=-k*x;return {q:LOES+'\n'+S(K+'x^2\\cdot '+a+pl(n).replace(/^([+-])1$/,'$1')+'x\\cdot '+a+'=0'),sol:[`Klammere ${S('x\\cdot '+a)} aus.`,f0('x\\cdot '+a+'\\cdot ('+lin(k,n)+')'),`Ein Produkt ist $0$, wenn ein Faktor $0$ ist. ${S(a)} ist nie $0$.`,S('x_1=0'),gl(lin(k,n),0,pl(-n)),...(k>1?[gl(k+'x',-n,'{:}\\,'+k)]:[]),S('x_2='+x)],e:{x:[[0,'0'],[x,''+x]],v:1}}}
    const n=R.int(1,2),m=R.int(1,3),a=R.pick(PRIM),k=R.int(1,3),L=lnX(m,a);
    return {q:LOES+'\n'+S(ce(k,ex(n+m))+'-'+k*a+ex(n)+'=0'),sol:[`Klammere ${S(ce(k,ex(n)))} aus. Es gilt ${S(ex(n+m)+'='+ex(m)+'\\cdot '+ex(n))}.`,f0(ce(k,ex(n))+'\\cdot ('+ex(m)+'-'+a+')'),NP(S(ex(n))),gl(ex(m)+'-'+a,0,'+'+a),...lnZeilen(m,a)],e:{x:[L],v:1}};
  }
  const k=R.int(1,3),a=R.pick(PRIM),n=R.int(1,2),x=R.pick(['x','x','x^2']),F=(k>1?k:'')+x,H=k*a+x+'\\cdot '+ex(n),V=F+'\\cdot '+ex(n+1);
  return {q:LOES+'\n'+S(V+'='+H),sol:[gl(V,H,'-'+H),f0(V+'-'+H),`Klammere ${S(F+'\\cdot '+ex(n))} aus.`,f0(F+'\\cdot '+ex(n)+'\\cdot (e^x-'+a+')'),`Ein Produkt ist $0$, wenn ein Faktor $0$ ist. ${S(ex(n))} ist nie $0$.`,...(k>1||x!=='x'?[gl(F,0,k>1?'{:}\\,'+k:'\\sqrt{\\ }')]:[]),...(k>1&&x!=='x'?[gl(x,0,'\\sqrt{\\ }')]:[]),S('x_1=0'),gl('e^x-'+a,0,'+'+a),gl('e^x',a,LN),S('x_2='+ln(a))],e:{x:[[0,'0'],[Math.log(a),ln(a)]],v:1}};
};
/* e^(2x) + b·e^x + c = 0 mit den Werten u */
function subst(u,v){
  const b=-(u+v),c=u*v,L=[u,v].filter(z=>z>0),X=L.map(z=>lnX(1,z)),n=j=>L.length>1?'x_'+(j+1):'x';
  const zeile=(z,j)=>[gl('e^x',z,LN),S(n(j)+'='+(z===1?ln(1)+'=0':ln(z)))];
  return {x:X,z:['Setze $u=e^x$. Dann gilt $e^{2x}=u^2$.',f0(poly([c,b,1],'u')),...mitU(pq(b,c).z),'Setze $u=e^x$ wieder ein.',...[u,v].filter(z=>z<0).map(z=>`${S('e^x='+z)} hat keine Lösung, denn $e^x>0$ gilt für jedes $x$.`),...L.flatMap(zeile)]};
}
const eQuad=(b,c)=>'e^{2x}'+pl(b).replace(/^([+-])1$/,'$1')+'e^x'+pl(c);
BAU.B04=(R,d,i)=>{
  const u=d===1?-R.int(1,9):R.int(1,8),k=R.int(1,4),v=d===1?Math.abs(u)+2*nz(R,4):u+2*k;if(v<1||v>12||u+v===0)return null;
  const [p,q]=[Math.min(u,v),Math.max(u,v)],s=subst(p,q),b=-(u+v),c=u*v;
  if(d<2)return {q:(d?LOES:'Löse die Gleichung. Setze dazu $u=e^x$.')+'\n'+f0(eQuad(b,c)),sol:s.z,e:{x:s.x,v:2}};
  const w=i%3===2?-R.int(1,6):p,y=i%3===2?-w+2*R.int(1,3):q,r=w+y,h=w*y,t=subst(w,y),m='e^x'+pl(h)+'e^{-x}';if(Math.abs(h)===1)return null;
  return {q:LOES+'\n'+S(m+'='+r),sol:['Multipliziere jeden Summanden mit $e^x$. Es gilt $e^{-x}\\cdot e^x=1$.',gl(m,r,'\\cdot e^x'),gl('e^{2x}'+pl(h),ce(r,'e^x'),'-'+ce(r,'e^x')),f0(eQuad(-r,h)),...t.z],e:{x:t.x,v:2}};
};
const VERF=['nach e auflösen','ausklammern','substituieren','Exponenten vergleichen'];
const WARUM=[['Es kommt nur eine Potenz von $e$ vor.','Löse nach ihr auf und wende dann $\\ln$ an.'],['Alle Summanden haben einen gemeinsamen Faktor, und auf der anderen Seite steht $0$.','Klammere ihn aus.'],['Es kommen $e^{2x}$, $e^x$ und eine Zahl vor.','Setze $u=e^x$.'],['Auf jeder Seite steht nur eine Potenz von $e$.','Vergleiche die Exponenten.']];
BAU.B08=(R,d,i)=>{
  const w=['B01','B03','B04','B02'][i%4],v=i%4;
  if(d<2){const t=BAU[w](R,w==='B04'?R.int(0,1):d,R.int(0,2));if(!t)return null;const G=t.q.split('\n').pop();
    if(!d)return {q:'Mit welchem Verfahren löst du die Gleichung am besten? Wähle: nach $e$ auflösen, ausklammern, substituieren oder Exponenten vergleichen. Begründe kurz.\n'+G,sol:[...WARUM[v],`Das passende Verfahren ist also: ${VERF[v].replace(' e ',' $e$ ')}.`],e:{v,x:t.e.x}};
    return {q:'Wähle ein passendes Verfahren und löse die Gleichung.\n'+G,sol:[WARUM[v][0],...t.sol],e:t.e}}
  if(i%2){const p=R.int(1,6),q=p+R.int(1,6),b=-(p+q),c=p*q,L=z=>z===1?'0':ln(z);
    return {q:`Die Gleichung ${S('e^{2x}+b\\cdot e^x+c=0')} hat die Lösungen ${S('x_1='+L(p))} und ${S('x_2='+L(q))}. Bestimme $b$ und $c$.`,sol:['Berechne für beide Lösungen $u=e^x$.',S('u_1='+hochE(L(p))+'='+p),S('u_2='+hochE(L(q))+'='+q),'Schreibe die Gleichung für $u$ als Produkt und löse die Klammern auf.',f0('(u-'+p+')\\cdot (u-'+q+')'),f0(poly([c,b,1],'u')),`Es ist ${S('b='+b)} und ${S('c='+c)}.`],e:{b,c}}}
  const j=(i>>1)%3;
  if(j===0){const u=R.sign()*R.int(1,6),q=Math.abs(u)+2*R.int(1,3),s=u+q,h=u*q,t=subst(Math.min(u,q),Math.max(u,q));
    return {q:'Bringe die Gleichung in eine passende Form und löse sie.\n'+S('e^{2x}'+pl(h)+'='+ce(s,'e^x')),sol:['Alle drei Arten von Summanden kommen vor: $e^{2x}$, $e^x$ und eine Zahl. Bringe alles auf eine Seite und substituiere.',gl('e^{2x}'+pl(h),ce(s,'e^x'),'-'+ce(s,'e^x')),f0(eQuad(-s,h)),...t.z],e:{x:t.x,v:2}}}
  if(j===1){const a=R.int(2,9),n=R.int(1,3),F=ex(n),r=S;
    return {q:'Bringe die Gleichung in eine passende Form und löse sie.\n'+r('x^2\\cdot '+F+'='+a+'x\\cdot '+F),sol:['Beide Seiten haben den Faktor '+S('x\\cdot '+F)+'. Bringe alles auf eine Seite und klammere aus.',gl('x^2\\cdot '+F,a+'x\\cdot '+F,'-'+a+'x\\cdot '+F),f0('x^2\\cdot '+F+'-'+a+'x\\cdot '+F),f0('x\\cdot '+F+'\\cdot (x-'+a+')'),`${S(F)} ist nie $0$.`,S('x_1=0'),gl('x-'+a,0,'+'+a),S('x_2='+a)],e:{x:[[0,'0'],[a,''+a]],v:1}}}
  const m=R.int(1,3),g=R.int(1,4),h=R.int(2,4),c=R.pick([2,3,5,7]),a=R.int(1,9),e=ex(m),L=lnX(m,c),k=g+h;
  return {q:'Bringe die Gleichung in eine passende Form und löse sie.\n'+S(k+e+'-'+a+'='+ce(g,e)+pl(h*c-a||0).replace(/\+0$/,'')),sol:['Auf beiden Seiten steht '+S(e)+'. Fasse zusammen und löse nach '+S(e)+' auf.',gl(k+e+'-'+a,ce(g,e)+pl(h*c-a).replace(/\+0$/,''),'-'+ce(g,e)),gl(h+e+'-'+a,h*c-a,'+'+a),gl(h+e,h*c,'{:}\\,'+h),...lnZeilen(m,c)],e:{x:[L],v:0}};
};

/* ==== 3 · Ableiten. e.f = Ableitung als [Funktion, Schreibweise] ==== */
const ABL='Bestimme die Ableitung $f\'(x)$.';
BAU.C01=(R,d,i)=>{
  const a=nz(R,9),b=nz(R,9),n=R.int(2,5),k=R.int(2,5);
  if(!d){const c=i%2?nz(R,6):0,t=ce(a,'e^x');return {q:FN(ABL,t+(c?poly([b,c]).replace(/^(?!-)/,'+'):pl(b))),sol:['Leite jeden Summanden einzeln ab. $e^x$ bleibt $e^x$.',...(c?[S("("+poly([0,c])+")'="+c)]:[]),'Eine Zahl ohne $x$ fällt weg.',ab("f'",t+(c?pl(c):''))],e:{f:[x=>a*Math.exp(x)+c,t+(c?pl(c):'')]}}}
  if(d===1){const P=Array(n).fill(0).concat(1),Q=abl(P),z=R.sign(),t=(a>0?'+':'')+ce(a,'e^x');
    return {q:FN(ABL,poly(P)+t+(z>0?'+':'-')+E(k)),sol:[`${S(E(k))} ist eine feste Zahl. Ihre Ableitung ist $0$.`,S("("+poly(P)+")'="+poly(Q)),`Der Faktor vor $e^x$ bleibt stehen.`,ab("f'",poly(Q)+t)],e:{f:[x=>an(Q,x)+a*Math.exp(x),poly(Q)+t]}}}
  const art=i%5,q="Prüfe, ob $f'(x)=f(x)$ für jedes $x$ gilt.",JA=["Es gilt $f'(x)=f(x)$ für jedes $x$."],NEIN=["Beide Terme sind verschieden. $f'(x)=f(x)$ gilt nicht für jedes $x$."];
  const F=[[ex(1,b),["Zerlege die Potenz. "+S(E(b))+' ist eine feste Zahl.',ab('f',E(b)+'\\cdot e^x'),ab("f'",E(b)+'\\cdot e^x')],1,x=>Math.exp(x+b)],[ce(a,'e^x')+pl(b),['Die Zahl ohne $x$ fällt beim Ableiten weg.',ab("f'",ce(a,'e^x'))],0,x=>a*Math.exp(x)],
    [E(k)+'\\cdot e^x',[`${S(E(k))} ist ein fester Faktor. Er bleibt stehen.`,ab("f'",E(k)+'\\cdot e^x')],1,x=>Math.exp(k+x)],[ce(a,'e^x')+'+'+E(k),[`${S(E(k))} ist eine feste Zahl. Sie fällt beim Ableiten weg.`,ab("f'",ce(a,'e^x'))],0,x=>a*Math.exp(x)],
    [ce(a,'e^x')+'+'+E(k)+'\\cdot x',[`${S(E(k))} ist ein fester Faktor vor $x$.`,ab("f'",ce(a,'e^x')+'+'+E(k))],0,x=>a*Math.exp(x)+Math.exp(k)]][art];
  return {q:FN(q,F[0]),sol:[...F[1],...(F[2]?JA:NEIN)],e:{ja:F[2],f:[F[3],F[1].at(-1).replace(/^.*?=|\$$/g,'')]}};
};
const innen=(m,n)=>S('u(x)='+lin(m,n)+",\\quad u'(x)="+komma(m));
BAU.C02=(R,d,i)=>{
  if(!d){const m=R.pick([-4,-3,-2,-1,2,3,4,5,.5,-.5,.2,-.2]),a=R.pick([1,2,3,4,5,6,-1,-2,-3]);return {q:FN(ABL,ce(a,ex(m))),sol:[KETTE,innen(m,0),...(a===1?[ab("f'",ce(m,ex(m)))]:kette("f'(x)",a+'\\cdot '+kl(m)+'\\cdot '+ex(m),ce(a*m,ex(m))))],e:{f:[x=>a*m*Math.exp(m*x),ce(a*m,ex(m))]}}}
  if(d===1){const m=R.pick([-3,-2,-.5,-1,-1.5,2,3,.5]),n=nz(R,5),a=R.pick([2,3,4,5,6,8,-2,-3,-4,-6]),b=nz(R,9),h=m<0&&n>0?hochE(n+'-'+(m===-1?'':komma(-m))+'x'):ex(m,n);
    return {q:FN(ABL,b+(a<0?'':'+')+a+h),sol:['Die Zahl ohne $x$ fällt weg.',KETTE,innen(m,n),...kette("f'(x)",a+'\\cdot '+kl(m)+'\\cdot '+h,ce(a*m,h))],e:{f:[x=>a*m*Math.exp(m*x+n),ce(a*m,h)]}}}
  if(i%2){const a=R.int(2,9),k=R.pick([-3,-2,-1,-.5,.5,2,3,-1.5]),s=a*k;if(k===-1)return null;
    return {q:`${LK}Der Graph von ${S('f(x)=a\\cdot e^{kx}')} geht durch ${S('P(0|'+a+')')} und hat dort die Steigung ${S(komma(s))}. Bestimme $a$ und $k$.`,sol:['Setze den Punkt ein. Es gilt $e^0=1$.',S('f(0)=a\\cdot e^0=a'),S('a='+a),'Leite mit der Kettenregel ab.',ab("f'",a+'k\\cdot e^{kx}'),S("f'(0)="+a+'k'),gl(komma(s),a+'k','{:}\\,'+a),S('k='+komma(k)),ab('f',a+ex(k))],e:{a,k},
      graph:{xs:[-3,3],eng:1,gr:[{f:x=>a*Math.exp(k*x),from:-3,to:3,name:'f'},{f:x=>a+s*x,from:-3,to:3,dash:1}],p:[[0,a,'P']],text:'Gestrichelt ist die Tangente in '+S('P')+' mit der Steigung '+S(komma(s))+'.'}}}
  const m=R.int(2,4),n=-R.int(1,3),a=R.int(1,5),b=nz(R,5),p=nz(R,4),A=ex(m,p),B=ex(n),t=ce(a*m,A)+(b*n>0?'+':'')+ce(b*n,B);
  return {q:FN(LK+'Bestimme die Ableitung $f\'(x)$.',ce(a,A)+(b>0?'+':'')+ce(b,B)),sol:['Leite jeden Summanden mit der Kettenregel ab.',S('('+ce(a,A)+")'="+a+'\\cdot '+m+'\\cdot '+A+'='+ce(a*m,A)),S('('+ce(b,B)+")'="+b+'\\cdot '+kl(n)+'\\cdot '+B+'='+ce(b*n,B)),'Zusammen:',ab("f'",t)],e:{f:[x=>a*m*Math.exp(m*x+p)+b*n*Math.exp(n*x),t]}};
};
BAU.C03=(R,d,i)=>{
  const a=nz(R,5),b=nz(R,6);
  if(!d){const c=R.pick([-3,-2,-1,1,2,3,.5,-.5]),e=hochE(poly([0,0,c])),r=ce(2*a*c,'x\\cdot '+e);return {q:FN(ABL,ce(a,e)),sol:[KETTE,S('u(x)='+poly([0,0,c])+",\\quad u'(x)="+poly([0,2*c])),...kette("f'(x)",a===1?poly([0,2*c])+'\\cdot '+e:a+'\\cdot '+(c<0?'('+poly([0,2*c])+')':poly([0,2*c]))+'\\cdot '+e,r)],e:{f:[x=>2*a*c*x*Math.exp(c*x*x),r]}}}
  if(d===1){const K='(x'+pl(b)+')',e='e^{-'+K+'^2}',r=ce(-2*a,K+'\\cdot '+e);return {q:FN(ABL,ce(a,e)),sol:[KETTE,S('u(x)=-'+K+'^2'),S("u'(x)=-2\\cdot "+K),...kette("f'(x)",(a===1?'':a+'\\cdot ')+(a===1?'-2':'(-2)')+'\\cdot '+K+'\\cdot '+e,r)],e:{f:[x=>-2*a*(x+b)*Math.exp(-((x+b)**2)),r]},graph:{xs:[-b-3,-b+3],eng:1,gr:[{f:x=>a*Math.exp(-((x+b)**2)),name:'f'}],p:[[-b,a]],text:'Bei '+S('x='+-b)+' ist die Ableitung null. Dort liegt der '+(a>0?'Hochpunkt':'Tiefpunkt')+'.'}}}
  const e=hochE('x\\cdot ('+b+'-x)'),h=ce(a,'e^{'+poly([0,b,-1])+'}'),r=(Math.abs(a)===1?(a<0?'-':''):a)+'('+poly([b,-2])+')\\cdot e^{'+poly([0,b,-1])+'}';
  return {q:FN("Bestimme die Ableitung $f'(x)$. An welcher Stelle hat der Graph von $f$ die Steigung $0$?",ce(a,e)),sol:['Löse die Klammer im Exponenten auf.',ab('f',h),KETTE,S('u(x)='+poly([0,b,-1])+",\\quad u'(x)="+poly([b,-2])),ab("f'",r),'Die e-Funktion ist nie $0$. Also muss die Klammer $0$ sein.',gl(poly([b,-2]),0,'+2x'),gl(b,'2x','{:}\\,2'),S('x='+komma(b/2))],e:{f:[x=>a*(b-2*x)*Math.exp(b*x-x*x),r],x0:b/2}};
};
BAU.C04=(R,d,i)=>{
  const b=nz(R,6);let P,m,t,vor=[];
  if(!d){P=[i%4?b:0,R.int(1,4)];m=1}
  else if(d===1){P=i%2?[nz(R,5),0,1]:[0,nz(R,5),1];m=R.pick([-3,-2,-1,2,3])}
  else{P=R.int(0,1)?[nz(R,8),0,1]:[0,nz(R,6),1];m=-R.int(1,2);t=br(poly(P),ex(-m));vor=['Schreibe den Bruch als Produkt.',ab('f',pe(P,m))]}
  const Q=eMal(P,m);return {q:FN(d?ABL:"Bestimme die Ableitung $f'(x)$ und klammere $e^x$ aus.",t||pe(P,m)),sol:[...vor,PRODUKT,...uv(P,m),...produkt("f'",P,m)],e:{f:[EF(Q,m),pe(Q,m)]}};
};
BAU.C05=(R,d,i)=>{
  const b=nz(R,6),a=nz(R,4);
  if(!d){const P=[b,a],Q=eMal(P,1);return {q:"Von $f$ kennst du die erste Ableitung. Berechne $f''(x)$.\n"+S("f'(x)="+pe(P,1)),sol:['Leite $f\'(x)$ mit der Produktregel ab.',...uv(P,1),...produkt("f''",P,1)],e:{f2:[EF(Q,1),pe(Q,1)]}}}
  if(d===1){const m=R.pick([-2,-1,2,3]),P=i%2?[0,0,R.pick([1,2,-1])]:[b,R.int(1,3)],Q=eMal(P,m),T=eMal(Q,m);return {q:FN("Berechne $f'(x)$ und $f''(x)$.",pe(P,m)),sol:['Produktregel mit '+S('v(x)='+ex(m)+",\\ v'(x)="+ce(m,ex(m))),...produkt("f'",P,m),"Leite $f'(x)$ noch einmal mit der Produktregel ab.",...produkt("f''",Q,m)],e:{f1:[EF(Q,m),pe(Q,m)],f2:[EF(T,m),pe(T,m)]}}}
  const m=i%2?1:-1,n=R.pick([8,10,12,20]),P=[b,1],L=[P];for(let j=0;j<n;j++)L.push(eMal(L[j],m));
  return {q:FN(LK+`Berechne die ersten drei Ableitungen von $f$. Beschreibe das Muster und gib die ${n}. Ableitung ${S('f^{('+n+')}(x)')} an.`,pe(P,m)),
    sol:['Leite jedes Mal mit der Produktregel ab und fasse zusammen.',ab("f'",pe(L[1],m)),ab("f''",pe(L[2],m)),ab("f'''",pe(L[3],m)),m>0?'Muster: Bei jedem Ableiten wird die Zahl in der Klammer um $1$ größer.':'Muster: Das Vorzeichen wechselt jedes Mal. Davon abgesehen wird die Zahl in der Klammer jedes Mal um $1$ kleiner.',m>0?`Nach ${n} Schritten steht in der Klammer ${S('x'+pl(b)+'+'+n)}.`:`$${n}$ ist gerade, also ist das Vorzeichen wieder positiv. In der Klammer steht ${S('x'+pl(b)+'-'+n)}.`,S('f^{('+n+')}(x)='+pe(L[n],m))],e:{n,fn:[EF(L[n],m),pe(L[n],m)]}};
};
BAU.C07=(R,d,i)=>{
  const a=nz(R,7),b=nz(R,6),D="Gib den Definitionsbereich an und bestimme $f'(x)$.",u=(U,V)=>S('u(x)='+U+",\\quad u'(x)="+V);
  const lnT=c=>c===1?ln('x'):c===-1?'-'+ln('x'):c+'\\cdot '+ln('x');
  if(!d){const n=R.int(1,3),P=Array(n).fill(0).concat(b),Q=kurzP(abl(P)),t=(a<0?'-':'')+br(Math.abs(a),'x')+(Q.at(-1)>0?'+':'')+poly(Q);return {q:FN("Bestimme die Ableitung $f'(x)$. Es gilt ${x>0}$.".replace('{x>0}','x>0'),lnT(a)+(b>0?'+':'')+poly(P)),sol:["Es gilt $(\\ln(x))'=\\frac{1}{x}$.",'Der Faktor bleibt stehen.',ab("f'",t)],e:{f:[x=>a/x+an(Q,x),t]}}}
  if(d===1){const m=R.pick([-4,-3,-2,-1,2,3,4,5]),x=nz(R,5),n=-m*x,l=m<0&&n>0?n+'-'+(m===-1?'':-m)+'x':lin(m,n),r=m<0?'-'+br(-m,l):br(m,l);if(m<0&&n<0)return null;
    return {q:FN(D,ln(l)),sol:[POS,...(m<0?[GR(l,0,'+'+lin(-m)),GR(n,lin(-m),m<-1?'{:}\\,'+-m:''),...(m<-1?[GR(x,'x')]:[])]:[GR(l,0,pl(-n)),GR(lin(m),-n,'{:}\\,'+m),GR('x',x)]),`Der Definitionsbereich ist ${m<0?inIv(-Infinity,x,'(',')'):inIv(x,Infinity,'(',')')}.`,'Kettenregel: innere Ableitung mal $\\frac{1}{u(x)}$',u(l,m),...kette("f'(x)",m+'\\cdot '+br(1,l),r)],e:{iv:m<0?[-Infinity,x]:[x,Infinity],f:[v=>m/(m*v+n),r]}}}
  if(i%2){const c=nz(R,9),k=R.int(1,4),A=k>1?k+'x':'x',B=c;return {q:FN(ABL+' Es gilt $x>0$.',(c===1?'x':c===-1?'-x':c+'x')+'\\cdot '+ln('x')+(k>1?'+'+A:'')),sol:[PRODUKT,u(lin(c),c),S('v(x)=\\ln(x),\\quad v\'(x)=\\frac{1}{x}'),...kette("f'(x)",lnT(c)+(c>0?'+':'')+lin(c)+'\\cdot \\frac{1}{x}'+(k>1?'+'+k:''),...(k>1&&c+k!==0?[lnT(c)+pl(c)+'+'+k]:[]),lnT(c)+(c+(k>1?k:0)?pl(c+(k>1?k:0)):''))],e:{f:[x=>c*Math.log(x)+c+(k>1?k:0),lnT(c)+(c+(k>1?k:0)?pl(c+(k>1?k:0)):'')]}}}
  const c=R.int(1,9),q=R.int(1,3),U=poly([c,0,q]),r=br(2*q+'x',U);return {q:FN(ABL,ln(U)),sol:['Kettenregel: innere Ableitung mal $\\frac{1}{u(x)}$',u(U,2*q+'x'),...kette("f'(x)",2*q+'x\\cdot '+br(1,U),r),`Der Term ${S(U)} ist immer positiv. Für $x$ darfst du jede Zahl einsetzen.`],e:{f:[x=>2*q*x/(q*x*x+c),r]}};
};

/* ==== 4 · Untersuchen ==== */
const NULLST='Berechne die Nullstellen von $f$.', kopie=(P,m,xs,p,text,mehr={})=>({xs,eng:1,gr:[{f:EF(P,m),from:xs[0],to:xs[1],name:'f'}],p,text,...mehr});
const linNull=P=>[gl(poly(P),0,P[0]?pl(-P[0]):'{:}\\,'+kl(P[1])),...(P[1]!==1&&P[0]?[gl(lin(P[1]),-P[0],'{:}\\,'+kl(P[1]))]:[]),S('x='+komma(-P[0]/P[1]))].filter((z,j,l)=>P[0]||P[1]!==1||j);
BAU.D01=(R,d,i)=>{
  if(!d){const k=R.int(1,4),x=nz(R,6),m=R.pick([-2,-1,1,2,.5]),P=[-k*x,k];return {q:FN(NULLST,pe(P,m)),sol:[S(pe(P,m)+'=0'),NIE(m)+' Also muss die Klammer $0$ sein.',...linNull(P)],e:{x:[[x,''+x]]}}}
  if(d===1){
    const j=i%3,m=R.pick([-2,-1,1,2]),e=ex(m);
    if(j===0){const a=nz(R,7),K='(x'+pl(a)+')';return {q:FN(NULLST,K+'^2\\cdot '+e),sol:[f0(K+'^2\\cdot '+e),NIE(m)+' Also muss das Quadrat $0$ sein.',gl(K+'^2',0,'\\sqrt{\\ }'),gl('x'+pl(a),0,pl(-a)),S('x='+-a)],e:{x:[[-a,''+-a]]}}}
    if(j===1){const b=nz(R,7),P=[0,b,1];return {q:FN(NULLST,pe(P,m)),sol:[f0(pe(P,m)),NIE(m)+' Also muss die Klammer $0$ sein.',f0(poly(P)),'Klammere $x$ aus.',f0('x\\cdot (x'+pl(b)+')'),S('x_1=0'),gl('x'+pl(b),0,pl(-b)),S('x_2='+-b)],e:{x:[[0,'0'],[-b,''+-b]]}}}
    const k=R.int(1,4),c=R.pick(PRIM),L=lnX(m,c),t=ce(k,e);return {q:FN(NULLST,t+'-'+k*c),sol:[gl(t+'-'+k*c,0,'+'+k*c),...(k>1?[gl(t,k*c,'{:}\\,'+k)]:[]),...lnZeilen(m,c)],e:{x:[L]}};
  }
  const p=R.int(-3,3),q=R.int(-3,3),m=R.pick([-1,1]);if(p===q)return null;
  const A=p?'(x'+pl(-p)+')':'x',B=q?'(x'+pl(-q)+')':'x',B2=B+'^2',t=(q?A+'\\cdot '+B2:B2+'\\cdot '+A)+'\\cdot '+ex(m),lz=(v,n)=>v?[gl('x'+pl(-v),0,pl(v)),S(n+'='+v)]:[S(n+'=0')];
  return {q:FN('Berechne die Nullstellen von $f$. Gib jeweils an, ob der Graph die x-Achse dort schneidet oder nur berührt.',t),sol:[f0(t),NIE(m)+' Also muss einer der anderen Faktoren $0$ sein.',...lz(p,'x_1'),...(q?[gl(B2,0,'\\sqrt{\\ }')]:[]),...lz(q,'x_2'),`${S(A)} wechselt bei $x=${p}$ das Vorzeichen. Der Graph schneidet dort die x-Achse.`,`${S(B2)} ist nie negativ, also wechselt $f(x)$ bei $x=${q}$ das Vorzeichen nicht. Der Graph berührt dort die x-Achse.`],e:{x:[[p,''+p],[q,''+q]],art:['schneidet','berührt']},
    graph:{xs:[Math.min(p,q)-1.5,Math.max(p,q)+1.5],eng:1,gr:[{f:x=>(x-p)*(x-q)**2*Math.exp(m*x),from:Math.min(p,q)-1.5,to:Math.max(p,q)+1.5,name:'f'}],p:[[p,0],[q,0]],text:`Bei ${S('x='+p)} geht der Graph durch die x-Achse, bei ${S('x='+q)} berührt er sie nur.`}};
};
const oo=v=>v>0?'\\infty':'-\\infty', gegen=(v,z)=>S('f(x)\\to '+(z===Infinity||z===-Infinity?oo(z):komma(z)))+` für ${S('x\\to '+oo(v))}`;
BAU.D02=(R,d,i)=>{
  const VQ='Untersuche, wie sich $f(x)$ für $x\\to\\infty$ und für $x\\to-\\infty$ verhält. Gib auch die Gleichung der waagerechten Asymptote an';
  const c=nz(R,6),m=d===2?R.pick([-1,1]):R.pick([-3,-2,-1,1,2,3,.5,-.5]),k=m<0?1:-1;                       // k: Richtung, in der e^(mx) gegen 0 geht
  if(!d){const a=nz(R,5),w=-0+a*Infinity,f=x=>c+a*Math.exp(m*x),t=c+(a>0?'+':'')+ce(a,ex(m));
    return {q:FN(VQ+'.',t),sol:[`Für ${S('x\\to '+oo(k))} geht ${S(ex(m))} gegen $0$.`,'Also gilt '+gegen(k,c)+'.',`Für ${S('x\\to '+oo(-k))} wird ${S(ex(m))} beliebig groß. ${a>0?'Der Faktor davor ist positiv.':'Der Faktor davor ist negativ.'}`,'Also gilt '+gegen(-k,w)+'.',`Die waagerechte Asymptote ist ${S('y='+c)}.`],e:{g:k>0?[c,w]:[w,c],a:c},graph:{xs:[-4,4],eng:1,gr:[{f,from:-4,to:4,name:'f'}],p:[[0,c+a]],lin:[{y:c,dash:true}],text:`Der Graph nähert sich der gestrichelten Asymptote ${S('y='+c)}.`}}}
  const oben=v=>v>0?'oben':'unten',EXP='Die e-Funktion wächst oder fällt schneller als jede Potenz von $x$.';
  let P,t,sP,ex2=[];
  if(d===1){const a=nz(R,4);P=[0,0,a];sP=Math.sign(a);t=pe(P,m)+pl(c)}else{const b=nz(R,4),a=R.pick([1,1,2,-1,-2]);P=[a*b,a];sP=a*k;t=pe(P,m)+pl(c);ex2=['Schnittpunkt mit der Asymptote:',gl(t,c,pl(-c)),f0(pe(P,m)),NIE(m)+' Also muss die Klammer $0$ sein.',...linNull(P),`Der Graph schneidet die Asymptote in ${S('S('+-b+'|'+c+')')}.`]}
  const w=(d===1?sP:Math.sign(P[1])*-k)*Infinity,T=S(pe(P,m)),f=x=>an(P,x)*Math.exp(m*x)+c,s=d===2?-P[0]/P[1]:0;
  return {q:FN(VQ+(d===2?'. In welchem Punkt schneidet der Graph seine Asymptote?':' und ob sich der Graph ihr von oben oder von unten nähert.'),t),sol:[EXP,`Für ${S('x\\to '+oo(k))} geht ${T} gegen $0$.`,'Also gilt '+gegen(k,c)+'.',`Für ${S('x\\to '+oo(-k))} wird der Betrag von ${T} beliebig groß.`,'Also gilt '+gegen(-k,w)+'.',`Die waagerechte Asymptote ist ${S('y='+c)}.`,`Für ${k>0?'große':'sehr kleine'} $x$ ist ${T} ${sP>0?'größer':'kleiner'} als $0$. Der Graph nähert sich der Asymptote von ${oben(sP)}.`,...ex2],
    e:{g:k>0?[c,w]:[w,c],a:c,s:oben(sP),...(d===2?{S:s}:{})},graph:{xs:[Math.min(s,0)-(k>0?2:5),Math.max(s,0)+(k>0?5:2)],eng:1,gr:[{f,from:Math.min(s,0)-(k>0?2:5),to:Math.max(s,0)+(k>0?5:2),name:'f'}],p:[[s,d===2?c:f(0),...(d===2?['S']:[])]],lin:[{y:c,dash:true}],text:`Gestrichelt ist die Asymptote ${S('y='+c)}.`+(d===2?' Der Graph schneidet sie einmal und nähert sich ihr dann.':'')}};
};
const HIN2="Hinreichende Bedingung: $f'(x)=0$ und $f''(x)\\neq 0$",HIN3="Hinreichende Bedingung: $f''(x)=0$ und $f'''(x)\\neq 0$",NOT=n=>`Notwendige Bedingung: $${n}(x)=0$`;
const nst=(P,m)=>[f0(pe(P,m)),NIE(m)+' Also muss '+(viele(P)?'die Klammer':'der andere Faktor')+' $0$ sein.'];
/* Nullstellen der Klammer: linear, x ausklammern oder pq-Formel */
function klammer0(P){
  if(P.length===2)return {z:linNull(P),x:[-P[0]/P[1]]};
  return loese(P);
}
/* Experte: Faktor davor und an der y-Achse gespiegelt */
const dreh=(R,P)=>{const a=R.pick([1,1,-1,2]),g=R.sign();return [P.map((c,i)=>a*c*(i%2?g:1)),g]};
const quadrat=(a,x,m)=>(a===1?'':a===-1?'-':komma(a))+(x?'(x'+pl(-x)+')^2':'x^2')+'\\cdot '+ex(m);
const dez=t=>t.replace(/\\frac\{(\d+)\}\{2\}/g,(_,a)=>komma(a/2));                                // Grenzen wie die x-Werte der Punkte schreiben
const mono=(xs,v)=>{const g=[-Infinity,...xs,Infinity],J=g.slice(1).map((b,i)=>[g[i],b,v[i]]),f=s=>und(J.filter(j=>j[2]===s).map(([a,b])=>dez(inIv(a,b))));return [`Der Graph steigt für ${f(1)}.`,`Der Graph fällt für ${f(-1)}.`]};
const fenster=(P,m,xs)=>[Math.min(...xs)-(m>0?3:1.5),Math.max(...xs)+(m>0?1.5:3)];
const brav=(P,m,xs)=>xs.every(x=>{const y=Math.abs(wert(P,m,x));return y===0||y>.15&&y<25});
BAU.D03=(R,d,i)=>{
  let P,m,xs,sattel;
  if(d===2){
    const p=R.int(-4,3);
    if(i%3===2){sattel=p;P=[p*p+2*p+2,-2*p-2,1];m=1}
    else{const q=p+2*R.int(1,2);P=[p*q+p+q+2,-(p+q+2),1];m=1;if(!P[0]&&!P[1])return null}
    [P,m]=dreh(R,P);if(sattel!==undefined)sattel=sattel*m+0;
  }else{m=R.pick([-2,-1,1,2]);P=d===1&&i%2?[0,0,nz(R,3)]:[nz(R,5)*(i%4?1:0),R.pick([1,2,-1])]}
  const Q=eMal(P,m),T=eMal(Q,m),g=klammer0(Q);xs=g.x;if(!brav(P,m,xs)||xs.some(x=>x%.5))return null;
  const v=xs.map(x=>Math.sign(an(T,x))),art=s=>s<0?'Hochpunkt':'Tiefpunkt',H=xs.map((x,j)=>[x,wert(P,m,x),v[j]<0?'H':'T',ce(an(P,x),E(m*x)),an(P,x)?ce(an(P,x),E(m*x)):'0']);
  const an0=d===0?[]:[...(d===1||1?['Produktregel mit '+S('v(x)='+ex(m)+",\\ v'(x)="+ce(m,ex(m)))]:[]),...produkt("f'",P,m),...produkt("f''",Q,m)];
  const q0=d?FN('Untersuche den Graphen von $f$ auf Extrempunkte. Gib an, wo er steigt und wo er fällt.',pe(P,m)):FN('Berechne den Extrempunkt des Graphen von $f$. Die Ableitungen sind schon gegeben.',pe(P,m))+'\n'+ab("f'",pe(Q,m))+'\n'+ab("f''",pe(T,m));
  if(sattel!==undefined){const w=Q[2]>0;
    return {q:q0,sol:[...an0,NOT("f'"),...nst(Q,m),...g.z.map(z=>z),HIN2,...stelle("f''",T,m,sattel,'. Das entscheidet nichts.'),`Prüfe deshalb, ob $f'$ bei $${sattel}$ das Vorzeichen wechselt.`,ab("f'",quadrat(Q[2],sattel,m)),"Ein Quadrat ist nie negativ, also wechselt $f'$ das Vorzeichen nicht.",'Der Graph hat keinen Extrempunkt.',`Er ${w?'steigt':'fällt'} für ${S('x\\in (-\\infty;\\infty)')}.`],e:{p:[]},graph:kopie(P,m,m>0?[sattel-3.5,sattel+1.5]:[sattel-1.5,sattel+3.5],[[sattel,wert(P,m,sattel)]],`Im markierten Punkt ist die Steigung null. Danach ${w?'steigt':'fällt'} der Graph aber weiter.`)}}
  return {q:q0,sol:[...an0,NOT("f'"),...nst(Q,m),...g.z,HIN2,...xs.flatMap((x,j)=>stelle("f''",T,m,x,`. Bei $${komma(x)}$ liegt ein ${art(v[j])}.`,v[j]<0?'<0':'>0')),...xs.flatMap(x=>stelle('f',P,m,x)),`${xs.length>1?'Die Extrempunkte sind':'Der Extrempunkt ist'} ${und(xs.map((x,j)=>`der ${art(v[j])} ${punkt(H[j][2],P,m,x)}`))}.`,...(d?mono(xs,[...v.map(s=>-s),v.at(-1)]):[])],
    e:{p:H.map(([x,y,n,,t])=>[x,[y,t],n])},graph:kopie(P,m,fenster(P,m,xs),H.map(h=>h.slice(0,3)),'Markiert '+(xs.length>1?'sind die Extrempunkte':'ist der Extrempunkt')+'. Dort ist die Tangente waagerecht.')};
};
BAU.D05=(R,d,i)=>{
  let P,m,flach;
  if(d===2){
    const p=R.int(-3,2);m=1;
    if(i%3===2){flach=p;P=[p*p+4*p+6,-2*p-4,1]}
    else{const q=p+2*R.int(1,2);P=[p*q+2*(p+q)+6,-(p+q)-4,1]}
    [P,m]=dreh(R,P);if(flach!==undefined)flach=flach*m+0;
  }else{m=R.pick([-2,-1,1,2]);P=[nz(R,5)*(i%4?1:0),R.pick([1,2,-1,-2])]}
  const Q=eMal(P,m),T=eMal(Q,m),U=eMal(T,m),g=klammer0(T),xs=g.x;if(!brav(P,m,xs)||xs.some(x=>x%.5)||d&&P[0]===0&&P.length>2)return null;
  const v=xs.map(x=>Math.sign(an(U,x))),art=s=>s<0?'Links-Rechts-Wendepunkt':'Rechts-Links-Wendepunkt',W=xs.map((x,j)=>[x,[wert(P,m,x),an(P,x)?ce(an(P,x),E(m*x)):'0'],v[j]]);
  const an0=d?['Produktregel mit '+S('v(x)='+ex(m)+",\\ v'(x)="+ce(m,ex(m))),...produkt("f'",P,m),...produkt("f''",Q,m),...produkt("f'''",T,m)]:[];
  const q0=d?FN('Untersuche den Graphen von $f$ auf Wendepunkte. Gib jeweils die Art an.',pe(P,m)):FN('Berechne den Wendepunkt des Graphen von $f$ und gib die Art an. Die Ableitungen sind schon gegeben.',pe(P,m))+'\n'+ab("f''",pe(T,m))+'\n'+ab("f'''",pe(U,m));
  if(flach!==undefined)return {q:q0,sol:[...an0,NOT("f''"),...nst(T,m),...g.z,HIN3,...stelle("f'''",U,m,flach,'. Das entscheidet nichts.'),`Prüfe deshalb, ob $f''$ bei $${flach}$ das Vorzeichen wechselt.`,ab("f''",quadrat(T[2],flach,m)),"Ein Quadrat ist nie negativ, also wechselt $f''$ das Vorzeichen nicht.",'Der Graph hat keinen Wendepunkt.'],e:{p:[]},graph:kopie(P,m,m>0?[flach-4,flach+1]:[flach-1,flach+4],[[flach,wert(P,m,flach)]],`Im markierten Punkt ist $f''(x)=0$. Der Graph bleibt trotzdem ${T[2]>0?'links':'rechts'}gekrümmt.`)};
  return {q:q0,sol:[...an0,NOT("f''"),...nst(T,m),...g.z,HIN3,...xs.flatMap((x,j)=>[...stelle("f'''",U,m,x,'',v[j]<0?'<0':'>0'),`Bei $${komma(x)}$ liegt ein ${art(v[j])}.`]),...xs.flatMap(x=>stelle('f',P,m,x)),`${xs.length>1?'Die Wendepunkte sind':'Der Wendepunkt ist'} ${und(xs.map((x,j)=>punkt(xs.length>1?'W_'+(j+1):'W',P,m,x)))}.`],
    e:{p:W},graph:kopie(P,m,fenster(P,m,xs),W.map(([x,y],j)=>[x,y[0],xs.length>1?['W₁','W₂'][j]:'W']),'Markiert '+(xs.length>1?'sind die Wendepunkte. Dort':'ist der Wendepunkt. Dort')+' wechselt die Krümmung.')};
};
BAU.D07=(R,d,i)=>{
  if(!d){const n=R.pick([2,3,4,5]),b=R.int(1,3),s=R.sign(),a=s*b*n,m=R.pick([-1,1]),A=s*b,k=m<0?1:-1;       // f(x) = A − a·e^(mx), Nullstelle bei e^(mx) = 1/n
    const f=x=>A-a*Math.exp(m*x),t=A+(a>0?'-':'+')+ce(Math.abs(a),ex(m)),x0=-Math.log(n)/m,X=m<0?ln(n):'-'+ln(n);
    return {q:FN('Skizziere den Graphen von $f$. Berechne dazu die Schnittpunkte mit den beiden Koordinatenachsen und die waagerechte Asymptote.',t),sol:['Schnittpunkt mit der y-Achse:',...kette('f(0)',A+(a>0?'-':'+')+Math.abs(a),A-a),S('S_y(0|'+(A-a)+')'),'Nullstelle:',gl(t,0,pl(-A)),gl(ce(-a,ex(m)),-A,'{:}\\,'+kl(-a)),gl(ex(m),br(1,n),LN),`Es gilt ${S(ln(br(1,n))+'=-'+ln(n))}.`,...(m<0?[gl('-x','-'+ln(n),'{:}\\,(-1)')]:[]),S('x='+X+etwa(x0)),`Für ${S('x\\to '+oo(k))} geht ${S(ex(m))} gegen $0$. Die Asymptote ist ${S('y='+A)}.`],
      e:{},graph:{xs:[Math.min(-1.5,x0-1),Math.max(1.5,x0+1)].map((x,j)=>x+(j?k>0:k<0)*(j?3:-3)),eng:1,gr:[{f,name:'f'}],p:[[0,A-a],[x0,0]],lin:[{y:A,dash:true}],text:`Der Graph nähert sich der gestrichelten Asymptote ${S('y='+A)}, erreicht sie aber nicht.`}}}
  const m=R.pick(d===1?[-1,1,-.5,.5]:[-1,1,-2,2]),a=d===1?nz(R,4):R.pick([1,2,3,4,5,6,-1,-2,-3,-4,-5,-6]),P=d===1?[0,a]:[0,0,a],k=m<0?1:-1,Q=eMal(P,m),x=-d/m,y=an(P,x),Y=wert(P,m,x),w=(d===1?-k*Math.sign(a):Math.sign(a))*Infinity;if(Math.abs(Y)>9||Math.abs(Y)<.3)return null;
  const T=eMal(Q,m),v=an(T,x),HT=v<0?'Hochpunkt':'Tiefpunkt',G=['Verhalten am Rand:',gegen(k,0)+'. Die Asymptote ist $y=0$.',gegen(-k,w)+'.'];
  return {q:FN('Skizziere den Graphen von $f$. Berechne dazu die Nullstelle und '+(d===1?'den Extrempunkt':'die Extrempunkte')+' und untersuche das Verhalten für $x\\to\\infty$ und $x\\to-\\infty$.',pe(P,m)),
    sol:['Nullstelle: '+NIE(m)+' Also muss der andere Faktor $0$ sein.',S('x=0'),'Produktregel:',...produkt("f'",P,m),NOT("f'"),...(d===1?linNull(Q):[...(Q[2]===1?[]:[gl(poly(Q),0,'{:}\\,'+kl(Q[2]))]),gl(poly([0,-x,1]),0,'\\,x\\text{ ausklammern}'),f0('x\\cdot ('+poly([-x,1])+')'),S('x_1=0'),...linNull([-x,1]).map(z=>z.replace(/^\$x=/,'$x_2='))]),HIN2,...produkt("f''",Q,m),...(d===2?stelle("f''",T,m,0,`. Bei $0$ liegt ein ${T[0]<0?'Hochpunkt':'Tiefpunkt'}.`,T[0]<0?'<0':'>0'):[]),...stelle("f''",T,m,x,`. Bei $${komma(x)}$ liegt ein ${HT}.`,v<0?'<0':'>0'),...stelle('f',P,m,x),`Das ist etwa ${S(rund(Y))}.`,...G],
    e:{},graph:kopie(P,m,[Math.min(0,x)-(k>0?1.5:4),Math.max(0,x)+(k>0?4:1.5)],[[0,0],[x,Y,v<0?'H':'T']],`Auf der einen Seite nähert sich der Graph der x-Achse. Auf der anderen Seite wird ${w>0?'er immer steiler und steigt über jede Höhe':'er immer steiler und fällt unter jeden Wert'}.`)};
};

/* ==== 5 · Wachstum und Zerfall ==== */
const ORTE=[
  {da:'Auf einem Teich breiten sich Wasserlinsen aus.',B:'die bedeckte Fläche',bt:'die bedeckte Fläche in Quadratmetern',ein:'Quadratmeter',z:'Tag',zn:'Tagen',nx:'t in Tagen',v:1,k:[.05,.1,.2]},
  {da:'Nach einer Tablette baut der Körper den Wirkstoff langsam ab.',B:'die Wirkstoffmenge im Blut',bt:'die Wirkstoffmenge im Blut in Milligramm',ein:'Milligramm',z:'Stunde',zn:'Stunden',nx:'t in h',v:-1,k:[.1,.2,.25,.4,.5]},
  {da:'Für einen Teig vermehrt sich Hefe in einer Schüssel.',B:'die Masse der Hefe',bt:'die Masse der Hefe in Gramm',ein:'Gramm',z:'Stunde',zn:'Stunden',nx:'t in h',v:1,k:[.1,.2,.25,.4]},
  {da:'Ein radioaktiver Stoff zerfällt.',B:'die Masse des Stoffs',bt:'die Masse des Stoffs in Gramm',ein:'Gramm',z:'Jahr',zn:'Jahren',nx:'t in Jahren',v:-1,k:[.02,.04,.05,.1,.2]},
  {da:'Ein Schulpodcast wird bekannter.',B:'die Zahl der Abos',bt:'die Zahl der Abos',ein:'Abos',z:'Woche',zn:'Wochen',nx:'t in Wochen',v:1,k:[.05,.1,.2,.25]},
  {da:'Eine gebrauchte Kamera verliert an Wert.',B:'der Wert der Kamera',bt:'der Wert der Kamera in Euro',ein:'Euro',z:'Jahr',zn:'Jahren',nx:'t in Jahren',v:-1,k:[.1,.2,.25,.4]}
];
const dat=o=>o.ein.replace(/(meter|Liter)$/,'$1n').replace('Gäste','Gästen');                  // „mit einer Rate von 4 Metern“
const gross=s=>s[0].toUpperCase()+s.slice(1), nach=(t,o)=>'nach '+S(komma(t))+' '+(t===1?o.z:o.zn), ist=o=>`$B(t)$ ist ${o.bt} nach $t$ ${o.zn}.`;
const zuAb=(o,r)=>`${gross(o.B)} nimmt ${r}`;
const EB=(a,k)=>ce(a,ex(k,0,'t')), glatt=(v,n=2)=>Math.abs(v*10**n-Math.round(v*10**n))<1e-7;
const zeitBild=(o,f,T,p,text,mehr={})=>({xs:[0,T],nx:o.nx,ny:'B',gr:[{f,from:0,to:T}],p,text,...mehr});
BAU.E01=(R,d,i)=>{
  const o=ORTE[i%6],a=R.int(2,20)*10,k=o.v*R.pick(o.k),r=a*k;if(!glatt(r,1))return null;const v=o.v>0?'zu':'ab',e=ex(k,0,'t'),A=[ab("B'",a+'\\cdot '+kl(k)+'\\cdot '+e).replace('(x)','(t)'),S('='+ce(r,e))];
  if(!d)return {q:`${o.da} ${ist(o)} Berechne $B'(0)$ und erkläre, was der Wert bedeutet.\n`+S('B(t)='+EB(a,k)),sol:['Leite mit der Kettenregel ab.',...A,...kette("B'(0)",ce(r,'e^0'),komma(r)),`Zu Beginn nimmt ${o.B} mit einer Rate von ${S(komma(Math.abs(r)))} ${dat(o)} pro ${o.z} ${v}.`],e:{r:[r,komma(r)],o},graph:zeitBild(o,t=>a*Math.exp(k*t),Math.min(20,Math.ceil(1.5/Math.abs(k))),[[0,a]],`Die Tangente im markierten Punkt hat die Steigung ${S(komma(r))}.`,{gr:[{f:t=>a*Math.exp(k*t),from:0,to:Math.min(20,Math.ceil(1.5/Math.abs(k)))},{f:t=>a+r*t,from:0,to:Math.min(20,Math.ceil(1.5/Math.abs(k)))*(o.v>0?1:.66),dash:1}]})};
  if(d===1){const n=R.int(1,2),T=n/Math.abs(k),w=r*Math.exp(k*T);if(T%1||T>20||T>10&&i%6===5||a*Math.exp(k*T)>900)return null;
    return {q:`${o.da} ${ist(o)} Wie schnell ändert sich ${o.B} ${nach(T,o)}? Gib das Ergebnis genau an und auf zwei Nachkommastellen gerundet.\n`+S('B(t)='+EB(a,k)),sol:['Gesucht ist die Änderungsrate $B\'(t)$.',...A,...kette("B'("+T+')',ce(r,hochE(kl(k).replace(/[()]/g,'')+'\\cdot '+T)),ce(r,E(k*T))+etwa(w)),`${gross(o.B)} nimmt ${nach(T,o)} mit einer Rate von etwa ${S(rund(Math.abs(w)))} ${dat(o)} pro ${o.z} ${v}.`],e:{r:[w,ce(r,E(k*T))],o},graph:zeitBild(o,t=>a*Math.exp(k*t),Math.ceil(T*1.3),[[T,a*Math.exp(k*T)]],'Die Änderungsrate ist die Steigung im markierten Punkt.')}}
  const up=o.v>0,q=R.pick(up?[1.2,1.5,2]:[2,4,5]),L=(up?'':'-')+ln(q),D=up?a*q-a:a/q-a,b0=o.v*a*Math.log(q),bt=ce(a,hochE(L+'\\cdot t'));if(D%1)return null;
  return {q:`${o.da} ${ist(o)} Jemand sagt: „Die Ableitung $B'(0)$ gibt genau an, um wie viel sich ${o.B} ${o.z==='Tag'?'am ersten Tag':o.z==='Jahr'?'im ersten Jahr':'in der ersten '+o.z} ändert.“ Vergleiche $B'(0)$ mit $B(1)-B(0)$ und nimm Stellung.\n`+S('B(t)='+bt),
    sol:['Der Faktor vor $t$ im Exponenten ist '+S(L)+'.',S("B'(t)="+(up?'':'-')+a+'\\cdot '+ln(q)+'\\cdot '+hochE(L+'\\cdot t')),S("B'(0)="+(up?'':'-')+a+'\\cdot '+ln(q)+etwa(b0)),`Es gilt ${S(hochE(L)+'='+(up?komma(q):br(1,q)))}.`,S('B(1)='+a+'\\cdot '+(up?komma(q):br(1,q))+'='+(a+D)),...kette('B(1)-B(0)',(a+D)+'-'+a,D),`Die Aussage stimmt nicht. $B'(0)$ ist nur die Rate im ersten Augenblick. Danach wird ${up?'das Wachstum immer schneller':'die Abnahme immer langsamer'}.`],
    e:{r:[b0,(up?'':'-')+a+'\\cdot '+ln(q)],D,o},graph:zeitBild(o,t=>a*Math.exp(b0/a*t),2,[[0,a],[1,a+D]],'Gestrichelt ist die Tangente zu Beginn. Nach einer Zeiteinheit liegt der Graph über dieser Tangente.',{gr:[{f:t=>a*Math.exp(b0/a*t),from:0,to:2},{f:t=>a+b0*t,from:0,to:up?2:Math.min(2,a/-b0),dash:1}]})};
};
const ANS="Aus $B'(t)=k\\cdot B(t)$ folgt $B(t)=B(0)\\cdot e^{kt}$.";
BAU.E02=(R,d,i)=>{
  const o=ORTE[i%6],a=R.int(2,30)*10,k=o.v*R.pick(o.k),r=a*k,up=o.v>0;if(!glatt(r,1))return null;
  const bild=(f,p,T)=>zeitBild(o,f,T||Math.min(20,Math.ceil(1.5/Math.abs(k))),p,'Der markierte Punkt gehört zu den gegebenen Werten.');
  if(!d)return {q:`${o.da} ${ist(o)} In jedem Augenblick ist die Änderungsrate ${S(komma(k))}-mal so groß wie der Bestand. Zu Beginn ist der Bestand ${S(a)}. Stelle die Funktionsgleichung von $B$ auf und berechne $B'(0)$.`,sol:[S("B'(t)="+komma(k)+'\\cdot B(t)'),ANS,S('B(t)='+EB(a,k)),...kette("B'(0)",komma(k)+'\\cdot '+a,komma(r))],e:{B:[t=>a*Math.exp(k*t),EB(a,k)],r},graph:bild(t=>a*Math.exp(k*t),[[0,a]])};
  if(d===1)return {q:`${o.da} ${ist(o)} Die Änderungsrate ist immer proportional zum Bestand. Zu Beginn ist der Bestand ${S(a)} und nimmt mit einer Rate von ${S(komma(Math.abs(r)))} ${dat(o)} pro ${o.z} ${up?'zu':'ab'}. Stelle die Funktionsgleichung von $B$ auf.`,sol:["Proportional heißt: $B'(t)=k\\cdot B(t)$",'Setze die Werte zu Beginn ein.'+(up?'':' Bei Abnahme ist die Rate negativ.'),gl(komma(r),'k\\cdot '+a,'{:}\\,'+a),S('k='+komma(k)),ANS,S('B(t)='+EB(a,k))],e:{B:[t=>a*Math.exp(k*t),EB(a,k)]},graph:bild(t=>a*Math.exp(k*t),[[0,a]])};
  const T=R.int(2,8),n=-k*T,F=t=>a*Math.exp(k*(t-T));if(!glatt(n,1)||F(0)>900)return null;
  return {q:`${o.da} ${ist(o)} Die Änderungsrate ist immer proportional zum Bestand. ${gross(nach(T,o))} ist der Bestand ${S(a)} und nimmt gerade mit einer Rate von ${S(komma(Math.abs(r)))} ${dat(o)} pro ${o.z} ${up?'zu':'ab'}. Bestimme $k$ und den Bestand zu Beginn. Stelle dann die Funktionsgleichung von $B$ auf.`,
    sol:["Proportional heißt: $B'(t)=k\\cdot B(t)$",`Setze die Werte zum Zeitpunkt $t=${T}$ ein.`,gl(komma(r),'k\\cdot '+a,'{:}\\,'+a),S('k='+komma(k)),ANS,`Setze $t=${T}$ und $B(${T})=${a}$ ein.`,gl(a,'B(0)\\cdot '+E(k*T),'\\cdot '+E(n)),S('B(0)='+a+E(n)+etwa(F(0))),'Setze ein und fasse die Exponenten zusammen.',S('B(t)='+a+E(n)+'\\cdot '+ex(k,0,'t')),S('='+a+ex(k,n,'t'))],e:{k,B0:[F(0),a+E(n)],B:[F,a+ex(k,n,'t')]},graph:bild(F,[[T,a]],Math.ceil(T*1.4))};
};
BAU.E03=(R,d,i)=>{
  const o=ORTE[i%6],up=o.v>0,s=up?'':'-',a=R.int(2,20)*10;
  if(!d){const T=R.int(2,12),K=s+br(ln(2),T),k=o.v*Math.LN2/T,w=up?2*a:a/2;
    return {q:`${o.da} ${ist(o)} Es gilt ${S('B(t)='+a+'\\cdot e^{kt}')}. ${gross(nach(T,o))} hat sich ${o.B} ${up?'verdoppelt':'halbiert'}. Bestimme $k$ und $B'(0)$.`,sol:[S('B('+T+')='+w),gl(w,a+'\\cdot e^{k\\cdot '+T+'}','{:}\\,'+a),gl(up?2:br(1,2),'e^{k\\cdot '+T+'}',LN),...(up?[]:[`Es gilt ${S(ln(br(1,2))+'=-'+ln(2))}.`]),gl(s+ln(2),'k\\cdot '+T,'{:}\\,'+T),S('k='+K+etwa3(k)),"Es gilt $B'(t)=k\\cdot B(t)$.",S("B'(0)="+K+'\\cdot '+a+etwa(k*a)),`Zu Beginn nimmt ${o.B} mit einer Rate von etwa ${S(rund(Math.abs(k*a)))} ${dat(o)} pro ${o.z} ${up?'zu':'ab'}.`],e:{k:[k,K],r:[k*a,s+br(a+'\\cdot '+ln(2),T)]},graph:zeitBild(o,t=>a*Math.exp(k*t),2*T,[[0,a],[T,w]],'Die Punkte zeigen den Bestand zu Beginn und '+nach(T,o)+'.')}}
  const q=R.pick([2,3,4,5]),t1=R.int(1,4),D=R.int(2,6),t2=t1+D,b=R.int(2,30)*q*(up?1:1),y1=up?b/q*2:b*2,y2=up?b*2:b/q*2,K=s+br(ln(q),D),k=o.v*Math.log(q)/D,f=t=>y1*Math.exp(k*(t-t1));
  if(y1%1||y2%1||f(0)>900)return null;
  const text=`${o.da} ${ist(o)} Es gilt ${S('B(t)=a\\cdot e^{kt}')}. ${gross(nach(t1,o))} ist der Bestand ${S(y1)}, ${nach(t2,o)} ist er ${S(y2)}.`,
    vor=['Setze beide Messwerte ein.','Erste Messung: '+S(y1+'=a\\cdot e^{k\\cdot '+t1+'}'),'Zweite Messung: '+S(y2+'=a\\cdot e^{k\\cdot '+t2+'}'),'Teile die zweite Gleichung durch die erste. Dabei fällt $a$ weg.',gl(up?q:br(1,q),'e^{k\\cdot '+D+'}',LN),...(up?[]:[`Es gilt ${S(ln(br(1,q))+'=-'+ln(q))}.`]),gl(s+ln(q),'k\\cdot '+D,'{:}\\,'+D),S('k='+K+etwa3(k)),"Es gilt $B'(t)=k\\cdot B(t)$."],R2=k*y2,z2=[R2,s+br(y2+'\\cdot '+ln(q),D)],bild=zeitBild(o,f,Math.ceil(t2*1.2),[[t1,y1],[t2,y2]],d===1?'Die Punkte sind die beiden Messungen.':'Gestrichelt ist die Gerade durch beide Messpunkte. Ihre Steigung ist die mittlere Änderungsrate.',d===1?{}:{gr:[{f,from:0,to:Math.ceil(t2*1.2)},{f:t=>y1+(y2-y1)/D*(t-t1),from:t1,to:t2,dash:1}]});
  if(d===1)return {q:text+` Bestimme $k$ und die Änderungsrate zum Zeitpunkt $t=${t2}$.`,sol:[...vor,S("B'("+t2+')='+K+'\\cdot '+y2+etwa(R2)),`${gross(nach(t2,o))} nimmt ${o.B} mit einer Rate von etwa ${S(rund(Math.abs(R2)))} ${dat(o)} pro ${o.z} ${up?'zu':'ab'}.`],e:{k:[k,K],r:z2},graph:bild};
  const M=(y2-y1)/D;if(!glatt(M,1))return null;
  return {q:text+` Berechne die mittlere Änderungsrate zwischen beiden Messungen und die Änderungsrate zum Zeitpunkt $t=${t2}$. Vergleiche.`,sol:['Mittlere Änderungsrate:',S('m=\\frac{B('+t2+')-B('+t1+')}{'+t2+'-'+t1+'}'),S('='+br(y2+'-'+y1,D)+'='+komma(M)),...vor,S("B'("+t2+')='+K+'\\cdot '+y2+etwa(R2)),up?`Am Ende wächst ${o.B} schneller als im Durchschnitt.`:`Am Ende nimmt ${o.B} langsamer ab als im Durchschnitt.`],e:{k:[k,K],r:z2,M},graph:bild};
};
function etwa3(v){return '\\approx '+komma(Math.round(v*1000)/1000)}
const HOCH=[
  {da:'Nach einer Tablette gelangt ein Wirkstoff ins Blut und wird wieder abgebaut.',B:'die Wirkstoffmenge im Blut',bt:'die Wirkstoffmenge im Blut in Milligramm',ein:'Milligramm',z:'Stunde',zn:'Stunden',nx:'t in h'},
  {da:'Nach einem Gewitter steigt das Wasser in einem Bach und sinkt danach wieder.',B:'der Wasserstand',bt:'der Wasserstand über dem normalen Wert in Zentimetern',ein:'Zentimeter',z:'Stunde',zn:'Stunden',nx:'t in h'},
  {da:'Beim Tag der offenen Tür kommen Gäste in die Schule und gehen später wieder.',B:'die Zahl der Gäste',bt:'die Zahl der Gäste in der Schule',ein:'Gäste',z:'Stunde',zn:'Stunden',nx:'t in h'},
  {da:'Eine Warnlampe leuchtet kurz auf und wird dann wieder dunkler.',B:'die Helligkeit',bt:'die Helligkeit in Lumen',ein:'Lumen',z:'Sekunde',zn:'Sekunden',nx:'t in s'}
];
BAU.E05=(R,d,i)=>{
  const o=HOCH[i%4],k=R.pick([.1,.2,.25,.5,1]),a=R.int(1,30)*(k<.3?4:10),P=[0,a],Q=[a,-a*k],T=[-2*a*k,a*k*k],U=[3*a*k*k,-a*k**3],m=-k,p=(P)=>pe(P,m,0,'t'),F=EF(P,m);
  if([...Q,...T,...U].some(c=>!glatt(c,2))||a/k>600||a===20&&k===.5)return null;   // 20t·e^(−0,5t) steht so in einer veröffentlichten Aufgabe
  const G=(n,X)=>S(n+'(t)='+p(X)),nie=`Es gilt ${S(ex(m,0,'t')+'>0')}. Also muss die Klammer $0$ sein.`,A=[...uv(P,m,'t'),...produkt("B'",P,m,'t')],w=2/k,r=-a*Math.exp(-2),bild=(T0,x,text)=>zeitBild(o,F,T0,[[x,F(x)]],text);
  if(!d){const x=1/k,y=a/k;return {q:`${o.da} ${ist(o)} Wann ist ${o.B} am größten, und wie groß ist dieser Wert? Die Ableitungen sind schon gegeben.\n`+G('B',P)+'\n'+G("B'",Q)+'\n'+G("B''",T),
    sol:["Notwendige Bedingung: $B'(t)=0$",f0(p(Q)),nie,gl(poly(Q,'t'),0,'+'+poly([0,-Q[1]],'t')),...(Q[1]===-1?[]:[gl(a,poly([0,-Q[1]],'t'),'{:}\\,'+komma(-Q[1]))]),S('t='+x),"Hinreichende Bedingung: $B'(t)=0$ und $B''(t)\\neq 0$",...stelle("B''",T,m,x,'. Es ist ein Hochpunkt.','<0'),...stelle('B',P,m,x),`Das ist etwa ${S(rund(F(x)))}.`,`Der größte Wert wird ${nach(x,o)} erreicht. Er beträgt etwa ${S(o.ein==='Gäste'?Math.round(F(x)):rund(F(x)))} ${o.ein}.`],e:{t:x,y:[F(x),ce(y,E(-1))]},graph:bild(Math.ceil(4*x),x,'Der markierte Punkt ist der Hochpunkt.')}}
  const zwei=["Der Rückgang ist am stärksten, wenn $B'(t)$ am kleinsten ist.",...A,...produkt("B''",Q,m,'t'),"Notwendige Bedingung: $B''(t)=0$",f0(p(T)),nie,gl(poly(T,'t'),0,'+'+komma(-T[0])),...(T[1]===1?[]:[gl(poly([0,T[1]],'t'),komma(-T[0]),'{:}\\,'+komma(T[1]))]),S('t='+w)];
  if(d===1)return {q:`${o.da} ${ist(o)} Zu welchem Zeitpunkt geht ${o.B} am schnellsten zurück? Berechne auch die Änderungsrate zu diesem Zeitpunkt.\n`+G('B',P),sol:[...zwei,"Hinreichende Bedingung: $B''(t)=0$ und $B'''(t)\\neq 0$",...produkt("B'''",T,m,'t'),...stelle("B'''",U,m,w,". $B'$ hat dort einen Tiefpunkt.",'>0'),...stelle("B'",Q,m,w),`Am stärksten ist der Rückgang ${nach(w,o)}. Die Rate beträgt dann etwa ${S(rund(r))} ${o.ein} pro ${o.z}.`],e:{t:w,y:[r,ce(-a,E(-2))]},graph:bild(Math.ceil(4/k),w,'Im markierten Wendepunkt fällt der Graph am steilsten.')};
  const n=R.pick([1.2,1.4,1.5,1.6,1.8]),Z=n/k;if(!glatt(Z,1)||Z<1)return null;const y=a*(1-n),rr=y*Math.exp(-n);if(!glatt(y,2))return null;
  return {q:`${o.da} ${ist(o)} Beobachtet wird nur der Zeitraum ${S('t\\in [0;'+komma(Z)+']')}. Wann geht ${o.B} in diesem Zeitraum am schnellsten zurück? Berechne auch die Änderungsrate zu diesem Zeitpunkt.\n`+G('B',P),
    sol:[...zwei,`$t=${w}$ liegt nicht im Zeitraum. Vorher ist $B''(t)<0$, also wird $B'(t)$ im ganzen Zeitraum kleiner.`,`Der kleinste Wert liegt am Rand, bei $t=${komma(Z)}$.`,...stelle("B'",Q,m,Z),`Am stärksten ist der Rückgang ${nach(Z,o)}, also am Ende des Zeitraums. Die Rate beträgt dann etwa ${S(rund(rr))} ${o.ein} pro ${o.z}.`],e:{t:Z,y:[rr,ce(y,E(-n))]},graph:zeitBild(o,F,Z,[[Z,F(Z)]],'Am rechten Rand fällt der Graph am steilsten. Der Wendepunkt kommt erst später.')};
};

/* ==== 6 · Begrenztes Wachstum. B(t) = G − D·e^(−kt), D < 0 heißt: Der Bestand fällt auf die Grenze ==== */
const GRENZ=[
  {da:'Eine Flasche Wasser aus dem Kühlschrank steht im warmen Zimmer.',B:'die Temperatur',bt:'die Temperatur des Wassers in Grad Celsius',ein:'Grad Celsius',z:'Minute',zn:'Minuten',nx:'t in min',k:[.04,.05,.1],G:[20,22,24],D:[12,14,15,16,18]},
  {da:'Eine heiße Suppe kühlt in der Küche ab.',B:'die Temperatur',bt:'die Temperatur der Suppe in Grad Celsius',ein:'Grad Celsius',z:'Minute',zn:'Minuten',nx:'t in min',k:[.04,.05,.1],G:[18,20,22],D:[-40,-48,-50,-60,-64]},
  {da:'Der Akku eines Tablets wird geladen.',B:'der Ladestand',bt:'der Ladestand in Prozent',ein:'Prozent',z:'Minute',zn:'Minuten',nx:'t in min',k:[.02,.04,.05],G:[100],D:[60,70,75,80,90]},
  {da:'Eine Sonnenblume wächst bis zu einer festen Höhe.',B:'die Höhe',bt:'die Höhe der Pflanze in Zentimetern',ein:'Zentimeter',z:'Woche',zn:'Wochen',nx:'t in Wochen',k:[.2,.25,.4,.5],G:[160,180,200],D:[120,140,150]},
  {da:'Ein Backofen wird ausgeschaltet und kühlt ab.',B:'die Temperatur im Ofen',bt:'die Temperatur im Ofen in Grad Celsius',ein:'Grad Celsius',z:'Minute',zn:'Minuten',nx:'t in min',k:[.04,.05,.1],G:[20,25],D:[-120,-150,-160,-180]},
  {da:'Ein Becken füllt sich, und der Zufluss wird dabei immer schwächer.',B:'die Wassermenge',bt:'die Wassermenge im Becken in Litern',ein:'Liter',z:'Stunde',zn:'Stunden',nx:'t in h',k:[.1,.2,.25,.4,.5],G:[400,500,600],D:[200,300,320]}
];
const GB=(G,D,m,n=0)=>G+(D>0?'-':'+')+ce(Math.abs(D),ex(m,n,'t')), GRZ=(o,f,T,G,p,text)=>zeitBild(o,f,T,p,text+` Gestrichelt ist die Grenze ${S(G)}.`,{lin:[{y:G,dash:true}]});
BAU.F01=(R,d,i)=>{
  const o=GRENZ[i%6],G=R.pick(o.G),D=R.pick(o.D),k=R.pick(o.k),up=D>0,f=t=>G-D*Math.exp(-k*t),V=up?'steigt':'sinkt',A=Math.abs(D);
  const zu=`Für $t\\to\\infty$ geht ${S(ex(-k,0,'t'))} gegen $0$. Die Grenze ist ${S(G)}.`,T5=Math.min(60,Math.ceil(4/k));
  if(!d)return {q:`${o.da} ${ist(o)} Gib den Wert zu Beginn und die Grenze an, der sich $B(t)$ nähert. Steigt oder sinkt ${o.B}?\n`+S('B(t)='+GB(G,D,-k)),sol:['Setze $t=0$ ein. Es gilt $e^0=1$.',...kette('B(0)',G+(up?'-':'+')+A,G-D),zu,`${gross(o.B)} ${V} von ${S(G-D)} auf fast ${S(G)} ${o.ein}.`],e:{a:G-D,G,v:V},graph:GRZ(o,f,T5,G,[[0,G-D]],'Der Graph beginnt im markierten Punkt.')};
  const n=R.int(1,3);
  if(d===1){const T=n/k,x=A*Math.exp(-n);if(T>60)return null;return {q:`${o.da} ${ist(o)} Gib den Wert zu Beginn und die Grenze an. Wie weit ist ${o.B} ${nach(T,o)} noch von der Grenze entfernt? Gib den Abstand genau und gerundet an.\n`+S('B(t)='+GB(G,D,-k)),
    sol:['Setze $t=0$ ein. Es gilt $e^0=1$.',...kette('B(0)',G+(up?'-':'+')+A,G-D),zu,'Der Abstand zur Grenze ist der Teil mit der e-Funktion.',S(A+hochE(komma(-k)+'\\cdot '+T)+'='+A+E(-n)+etwa(x)),`${gross(nach(T,o))} fehlen noch etwa ${S(rund(x))} ${o.ein} bis zur Grenze.`.replace('fehlen noch',up?'fehlen noch':'sind es noch')],e:{a:G-D,G,x:[x,A+E(-n)]},graph:GRZ(o,f,Math.max(T5,Math.ceil(T*1.2)),G,[[0,G-D],[T,f(T)]],'Der zweite Punkt gehört zum Zeitpunkt '+S('t='+T)+'.')}}
  const s=R.int(1,5),e=k*s,F=t=>G-D*Math.exp(-k*(t-s)),t2=s+n/k,h=hochE((k===1?'-':komma(-k)+'\\cdot ')+'(t-'+s+')'),x=F(t2),b0=F(0);if(t2>50||!glatt(e,2)||up&&b0<0||i%6===1&&b0>100||i%6===4&&b0>250)return null;
  return {q:`${o.da} ${ist(o)} Mia sagt: „Zu Beginn ist der Wert ${S(G-D)}.“ Prüfe das und berechne den Wert zum Zeitpunkt $t=${s}$. Gib auch die Grenze an.\n`+S('B(t)='+G+(up?'-':'+')+A+h),
    sol:['Zu Beginn ist $t=0$.',...kette('B(0)',G+(up?'-':'+')+A+hochE(komma(-k)+'\\cdot (0-'+s+')'),G+(up?'-':'+')+A+E(e)+etwa(b0)),`Setze $t=${s}$ ein. Der Exponent wird $0$.`,...kette('B('+s+')',G+(up?'-':'+')+A,G-D),`Mia hat nicht recht. Der Wert ${S(G-D)} wird erst ${nach(s,o)} erreicht.`,`Für $t\\to\\infty$ geht die e-Funktion gegen $0$. Die Grenze ist ${S(G)}.`],e:{b0:[b0,G+(up?'-':'+')+A+E(e)],a:G-D,G},graph:GRZ(o,F,Math.max(T5,s+5),G,[[0,b0],[s,G-D]],'Die Punkte zeigen den Wert zu Beginn und '+nach(s,o)+'.')};
};
BAU.F02=(R,d,i)=>{
  const o=GRENZ[i%6],G=R.pick(o.G),D=R.pick(o.D),k=R.pick(o.k),up=D>0,a=G-D,f=t=>G-D*Math.exp(-k*t),Bt=GB(G,D,-k),r=k*D;if(!glatt(r,1))return null;
  const ANZ='Ansatz: '+S('B(t)=G-(G-B(0))\\cdot e^{-kt}'),ab0=['Abstand zu Beginn:',...kette('G-B(0)',G+'-'+a,D)],graph=GRZ(o,f,Math.min(60,Math.ceil(4/k)),G,[[0,a]],'Der Graph beginnt im markierten Punkt.'),e={B:[f,Bt]},E1=[ANZ,...ab0,...(up?[]:['Minus eine negative Zahl wird Plus.']),S('B(t)='+Bt)];
  if(!d)return {q:`${o.da} ${ist(o)} Zu Beginn ist der Wert ${S(a)}, und er nähert sich der Grenze ${S(G)}. Der Abstand zur Grenze verkleinert sich mit dem Faktor ${S(ex(-k,0,'t'))}. Stelle die Funktionsgleichung von $B$ auf.`,sol:E1,e,graph};
  if(d===1)return {q:`${o.da} ${ist(o)} Es gilt ${S("B'(t)="+komma(k)+'\\cdot ('+G+'-B(t))')} und ${S('B(0)='+a)}. Stelle die Funktionsgleichung von $B$ auf und berechne $B'(0)$.`,sol:["Vergleiche mit $B'(t)=k\\cdot (G-B(t))$.",S('k='+komma(k)),S('G='+G),...E1,...kette("B'(0)",komma(k)+'\\cdot ('+G+'-'+a+')',komma(r))],e:{...e,r},graph};
  return {q:`${o.da} ${ist(o)} Zu Beginn ist der Wert ${S(a)}, und er nähert sich der Grenze ${S(G)}. Die Änderungsrate ist proportional zum Abstand zur Grenze. Zu Beginn ${up?'steigt':'sinkt'} der Wert mit einer Rate von ${S(komma(Math.abs(r)))} ${dat(o)} pro ${o.z}. Stelle die Funktionsgleichung von $B$ auf.`,sol:["Proportional zum Abstand heißt: $B'(t)=k\\cdot (G-B(t))$",...ab0,'Setze die Rate zu Beginn ein.'+(up?'':' Der Wert sinkt, also ist sie negativ.'),gl(komma(r),'k\\cdot '+kl(D),'{:}\\,'+kl(D)),S('k='+komma(k)),ANZ,S('B(t)='+Bt)],e,graph};
};
BAU.F03=(R,d,i)=>{
  const o=GRENZ[i%6],G=R.pick(o.G),up=GRENZ[i%6].D[0]>0,q=R.pick([2,3,4,5]),T=i%6===3?R.int(2,6):R.int(4,15),z=up?'-':'+';
  if(!d){const D=R.pick(o.D),A=Math.abs(D),y=G-D/q,f=t=>G-D*Math.exp(-Math.log(q)/T*t);if(y%1)return null;
    return {q:`${o.da} ${ist(o)} Es gilt ${S('B(t)='+G+z+A+'e^{-kt}')}. ${gross(nach(T,o))} beträgt der Wert ${S(y)}. Bestimme $k$.`,sol:[`Setze $t=${T}$ und den Wert ${S(y)} ein.`,gl(y,G+z+A+'e^{-k\\cdot '+T+'}','-'+G),gl(y-G,z.replace('+','')+A+'e^{-k\\cdot '+T+'}','{:}\\,'+kl(-D)),gl(br(1,q),'e^{-k\\cdot '+T+'}',LN),`Es gilt ${S(ln(br(1,q))+'=-'+ln(q))}.`,gl('-'+ln(q),'-k\\cdot '+T,'{:}\\,(-'+T+')'),S('k='+br(ln(q),T)+etwa3(Math.log(q)/T))],e:{k:[Math.log(q)/T,br(ln(q),T)]},graph:GRZ(o,f,3*T,G,[[0,G-D],[T,y]],'Die Punkte zeigen den Start und die Messung.')}}
  const w=R.int(1,2),t1=w*T,t2=t1+T,A=R.int(1,8)*(Math.abs(o.D[0])>100?5:2)*q,C=A*q**w,s=up?1:-1,y1=G-s*A,y2=G-s*A/q,K=br(ln(q),T),k=Math.log(q)/T,f=t=>G-s*C*Math.exp(-k*t);
  if(t2>40||C>Math.max(...o.D.map(Math.abs))||up&&G-C<0)return null;
  const an0=`${o.da} ${ist(o)} Der Wert nähert sich der Grenze ${S(G)}. Es gilt ${S('B(t)='+G+z+'C\\cdot e^{-kt}')} mit $k>0$ und $C>0$.`,mess=(b)=>` ${gross(nach(t1,o))} beträgt der Wert ${S(y1)}, ${nach(t2,o)} beträgt er ${S(b)}.`;
  if(d===2&&i%2){const x=G+s*R.int(1,3);
    return {q:an0+mess(x)+' Prüfe, ob beide Messwerte zu diesem Modell passen.',sol:['Betrachte die Seite, auf der die Werte liegen.',`$C\\cdot e^{-kt}$ ist immer positiv. Also ist $B(t)$ immer ${up?'kleiner':'größer'} als ${S(G)}.`,`Der erste Wert passt: ${S(y1+(up?'<':'>')+G)}.`,`Der zweite Wert passt nicht: ${S(x+(up?'>':'<')+G)}.`,'Es gibt kein $k$, das zu beiden Messwerten passt.'],e:{ja:0},graph:GRZ(o,t=>G-s*A*Math.exp(-k*(t-t1)),Math.ceil(t2*1.2),G,[[t1,y1],[t2,x]],'Der Graph geht durch die erste Messung und bleibt auf einer Seite der Grenze. Die zweite Messung liegt auf der anderen Seite.')}}
  const z1=['Berechne die Abstände zur Grenze.',S('|'+y1+'-'+G+'|='+A),S('|'+y2+'-'+G+'|='+A/q),'Setze beide Abstände ein.','Erste Messung: '+S(A+'=C\\cdot e^{-k\\cdot '+t1+'}'),'Zweite Messung: '+S(A/q+'=C\\cdot e^{-k\\cdot '+t2+'}'),'Teile die zweite Gleichung durch die erste. Dabei fällt $C$ weg.',gl(br(1,q),'e^{-k\\cdot '+T+'}',LN),`Es gilt ${S(ln(br(1,q))+'=-'+ln(q))}.`,gl('-'+ln(q),'-k\\cdot '+T,'{:}\\,(-'+T+')'),S('k='+K+etwa3(k))],graph=GRZ(o,f,Math.ceil(t2*1.3),G,[[t1,y1],[t2,y2]],'Die Punkte sind die beiden Messungen.');
  if(d===1)return {q:an0+mess(y2)+' Bestimme $k$.',sol:z1,e:{k:[k,K]},graph};
  return {q:an0+mess(y2)+' Bestimme $k$ und den Wert zu Beginn, falls beide Messwerte zu diesem Modell passen.',sol:[`Beide Werte liegen auf derselben Seite von ${S(G)}, und der Abstand wird kleiner. Das passt.`,...z1,`In ${S(T)} ${o.zn} teilt sich der Abstand durch ${S(q)}. Rechne ${w>1?S(w)+'-mal':'einmal'} zurück.`,...kette('C',A+(w>1?'\\cdot '+q+'^'+w:'\\cdot '+q),C),...kette('B(0)',G+z+C,G-s*C)],e:{ja:1,k:[k,K],a:G-s*C},graph:{...graph,p:[[0,G-s*C],...graph.p]}};
};
BAU.F04=(R,d,i)=>{
  const o=GRENZ[i%6],G=R.pick(o.G),D=R.pick(o.D),A=Math.abs(D),up=D>0,z=up?'-':'+',k=R.pick(o.k),h=1/k,f=t=>G-D*Math.exp(-k*t),e=ex(-k,0,'t'),a=G-D,Bt=S('B(t)='+GB(G,D,-k));
  const T5=Math.min(60,Math.ceil(4/k)),mL=q=>komma(h)+'\\cdot '+ln(q);
  if(d===2){
    const c=up?G+'-z':'z-'+G,Q=br(A,c);
    return {q:`${LK}${o.da} ${ist(o)} Welche Werte $z$ werden zu einem Zeitpunkt $t\\geq 0$ erreicht? Gib diesen Zeitpunkt in Abhängigkeit von $z$ an.\n`+Bt,
      sol:[...kette('B(0)',G+z+A,a),`$B(t)$ ${up?'steigt':'sinkt'} immer weiter und nähert sich ${S(G)}, erreicht diesen Wert aber nie.`,`Erreicht werden alle ${S('z\\in '+(up?iv(a,G,'[',')'):iv(G,a,'(',']')))}.`,'Setze $B(t)=z$ und löse nach $t$ auf.',gl(G+z+A+e,'z','-'+G),...(up?[gl('-'+A+e,'z-'+G,'\\cdot (-1)')]:[]),gl(A+e,c,'{:}\\,'+A),gl(e,br(c,A),LN),gl(lin(-k,0,'t'),ln(br(c,A)),'\\cdot (-'+komma(h)+')'),S('t=-'+komma(h)+'\\cdot '+ln(br(c,A)))],e:{iv:up?[a,G]:[G,a],up,t:v=>-h*Math.log((up?G-v:v-G)/A)},graph:GRZ(o,f,T5,G,[[0,a]],'Erreicht werden alle Werte zwischen dem Start und der Grenze.')};
  }
  const q=R.pick([2,3,4,5,6,8,10,12,15,20]),T=h*Math.log(q),y=G-D/q,r=A/q;if((d===1?r:y)%1||T>55)return null;
  const zeilen=[gl(e,br(1,q),LN),`Es gilt ${S(ln(br(1,q))+'=-'+ln(q))}.`,gl(lin(-k,0,'t'),'-'+ln(q),'{:}\\,('+komma(-k)+')'),S('t='+mL(q)+etwa(T))],graph=GRZ(o,f,Math.max(T5,Math.ceil(T*1.2)),G,[[0,a],[T,y]],d?'Ab dem zweiten Punkt ist der Abstand klein genug.':'Im zweiten Punkt ist der gesuchte Wert erreicht.');
  if(!d)return {q:`${o.da} ${ist(o)} Nach welcher Zeit beträgt der Wert ${S(y)}?\n`+Bt,sol:[gl(G+z+A+e,y,'-'+G),gl((up?'-':'')+A+e,y-G,'{:}\\,'+kl(-D)),...zeilen,`Der Wert ${S(y)} wird nach etwa ${S(rund(T))} ${o.zn} erreicht.`],e:{t:[T,mL(q)]},graph};
  if(q<5)return null;
  return {q:`${o.da} ${ist(o)} Ab welchem Zeitpunkt unterscheidet sich der Wert um höchstens ${S(r)} ${o.ein} von der Grenze ${S(G)}?\n`+Bt,sol:['Der Abstand zur Grenze ist '+S(A+e)+'. Er wird immer kleiner.',`Berechne, wann er genau ${S(r)} beträgt.`,gl(A+e,r,'{:}\\,'+A),...zeilen,`Ab etwa ${S(rund(T))} ${o.zn} ist der Unterschied höchstens ${S(r)} ${o.ein}.`],e:{t:[T,mL(q)]},graph};
};
const gleich=t=>t.sol.filter(z=>z[0]==='$').join()||t.q;                       // gleiche Rechnung
return {types,blocks,AB,VERF,...MTR.blatt({types,BAU,grund:['T5','T13','T6','T12'],gleich,AB,passt})};
})();
if(typeof module!=='undefined')module.exports=MT;
