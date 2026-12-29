/* Prüfbereich: Anschluss für „Funktionsuntersuchung“ (Klasse 11 und 12). Aufbau wie in ableitungen.js. */
THEMEN_PRUEFEN.push((function(){
/*@include themen/kurven/gen.js*/
let st={d:0};
/*@auszug shared/thema.html | const K=(t) | const DIFF=*/
/*@auszug shared/thema.html | // erst am Zeilenumbruch trennen | /* Haben a)*/
/*@auszug shared/thema.html | const solHTML= | themen/%SLUG%/bilder.js*/
/*@include themen/kurven/bilder.js*/
/*@include themen/kurven/kasten.js*/
/*@include shared/kasten.js*/
return {
  slug:'kurven',zuerst:['A03','B01','E04','F02','G03'],titel:'Funktionsuntersuchung',ohneTr:true,
  typen:MT.types.map(t=>({id:t.id,name:t.name,bereich:MT.blocks[t.block],kern:t.kern,stufen:[0,1,2]})),
  beispiel(id,d,tr,zufall){
    st={d};
    const t=MT.oneTask(id,d,zufall),b=MT.byId[id];
    return {aufgabe:text(t.q)+(t.graph?.blatt?MTB.aufgabe(t.graph):''),loesung:(t.graph?MTB.svg(t.graph):'')+solHTML(t.sol),
      skizze:MTB.hat(id)&&`<div class="skz">${MTB.skizze(id,d,t)}</div>${KM(MTB.skizzeText(id,d))}`,
      kasten:schritte(t).map(zeilenKM),tipp:KM(MT.tipp(id,d)),achtung:KM(b.trap)};
  },
  spur(id,d){
    const b=MT.byId[id],k=KASTEN[id],a=[MT.tipp(id,d),b.trap,typeof k==='function'?k(d):k];
    for(let i=0;i<16;i++)a.push(MT.oneTask(id,d,i*7919+1));
    return JSON.stringify(a);
  }
};
})());
