// Zu jeder Sachaufgabe mit Skizze die passenden Angaben für MTZ (shared/skizze.js). null: keine Skizze.
// Quadrat mit gesuchter Seite (H11 Basis)
function quadratBild(s,fertig){
  const {C,t,quer,hoch}=MTZ,L=115,R=225,O=50,U=160,o={c:C.rot,f:1},x=fertig?s+' cm':'x = ?';
  return {svg:MTZ.svg(172,'Quadrat mit '+s*s+' Quadratzentimetern Fläche. '+(fertig?'Jede Seite ist '+s+' Zentimeter lang.':'Die Seitenlänge x ist gesucht.'),
    `<rect x="${L}" y="${O}" width="${R-L}" height="${U-O}" fill="#eef6ea" stroke="${C.blau}" stroke-width="3"/>`
    +quer(O-10,L,R,C.rot)+t(170,O-17,x,{a:'middle',...o})+hoch(L-12,O,U,C.rot)+t(L-20,111,x,{a:'end',...o})
    +t(170,101,'Fläche',{a:'middle',c:C.gruen,g:15})+t(170,122,s*s+' cm²',{a:'middle',c:C.gruen,f:1})),
    text:MTZ.text('die Fläche des Quadrats.','die Seitenlänge x. Alle Seiten sind gleich lang.','Wie rechnest du aus x die Fläche aus? Welche Gleichung ergibt sich?')};
}
// Bild mit gleich breitem Rahmen (H11 Experte). Der Rahmen ist immer gleich breit gezeichnet.
function rahmenBild(b,fertig){
  const {C,t,quer,hoch,strich}=MTZ,L=84,R=256,O=34,U=184,d=32,o={c:C.rot,f:1},g={c:C.gruen,f:1},x=fertig?b.x+' cm':'x = ?';
  return {svg:MTZ.svg(208,`Bild, ${b.B} Zentimeter breit und ${b.H} Zentimeter hoch, mit einem überall gleich breiten Rahmen. Zusammen ${b.F} Quadratzentimeter. `+(fertig?`Der Rahmen ist ${b.x} Zentimeter breit.`:'Die Rahmenbreite x ist gesucht.'),
    `<rect x="${L}" y="${O}" width="${R-L}" height="${U-O}" fill="#e3d9c8" stroke="${C.blau}" stroke-width="3"/><rect x="${L+d}" y="${O+d}" width="${R-L-2*d}" height="${U-O-2*d}" fill="#fff" stroke="${C.boden}" stroke-width="2"/>`
    +quer(U-d-9,L+d+2,R-d-2,C.gruen)+t(170,U-d-16,b.B+' cm',{a:'middle',...g})+hoch(L+d+11,O+d+2,U-d-2,C.gruen)+t(L+d+19,O+d+26,b.H+' cm',g)
    +strich(L,O+75,L-18,O+75,C.rot,1.5,1)+quer(O+75,L,L+d,C.rot)+t(L-22,O+81,x,{a:'end',...o})+strich(R,O+75,R+18,O+75,C.rot,1.5,1)+quer(O+75,R-d,R,C.rot)+t(R+22,O+81,x,o)
    +t(170,U+26,'Bild und Rahmen: '+b.F+' cm²',{a:'middle',...g})),
    text:MTZ.text('Breite und Höhe des Bildes und die Fläche von Bild und Rahmen zusammen.','die Breite x des Rahmens. Sie ist überall gleich.','Wie breit und wie hoch ist alles zusammen? Schreibe beides mit x.','Die Skizze ist nicht maßstabsgetreu. Wie breit der Rahmen ist, zeigt erst deine Rechnung.')};
}
// Rechteck vorher und nachher (A01). Das zweite ist immer doppelt so groß gezeichnet, maßstäblich ist es nur auf Basis.
function rechtecke(l,g,fertig){
  const {C,t,strich}=MTZ,[L,B]=l===2?[3,2]:[g.L,g.B],z=Math.min(52/L,50/B),U=156,o={c:C.rot,f:1,a:'middle'},r={c:C.gruen,f:1},de=x=>String(x).replace('.',',');
  const [vor,nach]=l===2?[g.A0+' cm²',de(g.A1)+' cm²']:l?['','A(k) = '+(fertig?(L*B===1?'':L*B)+'k²':'?')]:[(fertig?L*B:'?')+' Kästchen',(fertig?4*L*B:'?')+' Kästchen'];
  const bild=(x,f,oben,breit,hoch)=>{
    const w=L*z*f,h=B*z*f;let s=`<rect x="${x}" y="${U-h}" width="${w}" height="${h}" fill="#eef6ea" stroke="${C.blau}" stroke-width="3"/>`;
    if(!l&&(f===1||fertig)){for(let i=1;i<L*f;i++)s+=strich(x+i*z,U-h,x+i*z,U,C.grau,1);for(let i=1;i<B*f;i++)s+=strich(x,U-i*z,x+w,U-i*z,C.grau,1)}
    if(!l&&f===2&&fertig)s+=strich(x+w/2,U-h,x+w/2,U,C.blau,2.5)+strich(x,U-h/2,x+w,U-h/2,C.blau,2.5);
    return s+(oben?t(x+w/2,U-h-9,oben,l===2?{...r,a:'middle'}:o):'')+(breit?t(x+w/2,U+20,breit,{...r,a:'middle'}):'')+(hoch?t(x-8,U-h/2+6,hoch,{...r,a:'end'}):'');
  };
  const e=l?' cm':'',text=l===2?MTZ.text('die Fläche vorher und nachher.','der Faktor k, mit dem beide Seiten multipliziert werden.','Wie oft steckt k in der neuen Fläche?','Die Skizze ist nicht maßstabsgetreu. Den Faktor zeigt erst deine Rechnung.')
    :MTZ.text('die beiden Seiten vorher. Nachher ist jede Seite '+(l?'mit k multipliziert.':'doppelt so lang.'),l?'die Fläche nachher, geschrieben mit k.':'die Anzahl der Kästchen vorher und nachher.',l?'Wie lang sind die neuen Seiten? Schreibe beide mit k.':'Wie oft passt das kleine in das große hinein?',l?undefined:'Alle Kästchen sind gleich groß.');
  return {svg:MTZ.svg(l===2?186:184,'Zwei ähnliche Rechtecke, links vorher, rechts nachher. '+(fertig?'Die Ergebnisse stehen dabei.':'Das Ergebnis ist gesucht.'),
    bild(l===2?50:52,1,vor,l===2?'':L+e,l===2?'':B+e)+bild(200,2,nach,l===2?'':l?'k · '+L+e:fertig?2*L:'doppelt',l===2?'':l?'k · '+B+e:fertig?2*B:'doppelt')
    +(l===2?t(150,U+26,fertig?'k = '+de(g.m):'k = ?',o):'')),text};
}
function skizzeZu(t,fertig){
  const g=t.giv;
  if(t.bruecke)return {svg:brueckenBild(t.bruecke,fertig),text:brueckenText(t.bruecke)};
  switch(t.typ){
    case 'A01':return rechtecke(t.l,g,fertig);
    case 'H12':{
      if(t.l===2)return MTZ.zaun(g.Z,fertig,'Mauer',{x:g.x,y:g.Z-3*g.x});
      const s=MTZ.zaun(4*(2*g.n+g.k),fertig,'Mauer');
      if(!t.l)s.text=MTZ.text('Der ganze Zaun reicht für drei Seiten. An der Mauer steht kein Zaun.','die Länge x, bei der die Fläche am größten ist, dazu die dritte Seite und die Fläche.','Welcher Punkt der Parabel gehört zur größten Fläche? Was bleibt vom Zaun für die dritte Seite?','Die Skizze ist nicht maßstabsgetreu. Die besten Maße zeigt erst deine Rechnung.');
      return s;
    }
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
    // H10 Basis: Der Graph steht schon in der Aufgabe.
    case 'H10':return t.l?MTZ.flug({start:0,ziel:g.ziel,zeiten:g.zeiten,dauer:t.ans,kamera:g.kamera},fertig):null;
    case 'H11':return t.l===0?quadratBild(g.s,fertig):t.l===2?rahmenBild(g,fertig): MTZ.rechteck({flaeche:g.n*(g.n+g.k),k:g.k,x:g.n},fertig);
    case 'H14':{
      const weg=g.k+(t.l?1:0),modell=g.J*((g.k+2)**2-weg**2);
      return MTZ.messung({x:(t.l?g.n:0)+weg,modell,gemessen:modell+g.err},fertig);
    }
  }
  return null;
}
if(typeof module!=='undefined')module.exports=skizzeZu;
