/* Skizzen zu Trigonometrie (#4), gezeichnet vom Baustein MTDR. Beschreibung von t.bild: Kopf von gen.js.
   bilderT(t, fertig): Dreiecke für MTDR. blattT: Bild auf dem Arbeitsblatt (null, wenn das Skizzieren zur Aufgabe gehört). skizzeT: farbig mit Text für die Hilfe.
   Vor der Lösung ist die Form fest und taugt nicht zum Nachmessen, danach stimmen die Winkel (sehr spitze werden etwas geöffnet). */
function bilderT(t,fertig){
  const b=t.bild,offen=w=>Math.max(22,Math.min(68,w)),wie=x=>x&&{t:fertig&&x[2]!==undefined?x[2]:x[0],art:x[1],...(fertig&&x[3]?{laengs:1}:{})},form=w=>fertig&&!b.aussen?offen(w):b.fest?37:b.aussen&&w>50?47:MTDR.form(w);
  if(b.paar){
    const ort={sin:[0,1],cos:[2,1],tan:[0,2]}[b.fn],cm=v=>(Number.isInteger(v)?v:v.toFixed(2).replace('.',','))+' cm';
    const winkel=([z,n])=>(b.fn==='sin'?Math.asin(z/n):b.fn==='cos'?Math.acos(z/n):Math.atan2(z,n))*180/Math.PI;
    const eins=(v,w,L,s,g)=>({ecken:['','',''],w:[w,90,90-w],recht:1,laenge:L,seiten:{[ort[0]]:s[0],[ort[1]]:s[1]},winkel:{0:g}});
    if(b.hilfe&&!fertig){const n={sin:['Gegenkathete','Hypotenuse'],cos:['Ankathete','Hypotenuse']}[b.fn];return [eins(b.paar[0],33,1,n.map(x=>({t:x,art:'geg',laengs:1})),{t:'?',art:'ges'})]}
    const w=b.paar.map(winkel),L=b.paar.map((p,i)=>(b.fn==='cos'?p[0]:b.fn==='tan'?p[1]:p[1]*Math.cos(w[i]*Math.PI/180)));
    return b.paar.map((p,i)=>eins(p,b.hilfe?w[i]:form(w[0]),b.hilfe?L[i]/L[0]:i?Math.min(b.k,1.6):1,p.map(v=>({t:cm(v),art:'geg'})),b.hilfe?{t:'αβ'[i],art:'ges'}:{t:b.g[0],art:b.g[1]}));
  }
  if(b.abc){
    const [a,c]=b.abc;let x=a>90?(fertig?a:118):form(a),y=a>90?(fertig?Math.max(24,c):30):form(c);if(!fertig&&x===y&&a!==c){if(a>c)x+=9;else y+=9}
    const h=fertig||b.hoehe,s=x=>b.s[x]&&{...wie(b.s[x]),...(x==='C'&&h?{mass:1}:{})};
    return [{ecken:['A','B','C'],w:[x,y,180-x-y],seiten:{0:s('A'),1:s('B'),2:s('C')},winkel:{0:wie(b.g.A),1:wie(b.g.B)},
      ...(h?{hoehe:{von:2,fuss:'D',...(b.h?wie(b.h):{}),teile:fertig&&a<90&&a+c<110&&Math.max(a,c)<58&&b.teile?b.teile.map(t=>({t})):[]}}:{})}];
  }
  const [x,r,y]=b.e,g=form(b.w),zu=o=>({0:wie(o[x]),1:wie(o[r]),2:wie(o[y])}),w=zu(b.g||{});
  Object.keys(w).forEach(i=>{if(w[i]&&b.aussen&&!w[i].t)w[i]=undefined});
  return [{ecken:b.e,w:[g,90,90-g],recht:1,dreh:b.dreh,spiegel:b.spiegel,seiten:zu(b.s||{}),winkel:w,...(b.aussen?{aussen:{bei:b.e.indexOf(b.aussen[0]),von:1,t:b.aussen[1],art:'geg'}}:{})}];
}
const SAGT={A01:'Dreieck mit rechtem Winkel und einem markierten spitzen Winkel',A02:'Rechtwinkliges Dreieck mit markiertem Winkel',A03:'Zwei rechtwinklige Dreiecke mit gleichem Winkel',A06:'Rechtwinkliges Dreieck mit den Angaben aus der Aufgabe',B06:'Dreieck ABC mit den Angaben aus der Aufgabe'};
/* mm: Höhe des Bilds auf dem Blatt, wächst mit dem freien Platz (BILD_MM bis 60), Mindesthöhe je Typ: darunter stoßen Texte aneinander */
const BILD_MM=(typ,d)=>({A01:[30,40,30],A03:[40,30,30],B03:[30,30,45],B06:[35,45,45]})[typ]?.[d]||30;
function blattT(t,fertig,mm){
  return t.bild.hilfe?null:MTDR.svg(bilderT(t,fertig),{blatt:true,fertig,hoehe:4*(mm||45),sagen:SAGT[t.typ]||'Rechtwinkliges Dreieck mit den Angaben aus der Aufgabe'});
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
  B06:['die Größen aus dem Aufgabentext.','die Länge mit dem Fragezeichen.','In welchem rechtwinkligen Dreieck kommt sie vor?']
};
function skizzeT(t,fertig){
  let [g,s,d]=SKT[t.typ];const b=t.bild;
  if(t.typ==='A03'&&b.hilfe)[g,s,d]=['die beiden Seiten, um die es geht.','was mit dem Winkel passiert.','Zeichne ein zweites Dreieck mit den neuen Längen daneben. Sieht der Winkel noch gleich aus?'];
  if(t.typ==='B03'&&b.aussen)[g,d]=['eine Kathete und der Außenwinkel.','Wie groß ist der Winkel im Dreieck direkt daneben?'];
  if(t.typ==='B06'&&!b.hoehe)d='Zeichne die Höhe von C aus selbst ein. Wo entsteht ein rechter Winkel?';
  if(t.typ==='A01'&&b.e&&!t.bild.s[b.e[1]])[g,s]=['der rechte Winkel und die beiden spitzen Winkel.','die Rolle der Seite mit dem Fragezeichen.'];
  const hinweis=fertig?(t.typ==='A03'&&b.hilfe?'Die Winkel α und β sind verschieden groß. Deshalb ändert sich das Verhältnis.':'Hier sind die Ergebnisse eingetragen.'):'';
  return {svg:MTDR.svg(bilderT(t,fertig),{fertig,hoehe:t.typ==='B06'?190:176,sagen:SAGT[t.typ]||'Rechtwinkliges Dreieck mit den Angaben aus der Aufgabe'}),text:MTDR.text(g,s,fertig?'':d,hinweis)};
}
if(typeof module!=='undefined')module.exports={bilderT,blattT,skizzeT,BILD_MM};
