/* Prüfbereich: Anschluss für „Lineare Funktionen“ (Klasse 8). Aufbau wie in ableitungen.js, ohne Taschenrechner-Auswahl. */
THEMEN_PRUEFEN.push((function(){
/*@include themen/lineare-funktionen/gen.js*/
let st={d:0};
/*@auszug themen/lineare-funktionen/app.html | const K=(t) | const DIFF=*/
/*@auszug themen/lineare-funktionen/app.html | // erst am Zeilenumbruch trennen | /* Haben a)*/
/*@auszug themen/lineare-funktionen/app.html | const solHTML= | // Blatt aufteilen*/
/*@include themen/lineare-funktionen/kasten.js*/
/*@include shared/kasten.js*/
return {
  slug:'lineare-funktionen',zuerst:['LF12','LF39','LF47','LF55','LF74'],titel:'Lineare Funktionen',ohneTr:true,
  typen:MT.types.map(t=>({id:t.id,name:t.name,bereich:MT.blocks[t.block],kern:t.kern,stufen:[0,1,2]})),
  beispiel(id,d,tr,zufall){
    st={d};
    const t=MT.oneTask(id,d,zufall),b=MT.byId[id];
    return {aufgabe:text(t.q)+picture(t,false),loesung:picture(t,true)+solHTML(t.sol),
      kasten:schritte(t).map(zeilenKM),tipp:t.hilfen?t.hilfen.map((h,i)=>'<b>Hilfe '+(i+1)+':</b> '+KM(h)).join('<br>'):KM(MT.tipp(id,d)),achtung:KM(b.trap)};
  },
  spur(id,d){
    const b=MT.byId[id],k=KASTEN[id],a=[MT.tipp(id,d),b.trap,typeof k==='function'?k(d):k];
    for(let i=0;i<16;i++)a.push(MT.oneTask(id,d,i*7919+1));
    return JSON.stringify(a);
  }
};
})());
