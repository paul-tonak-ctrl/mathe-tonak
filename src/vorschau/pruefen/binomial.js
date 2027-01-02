/* Prüfbereich: Anschluss für „Binomialverteilung“ (Klasse 11 und 12). Aufbau wie in ableitungen.js. */
THEMEN_PRUEFEN.push((function(){
/*@include themen/binomial/gen.js*/
let st={d:0};
/*@auszug shared/thema.html | const K=(t) | const DIFF=*/
/*@auszug shared/thema.html | // erst am Zeilenumbruch trennen | /* Haben a)*/
/*@auszug shared/thema.html | const solHTML= | themen/%SLUG%/bilder.js*/
/*@include themen/binomial/bilder.js*/
/*@include themen/binomial/kasten.js*/
/*@include shared/kasten.js*/
return {
  slug:'binomial',zuerst:['A02','B03','C03','D03','E04','F02','G01'],titel:'Binomialverteilung',ohneTr:true,
  typen:MT.types.map(t=>({id:t.id,name:t.name,bereich:MT.blocks[t.block],kern:t.kern,stufen:[0,1,2]})),
  beispiel(id,d,tr,zufall){
    st={d};
    const t=MT.oneTask(id,d,zufall),b=MT.byId[id];
    return {aufgabe:text(t.q)+(t.blatt?MTB.aufgabe(t).join(''):''),loesung:(t.graph?MTB.svg(t.graph):'')+solHTML(t.sol),
      skizze:MTB.hat(id,d)&&`<div class="skz">${MTB.skizze(id,d)}</div>${KM(MTB.skizzeText(id,d))}`,
      kasten:schritte(t).map(zeilenKM),tipp:KM(MT.tipp(id,d)),achtung:KM(b.trap)};
  },
  spur(id,d){
    const b=MT.byId[id],k=KASTEN[id],a=[MT.tipp(id,d),b.trap,typeof k==='function'?k(d):k];
    for(let i=0;i<16;i++)a.push(MT.oneTask(id,d,i*7919+1));
    return JSON.stringify(a);
  }
};
})());
