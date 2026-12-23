/* Kasten „So gehst du vor“: passt immer zu den Aufgaben auf dem Blatt.
   Nur ein Aufgabentyp: alle Schritte, nummeriert. Sonst je Aufgabe die erste Zeile.
   Hat die Seite verweis(html, typ), werden darin Grundfertigkeiten anklickbar (shared/grundwissen.js).
   Die Seite braucht KASTEN (kasten.js des Themas), sheet, st und KM. */
function schritte(t){
  const k=KASTEN[t.typ],s=typeof k==='function'?k(st.d,st.tr):k;
  return t.y?s.map(MTT.yText):s;
}
function kastenHTML(){
  const gs=sheet.groups,typen=new Set(gs.flatMap(g=>g.items.map(t=>t.typ)));
  const kopf=g=>schritte(g.items.find(t=>t.typ===g.typ)||g.items[0]);
  const zeilen=typen.size===1?kopf(gs[0]).map((s,i,a)=>a.length>1?[i+1+'.',s]:['',s]):gs.map((g,i)=>['Aufgabe '+(i+1)+':',kopf(g)[0],g.typ]);
  const mit=(s,typ)=>typeof verweis==='function'?verweis(KM(s),typ||[...typen][0]):KM(s);
  if(gs.some(g=>g.items.some(t=>t.y)))zeilen.push(['Schreibweise:','$y=\\ldots$ und $f(x)=\\ldots$ bedeuten dasselbe.']);
  return `<div class="box"><b class="t">So gehst du vor</b>${zeilen.map(([a,s,typ])=>`<div>${a?`<b>${a}</b> `:''}${mit(s,typ)}</div>`).join('')}</div>`;
}
