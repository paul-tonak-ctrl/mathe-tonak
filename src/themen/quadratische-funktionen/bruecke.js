// Skizze zur Durchfahrt (H07). Regeln für alle Skizzen stehen in AGENTS.md unter „Skizzen zu Sachaufgaben“.
// Ohne fertig: Planfigur. Waagerecht stimmen die Verhältnisse, der Transport ist immer gleich niedrig gezeichnet,
// damit das Bild nicht verrät, ob er passt. Die gesuchten Bogenhöhen stehen als „? m“ über den Kanten.
// Mit fertig: maßstäbliche Höhen und die berechneten Werte.
function brueckenMasse(b){
  const hoehe=x=>b.hoehe*(1-((x-b.mitte)/b.halb)**2);
  const l=hoehe(b.links),r=hoehe(b.rechts),eng=Math.min(l,r);
  return {l,r,frei:eng-b.fahrzeug,seite:Math.abs(l-r)<1e-9?'beide':l<r?'links':'rechts'};
}
function brueckenBild(b,fertig){
  const {C,z,t,hoch,strich,punkt,G,S}=MTZ,m=brueckenMasse(b);
  const X=x=>MTZ.X((x-b.mitte)/b.halb),Y=h=>G-S*h/b.hoehe;
  const L=X(b.links),R=X(b.rechts),yl=Y(m.l),yr=Y(m.r),weit=R-L>=96;
  const top=fertig?Y(b.fahrzeug):G-Math.min(62,.6*(G-Math.max(yl,yr)));
  // Nur die Breite ist gegeben (Standard): Die Kanten sind dann mit gesucht.
  const offen=b.breite&&!fertig;
  // Kanten nah beieinander: Beschriftung nach außen setzen
  const kante=(x,y,w,h,links)=>{
    const a=weit?'middle':links?'end':'start',u=weit?x:x+(links?7:-7);
    return strich(x,G,x,y,C.rot,3)+punkt(x,y,C.rot)+t(x+(links?-7:7),y-9,(fertig?z(h):'?')+' m',{a:links?'end':'start',f:1,c:C.rot})
      +strich(x,G,x,G+7,C.boden,2)+t(u,G+22,'x = '+(offen?'?':z(w)),offen?{a,f:1,c:C.rot}:{a})+t(u,G+40,links?'linke Kante':'rechte Kante',{a,g:15,c:C.grau});
  };
  const rad=x=>`<rect x="${MTZ.r(x)}" y="${G-9}" width="11" height="9" rx="2" fill="${C.boden}"/>`;
  const platz=b.mitte-b.links>b.rechts-b.mitte?R+17:L-17;            // Höhenmaß auf der freieren Seite
  const mass=weit?[L+20,L+29,'start']:[platz,platz+(platz>R?8:-8),platz>R?'start':'end'];
  const sagen=`Brückenbogen von vorn, darunter der Transport ${offen?`, ${z(b.breite)} m breit und genau in der Mitte,`:`zwischen x = ${z(b.links)} und x = ${z(b.rechts)},`} ${z(b.fahrzeug)} m hoch. `
    +(fertig?`Bogenhöhe links ${z(m.l)} m, rechts ${z(m.r)} m.`:'Gesucht sind die Bogenhöhen über der linken und der rechten Kante.');
  return MTZ.svg(b.breite?266:b.abstand?256:232,sagen,MTZ.bogen()
    +`<rect x="${MTZ.r(L)}" y="${MTZ.r(top)}" width="${MTZ.r(R-L)}" height="${MTZ.r(G-top)}" fill="#bfe3dc" fill-opacity=".8" stroke="${C.gruen}" stroke-width="2"/>`
    +rad(L+6)+rad(R-17)+MTZ.achse()+kante(L,yl,b.links,m.l,true)+kante(R,yr,b.rechts,m.r,false)
    +(b.breite?strich(L,G+46,L,G+60,C.gruen,1.5)+strich(R,G+46,R,G+60,C.gruen,1.5)+MTZ.quer(G+53,L,R,C.gruen)+t((L+R)/2,G+74,z(b.breite)+' m',{a:'middle',f:1,c:C.gruen,w:1}):'')
    +(b.abstand?t(22,G+64,'nach oben frei: '+(fertig?z(m.frei)+' m, ':'')+'mindestens '+z(b.abstand)+' m',{c:C.gruen,f:1,g:15}):'')
    +hoch(mass[0],top,G,C.gruen)+t(mass[1],weit?(top+G)/2+6:G-13,z(b.fahrzeug)+' m',{a:mass[2],f:1,c:C.gruen,w:1}));
}
const brueckenText=b=>MTZ.text(b.breite?'die Breite und die Höhe des Transports. Er fährt genau in der Mitte.':'die Höhe des Transports und die Lage seiner beiden Kanten'+(b.abstand?', dazu der Abstand, der nach oben frei bleiben muss.':'.'),
  (b.breite?'die x-Werte der beiden Kanten und ':'')+'die Höhe des Bogens genau über jeder Kante. Setze dafür beide x-Werte in die Gleichung ein.',
  b.breite?'Wie weit ist es von der Mitte bis zu jeder Kante?':'Welche der beiden Höhen entscheidet, ob der Transport '+(b.abstand?'genug Abstand hat?':'durchpasst?'),
  'Die Höhen sind nicht maßstabsgetreu. Ob der Transport passt, zeigt erst deine Rechnung.');
