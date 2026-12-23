/* Prüfbereich: Anschluss für „Lineare Gleichungssysteme“ (Klasse 8). Aufbau wie in quadratische-funktionen.js. */
THEMEN_PRUEFEN.push((function(){
/*@include themen/lgs/gen-v1.js*/
/*@include themen/lgs/gen.js*/
let st={d:0,tr:false};
/*@auszug themen/lgs/app.html | const K=(t) | const DIFF=*/
/*@auszug themen/lgs/app.html | // erst am Zeilenumbruch trennen | function graphData*/
/*@include themen/lgs/kasten.js*/
/*@include shared/kasten.js*/
/*@include shared/skizze.js*/
/*@include themen/lgs/skizzen.js*/
document.head.appendChild(document.createElement('style')).textContent=`
/*@include themen/lgs/loesung.css*/`;
const bild=(t,fertig)=>t.graph?picture(t,fertig):'';
return {
  slug:'lgs',zuerst:['B1','B3','C3','D1','E4'],titel:'Lineare Gleichungssysteme',
  typen:MT.types.map(t=>({id:t.id,name:t.name,bereich:MT.blocks[t.block],kern:t.kern,stufen:[0,1,2]})),
  beispiel(id,d,tr,zufall){
    st={d,tr};
    const t=MT.oneTask(id,d,tr,zufall),b=MT.byId[id],sk=skizzeL(t,false),fertig=sk&&skizzeL(t,true);
    return {aufgabe:system(t.q)+bild(t,false),
      loesung:bild(t,true)+solHTML(t.sol)+(fertig?`<div class="skz">${fertig.svg}</div>`:''),
      skizze:sk?`<div class="skz">${sk.svg}</div>${sk.text}`:'',
      kasten:schritte(t).map(zeilenKM),tipp:KM(b.tip),achtung:KM(b.trap)};
  },
  spur(id,d){
    const b=MT.byId[id],k=KASTEN[id],a=[b.tip,b.trap];
    for(const tr of [false,true]){
      a.push(typeof k==='function'?k(d,tr):k);
      for(let i=0;i<8;i++)a.push(MT.oneTask(id,d,tr,i*7919+1));
    }
    return JSON.stringify(a);
  }
};
})());
