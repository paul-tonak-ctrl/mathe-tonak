/* Hinweise „Genau ansehen“ im Prüfbereich: Jeder Typ und jede Stufe muss es geben, sonst sähe Paul den Hinweis nie. */
const assert=require('assert');
module.exports=()=>{
  const {HINSEHEN}=require('../../src/vorschau/pruefen/vorpruefung.js');let count=0;
  for(const [slug,typen] of Object.entries(HINSEHEN)){
    const MT=require('../../src/themen/'+slug+'/gen.js');
    for(const [id,[stufen,satz]] of Object.entries(typen)){
      const t=MT.types.find(t=>t.id===id);count++;
      assert(t&&!t.aus,slug+' '+id+' gibt es nicht');
      assert(stufen.length&&stufen.every(d=>[0,1,2].includes(d)&&(!t.nurExperte||d===2)),slug+' '+id+': Stufe');
      assert(satz.length>20&&/[.?]$/.test(satz),slug+' '+id+': Satz');
    }
  }
  return {name:'Vorprüfung',count,bad:0};
};
