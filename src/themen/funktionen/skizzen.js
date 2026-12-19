// Skizzen zu den Anwendungen Q10 und zum Steigungswinkel L11 (MTZ, shared/skizze.js). null: keine Skizze.
function skizzeF(t,fertig){
  const g=t.giv;
  if(t.typ==='L11'){
    const erg=(t.ans.a===undefined?t.ans.m:t.ans.a).toFixed(2).replace('.',',');
    return MTZ.winkel(g.v===1?{unten:'1',einheit:'',winkel:g.a,erg}:g.v===2?{unten:'100',einheit:' m',seite:g.p,winkel:null,strasse:true,erg}:{unten:'1',einheit:'',seite:g.m,winkel:null,erg},fertig);
  }
  if(t.typ!=='Q10')return null;
  if(g.v<2)return MTZ.flug(g.v?{start:g.c,ziel:0,zeiten:[t.ans.x]}:{start:g.c,gipfel:{t:t.ans.x,h:t.ans.y}},fertig);
  return g.v===3?MTZ.zaun(g.U,fertig,'Hauswand')
    :MTZ.stelle({weite:2*g.s,spitze:g.h,mitte:g.x,x:g.x,anteil:g.x/g.s,hoehe:t.ans.y,einheit:'m'},fertig);
}
if(typeof module!=='undefined')module.exports=skizzeF;
