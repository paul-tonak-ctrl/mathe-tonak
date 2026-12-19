// Skizzen zu den Anwendungen Q10 (MTZ, shared/skizze.js). null: keine Skizze, Würfe zeigt der Graph.
function skizzeQ10(t,fertig){
  const g=t.giv;
  if(t.typ!=='Q10'||g.v<2)return null;
  return g.v===3?MTZ.zaun(g.U,fertig,'Hauswand')
    :MTZ.stelle({weite:2*g.s,spitze:g.h,mitte:g.x,x:g.x,anteil:g.x/g.s,hoehe:t.ans.y,einheit:'m'},fertig);
}
if(typeof module!=='undefined')module.exports=skizzeQ10;
