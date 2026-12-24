/* #4 · Trigonometrie (Klasse 10). Kennungen wie im Katalog (A01 …), Stufen von Paul freigegeben am 24.12.2026.
   Gebaut sind die Bereiche A (Sinus, Kosinus, Tangens), B (Rechtwinklige Dreiecke) und C (Sinussatz). D bis F stehen schon in blocks, die Seite zeigt sie erst, wenn es Typen gibt.
   Aufgabe: { typ, q (erste Zeile Auftrag, danach die Angaben), sol (Zeilen), bild (Zahlen und Texte für skizzen.js), giv }
   bild: { e: Ecken (e[1] hat den rechten Winkel, e[0] und e[2] sind spitz), w: Winkel bei e[0], dreh, spiegel, s: Seiten { gegenüberliegende Ecke: [Text, Art, Text in der Lösung] }, g: Winkel ebenso }
   Beliebige Dreiecke (ab C): { allg: Ecken (e[0]–e[1] unten, e[2] oben), w: wahre Winkel dazu, vor: gezeichnete Winkel vor der Lösung, s, g, aussen: [Ecke, Text], offen: Lage von e[1] unbekannt, faelle: Bilder nach der Lösung }
   Neue Typen immer HINTEN an die Liste types anhängen und die Reihenfolge von blocks nie ändern: Beides steckt in der Blattnummer. */
var MT=(function(){
'use strict';
const TT=typeof MTT!=='undefined'?MTT:require('../../shared/terme.js');
const blocks=['Gemischt','Sinus, Kosinus, Tangens','Rechtwinklige Dreiecke','Sinussatz','Kosinussatz','Flächeninhalt','Messen und Anwenden'];
const types=[
  [1,'A01','Seiten benennen','Welche Seite ist die längste im Dreieck?','Die Lage auf dem Papier sagt nichts aus. Auch eine senkrechte Seite kann die Ankathete sein.'],
  [1,'A02','Seitenverhältnis aufstellen',['Lege den Finger auf den Winkel. Welche Seiten berührst du?','Kommt die Hypotenuse vor? Dann ist es nicht der Tangens.','Welche Seite steht im Nenner? Welche Rolle hat sie?'],'Vertausche Zähler und Nenner nicht. Bei Sinus und Kosinus steht die längste Seite immer unten.'],
  [1,'A03','Gleicher Winkel, gleiches Verhältnis',['Mit welcher Zahl wurden beide Längen multipliziert?','Was haben die beiden Dreiecke gemeinsam?','Eine Kathete darfst du selbst festlegen. Sie muss nur kürzer als die Hypotenuse sein.'],'Werden die Seiten doppelt so lang, verdoppelt sich das Verhältnis nicht. Der Faktor steckt oben und unten.'],
  [1,'A06','Den ersten Fehler erklären',['Kann eine Kathete länger sein als die Hypotenuse?','Ist das Ergebnis überhaupt möglich? Vergleiche es mit der gegebenen Seite.','Was bedeuten DEG und RAD auf dem Taschenrechner?'],'Verbessere nicht nur das Ergebnis. Gefragt ist, wo es zum ersten Mal falsch wird und warum.'],
  [2,'B01','Kathete aus der Hypotenuse berechnen',['Welche Rolle hat die gesuchte Seite: Gegenkathete oder Ankathete?','Berührt die gesuchte Seite den Winkel?','Mach dir zuerst eine eigene Skizze. Wo liegt der rechte Winkel?'],'Kommt etwas heraus, das länger ist als die Hypotenuse, hast du geteilt statt multipliziert.'],
  [2,'B02','Hypotenuse berechnen',['Die gesuchte Seite steht unten im Bruch. Wie bekommst du sie dort weg?','Muss die gesuchte Seite länger oder kürzer sein als die gegebene?','Mach dir zuerst eine eigene Skizze. Welche Seite berührt den rechten Winkel nicht?'],'Multipliziere die Kathete nicht mit dem Sinuswert. Dann käme eine Seite heraus, die kürzer ist als die Kathete.'],
  [2,'B03','Kathete aus der anderen Kathete berechnen',['Weder gegeben noch gesucht ist die Hypotenuse. Welches Verhältnis kommt ohne sie aus?','Steht die gesuchte Seite oben oder unten im Bruch?','Der Außenwinkel liegt nicht im Dreieck. Welchen Winkel brauchst du stattdessen?'],'Sinus und Kosinus passen hier nicht. Bei beiden kommt die Hypotenuse vor, und die kennst du nicht.'],
  [2,'B04','Winkel berechnen',['Welche beiden Seiten kennst du? Welche Rollen haben sie?','Welche beiden Seiten kennst du? Welche Rollen haben sie?','Sieh dir genau an, was hinter den beiden Zahlen steht.'],'Der Bruch ist noch nicht der Winkel. Erst $\\sin^{-1}$, $\\cos^{-1}$ oder $\\tan^{-1}$ liefert die Gradzahl.'],
  [2,'B06','Dreieck mit einer Höhe zerlegen',['Welche besondere Eigenschaft hat ein gleichschenkliges Dreieck?','Zwei rechtwinklige Dreiecke haben die Höhe gemeinsam. Was kannst du in jedem davon berechnen?','Bei einem stumpfen Winkel trifft die Höhe die Seite nicht. Wo liegt der Punkt $D$ dann?'],'Die Höhe halbiert die Seite nur im gleichschenkligen Dreieck, sonst nicht.'],
  [3,'C01','Seite und Gegenwinkel zuordnen',['Welche Ecke berührt die Seite nicht?','Einer der beiden Winkel hat noch keinen Namen. Wie kannst du ihn trotzdem angeben?','Vergleiche mit dem Taschenrechner zum Beispiel $\\sin 50^{\\circ}$ und $\\sin 130^{\\circ}$. Was fällt dir auf?'],'Nimm nie einen Winkel, der an der Seite anliegt. Der Buchstabe allein hilft nur im Dreieck $ABC$.'],
  [3,'C02','Seite mit dem Sinussatz berechnen',['Von welcher Seite kennst du auch den Gegenwinkel?','Zwei Winkel sind gegeben. Hilft dir einer davon schon direkt weiter?','Der Nebenwinkel liegt außerhalb des Dreiecks. Welchen Winkel brauchst du wirklich?'],'Der größere Winkel hat immer die längere Gegenseite. Passt dein Ergebnis nicht dazu, sind die Sinuswerte vertauscht.'],
  [3,'C03','Winkel mit dem Sinussatz berechnen',['Welche der beiden Seiten ist länger? Was bedeutet das für die Winkel?','Kann ein Dreieck zwei stumpfe Winkel haben?','Der Taschenrechner zeigt einen spitzen Winkel. Passt das zur Angabe im Text?'],'Übernimm die Anzeige des Taschenrechners nicht ungeprüft. Er kennt dein Dreieck nicht.'],
  [3,'C04','Kein, ein oder zwei Dreiecke?',['Wie groß kann ein Sinuswert höchstens sein?','Stell dir die gestrichelte Seite drehbar vor. Wie oft kann ihr Ende die andere Gerade treffen?','Was bleibt für den dritten Winkel übrig?'],'Zwei Winkel mit demselben Sinuswert bedeuten nicht automatisch zwei Dreiecke.']
].map(([block,id,name,tip,trap],i)=>({block,id,name,tip,trap,choice:blocks.length+i,kern:true}));
const tipp=(id,d)=>[].concat(byId[id].tip)[Array.isArray(byId[id].tip)?d:0];
const byId=Object.fromEntries(types.map(t=>[t.id,t])), KERN=types.map(t=>t.id);
/* Wofür der Taschenrechner nötig ist */
const mitTr=(id,d)=>!(id==='A01'||id==='A02'||id==='A03'&&d!==1||id==='A06'&&!d||id==='C01'||id==='C04'&&d===2);
/* Bis zu 100 Auswahlen × 3 Stufen × 4 Längen × 829 Varianten: Platz für alle 39 Lernziele des Katalogs */
const VAR=829,CNT=[4,6,8,12];
const encode=({choice,d,c,seed})=>String(((choice*3+d)*4+c)*VAR+seed).padStart(6,'0');
const gebaut=choice=>choice===0||(choice<blocks.length?types.some(t=>t.block===choice):choice<blocks.length+types.length);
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
  if(erg<1||erg>200||!glatt(erg)&&Math.abs(erg*1000%10-5)<.05)return null;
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
  const e=['A','C','B'],x=R.pick(['A','B']),gr=GRIECH[x],ro=rollen(e,x),wer=R.pick(NACHNAMEN),nr=(k,s)=>`(${k}) ${S(s)}`;
  const kopf='Erkläre den ersten Fehler und verbessere ihn.\n',fig=(s,g)=>({e,w:x==='A'?35:55,dreh:0,spiegel:false,s,g});
  if(!d){
    const fn=R.pick(['sin','cos']),z=BRUCH[fn][0],c=R.pick([5,10,20,8,25]),a=R.int(Math.ceil(c/5),c-1),o=seite(e,ro[z]);if(!glatt(100*a/c)||a*1.05>c)return null;
    return {q:kopf+`Im Dreieck ${S('ABC')} liegt der rechte Winkel bei ${S('C')}. Es gilt ${S(o+'='+L(a))} und ${S('c='+L(c))}. ${wer} schreibt:\n${nr(1,f(fn)+gr+'='+fr(L(c),L(a)))}\n(2) Der ${NAME[fn]} ist größer als ${S(1)}. So ein Dreieck gibt es nicht.`,
      sol:['Schon Zeile (1) ist falsch. Zähler und Nenner sind vertauscht.',`${S('c')} ist die Hypotenuse und gehört in den Nenner.`,S(f(fn)+gr+'='+fr(o,'c')),S(f(fn)+gr+'='+fr(L(a),L(c))+'='+Z(a/c)),'Der Wert ist kleiner als '+S(1)+'. Das Dreieck gibt es also.'],
      bild:fig({[ro[z]]:[o+' = '+a+' cm','geg'],C:['c = '+c+' cm','geg']},{[x]:[UNI[gr],'ges']}),giv:{}};
  }
  if(d===1){
    const nenner=i%2===0,fn=R.pick(nenner?['sin','cos','tan']:['sin','cos']),glattes=R.f()<.5&&fn!=='tan',w=glattes?(fn==='sin'?30:60):winkelZahl(R,20,70),v=R.int(3,nenner?12:24);
    const [z,n]=BRUCH[fn].map(r=>seite(e,ro[r])),{erg,zeilen}=rechne({gr,w,fn,oben:!nenner,v,zaehler:z,nenner:n}),t=TRIG[fn](w),falsch=nenner?v*t:v/t,g=nenner?n:z,T=f(fn)+W(w);
    if(Math.abs(erg-falsch)<1||[erg,falsch].some(u=>!glatt(u)&&Math.abs(u*1000%10-5)<.05))return null;
    const gegR=nenner?BRUCH[fn][0]:BRUCH[fn][1],gesR=nenner?BRUCH[fn][1]:BRUCH[fn][0],gegN=nenner?z:n;
    return {q:kopf+`Im Dreieck ${S('ABC')} liegt der rechte Winkel bei ${S('C')}. Es gilt ${S(gegN+'='+L(v))} und ${S(gr+'='+W(w))}. ${wer} berechnet ${S(g)}:\n${nr(1,T+'='+(nenner?fr(L(v),g):fr(g,L(v))))}\n${nr(2,g+'='+(nenner?L(v)+'\\cdot '+T:fr(L(v),T)))}\n${nr(3,g+gl(falsch)+E(falsch))}`,
      sol:['Zeile (1) stimmt. Der erste Fehler steht in Zeile (2).',nenner?`${S(g)} steht im Nenner. Multipliziere zuerst mit ${S(g)} und teile dann.`:`${S(g)} wird durch ${S(L(v))} geteilt. Dagegen hilft Multiplizieren, nicht Teilen.`,...zeilen.slice(1),`Die Seite ${S(g)} ist ${S(N(erg))} cm lang.`],
      bild:fig({[ro[gegR]]:[gegN+' = '+v+' cm','geg'],[ro[gesR]]:[g+' = ?','ges',g+' = '+klar(N(erg))+' cm']},{[x]:[UNI[gr]+' = '+w+'°','geg']}),giv:{erg}};
  }
  const fn=R.pick(['sin','cos','sin','cos','tan']),w=R.int(15,75),v=R.int(5,20),[z,n]=BRUCH[fn].map(r=>seite(e,ro[r])),erg=v*TRIG[fn](w),rad=v*Math[fn](w);
  if(rad>-.5||rad<-99||[erg,rad].some(u=>!glatt(u)&&Math.abs(u*1000%10-5)<.05))return null;
  return {q:kopf+`Im Dreieck ${S('ABC')} liegt der rechte Winkel bei ${S('C')}. Es gilt ${S(n+'='+L(v))} und ${S(gr+'='+W(w))}. ${wer} schreibt ${S(z+'='+L(v)+'\\cdot '+f(fn)+W(w))}. Der Taschenrechner steht auf RAD und zeigt ungefähr ${S(N(rad))} an. Rechne einmal mit RAD und einmal mit DEG.`,
    sol:['Die Gleichung ist richtig. Eine Länge kann aber nicht negativ sein.',`Mit RAD hält der Taschenrechner ${S(w)} für ein Bogenmaß und nicht für Grad. Das ist der erste Fehler.`,'Mit DEG ergibt dieselbe Eingabe:',S(z+'='+L(v)+'\\cdot '+f(fn)+W(w)+gl(erg)+E(erg)),`Die Seite ${S(z)} ist ${S(N(erg))} cm lang.`],
    bild:fig({[ro[BRUCH[fn][1]]]:[n+' = '+v+' cm','geg'],[ro[BRUCH[fn][0]]]:[z+' = ?','ges',z+' = '+klar(N(erg))+' cm']},{[x]:[UNI[gr]+' = '+w+'°','geg']}),giv:{erg}};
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
    bild:{e,w:x==='A'?erg:90-erg,fest:1,...lage(R),s:{[ro[BRUCH[fn][0]]]:[z+' = '+ka,'geg'],[ro[BRUCH[fn][1]]]:[n+' = '+kb,'geg']},g:{[x]:[UNI[gr]+' = ?','ges',UNI[gr]+' = '+klar(N(erg))+'°']}},giv:{ges:gr,erg}};
}
/* ---- B06 · Mit einer Höhe zerlegen. bild.hoehe statt e[1]: Dreieck ABC ohne rechten Winkel ---- */
function b06(R,d,i){
  const nah=v=>!glatt(v)&&Math.abs(v*1000%10-5)<.05;
  if(!d){
    const kurz=i%2,s=R.int(4,20),w=kurz?winkelZahl(R,25,70):30,h=s*TRIG.sin(w),ad=s*TRIG.cos(w);if(nah(h)||nah(2*ad))return null;
    const q=`Im Dreieck ${S('ABC')} sind ${S('AC')} und ${S('BC')} gleich lang, nämlich ${S(s)} cm. Der Winkel ${S('\\alpha')} ist ${S(W(w))} groß. Zeichne die Höhe auf ${S('AB')} ein. Sie endet im Punkt ${S('D')}. Berechne ${kurz?`die Länge von ${S('AB')}`:`ihre Länge ${S('CD')}`}. Runde auf zwei Nachkommastellen, wenn es nötig ist.`;
    const T=(kurz?'\\cos ':'\\sin ')+W(w),wo=`Das Dreieck ${S('ADC')} hat bei ${S('D')} einen rechten Winkel. ${S('AC')} ist die Hypotenuse.`;
    return {q,sol:kurz?['Das Dreieck ist gleichschenklig. Die Höhe halbiert die Seite '+S('AB')+'.',wo,S(T+'='+fr('AD',L(s))+STR+'\\cdot '+L(s)),S('AD='+L(s)+'\\cdot '+T),S('AB=2\\cdot AD'),S('AB=2\\cdot '+L(s)+'\\cdot '+T+gl(2*ad)+E(2*ad)),`Die Seite ${S('AB')} ist ${S(N(2*ad))} cm lang.`]
        :[wo,S(T+'='+fr('CD',L(s))+STR+'\\cdot '+L(s)),S('CD='+L(s)+'\\cdot '+T+gl(h)+E(h)),`Die Höhe ${S('CD')} ist ${S(N(h))} cm lang.`],
      bild:{abc:[w,w],hoehe:kurz?'':'h',s:{B:[s+' cm','geg'],A:[s+' cm','geg'],...(kurz?{C:['?','ges',klar(N(2*ad))+' cm']}:{})},h:kurz?null:['?','ges',klar(N(h))+' cm'],g:{A:['α = '+w+'°','geg']}},giv:{ges:kurz?'AB':'CD',erg:kurz?2*ad:h}};
  }
  const aussen=d===2,h=R.int(2,20),b=aussen?R.pick([25,30,35]):R.pick([30,35,40,50,55,60,65]),a=aussen?180-R.pick([55,60,65,70,75]):R.pick([45,45,30,40,50,60,70]),ai=aussen?180-a:a;
  const p=h/TRIG.tan(ai),q=h/TRIG.tan(b),erg=aussen?q-p:p+q;if(a===b||[p,q,erg].some(nah)||rund(aussen?rund(q)-rund(p):rund(p)+rund(q))!==rund(erg)||erg<1||a+b>147)return null;
  const teil=(n,w,v)=>[S('\\tan '+W(w)+'='+fr(L(h),n)+STR+'\\cdot '+n),S(n+'\\cdot \\tan '+W(w)+'='+L(h)+TEIL+'\\tan '+W(w)),S(n+'='+fr(L(h),'\\tan '+W(w))+gl(v)+E(v))];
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
/* Gezeichnete Winkel vor der Lösung: stumpf nur, was in der Aufgabe schon als stumpf gegeben ist */
const vorWinkel=(e,stumpf)=>e.map((x,i)=>stumpf?(x===stumpf?112:e.indexOf(stumpf)===(i+1)%3?36:32):[56,50,74][i]);
const bildC=(e,w,o)=>{if(!o.aussen){const m=e.find(x=>w[x]>90);if(m)e=[...e.filter(x=>x!==m),m]}      // Der stumpfe Winkel kommt nach oben, dort hat sein Text Platz
  return {allg:e,w:e.map(x=>w[x]),vor:vorWinkel(e,o.stumpf),...o}};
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
      bild:{allg:[p,q,o],w:[56,50,74],vor:[56,50,74],s:{[o]:[u,'geg'],[q]:[v,'geg']},g:{[p]:[U[h],'geg'],[q]:[U[k],'geg'],[o]:['?','ges','']}},giv:{}};
  }
  const [p,q]=R.f()<.5?[x,y]:[y,x],o=e.find(u=>u!==p&&u!==q),n=R.pick(['\\delta','\\varphi','\\varepsilon']);
  return {q:`Stelle den Sinussatz mit dem Nebenwinkel auf und begründe.\nIm Dreieck ${S('ABC')} ist ${S(n)} der Nebenwinkel von ${S(g(p))}. In der Gleichung sollen nur ${S(s(q))}, ${S(s(p))}, ${S(g(q))} und ${S(n)} vorkommen.`,
    sol:[`Winkel und Nebenwinkel ergeben zusammen ${S(W(180))}.`,S(g(p)+'='+W(180)+'-'+n),`Zu beiden Winkeln bei ${S(p)} gehören dieselbe Höhe und dieselbe Seite. Deshalb ist ihr Sinus gleich.`,S('\\sin '+g(p)+'=\\sin('+W(180)+'-'+n+')=\\sin '+n),S(fr(s(q),'\\sin '+g(q))+'='+fr(s(p),'\\sin '+n))],
    bild:{allg:[o,p,q],w:[56,50,74],vor:[56,50,74],s:{[p]:[s(p),'geg'],[q]:[s(q),'geg']},g:{[q]:[UNI[g(q)],'geg']},aussen:[p,UNI[n]]},giv:{}};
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
  const stumpf=d<2&&a>90?x:d===1&&w[z]>90?z:0;
  return {q:`Berechne die gesuchte Länge. Runde auf zwei Nachkommastellen.\nIm Dreieck ${S('ABC')} gilt ${angabe}. Gesucht ist die Länge von ${S(s(y))}.`,
    sol:[...(d===2?nebenSatz(x,a):[]),...(d===1?[`Gegenüber von ${S(s(y))} liegt ${S(g(y))}. Die Winkelsumme liefert:`,S(g(y)+'='+W(180)+'-'+W(a)+'-'+W(w[z])+'='+W(b))]:[]),
      S(fr(s(y),'\\sin '+g(y))+'='+fr(s(x),'\\sin '+g(x))),S(fr(s(y),SIN(b))+'='+fr(L(v),SIN(a))+STR+'\\cdot '+SIN(b)),S(s(y)+'='+fr(L(v)+'\\cdot '+SIN(b),SIN(a))+gl(erg)+E(erg)),`Die Seite ${S(s(y))} ist ${S(N(erg))} cm lang.`],
    bild:bildC(d===2?[z,x,y]:e,w,{stumpf,s:{[x]:[ks(x,v),'geg'],[y]:[s(y)+' = ?','ges',s(y)+' = '+klar(N(erg))+' cm']},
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
  const b1=Math.asin(q)/RAD,erg=d===2?180-b1:b1,rest=180-w-erg;if(nahe(b1)||rest<8||b1<12||d<2&&b1>85||d===2&&b1<54)return null;
  const [u,v]=[x,y].sort(),len={[x]:a,[y]:b};
  return {q:`Berechne den gesuchten Winkel. Prüfe, ob er passt. Runde auf zwei Nachkommastellen.\nIm Dreieck ${S('ABC')} gilt ${S(s(u)+'='+L(len[u]))}, ${S(s(v)+'='+L(len[v]))} und ${S(g(x)+'='+W(w))}. ${d===2?`Der Winkel ${S(g(y))} ist stumpf. `:''}Gesucht ist ${S(g(y))}.`,
    sol:[...sinusZeilen(x,y,a,b,w),...kandidaten(y,a,b,w,b1),...(d===2?[NURSPITZ,`${S(g(y))} ist stumpf, also gilt der zweite Wert.`]:[`Passt ${S(g(y)+'_2')} zu ${S(g(x))}?`,summe(w,b1,1),`Das ist mehr als ${S(W(180))}. Also gilt nur der erste Wert.`]),`Der Winkel ${S(g(y))} ist ${S(WE(erg))} groß.`],
    bild:bildC([x,y,z],{[x]:w,[y]:erg,[z]:rest},{stumpf:d===1?x:d===2?y:0,s:{[x]:[ks(x,a),'geg'],[y]:[ks(y,b),'geg']},g:{[x]:[kg(x,w),'geg'],[y]:[UNI[g(y)]+' = ?','ges',UNI[g(y)]+' = '+klar(N(erg))+'°']}}),giv:{ges:g(y),erg}};
}
/* ---- C04 · Kein, ein oder zwei Dreiecke? Auf dem Bild fehlt die Ecke y, damit es die Anzahl nicht verrät ---- */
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
      return [`Fall ${S(s(x)+'='+L(a))}:`,B,...(a<h?['Ein Sinuswert ist nie größer als '+S(1)+'. Es gibt kein Dreieck.']:a===h?[`Nur ${S(g(y)+'='+W(90))} hat diesen Sinuswert. Es gibt genau ein Dreieck.`]
        :[`Möglich wären ${S(g(y)+'_1='+W(30))} und ${S(g(y)+'_2='+W(150))}.`,S(W(30)+'+'+W(150)+'='+W(180)),`Für den dritten Winkel bliebe nichts übrig. Es gibt genau ein Dreieck mit ${S(g(y)+'='+W(30))}.`])]};
    return {q:`Untersuche beide Fälle ohne Taschenrechner. Es gilt ${S(SIN(30)+'=0{,}5')}.\nIm Dreieck ${S('ABC')} sind ${S(g(x)+'='+W(30))} und ${S(s(y)+'='+L(b))} gegeben. Vergleiche die Fälle ${S(s(x)+'='+L(a1))} und ${S(s(x)+'='+L(a2))}. Bestimme jeweils alle möglichen Winkel ${S(g(y))} und begründe, wie viele Dreiecke es gibt.`,
      sol:[S('\\sin '+g(y)+'='+fr(s(y)+'\\cdot \\sin '+g(x),s(x))),...fall(a1),...fall(a2)],
      bild:{allg:[x,y,z],w:[30,50,100],vor:[36,52,92],offen:{lang:.42},s:{[x]:[s(x)+' = ?','ges'],[y]:[ks(y,b),'geg']},g:{[x]:[kg(x,30),'geg']},faelle:[a1,a2].flatMap(a=>zeig(a,b,30,anz(a),a===h?90:30,0))},giv:{anz:[a1,a2].map(anz)}};
  }
  const n=d?(k?2:R.int(0,1)):k,w=!d&&R.f()<.4?30:winkelZahl(R,22,65),a=R.int(3,20),b=R.int(4,24),q=b*SW(w)/a,b1=q<1?Math.asin(q)/RAD:0;
  if(n===0?q<1.08||q>2.4||nahe(q):q>.97||q<.25||nahe(b1)||(n===1?b>=a:b<=a||180-b1-w>167||180-w-(180-b1)<11))return null;
  const [u,v]=[x,y].sort(),len={[x]:a,[y]:b};
  return {q:`${d?`Bestimme alle möglichen Winkel ${S(g(y))}. Wie viele verschiedene Dreiecke gibt es? Begründe. Runde auf zwei Nachkommastellen.`:'Untersuche mit dem Sinussatz, wie viele verschiedene Dreiecke es gibt. Begründe.'}\nIm Dreieck ${S('ABC')} sollen ${S(s(u)+'='+L(len[u]))}, ${S(s(v)+'='+L(len[v]))} und ${S(g(x)+'='+W(w))} gelten.`,
    sol:[...sinusZeilen(x,y,a,b,w),...(n?[...kandidaten(y,a,b,w,b1),...(n===2?[NURSPITZ,summe(w,b1),summe(w,b1,1),`Beide Summen sind kleiner als ${S(W(180))}. Beide Winkel sind möglich.`]:[summe(w,b1,1),`Das ist mehr als ${S(W(180))}. ${S(g(y)+'_2')} ist nicht möglich.`])]
      :[S('\\sin '+g(y)+'='+sinusBruch(a,b,w)+gl(q)+N(q)),'Ein Sinuswert ist nie größer als '+S(1)+'.']),`Es gibt ${ANZ[n]} Dreieck${n===2?'e':''}.`],
    bild:{allg:[x,y,z],w:[w,50,130-w],vor:[MT_form(w),52,128-MT_form(w)],offen:{lang:.42},s:{[x]:[ks(x,a),'geg'],[y]:[ks(y,b),'geg']},g:{[x]:[kg(x,w),'geg']},faelle:zeig(a,b,w,n,b1,1)},giv:{anz:[n]}};
}
const MT_form=w=>w<40?36:w<=50?44:54;
const BAU={A01:a01,A02:a02,A03:a03,A06:a06,B01:b01,B02:b02,B03:b03,B04:b04,B06:b06,C01:c01,C02:c02,C03:c03,C04:c04};
/* i = laufende Variante (a, b, …), damit auf einem Blatt nicht immer dieselbe Form steht */
function task(R,typ,d,i=R.int(0,59)){
  for(let n=0;n<5000;n++){const t=BAU[typ](R,d,i);if(t)return {typ,...t}}
  throw Error('keine Aufgabe gefunden: '+typ+' '+d);
}
/* „Gemischt“ wechselt zwischen den Bereichen, ein Bereich zwischen seinen Typen */
function folge(R,choice,n){
  const one=types[choice-blocks.length];
  if(one)return Array(n).fill(one);
  const da=choice?[choice]:[...new Set(types.map(t=>t.block))],out=[],vorrat={};let runde=[];
  while(out.length<n){
    if(!runde.length)runde=R.shuffle(da);
    const b=runde.pop();
    if(!vorrat[b]?.length)vorrat[b]=R.shuffle(types.filter(t=>t.block===b));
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
      if(seen.has(key)&&versuch<300)continue;
      lauf[b.id]++;seen.add(key);items.push(t);
    }
    groups.push({typ:b.id,title:b.name,items});
  }
  const G=R.shuffle(['T1','T3','T11']),basics=Array.from({length:Math.ceil(n/4)+3},(_,i)=>TT.grund(R,G[i%3],s.d,{v:'x',noGap:true}));
  return {code,groups,grund:basics.slice(0,-3),mehr:basics.slice(-3)};
}
return {types,byId,tipp,mitTr,blocks,KERN,CNT,VAR,encode,decode,makeSheet,oneTask:(typ,d,seed)=>task(TT.makeRng(seed),typ,d)};
})();
if(typeof module!=='undefined')module.exports=MT;
