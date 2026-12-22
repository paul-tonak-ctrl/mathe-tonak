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
  slug:'ableitungen',titel:'Ableitungen',ohneTr:true,
  typen:MT.types.map(t=>({id:t.id,name:t.name,bereich:MT.blocks[t.block],kern:t.kern,stufen:[0,1,2]})),
  beispiel(id,d,tr,zufall){
    st={d};
    const t=MT.oneTask(id,d,zufall),b=MT.byId[id];
    return {aufgabe:text(t.q),loesung:solHTML(t.sol),skizze:t.graph?`<div class="skz">${picture(t)}</div>`:'',
      kasten:schritte(t).map(KM),tipp:KM(b.tip),achtung:KM(b.trap)};
  },
  spur(id,d){
    const b=MT.byId[id],k=KASTEN[id],a=[b.tip,b.trap,typeof k==='function'?k(d):k];
    for(let i=0;i<16;i++)a.push(MT.oneTask(id,d,i*7919+1));
    return JSON.stringify(a);
  }
};
})());
