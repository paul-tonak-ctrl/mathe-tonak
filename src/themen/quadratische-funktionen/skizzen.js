// Zu jeder Sachaufgabe mit Skizze die passenden Angaben für MTZ (shared/skizze.js). null: keine Skizze.
function skizzeZu(t,fertig){
  const g=t.giv;
  if(t.bruecke)return {svg:brueckenBild(t.bruecke,fertig),text:brueckenText};
  switch(t.typ){
    case 'H12':return MTZ.zaun(4*(2*g.n+g.k),fertig,'Mauer');
    case 'H06':{const halb=g.k+2,hoehe=g.J*halb*halb;return MTZ.breite({mitte:t.l?g.n:0,halb,hoehe,k:g.k,ziel:hoehe-g.J*g.k*g.k},fertig)}
    case 'H05':{
      const abstand=t.l?{weite:2*g.w,rand:g.w-g.x}:{mitte:g.x};
      return MTZ.stelle({...abstand,x:g.x,anteil:g.x/g.w,hoehe:t.ans.height,einheit:t.l===2?'cm':'m',fahrbahn:g.road,sockel:g.e+g.a*g.w*g.w},fertig);
    }
    case 'H03':return MTZ.aufstellen({weite:2*g.w,spitze:g.e,sockel:g.e+g.a*g.w*g.w,d:g.d},fertig);
  }
  return null;
}
if(typeof module!=='undefined')module.exports=skizzeZu;
