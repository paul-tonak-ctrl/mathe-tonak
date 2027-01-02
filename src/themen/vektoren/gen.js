/* #19 · Vektoren, Klasse 11/12. Kennungen wie im Katalog (A01 …), gebaut ist der Kern. Festlegungen: regeln/vektoren.md
   Aufgabe: { typ, q (erste Zeile Auftrag, danach das Gegebene), sol (Zeilen), e (Ergebnisse für antworten.js), blatt (Bild zur Aufgabe), graph (Bild zur Lösung), breit (Zeile, mit der die zweite Spalte beginnt) }
   Bilder als Daten (bilder.js): { art: 'raum', p: [{ n, k, weg }], v: [{ n, a, b, c }], l: [[a, b]] }, { art: 'ansichten', von, oben, seite }, { art: 'quader', p: [{ n, k }], v }
   Neue Typen immer HINTEN an die Liste types anhängen: Ihre Stelle steckt in der Blattnummer. */
var MT=(function(){
'use strict';
const MTR=typeof MTP!=='undefined'?MTP:require('../../shared/polynom.js');
const blocks=['Gemischt','Punkte und Pfeile im Raum','Mit Vektoren rechnen','Strecken und Längen','Lineare Abhängigkeit','Skalarprodukt und Winkel','Dreiecke und Vierecke','Kreuzprodukt'];
const AB=20;
const types=[
  [1,'A01','Punkte im Raum einzeichnen',['Suche auf jeder Achse zuerst, wo die $1$ steht.','Wohin gehst du, wenn eine Koordinate negativ ist?','Gehe für jeden Punkt den ganzen Weg, auch wenn du die Stelle schon kennst.'],'Ein Schritt auf der x-Achse ist im Bild kürzer als ein Schritt auf der y-Achse. Zähle deshalb Einheiten und nicht Kästchen.'],
  [1,'A02','Koordinaten aus Ansichten ablesen',['Welche Koordinate kommt in beiden Ansichten vor?','Welchen y-Wert hat $A$? Suche ihn in der anderen Ansicht.','Kannst du in der Seitenansicht sagen, welcher Punkt zu $A$ gehört?'],'Die zweite Zahl aus der Draufsicht und die erste Zahl aus der Seitenansicht sind dieselbe Koordinate. Sie steht im Punkt nur einmal.'],
  [1,'A04','Punkt und Ortsvektor',['Wo beginnt ein Ortsvektor immer?','Zeigt der gegebene Pfeil zum Punkt hin oder vom Punkt weg?','Zeichne den Pfeil in Gedanken einmal ab $S$ und einmal ab dem Ursprung.'],'Ein Punkt ist ein Ort, ein Vektor eine Verschiebung. Gleiche Zahlen bedeuten nicht dasselbe.'],
  [1,'A05','Verbindungsvektor berechnen',['Der Pfeil endet bei $B$. Welche Koordinaten stehen dann vorne?','Lies den Namen des Vektors genau: Wo beginnt er?','Was passiert mit $r$, wenn du es zweimal hast, einmal mit plus und einmal mit minus?'],'Steht der falsche Punkt vorne, zeigt dein Pfeil genau in die Gegenrichtung.'],
  [1,'A06','Anfangspunkt oder Endpunkt finden',['Du stehst bei $A$. Wohin bringt dich der Vektor?','Du kennst das Ziel. Wie kommst du zurück zum Start?','Jede Zeile ist eine eigene kleine Gleichung.'],'Ist das Ziel bekannt und der Start gesucht, darfst du den Vektor nicht addieren.'],
  [2,'B01','Vektoren addieren',['Oben gehört zu oben, Mitte zu Mitte, unten zu unten.','Der zweite Pfeil beginnt nicht im Ursprung.','Welche Richtungen sind positiv, welche negativ?'],'Die Summe beginnt am Anfang des ersten Pfeils und endet an der Spitze des letzten.'],
  [2,'B02','Vektoren subtrahieren',['Vorsicht bei negativen Einträgen: Minus und Minus wird Plus.','Gehe erst zurück zum Ursprung und von dort weiter.','Rechne jede Zeile selbst nach und vergleiche.'],'Das Minus gilt für alle drei Einträge, nicht nur für den ersten.'],
  [2,'B03','Vektoren vervielfachen',['Wie oft musst du multiplizieren?','Was macht das Minus mit dem Pfeil, was macht die Zahl dahinter?','Wie lang ist der Pfeil, wenn $r$ negativ ist?'],'Eine Länge ist nie negativ. Das Minus dreht nur die Richtung um.'],
  [2,'B04','Linearkombination berechnen',['Berechne zuerst jedes Vielfache für sich.','Was steht in der Klammer, und was kommt erst danach dazu?','Suche einen Weg, der nur an Kanten entlangführt.'],'Steht ein Faktor vor einer Klammer, gilt er für jeden Vektor darin.'],
  [3,'C01','Mittelpunkt einer Strecke',['Welche Zahl liegt genau in der Mitte zwischen den beiden x-Werten?','Halbe Zahlen sind hier erlaubt.','Was wird aus den Gliedern mit $t$, wenn du addierst?'],'Die Hälfte von $\\overrightarrow{AB}$ ist noch nicht der Mittelpunkt, sondern nur der Weg von $A$ dorthin.'],
  [3,'C02','Endpunkt aus dem Mittelpunkt',['Wie kommst du von $A$ zu $M$? Von dort geht es genauso weiter.','Diesmal startest du bei $B$.','Arbeite der Reihe nach: erst $B$, dann $C$.'],'Der Weg vom Ende bis zur Mitte wird hier nicht halbiert. Er ist schon die Hälfte.'],
  [3,'C04','Länge eines Vektors',['Denke an den Satz des Pythagoras, nur mit drei Zahlen.','Ein Quadrat ist nie negativ.','Berechne drei Längen und vergleiche erst am Schluss.'],'Unter der Wurzel wird zuerst addiert. Aus jedem Quadrat einzeln die Wurzel zu ziehen ist falsch.'],
  [3,'C05','Abstand zweier Punkte',['Der Abstand ist die Länge eines Pfeils. Welcher Pfeil ist das?','Rechne erst am Ende in Meter um.','Was ist der kürzeste Weg zwischen zwei Punkten?'],'Auch die dritte Koordinate zählt. Ohne sie misst du nur den Abstand am Boden.'],
  [3,'C07','Vektor mit vorgegebener Länge',['Wie lang ist $\\vec{a}$ jetzt?','Wievielmal so lang soll der neue Vektor werden?','Was ist mit dem Vorzeichen von $t$, wenn die Länge berechnet ist?'],'Geteilt wird durch die Länge, nicht durch die Zahl unter der Wurzel.'],
  [4,'D01','Zwei Vektoren: kollinear oder nicht?',['Mit welcher Zahl wird aus dem ersten Eintrag von $\\vec{a}$ der erste von $\\vec{b}$?','Sieh dir die Zeilen mit einer $0$ zuerst an.','Ist $\\vec{a}$ für jedes $t$ wirklich ein Pfeil mit einer Richtung?'],'Zwei passende Zeilen genügen nicht. Erst wenn alle drei passen, sind die Vektoren kollinear.'],
  [4,'D02','Liegen drei Punkte auf einer Geraden?',['Vergleiche nicht die Punkte, sondern Wege zwischen ihnen.','Wie müssten die drei Punkte liegen, damit keine Fläche entsteht?','In einer Zeile steht kein $t$ allein. Fang dort an, wo eine $0$ steht.'],'Beide Pfeile müssen im selben Punkt beginnen.'],
  [4,'D03','Faktoren einer Linearkombination',['Gibt es eine Zeile, in der nur $x$ vorkommt?','Addiere zwei Gleichungen so, dass eine Unbekannte wegfällt.','Welche Zeile enthält $t$, und was steht dort auf der anderen Seite?'],'Zwei Gleichungen reichen zum Ausrechnen. Ob die Lösung stimmt, entscheidet erst die dritte.'],
  [4,'D04','Drei Vektoren: linear abhängig?',['Kannst du $\\vec{c}$ aus $\\vec{a}$ und $\\vec{b}$ zusammensetzen?','Wann ergeben Vielfache der drei Vektoren zusammen den Nullvektor?','Zwei Vektoren zusammen können mehr als jeder für sich allein.'],'Dass alle Faktoren $0$ sein können, ist immer so. Entscheidend ist, ob es noch eine andere Möglichkeit gibt.'],
  [5,'E01','Skalarprodukt berechnen',['Es entstehen drei Produkte. Was machst du mit ihnen?','Achte auf jedes Vorzeichen: Minus mal Minus ist Plus.','Prüfe jedes Produkt einzeln und dann, was am Ende dasteht.'],'Das Ergebnis ist eine Zahl und kein Vektor.'],
  [5,'E02','Skalarprodukt aus Längen und Winkel',['Der Kosinus von $60^{\\circ}$ ist ein Wert, den du auswendig kennen solltest.','Bei welchen Winkeln ist der Kosinus negativ?','Welche Werte kann der Kosinus höchstens und mindestens annehmen?'],'Der Winkel wird dort gemessen, wo beide Pfeile beginnen.'],
  [5,'E04','Winkel zwischen zwei Vektoren',['Zu welchem Winkel gehört dieser Kosinus? Denke an $30^{\\circ}$, $45^{\\circ}$ und $60^{\\circ}$.','Ist das Skalarprodukt negativ, muss der Winkel größer als $90^{\\circ}$ sein.','Zeigt $\\vec{b}$ für positives und für negatives $t$ in dieselbe Richtung?'],'Ein negatives Skalarprodukt behält sein Minus. Wer es weglässt, bekommt den falschen Winkel.'],
  [5,'E05','Stehen zwei Vektoren senkrecht?',['Du brauchst keinen Winkel auszurechnen, eine einzige Zahl genügt.','Setze für diesen Eintrag probeweise eine andere Zahl ein. Was passiert?','Gibt es ein $t$, für das $\\vec{a}$ gar keine Richtung hat?'],'Nah an $0$ reicht nicht. Das Ergebnis muss genau $0$ sein.'],
  [5,'E06','Senkrechten Vektor finden',['Stelle eine Gleichung für $t$ auf.','Zwei Einträge darfst du dir aussuchen.','Es sind zwei Bedingungen auf einmal, also zwei Gleichungen.'],'Der Nullvektor zählt nicht. Er hat keine Richtung und kann deshalb nicht senkrecht stehen.'],
  [6,'F01','Dreiecke einordnen',['Zwei Fragen, zwei Rechnungen: eine für die Längen, eine für den Winkel.','Der größte Winkel liegt gegenüber der längsten Seite.','Welche zwei Seiten können gleich lang sein? Es gibt drei Möglichkeiten.'],'Wer nur eine Ecke oder nur zwei Seiten prüft, übersieht leicht etwas.'],
  [6,'F02','Innenwinkel berechnen',['Welche zwei Seiten treffen sich bei $A$?','Der mittlere Buchstabe von $\\angle ABC$ sagt dir, an welcher Ecke der Winkel liegt.','Zeichne die drei Punkte grob auf und trage beide Pfeile ein.'],'Zeigt einer der beiden Pfeile zur Ecke hin, bekommst du den Nebenwinkel.'],
  [6,'F03','Flächen ohne Kreuzprodukt',['Bei einem rechten Winkel ist eine Seite zugleich die Höhe.','Die schräge Seite ist nicht die Höhe.','Zerlege die Fläche in ein Rechteck und ein Dreieck.'],'Länge mal Länge gilt nur beim Rechteck. Bei schrägen Seiten kommt zu viel heraus.'],
  [6,'F04','Parallelogramm ergänzen',['Gegenüberliegende Seiten sind gleiche Vektoren.','Welche Ecke ist der Nachbar von $A$, welche liegt gegenüber?','Jeder der drei Punkte kann der gesuchten Ecke gegenüberliegen.'],'Die Buchstaben laufen außen herum. $A$ und $C$ sind keine Nachbarn.'],
  [6,'F05','Vierecke einordnen',['Sind Nachbarseiten gleich lang? Stehen sie senkrecht?','Beginne mit der Lage gegenüberliegender Seiten, nicht mit den Winkeln.','Stelle für „senkrecht“ und für „gleich lang“ je eine Gleichung auf.'],'Ein Quadrat ist auch ein Rechteck und eine Raute. Gib immer den genauesten Namen an.'],
  [7,'G01','Kreuzprodukt berechnen',['Für den ersten Eintrag brauchst du die zweite und die dritte Zeile.','Schreibe die ersten beiden Zeilen unten noch einmal hin, dann multiplizierst du über Kreuz.','Vergleiche nicht nur die Zahlen, sondern auch die Vorzeichen.'],'Der mittlere Eintrag hat besonders oft das falsche Vorzeichen.'],
  [7,'G02','Flächen mit dem Kreuzprodukt',['Das Kreuzprodukt ist ein Vektor. Welche Zahl gehört zur Fläche?','Ein Dreieck ist ein halbes Parallelogramm.','Rechne mit $t$ wie mit einer Zahl, bis eine Gleichung für die Fläche dasteht.'],'Bei einem Dreieck fehlt am Ende oft der Faktor $\\frac{1}{2}$.'],
  [7,'G03','Kreuzprodukt deuten',['Was passiert, wenn du beim Kreuzprodukt die Reihenfolge änderst?','Welches Produkt sagt etwas über rechte Winkel?','Wann ist das aufgespannte Parallelogramm ganz platt?'],'Beim Skalarprodukt bedeutet $0$ senkrecht, beim Kreuzprodukt etwas anderes.']
].map(([block,id,name,tip,trap],i)=>({block,id,name,tip,trap,choice:AB+i,kern:true}));

const {S,STR,komma,zt,em,passt:eng,kette,und,plus}=MTR.hilfen(60);
/* Breite, die polynom.js nicht kennt: Spalten (so breit wie ihr längster Eintrag und die Klammern), Brüche, Wurzeln, Betragsstriche */
const bruch=s=>s.replace(/\\frac\{((?:[^{}]|\{[^{}]*\})*)\}\{((?:[^{}]|\{[^{}]*\})*)\}/g,(_,a,b)=>em(a)>em(b)?a:b);
const flach=z=>bruch(z.replace(/\\begin\{pmatrix\}(.*?)\\end\{pmatrix\}/g,(_,s)=>'((((('+s.split('\\\\').map(bruch).sort((a,b)=>em(b)-em(a))[0])).replace(/\\sqrt/g,'||').replace(/\\[lr]vert/g,'|').replace(/\\times/g,'+').replace(/\\cos/g,'aaa').replace(/\\alpha/g,'a').replace(/\\,/g,'').replace(/\^\{\\circ\}/g,"''").replace(/\\(text|mathrm)\{([^}]*)\}/g,'$2').replace(/\\(ne|neq)\b/g,'=');
const br=s=>em(flach(s)), passt=z=>eng(flach(z));
/* Rechenkette, so viel wie möglich in eine Zeile. Folgezeilen beginnen mit = unter dem ersten = */
function reihe(l,...z){
  z=z.filter((s,i)=>s!==z[i-1]);const o=[];let r=z[0];
  for(const s of z.slice(1)){if(br(l)+br('='+r+'='+s)<=18.6)r+='='+s;else{o.push(r);r=s}}
  return [...o,r].map((s,i)=>S((i?'':l)+'='+s));
}
const v=a=>'\\begin{pmatrix}'+a.map(x=>typeof x==='number'?zt(x):x).join('\\\\')+'\\end{pmatrix}';
const ar=s=>'\\overrightarrow{'+s+'}', ve=s=>'\\vec{'+s+'}', len=s=>'\\lvert '+s+'\\rvert', a_=ve('a'), b_=ve('b'), c_=ve('c'), NV=ve('0');
const pu=(n,a)=>n+'('+a.map(x=>typeof x==='number'?zt(x):x).join('|')+')', P=(n,a)=>S(pu(n,a));
const kz=x=>x<0?'('+zt(x)+')':zt(x), G='^{\\circ}', grad=w=>S(w+G), q=(z,n)=>'\\frac{'+z+'}{'+n+'}';
const add=(a,b)=>a.map((x,i)=>x+b[i]), sub=(a,b)=>a.map((x,i)=>x-b[i]), mal=(r,a)=>a.map(x=>r*x+0||0), dot=(a,b)=>a.reduce((s,x,i)=>s+x*b[i],0), nn=a=>dot(a,a);
const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]].map(x=>x||0), nullv=a=>a.every(x=>!x), paral=(a,b)=>nullv(cross(a,b));
const tPlus=(a,b)=>a.map((x,i)=>zt(x)+'+'+kz(b[i])), tMinus=(a,b)=>a.map((x,i)=>zt(x)+'-'+kz(b[i])), tMal=(r,a)=>a.map(x=>zt(r)+'\\cdot '+kz(x));
const ggt=(a,b)=>b?ggt(b,a%b):Math.abs(a), quadrat=n=>Number.isInteger(Math.sqrt(n)), frei=n=>quadrat(n)||![4,9,16,25,36,49,64].some(k=>n%k===0), wu=n=>quadrat(n)?String(Math.sqrt(n)):'\\sqrt{'+n+'}';
const vek=(R,lo,hi,gut=()=>true)=>{let a;do a=[R.int(lo,hi),R.int(lo,hi),R.int(lo,hi)];while(nullv(a)||!gut(a));return a}, voll=a=>a.every(x=>x), misch=(R,a)=>R.shuffle(a.slice()), vz=(R,a)=>a.map(x=>x*R.sign()||0);
const NAMEN=['Leo','Mia','Noah','Lina','Emil','Ayla','Ben','Juna'];
/* c + s·t als Text */
const lt=(c,s)=>!s?zt(c):(c?zt(c)+(s<0?'-':'+'):s<0?'-':'')+(Math.abs(s)===1?'':zt(Math.abs(s)))+'t';
const AB_=(l,A,B)=>reihe(ar(l),v(tMinus(B,A)),v(sub(B,A)));
/* Skalarprodukt mit allen Zwischenschritten, a und b als Zahlen */
const prod=(a,b)=>a.map((x,i)=>(i?kz(x):zt(x))+'\\cdot '+kz(b[i])).join('+');
const SKP=(l,a,b)=>kette(l,prod(a,b),a.map((x,i)=>{const p=x*b[i];return i?plus(p||0):zt(p||0)}).join(''),zt(dot(a,b)));
const quadr=a=>a.map(x=>kz(x)+'^2').join('+');
const LEN=(l,a)=>reihe(len(l),'\\sqrt{'+quadr(a)+'}','\\sqrt{'+nn(a)+'}',wu(nn(a)));
/* Winkel mit bekanntem Kosinus */
const COS={30:q('\\sqrt{3}',2),45:q('\\sqrt{2}',2),60:q(1,2),90:'0',120:'-'+q(1,2),135:'-'+q('\\sqrt{2}',2),150:'-'+q('\\sqrt{3}',2)};
const winkel=(a,b)=>{const c=dot(a,b)/Math.sqrt(nn(a)*nn(b)),w=Object.keys(COS).find(w=>Math.abs(Math.cos(w*Math.PI/180)-c)<1e-9);return w?+w:null};
const cosF=(a,b)=>`\\cos(\\alpha)=\\frac{${a}\\cdot ${b}}{${len(a)}\\cdot ${len(b)}}`;
/* u·v, beide Längen, Kosinus, Winkel. Die Vektoren heißen x und y */
const WINKEL=(x,y,a,b)=>[...SKP(x+'\\cdot '+y,a,b),...LEN(x,a),...LEN(y,b),S(cosF(x,y)),...kette('\\cos(\\alpha)',q(dot(a,b),wu(nn(a))+'\\cdot '+wu(nn(b))),COS[winkel(a,b)]).map((z,i)=>i?z:z.replace('\\cos(\\alpha)','')),S('\\alpha='+winkel(a,b)+G)];
const kreuz=(a,b)=>[[1,2],[2,0],[0,1]].map(([i,j])=>zt(a[i])+'\\cdot '+kz(b[j])+'-'+(a[j]<0?kz(a[j]):zt(a[j]))+'\\cdot '+kz(b[i]));
/* dasselbe, wenn an der Stelle j von b die Variable t steht (b0 dort der Zahlenteil 0) */
const kreuzT=(a,b,j)=>{const g=n=>n===j?'t':kz(b[n]);return [[1,2],[2,0],[0,1]].map(([x,y])=>`${a[x]}\\cdot ${g(y)}-${kz(a[y])}\\cdot ${g(x)}`)};
const KREUZ=(l,a,b)=>reihe(l,v(kreuz(a,b)),v(cross(a,b)));
/* Schrägbild: 1 Einheit ist auf der x-Achse ein Kästchen schräg nach links unten, auf y und z zwei Kästchen */
const bild=([x,y,z])=>[2*y-x,2*z-x], drin=k=>[k,[k[0],k[1],0],[k[0],0,0]].every(p=>{const [s,h]=bild(p);return Math.abs(s)<=6&&h<=6&&h>=-5});
const n1=(n,e,m)=>n+' '+(n===1?e:m), teile=(k,w,wort='Kästchen')=>und(k.map((x,i)=>x?Math.abs(x)+' '+wort+' '+w[i][x>0?0:1]:'').filter(Boolean));
const weg=(n,k)=>{const l=['nach vorn|nach hinten','nach rechts|nach links','nach oben|nach unten'].map((w,i)=>k[i]?n1(Math.abs(k[i]),'Einheit','Einheiten')+' '+w.split('|')[k[i]>0?0:1]:'').filter(Boolean);return `Gehe für $${n}$ vom Ursprung aus ${und(l)}.`};
const stelle=(n,k)=>{const l=teile(bild(k),[['nach rechts','nach links'],['nach oben','nach unten']]);return l?`Kontrolle: Im Bild sind es vom Ursprung bis $${n}$ ${l}.`:`Kontrolle: $${n}$ liegt im Bild genau auf dem Ursprung.`};
const sechs=[[3,4,0],[6,8,0],[5,12,0],[1,2,2],[2,3,6],[2,4,4],[1,4,8],[4,4,7],[2,6,9],[3,6,6],[0,5,0],[2,5,14],[6,6,7]];   // ganze Längen
const ganzL=(R,m=99)=>misch(R,R.pick(sechs.filter(a=>nn(a)<=m*m)));
/* Gleichung m − t = d und t − m = d */
const minusT=(m,t,d)=>[S(`${zt(m)}-${t}=${zt(d)}${STR}+${t}`),...(d?[S(`${zt(m)}=${zt(d)}+${t}${STR}${plus(-d)}`)]:[]),S(`${zt(m-d)}=${t}`)], tMinusM=(t,m,d)=>[S(`${t}-${zt(m)}=${zt(d)}${STR}+${zt(m)}`),S(`${t}=${zt(d+m)}`)];
/* Probe: Zahlen einsetzen, das Ergebnis steht in einer eigenen Zeile. l = [[Faktor, Wert], …] */
const PROBE=(l,s)=>[S(l.filter(([c])=>c).map(([c,w],i)=>(i?kz(c):zt(c))+'\\cdot '+kz(w)).join('+')+'='+zt(s)),S(zt(s)+'='+zt(s))];
/* c + m·t = 0 lösen */
const nullT=(c,m)=>[...(c?[S(`${lt(c,m)}=0${STR}${plus(-c)}`)]:[]),...(m===1?(c?[]:[S('t=0')]):[S(`${m===-1?'-':m}t=${zt(-c||0)}${STR}{:}\\,${m<0?'('+m+')':m}`)]),...(m===1&&!c?[]:[S('t='+zt(-c/m||0))])];

/* alle Vektoren mit Einträgen von −4 bis 6, deren Länge eine ganze Zahl ab 2 ist (für rechtwinklige Dreiecke mit glatten Seiten) */
const GLATT=[];for(let x=-4;x<7;x++)for(let y=-4;y<7;y++)for(let z=-4;z<7;z++)if(quadrat(x*x+y*y+z*z)&&x*x+y*y+z*z>1)GLATT.push([x,y,z]);
const BAU={
/* ---- Punkte und Pfeile im Raum ---- */
A01:(R,d)=>{
  const leer={art:'raum',p:[]};
  if(d===0){const k=vek(R,0,3,a=>a.filter(Boolean).length>1);if(!drin(k))return null;
    return {q:'Zeichne den Punkt $P$ in das Koordinatensystem ein. Zeichne auch den Weg vom Ursprung aus mit Hilfslinien.\n'+P('P',k),sol:[weg('P',k),stelle('P',k)],e:{k},blatt:leer,graph:{art:'raum',p:[{n:'P',k,weg:1}]}}}
  if(d===1){const A=vek(R,-3,3),B=vek(R,-3,3),[s,h]=sub(bild(A),bild(B));if([...A,...B].filter(x=>x<0).length<2||!drin(A)||!drin(B)||Math.abs(s)+Math.abs(h)<3)return null;
    return {q:`Zeichne die Punkte $A$ und $B$ in das Koordinatensystem ein und verbinde sie.\n${P('A',A)} und ${P('B',B)}`,sol:[weg('A',A),stelle('A',A),weg('B',B),stelle('B',B)],e:{A,B},blatt:leer,graph:{art:'raum',p:[{n:'A',k:A,weg:1},{n:'B',k:B,weg:1}],l:[[A,B]]}}}
  const A=vek(R,-2,3),r=R.pick([-1,1]),B=add(A,[2*r,r,r]);if(!drin(A)||!drin(B)||nullv(B))return null;
  return {q:`Zeichne die Punkte $P$ und $Q$ in das Koordinatensystem ein. Was fällt dir auf? Kann man aus der Lage im Bild allein die Koordinaten eines Punktes bestimmen? Begründe.\n${P('P',A)} und ${P('Q',B)}`,
    sol:[weg('P',A),stelle('P',A),weg('Q',B),stelle('Q',B),'Beide Punkte liegen im Bild an derselben Stelle. Im Raum sind sie aber verschieden.','Nein, das Bild allein reicht nicht. Zu jeder Stelle im Bild gehören viele Punkte im Raum.'],e:{A,B},blatt:leer,graph:{art:'raum',p:[{n:'P = Q',k:A,weg:1},{n:'',k:B,weg:1}]}};
},
A02:(R,d)=>{
  if(d===0){const k=vek(R,0,5,a=>a[0]!==a[1]&&a[1]!==a[2]&&a[0]!==a[2]);
    return {q:'Die Draufsicht zeigt den Punkt $P$ von oben, die Seitenansicht zeigt ihn von der Seite. Gib die Koordinaten von $P$ an.',sol:['Draufsicht: '+S('x='+k[0])+' und '+S('y='+k[1]),'Seitenansicht: '+S('y='+k[1])+' und '+S('z='+k[2]),'Der y-Wert ist in beiden Ansichten derselbe.',P('P',k)],e:{A:k},blatt:{art:'ansichten',von:0,oben:[['P',k[0],k[1]]],seite:[['P',k[1],k[2]]]}}}
  const A=vek(R,-3,3),B=vek(R,-3,3),gl=d===2;if(gl)B[1]=A[1];if(nullv(B)||A[0]===B[0]||A[2]===B[2]||!gl&&A[1]===B[1]||[...A,...B].every(x=>x>=0))return null;
  const S2=[A,B].sort((a,b)=>a[2]-b[2]||0),blatt={art:'ansichten',von:-3,oben:[['A',A[0],A[1]],['B',B[0],B[1]]],seite:S2.map(k=>['',k[1],k[2]])};
  if(!gl)return {q:'Die Draufsicht zeigt die Punkte $A$ und $B$ von oben. In der Seitenansicht fehlen die Namen. Gib die Koordinaten beider Punkte an.',
    sol:[...[['A',A],['B',B]].flatMap(([n,k])=>[`Draufsicht: $${n}$ hat $x=${k[0]}$ und $y=${k[1]}$.`,`Seitenansicht: Zu $y=${k[1]}$ gehört $z=${k[2]}$.`,P(n,k)])],e:{A,B},blatt};
  const [t,h]=[A[2],B[2]].sort((a,b)=>a-b),K=(k,z)=>[k[0],k[1],z];
  return {q:'Die Draufsicht zeigt die Punkte $A$ und $B$ von oben. In der Seitenansicht fehlen die Namen. Welche Koordinaten können $A$ und $B$ haben? Gib alle Möglichkeiten an und begründe.',
    sol:[`$A$ und $B$ haben beide den y-Wert $${A[1]}$.`,`Die Seitenansicht zeigt nur: Ein Punkt hat $z=${t}$, der andere $z=${h}$. Welcher das ist, sieht man nicht.`,'1. Möglichkeit: '+P('A',K(A,t))+' und '+P('B',K(B,h)),'2. Möglichkeit: '+P('A',K(A,h))+' und '+P('B',K(B,t)),'Es gibt genau zwei Möglichkeiten. Liegt die Höhe von $A$ fest, bleibt für $B$ nur die andere.'],e:{A:K(A,t),B:K(B,h)},blatt};
},
A04:(R,d)=>{
  const k=vek(R,-6,6,a=>voll(a)||d<1);
  if(d===0)return {q:'Gib den Ortsvektor des Punktes $P$ an.\n'+P('P',k),sol:['Der Ortsvektor führt vom Ursprung $O$ zum Punkt $P$. Seine Einträge sind die Koordinaten von $P$:',S(ar('OP')+'='+v(k))],e:{v:k}};
  if(d===1)return {q:`Bestimme den Punkt $Q$.\nDer Vektor $${ar('QO')}=${v(k)}$ führt von $Q$ zum Ursprung $O$.`,sol:['Der Ortsvektor von $Q$ zeigt umgekehrt vom Ursprung zu $Q$. Alle Vorzeichen drehen sich um:',...reihe(ar('OQ'),'-'+ar('QO'),'-'+v(k),v(mal(-1,k))),P('Q',mal(-1,k))],e:{k:mal(-1,k)}};
  const s=vek(R,-4,4),n=R.pick(NAMEN),E=add(s,k);if(nullv(E))return null;
  return {q:`Wo endet der Pfeil, wenn er im Punkt $S$ beginnt? Erkläre, was an der Aussage nicht stimmt.\n${n} sagt: „Jeder Pfeil zu $${ve('v')}=${v(k)}$ endet im Punkt ${P('P',k)}.“ Der Startpunkt ist ${P('S',s)}.`,
    sol:['Gehe von $S$ aus den Vektor entlang. Der Endpunkt heißt $E$:',...reihe(ar('OE'),ar('OS')+'+'+ve('v'),v(tPlus(s,k)),v(E)),P('E',E),'Der Pfeil endet bei $E$ und nicht bei $P$.','Die Aussage stimmt nur für den Pfeil, der im Ursprung beginnt. Nur er ist der Ortsvektor von $P$.'],e:{k:E}};
},
A05:(R,d)=>{
  if(d===0){const A=vek(R,0,5),w=vek(R,0,5,a=>a.filter(Boolean).length>1),B=add(A,w);return {q:`Berechne den Vektor $${ar('AB')}$.\n${P('A',A)} und ${P('B',B)}`,sol:AB_('AB',A,B),e:{v:w}}}
  const A=vek(R,-5,5),B=vek(R,-5,5),w=sub(B,A);if(nullv(w)||[...A,...B].filter(x=>x<0).length<2)return null;
  if(d===1)return {q:`Berechne $${ar('BA')}$ und den Gegenvektor dazu. Von welchem Punkt zu welchem Punkt führt der Gegenvektor?\n${P('A',A)} und ${P('B',B)}`,sol:[...AB_('BA',B,A),'Beim Gegenvektor drehen sich alle Vorzeichen um:',...reihe(ar('AB'),'-'+ar('BA'),v(w)),'Er beginnt bei $A$ und endet bei $B$.'],e:{u:mal(-1,w),v:w}};
  const T=['r','s','t'],mit=(k,i)=>(k[i]?zt(k[i])+'+':'')+T[i];
  return {q:`Beide Punkte werden um den Vektor $${ve('v')}=${v(T)}$ verschoben. Berechne $${ar('AB')}$ und $${ar("A'B'")}$ und vergleiche.\n${P('A',A)} und ${P('B',B)}`,
    sol:['Vor der Verschiebung:',...AB_('AB',A,B),'Addiere zu beiden Punkten die Einträge von $\\vec{v}$:',S(pu("A'",A.map((_,i)=>mit(A,i)))),S(pu("B'",B.map((_,i)=>mit(B,i)))),...reihe(ar("A'B'"),v(A.map((_,i)=>mit(B,i)+'-('+mit(A,i)+')')),v(w)),'$r$, $s$ und $t$ fallen weg. Der Vektor bleibt bei jeder Verschiebung gleich.'],e:{v:w}};
},
A06:(R,d)=>{
  const A=vek(R,d?-5:0,5),w=vek(R,d?-5:0,d?5:4,voll),B=add(A,w);
  if(d===0)return {q:`Bestimme den Punkt $B$.\n${P('A',A)} und $${ar('AB')}=${v(w)}$`,sol:['Gehe von $A$ aus den Vektor entlang:',...reihe(ar('OB'),ar('OA')+'+'+ar('AB'),v(tPlus(A,w)),v(B)),P('B',B)],e:{k:B}};
  if(d===1)return {q:`Bestimme den Startpunkt $P$.\n${P('Q',B)} und $${ar('PQ')}=${v(w)}$`,sol:['Gehe vom Ziel $Q$ aus rückwärts:',...reihe(ar('OP'),ar('OQ')+'-'+ar('PQ'),v(tMinus(B,w)),v(A)),P('P',A)],e:{k:A}};
  const [i,j,m]=misch(R,[0,1,2]),x=A.slice(),y=B.slice();if(A[j]<=0||A[m]<0)return null;x[i]='a';y[j]='b';
  return {q:`Bestimme $a$ und $b$.\n${P('A',x)}, ${P('B',y)} und $${ar('AB')}=${v(w)}$`,sol:['Stelle $\\overrightarrow{AB}$ aus den Punkten auf und vergleiche die Einträge:',S(v(x.map((_,k)=>(k===j?'b':zt(B[k]))+'-'+(k===i?'a':kz(A[k]))))+'='+v(w)),`Zeile ${i+1}:`,...minusT(B[i],'a',w[i]),`Zeile ${j+1}:`,...tMinusM('b',A[j],w[j]),`Probe in Zeile ${m+1}:`,S(`${zt(B[m])}-${kz(A[m])}=${zt(w[m])}`),S(`${zt(w[m])}=${zt(w[m])}`)],e:{a:A[i],b:B[j]}};
},
/* ---- Mit Vektoren rechnen ---- */
B01:(R,d)=>{
  if(d<2){const a=vek(R,d?-3:0,d?3:6),b=vek(R,d?-3:0,d?3:6),s=add(a,b);if(nullv(s))return null;const z=reihe(a_+'+'+b_,v(tPlus(a,b)),v(s));
    if(!d)return {q:`Berechne $${a_}+${b_}$.\n$${a_}=${v(a)}$ und $${b_}=${v(b)}$`,sol:z,e:{v:s}};
    const [p,r]=[bild(a),bild(s)];if(![...a,...b].some(x=>x<0)||!drin(a)||!drin(s)||paral(a,b)||Math.hypot(...p)<2.5||Math.hypot(...r)<2.5||Math.hypot(p[0]-r[0],p[1]-r[1])<2.5||Math.abs(p[0]*r[1]-p[1]*r[0])<5)return null;
    return {q:`Zeichne $${a_}$ ab dem Ursprung und hänge $${b_}$ an die Spitze an. Zeichne dann $${a_}+${b_}$ ein und prüfe die Zeichnung durch eine Rechnung.\n$${a_}=${v(a)}$ und $${b_}=${v(b)}$`,
      sol:[`$${a_}$ führt vom Ursprung zum Punkt ${P('A',a)}.`,`$${b_}$ führt von dort weiter zum Punkt ${P('B',s)}.`,...z,'Die Summe führt vom Ursprung direkt zu $B$.'],e:{v:s},blatt:{art:'raum',p:[]},graph:{art:'raum',p:[{n:'A',k:a},{n:'B',k:s}],v:[{n:'a',a:[0,0,0],b:a,c:0},{n:'b',a:a,b:s,c:1},{n:'a + b',a:[0,0,0],b:s,c:2}]}}}
  const W=[['nach Osten','nach Westen'],['nach Norden','nach Süden'],['nach oben','nach unten']],worte=k=>und(k.map((x,i)=>x?Math.abs(x)+' m '+W[i][x>0?0:1]:'').filter(Boolean));
  const a=vek(R,-9,9),b=vek(R,-9,9),s=add(a,b),[wer,f]=R.pick([['Eine Drohne','fliegt'],['Ein Tauchroboter','fährt'],['Eine Kamera an Seilen','bewegt sich'],['Ein Vogel','fliegt'],['Die Figur in einem Spiel','schwebt']]);
  if(a.filter(Boolean).length!==2||b.filter(Boolean).length!==2||s.filter(Boolean).length<2||!a.some((x,i)=>x*b[i]<0))return null;
  return {q:`Gib die gesamte Verschiebung als Vektor an und beschreibe sie in Worten.\n${wer} ${f} zuerst ${worte(a)}, danach ${worte(b)}. Die x-Achse zeigt nach Osten, die y-Achse nach Norden und die z-Achse nach oben.`,
    sol:['Schreibe beide Bewegungen als Vektoren in Metern:',S(a_+'='+v(a)+',\\quad '+b_+'='+v(b)),...reihe(a_+'+'+b_,v(tPlus(a,b)),v(s)),`Insgesamt geht es ${worte(s)}.`],e:{v:s}};
},
B02:(R,d)=>{
  const a=vek(R,d?-5:0,6),b=vek(R,d?-5:0,6),s=sub(a,b);if(nullv(s)||d&&!b.some(x=>x<0))return null;
  if(d===0)return {q:`Berechne $${a_}-${b_}$.\n$${a_}=${v(a)}$ und $${b_}=${v(b)}$`,sol:reihe(a_+'-'+b_,v(tMinus(a,b)),v(s)),e:{v:s}};
  if(d===1){const um=R.int(0,1),[x,y,X,Y,w]=um?[b,a,b_,a_,mal(-1,s)]:[a,b,a_,b_,s];
    return {q:`Die Pfeile zu $${a_}$ und $${b_}$ beginnen beide im Ursprung. Berechne den Vektor, der von der Spitze von $${Y}$ zur Spitze von $${X}$ führt.\n$${a_}=${v(a)}$ und $${b_}=${v(b)}$`,sol:[`Gehe $${Y}$ rückwärts bis zum Ursprung und dann $${X}$ entlang:`,S(`-${Y}+${X}=${X}-${Y}`),...reihe(X+'-'+Y,v(tMinus(x,y)),v(w))],e:{v:w}}}
  const F=b.map((x,i)=>i>0&&x!==0);if(F.filter(Boolean).length<1||!b[0])return null;                // nur in der ersten Zeile stimmt das Minus
  const f=a.map((x,i)=>F[i]?x+b[i]:x-b[i]),z=[1,2].filter(i=>F[i]),n=R.pick(NAMEN);
  return {q:`Finde den Fehler und rechne richtig.\n${n} rechnet: $${a_}-${b_}=${v(a.map((x,i)=>zt(x)+(F[i]?'+':'-')+kz(b[i])))}=${v(f)}$ mit $${a_}=${v(a)}$ und $${b_}=${v(b)}$.`,
    sol:[`Der Fehler steht in Zeile ${z.map(i=>i+1).join(' und in Zeile ')}. Dort wurde addiert. Das Minus gilt aber für alle drei Einträge von $${b_}$.`,'Richtig ist:',...reihe(a_+'-'+b_,v(tMinus(a,b)),v(s))],e:{v:s}};
},
B03:(R,d)=>{
  if(d===0){const a=vek(R,-5,5),r=R.int(2,5);return {q:`Berechne $${r}\\cdot ${a_}$.\n$${a_}=${v(a)}$`,sol:reihe(r+'\\cdot '+a_,v(tMal(r,a)),v(mal(r,a))),e:{v:mal(r,a)}}}
  const WIE={.5:'halb so lang',2:'doppelt so lang',3:'dreimal so lang',4:'viermal so lang',1.5:'eineinhalbmal so lang',1:'genauso lang'};
  const r=R.pick(d===1?[.5,2,3,1.5]:[.5,1,2,3,4]),a=vek(R,-4,4).map(x=>x*(r%1?2:1));
  if(d===1)return {q:`Berechne $${zt(-r)}\\cdot ${a_}$. Vergleiche Länge und Richtung mit $${a_}$.\n$${a_}=${v(a)}$`,sol:[...reihe(zt(-r)+'\\cdot '+a_,v(tMal(-r,a)),v(mal(-r,a))),`Für die Länge zählt nur der Betrag $${zt(r)}$. Der neue Pfeil ist ${WIE[r]} wie $${a_}$.`,'Der Faktor ist negativ. Deshalb zeigt der neue Pfeil in die entgegengesetzte Richtung.'],e:{v:mal(-r,a),r}};
  return {q:`Für welche Zahlen $r$ ist $r\\cdot ${a_}$ ${WIE[r]} wie $${a_}$? Gib die passenden Vektoren an. Was ist anders, wenn $${a_}$ der Nullvektor ist?\n$${a_}=${v(a)}$`,
    sol:['Die Länge wird mit dem Betrag von $r$ multipliziert:',S(`\\lvert r\\rvert\\cdot ${len(a_)}=${r===1?'':zt(r)+'\\cdot '}${len(a_)}${STR}{:}\\,${len(a_)}`),S('\\lvert r\\rvert='+zt(r)),S('r_1='+zt(-r)),S('r_2='+zt(r)),S('r_1\\cdot '+a_+'='+v(mal(-r,a))+',\\quad r_2\\cdot '+a_+'='+v(mal(r,a))),'Der Nullvektor hat die Länge $0$. Jedes Vielfache davon hat auch die Länge $0$, also passt dann jede Zahl $r$.'],e:{a,r}};
},
B04:(R,d)=>{
  if(d===0){const a=vek(R,0,4),b=vek(R,0,4),r=R.int(2,4),s=R.int(2,4),w=add(mal(r,a),mal(s,b));return {q:`Berechne $${r}\\cdot ${a_}+${s}\\cdot ${b_}$.\n$${a_}=${v(a)}$ und $${b_}=${v(b)}$`,sol:[...reihe(r+'\\cdot '+a_,v(mal(r,a))),...reihe(s+'\\cdot '+b_,v(mal(s,b))),...reihe(`${r}\\cdot ${a_}+${s}\\cdot ${b_}`,v(tPlus(mal(r,a),mal(s,b))),v(w))],e:{v:w,r,s}}}
  if(d===1){const a=vek(R,-4,4),b=vek(R,-4,4),r=R.pick([-3,-2,2,3]),z=R.sign(),k=(z>0?add:sub)(a,b),m=mal(r,k),p=R.sign(),w=(p>0?add:sub)(m,b),Z=z>0?'+':'-',Q=p>0?'+':'-';if(nullv(k)||nullv(w))return null;
    return {q:`Berechne $${r}\\cdot (${a_}${Z}${b_})${Q}${b_}$.\n$${a_}=${v(a)}$ und $${b_}=${v(b)}$`,sol:['Rechne zuerst die Klammer aus:',...reihe(a_+Z+b_,v((z>0?tPlus:tMinus)(a,b)),v(k)),'Multipliziere mit $'+r+'$:',...reihe(r+'\\cdot '+v(k),v(m)),`${p>0?'Addiere':'Subtrahiere'} $${b_}$:`,...reihe(v(m)+Q+v(b),v(w))],e:{v:w}}}
  const EC={A:[0,0,0],B:[1,0,0],C:[1,1,0],D:[0,1,0],E:[0,0,1],F:[1,0,1],G:[1,1,1],H:[0,1,1]},MI=[['die Mitte der Fläche $ABCD$',[.5,.5,0]],['die Mitte der Fläche $EFGH$',[.5,.5,1]],['die Mitte der Fläche $BCGF$',[1,.5,.5]],['die Mitte der Fläche $CDHG$',[.5,1,.5]],['die Mitte der Kante $BC$',[1,.5,0]],['die Mitte der Kante $CG$',[1,1,.5]],['die Mitte der Kante $EF$',[.5,0,1]],['die Mitte der Kante $DH$',[0,1,.5]]];
  const [text,m]=R.pick(MI),n=R.pick('BCDEFGH'.split('')),k=EC[n],um=R.int(0,1),w=mal(um?-1:1,sub(k,m));if(w.filter(Boolean).length<2)return null;
  const komb=a=>a.map((x,i)=>x?[x,(Math.abs(x)===1?'':zt(Math.abs(x))+'\\cdot ')+[a_,b_,c_][i]]:0).filter(Boolean).map(([x,t],i)=>(x<0?'-':i?'+':'')+t).join(''),[x,y,X,Y]=um?[k,m,n,'M']:[m,k,'M',n];
  return {q:`Drücke $${ar(X+Y)}$ durch $${a_}$, $${b_}$ und $${c_}$ aus.\nIm Quader $ABCDEFGH$ gilt $${a_}=${ar('AB')}$, $${b_}=${ar('AD')}$ und $${c_}=${ar('AE')}$. $M$ ist ${text}.`,
    sol:[`Gehe von $${X}$ über $A$ nach $${Y}$:`,S(ar(X+Y)+'='+ar(X+'A')+'+'+ar('A'+Y)),`Von $A$ nach $${X}$: $${ar('A'+X)}=${komb(x)}$`,`Von $A$ nach $${Y}$: $${ar('A'+Y)}=${komb(y)}$`,'Beim Weg zurück zu $A$ drehen sich die Vorzeichen um:',S(ar(X+Y)+'='+komb(mal(-1,x))+(y.find(Boolean)>0?'+':'')+komb(y)),...(x.some((z,i)=>z&&y[i])?[S('='+komb(w))]:[]),`Die Faktoren vor $${a_}$, $${b_}$ und $${c_}$ sind $${zt(w[0])}$, $${zt(w[1])}$ und $${zt(w[2])}$.`],e:{f:w,n:X+Y},blatt:{art:'quader',p:[{n:'M',k:m}]},graph:{art:'quader',p:[{n:'M',k:m}],v:[x,y]}};
},
/* ---- Strecken und Längen ---- */
C01:(R,d)=>{
  if(d<2){const A=vek(R,d?-5:0,d?5:8),B=vek(R,d?-5:0,d?5:8),s=add(A,B),M=mal(.5,s);if(nullv(sub(A,B))||(d?M.filter(x=>x%1).length<2||!A.concat(B).some(x=>x<0):M.some(x=>x%1)))return null;
    return {q:`Berechne den Mittelpunkt $M$ der Strecke $AB$.\n${P('A',A)} und ${P('B',B)}`,sol:[S(`${ar('OM')}=\\frac{1}{2}\\cdot (${ar('OA')}+${ar('OB')})`),...reihe(ar('OA')+'+'+ar('OB'),v(tPlus(A,B)),v(s)),...reihe(ar('OM'),'\\frac{1}{2}\\cdot '+v(s),v(M)),P('M',M)],e:{k:M}}}
  const c=vek(R,-4,6),s=misch(R,[1,-1,0]),fest=R.int(0,2)>0,u=s.map(x=>-x||0),j=R.int(0,2);if(!fest){if(!s[j])return null;u[j]=s[j]}
  const e=vek(R,-4,6),M=mal(.5,add(c,e)),m=add(s,u),F=(k,l)=>k.map((x,i)=>lt(x,l[i]));if(M.some(x=>x%1))return null;
  return {q:`Hängt der Mittelpunkt $M$ der Strecke $AB$ von $t$ ab? Berechne ihn.\n${P('A',F(c,s))} und ${P('B',F(e,u))} mit einer beliebigen Zahl $t$`,
    sol:['Addiere die Ortsvektoren:',...reihe(ar('OA')+'+'+ar('OB'),v(c.map((x,i)=>lt(x,s[i])+(/^-/.test(lt(e[i],u[i]))?'+('+lt(e[i],u[i])+')':'+'+lt(e[i],u[i])))),v(F(add(c,e),m))),...reihe(ar('OM'),'\\frac{1}{2}\\cdot '+v(F(add(c,e),m)),v(F(M,mal(.5,m)))),P('M',F(M,mal(.5,m))),fest?'Nein. Alle Glieder mit $t$ fallen weg, $M$ bleibt fest.':`Ja. In der Koordinate $${'xyz'[j]}$ bleibt $t$ stehen.`],e:{k:M,ja:!fest}};
},
C02:(R,d)=>{
  const A=vek(R,-4,6),w=vek(R,-4,4).map(x=>d===1?x/2:x),M=add(A,w),B=add(M,w),dr=(a,m,e,X,Y,Z)=>[...AB_(X+Y,a,m),...reihe(ar('O'+Z),ar('O'+Y)+'+'+ar(X+Y),v(tPlus(m,sub(m,a))),v(e)),P(Z,e)];
  if(nullv(w)||[...A,...B].some(x=>x%1)||d===0&&A.some(x=>x<0)||d===1&&!M.some(x=>x%1))return null;
  if(d===0)return {q:`$M$ ist der Mittelpunkt der Strecke $AB$. Berechne den Punkt $B$.\n${P('A',A)} und ${P('M',M)}`,sol:['Gehe den Weg von $A$ nach $M$ noch einmal:',...dr(A,M,B,'A','M','B')],e:{k:B}};
  if(d===1)return {q:`$M$ ist der Mittelpunkt der Strecke $AB$. Berechne den Punkt $A$.\n${P('B',A)} und ${P('M',M)}`,sol:['Gehe den Weg von $B$ nach $M$ noch einmal:',...dr(A,M,B,'B','M','A')],e:{k:B}};
  const u=vek(R,-4,4),N=add(B,u),C=add(N,u);if(nullv(sub(C,A)))return null;
  return {q:`$M$ ist der Mittelpunkt der Strecke $AB$, und $N$ ist der Mittelpunkt der Strecke $BC$. Berechne den Punkt $C$.\n${P('A',A)}, ${P('M',M)} und ${P('N',N)}`,sol:['Gehe zuerst von $A$ über $M$ nach $B$:',...dr(A,M,B,'A','M','B'),'Gehe dann von $B$ über $N$ nach $C$:',...dr(B,N,C,'B','N','C')],e:{b:B,k:C}};
},
C04:(R,d)=>{
  if(d<2){const a=d?vek(R,-5,5,a=>a.some(x=>x<0)&&!quadrat(nn(a))&&frei(nn(a))&&a.filter(Boolean).length>1):ganzL(R,15);return {q:`Berechne die Länge von $${a_}$.${d?' Lass die Wurzel stehen.':''}\n$${a_}=${v(a)}$`,sol:kette(len(a_),'\\sqrt{'+quadr(a)+'}','\\sqrt{'+a.map(x=>x*x).join('+')+'}','\\sqrt{'+nn(a)+'}',wu(nn(a))),e:{n:nn(a)}}}
  const a=vz(R,ganzL(R,9)),ja=R.int(0,3)===0,b=ja?mal(R.int(2,3),a):vz(R,ganzL(R,9)),s=add(a,b),n=R.pick(NAMEN);if(!ja&&paral(a,b)||nullv(s)||!frei(nn(s)))return null;
  const x=Math.sqrt(nn(a)),y=Math.sqrt(nn(b)),z=nn(s),L=LEN(a_+'+'+b_,s);
  return {q:`Prüfe die Behauptung mit einer Rechnung.\n${n} behauptet: „Die Länge von $${a_}+${b_}$ ist die Länge von $${a_}$ plus die Länge von $${b_}$.“ Dabei ist $${a_}=${v(a)}$ und $${b_}=${v(b)}$.`,
    sol:[...LEN(a_,a),...LEN(b_,b),...kette(len(a_)+'+'+len(b_),x+'+'+y,String(x+y)),...reihe(a_+'+'+b_,v(s)),...L,...(ja?[`Hier stimmt die Behauptung, denn $${a_}$ und $${b_}$ zeigen in dieselbe Richtung. Im Allgemeinen gilt sie nicht.`]:[S(`${wu(z)}${quadrat(z)?'':'=\\sqrt{'+z+'}'}<${quadrat(z)?'':`\\sqrt{${(x+y)**2}}=`}${x+y}`).replace(`${wu(z)}=\\sqrt{${z}}`,wu(z)),'Die Behauptung ist falsch. Der direkte Weg ist kürzer als der Umweg über die Spitze von $\\vec{a}$.'])],e:{s:x+y,z,ja}};
},
C05:(R,d)=>{
  if(d<2){const w=vz(R,ganzL(R,d?15:9)),A=vek(R,0,d?9:5),B=add(A,w),l=Math.sqrt(nn(w));if(d&&[...A,...B].some(x=>x<-9||x>15)||d&&(B[2]<0||A[2]<1||B[2]<1))return null;
    if(!d){if(B.some(x=>x<0))return null;return {q:`Berechne den Abstand der Punkte $A$ und $B$.\n${P('A',A)} und ${P('B',B)}`,sol:[...AB_('AB',A,B),...LEN(ar('AB'),w),`Der Abstand beträgt $${l}$ Längeneinheiten.`],e:{x:l}}}
    const [text,m]=R.pick([['Zwei Scheinwerfer in einem Theater hängen in den Punkten',.5],['Zwei Lautsprecher in einer Sporthalle hängen in den Punkten',.5],['Zwei Drohnen schweben über einem Feld in den Punkten',2],['Zwei Drohnen schweben über einem See in den Punkten',5],['Zwei Lampen in einer Werkstatt hängen in den Punkten',.2]]);if(m<1&&(Math.max(A[2],B[2])*m>6||Math.max(A[2],B[2])*m<2))return null;
    return {q:`Wie weit sind sie voneinander entfernt?\n${text} ${P('A',A)} und ${P('B',B)}. Eine Einheit entspricht $${komma(m)}$ m.`,sol:[...AB_('AB',A,B),...LEN(ar('AB'),w),`Rechne in Meter um:`,S(`${l}\\cdot ${komma(m)}\\,\\text{m}=${komma(l*m)}\\,\\text{m}`),`Der Abstand beträgt $${komma(l*m)}$ m.`],e:{x:+(l*m).toFixed(4),l}}}
  const A=vek(R,0,4),w=vek(R,-9,9,a=>a.filter(Boolean).length>1&&!quadrat(nn(a))&&frei(nn(a))&&nn(a)>20),B=add(A,w),n=nn(w),L=Math.round(Math.sqrt(n)*10)/10+R.pick([-.1,0,.1]);if(B[2]<0||B[2]>6||Math.abs(L*L-n)<.3||!Number.isInteger(+(L*L*100).toFixed(6)))return null;
  const ja=L*L>n,[was,von,wohin]=R.pick([['Ein Kabel','einer Steckdose','zu einer Lampe'],['Ein Netzwerkkabel','einem Router','zu einem Lautsprecher'],['Eine Lichterkette','einem Haken','zu einem zweiten Haken'],['Ein Seil','einem Ring','zu einem zweiten Ring']]);
  return {q:`Kann die Länge reichen? Begründe mit einer Rechnung.\n${was} ist $${komma(L)}$ m lang und soll von ${von} im Punkt ${P('A',A)} ${wohin} im Punkt ${P('B',B)} führen. Die Koordinaten sind in Metern angegeben.`,
    sol:['Der kürzeste Weg ist die gerade Strecke von $A$ nach $B$:',...AB_('AB',A,B),...LEN(ar('AB'),w),'Vergleiche die Quadrate:',S(`${komma(L)}^2=${komma(+(L*L).toFixed(4))}${ja?'>':'<'}${n}`),ja?`Ja, $${komma(L)}$ m sind mehr als der kürzeste Weg. Die Länge kann reichen, wenn der Weg fast gerade verläuft.`:`Nein, $${komma(L)}$ m sind weniger als der kürzeste Weg. Jeder andere Weg ist noch länger.`],e:{n,ja}};
},
C07:(R,d)=>{
  const a=vz(R,ganzL(R,15)),l=Math.sqrt(nn(a));if(l===5&&a.filter(Boolean).length===1)return null;
  if(d===0)return {q:`Berechne den Einheitsvektor $${ve('e')}$, der in dieselbe Richtung zeigt wie $${a_}$. Ein Einheitsvektor hat die Länge $1$.\n$${a_}=${v(a)}$`,sol:[...LEN(a_,a),'Teile jeden Eintrag durch die Länge:',...reihe(ve('e'),q(1,l)+'\\cdot '+v(a),v(a.map(x=>x/l)))],e:{v:a.map(x=>x/l)}};
  if(d===1){const k=R.pick([2,3,4,.5,1/3,1.5]),b=mal(k,a);if(b.some(x=>Math.abs(x-Math.round(x))>1e-9)||Math.abs(l*k-Math.round(l*k))>1e-9)return null;const L=Math.round(l*k);
    return {q:`Berechne den Vektor $${b_}$, der in dieselbe Richtung zeigt wie $${a_}$ und die Länge $${L}$ hat.\n$${a_}=${v(a)}$`,sol:[...LEN(a_,a),`Der neue Vektor soll die Länge $${L}$ haben. Der Faktor ist:`,S(q(L,l)+(k%1&&q(L,l)===zt(k)?'':'='+zt(k))),...reihe(b_,zt(k)+'\\cdot '+v(a),v(b.map(Math.round)))],e:{v:b.map(Math.round)}}}
  const w=a,T=a.map(x=>lt(0,x));
  return {q:`Für welche Werte von $t$ gibt es einen Einheitsvektor, der in dieselbe Richtung zeigt wie $${a_}$? Gib ihn an.\n$${a_}=${v(T)}$`,
    sol:['Berechne zuerst die Länge:',S(`${len(a_)}=\\sqrt{${w.filter(Boolean).map(x=>'('+lt(0,x)+')^2').join('+')}}`),S(`=\\sqrt{${l*l}t^2}`),S(`=${l}\\cdot \\lvert t\\rvert`),`Für $t=0$ ist $${a_}$ der Nullvektor. Er hat keine Richtung, also gibt es keinen Einheitsvektor.`,`Für $t>0$ ist die Länge $${l}t$. Beim Teilen fällt $t$ weg:`,S(ve('e')+'='+v(w.map(x=>x/l))),`Für $t<0$ ist die Länge $-${l}t$. Alle Vorzeichen drehen sich um:`,S(ve('e')+'='+v(w.map(x=>-x/l||0)))],e:{v:w.map(x=>x/l)}};
},
/* ---- Lineare Abhängigkeit ---- */
D01:(R,d)=>{
  if(d<2){const a=vek(R,-4,4,a=>d?a.filter(x=>!x).length===1:voll(a)),r=R.pick(d?[-3,-2,2,3,.5,-.5]:[-4,-3,-2,2,3,4]),b=mal(r,a),ja=R.int(0,2)>(d?1:0),j=R.int(0,2);if(!ja)b[d?a.indexOf(0):j]+=R.pick([-2,-1,1,2]);
    if(b.some(x=>x%1)||nullv(b)||!d&&b.some(x=>!x))return null;
    const z=a.map((x,i)=>x?`Zeile ${i+1}: $r=${Number.isInteger(b[i]/x)||ggt(b[i],x)>1||x<0?`\\frac{${b[i]}}{${x}}=${zt(b[i]/x)}`:zt(b[i]/x)}$`:b[i]?`Zeile ${i+1}: $${b[i]}=r\\cdot 0$ stimmt für keine Zahl $r$.`:`Zeile ${i+1}: $0=r\\cdot 0$ stimmt für jede Zahl $r$.`);
    return {q:d?`Sind $${a_}$ und $${b_}$ linear abhängig? Begründe.\n$${a_}=${v(a)}$ und $${b_}=${v(b)}$`:`Sind $${a_}$ und $${b_}$ kollinear, also parallel zueinander? Gib in diesem Fall die Zahl $r$ mit $${b_}=r\\cdot ${a_}$ an.\n$${a_}=${v(a)}$ und $${b_}=${v(b)}$`,
      sol:[`Vergleiche $${b_}=r\\cdot ${a_}$ Zeile für Zeile:`,...z,...(ja?[S(b_+'='+kz(r)+'\\cdot '+a_),d?'Ein Vektor ist ein Vielfaches des anderen. Sie sind linear abhängig.':`Ja, $${a_}$ und $${b_}$ sind kollinear.`]:[d?'Kein Vektor ist ein Vielfaches des anderen. Sie sind linear unabhängig.':`Nein, es gibt keine gemeinsame Zahl $r$. $${a_}$ und $${b_}$ sind nicht kollinear.`])],e:{ja,...(ja?{r}:{b})}}}
  const c=R.int(-5,5),w=vek(R,-3,3,a=>a.filter(x=>!x).length===1),b=vek(R,-5,5,voll),j=w.indexOf(0),i=w.findIndex(x=>x===1),n=R.pick(NAMEN);if(!c||i<0)return null;
  return {q:`Prüfe die Behauptung und bestimme den Wert von $t$, für den sie falsch ist.\nGegeben sind $${a_}=${v(w.map(x=>lt(-c*x||0,x)))}$ und $${b_}=${v(b)}$. ${n} behauptet: „Es gibt keine Zahl $r$ mit $${b_}=r\\cdot ${a_}$. Also sind $${a_}$ und $${b_}$ für jedes $t$ linear unabhängig.“`,
    sol:[`In Zeile ${j+1} steht bei $${a_}$ immer $0$, bei $${b_}$ aber $${b[j]}$. Es stimmt also: $${b_}$ ist nie ein Vielfaches von $${a_}$.`,`Prüfe auch umgekehrt $${a_}=s\\cdot ${b_}$. Zeile ${j+1}:`,...(b[j]===1?[]:[S(`0=s\\cdot ${kz(b[j])}${STR}{:}\\,${kz(b[j])}`)]),S('0=s'),`Dann muss $${a_}$ der Nullvektor sein. Zeile ${i+1}:`,...nullT(-c,1),`Für $t=${c}$ gilt $${a_}=${NV}$. Dann ist $1\\cdot ${a_}+0\\cdot ${b_}=${NV}$, und nicht beide Faktoren sind $0$.`,`Die Behauptung ist für $t=${c}$ falsch: Dort sind die Vektoren linear abhängig.`],e:{t:c,b}};
},
D02:(R,d)=>{
  const A=vek(R,-4,5);
  if(d<2){const w=vek(R,-3,3,a=>a.filter(Boolean).length>1),r=R.pick(d?[-2,-1,2,3]:[2,3]),u=mal(r,w),ja=d?R.int(0,2)===0:R.int(0,2)>0,j=R.int(0,2);if(!ja)u[j]+=R.pick([-1,1]);const B=add(A,w),C=add(A,u);if(!ja&&!w[j]||nullv(u)||[...B,...C].some(x=>Math.abs(x)>12))return null;
    const z=w.map((x,i)=>x?`Zeile ${i+1}: $r=${x===1?u[i]:`\\frac{${u[i]}}{${x}}${q(u[i],x)===zt(u[i]/x)?'':'='+zt(u[i]/x)}`}$`:`Zeile ${i+1}: $0=r\\cdot 0$ stimmt für jede Zahl $r$.`);
    return {q:`${d?'Bilden die Punkte $A$, $B$ und $C$ ein Dreieck?':'Liegen die Punkte $A$, $B$ und $C$ auf einer Geraden?'} Begründe mit einer Rechnung.\n${P('A',A)}, ${P('B',B)} und ${P('C',C)}`,
      sol:[...AB_('AB',A,B),...AB_('AC',A,C),`Vergleiche $${ar('AC')}=r\\cdot ${ar('AB')}$:`,...z,ja?`Es gilt $${ar('AC')}=${kz(r)}\\cdot ${ar('AB')}$. Die Punkte liegen auf einer Geraden${d?' und bilden kein Dreieck':''}.`:`Es gibt keine gemeinsame Zahl $r$. Die Punkte liegen nicht auf einer Geraden${d?' und bilden ein Dreieck':''}.`],e:{ja:d?!ja:ja,w,u}}}
  const j=R.int(0,2),w=vek(R,-2,3,voll),c=R.int(-2,3);w[j]=0;const B=add(A,w),s=w.slice();s[j]=1;const o=A.slice();o[j]-=c;
  const acT=s.map((x,i)=>lt(i===j?-c:0,x)),C=A.map((x,i)=>lt(o[i],s[i])),ac=mal(c,w);
  return {q:`Für welchen Wert von $t$ bilden die Punkte kein Dreieck? Was ist dann besonders?\n${P('A',A)}, ${P('B',B)} und ${P('C',C)}`,
    sol:[...AB_('AB',A,B),...reihe(ar('AC'),v(A.map((x,i)=>lt(o[i],s[i])+'-'+kz(x))),v(acT)),`Kein Dreieck entsteht, wenn $${ar('AC')}$ ein Vielfaches von $${ar('AB')}$ ist. In Zeile ${j+1} steht bei $${ar('AB')}$ eine $0$, also auch bei $${ar('AC')}$:`,...nullT(-c,1),`Setze $t=${c}$ ein:`,...reihe(ar('AC'),v(ac),...(c===0?[NV]:[kz(c)+'\\cdot '+ar('AB')])),c===0?'Die Punkte $A$ und $C$ fallen zusammen.':c===1?'Die Punkte $B$ und $C$ fallen zusammen.':'Alle drei Punkte sind verschieden und liegen auf einer Geraden.'],e:{t:c,w:c===0||c===1?'Zwei Punkte fallen zusammen.':'Drei verschiedene Punkte liegen auf einer Geraden.',s:w}};
},
D03:(R,d)=>{
  const x=R.int(-5,5),y=R.int(-5,5);if(!x||!y)return null;
  const gl=(u,w,z)=>{const t=[[u,'x'],[w,'y']].filter(([c])=>c).map(([c,n],i)=>(c<0?'-':i?'+':'')+(Math.abs(c)===1?'':Math.abs(c))+n).join('');return t+'='+z};
  if(d===0){const a=vek(R,-3,4),b=vek(R,-3,4),[i,j,m]=misch(R,[0,1,2]);a[j]=0;b[i]=0;if(!a[i]||!b[j]||!a[m]&&!b[m])return null;const s=add(mal(x,a),mal(y,b)),los=(c,n,z)=>c===1?[S(n+'='+z)]:[S(`${c===-1?'-':c}${n}=${z}${STR}{:}\\,${kz(c)}`),S(n+'='+zt(z/c))];
    return {q:`Bestimme $x$ und $y$.\n$x\\cdot ${v(a)}+y\\cdot ${v(b)}=${v(s)}$`,sol:[`Zeile ${i+1} enthält nur $x$:`,...los(a[i],'x',s[i]),`Zeile ${j+1} enthält nur $y$:`,...los(b[j],'y',s[j]),`Probe in Zeile ${m+1}:`,S(gl(a[m],b[m],s[m])),...PROBE([[a[m],x],[b[m],y]],s[m])],e:{x,y}}}
  if(d===1){const r=R.int(1,3),a=[R.int(1,4),R.int(1,4),R.int(-3,3)],b=[r,-r,R.int(-3,3)],s=add(mal(x,a),mal(y,b)),k=a[0]+a[1],z=s[0]+s[1],o=R.shuffle([0,1,2]);if(!a[2]&&!b[2]||s.some(w=>Math.abs(w)>25))return null;
    const p=l=>o.map(i=>l[i]),Z=i=>o.indexOf(i)+1,re=s[0]-a[0]*x;
    return {q:`Bestimme $x$ und $y$.\n$x\\cdot ${v(p(a))}+y\\cdot ${v(p(b))}=${v(p(s))}$`,sol:['Schreibe für jede Zeile eine Gleichung auf:',...[0,1,2].map(i=>`Zeile ${i+1}: $${gl(p(a)[i],p(b)[i],p(s)[i])}$`),`Addiere Zeile ${Math.min(Z(0),Z(1))} und Zeile ${Math.max(Z(0),Z(1))}, damit $y$ wegfällt:`,S(`${k}x=${z}${STR}{:}\\,${k}`),S('x='+x),`Setze $x=${x}$ in Zeile ${Z(0)} ein:`,S(`${a[0]===1?'':a[0]+'\\cdot '}${a[0]===1?x:kz(x)}+${r===1?'':r}y=${s[0]}${STR}${plus(-a[0]*x)}`),...(r===1?[]:[S(`${r}y=${re}${STR}{:}\\,${r}`)]),S('y='+y),`Probe in Zeile ${Z(2)}:`,...PROBE([[a[2],x],[b[2],y]],s[2])],e:{x,y}}}
  const j=R.int(0,2),[i,m]=[0,1,2].filter(k=>k!==j),p=R.pick([-3,-2,2,3]),f=R.pick([-3,-2,2,3]),c=R.int(-5,5),z=R.int(1,6)*R.sign(),a=[0,0,0],b=[0,0,0],s=[z,z,z];if(!c)return null;a[i]=1;a[m]=p;b[i]=f;b[m]=f*p;s[m]=z*p;s[j]=lt(-c,1);
  return {q:`Für welche Werte von $t$ gibt es Zahlen $x$ und $y$, die die Gleichung erfüllen? Gib dann alle Lösungen an.\n$x\\cdot ${v(a)}+y\\cdot ${v(b)}=${v(s)}$`,
    sol:[`Zeile ${j+1}:`,...[S(`0=${lt(-c,1)}${STR}${plus(c)}`),S(`${c}=t`)],`Für $t\\ne ${c}$ gibt es keine Lösung, denn Zeile ${j+1} ist dann nie erfüllt.`,`Für $t=${c}$ bleiben zwei Zeilen übrig:`,`Zeile ${i+1}: $${gl(1,f,z)}$`,`Zeile ${m+1}: $${gl(p,f*p,z*p)}$`,`Multiplizierst du Zeile ${i+1} mit $${p}$, entsteht genau Zeile ${m+1}. Sie sagt nichts Neues. Löse Zeile ${i+1} nach $x$ auf:`,S(`${gl(1,f,z)}${STR}${f>0?'-':'+'}${Math.abs(f)}y`),S(`x=${z}${f>0?'-':'+'}${Math.abs(f)}y`),'Für jede Zahl $y$ gibt es ein passendes $x$. Es gibt also unendlich viele Lösungen.'],e:{t:c,z,f:-f}};
},
D04:(R,d)=>{
  const gl=l=>l.filter(([c])=>c).map(([c,n],i)=>(c<0?'-':i?'+':'')+(Math.abs(c)===1?'':Math.abs(c))+n).join(''),komb=(r,s)=>(Math.abs(r)===1?(r<0?'-':''):r+'\\cdot ')+a_+(s<0?'-':'+')+(Math.abs(s)===1?'':Math.abs(s)+'\\cdot ')+b_;
  if(d!==1){const r=R.pick([-3,-2,-1,1,2,3]),s=R.pick([-3,-2,-1,1,2,3]),a=vek(R,-3,3),b=vek(R,-3,3);
    if(d===0){const [i,j]=misch(R,[0,1,2]);a[i]=1;a[j]=0;b[j]=1;b[i]=0;const m=3-i-j,c=add(mal(r,a),mal(s,b));if(!a[m]&&!b[m])return null;
      return {q:`Zeige, dass $${a_}$, $${b_}$ und $${c_}$ linear abhängig sind. Bestimme dazu $r$ und $s$ mit $${c_}=r\\cdot ${a_}+s\\cdot ${b_}$.\n$${a_}=${v(a)}$, $${b_}=${v(b)}$ und $${c_}=${v(c)}$`,sol:[`Zeile ${i+1}: $r=${r}$`,`Zeile ${j+1}: $s=${s}$`,`Probe in Zeile ${m+1}:`,...PROBE([[r,a[m]],[s,b[m]]],c[m]),S(c_+'='+komb(r,s)),`$${c_}$ lässt sich aus $${a_}$ und $${b_}$ zusammensetzen. Die drei Vektoren sind linear abhängig.`],e:{r,s,a,b}}}
    const c=add(mal(r,a),mal(s,b)),n=R.pick(NAMEN),k=a[0]+a[1],z=c[0]+c[1];if(b[0]<1||b[1]!==-b[0]||a[0]<1||a[1]<1||paral(a,b)||c.some(x=>Math.abs(x)>15)||!a[2]&&!b[2])return null;const re=c[0]-a[0]*r;
    return {q:`Prüfe die Behauptung mit dem Ansatz $${c_}=r\\cdot ${a_}+s\\cdot ${b_}$.\nGegeben sind $${a_}=${v(a)}$, $${b_}=${v(b)}$ und $${c_}=${v(c)}$. ${n} behauptet: „Keine zwei dieser Vektoren sind kollinear. Also sind alle drei zusammen linear unabhängig.“`,
      sol:['Schreibe für jede Zeile eine Gleichung auf:',...[0,1,2].map(i=>`Zeile ${i+1}: $${gl([[a[i],'r'],[b[i],'s']])}=${c[i]}$`),'Addiere Zeile 1 und Zeile 2, damit $s$ wegfällt:',S(`${k}r=${z}${STR}{:}\\,${k}`),S('r='+r),`Setze $r=${r}$ in Zeile 1 ein:`,S(`${a[0]===1?r:a[0]+'\\cdot '+kz(r)}+${b[0]===1?'':b[0]}s=${c[0]}${STR}${plus(-a[0]*r)}`),...(b[0]===1?[]:[S(`${b[0]}s=${re}${STR}{:}\\,${b[0]}`)]),S('s='+s),'Probe in Zeile 3:',...PROBE([[a[2],r],[b[2],s]],c[2]),S(c_+'='+komb(r,s)),`Die Behauptung ist falsch. Zwei der Vektoren sind zwar nie kollinear, aber $${c_}$ entsteht aus den beiden anderen zusammen.`],e:{r,s,a,b}}}
  const p=()=>R.pick([-3,-2,-1,1,2,3]),Q=p(),u=p(),r=p(),w=p(),D=Q*u+r*w,a=[1,Q,0],b=[0,r,1],c=[u,0,w];if(Math.abs(D)>12||D&&R.int(0,2)===0)return null;
  const ein=(c,n)=>c===1?`-${n}`:c===-1?n:(-c)+n;
  return {q:`Sind die drei Vektoren linear unabhängig? Untersuche die Gleichung $x\\cdot ${a_}+y\\cdot ${b_}+z\\cdot ${c_}=${NV}$.\n$${a_}=${v(a)}$, $${b_}=${v(b)}$ und $${c_}=${v(c)}$`,
    sol:['Zeile 1, nach $x$ aufgelöst:',S(`${gl([[1,'x'],[u,'z']])}=0${STR}${u>0?'-':'+'}${Math.abs(u)===1?'':Math.abs(u)}z`),S('x='+ein(u,'z')),'Zeile 3, nach $y$ aufgelöst:',S(`${gl([[1,'y'],[w,'z']])}=0${STR}${w>0?'-':'+'}${Math.abs(w)===1?'':Math.abs(w)}z`),S('y='+ein(w,'z')),'Setze beides in Zeile 2 ein:',S(gl([[Q,'x'],[r,'y']])+'=0'),S(`${Q}\\cdot ${u>0?'('+ein(u,'z')+')':ein(u,'z')}+${kz(r)}\\cdot ${w>0?'('+ein(w,'z')+')':ein(w,'z')}=0`),S(gl([[-Q*u,'z'],[-r*w,'z']])+'=0'),...(D?[S(`${-D===1?'':-D===-1?'-':-D}z=0${Math.abs(D)===1&&D<0?'':STR+'{:}\\,'+kz(-D)}`),...(D===-1?[]:[S('z=0')]),'Dann ist auch $x=0$ und $y=0$. Nur mit lauter Nullen entsteht der Nullvektor.','Die Vektoren sind linear unabhängig.']:[S('0=0'),'Das stimmt für jede Zahl $z$. Zum Beispiel mit $z=1$:',`$x=${-u}$ und $y=${-w}$`,'Der Nullvektor entsteht auch, ohne dass alle Faktoren $0$ sind.','Die Vektoren sind linear abhängig.'])],e:{ja:!!D,x:[Q,u,r,w]}};
},
/* ---- Skalarprodukt und Winkel ---- */
E01:(R,d)=>{
  const a=vek(R,d?-5:0,6),b=vek(R,d?-5:0,6),l=a_+'\\cdot '+b_;if([...a,...b].filter(x=>!x).length>1||d&&[...a,...b].filter(x=>x<0).length<2)return null;
  if(d<2)return {q:`Berechne das Skalarprodukt $${l}$.\n$${a_}=${v(a)}$ und $${b_}=${v(b)}$`,sol:SKP(l,a,b),e:{s:dot(a,b)}};
  const n=R.pick(NAMEN),sp=a.map((x,i)=>x*b[i]||0),j=a.findIndex((x,i)=>x<0&&b[i]<0);
  if(R.int(0,1)||j<0)return {q:`Was stimmt an der Rechnung, was fehlt noch? Gib das richtige Ergebnis an.\n${n} rechnet: $${l}=${v(sp)}$ mit $${a_}=${v(a)}$ und $${b_}=${v(b)}$.`,sol:['Die drei Produkte sind richtig berechnet. Sie dürfen aber nicht als Spalte stehen bleiben.','Beim Skalarprodukt werden sie addiert:',...kette(l,sp.map((x,i)=>i?plus(x):zt(x)).join(''),zt(dot(a,b))),'Das Ergebnis ist eine Zahl.'],e:{s:dot(a,b)}};
  const f=sp.slice();f[j]*=-1;
  return {q:`Finde den Fehler und gib das richtige Ergebnis an.\n${n} rechnet: $${l}=${f.map((x,i)=>i?plus(x):zt(x)).join('')}=${zt(f.reduce((x,y)=>x+y))}$ mit $${a_}=${v(a)}$ und $${b_}=${v(b)}$.`,sol:[`Der Fehler steckt im ${['ersten','zweiten','dritten'][j]} Produkt. Minus mal Minus ist Plus:`,S(`${a[j]}\\cdot ${kz(b[j])}=${sp[j]}`),'Richtig ist:',...SKP(l,a,b)],e:{s:dot(a,b)}};
},
E02:(R,d)=>{
  const x=R.int(2,12),y=R.int(2,12),F=S(`${a_}\\cdot ${b_}=${len(a_)}\\cdot ${len(b_)}\\cdot \\cos(\\alpha)`),l=`$${len(a_)}=${x}$ und $${len(b_)}=${y}$`;
  if(d===2){const ein=R.int(0,1);return {q:`Welche Werte kann das Skalarprodukt $${a_}\\cdot ${b_}$ annehmen? Wann entstehen der kleinste und der größte Wert?\n${l}`,sol:[F,`$\\cos(\\alpha)$ liegt immer zwischen $-1$ und $1$.`,'Größter Wert:',S(`${x}\\cdot ${y}\\cdot 1=${x*y}`),`Er entsteht bei $\\alpha=0${G}$, wenn beide in dieselbe Richtung zeigen.`,'Kleinster Wert:',S(`${x}\\cdot ${y}\\cdot (-1)=${-x*y}`),`Er entsteht bei $\\alpha=180${G}$, wenn sie in entgegengesetzte Richtungen zeigen.`,`Möglich sind alle Zahlen von $${-x*y}$ bis $${x*y}$.`],e:{s:x*y,x}}}
  const w=d?R.pick([120,120,120,180]):R.pick([60,60,60,90]),c=w===60?q(1,2):w===120?'(-'+q(1,2)+')':w===90?'0':'(-1)',s=Math.round(x*y*Math.cos(w*Math.PI/180))||0;if(w%90&&x*y%2)return null;
  return {q:`Berechne das Skalarprodukt $${a_}\\cdot ${b_}$.${d?' Begründe zuerst, welches Vorzeichen es hat.':''}\n${l}. Der Winkel zwischen beiden ist $\\alpha=${w}${G}$.`,sol:[...(d?[`Der Winkel ist größer als $90${G}$. Dann ist $\\cos(\\alpha)$ negativ, also auch das Skalarprodukt.`]:[]),F,S(`=${x}\\cdot ${y}\\cdot \\cos(${w}${G})`),S(`=${x}\\cdot ${y}\\cdot ${c}`),S('='+s)],e:{s,w,x}};
},
E04:(R,d)=>{
  const a=vek(R,d===1?-3:0,d===1?4:2),b=vek(R,d===1?-3:0,d===1?4:2),l=a_+'\\cdot '+b_;if(paral(a,b))return null;
  if(d===0){const w=winkel(a,b);if(!w||w===90||!frei(nn(a))||!frei(nn(b)))return null;return {q:`Berechne den Winkel $\\alpha$ zwischen $${a_}$ und $${b_}$.\n$${a_}=${v(a)}$ und $${b_}=${v(b)}$`,sol:WINKEL(a_,b_,a,b),e:{w,a,b}}}
  if(d===1){const s=dot(a,b),c=s/Math.sqrt(nn(a)*nn(b)),w=Math.acos(c)*180/Math.PI;if(!s||winkel(a,b)||s>0&&R.int(0,1)||![...a,...b].some(x=>x<0)||Math.abs(w*100%1-.5)<.02)return null;
    return {q:`Berechne den Winkel $\\alpha$ zwischen $${a_}$ und $${b_}$. Runde auf zwei Stellen nach dem Komma.\n$${a_}=${v(a)}$ und $${b_}=${v(b)}$`,sol:[...SKP(l,a,b),...LEN(a_,a),...LEN(b_,b),S(cosF(a_,b_)),S('='+q(s,wu(nn(a))+'\\cdot '+wu(nn(b)))),'Stelle den Taschenrechner auf Grad (DEG) ein und benutze die Taste $\\cos^{-1}$:',S(`\\alpha\\approx ${w.toFixed(2).replace('.','{,}')}${G}`)],e:{w}}}
  const w=winkel(a,b),z=b.map(x=>lt(0,x)),s=dot(a,b);if(!w||w===90||!frei(nn(a))||!frei(nn(b))||quadrat(nn(b)))return null;
  return {q:`Welche Winkel sind zwischen $${a_}$ und $${b_}$ möglich? Unterscheide $t>0$, $t<0$ und $t=0$.\n$${a_}=${v(a)}$ und $${b_}=${v(z)}$`,
    sol:[S(`${l}=${s===1?'':s}t`),...LEN(a_,a),S(`${len(b_)}=\\sqrt{${nn(b)}t^2}=\\sqrt{${nn(b)}}\\cdot \\lvert t\\rvert`),S(`\\cos(\\alpha)=\\frac{${s===1?'':s}t}{${quadrat(nn(a))&&nn(a)===1?'':wu(nn(a))+'\\cdot '}\\sqrt{${nn(b)}}\\cdot \\lvert t\\rvert}`),'Für $t>0$ ist $\\lvert t\\rvert=t$, und $t$ lässt sich kürzen:',...kette('\\cos(\\alpha)',q(s,(nn(a)===1?'':wu(nn(a))+'\\cdot ')+wu(nn(b))),COS[w]),S(`\\alpha=${w}${G}`),'Für $t<0$ ist $\\lvert t\\rvert=-t$. Nach dem Kürzen bleibt ein Minus:',S(`\\cos(\\alpha)=${COS[180-w]}`),S(`\\alpha=${180-w}${G}`),`Für $t=0$ ist $${b_}$ der Nullvektor. Er hat keine Richtung, also gibt es keinen Winkel.`],e:{w,u:180-w,a,b}};
},
E05:(R,d)=>{
  const l=a_+'\\cdot '+b_;
  if(d===0){const a=vek(R,-4,5),b=vek(R,-4,5),s=dot(a,b);if([...a,...b].filter(x=>!x).length>2||Math.abs(s)>3||(s!==0&&R.int(0,2)>0))return null;return {q:`Stehen $${a_}$ und $${b_}$ senkrecht aufeinander?\n$${a_}=${v(a)}$ und $${b_}=${v(b)}$`,sol:[...SKP(l,a,b),s?`Nein, das Skalarprodukt ist nicht $0$. $${a_}$ und $${b_}$ stehen nicht senkrecht aufeinander.`:`Ja, das Skalarprodukt ist $0$. $${a_}$ und $${b_}$ stehen senkrecht aufeinander.`],e:{s,ja:!s}}}
  if(d===1){const j=R.int(0,2),[i,m]=[0,1,2].filter(k=>k!==j),p=R.int(5,12),r=R.int(1,4)*R.sign(),f=R.pick([0,0,-1,1]),a=[0,0,0],b=[0,0,0];a[i]=p;a[m]=r;b[i]=-r;b[m]=p+f;b[j]=R.int(1,6)*R.sign();const s=dot(a,b),O=['ersten','zweiten','dritten'][j];
    return {q:`In einer Zeichnung sehen $${a_}$ und $${b_}$ senkrecht aus. Prüfe das mit einer Rechnung. Ändert sich das Ergebnis, wenn man den ${O} Eintrag von $${b_}$ verändert?\n$${a_}=${v(a)}$ und $${b_}=${v(b)}$`,sol:[...SKP(l,a,b),s?'Das Skalarprodukt ist nicht $0$. Die Vektoren stehen nicht senkrecht aufeinander, es sieht nur fast so aus.':'Das Skalarprodukt ist $0$. Die Vektoren stehen senkrecht aufeinander.',`Der ${O.slice(0,-1)} Eintrag von $${b_}$ wird mit $0$ multipliziert. Er ändert das Ergebnis nicht.`],e:{s,ja:!s}}}
  const c=R.int(-4,4),w=vek(R,-3,3,voll),b=vek(R,-4,5),n=R.pick(NAMEN);if(dot(w,b)||!c||b.filter(Boolean).length<2||!w.includes(1))return null;const i=w.indexOf(1),Z=w.map(x=>lt(-c*x||0,x)),pr=w.map((x,k)=>x*b[k]||0);
  return {q:`Prüfe die Behauptung und bestimme den Wert von $t$, für den sie falsch ist.\nGegeben sind $${a_}=${v(Z)}$ und $${b_}=${v(b)}$. ${n} behauptet: „Es gilt immer $${l}=0$. Also schließen $${a_}$ und $${b_}$ für jedes $t$ einen Winkel von $90${G}$ ein.“`,
    sol:['Berechne die drei Produkte für das Skalarprodukt:',...Z.map((z,k)=>S(`(${z})\\cdot ${kz(b[k])}=${pr[k]?lt(-c*pr[k],pr[k]):0}`)),'Addiere die Ergebnisse:',S(l+'='+pr.map((p,k)=>p?lt(-c*p,p):'').filter(Boolean).map((x,k)=>k&&x[0]!=='-'?'+'+x:x).join('')),S('=0'),'Die Rechnung stimmt also für jedes $t$.',`Ein Winkel braucht aber zwei Richtungen. Wann ist $${a_}$ der Nullvektor? Zeile ${i+1}:`,...nullT(-c,1),`Für $t=${c}$ ist $${a_}=${NV}$. Dann gibt es keinen Winkel. Für alle anderen $t$ stimmt die Behauptung.`],e:{t:c,b}};
},
E06:(R,d)=>{
  const l=a_+'\\cdot '+b_;
  if(d===0){const a=vek(R,-4,5,voll),b=vek(R,-5,6),j=R.int(0,2),r=-b.reduce((s,x,i)=>i===j?s:s+a[i]*x,0),t=r/a[j],B=b.slice();if(t%1||Math.abs(t)>12||b.filter((x,i)=>i!==j&&!x).length)return null;B[j]='t';const c=-r,m=a[j];
    return {q:`Bestimme $t$ so, dass $${a_}$ und $${b_}$ senkrecht aufeinander stehen.\n$${a_}=${v(a)}$ und $${b_}=${v(B)}$`,sol:['Das Skalarprodukt muss $0$ sein:',S(a.map((x,i)=>(i?kz(x):x)+'\\cdot '+(i===j?'t':kz(b[i]))).join('+')+'=0'),'Fasse zusammen:',...nullT(c,m)],e:{t,a}}}
  if(d===1){const a=vek(R,-4,5,voll),x=R.pick([1,2,-1]),y=R.pick([1,2,-1,3]),m=a[2],c=a[0]*x+a[1]*y,z=-c/m;if(!c||z%1)return null;const b=[x,y,z];
    return {q:`Finde einen Vektor $${b_}$, der senkrecht zu $${a_}$ steht. Kein Eintrag soll $0$ sein. Prüfe dein Ergebnis.\n$${a_}=${v(a)}$`,sol:[`Es gibt viele Lösungen. Wähle zwei Einträge selbst, zum Beispiel oben $${x}$ und in der Mitte $${y}$. Der dritte Eintrag heißt $z$:`,S(`${a[0]}\\cdot ${kz(x)}+${kz(a[1])}\\cdot ${kz(y)}+${kz(a[2])}\\cdot z=0`),'Fasse zusammen:',S(`${zt(c)}${m<0?'-':'+'}${Math.abs(m)===1?'':Math.abs(m)}z=0${STR}${plus(-c)}`),...(m===1?[]:[S(`${m===-1?'-':m}z=${-c}${STR}{:}\\,${kz(m)}`)]),S('z='+z),'Ein passender Vektor ist:',S(b_+'='+v(b)),'Probe:',S(l+'='+prod(a,b)+'=0')],e:{x,y,z,a}}}
  const p=R.pick([-3,-2,-1,1,2,3]),r=R.pick([-3,-2,-1,1,2,3]),n=[p*r,-r,1],L=nn(n);if(!frei(L))return null;const um=R.int(0,1),A=[1,p,0],B=[0,1,r],u=um?B:A,w=um?A:B,g=(c,t)=>(c<0?'-':'+')+(Math.abs(c)===1?'':Math.abs(c))+t,g0=(c,t)=>(c===1?'':c===-1?'-':c)+t;
  return {q:`Bestimme alle Einheitsvektoren, die zu $${a_}$ und zu $${b_}$ senkrecht stehen. Ein Einheitsvektor hat die Länge $1$.\n$${a_}=${v(u)}$ und $${b_}=${v(w)}$`,
    sol:[`Beide Skalarprodukte mit $${ve('n')}=${v(['x','y','z'])}$ müssen $0$ sein.`,`Aus dem Produkt mit $${um?a_:b_}$:`,S(`y${g(r,'z')}=0${STR}${r>0?'-':'+'}${Math.abs(r)===1?'':Math.abs(r)}z`),S('y='+g0(-r,'z')),`Aus dem Produkt mit $${um?b_:a_}$:`,S(`x${g(p,'y')}=0${STR}${p>0?'-':'+'}${Math.abs(p)===1?'':Math.abs(p)}y`),S('x='+g0(-p,'y')),'Mit $z=1$ entsteht ein passender Vektor:',S(ve('n')+'='+v(n)),...LEN(ve('n'),n),'Jeder andere passende Vektor ist ein Vielfaches davon. Die Länge $1$ haben nur diese beiden:',S(`${ve('e')}_1=${q(1,wu(L))}\\cdot ${v(n)}`),S(`${ve('e')}_2=-${q(1,wu(L))}\\cdot ${v(n)}`)],e:{n,L}};
},
/* ---- Dreiecke und Vierecke ---- */
F01:(R,d)=>{
  if(d===0){const A=vek(R,0,4),u=vek(R,-4,4),w=vek(R,-4,4),gs=nn(u)===nn(w),re=!dot(u,w),f=R.int(0,3);if(paral(u,w)||nn(u)>50||nn(w)>50||!frei(nn(u))||!frei(nn(w))||[gs&&re,gs&&!re,!gs&&re,!gs&&!re][f]===false||Math.abs(dot(u,w))>9)return null;const B=add(A,u),C=add(A,w);
    return {q:`Sind die Seiten $AB$ und $AC$ gleich lang? Hat das Dreieck $ABC$ bei $A$ einen rechten Winkel?\n${P('A',A)}, ${P('B',B)} und ${P('C',C)}`,sol:[...AB_('AB',A,B),...AB_('AC',A,C),...LEN(ar('AB'),u),...LEN(ar('AC'),w),gs?'Beide Seiten sind gleich lang. Das Dreieck ist gleichschenklig.':'Die Seiten sind nicht gleich lang.',...SKP(ar('AB')+'\\cdot '+ar('AC'),u,w),re?'Das Skalarprodukt ist $0$. Bei $A$ ist ein rechter Winkel.':'Das Skalarprodukt ist nicht $0$. Bei $A$ ist kein rechter Winkel.'],e:{gs,re,u,w}}}
  if(d===1){const A=vek(R,-3,4),u=vek(R,-4,4),w=vek(R,-4,4);if(paral(u,w)||!frei(nn(u))||!frei(nn(w))||!frei(nn(sub(w,u))))return null;const B=add(A,u),C=add(A,w),L=[['AB',nn(u)],['AC',nn(w)],['BC',nn(sub(w,u))]],g=L.map(x=>x[1]),paare=[[0,1],[0,2],[1,2]].filter(([i,j])=>g[i]===g[j]).length,z=L.slice().sort((a,b)=>b[1]-a[1]),D=z[1][1]+z[2][1]-z[0][1],ziel=R.int(0,2),welche=R.int(0,2);
    if((ziel===0?paare!==0:paare===0)||[D>0,D===0,D<0][welche]===false)return null;const se=paare===3?'gleichseitig':paare?'gleichschenklig':'ungleichseitig',wi=D>0?'spitzwinklig':D?'stumpfwinklig':'rechtwinklig';
    return {q:`Ordne das Dreieck $ABC$ nach seinen Seiten und nach seinen Winkeln ein.\n${P('A',A)}, ${P('B',B)} und ${P('C',C)}`,sol:[...AB_('AB',A,B),...AB_('AC',A,C),...AB_('BC',B,C),...LEN(ar('AB'),u),...LEN(ar('AC'),w),...LEN(ar('BC'),sub(w,u)),paare===3?'Alle drei Seiten sind gleich lang. Das Dreieck ist gleichseitig.':paare?'Zwei Seiten sind gleich lang. Das Dreieck ist gleichschenklig.':'Alle Seiten sind verschieden lang. Das Dreieck ist ungleichseitig.',paare===3?`Im gleichseitigen Dreieck sind alle Winkel $60${G}$ groß. Es ist also auch spitzwinklig.`:`Vergleiche das Quadrat der längsten Seite mit der Summe der beiden anderen Quadrate:`,...(paare===3?[]:[S(`${z[0][1]}${D>0?'<':D?'>':'='}${z[1][1]}+${z[2][1]}`),D>0?'Das Quadrat ist kleiner als die Summe. Das Dreieck ist spitzwinklig.':D?'Das Quadrat ist größer als die Summe. Das Dreieck ist stumpfwinklig.':'Beide Seiten sind gleich. Nach dem Satz des Pythagoras ist das Dreieck rechtwinklig.'])],e:{se,wi,u,w}}}
  const [b,h]=R.pick([[5,3],[5,4],[10,6],[10,8],[13,5],[13,12],[4,3],[3,2],[4,1],[6,5],[6,1],[2,1]]),o=misch(R,[0,1,2]),O=vek(R,-3,3),k=b*b-h*h;if(!frei(k))return null;
  const f=(x,y)=>{const p=[0,0,0];p[o[0]]=x;p[o[1]]=y;return p},ach=o[0],r=quadrat(k)?Math.sqrt(k):null,Q=r===null?'\\sqrt{'+k+'}':r,c0=O[ach];if(c0)return null;
  const A=O.slice(),B=add(O,f(b,0)),C=add(O,f(0,h));C[ach]='t';const ac=f(0,h),bc=f(0,h);ac[ach]='t';bc[ach]='t-'+b;
  const par=(x,l)=>`\\sqrt{${l}}`,W=STR+'\\sqrt{\\ }';
  return {q:`Für welche Werte von $t$ ist das Dreieck $ABC$ gleichschenklig? Untersuche alle Paare von Seiten.\n${P('A',A)}, ${P('B',B)} und ${P('C',C)}`,
    sol:[...[['AB',f(b,0)],['AC',ac],['BC',bc]].map(([n,k])=>`Seite $${n}$: $${ar(n)}=${v(k)}$`),'Zwei Längen sind gleich, wenn ihre Quadrate gleich sind:',...[['AB',b*b],['AC',`t^2+${h*h}`],['BC',`(t-${b})^2+${h*h}`]].map(([n,k])=>`Seite $${n}$: $${len(ar(n))}^2=${k}$`),
      'Seiten $AB$ und $AC$ gleich lang:',S(`t^2+${h*h}=${b*b}${STR}-${h*h}`),S(`t^2=${k}${W}`),S('t_1=-'+Q),S('t_2='+Q),
      'Seiten $AB$ und $BC$ gleich lang:',S(`(t-${b})^2+${h*h}=${b*b}${STR}-${h*h}`),S(`(t-${b})^2=${k}${W}`),S(`t-${b}=-${Q}${STR}+${b}`),S('t_3='+(r===null?b+'-'+Q:b-r)),S(`t-${b}=${Q}${STR}+${b}`),S('t_4='+(r===null?b+'+'+Q:b+r)),
      'Seiten $AC$ und $BC$ gleich lang:',S(`t^2+${h*h}=(t-${b})^2+${h*h}${STR}-${h*h}`),S(`t^2=(t-${b})^2`),S(`t^2=t^2-${2*b}t+${b*b}${STR}-t^2`),S(`0=-${2*b}t+${b*b}${STR}+${2*b}t`),S(`${2*b}t=${b*b}${STR}{:}\\,${2*b}`),S('t_5='+zt(b/2))],breit:12,e:{l:[[-Math.sqrt(k),r===null?`-√(${k})`:String(-r)],[Math.sqrt(k),r===null?`√(${k})`:String(r)],[b-Math.sqrt(k),r===null?`${b}-√(${k})`:String(b-r)],[b+Math.sqrt(k),r===null?`${b}+√(${k})`:String(b+r)],[b/2,b%2?b+'/2':String(b/2)]],o}};
},
F02:(R,d)=>{
  const u=vek(R,-3,3),w=vek(R,-3,3),W=winkel(u,w);if(!W||W===90||!frei(nn(u))||!frei(nn(w)))return null;
  const E=vek(R,d?-3:0,4),X=add(E,u),Y=add(E,w);
  if(d===0){if(W>90)return null;return {q:`Berechne den Innenwinkel des Dreiecks $ABC$ bei $A$.\n${P('A',E)}, ${P('B',X)} und ${P('C',Y)}`,sol:['Beide Pfeile beginnen bei $A$:',S(ar('AB')+'='+v(u)+',\\quad '+ar('AC')+'='+v(w)),...WINKEL(ar('AB'),ar('AC'),u,w)],e:{w:W,u,v:w}}}
  if(d===1)return {q:`Berechne den Winkel $\\angle ABC$.\n${P('A',X)}, ${P('B',E)} und ${P('C',Y)}`,sol:['Der Winkel liegt bei $B$. Beide Pfeile beginnen dort:',S(ar('BA')+'='+v(u)+',\\quad '+ar('BC')+'='+v(w)),...WINKEL(ar('BA'),ar('BC'),u,w)],e:{w:W,u,v:w}};
  const n=R.pick(NAMEN);
  return {q:`Finde den Fehler und berechne den richtigen Innenwinkel bei $B$.\n${P('A',X)}, ${P('B',E)} und ${P('C',Y)}. ${n} rechnet mit $${ar('AB')}$ und $${ar('BC')}$ und erhält $${180-W}${G}$.`,sol:[`$${ar('AB')}$ endet bei $B$. Für den Innenwinkel müssen beide Pfeile bei $B$ beginnen. Mit dem falschen Pfeil entsteht der Nebenwinkel.`,S(ar('BA')+'='+v(u)+',\\quad '+ar('BC')+'='+v(w)),...WINKEL(ar('BA'),ar('BC'),u,w)],e:{w:W,u,v:w}};
},
F03:(R,d)=>{
  if(d===0){const A=vek(R,0,4),u=R.pick(GLATT),w=R.pick(GLATT);if(dot(u,w))return null;const x=Math.sqrt(nn(u)),y=Math.sqrt(nn(w)),B=add(A,u),C=add(A,w);
    return {q:`Das Dreieck $ABC$ hat bei $A$ einen rechten Winkel. Berechne seine Fläche ohne Kreuzprodukt.\n${P('A',A)}, ${P('B',B)} und ${P('C',C)}`,sol:[...AB_('AB',A,B),...AB_('AC',A,C),...LEN(ar('AB'),u),...LEN(ar('AC'),w),'Wegen des rechten Winkels sind das Grundseite und Höhe:',...kette('F',`\\frac{1}{2}\\cdot ${x}\\cdot ${y}`,zt(x*y/2)),`Die Fläche beträgt $${zt(x*y/2)}$ Flächeneinheiten.`],e:{f:x*y/2,u,w}}}
  if(d===1){const u=vek(R,-3,4),w=vek(R,-3,4),s=dot(u,w),f=nn(u)*nn(w)-s*s,U=ve('u'),W=ve('v');if(!s||f<2||!frei(f)||nn(u)>30||nn(w)>30||quadrat(f)===false&&R.int(0,2)>0)return null;
    return {q:`Die Vektoren $${U}$ und $${W}$ sind zwei Nachbarseiten eines Parallelogramms. Berechne seine Fläche $F$ ohne Kreuzprodukt.\n$${U}=${v(u)}$ und $${W}=${v(w)}$`,sol:[...kette(len(U)+'^2',quadr(u),String(nn(u))),...kette(len(W)+'^2',quadr(w),String(nn(w))),...SKP(U+'\\cdot '+W,u,w),'Setze in die Formel ein:',S(`F^2=${len(U)}^2\\cdot ${len(W)}^2-(${U}\\cdot ${W})^2`),S(`=${nn(u)}\\cdot ${nn(w)}-${s<0?'('+s+')':s}^2`),S(`=${f}`),'Ziehe die Wurzel. Eine Fläche ist nie negativ:',S('F='+wu(f))],e:{f:Math.sqrt(f),n:f,u,w}}}
  const c=R.int(2,6),b=c+R.int(1,5),h=R.int(2,6),m=R.pick([.5,.2,.1]),o=misch(R,[0,1,2]),O=[0,0,0];O[o[2]]=R.int(0,3);const p=(x,y)=>{const k=O.slice();k[o[0]]+=x;k[o[1]]+=y;return k},E=[p(0,0),p(b,0),p(c,h),p(0,h)],F=c*h+(b-c)*h/2,was=R.pick(['Eine Glasscheibe','Ein Holzbrett','Eine Metallplatte','Ein Banner']),f=+(F*m*m).toFixed(4);
  return {q:`Wie groß ist die Fläche in Quadratmetern? Rechne ohne Kreuzprodukt.\n${was} hat die Ecken ${E.slice(0,3).map((k,i)=>P('ABC'[i],k)).join(', ')} und ${P('D',E[3])} in dieser Reihenfolge. Eine Einheit entspricht $${komma(m)}$ m.`,
    sol:[`Die Seiten $AB$ und $DC$ sind parallel, $AD$ steht senkrecht darauf. Zerlege in ein Rechteck mit den Seiten $${c}$ und $${h}$ und ein Dreieck.`,'Rechteck:',S(`${c}\\cdot ${h}=${c*h}`),`Dreieck mit der Grundseite $${b}-${c}=${b-c}$ und der Höhe $${h}$:`,S(`\\frac{1}{2}\\cdot ${b-c}\\cdot ${h}=${zt((b-c)*h/2)}`),'Zusammen sind das:',S(`${c*h}+${zt((b-c)*h/2)}=${zt(F)}`),`Ein Kästchen mit der Seitenlänge $1$ ist in Wirklichkeit $${komma(m)}$ m lang und breit:`,S(`${komma(m)}\\,\\text{m}\\cdot ${komma(m)}\\,\\text{m}=${komma(m*m)}\\,\\text{m}^2`),'Multipliziere mit der Anzahl der Kästchen:',S(`${komma(F)}\\cdot ${komma(m*m)}\\,\\text{m}^2=${komma(f)}\\,\\text{m}^2`),`Die Fläche beträgt $${komma(f)}$ m².`],e:{F,f}};
},
F04:(R,d)=>{
  const A=vek(R,d?-4:0,5),u=vek(R,-4,5),w=vek(R,-4,5),B=add(A,u),D=add(A,w),C=add(B,w);if(paral(u,w)||[...B,...C,...D].some(x=>Math.abs(x)>9)||d===0&&[...B,...C,...D].some(x=>x<0))return null;
  if(d===0)return {q:`Ergänze den Punkt $D$ so, dass $ABCD$ ein Parallelogramm ist.\n${P('A',A)}, ${P('B',B)} und ${P('C',C)}`,sol:[`Im Parallelogramm $ABCD$ gilt $${ar('AD')}=${ar('BC')}$.`,...AB_('BC',B,C),...reihe(ar('OD'),ar('OA')+'+'+ar('BC'),v(tPlus(A,w)),v(D)),P('D',D)],e:{k:D}};
  if(d===1)return {q:`Im Parallelogramm $ABCD$ fehlt der Punkt $B$. Berechne ihn.\n${P('A',A)}, ${P('C',C)} und ${P('D',D)}`,sol:[`Im Parallelogramm $ABCD$ gilt $${ar('AB')}=${ar('DC')}$.`,...AB_('DC',D,C),...reihe(ar('OB'),ar('OA')+'+'+ar('DC'),v(tPlus(A,u)),v(B)),P('B',B)],e:{k:B}};
  const K=[add(B,w),sub(B,w),sub(D,u)],ab=u,ac=w;if(K.some(k=>k.some(x=>Math.abs(x)>9)))return null;
  return {q:`$A$, $B$ und $C$ sind drei Ecken eines Parallelogramms. Die Reihenfolge ist nicht bekannt. Bestimme alle Punkte, die die vierte Ecke sein können.\n${P('A',A)}, ${P('B',B)} und ${P('C',D)}`,
    sol:[S(ar('AB')+'='+v(ab)+',\\quad '+ar('AC')+'='+v(ac)),'Die vierte Ecke liegt gegenüber von $A$, von $B$ oder von $C$.','Gegenüber von $A$:',...reihe(ar('OD')+'_1',ar('OB')+'+'+ar('AC'),v(K[0])),'Gegenüber von $B$:',...reihe(ar('OD')+'_2',ar('OC')+'-'+ar('AB'),v(K[2])),'Gegenüber von $C$:',...reihe(ar('OD')+'_3',ar('OB')+'-'+ar('AC'),v(K[1])),`Es gibt genau drei Möglichkeiten: ${P('D_1',K[0])}, ${P('D_2',K[2])} und ${P('D_3',K[1])}`],e:{l:[K[0],K[2],K[1]]}};
},
F05:(R,d)=>{
  const ART=(u,w)=>{const g=nn(u)===nn(w),s=!dot(u,w);return g&&s?'Quadrat':s?'Rechteck':g?'Raute':'Parallelogramm'},SATZ={Quadrat:'Gleich lange Nachbarseiten und ein rechter Winkel: Es ist ein Quadrat.',Rechteck:'Ein rechter Winkel, aber verschieden lange Nachbarseiten: Es ist ein Rechteck.',Raute:'Gleich lange Nachbarseiten, aber kein rechter Winkel: Es ist eine Raute.',Parallelogramm:'Kein rechter Winkel und verschieden lange Nachbarseiten: Es ist nur ein Parallelogramm.'};
  if(d<2){const u=vek(R,-4,4),w=vek(R,-4,4),z=R.pick(['Quadrat','Rechteck','Raute','Parallelogramm']);if(paral(u,w)||nn(u)>45||nn(w)>45||!frei(nn(u))||!frei(nn(w))||ART(u,w)!==z)return null;const r=[...LEN(ar('AB'),u),...LEN(ar('AD'),w),...SKP(ar('AB')+'\\cdot '+ar('AD'),u,w),SATZ[z]];
    if(!d)return {q:`$ABCD$ ist ein Parallelogramm. Ist es ein Rechteck, eine Raute, ein Quadrat oder nichts davon?\n$${ar('AB')}=${v(u)}$ und $${ar('AD')}=${v(w)}$`,sol:r,e:{w:z,u,v:w}};
    const A=vek(R,-3,4),B=add(A,u),D=add(A,w),C=add(B,w);if([...B,...C,...D].some(x=>Math.abs(x)>9))return null;
    return {q:`Welches besondere Viereck ist $ABCD$? Begründe mit einer Rechnung.\n${P('A',A)}, ${P('B',B)}, ${P('C',C)} und ${P('D',D)}`,sol:[...AB_('AB',A,B),...AB_('DC',D,C),'Gegenüberliegende Seiten sind gleich lang und parallel: Es ist mindestens ein Parallelogramm.',...AB_('AD',A,D),...r],e:{w:z,u,v:w}}}
  const b=R.int(2,7),h=R.int(1,5),l=R.int(0,4),o=misch(R,[0,1,2]),k=b*b-h*h-l*l,f=(x,y,z)=>{const p=[0,0,0];p[o[0]]=x;p[o[1]]=y;p[o[2]]=z;return p},Q=k>0?wu(k):0;if(k<0||k&&!frei(k))return null;
  const A=[0,0,0],B=f(b,0,0),C=f(0,h,l),D=f(0,h,l);C[o[0]]=lt(b,1);D[o[0]]='t';const W=STR+'\\sqrt{\\ }',z=h*h+l*l;
  return {q:`Für welche Werte von $t$ ist das Parallelogramm $ABCD$ ein Rechteck, eine Raute oder ein Quadrat?\n${P('A',A)}, ${P('B',B)}, ${P('C',C)} und ${P('D',D)}`,
    sol:[S(ar('AB')+'='+v(B)+',\\quad '+ar('AD')+'='+v(D)),'Rechter Winkel: Das Skalarprodukt muss $0$ sein.',S(`${b}\\cdot t=0${STR}{:}\\,${b}`),S('t=0'),'Gleich lange Nachbarseiten: Die Quadrate der Längen müssen gleich sein.',S(`t^2+${z}=${b*b}${STR}-${z}`),S(`t^2=${k}${W}`),...(k?[S('t_1=-'+Q),S('t_2='+Q),'Für $t=0$ ist $ABCD$ ein Rechteck.',`Für $t=-${Q}$ und für $t=${Q}$ ist $ABCD$ eine Raute.`,'Beides zugleich kommt nicht vor. Ein Quadrat ist nicht möglich.']:[S('t=0'),'Beide Bedingungen gelten nur für $t=0$. Dann ist $ABCD$ ein Quadrat.','Für alle anderen $t$ ist es weder ein Rechteck noch eine Raute.'])],e:{k,b}};
},
/* ---- Kreuzprodukt ---- */
G01:(R,d)=>{
  const l=a_+'\\times '+b_;
  if(d===0){const [i,j]=misch(R,[0,1,2]),a=[0,0,0],b=[0,0,0];a[i]=R.int(1,6);b[j]=R.int(1,6);return {q:`Berechne $${l}$.\n$${a_}=${v(a)}$ und $${b_}=${v(b)}$`,sol:KREUZ(l,a,b),e:{v:cross(a,b)}}}
  const a=vek(R,-4,5),b=vek(R,-4,5),c=cross(a,b);if(nullv(c)||c.some(x=>!x)||[...a,...b].filter(x=>!x).length>1||d===1&&![...a,...b].some(x=>x<0)||c.some(x=>Math.abs(x)>30))return null;
  const PR=(x,y)=>kette('('+l+')\\cdot '+x,prod(c,y),'0');
  if(d===1)return {q:`Berechne $${l}$. Prüfe mit dem Skalarprodukt, dass das Ergebnis senkrecht zu beiden Vektoren steht.\n$${a_}=${v(a)}$ und $${b_}=${v(b)}$`,sol:[...KREUZ(l,a,b),'Probe:',...PR(a_,a),...PR(b_,b),`Beide Skalarprodukte sind $0$. Der Vektor steht senkrecht zu $${a_}$ und $${b_}$.`],e:{v:c}};
  const k=R.pick([-1,-1,2,-2]),f=mal(k,c),n=R.pick(NAMEN);if(f.some(x=>Math.abs(x)>30)||c.some(x=>Math.abs(x)>15))return null;
  return {q:`Prüfe, ob das Ergebnis stimmt, und begründe.\n${n} behauptet: „$${ve('c')}=${v(f)}$ ist $${l}$, denn $${ve('c')}$ steht senkrecht zu beiden Vektoren.“ Dabei ist $${a_}=${v(a)}$ und $${b_}=${v(b)}$.`,
    sol:['Rechne das Kreuzprodukt selbst aus:',...KREUZ(l,a,b),`Vergleiche: $${ve('c')}=${k===-1?'-':k+'\\cdot '}(${l})$`,k===-1?'Das ist nur der Gegenvektor. Er entsteht, wenn man die Reihenfolge vertauscht.':k>0?'Der Vektor hat die richtige Richtung, ist aber doppelt so lang.':'Der Vektor zeigt in die Gegenrichtung und ist doppelt so lang.','Alle Vielfachen des Kreuzprodukts stehen senkrecht zu beiden Vektoren. Die Probe allein beweist deshalb nicht, dass das Ergebnis stimmt.'],e:{v:c}};
},
G02:(R,d)=>{
  const l=a_+'\\times '+b_;
  if(d===0){const a=vek(R,-3,5),b=vek(R,-3,5),c=cross(a,b);if(nullv(c)||!quadrat(nn(c))||[...a,...b].filter(x=>!x).length>3||nn(c)>900)return null;const f=Math.sqrt(nn(c));
    return {q:`Die Vektoren $${a_}$ und $${b_}$ sind zwei Nachbarseiten eines Parallelogramms. Berechne seine Fläche mit dem Kreuzprodukt.\n$${a_}=${v(a)}$ und $${b_}=${v(b)}$`,sol:[...KREUZ(l,a,b),'Die Fläche ist die Länge dieses Vektors:',...reihe('F',len(l),'\\sqrt{'+quadr(c)+'}','\\sqrt{'+nn(c)+'}',String(f)),`Die Fläche beträgt $${f}$ Flächeneinheiten.`],e:{f,a,b}}}
  if(d===1){const A=vek(R,-3,4),a=vek(R,-4,4),b=vek(R,-4,4),c=cross(a,b),n=nn(c);if(nullv(c)||!frei(n)||n>400)return null;const B=add(A,a),C=add(A,b),L=ar('AB')+'\\times '+ar('AC');
    return {q:`Berechne die Fläche des Dreiecks $ABC$ mit dem Kreuzprodukt.\n${P('A',A)}, ${P('B',B)} und ${P('C',C)}`,sol:[...AB_('AB',A,B),...AB_('AC',A,C),...KREUZ(L,a,b),...LEN(L,c),'Das Dreieck ist halb so groß wie das Parallelogramm:',...reihe('F','\\frac{1}{2}\\cdot '+wu(n),...(quadrat(n)?[zt(Math.sqrt(n)/2)]:[q(wu(n),2)]))],e:{n,a,b}}}
  const o=misch(R,[0,1,2]),p=R.int(1,4),r=R.int(1,6),f=R.int(r+1,8),s=R.int(-3,3),k=f*f-r*r;if(!frei(k))return null;
  const a=[0,0,0],b0=[0,0,0],b1=[0,0,0];a[o[0]]=p;b0[o[0]]=s;b0[o[2]]=r;b1[o[1]]=1;const c0=cross(a,b0),c1=cross(a,b1),T=c0.map((x,i)=>lt(x,c1[i])),q2=p*p,bt=b0.map((x,i)=>lt(x,b1[i])),F=p*f,W=STR+'\\sqrt{\\ }',Q=wu(k);
  const rest=q2*r*r;
  return {q:`Die Vektoren $${a_}$ und $${b_}$ sind zwei Nachbarseiten eines Parallelogramms. Bestimme mit dem Kreuzprodukt alle Werte von $t$, für die seine Fläche $${F}$ Flächeneinheiten groß ist.\n$${a_}=${v(a)}$ und $${b_}=${v(bt)}$`,
    sol:[...reihe(l,v(kreuzT(a,b0,o[1])),v(T)),'Berechne das Quadrat der Länge:',...kette(len(l)+'^2',T.map(x=>/^-|.t|t./.test(x)?'('+x+')^2':x+'^2').join('+'),`${q2===1?'':q2}t^2+${rest}`),`Die Fläche soll $${F}$ sein. Setze deshalb gleich $${F}^2=${F*F}$:`,S(`${q2===1?'':q2}t^2+${rest}=${F*F}${STR}-${rest}`),...(q2===1?[]:[S(`${q2}t^2=${F*F-rest}${STR}{:}\\,${q2}`)]),S(`t^2=${k}${W}`),S('t_1=-'+Q),S('t_2='+Q)],e:{k,F,o}};
},
G03:(R,d)=>{
  const l=a_+'\\times '+b_,m=b_+'\\times '+a_;
  if(d===0){const c=vek(R,-9,9);return {q:`Gib $${m}$ an. Vergleiche Länge und Richtung mit $${l}$.\n$${l}=${v(c)}$`,sol:['Vertauscht man die beiden Vektoren, drehen sich alle Vorzeichen um:',...reihe(m,'-('+l+')',v(mal(-1,c))),'Der Vektor ist genauso lang, zeigt aber in die entgegengesetzte Richtung.'],e:{v:mal(-1,c)}}}
  if(d===1){const a=vek(R,-4,4,a=>a.filter(Boolean).length>1),k=R.pick([-3,-2,-1,2,3]),b=mal(k,a),n=R.pick(NAMEN);return {q:`Stimmt die Behauptung? Begründe.\nFür $${a_}=${v(a)}$ und $${b_}=${v(b)}$ gilt $${l}=${NV}$. ${n} behauptet: „Also stehen $${a_}$ und $${b_}$ senkrecht aufeinander.“`,sol:['Ob zwei Vektoren senkrecht stehen, zeigt das Skalarprodukt:',...SKP(a_+'\\cdot '+b_,a,b),'Es ist nicht $0$. Die Behauptung ist falsch.','Das Kreuzprodukt ist der Nullvektor, weil die Vektoren kollinear sind:',S(b_+'='+(k===-1?'-':k+'\\cdot ')+a_)],e:{s:dot(a,b),k}}}
  const a=vek(R,-3,3,voll),k=R.pick([0,-3,-2,2,3]),j=R.int(0,2),b0=mal(k,a),t=b0[j],b1=[0,0,0];b0[j]=0;b1[j]=1;
  const i=[(j+1)%3,(j+2)%3],[c0,c1]=[cross(a,b0),cross(a,b1)],T=c0.map((x,n)=>lt(x,c1[n])),z=i.find(n=>Math.abs(c1[n])>=1);
  return {q:`Für welchen Wert von $t$ ist $${l}=${NV}$? Was bedeutet das für die beiden Vektoren?\n$${a_}=${v(a)}$ und $${b_}=${v(b0.map((x,n)=>n===j?'t':x))}$`,
    sol:[...reihe(l,v(kreuzT(a,b0,j)),v(T)),`Jeder Eintrag muss $0$ sein. Zeile ${z+1}:`,...nullT(c0[z],c1[z]),`Mit $t=${t}$ sind auch die anderen Einträge $0$.`,k?`Dann gilt $${b_}=${k}\\cdot ${a_}$. Die Vektoren sind linear abhängig.`:`Dann ist $${b_}$ der Nullvektor. Er ist zu jedem Vektor linear abhängig.`,`Für alle anderen $t$ ist $${l}\\ne ${NV}$. Dann sind die Vektoren linear unabhängig.`],e:{t,k,a}};
}
};
const MITTR={E04:[1]};
const mitTr=(typ,d)=>!!MITTR[typ]&&MITTR[typ].includes(d);
const gleich=t=>t.typ+JSON.stringify(t.e);
return {types,blocks,AB,mitTr,breite:br,...MTR.blatt({types,BAU,grund:['T1','T3','T11','T13'],gleich,AB,passt})};
})();
if(typeof module!=='undefined')module.exports=MT;
