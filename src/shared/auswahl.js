/* Auswahl in zwei Schritten: erst der Bereich (Knöpfe), dann freiwillig ein einzelner Aufgabentyp.
   Die Seite braucht #sB, <details id="bTyp"> mit #tTyp und #sTyp, dazu block() und single().
   areas: [[Nummer in st.choice, Beschriftung], …], „Gemischt“ zuerst.
   MT.typenVon(b) legt freiwillig fest, welche Typen zu einem Knopf gehören (Trigonometrie).
   Typen mit aus: true sind nicht wählbar, ihre alten Blattnummern gehen weiter.
   Kern und Zusatz: Hat MT.types Einträge mit kern: true, stehen oben nur diese, der Rest aufklappbar unter „Weitere Aufgaben“.
   Dafür braucht die Seite in #bTyp ein <details id="bMehr"> mit #tMehr und #sMehr. Ohne Kernliste bleibt alles in einer Liste. */
function typWahl(nr,types,one,set){
  const kern=types.filter(t=>t.kern),mehr=kern.length?types.filter(t=>!t.kern):[],oben=kern.length?kern:types;
  $('bTyp'+nr).hidden=!types.length;
  $('tTyp'+nr).textContent=one?one.name:kern.length?'alle gemischt':'alle Aufgabentypen';
  seg('sTyp'+nr,[kern.length?'Alle gemischt':'Alle'].concat(oben.map(t=>t.name)),()=>one?oben.indexOf(one)+1||-1:0,i=>set(i?oben[i-1]:null));
  if(!$('bMehr'+nr))return;
  $('bMehr'+nr).hidden=!mehr.length;if(mehr.includes(one))$('bMehr'+nr).open=true;
  $('tMehr'+nr).textContent=mehr.length===1?'1 Aufgabentyp':mehr.length+' Aufgabentypen';
  seg('sMehr'+nr,mehr.map(t=>t.name),()=>mehr.indexOf(one),i=>set(mehr[i]));
}
function auswahl(areas){
  const b=block(),one=single(),types=(MT.typenVon?MT.typenVon(b):MT.types.filter(t=>t.block===b)).filter(t=>!t.aus&&(!t.nurExperte||st.d===2));
  seg('sB',areas.map(a=>a[1]),()=>areas.findIndex(a=>a[0]===b),i=>{delete st.wahl;st.choice=areas[i][0];regen()});
  typWahl('',types,one,t=>{delete st.wahl;st.choice=t?t.choice:b;regen()});
}
/* Statt auswahl(): Bereiche und wichtige Aufgabentypen in Gruppen mit Überschrift, alle sofort sichtbar.
   gruppen: [{titel, knoepfe: [[Nummer in st.choice, Beschriftung, breit], …]}, …]; #sB braucht class="grp".
   Stehen alle Typen eines Bereichs schon als Knopf da, entfällt „Genauer auswählen“. */
function gruppenWahl(gruppen){
  const b=block(),one=single(),alle=gruppen.flatMap(g=>g.knoepfe.map(k=>k[0]));
  const an=st.wahl?-1:alle.includes(st.choice)?st.choice:b;      // eigene Auswahl: kein Knopf ist gewählt
  $('sB').innerHTML=gruppen.map((g,i)=>(g.titel?`<h4 id="hB${i}">${esc(g.titel)}</h4>`:'')+`<div class="seg" id="sB${i}" role="group" ${g.titel?`aria-labelledby="hB${i}"`:'aria-label="Alle Bereiche"'}></div>`).join('');
  gruppen.forEach((g,i)=>{
    seg('sB'+i,g.knoepfe.map(k=>k[1]),()=>g.knoepfe.findIndex(k=>k[0]===an),j=>{delete st.wahl;st.choice=g.knoepfe[j][0];regen()});
    g.knoepfe.forEach((k,j)=>$('sB'+i).children[j].classList.toggle('br',!!k[2]));
  });
  const types=MT.types.filter(t=>t.block===b&&!t.aus&&(!t.nurExperte||st.d===2));
  typWahl('',types.every(t=>alle.includes(t.choice))?[]:types,one,t=>{delete st.wahl;st.choice=t?t.choice:b;regen()});
}
