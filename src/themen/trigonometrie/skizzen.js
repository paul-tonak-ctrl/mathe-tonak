/* Skizzen zu Trigonometrie (#4), gezeichnet vom Baustein MTDR. Beschreibung von t.bild: Kopf von gen.js.
   bilderT(t, fertig): Dreiecke für MTDR. blattT: Bild auf dem Arbeitsblatt (null, wenn das Skizzieren zur Aufgabe gehört). skizzeT: farbig mit Text für die Hilfe.
   Vor der Lösung stimmen die Winkel nur ungefähr (höchstens 10° daneben) und taugen nicht zum Nachmessen, danach genau (sehr spitze werden etwas geöffnet).
   Ist die Winkelart selbst gefragt, steht in bild.vor eine neutrale Form. */
function bilderT(t,fertig){
  const b=t.bild,offen=w=>Math.max(22,Math.min(68,w)),wie=x=>x&&{t:fertig&&x[2]!==undefined?x[2]:x[0],art:x[1],...(fertig&&x[3]?{laengs:1}:{})},form=w=>fertig?Math.min(offen(w),b.aussen?62:68):MTDR.form(w);
  if(b.paar){
    const ort={sin:[0,1],cos:[2,1],tan:[0,2]}[b.fn],cm=v=>(Number.isInteger(v)?v:v.toFixed(2).replace('.',','))+' cm';
    const winkel=([z,n])=>(b.fn==='sin'?Math.asin(z/n):b.fn==='cos'?Math.acos(z/n):Math.atan2(z,n))*180/Math.PI;
    const eins=(v,w,L,s,g)=>({ecken:['','',''],w:[w,90,90-w],recht:1,laenge:L,seiten:{[ort[0]]:s[0],[ort[1]]:s[1]},winkel:{0:g}});
    if(b.hilfe&&!fertig){const n={sin:['Gegenkathete','Hypotenuse'],cos:['Ankathete','Hypotenuse']}[b.fn];return [eins(b.paar[0],33,1,n.map(x=>({t:x,art:'geg',laengs:1})),{t:'?',art:'ges'})]}
    const w=b.paar.map(winkel),L=b.paar.map((p,i)=>(b.fn==='cos'?p[0]:b.fn==='tan'?p[1]:p[1]*Math.cos(w[i]*Math.PI/180)));
    return b.paar.map((p,i)=>eins(p,b.hilfe?w[i]:form(w[0]),b.hilfe?L[i]/L[0]:i?Math.min(b.k,1.6):1,p.map(v=>({t:cm(v),art:'geg'})),b.hilfe?{t:'αβ'[i],art:'ges'}:{t:b.g[0],art:b.g[1]}));
  }
  if(b.allg){                                               // beliebiges Dreieck
    if(b.faelle&&fertig)return b.faelle.map(q=>{
const [x,y,z]=q.w.map(v=>v*Math.PI/180);return {ecken:q.offen?[q.allg[0],'',q.allg[2]]:q.zweite?[q.allg[0],q.allg[1]+'₁',q.allg[2]]:q.allg,w:q.w,...(q.zweite?{zweite:q.allg[1]+'₂'}:{}),...(Math.abs(q.w[1]-90)<1e-9?{recht:1}:{}),offen:q.offen,laenge:q.offen?1:Math.sin(z)/Math.sin(y),seiten:{0:wie(q.s[q.allg[0]]),1:wie(q.s[q.allg[1]])},winkel:{0:wie(q.g[q.allg[0]]),1:q.offen?undefined:wie(q.g[q.allg[1]])}}});
    let w=fertig?b.w.slice():b.vor||MTDR.grob(b.w);const eng=w.map(v=>Math.max(24,v)),zu=eng.reduce((x,y)=>x+y)-180;     // sehr spitze Winkel etwas öffnen
    if(zu>0){const m=eng.indexOf(Math.max(...eng));eng[m]-=zu}
    const alle=o=>Object.fromEntries(b.allg.map((x,i)=>[i,wie(o[x])]).filter(([,v])=>v&&(v.t||v.art==='ges'&&!fertig&&v.t!=='')));
    const recht=fertig?eng.findIndex(v=>Math.abs(v-90)<1e-9):-1;
    return [{ecken:b.offen?[b.allg[0],'',b.allg[2]]:b.allg,w:eng,offen:b.offen,...(recht>=0?{recht}:{}),seiten:alle(b.s),winkel:alle(b.g),...(b.aussen?{aussen:{bei:b.allg.indexOf(b.aussen[0]),von:0,t:b.aussen[1],art:'geg'}}:{})}];
  }
  if(b.abc){
    const [a,c]=b.abc,[x,y]=fertig?[a>90?a:offen(a),a>90?Math.max(24,c):offen(c)]:MTDR.grob([a,c,180-a-c]);
    const h=fertig||b.hoehe,s=x=>b.s[x]&&{...wie(b.s[x]),...(x==='C'&&h?{mass:1}:{})};
    return [{ecken:['A','B','C'],w:[x,y,180-x-y],seiten:{0:s('A'),1:s('B'),2:s('C')},winkel:{0:wie(b.g.A),1:wie(b.g.B)},
      ...(h?{hoehe:{von:2,fuss:'D',...(b.h?wie(b.h):{}),teile:fertig&&a<90&&a+c<110&&Math.max(a,c)<58&&b.teile?b.teile.map(t=>({t})):[]}}:{})}];
  }
  const [x,r,y]=b.e,g=form(b.w),zu=o=>({0:wie(o[x]),1:wie(o[r]),2:wie(o[y])}),w=zu(b.g||{});
  Object.keys(w).forEach(i=>{if(w[i]&&b.aussen&&!w[i].t)w[i]=undefined});
  return [{ecken:b.e,w:[g,90,90-g],recht:1,dreh:b.dreh,spiegel:b.spiegel,seiten:zu(b.s||{}),winkel:w,...(b.aussen?{aussen:{bei:b.e.indexOf(b.aussen[0]),von:1,t:b.aussen[1],art:'geg'}}:{})}];
}
const SAGT={A01:'Dreieck mit rechtem Winkel und einem markierten spitzen Winkel',A02:'Rechtwinkliges Dreieck mit markiertem Winkel',A03:'Zwei rechtwinklige Dreiecke mit gleichem Winkel',A06:'Rechtwinkliges Dreieck mit den Angaben aus der Aufgabe',C04:'Winkel und zwei Seiten, die Lage der dritten Ecke ist offen',B06:'Dreieck ABC mit den Angaben aus der Aufgabe'};
/* mm: Höhe des Bilds auf dem Blatt, wächst mit dem freien Platz (BILD_MM bis 60), Mindesthöhe je Typ: darunter stoßen Texte aneinander */
const BILD_MM=(typ,d)=>({A01:[30,40,30],A03:[40,30,30],B03:[30,30,45],B06:[35,45,45],C02:[30,40,30],C03:[30,40,45],D05:[40,40,40]})[typ]?.[d]||30;
function blattT(t,fertig,mm){
  return t.bild.hilfe?null:MTDR.svg(bilderT(t,fertig),{blatt:true,fertig,hoehe:4*(mm||45),sagen:SAGT[t.typ]||(t.bild.allg?'Dreieck':'Rechtwinkliges Dreieck')+' mit den Angaben aus der Aufgabe'});
}
/* [gegeben, gesucht, überlege dann] */
const SKT={
  A01:['der rechte Winkel und der Winkel, von dem du ausgehst.','die Rollen der drei Seiten.','Welche Seite berührt den rechten Winkel nicht?'],
  A02:['der markierte Winkel.','ein Bruch aus zwei Seiten.','Welche Rolle haben die Seiten von diesem Winkel aus?'],
  A03:['in beiden Dreiecken derselbe Winkel und je zwei Seiten.','das Verhältnis der beiden Seiten.','Welche Seite steht oben im Bruch?'],
  A06:['die Größen aus dem Aufgabentext.','der erste falsche Schritt.','Welche Rechnung würdest du selbst aufschreiben?'],
  B01:['die Hypotenuse und ein Winkel.','eine Kathete.','Liegt die gesuchte Seite am Winkel oder ihm gegenüber?'],
  B02:['eine Kathete und ein Winkel.','die Hypotenuse.','Liegt die gegebene Seite am Winkel oder ihm gegenüber?'],
  B03:['eine Kathete und ein Winkel.','die andere Kathete.','Welche der beiden Katheten liegt am Winkel?'],
  B04:['zwei Seiten.','der Winkel.','Welche Rollen haben die beiden Seiten von diesem Winkel aus?'],
  B06:['die Größen aus dem Aufgabentext.','die Länge mit dem Fragezeichen.','In welchem rechtwinkligen Dreieck kommt sie vor?'],
  C01:['die Namen der Seiten und Winkel.','das, was in der Gleichung noch fehlt.','Welche Seite liegt welchem Winkel gegenüber?'],
  C02:['eine Seite und zwei Winkel.','die Länge der Seite mit dem Fragezeichen.','Bei welcher Seite kennst du auch den Winkel gegenüber?'],
  C03:['zwei Seiten und ein Winkel, der einer davon gegenüberliegt.','der Winkel mit dem Fragezeichen.','Kann dieser Winkel stumpf sein?'],
  C04:['ein Winkel und zwei Seiten.','die Lage der dritten Ecke.','Drehe die gestrichelte Seite in Gedanken. Trifft ihr Ende die untere Gerade?'],
  D01:['zwei Seiten und der Winkel dazwischen.','die dritte Seite.','Welche Seite steht in der Gleichung allein?'],
  D02:['alle drei Seiten.','ein Winkel.','Welche Seite liegt ihm gegenüber?'],
  D03:['alle drei Seiten.','die Art des größten Winkels.','Bei welcher Seite musst du suchen?'],
  D04:['die Größen aus dem Aufgabentext.','der Weg zur Größe mit dem Fragezeichen.','Kennst du zu einer Seite auch den Winkel gegenüber?'],
  D05:['die Größen aus dem Aufgabentext.','alle Größen mit Fragezeichen.','Was kannst du als Erstes berechnen?'],
  D07:['die Größen aus dem Aufgabentext.','die Größe mit dem Fragezeichen.','Was kennst du bei jeder Seite: die Länge, den Winkel gegenüber oder beides?']
};
function skizzeT(t,fertig){
  let [g,s,d]=SKT[t.typ];const b=t.bild;
  if(t.typ==='A03'&&b.hilfe)[g,s,d]=['die beiden Seiten, um die es geht.','was mit dem Winkel passiert.','Zeichne ein zweites Dreieck mit den neuen Längen daneben. Sieht der Winkel noch gleich aus?'];
  if(t.typ==='B03'&&b.aussen)[g,d]=['eine Kathete und der Außenwinkel.','Wie groß ist der Winkel im Dreieck direkt daneben?'];
  if(t.typ==='B06'&&!b.hoehe)d='Zeichne die Höhe von C aus selbst ein. Wo entsteht ein rechter Winkel?';
  if(t.typ==='C02'&&b.aussen)d='Wie groß ist der Winkel im Dreieck direkt neben dem Nebenwinkel?';
  if((t.typ==='D01'||t.typ==='D05')&&b.aussen)[g,d]=['zwei Seiten und ein Nebenwinkel.','Wie groß ist der Winkel im Dreieck direkt daneben?'];
  if(t.typ==='D02'&&!t.giv.erg)[s,d]=['der größte Winkel.','Welche Seite ist die längste? Achte auf die Einheiten.'];
  if(t.typ==='D03'&&b.s[b.allg[2]][1]==='ges')[g,s,d]=['zwei Seiten.','die dritte Seite bei einem rechten Winkel.','Wie ändert sich diese Seite, wenn du den Winkel weiter öffnest?'];
  if(t.typ==='C01'&&b.aussen)[g,s,d]=['zwei Seiten, ein Winkel und ein Nebenwinkel.','die Gleichung mit diesen vier Größen.','Welchen Winkel im Dreieck ersetzt der Nebenwinkel?'];
  if(t.typ==='A01'&&b.e&&!t.bild.s[b.e[1]])[g,s]=['der rechte Winkel und die beiden spitzen Winkel.','die Rolle der Seite mit dem Fragezeichen.'];
  const hinweis=fertig?(t.typ==='C04'?(t.giv.anz.length>1?'Links steht der erste Fall, rechts der zweite. ':'')+(t.giv.anz.includes(0)?'Wo kein Dreieck entsteht, reicht die gestrichelte Seite nicht bis zur Geraden. ':'')+(t.giv.anz[0]===2?`Dieselbe Seite trifft die untere Gerade an zwei Stellen. Es gibt also das Dreieck mit der Ecke ${b.allg[1]}₁ und das mit der Ecke ${b.allg[1]}₂.`:''):t.typ==='A03'&&b.hilfe?'Die Winkel α und β sind verschieden groß. Deshalb ändert sich das Verhältnis.':'Hier sind die Ergebnisse eingetragen.'):t.typ==='C04'?'Die Skizze ist nicht maßstabsgetreu. Die gestrichelte Seite ist mit Absicht nicht zu Ende gezeichnet.':'';
  return {svg:MTDR.svg(bilderT(t,fertig),{fertig,hoehe:t.typ==='B06'?190:176,sagen:SAGT[t.typ]||(t.bild.allg?'Dreieck':'Rechtwinkliges Dreieck')+' mit den Angaben aus der Aufgabe'}),text:MTDR.text(g,s,fertig?'':d,hinweis)};
}
if(typeof module!=='undefined')module.exports={bilderT,blattT,skizzeT,BILD_MM};
