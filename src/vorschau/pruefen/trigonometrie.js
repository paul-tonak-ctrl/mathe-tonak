/* Prüfbereich: Anschluss für „Trigonometrie“ (Klasse 10). Aufbau wie in ableitungen.js. Der Taschenrechner ist immer erlaubt, deshalb keine Auswahl. */
THEMEN_PRUEFEN.push((function(){
/*@include themen/trigonometrie/gen.js*/
let st={d:0};
/*@auszug themen/trigonometrie/app.html | const K=(t) | const DIFF=*/
/*@auszug themen/trigonometrie/app.html | // erst am Zeilenumbruch trennen | /* Haben a)*/
/*@auszug themen/trigonometrie/app.html | const solHTML= | // Blatt aufteilen*/
/*@include themen/trigonometrie/kasten.js*/
/*@include shared/kasten.js*/
return {
  slug:'trigonometrie',zuerst:['A01','A03','B02','B04','B06'],titel:'Trigonometrie',ohneTr:true,
  typen:MT.types.map(t=>({id:t.id,name:t.name,bereich:MT.blocks[t.block],kern:t.kern,stufen:[0,1,2]})),
  beispiel(id,d,tr,zufall){
    st={d};
    const t=MT.oneTask(id,d,zufall),b=MT.byId[id],vor=skizzeT(t,false),bild=s=>`<div class="skz">${s}</div>`;
    return {aufgabe:text(t.q)+(t.bild.hilfe?'':bild(blattT(t,false))),loesung:bild(skizzeT(t,true).svg)+solHTML(t.sol),
      skizze:bild(vor.svg)+vor.text,
      kasten:schritte(t).map(zeilenKM),tipp:KM(MT.tipp(id,d)),achtung:KM(b.trap)};
  },
  spur(id,d){
    const b=MT.byId[id],k=KASTEN[id],a=[MT.tipp(id,d),b.trap,typeof k==='function'?k(d):k];
    for(let i=0;i<16;i++)a.push(MT.oneTask(id,d,i*7919+1));
    return JSON.stringify(a);
  }
};
})());
