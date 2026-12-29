/* #13 · Integralrechnung. Kennungen wie im Katalog (A01 …), gebaut ist der Kern. Festlegungen: regeln/integrale.md
   Aufgabe: { typ, q (erste Zeile Auftrag), sol (Zeilen), e (Ergebnisse für antworten.js), graph (Bild am Ende der Lösung), blatt (Bilder, die zur Aufgabe gehören) }
   Ein Bild ist { xs, gr: [{ f, from, to, name, at }], fl: [{ f, g, from, to, v }], p: [Punkte], … }, gezeichnet wird es in bilder.js.
   Eine 1 am Ende heißt Zusatz: nur im Leistungskurs Kern oder in der Schule selten (B01). Diese Typen stehen unter „Weitere Aufgaben“ und kommen in „Gemischt“ nicht vor.
   Neue Typen immer HINTEN an die Liste types anhängen: Ihre Stelle steckt in der Blattnummer. */
var MT=(function(){
'use strict';
const MTR=typeof MTP!=='undefined'?MTP:require('../../shared/polynom.js');
const blocks=['Gemischt','Bestand und Rate','Stammfunktionen','Integral und Hauptsatz','Flächen berechnen','Mittelwerte','Rotationskörper (Leistungskurs)'];
const AB=20;
const types=[
  [1,'A01','Änderung aus Zeitabschnitten',['Was bedeutet es, wenn jede Minute oder jede Stunde gleich viel dazukommt?','Welcher Abschnitt vergrößert den Bestand, welcher verkleinert ihn?','Passen die Zeitangaben schon zur Einheit der Rate?'],'Addiere nie die Raten allein. Eine Rate wirkt so lange, wie der Abschnitt dauert.'],
  [1,'A02','Endbestand berechnen',['Was war schon vor der Änderung da?','Berechne erst, was insgesamt dazukommt oder weggeht.','Welche zwei Figuren schließt der Graph mit der Zeitachse ein?'],'Der Anfangsbestand kommt genau einmal vor, auch bei mehreren Abschnitten.'],
  [1,'A04','Reichen die Angaben?',['Welche zwei Angaben brauchst du für einen Endbestand?','Was könnte die Rate zwischen den beiden Messungen tun?','Muss die Rate gleichmäßig steigen? Was wäre, wenn sie erst langsam und dann schnell steigt?'],'Zwei Messungen sagen nichts darüber, was dazwischen passiert.'],
  [3,'B01','Integral aus Flächen',['Ein Integral kann negativ sein. Wann ist das so?','Aus welchen Figuren besteht die Fläche, und auf welcher Seite der x-Achse liegen sie?','Eine Strecke kreuzt die x-Achse. An welcher Stelle?'],'Das Integral ist nicht dasselbe wie der Flächeninhalt. Ein Flächeninhalt ist nie negativ.',1],
  [3,'B02','Untersumme und Obersumme',['Wie hoch darf ein Rechteck sein, damit es ganz unter dem Graphen bleibt?','Der Graph fällt. An welchem Rand eines Streifens ist er am niedrigsten?','Muss der kleinste Wert eines Streifens immer am Rand liegen?'],'Die Streifen sind nicht immer $1$ breit. Prüfe die Breite, bevor du multiplizierst.'],
  [3,'B04','Integrale zusammensetzen',['Zeichne die Grenzen auf einen Zahlenstrahl. Was fällt dir auf?','Welches Intervall ist das große, welches ein Teil davon?','Stell dir die Grenzen als Orte vor. Auf welchem Weg kommst du von der unteren zur oberen Grenze?'],'Die untere Grenze ist nicht immer die kleinere Zahl. Dann musst du auf das Vorzeichen achten.'],
  [3,'B05','Faktoren und Summen im Integral',['Was passiert mit einer Fläche, wenn alle y-Werte mit derselben Zahl multipliziert werden?','Welches Integral gehört zu $f$ und welches zu $g$?','Wie sieht der Graph aus, der zu der Zahl ohne $f(x)$ gehört?'],'Eine Zahl ohne $f(x)$ zählt nicht einfach einmal. Auch sie steht im ganzen Intervall.'],
  [2,'C01','Stammfunktion überprüfen',['Was muss herauskommen, wenn du $F$ ableitest?','Leite $F$ ab und vergleiche jeden Summanden. Wo passt es nicht?','$F$ ist ein Produkt. Welche Ableitungsregel brauchst du?'],'Vergleiche nicht $F(x)$ mit $f(x)$. Erst die Ableitung von $F$ muss passen.'],
  [2,'C02','Potenzen und Summen integrieren',['Beim Ableiten wird der Exponent um $1$ kleiner. Was passiert beim Integrieren?','Jeder Summand wird für sich integriert. Was wird aus einer Zahl ohne $x$?','Einen Bruch kannst du nicht direkt integrieren. Wie machst du daraus eine Summe von Potenzen?'],'Zähler und Nenner darfst du nie einzeln integrieren. Auch bei Produkten geht das nicht.'],
  [2,'C03','Alle Stammfunktionen angeben',['Wie viele Funktionen haben dieselbe Ableitung?','Worin können sich zwei Stammfunktionen von $f$ unterscheiden?','Der Graph hat bei $0$ eine Lücke. Hängen die beiden Teile zusammen?'],'Ein Beispiel genügt hier nicht. Ohne $C$ fehlen unendlich viele Stammfunktionen.'],
  [2,'C04','Stammfunktion durch einen Punkt',['Welche Zahl in der Stammfunktion ist noch frei?','Der Punkt nennt dir einen x-Wert und den passenden y-Wert von $F$. Was ist dann noch unbekannt?','Der x-Wert ist negativ. Setze ihn in Klammern.'],'Der y-Wert des Punkts ist nur dann gleich $C$, wenn der Punkt auf der y-Achse liegt.'],
  [2,'C05','Lineare innere Funktion',['Leite $e^{2x}$ einmal ab. Welcher Faktor ist zu viel?','Leite die Klammer mit dem neuen Exponenten zur Probe ab. Welche Faktoren entstehen?','Behandle die beiden Summanden getrennt. Jeder hat seine eigene innere Funktion.'],'Beim Ableiten wird mit der inneren Ableitung multipliziert, beim Integrieren durch sie geteilt.'],
  [2,'C06','Wurzeln integrieren (Leistungskurs)',['Welcher Exponent gehört zu einer Quadratwurzel?','Die Wurzel steht im Nenner. Was bedeutet das für den Exponenten?','Wie wird aus dem Bruch eine Summe von Potenzen?'],'Durch einen Bruch teilst du, indem du mit dem Kehrwert multiplizierst.',1],
  [2,'C07','Sinus und Kosinus integrieren (Leistungskurs)',['Welche Funktion hat beim Ableiten den Sinus oder den Kosinus als Ergebnis?','Leite deinen Vorschlag zur Probe ab. Welcher Faktor entsteht?','Behandle Sinus und Kosinus getrennt.'],'Das Minus gehört zur Stammfunktion des Sinus, nicht zu der des Kosinus.',1],
  [3,'D01','Den Hauptsatz erklären',['Welche Form hat der Streifen, der dazukommt?','Wie hoch ist der Streifen am linken und am rechten Rand?','Zwischen welchen zwei Rechtecken liegt der Zuwachs?'],'Die Höhe des Streifens ist etwas anderes als die ganze Fläche unter dem Graphen.'],
  [3,'D02','Bestimmte Integrale berechnen',['Welche Zahl steht oben am Integralzeichen, welche unten?','Eine Grenze ist negativ. Setze sie in Klammern.','Welche Zahl ist hier die obere Grenze? Sie muss nicht die größere sein.'],'Setze die Grenzen in $F$ ein und nicht in $f$.'],
  [3,'D03','Integralfunktion aufstellen',['Die obere Grenze ist hier keine Zahl. Was setzt du also ein?','Welchen Wert muss $J$ an der unteren Grenze haben?','Behandle $a$ wie eine Zahl. Was wird abgezogen?'],'Bei einer Integralfunktion gibt es kein freies $C$. Die untere Grenze legt die Konstante fest.'],
  [3,'D04','Graph der Integralfunktion zeichnen',['Wie viel Fläche kommt mit jeder Einheit dazu?','Was passiert mit $J$, wenn $f$ unter der Achse liegt?','Wo hört $J$ auf zu steigen oder zu fallen?'],'Die Höhe von $f$ ist nicht der y-Wert von $J$. Sie ist seine Steigung.'],
  [3,'D07','Graphen von f und F zuordnen',['Was sagt das Vorzeichen von $f$ über $F$?','An welchen Stellen ist die Steigung von $F$ null?','Eine Funktion ist die Ableitung der anderen. Wo hat die Ableitung Nullstellen?'],'Ein Hochpunkt von $f$ ist kein Hochpunkt von $F$.'],
  [4,'E01','Fläche ohne Seitenwechsel',['Liegt der Graph im Intervall über oder unter der x-Achse?','Das Integral wird hier negativ. Was heißt das für den Flächeninhalt?','Berührt der Graph die x-Achse nur, oder geht er hindurch?'],'Das Ergebnis des Integrals ist nur dann schon der Flächeninhalt, wenn der Graph über der x-Achse liegt.'],
  [4,'E02','Fläche mit Seitenwechsel',['Warum darfst du nicht einfach von der linken bis zur rechten Grenze integrieren?','Wo schneidet der Graph die x-Achse? Liegt die Stelle im Intervall?','Wie viele Teilflächen gibt es?'],'Rechnest du über die Nullstelle hinweg, heben sich Teile der Fläche gegenseitig auf.'],
  [4,'E03','Eingeschlossene Fläche',['Es sind keine Grenzen angegeben. Welche Stellen begrenzen die Fläche?','An den Grenzen ist der y-Wert null. Welche Gleichung gehört dazu?','Zwischen je zwei benachbarten Nullstellen liegt ein Flächenstück. Wie viele sind es?'],'Setze die Nullstellen in $F$ ein. In $f$ käme immer null heraus.'],
  [4,'F01','Fläche zwischen zwei Graphen',['Wie groß ist der Abstand der beiden Graphen an einer Stelle?','Welcher Graph liegt im Intervall oben?','Haben die Graphen gemeinsame Punkte? Was passiert dort mit der Reihenfolge?'],'Beim Abziehen von $g(x)$ gehört der ganze Term in eine Klammer.'],
  [4,'F02','Eingeschlossene Fläche zweier Graphen',['An den Rändern der Fläche treffen sich die Graphen. Was gilt dort für die y-Werte?','Bringe alles auf eine Seite. Welche Lösungsformel passt dann?','Welche Summanden kommen in beiden Funktionen vor? Was wird daraus in der Differenz?'],'Die Grenzen sind die x-Werte der Schnittpunkte und nicht die Nullstellen von $f$ oder $g$.'],
  [4,'F03','Graphen, die sich kreuzen',['Links und rechts vom Schnittpunkt liegt nicht derselbe Graph oben. Was folgt daraus?','Suche zuerst alle Schnittstellen. Welche davon liegen im Intervall?','In wie viele Stücke musst du die Fläche zerlegen?'],'Auch wenn ein Teilintegral negativ ist, wird sein Flächeninhalt addiert.'],
  [4,'F05','Fläche mit Tangente',['Sieh dir das Bild an. Ab welcher Stelle begrenzt die Tangente die Fläche?','Für die Tangente brauchst du ihre Steigung und einen Punkt. Woher bekommst du beide?','Welche Figur bilden die beiden Tangenten mit der x-Achse?'],'Integriere nicht über das ganze Intervall die Differenz von Graph und Tangente. Ein Teil der Tangente liegt unter der x-Achse.'],
  [4,'E08','Flächen bei e-Funktionen',['Kann $e^x$ null oder negativ werden?','An welcher Stelle ist $e^x$ genau so groß wie die Zahl, die abgezogen wird?','$F$ ist ein Produkt. Was heißt das für die Ableitung? Welcher der beiden Faktoren von $f$ kann null werden?'],'$F(0)$ ist hier nicht null, denn $e^0=1$.'],
  [5,'G01','Mittelwert einer Funktion',['Stell dir ein Rechteck vor, das dasselbe Integral ergibt. Wie breit ist es?','Welche beiden Zahlen teilst du am Ende durcheinander?','Was sagt ein negativer y-Wert über den Durchschnitt?'],'Teile durch die Breite des Intervalls und nicht durch die obere Grenze.'],
  [5,'G02','Mittelwert über mehrere Phasen',['Wie viel kommt in jeder Phase zusammen?','Die Phasen dauern verschieden lang. Welche zählt deshalb mehr?','Zeichne die Rate über der Zeit. Welche Figuren entstehen?'],'Das Mittel der beiden Raten stimmt nur, wenn die Phasen gleich lang sind. Auch eine Pause zählt zur Dauer.'],
  [5,'G03','Mittelwert oder mittlere Änderungsrate?',['Welche Einheit hat das Ergebnis?','Verläuft der Graph zwischen den Rändern gerade?','Stelle für beide Größen einen Term auf und vergleiche.'],'Zwei Messwerte am Rand sagen nichts darüber, wie es dazwischen aussah.'],
  [6,'H01','Radius und Ansatz für das Volumen',['Schneide den Körper in Gedanken senkrecht zur x-Achse. Welche Form siehst du?','Kann ein Radius negativ sein?','Was ist gegeben: der Radius oder der Durchmesser?'],'Quadriert wird der ganze Radius. Setze ihn deshalb in Klammern.',1],
  [6,'H02','Volumen eines Rotationskörpers',['Welchen Radius hat jeder Querschnitt?','Erst quadrieren, dann integrieren. Wie sieht der Term danach aus?','Was passiert mit einer Wurzel beim Quadrieren?'],'Vergiss $\\pi$ am Ende nicht. Es steht vor dem Integral.',1],
  [6,'H03','Rotationskörper mit Loch',['Welcher Graph liegt weiter von der x-Achse entfernt?','Jeder Querschnitt ist ein Kreisring. Wie berechnest du seinen Flächeninhalt?','Liegt die x-Achse innerhalb oder außerhalb der Fläche?'],'$(f(x))^2-(g(x))^2$ ist nicht dasselbe wie $(f(x)-g(x))^2$.',1],
  [6,'H04','Zusammengesetzte Drehkörper',['Aus welchen bekannten Körpern besteht das Ganze?','Wie lang ist der spitze Teil?','Welche Teile kannst du zusammenfassen?'],'Die Stelle auf der x-Achse ist nicht die Länge eines Teils. Rechne die Länge zuerst aus.',1],
  [1,'I01','Bestandsfunktion aufstellen',['Wie viel ist zur Zeit $t=0$ schon da?','Welche Funktion hat $r(t)$ als Ableitung?','Statt des Anfangsbestands kennst du einen späteren Wert. Welche Unbekannte findest du damit?'],'Die Rate allein beschreibt nur die Änderung. Ohne den Anfangsbestand fehlt ein Teil.'],
  [1,'I02','Zufluss und Abfluss',['Beides passiert gleichzeitig. Was bleibt pro Zeiteinheit übrig?','Der Zufluss hängt von der Zeit ab. Wie sieht der Term für den Unterschied aus?','Vergleiche die Zeiteinheiten der beiden Raten.'],'Ziehe die Raten nur voneinander ab, wenn sie dieselbe Einheit haben.'],
  [1,'I03','Wann ist eine Menge erreicht?',['Gesucht ist hier eine Zeit und keine Menge.','Du bekommst eine quadratische Gleichung. Passen beide Lösungen?','Kann der Bestand denselben Wert zweimal haben?'],'Setze den Zielwert für den Bestand ein und nicht für die Rate.'],
  [1,'I04','Weg und Ortsänderung',['Stell dir einen Schrittzähler vor. Zählt er rückwärts, wenn du umkehrst?','Bei welcher Geschwindigkeit kehrt die Bewegung um?','In wie viele Abschnitte zerfällt die Fahrt?'],'Das Integral der Geschwindigkeit ist die Ortsänderung. Der Weg kann viel länger sein.'],
  [1,'I07','Ein Integral in Worte fassen',['Welche Einheit entsteht, wenn du eine Rate mit einer Zeit multiplizierst?','Welche Bedeutung hat die Zahl vor dem Integral?','Welche beiden Mengen werden hier verglichen?'],'Antworte nicht mit „die Fläche unter dem Graphen“. Gefragt ist die Bedeutung in der Situation.'],
].map(([block,id,name,tip,trap,zusatz],i)=>({block,id,name,tip,trap,choice:AB+i,kern:!zusatz}));
const {S,STR,komma,betrag,zt,summe,term,setz,an,abl,plus,durch,em,passt,nz,kette:kette0,eine,gl,pkt,iv,inIv,und,pq,NULLP,loese}=MTR.hilfen(60);
const BAU={};
/* Rechenkette ohne „(-4) = -4“ */
const ohne=z=>z.filter((s,i)=>s!==z[i-1]&&s!=='('+z[i+1]+')'), kette=(l,...z)=>kette0(l,...ohne(z.map(String)));
const wert=(n,k,x)=>x===0?[S(n+'(0)='+zt(k[0]||0))]:kette(n+'('+zt(x)+')',setz(k,x),zt(an(k,x)));

/* ---- Schreibhilfen zum Integral ---- */
const auf=k=>[0,...k.map((c,e)=>c/(e+1))];                                      // Stammfunktion ohne Konstante
const intk=(k,a,b)=>an(auf(k),b)-an(auf(k),a);
const mitT=s=>s.replace(/x(?![a-z]|-Achse)/g,'t');                                       // nicht in \text und „x-Achse“
const viele=t=>/[+-]/.test(t.slice(1).replace(/\{[^{}]*\}/g,''))||t[0]==='-';                       // Summe: im Integral in Klammern
const integ=(a,b,t,v='x')=>'\\int_{'+(typeof a==='string'?a:zt(a))+'}^{'+(typeof b==='string'?b:zt(b))+'}'+(viele(t)?'('+t+')':t)+'\\,d'+v;
const groß=s=>'$\\displaystyle '+s+'$';                                          // Integral allein in einer Zeile der Aufgabe
const kz=v=>v<0?'('+zt(v)+')':zt(v);                                             // Zahl hinter einem Rechenzeichen
const minus=(a,b)=>zt(a)+'-'+kz(b), gross=s=>s[0].toUpperCase()+s.slice(1);
/* Hauptsatz: Stammfunktion, beide Werte, Differenz. links steht vor dem ersten =, F ist die Stammfunktion */
function haupt(links,F,a,b,n='F'){
  const A=an(F,a),B=an(F,b);
  return [...wert(n,F,b),...wert(n,F,a),...kette(links,n+'('+zt(b)+')-'+n+'('+zt(a)+')',minus(B,A),zt(B-A))];
}
const FE=v=>'Der Flächeninhalt beträgt '+S(zt(v))+' FE.';
const glatt=v=>Math.abs(v*60-Math.round(v*60))<1e-7;                             // Nenner höchstens 60
const poly=k=>x=>k.reduce((s,c,e)=>s+c*x**e,0);
const minusK=(p,q)=>Array.from({length:Math.max(p.length,q.length)},(_,i)=>(p[i]||0)-(q[i]||0));

/* ---- Situationen mit Bestand und Rate: [Verb, Rest] für Zunahme und Abnahme. klein = kleinere Zeiteinheit ---- */
const ORTE=[
  {da:'Im Schulgarten steht eine Regentonne.',was:'die Wassermenge in der Tonne',in:'In der Tonne',ein:'Liter',zeit:'Minute',klein:'Sekunden',rein:['laufen','hinein'],raus:['laufen','heraus'],r:[2,12,1],B:[40,150]},
  {da:'Auf einem Hof steht ein Silo für Getreide.',was:'die Getreidemenge im Silo',in:'Im Silo',ein:'Tonnen',zeit:'Stunde',klein:'Minuten',rein:['kommen','dazu'],raus:['werden','abgeholt'],r:[6,24,6],B:[80,200]},
  {da:'Bei einem Stadtfest werden die Menschen am Eingang gezählt.',was:'die Zahl der Menschen auf dem Fest',in:'Auf dem Fest',ein:'Menschen',zeit:'Stunde',klein:'Minuten',rein:['kommen','an'],raus:['gehen','nach Hause'],r:[60,240,60],B:[500,900]},
  {da:'Ein Becken im Freibad wird gereinigt und neu befüllt.',was:'die Wassermenge im Becken',in:'Im Becken',ein:'Kubikmeter',zeit:'Stunde',klein:'Minuten',rein:['fließen','hinein'],raus:['fließen','ab'],r:[12,60,12],B:[200,400]},
  {da:'Ein Haus hat eine Solaranlage mit Stromspeicher.',was:'die gespeicherte Energie',in:'Im Speicher',ein:'Kilowattstunden',zeit:'Stunde',klein:'Minuten',rein:['kommen','dazu'],raus:['werden','verbraucht'],r:[2,8,1],B:[20,40]}
];
const rate=(R,o)=>R.int(o.r[0]/o.r[2],o.r[1]/o.r[2])*o.r[2];
const zeitW=(T,w)=>T+' '+w+(T===1||/n$/.test(w)?'':'n');
const phase=(o,r,T,dann,klein)=>`${dann?dann+' ':''}${(r>0?o.rein:o.raus)[0]} ${klein?T+' '+klein:zeitW(T,o.zeit)} lang ${Math.abs(r)} ${o.ein} pro ${o.zeit} ${(r>0?o.rein:o.raus)[1]}.`;
const aendert=(o,D)=>D?`${gross(o.was)} nimmt um ${S(komma(Math.abs(D)))} ${o.ein} ${D>0?'zu':'ab'}.`:`${gross(o.was)} ist am Ende so groß wie am Anfang.`;
const start0=(o,B)=>`${o.in} ${B===1?'ist':'sind'} am Anfang ${B} ${o.ein}.`;
/* Rechtecke unter der Rate: [[Rate, Dauer], …] */
const stufen=(o,P,text)=>{let t=0;const T=P.map(([r,d])=>[t,t+=d,r]);return {xs:[0,t],nx:o.zeit==='Minute'?'t in min':'t in h',ny:'Rate',gr:T.map(([a,b,r])=>({f:()=>r,from:a,to:b,w:6})),fl:T.map(([a,b,r])=>({f:()=>r,from:a,to:b,v:r})),text}};
const RTEXT='Jedes Rechteck steht für einen Zeitabschnitt: Die Höhe ist die Rate, die Breite ist die Dauer. Grün kommt dazu, orange geht weg.';

/* ---- A01 · Änderung aus Zeitabschnitten ---- */
const bilanz=P=>kette('\\Delta B',summe(P.map(([r,T],i)=>[1,(r<0?'(-'+-r+')':r)+'\\cdot '+(T%1?betrag(T):T)])),summe(P.map(([r,T])=>[r*T,betrag(r*T)])),zt(P.reduce((s,[r,T])=>s+r*T,0)));
BAU.A01=(R,d,i)=>{
  const o=ORTE[i%5],frage=` Um wie viel ändert sich ${o.was} insgesamt?`;
  let P,q,z=[];
  if(!d){const r=rate(R,o)*(i%3===2?-1:1),T=R.int(2,8);P=[[r,T]];q=o.da+' Es '+phase(o,r,T)+frage.replace(' insgesamt','')}
  else{
    const v=R.sign();
    if(d===1){P=[[v*rate(R,o),R.int(2,6)],[-v*rate(R,o),R.int(2,6)]];q=o.da+' '+phase(o,...P[0],'Zuerst')+' '+phase(o,...P[1],'Danach')+frage}
    else{
      const u=ORTE[[0,1,2,3][i%4]],m=R.shuffle([10,15,20,30,40,45]).slice(0,2);
      P=[[v*rate(R,u),m[0]/60],[-v*rate(R,u),m[1]/60]];
      if(P.some(([r,T])=>(r*T)%1))return null;
      q=u.da+' '+phase(u,P[0][0],m[0],'Zuerst',u.klein)+' '+phase(u,P[1][0],m[1],'Danach',u.klein)+` Um wie viel ändert sich ${u.was} insgesamt?`;
      z=m.map((x,j)=>(j?'Danach: ':'Zuerst: ')+S(x+'\\text{ '+(u.klein==='Minuten'?'min':'s')+'}='+betrag(x/60)+'\\text{ '+(u.klein==='Minuten'?'h':'min')+'}'));
      const D=P.reduce((s,[r,T])=>s+r*T,0);if(!D)return null;
      return {q,sol:[`Rechne die Dauer um. Die Rate gilt pro ${u.zeit}.`,...z,'Änderung $\\Delta B$: Rate mal Dauer',...bilanz(P),aendert(u,D)],e:{D,ein:u.ein},graph:stufen(u,P,RTEXT)};
    }
  }
  const D=P.reduce((s,[r,T])=>s+r*T,0);if(!D)return null;
  return {q,sol:['Änderung $\\Delta B$: Rate mal Dauer',...bilanz(P),aendert(o,D)],e:{D,ein:o.ein},graph:stufen(o,P,RTEXT)};
};
/* ---- A02 · Endbestand ---- */
BAU.A02=(R,d,i)=>{
  const o=ORTE[[0,1,3,4,2][i%5]],B=R.int(o.B[0]/10,o.B[1]/10)*10;
  if(d<2){
    const v=R.sign(),P=d?[[v*rate(R,o),R.int(2,6)],[-v*rate(R,o),R.int(2,6)]]:[[v*rate(R,o),R.int(2,6)]],D=P.reduce((s,[r,T])=>s+r*T,0),E=B+D;
    if(!D||P.some((_,j)=>B+P.slice(0,j+1).reduce((s,[r,T])=>s+r*T,0)<5))return null;
    return {q:o.da+' '+start0(o,B)+' '+(d?phase(o,...P[0],'Zuerst')+' '+phase(o,...P[1],'Danach'):phase(o,...P[0],'Dann'))+` Wie viele ${o.ein} sind es am Ende?`,
      sol:['Änderung $\\Delta B$: Rate mal Dauer',...bilanz(P),'Endbestand: Anfangsbestand plus Änderung',...kette('B',B+(D<0?'-':'+')+Math.abs(D),E),`${o.in} sind am Ende ${S(E)} ${o.ein}.`],e:{E,ein:o.ein},graph:stufen(o,P,RTEXT+' Der Anfangsbestand kommt noch dazu.')};
  }
  const u=ORTE[[0,1,3][i%3]],a=R.int(2,5),b=R.int(2,4),st=u.r[2]===1?1:u.r[2]/2,h=R.int(2,6)*st*2,g=R.int(1,4)*st*2,D=a*h/2-b*g/2,v=R.sign(),K='Rate in '+u.ein+' pro '+u.zeit;
  if(!D||D%1||B+v*a*h/2<5||a*h>180)return null;
  const f=x=>v*(x<=a?h-h*x/a:-g*(x-a)/b),E=B+v*D;
  const bild={xs:[0,a+b],nx:u.zeit==='Minute'?'t in min':'t in h',ny:'Rate',gr:[{f,from:0,to:a+b,w:6}],p:[[0,v*h],[a,0],[a+b,-v*g]]};
  return {q:`${u.da} ${start0(u,B)} Der Graph zeigt, wie schnell sich ${u.was} ändert (${K}). Er besteht aus zwei Strecken durch die Punkte ${pkt('',0,v*h)}, ${pkt('',a,0)} und ${pkt('',a+b,-v*g)}. Wie viele ${u.ein} sind es am Ende?`,
    sol:['Die Änderung ist die Fläche zwischen Graph und Zeitachse.',`Dreieck von $0$ bis $${a}$, ${v>0?'über':'unter'} der Achse:`,...kette('A_1','\\frac{1}{2}\\cdot '+a+'\\cdot '+h,a*h/2),`Dreieck von $${a}$ bis $${a+b}$, ${v>0?'unter':'über'} der Achse:`,...kette('A_2','\\frac{1}{2}\\cdot '+b+'\\cdot '+g,b*g/2),
      'Über der Achse nimmt der Bestand zu, darunter ab.',...kette('\\Delta B',v>0?a*h/2+'-'+b*g/2:'-'+a*h/2+'+'+b*g/2,v*D),...kette('B',B+plus(v*D),E),`${u.in} sind am Ende ${S(E)} ${u.ein}.`],e:{E,ein:u.ein},blatt:[bild],
    graph:{...bild,fl:[{f,from:0,to:a,v},{f,from:a,to:a+b,v:-v}],text:'Grün nimmt der Bestand zu, orange nimmt er ab.'}};
};
/* ---- A04 · Reichen die Angaben? ---- */
BAU.A04=(R,d,i)=>{
  const o=ORTE[[0,1,3,4,2][(i>>1)%5]];
  if(!d){
    const r=rate(R,o)*(R.int(0,2)?1:-1),T=R.int(2,8),D=r*T,da=i%2,B=R.int(o.B[0]/10,o.B[1]/10)*10;if(B+D<5)return null;
    return {q:`${o.da} ${da?start0(o,B)+' '+phase(o,r,T,'Dann'):'Es '+phase(o,r,T)} Lässt sich berechnen, wie viele ${o.ein} es danach sind? Begründe.`,
      sol:['Änderung $\\Delta B$: Rate mal Dauer',...bilanz([[r,T]]),...(da?['Der Anfangsbestand ist bekannt.',...kette('B',B+plus(D),B+D),`Ja. Es sind danach ${S(B+D)} ${o.ein}.`]:['Endbestand: Anfangsbestand plus Änderung','Der Anfangsbestand ist nicht angegeben.',`Nein. Bekannt ist nur, dass ${o.was} um ${S(Math.abs(D))} ${o.ein} ${D>0?'zunimmt':'abnimmt'}.`])],e:{ja:da,D},graph:stufen(o,[[r,T]],'Das Rechteck zeigt nur die Änderung. Den Anfangsbestand sieht man hier nicht.')};
  }
  if(d===1){
    const r=rate(R,o),T=R.pick([2,4,6]),h=rate(R,o),a=r*T,b=T*h/2,f=x=>r+h*(1-Math.abs(x-T/2)/(T/2));
    return {q:`${o.da} Am Anfang sind es $0$ ${o.ein}. Zu Beginn und nach ${zeitW(T,o.zeit)} wird jeweils eine Rate von ${r} ${o.ein.replace(/er$/,'ern')} pro ${o.zeit} gemessen. Zeige mit zwei verschiedenen Verläufen der Rate, dass der Endbestand damit nicht festliegt.`,
      sol:[`Erster Verlauf: Die Rate bleibt immer bei ${S(r)}.`,...kette('B_1',r+'\\cdot '+T,a),`Zweiter Verlauf: Die Rate steigt bis zur Mitte gleichmäßig auf ${S(r+h)} und sinkt dann wieder auf ${S(r)}. Zum Rechteck kommt ein Dreieck dazu.`,...kette('B_2',a+'+\\frac{1}{2}\\cdot '+T+'\\cdot '+h,a+'+'+b,a+b),`Möglich sind zum Beispiel ${S(a)} oder ${S(a+b)} ${o.ein}. Der Endbestand liegt nicht fest.`],e:{},
      graph:{xs:[0,T],nx:o.zeit==='Minute'?'t in min':'t in h',ny:'Rate',gr:[{f:()=>r,from:0,to:T,w:6},{f,from:0,to:T,w:6}],fl:[{f:()=>r,from:0,to:T,v:1},{f,g:()=>r,from:0,to:T,v:-1}],p:[[0,r],[T,r]],text:'Beide Verläufe gehen durch dieselben zwei Messpunkte. Beim zweiten kommt die orange Fläche dazu.'}};
  }
  const st=Math.max(1,o.r[2]/6),M=R.int(1,5)*4*st,T=R.pick([2,4,6,8]),u=M/4,x=T/2,A=T*M/2,B1=x*u/2,B2=x*(u+M)/2,f=t=>t<=x?u*t/x:u+(M-u)*(t-x)/x;
  if([A,B1,B2].some(v=>v%1)||M>240)return null;
  return {q:`${o.da} Am Anfang sind es $0$ ${o.ein}. In ${zeitW(T,o.zeit)} steigt die Rate ohne Sprung von $0$ auf ${M} ${o.ein} pro ${o.zeit}. Lena behauptet: „Dann sind es am Ende immer ${A} ${o.ein}.“ Beurteile die Behauptung mit einem Gegenbeispiel. Wann hätte Lena recht?`,
    sol:['Lena rechnet mit einer Rate, die gleichmäßig steigt. Dann entsteht ein Dreieck.',...kette('B_1','\\frac{1}{2}\\cdot '+T+'\\cdot '+M,A),`Gegenbeispiel: Die Rate steigt bis zur Mitte nur auf ${S(u)} und danach schneller auf ${S(M)}. Es entstehen ein Dreieck und ein Trapez.`,...kette('B_2','\\frac{1}{2}\\cdot '+x+'\\cdot '+u+'+'+x+'\\cdot \\frac{'+u+'+'+M+'}{2}',B1+'+'+B2,B1+B2),`Die Behauptung ist falsch, denn hier sind es nur ${S(B1+B2)} ${o.ein}.`,'Lena hätte recht, wenn die Rate die ganze Zeit gleichmäßig steigt.'],e:{},
    graph:{xs:[0,T],nx:o.zeit==='Minute'?'t in min':'t in h',ny:'Rate',gr:[{f:t=>M*t/T,from:0,to:T,w:4},{f,from:0,to:T,w:7}],fl:[{f,from:0,to:T,v:1}],p:[[0,0],[T,M]],text:'Die Gerade ist Lenas Annahme. Der dickere Verlauf hat denselben Anfang und dasselbe Ende, aber weniger Fläche.'}};
};

/* ---- B01 · Flächen mit Vorzeichen ---- */
const INT=(a,b,f='f(x)')=>integ(a,b,f);
BAU.B01=(R,d,i)=>{
  const auftrag='Bestimme das Integral mithilfe der Flächen. Achte auf die Vorzeichen.\n';
  if(!d){
    const a=R.int(-3,2),b=a+R.int(2,4),c=b+R.int(2,4),A=R.int(2,15),B=R.int(2,15),v=i%4===1?1:-1;
    if(i%2===0)return {q:auftrag+`Der Graph von $f$ liegt im Intervall ${S(iv(a,b))} unter der x-Achse. Dort schließt er mit der x-Achse eine Fläche von ${A} FE ein.\n`+groß(INT(a,b)),
      sol:['Die Fläche liegt unter der x-Achse. Sie zählt negativ.',S(INT(a,b)+'=-'+A)],e:{I:-A},graph:{xs:[a,b],sk:1,gr:[{f:x=>-2.4*Math.sin(Math.PI*(x-a)/(b-a))}],fl:[{f:x=>-2.4*Math.sin(Math.PI*(x-a)/(b-a)),from:a,to:b,v:-1}],text:'So kann der Graph aussehen. Die Fläche liegt unter der x-Achse.'}};
    if(A===B)return null;
    const f=x=>x<b?v*2*Math.sin(Math.PI*(x-a)/(b-a)):-v*2*Math.sin(Math.PI*(x-b)/(c-b));
    return {q:auftrag+`Der Graph von $f$ schneidet die x-Achse bei ${S(b)}. Im Intervall ${S(iv(a,b))} liegt er ${v>0?'über':'unter'} der x-Achse und schließt dort ${A} FE ein. Im Intervall ${S(iv(b,c))} liegt er ${v>0?'unter':'über'} der x-Achse und schließt dort ${B} FE ein.\n`+groß(INT(a,c)),
      sol:['Flächen über der x-Achse zählen positiv, Flächen darunter negativ.',...kette(INT(a,c),v>0?A+'-'+B:'-'+A+'+'+B,v*(A-B))],e:{I:v*(A-B)},graph:{xs:[a,c],sk:1,gr:[{f}],fl:[{f,from:a,to:b,v},{f,from:b,to:c,v:-v}],text:'So kann der Graph aussehen. Grün zählt positiv, orange negativ.'}};
  }
  if(d===1){
    const a=R.int(-3,1),p=R.int(2,5),q=R.int(2,5),v=R.sign(),h=R.int(1,5),g=R.int(1,5),A=p*h/2,B=q*g/2,b=a+p,c=b+q;if(A===B)return null;
    const f=x=>x<=b?v*h*(b-x)/p:-v*g*(x-b)/q,bild={xs:[a,c],gr:[{f,from:a,to:c}],p:[[a,v*h,'P'],[b,0,'Q'],[c,-v*g,'R']]};
    return {q:auftrag+`Der Graph von $f$ besteht aus zwei Strecken: von ${pkt('P',a,v*h)} nach ${pkt('Q',b,0)} und von dort nach ${pkt('R',c,-v*g)}.\n`+groß(INT(a,c)),
      sol:[`Dreieck von ${S(a)} bis ${S(b)}, ${v>0?'über':'unter'} der x-Achse:`,...kette('A_1','\\frac{1}{2}\\cdot '+p+'\\cdot '+h,betrag(A)),`Dreieck von ${S(b)} bis ${S(c)}, ${v>0?'unter':'über'} der x-Achse:`,...kette('A_2','\\frac{1}{2}\\cdot '+q+'\\cdot '+g,betrag(B)),...kette(INT(a,c),v>0?betrag(A)+'-'+betrag(B):'-'+betrag(A)+'+'+betrag(B),zt(v*(A-B)))],
      e:{I:v*(A-B)},blatt:[bild],graph:{...bild,fl:[{f,from:a,to:b,v},{f,from:b,to:c,v:-v}],text:'Grün zählt positiv, orange negativ.'}};
  }
  const m=R.pick([1,2,2,3]),z=R.int(1,3),s=R.int(1,3),l=R.int(1,4),a=R.int(-3,1),v=R.sign(),h=m*s,g=m*z,A=z*g/2,B=s*h/2,C=l*h,n=a+z,b=n+s,c=b+l,I=v*(-A+B+C);
  const f=x=>v*(x<=b?-g+m*(x-a):h),bild={xs:[a,c],gr:[{f,from:a,to:c}],p:[[a,-v*g,'P'],[b,v*h,'Q'],[c,v*h,'R']]};
  return {q:auftrag+`Der Graph von $f$ besteht aus zwei Strecken: von ${pkt('P',a,-v*g)} nach ${pkt('Q',b,v*h)} und von dort nach ${pkt('R',c,v*h)}.\n`+groß(INT(a,c)),
    sol:['Suche zuerst die Nullstelle auf der Strecke von $P$ nach $Q$.','Steigung der Strecke:',...kette('m','\\frac{y_2-y_1}{x_2-x_1}','\\frac{'+zt(v*h)+'-'+kz(-v*g)+'}{'+b+'-'+kz(a)+'}',zt(v*m)),
      `Von $P$ aus ändert sich der y-Wert je Einheit um ${S(v*m)}. ${z===1?'Nach einer Einheit':`Nach ${z} Einheiten`} ist er $0$, also bei ${S('x='+n)}.`,
      `Dreieck von ${S(a)} bis ${S(n)}:`,...kette('A_1','\\frac{1}{2}\\cdot '+z+'\\cdot '+g,betrag(A)),`Dreieck von ${S(n)} bis ${S(b)}:`,...kette('A_2','\\frac{1}{2}\\cdot '+s+'\\cdot '+h,betrag(B)),`Rechteck von ${S(b)} bis ${S(c)}:`,...kette('A_3',l+'\\cdot '+h,C),
      `${v>0?'Nur $A_1$ liegt':'$A_2$ und $A_3$ liegen'} unter der x-Achse.`,...kette(INT(a,c),v>0?'-'+betrag(A)+'+'+betrag(B)+'+'+C:betrag(A)+'-'+betrag(B)+'-'+C,zt(I))],
    e:{I},blatt:[bild],graph:{...bild,fl:[{f,from:a,to:n,v:-v},{f,from:n,to:c,v}],text:'Grün zählt positiv, orange negativ.'}};
};
/* ---- B02 · Untersumme und Obersumme ---- */
BAU.B02=(R,d,i)=>{
  const auftrag='Berechne die Untersumme $U$ und die Obersumme $O$ im angegebenen Intervall. ';
  let k,T,zu;
  if(!d){const n=R.int(2,4),b=R.pick([1,1,2]);k=i%2?[R.int(0,3),0,1]:[R.int(0,4),R.int(1,3)];T=Array.from({length:n+1},(_,j)=>j*b);zu=`Teile es in ${n} gleich breite Streifen.\n`}
  else if(d===1){T=R.pick([[0,1,3],[0,2,3],[0,1,2,4],[0,2,3,4],[1,2,4],[0,1,4],[1,3,4]]);const e=T.at(-1);k=i%2?[R.int(e*e,e*e+4),0,-1]:(m=>[m*e+R.int(0,4),-m])(R.int(1,3));zu='Teile es bei '+und(T.slice(1,-1).map(x=>S(x)))+'.\n'}
  else{T=R.pick([[-1,1,3],[-1,2,3],[-2,1,2],[-2,1,3],[-1,1,2,3],[-3,-1,2],[-3,-2,1]]);k=[R.int(0,4),0,1];zu='Teile es bei '+und(T.slice(1,-1).map(x=>S(x)))+'. Begründe, welche Höhen du nimmst.\n'}
  const y=x=>an(k,x),st=T.slice(1).map((b,j)=>{const a=T[j],E=[y(a),y(b)],innen=k.length===3&&!d===false&&a<0&&b>0;return {a,b,w:b-a,lo:innen&&k[2]>0?y(0):Math.min(...E),hi:Math.max(...E),innen}});
  if(Math.max(...st.map(s=>s.hi))>25)return null;
  const U=st.reduce((s,t)=>s+t.w*t.lo,0),O=st.reduce((s,t)=>s+t.w*t.hi,0),sum=w=>st.map(t=>t.w+'\\cdot '+t[w]).join('+');
  const stellen=d===2&&!T.includes(0)?T.concat(0).sort((a,b)=>a-b):T;
  return {q:auftrag+zu+gl('f',k)+' im Intervall '+S(iv(T[0],T.at(-1))),
    sol:['Werte an den Rändern der Streifen'+(d===2?' und an der tiefsten Stelle':'')+':',...stellen.map(x=>eine('f',k,x,'').join('')).flatMap((z,j)=>eine('f',k,stellen[j],'')),
      d===2?`Im Streifen ${S(iv(st.find(s=>s.innen).a,st.find(s=>s.innen).b))} liegt der kleinste Wert bei $0$, also in der Mitte des Streifens oder dazwischen und nicht am Rand.`.replace('in der Mitte des Streifens oder dazwischen','innen'):d?'Der Graph fällt. In jedem Streifen ist der Wert links am größten und rechts am kleinsten.':'Der Graph steigt. In jedem Streifen ist der Wert links am kleinsten und rechts am größten.',
      'Untersumme: Breite mal kleinster Wert',...kette('U',sum('lo'),U),'Obersumme: Breite mal größter Wert',...kette('O',sum('hi'),O)],e:{U,O},
    graph:{xs:[T[0],T.at(-1)],gr:[{f:poly(k),w:6}],fl:st.flatMap(s=>[{f:()=>s.lo,from:s.a,to:s.b,v:1},{f:()=>s.hi,g:()=>s.lo,from:s.a,to:s.b,v:-1}]),lin:T.map(x=>({x1:x,y1:0,x2:x,y2:Math.max(...st.filter(s=>s.a===x||s.b===x).map(s=>s.hi))})),text:'Die grünen Rechtecke bilden die Untersumme. Mit den orangen Stücken darüber entsteht die Obersumme.'}};
};
/* ---- B04 · Integrale zusammensetzen ---- */
BAU.B04=(R,d,i)=>{
  const auftrag='Berechne das gesuchte Integral aus den gegebenen Werten.\n',g=(a,b,w)=>S(INT(a,b)+'='+w),fr=(a,b)=>'\nGesucht: '+groß(INT(a,b)),a=R.int(-3,2),b=a+R.int(1,4),c=b+R.int(1,4),A=nz(R,12),B=nz(R,12);
  if(A===-B)return null;
  if(!d)return i%2?{q:auftrag+'Gegeben: '+g(a,b,A)+' und '+g(b,c,B)+fr(a,c),sol:['Die beiden Intervalle liegen direkt nebeneinander. Du darfst addieren.',...kette(INT(a,c),INT(a,b)+'+'+INT(b,c),A+'+'+kz(B),A+B)],e:{I:A+B}}
    :{q:auftrag+'Gegeben: '+g(a,b,A)+fr(b,a),sol:['Die Grenzen sind vertauscht. Dadurch ändert sich das Vorzeichen.',...kette(INT(b,a),'-'+INT(a,b),...(A<0?['-('+A+')']:[]),-A)],e:{I:-A}};
  if(d===1){
    const G=A+B,l=i%2;
    return {q:auftrag+'Gegeben: '+g(a,c,G)+' und '+(l?g(a,b,A):g(b,c,B))+fr(...(l?[b,c]:[a,b])),
      sol:['Das ganze Integral besteht aus zwei Teilen:',S(INT(a,c)+'='+INT(a,b)+'+'+INT(b,c)),'Ziehe den bekannten Teil vom ganzen Integral ab.',...kette(l?INT(b,c):INT(a,b),G+'-'+kz(l?A:B),l?B:A)],e:{I:l?B:A}};
  }
  const e=c+R.int(1,3),F={},P=[a,b,c,e];P.forEach(p=>F[p]=R.int(-9,9));
  const w=R.shuffle(P.slice()),um=[0,1,2].map(()=>R.int(0,1));if(um.every(x=>x===um[0]))um[R.int(0,2)]^=1;
  const D=(p,q)=>F[q]-F[p];if([0,1,2].some(j=>!D(w[j],w[j+1]))||!D(w[0],w[3]))return null;
  const geg=R.shuffle([0,1,2].map(j=>um[j]?g(w[j+1],w[j],D(w[j+1],w[j])):g(w[j],w[j+1],D(w[j],w[j+1]))));
  return {q:auftrag+'Gegeben: '+geg[0]+', '+geg[1]+' und '+geg[2]+fr(w[0],w[3]),
    sol:[`Gehe von ${S(w[0])} über ${S(w[1])} und ${S(w[2])} nach ${S(w[3])}.`,...[0,1,2].map(j=>um[j]?S(INT(w[j],w[j+1])+'='+D(w[j],w[j+1]))+' (Grenzen vertauscht)':S(INT(w[j],w[j+1])+'='+D(w[j],w[j+1]))),'Addiere die drei Teile.',...kette(INT(w[0],w[3]),D(w[0],w[1])+'+'+kz(D(w[1],w[2]))+'+'+kz(D(w[2],w[3])),D(w[0],w[3]))],e:{I:D(w[0],w[3])}};
};
/* ---- B05 · Summen und Faktoren ---- */
BAU.B05=(R,d,i)=>{
  const auftrag='Berechne das gesuchte Integral aus den gegebenen Werten.\n',a=R.int(-3,2),b=a+R.int(2,5),A=nz(R,9),B=nz(R,9),m=R.sign()*R.int(2,5),n=R.sign()*R.int(1,5),g=(t,w)=>S(integ(a,b,t)+'='+w);
  if(!d){const t=vor(m,'f(x)');return {q:auftrag+'Gegeben: '+g('f(x)',A)+'\nGesucht: '+groß(integ(a,b,t)),sol:['Den Faktor darfst du vor das Integral ziehen.',...kette(integ(a,b,t),m+'\\cdot '+INT(a,b),m+'\\cdot '+kz(A),m*A)],e:{I:m*A}}}
  const teil=(c,f,w)=>kette(integ(a,b,vor(c,f)),(Math.abs(c)===1?(c<0?'-':'')+kz(w):c+'\\cdot '+kz(w)),c*w);
  if(d===1){
    const I=m*A+n*B,t=vor(m,'f(x)')+dazu(n,'g(x)');if(!I)return null;
    return {q:auftrag+'Gegeben: '+g('f(x)',A)+' und '+g('g(x)',B)+'\nGesucht: '+groß(integ(a,b,t)),sol:['Zerlege die Summe in einzelne Integrale. Ziehe die Faktoren davor.',...teil(m,'f(x)',A),...teil(n,'g(x)',B),'Addiere die beiden Werte.',...kette(integ(a,b,t),m*A+'+'+kz(n*B),I)],e:{I}};
  }
  const c=nz(R,6),I=c*(b-a)+m*A,t=zt(c)+dazu(m,'f(x)');if(!I)return null;
  return {q:auftrag+'Gegeben: '+g('f(x)',A)+'\nGesucht: '+groß(integ(a,b,t)),
    sol:['Zerlege die Summe in zwei Integrale.',`Die Zahl ${S(c)} ergibt ein Rechteck. Seine Breite ist die Länge des Intervalls: ${S('x_2-x_1')}`,...kette(integ(a,b,String(c)),c+'\\cdot ('+b+'-'+kz(a)+')',c*(b-a)),'Beim zweiten Teil ziehst du den Faktor vor das Integral.',...teil(m,'f(x)',A),'Addiere die beiden Werte.',...kette(integ(a,b,t),c*(b-a)+'+'+kz(m*A),I)],e:{I}};
};
/* ---- C · Stammfunktionen. Potenzen als Liste [[Faktor, Exponent], …], Exponenten auch negativ oder halb ---- */
const ex=e=>e%1?(e<0?'-':'')+'\\frac{'+Math.abs(2*e)+'}{2}':String(e);
const bruch=(c,n)=>(c<0?'-':'')+'\\frac{'+Math.abs(c)+'}{'+n+'}';                        // Minus steht vor dem Bruch
const tp=(P,roh)=>summe(P.filter(([c])=>c).map(([c,e])=>[c,(e&&Math.abs(c)===1?'':betrag(c))+(e?e===1&&!roh?'x':'x^{'+ex(e)+'}':'')]))||'0';
const aufP=P=>P.map(([c,e])=>[c/(e+1),e+1]), roh=P=>summe(P.map(([c,e])=>[c,(e===0?(Math.abs(c)===1?'':betrag(c))+'x':'\\frac{'+betrag(c)+'}{'+(e%1?ex(e+1):e+1)+'}x^{'+ex(e+1)+'}')])).replace(/\+-/g,'-');
const unter=(c,e)=>{const n=[1,2,3,4,5,6].find(n=>glatt(c*n)&&Math.abs(c*n-Math.round(c*n))<1e-9);return '\\frac{'+Math.round(Math.abs(c)*n)+'}{'+(n>1?n:'')+(e===1?'x':'x^{'+e+'}')+'}'};   // c·x⁻ᵉ als ein Bruch
const kpoly=P=>{const k=[];P.forEach(([c,e])=>k[e]=c);return Array.from(k,v=>v||0)};
const xpos='${x\\in (0;\\infty)}$';
BAU.C01=(R,d,i)=>{
  const kopf='Prüfe durch Ableiten, ob $F$ eine Stammfunktion von $f$ ist.'+(d===1?' Wenn nicht, gib eine richtige Stammfunktion an.':'')+'\n',ja=R.int(0,1);
  const idee="$F$ ist eine Stammfunktion, wenn $F'(x)=f(x)$ gilt.";
  if(d===2){
    const m=R.pick([1,1,2,3,-1,-2]),n=nz(R,5),fak=k=>{const t=term(k);return k[1]&&k[0]?'('+t+')':t},f=ja?[m+n,m]:[n,m];
    const e=k=>k[1]||Math.abs(k[0])!==1?fak(k)+'\\cdot e^x':(k[0]<0?'-':'')+'e^x';
    return {q:kopf+S('F(x)='+e([n,m]))+' und '+S('f(x)='+e(f)),sol:[idee,'Produktregel:',S('u(x)='+term([n,m])+',\\quad u\'(x)='+m),S("v(x)=e^x,\\quad v'(x)=e^x"),...kette("F'(x)","u'(x)\\cdot v(x)+u(x)\\cdot v'(x)",(Math.abs(m)===1?(m<0?'-':''):m+'\\cdot ')+'e^x+('+term([n,m])+')\\cdot e^x','('+m+'+'+term([n,m])+')\\cdot e^x',e([m+n,m])).map(z=>z.replace(/\+-/g,'-')),
      ja?"Ja. $F'(x)$ und $f(x)$ stimmen überein.":"Nein. $F'(x)$ und $f(x)$ stimmen nicht überein."],e:{ja,F1:['('+m+'*x+('+(m+n)+'))*e^x',x=>(m*x+m+n)*Math.exp(x)]},graph:paar(x=>(m*x+n)*Math.exp(x),x=>(m*x+m+n)*Math.exp(x),"F'")};
  }
  let F,f;
  if(!d){const n=R.int(2,5),c=nz(R,4);F=[nz(R,9),...Array(n-1).fill(0),c];f=abl(F);if(!ja)f=i%2?F.slice(1):f.map(v=>v/n*(n+1))}
  else{const a=nz(R,3),b=nz(R,4),c=nz(R,6);F=[0,c,b,a];f=abl(F);if(!ja){const w=i%3;f=f.slice();if(!w)f[2]=a;if(w===1)f[1]=-f[1];if(w===2)f[0]=2*c}}
  if(f.some(v=>v%1))return null;
  const G=auf(f),falsch=()=>{const e=f.map((v,j)=>v!==F[j+1]*(j+1)?j:-1).filter(j=>j>=0)[0];return `Nein. Der Summand mit ${e?S(e===1?'x':'x^'+e):'der Zahl'} stimmt nicht überein.`.replace('mit der Zahl','ohne $x$')};
  return {q:kopf+gl('F',F)+' und '+gl('f',f),sol:[idee,gl("F'",abl(F)),...(ja?["Ja. $F'(x)$ und $f(x)$ stimmen überein."+(F[0]?' Die Zahl ohne $x$ fällt beim Ableiten weg.':'')]:d?[falsch(),'Richtig ist zum Beispiel:',gl('F',G)]:["Nein. $F'(x)$ und $f(x)$ stimmen nicht überein."])],
    e:{ja,F1:[abl(F)]},graph:paar(poly(F),poly(abl(F)),"F'")};
};
/* Bild: Stammfunktion und Funktion, passender Ausschnitt */
function paar(F,f,n='f'){return {xs:[-2.5,2.5],gr:[{f:F,name:'F'},{f,name:n==='f'?'f':'F′',col:1}],eng:1,text:`Der Graph von $F$ und der Graph von $${n}$. Wo $F$ steigt, liegt $${n}$ über der x-Achse.`}}
BAU.C02=(R,d,i)=>{
  if(!d){const n=R.int(1,5),c=i%3===2?nz(R,5):R.sign()*(n+1)*R.int(1,4),P=[[c,n]],F=aufP(P);return {q:'Bestimme eine Stammfunktion von $f$.\n'+S('f(x)='+tp(P)),sol:['Erhöhe den Exponenten um $1$ und teile durch den neuen Exponenten.',...kette('F(x)',roh(P),tp(F)),"Probe: "+S("F'(x)="+tp(P)+'=f(x)')],e:{F:kpoly(F)},graph:paar(poly(kpoly(F)),poly(kpoly(P)))}}
  if(d===1){const n=R.int(2,4),P=[[R.sign()*(n+1)*R.pick([1,1,2]),n],[nz(R,8),1],[nz(R,9),0]],F=aufP(P);if(i%2){P[0][0]=nz(R,4);F.splice(0,3,...aufP(P))}
    return {q:'Bestimme eine Stammfunktion von $f$.\n'+S('f(x)='+tp(P)),sol:['Gehe Summand für Summand vor.',...kette('F(x)',roh(P),tp(F)),'Probe: '+S("F'(x)="+tp(P)+'=f(x)')],e:{F:kpoly(F)},graph:paar(poly(kpoly(F)),poly(kpoly(P)))}}
  const m=R.pick([2,2,3,4]),p=m+R.int(1,3),q=R.pick([0,0,...(m>2?[1]:[]),m]),a=nz(R,2)*(p-m+1),b=nz(R,6),P=[[a,p-m],[b,q-m]],F=aufP(P),Z=tp([[a,p],[b,q]]);
  const Q=F.map(([c,e])=>[c,e<0?unter(c,-e):tp([[Math.abs(c),e]])]);
  return {q:`Bestimme für ${xpos} eine Stammfunktion von $f$. Zerlege dazu den Bruch.\n`+S('f(x)=\\frac{'+Z+'}{x^{'+m+'}}'),
    sol:['Teile jeden Summanden im Zähler durch den Nenner.',...kette('f(x)',summe([[a,'\\frac{'+tp([[Math.abs(a),p]])+'}{x^{'+m+'}}'],[b,'\\frac{'+tp([[Math.abs(b),q]])+'}{x^{'+m+'}}']]),tp(P)),'Integriere jeden Summanden.',...kette('F(x)',roh(P),tp(F),...(F.some(([,e])=>e<0)?[summe(Q)]:[]))],
    e:{Fp:F}};
};
BAU.C03=(R,d,i)=>{
  const GR='Zwei Stammfunktionen von $f$ haben dieselbe Ableitung. Die Ableitung ihrer Differenz ist also $0$. Damit ist die Differenz konstant.';
  if(d<2){
    const n=d?2:R.int(1,3),P=d?[[R.sign()*3*R.int(1,3),2],[nz(R,6),R.int(0,1)]]:[[R.sign()*(n+1)*R.int(1,5),n]],F=aufP(P),k=kpoly(F);
    return {q:(d?'Bestimme alle Stammfunktionen von $f$. Begründe, warum es keine weiteren gibt.\n':'Bestimme alle Stammfunktionen von $f$.\n')+S('f(x)='+tp(P)),
      sol:['Eine Stammfunktion:',...kette('F_0(x)',roh(P),tp(F)),...(d?[GR]:['Beim Ableiten fällt jede Zahl ohne $x$ weg.']),'Alle Stammfunktionen:',S('F(x)='+tp(F)+'+C'),'Für $C$ kannst du jede reelle Zahl einsetzen.'],e:{F:k},
      graph:{xs:[-2.5,2.5],eng:1,gr:[-2,0,2].map(c=>({f:x=>poly(k)(x)+c,...(c?{}:{w:6})})),text:'Alle Stammfunktionen haben denselben Verlauf. Ihre Graphen sind nur nach oben oder unten verschoben.'}};
  }
  const e=R.int(2,4),a=R.sign()*(e-1)*R.int(1,4),b=R.int(0,2)?nz(R,5):0,P=[[a,-e],...(b?[[b,0]]:[])],F=aufP(P),c=F[0][0],t='\\frac{'+betrag(c)+'}{'+tp([[1,e-1]])+'}',T=(c<0?'-':'')+t+(b?(b<0?'-':'+')+tp([[Math.abs(b),1]]):'');
  return {q:'Bestimme alle Stammfunktionen von $f$. Die Stelle $0$ gehört nicht zum Definitionsbereich. Begründe, ob eine einzige Konstante $C$ reicht.\n'+S('f(x)='+tp(P)),
    sol:['Eine Stammfunktion:',...kette('F_0(x)',roh(P),tp(F),T),'Der Definitionsbereich besteht aus zwei Teilen. Links und rechts von $0$ darf man den Graphen unabhängig voneinander verschieben.','Für $x<0$:',S('F(x)='+T+'+C_1'),'Für $x>0$:',S('F(x)='+T+'+C_2'),'Eine einzige Konstante reicht nicht. $C_1$ und $C_2$ dürfen verschieden sein.'],e:{},
    graph:{xs:[-3,3],eng:1,gr:[[-3,-.25,1.5],[.25,3,-1]].map(([from,to,v])=>({f:x=>F.reduce((s,[c,e])=>s+c*x**e,0)+v,from,to})),text:'Eine mögliche Stammfunktion: Links ist der Graph nach oben verschoben, rechts nach unten.'}};
};
BAU.C04=(R,d,i)=>{
  const kopf='Bestimme die Stammfunktion $F$ von $f$, die ';
  if(d<2){
    const P=d?[[R.sign()*3*R.int(1,2),2],[nz(R,5),R.int(0,1)]]:[[2*nz(R,4),1],...(i%2?[[nz(R,5),0]]:[])],F=kpoly(aufP(P)),x=d?R.pick([-2,-1,1,2,3]):0,C=nz(R,9),v=an(F,x),y=v+C;if(v%1||Math.abs(y)>30||d&&!v)return null;
    const G=F.slice();G[0]=C;
    return {q:kopf+(d?`durch den Punkt ${pkt('P',x,y)} geht.\n`:`die Bedingung ${S('F(0)='+y)} erfüllt.\n`)+S('f(x)='+tp(P)),
      sol:['Alle Stammfunktionen:',S('F(x)='+term(F)+'+C'),d?`Setze ${S('x='+x)} und ${S('F('+x+')='+y)} ein.`:`Setze ${S('x=0')} und ${S('F(0)='+y)} ein.`,...(d?[S(y+'='+setz(F,x)+'+C'),S(y+'='+v+'+C'+STR+plus(-v)),S(C+'=C')]:[S(y+'='+setz0(F)+'+C'),S(C+'=C')]),'Gesuchte Stammfunktion:',gl('F',G)],e:{F:G},
      graph:{xs:[Math.min(-2,x-1),Math.max(2,x+1)],eng:1,gr:[{f:poly(F),dash:1},{f:poly(G),w:6}],p:[[x,y,'P']],text:'Gestrichelt ist die Stammfunktion mit $C=0$. Sie wird verschoben, bis ihr Graph durch $P$ geht.'}};
  }
  const e=R.pick([2,2,3]),a=(e-1)*nz(R,4),b=nz(R,4),x=-R.pick([1,2]),F=aufP([[a,-e],[b,0]]),c=F[0][0],v=c*x**(1-e)+b*x,C=nz(R,9),y=v+C;if(y%1||v%1||!v)return null;
  const q='\\frac{'+betrag(c)+'}{'+tp([[1,e-1]])+'}',T=(c<0?'-':'')+q+(b<0?'-':'+')+tp([[Math.abs(b),1]]),E=(c<0?'-':'')+'\\frac{'+betrag(c)+'}{'+(e===2?x:'('+x+')^2')+'}'+(b<0?'-':'+')+(Math.abs(b)===1?'':Math.abs(b)+'\\cdot ')+'('+x+')';
  return {q:kopf.replace('$F$ von $f$','$F$ von $f$ für ${x\\in (-\\infty;0)}$')+`durch den Punkt ${pkt('P',x,y)} geht.\n`+S('f(x)='+tp([[a,-e],[b,0]])),
    sol:['Alle Stammfunktionen für $x<0$:',S('F(x)='+tp(F)+'+C'),S('='+T+'+C'),`Setze ${S('x='+x)} und ${S('F('+x+')='+y)} ein.`,S(y+'='+E+'+C'),S(y+'='+v+'+C'+STR+plus(-v)),S(C+'=C'),'Gesuchte Stammfunktion:',S('F(x)='+T+plus(C))],e:{Fp:[...F,[C,0]]},
    graph:{xs:[-4,-.4],eng:1,gr:[{f:z=>c*z**(1-e)+b*z,dash:1},{f:z=>c*z**(1-e)+b*z+C,w:6}],p:[[x,y,'P']],text:'Gestrichelt ist die Stammfunktion mit $C=0$. Sie wird verschoben, bis ihr Graph durch $P$ geht.'}};
};
const setz0=k=>summe(k.map((c,e)=>[c,e]).reverse().filter(([c])=>c).map(([c,e])=>[c,e?(Math.abs(c)===1?'':betrag(c)+'\\cdot ')+'0'+(e>1?'^'+e:''):betrag(c)]));
/* Faktor vor einer Klammer, sin, e^…: 1 fällt weg */
const vor=(c,t)=>(c<0?'-':'')+(Math.abs(c)===1?'':betrag(c)+'\\cdot ')+t, dazu=(c,t)=>(c<0?'':'+')+vor(c,t);
const INNEN=m=>`Innere Ableitung: ${S("u'(x)="+zt(m))}`;
BAU.C05=(R,d,i)=>{
  const kopf='Bestimme eine Stammfunktion von $f$. Achte auf die innere Funktion.\n';
  const eTeil=(c,m,n)=>{const u=term([n,m]);return {f:vor(c,'e^{'+u+'}'),F:vor(c/m,'e^{'+u+'}'),g:'\\frac{'+c+'}{'+m+'}\\cdot e^{'+u+'}',u,ty:c/m+'*e^('+m+'*x+('+n+'))',fn:x=>c/m*Math.exp(m*x+n),fo:x=>c*Math.exp(m*x+n)}};
  const pTeil=(c,m,n,k)=>{const u=term([n,m]),q=c/(k+1)/m;return {f:vor(c,'('+u+')^'+k),F:vor(q,'('+u+')^'+(k+1)),g:bruch(c,(k+1)+'\\cdot '+(m<0?'('+m+')':m))+'\\cdot ('+u+')^'+(k+1),u,fn:x=>q*(m*x+n)**(k+1),fo:x=>c*(m*x+n)**k}};
  const eine=(t,m,art)=>[`Innere Funktion: ${S('u(x)='+t.u)}`,INNEN(m),art==='e'?'Die $e$-Funktion bleibt. Teile durch die innere Ableitung.':'Potenz integrieren wie gewohnt. Teile zusätzlich durch die innere Ableitung.'];
  if(!d){const m=nz(R,5),n=i%2?nz(R,4):0,c=R.pick([1,1,m,2*m,-m]);if(m===1&&!n||Math.abs(m)===1&&c%1)return null;const t=eTeil(c,m,n);if(Math.abs(m)<2)return null;return {q:kopf+S('f(x)='+t.f),sol:[...eine(t,m,'e'),...kette('F(x)',t.g,t.F)],e:{fn:t.fn,t:t.F}}}
  if(d===1){const m=R.sign()*R.int(2,4),n=nz(R,5),k=R.int(2,4),c=R.pick([1,2,3,m*(k+1),k+1,-(k+1)]),t=pTeil(c,m,n,k);if(Math.abs(c)>20)return null;return {q:kopf+S('f(x)='+t.f),sol:[...eine(t,m,'p'),...kette('F(x)',t.g,t.F)],e:{fn:t.fn,t:t.F}}}
  const m=R.sign()*R.int(2,4),n=nz(R,4),m2=R.sign()*R.int(2,4),n2=nz(R,4),k=R.int(2,3),c=m*nz(R,3),c2=R.pick([m2,k+1,m2*(k+1)])*R.sign(),a=eTeil(c,m,n),b=pTeil(c2,m2,n2,k);if(m===m2||Math.abs(c2)>16)return null;
  return {q:kopf+S('f(x)='+a.f+dazu(c2,'('+b.u+')^'+k)),sol:['Erster Summand:',`Innere Funktion ${S('u(x)='+a.u)} mit ${S("u'(x)="+m)}`,...kette('F_1(x)',a.g,a.F),'Zweiter Summand:',`Innere Funktion ${S('u(x)='+b.u)} mit ${S("u'(x)="+m2)}`,...kette('F_2(x)',b.g,b.F),'Zusammen:',S('F(x)='+a.F+(b.F[0]==='-'?'':'+')+b.F)],e:{fn:x=>a.fn(x)+b.fn(x),t:a.F+(b.F[0]==='-'?'':'+')+b.F}};
};
BAU.C06=(R,d,i)=>{
  const kopf=`Bestimme für ${xpos} eine Stammfunktion von $f$.\n`,RG='Integriere mit der Potenzregel: Exponent plus $1$, dann durch den neuen Exponenten teilen.';
  if(!d){const c=R.pick([1,2,3,4,5,6,7,8,9,-1,-2,-3,-4,-5,-6,-9]),dr=i%2,e=dr?1/3:1/2;
    if(!dr)return {q:kopf+S('f(x)='+vor(c,'\\sqrt{x}')),sol:['Schreibe die Wurzel als Potenz.',S('f(x)='+tp([[c,.5]])),RG,...kette('F(x)',bruch(c,'\\frac{3}{2}')+'x^{\\frac{3}{2}}',tp([[c*2/3,1.5]]))],e:{Fp:[[c*2/3,1.5]]}};
    return {q:kopf+S('f(x)='+vor(c,'x\\cdot \\sqrt{x}')),sol:['Schreibe das Produkt als eine Potenz.',S('f(x)='+tp([[c,1.5]])),RG,...kette('F(x)',bruch(c,'\\frac{5}{2}')+'x^{\\frac{5}{2}}',tp([[c*2/5,2.5]]))],e:{Fp:[[c*2/5,2.5]]}}}
  if(d===1){const c=nz(R,9),b=i%2?nz(R,5):0;return {q:kopf+S('f(x)='+(c<0?'-':'')+'\\frac{'+Math.abs(c)+'}{\\sqrt{x}}'+(b?plus(b):'')),sol:['Schreibe den Bruch als Potenz. Der Exponent wird negativ.',S('f(x)='+tp([[c,-.5],[b,0]])),RG,...kette('F(x)',bruch(c,'\\frac{1}{2}')+'x^{\\frac{1}{2}}'+(b?(b<0?'-':'+')+tp([[Math.abs(b),1]]):''),tp([[2*c,.5],[b,1]]),vor(2*c,'\\sqrt{x}')+(b?(b<0?'-':'+')+tp([[Math.abs(b),1]]):''))],e:{Fp:[[2*c,.5],[b,1]]}}}
  const p=R.int(1,2),a=nz(R,5),b=nz(R,6),P=[[a,p-.5],[b,-.5]],F=aufP(P);
  return {q:kopf+S('f(x)=\\frac{'+tp([[a,p],[b,0]])+'}{\\sqrt{x}}'),sol:['Teile jeden Summanden im Zähler durch $\\sqrt{x}=x^{\\frac{1}{2}}$.',S('f(x)='+tp(P)),RG,...kette('F(x)',summe(P.map(([c,e])=>[c,'\\frac{'+betrag(c)+'}{'+ex(e+1)+'}x^{'+ex(e+1)+'}'])),tp(F))],e:{Fp:F}};
};
BAU.C07=(R,d,i)=>{
  const kopf='Bestimme eine Stammfunktion von $f$. Rechne im Bogenmaß.\n';
  const RS={sin:"Es gilt $(\\cos(x))'=-\\sin(x)$. Zu $\\sin(x)$ gehört also $-\\cos(x)$.",cos:"Es gilt $(\\sin(x))'=\\cos(x)$. Zu $\\cos(x)$ gehört also $\\sin(x)$."};
  const teil=(w,c,m,n)=>{const u=term([n,m]),o=w==='sin'?'cos':'sin',q=(w==='sin'?-c:c)/m,W=o==='sin'?Math.sin:Math.cos,V=w==='sin'?Math.sin:Math.cos;return {f:vor(c,'\\'+w+'('+u+')'),F:vor(q,'\\'+o+'('+u+')'),g:(w==='sin'?(c>0?'-':''):c<0?'-':'')+'\\frac{'+Math.abs(c)+'}{'+m+'}\\cdot \\'+o+'('+u+')',u,fn:x=>q*W(m*x+n),fo:x=>c*V(m*x+n)}};
  const w=['sin','cos'][i%2];
  if(!d){const c=nz(R,6),b=R.int(0,2)?0:nz(R,5),t=teil(w,c,1,0);return {q:kopf+S('f(x)='+t.f+(b?plus(b):'')),sol:[RS[w],S('F(x)='+t.F+(b?(b<0?'-':'+')+tp([[Math.abs(b),1]]):''))],e:{fn:x=>t.fn(x)+b*x,t:t.F+(b?(b<0?'-':'+')+tp([[Math.abs(b),1]]):'')},graph:{...paar(x=>t.fn(x)+b*x,x=>t.fo(x)+b),xs:[-3,6]}}}
  if(d===1){const m=R.int(2,5),c=R.pick([1,m,2*m,-m,3,-2]),t=teil(w,c,m,0);return {q:kopf+S('f(x)='+t.f),sol:[RS[w],`Innere Funktion ${S('u(x)='+t.u)} mit ${S("u'(x)="+m)}. Teile durch ${S(m)}.`,...kette('F(x)',t.g,t.F)],e:{fn:t.fn,t:t.F},graph:{...paar(t.fn,t.fo),xs:[0,4]}}}
  const m=R.int(2,5),m2=R.int(2,5),a=teil(w,m*nz(R,2),m,nz(R,3)),o=w==='sin'?'cos':'sin',b=teil(o,R.pick([1,-1,m2,-m2,2*m2]),m2,0);if(m===m2)return null;
  return {q:kopf+S('f(x)='+a.f+(b.f[0]==='-'?'':'+')+b.f),sol:[RS[w],RS[o],'Erster Summand:',...kette('F_1(x)',a.g,a.F),'Zweiter Summand:',...kette('F_2(x)',b.g,b.F),'Zusammen:',S('F(x)='+a.F+(b.F[0]==='-'?'':'+')+b.F)],e:{fn:x=>a.fn(x)+b.fn(x),t:a.F+(b.F[0]==='-'?'':'+')+b.F}};
};

/* ---- D01 · Hauptsatz erklären ---- */
const streif=(f,x,h,text)=>({xs:[0,x+h+1],nx:'t',ny:'f(t)',sk:1,gr:[{f,from:0,to:x+h+.8}],fl:[{f,from:0,to:x,v:0},{f,from:x,to:x+h,v:-1}],text});
BAU.D01=(R,d,i)=>{
  if(!d){const c=nz(R,14);return {q:`Erkläre am schmalen Streifen zwischen $x$ und $x+h$, warum ${S("J'(x)="+c)} gilt.\n`+S('J(x)='+integ('0','x',String(c),'t')),
    sol:[`Kommt ein Streifen der Breite $h$ dazu, ändert sich $J$ um ein Rechteck mit der Höhe ${S(c)}.`,S('J(x+h)-J(x)='+c+'\\cdot h'),'Teile durch die Breite $h$. Das ist der Differenzenquotient.',...kette('\\frac{J(x+h)-J(x)}{h}','\\frac{'+c+'\\cdot h}{h}',c),`Das gilt für jedes $h\\neq 0$. Die Steigung von $J$ ist also die Höhe des Streifens: ${S("J'(x)="+c)}`],e:{},graph:streif(()=>Math.sign(c)*2,2,.8,'Der orange Streifen kommt dazu, wenn $x$ um $h$ größer wird.')}}
  if(d===1){const m=R.int(1,4),n=i%2?R.int(1,5):0,x=R.int(1,4),k=[n,m],y=an(k,x),z=(m===1?'':m)+'h';return {q:`Erkläre mit den Höhen eines schmalen Streifens, warum ${S("J'("+x+')='+y)} gilt. Der Streifen darf rechts oder links von ${S(x)} liegen.\n`+S('J(x)='+integ('0','x',mitT(term(k)),'t')),
    sol:[`Höhe an der Stelle ${S(x)}:`,...kette('f('+x+')',setz(k,x),y),`Höhe an der Stelle ${S(x+'+h')}:`,...kette('f('+x+'+h)',(m===1?'':m+'\\cdot ')+'('+x+'+h)'+(n?'+'+n:''),y+'+'+z),`Die mittlere Höhe des Streifens ist der Differenzenquotient ${S('\\frac{J('+x+'+h)-J('+x+')}{h}')}. Sie liegt zwischen ${S(y)} und ${S(y+'+'+z)}.`,`Links von ${S(x)} ist $h$ negativ. Auch dann liegt sie zwischen diesen beiden Werten.`,`Für $h\\to 0$ gehen beide Werte gegen ${S(y)}. Also gilt ${S("J'("+x+')='+y)}.`],e:{},graph:streif(t=>1+t/2,2,.8,'Im orangen Streifen liegt die Höhe zwischen dem Wert am linken und dem Wert am rechten Rand.')}}
  const [t,w,f]=[['t^2','x^2',t=>t*t/4],['t^3','x^3',t=>t**3/9],['e^t','e^x',t=>Math.exp(t)/6],['2t','2x',t=>t/2+.3],['t^4','x^4',t=>t**4/30],['3t^2','3x^2',t=>t*t/3],['2^t','2^x',t=>2**t/4],['\\sqrt{t}','\\sqrt{x}',t=>1.5*Math.sqrt(t)]][(i*3+R.int(0,1)*4)%8],a=R.int(0,2),gr=t.replace(/t(?!\})/g,'(x+h)').replace(/\{t\}/,'{x+h}').replace(/\^\(x\+h\)/,'^{x+h}');
  return {q:`Begründe für $x>${a}$ mit dem Differenzenquotienten, dass ${S("J'(x)="+w)} gilt.\n`+S('J(x)='+integ(a,'x',t,'t')),
    sol:['Der Zuwachs von $J$ ist das Integral über den schmalen Streifen:',S('J(x+h)-J(x)='+integ('x','x+h',t,'t')),`Die Funktion ${S('f(t)='+t)} steigt. Für $h>0$ ist die kleinste Höhe im Streifen ${S(w)}, die größte ist ${S(gr)}.`,'Der Zuwachs liegt also zwischen zwei Rechtecken:',S(w+'\\cdot h\\leq J(x+h)-J(x)'),S('J(x+h)-J(x)\\leq '+gr+'\\cdot h'),'Teile durch $h$. Der Differenzenquotient liegt dann zwischen den beiden Höhen.',`Für $h\\to 0$ geht auch die größte Höhe gegen ${S(w)}. Für $h<0$ geht es genauso.`,`Also gilt ${S("J'(x)="+w)}.`],e:{},graph:streif(f,2,.8,'Der orange Streifen liegt zwischen einem kleineren und einem größeren Rechteck.')};
};
/* ---- D02 · Bestimmte Integrale ---- */
const flaeche=(f,a,b,text,mehr={})=>({xs:[a,b],gr:[{f}],fl:[{f,from:a,to:b,v:'f'}],text,...mehr}), BIL='Grün zählt im Integral positiv, orange negativ.';
BAU.D02=(R,d,i)=>{
  const kopf='Berechne das Integral mit dem Hauptsatz.';
  if(d<2){
    const n=d?R.pick([2,2,1]):R.int(1,2),k=d?[nz(R,5),...(n===2?[i%2?2*nz(R,3):0,R.pick([3,3,-3,6])]:[2*nz(R,3)])]:[i%2?nz(R,4):0,...Array(n-1).fill(0),(n+1)*R.pick([1,1,2])],F=auf(k),a=d?-R.int(1,3):R.int(0,2),b=a+R.int(d?2:1,4),I=an(F,b)-an(F,a);if(!I||Math.abs(I)>80||b>4)return null;
    return {q:kopf+(d?'':' Eine Stammfunktion ist angegeben.')+'\n'+groß(integ(a,b,term(k)))+(d?'':' mit '+gl('F',F)),sol:[...(d?['Stammfunktion:',gl('F',F)]:['Setze zuerst die obere Grenze ein, dann die untere.']),...haupt(integ(a,b,term(k)),F,a,b)],e:{I},graph:flaeche(poly(k),a,b,BIL)};
  }
  const m=R.pick([2,2,3,-2,-1]),n=nz(R,3),k=R.int(2,3),c=R.pick([1,2,3,4,6])*R.sign(),q=c/m/(k+1),a=R.int(-1,1),b=a+R.int(1,2),u=term([n,m]),y=x=>m*x+n,A=q*y(a)**(k+1),B=q*y(b)**(k+1);
  if(q%1&&(q*2)%1&&(q*3)%1||Math.max(Math.abs(y(a)),Math.abs(y(b)))>5||!glatt(A)||!glatt(B)||A===B||Math.abs(A-B)>150){return null};
  const Fw=x=>vor(q,(y(x)<0?'('+y(x)+')':y(x))+'^'+(k+1)).replace(/^(-?)(\d+|\\frac\{\d+\}\{\d+\})\\cdot /,'$1$2\\cdot '),p='^'+k;
  return {q:kopf+' Achte auf die Reihenfolge der Grenzen.\n'+groß('\\int_{'+b+'}^{'+a+'}'+(c<0?'('+vor(c,'('+u+')'+p)+')':vor(c,'('+u+')'+p))+'\\,dx'),
    sol:[`Innere Funktion ${S('u(x)='+u)} mit ${S("u'(x)="+m)}`,...kette('F(x)',bruch(c,(k+1)+'\\cdot '+(m<0?'('+m+')':m))+'\\cdot ('+u+')^'+(k+1),vor(q,'('+u+')^'+(k+1))),`Obere Grenze ist ${S(a)}, untere Grenze ist ${S(b)}.`,...kette('F('+a+')',Fw(a),zt(A)),...kette('F('+b+')',Fw(b),zt(B)),...kette('I','F('+a+')-F('+b+')',minus(A,B),zt(A-B))],
    e:{I:A-B},graph:flaeche(x=>c*y(x)**k,a,b,'Die Fläche liegt zwischen den beiden Grenzen. Weil die Grenzen vertauscht sind, wechselt das Vorzeichen: Grün zählt hier negativ, orange positiv.')};
};
/* ---- D03 · Integralfunktion ---- */
BAU.D03=(R,d,i)=>{
  const n=R.int(1,2),k=d?[n===2&&i%2?0:nz(R,6),...(n===2?[i%2?2*nz(R,3):0,3*R.pick([1,1,2,-1])]:[2*nz(R,3)])]:[i%2?nz(R,6):0,...Array(n-1).fill(0),(n+1)*nz(R,3)],F=auf(k),t=mitT(term(k)),kopf='Bestimme einen Funktionsterm für die Integralfunktion $J$.\n';
  if(d<2){
    const a=d?R.pick([-2,-1,1,2,3]):0,v=an(F,a),J=F.slice();J[0]-=v;if(d&&!v||Math.abs(v)>40)return null;
    return {q:kopf+S('J(x)='+integ(a,'x',t,'t')),sol:['Stammfunktion:',S('F(t)='+mitT(term(F))),'Setze die Grenzen $x$ und '+S(a)+' ein.',S('J(x)=F(x)-F('+a+')'),...wert('F',F,a),...(v?[S('J(x)='+term(F)+'-'+kz(v)),S('='+term(J))]:[S('J(x)='+term(J))]),`Probe: ${S('J('+a+')=0')}, denn von ${S(a)} bis ${S(a)} kommt keine Fläche dazu.`],e:{J},
      graph:{xs:[Math.min(-2,a-1),Math.max(2,a+2)],eng:1,gr:[{f:poly(k),name:'f',col:1},{f:poly(J),name:'J'}],p:[[a,0]],text:`Der Graph von $J$ schneidet die x-Achse bei der unteren Grenze ${S(a)}.`}};
  }
  const Fa=mitA(term(F)),u=F.map((c,e)=>[c,e]).reverse().filter(([c])=>c),geg=summe(u.map(([c,e])=>[-c,(Math.abs(c)===1?'':betrag(c))+(e>1?'a^'+e:'a')]));
  return {q:`Die untere Grenze $a$ ist eine beliebige Zahl. Bestimme einen Funktionsterm für $J_a$, der $a$ enthält.\n`+S('J_a(x)='+integ('a','x',t,'t')),sol:['Stammfunktion:',S('F(t)='+mitT(term(F))),'Setze die Grenzen $x$ und $a$ ein.',S('J_a(x)=F(x)-F(a)'),S('='+term(F)+'-('+Fa+')'),'Löse die Klammer auf. Jedes Vorzeichen darin dreht sich um.',S('='+term(F)+(geg[0]==='-'?'':'+')+geg)],e:{},
    graph:{xs:[-2,3],eng:1,gr:[0,1,2].map(a=>({f:x=>poly(F)(x)-poly(F)(a),...(a?{}:{w:6})})),p:[[0,0],[1,0],[2,0]],text:'Die Graphen für $a=0$, $a=1$ und $a=2$. Jeder schneidet die x-Achse an seiner unteren Grenze $a$.'}};
};
const mitA=s=>s.replace(/x/g,'a').replace(/a\^\{(\d)\}/g,'a^$1');
/* ---- D04 · Graph der Integralfunktion ---- */
BAU.D04=(R,d,i)=>{
  const kopf='Das Bild zeigt den Graphen von $f$. Zeichne den Graphen von $J$ im selben Intervall.',J='J(x)='+integ('0','x','f(t)','t'),fb=(gr,T,mehr={})=>({xs:[0,T],nx:'t',ny:'f(t)',gr,...mehr}),jb=(f,T,P,text)=>({xs:[0,T],ny:'J(x)',gr:f,p:P,text});
  if(!d){const c=nz(R,3),T=R.int(2,5);return {q:kopf+'\n'+S(J)+' für '+inIv(0,T),sol:['Von $0$ bis $0$ gibt es noch keine Fläche:',S('J(0)=0'),`Rechteck von $0$ bis ${S(T)}:`,...kette('J('+T+')',c+'\\cdot '+T,c*T),`$f$ ist konstant. Der Graph von $J$ ist eine Strecke mit der Steigung ${S(c)}.`,`Zeichne die Strecke von $(0|0)$ nach ${pkt('',T,c*T)}.`],e:{P:[[T,c*T]]},blatt:[fb([{f:()=>c,from:0,to:T,w:6}],T)],graph:jb([{f:x=>c*x,from:0,to:T}],T,[[0,0],[T,c*T]],'So sieht der Graph von $J$ aus.')}}
  if(d===1){const v=R.sign(),c=v*R.int(1,3),e=-v*R.int(1,3),a=R.int(1,3),T=a+R.int(1,3),A=c*a,B=A+e*(T-a);
    return {q:kopf+` Bei ${S(a)} springt $f$.\n`+S(J)+' für '+inIv(0,T),sol:[S('J(0)=0'),`Rechteck von $0$ bis ${S(a)}:`,...kette('J('+a+')',c+'\\cdot '+a,A),`Von ${S(a)} bis ${S(T)} kommt ein zweites Rechteck dazu:`,...kette('J('+T+')',A+'+'+kz(e)+'\\cdot '+(T-a),B),`Verbinde $(0|0)$, ${pkt('',a,A)} und ${pkt('',T,B)} durch zwei Strecken. Bei ${S(a)} hat der Graph einen Knick.`],e:{P:[[a,A],[T,B]]},
      blatt:[fb([{f:()=>c,from:0,to:a,w:6},{f:()=>e,from:a,to:T,w:6}],T)],graph:jb([{f:x=>c*x,from:0,to:a},{f:x=>A+e*(x-a),from:a,to:T}],T,[[0,0],[a,A],[T,B]],'Wo $f$ über der t-Achse liegt, steigt der Graph von $J$. Wo $f$ darunter liegt, fällt er.')}}
  const v=R.sign(),m=R.pick([1,1,2]),s=R.pick([2,2,3,4]),T=s+R.pick([1,2,2,3,4]),h=m*s,g=m*(T-s),A=v*h*s/2,B=A-v*g*(T-s)/2;if(h>4&&s>3||A%1&&(A*2)%1||h>6||T>7||g>6)return null;const f=x=>v*(h-m*x);
  return {q:kopf+' Markiere drei Punkte, die du berechnet hast.\n'+S(J)+' für '+inIv(0,T),sol:[S('J(0)=0'),`Dreieck von $0$ bis ${S(s)}, ${v>0?'über':'unter'} der Achse:`,...kette('J('+s+')',(v<0?'-':'')+'\\frac{1}{2}\\cdot '+s+'\\cdot '+h,zt(A)),`Dreieck von ${S(s)} bis ${S(T)}, ${v>0?'unter':'über'} der Achse:`,...kette('J('+T+')',zt(A)+(v<0?'+':'-')+'\\frac{1}{2}\\cdot '+(T-s)+'\\cdot '+g,zt(B)),
    `Bei ${S(s)} ist $f$ null. Dort hat der Graph von $J$ eine waagerechte Tangente und einen ${v>0?'Hochpunkt':'Tiefpunkt'}.`,`Weil $f$ linear ist, ist der Graph von $J$ ein Stück einer Parabel. Sie ist nach ${v>0?'unten':'oben'} geöffnet und geht durch $(0|0)$, ${pkt('',s,A)} und ${pkt('',T,B)}.`],e:{P:[[s,A],[T,B]]},
    blatt:[fb([{f,from:0,to:T,w:6}],T)],graph:jb([{f:x=>v*(h*x-m*x*x/2),from:0,to:T}],T,[[0,0],[s,A],[T,B]],'Der Graph von $J$ mit den drei berechneten Punkten.')};
};
/* ---- D07 · Graphen von f und F zuordnen ---- */
BAU.D07=(R,d,i)=>{
  if(!d){
    const s=nz(R,2),v=R.sign(),m=v*R.pick([1,1,.5]),c=nz(R,2),erst=R.int(0,1),F=x=>m/2*(x-s)**2+c,H=x=>-m/2*(x-s)**2+c,N=erst?'F_1':'F_2',M=erst?'F_2':'F_1',xs=[s-3,s+3];
    return {q:'Das erste Bild zeigt den Graphen von $f$, das zweite die Graphen von $F_1$ und $F_2$. Welche der beiden Funktionen ist eine Stammfunktion von $f$? Begründe.',
      sol:["Eine Stammfunktion $F$ hat die Ableitung $F'(x)=f(x)$.",`Für ${S('x<'+s)} ist $f(x)$ ${v>0?'negativ':'positiv'}. Dort ${v>0?'fällt':'steigt'} $F$.`,`Für ${S('x>'+s)} ist $f(x)$ ${v>0?'positiv':'negativ'}. Dort ${v>0?'steigt':'fällt'} $F$.`,`Bei ${S('x='+s)} hat $F$ also einen ${v>0?'Tiefpunkt':'Hochpunkt'}.`,`$${N}$ ist eine Stammfunktion von $f$. Bei $${M}$ ist es genau umgekehrt.`],e:{N},
      blatt:[{xs,fest:[-4,4],gr:[{f:x=>m*(x-s),name:'f'}],klein:1},{xs,fest:[-4,4],gr:[{f:erst?F:H,name:'F₁'},{f:erst?H:F,name:'F₂',dash:1}],klein:1}],
      graph:{xs,fest:[-4,4],gr:[{f:x=>m*(x-s),name:'f',col:1},{f:F,name:N==='F_1'?'F₁':'F₂'}],p:[[s,c]],text:`Wo $f$ unter der x-Achse liegt, fällt $${N}$. Wo $f$ darüber liegt, steigt $${N}$.`}};
  }
  const v=R.sign(),p=R.int(-2,0),q=p+(d===1?R.pick([2,4]):2),mi=(p+q)/2;
  if(d===1){
    const a=v*(q-p===4?.5:1.5),f=x=>a*(x-p)*(x-q),F0=x=>a*(x**3/3-(p+q)*x*x/2+p*q*x),c=-F0(mi),F=x=>F0(x)+c,B=x=>a*(x-mi)**2-Math.sign(a)*2,A=R.int(0,1),N=A?'F_1':'F_2',M=A?'F_2':'F_1',xs=[p-1.5,q+1.5],[h,t]=v>0?[p,q]:[q,p];
    return {q:'Das erste Bild zeigt den Graphen von $f$, das zweite die Graphen von $F_1$ und $F_2$. An welchen Stellen hat eine Stammfunktion $F$ von $f$ einen Hochpunkt, einen Tiefpunkt und einen Wendepunkt? Welche der beiden Funktionen $F_1$ und $F_2$ ist eine Stammfunktion von $f$? Begründe.',
      sol:["Es gilt $F'(x)=f(x)$.",`Bei ${S('x='+h)} wechselt $f$ von plus zu minus. Dort hat $F$ einen Hochpunkt.`,`Bei ${S('x='+t)} wechselt $f$ von minus zu plus. Dort hat $F$ einen Tiefpunkt.`,`Bei ${S('x='+mi)} hat $f$ einen ${v>0?'Tiefpunkt':'Hochpunkt'}. Dort hat $F$ einen Wendepunkt.`,`Diese Stellen passen zu $${N}$. Also ist $${N}$ eine Stammfunktion von $f$.`,`Der Graph von $${M}$ hat bei ${S('x='+mi)} eine waagerechte Tangente. Dort ist $f$ aber nicht null.`],e:{h,t,w:mi,N},
      blatt:[{xs,fest:[-4,4],gr:[{f,name:'f'}],klein:1},{xs,fest:[-4,4],gr:[{f:A?F:B,name:'F₁'},{f:A?B:F,name:'F₂',dash:1}],klein:1}],
      graph:{xs,fest:[-4,4],gr:[{f,name:'f',col:1},{f:F,name:'F'}],lin:[p,q].map(x=>({x1:x,y1:-4,x2:x,y2:4,dash:1})),text:'An den Nullstellen von $f$ hat $F$ den Hochpunkt und den Tiefpunkt.'}};
  }
  const y=R.pick([1,3,4,-1,0].filter(y=>1)),f=x=>3*v*(x-p)*(x-q),F0=x=>v*(x**3-3*(p+q)/2*x*x+3*p*q*x),F=x=>F0(x)-F0(p)+y,y2=y-4*v,G=R.int(0,1),nF=G?'g':'h',nf=G?'h':'g',c=y+R.pick([-3,-2,-1,1,2,3]),ym=y-2*v;
  if(!ym||Math.abs(y)>4||Math.abs(y2)>4||Math.abs(ym)<1)return null;const [H,T]=v>0?[[p,y],[q,y2]]:[[q,y2],[p,y]],D=c-y;
  return {q:`Das Bild zeigt die Graphen von $g$ und $h$. Eine der beiden Funktionen ist eine Stammfunktion der anderen. Welche ist $f$ und welche ist $F$? Begründe. Eine andere Stammfunktion von $f$ geht durch ${pkt('P',p,c)}. Gib ihren Hochpunkt und ihren Tiefpunkt an.`,
    sol:[`$${nf}$ hat genau dort Nullstellen, wo $${nF}$ einen Hochpunkt oder einen Tiefpunkt hat: bei ${S(p)} und ${S(q)}.`,`Also gilt ${S(nF+"'(x)="+nf+'(x)')}. Damit ist $f=${nf}$ und $F=${nF}$.`,`Umgekehrt geht es nicht: $${nf}$ hat bei ${S('x='+mi)} einen ${v>0?'Tiefpunkt':'Hochpunkt'}, dort ist $${nF}$ aber nicht null.`,'Zwei Stammfunktionen unterscheiden sich nur um eine Konstante.',`Bei ${S('x='+p)} ist der y-Wert ${S(y)}. Gesucht ist ${S(c)}. Der Graph wird um ${Math.abs(D)===1?'eine Einheit':S(Math.abs(D))+' Einheiten'} nach ${D>0?'oben':'unten'} verschoben.`,
      ...kette('y_H',H[1]+plus(D),H[1]+D),...kette('y_T',T[1]+plus(D),T[1]+D),`Hochpunkt ${pkt('H',H[0],H[1]+D)}, Tiefpunkt ${pkt('T',T[0],T[1]+D)}`],e:{nF,H:[H[0],H[1]+D],T:[T[0],T[1]+D]},
    blatt:[{xs:[p-1,q+1],fest:[-5,5],gr:[{f:G?F:f,name:'g'},{f:G?f:F,name:'h',dash:1}],klein:1}],graph:{xs:[p-1,q+1],eng:1,gr:[{f,name:'f',col:1},{f:F,name:'F'},{f:x=>F(x)+D,dash:1}],p:[[p,c,'P']],text:'Gestrichelt ist die verschobene Stammfunktion durch $P$.'}};
};
/* ---- E · Flächen zur x-Achse ---- */
const FL=(a,b)=>`Berechne den Flächeninhalt zwischen dem Graphen von $f$ und der x-Achse im Intervall ${S(iv(a,b))}.`;
/* Rechnung in einer Zeile, wenn sie passt, sonst als Kette */
const einz=(links,...z)=>{z=ohne(z);const t=links+'='+z.join('=');return em(t)<=18?[S(t)]:kette(links,...z)};
const wertE=(n,k,x)=>x===0||setz(k,x)===zt(an(k,x))?[S(n+'('+zt(x)+')='+zt(an(k,x)))]:einz(n+'('+zt(x)+')',setz(k,x),zt(an(k,x)));
/* Flächen zwischen den Stellen st: Beträge der Differenzen von F, dann die Summe. Liefert Zeilen und Flächeninhalt */
function stuecke(F,st){
  const w=st.map(x=>an(F,x)),A=st.slice(1).map((_,i)=>Math.abs(w[i+1]-w[i])),n=A.length,su=A.reduce((s,v)=>s+v,0);
  return {A:su,z:[...st.flatMap(x=>wertE('F',F,x)),...(n>1?['Berechne jede Teilfläche für sich. Nimm den Betrag.']:['Nimm den Betrag.']),...A.flatMap((v,i)=>einz('A'+(n>1?'_'+(i+1):''),'|F('+zt(st[i+1])+')-F('+zt(st[i])+')|','|'+minus(w[i+1],w[i])+'|',zt(v))),...(n>1?kette('A',A.map(zt).join('+'),zt(su)):[])]};
}
const nst=k=>{const l=loese(k);return {z:[S('f(x)=0'),...l.z],x:l.x}};
const GF='Grün liegt über der x-Achse, orange darunter.';
BAU.E01=(R,d,i)=>{
  if(d<2){
    const v=d?-1:1,n=i%2+1,m=v*(n===2?3*R.pick([1,1,2]):2*R.int(1,2))*(n===1?1:1),a=n===1?R.int(0,2):R.int(-2,1),b=a+R.int(1,3),c=n===1?v*R.int(1,6):v*R.int(1,5),k=n===2?[c,0,m]:[c,m],F=auf(k),A=Math.abs(intk(k,a,b));
    if(A>90)return null;
    return {q:FL(a,b)+'\n'+gl('f',k),sol:[n===2?`Für jedes $x$ ist $x^2\\geq 0$. Damit ist $f(x)${v>0?'>':'<'}0$.`:`Im Intervall ist $x\\geq ${a}$. Damit ist $f(x)${v>0?'>':'<'}0$.`,`Der Graph liegt ${v>0?'über':'unter'} der x-Achse.`,'Stammfunktion:',gl('F',F),...haupt(integ(a,b,term(k)),F,a,b),...(v<0?['Ein Flächeninhalt ist positiv. Nimm den Betrag.',S('A=|'+zt(-A)+'|='+zt(A))]:[]),FE(A)],e:{A},graph:flaeche(poly(k),a,b,GF)};
  }
  const v=R.sign(),m=v*R.pick([1,3,3]),p=R.sign()*R.int(1,2),a=p-R.int(1,2),b=p+R.int(1,2),k=[m*p*p,-2*m*p,m],F=auf(k),A=Math.abs(intk(k,a,b));if(!glatt(A))return null;
  return {q:FL(a,b)+' Prüfe zuerst, ob der Graph dort die Seite der x-Achse wechselt.\n'+gl('f',k),sol:['Nullstellen:',...nst(k).z,'Schreibe $f(x)$ mit einer binomischen Formel:',S('f(x)='+(m===1?'':m===-1?'-':m+'\\cdot ')+'(x'+plus(-p)+')^2'),`Ein Quadrat ist nie negativ. Bei ${S('x='+p)} berührt der Graph die x-Achse nur, sonst liegt er überall ${v>0?'darüber':'darunter'}. Du musst nicht aufteilen.`,'Stammfunktion:',gl('F',F),...stuecke(F,[a,b]).z.filter(z=>v<0||!/Betrag/.test(z)),FE(A)],e:{A},graph:flaeche(poly(k),a,b,GF+' An der Berührstelle wechselt der Graph die Seite nicht.',{p:[[p,0]]})};
};
BAU.E02=(R,d,i)=>{
  let k,a,b;const v=R.sign();
  if(d<2){
    if(i%2){const m=2*R.int(1,2),z=R.int(-1,2);a=z-R.int(1,3);b=z+R.int(1,3);k=[-v*m*z,v*m]}
    else{const w=R.int(1,2),m=v*R.pick([1,3]);k=[-m*w*w,0,m];if(R.int(0,1)){a=0;b=w+R.int(1,2)}else{a=-w-R.int(1,2);b=0}}
  }else{const p=R.int(-2,1),q=p+R.pick([2,2,4]);k=[v*p*q,-v*(p+q),v];if(R.int(0,1)&&!((p+q)%2))k=k.map(c=>3*c);a=p-1;b=q+1;if(!(p+q)&&!p)return null}
  const l=loese(k),st=[a,...l.x.filter(x=>x>a&&x<b),b],F=auf(k),r=stuecke(F,st),f=poly(k);if(st.length!==(d<2?3:4)||r.A>80||!glatt(r.A))return null;
  const z=st.slice(1,-1);
  return {q:FL(a,b)+(d?'':` Der Graph schneidet die x-Achse dort nur bei ${S('x='+z[0])}.`)+'\n'+gl('f',k),sol:[...(d?['Nullstellen:',...nst(k).z,...(l.x.length>z.length?[`Im Intervall liegt nur ${S('x='+z[0])}.`]:[])]:[]),`Teile bei ${und(z.map(x=>S(x)))}. Dort wechselt der Graph die Seite der x-Achse.`,'Stammfunktion:',gl('F',F),...r.z,FE(r.A)],e:{A:r.A},graph:flaeche(f,a,b,GF+' Die Flächeninhalte werden addiert.',{p:z.map(x=>[x,0])})};
};
BAU.E03=(R,d,i)=>{
  const v=R.sign();let k;
  if(!d){const c=R.sign()*R.int(1,4),m=v*R.pick([1,1,2,3]);k=[0,-m*c,m]}
  else if(d===1){const w=R.int(1,3),m=v*R.pick([1,1,2,3]);if(i%2)k=[-m*w*w,0,m];else{const p=R.int(-3,1),q=p+R.pick([2,4]);if(!p||!q)return null;k=[p*q*v,-(p+q)*v,v]}}
  else{const w=R.int(1,i%2?3:2),m=v*R.pick([1,2,3,4]);k=i%2?[0,-m*w*w,0,m]:[0,0,m*w*w,0,-m]}
  const l=loese(k),F=auf(k),r=stuecke(F,l.x);if(!glatt(r.A)||l.x.length!==(d<2?2:3))return null;
  return {q:'Der Graph von $f$ und die x-Achse schließen '+(d===2?'zwei Flächenstücke':'eine Fläche')+' ein. Berechne den gesamten Flächeninhalt.'.replace('gesamten ',d===2?'gesamten ':'')+'\n'+gl('f',k),
    sol:['Die Nullstellen begrenzen die Fläche.',...nst(k).z,...(d===2?[i%2?'Bei $0$ wechselt der Graph die Seite der x-Achse. Teile dort.':'Bei $0$ berührt der Graph die x-Achse. Dort treffen sich die beiden Stücke.']:[]),'Stammfunktion:',gl('F',F),...r.z,FE(r.A)],e:{A:r.A},graph:flaeche(poly(k),l.x[0],l.x.at(-1),GF,{p:l.x.map(x=>[x,0]),rand:.7})};
};
const ce=(c,t)=>(c===1?'':c===-1?'-':c+'\\cdot ')+t;
BAU.E08=(R,d,i)=>{
  if(!d){
    const c=R.int(1,6),n=R.pick([2,3,4,5,6,7,8]),v=i%3===2?-1:1,A=c*(n-1),f=x=>v*c*Math.exp(x);
    return {q:FL(0,0).replace(/im Intervall.*$/,'')+`im Intervall ${S('[0;\\ln('+n+')]')}.\n`+S('f(x)='+ce(v*c,'e^x')),sol:[`$e^x$ ist immer positiv. Der Graph liegt also überall ${v>0?'über':'unter'} der x-Achse.`,'Stammfunktion:',S('F(x)='+ce(v*c,'e^x')),...kette('F(\\ln('+n+'))',ce(v*c,'e^{\\ln('+n+')}'),...(c>1||v<0?[v*c+'\\cdot '+n]:[]),v*c*n),...kette('F(0)',ce(v*c,'e^0'),v*c),...(v<0?['Nimm den Betrag.']:[]),...kette('A',v<0?'|'+minus(v*c*n,v*c)+'|':minus(c*n,c),A),FE(A)],e:{A},graph:flaeche(f,0,Math.log(n),GF)};
  }
  if(d===1){
    const a=R.int(2,6),c=R.int(1,4),b=a*a,L='\\ln('+a+')',A=c*(b-2*a+1),f=x=>c*Math.exp(x)-c*a,ca=c*a,cb=c*b;if(A>100)return null;
    const mL=n=>n+'\\cdot '+L;
    return {q:FL(0,0).replace(/im Intervall.*$/,'')+`im Intervall ${S('[0;\\ln('+b+')]')}.\n`+S('f(x)='+ce(c,'e^x')+'-'+ca),
      sol:['Nullstelle:',S('0='+ce(c,'e^x')+'-'+ca+STR+'+'+ca),S(ca+'='+ce(c,'e^x')+STR+(c>1?'{:}\\,'+c:'\\ln')),...(c>1?[S(a+'=e^x'+STR+'\\ln')]:[]),S('x='+L),'Links davon liegt der Graph unter der x-Achse, rechts davon darüber.','Stammfunktion:',S('F(x)='+ce(c,'e^x')+'-'+ca+'x'),S('F(0)='+c),S('F('+L+')='+ca+'-'+mL(ca)),`Es gilt ${S('\\ln('+b+')=2\\cdot '+L)}.`,S('F(\\ln('+b+'))='+cb+'-'+mL(2*ca)),
        'Links: $A_1=F(0)-F('+L+')$',S('A_1='+c+'-'+ca+'+'+mL(ca)),S('='+(c-ca)+'+'+mL(ca)),'Rechts: $A_2=F(\\ln('+b+'))-F('+L+')$',S('A_2='+(cb-ca)+'-'+mL(ca)),'Addiere. Die Logarithmen heben sich auf.',...kette('A',(c-ca)+'+'+(cb-ca),A),FE(A)],e:{A},graph:flaeche(f,0,Math.log(b),GF,{p:[[Math.log(a),0]]})};
  }
  const m=R.int(1,4),c=R.int(1,5),q=R.int(0,1),I=c*(-m-1),E=k=>k===1?'e':'e^{'+k+'}',f=x=>c*(m-x)*Math.exp(x),K=ce(c,'('+m+'-x)\\cdot e^x'),G=ce(c,'('+(m+1)+'-x)\\cdot e^x');
  return {q:'Der Graph von $f$, die x-Achse und die y-Achse schließen eine Fläche ein. Zeige, dass $F$ eine Stammfunktion von $f$ ist, und berechne den Flächeninhalt. '+`Berechne auch das Integral von $0$ bis $${m+1}$ und erkläre, warum es kein Flächeninhalt ist.\n`+S('f(x)='+K)+' und '+S('F(x)='+G),
    sol:['Produktregel:',S("F'(x)="+ce(-c,'e^x')+'+'+G),S('='+K),"Es gilt $F'(x)=f(x)$.",`Nullstelle: $e^x$ ist nie null. Also gilt ${S(m+'-x=0')}, und damit ${S('x='+m)}.`,...kette('F('+m+')',ce(c,'1\\cdot e^{'+m+'}').replace(/^1\\cdot /,''),ce(c,E(m))),...kette('F(0)',ce(c,m+1+'\\cdot e^0'),c*(m+1)),S('A=F('+m+')-F(0)'),S('='+ce(c,E(m))+'-'+c*(m+1)),'Integral bis $'+(m+1)+'$:',S('F('+(m+1)+')=0'),...kette('F('+(m+1)+')-F(0)','0-'+c*(m+1),I),`Rechts von ${S(m)} liegt der Graph unter der x-Achse. Dieser Teil zählt negativ und überwiegt. Ein Flächeninhalt ist nie negativ.`,`Der Flächeninhalt beträgt ${S(ce(c,E(m))+'-'+c*(m+1))} FE.`],
    e:{A:c*(Math.exp(m)-m-1),t:(c>1?c+'*':'')+'e^'+m+'-'+c*(m+1),I},graph:flaeche(f,0,m+1,'Die grüne Fläche ist gesucht. Der orange Teil gehört nur zum Integral bis '+S(m+1)+'.',{p:[[m,0]]})};
};
/* ---- F · Fläche zwischen zwei Graphen ---- */
const zwei=(f,g,a,b,text,mehr={})=>({xs:[a,b],gr:[{f:poly(f),name:'f'},{f:poly(g),name:'g'}],fl:[{f:poly(f),g:poly(g),from:a,to:b,v:'f'}],text:text||'Grün liegt $f$ oben, orange liegt $g$ oben.',...mehr});
const ZW=(a,b)=>`Berechne den Flächeninhalt zwischen den Graphen von $f$ und $g$ im Intervall ${S(iv(a,b))}.`,fg=(f,g)=>gl('f',f)+' und '+gl('g',g);
/* Differenz h(x) = f(x) − g(x) ausrechnen */
const differenz=(f,g)=>{const h=minusK(f,g);while(h.length>1&&!h.at(-1))h.pop();const t=term(g),ein='='+term(f)+'-'+(viele(t)?'('+t+')':t);return {h,z:[S('h(x)=f(x)-g(x)'),S(ein),...('='+term(h)===ein?[]:[S('='+term(h))])]}};
BAU.F01=(R,d,i)=>{
  let f,g,a,b,grund;
  if(!d){const c=R.int(1,6),n=i%2+1,lo=n===2?[R.int(-3,3),0,R.pick([1,2])]:[R.int(-4,4),nz(R,3)];a=R.int(-2,1);b=a+R.int(2,4);const hi=lo.slice();hi[0]+=c;[f,g]=R.int(0,1)?[hi,lo]:[lo,hi]}
  else if(d===1){a=R.int(-1,0);b=a+R.int(2,3);const p=R.int(1,3),s=R.int(1,4),n=i%2,m=Math.max(a*a,b*b);const u=n?[-p,0,-3]:[-p,-R.int(1,2)],w=u.map(c=>c);w[0]-=s;if(n){w[2]=-3;u[2]=0;u.length=1;}else{a=0;b=R.int(2,4);w[1]=u[1]-R.pick([0,2])}[f,g]=R.int(0,1)?[u,w]:[w,u]}
  else{const p=R.int(-1,2),m=R.pick([1,3,3]),t=nz(R,3),n=R.int(-3,3);a=p-R.int(1,2);b=p+R.int(1,2);g=[n,t];f=[n+m*p*p,t-2*m*p,m];if(!p&&!R.int(0,2)||!glatt(intk(minusK(f,g),a,b)))return null;if(R.int(0,1))[f,g]=[g,f]}
  const D=differenz(f,g),h=D.h,F=auf(h),A=Math.abs(intk(h,a,b)),oben=intk(h,a,b)>0?'f':'g',un=oben==='f'?'g':'f',H=h.length-1;if(!glatt(A)||A>80)return null;
  const p=d===2&&-h[1]/h[2]/2;
  return {q:ZW(a,b)+(d===2?' Prüfe zuerst, ob die Graphen dort ihre Reihenfolge wechseln.':'')+'\n'+fg(f,g),sol:['Bilde die Differenz der beiden Funktionen.',...D.z,...(d===2?[S('='+ce(h[2],p?'(x'+plus(-p)+')^2':'x^2'))].filter(z=>z!==D.z.at(-1)):[]),
      H?d===2?`Ein Quadrat ist nie negativ. Bei ${S('x='+p)} berühren sich die Graphen nur. Überall sonst liegt der Graph von $${oben}$ oben.`:`Im Intervall ist die Differenz nie ${h[0]>0?'negativ':'positiv'}. Der Graph von $${oben}$ liegt oben.`:`Der Abstand ist überall gleich. Der Graph von $${oben}$ liegt oben.`,
      ...(d===1?['Dass beide Graphen unter der x-Achse liegen, spielt keine Rolle.']:[]),'Stammfunktion der Differenz:',S('H(x)='+term(F)),...stuecke(F,[a,b]).z.map(z=>z.replace(/F\(/g,'H(')).filter(z=>oben==='g'||!/Betrag/.test(z)).map(z=>oben==='f'?z.replace(/\|/g,''):z),FE(A)],e:{A},graph:zwei(f,g,a,b)};
};
/* Gleichung f(x) = g(x) nach 0 = … umstellen und lösen: die kürzere Seite wird Summand für Summand herübergebracht */
const schnittZ=(f,g)=>{const [m,n]=f.length>g.length?[f,g]:[g,f],z=[S('f(x)=g(x)'),...(m===f?[S(term(f)+'='+term(g)+STR+'\\text{ Seiten tauschen}')]:[])];let l=n.slice(),r=m.slice();for(let e=l.length-1;e>=0;e--)if(l[e]){z.push(S(term(l)+'='+term(r)+STR+(l[e]>0?'-':'+')+term([...Array(e).fill(0),Math.abs(l[e])])));r[e]-=l[e];l[e]=0}while(r.length>1&&!r.at(-1))r.pop();const q=loese(r);return {z:[...z,...q.z],x:q.x}};
BAU.F02=(R,d,i)=>{
  let f,g;const m=R.pick([1,1,2,3]),v=R.sign();
  if(!d){const p=R.sign()*R.int(1,4);g=[0,0,m];f=[0,m*p]}
  else{const p=R.int(-3,1),q=p+R.pick([2,4]);if(p+q===0||!p||!q)return null;const h=[p*q,-(p+q),1].map(c=>c*(d===1&&i%2?-1:1)),[n,t]=d===2?R.pick([[nz(R,3),0],[0,nz(R,3)],[-h[0],nz(R,3)],[nz(R,3),-h[1]],[-h[0],0],[0,-h[1]]]):[nz(R,3),nz(R,3)];g=[h[0]+n,h[1]+t,h[2]];f=[n,t];if(d===2){const c=R.sign();g=[...g,c];f=[...f,0,c]}}
  if(v<0)[f,g]=[g,f];
  let s;try{s=schnittZ(f,g)}catch{return null}
  const D=differenz(f,g),F=auf(D.h),r=stuecke(F,s.x);if(s.x.length!==2||!s.x.every(x=>x%1===0)||!glatt(r.A)||r.A>90)return null;
  return {q:'Die Graphen von $f$ und $g$ schließen eine Fläche ein. Berechne ihren Flächeninhalt.\n'+fg(f,g),sol:['Schnittstellen der beiden Graphen:',...s.z,'Differenz der beiden Funktionen:',...D.z,'Stammfunktion der Differenz:',S('H(x)='+term(F)),...r.z.map(z=>z.replace(/F\(/g,'H(')),FE(r.A)],e:{A:r.A,x:s.x},graph:d===2?flaeche(poly(D.h),s.x[0],s.x[1],'Das Bild zeigt die Differenz $h(x)=f(x)-g(x)$. Ihre Fläche zur x-Achse ist genauso groß wie die gesuchte Fläche.'):zwei(f,g,s.x[0],s.x[1],0,{rand:.6})};
};
BAU.F03=(R,d,i)=>{
  let h,a,b;const v=R.sign();
  if(!d){const z=R.int(-1,2),m=R.pick([1,2]);a=z-R.int(1,3);b=z+R.int(1,3);h=[-v*m*z,v*m]}
  else if(d===1){const p=R.sign()*R.int(1,3),m=v*R.pick([1,1,3]);h=[0,-m*p,m];[a,b]=p>0?[0,p+R.int(1,2)]:[p-R.int(1,2),0]}
  else{const p=R.int(-2,1),q=p+R.pick([2,2,4]);h=[p*q*v,-(p+q)*v,v];a=p-1;b=q+1}
  const n=R.int(-3,3),t=nz(R,3),g=d&&R.int(0,1)&&d===1?[n,t]:[n,t],f=h.map((c,e)=>c+(g[e]||0));if(!f.at(-1)||d===0&&!f[1])return null;
  let s;try{s=schnittZ(f,g)}catch{return null}
  const innen=s.x.filter(x=>x>a&&x<b),st=[a,...innen,b],D=differenz(f,g),F=auf(D.h),r=stuecke(F,st);if(innen.length!==(d<2?1:2)||!glatt(r.A)||r.A>80||!s.x.every(x=>x%1===0))return null;
  return {q:ZW(a,b)+(d?'':` Die Graphen schneiden sich bei ${S('x='+innen[0])}.`)+'\n'+fg(f,g),sol:[...(d?['Schnittstellen der beiden Graphen:',...s.z]:[]),`Bei ${und(innen.map(x=>S(x)))} wechseln die Graphen ihre Reihenfolge. Teile dort.`,'Differenz der beiden Funktionen:',...D.z,'Stammfunktion der Differenz:',S('H(x)='+term(F)),...r.z.map(z=>z.replace(/F\(/g,'H(')),FE(r.A)],e:{A:r.A},graph:zwei(f,g,a,b)};
};
BAU.F05=(R,d,i)=>{
  if(d<2){
    const c=d?R.pick([1,2,3,.5,.25,.5]):R.pick([1,2,3,.5,.25]),p=2*R.int(1,4)*R.sign(),k=[0,0,c],y=c*p*p,m=2*c*p,n=-y,z=p/2,A=Math.abs(c*p**3/12),I=Math.abs(c*p**3/3),AD=Math.abs(p/2*y/2),F=auf(k),lo=Math.min(0,p),hi=Math.max(0,p);
    if(y%1||m%1||y>36||!glatt(A))return null;
    const bild={xs:[lo,hi],gr:[{f:poly(k),name:'f'},{f:x=>m*x+n,name:'t'}],p:[[p,y]],rand:.6,fl:p>0?[{f:poly(k),from:0,to:z,v:1},{f:poly(k),g:x=>m*x+n,from:z,to:p,v:1}]:[{f:poly(k),g:x=>m*x+n,from:p,to:z,v:1},{f:poly(k),from:z,to:0,v:1}],text:'Die Fläche liegt zwischen Graph, Tangente und x-Achse.'};
    return {q:(d?`Stelle die Gleichung der Tangente $t$ an den Graphen von $f$ an der Stelle ${S('x='+p)} auf. Der Graph, die Tangente und die x-Achse schließen eine Fläche ein. Berechne ihren Flächeninhalt.\n`+gl('f',k):`Die Gerade $t$ ist die Tangente an den Graphen von $f$ im Punkt ${pkt('P',p,y)}. Der Graph, die Tangente und die x-Achse schließen eine Fläche ein. Berechne ihren Flächeninhalt.\n`+gl('f',k)+' und '+gl('t',[n,m])),
      sol:[...(d?['Ansatz: $t(x)=mx+n$',...kette('f('+p+')',setz(k,p),y),S("f'(x)="+term(abl(k))),...kette("m=f'("+p+')',setz(abl(k),p),m),`Setze $m$ und den Punkt ${pkt('P',p,y)} ein.`,S(y+'='+m+'\\cdot '+kz(p)+'+n'),S(y+'='+m*p+'+n'+STR+plus(-m*p)),S(n+'=n'),gl('t',[n,m])]:[]),'Nullstelle der Tangente:',...loese([n,m]).z,
        `Fläche unter dem Graphen von ${S(lo)} bis ${S(hi)}:`,gl('F',F),...kette('A_1','F('+hi+')-F('+lo+')',minus(an(F,hi),an(F,lo)),zt(I)),`Unter der Tangente liegt ein Dreieck, das nicht dazugehört. Es reicht von ${S(Math.min(z,p))} bis ${S(Math.max(z,p))}.`,...kette('A_2','\\frac{1}{2}\\cdot '+Math.abs(z)+'\\cdot '+y,zt(AD)),...kette('A',zt(I)+'-'+zt(AD),zt(A)),FE(A)],
      e:{A,t:[n,m]},graph:{...bild,fl:[...bild.fl,{f:x=>m*x+n,from:Math.min(z,p),to:Math.max(z,p),v:-1}],text:'Grün ist die gesuchte Fläche. Das orange Dreieck unter der Tangente wird abgezogen.'},...(d?{}:{blatt:[bild]})};
  }
  const w=R.int(1,4),c=R.pick([1,1,2,3,4,.5,.25])*(R.int(0,2)?1:-1),k=[c*w*w,0,-c],m=2*c*w,n=2*c*w*w,AD=Math.abs(2*c*w**3),I=Math.abs(4*c*w**3/3),A=AD-I;if(k[0]%1||m%1||!glatt(A)||Math.abs(n)>24)return null;
  return {q:'An den Graphen von $f$ wird an beiden Nullstellen je eine Tangente angelegt. Die beiden Tangenten und der Graph schließen eine Fläche ein. Stelle die Tangentengleichungen auf und berechne den Flächeninhalt.\n'+gl('f',k),
    sol:[...nst(k).z,S("f'(x)="+term(abl(k))),S("f'("+-w+')='+m),S("f'("+w+')='+-m),`Tangente bei ${S(-w)}: Setze in $t_1(x)=mx+n$ ein.`,S('0='+m+'\\cdot ('+-w+')+n'),S('0='+-m*w+'+n'+STR+plus(m*w)),S(n+'=n'),S('t_1(x)='+term([n,m])),`Der Graph ist symmetrisch zur y-Achse. Bei ${S(w)} gilt:`,S('t_2(x)='+term([n,-m])),`Die Tangenten schneiden sich in ${pkt('S',0,n)}. Mit der x-Achse bilden sie ein Dreieck.`,...kette('A_1','\\frac{1}{2}\\cdot '+2*w+'\\cdot '+Math.abs(n),zt(AD)),'Fläche zwischen dem Graphen und der x-Achse:',gl('F',auf(k)),...kette('A_2','|F('+w+')-F('+-w+')|','|'+minus(an(auf(k),w),an(auf(k),-w))+'|',zt(I)),...kette('A',zt(AD)+'-'+zt(I),zt(A)),FE(A)],
    e:{A,t1:[n,m],t2:[n,-m]},graph:{xs:[-w,w],gr:[{f:poly(k),name:'f'},{f:x=>m*x+n,from:-w,to:0},{f:x=>-m*x+n,from:0,to:w}],fl:[{f:x=>m*x+n,g:poly(k),from:-w,to:0,v:1},{f:x=>-m*x+n,g:poly(k),from:0,to:w,v:1}],p:[[-w,0],[w,0],[0,n]],rand:.6,text:'Die Fläche liegt zwischen den beiden Tangenten und dem Graphen.'}};
};
/* ---- G · Mittelwerte ---- */
const MW='\\overline{m}', BR=(a,b)=>kette('b-a',b+'-'+kz(a),b-a), mitte=(k,a,b,text)=>({xs:[a,b],gr:[{f:poly(k),name:'f'},{f:()=>intk(k,a,b)/(b-a),from:a,to:b,w:6}],fl:[{f:poly(k),from:a,to:b,v:0}],text:text||'Das Rechteck mit der Höhe des Mittelwerts ergibt dasselbe Integral wie der Graph von $f$.'});
const FM=S(MW+'=\\frac{1}{b-a}\\cdot \\int_a^b f(x)\\,dx');
BAU.G01=(R,d,i)=>{
  const a=d===2?-R.int(0,2):R.int(-2,2),b=a+R.pick(d?[2,3,4]:[2,3,4,5,6]);
  if(!d){const m=nz(R,9),W=R.int(0,2)?m*(b-a):m*(b-a)+R.int(1,b-a-1||1),M=W/(b-a);if(!W)return null;
    return {q:`Berechne den Mittelwert $${MW}$ der Funktion $f$ im Intervall ${S(iv(a,b))}. Bekannt ist:\n`+groß(INT(a,b)+'='+W),sol:['Breite des Intervalls:',...BR(a,b),'Teile das Integral durch die Breite.',...kette(MW,'\\frac{1}{'+(b-a)+'}\\cdot '+kz(W),zt(M))],e:{M}}}
  const k=d===1?[R.int(1,6),...(i%2?[0,R.pick([1,3])]:[2*R.int(1,2)])]:i%2?[nz(R,6),2*nz(R,2)]:[-R.int(1,6),0,R.pick([1,3])],A=d===1&&k.length===2?Math.max(a,0):a,B=A+(b-a),I=intk(k,A,B),M=I/(B-A),F=auf(k),f=poly(k);
  if(!glatt(M)||Math.abs(M)>40||betrag(M).includes(','))return null;
  if(d===2){let u=0,o=0;for(let x=A;x<=B;x+=.05){if(f(x)>.2)o=1;if(f(x)<-.2)u=1}if(!u||!o)return null}
  return {q:`Berechne den Mittelwert $${MW}$ der Funktion $f$ im Intervall ${S(iv(A,B))}.`+(d===2?' Der Graph wechselt dort die Seite der x-Achse. Entscheide, ob du aufteilen musst.':'')+'\n'+gl('f',k),
    sol:['Der Mittelwert ist das Integral geteilt durch die Breite:',FM,...(d===2?['Beim Mittelwert zählen Werte unter der x-Achse negativ. Du musst nicht aufteilen.']:[]),'Stammfunktion:',gl('F',F),...haupt(integ(A,B,term(k)),F,A,B),'Breite des Intervalls:',...BR(A,B),...kette(MW,'\\frac{1}{'+(B-A)+'}\\cdot '+(I<0?'('+zt(I)+')':zt(I)),zt(M))],e:{M},graph:mitte(k,A,B)};
};
const GERAET=[
  {wer:'Ein Drucker',tut:'druckt',ein:'Seiten',zeit:'Minute',r:[2,8,5],was:'Seiten',frage:'Wie viele Seiten pro Minute hätte er gleichmäßig drucken müssen, um in derselben Zeit genauso viele Seiten zu schaffen?'},
  {wer:'Eine Radfahrerin',tut:'fährt',ein:'Kilometer',zeit:'Stunde',r:[5,9,3],was:'Kilometer',frage:'Mit welcher gleichbleibenden Geschwindigkeit wäre sie in derselben Zeit genauso weit gekommen?'},
  {wer:'Ein Heizgerät',tut:'verbraucht',ein:'Kilowattstunden',zeit:'Stunde',r:[1,6,1],was:'Kilowattstunden',frage:'Wie viele Kilowattstunden pro Stunde würde es bei gleichmäßigem Betrieb verbrauchen, damit der gesamte Verbrauch gleich bleibt?'},
  {wer:'Eine Abfüllanlage',tut:'füllt',ein:'Flaschen',zeit:'Minute',r:[3,12,10],was:'Flaschen',frage:'Wie viele Flaschen pro Minute müsste sie gleichmäßig füllen, um in derselben Zeit genauso viele zu schaffen?'}
];
const ANSTIEG=[
  {t:(p,a,h,r)=>`Eine Radfahrerin wartet ${p} Sekunden an einer Ampel. Dann wird sie ${a} Sekunden lang gleichmäßig schneller, bis sie ${r} Meter pro Sekunde fährt. So fährt sie noch ${h} Sekunden weiter. Berechne ihre mittlere Geschwindigkeit in der gesamten Zeit.`,e:'Meter pro Sekunde',w:'Meter',r:[2,10],s:1},
  {t:(p,a,h,r)=>`Eine Solaranlage liefert in der ${p===1?'ersten Stunde':`Zeit der ersten ${p} Stunden`} eines Tages keinen Strom. Dann steigt ihre Leistung ${a} Stunden lang gleichmäßig von $0$ auf ${r} Kilowatt. Danach bleibt sie ${h===1?'eine Stunde':h+' Stunden'} lang gleich. Berechne die mittlere Leistung in der gesamten Zeit.`,e:'Kilowatt',w:'Kilowattstunden',r:[2,12]},
  {t:(p,a,h,r)=>`Ein Rasensprenger ist ${p===1?'eine Minute':p+' Minuten'} lang aus. Dann öffnet sich das Ventil langsam: ${a} Minuten lang steigt der Durchfluss gleichmäßig von $0$ auf ${r} Liter pro Minute. Danach bleibt er ${h===1?'eine Minute':h+' Minuten'} lang gleich. Berechne den mittleren Durchfluss in der gesamten Zeit.`,e:'Liter pro Minute',w:'Liter',r:[4,20]}
];
BAU.G02=(R,d,i)=>{
  if(d<2){
    const g=GERAET[i%4],[u,o,st]=g.r,x=R.int(u,o)*st,y=R.int(u,o)*st,T=R.int(1,d?4:3),U=d?R.int(1,6):T,W=x*T+y*U,M=W/(T+U);if(x===y||x===1||y===1||d&&T===U||M%1&&(M*2)%1)return null;
    return {q:`${g.wer} ${g.tut} zuerst ${zeitW(T,g.zeit)} lang ${x} ${g.ein} pro ${g.zeit} und danach ${zeitW(U,g.zeit)} lang ${y} ${g.ein} pro ${g.zeit}. ${g.frage}`,sol:[`Gesamtmenge: Rate mal Dauer für jede Phase`,...kette('W',x+'\\cdot '+T+'+'+y+'\\cdot '+U,W),'Gesamte Dauer:',S(T+'+'+U+'='+(T+U)),'Teile die Gesamtmenge durch die gesamte Dauer.',...kette(MW,'\\frac{'+W+'}{'+(T+U)+'}',komma(M)),`Es sind ${S(komma(M))} ${g.ein} pro ${g.zeit}.`],e:{M},
      graph:{xs:[0,T+U],nx:g.zeit==='Minute'?'t in min':'t in h',ny:'Rate',gr:[{f:()=>M,from:0,to:T+U,w:6}],fl:[{f:()=>x,from:0,to:T,v:0},{f:()=>y,from:T,to:T+U,v:0}],text:'Unter der dicken Strecke liegt genauso viel Fläche wie in den beiden Rechtecken.'}};
  }
  const c=ANSTIEG[i%3],p=R.int(1,c.s?8:4),a=R.int(2,6),h=c.s?R.int(3,10):R.int(1,6),r=R.int(...c.r),T=p+a+h,W=a*r/2+h*r,M=W/T;if(M%1&&(M*2)%1||W%1||T>18)return null;const f=t=>t<p?0:t<p+a?r*(t-p)/a:r;
  return {q:c.t(p,a,h,r),sol:['Berechne für jeden Abschnitt die Fläche unter der Kurve.','Pause: $0$','Gleichmäßiger Anstieg, ein Dreieck:',...kette('A_1','\\frac{1}{2}\\cdot '+a+'\\cdot '+r,a*r/2),'Gleichbleibend, ein Rechteck:',...kette('A_2',h+'\\cdot '+r,h*r),...kette('A',a*r/2+'+'+h*r,W),'Gesamte Dauer mit Pause:',S(p+'+'+a+'+'+h+'='+T),...kette(MW,'\\frac{A}{'+T+'}','\\frac{'+W+'}{'+T+'}',komma(M)),`Der Mittelwert beträgt ${S(komma(M))} ${c.e}.`],e:{M},
    graph:{xs:[0,T],nx:c.s?'t in s':i%3===1?'t in h':'t in min',ny:'Rate',gr:[{f,from:0,to:T},{f:()=>M,from:0,to:T,w:6}],fl:[{f,from:p,to:T,v:0}],text:'Die Pause hat keine Fläche, zählt aber zur gesamten Dauer. Unter der dicken Strecke liegt genauso viel Fläche.'}};
};
const MESSE=[
  {t:(n,a,b,T)=>`${n} misst die Temperatur in einem Gewächshaus. Um 8 Uhr sind es ${a} °C, ${T} Stunden später ${b} °C.`,g:'Temperatur',e:'°C',z:'Stunde',r:[1,4],a:[8,16]},
  {t:(n,a,b,T)=>`${n} beobachtet einen Heißluftballon. Er ist zuerst ${a} m hoch, ${T} Minuten später ${b} m.`,g:'Höhe',e:'m',z:'Minute',r:[10,40],a:[50,120]},
  {t:(n,a,b,T)=>`${n} misst den Wasserstand eines Bachs nach einem Gewitter. Zuerst sind es ${a} cm, ${T} Stunden später ${b} cm.`,g:'Tiefe',e:'cm',z:'Stunde',r:[3,12],a:[20,50]},
  {t:(n,a,b,T)=>`${n} misst, wie hoch eine Sonnenblume ist. Zuerst sind es ${a} cm, ${T} Tage später ${b} cm.`,g:'Höhe',e:'cm',z:'Tag',r:[2,6],a:[20,90]}
];
BAU.G03=(R,d,i)=>{
  if(!d){const c=MESSE[i%4],n=R.pick(['Mira','Ben','Aylin','Tom','Lena','Emil']),T=R.int(2,8),r=R.int(...c.r),a=R.int(...c.a),b=a+r*T;
    return {q:c.t(n,a,b,T)+` ${n} rechnet ${S('\\frac{'+b+'-'+a+'}{'+T+'}='+r)} und sagt: „Das ist die mittlere ${c.g}.“ Erkläre mit der Einheit, was wirklich berechnet wurde.`,
      sol:[`Oben im Bruch steht ein Unterschied in ${c.e}. Geteilt wird durch die Zeit.`,`Die Einheit ist ${c.e} pro ${c.z}. Eine ${c.g} hat aber die Einheit ${c.e}.`,`Berechnet wurde die mittlere Änderungsrate: ${S(r)} ${c.e} pro ${c.z}.`,`Für die mittlere ${c.g} brauchst du den ganzen Verlauf. Teile das Integral der ${c.g} durch die Dauer.`],e:{},
      graph:{xs:[0,T],nx:'t',ny:c.g,sk:1,gr:[{f:t=>1+3*(t/T)**2,from:0,to:T},{f:t=>1+3*t/T,from:0,to:T,dash:1}],fl:[{f:t=>1+3*(t/T)**2,from:0,to:T,v:0}],text:'Die Steigung der gestrichelten Strecke ist die mittlere Änderungsrate. Für den Mittelwert zählt die Fläche unter der Kurve. Der Verlauf ist hier nur ein Beispiel.'}}}
  if(d===1){const c=R.pick([1,1,2,3,-1,-3]),n=R.int(0,6),b=R.int(2,4),k=[n,0,c],F=auf(k),I=an(F,b),M=I/b,K=(n+an(k,b))/2;if(!glatt(M)||Math.abs(an(k,b))>50)return null;
    return {q:`Kim rechnet als Mittelwert von $f$ im Intervall ${S(iv(0,b))} einfach ${S('\\frac{f(0)+f('+b+')}{2}')}. Prüfe das mit einem Integral und erkläre den Unterschied.\n`+gl('f',k),
      sol:['Rechnung von Kim:',...kette('\\frac{f(0)+f('+b+')}{2}','\\frac{'+zt(n)+'+'+kz(an(k,b))+'}{2}',zt(K)),'Mittelwert mit dem Integral:',gl('F',F),...wert('F',F,b),S('F(0)=0'),...kette(MW,'\\frac{1}{'+b+'}\\cdot '+(I<0?'('+zt(I)+')':zt(I)),zt(M)),`Der Vorschlag ist falsch. Die Parabel verläuft ${c>0?'unter':'über'} der Strecke zwischen den beiden Randpunkten. Deshalb ist der Wert von Kim zu ${c>0?'groß':'klein'}.`],e:{M},
      graph:{xs:[0,b],gr:[{f:poly(k),name:'f'},{f:x=>n+(an(k,b)-n)*x/b,from:0,to:b,dash:1},{f:()=>M,from:0,to:b,w:6}],p:[[0,n],[b,an(k,b)]],text:'Gestrichelt ist die Strecke zwischen den Randpunkten. Die dicke Strecke zeigt den richtigen Mittelwert.'}}}
  const m=2*nz(R,4),n=nz(R,6),h=m/2,A=(t,e='')=>(Math.abs(h)===1?(h<0?'-':''):h+'\\cdot ')+t+e;
  return {q:`Zeige für ein beliebiges Intervall ${S('[a;b]')}: Der Mittelwert von $f$ ist genau das Mittel der beiden Randwerte. Erkläre auch, warum das nicht die mittlere Änderungsrate ist.\n`+gl('f',[n,m]),
    sol:[gl('F',auf([n,m])),S('F(b)-F(a)='+A('(b^2-a^2)')+plus(n)+'\\cdot (b-a)'),'Es gilt $b^2-a^2=(b+a)\\cdot (b-a)$. Teile durch die Breite $b-a$.',S(MW+'='+A('(b+a)')+plus(n)),'Mittel der Randwerte:',S('\\frac{f(a)+f(b)}{2}=\\frac{'+m+'a'+plus(n)+(m<0?'':'+')+m+'b'+plus(n)+'}{2}'),S('='+A('(a+b)')+plus(n)),'Beide Terme sind gleich.',`Die mittlere Änderungsrate ist die Steigung ${S(m)}. Sie ist überall gleich, der Mittelwert hängt dagegen vom Intervall ab.`],e:{},
    graph:{xs:[0,4],eng:1,gr:[{f:poly([n,m]),name:'f'},{f:()=>n+2*m,from:0,to:4,w:6}],p:[[0,n],[4,n+4*m]],text:'Ein Beispiel mit $a=0$ und $b=4$. Der Mittelwert wird genau in der Mitte des Intervalls erreicht.'}};
};
/* ---- H · Rotationskörper (Leistungskurs) ---- */
const DREH=(a,b)=>`Der Graph von $f$ rotiert im Intervall ${S(iv(a,b))} um die x-Achse. `, pz=v=>v===1?'\\pi':zt(v)+'\\pi', pk=t=>/^\d+$/.test(t)?t+'^2':'('+t+')^2';
const quad=k=>{const q=Array(2*k.length-1).fill(0);k.forEach((a,i)=>k.forEach((b,j)=>q[i+j]+=a*b));return q}, VE=v=>`Das Volumen beträgt ${S(pz(v))} VE.`;
const koerper=(rs,text,mehr={})=>({xs:[rs[0][1],rs.at(-1)[2]],dreh:1,gr:rs.flatMap(([f,a,b,g])=>[{f,from:a,to:b,w:5},{f:x=>-f(x),from:a,to:b,w:5},...(g?[{f:g,from:a,to:b},{f:x=>-g(x),from:a,to:b}]:[])]),fl:rs.flatMap(([f,a,b,g])=>[{f,g:g||(()=>0),from:a,to:b,v:0},{f:x=>-f(x),g:g?x=>-g(x):()=>0,from:a,to:b,v:0}]),text,...mehr});
const QT='So sieht der Körper von der Seite aus. Jeder Schnitt senkrecht zur x-Achse ist ein Kreis.';
/* Volumen aus dem Quadrat des Radius (Liste q): Zeilen ab dem Integral */
const vol=(q,a,b,n='V')=>{const F=auf(q),v=an(F,b)-an(F,a);return {v,z:['Stammfunktion ohne $\\pi$:',gl('F',F),...wertE('F',F,b),...wertE('F',F,a),...kette(n,'\\pi\\cdot ('+minus(an(F,b),an(F,a))+')',pz(v))]}};
BAU.H01=(R,d,i)=>{
  const auftrag='Gib den Radius $r(x)$ eines Querschnitts und den Ansatz für das Volumen an. Du musst das Integral nicht ausrechnen.\n';
  let k,rk,a,b,q,vor=[];
  if(!d){k=[R.int(1,5),R.pick([1,1,2,3,.5])];a=R.int(0,2);b=a+R.int(1,4);rk=k;q=DREH(a,b)+auftrag+gl('f',k);vor=['Der Graph liegt im Intervall über der x-Achse. Der Radius ist der y-Wert.']}
  else if(d===1){const c=R.int(3,8),m=R.pick([1,1,2]);k=[-c*m,m];a=R.int(0,2);b=a+R.int(1,3);if(b>=c)return null;rk=k.map(x=>-x);q=DREH(a,b)+auftrag+gl('f',k);vor=['Der Graph liegt im Intervall unter der x-Achse. Ein Radius ist aber nie negativ.',S('r(x)=-f(x)')]}
  else{const c=R.int(5,12),m=R.pick([1,1,2])*(R.int(0,1)||-1);a=0;b=R.int(2,5);k=[c,m];if(c+m*b<2)return null;rk=k.map(x=>x/2);const w=R.pick(['Ein Stuhlbein','Ein Kerzenständer','Ein Griff','Ein Pfeiler aus Holz']);q=`${w} ist rund und liegt auf der x-Achse von $0$ bis $${b}$ (alle Längen in Dezimetern). An der Stelle $x$ hat ${/^Ein (S|K|G|P)/.test(w)?(w==='Ein Stuhlbein'?'es':'er'):'er'} den Durchmesser $d(x)$. `+auftrag+S('d(x)='+term(k));vor=['Der Radius ist halb so groß wie der Durchmesser.',S('r(x)=\\frac{'+term(k)+'}{2}')]}
  const rt=term(rk);
  return {q,sol:[...vor,...(d===2?[S('='+rt)]:[S('r(x)='+rt)]),'Ein Querschnitt ist ein Kreis mit dem Flächeninhalt:',S('Q(x)=\\pi\\cdot ('+rt+')^2'),'Das Volumen ist das Integral über alle Querschnitte:',S('V=\\pi\\cdot '+'\\int_{'+a+'}^{'+b+'}('+rt+')^2\\,dx')],e:{r:rk,a,b},graph:koerper([[poly(rk),a,b]],QT)};
};
BAU.H02=(R,d,i)=>{
  if(!d){const c=R.int(1,9),a=R.int(-2,2),b=a+R.int(1,6),r=vol([c*c],a,b);return {q:DREH(a,b)+'Es entsteht ein Zylinder. Berechne sein Volumen mit einem Integral.\n'+S('f(x)='+c),sol:['Ein Querschnitt ist ein Kreis mit dem Radius $f(x)$.',S('V=\\pi\\cdot \\int_{'+a+'}^{'+b+'}'+c+'^2\\,dx'),...r.z,`Probe mit der Formel für den Zylinder: ${S('\\pi\\cdot '+c+'^2\\cdot '+(b-a)+'='+pz(r.v))}`],e:{V:r.v},graph:koerper([[()=>c,a,b]],QT)}}
  if(d===1){const m=R.pick([1,1,2,3]),n=i%2?R.int(1,4):0,a=n?0:R.int(0,1),b=a+R.int(1,4),k=[n,m],q=quad(k),r=vol(q,a,b);if(!glatt(r.v)||r.v>300)return null;
    return {q:DREH(a,b)+'Berechne das Volumen des Körpers.\n'+gl('f',k),sol:['Ein Querschnitt ist ein Kreis mit dem Radius $f(x)$.',S('V=\\pi\\cdot \\int_{'+a+'}^{'+b+'}('+term(k)+')^2\\,dx'),n?'Löse die Klammer mit der binomischen Formel auf.':'Quadriere Zahl und $x$.',S('('+term(k)+')^2='+term(q)),...r.z,VE(r.v)],e:{V:r.v},graph:koerper([[poly(k),a,b]],QT)}}
  if(i%2){const w=R.int(1,6),q=[w*w,0,-1],r=vol(q,-w,w);return {q:DREH(-w,w)+'Der Graph ist ein Halbkreis, es entsteht eine Kugel. Berechne ihr Volumen mit einem Integral.\n'+S('f(x)=\\sqrt{'+w*w+'-x^2}'),sol:['Beim Quadrieren fällt die Wurzel weg.',S('(\\sqrt{'+w*w+'-x^2})^2='+w*w+'-x^2'),S('V=\\pi\\cdot \\int_{'+-w+'}^{'+w+'}('+w*w+'-x^2)\\,dx'),...r.z,`Probe mit der Formel für die Kugel: ${S('\\frac{4}{3}\\cdot \\pi\\cdot '+w+'^3='+pz(r.v))}`],e:{V:r.v},graph:koerper([[x=>Math.sqrt(Math.max(0,w*w-x*x)),-w,w]],QT)}}
  const m=R.int(1,4),n=R.int(0,1)?R.int(1,5):0,a=R.int(0,2),b=a+R.int(1,4),q=[n,m],r=vol(q,a,b);
  return {q:DREH(a,b)+'Berechne das Volumen des Körpers.\n'+S('f(x)=\\sqrt{'+term(q)+'}'),sol:['Beim Quadrieren fällt die Wurzel weg.',S('(\\sqrt{'+term(q)+'})^2='+term(q)),S('V=\\pi\\cdot \\int_{'+a+'}^{'+b+'}'+(n?'('+term(q)+')':term(q))+'\\,dx'),...r.z,VE(r.v)],e:{V:r.v},graph:koerper([[x=>Math.sqrt(m*x+n),a,b]],QT)};
};
BAU.H03=(R,d,i)=>{
  const auftrag=(a,b)=>`Die Fläche zwischen den Graphen von $f$ und $g$ im Intervall ${S(iv(a,b))} rotiert um die x-Achse. `;
  if(d<2){
    const a=d?R.int(0,2):R.int(-2,2),b=a+R.int(1,d?3:6),g=[R.int(1,d?3:5)],f=d?[g[0]+R.int(0,3),R.pick([1,1,2])]:[g[0]+R.int(1,5)],q=minusK(quad(f),quad(g)),r=vol(q,a,b);if(d&&!a&&f[0]===g[0])return null;if(!glatt(r.v)||r.v>400)return null;
    const [F,G]=[term(f),term(g)];
    return {q:auftrag(a,b)+'Es entsteht ein Körper mit einem Loch. Berechne sein Volumen.\n'+fg(f,g),sol:['Außen ist der Radius $f(x)$, innen ist er $g(x)$. Quadriere beide einzeln und ziehe dann ab.',...kette('(f(x))^2-(g(x))^2',pk(F)+'-'+G+'^2',...(d?[term(quad(f))+'-'+g[0]**2]:[f[0]**2+'-'+g[0]**2]),term(q)),S('V=\\pi\\cdot '+integ(a,b,term(q))),...r.z,VE(r.v)],e:{V:r.v},graph:koerper([[poly(f),a,b,poly(g)]],'So sieht der Körper von der Seite aus. In der Mitte ist das Loch.')};
  }
  const a=0,b=R.int(1,4),m=R.int(0,2),n=R.int(2,6),c=R.int(1,n),f=[n,m],g=[-c];if(R.int(0,2)===0&&c===n)return null;const ob=R.int(0,1);
  const [F,G]=ob?[f,g]:[[c],f.map(x=>-x)],K=f.filter((_,e)=>e===0||m),q=quad(K),r=vol(q,a,b);if(!glatt(r.v)||r.v>500)return null;
  const kF=ob?K:[c],kG=ob?[-c]:K.map(x=>-x),gr=ob?'f':'g';
  return {q:auftrag(a,b)+'Untersuche, ob der Körper ein Loch hat, und berechne sein Volumen.\n'+fg(kF,kG),sol:['$f$ verläuft über und $g$ unter der x-Achse. Die Achse liegt also in der Fläche. Der Körper hat kein Loch.','Außen zählt der größere Abstand zur x-Achse.',`Abstand von $f$: ${S(term(kF))}, Abstand von $g$: ${S(term(kG.map(x=>-x)))}`,`Der Graph von $${gr}$ ist ${c===n?'nie näher an der Achse':'im ganzen Intervall weiter weg'}. Er bestimmt den Radius.`,S('V=\\pi\\cdot \\int_{0}^{'+b+'}'+pk(term(K))+'\\,dx'),...(m?[S('('+term(K)+')^2='+term(q))]:[]),...r.z,VE(r.v)],e:{V:r.v,loch:0},
    graph:{xs:[0,b],gr:[{f:poly(kF),name:'f'},{f:poly(kG),name:'g'}],fl:[{f:poly(kF),g:poly(kG),from:0,to:b,v:0}],text:'Die x-Achse verläuft durch die Fläche. Beim Drehen entsteht deshalb kein Loch.'}};
};
const TEILE=[['Eine Kerze','Zentimeter'],['Ein Werkstück aus Metall','Zentimeter'],['Eine Boje','Dezimeter'],['Ein Holzspielzeug','Zentimeter']];
BAU.H04=(R,d,i)=>{
  const [w,ein]=TEILE[i%4],zyl=(r,h)=>r*r*h,E=ein==='Zentimeter'?'cm³':'dm³',kopf=`${w} ist drehsymmetrisch zur x-Achse (alle Längen in ${ein}n). `;
  const cyl=(n,r,h)=>kette('V_'+n,'\\pi\\cdot '+r+'^2\\cdot '+h,pz(r*r*h)),keg=(n,r,h)=>kette('V_'+n,'\\frac{1}{3}\\cdot \\pi\\cdot '+r+'^2\\cdot '+h,pz(r*r*h/3));
  if(!d){const r=R.int(1,5),s=R.int(1,5),h=R.int(1,6),l=R.int(1,6),V=zyl(r,h)+zyl(s,l);if(r===s)return null;
    return {q:kopf+`Der Radius beträgt von $0$ bis $${h}$ immer ${r}, danach bis $${h+l}$ immer ${s}. Berechne das Volumen.`,sol:['Der Körper besteht aus zwei Zylindern. Berechne sie einzeln.',...cyl(1,r,h),'Länge des zweiten Teils:',S(h+l+'-'+h+'='+l),...cyl(2,s,l),...kette('V',pz(r*r*h)+'+'+pz(s*s*l),pz(V)),`Das Volumen beträgt ${S(pz(V))} ${E}.`],e:{V},graph:koerper([[()=>r,0,h],[()=>s,h,h+l]],'Zwei Zylinder hintereinander.')}}
  if(d===1){const r=R.int(1,5),h=R.int(2,8),l=R.int(1,6),V=zyl(r,h)+r*r*l/3;
    return {q:kopf+`Der Radius beträgt von $0$ bis $${h}$ immer ${r}. Danach wird der Körper gleichmäßig dünner und endet bei $${h+l}$ in einer Spitze. Berechne das Volumen.`,sol:['Der erste Teil ist ein Zylinder.',...cyl(1,r,h),'Der zweite Teil ist ein Kegel. Seine Höhe ist:',S(h+l+'-'+h+'='+l),...keg(2,r,l),...kette('V',pz(r*r*h)+'+'+pz(r*r*l/3),pz(V)),`Das Volumen beträgt ${S(pz(V))} ${E}.`],e:{V},graph:koerper([[()=>r,0,h],[x=>r*(h+l-x)/l,h,h+l]],'Ein Zylinder und ein Kegel.')}}
  const r=R.int(1,4),h=R.int(2,8);
  if(i%2){const V=r*r*h+4*r**3/3;return {q:kopf+`In der Mitte ist ein Zylinder mit dem Radius ${r} und der Länge ${h}. An beiden Enden sitzt eine Halbkugel mit demselben Radius. Berechne das Volumen und die gesamte Länge.`,sol:['Zylinder:',...cyl(1,r,h),'Die beiden Halbkugeln ergeben zusammen eine Kugel.',...kette('V_2','\\frac{4}{3}\\cdot \\pi\\cdot '+r+'^3',pz(4*r**3/3)),...kette('V',pz(r*r*h)+'+'+pz(4*r**3/3),pz(V)),'Gesamte Länge:',S(r+'+'+h+'+'+r+'='+(h+2*r)),`Das Volumen beträgt ${S(pz(V))} ${E}, die Länge ${S(h+2*r)} ${ein}.`],e:{V,l:h+2*r},graph:koerper([[x=>Math.sqrt(Math.max(0,r*r-(x-r)**2)),0,r],[()=>r,r,r+h],[x=>Math.sqrt(Math.max(0,r*r-(x-r-h)**2)),r+h,2*r+h]],'Ein Zylinder mit zwei Halbkugeln.')}}
  const a=R.int(1,5),b=R.int(1,5),V=r*r*h+r*r*(a+b)/3;if(a===b)return null;
  return {q:kopf+`In der Mitte ist ein Zylinder mit dem Radius ${r}. An beiden Enden sitzt ein Kegel mit demselben Radius. Der linke Kegel ist ${a} lang, der rechte ${b}. Insgesamt ist der Körper ${a+b+h} lang. Berechne das Volumen.`,sol:['Länge des Zylinders:',S(a+b+h+'-'+a+'-'+b+'='+h),...cyl(1,r,h),'Linker Kegel:',...keg(2,r,a),'Rechter Kegel:',...keg(3,r,b),...kette('V',pz(r*r*h)+'+'+pz(r*r*a/3)+'+'+pz(r*r*b/3),pz(V)),`Das Volumen beträgt ${S(pz(V))} ${E}.`],e:{V},graph:koerper([[x=>r*x/a,0,a],[()=>r,a,a+h],[x=>r*(a+h+b-x)/b,a+h,a+h+b]],'Ein Zylinder zwischen zwei Kegeln.')};
};

/* ---- I · Sachaufgaben. t ist die Zeit, r(t) die Rate ---- */
const tt=k=>mitT(term(k)), proE=o=>`${o.ein} pro ${o.zeit}`, SO=[ORTE[0],ORTE[1],ORTE[3],ORTE[4]];
const zeitG=(o,T)=>zeitW(T,o.zeit);
const zeitbild=(o,k,T,text,mehr={})=>({xs:[0,T],nx:o.zeit==='Minute'?'t in min':'t in h',ny:mehr.ny||'Rate',gr:[{f:poly(k),from:0,to:T,w:6}],fl:mehr.ohne?[]:[{f:poly(k),from:0,to:T,v:'f'}],p:mehr.p,text});
BAU.I01=(R,d,i)=>{
  const o=SO[i%4],B0=R.int(o.B[0]/10,o.B[1]/10)*10,frage=`Stelle eine Funktionsgleichung für $B(t)$ auf. $B(t)$ ist der Bestand in ${o.ein} nach $t$ ${o.zeit}n.`;
  if(!d){const r=rate(R,o)*(R.int(0,2)?1:-1),T=R.int(2,6);if(B0+r*T<0)return null;return {q:`${o.da} ${start0(o,B0)} Dann ${phase(o,r,T,'')} ${frage}`,sol:['Die Rate ist konstant:',S('r(t)='+r),'Der Bestand ist der Anfangsbestand plus das Integral der Rate.',S('B(t)='+B0+'+\\int_{0}^{t}'+(r<0?'('+r+')':r)+'\\,ds'),S('B(t)='+B0+(r<0?'-':'+')+Math.abs(r)+'t'),`Das gilt für ${S('t\\in [0;'+T+']')}.`,`Probe: ${S('B(0)='+B0)}`],e:{B:[B0,r]},graph:zeitbild(o,[B0,r],T,'Der Graph der Bestandsfunktion beginnt beim Anfangsbestand.',{ny:'Bestand',ohne:1,p:[[0,B0]]})}}
  if(d===1){const s=o.r[2],a=2*R.int(1,5)*s,m=R.sign()*2*R.int(1,2)*s,k=[a,m],T=m<0?-a/m+R.int(0,2):R.int(3,6),F=auf(k);if(T%1||T<2||T>8||an(F,T)+B0<0)return null;
    return {q:`${o.da} ${start0(o,B0)} ${gross(o.was)} ändert sich ${zeitG(o,T)} lang mit der Rate $r(t)$ in ${proE(o)}. ${frage}\n`+S('r(t)='+tt(k)),sol:['Stammfunktion der Rate:',S('R(t)='+tt(F)),'Bei $t=0$ ist sie null. Addiere den Anfangsbestand.',S('B(t)='+tt(F)+'+'+B0),`Probe: ${S('B(0)='+B0)} und ${S("B'(t)="+tt(k)+'=r(t)')}`],e:{B:[B0,...F.slice(1)]},graph:zeitbild(o,[B0,...F.slice(1)],T,'Der Graph der Bestandsfunktion beginnt beim Anfangsbestand.',{ny:'Bestand',ohne:1,p:[[0,B0]]})}}
  const n=R.pick([2,3,4,5]),c=n*R.int(1,5)*o.r[2]*(R.int(0,1)||-1),C=R.int(4,20)*Math.abs(c)/2+0,M=C-c/n,L='\\ln('+n+')';if(C%1||C-c<=0||M<=0||C>600)return null;
  const rt=(c<0?'-':'')+Math.abs(c)+'\\cdot e^{-t}',Rt=(c<0?'':'-')+Math.abs(c)+'\\cdot e^{-t}';
  return {q:`${o.da} ${gross(o.was)} ändert sich mit der Rate $r(t)$ in ${proE(o)}. Der Anfangsbestand ist nicht bekannt. Nach ${S(L)} ${o.zeit}n misst man ${S(M)} ${o.ein}. ${frage}\n`+S('r(t)='+rt),sol:['Stammfunktionen der Rate:',S('B(t)='+Rt+'+C'),`Setze ${S('t='+L)} und ${S('B('+L+')='+M)} ein.`,S(M+'='+Rt.replace('-t}','-'+L+'}')+'+C'),`Es gilt ${S('e^{-'+L+'}=\\frac{1}{'+n+'}')}.`,S(M+'='+(c<0?'':'-')+Math.abs(c)/n+'+C'+STR+(c<0?'-':'+')+Math.abs(c)/n),S(C+'=C'),S('B(t)='+Rt+'+'+C)],e:{fn:t=>-c*Math.exp(-t)+C,t:C+(c>0?'-':'+')+Math.abs(c)+'*e^(-t)'},graph:{xs:[0,4],nx:o.zeit==='Minute'?'t in min':'t in h',ny:'Bestand',gr:[{f:t=>-c*Math.exp(-t)+C,from:0,to:4,w:6}],p:[[Math.log(n),M]],text:'Der markierte Punkt ist die Messung. Mit der Zeit ändert sich der Bestand immer weniger.'}};
};
BAU.I02=(R,d,i)=>{
  const o=SO[i%(d===2?3:4)],s=o.r[2];
  if(!d){const z=rate(R,o),a=rate(R,o),T=R.int(2,8),D=(z-a)*T;if(!D)return null;
    return {q:`${o.da} ${zeitG(o,T)} lang ${o.rein[0]} ${z} ${proE(o)} ${o.rein[1]}. Gleichzeitig ${o.raus[0]} ${a} ${proE(o)} ${o.raus[1]}. Um wie viel ändert sich ${o.was}?`,sol:['Zufluss minus Abfluss:',S(z+'-'+a+'='+(z-a)),...kette('\\Delta B',integ(0,T,String(z-a),'t'),kz(z-a)+'\\cdot '+T,D),aendert(o,D)],e:{D,ein:o.ein},graph:{xs:[0,T],nx:o.zeit==='Minute'?'t in min':'t in h',ny:'Rate',gr:[{f:()=>z,from:0,to:T},{f:()=>a,from:0,to:T}],fl:[{f:()=>z,g:()=>a,from:0,to:T,v:z-a}],text:`Der Abstand der beiden Strecken ist die Rate, mit der sich ${o.was} ändert.`}}}
  if(d===1){const m=2*R.int(1,3)*s*(R.int(0,2)?1:-1),n=rate(R,o)+(m<0?-m*4:0),a=rate(R,o),T=R.int(2,m<0?4:6),k=[n-a,m],F=auf(k),D=an(F,T);if(!D||n-a===0||Math.abs(D)>400*s)return null;
    return {q:`${o.da} Der Zufluss beträgt $z(t)$, der Abfluss ist konstant ${a}, beides in ${proE(o)}. Um wie viel ändert sich ${o.was} in den ersten ${T} ${o.zeit}n?\n`+S('z(t)='+tt([n,m])),sol:['Zufluss minus Abfluss:',...kette('r(t)',tt([n,m])+'-'+a,tt(k)),'Stammfunktion:',S('R(t)='+tt(F)),...wert('R',F,T),S('R(0)=0'),...kette('\\Delta B','R('+T+')-R(0)',D+'-0',D),aendert(o,D)],e:{D,ein:o.ein},graph:{xs:[0,T],nx:o.zeit==='Minute'?'t in min':'t in h',ny:'Rate',gr:[{f:poly([n,m]),from:0,to:T,name:'z'},{f:()=>a,from:0,to:T,name:'a'}],fl:[{f:poly([n,m]),g:()=>a,from:0,to:T,v:'f'}],text:'Wo $z$ über $a$ liegt, nimmt der Bestand zu (grün), sonst nimmt er ab (orange).'}}}
  const g=o.zeit==='Minute',a=R.int(2,6),T=R.int(2,5),m=2*R.int(1,4)*(g?1:s)*(g?6:1),n=g?R.int(2,8)*30:R.int(4,20)*Math.max(6,s),ab=60*a,k=[n-ab,m],F=auf(k),D=an(F,T);
  if(!D||n-ab===0||Math.abs(D)>2000)return null;
  const Z=[['Ein Wasserbehälter in einer Gärtnerei wird aufgefüllt und gleichzeitig genutzt.','die Wassermenge','Liter'],['Ein Teich hat einen Zulauf und einen Überlauf.','die Wassermenge im Teich','Liter'],['Ein Tank in einer Molkerei wird gefüllt, während schon Milch abgefüllt wird.','die Milchmenge im Tank','Liter']][i%3],oo={was:Z[1],ein:Z[2]};
  return {q:`${Z[0]} Der Zufluss beträgt $z(t)$ in Liter pro Stunde, mit $t$ in Stunden. Es fließen gleichmäßig ${a} Liter pro Minute ab. Um wie viel ändert sich ${Z[1]} in den ersten ${T} Stunden?\n`+S('z(t)='+tt([n,m])),
    sol:['Rechne den Abfluss in Liter pro Stunde um.',S(a+'\\cdot 60='+ab),'Zufluss minus Abfluss:',...kette('r(t)',tt([n,m])+'-'+ab,tt(k)),'Stammfunktion:',S('R(t)='+tt(F)),...wert('R',F,T),S('R(0)=0'),...kette('\\Delta B','R('+T+')-R(0)',D+'-0',D),aendert(oo,D)],e:{D,ein:'Liter'},graph:{xs:[0,T],nx:'t in h',ny:'Rate in l/h',gr:[{f:poly([n,m]),from:0,to:T,name:'z'},{f:()=>ab,from:0,to:T,name:'a'}],fl:[{f:poly([n,m]),g:()=>ab,from:0,to:T,v:'f'}],text:'Beide Raten in Liter pro Stunde. Grün nimmt die Menge zu, orange nimmt sie ab.'}};
};
const mt=z=>z.map(mitT);
BAU.I03=(R,d,i)=>{
  const o=SO[i%4],s=o.r[2],B0=R.int(o.B[0]/10,o.B[1]/10)*10;
  if(!d){const r=rate(R,o)*(R.int(0,2)?1:-1),T=R.int(2,12),Z=B0+r*T;if(Z<5)return null;
    return {q:`${o.da} ${start0(o,B0)} Es ${(r>0?o.rein:o.raus)[0]} gleichmäßig ${Math.abs(r)} ${proE(o)} ${(r>0?o.rein:o.raus)[1]}. Nach welcher Zeit sind es ${Z} ${o.ein}?`,sol:['Bestand nach $t$ '+o.zeit+'n:',S('B(t)='+B0+(r<0?'-':'+')+Math.abs(r)+'t'),`Setze ${S('B(t)='+Z)}.`,S(Z+'='+B0+(r<0?'-':'+')+Math.abs(r)+'t'+STR+'-'+B0),S(Z-B0+'='+r+'t'+durch(r)),S('t='+T),`Nach ${zeitG(o,T)} sind es ${Z} ${o.ein}.`],e:{t:[T],ein:o.zeit},graph:zeitbild(o,[B0,r],T+1,'Der markierte Punkt gehört zur gesuchten Zeit.',{ny:'Bestand',ohne:1,p:[[T,Z]]})}}
  if(d===1){const T=R.int(1,6),q=T+2*R.int(1,4),c=(q-T)*s,Z=B0+s*T*q,k=[c,2*s];                                             // s·t² + c·t = Z − B0, zweite Lösung −q
    return {q:`${o.da} ${start0(o,B0)} Der Bestand nimmt mit der Rate $r(t)$ in ${proE(o)} zu. Nach welcher Zeit sind es ${Z} ${o.ein}?\n`+S('r(t)='+tt(k)),sol:['Bestand nach $t$ '+o.zeit+'n:',S('B(t)='+tt([B0,c,s])),`Setze ${S('B(t)='+Z)}.`,S(Z+'='+tt([B0,c,s])+STR+'-'+Z),...mt(loese([B0-Z,c,s]).z),'Negative Zeiten passen hier nicht.',`Nach ${zeitG(o,T)} sind es ${Z} ${o.ein}.`],e:{t:[T],ein:o.zeit},graph:zeitbild(o,[B0,c,s],T+1,'Der markierte Punkt gehört zur gesuchten Zeit.',{ny:'Bestand',ohne:1,p:[[T,Z]]})}}
  const a=R.int(1,4),b=a+2*R.int(1,3),c=(a+b)*s,k=[c,-2*s],Z=B0+s*a*b;if(b>9)return null;
  return {q:`${o.da} ${start0(o,B0)} Der Bestand ändert sich ${zeitG(o,a+b)} lang mit der Rate $r(t)$ in ${proE(o)}. Zu welchen Zeitpunkten sind es genau ${Z} ${o.ein}?\n`+S('r(t)='+tt(k)),sol:['Bestand nach $t$ '+o.zeit+'n:',S('B(t)='+tt([B0,c,-s])),`Setze ${S('B(t)='+Z)}.`,S(Z+'='+tt([B0,c,-s])+STR+'-'+Z),...mt(loese([B0-Z,c,-s]).z),`Beide Zeiten liegen im Zeitraum von $0$ bis $${a+b}$.`,`Nach ${zeitG(o,a)} und nach ${zeitG(o,b)} sind es ${Z} ${o.ein}. Dazwischen ist der Bestand größer.`],e:{t:[a,b],ein:o.zeit},graph:zeitbild(o,[B0,c,-s],a+b,'Der Bestand erreicht den Wert zweimal.',{ny:'Bestand',ohne:1,p:[[a,Z],[b,Z]]})};
};
const FAHRT=['Eine Modelleisenbahn fährt auf einem geraden Gleis.','Eine Drohne fliegt über einer geraden Straße hin und her.','Ein Roboter fährt in einem langen Flur auf einer geraden Linie.','Eine Kamera fährt am Sportplatz auf einer geraden Schiene.'];
const wegbild=(gr,T,f,st,text)=>({xs:[0,T],nx:'t in s',ny:'v in m/s',gr,fl:st.slice(1).map((b,i)=>({f:f[i]||f[0],from:st[i],to:b,v:'f'})),text:text||'Grün geht es vorwärts, orange zurück. Für den Weg zählen beide Flächen positiv.'});
BAU.I04=(R,d,i)=>{
  const wo=FAHRT[i%4],frage=' Wie lang ist der gesamte Weg, und wie weit ist der Endpunkt vom Startpunkt entfernt?';
  if(!d){const v=R.int(1,6),w=R.int(1,6),a=R.int(2,8),b=R.int(2,8),s=v*a,r=w*b,D=s-r;if(!D)return null;
    return {q:`${wo} Zuerst bewegt sie sich ${a} Sekunden lang mit ${v} Meter pro Sekunde vorwärts, danach ${b} Sekunden lang mit ${w} Meter pro Sekunde zurück.`.replace('bewegt sie',i%4===2?'bewegt er':'bewegt sie')+frage,sol:['Vorwärts:',S(v+'\\cdot '+a+'='+s),'Zurück:',S(w+'\\cdot '+b+'='+r),'Für den Weg zählt jede Strecke.',...kette('s',s+'+'+r,s+r),'Für die Ortsänderung zählt der Rückweg negativ.',...kette('\\Delta x',s+'-'+r,D),`Der Weg ist ${S(s+r)} m lang. Der Endpunkt ist ${S(Math.abs(D))} m vom Startpunkt entfernt${D<0?', und zwar hinter dem Start':''}.`],e:{s:s+r,D},graph:wegbild([{f:()=>v,from:0,to:a,w:6},{f:()=>-w,from:a,to:a+b,w:6}],a+b,[()=>v,()=>-w],[0,a,a+b])}}
  let k,T;const g=R.sign();
  if(d===1){const m=2*R.int(1,2),z=R.int(1,5);T=z+R.int(1,4);k=[g*m*z,-g*m]}
  else{const p=R.int(1,2),q=p+R.pick([2,2,1]);T=q+R.int(1,2);k=[3*p*q*g,-3*(p+q)*g,3*g];if((p+q)%2)return null}
  const l=loese(k).x,st=[0,...l,T],F=auf(k),D=an(F,T);let r;r=stuecke(F,st);if(r.A%1||r.A>150)return null;
  return {q:`${wo} $v(t)$ ist die Geschwindigkeit in Meter pro Sekunde, $t$ die Zeit in Sekunden. Bei negativen Werten geht es zurück. Die Fahrt dauert ${zeitW(T,'Sekunde')}.`+frage+'\n'+S('v(t)='+tt(k)),sol:['Wann ändert sich die Richtung?',S('v(t)=0'),...mt(loese(k).z),'Stammfunktion:',S('F(t)='+tt(F)),...r.z.map(z=>z.replace(/A_(\d)/g,'s_$1').replace(/A=/g,'s=').replace('Teilfläche','Teilstrecke')),'Für die Ortsänderung brauchst du keine Beträge.',...kette('\\Delta x','F('+T+')-F(0)',D+'-0',D),`Der Weg ist ${S(r.A)} m lang. Der Endpunkt ist ${S(Math.abs(D))} m vom Startpunkt entfernt${D<0?', und zwar hinter dem Start':''}.`],e:{s:r.A,D},graph:wegbild([{f:poly(k),from:0,to:T}],T,[poly(k)],st)};
};
const WORTE=[
  {da:'Regen fällt in einen Messbecher.',r:'$r(t)$ gibt an, wie viele Milliliter pro Minute hineinfallen',t:'Minuten',m:'Milliliter',v:z=>`wie viele Milliliter Regen ${z} in den Messbecher gefallen sind`,b0:'Im Messbecher sind zu Beginn schon $B_0$ Milliliter.',end:'die Wassermenge im Messbecher'},
  {da:'Eine Bäckerei verkauft Brötchen.',r:'$r(t)$ gibt an, wie viele Brötchen pro Stunde verkauft werden',t:'Stunden',m:'Brötchen',v:z=>`wie viele Brötchen ${z} verkauft wurden`,b0:'Bis zum Beginn wurden schon $B_0$ Brötchen verkauft.',end:'die Zahl aller bisher verkauften Brötchen'},
  {da:'Ein Baum wächst.',r:'$r(t)$ gibt an, um wie viele Zentimeter pro Jahr er wächst',t:'Jahren',m:'Zentimeter',v:z=>`um wie viele Zentimeter der Baum ${z} gewachsen ist`,b0:'Zu Beginn ist der Baum $B_0$ Zentimeter hoch.',end:'die Höhe des Baums'},
  {da:'Ein Auto wird an einer Ladesäule geladen.',r:'$r(t)$ gibt an, wie viele Kilowattstunden pro Stunde in den Akku fließen',t:'Stunden',m:'Kilowattstunden',v:z=>`wie viele Kilowattstunden ${z} in den Akku geflossen sind`,b0:'Zu Beginn sind $B_0$ Kilowattstunden im Akku.',end:'die Energie im Akku'},
  {da:'Ein Video wird im Internet angesehen.',r:'$r(t)$ gibt an, wie viele Aufrufe es pro Tag gibt',t:'Tagen',m:'Aufrufe',v:z=>`wie viele Aufrufe ${z} dazugekommen sind`,b0:'Zu Beginn hat das Video $B_0$ Aufrufe.',end:'die Zahl aller Aufrufe'}
];
const ZWEI=[
  ['Zwei Schulklassen sammeln Altpapier. $f(t)$ und $g(t)$ geben an, wie viele Kilogramm pro Stunde die Klassen 11a und 11b sammeln.','Stunden','Kilogramm','die Klasse 11a','die Klasse 11b','gesammelt'],
  ['Zwei Läuferinnen starten gleichzeitig. $f(t)$ und $g(t)$ geben an, wie viele Meter pro Minute Nora und Jale laufen.','Minuten','Meter','Nora','Jale','gelaufen'],
  ['Zwei Pumpen fördern Wasser. $f(t)$ und $g(t)$ geben an, wie viele Liter pro Minute Pumpe 1 und Pumpe 2 fördern.','Minuten','Liter','Pumpe 1','Pumpe 2','gefördert'],
  ['Zwei Eisdielen verkaufen Eis. $f(t)$ und $g(t)$ geben an, wie viele Kugeln pro Stunde die Eisdiele am Markt und die Eisdiele am See verkaufen.','Stunden','Kugeln','die Eisdiele am Markt','die Eisdiele am See','verkauft']
];
BAU.I07=(R,d,i)=>{
  const a=d===1?0:R.int(0,4),b=a+R.int(2,8),zeit=()=>`von $t=${a}$ bis $t=${b}$`,bild=(fl,gr,text)=>({xs:[0,b],sk:1,nx:'t',ny:'Rate',gr,fl,text}),f=t=>2+Math.sin(t*4/b),g=t=>1+t/b*.7;
  if(d<2){const w=WORTE[i%5];return {q:`${w.da} ${w.r}, mit $t$ in ${w.t}. ${d?w.b0+' ':''}Erkläre in einem Satz, was der Term angibt.\n`+groß((d?'B_0+':'')+integ(a,b,'r(t)','t')),
      sol:['Das Integral einer Rate ist eine Menge.',`${S('\\int_{'+a+'}^{'+b+'}r(t)\\,dt')} gibt an, ${w.v(zeit())}.`,...(d?['Dazu kommt der Anfangswert $B_0$.',`Der Term gibt also ${w.end} nach $${b}$ ${w.t} an.`]:[`Die Einheit ist ${w.m}, nicht ${w.m} pro ${({Minuten:'Minute',Stunden:'Stunde',Jahren:'Jahr',Tagen:'Tag'})[w.t]}.`])],e:{},graph:bild([{f,from:a,to:b,v:0}],[{f,from:0,to:b}],'Die Fläche unter dem Graphen der Rate ist die Menge. Der Verlauf ist hier nur ein Beispiel.')}}
  const [da,t,m,A,B,v]=ZWEI[i%4],W=R.sign()*R.int(2,20);
  return {q:`${da} Die Zeit $t$ wird in ${t} gemessen. Erkläre, was die Gleichung bedeutet.\n`+groß('\\int_{'+a+'}^{'+b+'}(f(t)-g(t))\\,dt='+W),
    sol:['Zerlege das Integral in zwei Mengen.',`${S(integ(a,b,'f(t)','t'))}: so viele ${m} hat ${A} ${v}.`,`${S(integ(a,b,'g(t)','t'))}: so viele ${m} hat ${B} ${v}.`,`Der Unterschied beträgt ${S(Math.abs(W))} ${m}. ${W>0?'Er ist positiv, also ist die erste Menge größer.':'Er ist negativ, also ist die zweite Menge größer.'}`,`Im Zeitraum ${zeit()} hat ${W>0?A:B} ${S(Math.abs(W))} ${m} mehr ${v} als ${W>0?B:A}.`],e:{},graph:bild([{f:W>0?f:g,g:W>0?g:f,from:a,to:b,v:W}],[{f:W>0?f:g,from:0,to:b,name:'f'},{f:W>0?g:f,from:0,to:b,name:'g'}],'Die Fläche zwischen den Graphen zeigt den Unterschied der beiden Mengen. Der Verlauf ist hier nur ein Beispiel.')};
};
const gleich=t=>t.q+(t.blatt?t.sol.join():'');                     // Aufgaben mit Bild haben oft denselben Text
return {types,blocks,AB,...MTR.blatt({types,BAU,grund:['T5','T13','T6','T12'],gleich,AB,passt})};
})();
if(typeof module!=='undefined')module.exports=MT;
