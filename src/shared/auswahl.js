/* Auswahl in zwei Schritten: erst der Bereich (Knöpfe), dann freiwillig ein einzelner Aufgabentyp.
   Die Seite braucht #sB, <details id="bTyp"> mit #tTyp und #sTyp, dazu block() und single().
   areas: [[Nummer in st.choice, Beschriftung], …], „Gemischt“ zuerst */
function auswahl(areas){
  const b=block(),one=single(),types=MT.types.filter(t=>t.block===b&&(!t.nurExperte||st.d===2));
  seg('sB',areas.map(a=>a[1]),()=>areas.findIndex(a=>a[0]===b),i=>{st.choice=areas[i][0];regen()});
  $('bTyp').hidden=!types.length;
  $('tTyp').textContent=one?one.name:'alle Aufgabentypen';
  seg('sTyp',['Alle'].concat(types.map(t=>t.name)),()=>types.indexOf(one)+1,i=>{st.choice=i?types[i-1].choice:b;regen()});
}
