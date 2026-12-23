/* Prüfbereich: Anschluss für „Ableitungen“ (Klasse 11 und 12). Aufbau wie in lgs.js, ohne Taschenrechner-Auswahl. */
THEMEN_PRUEFEN.push((function(){
/*@include themen/ableitungen/gen.js*/
let st={d:0};
/*@auszug themen/ableitungen/app.html | const K=(t) | const DIFF=*/
/*@auszug themen/ableitungen/app.html | // erst am Zeilenumbruch trennen | /* Haben a)*/
/*@auszug themen/ableitungen/app.html | const solHTML= | // Blatt aufteilen*/
/*@include themen/ableitungen/kasten.js*/
/*@include shared/kasten.js*/
return {
  slug:'ableitungen',zuerst:['D03','D38','D24','D63','D48'],titel:'Ableitungen',ohneTr:true,
  typen:MT.types.map(t=>({id:t.id,name:t.name,bereich:MT.blocks[t.block],kern:t.kern,stufen:[0,1,2]})),
  beispiel(id,d,tr,zufall){
    st={d};
    const t=MT.oneTask(id,d,zufall),b=MT.byId[id],aufBlatt=t.graph&&MTB.aufBlatt(t.graph);
    return {aufgabe:text(t.q)+(aufBlatt?picture(t,false):''),loesung:(t.graph?picture(t,true):'')+solHTML(t.sol),
      skizze:t.graph&&!aufBlatt?`<div class="skz">${picture(t,false)}</div>${KM(MTB.text(t.graph))}`:'',
      kasten:schritte(t).map(zeilenKM),tipp:KM(MT.tipp(id,d)),achtung:KM(b.trap)};
  },
  spur(id,d){
    const b=MT.byId[id],k=KASTEN[id],a=[MT.tipp(id,d),b.trap,typeof k==='function'?k(d):k];
    for(let i=0;i<16;i++)a.push(MT.oneTask(id,d,i*7919+1));
    return JSON.stringify(a);
  }
};
})());
