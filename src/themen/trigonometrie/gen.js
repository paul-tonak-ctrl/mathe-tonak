/* #4 · Trigonometrie (Klasse 10). Kennungen wie im Katalog (A01 …), Stufen von Paul freigegeben am 24.12.2026.
   Gebaut sind die Bereiche A (Sinus, Kosinus, Tangens), B (Rechtwinklige Dreiecke), C (Sinussatz) und D (Kosinussatz und Lösungsweg). E und F stehen schon in blocks, die Seite zeigt sie erst, wenn es Typen gibt.
   Aufgabe: { typ, q (erste Zeile Auftrag, danach die Angaben), sol (Zeilen), bild (Zahlen und Texte für skizzen.js), giv }
   bild: { e: Ecken (e[1] hat den rechten Winkel, e[0] und e[2] sind spitz), w: Winkel bei e[0], dreh, spiegel, s: Seiten { gegenüberliegende Ecke: [Text, Art, Text in der Lösung] }, g: Winkel ebenso }
   Beliebige Dreiecke (ab C): { allg: Ecken (e[0]–e[1] unten, e[2] oben), w: wahre Winkel dazu, vor: neutrale Form vor der Lösung (nur wenn die Skizze sonst die Antwort zeigt), s, g, aussen: [Ecke, Text], offen: Lage von e[1] unbekannt, faelle: Bilder nach der Lösung }
   Neue Typen immer HINTEN an die Liste types anhängen und die Reihenfolge von blocks nie ändern: Beides steckt in der Blattnummer. */
var MT=(function(){
'use strict';
const TT=typeof MTT!=='undefined'?MTT:require('../../shared/terme.js');
const blocks=['Gemischt','Sinus, Kosinus, Tangens','Rechtwinklige Dreiecke','Sinussatz','Kosinussatz und Lösungsweg','Flächeninhalt','Messen und Anwenden'];
const types=[
  [1,'A01','Seiten benennen','Welche Seite ist die längste im Dreieck?','Die Lage auf dem Papier sagt nichts aus. Auch eine senkrechte Seite kann die Ankathete sein.'],
  [1,'A02','Seitenverhältnis aufstellen',['Lege den Finger auf den Winkel. Welche Seiten berührst du?','Kommt die Hypotenuse vor? Dann ist es nicht der Tangens.','Welche Seite steht im Nenner? Welche Rolle hat sie?'],'Vertausche Zähler und Nenner nicht. Bei Sinus und Kosinus steht die längste Seite immer unten.'],
  [1,'A03','Gleicher Winkel, gleiches Verhältnis',['Mit welcher Zahl wurden beide Längen multipliziert?','Was haben die beiden Dreiecke gemeinsam?','Eine Kathete darfst du selbst festlegen. Sie muss nur kürzer als die Hypotenuse sein.'],'Werden die Seiten doppelt so lang, verdoppelt sich das Verhältnis nicht. Der Faktor steckt oben und unten.'],
  [1,'A06','Den ersten Fehler erklären',['Kann eine Kathete länger sein als die Hypotenuse?','Ist das Ergebnis überhaupt möglich? Vergleiche es mit der gegebenen Seite.','Decke die Rechnung ab und rechne selbst. Ab welcher Zeile steht bei dir etwas anderes?'],'Verbessere nicht nur das Ergebnis. Gefragt ist, wo es zum ersten Mal falsch wird und warum.'],
  [2,'B01','Kathete aus der Hypotenuse berechnen',['Welche Rolle hat die gesuchte Seite: Gegenkathete oder Ankathete?','Berührt die gesuchte Seite den Winkel?','Mach dir zuerst eine eigene Skizze. Wo liegt der rechte Winkel?'],'Kommt etwas heraus, das länger ist als die Hypotenuse, hast du geteilt statt multipliziert.'],
  [2,'B02','Hypotenuse berechnen',['Die gesuchte Seite steht unten im Bruch. Wie bekommst du sie dort weg?','Muss die gesuchte Seite länger oder kürzer sein als die gegebene?','Mach dir zuerst eine eigene Skizze. Welche Seite berührt den rechten Winkel nicht?'],'Multipliziere die Kathete nicht mit dem Sinuswert. Dann käme eine Seite heraus, die kürzer ist als die Kathete.'],
  [2,'B03','Kathete aus der anderen Kathete berechnen',['Weder gegeben noch gesucht ist die Hypotenuse. Welches Verhältnis kommt ohne sie aus?','Steht die gesuchte Seite oben oder unten im Bruch?','Der Außenwinkel liegt nicht im Dreieck. Welchen Winkel brauchst du stattdessen?'],'Sinus und Kosinus passen hier nicht. Bei beiden kommt die Hypotenuse vor, und die kennst du nicht.'],
  [2,'B04','Winkel berechnen',['Welche beiden Seiten kennst du? Welche Rollen haben sie?','Welche beiden Seiten kennst du? Welche Rollen haben sie?','Sieh dir genau an, was hinter den beiden Zahlen steht.'],'Der Bruch ist noch nicht der Winkel. Erst $\\sin^{-1}$, $\\cos^{-1}$ oder $\\tan^{-1}$ liefert die Gradzahl.'],
  [2,'B06','Dreieck mit einer Höhe zerlegen',['Welche besondere Eigenschaft hat ein gleichschenkliges Dreieck?','Zwei rechtwinklige Dreiecke haben die Höhe gemeinsam. Was kannst du in jedem davon berechnen?','Bei einem stumpfen Winkel trifft die Höhe die Seite nicht. Wo liegt der Punkt $D$ dann?'],'Die Höhe halbiert die Seite nur im gleichschenkligen Dreieck, sonst nicht.'],
  [3,'C01','Seite und Gegenwinkel zuordnen',['Welche Ecke berührt die Seite nicht?','Einer der beiden Winkel hat noch keinen Namen. Wie kannst du ihn trotzdem angeben?','Vergleiche mit dem Taschenrechner zum Beispiel $\\sin 50^{\\circ}$ und $\\sin 130^{\\circ}$. Was fällt dir auf?'],'Nimm nie einen Winkel, der an der Seite anliegt. Der Buchstabe allein hilft nur im Dreieck $ABC$.'],
  [3,'C02','Seite mit dem Sinussatz berechnen',['Von welcher Seite kennst du auch den Gegenwinkel?','Zwei Winkel sind gegeben. Hilft dir einer davon schon direkt weiter?','Der Nebenwinkel liegt außerhalb des Dreiecks. Welchen Winkel brauchst du wirklich?'],'Der größere Winkel hat immer die längere Gegenseite. Passt dein Ergebnis nicht dazu, sind die Sinuswerte vertauscht.'],
  [3,'C03','Winkel mit dem Sinussatz berechnen',['Welche der beiden Seiten ist länger? Was bedeutet das für die Winkel?','Kann ein Dreieck zwei stumpfe Winkel haben?','Der Taschenrechner zeigt einen spitzen Winkel. Passt das zur Angabe im Text?'],'Übernimm die Anzeige des Taschenrechners nicht ungeprüft. Er kennt dein Dreieck nicht.'],
  [3,'C04','Kein, ein oder zwei Dreiecke?',['Wie groß kann ein Sinuswert höchstens sein?','Stell dir die gestrichelte Seite drehbar vor. Wie oft kann ihr Ende die andere Gerade treffen?','Was bleibt für den dritten Winkel übrig?'],'Zwei Winkel mit demselben Sinuswert bedeuten nicht automatisch zwei Dreiecke.'],
  [4,'D01','Seite mit dem Kosinussatz berechnen',['Welche Seite liegt dem gegebenen Winkel gegenüber?','Welches Vorzeichen hat der Kosinus eines stumpfen Winkels?','Welcher Winkel liegt wirklich zwischen den beiden Seiten?'],'Bilde erst das ganze Produkt mit dem Kosinus und ziehe es dann ab. Es gilt Punkt vor Strich.'],
  [4,'D02','Winkel aus drei Seiten berechnen',['Welche Seite steht im Kosinussatz allein auf einer Seite der Gleichung?','Was sagt ein negativer Kosinuswert über den Winkel?','Wo liegt in einem Dreieck der größte Winkel?'],'$20-12\\cdot \\cos \\gamma$ ist nicht $8\\cdot \\cos \\gamma$. Die $12$ gehört fest zum Kosinus.'],
  [4,'D03','Winkelart aus den Seiten erkennen',['An welchen Satz erinnern dich die drei Quadrate?','Stell dir einen rechten Winkel vor, den du weiter öffnest. Was passiert mit der Seite gegenüber?','Welcher Satz gilt nur im rechtwinkligen Dreieck?'],'Mit den Längen allein klappt der Vergleich nicht. $a+b>c$ gilt in jedem Dreieck.'],
  [4,'D04','Lösungsweg auswählen',['Zeichne eine Skizze und markiere farbig, was du kennst.','Schreibe den vorgeschlagenen Satz auf. Was ist darin alles unbekannt?','Kannst du zwei verschieden große Dreiecke mit diesen Winkeln zeichnen?'],'Achte nicht nur darauf, wie viele Seiten gegeben sind. Entscheidend ist, wo der bekannte Winkel liegt.'],
  [4,'D05','Dreieck vollständig berechnen',['Was weißt du über die Winkel in einem gleichschenkligen Dreieck?','Zwei Winkel musst du mit einem Satz berechnen. Wie bekommst du den dritten schneller?','Welche Größe kannst du als erste direkt berechnen?'],'Rechne mit gespeicherten Werten weiter. Gerundete Zwischenergebnisse verfälschen die letzten Stellen.'],
  [4,'D07','Seite oder Winkel berechnen',['Kennst du zu einer Seite auch den Winkel gegenüber?','Welche drei Größen kennst du? Wie liegen sie zueinander?','Welche Größe kannst du als erste berechnen? Hilft sie dir weiter?'],'Zwei Seiten und ein Winkel sind nicht immer derselbe Fall. Achte darauf, ob der Winkel zwischen den beiden Seiten liegt.']
].map(([block,id,name,tip,trap],i)=>({block,id,name,tip,trap,choice:blocks.length+i,kern:!['C04','D03'].includes(id)}));      // C04 und D03 sind Zusatz: nur einzeln wählbar (Paul, 26.12.2026)
/* Eigener Knopf für mehrere Typen. Kein Eintrag in blocks, sonst verschieben sich alle Typnummern. Weitere Gruppen zählen von 99 abwärts.
   nur: Diese Typen kommen auf Blättern ihres Bereichs nicht vor, weil dessen Überschrift den passenden Satz verraten würde. */
const GRUPPE={choice:99,name:'Sinussatz oder Kosinussatz?',typen:['D04','D07'],nur:['D07']};
/* Typen zur Auswahl b (Bereich oder Gruppe) */
const typenVon=b=>types.filter(t=>b===GRUPPE.choice?GRUPPE.typen.includes(t.id):t.block===b&&!GRUPPE.nur.includes(t.id));
const tipp=(id,d)=>[].concat(byId[id].tip)[Array.isArray(byId[id].tip)?d:0];
const byId=Object.fromEntries(types.map(t=>[t.id,t])), KERN=types.filter(t=>t.kern).map(t=>t.id);
/* Wofür der Taschenrechner nötig ist */
const mitTr=(id,d)=>!(id==='A01'||id==='A02'||id==='A03'&&d!==1||id==='A06'&&!d||id==='C01'||id==='C04'&&d===2||(id==='D01'||id==='D02')&&!d||id==='D03'||id==='D04');
/* Bis zu 100 Auswahlen × 3 Stufen × 4 Längen × 829 Varianten: Platz für alle 40 Lernziele des Katalogs */
const VAR=829,CNT=[4,6,8,12];
const encode=({choice,d,c,seed})=>String(((choice*3+d)*4+c)*VAR+seed).padStart(6,'0');
const gebaut=choice=>choice===0||choice===GRUPPE.choice||(choice<blocks.length?types.some(t=>t.block===choice):choice<blocks.length+types.length);
function decode(code){
  if(!/^\d{6}$/.test(code))return null;
  const n=Math.floor(+code/VAR),choice=Math.floor(n/12);
  return gebaut(choice)?{choice,d:Math.floor(n/4)%3,c:n%4,seed:+code%VAR}:null;
}

/* ---- Schreibhilfen ---- */
const S=s=>'$'+s+'$',RAD=Math.PI/180,rund=(v,k=2)=>+(Math.round((v+1e-10)*10**k)/10**k).toFixed(k);
const Z=v=>String(+v.toFixed(6)||0).replace('.','{,}');                          // 7,5
const glatt=v=>Math.abs(v-Math.round(v))<1e-9;
const genau=v=>Math.abs(v*100-Math.round(v*100))<1e-7;                           // höchstens zwei Nachkommastellen, also nicht gerundet
const N2=v=>rund(v).toFixed(2).replace('.','{,}'),N=v=>genau(v)?Z(v):N2(v);      // Ergebnis: genau oder auf zwei Nachkommastellen gerundet
const gl=v=>genau(v)?'=':'\\approx ';
const cm='\\,\\text{cm}',L=v=>Z(v)+cm,E=v=>N(v)+cm,W=v=>Z(v)+'^{\\circ}',WE=v=>N(v)+'^{\\circ}';
const klar=v=>v.replace('{,}',',');                                              // für die Skizze
const fr=(a,b)=>'\\dfrac{'+a+'}{'+b+'}',STR='\\quad |',TEIL='\\quad |{:}\\,';
const TRIG={sin:w=>Math.sin(w*RAD),cos:w=>Math.cos(w*RAD),tan:w=>Math.tan(w*RAD)},f=n=>'\\'+n+' ';
const ROLLE={H:'Hypotenuse',G:'Gegenkathete',A:'Ankathete'},NAME={sin:'Sinus',cos:'Kosinus',tan:'Tangens'},BRUCH={sin:['G','H'],cos:['A','H'],tan:['G','A']};
const GRIECH={A:'\\alpha',B:'\\beta',C:'\\gamma',D:'\\delta',E:'\\varepsilon',F:'\\varphi',K:'\\kappa',L:'\\lambda',M:'\\mu',R:'\\rho',S:'\\sigma',T:'\\tau'};
const UNI={'\\alpha':'α','\\beta':'β','\\gamma':'γ','\\delta':'δ','\\varepsilon':'ε','\\varphi':'φ','\\kappa':'κ','\\lambda':'λ','\\mu':'μ','\\rho':'ρ','\\sigma':'σ','\\tau':'τ'};
/* Dreieck e (rechter Winkel bei e[1]). seite(x): Seite gegenüber der Ecke x, bei ABC klein geschrieben, sonst mit beiden Endpunkten */
const abc=e=>e.slice().sort().join('')==='ABC';
const paar=(e,x)=>e.filter(y=>y!==x).sort().join('');
const seite=(e,x)=>abc(e)?x.toLowerCase():paar(e,x);
/* Rollen vom Winkel bei x aus: Ecke gegenüber der Hypotenuse, der Gegenkathete, der Ankathete */
const rollen=(e,x)=>({H:e[1],G:x,A:e.find(y=>y!==x&&y!==e[1])});
const drei=(R,liste)=>R.shuffle(R.pick(liste).split(''));
const NACHNAMEN=['Mia','Tom','Elif','Jonas','Lea','Amir','Ida','Ben','Zoe','Emil'];
/* gewohnte Lage: eine Kathete liegt waagerecht. Gedreht: beliebige Vierteldrehung und mehr */
const lage=(R,frei)=>frei?{dreh:R.pick([30,55,90,120,150,180,205,235,270,300]),spiegel:R.f()<.5}:{dreh:0,spiegel:R.f()<.35};
const winkelZahl=(R,a=12,b=78)=>{for(;;){const w=R.int(a,b);if(![30,45,60].includes(w))return w}};

/* Eine Seite mit Sinus, Kosinus oder Tangens berechnen. x: Ecke des Winkels, w: Winkel, fn, oben: ist die gesuchte Seite der Zähler?, v: gegebene Länge.
   Liefert Lösungszeilen und Ergebnis. name: Funktion Ecke → Name der Seite, gr: Name des Winkels */
function rechne({gr,w,fn,oben,v,zaehler,nenner}){
  const t=TRIG[fn](w),erg=oben?v*t:v/t,T=f(fn)+W(w),ansatz=S(f(fn)+gr+'='+fr(zaehler,nenner));
  return {erg,zeilen:oben?[ansatz,S(T+'='+fr(zaehler,L(v))+STR+'\\cdot '+L(v)),S(zaehler+'='+L(v)+'\\cdot '+T+gl(erg)+E(erg))]
    :[ansatz,S(T+'='+fr(L(v),nenner)+STR+'\\cdot '+nenner),S(nenner+'\\cdot '+T+'='+L(v)+TEIL+T),S(nenner+'='+fr(L(v),T)+gl(erg)+E(erg))]};
}
const satzRolle=(e,x,r)=>{const o=rollen(e,x)[r],g=S(GRIECH[x]);return S(seite(e,o))+(r==='H'?' ist die Hypotenuse':` ist die ${ROLLE[r]} von ${g}`)};
/* Aufgabe „eine Seite gesucht“ für B01 bis B03 */
function seiteGesucht(R,e,x,w,fn,oben,v,kopf,o={}){
  const ro=rollen(e,x),[zr,nr]=BRUCH[fn],gr=GRIECH[x],ges=ro[oben?zr:nr],geg=ro[oben?nr:zr],z=seite(e,ro[zr]),n=seite(e,ro[nr]);
  const {erg,zeilen}=rechne({gr,w,fn,oben,v,zaehler:z,nenner:n});
  if(erg<1||erg>100||!glatt(erg)&&Math.abs(erg*1000%10-5)<.05)return null;
  const klein=abc(e),vor=x=>klein?seite(e,x)+' = ':'',alpha=x===e[0]?w:90-w;
  const sg=S(seite(e,geg)),ss=S(seite(e,ges));
  return {q:kopf+'\n'+(o.text?o.text(sg,ss):`Im Dreieck ${S(klein?'ABC':e.slice().sort().join(''))} liegt der rechte Winkel bei ${S(e[1])}. `+(klein?`Es gilt ${S(sg.slice(1,-1)+'='+L(v))} und ${S(gr+'='+W(w))}. `:`Die Seite ${sg} ist ${S(Z(v))} cm lang. Der Winkel ${S(gr)} bei ${S(x)} ist ${S(W(w))} groß. `)+`Gesucht ist die Länge von ${ss}.`),
    sol:[...(o.vor||[]),...(o.genau?[`${S(paar(e,e[1]))} liegt dem rechten Winkel gegenüber und ist die Hypotenuse.`,`${S(seite(e,ro[zr]===e[1]?ro[nr]:ro[zr]))} ${(ro[zr]===e[1]?nr:zr)==='A'?`beginnt bei ${S(x)} und ist die Ankathete`:`berührt ${S(x)} nicht und ist die Gegenkathete`} von ${S(gr)}.`]:[satzRolle(e,x,zr)+', '+satzRolle(e,x,nr)+'.']),...zeilen,`Die Seite ${ss} ist ${S(N(erg))} cm lang.`],
    bild:{e,w:alpha,...(o.lage||lage(R,o.frei)),s:{[geg]:[vor(geg)+klar(Z(v))+' cm','geg'],[ges]:[klein?vor(ges)+'?':'?','ges',vor(ges)+klar(N(erg))+' cm']},g:o.g||{[x]:[UNI[gr]+' = '+w+'°','geg']},...(o.genau?{hilfe:1}:{}),...(o.bild||{})},giv:{ges:seite(e,ges),erg}};
}

/* ---- A01 · Seiten benennen ---- */
const DREI=['PQR','DEF','KLM','RST','UVW','XYZ'],GDREI=['DEF','KLM','RST'];
const ABCe=R=>R.f()<.7?R.pick([['A','C','B'],['B','C','A']]):R.shuffle(['A','B','C']);
function a01(R,d){
  if(d<2){
    const e=d?drei(R,DREI):ABCe(R),x=d?R.pick([e[0],e[2]]):R.pick([e[0],e[2]]),ro=rollen(e,x),n=e.slice().sort().join('');
    return {q:'Gib die Hypotenuse, die Gegenkathete und die Ankathete an.\n'+`Im Dreieck ${S(n)} liegt der rechte Winkel bei ${S(e[1])}. Gehe vom Winkel ${d?`bei ${S(x)}`:S(GRIECH[x])} aus.`,
      sol:[`Hypotenuse: ${S(paar(e,ro.H))} (gegenüber von ${S(e[1])})`,`Gegenkathete: ${S(paar(e,ro.G))} (berührt ${S(x)} nicht)`,`Ankathete: ${S(paar(e,ro.A))} (beginnt bei ${S(x)})`],
      bild:{e,w:35,...lage(R,d),s:Object.fromEntries('HGA'.split('').map(r=>[ro[r],['?','ges',ROLLE[r],1]])),g:{[x]:[d?'':UNI[GRIECH[x]],'geg']}},giv:{}};
  }
  const e=drei(R,DREI),[k,r,m]=e,kl=[k,r].sort().join(''),n=e.slice().sort().join(''),an=R.f()<.5,wer=R.pick(NACHNAMEN);
  const zu=x=>x===k?['liegt am Winkel und ist nicht die Hypotenuse','Ankathete']:['berührt diesen Winkel nicht','Gegenkathete'],recht=an?k:m;
  return {q:`Im Dreieck ${S(n)} liegt der rechte Winkel bei ${S(r)}. ${wer} sagt: „${S(kl)} ist immer die ${an?'Ankathete':'Gegenkathete'}.“ Erkläre, welche Rolle ${S(kl)} für die beiden spitzen Winkel hat.`,
    sol:[k,m].flatMap(x=>[`Winkel bei ${S(x)}: ${S(kl)} ${zu(x)[0]}.`,`Für ihn ist ${S(kl)} die ${zu(x)[1]}.`]).concat(`Die Aussage stimmt nur für den Winkel bei ${S(recht)}.`,`Immer gleich bleibt nur die Hypotenuse ${S([k,m].sort().join(''))}.`),
    bild:{e,w:35,...lage(R,1),s:{[m]:['?','ges',kl]},g:{[k]:['','geg'],[m]:['','geg']}},giv:{}};
}
/* ---- A02 · Seitenverhältnis aufstellen ---- */
function a02(R,d,i){
  const fn=['sin','cos','tan'][(i+R.int(0,1))%3],[z,n]=BRUCH[fn];
  if(!d){
    const e=ABCe(R),x=R.pick([e[0],e[2]]),ro=rollen(e,x),gr=GRIECH[x];
    return {q:`Gib das Seitenverhältnis an.\nIm Dreieck ${S('ABC')} liegt der rechte Winkel bei ${S(e[1])}. Schreibe ${S(f(fn)+gr)} als Bruch aus zwei Seiten.`,
      sol:[`Der ${NAME[fn]} ist ${ROLLE[z]} durch ${ROLLE[n]}.`,satzRolle(e,x,z)+'.',satzRolle(e,x,n)+'.',S(f(fn)+gr+'='+fr(seite(e,ro[z]),seite(e,ro[n])))],
      bild:{e,w:35,...lage(R),s:Object.fromEntries(e.map(y=>[y,[seite(e,y),'']])),g:{[x]:[UNI[gr],'geg']}},giv:{x}};
  }
  if(d===1){
    const e=drei(R,GDREI),x=e[0],ro=rollen(e,x),gr=GRIECH[x],a=paar(e,ro[z]),b=paar(e,ro[n]),[p,q]=[a,b].sort();
    return {q:`Stelle eine passende Gleichung auf.\nIm Dreieck ${S(e.slice().sort().join(''))} liegt der rechte Winkel bei ${S(e[1])}. Der Winkel ${S(gr)} liegt bei ${S(x)}. In der Gleichung sollen nur ${S(gr)}, ${S(p)} und ${S(q)} vorkommen.`,
      sol:[satzRolle(e,x,z)+'.',satzRolle(e,x,n)+'.',`${ROLLE[z]} durch ${ROLLE[n]} ist der ${NAME[fn]}.`,S(f(fn)+gr+'='+fr(a,b))],
      bild:{e,w:35,...lage(R,1),s:{[ro[z]]:['','dick'],[ro[n]]:['','dick']},g:{[x]:[UNI[gr],'geg']}},giv:{x}};
  }
  const e=R.f()<.4?R.shuffle(['A','B','C']):drei(R,GDREI),[x,,y]=e,g1=GRIECH[x],g2=GRIECH[y],n0=e.slice().sort().join(''),hyp=paar(e,e[1]),an=paar(e,y),ge=paar(e,x);
  // gesucht: an/hyp = cos x = sin y; dazu ein oder zwei falsche
  const alle=[['cos',g1,an],['sin',g2,an],['sin',g1,ge],['cos',g2,ge]],wahl=R.shuffle([...alle.slice(0,2),R.pick(alle.slice(2))]),gut=wahl.filter(a=>a[2]===an);
  return {q:`Im Dreieck ${S(n0)} liegt der rechte Winkel bei ${S(e[1])}. ${S(g1)} liegt bei ${S(x)} und ${S(g2)} bei ${S(y)}. Welche dieser Terme sind immer gleich ${S(fr(an,hyp))}? Begründe.\n${wahl.map(a=>S(f(a[0])+a[1])).join(' ,  ')}`,
    sol:[`${S(hyp)} ist die Hypotenuse.`,`${S(an)} ist die Ankathete von ${S(g1)} und die Gegenkathete von ${S(g2)}.`,...wahl.map(a=>S(f(a[0])+a[1]+'='+fr(a[2],hyp))),`Immer gleich sind ${S(f(gut[0][0])+gut[0][1])} und ${S(f(gut[1][0])+gut[1][1])}.`],
    bild:{e,w:35,...lage(R,1),s:{[y]:['','dick'],[e[1]]:['','dick']},g:{[x]:[UNI[g1],'geg'],[y]:[UNI[g2],'geg']}},giv:{x,y}};
}
/* ---- A03 · Gleicher Winkel, gleiches Verhältnis ---- */
const TRIPEL=[[3,4,5],[5,12,13],[8,15,17],[7,24,25],[20,21,29]];
const VERH=[['sin','Gegenkathete','Hypotenuse'],['cos','Ankathete','Hypotenuse'],['tan','Gegenkathete','Ankathete']];
function a03(R,d,i){
  const [fn,z,n]=VERH[(i+R.int(0,1))%(d===2?2:3)],zwei=(a,b,o={})=>({paar:[a,b],fn,...o});
  if(!d){
    const t=R.pick(TRIPEL),tausch=R.f()<.5,seiten={Gegenkathete:t[+tausch],Ankathete:t[+!tausch],Hypotenuse:t[2]},k=R.int(2,t[2]>20?3:5),a=seiten[z],b=seiten[n];
    return {q:`Zwei rechtwinklige Dreiecke haben denselben Winkel ${S('\\alpha')}. Im ersten Dreieck ist die ${z} ${S(a)} cm und die ${n} ${S(b)} cm lang. Im zweiten sind es ${S(a*k)} cm und ${S(b*k)} cm. Zeige durch Kürzen, ob sich das Verhältnis ${z} zu ${n} ändert.`,
      sol:['Erstes Dreieck: '+S(fr(L(a),L(b))+'='+fr(a,b)),'Zweites Dreieck: '+S(fr(L(a*k),L(b*k))+'='+fr(a*k+'{:}'+k,b*k+'{:}'+k)+'='+fr(a,b)),`Beide Längen wurden mit ${S(k)} multipliziert. Das Verhältnis bleibt gleich.`,`Es ist in beiden Dreiecken ${S(f(fn)+'\\alpha')}.`],
      bild:zwei([a,b],[a*k,b*k],{k:Math.min(k,2),g:['α','geg']}),giv:{}};
  }
  if(d===1){
    const w=winkelZahl(R,24,60),b=R.int(4,8),c=R.int(b+2,Math.min(12,2*b)),t=TRIG[fn](w),a=rund(b*t),e=rund(c*t),v=rund(t);
    if(glatt(a)||glatt(e)||rund(a/b)!==v||rund(e/c)!==v||Math.abs(t*1000%10-5)<.6||c%b===0)return null;
    const k=c/b,ks=Math.abs(k*100-Math.round(k*100))<1e-9?Z(k):'\\frac{'+c+'}{'+b+'}';
    return {q:`Zwei rechtwinklige Dreiecke haben denselben Winkel ${S('\\alpha='+W(w))}. Im ersten Dreieck ist die ${z} ${S(N2(a))} cm und die ${n} ${S(b)} cm lang. Im zweiten sind es ${S(N2(e))} cm und ${S(c)} cm. Berechne in beiden Dreiecken das Verhältnis ${z} zu ${n}. Runde auf zwei Nachkommastellen. Vergleiche und begründe.`,
      sol:['Erstes Dreieck: '+S(fr(N2(a)+cm,L(b))+'\\approx '+N2(v)),'Zweites Dreieck: '+S(fr(N2(e)+cm,L(c))+'\\approx '+N2(v)),'Beide Verhältnisse sind gleich.',`Grund: Beide Dreiecke haben einen rechten Winkel und den Winkel ${S('\\alpha='+W(w))}. Sie sind also ähnlich.`,`Jede Seite wird mit ${S(ks)} multipliziert. Dieser Faktor kürzt sich im Bruch.`],
      bild:zwei([a,b],[e,c],{k,g:['α','geg']}),giv:{}};
  }
  const wer=R.pick(NACHNAMEN),[a,b]=R.pick([[3,5],[4,5],[6,10],[8,10],[6,8],[7,10],[9,12]]);
  if(i%2){
    const k=R.int(1,6),u=a+k,v=b+k;
    return {q:`${wer} meint: „In einem rechtwinkligen Dreieck verlängere ich die ${z} und die ${n} um je ${S(k)} cm. Dann bleibt ihr Verhältnis gleich.“ Zeige mit zwei Dreiecken, dass das nicht stimmt. Gib an, wie man die Seiten richtig verändert.`,
      sol:[`Beispiel: ${z} ${S(a)} cm, ${n} ${S(b)} cm. Danach sind es ${S(u)} cm und ${S(v)} cm.`,'Vorher: '+S(fr(L(a),L(b))+gl(a/b)+N(a/b)),'Nachher: '+S(fr(L(u),L(v))+gl(u/v)+N(u/v)),'Die Verhältnisse sind verschieden. Die Aussage ist falsch.','Beide Seiten müssen mit derselben Zahl multipliziert werden. Nur dann bleibt der Winkel gleich.'],
      bild:zwei([a,b],[u,v],{hilfe:1}),giv:{}};
  }
  const [wort,k]=['verdopple',2];
  return {q:`${wer} meint: „In einem rechtwinkligen Dreieck ${wort} ich nur die Hypotenuse. Dann bleibt das Verhältnis ${z} zu Hypotenuse gleich.“ Zeige mit zwei Dreiecken, dass das nicht stimmt. Nenne die Bedingung, die fehlt.`,
    sol:[`Beispiel: Die ${z} ist beide Male ${S(a)} cm lang. Die Hypotenusen sind ${S(b)} cm und ${S(b*k)} cm lang.`,'Erstes Dreieck: '+S(fr(L(a),L(b))+'='+Z(a/b)),'Zweites Dreieck: '+S(fr(L(a),L(b*k))+gl(a/(b*k))+N(a/(b*k))),'Die Verhältnisse sind verschieden. Die Aussage ist falsch.',`Der Winkel muss gleich bleiben. Dann ändert sich auch die ${z} mit demselben Faktor.`],
    bild:zwei([a,b],[a,b*k],{hilfe:1}),giv:{}};
}
/* ---- A06 · Den ersten Fehler erklären ---- */
function a06(R,d,i){
  const e=d===2?R.shuffle(['A','B','C']):['A','C','B'],x=R.pick([e[0],e[2]]),gr=GRIECH[x],ro=rollen(e,x),wer=R.pick(NACHNAMEN),nr=(k,s)=>`(${k}) ${S(s)}`;
  const kopf='Erkläre den ersten Fehler und verbessere ihn.\n',fig=(w,s,g)=>({e,w:x===e[0]?w:90-w,dreh:0,spiegel:false,s,g});
  if(!d){
    const fn=R.pick(['sin','cos']),z=BRUCH[fn][0],c=R.pick([5,10,20,8,25]),a=R.int(Math.ceil(c/5),c-1),o=seite(e,ro[z]);if(!glatt(100*a/c)||a*1.05>c)return null;
    return {q:kopf+`Im Dreieck ${S('ABC')} liegt der rechte Winkel bei ${S('C')}. Es gilt ${S(o+'='+L(a))} und ${S('c='+L(c))}. ${wer} schreibt:\n${nr(1,f(fn)+gr+'='+fr(L(c),L(a)))}\n(2) Der ${NAME[fn]} ist größer als ${S(1)}. So ein Dreieck gibt es nicht.`,
      sol:['Schon Zeile (1) ist falsch. Zähler und Nenner sind vertauscht.',`${S('c')} ist die Hypotenuse und gehört in den Nenner.`,S(f(fn)+gr+'='+fr(o,'c')),S(f(fn)+gr+'='+fr(L(a),L(c))+'='+Z(a/c)),'Der Wert ist kleiner als '+S(1)+'. Das Dreieck gibt es also.'],
      bild:fig((fn==='sin'?Math.asin(a/c):Math.acos(a/c))/RAD,{[ro[z]]:[o+' = '+a+' cm','geg'],C:['c = '+c+' cm','geg']},{[x]:[UNI[gr],'ges']}),giv:{}};
  }
  if(d===1){
    const nenner=i%2===0,fn=R.pick(nenner?['sin','cos','tan']:['sin','cos']),glattes=R.f()<.5&&fn!=='tan',w=glattes?(fn==='sin'?30:60):winkelZahl(R,20,70),v=R.int(3,nenner?12:24);
    const [z,n]=BRUCH[fn].map(r=>seite(e,ro[r])),{erg,zeilen}=rechne({gr,w,fn,oben:!nenner,v,zaehler:z,nenner:n}),t=TRIG[fn](w),falsch=nenner?v*t:v/t,g=nenner?n:z,T=f(fn)+W(w);
    if(Math.abs(erg-falsch)<1||[erg,falsch].some(u=>!glatt(u)&&Math.abs(u*1000%10-5)<.05))return null;
    const gegR=nenner?BRUCH[fn][0]:BRUCH[fn][1],gesR=nenner?BRUCH[fn][1]:BRUCH[fn][0],gegN=nenner?z:n;
    return {q:kopf+`Im Dreieck ${S('ABC')} liegt der rechte Winkel bei ${S('C')}. Es gilt ${S(gegN+'='+L(v))} und ${S(gr+'='+W(w))}. ${wer} berechnet ${S(g)}:\n${nr(1,T+'='+(nenner?fr(L(v),g):fr(g,L(v))))}\n${nr(2,g+'='+(nenner?L(v)+'\\cdot '+T:fr(L(v),T)))}\n${nr(3,g+gl(falsch)+E(falsch))}`,
      sol:['Zeile (1) stimmt. Der erste Fehler steht in Zeile (2).',nenner?`${S(g)} steht im Nenner. Multipliziere zuerst mit ${S(g)} und teile dann.`:`${S(g)} wird durch ${S(L(v))} geteilt. Dagegen hilft Multiplizieren, nicht Teilen.`,...zeilen.slice(1),`Die Seite ${S(g)} ist ${S(N(erg))} cm lang.`],
      bild:fig(w,{[ro[gegR]]:[gegN+' = '+v+' cm','geg'],[ro[gesR]]:[g+' = ?','ges',g+' = '+klar(N(erg))+' cm']},{[x]:[UNI[gr]+' = '+w+'°','geg']}),giv:{erg}};
  }
  /* Experte: 0 Umkehrfunktion vergessen, 1 falsches Seitenverhältnis, 2 falsch umgestellt. Nach dem Fehler geht es folgerichtig weiter */
  const art=i%3,fn=R.pick(art===1?['sin','cos']:['sin','cos','tan']),[zr,nr_]=BRUCH[fn],z=seite(e,ro[zr]),n=seite(e,ro[nr_]),knapp=(...l)=>l.some(u=>!glatt(u)&&Math.abs(u*1000%10-5)<.05);
  const kopf2=(a,b)=>kopf+`Im Dreieck ${S('ABC')} liegt der rechte Winkel bei ${S(e[1])}. Es gilt ${a} und ${b}. ${wer} berechnet `,STIMMT='Die Zeilen (1) und (2) stimmen. Der erste Fehler steht in Zeile (3).';
  if(!art){
    const a=R.int(3,20),b=R.int(3,20),q=a/b,erg=Math.atan2(...(fn==='tan'?[a,b]:fn==='sin'?[a,Math.sqrt(b*b-a*a)]:[Math.sqrt(b*b-a*a),a]))/RAD;
    if(fn!=='tan'&&a>=b||a===b||!(erg>18&&erg<72)||knapp(q,erg))return null;
    return {q:kopf2(S(z+'='+L(a)),S(n+'='+L(b)))+`${S(gr)}:\n${nr(1,f(fn)+gr+'='+fr(L(a),L(b)))}\n${nr(2,f(fn)+gr+gl(q)+N(q))}\n${nr(3,gr+gl(q)+WE(q))}`,
      sol:[STIMMT,`${S(N(q))} ist der ${NAME[fn]}wert von ${S(gr)}, noch nicht der Winkel. Die Umkehrfunktion ${S('\\'+fn+'^{-1}')} fehlt.`,S(f(fn)+gr+'='+fr(L(a),L(b))+STR+'\\'+fn+'^{-1}'),S(gr+'=\\'+fn+'^{-1}\\left('+fr(a,b)+'\\right)'+gl(erg)+WE(erg)),`Der Winkel ${S(gr)} ist ${S(WE(erg))} groß.`],
      bild:fig(erg,{[ro[zr]]:[z+' = '+a+' cm','geg'],[ro[nr_]]:[n+' = '+b+' cm','geg']},{[x]:[UNI[gr]+' = ?','ges',UNI[gr]+' = '+klar(N(erg))+'°']}),giv:{erg}};
  }
  const w=winkelZahl(R,20,70),v=R.int(4,20),oben=art===1&&R.f()<.5,t=TRIG[fn](w),fn2=art===1?{sin:'cos',cos:'sin'}[fn]:fn,t2=TRIG[fn2](w),T=f(fn2)+W(w),[g,h,gR,hR]=oben?[z,n,zr,nr_]:[n,z,nr_,zr];
  const {erg,zeilen}=rechne({gr,w,fn,oben,v,zaehler:z,nenner:n}),falsch=art===1?(oben?v*t2:v/t2):v*t;
  if(Math.abs(erg-falsch)<1||erg<1||knapp(erg,falsch))return null;
  const rechnung=oben?[T+'='+fr(g,L(v)),g+'='+L(v)+'\\cdot '+T,g+gl(falsch)+E(falsch)]:[T+'='+fr(L(v),g),g+'\\cdot '+T+'='+L(v),g+'='+(art===1?fr(L(v),T):L(v)+'\\cdot '+T),g+gl(falsch)+E(falsch)];
  return {q:kopf2(S(h+'='+L(v)),S(gr+'='+W(w)))+`${S(g)}:\n${rechnung.map((r,j)=>nr(j+1,r)).join('\n')}`,
    sol:[...(art===1?[`Schon Zeile (1) ist falsch. Der ${NAME[fn2]} passt nicht zu diesen beiden Seiten.`,`${satzRolle(e,x,zr)}, ${satzRolle(e,x,nr_)}. Das ist der ${NAME[fn]}.`,...zeilen]:[STIMMT,`${S(g)} wird mit ${S(T)} multipliziert. Dagegen hilft Teilen, nicht noch einmal Multiplizieren.`,...zeilen.slice(2)]),`Die Seite ${S(g)} ist ${S(N(erg))} cm lang.`],
    bild:fig(w,{[ro[hR]]:[h+' = '+v+' cm','geg'],[ro[gR]]:[g+' = ?','ges',g+' = '+klar(N(erg))+' cm']},{[x]:[UNI[gr]+' = '+w+'°','geg']}),giv:{erg}};
}
/* ---- B01 bis B03 · Seiten berechnen ---- */
const laenge=(R,a,b)=>R.f()<.3?R.int(a,b-1)+.5:R.int(a,b),KOPF='Berechne die gesuchte Länge. Runde auf zwei Nachkommastellen.',KOPF0='Berechne die gesuchte Länge. Runde auf zwei Nachkommastellen, wenn es nötig ist.';
function b01(R,d,i){
  if(d===2)return seiteGesucht(R,...(e=>[e,R.pick([e[0],e[2]])])(drei(R,GDREI)),winkelZahl(R),i%2?'sin':'cos',true,laenge(R,8,60),KOPF,{genau:1,frei:1});
  const x=R.pick(['A','B']),e=['A','C','B'];
  return d?seiteGesucht(R,e,x,winkelZahl(R),i%3===2?'sin':'cos',true,laenge(R,6,40),KOPF):seiteGesucht(R,e,x,i%2?winkelZahl(R,15,75):30,'sin',true,i%2?R.int(5,30):2*R.int(2,20),KOPF0);
}
function b02(R,d,i){
  if(d===2)return seiteGesucht(R,...(e=>[e,R.pick([e[0],e[2]])])(drei(R,GDREI)),winkelZahl(R,15,75),i%2?'cos':'sin',false,laenge(R,5,40),KOPF,{genau:1,frei:1});
  const x=R.pick(['A','B']),e=['A','C','B'];
  return d?seiteGesucht(R,e,x,winkelZahl(R,15,75),i%3===2?'sin':'cos',false,laenge(R,4,30),KOPF):seiteGesucht(R,e,x,i%2?winkelZahl(R,15,75):30,'sin',false,R.int(2,20),KOPF0);
}
function b03(R,d,i){
  const x=R.pick(['A','B']),e=['A','C','B'];
  if(d<2)return d?seiteGesucht(R,e,x,winkelZahl(R,15,75),'tan',false,laenge(R,4,30),KOPF):seiteGesucht(R,e,x,i%2?winkelZahl(R,15,75):45,'tan',true,R.int(3,25),KOPF0);
  const w=winkelZahl(R,20,70),gr=GRIECH[x],v=laenge(R,5,30);
  return seiteGesucht(R,e,x,w,'tan',i%3===2,v,KOPF,{lage:{dreh:0,spiegel:false},
    text:(geg,ges)=>`Im Dreieck ${S('ABC')} liegt der rechte Winkel bei ${S('C')}. Es gilt ${S(geg.slice(1,-1)+'='+L(v))}. Der Außenwinkel bei ${S(x)} ist ${S(W(180-w))} groß. Gesucht ist die Länge von ${ges}.`,
    vor:[`Außenwinkel und Innenwinkel ergeben zusammen ${S(W(180))}.`,S(gr+'='+W(180)+'-'+W(180-w)+'='+W(w))],
    g:{[x]:['','ges',w+'°']},bild:{aussen:[x,180-w+'°']}});
}
/* ---- B04 · Winkel berechnen ---- */
function b04(R,d,i){
  const e=['A','C','B'],x=R.pick(['A','B']),ro=rollen(e,x),gr=GRIECH[x];
  const fn=d===2?'tan':d?['cos','cos','sin'][i%3]:['sin','cos','tan'][i%3],[z,n]=BRUCH[fn].map(r=>seite(e,ro[r]));
  let a,b,ea='cm',eb='cm',vor=[];
  if(!d){a=R.int(2,15);b=fn==='tan'?a:2*a}
  else if(d===1){b=R.int(5,30);a=R.int(2,b-1);if(2*a===b)return null}
  else{a=R.int(3,30);b=R.int(3,30);if(a===b)return null}
  const erg=Math.atan2(...(fn==='tan'?[a,b]:fn==='sin'?[a,Math.sqrt(b*b-a*a)]:[Math.sqrt(b*b-a*a),a]))/RAD;
  if(!genau(erg)&&Math.abs(erg*1000%10-5)<.05||erg<8||erg>82)return null;
  let ta=L(a),tb=L(b),ka=a+' cm',kb=b+' cm';
  if(d===2){                                                // eine Länge in mm oder m, gerechnet wird in cm bzw. m
    const [gross,klein,k]=R.pick([['cm','mm',10],['m','cm',100],['dm','cm',10]]),oben=R.f()<.5,t=(v,u)=>Z(v)+'\\,\\text{'+u+'}';
    const v=oben?a:b,name=oben?z:n;ea=eb=gross;vor=['Beide Längen müssen dieselbe Einheit haben.',S(name+'='+t(v*k,klein)+'='+t(v,gross))];
    ta=t(oben?a*k:a,oben?klein:gross);tb=t(oben?b:b*k,oben?gross:klein);ka=(oben?a*k+' '+klein:a+' '+gross);kb=(oben?b+' '+gross:b*k+' '+klein);
  }
  const ua=Z(a)+'\\,\\text{'+ea+'}',ub=Z(b)+'\\,\\text{'+eb+'}';
  return {q:(d?'Berechne den gesuchten Winkel. Runde auf zwei Nachkommastellen.':'Berechne den gesuchten Winkel.')+`\nIm Dreieck ${S('ABC')} liegt der rechte Winkel bei ${S('C')}. Es gilt ${S(z+'='+ta)} und ${S(n+'='+tb)}. Gesucht ist ${S(gr)}.`,
    sol:[...vor,satzRolle(e,x,BRUCH[fn][0])+', '+satzRolle(e,x,BRUCH[fn][1])+'.',S(f(fn)+gr+'='+fr(z,n)),S(f(fn)+gr+'='+fr(ua,ub)+STR+'\\'+fn+'^{-1}'),S(gr+'=\\'+fn+'^{-1}\\left('+fr(a,b)+'\\right)'+gl(erg)+WE(erg)),`Der Winkel ${S(gr)} ist ${S(WE(erg))} groß.`],
    bild:{e,w:x==='A'?erg:90-erg,...lage(R),s:{[ro[BRUCH[fn][0]]]:[z+' = '+ka,'geg'],[ro[BRUCH[fn][1]]]:[n+' = '+kb,'geg']},g:{[x]:[UNI[gr]+' = ?','ges',UNI[gr]+' = '+klar(N(erg))+'°']}},giv:{ges:gr,erg}};
}
/* ---- B06 · Mit einer Höhe zerlegen. bild.hoehe statt e[1]: Dreieck ABC ohne rechten Winkel ---- */
function b06(R,d,i){
  const nah=v=>!glatt(v)&&Math.abs(v*1000%10-5)<.05;
  if(!d){
    const kurz=i%2,s=R.int(4,20),w=kurz?winkelZahl(R,25,70):30,h=s*TRIG.sin(w),ad=s*TRIG.cos(w);if(nah(h)||nah(2*ad))return null;
    const q=`Im Dreieck ${S('ABC')} sind ${S('AC')} und ${S('BC')} gleich lang, nämlich ${S(s)} cm. Der Winkel ${S('\\alpha')} ist ${S(W(w))} groß. Zeichne die Höhe auf ${S('AB')} ein. Sie endet im Punkt ${S('D')}. Berechne ${kurz?`die Länge von ${S('AB')}`:`ihre Länge ${S('CD')}`}. Runde auf zwei Nachkommastellen, wenn es nötig ist.`;
    const F=kurz?'\\cos ':'\\sin ',T=F+W(w),wo=`Das Dreieck ${S('ADC')} hat bei ${S('D')} einen rechten Winkel. ${S('AC')} ist die Hypotenuse.`;
    return {q,sol:kurz?['Das Dreieck ist gleichschenklig. Die Höhe halbiert die Seite '+S('AB')+'.',wo,S(F+'\\alpha='+fr('AD','AC')),S(T+'='+fr('AD',L(s))+STR+'\\cdot '+L(s)),S('AD='+L(s)+'\\cdot '+T),S('AB=2\\cdot AD'),S('AB=2\\cdot '+L(s)+'\\cdot '+T+gl(2*ad)+E(2*ad)),`Die Seite ${S('AB')} ist ${S(N(2*ad))} cm lang.`]
        :[wo,S(F+'\\alpha='+fr('CD','AC')),S(T+'='+fr('CD',L(s))+STR+'\\cdot '+L(s)),S('CD='+L(s)+'\\cdot '+T+gl(h)+E(h)),`Die Höhe ${S('CD')} ist ${S(N(h))} cm lang.`],
      bild:{abc:[w,w],hoehe:kurz?'':'h',s:{B:[s+' cm','geg'],A:[s+' cm','geg'],...(kurz?{C:['?','ges',klar(N(2*ad))+' cm']}:{})},h:kurz?null:['?','ges',klar(N(h))+' cm'],g:{A:['α = '+w+'°','geg']}},giv:{ges:kurz?'AB':'CD',erg:kurz?2*ad:h}};
  }
  const aussen=d===2,h=R.int(2,20),b=aussen?R.pick([25,30,35]):R.pick([30,35,40,50,55,60,65]),a=aussen?180-R.pick([55,60,65,70,75]):R.pick([45,45,30,40,50,60,70]),ai=aussen?180-a:a;
  const p=h/TRIG.tan(ai),q=h/TRIG.tan(b),erg=aussen?q-p:p+q;if(a===b||[p,q,erg].some(nah)||rund(aussen?rund(q)-rund(p):rund(p)+rund(q))!==rund(erg)||erg<1||a+b>147)return null;
  const teil=(n,w,v)=>[S('\\tan '+(n==='BD'?'\\beta':aussen?W(w):'\\alpha')+'='+fr('CD',n)),S('\\tan '+W(w)+'='+fr(L(h),n)+STR+'\\cdot '+n),S(n+'\\cdot \\tan '+W(w)+'='+L(h)+TEIL+'\\tan '+W(w)),S(n+'='+fr(L(h),'\\tan '+W(w))+gl(v)+E(v))];
  const [n1,n2]=aussen?['BD','AD']:['AD','BD'],[v1,v2]=aussen?[q,p]:[p,q],op=aussen?'-':'+';
  return {q:`Im Dreieck ${S('ABC')} gilt ${S('\\alpha='+W(a))} und ${S('\\beta='+W(b))}. Die Höhe von ${S('C')} auf die ${aussen?'Gerade':'Seite'} ${S('AB')} ist ${S(h)} cm lang. Sie ${aussen?'trifft die Gerade':'trifft die Seite'} im Punkt ${S('D')}.${aussen?' Zeichne die Höhe ein.':''} Berechne die Länge von ${S('AB')}. Runde auf zwei Nachkommastellen.`,
    sol:[...(aussen?[`${S('\\alpha')} ist größer als ${S(W(90))}. Deshalb liegt ${S('D')} außerhalb der Seite ${S('AB')}, neben ${S('A')}.`,`Im Dreieck ${S('ADC')} ist der Winkel bei ${S('A')} der Nebenwinkel von ${S('\\alpha')}:`,S(W(180)+'-'+W(a)+'='+W(ai))]:[`Die Höhe teilt das Dreieck in zwei rechtwinklige Dreiecke.`]),
      `Dreieck ${S('ADC')}:`,...teil('AD',ai,p),`Dreieck ${S('BDC')}:`,...teil('BD',b,q),S('AB='+n1+op+n2),S('AB'+gl(erg)+E(v1)+op+E(v2)+'='+E(erg)),`Die Seite ${S('AB')} ist ${S(N(erg))} cm lang.`],
    bild:{abc:[a,b],hoehe:aussen?'':'h',h:[h+' cm','geg'],s:{C:['?','ges',klar(N(erg))+' cm']},g:{A:[(aussen?'':'α = ')+a+'°','geg'],B:[(aussen?'':'β = ')+b+'°','geg']},teile:[klar(N(p))+' cm',klar(N(q))+' cm']},giv:{ges:'AB',erg}};
}
/* ==== Beliebige Dreiecke ABC. x, y, z sind die Ecken in zufälliger Reihenfolge, s(x) die Seite gegenüber, g(x) der Winkel ==== */
const s=x=>x.toLowerCase(),g=x=>GRIECH[x],SIN=w=>'\\sin '+W(w),SW=TRIG.sin,nahe=v=>!genau(v)&&Math.abs(v*1000%10-5)<.05;
const umschalten=i=>(i+Math.floor(i/6))%2;                                       // wechselt von a) zu b), beginnt aber nicht immer gleich
const nebenSatz=(x,w)=>[`Der Winkel und sein Nebenwinkel ergeben zusammen ${S(W(180))}.`,S(g(x)+'='+W(180)+'-'+W(180-w)+'='+W(w))];
const kg=(x,w)=>UNI[g(x)]+' = '+w+'°',ks=(x,v)=>s(x)+' = '+klar(Z(v))+' cm';
/* Form der Skizze, wenn nach der Winkelart gefragt ist: Die Reihenfolge der Winkel stimmt, der größte ist aber immer 80° */
const neutral=w=>{const m=w.indexOf(Math.max(...w)),rest=180-w[m],k=v=>Math.max(30,Math.min(70,100*v/rest));return w.map((v,i)=>i===m?80:k(v))};
const bildC=(e,w,o)=>{if(!o.aussen){const m=e.find(x=>w[x]>90);if(m)e=[...e.filter(x=>x!==m),m]}      // Der stumpfe Winkel kommt nach oben, dort hat sein Text Platz
  const {neutral:n,...mehr}=o,wahr=e.map(x=>w[x]);return {allg:e,w:wahr,...(n?{vor:neutral(wahr)}:{}),...mehr}};
/* ---- C01 · Seite und Gegenwinkel zuordnen ---- */
function c01(R,d,i){
  const e=['A','B','C'],[x,y]=R.shuffle(e).slice(0,2).sort();
  if(!d){
    const zaehler=umschalten(i),tausch=R.f()<.5,[p,q]=tausch?[y,x]:[x,y],lueck=zaehler?fr('?','\\sin '+g(q)):fr(s(q),'?'),voll=fr(s(p),'\\sin '+g(p));
    return {q:`Ergänze den Sinussatz.\nIm Dreieck ${S('ABC')} gilt: ${S(voll+'='+lueck)}. Was gehört an die Stelle des Fragezeichens?`,
      sol:[...[p,q].map(u=>`${S(s(u))} liegt gegenüber von ${S(g(u))}.`),S(voll+'='+fr(s(q),'\\sin '+g(q)))],
      bild:bildC(e,{A:56,B:50,C:74},{s:{[p]:[s(p),'geg'],[q]:zaehler?['?','ges',s(q)]:[s(q),'geg']},g:{[p]:[UNI[g(p)],'geg'],[q]:zaehler?[UNI[g(q)],'geg']:['?','ges',UNI[g(q)]]}}),giv:{}};
  }
  if(d===1){
    const n=R.pick(['PQR','DEF','KLM','RST','UVW','XYZ']),[p,q,o]=R.shuffle([...n]),[u,v]=R.pick([['u','v'],['m','n'],['s','t'],['x','y'],['f','g']].filter(l=>!l.some(b=>n.includes(b.toUpperCase())))),[h,k]=R.pick([['\\varphi','\\psi'],['\\delta','\\varepsilon'],['\\sigma','\\tau']]);
    const lang=[p,q].sort().join(''),kurz=[p,o].sort().join('');      // u gegenüber o (Winkel fehlt), v gegenüber q
    const U={'\\psi':'ψ',...UNI},rest=W(180)+'-'+h+'-'+k;
    return {q:`Stelle den Sinussatz auf.\nIm Dreieck ${S(n)} ist ${S(lang+'='+u)} und ${S(kurz+'='+v)}. Der Winkel bei ${S(p)} heißt ${S(h)}, der Winkel bei ${S(q)} heißt ${S(k)}. In der Gleichung sollen nur ${S(u)}, ${S(v)}, ${S(h)} und ${S(k)} vorkommen.`,
      sol:[`${S(v)} liegt gegenüber von ${S(q)}, also gegenüber von ${S(k)}.`,`${S(u)} liegt gegenüber von ${S(o)}. Dort ist der Winkel ${S(rest)} groß.`,S(fr(u,'\\sin('+rest+')')+'='+fr(v,'\\sin '+k))],
      bild:{allg:[p,q,o],w:[56,50,74],s:{[o]:[u,'geg'],[q]:[v,'geg']},g:{[p]:[U[h],'geg'],[q]:[U[k],'geg'],[o]:['?','ges','']}},giv:{}};
  }
  const [p,q]=R.f()<.5?[x,y]:[y,x],o=e.find(u=>u!==p&&u!==q),n=R.pick(['\\delta','\\varphi','\\varepsilon']);
  return {q:`Stelle den Sinussatz mit dem Nebenwinkel auf und begründe.\nIm Dreieck ${S('ABC')} ist ${S(n)} der Nebenwinkel von ${S(g(p))}. In der Gleichung sollen nur ${S(s(q))}, ${S(s(p))}, ${S(g(q))} und ${S(n)} vorkommen.`,
    sol:[`Winkel und Nebenwinkel ergeben zusammen ${S(W(180))}.`,S(g(p)+'='+W(180)+'-'+n),`Zu beiden Winkeln bei ${S(p)} gehören dieselbe Höhe und dieselbe Seite. Deshalb ist ihr Sinus gleich.`,S('\\sin '+g(p)+'=\\sin('+W(180)+'-'+n+')=\\sin '+n),S(fr(s(q),'\\sin '+g(q))+'='+fr(s(p),'\\sin '+n))],
    bild:{allg:[o,p,q],w:[56,50,74],s:{[p]:[s(p),'geg'],[q]:[s(q),'geg']},g:{[q]:[UNI[g(q)],'geg']},aussen:[p,UNI[n]]},giv:{}};
}
/* ---- C02 · Seite mit dem Sinussatz ---- */
function c02(R,d,i){
  const e=['A','B','C'],[x,y,z]=R.shuffle(e),v=d?laenge(R,4,30):R.int(3,20);     // x: gegebenes Paar, y: gesuchte Seite
  let a,b;
  if(!d){a=umschalten(i)?winkelZahl(R,25,85):30;b=winkelZahl(R,25,85);if(a+b>150)return null}
  else if(d===1){a=winkelZahl(R,25,95);b=winkelZahl(R,25,95);if(a+b>150)return null}
  else{a=R.int(65,130);b=winkelZahl(R,20,60);if(a===90||a+b>158)return null}
  const w={[x]:a,[y]:b,[z]:180-a-b},erg=v*SW(b)/SW(a);if(w[y]===90||w[z]===90||nahe(erg)||erg<1||a===b)return null;
  const geg={[x]:1,[d===1?z:y]:1},angabe=d===2?`${S(s(x)+'='+L(v))} und ${S(g(y)+'='+W(b))}. Der Nebenwinkel von ${S(g(x))} ist ${S(W(180-a))} groß`:`${S(s(x)+'='+L(v))}, ${Object.keys(geg).sort().map(u=>S(g(u)+'='+W(w[u]))).join(' und ')}`;
  return {q:`Berechne die gesuchte Länge. Runde auf zwei Nachkommastellen.\nIm Dreieck ${S('ABC')} gilt ${angabe}. Gesucht ist die Länge von ${S(s(y))}.`,
    sol:[...(d===2?nebenSatz(x,a):[]),...(d===1?[`Gegenüber von ${S(s(y))} liegt ${S(g(y))}. Alle drei Winkel zusammen sind ${S(W(180))}:`,S(g(y)+'='+W(180)+'-'+W(a)+'-'+W(w[z])+'='+W(b))]:[]),
      S(fr(s(y),'\\sin '+g(y))+'='+fr(s(x),'\\sin '+g(x))),S(fr(s(y),SIN(b))+'='+fr(L(v),SIN(a))+STR+'\\cdot '+SIN(b)),S(s(y)+'='+fr(L(v)+'\\cdot '+SIN(b),SIN(a))+gl(erg)+E(erg)),`Die Seite ${S(s(y))} ist ${S(N(erg))} cm lang.`],
    bild:bildC(d===2?[z,x,y]:e,w,{s:{[x]:[ks(x,v),'geg'],[y]:[s(y)+' = ?','ges',s(y)+' = '+klar(N(erg))+' cm']},
      g:{...(d===2?{[y]:[kg(y,b),'geg']}:{[x]:[kg(x,a),'geg'],...(d?{[z]:[kg(z,w[z]),'geg'],[y]:['','ges',kg(y,b)]}:{[y]:[kg(y,b),'geg']})})},...(d===2?{aussen:[x,180-a+'°']}:{})}),giv:{ges:s(y),erg}};
}
/* Vom Sinussatz bis zum Sinuswert. x: gegebenes Paar (Seite a, Winkel w), y: gesuchter Winkel mit Seite b */
const sinusZeilen=(x,y,a,b,w)=>[S(fr('\\sin '+g(y),s(y))+'='+fr('\\sin '+g(x),s(x))),S(fr('\\sin '+g(y),L(b))+'='+fr(SIN(w),L(a))+STR+'\\cdot '+L(b))];
const sinusBruch=(a,b,w)=>fr(L(b)+'\\cdot '+SIN(w),L(a));
/* Winkel, der mit dem gerundeten b1 weitergerechnet ist: 161,20° und nicht 161,2° */
const WR=(v,b1)=>(genau(b1)?Z(v):N2(v))+'^{\\circ}';
/* Beide Winkel mit diesem Sinuswert */
const kandidaten=(y,a,b,w,b1)=>[S('\\sin '+g(y)+'='+sinusBruch(a,b,w)+STR+'\\sin^{-1}'),S(g(y)+'_1=\\sin^{-1}\\left('+fr(Z(b)+'\\cdot '+SIN(w),Z(a))+'\\right)'+gl(b1)+WE(b1)),S(g(y)+'_2'+gl(b1)+W(180)+'-'+WE(b1)+'='+WR(180-rund(b1),b1))];
const summe=(w,b1,zwei)=>{const v=zwei?180-rund(b1):rund(b1);return S(W(w)+'+'+WR(v,b1)+'='+WR(w+v,b1))};
const NURSPITZ='Beide Winkel haben denselben Sinuswert. Der Taschenrechner zeigt davon immer nur einen an, den spitzen.';
/* ---- C03 · Winkel mit dem Sinussatz (immer eindeutig) ---- */
function c03(R,d,i){
  const e=['A','B','C'],[x,y,z]=R.shuffle(e);let a=laenge(R,4,30),b=laenge(R,3,30),w;
  if(!d){w=umschalten(i)?winkelZahl(R,25,80):30;if(b>=a)return null}
  else if(d===1){w=R.int(95,140);if(b>=a)return null}
  else{w=winkelZahl(R,20,60);if(b<=a)return null}
  const q=b*SW(w)/a;if(q>.97||q<.2)return null;
  const b1=Math.asin(q)/RAD,erg=d===2?180-b1:b1,rest=180-w-erg;if(nahe(b1)||rest<18||b1<18||d<2&&b1>85||d===2&&b1<54)return null;
  const [u,v]=[x,y].sort(),len={[x]:a,[y]:b};
  return {q:`Berechne den gesuchten Winkel. ${d===1?'Begründe, warum nur ein Winkel passt.':'Prüfe, ob er passt.'} Runde auf zwei Nachkommastellen.\nIm Dreieck ${S('ABC')} gilt ${S(s(u)+'='+L(len[u]))}, ${S(s(v)+'='+L(len[v]))} und ${S(g(x)+'='+W(w))}. ${d===2?`Der Winkel ${S(g(y))} ist stumpf. `:''}Gesucht ist ${S(g(y))}.`,
    sol:[...sinusZeilen(x,y,a,b,w),...kandidaten(y,a,b,w,b1),...(d===2?[NURSPITZ,`${S(g(y))} ist stumpf, also gilt der zweite Wert.`]:[`Passt ${S(g(y)+'_2')} zu ${S(g(x))}?`,summe(w,b1,1),...(d?[`Begründung: Alle drei Winkel im Dreieck ergeben zusammen ${S(W(180))}. Diese zwei sind zusammen schon größer. Also passt nur ${S(g(y)+'_1')}.`,
      `Du kannst es auch an den Seiten sehen: ${S(s(y))} ist kürzer als ${S(s(x))}, also muss ${S(g(y))} kleiner als ${S(g(x))} sein. Das gilt nur für ${S(g(y)+'_1')}.`]:[`Das ist mehr als ${S(W(180))}. Also gilt nur der erste Wert.`])]),`Der Winkel ${S(g(y))} ist ${S(WE(erg))} groß.`],
    bild:bildC([x,y,z],{[x]:w,[y]:erg,[z]:rest},{s:{[x]:[ks(x,a),'geg'],[y]:[ks(y,b),'geg']},g:{[x]:[kg(x,w),'geg'],[y]:[UNI[g(y)]+' = ?','ges',UNI[g(y)]+' = '+klar(N(erg))+'°']}}),giv:{ges:g(y),erg}};
}
/* ---- C04 · Kein, ein oder zwei Dreiecke? Auf dem Bild fehlt die Ecke y, damit es die Anzahl nicht verrät.
   Zusatz: Die Lösung erklärt, warum es zwei Winkel sein können und wann der zweite nicht passt (Paul, 26.12.2026) ---- */
const ANZ=['kein','genau ein','zwei'];
function c04(R,d,i){
  const e=['A','B','C'],[x,y,z]=R.shuffle(e),k=umschalten(i);
  const zeig=(a,b,w,n,b1,mit)=>n===0?[{allg:[x,y,z],w:[w,50,130-w],offen:{lang:a/b,lot:1},s:{[x]:[mit?ks(x,a):s(x),''],[y]:[mit?ks(y,b):s(y),'']},g:{[x]:[mit?kg(x,w):w+'°','']}}]
    :[b1].map(u=>({allg:[x,y,z],w:[w,u,180-w-u],zweite:n===2,b,s:{[x]:[mit?ks(x,a):s(x),''],[y]:[mit?ks(y,b):s(y),'']},g:{[x]:[mit?kg(x,w):w+'°',''],...(n<2?{[y]:[klar(N(u))+'°','ges']}:{})}}));
  if(d===2){                                                  // Grenzfälle bei 30°, ohne Taschenrechner
    const b=R.pick([6,8,10,12,14,16,18,20,24,30]),h=b/2,klein=R.pick([1,2,3,4,5,6].filter(a=>a<h&&genau(h/a)));
    const wahl=(k?[[h,b]]:[[h,klein],[klein,b]].filter(p=>p.every(Boolean)));if(!wahl.length)return null;
    const [a1,a2]=R.shuffle(R.pick(wahl)),anz=a=>a<h?0:1;
    const fall=a=>{const q=h/a,B=S('\\sin '+g(y)+'='+fr(L(b)+'\\cdot '+SIN(30),L(a))+'='+Z(q));
      return [`Fall ${S(s(x)+'='+L(a))}:`,B,...(a<h?[`Ein Sinuswert ist nie größer als ${S(1)}. Die Seite ${S(s(x))} ist zu kurz. Es gibt kein Dreieck.`]:a===h?[`${S(W(90))} und ${S(W(180)+'-'+W(90))} sind derselbe Winkel. Hier gibt es also keinen zweiten.`,`Nur ${S(g(y)+'='+W(90))} hat diesen Sinuswert. Es gibt genau ein Dreieck.`]
        :[`Diesen Sinuswert haben ${S(g(y)+'_1='+W(30))} und ${S(g(y)+'_2='+W(180)+'-'+W(30)+'='+W(150))}.`,`Passt ${S(g(y)+'_2')} zu ${S(g(x)+'='+W(30))}?`,S(W(30)+'+'+W(150)+'='+W(180)),`Für den dritten Winkel bliebe nichts übrig. Es gibt genau ein Dreieck mit ${S(g(y)+'='+W(30))}.`])]};
    return {q:`Untersuche beide Fälle ohne Taschenrechner. Es gilt ${S(SIN(30)+'=0{,}5')}.\nIm Dreieck ${S('ABC')} sind ${S(g(x)+'='+W(30))} und ${S(s(y)+'='+L(b))} gegeben. Vergleiche die Fälle ${S(s(x)+'='+L(a1))} und ${S(s(x)+'='+L(a2))}. Bestimme jeweils alle möglichen Winkel ${S(g(y))} und begründe, wie viele Dreiecke es gibt.`,
      sol:[S('\\sin '+g(y)+'='+fr(s(y)+'\\cdot \\sin '+g(x),s(x))),...fall(a1),...fall(a2)],
      bild:{allg:[x,y,z],w:[30,50,100],vor:[36,52,92],offen:{lang:.42},s:{[x]:[s(x)+' = ?','ges'],[y]:[ks(y,b),'geg']},g:{[x]:[kg(x,30),'geg']},faelle:[a1,a2].flatMap(a=>zeig(a,b,30,anz(a),a===h?90:30,0))},giv:{anz:[a1,a2].map(anz)}};
  }
  const n=d?(k?2:R.int(0,1)):k,w=!d&&R.f()<.4?30:winkelZahl(R,22,65),a=R.int(3,20),b=R.int(4,24),q=b*SW(w)/a,b1=q<1?Math.asin(q)/RAD:0;
  if(n===0?q<1.08||q>2.4||nahe(q):q>.97||q<.25||nahe(b1)||(n===1?b>=a:b<=a||180-b1-w>167||180-w-(180-b1)<11))return null;
  const [u,v]=[x,y].sort(),len={[x]:a,[y]:b};
  return {q:`${d?`Bestimme alle möglichen Winkel ${S(g(y))}. Wie viele verschiedene Dreiecke gibt es? Begründe. Runde auf zwei Nachkommastellen.`:'Untersuche mit dem Sinussatz, wie viele verschiedene Dreiecke es gibt. Begründe.'}\nIm Dreieck ${S('ABC')} sollen ${S(s(u)+'='+L(len[u]))}, ${S(s(v)+'='+L(len[v]))} und ${S(g(x)+'='+W(w))} gelten.`,
    sol:[...sinusZeilen(x,y,a,b,w),...(n?(k=>[...k.slice(0,2),'Der Taschenrechner zeigt nur den spitzen Winkel. Ein zweiter Winkel hat denselben Sinuswert, denn:',S('\\sin '+g(y)+'=\\sin('+W(180)+'-'+g(y)+')'),k[2],`Passt jeder der beiden zu ${S(g(x)+'='+W(w))}? Alle drei Winkel im Dreieck ergeben zusammen ${S(W(180))}.`,summe(w,b1),summe(w,b1,1),
        ...(n===2?[`Beide Summen sind kleiner als ${S(W(180))}. Es bleibt jedes Mal etwas für den dritten Winkel übrig.`,'Beide Winkel sind möglich. Zu jedem gehört ein eigenes Dreieck.']:[`Die zweite Summe ist schon größer als ${S(W(180))}. ${S(g(y)+'_2')} passt also in kein Dreieck. Nur ${S(g(y)+'_1')} bleibt übrig.`])])(kandidaten(y,a,b,w,b1))
      :[S('\\sin '+g(y)+'='+sinusBruch(a,b,w)+gl(q)+N(q)),`Ein Sinuswert ist nie größer als ${S(1)}. Es gibt also keinen passenden Winkel ${S(g(y))}.`,`Die Seite ${S(s(x))} ist zu kurz. Sie reicht nicht bis zur Seite ${S(s(z))}.`]),`Es gibt ${ANZ[n]} Dreieck${n===2?'e':''}.`],
    bild:{allg:[x,y,z],w:[w,50,130-w],vor:[w<44?w+5:w-5,52,w<44?123-w:133-w],offen:{lang:.42},s:{[x]:[ks(x,a),'geg'],[y]:[ks(y,b),'geg']},g:{[x]:[kg(x,w),'geg']},faelle:zeig(a,b,w,n,b1,1)},giv:{anz:[n]}};
}
/* ==== Kosinussatz. In den Rechnungen stehen die Längen ohne Einheit, das sagt CMSATZ ==== */
const CMSATZ='Alle Längen stehen in cm.',WURZ=STR+'\\sqrt{\\ }';
const rest2=x=>['A','B','C'].filter(u=>u!==x);
const kosSatz=x=>{const [p,q]=rest2(x).map(s);return s(x)+'^2='+p+'^2+'+q+'^2-2\\cdot '+p+'\\cdot '+q+'\\cdot \\cos '+g(x)};
const kosEin=(x,l,o,w)=>{const [p,q]=rest2(x).map(u=>Z(l[u]));return o+'='+p+'^2+'+q+'^2-2\\cdot '+p+'\\cdot '+q+'\\cdot \\cos '+w};
const kos=(p,q,w)=>Math.sqrt(p*p+q*q-2*p*q*TRIG.cos(w)),kosW=(o,p,q)=>Math.acos((p*p+q*q-o*o)/(2*p*q))/RAD;
/* Rechenweg zur Seite x mit dem Winkel w. Weiterrechnen mit dem gerundeten Quadrat muss dasselbe ergeben */
const seiteWeg=(x,l,w)=>{const [p,q]=rest2(x).map(u=>l[u]),v=kos(p,q,w),k=v*v;return {v,ok:!nahe(v)&&!nahe(k)&&rund(Math.sqrt(rund(k)))===rund(v),z:[S(kosSatz(x)),S(kosEin(x,l,s(x)+'^2',W(w))),S(s(x)+'^2'+gl(k)+N(k)+WURZ),S(s(x)+gl(v)+E(v))]}};
/* Rechenweg zum Winkel x aus drei Seiten */
const winkelWeg=(x,l)=>{const [p,q]=rest2(x).map(u=>l[u]),o=l[x],P=p*p+q*q,Q=2*p*q,c=(o*o-P)/-Q,w=kosW(o,p,q),C='\\cos '+g(x);
  return {w:genau(w)?rund(w):w,ok:!nahe(w)&&o*o!==P,z:[S(kosSatz(x)),S(kosEin(x,l,Z(o)+'^2',g(x))),S(Z(o*o)+'='+Z(P)+'-'+Z(Q)+'\\cdot '+C+STR+'-'+Z(P)),S(Z(o*o-P)+'=-'+Z(Q)+'\\cdot '+C+TEIL+'(-'+Z(Q)+')'),S((genau(c)?Z(c):fr(Z(o*o-P),'-'+Z(Q)))+'='+C+STR+'\\cos^{-1}'),S(g(x)+gl(w)+WE(w))]}};
const gleichung=(x,v)=>S(s(x)+'='+L(v)),liste=a=>a.length<2?a[0]:a.slice(0,-1).join(', ')+' und '+a.at(-1);
const drSeiten=l=>liste(['A','B','C'].map(x=>gleichung(x,l[x])));
const moeglich=l=>l.A+l.B>l.C&&l.A+l.C>l.B&&l.B+l.C>l.A;
const alleW=l=>Object.fromEntries(['A','B','C'].map(x=>{const [p,q]=rest2(x);return [x,kosW(l[x],l[p],l[q])]}));
const zufall=(R,a,b)=>({A:R.int(a,b),B:R.int(a,b),C:R.int(a,b)});
/* [zwei Seiten, dritte Seite] ganzzahlig, wenn 60° dazwischenliegen bzw. 120° */
const T60=[[3,8,7],[5,8,7],[7,15,13],[8,15,13],[5,21,19],[16,21,19],[9,24,21],[15,24,21],[6,16,14],[10,16,14]],T120=[[3,5,7],[7,8,13],[5,16,19],[6,10,14],[9,15,21]];
const tausch=(R,[p,q,o],x)=>{const [u,v]=R.shuffle(rest2(x));return {[x]:o,[u]:p,[v]:q}};
/* ---- D01 · Seite mit dem Kosinussatz ---- */
function d01(R,d,i){
  const x=R.pick(['A','B','C']),[p,q]=rest2(x);
  const l=d?{[p]:R.int(4,20),[q]:R.int(4,20)}:tausch(R,R.pick(T60),x),w=d===1?R.int(95,150):d?R.int(35,140):60;if(d&&(Math.abs(w-90)<4||w===60||w===120||l[p]===l[q]))return null;
  const {v,ok,z}=seiteWeg(x,l,w);if(!ok)return null;
  const ganz={...l,[x]:v},W3=alleW(ganz);if(Math.min(...Object.values(W3))<20)return null;
  const winkel=d===2?` und ${gleichung(q,l[q])}. Der Nebenwinkel von ${S(g(x))} ist ${S(W(180-w))} groß`:`, ${gleichung(q,l[q])} und ${S(g(x)+'='+W(w))}`;
  return {q:`Berechne die gesuchte Länge. ${d?'Runde auf zwei Nachkommastellen.':`Benutze ${S('\\cos '+W(60)+'=0{,}5')}.`}\nIm Dreieck ${S('ABC')} gilt ${gleichung(p,l[p])}${winkel}. Gesucht ist die Länge von ${S(s(x))}.`,
    sol:[...(d===2?nebenSatz(x,w):[]),z[0],CMSATZ,z[1],...(d?[]:[S(s(x)+'^2='+l[p]**2+'+'+l[q]**2+'-'+2*l[p]*l[q]+'\\cdot 0{,}5'),S(s(x)+'^2='+l[p]**2+'+'+l[q]**2+'-'+l[p]*l[q])]),...z.slice(2),`Die Seite ${S(s(x))} ist ${S(N(v))} cm lang.`],
    bild:bildC(d===2?[p,x,q]:[p,q,x],W3,{s:{[p]:[ks(p,l[p]),'geg'],[q]:[ks(q,l[q]),'geg'],[x]:[s(x)+' = ?','ges',s(x)+' = '+klar(N(v))+' cm']},...(d===2?{g:{},aussen:[x,180-w+'°']}:{g:{[x]:[kg(x,w),'geg']}})}),giv:{ges:s(x),erg:v}};
}
/* ---- D02 · Winkel aus drei Seiten ---- */
function d02(R,d,i){
  let x=R.pick(['A','B','C']),l;
  if(!d)l=tausch(R,umschalten(i)?R.pick(T60):R.pick(T120),x);
  else{l=zufall(R,4,20);if(!moeglich(l)||new Set(Object.values(l)).size<3)return null}
  const W3=alleW(l),gross=['A','B','C'].reduce((u,v)=>l[u]>l[v]?u:v);
  if(d===2)x=gross;else if(d===1&&(umschalten(i)?x!==gross||W3[x]<93:W3[x]>87))return null;
  if(Math.min(...Object.values(W3))<18||d&&Math.abs(W3[gross]-90)<3)return null;
  const {w,ok,z}=winkelWeg(x,l);if(!ok)return null;
  const mm=d===2?R.pick(['A','B','C']):0,ang=d===2?liste(['A','B','C'].map(u=>u===mm?S(s(u)+'='+l[u]*10+'\\,\\text{mm}'):gleichung(u,l[u]))):drSeiten(l);
  const seiten=Object.fromEntries(['A','B','C'].map(u=>[u,[u===mm?s(u)+' = '+l[u]*10+' mm':ks(u,l[u]),'geg']]));
  return {q:(d===2?`Berechne den größten Winkel. Runde auf zwei Nachkommastellen.\nIm Dreieck ${S('ABC')} gilt ${ang}.`
      :`Berechne den gesuchten Winkel. ${d?'Gib auch an, ob er spitz oder stumpf ist. Runde auf zwei Nachkommastellen.':`Es gilt ${S('\\cos '+W(60)+'=0{,}5')} und ${S('\\cos '+W(120)+'=-0{,}5')}.`}\nIm Dreieck ${S('ABC')} gilt ${ang}. Gesucht ist ${S(g(x))}.`),
    sol:[...(d===2?[S(s(mm)+'='+l[mm]*10+'\\,\\text{mm}='+L(l[mm])),`${S(s(x))} ist die längste Seite. Also ist ${S(g(x))} der größte Winkel.`]:[]),z[0],CMSATZ,...z.slice(1),...(d===1?[`Er ist ${w>90?'größer':'kleiner'} als ${S(W(90))}, also ${w>90?'stumpf':'spitz'}.`]:[]),`Der Winkel ${S(g(x))} ist ${S(WE(w))} groß.`],
    bild:bildC([...rest2(x),x],W3,{...(d===1?{neutral:1}:{}),s:seiten,g:{[x]:d===2?['','ges',UNI[g(x)]+' = '+klar(N(w))+'°']:[UNI[g(x)]+' = ?','ges',UNI[g(x)]+' = '+klar(N(w))+'°']}}),giv:d===2?{}:{ges:g(x),erg:w}};
}
/* ---- D03 · Winkelart mit dem Quadratvergleich, über den Satz des Pythagoras statt über den Kosinussatz (Zusatz, Paul 26.12.2026) ---- */
const QUADRAT=[[3,4,5],[6,8,10],[9,12,15],[12,16,20],[8,15,17],[15,20,25],[20,21,29]];
function d03(R,d,i){
  const k=umschalten(i),art={recht:'ein rechter Winkel',stumpf:'stumpf',spitz:'spitz'};
  if(d===2){                                                  // zwei Seiten gegeben: erst die Länge beim rechten Winkel, dann zwei andere Längen einordnen
    const x=R.pick(['A','B','C']),[p,q]=rest2(x),[m,n,h]=R.pick(QUADRAT),[u,v]=R.f()<.5?[m,n]:[n,m],X=s(x),kurz=h-R.int(1,2),lang=h+R.int(1,2);
    if(kurz<=n-m||lang>=m+n||[m,n].includes(kurz))return null;
    return {q:`Wie lang ist ${S(X)}, wenn ${S(g(x))} ein rechter Winkel ist? Entscheide dann ohne Kosinussatz, ob ${S(g(x))} bei ${S(X+'='+L(kurz))} und bei ${S(X+'='+L(lang))} spitz oder stumpf ist.\nIm Dreieck ${S('ABC')} gilt ${gleichung(p,u)} und ${gleichung(q,v)}.`,
      sol:[`Bei ${S(g(x)+'='+W(90))} gilt der Satz des Pythagoras. ${CMSATZ}`,S(X+'^2='+s(p)+'^2+'+s(q)+'^2'),S(X+'^2='+u+'^2+'+v+'^2='+h*h+WURZ),S(X+'='+L(h)),
        `Je weiter du ${S(g(x))} öffnest, desto länger wird ${S(X)}.`,`${S(X+'='+L(kurz))} ist kürzer als ${S(L(h))}. Also ist ${S(g(x))} spitz.`,`${S(X+'='+L(lang))} ist länger als ${S(L(h))}. Also ist ${S(g(x))} stumpf.`],
      bild:bildC([p,q,x],alleW({[p]:u,[q]:v,[x]:h}),{neutral:1,s:{[p]:[ks(p,u),'geg'],[q]:[ks(q,v),'geg'],[x]:[X+' = ?','ges',X+' = '+h+' cm']},g:{[x]:[UNI[g(x)],'']}}),giv:{}};
  }
  const soll=d?(k?'stumpf':R.pick(['spitz','recht'])):k?'recht':R.pick(['spitz','stumpf']);let l;
  if(soll==='recht'){const [a,b,c]=R.shuffle(R.pick(QUADRAT.slice(0,d?7:3)));l={A:a,B:b,C:c}}
  else{l=d?zufall(R,5,18):zufall(R,3,12);if(!moeglich(l)||new Set(Object.values(l)).size<3)return null}
  const W3=alleW(l),x=['A','B','C'].reduce((u,v)=>l[u]>l[v]?u:v),[p,q]=rest2(x),o=l[x]**2,P=l[p]**2+l[q]**2,ist=o===P?'recht':o>P?'stumpf':'spitz';
  if(ist!==soll||soll!=='recht'&&(Math.abs(o-P)<4||Math.min(...Object.values(W3))<25))return null;
  const X=s(x),summ=s(p)+'^2+'+s(q)+'^2',lang=`${S(X)} ist die längste Seite. `;
  return {q:(d?'Ist der größte Winkel spitz, stumpf oder ein rechter Winkel? Entscheide mit den Quadraten der Seiten.':'Vergleiche das Quadrat der längsten Seite mit der Summe der beiden anderen Quadrate. Ist der größte Winkel spitz, stumpf oder ein rechter Winkel?')+`\nIm Dreieck ${S('ABC')} gilt ${drSeiten(l)}.${d?'':` ${lang}Ihr gegenüber liegt ${S(g(x))}.`}`,
    sol:[...(d?[`${lang}Also ist ${S(g(x))} der größte Winkel.`,CMSATZ]:[`Vergleiche ${S(X+'^2')} mit ${S(summ)}. ${CMSATZ}`]),S(X+'^2='+l[x]+'^2='+o),S(summ+'='+l[p]+'^2+'+l[q]+'^2='+l[p]**2+'+'+l[q]**2+'='+P),S(X+'^2'+{recht:'=',stumpf:'>',spitz:'<'}[ist]+summ),
      ...(ist==='recht'?['Beide sind gleich groß. Das gilt nur im rechtwinkligen Dreieck (Satz des Pythagoras).']:['Bei einem rechten Winkel wären beide gleich groß (Satz des Pythagoras).',`Hier ist ${S(X)} ${ist==='stumpf'?'länger. Der Winkel ist also weiter geöffnet':'kürzer. Der Winkel ist also weniger weit geöffnet'}.`]),`Der Winkel ${S(g(x))} ist ${art[ist]}.`],
    bild:bildC([p,q,x],W3,{neutral:1,s:Object.fromEntries(['A','B','C'].map(u=>[u,[ks(u,l[u]),'geg']])),g:{[x]:['','ges',ist]}}),giv:{}};
}
/* ---- D04 · Lösungsweg auswählen. Der passende Satz steht erst in der Lösung ---- */
const SINS=(y,x)=>S(fr(s(y),'\\sin '+g(y))+'='+fr(s(x),'\\sin '+g(x))),SINW=(y,x)=>S(fr('\\sin '+g(y),s(y))+'='+fr('\\sin '+g(x),s(x)));
const satz=(l,w)=>[...Object.keys(l).sort().map(x=>gleichung(x,l[x])),...Object.keys(w).sort().map(x=>S(g(x)+'='+W(w[x])))];
function d04(R,d,i){
  const e=['A','B','C'],k=umschalten(i),[x,y,z]=R.shuffle(e),bild=(l,w,ges,wahr)=>bildC([y,z,x],wahr,{
    s:Object.fromEntries(e.map(u=>[u,u in l?[ks(u,l[u]),'geg']:ges===s(u)?[s(u)+' = ?','ges',s(u)]:null]).filter(q=>q[1])),g:Object.fromEntries(e.map(u=>[u,u in w?[kg(u,w[u]),'geg']:ges===g(u)?[UNI[g(u)]+' = ?','ges',UNI[g(u)]]:null]).filter(q=>q[1]))});
  const frage=(l,w,ges)=>`Im Dreieck ${S('ABC')} sind ${liste(satz(l,w))} bekannt. Gesucht ist ${S(ges)}.`;
  const a=R.int(4,20),b=R.int(4,20),c=R.int(4,20);
  if(d===2){
    const A=R.int(30,80),B=R.int(30,80),C=180-A-B,w=k?{A,B,C}:{[x]:A,[y]:B},all={[x]:A,[y]:B,[z]:C},u=R.int(2,9);if(C<30||C>88||new Set([A,B,C]).size<3)return null;const W0=k?{A,B,C}:all;
    return {q:`Beurteile die Behauptung mit einem Gegenbeispiel. Nenne eine Angabe, die weiterhilft.\nIm Dreieck ${S('ABC')} sind ${liste(satz({},w))} bekannt. ${R.pick(NACHNAMEN)} behauptet: „Das reicht, um ${S(s(x))} zu berechnen.“`,
      sol:['Die Behauptung stimmt nicht. Es ist keine einzige Länge bekannt.',`Gegenbeispiel: In einem Dreieck mit diesen Winkeln ist ${S(s(x)+'='+L(u))}.`,'Verdopple alle Seiten. Die Winkel bleiben gleich.',`Jetzt ist ${S(s(x)+'='+L(2*u))}. Beide Dreiecke passen zu den Angaben.`,`Es fehlt eine Seite, zum Beispiel ${S(s(y))}. Dann hilft der Sinussatz:`,SINS(x,y)],
      bild:{allg:[y,z,x],w:[y,z,x].map(u=>W0[u]),s:{[x]:[s(x)+' = ?','ges',s(x)]},g:Object.fromEntries(Object.keys(w).map(u=>[u,[kg(u,w[u]),'geg']]))},giv:{}};
  }
  if(d===1){
    const wer=R.pick(NACHNAMEN),kopf='Beurteile den Vorschlag. Beschreibe einen Weg, der zum Ziel führt.\n';
    if(k){                                                    // zwei Winkel und die Seite dazwischen
      const X=R.int(30,85),Y=R.int(30,85),Zw=180-X-Y;if(Zw<30||Zw===90||X===Y||Zw===X||Zw===Y)return null;const l={[z]:c},w={[x]:X,[y]:Y},wahr={[x]:X,[y]:Y,[z]:Zw};
      return {q:kopf+frage(l,w,s(x))+` ${wer} möchte sofort den Kosinussatz benutzen.`,
        sol:[S(kosSatz(x)),`Darin ist auch ${S(s(y))} unbekannt. So geht es nicht direkt.`,'Besser: Berechne zuerst den dritten Winkel mit der Winkelsumme.',S(g(z)+'='+W(180)+'-'+e.filter(u=>u!==z).map(u=>W(wahr[u])).join('-')+'='+W(Zw)),`Jetzt kennst du ${S(s(z))} und den Winkel gegenüber. Der Sinussatz passt:`,SINS(x,z)],bild:bild(l,w,s(x),wahr),giv:{}};
    }
    const w=R.int(40,130),v=kos(a,b,w),wahr=alleW({[x]:a,[y]:b,[z]:v});if(w===90||a===b||Math.min(...Object.values(wahr))<20)return null;
    return {q:kopf+frage({[x]:a,[y]:b},{[z]:w},g(x))+` ${wer} möchte sofort den Sinussatz benutzen.`,
      sol:[SINW(x,z),`Darin ist auch ${S(s(z))} unbekannt. So geht es nicht direkt.`,`Besser: ${S(g(z))} liegt zwischen ${S([s(x),s(y)].sort()[0])} und ${S([s(x),s(y)].sort()[1])}. Berechne zuerst ${S(s(z))} mit dem Kosinussatz:`,S(kosSatz(z)),`Danach kennst du alle drei Seiten. ${S(g(x))} folgt noch einmal aus dem Kosinussatz:`,S(kosSatz(x))],bild:bild({[x]:a,[y]:b},{[z]:w},g(x),wahr),giv:{}};
  }
  const kopf='Welcher Satz führt direkt zur gesuchten Größe: Sinussatz oder Kosinussatz? Begründe ohne zu rechnen.\n',art=R.f()<.5;
  if(k){                                                      // Kosinussatz
    if(art){const w=R.int(40,130),wahr=alleW({[x]:kos(a,b,w),[y]:a,[z]:b}),[p,q]=[s(y),s(z)].sort();if(w===90||a===b||Math.min(...Object.values(wahr))<20)return null;
      return {q:kopf+frage({[y]:a,[z]:b},{[x]:w},s(x)),sol:[`${S(g(x))} liegt zwischen ${S(p)} und ${S(q)}. Der Kosinussatz passt:`,S(kosSatz(x)),`Darin ist nur ${S(s(x))} unbekannt.`,'Für den Sinussatz fehlt eine Seite, bei der du auch den Winkel gegenüber kennst.'],bild:bild({[y]:a,[z]:b},{[x]:w},s(x),wahr),giv:{}}}
    const l={[x]:a,[y]:b,[z]:c};if(!moeglich(l)||new Set([a,b,c]).size<3||Math.min(...Object.values(alleW(l)))<25)return null;
    return {q:kopf+frage(l,{},g(x)),sol:['Alle drei Seiten sind bekannt. Der Kosinussatz passt:',S(kosSatz(x)),`Darin ist nur ${S(g(x))} unbekannt.`,'Für den Sinussatz fehlt ein Winkel.'],bild:bild(l,{},g(x),alleW(l)),giv:{}};
  }
  if(art){const X=R.int(30,80),Y=R.int(30,80),wahr={[x]:X,[y]:Y,[z]:180-X-Y};if(X===Y||wahr[z]<30||wahr[z]===90)return null;
    return {q:kopf+frage({[y]:a},{[x]:X,[y]:Y},s(x)),sol:[`${S(s(y))} liegt gegenüber von ${S(g(y))}. Beide sind bekannt. Der Sinussatz passt:`,SINS(x,y),`Darin ist nur ${S(s(x))} unbekannt.`,`Im Kosinussatz wäre auch ${S(s(z))} unbekannt.`],bild:bild({[y]:a},{[x]:X,[y]:Y},s(x),wahr),giv:{}}}
  const Y=R.int(35,110),q=b*SW(Y)/a;if(b>=a||q<.35||Y===90)return null;const X=Math.asin(q)/RAD,wahr={[x]:X,[y]:Y,[z]:180-X-Y};if(wahr[z]<20)return null;
  return {q:kopf+frage({[y]:a,[x]:b},{[y]:Y},g(x)),sol:[`${S(s(y))} liegt gegenüber von ${S(g(y))}. Beide sind bekannt. Der Sinussatz passt:`,SINW(x,y),`Darin ist nur ${S(g(x))} unbekannt.`,`Im Kosinussatz wäre auch ${S(s(z))} unbekannt.`],bild:bild({[y]:a,[x]:b},{[y]:Y},g(x),wahr),giv:{}};
}
/* ---- D05 · Dreieck vollständig berechnen ---- */
function d05(R,d,i){
  const x=R.pick(['A','B','C']),[p,q]=rest2(x),rest=(w,teile)=>W(180)+teile.map(t=>'-'+t).join('');
  const seitenBild=(l,ges)=>Object.fromEntries(Object.keys(l).map(u=>[u,u===ges?[s(u)+' = ?','ges',s(u)+' = '+klar(N(l[u]))+' cm']:[ks(u,l[u]),'geg']]));
  const wBild=(w,geg)=>Object.fromEntries(Object.keys(w).filter(u=>u!==geg||d<2).map(u=>[u,u===geg?[kg(u,w[u]),'geg']:[UNI[g(u)]+' = ?','ges',UNI[g(u)]+' = '+klar(N(w[u]))+'°']]));
  const ende=(l,w)=>`Die fehlenden Größen sind ${liste([...Object.keys(l).map(u=>S(s(u)+gl(l[u])+E(l[u]))),...Object.keys(w).sort().map(u=>S(g(u)+gl(w[u])+WE(w[u])))])}.`;
  const kopf='Berechne alle fehlenden Seiten und Winkel. Runde auf zwei Nachkommastellen.\n';
  if(!d){                                                     // gleichschenklig
    const n=R.int(3,20),w=umschalten(i)?R.pick([70,80,100,110,120,130,140]):120,l={[p]:n,[q]:n},{v,ok,z}=seiteWeg(x,l,w),h=(180-w)/2;if(!ok)return null;
    return {q:kopf+`Im Dreieck ${S('ABC')} gilt ${S(s(p)+'='+s(q)+'='+L(n))} und ${S(g(x)+'='+W(w))}.`,
      sol:[z[0],CMSATZ,...z.slice(1),`${S(s(p))} und ${S(s(q))} sind gleich lang. Also sind auch ${S(g(p))} und ${S(g(q))} gleich groß.`,S(g(p)+'+'+g(q)+'='+W(180)+'-'+W(w)+'='+W(180-w)),S(g(p)+'='+g(q)+'='+W(180-w)+'{:}2='+W(h)),ende({[x]:v},{[p]:h,[q]:h})],
      bild:bildC([p,q,x],{[x]:w,[p]:h,[q]:h},{s:seitenBild({...l,[x]:v},x),g:wBild({[x]:w,[p]:h,[q]:h},x)}),giv:{}};
  }
  if(d===1){
    const l=zufall(R,5,18);if(!moeglich(l)||new Set(Object.values(l)).size<3)return null;
    const W3=alleW(l),[g1,g2,g3]=['A','B','C'].sort((u,v)=>l[v]-l[u]),e1=winkelWeg(g1,l),e2=winkelWeg(g2,l),r1=rund(W3[g1]),r2=rund(W3[g2]),r3=rund(180-r1-r2);
    if(!e1.ok||!e2.ok||W3[g3]<28||W3[g1]>115||Math.abs(W3[g1]-90)<3||nahe(W3[g3])||r3!==rund(W3[g3]))return null;
    return {q:kopf+`Im Dreieck ${S('ABC')} gilt ${drSeiten(l)}.`,
      sol:[`${S(s(g1))} ist die längste Seite. Beginne mit ${S(g(g1))}. ${CMSATZ}`,...e1.z,`Genauso berechnest du ${S(g(g2))}:`,...e2.z,'Der dritte Winkel folgt aus der Winkelsumme:',S(g(g3)+'\\approx '+W(180)+'-'+WE(r1)+'-'+WE(r2)+'='+WE(r3)),ende({},W3)],
      bild:bildC(['A','B','C'],W3,{s:seitenBild(l),g:wBild(W3)}),giv:{}};
  }
  const l={[p]:R.int(4,20),[q]:R.int(4,20)},w=R.int(40,140);if(l[p]===l[q]||w===90||w===60||w===120)return null;
  const {v,ok,z}=seiteWeg(x,l,w),voll={...l,[x]:v},W3=alleW(voll);if(!ok||genau(v)||Math.min(...Object.values(W3))<25||W3[p]>88||W3[q]>88)return null;
  const c=rund(v),wp=W3[p],r1=rund(wp),r2=rund(180-w-r1);
  // Auch mit gerundeter Seite und mit dem Sinussatz muss dasselbe herauskommen
  const o=l[p],n=l[q],spitz=u=>wp>90?180-u:u;
  if(nahe(wp)||nahe(W3[q])||r2!==rund(W3[q])||rund(kosW(o,n,c))!==r1||rund(spitz(Math.asin(Math.min(1,o*SW(w)/c))/RAD))!==r1)return null;
  const [f1,f2]=rest2(p).map(u=>u===x?s(x):n),[v1,v2]=rest2(p).map(s),prod=(y,z)=>'-2\\cdot '+y+'\\cdot '+z;
  return {q:kopf+`Im Dreieck ${S('ABC')} gilt ${gleichung(p,l[p])} und ${gleichung(q,l[q])}. Der Nebenwinkel von ${S(g(x))} ist ${S(W(180-w))} groß.`,
    sol:[...nebenSatz(x,w),z[0],CMSATZ,...z.slice(1),`Rechne mit dem ungerundeten Wert von ${S(s(x))} weiter. Jetzt kennst du alle drei Seiten:`,S(kosSatz(p)+STR+'-'+v1+'^2-'+v2+'^2'),S(s(p)+'^2-'+v1+'^2-'+v2+'^2='+prod(v1,v2)+'\\cdot \\cos '+g(p)+TEIL+'('+prod(v1,v2)+')'),S('\\cos '+g(p)+'='+fr(o+'^2-'+f1+'^2-'+f2+'^2',prod(f1,f2))+STR+'\\cos^{-1}'),S(g(p)+'\\approx '+WE(wp)),'Der dritte Winkel folgt aus der Winkelsumme:',S(g(q)+'\\approx '+W(180)+'-'+W(w)+'-'+WE(r1)+'='+WE(r2)),ende({[x]:v},{[x]:w,[p]:wp,[q]:W3[q]})],
    bild:bildC([p,x,q],W3,{s:seitenBild(voll,x),g:wBild(W3,x),aussen:[x,180-w+'°']}),giv:{}};
}
/* ---- D07 · Seite oder Winkel berechnen. Erst die Lösung nennt den Satz. a) und b) wechseln zwischen Kosinussatz und Sinussatz ---- */
/* ABC in andere Ecken umbenennen: a → Seite gegenüber der neuen Ecke, \alpha → deren Winkel */
const umTex=(z,n)=>z.replace(/\$([^$]+)\$/g,(m,f)=>'$'+f.replace(/\\(alpha|beta|gamma)(?![a-z])/g,(q,w)=>GRIECH[n[{alpha:'A',beta:'B',gamma:'C'}[w]]]).replace(/(?<![A-Za-z\\])([abc])(?![A-Za-z])/g,(q,x)=>paar(Object.values(n),n[x.toUpperCase()]))+'$');
function d07(R,d,i){
  const e=['A','B','C'],[x,y,z]=R.shuffle(e),kos_=umschalten(i),seiteGes=(Math.floor(i/2)+kos_)%2,schief=v=>!genau(v)&&glatt(rund(v)),drin=(v,...l)=>l.some(u=>rund(v)===u);   // 7,00 sähe aus wie eine gegebene Länge
  const kopf='Berechne die gesuchte Größe. Runde auf zwei Nachkommastellen.\n',ZWEI='Zwei Seiten und der Winkel dazwischen sind bekannt, also ',PAAR=u=>`Zur Seite ${S(s(u))} ist auch der Winkel ${S(g(u))} gegenüber bekannt, also Sinussatz.`;
  const fertigSeite=(u,v)=>`Die Seite ${S(s(u))} ist ${S(N(v))} cm lang.`,fertigWinkel=(u,v)=>`Der Winkel ${S(g(u))} ist ${S(WE(v))} groß.`;
  const NUR1=`Das ist mehr als ${S(W(180))}. Also gilt nur der erste Wert.`;
  if(d===2){                                                  // andere Ecken, zwei Schritte
    const neu=drei(R,['DEF','KLM','RST']),n={A:neu[0],B:neu[1],C:neu[2]},alt=u=>S(paar(neu,n[u])),wi=u=>`Winkel ${S(GRIECH[n[u]])} bei ${S(n[u])}`;
    const frage=(l,u,w,ges)=>{const [p,q]=Object.keys(l).sort((a,b)=>paar(neu,n[a])<paar(neu,n[b])?-1:1);return kopf+`Im Dreieck ${S(neu.slice().sort().join(''))} kennst du drei Größen. Die Seite ${alt(p)} ist ${S(Z(l[p]))} cm lang, die Seite ${alt(q)} ist ${S(Z(l[q]))} cm lang. Der ${wi(u)} ist ${S(W(w))} groß. Gesucht ist ${ges}.`};
    const bild=(l,u,w,wahr,sGes,gGes)=>{const b=bildC([x,y,z],wahr,{});return {hilfe:1,allg:b.allg.map(q=>n[q]),w:b.w,s:Object.fromEntries([...Object.keys(l).map(q=>[n[q],[klar(Z(l[q]))+' cm','geg']]),...(sGes?[[n[sGes[0]],['?','ges',klar(N(sGes[1]))+' cm']]]:[])]),
      g:Object.fromEntries([[n[u],[UNI[GRIECH[n[u]]]+' = '+w+'°','geg']],...(gGes?[[n[gGes[0]],[UNI[GRIECH[n[gGes[0]]]]+' = ?','ges',UNI[GRIECH[n[gGes[0]]]]+' = '+klar(N(gGes[1]))+'°']]]:[])])}};
    if(kos_){                                                 // zwei Seiten und Winkel dazwischen, gesucht der Winkel gegenüber der kürzeren
      const a=R.int(4,20),b=R.int(4,20),w=R.int(35,130),l={[y]:a,[z]:b};if(a>=b||w===60||w===120||Math.abs(w-90)<4)return null;
      const {v,ok,z:weg}=seiteWeg(x,l,w),W3=alleW({...l,[x]:v}),c=rund(v),erg=W3[y];
      if(!ok||schief(erg)||genau(v)||schief(v)||drin(v,a,b)||nahe(erg)||v<=a*1.05||Math.min(...Object.values(W3))<20||Math.abs(W3[z]-90)<2)return null;
      if(rund(Math.asin(Math.min(1,a*SW(w)/c))/RAD)!==rund(erg)||rund(kosW(a,b,c))!==rund(erg))return null;    // auch mit gerundeter Seite, mit beiden Sätzen
      return {q:frage(l,x,w,'der '+wi(y)),sol:[ZWEI+'zuerst Kosinussatz.',weg[0],CMSATZ,...weg.slice(1),`Jetzt sind ${S(s(x))} und der Winkel ${S(g(x))} gegenüber bekannt, also Sinussatz. Rechne mit dem ungerundeten Wert weiter.`,
        S(fr('\\sin '+g(y),s(y))+'='+fr('\\sin '+g(x),s(x))),S(fr('\\sin '+g(y),Z(a))+'='+fr(SIN(w),s(x))+STR+'\\cdot '+Z(a)),S('\\sin '+g(y)+'='+fr(Z(a)+'\\cdot '+SIN(w),s(x))+STR+'\\sin^{-1}'),S(g(y)+'_1\\approx '+WE(erg)),S(g(y)+'_2\\approx '+W(180)+'-'+WE(erg)+'='+WR(180-rund(erg),erg)),
        summe(w,erg,1),NUR1,fertigWinkel(y,erg)].map(q=>umTex(q,n)),bild:bild(l,x,w,W3,null,[y,erg]),giv:{satz:'kos',erg}};
    }
    const a=R.int(5,20),b=R.int(4,20),w=R.int(35,130),q=b*SW(w)/a;if(b>=a||Math.abs(w-90)<4||q<.3||q>.97)return null;   // Winkel gegenüber der längeren Seite, gesucht die dritte Seite
    const b1=Math.asin(q)/RAD,w3=180-w-b1,r3=rund(180-w-rund(b1)),erg=a*SW(w3)/SW(w),l={[x]:a,[y]:b};
    if(nahe(b1)||nahe(w3)||genau(b1)||schief(b1)||w3<20||Math.abs(w3-90)<2||nahe(erg)||schief(erg)||drin(erg,a,b)||rund(w3)!==r3||rund(a*SW(r3)/SW(w))!==rund(erg)||rund(kos(a,b,r3))!==rund(erg))return null;
    return {q:frage(l,x,w,'die Länge der Seite '+alt(z)),sol:[PAAR(x).replace('also Sinussatz','also zuerst Sinussatz'),...sinusZeilen(x,y,a,b,w),...kandidaten(y,a,b,w,b1),summe(w,b1,1),NUR1,'Der dritte Winkel folgt aus der Winkelsumme:',S(g(z)+'\\approx '+W(180)+'-'+W(w)+'-'+WE(b1)+'='+WE(r3)),
      `Jetzt ist der Winkel gegenüber von ${S(s(z))} bekannt, also noch einmal Sinussatz. Rechne mit dem ungerundeten Wert weiter.`,S(fr(s(z),'\\sin '+g(z))+'='+fr(s(x),'\\sin '+g(x))),S(fr(s(z),'\\sin '+g(z))+'='+fr(L(a),SIN(w))+STR+'\\cdot \\sin '+g(z)),S(s(z)+'='+fr(L(a)+'\\cdot \\sin '+g(z),SIN(w))+gl(erg)+E(erg)),fertigSeite(z,erg)].map(q=>umTex(q,n)),
      bild:bild(l,x,w,{[x]:w,[y]:b1,[z]:w3},[z,erg]),giv:{satz:'sin',erg}};
  }
  const hilfe=d?{hilfe:1}:{},frage=(l,w,ges)=>kopf+`Im Dreieck ${S('ABC')} gilt ${liste(satz(l,w))}. Gesucht ist ${ges}.`,bild=(l,w,wahr,mehr)=>bildC([x,y,z],wahr,{...hilfe,...mehr,
    s:{...Object.fromEntries(Object.keys(l).map(u=>[u,[ks(u,l[u]),'geg']])),...mehr.s},g:{...Object.fromEntries(Object.keys(w).map(u=>[u,[kg(u,w[u]),'geg']])),...mehr.g}});
  const sGes=(u,v)=>({s:{[u]:[s(u)+' = ?','ges',s(u)+' = '+klar(N(v))+' cm']}}),gGes=(u,v)=>({g:{[u]:[UNI[g(u)]+' = ?','ges',UNI[g(u)]+' = '+klar(N(v))+'°']}}),lang=u=>'die Länge von '+S(s(u));
  if(kos_&&seiteGes){
    const l={[y]:R.int(4,20),[z]:R.int(4,20)},w=d?R.int(35,145):R.int(35,85);if(l[y]===l[z]||w===60||w===120||Math.abs(w-90)<4)return null;
    const {v,ok,z:weg}=seiteWeg(x,l,w),W3=alleW({...l,[x]:v});if(!ok||schief(v)||drin(v,l[y],l[z])||Math.min(...Object.values(W3))<20)return null;
    return {q:frage(l,{[x]:w},lang(x)),sol:[ZWEI+'Kosinussatz.',weg[0],CMSATZ,...weg.slice(1),fertigSeite(x,v)],bild:bild(l,{[x]:w},W3,sGes(x,v)),giv:{satz:'kos',ges:s(x),erg:v}};
  }
  if(kos_){
    const l=zufall(R,4,20);if(!moeglich(l)||new Set(Object.values(l)).size<3)return null;
    const W3=alleW(l),{w,ok,z:weg}=winkelWeg(x,l);if(!ok||Math.min(...Object.values(W3))<20||Math.abs(w-90)<2||!d&&w>90||schief(w))return null;
    return {q:frage(l,{},S(g(x))),sol:['Alle drei Seiten sind bekannt, also Kosinussatz.',weg[0],CMSATZ,...weg.slice(1),fertigWinkel(x,w)],bild:bild(l,{},W3,gGes(x,w)),giv:{satz:'kos',ges:g(x),erg:w}};
  }
  if(seiteGes){
    const a=laenge(R,4,20),X=winkelZahl(R,30,d?110:85),Y=winkelZahl(R,30,d?110:85),wahr={[x]:X,[y]:Y,[z]:180-X-Y},erg=a*SW(Y)/SW(X);
    if(X===Y||wahr[z]<25||Object.values(wahr).includes(90)||nahe(erg)||schief(erg)||drin(erg,a)||erg<2)return null;
    const fehlt=d?R.pick([x,y]):0,geg=Object.fromEntries((d?[fehlt===x?y:x,z]:[x,y]).map(u=>[u,wahr[u]]));
    return {q:frage({[x]:a},geg,lang(y)),sol:[...(d?['Eine Seite und zwei Winkel sind bekannt, also Sinussatz.',`Zur Seite ${S(s(fehlt))} fehlt noch der Winkel gegenüber.`,S(g(fehlt)+'='+W(180)+Object.keys(geg).sort().map(u=>'-'+W(geg[u])).join('')+'='+W(wahr[fehlt]))]:[PAAR(x)]),
      SINS(y,x),S(fr(s(y),SIN(Y))+'='+fr(L(a),SIN(X))+STR+'\\cdot '+SIN(Y)),S(s(y)+'='+fr(L(a)+'\\cdot '+SIN(Y),SIN(X))+gl(erg)+E(erg)),fertigSeite(y,erg)],bild:bild({[x]:a},geg,wahr,sGes(y,erg)),giv:{satz:'sin',ges:s(y),erg}};
  }
  const a=laenge(R,4,20),b=laenge(R,3,20),w=d?winkelZahl(R,35,130):winkelZahl(R,35,85),q=b*SW(w)/a;if(b>=a||Math.abs(w-90)<4||q>.97||q<.3)return null;
  const b1=Math.asin(q)/RAD,w3=180-w-b1;if(nahe(b1)||schief(b1)||w3<20||Math.abs(w3-90)<2)return null;
  return {q:frage({[x]:a,[y]:b},{[x]:w},S(g(y))),sol:[PAAR(x),...sinusZeilen(x,y,a,b,w),...kandidaten(y,a,b,w,b1),summe(w,b1,1),NUR1,fertigWinkel(y,b1)],bild:bild({[x]:a,[y]:b},{[x]:w},{[x]:w,[y]:b1,[z]:w3},gGes(y,b1)),giv:{satz:'sin',ges:g(y),erg:b1}};
}
const BAU={A01:a01,A02:a02,A03:a03,A06:a06,B01:b01,B02:b02,B03:b03,B04:b04,B06:b06,C01:c01,C02:c02,C03:c03,C04:c04,D01:d01,D02:d02,D03:d03,D04:d04,D05:d05,D07:d07};
/* i = laufende Variante (a, b, …), damit auf einem Blatt nicht immer dieselbe Form steht */
function task(R,typ,d,i=R.int(0,59)){
  for(let n=0;n<5000;n++){const t=BAU[typ](R,d,i);if(t)return {typ,...t}}
  throw Error('keine Aufgabe gefunden: '+typ+' '+d);
}
/* „Gemischt“ wechselt zwischen den Bereichen, ein Bereich zwischen seinen Typen */
function folge(R,choice,n){
  const one=types[choice-blocks.length];
  if(one)return Array(n).fill(one);
  if(choice===GRUPPE.choice)return Array.from({length:n},(_,i)=>byId[GRUPPE.typen[+(i>=n>>1)]]);        // erst auswählen, dann rechnen
  const da=choice?[choice]:[...new Set(types.map(t=>t.block))],out=[],vorrat={};let runde=[];
  while(out.length<n){
    if(!runde.length)runde=R.shuffle(da);
    const b=runde.pop();
    if(!vorrat[b]?.length)vorrat[b]=R.shuffle((choice?typenVon(b):types.filter(t=>t.block===b)).filter(t=>t.kern));
    out.push(vorrat[b].pop());
  }
  return out.sort((a,b)=>a.block-b.block||a.choice-b.choice);
}
function makeSheet(s){
  const code=encode(s),R=TT.makeRng(+code),n=CNT[s.c],groups=[],seen=new Set(),lauf={};
  for(const b of folge(R,s.choice,n/2)){
    const items=[];lauf[b.id]??=6*R.int(0,9);
    for(let versuch=0;items.length<2;versuch++){
      const t=task(R,b.id,s.d,lauf[b.id]),key=t.q+(b.id==='A01'?JSON.stringify(t.bild):'');
      if((seen.has(key)||items.some(u=>u.q===t.q))&&versuch<300)continue;   // a) und b) nie mit demselben Text
      lauf[b.id]++;seen.add(key);items.push(t);
    }
    groups.push({typ:b.id,title:b.name,items});
  }
  const G=R.shuffle(['T1','T3','T11']),basics=Array.from({length:Math.ceil(n/4)+3},(_,i)=>TT.grund(R,G[i%3],s.d,{v:'x',noGap:true}));
  return {code,groups,grund:basics.slice(0,-3),mehr:basics.slice(-3)};
}
return {types,GRUPPE,typenVon,byId,tipp,mitTr,blocks,KERN,CNT,VAR,encode,decode,makeSheet,oneTask:(typ,d,seed)=>task(TT.makeRng(seed),typ,d)};
})();
if(typeof module!=='undefined')module.exports=MT;
