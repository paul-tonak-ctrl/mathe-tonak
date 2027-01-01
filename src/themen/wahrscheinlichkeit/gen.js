/* #15 · Wahrscheinlichkeiten, Klasse 11/12. Kennungen wie im Katalog (A01 …), gebaut ist der Kern. Festlegungen: regeln/wahrscheinlichkeit.md
   Aufgabe: { typ, q (erste Zeile Auftrag oder ganzer Sachtext), sol (Zeilen), e (Ergebnisse für antworten.js), blatt (Bild zur Aufgabe), graph (Bild zur Lösung) }
   Bilder als Daten, gezeichnet von bilder.js: { art: 'tafel' | 'verteilung' | 'baum' | 'stab', … }. In Bildern steht „!A“ für A mit Strich darüber, [z, n] für einen Bruch.
   Neue Typen immer HINTEN an die Liste types anhängen: Ihre Stelle steckt in der Blattnummer. */
var MT=(function(){
'use strict';
const MTR=typeof MTP!=='undefined'?MTP:require('../../shared/polynom.js');
const blocks=['Gemischt','Ergebnisse und Ereignisse','Häufigkeiten und Modelle','Baumdiagramme','Vierfeldertafel','Zufallsgrößen','Erwartungswert und faire Spiele'];
const AB=20;
const types=[
  [1,'A01','Ergebnismenge angeben',['Kommt etwas doppelt vor, zählt es in einer Menge nur einmal.','Halte den ersten Teil fest und gehe alle Möglichkeiten für den zweiten durch.','Wann endet das Ziehen sofort, wann erst später?'],'In die Menge gehört nur, was du wirklich notierst. Welche von zwei gleichen Karten du ziehst, sieht man deiner Notiz nicht an.'],
  [1,'A02','Ereignis als Menge schreiben',['Gehe alle Zahlen einzeln durch und prüfe die Bedingung.','Lege die erste Zahl fest. Welche zweite Zahl passt dann dazu?','Es kann auch sein, dass gar kein Paar passt.'],'„Mindestens 7“ schließt die 7 ein, „größer als 7“ nicht. $(1|3)$ und $(3|1)$ sind zwei verschiedene Paare.'],
  [1,'A03','Ereignisse mit Zeichen schreiben',['Müssen beide Aussagen gelten oder reicht eine davon?','Übersetze zuerst jedes „nicht“ in einen Strich über dem Buchstaben.','Welche der vier Fälle gehören dazu: nur $A$, nur $B$, beide, keines?'],'In der Mathematik schließt „oder“ den Fall ein, dass beides eintritt.'],
  [1,'A04','Zeichen in Worte übersetzen',['Das Zeichen $\\cap$ heißt „und“, $\\cup$ heißt „oder“, der Strich heißt „nicht“.','Lies zuerst, was unter dem Strich steht. Das wird als Ganzes verneint.','Überlege, welcher einzelne Fall ausgeschlossen ist.'],'$\\overline{A\\cap B}$ und $\\overline{A}\\cap\\overline{B}$ bedeuten nicht dasselbe.'],
  [1,'A06','Gegenereignis formulieren',['Schreibe alle möglichen Anzahlen auf und streiche die, die zum Ereignis gehören.','Was bleibt links und was bleibt rechts übrig?','Ein „und“ ist schon verletzt, wenn einer der beiden Teile nicht stimmt.'],'Das Gegenteil von „mindestens zwei“ ist nicht „höchstens zwei“. Die Zwei darf nur auf einer Seite stehen.'],
  [2,'B01','Relative Häufigkeit berechnen',['Wie oft kam es vor, und wie viele Versuche waren es insgesamt?','Beide Versuchsreihen zusammen sind wie eine einzige lange Reihe.','Rechne zuerst aus, wie viele Treffer es am Ende jedes Abschnitts waren.'],'Die beiden Anteile darfst du nicht einfach mitteln, wenn die Reihen verschieden lang sind.'],
  [2,'B02','Wahrscheinlichkeit aus Daten schätzen',['Ein Anteil aus vielen Versuchen ist ein guter Schätzwert.','Welche Daten passen zu der Situation, um die es jetzt geht?','Hatten alle die gleiche Wahrscheinlichkeit, in die Stichprobe zu kommen?'],'Ein Schätzwert ist nicht die exakte Wahrscheinlichkeit. Neue Versuche liefern meist einen etwas anderen Anteil.'],
  [2,'B06','Gleich wahrscheinlich oder nicht?',['Wie viele gleich große Teile gehören zu jedem Ergebnis?','Nicht die Zahlen sind gleich wahrscheinlich, sondern die Seiten, Felder oder Karten.','Schreibe alle Paare auf, die zu den beiden Summen gehören.'],'Drei mögliche Ergebnisse haben nicht automatisch jeweils die Wahrscheinlichkeit $\\frac{1}{3}$.'],
  [2,'B07','Mit der Laplace-Regel rechnen',['Zähle, welche Zahlen zum Ereignis gehören.','Wie viele Paare gibt es insgesamt?','Oft hilft Symmetrie: Zu jedem Paar $(a|b)$ gehört das vertauschte Paar $(b|a)$.'],'Zählst du oben Paare, müssen auch unten alle Paare stehen und nicht nur die Zahlen eines Rads.'],
  [2,'B08','Wahrscheinlichkeiten auf Gültigkeit prüfen',['Eine Liste kann aus zwei verschiedenen Gründen falsch sein.','Was muss herauskommen, wenn du alle Wahrscheinlichkeiten addierst?','Stelle für jeden Term mit $t$ eine eigene Ungleichung auf.'],'Auch bei der Summe $1$ kann die Liste falsch sein, zum Beispiel wegen einer negativen Zahl.'],
  [3,'C01','Baumdiagramm zeichnen',['Was ändert sich nach dem ersten Zug im Beutel?','Zähle nach jedem Zug neu, was noch da ist.','An manchen Stellen hört der Baum früher auf.'],'Die Wahrscheinlichkeiten an den Ästen, die von einem Punkt ausgehen, ergeben zusammen immer $1$.'],
  [3,'C03','Wahrscheinlichkeit eines Pfads',['Folge dem Pfad vom Start bis zum Ende.','Die gezogene Kugel kommt zurück. Was heißt das für den zweiten Zug?','Nach jedem Zug fehlt eine Kugel, und zwar eine ganz bestimmte.'],'Plus und Mal werden leicht verwechselt. Addiert wird erst, wenn mehrere Pfade zum Ereignis gehören.'],
  [3,'C04','Mehrere Pfade zusammenfassen',['Markiere alle Enden, die zum Ereignis passen.','In welcher Reihenfolge können die Farben kommen?','Notiere die passenden Pfade mit Buchstaben, bevor du rechnest.'],'Eine Reihenfolge wird leicht vergessen: Rot und dann Blau ist ein anderer Pfad als Blau und dann Rot.'],
  [3,'C05','Mit dem Gegenereignis rechnen',['Ereignis und Gegenereignis ergeben zusammen $1$.','Wie heißt das Gegenteil von „mindestens eine“?','Was müsste passieren, damit das Ereignis nicht eintritt?'],'Am Ende fehlt oft ein Schritt: Die Wahrscheinlichkeit des Gegenereignisses ist noch nicht die gesuchte.'],
  [3,'C06','Mit und ohne Zurücklegen vergleichen',['Nur beim zweiten Zug unterscheiden sich die beiden Fälle.','Fehlt beim zweiten Zug eine Kugel der gesuchten Farbe oder eine andere?','Der erste Faktor ist in beiden Fällen gleich. Vergleiche nur die zweiten.'],'Ohne Zurücklegen ändert sich immer die Gesamtzahl. Ob sich auch der Zähler ändert, hängt von der gezogenen Farbe ab.'],
  [4,'D01','Vierfeldertafel ausfüllen',['Am Rand steht jeweils die Summe der Zeile oder der Spalte.','Trage zuerst ein, was im Text steht. Welche Zeile hat dann nur noch eine Lücke?','Rechne die Prozente zuerst in Anzahlen um.'],'Die Zahl für „ein Merkmal“ enthält auch alle, die beide Merkmale haben. Sie gehört an den Rand.'],
  [4,'D02','„Und“ in der Vierfeldertafel ablesen',['Wo treffen sich die passende Zeile und die passende Spalte?','Welches Merkmal ist vorhanden, welches fehlt?','Lies zuerst die Beschriftung, die Reihenfolge ist hier anders als gewohnt.'],'Geteilt wird durch die Gesamtzahl unten rechts, nicht durch die Summe der Zeile.'],
  [4,'D03','„Oder“ in der Vierfeldertafel ablesen',['Nur ein einziges Feld gehört nicht dazu.','Übersetze zuerst: Welches Feld ist ausgeschlossen?','Vergleiche den Zähler des Vorschlags mit den Zahlen in der Tafel.'],'Addierst du zwei Randzahlen, hast du das gemeinsame Feld doppelt gezählt.'],
  [4,'D04','Additionssatz anwenden',['Können beide Ereignisse gleichzeitig eintreten?','Was wird doppelt gezählt, wenn du $P(A)$ und $P(B)$ addierst?','Liegt $A$ ganz in $B$: Wie groß ist dann die Überschneidung?'],'Eine Wahrscheinlichkeit über $1$ zeigt dir, dass du die Überschneidung nicht abgezogen hast.'],
  [4,'D05','Überschneidung berechnen',['Stelle den Additionssatz nach dem gesuchten Teil um.','Wie viele haben mindestens eines der beiden?','In $P(A)+P(B)$ steckt „genau eines“ einmal und „beides“ zweimal.'],'„Genau eines“ ist nicht dasselbe wie „mindestens eines“.'],
  [5,'E01','Zufallsgröße angeben',['Zu jedem Ergebnis gehört genau eine Zahl.','Rechne den Wert für jedes Ergebnis einzeln aus.','Kann dasselbe Ergebnis zu zwei verschiedenen Zahlen führen?'],'Die Werte von $X$ sind nicht die Wahrscheinlichkeiten, sondern die zugeordneten Zahlen.'],
  [5,'E02','Wahrscheinlichkeitsverteilung aufstellen',['Wie oft kommt jeder Wert vor?','Mehrere Felder können zum selben Wert führen.','Zähle für jeden Wert die passenden Paare.'],'Zur Kontrolle: Alle Wahrscheinlichkeiten in der Tabelle ergeben zusammen $1$.'],
  [5,'E03','Wahrscheinlichkeiten aus einer Verteilung',['Suche die passende Spalte in der Tabelle.','Prüfe bei jeder Grenze, ob sie dazugehört.','$P(X\\leq 5)$ enthält alle Werte bis $5$. Was davon ist zu viel?'],'Bei $<$ gehört die Grenze nicht dazu, bei $\\leq$ schon.'],
  [5,'E04','Verteilung zeichnen',['Die Höhe eines Stabs ist die Wahrscheinlichkeit.','Zwischen den Werten können Lücken sein.','Berechne zuerst die einzelnen Wahrscheinlichkeiten.'],'Verbinde die Stäbe nicht miteinander. Zwischen den Werten gibt es nichts.'],
  [6,'F01','Erwartungswert berechnen',['Jeder Wert zählt so stark, wie er wahrscheinlich ist.','Achte auf das Minus: Ein negativer Wert verkleinert die Summe.','„Höchstens“ enthält schon die kleineren Werte. Ziehe sie zuerst ab.'],'Der Erwartungswert ist nicht einfach der Mittelwert der Werte. Das gilt nur, wenn alle gleich wahrscheinlich sind.'],
  [6,'F02','Erwartungswert erklären',['Denke an sehr viele Spiele und den Durchschnitt daraus.','Der häufigste Wert ist der mit der größten Wahrscheinlichkeit.','Ein einziges Gegenbeispiel reicht, um eine Behauptung zu widerlegen.'],'Der Erwartungswert muss selbst gar nicht vorkommen können.'],
  [6,'F03','Gewinn nach Abzug des Einsatzes',['Den Einsatz zahlst du immer, auch wenn du nichts gewinnst.','Bekommst du den Einsatz zurück, zählt auch er zur Auszahlung.','Die Gebühr fällt nur an, wenn du etwas ausgezahlt bekommst.'],'Eine Auszahlung von $0$ Euro bedeutet nicht, dass der Gewinn $0$ Euro ist.'],
  [6,'F04','Ist das Spiel fair?',['Vergleiche, was du im Mittel bekommst, mit dem, was du bezahlst.','Rechne auch die Lose ohne Gewinn mit.','Häufig zu gewinnen reicht nicht. Wie viel verlierst du im anderen Fall?'],'Fair heißt nicht, dass du genauso oft gewinnst wie verlierst.'],
  [6,'F05','Fairen Einsatz berechnen',['Was bekommst du im Mittel pro Spiel ausgezahlt?','Zähle zuerst, wie viele Felder gar nichts auszahlen.','Rechne in Cent. Kommt eine ganze Zahl heraus?'],'Der faire Einsatz ist nicht die Hälfte des Hauptgewinns.']
].map(([block,id,name,tip,trap],i)=>({block,id,name,tip,trap,choice:AB+i,kern:true}));

const {S,STR,komma,zt,passt,kette,kl,und}=MTR.hilfen(60);
/* ---- Brüche als [Zähler, Nenner] ---- */
const ggt=(a,b)=>b?ggt(b,a%b):Math.abs(a);
const q=(z,n)=>'\\frac{'+z+'}{'+n+'}', kurz=(z,n)=>{const g=ggt(z,n)||1;return n/g===1?String(z/g):q(z/g,n/g)};
const mal=l=>l.map(b=>q(...b)).join('\\cdot '), zaehler=l=>l.reduce((s,b)=>s*b[0],1), nenner=l=>l.reduce((s,b)=>s*b[1],1);
const bruch=(links,z,n,...vor)=>kette(links,...vor,q(z,n),kurz(z,n));
const pfad=(links,l)=>bruch(links,zaehler(l),nenner(l),mal(l));
const sum=l=>l.reduce((a,b)=>a+b,0), rund=v=>+v.toFixed(6), fakt=n=>Array.from({length:n},(_,i)=>i+1);
const menge=l=>l.length?'\\{'+l.join(';')+'\\}':'\\varnothing', paar=(a,b)=>'('+a+'|'+b+')';
const OM='\\Omega=', NA='\\overline{A}', NB='\\overline{B}', GR='Ereignis und Gegenereignis ergeben zusammen $1$.';
const gross=s=>s[0].toUpperCase()+s.slice(1), stueck=(n,eins,viele)=>n===1?'1 '+eins:n+' '+viele;
const euro=v=>Number.isInteger(v)?String(v):v.toFixed(2).replace('.','{,}'), anzahl=(n,w)=>n===1?'ein'+w[0]:String(n);

/* ---- Situationen ---- */
/* zwei Merkmale: Wer, A, B, nicht A, nicht B */
const KON=[
  ['Die Person','fährt gern Rad','schwimmt gern','fährt nicht gern Rad','schwimmt nicht gern'],
  ['Der Bus','kommt pünktlich','hat freie Plätze','kommt zu spät','hat keine freien Plätze'],
  ['Das Paket','ist beschädigt','ist schwer','ist unbeschädigt','ist leicht'],
  ['Die Pflanze','blüht','braucht Wasser','blüht nicht','braucht kein Wasser'],
  ['Das Handy','ist gebraucht','hat einen Kratzer','ist neu','hat keinen Kratzer'],
  ['Das Kind','hat ein Haustier','spielt ein Instrument','hat kein Haustier','spielt kein Instrument'],
  ['Die Wohnung','hat einen Balkon','hat einen Keller','hat keinen Balkon','hat keinen Keller'],
  ['Das Gericht','ist scharf','enthält Nüsse','ist nicht scharf','enthält keine Nüsse'],
  ['Das Brettspiel','dauert länger als eine Stunde','braucht Würfel','dauert höchstens eine Stunde','braucht keine Würfel'],
  ['Die Lampe','leuchtet','ist warm','leuchtet nicht','ist nicht warm']];
const kontext=([w,a,b])=>'$A$ bedeutet „'+w+' '+a+'“ und $B$ bedeutet „'+w+' '+b+'“.';
const AUCH=' Auch beides ist möglich.';
/* Ereignis: [TeX, Text, Erklärung] */
const EREIG={
  und:k=>['A\\cap B',`${k[0]} ${k[1]} und ${k[2]}.`,'Beides muss zugleich gelten.'],
  oder:k=>['A\\cup B',`${k[0]} ${k[1]} oder ${k[2]}.`+AUCH,'Es reicht, wenn eines von beiden gilt.'],
  nichtA:k=>[NA,`${k[0]} ${k[3]}.`,'Das ist das Gegenteil von $A$.'],
  nichtB:k=>[NB,`${k[0]} ${k[4]}.`,'Das ist das Gegenteil von $B$.'],
  nurA:k=>['A\\cap '+NB,`${k[0]} ${k[1]} und ${k[4]}.`,'$A$ tritt ein, $B$ tritt nicht ein. Beides gilt zugleich.'],
  nurB:k=>[NA+'\\cap B',`${k[0]} ${k[3]} und ${k[2]}.`,'$A$ tritt nicht ein, $B$ tritt ein. Beides gilt zugleich.'],
  keines:k=>[NA+'\\cap '+NB,`${k[0]} ${k[3]} und ${k[4]}.`,'Keine der beiden Aussagen gilt.'],
  nichtbeide:k=>['\\overline{A\\cap B}',`${k[0]} ${k[3]} oder ${k[4]}.`+AUCH,'Ausgeschlossen ist nur der Fall, dass $A$ und $B$ zugleich eintreten.'],
  genau:k=>['(A\\cap '+NB+')\\cup ('+NA+'\\cap B)','Genau eine der beiden Aussagen trifft zu.','Zwei Fälle passen: nur $A$ oder nur $B$.'],
  nichtAoderB:k=>[NA+'\\cup B',`${k[0]} ${k[3]} oder ${k[2]}.`+AUCH,'Es reicht, wenn $A$ nicht eintritt oder wenn $B$ eintritt.']
};
/* Merkmale einer einzelnen Zahl */
const EIG=(R,n,i)=>{const k=R.int(2,n-2);return [
  ['größer als '+k,x=>x>k,`„Größer als ${k}“ heißt: Die ${k} gehört nicht dazu.`],
  ['gerade',x=>x%2===0,'Gerade Zahlen sind durch $2$ teilbar.'],
  ['mindestens '+k,x=>x>=k,`„Mindestens ${k}“ heißt: Die ${k} gehört dazu.`],
  ['durch 3 teilbar',x=>x%3===0,'Zähle in Dreierschritten.'],
  ['kleiner als '+k,x=>x<k,`„Kleiner als ${k}“ heißt: Die ${k} gehört nicht dazu.`],
  ['ungerade',x=>x%2===1,'Ungerade Zahlen sind nicht durch $2$ teilbar.'],
  ['höchstens '+k,x=>x<=k,`„Höchstens ${k}“ heißt: Die ${k} gehört dazu.`]][i%7]};
const PAARE=n=>fakt(n).flatMap(a=>fakt(n).map(b=>[a,b]));
const RAEDER=n=>`Zwei Glücksräder mit je ${n} gleich großen Feldern und den Zahlen 1 bis ${n} werden gedreht, zuerst das rote, dann das blaue.`;

/* Kugeln: Farbe als [Adjektiv, Buchstabe, Name] */
const FARBEN=[['rote','R','Rot'],['blaue','B','Blau'],['grüne','G','Grün'],['weiße','W','Weiß'],['schwarze','S','Schwarz']];
const DING=[['Kugel','In einer Urne liegen'],['Murmel','In einem Beutel liegen'],['Perle','In einer Dose liegen'],['Karte','In einem Stapel liegen']];
const liste=(D,l)=>D[1]+' '+(l.some(([n])=>n===1)?und(l.map(([n,f])=>n+' '+f[0]+' '+D[0]+(n===1?'':'n'))):und(l.map(([n,f])=>n+' '+f[0]))+' '+D[0]+'n')+'.';
const ZWEI=' Du ziehst zweimal, ohne hinzusehen.', MIT=' Nach dem ersten Zug legst du zurück und mischst.', OHNE=' Was du gezogen hast, legst du nicht zurück.';
/* Baum zweistufig: Anzahlen a und b, mit oder ohne Zurücklegen */
const baum2=(F,G,a,b,ohne)=>{const n=a+b,m=n-(ohne?1:0),t=(f,z,N,k)=>({t:f[1],p:[z,N],k});return {art:'baum',k:[t(F,a,n,[t(F,a-(ohne?1:0),m),t(G,b,m)].filter(x=>x.p[0])),t(G,b,n,[t(F,a,m),t(G,b-(ohne?1:0),m)].filter(x=>x.p[0]))]}};
/* Ziehen ohne Zurücklegen bis zum ersten Treffer, höchstens max Züge */
const baumBis=(T,N,g,m,max)=>{const stufe=(rest,z)=>{const n=g+rest,k=[{t:T,p:[g,n]}];if(rest)k.push({t:N,p:[rest,n],...(z<max?{k:stufe(rest-1,z+1)}:{})});return k};return {art:'baum',k:stufe(m,1)}};
/* Ziehen bis zum Treffer: [Text mit g und m, Treffer, Niete, Treffer-Buchstabe, Nieten-Buchstabe] */
const BIS=[
  [(g,m)=>`In einer Lostrommel sind noch ${stueck(g,'Gewinnlos','Gewinnlose')} und ${stueck(m,'Niete','Nieten')}. Du ziehst nacheinander, bis du ein Gewinnlos hast, aber höchstens dreimal.`,'Gewinnlos','Niete','G','N','das Gewinnlos'],
  [(g,m)=>`Von ${g+m} Schlüsseln an einem Bund ${g===1?'passt nur einer':'passen '+g} ins Schloss. Du probierst sie nacheinander aus, bis einer passt, aber höchstens dreimal. Keinen probierst du doppelt.`,'passender Schlüssel','falscher Schlüssel','P','F','den passenden Schlüssel'],
  [(g,m)=>`In einer Schublade liegen ${stueck(g,'volle Batterie','volle Batterien')} und ${stueck(m,'leere Batterie','leere Batterien')}. Du nimmst ohne Zurücklegen eine nach der anderen heraus, bis du eine volle hast, aber höchstens dreimal.`,'volle Batterie','leere Batterie','V','L','die volle Batterie'],
  [(g,m)=>`In einem Karton liegen ${stueck(g,'reifer Apfel','reife Äpfel')} und ${stueck(m,'unreifer Apfel','unreife Äpfel')}. Du nimmst ohne Zurücklegen einen nach dem anderen heraus, ohne hinzusehen. Du hörst auf, sobald du einen reifen Apfel hast, spätestens aber nach dem dritten.`,'reifer Apfel','unreifer Apfel','R','U','den reifen Apfel']];

/* zwei Merkmale mit Anzahlen: [Dativ Plural, Einzahl, Pronomen, Merkmal A, Merkmal B] */
const TAF=[['Jugendlichen','eine Person','sie','ein Fahrrad','ein Skateboard'],['Haushalten','ein Haushalt','er','einen Garten','einen Hund'],['Hotelzimmern','ein Zimmer','es','einen Balkon','eine Badewanne'],
  ['Autos','ein Auto','es','eine Klimaanlage','eine Anhängerkupplung'],['Cafés','ein Café','es','eine Terrasse','eine Spielecke'],['Rucksäcken','ein Rucksack','er','ein Laptopfach','einen Regenschutz'],['Erwachsenen','eine Person','sie','einen Büchereiausweis','eine Jahreskarte fürs Schwimmbad'],['Apps','eine App','sie','einen Dunkelmodus','eine Suchfunktion']];
const kein=s=>'k'+s, ausAB=T=>`$A$ bedeutet „hat ${T[3]}“, $B$ bedeutet „hat ${T[4]}“.`;
const tafel=(a,b,c,d,mehr)=>({art:'tafel',z:['A','!A'],s:['B','!B'],v:[[a,b],[c,d]],...mehr});
const ziffern=(R,N,min=3)=>{for(;;){const a=R.int(min,N/2),b=R.int(min,N/2),c=R.int(min,N/2),d=N-a-b-c;if(d>=min&&new Set([a,b,c,d]).size===4)return [a,b,c,d]}};
const gezogen=T=>`${gross(T[1])} wird zufällig ausgewählt.`;

/* Verteilungen: Werte mit Wahrscheinlichkeiten in Zehnteln */
const zehntel=(R,k)=>{for(;;){const l=Array.from({length:k-1},()=>R.int(1,7)),r=10-sum(l);if(r>0)return R.shuffle([...l,r])}};
const werte=(R,k,a,b)=>R.shuffle(Array.from({length:b-a+1},(_,i)=>a+i)).slice(0,k).sort((x,y)=>x-y);
const dez=p=>komma(p/10), vert=(x,p)=>({art:'verteilung',x,p:p.map(z=>typeof z==='number'?String(z/10).replace('.',','):z)});
const erw=(x,p)=>rund(sum(x.map((v,i)=>v*p[i]))/10), PX=x=>'P(X='+x+')';
const ewZeilen=(name,x,p)=>kette(name,x.map((v,i)=>kl(v)+'\\cdot '+dez(p[i])).join('+'),x.map((v,i)=>v*p[i]/10).map((v,i)=>v<0?(i?'-':'-')+komma(-v):(i?'+':'')+komma(v)).join(''),komma(erw(x,p)));
const vorteil=g=>Math.abs(g)<1e-9?'fair':g>0?'Vorteil für dich':'Vorteil für den Anbieter';
const fazit=g=>Math.abs(g)<1e-9?'Im Mittel gewinnst und verlierst du nichts. Das Spiel ist fair.':g>0?`Im Mittel gewinnst du $${euro(g)}$ Euro pro Spiel. Das Spiel ist nicht fair, du hast den Vorteil.`:`Im Mittel verlierst du $${euro(-g)}$ Euro pro Spiel. Das Spiel ist nicht fair, der Anbieter hat den Vorteil.`;

const BAU={
/* ---- Ergebnisse und Ereignisse ---- */
A01:(R,d,i)=>{
  if(d===0){
    const k=R.int(3,4),zahlen=i%2,alle=zahlen?werte(R,k,1,9):R.shuffle([...'ABCDEFGH']).slice(0,k).sort(),f=alle.map(()=>1);
    f[R.int(0,k-1)]+=R.int(1,2);f[R.int(0,k-1)]+=1;
    const l=alle.flatMap((x,j)=>Array(f[j]).fill(x)),j=f.findIndex(x=>x>1),oft=['','einmal','zweimal','dreimal','viermal'][f[j]];
    return {q:zahlen?`Ein Glücksrad hat ${l.length} gleich große Felder mit den Zahlen ${und(l)}. Du drehst einmal und notierst die Zahl. Gib die Ergebnismenge an.`:`Auf ${l.length} Karten stehen die Buchstaben ${und(l)}. Du ziehst eine Karte und notierst den Buchstaben. Gib die Ergebnismenge an.`,
      sol:[`Notieren kannst du ${und(alle)}.`,`${alle[j]} kommt ${oft} vor, steht in der Menge aber nur einmal.`,S(OM+menge(alle))],e:{m:alle}};
  }
  if(d===1){
    const [text,a,b]=[
      z=>['Du wirfst eine Münze mit Kopf (K) und Zahl (Z) und drehst danach ein Glücksrad mit den Zahlen '+und(z)+'.',['K','Z'],z],
      z=>{const F=R.shuffle(FARBEN).slice(0,3);return ['Du ziehst zuerst eine Karte in der Farbe '+und(F.map(f=>f[2]+' ('+f[1]+')')).replace(' und ',' oder ')+' und danach ein Los mit der Zahl '+z[0]+' oder '+z[1]+'.',F.map(f=>f[1]),z.slice(0,2)]},
      z=>['Im Schullabyrinth gehst du zuerst nach links (L) oder rechts (R) und dann durch eine der Türen '+und(z)+'.',['L','R'],z],
      z=>{const E=R.shuffle([['Vanille','V'],['Erdbeere','E'],['Schoko','S'],['Mango','M']]).slice(0,3);return ['Du wählst eine Eissorte aus '+und(E.map(x=>x[0]+' ('+x[1]+')'))+' und dazu Waffel (W) oder Becher (B).',E.map(x=>x[1]),['W','B']]}
    ][i%4](werte(R,3,1,6)),m=a.flatMap(x=>b.map(y=>x+y));
    return {q:`${text} Notiert wird beides zusammen, zum Beispiel ${m[1]}. Gib die Ergebnismenge an.`,
      sol:[...a.map(x=>`Mit ${x} zuerst: ${und(b.map(y=>x+y))}.`),`Das sind $${a.length}\\cdot ${b.length}=${m.length}$ Ergebnisse.`,S(OM+menge(m))],e:{m}};
  }
  const g=R.int(1,3),m=R.int(1,4),max=R.int(2,4),[F,G]=R.shuffle(FARBEN),D=R.pick(DING),n=Math.min(max,m+1),out=fakt(n).map(k=>G[1].repeat(k-1)+F[1]);
  if(m+g<max||m+g<3)return null;if(m>=max)out.push(G[1].repeat(max));
  return {q:`${liste(D,[[g,F],[m,G]])} Du ziehst ohne Zurücklegen, bis du zum ersten Mal ${F[2]} (${F[1]}) ziehst, aber höchstens ${['','','zweimal','dreimal','viermal'][max]}. Notiert wird die Farbfolge, zum Beispiel ${out[1]}. Gib die Ergebnismenge an.`,
    sol:[`${F[2]} beendet das Ziehen sofort. Möglich sind deshalb ${und(out.filter(s=>s.endsWith(F[1])))}.`,m>=max?`Kommt ${F[2]} nie, hörst du nach ${['','','zwei','drei','vier'][max]} Zügen auf. Das ist ${G[1].repeat(max)}.`:`Nach ${m===1?'einer '+G[0].slice(0,-1)+'en '+D[0]:m+' '+G[0].slice(0,-1)+'en '+D[0]+'n'} ist nur noch ${F[2]} übrig. Öfter kann ${G[2]} nicht kommen.`,S(OM+menge(out))],e:{m:out}};
},
A02:(R,d,i)=>{
  if(d===0){
    const n=R.pick([6,8,9,10,12]),[t,f,w]=EIG(R,n,i),m=fakt(n).filter(f);
    if(!m.length||m.length>6)return null;
    return {q:`${[`Du würfelst mit einem Würfel, auf dem die Zahlen 1 bis ${n} stehen.`,`Aus Karten mit den Zahlen 1 bis ${n} ziehst du eine.`][R.int(0,1)]} Schreibe das Ereignis $A$: „Die Zahl ist ${t}“ als Menge.`,sol:[w,'Diese Zahlen passen: '+und(m)+'.',S('A='+menge(m))],e:{m}};
  }
  const zeile=(a,l,r,s)=>l.length?`${r} ${a}: ${s} passt ${und(l).replace(' und ',' oder ')}.`:`${r} ${a}: ${s} passt keine Zahl.`;
  if(d===1){
    const n=R.pick([3,4,5,6]),s=R.int(3,2*n-1),u=R.int(1,n-2),p=R.pick([4,6,8,12]),[t,f]=[[`Die Summe ist ${s}`,(a,b)=>a+b===s],[`Die rote Zahl ist um ${u} größer als die blaue`,(a,b)=>a-b===u],[`Das Produkt ist ${p}`,(a,b)=>a*b===p],['Beide Zahlen sind gleich',(a,b)=>a===b],[`Die blaue Zahl ist um ${u} größer als die rote`,(a,b)=>b-a===u]][i%5],m=PAARE(n).filter(x=>f(...x));
    if(m.length<2||m.length>5)return null;
    return {q:RAEDER(n)+` Ein Ergebnis schreibst du als Paar, zum Beispiel $(1|2)$ für Rot $1$ und Blau $2$. Schreibe das Ereignis $A$: „${t}“ als Menge.`,
      sol:['Gehe die roten Zahlen der Reihe nach durch.',...m.map(([a,b])=>`Rot zeigt ${a}, dann muss Blau ${b} zeigen.`),S('A='+menge(m.map(x=>paar(...x))))],e:{m:m.map(x=>paar(...x))}};
  }
  const K=werte(R,4,1,9),s=R.int(K[0]+K[1],K[2]+K[3]),[t,f,w]=[['Die Summe ist ungerade',(a,b)=>(a+b)%2===1,'Eine ungerade Summe entsteht nur aus einer geraden und einer ungeraden Zahl.'],[`Die Summe ist ${s}`,(a,b)=>a+b===s,'Beide Karten sind verschieden.'],['Die zweite Zahl ist doppelt so groß wie die erste',(a,b)=>b===2*a,'Verdopple jede Zahl und sieh nach, ob es diese Karte gibt.'],['Das Produkt ist ungerade',(a,b)=>a*b%2===1,'Ein ungerades Produkt entsteht nur aus zwei ungeraden Zahlen.'],[`Die Summe ist größer als ${K[2]+K[3]-1}`,(a,b)=>a+b>K[2]+K[3]-1,`Die größte mögliche Summe ist $${K[3]}+${K[2]}=${K[2]+K[3]}$.`]][i%5];
  const m=K.flatMap(a=>K.filter(b=>b!==a&&f(a,b)).map(b=>[a,b]));if(m.length>4||!m.length&&R.int(0,2))return null;
  return {q:`Auf vier Karten stehen die Zahlen ${und(K)}. Du ziehst zwei Karten nacheinander ohne Zurücklegen. Ein Ergebnis schreibst du als Paar, zum Beispiel $${paar(K[0],K[1])}$. Schreibe das Ereignis $A$: „${t}“ als Menge.`,
    sol:[w,...K.map(a=>zeile(a,K.filter(b=>b!==a&&f(a,b)),'Zuerst','Danach')),...(m.length?[]:['Kein Paar passt. Das Ereignis kann nicht eintreten, seine Menge ist leer.']),S('A='+menge(m.map(x=>paar(...x))))],e:{m:m.map(x=>paar(...x))}};
},
A03:(R,d,i)=>{
  const k=R.pick(KON),f=[['und','oder','nichtA','nichtB'],['nurA','keines','nurB','oder'],['genau','nichtbeide','nichtAoderB']][d];const a=f[i%f.length],[t,w,g]=EREIG[a](k);
  const text=a==='nichtbeide'&&R.int(0,1)?'Höchstens eine der beiden Aussagen trifft zu.':w;
  return {q:`${kontext(k)}\nSchreibe mit Zeichen: „${text}“`,sol:[g,S(t),...(a==='nichtbeide'?['Das ist dasselbe wie $'+NA+'\\cup '+NB+'$.']:[])],e:{f:a,t}};
},
A04:(R,d,i)=>{
  const k=R.pick(KON),f=[['und','oder','nichtB','nichtA'],['keines','nurB','nurA'],['nichtbeide','nichtAoderB','nichtbeide']][d],a=f[i%f.length],strich=a==='keines'||a==='nichtbeide',t=a==='keines'?'\\overline{A\\cup B}':EREIG[a](k)[0],soll=EREIG[a](k)[1];
  const neben={und:['oder','keines'],oder:['und','keines'],nichtA:['nichtB','nurB'],nichtB:['nichtA','nurA'],keines:['nichtbeide','und'],nurA:['nurB','und'],nurB:['nurA','keines'],nichtbeide:['keines','und'],nichtAoderB:['nurB','nichtbeide']}[a];
  const weg={und:['$\\cap$ bedeutet „und“.'],oder:['$\\cup$ bedeutet „oder“. Auch beides zusammen gehört dazu.'],nichtA:['Der Strich bedeutet „nicht“.'],nichtB:['Der Strich bedeutet „nicht“.'],
    keines:['$A\\cup B$ heißt: Mindestens eine der beiden Aussagen gilt.','Der Strich verneint das Ganze. Dann gilt keine von beiden.'],nichtbeide:['$A\\cap B$ heißt: Beide Aussagen gelten zugleich.','Der Strich verneint das Ganze. Mindestens eine von beiden gilt also nicht.'],
    nurA:[`Der Strich über $B$ bedeutet: ${k[0]} ${k[4]}.`,'$\\cap$ bedeutet „und“.'],nurB:[`Der Strich über $A$ bedeutet: ${k[0]} ${k[3]}.`,'$\\cap$ bedeutet „und“.'],nichtAoderB:[`Der Strich über $A$ bedeutet: ${k[0]} ${k[3]}.`,'$\\cup$ bedeutet „oder“.']}[a];
  return {q:`${kontext(k)}\nBeschreibe das Ereignis $${t}$ in Worten.`,sol:[...weg,'„'+soll+'“'],e:{f:a,w:soll,opt:R.shuffle([soll,...neben.map(n=>EREIG[n](k)[1])]),strich}};
},
A06:(R,d,i)=>{
  if(d===2){
    const k=R.pick(KON),[w,a,b,na,nb]=k,[x,y,nx,ny,o]=[[a,b,na,nb,1],[a,nb,na,b,1],[a,b,na,nb,0],[na,b,a,nb,1]][i%4],soll=o?`${w} ${nx} oder ${ny}.`+AUCH:`${w} ${nx} und ${ny}.`;
    return {q:`Ein Ereignis lautet: „${w} ${x} ${o?'und':'oder'} ${y}.${o?'':AUCH}“\nFormuliere das Gegenereignis.`,
      sol:[o?'Das Ereignis verlangt beides zugleich. Es tritt nicht ein, sobald einer der beiden Teile nicht stimmt.':'Für das Ereignis reicht einer der beiden Teile. Es tritt nur dann nicht ein, wenn keiner von beiden stimmt.',`Das Gegenteil von „${x}“ ist „${nx}“. Das Gegenteil von „${y}“ ist „${ny}“.`,'„'+soll+'“'],
      e:{w:soll,opt:R.shuffle([soll,o?`${w} ${nx} und ${ny}.`:`${w} ${nx} oder ${ny}.`+AUCH,`${w} ${nx} und ${y}.`])}};
  }
  const [s,was,eins,verb]=R.pick([['In einen Aufzug passen N Personen.','Personen','Person','fahren mit'],['Bei einem Quiz gibt es N Fragen.','Antworten','Antwort','sind richtig'],['In einer Packung sind N Eier.','Eier','Ei','sind zerbrochen'],['Ein Wohnhaus hat N Wohnungen.','Wohnungen','Wohnung','stehen leer'],['Für einen Ausflug haben sich N Kinder angemeldet.','Kinder','Kind','sind krank'],['Auf einem Parkplatz ist Platz für N Autos.','Autos','Auto','parken dort']]);
  const n=R.int(6,12),V={'fahren mit':'fährt mit','sind richtig':'ist richtig','sind zerbrochen':'ist zerbrochen','stehen leer':'steht leer','sind krank':'ist krank','parken dort':'parkt dort'},satz=(w,k)=>`${w} ${k} ${k===1?eins+' '+V[verb]:was+' '+verb}`,bis=(a,b)=>a===b?String(a):b===a+1?a+' und '+b:a+' bis '+b,intro=s.replace('N',n);
  if(d===0){
    const k=R.int(2,n-2),[t,a,b,w,g]=[['Mindestens',k,n,'höchstens',k-1],['Höchstens',0,k,'mindestens',k+1],['Mehr als',k+1,n,'höchstens',k],['Weniger als',0,k-1,'mindestens',k]][i%4];
    return {q:`${intro}\nFormuliere das Gegenereignis zu „${satz(t,k)}“.`,sol:[`Möglich sind die Anzahlen 0 bis ${n}.`,`Zum Ereignis gehören ${bis(a,b)}. Übrig ${a?(a===1?'bleibt 0':'bleiben '+bis(0,a-1)):(b===n-1?'bleibt '+n:'bleiben '+bis(b+1,n))}.`,`Das Gegenereignis lautet: „${satz(gross(w),g)}.“`],e:{a:w,k:g}};
  }
  const a=R.int(2,n-4),b=R.int(a+1,n-2);
  return {q:`${intro}\nFormuliere das Gegenereignis zu „Mindestens ${a} und höchstens ${b} ${was} ${verb}“.`,sol:[`Möglich sind die Anzahlen 0 bis ${n}. Zum Ereignis gehören ${bis(a,b)}.`,`Links davon bleiben ${bis(0,a-1)} übrig, rechts ${bis(b+1,n)}.`,`Das Gegenereignis lautet: „Höchstens ${a-1} oder mindestens ${b+1} ${was} ${verb}.“`],e:{u:a-1,o:b+1}};
},
/* ---- Häufigkeiten und Modelle ---- */
B01:(R,d,i)=>{
  const X=[[(n,k)=>`Ein Glücksrad wird ${n}-mal gedreht. Dabei bleibt es ${k}-mal auf Blau stehen.`,'von Blau','Drehungen','-mal Blau'],[(n,k)=>`Beim Training wirfst du ${n}-mal auf den Korb und triffst ${k}-mal.`,'der Treffer','Würfen',' Treffer'],[(n,k)=>`An einer Ampel werden ${n} Fahrzeuge gezählt. Davon sind ${k} Fahrräder.`,'der Fahrräder','Fahrzeugen',' Fahrräder'],[(n,k)=>`In einer Gärtnerei werden ${n} Samen ausgesät. Davon keimen ${k}.`,'der gekeimten Samen','Samen',' gekeimte Samen'],[(n,k)=>`Ein Würfel wird ${n}-mal geworfen. Dabei fällt ${k}-mal die Sechs.`,'der Sechs','Würfen','-mal die Sechs']],[T,g,wo,was]=X[i%5];
  const proz=(k,n)=>[S('='+komma(k/n)),'Das sind $'+komma(100*k/n)+'\\,\\%$.'];
  if(d===0){const n=R.pick([20,25,40,50,80,200]),p=R.int(3,18)*5,k=n*p/100;if(!Number.isInteger(k)||k<2||i%5===4&&p>35)return null;
    return {q:`${T(n,k)} Berechne die relative Häufigkeit ${g}.`,sol:['Teile die Anzahl durch die Gesamtzahl.',...bruch('h',k,n),...proz(k,n)],e:{h:[k,n]}}}
  if(d===1){const n=R.pick([20,30,40,50]),m=R.pick([20,30,50,60]),N=n+m,k=R.int(3,n-4),l=R.int(3,m-4),p=100*(k+l)/N;if(n===m||p%1||Math.abs(k/n-l/m)<.1||i%5===4&&p>35)return null;
    return {q:`In zwei Versuchsreihen wird gezählt. In der ersten sind es ${k}${was} bei ${n} ${wo}, in der zweiten ${l}${was} bei ${m} ${wo}. Berechne die relative Häufigkeit ${g} für beide Reihen zusammen.`,
      sol:['Addiere zuerst die Anzahlen und die Gesamtzahlen.',...bruch('h',k+l,N,`\\frac{${k}+${l}}{${n}+${m}}`),...proz(k+l,N)],e:{h:[k+l,N]}}}
  const n=R.pick([20,40,50,60]),N=n+R.pick([20,30,40,50,60]),a=R.int(2,12)*5,b=R.int(2,12)*5,k=n*a/100,l=N*b/100,z=l-k,m=N-n;if(a===b||k%1||l%1||z<1||z>=m||i%5===4&&Math.max(a,b,100*z/m)>40)return null;
  return {q:`Nach ${n} ${wo} beträgt der Anteil ${g} genau $${a}\\,\\%$, nach insgesamt ${N} ${wo} genau $${b}\\,\\%$. Berechne den Anteil in den letzten ${m} ${wo}.`,
    sol:[`Nach ${n} ${wo}: $${n}\\cdot ${q(a,100)}=${k}$`,`Nach ${N} ${wo}: $${N}\\cdot ${q(b,100)}=${l}$`,'Im letzten Abschnitt zählt nur, was dazugekommen ist.',...bruch('h',z,m,`\\frac{${l}-${k}}{${N}-${n}}`)],e:{h:[z,m]}};
},
B02:(R,d,i)=>{
  if(d<2){
    const [D,ding,tut,nenn,um]=[['Ein verbogenes Glücksrad','Drehungen','zeigt das Rad Gelb','dass das Rad bei der nächsten Drehung Gelb zeigt','Das Rad wird gerade gebogen.'],['Ein Scanner an der Kasse','Codes','klappt das Scannen','dass der Scanner den nächsten Code erkennt','Die Scheibe des Scanners wird geputzt.'],['Eine Torwand-Maschine','Schüssen','trifft die Maschine','dass die Maschine beim nächsten Schuss trifft','Die Maschine wird neu eingestellt.'],['Ein Übersetzungsprogramm','Sätzen','ist die Übersetzung fehlerfrei','dass der nächste Satz fehlerfrei übersetzt wird','Das Programm bekommt ein Update.'],['Ein Funkschlüssel','Versuchen','öffnet der Schlüssel die Tür','dass der Schlüssel die Tür beim nächsten Versuch öffnet','Die Batterie wird ausgetauscht.']][i%5],dat=ding==='Codes'?'Codes':ding;
    const n=R.pick([40,50,80,100,200]),k=n*R.int(3,17)/20;if(k%1)return null;
    if(!d)return {q:`${D} wird getestet. Bei ${k} von ${n} ${dat} ${tut}. Schätze die Wahrscheinlichkeit dafür, ${nenn}.`,sol:['Nimm die relative Häufigkeit als Schätzwert.',...bruch('h',k,n),`Die Wahrscheinlichkeit beträgt ungefähr $${komma(k/n)}$, also etwa $${komma(100*k/n)}\\,\\%$.`],e:{h:[k,n]}};
    const m=R.pick([20,40,50,80]),l=m*R.int(10,19)/20;if(l%1||l/m<k/n+.1)return null;
    return {q:`${D} wird getestet. Bei ${k} von ${n} ${dat} ${tut}. ${um} Danach ${tut.replace(/^(\S+) (.*)$/,'$1 $2')} bei ${l} von ${m} ${dat}. Schätze die Wahrscheinlichkeit dafür, ${nenn}.`,
      sol:['Nur die neuen Daten beschreiben den jetzigen Zustand. Die alten Daten zählen nicht mehr.',...bruch('h',l,m),`Die Wahrscheinlichkeit beträgt jetzt ungefähr $${komma(l/m)}$, also etwa $${komma(100*l/m)}\\,\\%$.`],e:{h:[l,m]}};
  }
  const [s,was,ja,g]=[
    [(n,k)=>`Eine Werkstatt prüft ${n} Fahrräder, die zur Reparatur gebracht wurden. Bei ${k} davon sind die Bremsen defekt.`,'den Anteil defekter Bremsen an allen Fahrrädern der Stadt',0,'Zur Reparatur kommen vor allem Räder, an denen etwas kaputt ist. Der Anteil ist deshalb zu hoch.'],
    [(n,k)=>`Eine Bäckerei lost aus allen Kassenbons eines Monats ${n} Bons aus. Bei ${k} davon wurde mit Karte bezahlt.`,'den Anteil der Kartenzahlungen in diesem Monat',1,'Jeder Bon konnte mit der gleichen Wahrscheinlichkeit ausgelost werden.'],
    [(n,k)=>`Die Schülerzeitung befragt ${n} Mitglieder der Ruder-AG. ${k} davon treiben mindestens dreimal pro Woche Sport.`,'den Anteil an der ganzen Schule',0,'Wer in der Ruder-AG ist, treibt meist mehr Sport als andere. Der Anteil ist deshalb zu hoch.'],
    [(n,k)=>`Eine Stadt lost ${n} Adressen aus dem Verzeichnis aller Haushalte aus. In ${k} Haushalten lebt ein Haustier.`,'den Anteil der Haushalte mit Haustier in der Stadt',1,'Alle Haushalte hatten die gleiche Wahrscheinlichkeit, ausgelost zu werden.'],
    [(n,k)=>`Auf ihrer Website fragt eine Zeitung, ob das Freibad länger öffnen soll. ${n} Leute machen freiwillig mit, ${k} davon stimmen mit Ja.`,'den Anteil der Ja-Stimmen in der ganzen Stadt',0,'Mitgemacht hat nur, wer die Seite gelesen hat und wem das Thema wichtig ist.'],
    [(n,k)=>`Eine Fabrik zieht ${n} Schrauben zufällig aus der gesamten Tagesproduktion. ${k} davon sind zu kurz.`,'den Anteil zu kurzer Schrauben an diesem Tag',1,'Jede Schraube des Tages konnte mit der gleichen Wahrscheinlichkeit gezogen werden.']][i%6];
  const n=R.pick([50,80,100,200]),k=n*(ja&&i%6===5?R.int(1,3):R.int(8,17))/20;if(k%1)return null;
  return {q:`${s(n,k)} Berechne den Anteil und beurteile, ob er sich als Schätzwert für ${was} eignet.`,sol:[...bruch('h',k,n),g,ja?'Der Anteil eignet sich als Schätzwert.':'Der Anteil eignet sich nicht als Schätzwert. Besser ist eine zufällige Auswahl aus allen.'],e:{h:[k,n],ja}};
},
B06:(R,d,i)=>{
  if(d===0){
    const [F,G,H]=R.shuffle(FARBEN),D=DING[R.int(0,2)];
    if(i%2){const a=R.int(2,6),b=R.int(2,6),c=R.int(2,6),gl=a===b&&b===c;if(!gl&&R.int(0,4)===0)return null;const n=a+b+c;
      return {q:`${liste(D,[[a,F],[b,G],[c,H]])} Du ziehst eine, ohne hinzusehen, und notierst die Farbe. Sind alle drei Farben gleich wahrscheinlich? Gib auch die Wahrscheinlichkeit für ${F[2]} an.`,sol:[gl?`Von jeder Farbe gibt es ${a}. Alle drei Farben sind gleich wahrscheinlich.`:`Gleich wahrscheinlich sind die einzelnen ${D[0]}n. Die Farben kommen aber verschieden oft vor.`,`Insgesamt sind es $${a}+${b}+${c}=${n}$ ${D[0]}n.`,...bruch('P(\\text{'+F[2]+'})',a,n)],e:{ja:+gl,p:[a,n]}}}
    const n=R.int(5,20),k=R.int(1,n),[s,w]=R.pick([[`In einem Lostopf liegen ${n} gut gemischte Lose mit den Nummern 1 bis ${n}. Du ziehst ein Los, ohne hinzusehen, und notierst die Nummer.`,'Jede Nummer steht auf genau einem Los.'],[`Ein Glücksrad hat ${n} gleich große Felder mit den Zahlen 1 bis ${n}. Du drehst einmal und notierst die Zahl.`,'Jede Zahl steht auf genau einem Feld, und alle Felder sind gleich groß.']]);
    return {q:`${s} Sind alle Zahlen gleich wahrscheinlich? Gib auch die Wahrscheinlichkeit für die Zahl ${k} an.`,sol:[w,'Alle Zahlen sind gleich wahrscheinlich.',S(`P(${k})=${q(1,n)}`)],e:{ja:1,p:[1,n]}};
  }
  if(d===1){
    const x=werte(R,3,1,6),n=R.pick([6,8,10,12]),f=i%4===3?[n/3,n/3,n/3]:[R.int(1,n-3),R.int(1,n-3)];if(f.length<3)f.push(n-f[0]-f[1]);if(f[2]<1||f.some(v=>v%1)||i%4!==3&&new Set(f).size<2)return null;
    const gl=new Set(f).size===1,l=x.flatMap((v,j)=>Array(f[j]).fill(v)),W=n===6?'Seiten':'Felder';
    return {q:`${n===6?'Auf den Seiten eines Würfels stehen':`Ein Glücksrad hat ${n} gleich große Felder mit`} ${n===6?'':'den '}Zahlen ${und(l)}. Beurteile, ob die Zahlen ${und(x)} gleich wahrscheinlich sind, und gib ihre Wahrscheinlichkeiten an.`.replace('stehen Zahlen','stehen die Zahlen'),
      sol:[`Die ${n} ${W} sind gleich wahrscheinlich. Zähle, wie oft jede Zahl vorkommt.`,...x.map((v,j)=>S(`P(${v})=${q(f[j],n)}${kurz(f[j],n)!==q(f[j],n)?'='+kurz(f[j],n):''}`)),gl?'Die drei Zahlen sind gleich wahrscheinlich.':'Die drei Zahlen sind nicht gleich wahrscheinlich.'],e:{ja:+gl,x,p:f.map(v=>[v,n])}};
  }
  const n=R.pick([4,5,6,8]),s=R.int(2,2*n),t=i%3?R.int(2,2*n):2*n+2-s,z=v=>n-Math.abs(n+1-v),L=v=>PAARE(n).filter(([a,b])=>a+b===v).map(x=>paar(...x));if(s===t||z(s)>4||z(t)>4||i%3&&z(s)===z(t))return null;
  const [u,v]=s<t?[s,t]:[t,s],gl=z(u)===z(v);
  return {q:`${RAEDER(n)} Die beiden Zahlen werden addiert. Jemand sagt: „Die Summe ${u} ist genauso wahrscheinlich wie die Summe ${v}.“ Prüfe das mit einer Rechnung.`,
    sol:[`Gleich wahrscheinlich sind die $${n}\\cdot ${n}=${n*n}$ Paare.`,...[u,v].flatMap(w=>[`Summe ${w}: $${L(w).join(',\\ ')}$`,S(`P(\\text{Summe ${w}})=${q(z(w),n*n)}`)]),gl?'Beide Wahrscheinlichkeiten sind gleich. Die Aussage stimmt.':'Die Wahrscheinlichkeiten sind verschieden. Die Aussage stimmt nicht.'],e:{s:[u,v],p:[[z(u),n*n],[z(v),n*n]],ja:+gl}};
},
B07:(R,d,i)=>{
  if(d===0){
    const n=R.pick([8,10,12,15,16,20]),[t,f,w]=EIG(R,n,i),m=fakt(n).filter(f);if(!m.length||m.length===n)return null;
    return {q:`Aus Karten mit den Zahlen 1 bis ${n} ziehst du eine, ohne hinzusehen. Berechne die Wahrscheinlichkeit dafür, dass die Zahl ${t} ist.`,sol:[w,m.length<9?'Günstig sind '+und(m)+'.':`Günstig sind ${m.length} Zahlen.`,`Das sind ${m.length} von ${n} gleich wahrscheinlichen Karten.`,...bruch('P(A)',m.length,n)],e:{p:[m.length,n]}};
  }
  const n=R.pick([4,5,6,8]),alle=`Es gibt $${n}\\cdot ${n}=${n*n}$ gleich wahrscheinliche Paare.`;
  if(d===1){
    const s=R.int(3,2*n-1),u=R.int(1,n-2),[t,f]=[[`die Summe ${s} ist`,(a,b)=>a+b===s],[`die rote Zahl um ${u} größer ist als die blaue`,(a,b)=>a-b===u],['beide Zahlen gleich sind',(a,b)=>a===b],[`die blaue Zahl um ${u} größer ist als die rote`,(a,b)=>b-a===u]][i%4],m=PAARE(n).filter(x=>f(...x)),l=m.map(x=>paar(...x));if(m.length<2)return null;
    return {q:`${RAEDER(n)} Berechne die Wahrscheinlichkeit dafür, dass ${t}.`,sol:[alle,l.length<5?`Günstig sind $${l.join(',\\ ')}$.`:`Günstig sind $${l.slice(0,3).join(',\\ ')}$ und so weiter bis $${l.at(-1)}$. Das sind ${l.length} Paare.`,...bruch('P(A)',l.length,n*n)],e:{p:[l.length,n*n]}};
  }
  const u=R.int(1,n-2),s=R.int(2*n-3,2*n-1);
  const [t,m,z]=[['die rote Zahl größer ist als die blaue',n*(n-1)/2,[`Bei ${n} Paaren sind beide Zahlen gleich. Übrig bleiben $${n*n}-${n}=${n*n-n}$ Paare.`,`Zu jedem Paar mit größerer roter Zahl gehört das vertauschte Paar. Es passt also genau die Hälfte: $${n*n-n}{:}2=${(n*n-n)/2}$`]],
    [`sich die Zahlen um genau ${u} unterscheiden`,2*(n-u),[`Ist Rot um ${u} größer, geht das von $${paar(u+1,1)}$ bis $${paar(n,n-u)}$. Das sind ${n-u} Paare.`,`Genauso viele gibt es mit größerer blauer Zahl. Zusammen sind es $2\\cdot ${n-u}=${2*(n-u)}$.`]],
    [`die Summe mindestens ${s} ist`,sum(fakt(2*n-s+1)),[...Array.from({length:2*n-s+1},(_,j)=>s+j).map(v=>`Summe ${v}: ${stueck(2*n-v+1,'Paar','Paare')}`),`Zusammen sind das $${Array.from({length:2*n-s+1},(_,j)=>2*n-s-j+1).join('+')}=${sum(fakt(2*n-s+1))}$ Paare.`]],
    ['beide Zahlen verschieden sind',n*n-n,[`Nicht günstig sind die ${n} Paare mit zwei gleichen Zahlen.`,`Übrig bleiben $${n*n}-${n}=${n*n-n}$ Paare.`]]][i%4];
  return {q:`${RAEDER(n)} Berechne die Wahrscheinlichkeit dafür, dass ${t}.`,sol:[alle,...z,...bruch('P(A)',m,n*n)],e:{p:[m,n*n]}};
},
B08:(R,d,i)=>{
  if(d===0){
    const k=R.int(3,4),l=Array.from({length:k-1},()=>R.int(1,i%3===1?12:8)*5),art=i%3;l.push((art===2?R.pick([90,95,105,110]):100)-sum(l));
    if(art===1?l.at(-1)>=0||l.at(-1)<-30:l.at(-1)<=0)return null;const p=R.shuffle(l).map(v=>v/100),s=rund(sum(p)),neg=p.find(v=>v<0),ja=art===0,N=['drei','vier'][k-3];
    return {q:`Für ${N} mögliche Ergebnisse werden diese Wahrscheinlichkeiten angegeben:\n$${p.map(komma).join(';\\quad ')}$\nPrüfe, ob das sein kann.`,sol:[...kette('\\text{Summe}',p.map((v,j)=>j?(v<0?'+('+komma(v)+')':'+'+komma(v)):kl(v)).join(''),komma(s)),neg!==undefined?`Die Summe passt zwar, aber $${komma(neg)}$ ist negativ. Keine Wahrscheinlichkeit ist kleiner als $0$.`:ja?'Die Summe ist $1$, und keine Zahl ist negativ.':`Die Summe muss $1$ sein, hier ist sie $${komma(s)}$.`,ja?'Das können Wahrscheinlichkeiten sein.':'Das können keine Wahrscheinlichkeiten sein.'],e:{ja:+ja,s}};
  }
  if(d===1){
    const p=Array.from({length:3},()=>R.int(1,7)*5),x=100-sum(p);if(x<5)return null;const w=R.int(0,2),y=p[w]/100,r=x/100,nam=['a','b','d'],P=p.map(v=>komma(v/100)),[g,f]=i%2?['$a$, $b$ und $c$','ein Drehknopf']:['',''];
    return {q:`Ein Glücksrad hat vier Felder $a$, $b$, $c$ und $d$. Es gilt $P(a)=${P[0]}$, $P(b)=${P[1]}$ und $P(d)=${P[2]}$. Berechne $P(c)$ und die Wahrscheinlichkeit dafür, dass das Rad auf ${nam[w]<'c'?nam[w]+' oder c':'c oder '+nam[w]} stehen bleibt.`.replace(/auf (\w) oder (\w)/,'auf $$$1$$ oder $$$2$$'),
      sol:['Alle Wahrscheinlichkeiten ergeben zusammen $1$.',...kette('P(c)',`1-(${P.join('+')})`,'1-'+komma(rund(sum(p)/100)),komma(r)),...kette(`P(\\{${nam[w]<'c'?nam[w]+';c':'c;'+nam[w]}\\})`,nam[w]<'c'?komma(y)+'+'+komma(r):komma(r)+'+'+komma(y),komma(rund(y+r)))],e:{r,s:rund(y+r)}};
  }
  const a=R.int(1,4),b=R.int(1,4),c=i%2?R.int(1,5)/10:0,s=a+b,rest=rund(1-c),t=k=>(k===1?'':k)+'t',[z,n]=[Math.round(rest*10),10*s],G=ggt(z,n),o=kurz(z,n);if(n/G>40)return null;
  return {q:`Ein Glücksrad hat ${c?'vier':'drei'} Felder mit den Wahrscheinlichkeiten $${t(a)}$, $${t(b)}$${c?`, $${komma(c)}$`:''} und $${komma(rest)}-${t(s)}$. Bestimme alle Zahlen $t$, für die das möglich ist.`,
    sol:[`Die Summe ist für jedes $t$ gleich $1$, denn $${t(a)}+${t(b)}=${t(s)}$.`,'Jede Wahrscheinlichkeit muss mindestens $0$ sein. Deshalb ist $t\\geq 0$, und für das letzte Feld gilt:',S(`${komma(rest)}-${t(s)}\\geq 0${STR}+${t(s)}`),S(`${komma(rest)}\\geq ${t(s)}${STR}{:}\\,${s}`),S(`${o}\\geq t`),`Möglich ist es für $0\\leq t\\leq ${o}$.`],e:{o:[z/G,n/G]}};
},
/* ---- Baumdiagramme ---- */
C01:(R,d,i)=>{
  const [F,G]=R.shuffle(FARBEN),D=R.pick(DING);
  if(d<2){const a=R.int(1+d,5),b=R.int(1+d,5),n=a+b,B=baum2(F,G,a,b,d);if(n<3)return null;
    return {q:`${liste(D,[[a,F],[b,G]])}${ZWEI}${d?OHNE:MIT} Zeichne ein Baumdiagramm und schreibe an jeden Ast die Wahrscheinlichkeit.`,
      sol:[`Erster Zug: ${F[2]} mit $${q(a,n)}$ und ${G[2]} mit $${q(b,n)}$.`,...(d?[`Danach sind noch ${n-1} ${D[0]}n da.`,`Nach ${F[2]}: ${F[2]} mit $${q(a-1,n-1)}$, ${G[2]} mit $${q(b,n-1)}$.`,`Nach ${G[2]}: ${F[2]} mit $${q(a,n-1)}$, ${G[2]} mit $${q(b-1,n-1)}$.`]:[`Nach dem Zurücklegen sind wieder alle ${n} ${D[0]}n da. An den Ästen des zweiten Zugs stehen deshalb dieselben Wahrscheinlichkeiten.`])],graph:B,e:{b:B}}}
  const X=BIS[i%4],g=R.int(1,4),m=R.int(2,5),n=g+m;if(n<4)return null;const B=baumBis(X[3],X[4],g,m,3);
  return {q:`${X[0](g,m)} Zeichne ein Baumdiagramm und schreibe an jeden Ast die Wahrscheinlichkeit.`,sol:[`${X[3]} steht für „${X[1]}“, ${X[4]} für „${X[2]}“.`,`Erster Versuch: ${X[3]} mit $${q(g,n)}$, ${X[4]} mit $${q(m,n)}$.`,`Nach ${X[4]}: ${X[3]} mit $${q(g,n-1)}$, ${X[4]} mit $${q(m-1,n-1)}$.`,m>2?`Nach ${X[4]}${X[4]}: ${X[3]} mit $${q(g,n-2)}$, ${X[4]} mit $${q(m-2,n-2)}$.`:`Nach ${X[4]}${X[4]} kommt sicher ${X[3]}, denn es ist nichts anderes mehr übrig.`,`Nach ${X[3]} ist der Pfad zu Ende.`],graph:B,e:{b:B}};
},
C03:(R,d,i)=>{
  if(d===0){
    const z=()=>{const n=R.int(3,8);return [R.int(1,n-1),n]},p=z(),r=z(),s=z(),g=([a,n])=>[n-a,n],[x,y]=[i%2,(i>>1)%2],w=[[p,g(p)][x],x?[s,g(s)][y]:[r,g(r)][y]],W='AB'[x]+'AB'[y];if([p,r,s].some(([a,n])=>ggt(a,n)>1))return null;
    return {q:`Berechne die Wahrscheinlichkeit für den Pfad ${W}.\nDas Baumdiagramm zeigt zwei Stufen.`,blatt:{art:'baum',k:[{t:'A',p,k:[{t:'A',p:r},{t:'B',p:g(r)}]},{t:'B',p:g(p),k:[{t:'A',p:s},{t:'B',p:g(s)}]}]},sol:['Multipliziere die Wahrscheinlichkeiten entlang des Pfads.',...pfad(`P(${W})`,w)],e:{p:[zaehler(w),nenner(w)],W,l:w}};
  }
  const D=DING[R.int(0,2)];
  if(d===1){const [F,G,H]=R.shuffle(FARBEN),a=R.int(1,5),b=R.int(1,5),c=R.int(1,4),n=a+b+c,l=[[a,n],[b,n]];
    return {q:`${liste(D,[[a,F],[b,G],[c,H]])}${ZWEI}${MIT} Berechne die Wahrscheinlichkeit für zuerst ${F[2]} und dann ${G[2]}.`,sol:[`Bei beiden Zügen sind alle ${n} ${D[0]}n da.`,...pfad(`P(${F[1]+G[1]})`,l)],e:{p:[zaehler(l),nenner(l)]}}}
  const [F,G]=R.shuffle(FARBEN),a=R.int(2,5),b=R.int(2,5),f=[[0,1,0],[0,0,1],[1,0,0],[0,1,1]][i%4],h=[a,b],l=f.map((x,j)=>[h[x]--,a+b-j]),W=f.map(x=>[F,G][x]),T=W.map(w=>w[1]).join('');
  const re=f.map((x,j)=>j).slice(1).map(j=>{const u=[a,b];f.slice(0,j).forEach(x=>u[x]--);return `Vor dem ${['','zweiten','dritten'][j]} Zug: ${stueck(u[0],F[0]+' '+D[0],F[0]+' '+D[0]+'n')} und ${stueck(u[1],G[0]+' '+D[0],G[0]+' '+D[0]+'n')}.`});
  return {q:`${liste(D,[[a,F],[b,G]])} Du ziehst dreimal, ohne hinzusehen.${OHNE} Berechne die Wahrscheinlichkeit für ${W.map(w=>w[2]).join(', ')} in dieser Reihenfolge.`,sol:[...re,...pfad(`P(${T})`,l)],e:{p:[zaehler(l),nenner(l)]}};
},
C04:(R,d,i)=>{
  if(d===0){
    const N=R.pick([10,12,20]),v=Array.from({length:3},()=>R.int(1,N/2)),[X,Y]=R.pick(['AB','KZ','RS','GN']),E=[X+X,X+Y,Y+X,Y+Y];v.push(N-sum(v));if(v[3]<1)return null;
    const [t,w]=[[`verschiedene Buchstaben kommen`,[1,2]],[`zweimal derselbe Buchstabe kommt`,[0,3]],[`mindestens einmal ${X} kommt`,[0,1,2]],[`genau einmal ${Y} kommt`,[1,2]],[`mindestens einmal ${Y} kommt`,[1,2,3]]][i%5],z=sum(w.map(j=>v[j]));
    return {q:`Berechne die Wahrscheinlichkeit dafür, dass ${t}.\nAm Ende jedes Pfads steht schon seine Wahrscheinlichkeit.`,blatt:{art:'baum',k:[{t:X,k:[{t:X,e:[v[0],N]},{t:Y,e:[v[1],N]}]},{t:Y,k:[{t:X,e:[v[2],N]},{t:Y,e:[v[3],N]}]}]},
      sol:[`Günstig sind ${und(w.map(j=>E[j]))}.`,'Addiere ihre Wahrscheinlichkeiten.',...bruch('P(E)',z,N,w.map(j=>q(v[j],N)).join('+'))],e:{p:[z,N],E,w,v}};
  }
  if(d===1){
    const [F,G]=R.shuffle(FARBEN),D=DING[R.int(0,2)],a=R.int(2,6),b=R.int(2,6),n=a+b,N=n*(n-1),gl=i%2,A=gl?[[a,n],[a-1,n-1]]:[[a,n],[b,n-1]],B=gl?[[b,n],[b-1,n-1]]:[[b,n],[a,n-1]],z=[A,B].map(zaehler),W=gl?[F[1]+F[1],G[1]+G[1]]:[F[1]+G[1],G[1]+F[1]];
    return {q:`${liste(D,[[a,F],[b,G]])}${ZWEI}${OHNE} Berechne die Wahrscheinlichkeit für ${gl?'zwei gleiche Farben':`genau eine ${F[0]} ${D[0]}`}.`,sol:[`Günstig sind die Pfade ${W[0]} und ${W[1]}.`,...bruch('P(E)',sum(z),N,mal(A)+'+'+mal(B),z.map(x=>q(x,N)).join('+'))],graph:baum2(F,G,a,b,1),e:{p:[sum(z),N]}};
  }
  const X=BIS[i%4],g=R.int(1,4),m=R.int(2,5),n=g+m,spaet=(i>>2)%2;if(n<4||n>8)return null;
  const A=[[m,n],[g,n-1]],B=spaet?[[m,n],[m-1,n-1],[g,n-2]]:[[g,n]],N=spaet?n*(n-1)*(n-2):n*(n-1),z=spaet?[m*g*(n-2),m*(m-1)*g]:[g*(n-1),m*g],P=spaet?[X[4]+X[3],X[4]+X[4]+X[3]]:[X[3],X[4]+X[3]],l=spaet?[A,B]:[B,A];
  return {q:`${X[0](g,m)} Berechne die Wahrscheinlichkeit dafür, dass du ${g===1?X[5]:{G:'ein Gewinnlos',P:'einen passenden Schlüssel',V:'eine volle Batterie',R:'einen reifen Apfel'}[X[3]]} ${spaet?'erst im zweiten oder dritten Versuch':'spätestens im zweiten Versuch'} bekommst.`.replace(/(Schlüssel .* Versuch) bekommst/,'$1 findest'),
    sol:[`${X[3]} steht für „${X[1]}“, ${X[4]} für „${X[2]}“. Günstig sind ${P[0]} und ${P[1]}.`,...bruch('P(E)',sum(z),N,l.map(mal).join('+'),z.map(x=>q(x,N)).join('+'))],graph:baumBis(X[3],X[4],g,m,3),e:{p:[sum(z),N]}};
},
C05:(R,d,i)=>{
  if(d===0){
    const [s,f,von,bis]=[['Ein Freiwurf geht mit der Wahrscheinlichkeit P in den Korb.','dass er danebengeht',55,90],['Eine E-Mail landet mit der Wahrscheinlichkeit P im Spam-Ordner.','dass sie nicht im Spam-Ordner landet',2,15],['Ein Samenkorn keimt mit der Wahrscheinlichkeit P.','dass es nicht keimt',70,98],['Morgen regnet es mit der Wahrscheinlichkeit P.','dass es morgen trocken bleibt',10,90],['Ein Akku hält mit der Wahrscheinlichkeit P länger als zehn Stunden.','dass er höchstens zehn Stunden hält',60,97],['Ein Anruf bei der Hotline wird mit der Wahrscheinlichkeit P sofort angenommen.','dass du warten musst',20,70]][i%6],p=R.int(von,bis)/100;
    return {q:`${s.replace('P',`$${komma(p)}$`)} Berechne mit dem Gegenereignis die Wahrscheinlichkeit dafür, ${f}.`,sol:[GR,...kette('P(\\overline{E})','1-P(E)','1-'+komma(p),komma(rund(1-p)))],e:{p:rund(1-p)}};
  }
  const [F,G]=R.shuffle(FARBEN),D=DING[R.int(0,2)],a=R.int(2,5),b=R.int(2,6),n=a+b;
  if(d===1){const l=[[b,n],[b-1,n-1]],z=zaehler(l),N=nenner(l);
    return {q:`${liste(D,[[a,F],[b,G]])}${ZWEI}${OHNE} Berechne mit dem Gegenereignis die Wahrscheinlichkeit für mindestens eine ${F[0]} ${D[0]}.`,sol:[`Das Gegenereignis heißt „keine ${F[0]} ${D[0]}“. Dazu gehört nur der Pfad ${G[1]+G[1]}.`,...pfad(`P(${G[1]+G[1]})`,l),...kette('P(E)','1-'+kurz(z,N),kurz(N-z,N))],graph:baum2(F,G,a,b,1),e:{p:[N-z,N]}}}
  if(i%2){const A=[0,1,2].map(j=>[a-j,n-j]),B=[0,1,2].map(j=>[b-j,n-j]);if(n>9||a<3&&b<3)return null;
    const L=[[A,F],[B,G]].filter(([l])=>l[2][0]>0),z=sum(L.map(([l])=>zaehler(l))),N=nenner(A),fehlt=L.length<2&&(a<3?F:G);
    return {q:`${liste(D,[[a,F],[b,G]])} Du ziehst dreimal, ohne hinzusehen.${OHNE} Berechne mit dem Gegenereignis die Wahrscheinlichkeit dafür, dass beide Farben vorkommen.`,sol:['Das Gegenereignis heißt „dreimal dieselbe Farbe“.',...(fehlt?[`Dreimal ${fehlt[2]} geht nicht, denn davon gibt es nur 2. Übrig bleibt ${L[0][1][1].repeat(3)}.`]:[`Dazu gehören ${und(L.map(([,f])=>f[1].repeat(3)))}.`]),...bruch('P(\\overline{E})',z,N,...L.map(([l])=>mal(l)).slice(0,L.length>1?0:1),...(L.length>1?[L.map(([l])=>mal(l)).join('+'),L.map(([l])=>q(zaehler(l),N)).join('+')]:[])),...kette('P(E)','1-'+kurz(z,N),kurz(N-z,N))],e:{p:[N-z,N]}}}
  const l=[0,1,2].map(j=>[b-j,n-j]),z=zaehler(l),N=nenner(l);if(b<3||n>9)return null;
  return {q:`${liste(D,[[a,F],[b,G]])} Du ziehst dreimal, ohne hinzusehen.${OHNE} Berechne mit dem Gegenereignis die Wahrscheinlichkeit für mindestens eine ${F[0]} ${D[0]}.`,sol:[`Das Gegenereignis heißt „keine ${F[0]} ${D[0]}“. Dazu gehört nur der Pfad ${G[1].repeat(3)}.`,...pfad(`P(${G[1].repeat(3)})`,l),...kette('P(E)','1-'+kurz(z,N),kurz(N-z,N))],e:{p:[N-z,N]}};
},
C06:(R,d,i)=>{
  const [F,G]=R.shuffle(FARBEN),D=DING[R.int(0,2)],gl=i%2===0;
  const IM='Mit Zurücklegen:',OM2='Ohne Zurücklegen:';
  if(d<2){
    const a=R.int(1+d,5),b=R.int(2,6),n=a+b,zweimal=!d,m=[[a,n],[zweimal?a:b,n]],o=[[a,n],[zweimal?a-1:b,n-1]],W=F[1]+(zweimal?F:G)[1],[z,N,y,M]=[zaehler(m),nenner(m),zaehler(o),nenner(o)],mehr=z*M>y*N;
    return {q:`${liste(D,[[a,F],[b,G]])}${ZWEI} Berechne die Wahrscheinlichkeit für ${zweimal?'zweimal '+F[2]:`zuerst ${F[2]} und dann ${G[2]}`}, einmal mit Zurücklegen und einmal ohne. Vergleiche.`,
      sol:[IM,...pfad(`P(${W})`,m),OM2,...(a===1&&zweimal?[`Nach dem ersten Zug ist keine ${F[0]} ${D[0]} mehr da. Zweimal ${F[2]} ist unmöglich.`,S(`P(${W})=0`)]:pfad(`P(${W})`,o)),zweimal?`Ohne Zurücklegen ist es unwahrscheinlicher, weil beim zweiten Zug eine ${F[0]} ${D[0]} fehlt.`:`Ohne Zurücklegen ist es wahrscheinlicher, weil alle ${G[0].slice(0,-1)}en ${D[0]}n noch da sind, aber insgesamt eine ${D[0]} fehlt.`],e:{m:[z,N],o:[y,M],mehr:mehr?'mit':'ohne'}};
  }
  const r=R.int(2,6);
  return {q:`${D[1]} $n$ ${D[0]}n. Genau ${r} davon sind ${F[2].toLowerCase()}, die anderen sind ${G[2].toLowerCase()}. Es gilt $n>${r}$.${ZWEI} Ist ${gl?'zweimal '+F[2]:`zuerst ${F[2]} und dann ${G[2]}`} mit oder ohne Zurücklegen wahrscheinlicher? Begründe für jedes $n$.`,
    sol:gl?[`Mit Zurücklegen: $${q(r,'n')}\\cdot ${q(r,'n')}$`,`Ohne Zurücklegen: $${q(r,'n')}\\cdot ${q(r-1,'n-1')}$`,'Der erste Faktor ist gleich. Vergleiche die zweiten.',S(`${q(r,'n')}-${q(r-1,'n-1')}=${q(`${r}(n-1)-${r===2?'':r-1}n`,'n(n-1)')}`),S(`=${q('n-'+r,'n(n-1)')}`),`Weil $n>${r}$ ist, ist die Differenz größer als $0$. Mit Zurücklegen ist es immer wahrscheinlicher.`]:
      [`Mit Zurücklegen: $${q(r,'n')}\\cdot ${q('n-'+r,'n')}$`,`Ohne Zurücklegen: $${q(r,'n')}\\cdot ${q('n-'+r,'n-1')}$`,'Der erste Faktor ist gleich. Vergleiche die zweiten.','Beide haben denselben Zähler. Der Nenner $n-1$ ist kleiner als $n$, der Bruch ist deshalb größer.','Ohne Zurücklegen ist es immer wahrscheinlicher.'],e:{r,mehr:gl?'mit':'ohne'}};
},
/* ---- Vierfeldertafel ---- */
D01:(R,d,i)=>{
  const T=TAF[i%8];
  if(d===0){const [a,b,c,e]=ziffern(R,R.pick([30,40,50]),3);
    return {q:`Ergänze die Summen in der Vierfeldertafel.\n${ausAB(T)}`,blatt:tafel(a,b,c,e,{r:[null,null],c:[null,null],n:null}),
      sol:['Addiere in jeder Zeile und in jeder Spalte.',`Zeilen: $${a}+${b}=${a+b}$ und $${c}+${e}=${c+e}$`,`Spalten: $${a}+${c}=${a+c}$ und $${b}+${e}=${b+e}$`,`Insgesamt: $${a+b}+${c+e}=${a+b+c+e}$`],graph:tafel(a,b,c,e,{neu:'rand'}),e:{v:[a,b,c,e]}}}
  if(d===1){const N=R.pick([60,80,100,120]),[a,b,c,e]=ziffern(R,N,6);
    return {q:`Von ${N} ${T[0]} haben ${a+b} ${T[3]} $(A)$ und ${a+c} ${T[4]} $(B)$. ${a} haben beides. Fülle die Vierfeldertafel vollständig aus.`,blatt:tafel(null,null,null,null,{r:[null,null],c:[null,null],n:null}),
      sol:[`Trage ein: $${a}$ innen, $${a+b}$ und $${a+c}$ am Rand, $${N}$ unten rechts.`,`Nur ${T[3]} haben $${a+b}-${a}=${b}$.`,`Nur ${T[4]} haben $${a+c}-${a}=${c}$.`,`${gross(kein(T[3]))} haben $${N}-${a+b}=${c+e}$.`,`Keines von beiden haben $${c+e}-${c}=${e}$.`,`${gross(kein(T[4]))} haben $${N}-${a+c}=${b+e}$.`],graph:tafel(a,b,c,e),e:{v:[a,b,c,e]}}}
  const N=R.pick([200,300,400,500]),p=R.int(4,14)*5,r=R.int(4,14)*5,A=N*p/100,B=N*r/100,e=R.int(3,12)*5,c=N-A-e,a=B-c,b=A-a;if(p===r||a<5||b<5||c<5||new Set([a,b,c,e]).size<4)return null;
  return {q:`Von ${N} ${T[0]} haben $${p}\\,\\%$ ${T[3]} $(A)$ und $${r}\\,\\%$ ${T[4]} $(B)$. ${e} haben keines von beiden. Fülle die Vierfeldertafel mit Anzahlen aus.`,blatt:tafel(null,null,null,null,{r:[null,null],c:[null,null],n:null}),
    sol:[`${gross(T[3])} haben $${N}\\cdot ${q(p,100)}=${A}$.`,`${gross(T[4])} haben $${N}\\cdot ${q(r,100)}=${B}$.`,`${gross(kein(T[3]))} haben $${N}-${A}=${N-A}$.`,`Keines von beiden haben $${e}$. Nur ${T[4]} haben $${N-A}-${e}=${c}$.`,`Beides haben $${B}-${c}=${a}$.`,`Nur ${T[3]} haben $${A}-${a}=${b}$.`,`${gross(kein(T[4]))} haben $${N}-${B}=${N-B}$.`],graph:tafel(a,b,c,e),e:{v:[a,b,c,e]}};
},
D02:(R,d,i)=>{
  const T=TAF[(i>>1)%8],v=ziffern(R,R.pick([20,40,50,80,100]),2),N=sum(v),f=i%4,Z=['A\\cap B','A\\cap '+NB,NA+'\\cap B',NA+'\\cap '+NB][f],F=`$\\overline{A}$`;
  const wort=[`${T[3]} und ${T[4]}`,`${T[3]}, aber ${kein(T[4])}`,`${T[4]}, aber ${kein(T[3])}`,`weder ${T[3]} noch ${T[4]}`][f],wo=`${f<2?'$A$':'$\\overline{A}$'} und der Spalte ${f%2?'$\\overline{B}$':'$B$'}`;
  const dreh=d===2?R.int(1,3):0,zz=dreh&1?[1,0]:[0,1],ss=dreh&2?[1,0]:[0,1],bild={art:'tafel',z:zz.map(j=>['A','!A'][j]),s:ss.map(j=>['B','!B'][j]),v:zz.map(j=>ss.map(k=>v[2*j+k])),ohne:1};
  return {q:d?`${ausAB(T)}\n${gezogen(T)} Mit welcher Wahrscheinlichkeit hat ${T[2]} ${wort}?`:`Berechne $P(${Z})$.\n${ausAB(T)} ${gezogen(T)}`,blatt:bild,
    sol:[...(d?[`Gesucht ist $${Z}$.`]:[]),`Insgesamt sind es $${bild.v.flat().join('+')}=${N}$.`,`In der Zeile ${wo} steht $${v[f]}$.`,...bruch(`P(${Z})`,v[f],N)],e:{p:[v[f],N],Z,v,f}};
},
D03:(R,d,i)=>{
  const T=TAF[(i>>1)%8],v=ziffern(R,R.pick([20,40,50,80,100]),2),N=sum(v),bild={art:'tafel',z:['A','!A'],s:['B','!B'],v:[v.slice(0,2),v.slice(2)],ohne:1},[a,b,c,e]=v;
  const auf=(Z,w,x)=>{const g=v.filter((_,j)=>j!==x),z=sum(g),f=['beides haben','nur '+T[3]+' haben','nur '+T[4]+' haben','keines von beiden haben'][x];return [`Nicht dazu gehören nur die ${v[x]}, die ${f}.`,...bruch(`P(${Z})`,z,N,`\\frac{${N}-${v[x]}}{${N}}`)]};
  if(d===0)return {q:`Berechne $P(A\\cup B)$.\n${ausAB(T)} ${gezogen(T)}`,blatt:bild,sol:[`Insgesamt sind es $${a}+${b}+${c}+${e}=${N}$.`,'Dazu gehören alle Felder mit $A$ oder mit $B$, auch das gemeinsame.',...bruch('P(A\\cup B)',a+b+c,N,`\\frac{${a}+${b}+${c}}{${N}}`)],e:{p:[a+b+c,N],x:3,v}};
  if(d===1){const [w,Z,x]=[[`mindestens eines von beiden nicht`,NA+'\\cup '+NB,0],[`${T[3]} oder ${T[4]}`,'A\\cup B',3],[`${T[3]} oder ${kein(T[4])}`,'A\\cup '+NB,2]][i%3];
    return {q:`${ausAB(T)}\n${gezogen(T)} Mit welcher Wahrscheinlichkeit hat ${T[2]} ${w}?${i%3?AUCH:''}`,blatt:bild,sol:[`Insgesamt sind es $${a}+${b}+${c}+${e}=${N}$. Gesucht ist $P(${Z})$.`,...auf(Z,w,x)],e:{p:[N-v[x],N],x,v}}}
  const nur=i%2===0,z=nur?b+c:2*a+b+c;if(!nur&&z>=N)return null;
  return {q:`Jemand berechnet die Wahrscheinlichkeit für „$A$ oder $B$ oder beides“ als $${q(z,N)}$.\n${ausAB(T)} ${gezogen(T)} Finde den Fehler und rechne richtig.`,blatt:bild,
    sol:[nur?`$${b}+${c}=${z}$ zählt nur die Felder mit genau einem Merkmal. Die ${a} mit beiden Merkmalen fehlen.`:`$${a+b}+${a+c}=${z}$ ist die Summe der Zeile $A$ und der Spalte $B$. Die ${a} mit beiden Merkmalen sind doppelt gezählt.`,...bruch('P(A\\cup B)',a+b+c,N,`\\frac{${a}+${b}+${c}}{${N}}`)],e:{p:[a+b+c,N],x:3,v,fehler:nur?'fehlt':'doppelt'}};
},
D04:(R,d,i)=>{
  const SATZ='P(A)+P(B)-P(A\\cap B)';
  if(d===0){const a=R.int(2,11)*5,b=R.int(2,11)*5;if(a+b>=100||a===b)return null;const k=komma(a/100),l=komma(b/100),s=rund((a+b)/100);
    return {q:`Die Ereignisse $A$ und $B$ können nicht gleichzeitig eintreten. Es gilt $P(A)=${k}$ und $P(B)=${l}$. Berechne $P(A\\cup B)$ mit dem Additionssatz.`,sol:['Beide zugleich geht nicht, also ist $P(A\\cap B)=0$.',...kette('P(A\\cup B)',SATZ,k+'+'+l+'-0',komma(s))],e:{p:s}}}
  if(d===1){const a=R.int(5,15)*5,b=R.int(5,15)*5,c=R.int(2,12)*5,s=a+b-c;if(c>=a||c>=b||s>=100||a===b)return null;
    const [t,f]=[['Ein Gast in der Mensa nimmt mit der Wahrscheinlichkeit $X$ einen Salat, mit $Y$ einen Nachtisch und mit $Z$ beides.','Salat oder Nachtisch oder beides'],['Ein Brief enthält mit der Wahrscheinlichkeit $X$ eine Rechnung, mit $Y$ Werbung und mit $Z$ beides.','Rechnung oder Werbung oder beides'],['An einem Ferientag scheint mit der Wahrscheinlichkeit $X$ die Sonne, mit $Y$ weht Wind und mit $Z$ beides.','Sonne oder Wind oder beides'],['Ein Kunde kauft mit der Wahrscheinlichkeit $X$ Brot, mit $Y$ Kuchen und mit $Z$ beides.','Brot oder Kuchen oder beides']][i%4],[k,l,m]=[a,b,c].map(v=>komma(v/100));
    return {q:`${t.replace('$X$',`$${k}$`).replace('$Y$',`$${l}$`).replace('$Z$',`$${m}$`)} Berechne mit dem Additionssatz die Wahrscheinlichkeit für „${f}“.`,sol:['In der Summe ist „beides“ doppelt enthalten. Ziehe es einmal ab.',...kette('P(A\\cup B)',SATZ,k+'+'+l+'-'+m,komma(rund((a+b)/100))+'-'+m,komma(s/100))],e:{p:s/100}}}
  const n=R.int(5,13),a=R.int(1,n-2),b=R.int(a+1,n-1),[x,y]=i%2?['B','A']:['A','B'];
  return {q:`Immer wenn $${x}$ eintritt, tritt auch $${y}$ ein. Es gilt $P(${x})=${q(a,n)}$ und $P(${y})=${q(b,n)}$. Berechne $P(A\\cup B)$ mit dem Additionssatz und erkläre, warum $P(A)+P(B)$ falsch ist.`,
    sol:[`$${x}$ liegt ganz in $${y}$. Beide zusammen treten also genau dann ein, wenn $${x}$ eintritt: $P(A\\cap B)=${q(a,n)}$`,...kette('P(A\\cup B)',SATZ,x==='A'?`${q(a,n)}+${q(b,n)}-${q(a,n)}`:`${q(b,n)}+${q(a,n)}-${q(a,n)}`,q(b,n),kurz(b,n)),`$P(A)+P(B)$ zählt alles doppelt, was zu $${x}$ gehört.`],e:{p:[b,n]}};
},
D05:(R,d,i)=>{
  if(d===0){const c=R.int(1,8)*5,a=c+R.int(1,9)*5,b=c+R.int(1,9)*5,s=a+b-c;if(s>=100||a===b)return null;const [k,l,m]=[a,b,s].map(v=>komma(v/100));
    return {q:`Es gilt $P(A)=${k}$, $P(B)=${l}$ und $P(A\\cup B)=${m}$. Berechne $P(A\\cap B)$.`,sol:[S('P(A\\cup B)=P(A)+P(B)-P(A\\cap B)'),'Stelle den Additionssatz nach $P(A\\cap B)$ um.',...kette('P(A\\cap B)','P(A)+P(B)-P(A\\cup B)',k+'+'+l+'-'+m,komma(rund((a+b)/100))+'-'+m,komma(c/100))],e:{x:c/100}}}
  const T=TAF[i%8];
  if(d===1){const N=R.pick([60,80,90,120,150]),[a,b,c,e]=ziffern(R,N,5);
    return {q:`Von ${N} ${T[0]} haben ${a+b} ${T[3]} und ${a+c} ${T[4]}. ${e} haben keines von beiden. Wie viele haben beides?`,sol:[`Mindestens eines von beiden haben $${N}-${e}=${N-e}$.`,`In der Summe sind alle mit beidem doppelt gezählt: $${a+b}+${a+c}=${2*a+b+c}$`,`Zu viel gezählt sind $${2*a+b+c}-${N-e}=${a}$.`,`${a} haben beides.`],e:{x:a}}}
  const x=R.int(1,8)*5,u=R.int(1,10)*5,w=R.int(1,10)*5,g=u+w;if(x+g>=100||u===w)return null;const [A,B]=[x+u,x+w],k=v=>komma(rund(v/100));
  return {q:`${gezogen(T).replace(' wird zufällig ausgewählt.','')} hat mit der Wahrscheinlichkeit $${k(A)}$ ${T[3]} und mit der Wahrscheinlichkeit $${k(B)}$ ${T[4]}. Die Wahrscheinlichkeit für genau eines von beiden beträgt $${k(g)}$. Berechne die Wahrscheinlichkeit $x$ für beides.`,
    sol:['In $P(A)+P(B)$ kommt „genau eines“ einmal vor und „beides“ zweimal.',S(`${k(g)}+2x=${k(A)}+${k(B)}`),S(`${k(g)}+2x=${k(A+B)}${STR}-${k(g)}`),S(`2x=${k(2*x)}${STR}{:}\\,2`),S(`x=${k(x)}`),`Die Wahrscheinlichkeit für beides beträgt $${k(x)}$.`],e:{x:x/100}};
},
/* ---- Zufallsgrößen ---- */
E01:(R,d,i)=>{
  const F=R.shuffle(FARBEN).slice(0,3);
  if(d===0){const x=R.shuffle(werte(R,3,-3,9)),P=v=>v<0?`verlierst du ${stueck(-v,'Punkt','Punkte')}`:v?`bekommst du ${stueck(v,'Punkt','Punkte')}`:'bekommst du keinen Punkt';if(x.every(v=>v>=0))return null;
    return {q:`Ein Glücksrad zeigt ${und(F.map(f=>f[2]+' ('+f[1]+')')).replace(' und ',' oder ')}. Bei ${F[0][2]} ${P(x[0])}, bei ${F[1][2]} ${P(x[1])} und bei ${F[2][2]} ${P(x[2])}. Die Zufallsgröße $X$ gibt die Punkte an. Gib zu jedem Ergebnis den Wert von $X$ an.`,sol:['Gehe die Farben einzeln durch. Verlorene Punkte bekommen ein Minus.',...F.map((f,j)=>S(`X(${f[1]})=${x[j]}`))],e:{w:F.map((f,j)=>[f[1],x[j]]),m:null}}}
  if(d===1){
    const n=R.int(5,9),c=R.int(2,n-1),t=R.int(3,5),a=i%3;
    const [s,f,erkl]=a===0?[`Auf einer Karte steht eine Zahl von 1 bis ${n}. Die Zufallsgröße $X$ gibt an, wie weit die Zahl von ${c} entfernt ist.`,v=>Math.abs(v-c),'Der Abstand ist nie negativ.']:a===1?[`Auf einer Karte steht eine Zahl von 1 bis ${n}. Die Zufallsgröße $X$ gibt den Rest beim Teilen durch ${t} an.`,v=>v%t,'Teile jede Zahl und notiere nur den Rest.']:[`Auf einer Karte steht eine Zahl von 1 bis ${n}. Ist sie größer als ${c}, bekommst du die Zahl als Punkte, sonst bekommst du ${stueck(t,'Punkt','Punkte')}. Die Zufallsgröße $X$ gibt die Punkte an.`,v=>v>c?v:t,`Bis ${c} gilt immer derselbe Wert.`],W=fakt(n).map(f),m=[...new Set(W)].sort((a,b)=>a-b);
    if(m.length<2||a===1&&n<t)return null;
    return {q:s+' Gib alle Werte an, die $X$ annehmen kann.',sol:[erkl,`Für 1 bis ${n} entstehen nacheinander die Werte ${und(W)}.`,'Doppelte Werte zählen nur einmal. Die Menge der Werte ist:',S(menge(m))],e:{w:[[1,W[0]],[n,W.at(-1)]],m}}}
  const x=werte(R,4,1,9),ja=i%3===2,k=R.int(0,2),L=F.map((f,j)=>[f,j===k&&!ja?[x[j],x[3]]:[j===2&&R.int(0,1)?0:x[j]]]),n=sum(L.map(l=>l[1].length)),p=v=>v===1?'1 Punkt':v+' Punkte';if(L[k][1][0]===0&&!ja)return null;
  return {q:`Ein Los ist ${und(F.map(f=>f[2].toLowerCase()+' ('+f[1]+')')).replace(' und ',' oder ')}. ${L.map(([f,l])=>`${f[2]}e`.replace('Rote','Rote')+` Lose bringen ${l.length>1?l[0]+' oder '+p(l[1]):l[0]?p(l[0]):'keinen Punkt'}.`).join(' ')} Notiert wird nur die Farbe. Lässt sich die Punktzahl $X$ damit eindeutig angeben? Gib eine passende Ergebnismenge an.`,
    sol:ja?['Zu jeder Farbe gehört genau eine Punktzahl. Die Farbe reicht aus.',S(OM+menge(F.map(f=>f[1]))),`Die Ergebnismenge hat ${n} Ergebnisse.`]:[`${F[k][2]} gehört zu zwei verschiedenen Punktzahlen. Die Farbe allein reicht nicht.`,`Unterscheide bei ${F[k][2]} nach der Punktzahl.`,S(OM+menge(L.flatMap(([f,l])=>l.length>1?l.map(v=>f[1]+'_'+v):[f[1]]))),`Die Ergebnismenge hat ${n} Ergebnisse.`],e:{ja:+ja,n}};
},
E02:(R,d,i)=>{
  const tab=(x,p)=>({art:'verteilung',x,p});
  if(d===0){const n=R.pick([4,5,6,8,10]),x=werte(R,3,0,9),f=[R.int(1,n-2),R.int(1,n-2)];f.push(n-f[0]-f[1]);if(f[2]<1||new Set(f).size===1)return null;
    const l=x.flatMap((v,j)=>Array(f[j]).fill(v)),D=i%2?`Auf ${n} gleich großen Feldern eines Glücksrads stehen die Punktzahlen ${und(l)}.`:`Auf ${n} Karten stehen die Punktzahlen ${und(l)}. Du ziehst eine Karte, ohne hinzusehen.`;
    return {q:`${D} Die Zufallsgröße $X$ gibt die Punktzahl an. Stelle die Wahrscheinlichkeitsverteilung von $X$ in einer Tabelle dar.`,sol:['Zähle, wie oft jeder Wert vorkommt, und teile durch '+n+'.',...x.map((v,j)=>S(PX(v)+'='+q(f[j],n)+(kurz(f[j],n)!==q(f[j],n)?'='+kurz(f[j],n):'')))],graph:tab(x,f.map(v=>[v,n])),e:{x,p:f.map(v=>[v,n])}}}
  if(d===1){const x=werte(R,3,0,8),p=zehntel(R,4),z=R.shuffle([0,0,1,2]),N=['a','b','c','d'],P=x.map((_,j)=>p.filter((_,k)=>z[k]===j)),D=v=>v===1?'1 Punkt':v?v+' Punkte':'keinen Punkt';
    return {q:`Ein Glücksrad hat die Felder $a$, $b$, $c$ und $d$ mit den Wahrscheinlichkeiten $${dez(p[0])}$, $${dez(p[1])}$, $${dez(p[2])}$ und $${dez(p[3])}$ in dieser Reihenfolge. ${x.map((v,j)=>[v,N.filter((_,k)=>z[k]===j)]).map(([v,l])=>`Für ${und(l.map(S))} gibt es ${l.length>1?'jeweils ':''}${D(v)}.`).join(' ')} Stelle die Wahrscheinlichkeitsverteilung der Punktzahl $X$ in einer Tabelle dar.`,
      sol:['Gehören zwei Felder zum selben Wert, addiere ihre Wahrscheinlichkeiten.',...x.map((v,j)=>S(PX(v)+'='+(P[j].length>1?P[j].map(dez).join('+')+'=':'')+dez(sum(P[j]))))],graph:vert(x,P.map(sum)),e:{x,p:P.map(l=>[sum(l),10])}}}
  const n=R.pick([3,4,5]),a=i%3,f=[(u,v)=>Math.abs(u-v),Math.max,Math.min][a],t=['den Unterschied der beiden Zahlen (größere minus kleinere)','die größere der beiden Zahlen (bei zwei gleichen diese Zahl)','die kleinere der beiden Zahlen (bei zwei gleichen diese Zahl)'][a].replace('größere minus kleinere','ohne Vorzeichen'),x=[...new Set(PAARE(n).map(p=>f(...p)))].sort((u,v)=>u-v),L=x.map(v=>PAARE(n).filter(p=>f(...p)===v));
  const bau=(i>>1)%2?RAEDER(n):`In zwei Schachteln liegen je ${n} Karten mit den Zahlen 1 bis ${n}. Du ziehst aus jeder Schachtel eine Karte, ohne hinzusehen.`;
  return {q:`${bau} Die Zufallsgröße $X$ gibt ${t} an. Stelle die Wahrscheinlichkeitsverteilung von $X$ in einer Tabelle dar.`,
    sol:[`Es gibt $${n}\\cdot ${n}=${n*n}$ gleich wahrscheinliche Paare. Zähle für jeden Wert, wie viele passen.`,...x.map((v,j)=>`$X=${v}$: ${stueck(L[j].length,'Paar','Paare')}, ${L[j].length<4?'nämlich $'+L[j].map(p=>paar(...p)).join(',\\ ')+'$':'zum Beispiel $'+paar(...L[j][0])+'$ und $'+paar(...L[j].at(-1))+'$'}`),...x.map((v,j)=>S(PX(v)+'='+q(L[j].length,n*n)))],graph:tab(x,L.map(l=>[l.length,n*n])),e:{x,p:L.map(l=>[l.length,n*n])}};
},
E03:(R,d,i)=>{
  if(d<2){const k=R.int(4,5),x=werte(R,k,d?-3:0,d?7:9),p=zehntel(R,k);
    const u=R.int(0,k-2),o=R.int(u+1,k-1),[t,f]=d?[[`${x[u]}<X\\leq ${x[o]}`,v=>v>x[u]&&v<=x[o]],[`${x[u]}\\leq X<${x[o]}`,v=>v>=x[u]&&v<x[o]],[`X\\geq ${x[u]}`,v=>v>=x[u]],[`X<${x[o]}`,v=>v<x[o]]][i%4]:i%2?[`X\\leq ${x[1]}`,v=>v<=x[1]]:[`X=${x[u+1]}`,v=>v===x[u+1]];
    const m=x.filter(f),l=m.map(v=>p[x.indexOf(v)]);if(m.length===k||d&&m.length<2)return null;
    return {q:`Die Tabelle zeigt die Wahrscheinlichkeitsverteilung der Zufallsgröße $X$.\nBerechne $P(${t})$.`,blatt:vert(x,p),sol:[m.length>1?`Diese Werte gehören dazu: $${m.join(',\\ ')}$`:`Lies in der Spalte $${m[0]}$ ab.`,...kette(`P(${t})`,l.map(dez).join('+'),dez(sum(l)))],e:{p:sum(l)/10}}}
  const a=R.int(1,4),b=a+R.int(1,2),c=b+R.int(2,3),s=[R.int(5,30),0,0];s[1]=s[0]+R.int(10,35);s[2]=s[1]+R.int(10,30);if(s[2]>=99)return null;const [x,y,z]=[a,b,c],K=s.map(v=>komma(v/100)),PL=v=>`P(X\\leq ${v})`;
  const [t,o,w,g]=[[`${x+1}\\leq X<${z+1}`,2,0,`Gesucht sind die Werte von ${x+1} bis ${z}.`],[`X>${y}`,3,1,`Gesucht sind alle Werte ab ${y+1}. Alle Werte zusammen haben die Wahrscheinlichkeit $1$.`],[`${y}<X\\leq ${z}`,2,1,`Gesucht sind die Werte von ${y+1} bis ${z}.`],[`${x}<X<${z+1}`,2,0,`Gesucht sind die Werte von ${x+1} bis ${z}.`]][i%4],ob=o===3?100:s[o],e=rund((ob-s[w])/100);
  return {q:`Die Zufallsgröße $X$ nimmt nur ganze Zahlen an. Es gilt $${PL(x)}=${K[0]}$, $${PL(y)}=${K[1]}$ und $${PL(z)}=${K[2]}$. Berechne $P(${t})$.`,sol:[g,...kette(`P(${t})`,(o===3?'1':PL(z))+'-'+PL([x,y][w]),(o===3?'1':K[2])+'-'+K[w],komma(e))],e:{p:e}};
},
E04:(R,d,i)=>{
  if(d<2){const k=d?4:R.int(3,4),a=R.int(1,3),x=d?werte(R,k,-4,6):fakt(k).map(v=>v-1+a),p=zehntel(R,k);if(d&&(x[0]>=0||x.includes(-1)||x.includes(0)||x.every((v,j)=>!j||v===x[j-1]+1)))return null;
    return {q:'Zeichne die Wahrscheinlichkeitsverteilung als Stabdiagramm.\nDie Tabelle zeigt die Verteilung der Zufallsgröße $X$.',blatt:vert(x,p),sol:['Nach rechts trägst du die Werte von $X$ ab, nach oben die Wahrscheinlichkeiten.',d?'Die Werte haben Lücken. Auch eine Zahl ohne Stab bekommt ihren Platz auf der Achse.':'Zeichne über jedem Wert einen senkrechten Stab.'],graph:{art:'stab',x,p:p.map(v=>v/10)},e:{x,p}}}
  const x=werte(R,4,1,8),p=zehntel(R,4),K=p.map((_,j)=>sum(p.slice(0,j+1)));
  return {q:`Die Zufallsgröße $X$ kann nur die Werte ${und(x)} annehmen. Es gilt $P(X\\leq ${x[0]})=${dez(K[0])}$, $P(X\\leq ${x[1]})=${dez(K[1])}$ und $P(X\\leq ${x[2]})=${dez(K[2])}$. Zeichne die Wahrscheinlichkeitsverteilung als Stabdiagramm.`,
    sol:['Berechne zuerst die einzelnen Wahrscheinlichkeiten.',S(PX(x[0])+'='+dez(p[0])),...[1,2].map(j=>S(PX(x[j])+'='+dez(K[j])+'-'+dez(K[j-1])+'='+dez(p[j]))),S(PX(x[3])+'=1-'+dez(K[2])+'='+dez(p[3]))],graph:{art:'stab',x,p:p.map(v=>v/10)},e:{x,p}};
},
/* ---- Erwartungswert und faire Spiele ---- */
F01:(R,d,i)=>{
  if(d<2){const k=d?3:R.int(2,3),x=werte(R,k,d?-5:0,d?8:12),p=zehntel(R,k);if(d&&(x[0]>=0||x[2]<=0))return null;
    return {q:'Berechne den Erwartungswert $E(X)$.\nDie Tabelle zeigt die Wahrscheinlichkeitsverteilung der Zufallsgröße $X$.',blatt:vert(x,p),sol:['Multipliziere jeden Wert mit seiner Wahrscheinlichkeit und addiere alles.',...ewZeilen('E(X)',x,p)],e:{E:erw(x,p)}}}
  const x=werte(R,3,2,15),p=zehntel(R,3),[s,w,u]=[['Der Versand eines Pakets kostet je nach Größe A, B oder C Euro.','kostet ein Paket','Im Mittel kostet ein Paket'],['Eine Fahrt mit dem Leihroller kostet A, B oder C Euro.','kostet eine Fahrt','Im Mittel kostet eine Fahrt'],['Ein Teil im Flohmarktregal kostet A, B oder C Euro.','kostet ein Teil','Im Mittel kostet ein Teil'],['Eine Reparatur im Fahrradladen kostet A, B oder C Euro.','kostet eine Reparatur','Im Mittel kostet eine Reparatur']][i%4];
  return {q:`${s.replace('A',x[0]).replace('B',x[1]).replace('C',x[2])} Mit der Wahrscheinlichkeit $${dez(p[0])}$ ${w} höchstens ${x[0]} Euro, mit der Wahrscheinlichkeit $${dez(p[0]+p[1])}$ höchstens ${x[1]} Euro. Berechne den Erwartungswert der Kosten.`,
    sol:['Berechne zuerst die einzelnen Wahrscheinlichkeiten.',S(PX(x[0])+'='+dez(p[0])),S(PX(x[1])+'='+dez(p[0]+p[1])+'-'+dez(p[0])+'='+dez(p[1])),S(PX(x[2])+'=1-'+dez(p[0]+p[1])+'='+dez(p[2])),...ewZeilen('E(X)',x,p),`${u} $${euro(erw(x,p))}$ Euro.`],e:{E:erw(x,p)}};
},
F02:(R,d,i)=>{
  const [D,pro,viele]=[['Ein Glücksrad','Drehung','Drehungen'],['Ein Spielautomat','Runde','Runden'],['Eine Losbude','Ziehung','Ziehungen'],['Ein Würfelspiel','Runde','Runden']][i%4];
  if(d===0){const v=R.int(3,12)*2,p=R.int(1,9),E=v*p/10;if(E%1||E<2)return null;
    const soll=`Bei vielen ${viele} bekommst du im Durchschnitt ${E} Punkte pro ${pro}.`;
    return {q:`${D} gibt dir bei jeder ${pro} entweder 0 oder ${v} Punkte. Der Erwartungswert beträgt ${E} Punkte. Erkläre, was die Zahl ${E} bedeutet. Kannst du bei einer einzelnen ${pro} genau ${E} Punkte bekommen?`,sol:[soll,`Möglich sind bei einer einzelnen ${pro} nur 0 oder ${v} Punkte, nie genau ${E}.`],e:{w:soll,opt:R.shuffle([soll,`Am häufigsten bekommst du ${E} Punkte.`,`Bei jeder ${pro} bekommst du mindestens ${E} Punkte.`])}}}
  if(d===1){const a=R.int(6,9),v=R.int(1,8)*5,E=v*(10-a)/10;
    return {q:`${D} zahlt mit der Wahrscheinlichkeit $${dez(a)}$ nichts aus und sonst ${v} Euro. Berechne den Erwartungswert der Auszahlung und vergleiche ihn mit dem häufigsten Betrag.`,sol:[S(`P(\\text{${v} Euro})=1-${dez(a)}=${dez(10-a)}`),...kette('E(X)',`0\\cdot ${dez(a)}+${v}\\cdot ${dez(10-a)}`,komma(E)),`Am häufigsten gibt es $0$ Euro, denn das hat die größte Wahrscheinlichkeit. Im Durchschnitt sind es aber $${euro(E)}$ Euro pro ${pro}.`],e:{E,h:0}}}
  const x=werte(R,3,0,12),p=zehntel(R,3),E=erw(x,p),o=sum(p.filter((_,j)=>x[j]>E));if(o===5||x.includes(E))return null;const m=x.filter(v=>v>E);
  return {q:`Jemand behauptet: „Die Wahrscheinlichkeit, mehr als den Erwartungswert zu bekommen, ist immer $0{,}5$.“\nPrüfe das an dieser Verteilung. Berechne dazu $E(X)$ und $P(X>E(X))$.`,blatt:vert(x,p),sol:[...ewZeilen('E(X)',x,p),`Größer als $${komma(E)}$ ${m.length>1?'sind':'ist'} nur ${und(m.map(v=>S(v)))}.`,...kette('P(X>E(X))',m.map(v=>dez(p[x.indexOf(v)])).join('+'),dez(o)),'Das ist nicht $0{,}5$. Die Behauptung ist falsch.'],e:{E,o:o/10}};
},
F03:(R,d,i)=>{
  const s=R.int(2,6),D=['Ein Los kostet','Eine Drehung am Glücksrad kostet','Ein Wurf auf die Torwand kostet','Ein Spiel am Automaten kostet'][i%4],g=(a,v)=>S(`G_${a}=${v}`),Z=(v,ab)=>ab?v+'-'+ab+'-'+s:v+'-'+s;
  if(d===0){const a=R.int(s+1,15);return {q:`${D} ${s} Euro. Ausgezahlt werden entweder 0 oder ${a} Euro. Berechne für beide Fälle deinen Gewinn nach Abzug des Einsatzes.`,sol:['Ziehe den Einsatz von der Auszahlung ab.',g(1,`0-${s}=${-s}`),g(2,`${a}-${s}=${a-s}`),`Du verlierst ${s} Euro oder gewinnst ${a-s} Euro.`],e:{g:[-s,a-s],t:['0 Euro',a+' Euro']}}}
  if(d===1){const a=R.int(4,15),b=R.int(1,s+3);if(b===a)return null;
    return {q:`${D} ${s} Euro. Bei einem Hauptgewinn bekommst du den Einsatz zurück und zusätzlich ${a} Euro. Bei einem Trostpreis bekommst du insgesamt ${b} Euro, sonst nichts. Berechne für alle drei Fälle deinen Gewinn nach Abzug des Einsatzes.`,sol:[`Hauptgewinn: Ausgezahlt werden $${s}+${a}=${s+a}$ Euro.`,g(1,`${s+a}-${s}=${a}`),'Trostpreis:',g(2,`${b}-${s}=${b-s}`),'Sonst:',g(3,`0-${s}=${-s}`)],e:{g:[a,b-s,-s],t:['Hauptgewinn','Trostpreis','sonst']}}}
  const f=R.int(1,2),b=R.int(f+1,s+f+1),a=R.int(b+3,20);
  return {q:`${D} ${s} Euro. Ausgezahlt werden 0, ${b} oder ${a} Euro. Wenn du etwas ausgezahlt bekommst, behält der Anbieter davon ${f} Euro als Gebühr. Berechne für alle drei Fälle deinen Gewinn nach Abzug aller Kosten.`,sol:['Ohne Auszahlung gibt es keine Gebühr.',g(1,`0-${s}=${-s}`),'Sonst ziehst du Gebühr und Einsatz ab.',g(2,`${Z(b,f)}=${b-f-s}`),g(3,`${Z(a,f)}=${a-f-s}`)],e:{g:[-s,b-f-s,a-f-s],t:['0 Euro',b+' Euro',a+' Euro']}};
},
F04:(R,d,i)=>{
  const ende=(E,s)=>[...kette('E(G)','E(Z)-'+s,euro(E)+'-'+s,euro(rund(E-s))),fazit(rund(E-s))], AUS='$Z$ ist die Auszahlung, $G$ dein Gewinn nach Abzug des Einsatzes.';
  const ziel=[0,1,-1][i%3];
  if(d===0){const s=R.int(2,7),a=2*(s+ziel*R.int(1,2));if(a<2)return null;const E=a/2;
    return {q:`Ein Spiel kostet ${s} Euro. Du wirfst eine Münze. Bei ${['Kopf','Zahl'][i%2]} bekommst du ${a} Euro ausgezahlt, sonst nichts. Prüfe, ob das Spiel fair ist.`,sol:[AUS,...kette('E(Z)',`${a}\\cdot ${q(1,2)}+0\\cdot ${q(1,2)}`,E),...ende(E,s)],e:{E:E-s,w:vorteil(E-s)}}}
  if(d===1){const s=R.int(1,4),n=R.pick([10,20]),a=R.int(1,2),b=R.int(2,5),x=R.int(5,20),y=R.int(1,4),E=(a*x+b*y)/n;if(y>=x||Math.sign(rund(E-s))!==ziel||Math.abs(E-s)>1.5||(E*20)%1)return null;
    return {q:`Ein Los kostet ${s} Euro. Von ${n} gleich wahrscheinlichen Losen ${a===1?'zahlt eines':'zahlen zwei je'} ${x} Euro aus, ${b} Lose zahlen je ${y} Euro und die übrigen nichts. Prüfe, ob das Spiel fair ist.`,sol:[AUS,...kette('E(Z)',`\\frac{${a}\\cdot ${x}+${b}\\cdot ${y}+${n-a-b}\\cdot 0}{${n}}`,q(a*x+b*y,n),euro(E)),...ende(E,s)],e:{E:rund(E-s),w:vorteil(rund(E-s))}}}
  const s=R.int(3,9),p=R.int(6,9),a=s+R.int(1,4),E=rund(a*p/10),g=rund(E-s);if((i%3?Math.sign(g)!==-1:g!==0&&g<.1))return null;
  return {q:`Ein Spiel kostet ${s} Euro. Mit der Wahrscheinlichkeit $${dez(p)}$ bekommst du ${a} Euro ausgezahlt, sonst nichts. Der Anbieter wirbt: „Du gewinnst meistens, also lohnt es sich auf Dauer.“ Prüfe das mit dem Erwartungswert.`,sol:[AUS,...kette('E(Z)',`${a}\\cdot ${dez(p)}+0\\cdot ${dez(10-p)}`,euro(E)),...ende(E,s),g<0?'Die Werbung führt in die Irre: Du gewinnst zwar oft, aber immer nur wenig.':g?'Die Werbung stimmt hier.':'Die Werbung stimmt nicht: Auf Dauer bleibt dir nichts übrig.'],e:{E:g,w:vorteil(g)}};
},
F05:(R,d,i)=>{
  if(d===0){const n=R.pick([4,5,6,8,10]),s=R.int(1,6),a=n*s;if(a>40)return null;const [D,z]=[[`Ein Los gewinnt mit der Wahrscheinlichkeit $${q(1,n)}$. Dann zahlt es ${a} Euro aus, sonst nichts.`,'Ein Los'],[`Ein Glücksrad hat ${n} gleich große Felder. Bei einem Feld bekommst du ${a} Euro, bei den anderen nichts.`,'Eine Drehung']][i%2];
    return {q:`${D} Berechne den Einsatz, bei dem das Spiel fair ist.`,sol:['Fair ist der Einsatz $s$, der genauso groß ist wie die mittlere Auszahlung.',...kette('s',`${a}\\cdot ${q(1,n)}+0\\cdot ${q(n-1,n)}`,s),`${z} müsste ${s} Euro kosten.`],e:{s}}}
  if(d===1){const n=R.pick([8,10,12,16,20]),a=R.int(1,3),b=R.int(2,5),x=R.int(5,20),y=R.int(1,4),E=(a*x+b*y)/n,c=n-a-b;if(c<1||(E*4)%1||E<1)return null;
    return {q:`Ein Glücksrad hat ${n} gleich große Felder. ${a===1?'Ein Feld zahlt':['','','Zwei','Drei'][a]+' Felder zahlen je'} ${x} Euro aus, ${b} Felder zahlen je ${y} Euro und die übrigen nichts. Berechne den fairen Einsatz für eine Drehung.`,sol:[`Ohne Gewinn sind $${n}-${a}-${b}=${c}$ Felder.`,...kette('s',`\\frac{${a}\\cdot ${x}+${b}\\cdot ${y}+${c}\\cdot 0}{${n}}`,q(a*x+b*y,n),euro(E)),`Der faire Einsatz beträgt $${euro(E)}$ Euro.`],e:{s:E}}}
  const n=R.pick([3,6,7,9,11]),a=R.int(1,5),z=100*a,g=ggt(z,n),u=Math.floor(z/n);if(z%n===0)return null;const k=w=>z-w*n;
  return {q:`Von ${n} gleich wahrscheinlichen Karten zahlt eine ${a} Euro aus, die anderen zahlen nichts. Berechne den fairen Einsatz in Cent. Nenne auch die beiden ganzen Centbeträge direkt darunter und darüber und gib jeweils an, wer dort einen kleinen Vorteil hat.`,sol:[`${a} Euro sind ${z} Cent.`,S(`s=${z}\\cdot ${q(1,n)}=${q(z,n)}`),`Das liegt zwischen ${u} und ${u+1} Cent. Kein ganzer Centbetrag ist genau fair.`,`Bei ${u} Cent: $${q(z,n)}-${u}=${kurz(k(u),n)}>0$\nDu hast den Vorteil.`,`Bei ${u+1} Cent: $${q(z,n)}-${u+1}=-${kurz(-k(u+1),n)}<0$\nDer Anbieter hat den Vorteil.`],e:{s:[z,n],u,o:u+1}};
}
};
/* Kennzeichen der Rechnung: a) und b) haben nie dasselbe Ergebnis auf demselben Weg */
const gleich=t=>t.typ+JSON.stringify(t.e);
return {types,blocks,AB,...MTR.blatt({types,BAU,grund:['T1','T1','T13','T5'],gleich,AB,passt})};
})();
if(typeof module!=='undefined')module.exports=MT;
