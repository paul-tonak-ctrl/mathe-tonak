/* #16 · Bedingte Wahrscheinlichkeit, Klasse 11/12. Kennungen wie im Katalog (A01 …), gebaut ist der Kern. Festlegungen: regeln/bedingt.md
   Aufgabe: { typ, q (erste Zeile Auftrag oder ganzer Sachtext), sol (Zeilen), e (Ergebnisse für antworten.js), blatt (Bild zur Aufgabe), graph (Bild zur Lösung) }
   Bilder als Daten wie in wahrscheinlichkeit/gen.js: { art: 'tafel' | 'baum', … }, „!A“ ist A mit Strich darüber, [z, n] ein Bruch.
   Neue Typen immer HINTEN an die Liste types anhängen: Ihre Stelle steckt in der Blattnummer. */
var MT=(function(){
'use strict';
const MTR=typeof MTP!=='undefined'?MTP:require('../../shared/polynom.js');
/* Schreibweise der bedingten Wahrscheinlichkeit, nur hier festgelegt */
const P=(x,b)=>'P('+x+'\\mid '+b+')';
const blocks=['Gemischt','Bedingung erkennen','Baumdiagramme','Rückschlüsse','Tests und Fehlalarme','Unabhängigkeit','Fehlende Angaben'];
const AB=20, PAB=P('A','B'), PBA=P('B','A'), NA='\\overline{A}', NB='\\overline{B}', NK='\\overline{K}', NT='\\overline{T}';
const types=[
  [1,'A01','Bedingte Wahrscheinlichkeit aufschreiben',['Ergänze in Gedanken: „Unter allen …“','Frage dich bei jedem Satz: Was ist schon bekannt, was ist noch offen?','Stelle dir 100 Dinge vor und zähle sie für beide Aussagen ab.'],'Das zuerst genannte Merkmal ist nicht automatisch die Bedingung. Auf die Wörter „unter allen“ und „nur“ kommt es an.'],
  [1,'A02','Anteil in einer Gruppe berechnen',['Wer kommt für die Auswahl überhaupt infrage?','Die Größe der Gruppe steht nicht im Text. Du kannst sie ausrechnen.','Wer beide Merkmale hat, steckt in beiden Prozentzahlen.'],'Die Gesamtzahl ist hier nicht der richtige Nenner, denn ein Teil ist schon ausgeschlossen.'],
  [1,'A03','Aus der Vierfeldertafel berechnen',['Decke alles ab, was nicht zur Bedingung gehört.','Beide Brüche haben denselben Zähler.','„Mindestens eines“ sind drei der vier Felder.'],'Ein Feld durch die Summe aller vier Felder zu teilen, ergibt $P(A\\cap B)$ und nicht '+S0(PAB)+'.'],
  [1,'A04','Gegenereignis bei einer Bedingung',['Jeder in der Gruppe hat das Merkmal oder hat es nicht.','Nicht jede Angabe wird gebraucht.','Berechne beide Werte aus der Tafel und vergleiche.'],'Aus '+S0(PAB)+' folgt nichts über '+S0(P('A',NB))+'. Das ist eine ganz andere Gruppe.'],
  [2,'B01','Äste im Baumdiagramm lesen',['Gehe vom Start aus zuerst zu dem Merkmal, das schon bekannt ist.','Was ergeben die beiden Äste zusammen, die vom selben Punkt ausgehen?','Was ist auf dem Weg bis zum letzten Ast schon alles passiert?'],'An einem Ast in der zweiten Stufe steht nie eine Wahrscheinlichkeit für alle, sondern nur für die Gruppe davor.'],
  [2,'B02','Baumdiagramm aufstellen',['Welches Merkmal teilt alle in zwei Gruppen?','Die Zahlen aus der Tafel gehören nicht direkt an die Äste.','Hier steht $B$ vorne. Welche Anteile brauchst du dann in der zweiten Stufe?'],'Prüfe am Ende: Zwei Äste, die vom selben Punkt ausgehen, ergeben zusammen $1$.'],
  [2,'B03','Wahrscheinlichkeit für „und“ berechnen',['Stelle dir den Pfad im Baumdiagramm vor.','Welche Gruppe ist mit „den übrigen“ gemeint?','Eine der vier Angaben ist überflüssig.'],'$P(A)\\cdot P(B)$ ist nur richtig, wenn $A$ und $B$ unabhängig sind.'],
  [2,'B04','Gesamtwahrscheinlichkeit berechnen',['Wie viele Pfade führen zu $B$?','In einer der beiden Gruppen ist das Gegenteil angegeben.','Rechne mit Stückzahlen statt mit Prozenten.'],'Der Mittelwert der Prozentzahlen stimmt nur, wenn alle Gruppen gleich groß sind.'],
  [3,'C01','Von der Beobachtung zur Gruppe',['Du kennst schon das Ergebnis und suchst die Gruppe davor.','Wie groß ist der Anteil an allen, auf den die Beobachtung zutrifft?','Nutze von jeder Gruppe nur den Teil, auf den die Beobachtung zutrifft.'],'Der einzelne Pfad ist noch nicht das Ergebnis. Er muss mit allen Pfaden verglichen werden, die zur selben Beobachtung führen.'],
  [3,'C02','Baumdiagramm umkehren',['Die Wahrscheinlichkeiten der vier ganzen Pfade bleiben gleich.','Wie groß ist $P(B)$, wenn du alle Pfade mit $B$ nimmst?','Ein Pfad mit der Wahrscheinlichkeit $0$ kommt nie vor.'],'Die Zahlen an den Ästen einfach zu vertauschen, geht nicht. Auch die erste Stufe bekommt neue Werte.'],
  [3,'C04','Vertauschte Bedingung erkennen',['Zu welcher Gruppe gehört die Prozentzahl wirklich?','Rechne jeden Schritt selbst nach und vergleiche.','Schreibe beide Brüche untereinander. Worin unterscheiden sie sich?'],'Gleich viele mit beiden Merkmalen heißt nicht gleicher Anteil, denn die beiden Gruppen können verschieden groß sein.'],
  [4,'D01','Sensitivität und Spezifität',['Wie viele wurden in dieser Gruppe insgesamt getestet?','Im Text stehen die falschen Ergebnisse. Wie viele sind dann richtig?','Fehlalarme gibt es nur bei denen, die das Gesuchte nicht haben.'],'Die Sensitivität sagt nicht, wie sicher ein positives Ergebnis ist. Dafür wäre die Gruppe „Test positiv“ der Nenner.'],
  [4,'D02','Was bedeutet ein positiver Test?',['Zu den positiven Tests gehören auch die Fehlalarme.','Fülle in Gedanken eine Vierfeldertafel für 1000 Getestete.','Welche Gruppe ist viel größer: mit oder ohne das Gesuchte?'],'Ein Test, der fast jeden Fall findet, kann trotzdem viele Fehlalarme liefern.'],
  [4,'D03','Was bedeutet ein negativer Test?',['Wie viele Tests sind insgesamt negativ?','Auch wer das Gesuchte hat, kann ein negatives Ergebnis bekommen.','„Weniger als“ ist strenger als „höchstens“.'],'Der Anteil der übersehenen Fälle unter allen Fällen ist etwas anderes als ihr Anteil unter allen negativen Tests.'],
  [4,'D04','Wie häufig ist das Gesuchte?',['In welcher Gruppe gibt es mehr Fehlalarme?','Rechne beide Gruppen mit 1000 Getesteten durch.','Die Hälfte heißt: genauso viele richtige Treffer wie Fehlalarme.'],'Derselbe Test kann in zwei Gruppen ganz verschieden aussagekräftig sein.'],
  [5,'E01','Auf Unabhängigkeit prüfen',['Vergleiche zwei Zahlen: eine gegebene und eine berechnete.','Die Summen der Zeile und der Spalte brauchst du zuerst.','Zähle für $A$, für $B$ und für beides die passenden Zahlen.'],'Auch ein kleiner Unterschied heißt: abhängig. Hier wird nicht gerundet.'],
  [5,'E02','Mit Unabhängigkeit rechnen',['Bei unabhängigen Ereignissen darfst du die Wahrscheinlichkeiten multiplizieren.','Welcher Faktor fehlt?','Nutze den Additionssatz, darin kommt die gesuchte Zahl zweimal vor.'],'Plus ist hier falsch: Für „und“ wird multipliziert, nicht addiert.'],
  [5,'E03','Unabhängig oder ausgeschlossen?',['Schreibe zuerst auf, welche Zahlen in beiden Mengen stehen.','Welcher Anteil aller Zahlen liegt in $A$? Derselbe Anteil muss auch in $B$ gelten.','Was ist $P(A\\cap B)$ in jedem der beiden Fälle?'],'„Schließen einander aus“ und „unabhängig“ klingen ähnlich, bedeuten aber nicht dasselbe.'],
  [5,'E05','Zusammenhang oder Ursache?',['Vergleiche Anteile, nicht Anzahlen.','Gibt es etwas Drittes, das beides beeinflusst?','Wer hat an der Umfrage teilgenommen, und wer nicht?'],'Dass zwei Merkmale zusammenhängen, beweist nicht, dass das eine das andere verursacht.'],
  [6,'F01','Unbekannten Anteil berechnen',['Die beiden Gruppen ergeben zusammen das Ganze.','Nenne den gesuchten Anteil $x$. Wie groß ist dann die andere Gruppe?','Prüfe am Ende, ob dein Ergebnis ein Anteil sein kann.'],'Der zweite Faktor ist $1-x$ und nicht noch einmal $x$.'],
  [6,'F02','Fehlende Prozentzahl berechnen',['Ein Pfad ist vollständig bekannt. Rechne ihn zuerst aus.','Was bleibt übrig, wenn du den bekannten Pfad abziehst?','Kann eine Prozentzahl kleiner als $0$ oder größer als $1$ sein?'],'Was nach dem Abziehen übrig bleibt, ist ein Anteil an allen. Gesucht ist der Anteil in der zweiten Gruppe.'],
  [6,'F04','Reichen die Angaben aus?',['Beides zusammen kann nie häufiger sein als eines allein.','Rechne beide Fälle durch und vergleiche.','Wie klein und wie groß kann die Überschneidung höchstens sein?'],'Dass $A$ und $B$ unabhängig sind, darfst du nur annehmen, wenn es dasteht.']
].map(([block,id,name,tip,trap],i)=>({block,id,name,tip,trap,choice:AB+i,kern:true}));
function S0(s){return '$'+s+'$'}

const {S,STR,komma,passt:eng,kette,und}=MTR.hilfen(60);
const passt=z=>eng(z.replace(/\\mid|\\cap|\\cup/g,'|+'));                       // die Zeichen brauchen Platz, den polynom.js nicht mitzählt
const ggt=(a,b)=>b?ggt(b,a%b):Math.abs(a), rund=v=>+v.toFixed(9), ganz=v=>Math.abs(v-Math.round(v))<1e-9;
const q=(z,n)=>'\\frac{'+z+'}{'+n+'}', kurz=(z,n)=>{const g=ggt(z,n)||1;return n/g===1?String(z/g):q(z/g,n/g)}, nenner=(z,n)=>n/ggt(z,n);
const sum=l=>l.reduce((a,b)=>a+b,0), fakt=n=>Array.from({length:n},(_,i)=>i+1), menge=l=>'\\{'+l.join(';')+'\\}';
const gross=s=>s[0].toUpperCase()+s.slice(1), pz=v=>'$'+komma(rund(v))+'\\,\\%$';
const d1=v=>komma(rund(v));
/* z : n als Rechenkette. Aus Dezimalzahlen werden zuerst ganze Zahlen */
const ganzzahl=(z,n)=>{let f=1;while(!ganz(z*f)||!ganz(n*f))f*=10;return [Math.round(z*f),Math.round(n*f)]};
const teil=(links,z,n,...vor)=>{const [Z,N]=ganzzahl(z,n);return kette(links,...vor,q(d1(z),d1(n)),q(Z,N),kurz(Z,N))};
const inProz=(z,n)=>ganz(1000*z/n)&&z!==n&&z?['Das sind '+pz(100*z/n)+'.']:[];
const ca=(z,n)=>ganz(1000*z/n)?inProz(z,n):['Das sind ungefähr '+pz(Math.round(100*z/n))+'.'];
const ev=([x,n])=>n?'\\overline{'+x+'}':x, uni=([x,n])=>n?x+'\u0305':x, PU=(x,b)=>'P('+uni(x)+' | '+uni(b)+')', PS=(x,b)=>'P('+uni(x)+' ∩ '+uni(b)+')';

/* ---- Situationen ---- */
/* zwei Merkmale: Nominativ, Dativ, Einzahl, Pronomen, zweimal [Verb Mehrzahl, Verb Einzahl, Merkmal, Gegenteil] */
const MERK=[
  ['Jugendliche','Jugendlichen','eine Person','sie',['spielen','spielt','ein Instrument','kein Instrument'],['singen','singt','im Chor','nicht im Chor']],
  ['Haushalte','Haushalten','ein Haushalt','er',['haben','hat','einen Garten','keinen Garten'],['haben','hat','einen Hund','keinen Hund']],
  ['Leihräder','Leihrädern','ein Leihrad','es',['haben','hat','einen Korb','keinen Korb'],['haben','hat','einen Kindersitz','keinen Kindersitz']],
  ['Hotelgäste','Hotelgästen','ein Gast','er',['buchen','bucht','Frühstück','kein Frühstück'],['kommen','kommt','mit dem Auto','ohne Auto']],
  ['Restaurants','Restaurants','ein Restaurant','es',['haben','hat','eine Terrasse','keine Terrasse'],['haben','hat','einen Lieferdienst','keinen Lieferdienst']],
  ['Pflanzen','Pflanzen','eine Pflanze','sie',['brauchen','braucht','viel Licht','wenig Licht'],['tragen','trägt','Blüten','keine Blüten']],
  ['Apps','Apps','eine App','sie',['kosten','kostet','Geld','kein Geld'],['zeigen','zeigt','Werbung','keine Werbung']],
  ['Bücher','Büchern','ein Buch','es',['haben','hat','Bilder','keine Bilder'],['haben','hat','mehr als 200 Seiten','höchstens 200 Seiten']]];
const pl=(f,n)=>f[0]+' '+f[n?3:2], sg=(f,n)=>f[1]+' '+f[n?3:2], rel=(f,n)=>'die '+f[n?3:2]+' '+f[0], dass=(f,n)=>f[n?3:2]+' '+f[1];
const merk=(R,i)=>{const [N,D,eine,sie,a,b]=MERK[i%8],[A,B]=R.int(0,1)?[a,b]:[b,a];return {N,D,eine,sie,A,B,f:{A,B},kon:`$A$ bedeutet „${sg(A)}“, $B$ bedeutet „${sg(B)}“.`,zieh:gross(eine)+' wird zufällig ausgewählt.'}};
/* Anteil mit Worten: x unter b */
const beidePl=(a,b)=>a[0]===b[0]?pl(a)+' und '+b[2]:pl(a)+' und '+pl(b), beideDass=(a,m,b,n=0)=>a[1]===b[1]?a[m?3:2]+' und '+dass(b,n):dass(a,m)+' und '+dass(b,n);
const anteil=(M,x,b)=>`Anteil, der ${dass(M.f[x[0]],x[1])}, unter allen ${M.D}, ${rel(M.f[b[0]],b[1])}`;
const tafel=(a,b,c,d,mehr)=>({art:'tafel',z:['A','!A'],s:['B','!B'],v:[[a,b],[c,d]],...mehr});
const ziffern=(R,N,min=2)=>{for(;;){const a=R.int(min,N/2),b=R.int(min,N/2),c=R.int(min,N/2),d=N-a-b-c;if(d>=min&&new Set([a,b,c,d]).size===4)return [a,b,c,d]}};
/* Welche Felder gehören zur Bedingung? Nummern 0 bis 3: A∩B, A∩nB, nA∩B, nA∩nB */
const FELD={A:[0,1],B:[0,2],nA:[2,3],nB:[1,3]}, feld=([x,n])=>FELD[(n?'n':'')+x];

/* zwei Gruppen A und nicht A mit Merkmal B: anteil = Satz mit Prozentzahl, teil = derselbe Satz ohne Zahl, a und b = „In dieser Gruppe“, ja und nein = [Verb, Rest], Ad und Bd = Nebensatz */
const QUELLE=[
  {an:p=>`Eine Gärtnerei bekommt ${p} ihrer Tulpenzwiebeln aus Holland, die übrigen zieht sie selbst.`,teil:'einen Teil',a:'Von den Zwiebeln aus Holland',b:'Von den selbst gezogenen Zwiebeln',ja:['blühen',''],nein:['blühen','nicht'],ein:'eine zufällig ausgewählte Zwiebel',Af:'kommt sie aus Holland',A:'kommt aus Holland',Ad:'aus Holland kommt',B:'blüht',Bd:'blüht',nB:'blüht nicht',nBd:'nicht blüht'},
  {an:p=>`An einer Schule ${p==='ein Teil'?'kommt':'kommen'} ${p} der Jugendlichen mit dem Bus, die übrigen kommen ohne Bus.`,teil:'ein Teil',a:'Von den Jugendlichen mit Bus',b:'Von den Jugendlichen ohne Bus',ja:['sind','vor 7:40 Uhr da'],nein:['sind','erst ab 7:40 Uhr da'],ein:'eine zufällig ausgewählte Person',Af:'kommt sie mit dem Bus',A:'kommt mit dem Bus',Ad:'mit dem Bus kommt',B:'ist vor 7:40 Uhr da',Bd:'vor 7:40 Uhr da ist',nB:'ist erst ab 7:40 Uhr da',nBd:'erst ab 7:40 Uhr da ist'},
  {an:p=>`Ein Kundendienst beantwortet ${p} der Anfragen im Chat, die übrigen am Telefon.`,teil:'einen Teil',a:'Im Chat',b:'Am Telefon',ja:['werden','gelöst'],nein:['bleiben','ungelöst'],ein:'eine zufällig ausgewählte Anfrage',Af:'wurde sie im Chat beantwortet',A:'kommt im Chat',Ad:'im Chat beantwortet wird',B:'wird gelöst',Bd:'gelöst wird',nB:'bleibt ungelöst',nBd:'ungelöst bleibt'},
  {an:p=>`Eine Werkstatt kauft ${p} ihrer Fahrradschläuche bei Firma Nordrad, die übrigen bei Firma Südrad.`,teil:'einen Teil',a:'Von den Schläuchen von Nordrad',b:'Von den Schläuchen von Südrad',ja:['halten','länger als ein Jahr'],nein:['halten','höchstens ein Jahr'],ein:'ein zufällig ausgewählter Schlauch',Af:'stammt er von Nordrad',A:'stammt von Nordrad',Ad:'von Nordrad stammt',B:'hält länger als ein Jahr',Bd:'länger als ein Jahr hält',nB:'hält höchstens ein Jahr',nBd:'höchstens ein Jahr hält'},
  {an:p=>`In einer Fahrschule ${p==='ein Teil'?'lernt':'lernen'} ${p} der Prüflinge auf einem Elektroauto, die übrigen lernen auf einem Auto mit Schaltung.`,teil:'ein Teil',a:'Mit Elektroauto',b:'Mit Schaltung',ja:['bestehen','die Prüfung'],nein:['bestehen','die Prüfung nicht'],ein:'ein zufällig ausgewählter Prüfling',Af:'hat er auf einem Elektroauto gelernt',A:'lernt auf einem Elektroauto',Ad:'auf einem Elektroauto lernt',B:'besteht die Prüfung',Bd:'die Prüfung besteht',nB:'besteht die Prüfung nicht',nBd:'die Prüfung nicht besteht'},
  {an:p=>`Bei einem Filmportal ${p==='ein Teil'?'läuft':'laufen'} ${p} der Filme am Handy, die übrigen laufen am Fernseher.`,teil:'ein Teil',a:'Am Handy',b:'Am Fernseher',ja:['werden','zu Ende gesehen'],nein:['werden','abgebrochen'],ein:'ein zufällig ausgewählter Film',Af:'lief er am Handy',A:'läuft am Handy',Ad:'am Handy läuft',B:'wird zu Ende gesehen',Bd:'zu Ende gesehen wird',nB:'wird abgebrochen',nBd:'abgebrochen wird'}];
const rate=(s,p,w)=>`${s} ${w[0]} ${pz(p)}${w[1]?' '+w[1]:''}.`;
const konQ=(Q,nein)=>`$A$ bedeutet „${Q.A}“, $B$ bedeutet „${nein?Q.nB:Q.B}“.`;
/* drei Gruppen */
const DREI=[
  {wer:'Drei Höfe liefern',was:'Eier',gen:'der Eier eines Markts',ein:'Ein zufällig ausgewähltes Ei',es:'es',gut:'heil',schlecht:'zerbrochen',von:k=>`vom ${k}n Hof`},
  {wer:'Drei Klassen machen',was:'Fotos',gen:'der Fotos für ein Jahrbuch',ein:'Ein zufällig ausgewähltes Foto',es:'es',gut:'scharf',schlecht:'unscharf',von:k=>`von der ${k}n Klasse`},
  {wer:'Drei Werkstätten nähen',was:'Taschen',gen:'der Taschen eines Ladens',ein:'Eine zufällig ausgewählte Tasche',es:'sie',gut:'fehlerfrei',schlecht:'fehlerhaft',von:k=>`aus der ${k}n Werkstatt`},
  {wer:'Drei Teams kleben',was:'Plakate',gen:'der Plakate für ein Konzert',ein:'Ein zufällig ausgewähltes Plakat',es:'es',gut:'gerade',schlecht:'schief',von:k=>`vom ${k}n Team`}], ORD=['erste','zweite','dritte'];
/* Tests: K = hat das Gesuchte, T = Test ist positiv */
const TEST=[
  {was:'Ein Test soll eine Allergie erkennen.',N:'Personen',D:'Personen',eine:'eine Person',sie:'sie',m:'mit Allergie',o:'ohne Allergie',K:'hat die Allergie',Kd:'die Allergie hat',nKd:'die Allergie nicht hat'},
  {was:'Ein Schnelltest soll ein Virus erkennen.',N:'Personen',D:'Personen',eine:'eine Person',sie:'sie',m:'mit Virus',o:'ohne Virus',K:'hat das Virus',Kd:'das Virus hat',nKd:'das Virus nicht hat'},
  {was:'Ein Ultraschalltest soll Risse in Zugrädern erkennen.',N:'Räder',D:'Rädern',eine:'ein Rad',sie:'es',m:'mit Riss',o:'ohne Riss',K:'hat einen Riss',Kd:'einen Riss hat',nKd:'keinen Riss hat'},
  {was:'Ein Bluttest soll Würmer bei Hunden erkennen.',N:'Hunde',D:'Hunden',eine:'ein Hund',sie:'er',m:'mit Würmern',o:'ohne Würmer',K:'hat Würmer',Kd:'Würmer hat',nKd:'keine Würmer hat'},
  {was:'Ein Teststreifen soll einen Pilz an Pflanzen erkennen.',N:'Pflanzen',D:'Pflanzen',eine:'eine Pflanze',sie:'sie',m:'mit Pilz',o:'ohne Pilz',K:'hat den Pilz',Kd:'den Pilz hat',nKd:'den Pilz nicht hat'}];
const habenT=T=>T.K.replace(/^hat/,'haben');
const konT=T=>`$K$ bedeutet „${T.K}“, $T$ bedeutet „der Test ist positiv“.`, tafelT=(a,b,c,d)=>({art:'tafel',z:['K','!K'],s:['T','!T'],v:[[a,b],[c,d]]});

/* Bäume: a = P(erstes Merkmal), r und s = P(zweites) nach dem ersten und nach seinem Gegenteil. Werte als Zahl, Bruch [z, n] oder '?' */
const ast=v=>Array.isArray(v)||typeof v==='string'?v:String(rund(v)).replace('.',','), gegen=v=>Array.isArray(v)?[v[1]-v[0],v[1]]:typeof v==='string'?v:rund(1-v);
const baum=(X,Y,a,r,s)=>{const zwei=v=>v===null?null:[{t:Y,p:ast(v)},{t:'!'+Y,p:ast(gegen(v))}];return {art:'baum',k:[{t:X,p:ast(a),k:zwei(r)},{t:'!'+X,p:ast(gegen(a)),k:zwei(s)}]}};
/* Anteil z : n für einen Ast: Dezimalzahl mit höchstens zwei Stellen oder gekürzter Bruch */
const astwert=(z,n)=>{const [Z,N]=ganzzahl(z,n),g=ggt(Z,N);return ganz(100*z/n)?rund(z/n):[Z/g,N/g]}, astTeX=v=>Array.isArray(v)?q(...v):komma(v);
/* ax + b(1-x) = g mit a > b nach x auflösen */
const mischung=(a,b,g)=>{const u=rund(a-b),v=rund(g-b);return {x:rund(v/u),z:[S(`${d1(a)}x+${d1(b)}(1-x)=${d1(g)}`),S(`${d1(a)}x+${d1(b)}-${d1(b)}x=${d1(g)}`),S(`${d1(u)}x+${d1(b)}=${d1(g)}${STR}-${d1(b)}`),S(`${d1(u)}x=${d1(v)}${STR}{:}\\,${d1(u)}`),S(`x=${d1(v/u)}`)]}};
/* ar + cx = g nach x auflösen */
const luecke=(a,r,c,g)=>{const u=rund(a*r),v=rund(g-u);return {x:rund(v/c),z:[S(`${d1(a)}\\cdot ${d1(r)}+${d1(c)}x=${d1(g)}`),S(`${d1(u)}+${d1(c)}x=${d1(g)}${STR}-${d1(u)}`),S(`${d1(c)}x=${d1(v)}${STR}{:}\\,${d1(c)}`),S(`x=${d1(v/c)}`)]}};
/* Ereignisse zu einer einzelnen Zahl von 1 bis n */
const zahlEreignis=(R,n)=>{const k=R.int(2,n-1);return R.pick([['gerade',x=>x%2===0],['ungerade',x=>x%2===1],['größer als '+k,x=>x>k],['höchstens '+k,x=>x<=k],['durch 3 teilbar',x=>x%3===0]])};
const PROD='P(A)\\cdot P(B)', UND='P(A\\cap B)';
const urteil=ja=>ja?'Beide Werte sind gleich. $A$ und $B$ sind unabhängig.':'Die Werte sind verschieden. $A$ und $B$ sind abhängig.';

const BAU={
/* ---- Bedingung erkennen ---- */
A01:(R,d,i)=>{
  const M=merk(R,R.int(0,7)),[x,b]=R.int(0,1)?['A','B']:['B','A'],n=d===1?R.pick([[1,0],[0,1],[1,1]]):[0,0],X=[x,n[0]],C=[b,n[1]],fx=M.f[x],fb=M.f[b];
  const weg=[`Bekannt ist: „${sg(fb,n[1])}“. Das ist die Bedingung $${ev(C)}$.`,`Gesucht ist: „${sg(fx,n[0])}“, also $${ev(X)}$.`];
  if(d===1&&i%2){const soll=anteil(M,X,C);
    return {q:`Beschreibe $${P(ev(X),ev(C))}$ in Worten.\n${M.zieh} ${M.kon}`,sol:[`Hinter dem Strich steht die Bedingung $${ev(C)}$: Betrachtet werden nur ${M.N}, ${rel(fb,n[1])}.`,`Vor dem Strich steht, was gesucht ist: $${ev(X)}$ bedeutet „${sg(fx,n[0])}“.`,`Gesucht ist der ${soll}.`],e:{w:soll,opt:R.shuffle([soll,anteil(M,C,X),`Anteil, der ${beideDass(fx,n[0],fb,n[1])}, unter allen ${M.D}`])}}}
  if(d<2){const t=R.pick([`Betrachtet werden nur ${M.N}, ${rel(fb,n[1])}. Gesucht ist der Anteil, der ${dass(fx,n[0])}.`,`${gross(M.sie)} ${sg(fb,n[1])}. Gesucht ist die Wahrscheinlichkeit dafür, dass ${M.sie} ${dass(fx,n[0])}.`,`Gesucht ist der ${anteil(M,X,C)}.`]);
    return {q:`${M.zieh} ${M.kon}\n${t} Schreibe das mit Zeichen.`,sol:[...weg,'Die Bedingung steht hinter dem Strich:',S(P(ev(X),ev(C)))],e:{t:PU(X,C),opt:[PU(X,C),PU(C,X),PS(['A',n[x==='A'?0:1]],['B',n[x==='A'?1:0]])]}}}
  const p=R.int(1,4)*10,um=R.int(0,1),s1=`${pz(p)} der ${M.N==='Jugendliche'?M.D:M.N} ${beidePl(M.A,M.B)}.`,s2=`Von den ${M.D}, ${rel(fb)}, ${fx[0]} ${pz(p)} ${fx[2]}.`,T=um?[s2,s1]:[s1,s2],Z=[UND,P(x,b)],n1='A ∩ B',u=[`P(${n1})`,PU(X,C)];
  return {q:`In einem Bericht stehen zwei Aussagen:\n(1) ${T[0]}\n(2) ${T[1]}\nSchreibe beide mit Zeichen und erkläre den Unterschied. ${M.kon}`,
    sol:[`Aussage ${um+1} zählt unter allen ${M.D}:`,S(`${Z[0]}=${d1(p/100)}`),`Aussage ${2-um} zählt nur unter den ${M.D}, ${rel(fb)}:`,S(`${Z[1]}=${d1(p/100)}`),`Beispiel: Von 100 ${M.D} ${fb[0]} 50 ${fb[2]}. Dann haben bei Aussage ${um+1} genau ${p} beide Merkmale, bei Aussage ${2-um} nur ${p/2}.`],e:{zwei:um?[u[1],u[0]]:u,opt:[u[0],PU(['A',0],['B',0]),PU(['B',0],['A',0])]}};
},
A02:(R,d,i)=>{
  const M=merk(R,i);
  if(d===0){const n=R.int(3,12)*5,k=R.int(2,n-2),N=n+R.int(2,12)*5;if(nenner(k,n)>12||nenner(k,n)===1||N<n+10)return null;
    return {q:`Von ${N} ${M.D} ${M.A[0]} ${n} ${M.A[2]}. ${k} dieser ${n} ${M.N} ${pl(M.B)}. Ausgewählt wird nur unter den ${M.D}, ${rel(M.A)}. Mit welcher Wahrscheinlichkeit ${M.B[1]} ${M.eine} dann ${M.B[2]}?\n${M.kon}`,sol:[`Infrage kommen nur die ${n} ${M.N}, ${rel(M.A)}.`,...teil(PBA,k,n),...inProz(k,n)],e:{p:[k,n]}}}
  if(d===1){const n=R.int(4,30)*5,k=R.int(3,n-3),m=R.int(4,20)*5,N=n+m;if(nenner(k,n)>10||nenner(k,n)===1||N%10)return null;
    return {q:`Von ${N} ${M.D} ${M.A[0]} ${m} ${M.A[3]}. ${k} ${M.N} ${beidePl(M.A,M.B)}. Berechne den Anteil, der ${dass(M.B)}, unter allen ${M.D}, ${rel(M.A)}.\n${M.kon}`,sol:[`${gross(pl(M.A))}: $${N}-${m}=${n}$`,...teil(PBA,k,n),...inProz(k,n)],e:{p:[k,n],n}}}
  const a=R.int(4,15)*5,b=R.int(4,15)*5,s=R.int(1,10)*5,u=a+b-s;if(s>=Math.min(a,b)||u>=100||a===b||nenner(s,b)>10)return null;
  return {q:`Von den ${M.D} einer Stichprobe ${M.A[0]} ${pz(a)} ${M.A[2]}. ${pz(b)} ${pl(M.B)}. Mindestens eines von beiden trifft auf ${pz(u)} zu. Berechne den Anteil, der ${dass(M.A)}, unter allen ${M.D}, ${rel(M.B)}.\n${M.kon}`,
    sol:['Berechne zuerst, auf wie viele beides zutrifft.',...kette(UND,'P(A)+P(B)-P(A\\cup B)',[a,b].map(v=>d1(v/100)).join('+')+'-'+d1(u/100),d1(s/100)),...teil(PAB,s/100,b/100),...inProz(s,b)],e:{p:[s,b]}};
},
A03:(R,d,i)=>{
  const ORT=C=>`der ${C[0]==='A'?'Zeile':'Spalte'} $${ev(C)}$`;
  if(d===0){const [x,b]=i%2?['B','A']:['A','B'],X=[x,0],C=[b,+(i%4>1)],v=ziffern(R,R.pick([30,40,50,60])),[j,k]=feld(C),z=v[feld(X).find(f=>feld(C).includes(f))],n=v[j]+v[k];if(nenner(z,n)>12)return null;
    return {q:`Berechne $${P(ev(X),ev(C))}$.\nDie Vierfeldertafel zeigt Anzahlen.`,blatt:tafel(...v,{ohne:1}),sol:[`Die Bedingung ist $${ev(C)}$. Es zählen nur die Zahlen in ${ORT(C)}: $${v[j]}+${v[k]}=${n}$`,...teil(P(ev(X),ev(C)),z,n),...inProz(z,n)],e:{p:[z,n],X,C}}}
  if(d===1){const v=ziffern(R,100,4),[a,b,c]=v,e=a+c,f=a+b;if(nenner(a,e)>10||nenner(a,f)>10||e===f)return null;
    return {q:`Berechne $${PAB}$ und $${PBA}$.\nDie Vierfeldertafel zeigt Anteile an allen in Prozent.`,blatt:{art:'tafel',z:['A','!A'],s:['B','!B'],v:[[a+' %',b+' %'],[c+' %',v[3]+' %']],ohne:1},sol:[`Bedingung $B$: Spalte $B$, $${a}+${c}=${e}$`,...teil(PAB,a,e),`Bedingung $A$: Zeile $A$, $${a}+${b}=${f}$`,...teil(PBA,a,f)],e:{p:[a,e],r:[a,f]}}}
  const v=ziffern(R,R.pick([30,40,50,60])),[t,z,w,wo]=[[P(NA,'A\\cup B'),2,'A\\cup B',3],[P(NB,'A\\cup B'),1,'A\\cup B',3],[P('A\\cap B','A\\cup B'),0,'A\\cup B',3],[P(NA+'\\cap '+NB,NA+'\\cup '+NB),3,NA+'\\cup '+NB,0]][i%4],l=v.filter((_,j)=>j!==wo),n=sum(l);if(nenner(v[z],n)>12)return null;
  return {q:`Berechne $${t}$.\nDie Vierfeldertafel zeigt Anzahlen.`,blatt:tafel(...v,{ohne:1}),sol:[`$${w}$ bedeutet: ${wo?'Mindestens eines der beiden Ereignisse tritt ein':'Mindestens eines der beiden tritt nicht ein'}. Dazu gehören drei Felder: $${l.join('+')}=${n}$`,`In genau einem davon gilt auch, was vor dem Strich steht. Dort steht ${v[z]}.`,...teil(t,v[z],n)],e:{p:[v[z],n],z,wo}};
},
A04:(R,d,i)=>{
  const [x,b]=R.int(0,1)?['A','B']:['B','A'];
  if(d===0){const p=R.int(3,97);if(p%10===0)return null;
    if(i%2){const M=merk(R,R.int(0,7)),r=R.int(1,19)*5;return {q:`Von den ${M.D}, ${rel(M.B)}, ${M.A[0]} ${pz(r)} ${M.A[2]}. Wie viel Prozent der ${M.N==='Jugendliche'?M.D:M.N}, ${rel(M.B)}, ${pl(M.A,1)}?\n${M.kon}`,sol:['Beide Anteile gehören zur selben Gruppe $B$.',...kette(P(NA,'B'),'1-'+PAB,'1-'+d1(r/100),d1(1-r/100)),`Das sind ${pz(100-r)}.`],e:{p:rund(1-r/100),t:'nA|B'}}}
    const X=[x,R.int(0,1)],Y=[x,1-X[1]],C=[b,0];return {q:`Es gilt $${P(ev(X),b)}=${d1(p/100)}$. Berechne $${P(ev(Y),b)}$.`,sol:[`Die Bedingung $${b}$ bleibt gleich. Beide Werte ergeben zusammen $1$.`,...kette(P(ev(Y),b),'1-'+P(ev(X),b),'1-'+d1(p/100),d1(1-p/100))],e:{p:rund(1-p/100),t:PU(Y,C)}}}
  if(d===1){const n=R.int(5,15),z=R.int(1,n-1),X=[x,R.int(0,1)],Y=[x,1-X[1]],C=[b,1],w=R.int(2,8)/10;if(ggt(z,n)>1)return null;
    return {q:`Es gilt $${P(ev(X),ev(C))}=${q(z,n)}$ und $P(${b})=${d1(w)}$. Berechne $${P(ev(Y),ev(C))}$.`,sol:[`Die Bedingung $${ev(C)}$ bleibt gleich. $P(${b})$ brauchst du nicht.`,...kette(P(ev(Y),ev(C)),'1-'+P(ev(X),ev(C)),'1-'+q(z,n),q(n-z,n))],e:{p:[n-z,n],t:PU(Y,C)}}}
  const p=R.int(2,8),r=R.int(1,9),n=R.pick([10,20,30,40]),m=R.pick([10,20,30,40]),a=p*n/10,c=r*m/10,sp=b==='B';if(r===10-p||r===p&&R.int(0,2)||n===m)return null;
  const v=sp?[a,c,n-a,m-c]:[a,n-a,c,m-c],wo=sp?'Spalte':'Zeile',N=[ 'Lea','Tom','Ayla','Ben','Mia','Can'][R.int(0,5)];
  return {q:`${N} sagt: „Aus $${P(x,b)}=${d1(p/10)}$ folgt $${P(x,ev([b,1]))}=${d1(1-p/10)}$.“\nPrüfe das an dieser Vierfeldertafel und gib auch $${P(ev([x,1]),b)}$ an.`,blatt:tafel(...v,{ohne:1}),
    sol:[`${wo} $${ev([b,1])}$: $${c}+${m-c}=${m}$`,...kette(P(x,ev([b,1])),q(c,m),d1(r/10)),`Das ist nicht $${d1(1-p/10)}$. Die Aussage ist falsch.`,`Richtig ergänzt bleibt die Bedingung $${b}$ gleich:`,...kette(P(ev([x,1]),b),'1-'+d1(p/10),d1(1-p/10))],e:{p:[c,m],g:rund(1-p/10),x,b}};
},
/* ---- Baumdiagramme ---- */
B01:(R,d,i)=>{
  const a=R.int(1,9)/10,r=R.int(1,19)/20,s=R.int(1,19)/20;if(r===s||r===a||s===a||rund(r+s)===1)return null;
  if(d===0){const C=['A',i%2],X=['B',R.int(0,1)],w=C[1]?s:r,e=X[1]?rund(1-w):w;return {q:`Lies $${P(ev(X),ev(C))}$ ab.\nDas Baumdiagramm zeigt zwei Stufen.`,blatt:baum('A','B',a,r,s),sol:[`Die Bedingung ist $${ev(C)}$. Gehe vom Start zu $${ev(C)}$.`,`Nimm von dort den Ast zu $${ev(X)}$.`,S(`${P(ev(X),ev(C))}=${d1(e)}`)],e:{p:e,X,C}}}
  if(d===1){const C=['A',i%2],X=['B',R.int(0,1)],Y=['B',1-X[1]],w=C[1]?s:r,g=baum('A','B',a,r,s),j=C[1],zeig=X[1]?0:1;g.k.forEach((k,m)=>{k.k[m===j?X[1]:1].p='?'});const ge=X[1]?w:rund(1-w);
    return {q:`Berechne $${P(ev(X),ev(C))}$.\nIm Baumdiagramm fehlen zwei Werte.`,blatt:g,sol:[`Die Bedingung ist $${ev(C)}$. Dort steht am Ast zu $${ev(Y)}$ der Wert $${d1(ge)}$.`,...kette(P(ev(X),ev(C)),'1-'+d1(ge),d1(1-ge))],e:{p:rund(1-ge),X,C}}}
  const X=['A',R.int(0,1)],Y=['B',R.int(0,1)],Z=['C',R.int(0,1)],na=([t,n])=>(n?'!':'')+t,c=R.int(1,9)/10,e=[ev(X)+'\\cap '+ev(Y)];if(new Set([a,r,c]).size<3)return null;
  return {q:`Schreibe die Zahl am letzten Ast mit Zeichen und erkläre, warum sie nicht $${P(ev(Z),ev(Y))}$ ist.\nDas Bild zeigt einen Pfad aus einem größeren Baumdiagramm.`,blatt:{art:'baum',k:[{t:na(X),p:ast(a),k:[{t:na(Y),p:ast(r),k:[{t:na(Z),p:ast(c)}]}]}]},
    sol:[`Vor dem letzten Ast sind schon $${ev(X)}$ und $${ev(Y)}$ eingetreten.`,S(`${P(ev(Z),e[0])}=${d1(c)}`),`Zu $${ev(Y)}$ führt auch ein Pfad über $${ev([X[0],1-X[1]])}$. Dort kann ein anderer Wert stehen, und den zeigt das Bild nicht.`],e:{t:`P(${uni(Z)} | ${uni(X)} ∩ ${uni(Y)})`,opt:[`P(${uni(Z)} | ${uni(X)} ∩ ${uni(Y)})`,PU(Z,Y),`P(${uni(X)} ∩ ${uni(Y)} ∩ ${uni(Z)})`],c}};
},
B02:(R,d,i)=>{
  const a=R.int(1,9)/10,r=R.int(1,9)/10,s=R.int(1,9)/10;if(r===s)return null;
  const w=(v,u=v)=>`$${d1(u)}$ und $${d1(1-u)}$`;
  if(d===0){const Q=QUELLE[i%6],r5=R.int(2,19)/20,s5=R.int(2,19)/20;if(r5===s5)return null;
    return {q:`${Q.an(pz(100*a))} ${rate(Q.a,100*r5,Q.ja)} ${rate(Q.b,100*s5,Q.ja)} Zeichne ein Baumdiagramm, zuerst mit $A$, dann mit $B$.\n${konQ(Q)}`,
      sol:[...kette('P('+NA+')','1-'+d1(a),d1(1-a)),...kette(P(NB,'A'),'1-'+d1(r5),d1(1-r5)),...kette(P(NB,NA),'1-'+d1(s5),d1(1-s5))],graph:baum('A','B',a,r5,s5),e:{a,r:r5,s:s5}}}
  if(d===1){const N=R.pick([100,200]),A=Math.round(N*a),x=Math.round(N*a*r),y=Math.round(N*(1-a)*s),v=[x,A-x,y,N-A-y];
    return {q:`Zeichne ein Baumdiagramm, zuerst mit $A$, dann mit $B$.\nDie Vierfeldertafel zeigt Anzahlen.`,blatt:tafel(...v,{ohne:1}),sol:[`Insgesamt: $${v.join('+')}=${N}$`,...kette('P(A)',q(A,N),d1(a)),...kette(PBA,q(x,A),d1(r)),...kette(P('B',NA),q(y,N-A),d1(s)),'Ergänze jeden zweiten Ast zu $1$.'],graph:baum('A','B',a,r,s),e:{a,r,s}}}
  const c=rund(a*r),o=rund((1-a)*s),A=rund(c+o);if(A===a)return null;
  return {q:`Es gilt $P(A)=${d1(A)}$, $P(B)=${d1(a)}$ und $${UND}=${d1(c)}$. Zeichne ein Baumdiagramm, das zuerst nach $B$ und dann nach $A$ unterscheidet.`,sol:[...kette(PAB,`\\frac{${d1(c)}}{${d1(a)}}`,d1(r)),...kette('P('+NB+')','1-'+d1(a),d1(1-a)),...kette(`P(A\\cap ${NB})`,d1(A)+'-'+d1(c),d1(o)),...kette(P('A',NB),`\\frac{${d1(o)}}{${d1(1-a)}}`,d1(s)),'Ergänze jeden zweiten Ast zu $1$.'],graph:baum('B','A',a,r,s),e:{a,r,s}};
},
B03:(R,d,i)=>{
  if(d===0){const [x,b]=i%2?['A','B']:['B','A'],p=R.int(1,9)/10,r=R.int(1,19)/20;if(p===r)return null;return {q:`Es gilt $P(${b})=${d1(p)}$ und $${P(x,b)}=${d1(r)}$. Berechne $${UND}$.`,sol:['Gehe im Baumdiagramm zuerst zu $'+b+'$, dann zu $'+x+'$.',...kette(UND,`P(${b})\\cdot ${P(x,b)}`,d1(p)+'\\cdot '+d1(r),d1(p*r))],e:{p:rund(p*r)}}}
  if(d===1){const M=merk(R,i),p=R.int(1,9)*10,r=R.int(1,19)*5,g=(100-p)/100;if(p===r)return null;
    return {q:`${pz(p)} der ${M.N==='Jugendliche'?M.D:M.N} ${pl(M.A)}. Von den übrigen ${M.B[0]} ${pz(r)} ${M.B[2]}. Berechne die Wahrscheinlichkeit dafür, dass ${M.eine} ${beideDass(M.A,1,M.B)}.\n${M.kon}`,sol:[`„Die übrigen“ sind alle mit $${NA}$.`,...kette('P('+NA+')','1-'+d1(p/100),d1(g)),...kette(`P(${NA}\\cap B)`,`P(${NA})\\cdot ${P('B',NA)}`,d1(g)+'\\cdot '+d1(r/100),d1(g*r/100))],e:{p:rund(g*r/100)}}}
  const br=()=>{const n=R.int(2,6);return [R.int(1,n-1),n]},a=br(),b=br(),c=br(),nb=R.int(0,1),w=nb?[b[1]-b[0],b[1]]:b,z=a[0]*w[0]*c[0],n=a[1]*w[1]*c[1],r=z/n,D=R.int(2,8)/10,teilw=a[0]*w[0]/a[1]/w[1],Y=nb?NB:'B';
  if([a,b,c].some(([u,v])=>ggt(u,v)>1)||nenner(z,n)>24||D<r+.05||D>1-teilw+r-.05)return null;
  return {q:`Es gilt $P(A)=${q(...a)}$, $${PBA}=${q(...b)}$, $${P('C','A\\cap '+Y)}=${q(...c)}$ und $P(C)=${d1(D)}$. Berechne $P(A\\cap ${Y}\\cap C)$.`,sol:['Gehe den Pfad Ast für Ast. $P(C)$ brauchst du nicht.',...(nb?kette(P(NB,'A'),'1-'+q(...b),q(...w)):[]),...kette(`P(A\\cap ${Y}\\cap C)`,[a,w,c].map(x=>q(...x)).join('\\cdot '),q(z,n),kurz(z,n))],e:{p:[z,n],a,b,c,nb}};
},
B04:(R,d,i)=>{
  if(d===0){const a=R.int(1,9)/10,r=R.int(1,9)/10,s=R.int(1,9)/10;if(r===s)return null;const u=rund(a*r),v=rund((1-a)*s);return {q:'Berechne $P(B)$.\nDas Baumdiagramm zeigt zwei Stufen.',blatt:baum('A','B',a,r,s),sol:['Zu $B$ führen zwei Pfade: über $A$ und über $'+NA+'$.',...kette('P(B)',`${d1(a)}\\cdot ${d1(r)}+${d1(1-a)}\\cdot ${d1(s)}`,d1(u)+'+'+d1(v),d1(u+v))],e:{p:rund(u+v)}}}
  if(d===1){const Q=QUELLE[i%6],a=R.int(2,8)/10,r=R.int(10,19)/20,s=R.int(10,19)/20,u=rund(a*r),v=rund((1-a)*s);if(r===s)return null;
    return {q:`${Q.an(pz(100*a))} ${rate(Q.a,100-100*r,Q.nein)} ${rate(Q.b,100*s,Q.ja)} Berechne die Wahrscheinlichkeit dafür, dass ${Q.ein} ${Q.Bd}.\n${konQ(Q)}`,sol:[...kette(PBA,'1-'+d1(1-r),d1(r)),...kette('P(B)',`${d1(a)}\\cdot ${d1(r)}+${d1(1-a)}\\cdot ${d1(s)}`,d1(u)+'+'+d1(v),d1(u+v))],graph:baum('A','B',a,r,s),e:{p:rund(u+v)}}}
  const D=DREI[i%4],n=[0,0,0].map(()=>R.int(1,8)*100),N=sum(n),r=[0,0,0].map(()=>R.int(1,8)),k=n.map((x,j)=>x*r[j]/100),z=sum(k);if(new Set(n).size<3||new Set(r).size<3||![500,1000,2000].includes(N))return null;
  return {q:`${D.wer} ${n[0]}, ${n[1]} und ${n[2]} ${D.was}. Der Reihe nach sind davon ${pz(r[0])}, ${pz(r[1])} und ${pz(r[2])} ${D.schlecht}. ${D.ein} wird geprüft. Mit welcher Wahrscheinlichkeit ist ${D.es} ${D.schlecht}?\n$F$ bedeutet „ist ${D.schlecht}“.`,
    sol:[...n.map((x,j)=>S(`${x}\\cdot ${d1(r[j]/100)}=${k[j]}`)),`Zusammen sind $${k.join('+')}=${z}$ von $${n.join('+')}=${N}$ ${D.schlecht}.`,...teil('P(F)',z,N),...inProz(z,N)],e:{p:[z,N]}};
},
/* ---- Rückschlüsse ---- */
C01:(R,d,i)=>{
  if(d===0){const [x,b]=i%2?['B','A']:['A','B'],a=R.int(1,9)/10,r=R.int(1,9)/10,s=rund(a*r),B=R.int(2,18)/20,[z,n]=ganzzahl(s,B);if(s>=B||B-s>1-a||nenner(z,n)>10)return null;
    return {q:`Es gilt $P(${x})=${d1(a)}$, $${P(b,x)}=${d1(r)}$ und $P(${b})=${d1(B)}$. Berechne $${P(x,b)}$.`,sol:['Berechne zuerst die Wahrscheinlichkeit für beides.',...kette(UND,`P(${x})\\cdot ${P(b,x)}`,d1(a)+'\\cdot '+d1(r),d1(s)),...teil(P(x,b),s,B)],e:{p:[z,n]}}}
  if(d===1){const Q=QUELLE[i%6],nein=R.int(0,1),a=R.int(1,9)/10,r=R.int(1,9)/10,s=R.int(1,9)/10,u=rund(a*r),v=rund((1-a)*s),B=rund(u+v),[z,n]=ganzzahl(u,B),w=nein?Q.nein:Q.ja;if(r===s||nenner(z,n)>12)return null;
    return {q:`${Q.an(pz(100*a))} ${rate(Q.a,100*r,w)} ${rate(Q.b,100*s,w)} ${gross(Q.ein)} ${nein?Q.nB:Q.B}. Mit welcher Wahrscheinlichkeit ${Q.Af}?\n${konQ(Q,nein)}`,
      sol:[...kette(UND,d1(a)+'\\cdot '+d1(r),d1(u)),...kette(`P(${NA}\\cap B)`,d1(1-a)+'\\cdot '+d1(s),d1(v)),...kette('P(B)',d1(u)+'+'+d1(v),d1(B)),...teil(PAB,u,B),...inProz(z,n)],graph:baum('A','B',a,r,s),e:{p:[z,n],B}}}
  const D=DREI[i%4],t=[R.int(1,7)*10,R.int(1,7)*10];t.push(100-t[0]-t[1]);const g=[0,0,0].map(()=>R.int(1,9)),j=R.int(0,2);if(t[2]<10||new Set(t).size<3||new Set(g).size<3)return null;
  const k=t.map((x,m)=>rund(x*g[m]/10000)),F=rund(sum(k)),[z,n]=ganzzahl(k[j],F);if(nenner(z,n)>12)return null;
  return {q:`${D.wer} ${pz(t[0])}, ${pz(t[1])} und ${pz(t[2])} ${D.gen}. Der Reihe nach sind davon ${pz(100-g[0])}, ${pz(100-g[1])} und ${pz(100-g[2])} ${D.gut}, die übrigen sind ${D.schlecht}. ${D.ein} ist ${D.schlecht}. Mit welcher Wahrscheinlichkeit kommt ${D.es} ${D.von(ORD[j])}?\n$F$ bedeutet „ist ${D.schlecht}“, $G$ bedeutet „kommt ${D.von(ORD[j])}“.`,
    sol:[`„${gross(D.schlecht)}“ ist das Gegenteil von „${D.gut}“: $${g.map(x=>d1(x/100)).join(',\\ ')}$`,...t.map((x,m)=>`${gross(ORD[m])} Gruppe: $${d1(x/100)}\\cdot ${d1(g[m]/100)}=${d1(k[m])}$`),...kette('P(F)',k.map(d1).join('+'),d1(F)),...teil(P('G','F'),k[j],F),...inProz(z,n)],e:{p:[z,n],j}};
},
C02:(R,d,i)=>{
  const fertig=(a,r,s)=>{const w=[a*r,a*(1-r),(1-a)*s,(1-a)*(1-s)].map(rund),B=rund(w[0]+w[2]),nB=rund(1-B);return {w,B,nB,x:B&&astwert(w[0],B),y:nB?astwert(w[1],nB):null}};
  const vier=w=>['Berechne die vier ganzen Pfade:',S(`${UND}=${d1(w[0])}`),S(`P(A\\cap ${NB})=${d1(w[1])}`),S(`P(${NA}\\cap B)=${d1(w[2])}`),S(`P(${NA}\\cap ${NB})=${d1(w[3])}`)];
  const quot=(l,z,n,e)=>kette(l,`\\frac{${d1(z)}}{${d1(n)}}`,astTeX(e));
  const a=d===0?.5:R.int(1,9)/10,r=R.int(1,9)/10,s=R.int(1,9)/10;
  if(d<2){const F=fertig(a,r,s),kl=v=>!Array.isArray(v)||v[1]<=12;if(r===s||a===.5&&d||!kl(F.x)||!kl(F.y)||F.B===a&&d)return null;
    return {q:'Zeichne das umgekehrte Baumdiagramm, zuerst mit $B$, dann mit $A$.\nGegeben ist dieses Baumdiagramm.',blatt:baum('A','B',a,r,s),sol:[...vier(F.w),...kette('P(B)',d1(F.w[0])+'+'+d1(F.w[2]),d1(F.B)),...quot(PAB,F.w[0],F.B,F.x),...quot(P('A',NB),F.w[1],F.nB,F.y),'Ergänze jeden zweiten Ast zu $1$.'],graph:baum('B','A',F.B,F.x,F.y),e:{a,r,s}}}
  const beide=i%3===2,A=beide?R.int(1,19)/20:a,rr=i%3===1?r:1,ss=i%3===1||beide?1:s,F=fertig(A,rr,ss),kl=v=>v===null||!Array.isArray(v)||v[1]<=20;if(!kl(F.x)||!kl(F.y))return null;
  return {q:'Zeichne das umgekehrte Baumdiagramm, zuerst mit $B$, dann mit $A$. Erkläre, was bei $'+NB+'$ besonders ist.\nGegeben ist dieses Baumdiagramm.',blatt:baum('A','B',A,rr,ss),
    sol:[...vier(F.w),...kette('P(B)',d1(F.w[0])+'+'+d1(F.w[2]),d1(F.B)),...quot(PAB,F.w[0],F.B,F.x),...(beide?[`$P(${NB})=0$. Nach $${NB}$ gibt es keine weiteren Äste, denn durch $0$ darf man nicht teilen.`]:[...quot(P('A',NB),F.w[1],F.nB,F.y),F.y===0?`Zu $${NB}$ führt nur der Pfad über $${NA}$. Nach $${NB}$ ist $${NA}$ deshalb sicher.`:`Zu $${NB}$ führt nur der Pfad über $A$. Nach $${NB}$ ist $A$ deshalb sicher.`])],graph:baum('B','A',F.B,F.x,F.y),e:{a:A,r:rr,s:ss}};
},
C04:(R,d,i)=>{
  if(d===0){const M=merk(R,i),n=R.pick([20,25,40,50,60,80]),k=R.int(2,n-2),m=R.pick([20,25,30,40,50,60,80]);if(k>=m||m===n||!ganz(20*k/n)||!ganz(20*k/m))return null;
    return {q:`${n} ${M.N} ${pl(M.A)}. Davon ${M.B[0]} ${k} auch ${M.B[2]}. Insgesamt ${M.B[0]} ${m} ${M.N} ${M.B[2]}. Jemand sagt: „Von allen ${M.D}, ${rel(M.B)}, ${M.A[0]} ${pz(100*k/n)} auch ${M.A[2]}.“ Finde den Fehler und berechne den richtigen Anteil.\n${M.kon}`,
      sol:[...kette(PBA,q(k,n),d1(k/n)),`Die ${pz(100*k/n)} gehören zu den ${M.D}, ${rel(M.A)}. Die Bedingung wurde vertauscht.`,'Gesucht ist die Gruppe $B$:',...kette(PAB,q(k,m),d1(k/m)),`Richtig sind ${pz(100*k/m)}.`],e:{p:[k,m]}}}
  if(d===1){const a=R.int(1,9)/10,r=R.int(1,9)/10,s=rund(a*r),B=R.int(2,18)/20,[z,n]=ganzzahl(s,B),eins=i%2;if(s>=B||B-s>1-a||a===B||nenner(z,n)>10||rund(B*r)>1||r===rund(s/B))return null;
    const f1=eins?[B,r]:[a,r],z1=rund(f1[0]*f1[1]),f2=eins?B:a,e2=rund(z1/f2);
    return {q:`Es gilt $P(A)=${d1(a)}$, $P(B)=${d1(B)}$ und $${PBA}=${d1(r)}$. So wurde $${PAB}$ berechnet:\n(1) $${UND}=${f1.map(d1).join('\\cdot ')}=${d1(z1)}$\n(2) $${PAB}=\\frac{${d1(z1)}}{${d1(f2)}}=${d1(e2)}$\nIn welchem Schritt steckt der Fehler? Rechne richtig.`,
      sol:[eins?`Schritt 1 ist falsch. Zu $${PBA}$ gehört der Faktor $P(A)$, nicht $P(B)$.`:'Schritt 1 stimmt. Schritt 2 ist falsch: Die Bedingung ist $B$, also wird durch $P(B)$ geteilt.',...kette(UND,d1(a)+'\\cdot '+d1(r),d1(s)),...teil(PAB,s,B)],e:{schritt:eins?1:2,p:[z,n]}}}
  const b=R.int(1,9)*5,k=R.int(2,6),a=b*k,um=i%2;if(a>90)return null;const [x,y]=um?['B','A']:['A','B'],[gr,kl]=[d1(a/100),d1(b/100)];
  return {q:`Es gilt $P(${x})=${gr}$ und $P(${y})=${kl}$. Beide Ereignisse können zusammen eintreten. Wie viel Mal so groß ist $${P(x,y)}$ wie $${P(y,x)}$? Erkläre auch, wann beide gleich groß wären.`,
    sol:[S(`${P(x,y)}=\\frac{${UND}}{${kl}}`),S(`${P(y,x)}=\\frac{${UND}}{${gr}}`),'Der Zähler ist gleich. Vergleiche nur die Nenner:',S(`${gr}=${k}\\cdot ${kl}`),`$${P(x,y)}$ ist ${k}-mal so groß wie $${P(y,x)}$.`,'Gleich groß wären beide bei $P(A)=P(B)$ oder bei $'+UND+'=0$.'],e:{k,um}};
},
/* ---- Tests und Fehlalarme ---- */
D01:(R,d,i)=>{
  const T=TEST[R.int(0,4)];
  if(d===0){const n=R.pick([20,40,50,60,80,100,200,300]),p=R.int(70,99),k=n*p/100,se=i%2===0;if(!ganz(k))return null;
    return {q:se?`${T.was} Von ${n} ${T.D} ${T.m} zeigt er ${Math.round(k)} als positiv an. Berechne die Sensitivität. Das ist der Anteil positiver Tests unter allen ${T.D} ${T.m}.\n${konT(T)}`:`${T.was} Von ${n} ${T.D} ${T.o} zeigt er ${Math.round(k)} als negativ an. Berechne die Spezifität. Das ist der Anteil negativer Tests unter allen ${T.D} ${T.o}.\n${konT(T)}`,
      sol:[`Die Bedingung ist „${se?T.m:T.o}“, also $${se?'K':NK}$.`,...teil(se?P('T','K'):P(NT,NK),Math.round(k),n),`Die ${se?'Sensitivität':'Spezifität'} beträgt ${pz(p)}.`],e:{p:[Math.round(k),n],se}}}
  if(d===1){const n=R.pick([20,40,50,60,80,100,120,200]),m=R.pick([200,300,400,500,800,900]),f=n*R.int(1,20)/100,g=m*R.int(1,15)/100;if(!ganz(f)||!ganz(g)||f<2||g<2)return null;const u=Math.round(f),v=Math.round(g);
    return {q:`${T.was} Bei ${n} ${T.D} ${T.m} ist der Test ${u}-mal fälschlich negativ, bei ${m} ${T.D} ${T.o} ist er ${v}-mal fälschlich positiv. Berechne die Sensitivität $${P('T','K')}$ und die Spezifität $${P(NT,NK)}$.\n${konT(T)}`,
      sol:[...kette(P('T','K'),`\\frac{${n}-${u}}{${n}}`,q(n-u,n),d1((n-u)/n)),...kette(P(NT,NK),`\\frac{${m}-${v}}{${m}}`,q(m-v,m),d1((m-v)/m)),`Die Sensitivität beträgt ${pz(100*(n-u)/n)}, die Spezifität ${pz(100*(m-v)/m)}.`],e:{p:[n-u,n],r:[m-v,m]}}}
  const f=R.int(1,9)*10,t=f+R.int(3,20)*10,m=R.pick([200,300,400,500]),M=R.pick([600,800,900,1000]),x=1-f/m,y=1-f/M;if(!ganz(100*x)||!ganz(100*y)||x<.6)return null;
  return {q:`${T.was} Ein Labor meldet: „Von ${t} positiven Tests waren ${f} falsch.“ Berechne die Spezifität $${P(NT,NK)}$ einmal für ${m} und einmal für ${M} getestete ${T.N} ${T.o}. Reicht die Meldung des Labors allein für die Spezifität aus?\n${konT(T)}`,
    sol:[`Die ${f} falschen positiven Tests gehören alle zu $${NK}$.`,`Bei ${m}: $${P(NT,NK)}=\\frac{${m}-${f}}{${m}}=${d1(x)}$`,`Bei ${M}: $${P(NT,NK)}=\\frac{${M}-${f}}{${M}}=${d1(y)}$`,`Nein. Ohne die Anzahl der ${T.N} ${T.o} ist die Spezifität nicht festgelegt.`],e:{p:rund(x),r:rund(y),m,M}};
},
D02:(R,d,i)=>{
  const T=TEST[i%5];
  if(d===0){const a=R.int(6,90),b=R.int(2,60);if(nenner(a,a+b)>10||a===b)return null;
    return {q:`${T.was} In einer Testreihe sind ${a} positive Tests richtig und ${b} positive Tests falsch. Berechne die Wahrscheinlichkeit dafür, dass ${T.eine} mit positivem Test wirklich ${T.Kd}.\n${konT(T)}`,sol:[`Die Bedingung ist „Test positiv“: $${a}+${b}=${a+b}$`,...teil(P('K','T'),a,a+b),...inProz(a,a+b)],e:{p:[a,a+b]}}}
  const N=1000,p=R.pick([1,2,4,5,10,20]),se=R.pick([80,90,95,100]),sp=R.pick([80,90,95,98]),k=N*p/100,g=N-k,a=k*se/100,b=g*(100-sp)/100;
  if(!ganz(a)||!ganz(b))return null;const x=Math.round(a),y=Math.round(b);
  if(d===1){if(nenner(x,x+y)>90||x===y)return null;
    return {q:`${T.was} ${pz(p)} der getesteten ${T.N} ${habenT(T)}. Der Test ist bei ${pz(se)} der ${T.N} ${T.m} positiv und bei ${pz(sp)} der ${T.N} ${T.o} negativ. Rechne mit 1000 Getesteten: Wie groß ist der Anteil ${T.m} unter allen mit positivem Test?\n${konT(T)}`,
      sol:[`${gross(T.m)}: $1000\\cdot ${d1(p/100)}=${k}$`,`Davon positiv: $${k}\\cdot ${d1(se/100)}=${x}$`,`${gross(T.o)}: $1000-${k}=${g}$`,`Davon positiv: $${g}\\cdot (1-${d1(sp/100)})=${y}$`,...teil(P('K','T'),x,x+y,`\\frac{${x}}{${x}+${y}}`),...ca(x,x+y)],graph:tafelT(x,k-x,y,g-y),e:{p:[x,x+y]}}}
  const r=100*x/(x+y),wahr=i%3===0,w=wahr?r:se;if(nenner(x,x+y)>20||!ganz(r)||r>=se)return null;
  return {q:`${T.was} ${pz(p)} der ${T.N} ${habenT(T)}. Der Test ist bei ${pz(se)} der ${T.N} ${T.m} positiv und bei ${pz(100-sp)} der ${T.N} ${T.o} fälschlich positiv. Der Hersteller wirbt: „Von allen positiven Tests sind ${pz(w)} richtig.“ Prüfe die Werbung mit einer Rechnung.\n${konT(T)}`,
    sol:[...kette('P(K\\cap T)',d1(p/100)+'\\cdot '+d1(se/100),d1(x/N)),...kette(`P(${NK}\\cap T)`,d1(1-p/100)+'\\cdot '+d1(1-sp/100),d1(y/N)),...teil(P('K','T'),x/N,(x+y)/N),`Richtig sind ${pz(r)} der positiven Tests.`,wahr?'Die Werbung stimmt.':`Die Werbung stimmt nicht. ${pz(se)} ist $${P('T','K')}$, die Bedingung wurde vertauscht.`],graph:tafelT(x,k-x,y,g-y),e:{p:[x,x+y],ja:+wahr}};
},
D03:(R,d,i)=>{
  const T=TEST[i%5],PK=P('K',NT);
  if(d===0){const n=R.pick([50,100,200,250,300,400,500]),p=R.int(1,12),a=n*p/100;if(!ganz(a)||a<1)return null;const x=Math.round(a),ge=i%2===0;
    return {q:`${T.was} Unter den negativen Tests gehören ${n-x} zu ${T.D} ${T.o} und ${x} zu ${T.D} ${T.m}. Berechne die Wahrscheinlichkeit dafür, dass ${T.eine} mit negativem Test ${ge?'wirklich '+T.nKd:'trotzdem '+T.Kd}.\n${konT(T)}`,sol:[`Die Bedingung ist „Test negativ“: $${n-x}+${x}=${n}$`,...teil(ge?P(NK,NT):PK,ge?n-x:x,n),...inProz(ge?n-x:x,n)],e:{p:[ge?n-x:x,n]}}}
  const N=1000,p=R.pick([5,10,20,30,40]),se=R.pick([70,80,85,90,95,96]),sp=R.pick([80,90,95,98,99]),k=N*p/100,g=N-k,a=k*(100-se)/100,b=g*sp/100;if(!ganz(a)||!ganz(b)||a<1)return null;const x=Math.round(a),y=Math.round(b),n=nenner(x,x+y);
  if(d===1){if(n>200)return null;
    return {q:`${T.was} ${pz(p)} der getesteten ${T.N} ${habenT(T)}. Der Test ist bei ${pz(se)} der ${T.N} ${T.m} positiv und bei ${pz(sp)} der ${T.N} ${T.o} negativ. Berechne den Anteil ${T.m} unter allen mit negativem Test.\n${konT(T)}`,
      sol:[...kette(`P(K\\cap ${NT})`,`${d1(p/100)}\\cdot (1-${d1(se/100)})`,d1(x/N)),...kette(`P(${NK}\\cap ${NT})`,d1(1-p/100)+'\\cdot '+d1(sp/100),d1(y/N)),...kette('P('+NT+')',d1(x/N)+'+'+d1(y/N),d1((x+y)/N)),...teil(PK,x/N,(x+y)/N),...ca(x,x+y)],graph:tafelT(k-x,x,g-y,y),e:{p:[x,x+y]}}}
  const r=100*x/(x+y),v=i%3;if(!ganz(2*r)||r>12)return null;const grenze=v===0?r:v===1?r+1:Math.max(.5,r-1);if(v===2&&grenze>=r)return null;const ja=r<grenze;
  return {q:`${T.was} ${pz(p)} der ${T.N} ${habenT(T)}. Der Test erkennt ${pz(se)} der ${T.N} ${T.m} und ist bei ${pz(sp)} der ${T.N} ${T.o} negativ. Vorgeschrieben ist: Unter allen mit negativem Test sind weniger als ${pz(grenze)} ${T.m}. Prüfe, ob der Test die Vorschrift erfüllt.\n${konT(T)}`,
    sol:[...kette(`P(K\\cap ${NT})`,`${d1(p/100)}\\cdot (1-${d1(se/100)})`,d1(x/N)),...kette('P('+NT+')',`${d1(x/N)}+${d1(1-p/100)}\\cdot ${d1(sp/100)}`,d1((x+y)/N)),...teil(PK,x/N,(x+y)/N),`Das sind ${pz(r)}. Erlaubt sind weniger als ${pz(grenze)}.`,ja?'Der Test erfüllt die Vorschrift.':v===0?'Der Anteil ist genau so groß wie die Grenze, aber nicht kleiner. Der Test erfüllt die Vorschrift nicht.':'Der Test erfüllt die Vorschrift nicht.'],graph:tafelT(k-x,x,g-y,y),e:{p:[x,x+y],ja:+ja}};
},
D04:(R,d,i)=>{
  const T=TEST[i%5],PK=P('K','T');
  const se=d?R.pick([80,90]):100,f=R.pick([5,10,20]),G=()=>{const k=1000*R.pick([1,2,5,10,20,30,40,50])/100,a=k*se/100,b=(1000-k)*f/100;return {k,a,b,g:1000-k}},U=G(),V=G();
  if(d<2){if(U.k===V.k||Math.max(U.k,V.k)<3*Math.min(U.k,V.k)||![U,V].every(x=>ganz(x.a)&&ganz(x.b)&&nenner(x.a,x.a+x.b)<(d?100:130)))return null;
    const mehr=V.a/(V.a+V.b)>U.a/(U.a+U.b),L=(n,x)=>[`Gruppe ${n}: ${x.a} richtige Treffer, $${x.g}\\cdot ${d1(f/100)}=${x.b}$ Fehlalarme`,...teil(PK,x.a,x.a+x.b,`\\frac{${x.a}}{${x.a}+${x.b}}`)];
    return {q:d?`${T.was} Der Test ist bei ${pz(se)} der ${T.N} ${T.m} positiv und bei ${pz(f)} der ${T.N} ${T.o} fälschlich positiv. ${pz(U.k/10)} aus Gruppe 1 und ${pz(V.k/10)} aus Gruppe 2 ${habenT(T)}. Vergleiche für beide Gruppen den Anteil ${T.m} unter allen mit positivem Test. Rechne mit je 1000 Getesteten.\n${konT(T)}`:
      `${T.was} Getestet werden zwei Gruppen mit je 1000 ${T.D}. In Gruppe 1 sind ${U.k} ${T.m}, in Gruppe 2 sind es ${V.k}. Bei allen ${T.D} ${T.m} ist der Test positiv, aber auch bei ${pz(f)} der ${T.N} ${T.o}. Vergleiche für beide Gruppen den Anteil ${T.m} unter allen mit positivem Test.\n${konT(T)}`,
      sol:[...(d?[`${gross(T.m)}: $1000\\cdot ${d1(U.k/1000)}=${U.k}$ und $1000\\cdot ${d1(V.k/1000)}=${V.k}$`]:[]),...L(1,U),...L(2,V),`In Gruppe ${mehr?2:1} ist der Anteil größer. Dort gibt es mehr richtige Treffer und weniger Fehlalarme.`],e:{p:[U.a,U.a+U.b],r:[V.a,V.a+V.b],gr:mehr?2:1}}}
  const s=R.pick([60,70,75,80,90,95,96,98,99]),h=R.pick([1,2,4,5,6,10,15,20,25,30]),n=nenner(h,s+h);if(n>20)return null;const c=rund((s+h)/100),x=astwert(h/100,c);
  return {q:`${T.was} Der Test ist bei ${pz(s)} der ${T.N} ${T.m} positiv und bei ${pz(h)} der ${T.N} ${T.o} fälschlich positiv. Der Anteil der ${T.N} ${T.m} an allen ist $x$. Für welchen Wert von $x$ ist genau die Hälfte der positiven Tests richtig? Erkläre, was bei einem kleineren $x$ passiert.\n${konT(T)}`,
    sol:[S(`P(K\\cap T)=${d1(s/100)}x`),S(`P(${NK}\\cap T)=${d1(h/100)}(1-x)`),'Die Hälfte ist richtig, wenn beide gleich groß sind:',S(`${d1(s/100)}x=${d1(h/100)}(1-x)`),S(`${d1(s/100)}x=${d1(h/100)}-${d1(h/100)}x${STR}+${d1(h/100)}x`),...(c===1?[S(`x=${d1(h/100)}`)]:[S(`${d1(c)}x=${d1(h/100)}${STR}{:}\\,${d1(c)}`),S(`x=${astTeX(x)}`)]),'Ist $x$ kleiner, gibt es mehr Fehlalarme als richtige Treffer.'],e:{x}};
},
/* ---- Unabhängigkeit ---- */
E01:(R,d,i)=>{
  const ja=i%2===0;
  if(d===0){const a=R.int(1,9)/10,b=R.int(1,9)/10,m=rund(a*b),s=ja?m:rund(m+R.pick([-.1,-.05,-.02,.02,.05,.1]));if(a===b||s<=0||s>=Math.min(a,b)||a+b-s>=1)return null;
    return {q:`Es gilt $P(A)=${d1(a)}$, $P(B)=${d1(b)}$ und $${UND}=${d1(s)}$. Prüfe, ob $A$ und $B$ unabhängig sind.`,sol:['Berechne das Produkt und vergleiche es mit $'+UND+'$.',...kette(PROD,d1(a)+'\\cdot '+d1(b),d1(m)),S(`${UND}=${d1(s)}`),urteil(ja)],e:{m,s,ja:+ja}}}
  if(d===1){const N=R.pick([100,200,1000]),a=R.int(1,9)/10,b=R.int(1,9)/10,m=Math.round(N*a*b),x=ja?m:m+R.pick([-2,-1,1,2]),A=Math.round(N*a),B=Math.round(N*b),v=[x,A-x,B-x,N-A-B+x];if(a===b||!ganz(N*a*b)||v.some(y=>y<3))return null;
    return {q:'Prüfe, ob $A$ und $B$ unabhängig sind.\nDie Vierfeldertafel zeigt Anzahlen.',blatt:tafel(...v,{ohne:1}),sol:[`Insgesamt: $${v.join('+')}=${N}$`,...kette('P(A)',`\\frac{${v[0]}+${v[1]}}{${N}}`,d1(a)),...kette('P(B)',`\\frac{${v[0]}+${v[2]}}{${N}}`,d1(b)),...kette(PROD,d1(a)+'\\cdot '+d1(b),d1(a*b)),...kette(UND,q(x,N),d1(x/N)),urteil(ja)],e:{m:rund(a*b),s:rund(x/N),ja:+ja}}}
  const n=R.pick([6,8,10,12,20]),[t,f]=zahlEreignis(R,n),[u,g]=zahlEreignis(R,n),L=fakt(n),A=L.filter(f),B=L.filter(g),C=A.filter(g),un=C.length*n===A.length*B.length;if(t===u||un!==ja||!C.length||A.length===n||B.length===n||C.length===A.length||C.length===B.length)return null;
  const wo=n===6?'Ein Würfel wird einmal geworfen.':`Ein Glücksrad mit ${n} gleich großen Feldern und den Zahlen 1 bis ${n} wird einmal gedreht.`;
  return {q:`${wo} $A$ bedeutet „Die Zahl ist ${t}“, $B$ bedeutet „Die Zahl ist ${u}“. Prüfe, ob $A$ und $B$ unabhängig sind.`,sol:[`Zu $A$ gehören ${A.length} Zahlen, zu $B$ gehören ${B.length}.`.replace(/gehören 1 Zahlen/,'gehört 1 Zahl').replace(/gehören 1\./,'gehört 1.'),C.length===1?`In beiden ist nur die ${C[0]}.`:`In beiden sind ${und(C)}.`,...kette(PROD,q(A.length,n)+'\\cdot '+q(B.length,n),q(A.length*B.length,n*n),kurz(A.length*B.length,n*n)),...kette(UND,q(C.length,n),kurz(C.length,n)),urteil(ja)],e:{m:[A.length*B.length,n*n],s:[C.length,n],ja:+ja}};
},
E02:(R,d,i)=>{
  const rauch=(i>>1)%3===2, U=[['Zwei Ampeln in verschiedenen Stadtteilen schalten unabhängig voneinander.','Die erste zeigt','Grün','die zweite','beide zeigen','Grün'],['Mia und Jan werfen nacheinander auf den Korb. Ihre Würfe sind unabhängig.','Mia trifft','','Jan','beide treffen',''],['Zwei Rauchmelder arbeiten unabhängig voneinander.','Bei Rauch meldet sich der erste','','der zweite','beide melden sich','']][(i>>1)%3];
  if(d===0){const a=R.int(1,9)/10,b=R.int(1,19)/20;if(a===b||rauch&&Math.min(a,b)<.7)return null;
    if(i%2)return {q:`${U[0]} ${U[1]} mit der Wahrscheinlichkeit $${d1(a)}$${U[2]?' '+U[2]:''}, ${U[3]} mit der Wahrscheinlichkeit $${d1(b)}$. Berechne die Wahrscheinlichkeit für „${gross(U[4])}${U[5]?' '+U[5]:''}“.`,sol:['$A$ steht für das erste, $B$ für das zweite Ereignis. Sie sind unabhängig.',...kette(UND,PROD,d1(a)+'\\cdot '+d1(b),d1(a*b))],e:{p:rund(a*b),f:UND}};
    return {q:`$A$ und $B$ sind unabhängig. Es gilt $P(A)=${d1(a)}$ und $P(B)=${d1(b)}$. Berechne $${UND}$.`,sol:['$A$ und $B$ sind unabhängig, deshalb darfst du multiplizieren.',...kette(UND,PROD,d1(a)+'\\cdot '+d1(b),d1(a*b))],e:{p:rund(a*b),f:UND}}}
  if(d===1){const a=R.int(2,18)/20,b=R.int(1,9)/10,s=rund(a*b),um=R.int(0,1),[x,y]=um?['B','A']:['A','B'],lin=f=>[S(`${d1(s)}=${d1(a)}\\cdot P(${f})${STR}{:}\\,${d1(a)}`),S(`${d1(b)}=P(${f})`)];if(a===b||rauch&&Math.min(a,b)<.7)return null;
    if(i%2)return {q:`${U[0]} ${U[1]} mit der Wahrscheinlichkeit $${d1(a)}$${U[2]?' '+U[2]:''}. Die Wahrscheinlichkeit für „${gross(U[4])}${U[5]?' '+U[5]:''}“ beträgt $${d1(s)}$. Berechne die Wahrscheinlichkeit $P(B)$ für ${({'die zweite':'die zweite Ampel',Jan:'Jan','der zweite':'den zweiten Rauchmelder'})[U[3]]}.`,sol:['$A$ steht für das erste, $B$ für das zweite Ereignis.',S(`${UND}=${PROD}`),...lin('B')],e:{p:b,x:'B'}};
    return {q:`$A$ und $B$ sind unabhängig. Es gilt $P(${x})=${d1(a)}$ und $${UND}=${d1(s)}$. Berechne $P(${y})$.`,sol:['Setze in die Gleichung für unabhängige Ereignisse ein.',S(`${UND}=P(${x})\\cdot P(${y})`),...lin(y)],e:{p:b,x:y}}}
  const a=R.int(1,8)/10,b=R.int(1,18)/20,c=rund(1-a),g=rund(a+b-a*b),[x,y]=i%2?['B','A']:['A','B'];if(a===b||c===b)return null;
  return {q:`$A$ und $B$ sind unabhängig. Es gilt $P(${x})=${d1(a)}$ und $P(A\\cup B)=${d1(g)}$. Berechne $x=P(${y})$.`,sol:['Bei unabhängigen Ereignissen ist $'+UND+`=${d1(a)}x$. Setze in den Additionssatz ein.`,S(`${d1(g)}=${d1(a)}+x-${d1(a)}x`),S(`${d1(g)}=${d1(a)}+${d1(c)}x${STR}-${d1(a)}`),S(`${d1(g-a)}=${d1(c)}x${STR}{:}\\,${d1(c)}`),S(`${d1(b)}=x`)],e:{p:b,x:y}};
},
E03:(R,d,i)=>{
  if(d===2){const a=R.int(1,8)/10,b=R.int(1,17)/20,m=rund(a*b);if(a+b>=1||a===b)return null;
    return {q:`Es gilt $P(A)=${d1(a)}$ und $P(B)=${d1(b)}$. Berechne $P(A\\cup B)$ für zwei Fälle: (1) $A$ und $B$ schließen einander aus. (2) $A$ und $B$ sind unabhängig. Kann beides zugleich gelten?`,sol:[`Fall 1: $${UND}=0$`,...kette('P(A\\cup B)',d1(a)+'+'+d1(b),d1(a+b)),`Fall 2: $${UND}=${d1(a)}\\cdot ${d1(b)}=${d1(m)}$`,...kette('P(A\\cup B)',d1(a)+'+'+d1(b)+'-'+d1(m),d1(a+b-m)),`Nein. $${UND}$ kann nicht zugleich $0$ und $${d1(m)}$ sein. Das ginge nur, wenn $P(A)$ oder $P(B)$ gleich $0$ wäre.`],e:{p:rund(a+b),r:rund(a+b-m)}}}
  const n=R.pick([6,8,10,12]),L=fakt(n),zieh=l=>R.shuffle(L).slice(0,l).sort((x,y)=>x-y),wo=n===6?'Ein Würfel wird einmal geworfen.':`Ein Glücksrad mit ${n} gleich großen Feldern und den Zahlen 1 bis ${n} wird einmal gedreht.`;
  const beweis=(A,B,C)=>[...kette(PROD,q(A.length,n)+'\\cdot '+q(B.length,n),q(A.length*B.length,n*n),kurz(A.length*B.length,n*n)),...(C.length?kette(UND,q(C.length,n),kurz(C.length,n)):[S(UND+'=0')])];
  if(d===0){const A=zieh(R.int(2,n/2)),B=zieh(R.int(2,n/2)),C=A.filter(x=>B.includes(x)),un=C.length*n===A.length*B.length,art=i%3;if([C.length>0,!un,un||!C.length][art])return null;
    return {q:`${wo} Gegeben sind $A=${menge(A)}$ und $B=${menge(B)}$. Prüfe, ob die Ereignisse einander ausschließen und ob sie unabhängig sind.`,sol:[C.length?`Gemeinsam ${C.length>1?'sind':'ist'} ${und(C)}. Sie schließen einander nicht aus.`:'Keine Zahl steht in beiden Mengen. Sie schließen einander aus.',...beweis(A,B,C),urteil(un)],e:{aus:+!C.length,ja:+un,m:[A.length*B.length,n*n],s:[C.length,n]}}}
  const a=R.pick([n/2,n/2,2*n/3,n/3,n/4,3*n/4]),b=R.int(2,4),c=a*b/n;if(!ganz(a)||!ganz(c)||c<1||c===b||a<2||a>n-b+c)return null;
  const A=zieh(a),rest=L.filter(x=>!A.includes(x)),bau=k=>k<0||k>a||b-k>rest.length||b-k<0?null:[...R.shuffle(A).slice(0,k),...R.shuffle(rest).slice(0,b-k)].sort((x,y)=>x-y),B=bau(c),X=bau(c-1),Y=bau(c+1);if(!X||!Y)return null;const C=A.filter(x=>B.includes(x)),T=l=>'{'+l.join('; ')+'}';
  return {q:`${wo} Es gilt $A=${menge(A)}$. Gib ein Ereignis $B$ mit genau ${b} Zahlen an, das von $A$ unabhängig ist. Weise die Unabhängigkeit nach.`,sol:[S('P(A)='+q(a,n)+(kurz(a,n)!==q(a,n)?'='+kurz(a,n):'')),`Derselbe Anteil von $B$ muss in $A$ liegen: $${b}\\cdot ${kurz(a,n)}=${c}$`,`Nimm ${c===1?'eine Zahl':c+' Zahlen'} aus $A$ und ${b-c===1?'eine':b-c} andere, zum Beispiel:`,S('B='+menge(B)),...beweis(A,B,C),'Beide Werte sind gleich. $A$ und $B$ sind unabhängig.'],e:{b:T(B),opt:R.shuffle([B,X,Y]).map(T),A,n}};
},
E05:(R,d,i)=>{
  const V=[
    ['Jugendlichen, die morgens frühstücken,','Jugendlichen, die nicht frühstücken,',['fühlen sich','in der ersten Stunde wach'],'Frühstück macht wach.','Wer früher schlafen geht, hat morgens eher Zeit für ein Frühstück und ist auch wacher.'],
    ['Haushalten mit Klavier','Haushalten ohne Klavier',['besitzen','ein Auto'],'Ein Klavier führt zum Autokauf.','Haushalte mit viel Geld können sich eher beides leisten.'],
    ['Tagen mit viel Eisverkauf','Tagen mit wenig Eisverkauf',['war an','das Freibad voll'],'Eis lockt die Leute ins Freibad.','Bei Hitze wird mehr Eis verkauft, und das Freibad ist voller.'],
    ['Personen mit Lauftreff','Personen ohne Lauftreff',['schlafen','gut'],'Der Lauftreff sorgt für guten Schlaf.','Zum Lauftreff gehen vor allem gesunde Menschen, und die schlafen oft auch ohne Laufen gut.'],
    ['Fahrrädern mit teurem Schloss','Fahrrädern mit billigem Schloss',['wurden','gestohlen'],'Teure Schlösser locken Diebe an.','Teure Schlösser hängen meist an teuren Rädern, und die werden öfter gestohlen.'],
    ['Kindern mit großen Schuhen','Kindern mit kleinen Schuhen',['können','flüssig lesen'],'Große Füße helfen beim Lesen.','Ältere Kinder haben größere Füße und können besser lesen.']][i%6];
  if(d<2){const n=R.pick([20,40,50,60,80]),m=R.pick([20,40,50,60,80]),x=R.int(5,18)/20,y=!d&&(i>>1)%2?x:R.int(2,16)/20,k=n*x,l=m*y;if(n===m||!ganz(k)||!ganz(l)||(d||x!==y)&&x<y+.1)return null;const K=Math.round(k),J=Math.round(l),gl=x===y;
    const t=`Von ${n} ${V[0]} ${V[2][0]} ${K} ${V[2][1]}, von ${m} ${V[1]} ${J}. Berechne beide Anteile.`,r=[`Erste Gruppe: $${q(K,n)}=${d1(x)}$`,`Zweite Gruppe: $${q(J,m)}=${d1(y)}$`];
    if(!d)return {q:`${t} Hängen die beiden Merkmale in diesen Daten zusammen?`,sol:[...r,gl?'Die Anteile sind gleich. In diesen Daten hängen die Merkmale nicht zusammen.':'Die Anteile sind verschieden. In diesen Daten hängen die Merkmale zusammen.'],e:{p:[K,n],r:[J,m],ja:+!gl}};
    return {q:`${t} Jemand sagt: „${V[3]}“ Beurteile, ob die Daten das beweisen.`,sol:[...r,'Die Anteile sind verschieden, es gibt also einen Zusammenhang.','Das beweist noch keine Ursache. Es kann auch so sein:',V[4]],e:{p:[K,n],r:[J,m],w:V[4],opt:R.shuffle([V[4],'Der Unterschied kommt nur daher, dass die Gruppen verschieden groß sind.','Beide Anteile sind gleich groß, es gibt gar keinen Zusammenhang.'])}}}
  const [A,B]=R.pick([['fährt täglich Rad','isst vegetarisch'],['hat ein Abo für Musik','geht gern auf Konzerte'],['liest täglich Nachrichten','war bei der letzten Wahl'],['treibt Sport','schläft gut'],['kocht täglich','kauft auf dem Markt ein']]),[wie,warum]=[['Eine Zeitung macht eine freiwillige Umfrage auf ihrer Website.','Mitgemacht haben nur Leute, die die Website kennen und Lust dazu hatten.'],['Eine Klasse befragt Leute vor einem Bahnhof.','Befragt wurden nur Leute, die gerade am Bahnhof waren.'],['Ein Verein befragt seine Mitglieder.','Befragt wurden nur Mitglieder. Andere Leute können ganz anders antworten.']][i%3],ja=(i>>1)%2===0;
  const N=R.pick([100,200]),a=R.int(2,8)/10,b=R.int(2,8)/10,m=Math.round(N*a*b),x=ja?m:m+R.pick([-8,-6,6,8]),Z=Math.round(N*a),Y=Math.round(N*b),v=[x,Z-x,Y-x,N-Z-Y+x];if(a===b||v.some(y=>y<3))return null;
  return {q:`${wie} $A$ bedeutet „${A}“, $B$ bedeutet „${B}“.\nPrüfe, ob $A$ und $B$ bei den Befragten unabhängig sind. Darfst du das Ergebnis auf die ganze Stadt übertragen?`,blatt:tafel(...v,{ohne:1}),sol:[`Insgesamt: $${v.join('+')}=${N}$`,...kette(PROD,q(Z,N)+'\\cdot '+q(Y,N),d1(a*b)),...kette(UND,q(x,N),d1(x/N)),ja?'Bei den Befragten sind $A$ und $B$ unabhängig.':'Bei den Befragten sind $A$ und $B$ abhängig.',warum,'Auf die ganze Stadt lässt sich das nicht übertragen.'],e:{m:rund(a*b),s:rund(x/N),ja:+ja,ueb:0}};
},
/* ---- Fehlende Angaben ---- */
F01:(R,d,i)=>{
  if(d===0){const a=R.int(3,9)/10,b=R.int(1,8)/10,x=R.int(1,9)/10,g=rund(a*x+b*(1-x));if(a<=b)return null;const L=mischung(a,b,g);
    return {q:`Ein Spiel hat zwei Level. In Level 1 gewinnst du $${d1(100*a)}\\,\\%$ der Runden, in Level 2 sind es $${d1(100*b)}\\,\\%$. Insgesamt hast du $${d1(100*g)}\\,\\%$ gewonnen. $x$ ist der Anteil der Runden in Level 1. Löse die Gleichung und erkläre, was $x$ bedeutet.\n$${d1(a)}x+${d1(b)}(1-x)=${d1(g)}$`,sol:[...L.z.slice(1),`${pz(100*x)} der Runden hast du in Level 1 gespielt.`],e:{x}}}
  const Q=QUELLE[i%6],nein=R.int(0,1),w=nein?Q.nein:Q.ja;
  if(d===1){const a=R.int(2,18)/20,b=R.int(1,16)/20,x=R.int(1,9)/10,g=rund(a*x+b*(1-x));if(a<=b||!ganz(1000*g))return null;const L=mischung(a,b,g);
    return {q:`${Q.an(Q.teil)} ${rate(Q.a,100*a,w)} ${rate(Q.b,100*b,w)} ${rate('Insgesamt',100*g,w)} Berechne den Anteil $x$, der ${Q.Ad}.`,sol:[...L.z,`Der Anteil beträgt ${pz(100*x)}.`],e:{x}}}
  const art=i%3,a=R.int(4,17)/20,b=art===2?rund(a-R.int(2,6)/20):a,g=art===0?a:art===1?rund(a+R.pick([-.1,-.05,.05,.1])):rund(a+(a-b)*R.pick([.2,.5]));if(b<.05||g>=1||g<=0||!ganz(1000*g))return null;
  const L=art===2&&mischung(a,b,g),glg=S(`${d1(a)}x+${d1(a)}(1-x)=${d1(g)}`);
  return {q:`${Q.an(Q.teil)} ${rate(Q.a,100*a,w)} ${rate(Q.b,100*b,w)} Jemand meldet: „${rate('Insgesamt',100*g,w)}“ $x$ ist der Anteil, der ${Q.Ad}. Untersuche, welche Werte $x$ haben kann.`,
    sol:art===2?[...L.z,`Ein Anteil kann nicht größer als $1$ sein. Kein Wert für $x$ passt, die Meldung ist falsch.`]:[glg,S(`${d1(a)}x+${d1(a)}-${d1(a)}x=${d1(g)}`),S(`${d1(a)}=${d1(g)}`),art?'Das ist falsch, egal wie groß $x$ ist. Kein Wert für $x$ passt, die Meldung ist falsch.':'Das stimmt immer. Jeder Wert für $x$ zwischen $0$ und $1$ passt, der Anteil lässt sich nicht bestimmen.'],e:{w:['jeder Wert passt','kein Wert passt','kein Wert passt'][art],a,b,g}};
},
F02:(R,d,i)=>{
  const a=R.int(2,8)/10,c=rund(1-a);
  if(d===0){const r=R.int(1,9)/10,x=R.int(1,9)/10,g=rund(a*r+c*x);if(r===x)return null;const L=luecke(a,r,c,g);return {q:`Zwei Pfade im Baumdiagramm führen zu $B$. Es gilt $P(A)=${d1(a)}$, $${PBA}=${d1(r)}$ und $P(B)=${d1(g)}$. Berechne $x=${P('B',NA)}$ mit dieser Gleichung.\n$${d1(a)}\\cdot ${d1(r)}+${d1(c)}x=${d1(g)}$`,sol:L.z.slice(1).concat(`$${P('B',NA)}=${d1(x)}$`),e:{x}}}
  const Q=QUELLE[i%6],nein=R.int(0,1),w=nein?Q.nein:Q.ja,r=R.int(1,19)/20,x=d===1?R.int(1,19)/20:[R.int(1,19)/20,-R.int(1,6)/10,1+R.int(1,6)/10][i%3],g=rund(a*r+c*x);if(r===x||g<=.02||g>=.98||!ganz(1000*g))return null;const L=luecke(a,r,c,g),ok=x>0&&x<1;
  const satz=rate(Q.b,100*x,w);
  return {q:`${Q.an(pz(100*a))} ${rate(Q.a,100*r,w)} ${d===2?`In einer Meldung steht: „${rate('Insgesamt',100*g,w)}“ Berechne, welcher Anteil $x$ dann in der zweiten Gruppe nötig wäre, und beurteile die Meldung.`:`${rate('Insgesamt',100*g,w)} Berechne den entsprechenden Anteil $x$ in der zweiten Gruppe.`}`,
    sol:['$x$ gehört zur zweiten Gruppe mit dem Anteil $'+d1(c)+'$.',...L.z,...(ok?[satz,...(d===2?['Die Meldung ist möglich.']:[])]:[x<0?'Ein Anteil kann nicht kleiner als $0$ sein. Die Meldung ist falsch.':'Ein Anteil kann nicht größer als $1$ sein. Die Meldung ist falsch.'])],e:{x,...(d===2?{ja:+ok}:{})}};
},
F04:(R,d,i)=>{
  if(d===0){const ja=i%2===0,a=R.int(1,18)/20,b=R.int(2,18)/20,r=R.int(1,9)/10,s=rund(b*r);if(a===b||s===a||ja!==(s<a)||rund(a+b-s)>1)return null;
    return {q:`Jemand gibt an: $P(A)=${d1(a)}$, $P(B)=${d1(b)}$ und $${PAB}=${d1(r)}$. Prüfe, ob diese Angaben zusammenpassen.`,sol:[...kette(UND,`P(B)\\cdot ${PAB}`,d1(b)+'\\cdot '+d1(r),d1(s)),'$A\\cap B$ ist ein Teil von $A$. Der Wert darf also nicht größer sein als $P(A)$.',ja?`$${d1(s)}<${d1(a)}$. Die Angaben passen zusammen.`:`$${d1(s)}>${d1(a)}$. Die Angaben passen nicht zusammen.`],e:{s,ja:+ja}}}
  if(d===1){const M=merk(R,i),a=R.int(2,8)*10,b=R.pick([20,25,40,50,60,80]),x=R.int(1,15)*2,y=x+R.int(2,10)*2;if(a===b||y>Math.min(a,b)||x<a+b-100||!ganz(20*x/b)||!ganz(20*y/b))return null;
    return {q:`Von 100 ${M.D} ${M.A[0]} ${a} ${M.A[2]}, und ${b} ${pl(M.B)}. Auf wie viele beides zutrifft, ist nicht bekannt. Berechne $${PAB}$ einmal für ${x} und einmal für ${y} ${M.N} mit beiden Merkmalen. Ist $${PAB}$ durch die Angaben ${a} und ${b} schon festgelegt?\n${M.kon}`,
      sol:[`Bei ${x}: $${PAB}=${q(x,b)}=${d1(x/b)}$`,`Bei ${y}: $${PAB}=${q(y,b)}=${d1(y/b)}$`,'In beiden Fällen stimmen die Angaben, aber die Ergebnisse sind verschieden.',`$${PAB}$ ist nicht festgelegt.`],e:{p:[x,b],r:[y,b],x,y}}}
  const a=R.int(2,18)/20,b=R.int(2,18)/20,u=rund(Math.max(0,a+b-1)),o=Math.min(a,b),[z,n]=ganzzahl(u,b),[Z,N]=ganzzahl(o,b);if(a===b||nenner(z,n)>10||nenner(Z,N)>10||u===0&&R.int(0,2))return null;
  return {q:`Bekannt sind nur $P(A)=${d1(a)}$ und $P(B)=${d1(b)}$. Berechne den kleinsten und den größten Wert, den $${PAB}$ haben kann.`,
    sol:[`Größter Wert: $${UND}$ ist höchstens so groß wie die kleinere der beiden Wahrscheinlichkeiten, also $${d1(o)}$.`,...teil(PAB,o,b),u?`Kleinster Wert: $P(A\\cup B)$ ist höchstens $1$. Die Überschneidung ist also mindestens $${d1(a)}+${d1(b)}-1=${d1(u)}$.`:`Kleinster Wert: Wegen $${d1(a)}+${d1(b)}\\leq 1$ können $A$ und $B$ einander ausschließen.`,...(u?teil(PAB,u,b):[S(PAB+'=0')]),'Jeder Wert dazwischen ist auch möglich.'],e:{u:[z,n],o:[Z,N]}};
}
};
const gleich=t=>t.typ+JSON.stringify(t.e);
return {types,blocks,AB,...MTR.blatt({types,BAU,grund:['T1','T1','T13','T3'],gleich,AB,passt})};
})();
if(typeof module!=='undefined')module.exports=MT;
