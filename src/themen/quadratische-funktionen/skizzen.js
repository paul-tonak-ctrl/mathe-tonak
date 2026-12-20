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
    case 'H02':return MTZ.achsenWahl({weite:2*g.w,hoehe:g.H,lage:['mitte','','beide'][t.l]},fertig);
    case 'H04':return MTZ.hoechster({x:t.l?g.n:0,hoehe:g.J*(g.k+2)**2},fertig);
    case 'H08':return MTZ.flug({start:g.e-5*g.d*g.d,gipfel:{t:g.d,h:g.e},gewinn:/Start/.test(t.q),stumm:!/Start/.test(t.q)},fertig);
    case 'H09':return MTZ.flug({start:g.e-5*g.d*g.d,ziel:g.target,zeiten:[t.ans.t]},fertig);
    case 'H11':return MTZ.rechteck({flaeche:g.n*(g.n+g.k),k:g.k,x:g.n},fertig);
    // H10 Basis: Der Graph steht schon in der Aufgabe.
    case 'H10':return t.l?MTZ.flug({start:0,ziel:g.ziel,zeiten:g.zeiten,dauer:t.ans,kamera:g.kamera},fertig):null;
    case 'H14':{
      const weg=g.k+(t.l?1:0),modell=g.J*((g.k+2)**2-weg**2);
      return MTZ.messung({x:(t.l?g.n:0)+weg,modell,gemessen:modell+g.err},fertig);
    }
  }
  return null;
}
if(typeof module!=='undefined')module.exports=skizzeZu;
