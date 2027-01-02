/* #17 · Binomialverteilung, Klasse 11/12. Kennungen wie im Katalog (A01 …), gebaut ist der Kern. Festlegungen: regeln/binomial.md
   Aufgabe: { typ, q (erste Zeile Auftrag oder ganzer Sachtext), sol (Zeilen), e (Ergebnisse für antworten.js), blatt (Bild zur Aufgabe), graph (Bild zur Lösung) }
   Bilder als Daten: { art: 'hist', von, p: [Höhen ab k = von], zahl: Höhen anschreiben, mark: [von, bis] } und { art: 'verteilung', x, p, name, k } wie in wahrscheinlichkeit/gen.js
   Neue Typen immer HINTEN an die Liste types anhängen: Ihre Stelle steckt in der Blattnummer. */
var MT=(function(){
'use strict';
const MTR=typeof MTP!=='undefined'?MTP:require('../../shared/polynom.js');
const blocks=['Gemischt','Bernoulli-Kette erkennen','Bernoulli-Formel','Höchstens und mindestens','Histogramme','Erwartungswert und Streuung','n oder p gesucht','Wie viele Versuche?'];
const AB=20;
const types=[
  [1,'A01','Treffer und Niete festlegen',['Gehe alle möglichen Ergebnisse durch und frage jedes Mal: Ist das ein Treffer?','Eine Farbe ist ohne Wahrscheinlichkeit angegeben. Wie viel bleibt für sie übrig?','Kann eine Zahl zugleich Treffer und Niete sein?'],'Zwei mögliche Ergebnisse heißt nicht, dass beide gleich wahrscheinlich sind.'],
  [1,'A02','Bernoulli-Kette erkennen',['Was ist beim zweiten Versuch anders als beim ersten?','Weißt du schon vor dem Start, wie viele Versuche es werden?','Verrät dir ein Ergebnis etwas über das nächste?'],'Treffer oder Niete allein reicht noch nicht. Auch die anderen Bedingungen müssen erfüllt sein.'],
  [1,'A03','n und p aus dem Text bestimmen',['Was wird hier immer wieder gemacht?','Lies genau, was $X$ zählt. Gehört die Prozentzahl wirklich dazu?','Was zählt $X$: einzelne Dinge oder Paare?'],'Wie viele Treffer es am Ende waren, ist ein Wert von $X$ und nicht $n$.'],
  [1,'A04','Ziehen mit und ohne Zurücklegen',['Wie viele liegen vor dem zweiten Zug in der Kiste?','Was fehlt in der Kiste, wenn zuerst ein Treffer gezogen wurde?','Berechne beide Werte und bilde den Unterschied.'],'Zufällig gezogen heißt noch nicht unabhängig. Ohne Zurücklegen ändert jeder Zug den Inhalt.'],
  [2,'B01','Wahrscheinlichkeit einer Reihenfolge',['Schreibe unter jeden Buchstaben seine Wahrscheinlichkeit.','Welche zwei verschiedenen Faktoren kommen in deinem Produkt vor?','Zähle nur, wie oft jeder Faktor vorkommt.'],'Ist die Reihenfolge fest, gibt es nur einen Pfad. Den Binomialkoeffizienten brauchst du hier nicht.'],
  [2,'B02','Reihenfolgen zählen',['Schreibe einige Reihenfolgen mit T und N auf, bis du ein Muster siehst.','Stelle dir leere Plätze vor und verteile die Treffer darauf.','Ein Platz ist schon vergeben. Wie viele sind noch frei?'],'Zwei Treffer sind nicht zu unterscheiden. Vertauschst du sie, entsteht keine neue Reihenfolge.'],
  [2,'B03','Bernoulli-Formel erklären',['Schreibe eine passende Reihenfolge auf und berechne ihre Wahrscheinlichkeit.','Wie viele Nieten gibt es, wenn die Treffer feststehen?','Prüfe drei Dinge einzeln: Anzahl der Reihenfolgen, Treffer, Nieten.'],'Der Binomialkoeffizient ist eine Anzahl und keine Wahrscheinlichkeit.'],
  [2,'B04','Genau k Treffer',['Wie viele Nieten gehören zu dieser Trefferzahl?','Welche Zahl im Text ist die Anzahl der Treffer?','Wie viele Treffer sind das als Anzahl?'],'Ohne den Binomialkoeffizienten hast du nur eine einzige Reihenfolge berechnet.'],
  [3,'C01','Wörter in Grenzen übersetzen',['Setze zur Probe die genannte Zahl ein: Gehört sie dazu?','Es gibt zwei Grenzen. Prüfe beide einzeln.','Eine Anzahl ist immer eine ganze Zahl.'],'Bei „weniger als“ und „mehr als“ gehört die genannte Zahl nicht dazu.'],
  [3,'C02','Höchstens oder weniger als',['Welche Trefferzahlen gehören alle dazu? Die $0$ nicht vergessen.','Dein Taschenrechner summiert ab $0$ bis zu einer Grenze. Welche Grenze brauchst du?','Was ist der größte Wert, der noch unter dem Erwartungswert liegt?'],'$P(X=k)$ ist nur ein einzelner Wert. Bei „höchstens“ kommen alle kleineren dazu.'],
  [3,'C03','Mindestens oder mehr als',['Was ist das Gegenteil von „mindestens ein Treffer“?','Welche Trefferzahlen sind zu klein?','Wie viele Nieten sind dann noch erlaubt?'],'Das Gegenteil von „mindestens $5$“ ist „höchstens $4$“, nicht „höchstens $5$“.'],
  [3,'C04','Zwischen zwei Grenzen',['Nimm alles bis zur oberen Grenze. Was ist davon zu viel?','Schreibe die passenden ganzen Zahlen auf: Welche ist die erste, welche die letzte?','Berechne zuerst den Erwartungswert und gehe von dort nach beiden Seiten.'],'Ziehst du zu viel ab, fehlt die untere Grenze selbst im Ergebnis.'],
  [3,'C06','Mit summierten Werten rechnen',['Was kommt von $P(X\\le 1)$ zu $P(X\\le 2)$ dazu?','Welche Spalten der Tabelle brauchst du, welche nicht?','Wie groß und wie klein kann eine gerundete Zahl in Wirklichkeit sein?'],'In der Zeile $P(X\\le k)$ steht schon eine Summe und nicht die Wahrscheinlichkeit für genau $k$ Treffer.'],
  [4,'D01','Histogramm lesen',['Unter der Säule steht die Trefferzahl, oben ihre Wahrscheinlichkeit.','Welche Säulen gehören zu den genannten Trefferzahlen?','Vergleiche die Höhen der größten Säulen genau.'],'Die Zahl unter der Säule ist keine Wahrscheinlichkeit, sondern eine Anzahl von Treffern.'],
  [4,'D02','Histogramm zeichnen',['Überlege zuerst, wie hoch die höchste Säule wird.','Um wie viel wächst die Summe von einer Spalte zur nächsten?','Fünf Treffer bei fünf Versuchen heißt: keine Niete.'],'Alle Säulen sind gleich breit, und zwischen ihnen ist keine Lücke.'],
  [4,'D03','Verteilung und Bild zuordnen',['Wo liegt die höchste Säule ungefähr?','Auch $k=0$ hat eine Säule. Wie viele Versuche waren es also?','Stelle für beide Anzahlen eine eigene Gleichung auf.'],'Die Anzahl der Säulen ist um eins größer als $n$.'],
  [4,'D04','Treffer und Nieten vertauschen',['Treffer und Nieten ergeben zusammen immer $n$.','Was bedeuten viele Treffer für die Anzahl der Nieten?','Was wird aus der größten Trefferzahl, wenn du Nieten zählst?'],'Aus „mindestens“ wird beim Wechsel zu den Nieten „höchstens“.'],
  [5,'E01','Erwartungswert berechnen und deuten',['Wie viele Treffer hast du im Durchschnitt?','Der Erwartungswert ist ein Durchschnitt. Muss ein Durchschnitt selbst vorkommen?','Vergleiche die Wahrscheinlichkeiten der beiden Nachbarn.'],'Der Erwartungswert sagt nicht, was beim nächsten Mal herauskommt.'],
  [5,'E02','Varianz und Standardabweichung',['Du brauchst die Wahrscheinlichkeit für Treffer und die für Niete.','Die Standardabweichung hat dieselbe Einheit wie $X$.','Kann hier überhaupt etwas anderes herauskommen?'],'Die Varianz ist noch nicht die Standardabweichung. Ein Schritt fehlt.'],
  [5,'E03','Wirkung von n und p',['Was ist $1-p$ bei der ersten und was bei der zweiten Zufallsgröße?','Berechne beide Werte vorher und nachher.','Was für ein Graph gehört zu $p-p^2$?'],'Viermal so viele Versuche heißt nicht viermal so große Standardabweichung.'],
  [5,'E04','Sigma-Intervall bestimmen',['Gehe vom Erwartungswert gleich weit nach links und nach rechts.','Liegt die gerundete Zahl noch im Intervall?','Gibt es weniger als $0$ oder mehr als $n$ Treffer?'],'Nicht normal runden: Die kleinste passende Zahl liegt rechts von der linken Grenze.'],
  [5,'E05','Mit den Sigma-Regeln vergleichen',['Welche Trefferzahlen liegen im Intervall? Die Grenzen gehören dazu.','Die Sigma-Regel ist nur ein Näherungswert.','Gesucht ist, was nicht im Intervall liegt.'],'Die Sigma-Regeln gelten nur ungefähr und passen erst bei großer Standardabweichung gut.'],
  [6,'F01','n oder p aus dem Erwartungswert',['Welche zwei Größen kennst du schon?','Der Erwartungswert und $p$ sind bekannt.','Welche Zahlen sind für $n$ und für $p$ überhaupt erlaubt?'],'Der Erwartungswert ist ein Produkt. Aufgelöst wird deshalb durch Teilen und nicht durch Abziehen.'],
  [6,'F02','n und p aus Erwartungswert und Streuung',['In der Varianz steckt der Erwartungswert schon als Faktor.','Wie kommst du von der Standardabweichung zur Varianz?','Rechne wie gewohnt und prüfe dann die Werte.'],'Nach dem Teilen hast du $1-p$ und noch nicht $p$.'],
  [6,'F03','p aus einer Wahrscheinlichkeit',['Wie oft wird $p$ hier mit sich selbst multipliziert?','Gehe über „kein Treffer“.','Es gibt zwei Reihenfolgen mit genau einem Treffer.'],'Eine Wahrscheinlichkeit ist nie negativ. Eine zweite Lösung musst du trotzdem prüfen.'],
  [6,'F05','Kleinste passende Trefferzahl',['Gehe die Tabelle von links nach rechts durch.','Probiere zuerst einen Wert etwas über dem Erwartungswert.','Bestimme zuerst die Anzahl der Dinge und erst danach die Packungen.'],'Ein Wert knapp unter der Grenze reicht nicht, auch wenn er gerundet passt.'],
  [7,'G01','Mindestens ein Treffer: Wie oft?',['Wie groß ist die Wahrscheinlichkeit, dass es nie klappt?','Die Unbekannte steht im Exponenten.','Wie viele Stellen zeigt die Anzeige, und was ist dahinter?'],'Auch hier wird am Ende aufgerundet: Bei weniger Versuchen ist die Wahrscheinlichkeit zu klein.'],
  [7,'G02','Mehrere Treffer: Wie oft?',['Zu wenig sind hier kein Treffer und genau ein Treffer.','Lass den Taschenrechner verschiedene Werte für $n$ ausprobieren.','Welche Trefferzahlen sind zu wenig?'],'„Mindestens zwei“ ist nicht dasselbe wie zweimal „mindestens einer“.'],
  [7,'G03','n aus einer Wahrscheinlichkeit',['Lauter Treffer: Da gibt es nur einen Pfad.','Was bleibt übrig, wenn du die Wahrscheinlichkeit von $1$ abziehst?','Fang mit wenigen Versuchen an und lege eine kleine Tabelle an.'],'Eine passende Anzahl gefunden heißt nicht, dass es die einzige ist.']
].map(([block,id,name,tip,trap],i)=>({block,id,name,tip,trap,choice:AB+i,kern:true}));

const {S,STR,komma,passt:eng,kette,und}=MTR.hilfen(60);
/* Zeichen, deren Breite polynom.js nicht mitzählt. Ein Bruch ist nur so breit wie sein längerer Teil */
const passt=z=>eng(z.replace(/\\frac\{([^{}]*(?:\{,\}[^{}]*)*)\}\{([^{}]*(?:\{,\}[^{}]*)*)\}/g,(_,a,b)=>a.length>b.length?a:b).replace(/\\binom/g,'||').replace(/\\ln/g,'||a').replace(/\\(le|ge|approx|ne|sqrt|mu|sigma)\b/g,'+'));
const ggt=(a,b)=>b?ggt(b,a%b):Math.abs(a), rund=v=>+v.toFixed(9), ganz=v=>Math.abs(v-Math.round(v))<1e-9;
const q=(z,n)=>'\\frac{'+z+'}{'+n+'}', kurz=(z,n)=>{const g=ggt(z,n)||1;return n/g===1?String(z/g):q(z/g,n/g)};
const d1=v=>komma(rund(v)), pz=v=>'$'+d1(v)+'\\,\\%$', sum=l=>l.reduce((a,b)=>a+b,0), bis=(a,b)=>Array.from({length:Math.max(0,b-a+1)},(_,i)=>a+i), menge=l=>'\\{'+l.join(';')+'\\}';
/* Binomialverteilung */
const ueber=(n,k)=>{let r=1;for(let i=1;i<=k;i++)r=r*(n-k+i)/i;return Math.round(r)}, B=(n,p,k)=>k<0||k>n?0:ueber(n,k)*p**k*(1-p)**(n-k), F=(n,p,k)=>sum(bis(0,Math.min(k,n)).map(i=>B(n,p,i)));
/* gerundete Werte immer mit vier Stellen. klar: auch die Differenz der gerundeten Werte stimmt */
const r4=v=>Math.round(v*1e4)/1e4, v4=v=>v.toFixed(4).replace('.','{,}'), z2=v=>v.toFixed(2).replace('.','{,}'), etwa=v=>S('\\approx '+v4(v)), klar=(a,b)=>Math.abs(r4(a)-r4(b)-r4(a-b))<1e-9, mittel=v=>v>.03&&v<.97;
const TR='Runde auf vier Stellen nach dem Komma.', ca=v=>'Das sind ungefähr '+pz(Math.round(1000*v)/10)+'.';
const le=k=>'P(X\\le '+k+')', gleichK=k=>'P(X='+k+')', bern=(n,p,k)=>`\\binom{${n}}{${k}}\\cdot ${d1(p)}^{${k}}\\cdot ${d1(1-p)}^{${n-k}}`;
const ZAHL=['null','ein','zwei','drei','vier','fünf','sechs','sieben','acht'], np=(n,p)=>`$n=${n}$ und $p=${d1(p)}$`, BV=(n,p)=>`$X$ ist binomialverteilt mit ${np(n,p)}.`;
const MU=(n,p)=>kette('\\mu','n\\cdot p',n+'\\cdot '+d1(p),d1(n*p)), VAR=(n,p)=>kette('V(X)','n\\cdot p\\cdot (1-p)',`${n}\\cdot ${d1(p)}\\cdot ${d1(1-p)}`,d1(n*p*(1-p)));
/* 1 − p = s nach p auflösen */
const nachP=s=>[S(`1-p=${d1(s)}${STR}+p`),S(`1=${d1(s)}+p${STR}-${d1(s)}`),S(`${d1(1-s)}=p`)];
const sigma=(n,p)=>Math.sqrt(n*p*(1-p)), SIG=(n,p)=>{const s=sigma(n,p),v='\\sqrt{'+d1(n*p*(1-p))+'}';return ganz(s*100)?kette('\\sigma','\\sqrt{V(X)}',v,d1(s)):[S('\\sigma=\\sqrt{V(X)}'),S('='+v),S('\\approx '+z2(s))]};
/* σ ohne eigene Zeilen für V(X), die eingesetzten Zahlen stehen trotzdem da */
const SIGK=(n,p)=>{const s=sigma(n,p);return [S('\\sigma=\\sqrt{n\\cdot p\\cdot (1-p)}'),S(`=\\sqrt{${n}\\cdot ${d1(p)}\\cdot ${d1(1-p)}}`),S(`=\\sqrt{${d1(n*p*(1-p))}}`),S(ganz(s*100)?'='+d1(s):'\\approx '+z2(s))]};
/* Säulen für die Lösung: nur der Teil, in dem man etwas sieht */
const hist=(n,p,a,b)=>{const s=sigma(n,p),u=Math.max(0,Math.ceil(n*p-3.5*s)),o=Math.min(n,Math.floor(n*p+3.5*s));return {art:'hist',von:u,p:bis(u,o).map(k=>r4(B(n,p,k))),mark:[a,b]}};

/* ---- Situationen ----  s: Text mit n und p, N und E: Mehrzahl und Einzahl, V und v: Treffer im Nebensatz (Mehrzahl, Einzahl), W und w: Niete, ps: passende Wahrscheinlichkeiten */
const von=p=>'einer Wahrscheinlichkeit von '+(typeof p==='string'?p:pz(100*p));
const LAGE=[
  {s:(n,p)=>`Ein Samen keimt mit ${von(p)}. Leni sät ${n} Samen.`,N:'Samen',E:'ein Samen',V:'keimen',v:'keimt',W:'nicht keimen',w:'nicht keimt',ps:[.6,.7,.8,.9]},
  {s:(n,p)=>`Ein Pfeil von Amir landet mit ${von(p)} im gelben Feld. Amir schießt ${n} Pfeile.`,N:'Pfeile',E:'ein Pfeil',V:'im gelben Feld landen',v:'im gelben Feld landet',W:'das gelbe Feld verfehlen',w:'das gelbe Feld verfehlt',ps:[.3,.4,.6,.7]},
  {s:(n,p)=>`Eine Drehung an einem Glücksrad gewinnt mit ${von(p)}. Auf dem Schulfest wird ${n}-mal gedreht.`,N:'Drehungen',E:'eine Drehung',V:'gewinnen',v:'gewinnt',W:'verlieren',w:'verliert',ps:[.1,.2,.25,.3]},
  {s:(n,p)=>`Ein Paket kommt mit ${von(p)} am nächsten Tag an. Ein Geschäft verschickt ${n} Pakete.`,N:'Pakete',E:'ein Paket',V:'am nächsten Tag ankommen',v:'am nächsten Tag ankommt',W:'später ankommen',w:'später ankommt',ps:[.7,.8,.9]},
  {s:(n,p)=>`Eine Truhe in einem Spiel enthält mit ${von(p)} eine seltene Figur. Juna öffnet ${n} Truhen.`,N:'Truhen',E:'eine Truhe',V:'eine seltene Figur enthalten',v:'eine seltene Figur enthält',W:'keine seltene Figur enthalten',w:'keine seltene Figur enthält',ps:[.05,.1,.2,.3]},
  {s:(n,p)=>`Eine Reservierung in einem Restaurant verfällt mit ${von(p)}. Für heute gibt es ${n} Reservierungen.`,N:'Reservierungen',E:'eine Reservierung',V:'verfallen',v:'verfällt',W:'eingehalten werden',w:'eingehalten wird',ps:[.05,.1,.2]},
  {s:(n,p)=>`Ein alter Drucker druckt ein Plakat mit ${von(p)} schief. Die Theater-AG druckt ${n} Plakate.`,N:'Plakate',E:'ein Plakat',V:'schief gedruckt werden',v:'schief gedruckt wird',W:'gerade gedruckt werden',w:'gerade gedruckt wird',ps:[.05,.1,.2,.3]},
  {s:(n,p)=>`In einem Quiz ist eine geratene Antwort mit ${von(p)} richtig. Milan rät bei ${n} Fragen.`,N:'Antworten',E:'eine Antwort',V:'richtig sind',v:'richtig ist',W:'falsch sind',w:'falsch ist',ps:[.2,.25,.5]},
  {s:(n,p)=>`Eine Nachricht der Schule wird mit ${von(p)} noch am selben Tag gelesen. Die Schule verschickt ${n} Nachrichten.`,N:'Nachrichten',E:'eine Nachricht',V:'am selben Tag gelesen werden',v:'am selben Tag gelesen wird',W:'am selben Tag ungelesen bleiben',w:'am selben Tag ungelesen bleibt',ps:[.6,.7,.8]}];
const lage=(R,wo=()=>true)=>{const L=R.pick(LAGE.filter(L=>L.ps.some(wo)));return {L,p:R.pick(L.ps.filter(wo))}};
const X=(L,nie)=>`$X$ ist die Anzahl der ${L.N}, die ${nie?L.W:L.V}.`, XB=L=>X(L)+' $X$ ist binomialverteilt.';
/* „genau 3 Samen keimen“, bei 1 Einzahl */
const dass=(wort,k,L,nie)=>`${wort} ${k} ${k===1?L.E.split(' ')[1]:L.N} ${nie?k===1?L.w:L.W:k===1?L.v:L.V}`;
const gesucht=s=>`Berechne die Wahrscheinlichkeit dafür, dass ${s}.`;
/* Ergebnisse 1 bis n und Regeln dazu */
const regel=(R,n)=>{const k=R.int(2,n-1);return R.pick([['gerade',x=>x%2===0],['ungerade',x=>x%2===1],['größer als '+k,x=>x>k],['höchstens '+k,x=>x<=k],['durch 3 teilbar',x=>x%3===0]])};
const ZIEH=[['rote','blaue','Kugeln','rot'],['saure','süße','Bonbons','sauer'],['bunte','weiße','Kreiden','bunt'],['grüne','gelbe','Spielsteine','grün']];
const folgen=(n,k)=>{const o=[],f=(s,t,r)=>s.length===n?o.push(s):(t<k&&f(s+'T',t+1,r),r<n-k&&f(s+'N',t,r+1));f('',0,0);return o}, TN=s=>'\\text{'+s+'}';
const misch=(R,n,k)=>R.shuffle([...'T'.repeat(k)+'N'.repeat(n-k)]).join('');
const KETTE=['Ja, das ist eine Bernoulli-Kette.','Nein, die Anzahl der Versuche steht vorher nicht fest.','Nein, die Wahrscheinlichkeit für einen Treffer bleibt nicht gleich.','Nein, die Versuche sind nicht unabhängig voneinander.'];
const GRUND=['','Die Anzahl der Versuche steht vorher nicht fest: ','Die Wahrscheinlichkeit für einen Treffer bleibt nicht gleich: ','Die Versuche sind nicht unabhängig: '];
const HOCH={0:'⁰',1:'¹',2:'²',3:'³',4:'⁴',5:'⁵',6:'⁶',7:'⁷',8:'⁸',9:'⁹'}, hoch=n=>n===1?'':[...String(n)].map(c=>HOCH[c]).join(''), uni=v=>String(rund(v)).replace('.',','), potenz=(v,e)=>d1(v)+(e===1?'':'^{'+e+'}');

const BAU={
/* ---- Bernoulli-Kette erkennen ---- */
A01:(R,d)=>{
  if(d===1){const F4=R.shuffle(['Rot','Blau','Gelb','Grün']),[a,b]=[R.int(1,9)*5,R.int(1,9)*5],c=100-a-b;if(c<10||a===b)return null;const aus=R.int(0,1),w=[a,b,c],t=w.map((_,i)=>i!==aus),l=w.filter((_,i)=>t[i]);
    return {q:`Ein Glücksrad zeigt ${F4[0]} mit ${von(a/100)}, ${F4[1]} mit ${pz(b)} und sonst ${F4[2]}. Treffer ist jede Farbe außer ${F4[aus]}. Berechne die Wahrscheinlichkeit $p$ für einen Treffer und die Wahrscheinlichkeit für eine Niete.`,
      sol:[...kette(`P(\\text{${F4[2]}})`,`1-${d1(a/100)}-${d1(b/100)}`,d1(c/100)),`Treffer sind ${und(F4.slice(0,3).filter((_,i)=>t[i]))}:`,...kette('p',l.map(v=>d1(v/100)).join('+'),d1(sum(l)/100)),`Niete ist ${F4[aus]}:`,S(`1-p=${d1(w[aus]/100)}`)],e:{p:sum(l)/100,r:w[aus]/100}}}
  const n=R.pick([6,8,10,12]),zahlen=bis(1,n),was=n===6?'Ein Würfel wird mehrmals geworfen.':`Ein Glücksrad hat ${n} gleich große Felder mit den Zahlen $1$ bis $${n}$. Es wird mehrmals gedreht.`,[t,f]=regel(R,n),T=zahlen.filter(f),N=zahlen.filter(x=>!f(x));
  if(T.length<2||N.length<2)return null;
  const p=kette('p',q(T.length,n),kurz(T.length,n));
  if(d===0)return {q:`${was} Treffer bedeutet „Die Zahl ist ${t}“. Gib alle Treffer und alle Nieten an und berechne die Wahrscheinlichkeit $p$ für einen Treffer.`,sol:[`Treffer: $${menge(T)}$`,`Nieten: $${menge(N)}$`,`Alle ${n} Zahlen sind gleich wahrscheinlich, ${T.length} davon sind Treffer:`,...p],e:{T,p:[T.length,n]}};
  const [u,g]=regel(R,n),M=zahlen.filter(g),beide=T.filter(g),keine=N.filter(x=>!g(x));if(!beide.length||!keine.length||beide.length===T.length||beide.length===M.length||beide.length+keine.length>6)return null;
  return {q:`${was} ${R.pick(['Leo','Mia','Noah'])} legt fest: Treffer bedeutet „Die Zahl ist ${t}“, Niete bedeutet „Die Zahl ist ${u}“. Welche Zahlen sind beides, welche keines von beiden? Ändere die Nieten so, dass die Einteilung stimmt.`,
    sol:[`Treffer: $${menge(T)}$`,`Nieten bisher: $${menge(M)}$`,`Beides: $${menge(beide)}$`,`Keines von beiden: $${menge(keine)}$`,'Niete muss alles sein, was kein Treffer ist, und nur das:',`Nieten richtig: $${menge(N)}$`],e:{beide,keine,N}};
},
A02:(R,d)=>{
  const n=R.int(3,12),w=ZIEH[R.int(0,3)],a=R.int(4,9),b=R.int(4,9),k=R.int(2,3),T=s=>`Treffer bedeutet „${s}“. `,ja=(s,p)=>[0,s,p,n];
  /* [Nummer des Urteils, Text, Begründung oder p, n] */
  const [u,text,mehr,nn]=R.pick(d===0?[
    ja(`Eine Münze wird ${n}-mal geworfen. ${T('Kopf')}`,[1,2]),ja(`Ein Würfel wird ${n}-mal geworfen. ${T('Die Zahl ist 6')}`,[1,6]),ja(`Ein Glücksrad mit fünf gleich großen Feldern wird ${n}-mal gedreht. Ein Feld ist golden. ${T('Gold')}`,[1,5]),
    [2,`In einer Tüte sind ${a} ${w[0]} und ${b} ${w[1]} ${w[2]}. Es werden nacheinander ${k} herausgenommen und nicht zurückgelegt. ${T(w[3])}`,'Nach jedem Zug fehlt etwas in der Tüte.'],
    [2,`Ein Würfel wird ${n}-mal geworfen. Beim ersten Wurf ist jede gerade Zahl ein Treffer, danach nur noch die 6. `,'Beim ersten Wurf ist sie $\\frac{1}{2}$, danach $\\frac{1}{6}$.'],
    [2,`Emil übt ${n} Tage lang Elfmeter und schießt jeden Tag einmal. Am ersten Tag trifft er mit ${von(.4)}, am letzten mit ${pz(80)}. ${T('Tor')}`,'Durch das Üben trifft er immer besser.']
  ]:d===1?[
    [1,`Ein Würfel wird so lange geworfen, bis zum ersten Mal eine 6 fällt, höchstens aber ${n}-mal. ${T('Die Zahl ist 6')}`,'Fällt schon beim ersten Wurf eine 6, ist gleich Schluss.'],
    [1,`Juna öffnet Truhen in einem Spiel, bis sie ${k} seltene Figuren hat. Jede Truhe enthält mit ${von(.1)} eine seltene Figur. ${T('seltene Figur')}`,`Juna weiß nicht, nach wie vielen Truhen sie ${k} Figuren hat.`],
    [1,`An einem Glücksrad wird ${n} Minuten lang immer wieder gedreht. Jede Drehung gewinnt mit ${von(.2)}. ${T('Gewinn')}`,'Nur die Zeit ist festgelegt, nicht die Zahl der Drehungen.'],
    ja(`Ein Würfel wird ${n}-mal geworfen. Auch nach einer 6 wird weitergeworfen. ${T('Die Zahl ist 6')}`,[1,6]),
    ja(`Auf einem Schulfest gibt es genau ${n} Freispiele an einem Glücksrad. Jede Drehung gewinnt mit ${von(.2)}. Alle Freispiele werden genutzt. ${T('Gewinn')}`,.2),
    [2,`In einer Tüte sind ${a} ${w[0]} und ${b} ${w[1]} ${w[2]}. Genau ${k} werden nacheinander herausgenommen und nicht zurückgelegt. ${T(w[3])}`,'Nach jedem Zug fehlt etwas in der Tüte.']
  ]:[
    [3,`Eine Münze wird einmal geworfen. ${n} Bildschirme zeigen alle das Ergebnis dieses einen Wurfs. ${T('Der Bildschirm zeigt Kopf')}`,'Zeigt ein Bildschirm Kopf, zeigen alle Kopf.'],
    [3,`Im selben Schulbus sitzen ${n} Jugendliche. Jede Person kommt mit ${von(.1)} zu spät. ${T('Die Person kommt zu spät')}`,'Ist der Bus zu spät, sind alle zu spät.'],
    [3,`An ${n} Tagen hintereinander wird notiert, ob es regnet. An jedem Tag regnet es mit ${von(.3)}. Nach einem Regentag regnet es öfter als nach einem trockenen Tag. ${T('Regen')}`,'Das Wetter eines Tages sagt etwas über den nächsten Tag.'],
    ja(`${n} Münzen werden gleichzeitig geworfen. ${T('Die Münze zeigt Kopf')}`,[1,2]),ja(`${n} Personen würfeln je einmal mit ihrem eigenen Würfel. ${T('Die Zahl ist 6')}`,[1,6]),
    [1,`${n} Personen stehen in einer Reihe und würfeln nacheinander, bis jemand eine 6 hat. Dann ist Schluss. ${T('Die Zahl ist 6')}`,'Wer weiter hinten steht, kommt vielleicht gar nicht dran.']
  ]),p=Array.isArray(mehr)?q(...mehr):typeof mehr==='number'?d1(mehr):'';
  return {q:`Ist das eine Bernoulli-Kette? Begründe.\n${text.trim()}`,
    sol:u?['Jeder Versuch hat nur zwei Ergebnisse: Treffer oder Niete.',GRUND[u]+mehr,KETTE[u].replace(/^Nein, .*/,'Das ist keine Bernoulli-Kette.')]:['Jeder Versuch hat nur zwei Ergebnisse: Treffer oder Niete.',`Die Anzahl der Versuche steht vorher fest: $n=${nn}$`,`Die Wahrscheinlichkeit für einen Treffer ist immer gleich: $p=${p}$`,'Die Versuche beeinflussen einander nicht.','Das ist eine Bernoulli-Kette.'],
    e:{w:KETTE[u],opt:KETTE.filter((_,i)=>i<2||(d<2?i===2:i===3)),n}};
},
A03:(R,d)=>{
  if(d<2){const l=lage(R),{L,p}=l,n=R.int(8,40),k=R.int(2,Math.max(2,Math.round(n*(d?1-p:p))));if(d&&k===n)return null;
    return {q:`${L.s(n,p)} ${X(L,d)} ${d?`Am Ende sind es ${k}. `:''}$X$ ist binomialverteilt. Gib $n$ und $p$ an.`,
      sol:[`${L.E[0].toUpperCase()+L.E.slice(1)} ist ein Versuch. Die Anzahl der Versuche ist $n=${n}$.`,`$X$ zählt die ${L.N}, die ${d?L.W:L.V}. Ein Treffer bedeutet also, dass ${L.E} ${d?L.w:L.v}.`,...(d?[...kette('p','1-'+d1(p),d1(1-p)),`Die $${k}$ ist nur der Wert, den $X$ diesmal hat.`]:[S('p='+d1(p))])],e:{n,p:d?rund(1-p):p}}}
  const p=R.int(1,9)/10,n=R.int(6,30),beide=R.int(0,1),[s,E,Z]=R.pick([
    [`Ein Samen keimt mit ${von(p)}. In jeden von ${n} Töpfen steckt Leni zwei Samen.`,'Töpfe',beide?'in denen beide Samen keimen':'in denen mindestens ein Samen keimt'],
    [`Ein Pfeil von Amir landet mit ${von(p)} im gelben Feld. Er schießt ${n} Runden mit je zwei Pfeilen.`,'Runden',beide?'in denen beide Pfeile im gelben Feld landen':'in denen mindestens ein Pfeil im gelben Feld landet'],
    [`In einem Quiz ist eine Antwort von Milan mit ${von(p)} richtig. Es gibt ${n} Runden mit je zwei Fragen.`,'Runden',beide?'in denen beide Antworten richtig sind':'in denen mindestens eine Antwort richtig ist'],
    [`Eine Batterie hält mit ${von(p)} länger als ein Jahr. In einem Schulhaus hängen ${n} Uhren mit je zwei Batterien.`,'Uhren',beide?'bei denen beide Batterien länger als ein Jahr halten':'bei denen mindestens eine Batterie länger als ein Jahr hält']]);
  return {q:`${s} $X$ ist die Anzahl der ${E}, ${Z}. $X$ ist binomialverteilt. Gib $n$ und $p$ an.`,
    sol:[`$X$ zählt ${E}. Deshalb ist $n=${n}$.`,...(beide?['Für einen Treffer muss es zweimal klappen:',...kette('p',d1(p)+'\\cdot '+d1(p),d1(p*p))]:['Das Gegenteil ist, dass es beide Male nicht klappt:',...kette('p',`1-${d1(1-p)}\\cdot ${d1(1-p)}`,'1-'+d1((1-p)**2),d1(1-(1-p)**2))])],e:{n,p:rund(beide?p*p:1-(1-p)**2)}};
},
A04:(R,d)=>{
  const [r,b,was,t]=R.pick(ZIEH),name=R.pick(['Ayla','Ben','Mila']);
  if(d<2){const a=R.int(2,8),c=R.int(2,8),N=a+c;if(a===c)return null;
    return {q:`In einer Kiste liegen ${a} ${r} und ${c} ${b} ${was}. ${name} zieht ${d?'zweimal ohne Zurücklegen':`${ZAHL[R.int(3,6)]}mal. Nach jedem Zug wird zurückgelegt und gemischt`}. Treffer bedeutet „${t}“. Berechne die Wahrscheinlichkeit für einen Treffer beim ersten Zug. Wie groß ist sie beim zweiten Zug, wenn zuerst ein Treffer kam? Ist das eine Bernoulli-Kette?`,
      sol:d?['Beim ersten Zug:',...kette('P',q(a,N),kurz(a,N)),`Danach liegen noch ${N-1} ${was} in der Kiste, davon ${a-1} ${r}:`,...kette('P',q(a-1,N-1),kurz(a-1,N-1)),'Die Wahrscheinlichkeit hat sich geändert. Das ist keine Bernoulli-Kette.']:['Beim ersten Zug:',...kette('P',q(a,N),kurz(a,N)),`Beim zweiten Zug liegen wieder alle ${N} ${was} in der Kiste:`,...kette('P',q(a,N),kurz(a,N)),'Die Wahrscheinlichkeit bleibt immer gleich. Das ist eine Bernoulli-Kette.'],e:{p:[a,N],r:d?[a-1,N-1]:[a,N],ja:!d}}}
  const N=R.pick([50,100,200,500]),a=N*R.pick([.1,.2,.3,.4,.5,.6]),tol=R.pick([.001,.002,.003,.005]),x=a/N*(a-1)/(N-1),y=(a/N)**2,u=y-x;if(Math.abs(u-tol)<.0002||r4(u)<.0004||Math.abs(r4(y)-r4(x)-r4(u))>1e-9)return null;
  return {q:`In einer Kiste liegen ${N} ${was}, davon sind ${a} ${t}. ${name} zieht zweimal ohne Zurücklegen. Berechne die Wahrscheinlichkeit für zweimal „${t}“ ohne Zurücklegen und mit Zurücklegen. Ist der Unterschied kleiner als $${d1(tol)}$? ${TR}`,
    sol:['Ohne Zurücklegen:',S(`P=${q(a,N)}\\cdot ${q(a-1,N-1)}`),etwa(x),'Mit Zurücklegen:',...kette('P',`${q(a,N)}\\cdot ${q(a,N)}`,d1(y)),`Der Unterschied ist ungefähr $${v4(u)}$.`,S(`${v4(u)}${u<tol?'<':'>'}${d1(tol)}`),u<tol?'Ja, der Unterschied ist kleiner. Hier darfst du näherungsweise wie mit Zurücklegen rechnen.':'Nein, der Unterschied ist zu groß.'],e:{p:x,r:y,ja:u<tol}};
},
/* ---- Bernoulli-Formel ---- */
B01:(R,d)=>{
  if(d===0){const m=R.pick([2,3,4,5]),z=R.int(1,m-1),n=R.int(2,m===2?4:3),k=R.int(1,n-1),f=misch(R,n,k);
    return {q:`Berechne $P(${TN(f)})$.\n${ZAHL[n][0].toUpperCase()+ZAHL[n].slice(1)} unabhängige Versuche haben jeweils die Trefferwahrscheinlichkeit $p=${kurz(z,m)}$. T steht für Treffer und N für Niete.`,sol:[`Eine Niete hat die Wahrscheinlichkeit $1-${kurz(z,m)}=${kurz(m-z,m)}$.`,...kette(`P(${TN(f)})`,[...f].map(c=>kurz(c==='T'?z:m-z,m)).join('\\cdot '),kurz(z**k*(m-z)**(n-k),m**n))],e:{p:[z**k*(m-z)**(n-k),m**n],f}}}
  if(d===1){const {L,p}=lage(R,p=>ganz(p*10)&&p!==.5),n=R.int(3,4),k=R.int(1,n-1),f=misch(R,n,k),a=p**k,b=(1-p)**(n-k);
    return {q:`Berechne $P(${TN(f)})$.\n${L.s(n,p)} T bedeutet, dass ${L.E} ${L.v}. N bedeutet, dass ${L.E} ${L.w}. Alle ${L.N} sind unabhängig voneinander.`,sol:[...kette('P(\\text{N})','1-'+d1(p),d1(1-p)),...kette(`P(${TN(f)})`,[...f].map(c=>d1(c==='T'?p:1-p)).join('\\cdot '),...(k>1||n-k>1?[potenz(p,k)+'\\cdot '+potenz(1-p,n-k),d1(a)+'\\cdot '+d1(b)]:[]),d1(a*b)),...(ganz(a*b*1000)?['Das sind '+pz(100*a*b)+'.']:[ca(a*b)])],e:{p:rund(a*b),f}}}
  const n=R.int(4,5),k=R.int(2,n-2),gl=R.int(0,1),j=gl?k:k+1,f=misch(R,n,k),g=misch(R,n,j);if(f===g)return null;const pot=(a,b)=>`p^{${a}}\\cdot (1-p)^{${b}}`.replace(/\^\{1\}/g,'');
  return {q:`Vergleiche $P(${TN(f)})$ und $P(${TN(g)})$ für eine beliebige Trefferwahrscheinlichkeit $p$.\nDie ${ZAHL[n]} Versuche sind unabhängig. T steht für Treffer und N für Niete. Sind beide Wahrscheinlichkeiten immer gleich groß?`,
    sol:[`In ${f} stehen ${k} Treffer und ${n-k===1?'eine Niete':n-k+' Nieten'}:`,S(`P(${TN(f)})=${pot(k,n-k)}`),`In ${g} stehen ${j} Treffer und ${n-j===1?'eine Niete':n-j+' Nieten'}:`,S(`P(${TN(g)})=${pot(j,n-j)}`),gl?'Ja, beide sind für jedes $p$ gleich groß. Nur die Reihenfolge der Faktoren ist anders.':`Nein. Ist $p$ zum Beispiel $0{,}1$, ist ${g} seltener, weil ein Treffer mehr vorkommt.`],e:{f,a:k,b:n-k,ja:!!gl}};
},
B02:(R,d)=>{
  const [V,T]=R.pick([['Versuchen',[' Treffer',' Treffern']],['Münzwürfen',['-mal Kopf','-mal Kopf']],['Fragen',[' richtigen Antwort',' richtigen Antworten']],['Drehungen',[' Gewinn',' Gewinnen']]]),t=k=>k+T[+(k!==1)];
  if(d===0){const n=R.int(3,6),k=R.pick([1,n-1,2]);if(k===2&&n>4)return null;const l=folgen(n,k),m=l.length;
    return {q:`Wie viele Reihenfolgen mit genau ${t(k)} gibt es bei ${n} ${V}?\nSchreibe sie mit T für Treffer und N für Niete auf.`,sol:[k===1?`Der eine Treffer kann an ${n} verschiedenen Plätzen stehen:`:k===n-1?`Die eine Niete kann an ${n} verschiedenen Plätzen stehen:`:'Verteile die zwei Treffer auf die Plätze:',...(m>4?[l.slice(0,m/2+.5|0).join(', ')+',',l.slice(m/2+.5|0).join(', ')]:[l.join(', ')]),`Es gibt ${m} Reihenfolgen. Kurz schreibt man:`,S(`\\binom{${n}}{${k}}=${m}`)],e:{m,n,k}}}
  const prod=(n,k)=>q(bis(n-k+1,n).reverse().join('\\cdot '),bis(1,k).reverse().join('\\cdot ')),rech=(n,k)=>kette(`\\binom{${n}}{${k}}`,...(k===1?[]:[prod(n,k),q(bis(n-k+1,n).reduce((a,b)=>a*b,1),bis(1,k).reduce((a,b)=>a*b,1))]),String(ueber(n,k)));
  if(d===1){const n=R.int(5,12),k=R.int(2,n>9?2:3);if(k>n-2)return null;const o=bis(n-k+1,n).reverse(),r=bis(1,k).reduce((a,b)=>a*b,1);
    return {q:`Wie viele Reihenfolgen mit genau ${t(k)} gibt es bei ${n} ${V}?`,sol:[`Wähle aus ${n} Plätzen ${k} für die Treffer aus. Nacheinander gibt es dafür $${o.join('\\cdot ')}$ Möglichkeiten.`,`Jede Auswahl kommt dabei $${r}$-mal vor, weil die Treffer gleich sind. Deshalb wird geteilt:`,...rech(n,k)],e:{m:ueber(n,k),n,k}}}
  const n=R.int(6,10),k=R.int(n-3,n-1),c=n-1,x=k-1,y=k,kl=(a,b)=>a-b<b?[[S(`\\binom{${a}}{${b}}=\\binom{${a}}{${a-b}}`)],a-b]:[[],b];if(k<3)return null;
  const teil=(a,b)=>{if(a===b)return [S(`\\binom{${a}}{${b}}=1`)];const [v,j]=kl(a,b);return [...v,...rech(a,j)]};
  return {q:`Betrachte alle Reihenfolgen mit genau ${t(k)} bei ${n} ${V}. Wie viele davon beginnen mit einem Treffer, wie viele mit einer Niete? Erkläre, warum es einfacher ist, die Plätze der Nieten zu zählen.`,
    sol:[`Mit Treffer am Anfang: Auf die übrigen ${c} Plätze kommen noch ${x} Treffer.`,...teil(c,x),`Mit Niete am Anfang: Auf die übrigen ${c} Plätze kommen alle ${k} Treffer.`,...teil(c,y),n-k===1?'Es gibt nur eine Niete. Steht ihr Platz fest, stehen auch alle Treffer fest.':`Es gibt nur ${n-k} Nieten. Stehen ihre Plätze fest, stehen auch alle Treffer fest.`],e:{m:ueber(c,x),r:ueber(c,y)}};
},
B03:(R,d)=>{
  const p=R.pick([.1,.2,.3,.4,.6,.7,.8,.9]),s=rund(1-p);
  if(d===0){const n=R.int(2,4),k=R.int(1,n-1),c=ueber(n,k),l=folgen(n,k);
    return {q:`Erkläre, wofür die Faktoren $${c}$, $${potenz(p,k)}$ und $${potenz(s,n-k)}$ stehen.\nBei ${ZAHL[n]} unabhängigen Versuchen mit der Trefferwahrscheinlichkeit $${d1(p)}$ gilt $P(X=${k})=${c}\\cdot ${potenz(p,k)}\\cdot ${potenz(s,n-k)}$.`,
      sol:[`$${potenz(p,k)}$ steht für ${k===1?'den einen Treffer':`die ${k} Treffer`}.`,`$${potenz(s,n-k)}$ steht für ${n-k===1?'die eine Niete':`die ${n-k} Nieten`}.`,`$${c}$ ist die Anzahl der passenden Reihenfolgen:`,l.join(', ')],e:{c,s,n,k}}}
  const n=R.int(5,12),k=R.int(2,Math.min(4,n-2)),c=ueber(n,k),st=(a,b,e,f)=>`${a?a+' · ':''}${uni(b)}${hoch(e)} · ${uni(rund(1-b))}${hoch(f)}`;
  if(d===1)return {q:`Stelle einen Term für $P(X=${k})$ auf und erkläre jeden Faktor.\n${BV(n,p)}`,
    sol:[`Eine Reihenfolge mit ${k} Treffern und ${n-k} Nieten hat die Wahrscheinlichkeit $${d1(p)}^{${k}}\\cdot ${d1(s)}^{${n-k}}$.`,'Die Anzahl dieser Reihenfolgen ist:',S(`\\binom{${n}}{${k}}=${c}`),'Alle sind gleich wahrscheinlich. Deshalb wird multipliziert:',S(`P(X=${k})=${c}\\cdot ${d1(p)}^{${k}}\\cdot ${d1(s)}^{${n-k}}`)],e:{t:st(c,p,k,n-k),opt:R.shuffle([st(c,p,k,n-k),st(c,p,n-k,k),st('',p,k,n-k)])}};
  const f=R.int(0,2),falsch=`\\binom{${n}}{${f===0?2*k+1===n?k-1:k+1:k}}\\cdot ${d1(p)}^{${f===1?n:k}}\\cdot ${d1(f===2&&p!==.5&&n%2?p:s)}^{${f===2&&!(n%2)?n:n-k}}`,OPT=['der Binomialkoeffizient','der Faktor für die Treffer','der Faktor für die Nieten'];
  return {q:`Finde den Fehler und schreibe den Term richtig auf.\n${BV(n,p)} ${R.pick(['Jo','Kim','Luca'])} schreibt: $P(X=${k})=${falsch}$.`,
    sol:[['Es sind '+k+` Treffer auf ${n} Plätze zu verteilen. Falsch ist der Binomialkoeffizient.`,`Der Exponent muss die Anzahl der Treffer sein, also ${k}. Falsch ist der Faktor für die Treffer.`,`Es sind ${n-k} Nieten, jede mit der Wahrscheinlichkeit $${d1(s)}$. Falsch ist der Faktor für die Nieten.`][f],'Allgemein gilt:',S('P(X=k)=\\binom{n}{k}\\cdot p^k\\cdot (1-p)^{n-k}'),'Hier also:',S(`P(X=${k})=${bern(n,p,k)}`)],e:{w:OPT[f],opt:OPT,n,k,p}};
},
B04:(R,d)=>{
  if(d===0){const m=R.pick([2,2,2,3,4]),z=1,n=R.int(3,m===2?6:m===3?4:3),k=R.int(1,n-1),c=ueber(n,k),Z=c*(m-z)**(n-k),N=m**n;
    return {q:`Berechne $P(X=${k})$ ohne Taschenrechner.\n$X$ ist binomialverteilt mit $n=${n}$ und $p=${q(z,m)}$.`,sol:[S(`P(X=${k})=\\binom{${n}}{${k}}\\cdot \\left(${q(z,m)}\\right)^{${k}}\\cdot \\left(${q(m-z,m)}\\right)^{${n-k}}`),...[`${c}\\cdot ${q(1,m**k)}\\cdot ${q((m-z)**(n-k),m**(n-k))}`,q(Z,N),...(ggt(Z,N)>1?[kurz(Z,N)]:[])].map(s=>S('='+s))],e:{p:[Z,N],n,k}}}
  if(d===1){const {L,p}=lage(R),n=R.int(8,25),k=Math.round(n*p)+R.int(-2,2),v=B(n,p,k);if(k<1||k>=n||v<.05)return null;
    return {q:`${L.s(n,p)} ${XB(L)} ${gesucht(dass('genau',k,L))} ${TR}`,sol:[`Hier ist ${np(n,p)}.`,S(`P(X=${k})=${bern(n,p,k)}`),etwa(v),ca(v)],e:{p:v,n,k}}}
  const {L,p}=lage(R,p=>ganz(p*20)),n=R.pick([20,25,30,40,50]),a=R.int(1,19)*5,k=n*a/100,v=B(n,p,k);if(!ganz(k)||v<.05||Math.abs(a/100-p)<.001)return null;
  return {q:`${L.s(n,p)} ${XB(L)} ${gesucht(`genau ${pz(a)} der ${L.N} ${L.V}`)} ${TR}`,sol:[`Berechne zuerst, wie viele ${L.N} das sind:`,...kette('k',`${n}\\cdot ${d1(a/100)}`,String(k)),`Hier ist ${np(n,p)}.`,S(`P(X=${k})=${bern(n,p,k)}`),etwa(v),ca(v)],e:{k,p:v}};
},
/* ---- Höchstens und mindestens ---- */
C01:(R,d)=>{
  const {L,p}=lage(R),n=d<2?R.int(10,30):R.pick([12,15,18,20,24,25,30,40]),kopf=L.s(n,p)+' '+X(L),fr=' Welche Werte von $X$ sind gemeint? Schreibe die Wahrscheinlichkeit mit Zeichen.';
  const fert=(text,a,b,zwischen)=>({q:`${kopf} Gesucht ist die Wahrscheinlichkeit dafür, dass ${text}.${fr}`,sol:[...zwischen,`Gemeint sind alle ganzen Zahlen von $${a}$ bis $${b}$.`,S(a===0?`P(X\\le ${b})`:b===n?`P(X\\ge ${a})`:`P(${a}\\le X\\le ${b})`)],e:{a,b}});
  if(d===0){const k=R.int(3,n-3);if(Math.abs(k-n*p)>5)return null;const w=R.int(0,3),[W,Z,a,b]=[['höchstens','\\le',0,k],['weniger als','<',0,k-1],['mindestens','\\ge',k,n],['mehr als','>',k+1,n]][w];return fert(dass(W,k,L),a,b,[`„${W[0].toUpperCase()+W.slice(1)} ${k}“ bedeutet $X${Z.trim()} ${k}$.`])}
  const u=R.int(0,1),o=R.int(0,1);
  if(d===1){const i=R.int(2,n-6),j=i+R.int(3,5);if(j>=n)return null;const a=u?i+1:i,b=o?j-1:j;if(Math.abs((a+b)/2-n*p)>4)return null;return fert(`${u?'mehr als':'mindestens'} ${i}, aber ${o?'weniger als':'höchstens'} ${j} ${L.N} ${L.V}`,a,b,[S(`${i}${u?'<':'\\le '}X${o?'<':'\\le '}${j}`)])}
  const i=R.int(2,12)*5,j=i+R.int(3,8)*5;if(j>95)return null;const x=n*i/100,y=n*j/100,a=u?Math.floor(x+1e-9)+1:Math.ceil(x-1e-9),b=o?Math.ceil(y-1e-9)-1:Math.floor(y+1e-9);if(ganz(x)&&ganz(y)||b<=a)return null;
  return fert(`${u?'mehr als':'mindestens'} ${pz(i)}, aber ${o?'weniger als':'höchstens'} ${pz(j)} der ${L.N} ${L.V}`,a,b,[S(`${n}\\cdot ${d1(i/100)}=${d1(x)}`),S(`${n}\\cdot ${d1(j/100)}=${d1(y)}`),S(`${d1(x)}${u?'<':'\\le '}X${o?'<':'\\le '}${d1(y)}`)]);
},
C02:(R,d)=>{
  if(d===0){const p=R.int(1,9)/10,n=R.int(2,3),k=n===3&&p===.5?R.int(1,2):1,l=bis(0,k).map(i=>B(n,p,i)),v=sum(l);
    return {q:`Berechne $P(X\\le ${k})$ ohne Taschenrechner.\n${BV(n,p)}`,sol:[`Dazu gehören ${und(bis(0,k).map(i=>'$'+i+'$'))} Treffer.`,...l.flatMap((w,i)=>kette(gleichK(i),i===0?`${d1(1-p)}^${n}`:`${ueber(n,i)}\\cdot ${potenz(p,i)}\\cdot ${potenz(1-p,n-i)}`,d1(w))),...kette(le(k),l.map(d1).join('+'),d1(v))],e:{p:rund(v),n,k}}}
  const {L,p}=lage(R),n=R.int(10,40),mu=rund(n*p);
  if(d===1){const um=R.int(0,1),k=Math.round(mu)+R.int(-3,2),v=F(n,p,k);if(k<1||k>=n-1||!mittel(v))return null;const j=um?k+1:k;
    return {q:`${L.s(n,p)} ${XB(L)} ${gesucht(dass(um?'weniger als':'höchstens',j,L))} ${TR}`,sol:[`Hier ist ${np(n,p)}.`,...(um?[S(`P(X<${j})=${le(k)}`)]:[`Dazu gehören alle Trefferzahlen von $0$ bis $${k}$.`]),`Der Taschenrechner summiert alle Werte von $0$ bis $${k}$:`,S(`${le(k)}\\approx ${v4(v)}`),ca(v)],graph:hist(n,p,0,k),e:{p:v,k}}}
  const k=Math.ceil(mu-1e-9)-1,v=F(n,p,k);if(k<1||!mittel(v))return null;
  return {q:`${L.s(n,p)} ${XB(L)} ${gesucht(`weniger ${L.N} als erwartet ${L.V}`)} ${TR}`,
    sol:['Berechne zuerst den Erwartungswert:',...MU(n,p),`Die größte ganze Zahl unter $${d1(mu)}$ ist $${k}$.`,S(`P(X<${d1(mu)})=${le(k)}`),etwa(v),ca(v)],graph:hist(n,p,0,k),e:{k,p:v}};
},
C03:(R,d)=>{
  if(d===0){const p=R.int(1,9)/10,n=R.int(2,4),x=(1-p)**n;if(n===4&&![.5,.1,.9,.8].includes(rund(1-p)))return null;
    return {q:`Berechne $P(X\\ge 1)$ ohne Taschenrechner.\n${BV(n,p)}`,sol:['Das Gegenteil von „mindestens ein Treffer“ ist „kein Treffer“.',...kette(gleichK(0),`${d1(1-p)}^${n}`,d1(x)),...kette('P(X\\ge 1)','1-P(X=0)','1-'+d1(x),d1(1-x))],e:{p:rund(1-x)}}}
  if(d===1){const {L,p}=lage(R),n=R.int(10,40),um=R.int(0,1),k=Math.round(n*p)+R.int(-2,3),v=1-F(n,p,k-1);if(k<2||k>=n||!mittel(v))return null;const j=um?k-1:k;
    return {q:`${L.s(n,p)} ${XB(L)} ${gesucht(dass(um?'mehr als':'mindestens',j,L))} ${TR}`,sol:[`Hier ist ${np(n,p)}.`,`Zu klein sind alle Trefferzahlen von $0$ bis $${k-1}$.`,S(`P(X${um?'>':'\\ge '}${j})=1-${le(k-1)}`),S(`\\approx 1-${v4(1-v)}`),etwa(v),ca(v)],graph:hist(n,p,k,n),e:{p:v,k}}}
  const {L,p}=lage(R,p=>p>.55),n=R.int(12,40),j=Math.round(n*(1-p))+R.int(-1,2),k=n-j,s=rund(1-p),v=F(n,s,j);if(j<1||!mittel(v))return null;
  return {q:`${L.s(n,p)} ${XB(L)} ${gesucht(dass('mindestens',k,L))} Rechne mit $Y$, der Anzahl der ${L.N}, die ${L.W}. ${TR}`,
    sol:[`Mindestens ${k} Treffer bei ${n} Versuchen heißt: höchstens $${n}-${k}=${j}$ Nieten.`,`$Y$ ist binomialverteilt mit $n=${n}$ und $p=1-${d1(p)}=${d1(s)}$.`,S(`P(X\\ge ${k})=P(Y\\le ${j})`),etwa(v),ca(v)],graph:hist(n,p,k,n),e:{j,p:v}};
},
C04:(R,d)=>{
  const loes=(n,p,a,b)=>{const o=F(n,p,b),u=F(n,p,a-1);return klar(o,u)&&mittel(o-u)&&u>.001?{v:o-u,o,u,z:[S(`P(${a}\\le X\\le ${b})=${le(b)}-${le(a-1)}`),S(`\\approx ${v4(o)}-${v4(u)}`),S('='+v4(o-u))]}:null};
  if(d===0){const p=R.int(1,9)/10,n=R.int(8,20),a=Math.round(n*p)-R.int(0,2),b=a+R.int(1,4),l=a>1&&b<n&&loes(n,p,a,b);if(!l)return null;const g=R.shuffle([b,a-1,a]).sort((x,y)=>x-y);
    return {q:`Berechne $P(${a}\\le X\\le ${b})$.\nGegeben sind $${le(g[0])}\\approx ${v4(F(n,p,g[0]))}$, $${le(g[1])}\\approx ${v4(F(n,p,g[1]))}$ und $${le(g[2])}\\approx ${v4(F(n,p,g[2]))}$. Einen der drei Werte brauchst du nicht.`,sol:[`Nimm alle Trefferzahlen bis $${b}$ und ziehe alle bis $${a-1}$ ab:`,...l.z],e:{p:r4(l.v)}}}
  const {L,p}=lage(R),n=R.int(12,50),mu=n*p;
  if(d===1){const a=Math.round(mu)-R.int(1,3),b=a+R.int(2,6),u=R.int(0,1),o=R.int(0,1),l=a>1&&b<n-1&&loes(n,p,a,b);if(!l)return null;
    return {q:`${L.s(n,p)} ${XB(L)} ${gesucht(`${u?`mehr als ${a-1}`:`mindestens ${a}`}, aber ${o?`weniger als ${b+1}`:`höchstens ${b}`} ${L.N} ${L.V}`)} ${TR}`,sol:[`Dazu gehören alle Trefferzahlen von $${a}$ bis $${b}$.`,...l.z,ca(l.v)],graph:hist(n,p,a,b),e:{p:l.v,a,b}}}
  const c=R.int(1,4),a=Math.round(mu)-c,b=Math.round(mu)+c,l=ganz(mu)&&a>1&&b<n&&loes(n,p,a,b);if(!l)return null;
  return {q:`${L.s(n,p)} ${XB(L)} ${gesucht(`$X$ um höchstens ${c} vom Erwartungswert abweicht`)} ${TR}`,sol:['Berechne zuerst den Erwartungswert:',...MU(n,p),`Von $${d1(mu)}-${c}=${a}$ bis $${d1(mu)}+${c}=${b}$:`,...l.z,ca(l.v)],graph:hist(n,p,a,b),e:{a,b,p:l.v}};
},
C06:(R,d)=>{
  const p=R.int(1,9)/10;
  if(d===0){const n=R.int(5,15),k=Math.round(n*p)+R.int(-1,1),o=F(n,p,k),u=F(n,p,k-1);if(k<1||k>=n||!klar(o,u)||o-u<.05)return null;
    return {q:`Berechne $P(X=${k})$.\nDer Taschenrechner zeigt $${le(k)}\\approx ${v4(o)}$ und $${le(k-1)}\\approx ${v4(u)}$.`,sol:[`In $${le(k)}$ stecken alle Trefferzahlen von $0$ bis $${k}$. In $${le(k-1)}$ fehlt nur die $${k}$.`,S(`P(X=${k})=${le(k)}-${le(k-1)}`),S(`\\approx ${v4(o)}-${v4(u)}`),S('='+v4(o-u))],e:{p:r4(o-u)}}}
  if(d===1){const n=5,T=bis(0,n).map(k=>Math.round(F(n,p,k)*1000)/1000),a=R.int(1,4),b=R.int(a,5),w=(i)=>i<0?0:T[i],v=rund(w(b)-w(a-1)),z3=x=>x.toFixed(3).replace('.','{,}');if(v<.05||v>.95||a===1&&b===5&&p>.6)return null;
    const Z=b===n?`P(X\\ge ${a})`:a===b?`P(X=${a})`:`P(${a}\\le X\\le ${b})`;
    return {q:`Berechne $${Z}$ mit der Tabelle.\n$X$ ist binomialverteilt mit $n=5$.`,blatt:{art:'verteilung',x:bis(0,n),p:T.map(x=>x===1?'1':x.toFixed(3).replace('.',',')),name:'P(X ≤ k)',k:'k'},sol:[`Gesucht ${a===b?`ist die Trefferzahl $${a}$`:`sind die Trefferzahlen von $${a}$ bis $${b}$`}. Zu viel sind alle bis $${a-1}$.`,S(b===n?`${Z}=1-${le(a-1)}`:`${Z}=${le(b)}-${le(a-1)}`),S(`\\approx ${b===n?1:z3(w(b))}-${z3(w(a-1))}`),S('='+z3(v))],e:{p:v}}}
  const n=R.int(5,15),k=Math.round(n*p)+R.int(-1,1),o=Math.round(F(n,p,k)*100)/100,u=Math.round(F(n,p,k-1)*100)/100,v=rund(o-u);if(k<1||k>=n||v<.04)return null;
  return {q:`Zwischen welchen beiden Werten liegt $P(X=${k})$?\nAuf zwei Stellen gerundet gilt $${le(k)}\\approx ${z2(o)}$ und $${le(k-1)}\\approx ${z2(u)}$.`,sol:['Jeder Wert kann durch das Runden um bis zu $0{,}005$ falsch sein.','Kleinster Wert: erste Zahl möglichst klein, zweite möglichst groß',S(`${d1(o-.005)}-${d1(u+.005)}=${d1(v-.01)}`),'Größter Wert: erste Zahl möglichst groß, zweite möglichst klein',S(`${d1(o+.005)}-${d1(u-.005)}=${d1(v+.01)}`),`$P(X=${k})$ liegt zwischen $${d1(v-.01)}$ und $${d1(v+.01)}$.`],e:{u:rund(v-.01),o:rund(v+.01)}};
},
/* ---- Histogramme ---- */
D01:(R,d)=>{
  if(d===2){const [n,p]=R.pick([[3,.5],[5,.5],[7,.5],[9,.5],[4,.2],[4,.4],[4,.6],[4,.8],[9,.1],[9,.2],[9,.3],[9,.4],[9,.6],[9,.7],[9,.8],[9,.9],[7,.25],[7,.75],[8,1/3]]),r=saeulen(n,p),m=Math.round((n+1)*p),a=m-1,w=rund(2*r[m]),N=R.pick(['Ella','Jonas','Samu']);
    return {q:`${N} sagt: „Es gibt immer genau eine Trefferzahl, die am wahrscheinlichsten ist.“ Widerlege das mit dem Histogramm. Berechne auch, mit welcher Wahrscheinlichkeit eine der beiden häufigsten Trefferzahlen eintritt.`,blatt:{art:'hist',von:0,p:r,zahl:1},
      sol:[`Die Säulen bei $${a}$ und $${m}$ sind gleich hoch, und keine ist höher.`,`Also sind $${a}$ und $${m}$ Treffer beide am wahrscheinlichsten. Die Aussage ist falsch.`,...kette(`P(${a}\\le X\\le ${m})`,z2(r[a])+'+'+z2(r[m]),d1(w))],e:{a,b:m,p:w,n}}}
  const n=R.int(4,9),p=R.int(2,8)/10,r=saeulen(n,p),m=r.indexOf(Math.max(...r));if(r.filter(v=>v===r[m]).length>1)return null;
  if(d===0){const k=R.int(0,n);if(r[k]<.03||k===m)return null;
    return {q:`Lies $P(X=${k})$ ab. Welche Trefferzahl ist am wahrscheinlichsten?\nDas Histogramm zeigt die Verteilung von $X$. Die Werte sind gerundet.`,blatt:{art:'hist',von:0,p:r,zahl:1},sol:[`Die Säule über der $${k}$ hat die Höhe $${z2(r[k])}$:`,S(`P(X=${k})=${d1(r[k])}`),`Die höchste Säule steht über der $${m}$. Am wahrscheinlichsten ist die Trefferzahl $${m}$.`],e:{p:r[k],k:m}}}
  const a=R.int(0,n-1),b=R.int(a+1,Math.min(n,a+3)),l=r.slice(a,b+1),v=rund(sum(l));if(l.some(x=>x<.02)||v>.96)return null;const w=b===n?[`mindestens ${a} Treffer`,`P(X\\ge ${a})`]:a===0?[`höchstens ${b} Treffer`,le(b)]:[`mindestens ${a} und höchstens ${b} Treffer`,`P(${a}\\le X\\le ${b})`];
  return {q:`Mit welcher Wahrscheinlichkeit gibt es ${w[0]}?\nDas Histogramm zeigt die Verteilung von $X$. Die Werte sind gerundet.`,blatt:{art:'hist',von:0,p:r,zahl:1},sol:[`Dazu gehören die Säulen von $${a}$ bis $${b}$. Addiere ihre Höhen:`,...kette(w[1],l.map(z2).join('+'),d1(v))],graph:{art:'hist',von:0,p:r,zahl:1,mark:[a,b]},e:{p:v,a,b}};
},
D02:(R,d)=>{
  const n=R.int(3,5),p=R.int(3,17)/20,r=saeulen(n,p),s=r.map((_,i)=>rund(sum(r.slice(0,i+1))));if(Math.abs(s[n]-1)>1e-9||r.some(v=>v<.01))return null;
  const tab=(l,name,k)=>({art:'verteilung',x:bis(0,n),p:l.map(v=>v===1?'1':v.toFixed(2).replace('.',',')),name,k}),bild=(l,name)=>({art:'hist',von:0,p:l,zahl:1,name}),h=s.map((v,k)=>k===0?S(`P(X=0)=${z2(v)}`):S(`P(X=${k})=${z2(v)}-${z2(s[k-1])}=${z2(r[k])}`));
  if(d===0)return {q:'Zeichne das Histogramm.\nDie Tabelle zeigt die Verteilung von $X$. Die Werte sind gerundet.',blatt:tab(r,'P(X = k)','k'),sol:['Über jeder Trefferzahl steht eine Säule mit der Breite $1$. Ihre Höhe ist die Wahrscheinlichkeit.','Zur Kontrolle: Alle Höhen ergeben zusammen $1$.'],graph:bild(r),e:{r}};
  if(d===1)return {q:'Berechne die einzelnen Wahrscheinlichkeiten und zeichne das Histogramm von $X$.\nDie Tabelle zeigt die Summen $P(X\\le k)$.',blatt:tab(s,'P(X ≤ k)','k'),sol:['Ziehe von jedem Wert den Wert davor ab:',...h],graph:bild(r),e:{r}};
  const y=r.slice().reverse();
  return {q:`Zeichne das Histogramm von $Y$, der Anzahl der Nieten.\n$X$ ist die Anzahl der Treffer bei ${n} Versuchen. Die Tabelle zeigt die Summen $P(X\\le k)$.`,blatt:tab(s,'P(X ≤ k)','k'),sol:['Berechne zuerst die einzelnen Werte:',...h,`$${n}$ Treffer sind $0$ Nieten, $${n-1}$ Treffer sind $1$ Niete und so weiter. Die Säulen stehen also in umgekehrter Reihenfolge.`],graph:bild(y,'P(Y = k)'),e:{r:y}};
},
D03:(R,d)=>{
  if(d===0){const n=R.int(4,9),a=R.int(1,9)/10,b=R.int(1,9)/10,w=x=>`n = ${n} und p = ${uni(x)}`;if(Math.abs(a-b)<.25)return null;
    return {q:`Gehört das Histogramm zu $p=${d1(Math.min(a,b))}$ oder zu $p=${d1(Math.max(a,b))}$? Begründe mit dem Erwartungswert.\n$X$ ist binomialverteilt mit $n=${n}$.`,blatt:{art:'hist',von:0,p:saeulen(n,a)},sol:[`Für $p=${d1(Math.min(a,b))}$ gilt:`,...kette('\\mu',`${n}\\cdot ${d1(Math.min(a,b))}`,d1(n*Math.min(a,b))),`Für $p=${d1(Math.max(a,b))}$ gilt:`,...kette('\\mu',`${n}\\cdot ${d1(Math.max(a,b))}`,d1(n*Math.max(a,b))),`Die hohen Säulen stehen in der Nähe von $${d1(n*a)}$. Das Histogramm gehört zu $p=${d1(a)}$.`],e:{w:w(a),opt:[w(Math.min(a,b)),w(Math.max(a,b))],p:a,n}}}
  if(d===1){const n=R.int(2,4),s=R.int(3,9)/10,c=s**n;if(n===4&&s===.3)return null;
    return {q:`Bestimme $n$ und $p$.\nDas Histogramm zeigt alle Säulen einer Binomialverteilung. Die erste Säule hat genau die Höhe $${d1(c)}$.`,blatt:{art:'hist',von:0,p:bis(0,n).map(k=>r4(B(n,1-s,k)))},sol:[`Es gibt ${n+1} Säulen von $0$ bis $${n}$. Also ist $n=${n}$.`,'Die erste Säule steht für keinen Treffer:',S(`(1-p)^${n}=${d1(c)}${STR}${n===2?'\\sqrt{\\ }':`\\sqrt[${n}]{\\ }`}`),...nachP(s)],e:{n,p:rund(1-s)}}}
  const [m,n]=R.pick([[1,2],[2,4],[1,3]]),s=R.int(4,9)/10,c=s**n,t=c**(1/m),N=R.pick(['Ida','Karim','Theo']);
  return {q:`Von einer Binomialverteilung ist nur $P(X=0)=${d1(c)}$ bekannt. ${N} sagt: „Damit stehen $n$ und $p$ fest.“ Widerlege das. Berechne $p$ einmal für $n=${m}$ und einmal für $n=${n}$.`,
    sol:[...[[m,t],[n,s]].flatMap(([i,x])=>[`Für $n=${i}$:`,...(i===1?[]:[S(`(1-p)^${i}=${d1(c)}${STR}${i===2?'\\sqrt{\\ }':`\\sqrt[${i}]{\\ }`}`)]),...nachP(x)]),'Zwei verschiedene Verteilungen passen. Die Aussage ist falsch.'],e:{m,n,p:rund(1-t),r:rund(1-s)}};
},
D04:(R,d)=>{
  const p=R.int(1,9)/10,n=R.int(5,15),s=rund(1-p);
  if(d===0){const k=Math.round(n*p)+R.int(-1,1),v=B(n,p,k);if(k<1||k>=n||v<.05||2*k===n)return null;
    return {q:`Wie viele Nieten gehören zu ${k===1?'einem':k} Treffer${k===1?'':'n'}? Gib auch $P(Y=${n-k})$ an.\nBei $n=${n}$ Versuchen zählt $X$ die Treffer und $Y$ die Nieten. Es gilt $P(X=${k})\\approx ${v4(v)}$.`,sol:[S(`${n}-${k}=${n-k}`),`Zu ${k===1?'einem Treffer':k+' Treffern'} ${n-k===1?'gehört eine Niete':`gehören ${n-k} Nieten`}. Beides beschreibt dasselbe Ergebnis:`,S(`P(Y=${n-k})=P(X=${k})`),S('\\approx '+v4(v))],e:{y:n-k,p:r4(v)}}}
  if(d===1){const um=R.int(0,1),k=R.int(2,n-2);
    return {q:`Ergänze $P(X${um?'\\le':'\\ge'} ${k})=P(Y\\ \\ldots)$ und gib $p$ für $Y$ an.\n$X$ zählt die Treffer und $Y$ die Nieten bei $n=${n}$ Versuchen. Ein Treffer hat die Wahrscheinlichkeit $${d1(p)}$.`,sol:[`${um?'Höchstens':'Mindestens'} ${k} Treffer heißt: ${um?'mindestens':'höchstens'} $${n}-${k}=${n-k}$ Nieten.`,S(`P(X${um?'\\le':'\\ge'} ${k})=P(Y${um?'\\ge':'\\le'} ${n-k})`),`Für $Y$ zählt eine Niete als Treffer:`,...kette('p','1-'+d1(p),d1(s))],e:{z:um?'≥':'≤',y:n-k,p:s}}}
  const a=Math.max(1,Math.round(n*p)-R.int(1,2)),b=Math.min(n-1,a+R.int(1,4));if(b<=a||a+b===n)return null;
  return {q:`Schreibe $P(${a}\\le X\\le ${b})$ mit $Y$ und begründe, warum beide Werte gleich sind.\nBei $n=${n}$ Versuchen zählt $X$ die Treffer und $Y$ die Nieten.`,sol:['Treffer und Nieten ergeben zusammen immer $n$:',S('Y=n-X'),`Zu $X=${b}$ gehört $Y=${n}-${b}=${n-b}$.`,`Zu $X=${a}$ gehört $Y=${n}-${a}=${n-a}$.`,S(`P(${a}\\le X\\le ${b})=P(${n-b}\\le Y\\le ${n-a})`),'Beide Seiten beschreiben dieselben Ergebnisse. Deshalb sind sie gleich groß.'],e:{a:n-b,b:n-a}};
},
/* ---- Erwartungswert und Streuung ---- */
E01:(R,d)=>{
  const l=lage(R),{L,p}=l,n=d<2?R.int(d?5:10,d?30:200):R.int(4,20),mu=rund(n*p),kopf=`${L.s(n,p)} ${XB(L)}`;
  if(d===0){if(!ganz(mu))return null;return {q:`${kopf} Berechne den Erwartungswert und erkläre, was er bedeutet.`,sol:[...MU(n,p),`Wiederholt man das sehr oft, sind es im Durchschnitt $${d1(mu)}$ ${L.N}, die ${L.V}. Beim einzelnen Mal können es mehr oder weniger sein.`],e:{m:mu}}}
  if(d===1){if(ganz(mu)&&R.int(0,2))return null;const g=ganz(mu);
    return {q:`${kopf} Berechne den Erwartungswert. Kann $X$ genau diesen Wert annehmen?`,sol:[...MU(n,p),g?`Ja. $${d1(mu)}$ ist eine mögliche Anzahl. Sicher ist sie aber nicht.`:`Nein. $X$ ist eine Anzahl und immer eine ganze Zahl.`,`Der Erwartungswert ist ein Durchschnitt, wenn man das Ganze sehr oft wiederholt.`],e:{m:mu,ja:g}}}
  const r=Math.round(mu),m=Math.floor(rund((n+1)*p)),x=B(n,p,r),y=B(n,p,m);if(ganz(mu*2)||r===m||Math.abs(x-y)<.005||m<1)return null;
  return {q:`${kopf} Jonas rundet den Erwartungswert und sagt: „Am wahrscheinlichsten ist $X=${r}$.“ Prüfe das mit $P(X=${Math.min(r,m)})$ und $P(X=${Math.max(r,m)})$. ${TR}`,sol:[...MU(n,p),...[Math.min(r,m),Math.max(r,m)].map(k=>S(`P(X=${k})\\approx ${v4(B(n,p,k))}`)),`Jonas hat nicht recht. $X=${m}$ ist wahrscheinlicher als $X=${r}$.`],e:{m:mu,k:m}};
},
E02:(R,d)=>{
  if(d===0){const p=R.pick([.1,.2,.25,.3,.4,.5,.6,.7,.75,.8,.9]),n=R.int(4,400),s=sigma(n,p);if(!ganz(s))return null;
    return {q:`Berechne die Varianz und die Standardabweichung.\n${BV(n,p)}`,sol:[...VAR(n,p),...SIG(n,p)],e:{v:rund(s*s),s:rund(s)}}}
  if(d===1){const {L,p}=lage(R),n=R.int(3,40)*5,s=sigma(n,p);if(ganz(s*100)||s<1)return null;
    return {q:`${L.s(n,p)} ${XB(L)} Berechne die Varianz und die Standardabweichung. Runde die Standardabweichung auf zwei Stellen nach dem Komma.`,sol:[...VAR(n,p),...SIG(n,p),`Die Anzahl schwankt ungefähr um $${z2(s)}$ um den Erwartungswert $${d1(n*p)}$.`],e:{v:rund(s*s),s}}}
  const n=R.int(3,60),eins=R.int(0,1),[t,a]=R.pick([[['In einem Lostopf sind nur Nieten.','In einem Lostopf sind nur Gewinne.'],`Es werden ${n} Lose gezogen. $X$ ist die Anzahl der Gewinne.`],[['Ein Glücksrad hat kein rotes Feld.','Ein Glücksrad hat nur rote Felder.'],`Es wird ${n}-mal gedreht. $X$ zählt, wie oft Rot kommt.`],[['Auf einem besonderen Würfel steht nirgends eine 6.','Auf einem besonderen Würfel steht auf jeder Seite eine 6.'],`Er wird ${n}-mal geworfen. $X$ ist die Anzahl der Sechsen.`]]);
  return {q:`${t[eins]} ${a} Gib $p$ an und berechne Erwartungswert und Standardabweichung. Erkläre das Ergebnis.`,sol:[S('p='+eins),...MU(n,eins),...VAR(n,eins),S('\\sigma=\\sqrt{0}=0'),`Es kommen immer genau $${n*eins}$ Treffer heraus. Nichts schwankt, deshalb ist die Standardabweichung $0$.`],e:{p:eins,m:n*eins,s:0}};
},
E03:(R,d)=>{
  const p=R.int(1,9)/10,s=rund(1-p);
  if(d===0){const n=R.int(2,40)*5;if(p===.5)return null;const v=rund(n*p*s);
    return {q:`Vergleiche die Erwartungswerte und die Varianzen von $X$ und $Y$.\n$X$ ist binomialverteilt mit ${np(n,p)}, $Y$ mit ${np(n,s)}.`,sol:['Erwartungswerte:',S(`\\mu_X=${n}\\cdot ${d1(p)}=${d1(n*p)}`),S(`\\mu_Y=${n}\\cdot ${d1(s)}=${d1(n*s)}`),'Varianzen:',S(`V(X)=${n}\\cdot ${d1(p)}\\cdot ${d1(s)}=${d1(v)}`),S(`V(Y)=${n}\\cdot ${d1(s)}\\cdot ${d1(p)}=${d1(v)}`),'Die Varianzen sind gleich, weil nur $p$ und $1-p$ vertauscht sind. Beide Verteilungen sind gleich breit.'],e:{a:rund(n*p),b:rund(n*s),v}}}
  if(d===1){const n=R.pick([5,10,20,25,50]),k=R.pick([2,3,4,5]),f=k*k,N=n*f;
    return {q:`Die Anzahl der Versuche wird von ${n} auf ${N} erhöht. Wie ändern sich der Erwartungswert und die Standardabweichung?\n$X$ ist binomialverteilt mit $p=${d1(p)}$.`,sol:['Erwartungswert vorher und nachher:',S(`${n}\\cdot ${d1(p)}=${d1(n*p)}`),S(`${N}\\cdot ${d1(p)}=${d1(N*p)}`),`Er wird $${f}$-mal so groß.`,'Varianz vorher und nachher:',S(`${n}\\cdot ${d1(p)}\\cdot ${d1(s)}=${d1(n*p*s)}`),S(`${N}\\cdot ${d1(p)}\\cdot ${d1(s)}=${d1(N*p*s)}`),`Die Varianz wird auch $${f}$-mal so groß, die Standardabweichung nur $\\sqrt{${f}}=${k}$-mal so groß.`],e:{f,k,n,p}}}
  const n=R.int(1,50)*4;
  return {q:`Für welches $p$ ist die Varianz am größten? Wie groß ist sie dann?\n$X$ ist binomialverteilt mit $n=${n}$. Betrachte die Varianz als Funktion von $p$.`,sol:[S(`V(p)=${n}\\cdot p\\cdot (1-p)`),S(`V(p)=${n}p-${n}p^2`),'Notwendige Bedingung:',S("V'(p)=0"),S(`${n}-${2*n}p=0${STR}+${2*n}p`),S(`${n}=${2*n}p${STR}{:}\\,${2*n}`),S('p=0{,}5'),`Die Parabel ist nach unten geöffnet. Bei $p=0{,}5$ liegt ihr Scheitelpunkt S.`,S(`V(0{,}5)=${n}\\cdot 0{,}5\\cdot 0{,}5=${n/4}`)],e:{p:.5,v:n/4}};
},
E04:(R,d)=>{
  const p=R.pick([.1,.2,.25,.3,.4,.5,.6,.7,.75,.8,.9]),n=R.int(10,d===0?400:d?150:120),mu=rund(n*p),s=sigma(n,p),c=d===2?3:R.int(1,2),cs=c===1?'\\sigma':c+'\\sigma';
  if(d===0){if(!ganz(mu)||!ganz(s)||mu-c*s<0||mu+c*s>n)return null;const a=rund(mu-c*s),b=rund(mu+c*s);
    return {q:`Bestimme das Intervall $[\\mu-${cs};\\mu+${cs}]$.\n${BV(n,p)}`,sol:[...MU(n,p),...VAR(n,p),...SIG(n,p),S(`\\mu-${cs}=${mu}-${c===1?'':c+'\\cdot '}${rund(s)}=${a}`),S(`\\mu+${cs}=${mu}+${c===1?'':c+'\\cdot '}${rund(s)}=${b}`),`Das Intervall ist $[${a};${b}]$.`],e:{a,b}}}
  if(d===1){const x=mu-c*s,y=mu+c*s,a=Math.ceil(x),b=Math.floor(y);if(ganz(s*100)||x<.05||y>n-.05||Math.min(a-x,y-b)<.02||Math.round(x)===a&&Math.round(y)===b)return null;
    return {q:`Welche Trefferzahlen liegen im Intervall $[\\mu-${cs};\\mu+${cs}]$?\n${BV(n,p)}`,sol:[...MU(n,p),...SIGK(n,p),S(`\\mu-${cs}\\approx ${z2(x)}`),S(`\\mu+${cs}\\approx ${z2(y)}`),`Die erste ganze Zahl nach $${z2(x)}$ ist $${a}$. Die letzte ganze Zahl vor $${z2(y)}$ ist $${b}$.`,`Im Intervall liegen alle Trefferzahlen von $${a}$ bis $${b}$.`],e:{a,b}}}
  if(!ganz(s*10)||Math.abs(p-.5)>.4)return null;const x=rund(mu-3*s),y=rund(mu+3*s);if(x>0&&y<n&&!(ganz(x)||ganz(y)))return null;const a=Math.max(0,Math.floor(x+1e-9)+1),b=Math.min(n,Math.ceil(y-1e-9)-1);if(a===0&&b===n)return null;
  return {q:`Welche Trefferzahlen weichen um weniger als $3\\sigma$ vom Erwartungswert ab?\n${BV(n,p)}`,sol:[...MU(n,p),...SIGK(n,p),S(`\\mu-3\\sigma=${d1(x)}`),S(`\\mu+3\\sigma=${d1(y)}`),S(`${d1(x)}<X<${d1(y)}`),...(x<0?['Weniger als $0$ Treffer gibt es nicht.']:ganz(x)?[`Die $${x}$ gehört nicht dazu, weil „weniger als“ dasteht.`]:[]),...(y>n?[`Mehr als $${n}$ Treffer gibt es nicht.`]:ganz(y)?[`Die $${y}$ gehört nicht dazu, weil „weniger als“ dasteht.`]:[]),`Es sind alle Trefferzahlen von $${a}$ bis $${b}$.`],e:{a,b}};
},
E05:(R,d)=>{
  const c=d===0?R.int(1,2):d===1?2:R.int(2,3),regelw=[0,68.3,95.4,99.7][c],cs=c===1?'\\sigma':c+'\\sigma',p=R.pick([.1,.2,.25,.3,.4,.5,.6,.7,.75,.8,.9]),n=R.int(d?20:10,d?200:150),mu=rund(n*p),s=sigma(n,p),x=mu-c*s,y=mu+c*s;
  if(d===0&&!(ganz(mu)&&ganz(s))||s<(d?3:1.9)||x<.5||y>n-.5||d&&(ganz(x)||ganz(y)))return null;
  const a=Math.ceil(x-1e-9),b=Math.floor(y+1e-9),o=F(n,p,b),u=F(n,p,a-1),v=o-u;if(!klar(o,u)||Math.abs(Math.round(v*1e4)/100-regelw)<.15)return null;
  const pr=w=>d1(Math.round(w*1e4)/100),mitte=[S(`P(${a}\\le X\\le ${b})=${le(b)}-${le(a-1)}`),S(`\\approx ${v4(o)}-${v4(u)}`),S('='+v4(v))];
  if(d===0)return {q:`Berechne $P(${a}\\le X\\le ${b})$ in Prozent. Ist das mehr oder weniger als die ${pz(regelw)} aus der Sigma-Regel?\nEs gilt $\\mu=${mu}$ und $\\sigma=${rund(s)}$. Das Intervall reicht also von $\\mu-${cs}$ bis $\\mu+${cs}$. Der Taschenrechner zeigt $${le(b)}\\approx ${v4(o)}$ und $${le(a-1)}\\approx ${v4(u)}$.`,sol:[...mitte,`Das sind ungefähr $${pr(v)}\\,\\%$, also ${100*v>regelw?'mehr':'weniger'} als $${d1(regelw)}\\,\\%$.`],e:{p:rund(r4(v)*100),w:100*v>regelw?'mehr':'weniger',n,pp:p}};
  const w=d===1?v:1-v,soll=d===1?regelw:rund(100-regelw);if(d===2&&Math.abs(Math.round(w*1e4)/100-soll)<.1)return null;
  return {q:d===1?`Mit wie viel Prozent liegt $X$ im Intervall $[\\mu-${cs};\\mu+${cs}]$? Vergleiche mit der Sigma-Regel, die $${d1(regelw)}\\,\\%$ nennt.\n${BV(n,p)} Runde auf zwei Stellen nach dem Komma.`:`Mit wie viel Prozent liegt $X$ außerhalb von $[\\mu-${cs};\\mu+${cs}]$? Vergleiche mit der Sigma-Regel, die innerhalb $${d1(regelw)}\\,\\%$ nennt.\n${BV(n,p)} Runde auf zwei Stellen nach dem Komma.`,
    sol:[...MU(n,p),...SIGK(n,p),`Im Intervall liegen die Trefferzahlen von $${a}$ bis $${b}$.`,...mitte,...(d===2?['Außerhalb liegt der Rest:',S(`1-${v4(v)}=${v4(1-v)}`)]:[]),`Das sind ungefähr $${pr(w)}\\,\\%$. Die Sigma-Regel nennt $${d1(soll)}\\,\\%$. Der genaue Wert ist ${100*w>soll?'größer':'kleiner'}.`],graph:hist(n,p,a,b),e:{p:w*100,w:100*w>soll?'mehr':'weniger',n,pp:p}};
},
/* ---- n oder p gesucht ---- */
F01:(R,d)=>{
  const l=lage(R),{L,p}=l;
  if(d===0){const n=R.int(2,40)*5,q0=R.int(1,19)/20,mu=rund(n*q0);if(!ganz(mu))return null;
    return {q:`Berechne $p$.\n$X$ ist binomialverteilt mit $n=${n}$ und dem Erwartungswert $\\mu=${mu}$.`,sol:[S('n\\cdot p=\\mu'),S(`${n}p=${mu}${STR}{:}\\,${n}`),S('p='+d1(q0))],e:{x:q0}}}
  if(d===1){const n=R.int(2,40)*5,mu=rund(n*p);if(!ganz(mu))return null;
    return {q:`${L.s(0,p).replace(/\. [^.]*\.$/,'.')} $X$ ist die Anzahl der ${L.N}, die ${L.V}, und ist binomialverteilt. Der Erwartungswert soll $${mu}$ sein. Wie viele ${L.N} sind dafür nötig?`,sol:[S('n\\cdot p=\\mu'),S(`n\\cdot ${d1(p)}=${mu}${STR}{:}\\,${d1(p)}`),S('n='+n),`Nötig sind ${n} ${L.N}.`],e:{x:n}}}
  if(R.int(0,1)){const q0=R.pick([.3,.4,.6,.7,.8,.9,.15,.35]),mu=R.int(3,30),z=Math.round(mu*100),N=Math.round(q0*100),g=z%N===0;
    return {q:`Gibt es eine Binomialverteilung mit $p=${d1(q0)}$ und $\\mu=${mu}$? Berechne dazu $n$.`,sol:[S('n\\cdot p=\\mu'),S(`n\\cdot ${d1(q0)}=${mu}${STR}{:}\\,${d1(q0)}`),S('n='+kurz(z,N)),g?'Ja. Die Anzahl der Versuche ist eine ganze Zahl.':'Nein. Die Anzahl der Versuche muss eine ganze Zahl sein.'],e:{x:z/N,ja:g,v:'n'}}}
  const n=R.int(4,20),mu=R.int(2,26);if(!ganz(20*mu/n)||mu===n)return null;const g=mu<n;
  return {q:`Gibt es eine Binomialverteilung mit $n=${n}$ und $\\mu=${mu}$? Berechne dazu $p$.`,sol:[S('n\\cdot p=\\mu'),S(`${n}p=${mu}${STR}{:}\\,${n}`),S('p='+d1(mu/n)),g?'Ja. $p$ liegt zwischen $0$ und $1$.':'Nein. Eine Wahrscheinlichkeit ist nie größer als $1$.'],e:{x:mu/n,ja:g,v:'p'}};
},
F02:(R,d)=>{
  const weg=(mu,v)=>{const s=v/mu;return [S('\\mu\\cdot (1-p)=V(X)'),S(`${d1(mu)}\\cdot (1-p)=${d1(v)}${STR}{:}\\,${d1(mu)}`),...nachP(s)]},nn=(mu,p)=>[S('n\\cdot p=\\mu'),S(`n\\cdot ${d1(p)}=${d1(mu)}${STR}{:}\\,${d1(p)}`),S('n='+d1(mu/p))];
  if(d<2){const p=R.int(1,19)/20,n=R.int(4,400),mu=rund(n*p),v=rund(mu*(1-p)),s=Math.sqrt(v);if(!ganz(mu)||mu<2||(d?!ganz(10*s):!ganz(10*v)||mu>90))return null;
    return {q:`Berechne $p$ und $n$.\n$X$ ist binomialverteilt mit $\\mu=${d1(mu)}$ und ${d?`$\\sigma=${d1(s)}$`:`$V(X)=${d1(v)}$`}.`,sol:[...(d?kette('V(X)','\\sigma^2',d1(s)+'^2',d1(v)):[]),'Es gilt $V(X)=n\\cdot p\\cdot (1-p)$ und $\\mu=n\\cdot p$. Also:',...weg(mu,v),...nn(mu,p)],e:{p,n}}}
  const mu=R.int(2,20),s=R.int(2,12)/2,v=s*s,t=v/mu;if(!ganz(t*100)||t===1)return null;const p=rund(1-t),n=mu/p,da=p>0,g=da&&ganz(n);if(da&&!ganz(n*1e4))return null;if(!da&&R.int(0,1))return null;
  return {q:`Gibt es eine Binomialverteilung mit $\\mu=${mu}$ und $\\sigma=${d1(s)}$? Berechne dazu zuerst $1-p$.`,sol:[...kette('V(X)','\\sigma^2',d1(s)+'^2',d1(v)),'Es gilt $V(X)=n\\cdot p\\cdot (1-p)$ und $\\mu=n\\cdot p$. Also:',...(da?weg(mu,v):[...weg(mu,v).slice(0,2),S('1-p='+d1(t))]),...(da?[...nn(mu,p),g?'Ja. $n$ ist eine ganze Zahl, und $p$ liegt zwischen $0$ und $1$.':'Nein. $n$ muss eine ganze Zahl sein.']:['Nein. $1-p$ ist eine Wahrscheinlichkeit und nie größer als $1$.'])],e:{s:rund(t),ja:g}};
},
F03:(R,d)=>{
  const [wer,V,T,K]=R.pick([['Ein Glücksrad wird','gedreht','beide Drehungen gewinnen','keine Drehung gewinnt'],['Auf ein Tor wird','geschossen','beide Schüsse treffen','kein Schuss trifft'],['Eine verbogene Münze wird','geworfen','beide Würfe Kopf zeigen','kein Wurf Kopf zeigt']]),EIN={gedreht:'eine Drehung gewinnt',geschossen:'ein Schuss trifft',geworfen:'ein Wurf Kopf zeigt'}[V],P='Alle Versuche sind unabhängig und haben dieselbe Trefferwahrscheinlichkeit $p$. ';
  if(d===0){const s=R.int(1,9)/10,um=R.int(0,1);
    return {q:`${wer} zweimal ${V}. ${P}Die Wahrscheinlichkeit dafür, dass ${um?K:T}, ist $${d1(s*s)}$. Berechne $p$.`,sol:um?['Zweimal keinen Treffer. $1-p$ ist nie negativ, deshalb zählt nur die positive Wurzel:',S(`(1-p)^2=${d1(s*s)}${STR}\\sqrt{\\ }`),...nachP(s)]:['Zweimal ein Treffer. $p$ ist nie negativ, deshalb zählt nur die positive Wurzel:',S(`p^2=${d1(s*s)}${STR}\\sqrt{\\ }`),S('p='+d1(s))],e:{p:um?rund(1-s):s}}}
  if(d===1){const n=R.int(3,4),s=R.int(1,9)/10,c=rund(1-s**n);
    return {q:`${wer} ${n===3?'dreimal':'viermal'} ${V}. ${P}Die Wahrscheinlichkeit dafür, dass mindestens ${EIN}, ist $${d1(c)}$. Berechne $p$.`,sol:['Das Gegenteil ist, dass es nie klappt:',S(`P(X=0)=1-${d1(c)}=${d1(1-c)}`),S(`(1-p)^${n}=${d1(1-c)}${STR}\\sqrt[${n}]{\\ }`),...nachP(s)],e:{p:rund(1-s),n}}}
  const a=R.int(1,9)/20,c=rund(2*a*(1-a)),h=rund(c/2),w=rund(.25-h);
  return {q:`${wer} zweimal ${V}. ${P}Die Wahrscheinlichkeit dafür, dass genau ${EIN}, ist $${d1(c)}$. Berechne alle möglichen Werte für $p$.`,
    sol:['Es gibt zwei Reihenfolgen mit genau einem Treffer. Schreibe $x$ für $p$:',S(`2x\\cdot (1-x)=${d1(c)}`),S(`2x-2x^2=${d1(c)}${STR}-${d1(c)}`),S(`-2x^2+2x-${d1(c)}=0${STR}{:}\\,(-2)`),S(`x^2-x+${d1(h)}=0`),S(`x_{1;2}=0{,}5\\pm\\sqrt{0{,}5^2-${d1(h)}}`),S(`=0{,}5\\pm ${d1(.5-a)}`),S('x_1='+d1(a)),S('x_2='+d1(1-a)),'Beide Werte liegen zwischen $0$ und $1$ und passen.'],e:{a,b:rund(1-a)}};
},
F05:(R,d)=>{
  const c=R.pick(d?[.9,.95,.99]:[.8,.9,.95]);
  if(d===0){const p=R.int(2,18)/20,n=5,T=bis(0,n).map(k=>F(n,p,k)),k=T.findIndex(v=>v>=c);if(k<1||k===n||T.some(v=>Math.abs(v-c)<.003))return null;const z3=v=>v.toFixed(3);
    return {q:`Bestimme das kleinste $k$ mit $P(X\\le k)\\ge ${d1(c)}$.\n$X$ ist binomialverteilt mit $n=5$.`,blatt:{art:'verteilung',x:bis(0,n),p:T.map(v=>v>.9995?'1':z3(v).replace('.',',')),name:'P(X ≤ k)',k:'k'},sol:[S(`${le(k-1)}\\approx ${z3(T[k-1]).replace('.','{,}')}<${d1(c)}`),S(`${le(k)}\\approx ${z3(T[k]).replace('.','{,}')}>${d1(c)}`),`Das kleinste passende $k$ ist $${k}$.`],e:{k}}}
  const suche=(n,p)=>{let k=0;while(F(n,p,k)<c)k++;const u=F(n,p,k-1),o=F(n,p,k);return k>1&&k<n&&c-u>.001&&o-c>.001&&o<.9995?{k,z:[S(`${le(k-1)}\\approx ${v4(u)}<${d1(c)}`),S(`${le(k)}\\approx ${v4(o)}>${d1(c)}`)]}:null};
  if(d===1){const p=R.int(2,16)/20,n=R.int(15,50),s=suche(n,p);if(!s)return null;
    return {q:`Bestimme mit dem Taschenrechner das kleinste $k$ mit $P(X\\le k)\\ge ${d1(c)}$.\n${BV(n,p)}`,sol:[`Der Erwartungswert ist $${d1(n*p)}$. Probiere größere Werte:`,...s.z,`Das kleinste passende $k$ ist $${s.k}$.`],e:{k:s.k}}}
  const [t,D,Pk,g]=R.pick([[(n,p)=>`Auf einem Schulfest wird ${n}-mal an einem Glücksrad gedreht. Jede Drehung gewinnt mit ${von(p)} einen Becher.`,'Becher','Kartons',[6,8,12]],[(n,p)=>`Bei einer Schulfahrt bestellt jede der ${n} Personen mit ${von(p)} ein veganes Essen.`,'vegane Essen','Kisten',[4,5,10]],[(n,p)=>`Ein Verein verleiht am Wochenende ${n} Fahrräder. Jedes Rad braucht danach mit ${von(p)} einen neuen Schlauch.`,'Schläuche','Packungen',[3,4,5]]]),
    p=R.pick([.1,.15,.2,.25,.3]),n=R.int(4,16)*5,m=R.pick(g),s=suche(n,p);if(!s||s.k<=m)return null;const x=Math.ceil(s.k/m);
  return {q:`${t(n,p)} In ${Pk==='Kartons'?'einen Karton':Pk==='Kisten'?'eine Kiste':'eine Packung'} passen ${m} ${D}. Wie viele ${Pk} müssen mindestens bereitstehen, damit sie mit ${von(c).replace('Wahrscheinlichkeit von','Wahrscheinlichkeit von mindestens')} reichen?`,
    sol:[`$X$ ist die Anzahl der ${D.replace('vegane ','veganen ')}, die gebraucht werden. $X$ ist binomialverteilt mit ${np(n,p)}. Gesucht ist das kleinste $k$ mit $P(X\\le k)\\ge ${d1(c)}$.`,...s.z,`Es müssen mindestens ${s.k} ${D} sein.`,S(`${s.k}:${m}${ganz(s.k/m*100)?'='+d1(s.k/m):'\\approx '+z2(s.k/m)}`),`Nötig sind mindestens ${x} ${Pk}.`],e:{k:s.k,x}};
},
/* ---- Wie viele Versuche? ---- */
G01:(R,d)=>{
  const G=R.pick(OFT);
  if(d===0){const m=R.pick([2,2,2,3,4,5]),n=R.int(2,m===2?6:3),N=m**n;
    return {q:`${G.s(q(m-1,m),1)} ${G.w(1,`$${q(N-1,N)}$`)}`,sol:[`Kein Treffer bei einem Versuch: $1-${q(m-1,m)}=${q(1,m)}$`,`Die Wahrscheinlichkeit für gar keinen Treffer bei $n$ Versuchen darf höchstens $1-${q(N-1,N)}=${q(1,N)}$ sein:`,S(`\\left(${q(1,m)}\\right)^n\\le ${q(1,N)}`),S(`\\left(${q(1,m)}\\right)^{${n-1}}=${q(1,m**(n-1))}>${q(1,N)}`),S(`\\left(${q(1,m)}\\right)^{${n}}=${q(1,N)}`),G.a(n)],e:{n}}}
  const c=R.pick([.9,.95,.99]),p=R.pick([.02,.03,.04,.05,.08,.1,.12,.15,.2,.25,.3,.35,.4]),s=rund(1-p),x=Math.log(1-c)/Math.log(s),m=Math.ceil(x);if(m<3||Math.abs(x-Math.round(x))<.02)return null;
  if(d===1)return {q:`${G.s(p)} ${G.w(1,pz(100*c))}`,sol:[`Die Wahrscheinlichkeit für gar keinen Treffer bei $n$ Versuchen darf höchstens $1-${d1(c)}=${d1(1-c)}$ sein:`,S(`${d1(s)}^n\\le ${d1(1-c)}${STR}\\ln`),S(`n\\cdot \\ln(${d1(s)})\\le \\ln(${d1(1-c)})${STR}{:}\\,\\ln(${d1(s)})`),`$\\ln(${d1(s)})$ ist negativ. Beim Teilen dreht sich das Zeichen um:`,S(`n\\ge \\frac{\\ln(${d1(1-c)})}{\\ln(${d1(s)})}`),S(`n\\ge ${z2(x)}`),G.a(m)],e:{n:m}};
  const n=m-R.int(0,1),w=1-s**n;if(Math.round(w*100)/100!==c||[m-1,m].some(k=>Math.abs(1-s**k-c)<.00015))return null;const ja=n===m,v=k=>1-s**k;
  return {q:`${G.s(p)} Gesucht ist die kleinste Anzahl $n$, bei der die Wahrscheinlichkeit für mindestens einen Treffer mindestens ${pz(100*c)} ist. Für $n=${n}$ zeigt eine App ${pz(100*c)} an, sie rundet auf ganze Prozent. Reicht $n=${n}$? Gib die kleinste passende Anzahl an.`,
    sol:['Für mindestens einen Treffer gilt:',S(`P(X\\ge 1)=1-${d1(s)}^n`),...(ja?[S(`1-${d1(s)}^{${n-1}}\\approx ${v4(v(n-1))}<${d1(c)}`),S(`1-${d1(s)}^{${n}}\\approx ${v4(v(n))}>${d1(c)}`),`Ja, $n=${n}$ reicht und ist auch die kleinste passende Anzahl.`]:[S(`1-${d1(s)}^{${n}}\\approx ${v4(v(n))}<${d1(c)}`),S(`1-${d1(s)}^{${m}}\\approx ${v4(v(m))}>${d1(c)}`),`Nein, $n=${n}$ reicht knapp nicht. Die kleinste passende Anzahl ist ${m}.`])],e:{n:m,ja}};
},
G02:(R,d)=>{
  const G=R.pick(OFT),k=d===2?3:2;
  if(d===0){const c=R.pick([.25,.4,.5,.55,.6,.65,.7,.75,.8,.85]),w=n=>1-(n+1)/2**n;let n=2;while(w(n)<c)n++;
    const z=i=>S(`n=${i}:\\quad 1-${q(1,2**i)}-${q(i,2**i)}=${kurz(2**i-i-1,2**i)}`);
    return {q:`${G.s(q(1,2),1)} ${G.w(2,pz(100*c))} Rechne ohne Taschenrechner.`,sol:['Zu wenig sind kein Treffer und genau ein Treffer:',S(`P(X\\ge 2)=1-P(X=0)-P(X=1)`),...(n>2?[z(n-1)]:[]),z(n),`$${kurz(2**n-n-1,2**n)}${ganz(w(n)*1e4)?'=':'\\approx '}${d1(r4(w(n)))}$ ist ${w(n)===c?'genau':'mehr als'} $${d1(c)}$${n>2?`, $${kurz(2**(n-1)-n,2**(n-1))}$ ist zu wenig`:''}.`,G.a(n)],e:{n}}}
  const c=R.pick([.8,.9,.95,.99]),p=R.pick([.05,.08,.1,.12,.15,.2,.25,.3,.35,.4]),w=n=>1-F(n,p,k-1);let n=k;while(w(n)<c)n++;if(n<k+2||n>160||c-w(n-1)<.0005||w(n)-c<.0005)return null;
  return {q:`${G.s(p)} ${G.w(k,pz(100*c))}${d===2?' Begründe, warum auch jede größere Anzahl passt.':''}`,sol:[k===2?'Zu wenig sind $0$ und $1$ Treffer:':'Zu wenig sind $0$, $1$ und $2$ Treffer:',S(`P(X\\ge ${k})=1-${le(k-1)}`),'Probiere mit dem Taschenrechner verschiedene Werte für $n$:',S(`n=${n-1}:\\quad ${v4(w(n-1))}<${d1(c)}`),S(`n=${n}:\\quad ${v4(w(n))}>${d1(c)}`),G.a(n),...(d===2?['Mit jedem weiteren Versuch kommen höchstens Treffer dazu, nie fallen welche weg. Die Wahrscheinlichkeit wächst also immer weiter.']:[])],e:{n}};
},
G03:(R,d)=>{
  if(d===0){const m=R.pick([2,2,3,4,5,10]),n=R.int(2,m===2?6:m===3?4:3),z=m>2&&m<10&&n<4?R.int(1,m-1):1,T=R.int(0,1),a=T?z:m-z;
    return {q:`Mit der Wahrscheinlichkeit $${q(z**n,m**n)}$ ${T?'sind alle Versuche Treffer':'ist kein Versuch ein Treffer'}. Wie viele Versuche sind es?\nDie Versuche sind unabhängig. Die Trefferwahrscheinlichkeit ist $p=${kurz(a,m)}$.`,sol:[...(T?[]:[`Eine Niete hat die Wahrscheinlichkeit $1-${kurz(a,m)}=${kurz(z,m)}$.`]),S(`\\left(${kurz(z,m)}\\right)^n=${q(z**n,m**n)}`),`Schreibe rechts als Potenz: $${z===1?'':`${z**n}=${z}^{${n}}$ und $`}${m**n}=${m}^{${n}}$`,S(`\\left(${kurz(z,m)}\\right)^n=\\left(${kurz(z,m)}\\right)^{${n}}`),S('n='+n)],e:{n,z,m}}}
  if(d===1){const s=R.int(2,9)/10,n=R.int(2,s>.6?5:4),c=rund(1-s**n);if(c>.99)return null;
    return {q:`Mit der Wahrscheinlichkeit $${d1(c)}$ gibt es mindestens einen Treffer. Wie viele Versuche sind es?\nDie Versuche sind unabhängig. Die Trefferwahrscheinlichkeit ist $p=${d1(1-s)}$.`,sol:['Kein Treffer hat dann die Wahrscheinlichkeit:',S(`1-${d1(c)}=${d1(1-c)}`),S(`${d1(s)}^n=${d1(1-c)}${STR}\\ln`),S(`n\\cdot \\ln(${d1(s)})=\\ln(${d1(1-c)})${STR}{:}\\,\\ln(${d1(s)})`),S(`n=\\frac{\\ln(${d1(1-c)})}{\\ln(${d1(s)})}`),S('='+n)],e:{n,s}}}
  const m=R.int(2,5),G=R.pick(OFT),n0=R.pick([m,m,m,m+1]),w=n=>n*(m-1)**(n-1),ok=n=>Math.abs(w(n)/m**n-w(n0)/m**n0)<1e-12;if(m>2&&n0>m&&m>4)return null;const g=ggt(w(n0),m**n0),c=q(w(n0)/g,m**n0/g),l=bis(1,m+2).filter(ok);
  return {q:`${G.s(q(1,m),1)} $X$ zählt, wie oft es klappt. Es gilt $P(X=1)=${c}$. Wie viele Versuche können es gewesen sein? Finde alle Möglichkeiten.`,
    sol:[S(`P(X=1)=n\\cdot ${q(1,m)}\\cdot \\left(${q(m-1,m)}\\right)^{n-1}`),'Setze nacheinander ein:',...bis(1,m+2).map(n=>S(`n=${n}:\\quad ${kurz(w(n),m**n)}`)),`Danach werden die Werte immer kleiner. ${l.length===2?`Es können ${l[0]} oder ${l[1]} Versuche sein.`:`Es ${l[0]===1?'kann nur ein Versuch':`können nur ${l[0]} Versuche`} sein.`}`],e:{l,m}};
}
};
/* Höhen auf zwei Stellen gerundet */
function saeulen(n,p){return bis(0,n).map(k=>Math.round(B(n,p,k)*100)/100)}
/* Wie oft muss man es versuchen? s: Text mit p (Zahl oder Bruch), w: Frage nach mindestens k Treffern mit der Wahrscheinlichkeit c */
const WP=(p,br)=>br?'der Wahrscheinlichkeit $'+p+'$':von(p), damit=(k,c,l)=>`mit einer Wahrscheinlichkeit von mindestens ${c} mindestens ${l[k-1]}`;
const OFT=[
  {s:(p,br)=>`Eine Truhe in einem Spiel enthält mit ${WP(p,br)} eine seltene Figur.`,w:(k,c)=>`Wie viele Truhen muss Juna mindestens öffnen, damit sie ${damit(k,c,['eine seltene Figur','zwei seltene Figuren','drei seltene Figuren'])} bekommt?`,a:n=>`Juna muss mindestens ${n} Truhen öffnen.`},
  {s:(p,br)=>`Eine Drehung an einem Glücksrad gewinnt mit ${WP(p,br)}.`,w:(k,c)=>`Wie oft muss Milan mindestens drehen, damit er ${damit(k,c,['einmal','zweimal','dreimal'])} gewinnt?`,a:n=>`Milan muss mindestens ${n}-mal drehen.`},
  {s:(p,br)=>`In der Verpackung eines Müsliriegels steckt mit ${WP(p,br)} ein Gutschein.`,w:(k,c)=>`Wie viele Riegel muss Emil mindestens kaufen, damit er ${damit(k,c,['einen Gutschein','zwei Gutscheine','drei Gutscheine'])} findet?`,a:n=>`Emil muss mindestens ${n} Riegel kaufen.`},
  {s:(p,br)=>`Ein Pfeil von Amir landet mit ${WP(p,br)} im gelben Feld.`,w:(k,c)=>`Wie viele Pfeile muss Amir mindestens schießen, damit er ${damit(k,c,['einmal','zweimal','dreimal'])} das gelbe Feld trifft?`,a:n=>`Amir muss mindestens ${n} Pfeile schießen.`}];

/* Wo wird mit gerundeten Werten aus dem Taschenrechner gerechnet? */
const MITTR={A04:[2],B04:[1,2],C02:[1,2],C03:[1,2],C04:[1,2],D03:[1,2],E01:[2],E02:[1],E04:[1,2],E05:[1,2],F03:[1],F05:[1,2],G01:[1,2],G02:[1,2],G03:[1]}, mitTr=(typ,d)=>!!MITTR[typ]&&MITTR[typ].includes(d);
const gleich=t=>t.typ+JSON.stringify(t.e);
return {types,blocks,AB,mitTr,...MTR.blatt({types,BAU,grund:['T1','T1','T13','T3'],gleich,AB,passt})};
})();
if(typeof module!=='undefined')module.exports=MT;
