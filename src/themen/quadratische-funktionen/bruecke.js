// Skizze zur Durchfahrt (H07). Regeln für alle Skizzen stehen in AGENTS.md unter „Skizzen zu Sachaufgaben“.
// Ohne fertig: Planfigur. Waagerecht stimmen die Verhältnisse, der Transport ist immer gleich niedrig gezeichnet,
// damit das Bild nicht verrät, ob er passt. Die gesuchten Bogenhöhen stehen als „? m“ über den Kanten.
// Mit fertig: maßstäbliche Höhen und die berechneten Werte.
function brueckenMasse(b){
  const hoehe=x=>b.hoehe*(1-((x-b.mitte)/b.halb)**2);
  const l=hoehe(b.links),r=hoehe(b.rechts),eng=Math.min(l,r);
  return {l,r,frei:eng-b.fahrzeug,seite:Math.abs(l-r)<1e-9?'beide':l<r?'links':'rechts'};
}
const brueckenZahl=n=>String(+n.toFixed(4)).replace('.',',').replace('-','−');
function brueckenBild(b,fertig){
  const z=brueckenZahl,m=brueckenMasse(b),G=196,S=150,r=v=>+v.toFixed(1);
  const X=x=>170+128*(x-b.mitte)/b.halb,Y=h=>G-S*h/b.hoehe;
  const L=X(b.links),R=X(b.rechts),yl=Y(m.l),yr=Y(m.r),breit=R-L;
  const top=fertig?Y(b.fahrzeug):G-Math.min(62,.6*(G-Math.max(yl,yr)));
  const txt=(x,y,s,o='')=>`<text x="${r(x)}" y="${r(y)}" ${o}>${s}</text>`;
  const pfeil=(x,a,e,c)=>`<path d="M${r(x)} ${r(a)}V${r(e)}M${r(x-4)} ${r(a+7)}L${r(x)} ${r(a)}L${r(x+4)} ${r(a+7)}M${r(x-4)} ${r(e-7)}L${r(x)} ${r(e)}L${r(x+4)} ${r(e-7)}" stroke="${c}" stroke-width="2.2" fill="none"/>`;
  const weit=breit>=96,gruen='#14685b',rot='#b03c08';
  // Kanten nah beieinander: Beschriftung nach außen setzen
  const kante=(x,y,w,h,links)=>{
    const a=weit?'middle':links?'end':'start',u=weit?x:x+(links?7:-7);
    return `<path d="M${r(x)} ${G}V${r(y)}" stroke="${rot}" stroke-width="3"/><circle cx="${r(x)}" cy="${r(y)}" r="5" fill="${rot}"/>`
      +txt(x+(links?-7:7),y-9,(fertig?z(h):'?')+' m',`text-anchor="${links?'end':'start'}" font-weight="700" fill="${rot}"`)
      +`<path d="M${r(x)} ${G}v7" stroke="#354658" stroke-width="2"/>`
      +txt(u,G+22,'x = '+z(w),`text-anchor="${a}"`)+txt(u,G+40,links?'linke Kante':'rechte Kante',`text-anchor="${a}" font-size="15" fill="#4a5768"`);
  };
  const rad=x=>`<rect x="${r(x)}" y="${G-9}" width="11" height="9" rx="2" fill="#354658"/>`;
  const platz=b.mitte-b.links>b.rechts-b.mitte?R+17:L-17;            // Höhenmaß auf der freieren Seite
  const mass=weit?[L+20,L+29,'start']:[platz,platz+(platz>R?8:-8),platz>R?'start':'end'];
  const sagen=`Brückenbogen von vorn, darunter der Transport zwischen x = ${z(b.links)} und x = ${z(b.rechts)}, ${z(b.fahrzeug)} m hoch. `
    +(fertig?`Bogenhöhe links ${z(m.l)} m, rechts ${z(m.r)} m.`:'Gesucht sind die Bogenhöhen über der linken und der rechten Kante.');
  return `<svg viewBox="4 10 332 232" style="display:block;width:100%;background:#fff" role="img" aria-label="${sagen}"><g font-family="system-ui,sans-serif" font-size="17" fill="#14171f">`
    +`<path d="M14 ${G}V14H326V${G}H298Q170 ${G-2*S} 42 ${G}Z" fill="#e7ebf1"/><path d="M42 ${G}Q170 ${G-2*S} 298 ${G}" stroke="#2d69af" stroke-width="3.5" fill="none"/>`
    +txt(22,33,'Brücke','font-size="15" fill="#4a5768"')
    +`<rect x="${r(L)}" y="${r(top)}" width="${r(breit)}" height="${r(G-top)}" fill="#bfe3dc" fill-opacity=".8" stroke="${gruen}" stroke-width="2"/>`
    +rad(L+6)+rad(R-17)
    +`<path d="M6 ${G}H332" stroke="#354658" stroke-width="2.5"/><path d="M325 ${G-5}L333 ${G}L325 ${G+5}" stroke="#354658" stroke-width="2.5" fill="none"/>`+txt(322,G-9,'x','text-anchor="end" font-style="italic"')
    +kante(L,yl,b.links,m.l,true)+kante(R,yr,b.rechts,m.r,false)
    +pfeil(mass[0],top,G,gruen)+txt(mass[1],weit?(top+G)/2+6:G-13,z(b.fahrzeug)+' m',`text-anchor="${mass[2]}" font-weight="700" fill="${gruen}" stroke="#fff" stroke-width="3" paint-order="stroke"`)
    +'</g></svg>';
}
function brueckenSkizze(t){
  const p=(c,w,s)=>`<p style="margin:6px 0"><b style="color:${c}">${w}</b> ${s}</p>`;
  return MTH.figHTML(brueckenBild(t.bruecke,false))
    +p('#14685b','Gegeben (grün):','die Höhe des Transports und die Lage seiner beiden Kanten.')
    +p('#b03c08','Gesucht (orange):','die Höhe des Bogens genau über jeder Kante. Setze dafür beide x-Werte in die Gleichung ein.')
    +p('inherit','Überlege dann:','Welche der beiden Höhen entscheidet, ob der Transport durchpasst?')
    +'<p style="margin:6px 0;font-size:14px">Die Höhen sind nicht maßstabsgetreu. Ob der Transport passt, zeigt erst deine Rechnung.</p>';
}
