/* Prüfbereich: Anschluss für „Exponentialfunktionen“ (Klasse 10). Aufbau wie in quadratische-funktionen.js. */
THEMEN_PRUEFEN.push((function(){
/*@include themen/exponential/gen.js*/
let st={d:0,tr:false};
/*@auszug themen/exponential/app.html | const K=(t) | const DIFF=*/
/*@auszug themen/exponential/app.html | // erst am Zeilenumbruch trennen | shared/funktionen-messen.js*/
/*@include themen/exponential/kasten.js*/
for(const t of MT.types)if(!KASTEN[t.id])KASTEN[t.id]=[t.tip,t.method];
/*@include shared/kasten.js*/
/*@include shared/skizze.js*/
/*@include themen/exponential/skizzen.js*/
const bild=(t,fertig)=>tableHTML(t,fertig)+(t.graph?figure(t,fertig).svg:'');
return {
  slug:'exponential',zuerst:['A05','E01','C08','F08','G07'],titel:'Exponentialfunktionen',
  typen:MT.types.slice().sort((a,b)=>a.block-b.block).map(t=>({id:t.id,name:t.name,bereich:MT.blocks[t.block],kern:t.kern,stufen:t.nurExperte?[2]:[0,1,2]})),
  beispiel(id,d,tr,zufall){
    st={d,tr};
    let t=MT.oneTask(id,d,tr,zufall);
    if(zufall%4>1&&!['F02','F08'].includes(id))t=MTT.yForm(t)||t;          // wie auf den Blättern: mal y, mal f(x)
    const b=MT.byId[id],y=s=>t.y?MTT.yText(s):s,sk=skizzeE(t,false),fertig=sk&&skizzeE(t,true);
    return {aufgabe:text(t.q)+bild(t,false),
      loesung:bild(t,true)+solHTML(t.sol)+(fertig?`<div class="skz">${fertig.svg}</div>`:''),
      skizze:sk?`<div class="skz">${sk.svg}</div>${sk.text}`:'',
      kasten:schritte(t).map(zeilenKM),tipp:KM(y(b.tip)),achtung:KM(y(b.trap))};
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
