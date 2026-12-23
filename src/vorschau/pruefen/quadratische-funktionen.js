/* Prüfbereich: Anschluss für „Quadratische Funktionen“ (Klasse 9).
   Ein Anschluss je Thema, jeder in einer eigenen Funktion, weil alle gen.js den Namen MT benutzen. Er liefert
   { slug, titel, typen: [{ id, name, bereich, kern, stufen }] nach Bereich sortiert (stufen nur, wenn es nicht alle drei gibt), beispiel(id, stufe, tr, zufall), spur(id, stufe) }.
   beispiel: { aufgabe, loesung, skizze, kasten: [ … ], tipp, achtung } als HTML · spur: Text, aus dem der Fingerabdruck entsteht. */
THEMEN_PRUEFEN.push((function(){
/*@include themen/quadratische-funktionen/gen.js*/
let st={d:0,tr:false};
/*@auszug themen/quadratische-funktionen/app.html | const K=(t) | const DIFF=*/
/*@auszug themen/quadratische-funktionen/app.html | // erst am Zeilenumbruch trennen | shared/funktionen-messen.js*/
/*@include themen/quadratische-funktionen/kasten.js*/
for(const t of MT.types)if(!KASTEN[t.id])KASTEN[t.id]=[t.tip,t.method];
/*@include shared/kasten.js*/
/*@include shared/skizze.js*/
/*@include themen/quadratische-funktionen/bruecke.js*/
/*@include themen/quadratische-funktionen/skizzen.js*/
const aufgabentext=t=>t.einstieg?t.einstieg+'\n'+t.q:t.q;
const bild=(t,fertig)=>tableHTML(t,fertig)+(t.graph?figure(t,fertig).svg:'');
return {
  slug:'quadratische-funktionen',zuerst:['F06','E07','C10','G04','H06'],titel:'Quadratische Funktionen',
  typen:MT.types.filter(t=>!t.aus).sort((a,b)=>a.block-b.block).map(t=>({id:t.id,name:t.name,bereich:MT.blocks[t.block],kern:t.kern})),
  beispiel(id,d,tr,zufall){
    st={d,tr};
    let t=MT.oneTask(id,d,tr,zufall);
    if(zufall%4>1&&id!=='E13')t=MTT.yForm(t)||t;          // wie auf den Blättern: mal y, mal f(x)
    const b=MT.byId[id],y=s=>t.y?MTT.yText(s):s,sk=skizzeZu(t,false),fertig=sk&&skizzeZu(t,true);
    return {aufgabe:text(aufgabentext(t))+bild(t,false),
      loesung:bild(t,true)+solHTML(t.sol)+(fertig?`<div class="skz">${fertig.svg}</div>`:''),
      skizze:sk?`<div class="skz">${sk.svg}</div>${sk.text}`:'',
      kasten:schritte(t).map(zeilenKM),tipp:KM(y(t.tip||b.tip)),achtung:KM(y(b.trap))};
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
