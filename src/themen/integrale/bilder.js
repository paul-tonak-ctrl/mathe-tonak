/* Bilder zur Integralrechnung (SVG mit MTK). Die Aufgabe liefert fertige Beschreibungen (Kopf von gen.js):
     xs [von, bis] · gr Graphen { f, from, to, name, w, dash, col } · fl Flächen { f, g, from, to, v } · p Punkte [x, y, Name] · lin Linien
     v der Fläche: > 0 grün, < 0 orange, 0 blau, 'f' = grün, wo f über g liegt, sonst orange
     nx, ny Achsennamen · fest [unten, oben] · eng = steile Graphen am Bildrand abschneiden · sk = Achsen ohne Zahlen · klein = halbe Blattbreite
   aufgabe(t, alle): Bilder, die schon zur Aufgabe gehören (t.blatt). alle = Aufgaben derselben Zeile, ihre Bilder werden gleich hoch. svg(g): Bild am Ende der Lösung (t.graph).
   skizze(typ, Stufe): allgemeine Skizze ohne Zahlen, sie hat nichts mit der Aufgabe zu tun. */
const MTB=(()=>{
const GRUEN='#1d7a3a',ROT='#b8501a',BLAU='#2d69af',SY=[.5,1,2,5,10,20,25,50,100,200,500,1000,2000],NULL=()=>0;
const farbe=v=>v>0?GRUEN:v<0?ROT:BLAU;
const flaeche=a=>a.v!=='f'?[{...a,col:farbe(a.v)}]:[{...a,f:x=>Math.max(a.f(x),(a.g||NULL)(x)),col:GRUEN},{...a,f:x=>Math.min(a.f(x),(a.g||NULL)(x)),col:ROT}];
function zeichne(g){
  const zeit=!!g.nx,a=Math.min(...g.xs),b=Math.max(...g.xs),rand=g.rand??(g.eng||g.sk||g.dreh?0:.5);
  let x0=zeit?0:Math.min(g.dreh?0:-1,Math.floor(a-rand)),x1=Math.max(1,Math.ceil(b+(zeit?.3:rand)));
  const L=g.klein?12:14,sx=x1-x0>2*L?5:x1-x0>L?2:1;x0=Math.floor(x0/sx)*sx;x1=Math.ceil(x1/sx)*sx;
  const ys=(g.p||[]).map(p=>p[1]).concat(0),nimm=(f,von,bis)=>{for(let i=0;i<=40;i++){const y=f(von+(bis-von)*i/40);if(isFinite(y))ys.push(y)}};
  if(!g.fest)for(const h of zeit||g.sk||!(g.fl||[]).length?[...g.gr,...(g.fl||[])]:g.dreh?g.fl:g.fl.flatMap(x=>[x,{...x,f:x.g||NULL}]))nimm(h.f,Math.max(h.from??a,a),Math.min(h.to??b,b));
  let hi=Math.max(...ys),lo=Math.min(...ys);if(g.eng){const P=(g.p||[]).map(p=>p[1]);hi=Math.min(hi,Math.max(6,...P));lo=Math.max(lo,Math.min(-6,...P))}
  const n=g.klein?8:10,sy=g.fest?1:SY.find(s=>(s>=1||hi-lo<=2&&!g.dreh&&(hi%1||lo%1))&&Math.ceil(hi/s-1e-9)-Math.floor(lo/s+1e-9)<=n)||5000;
  const y0=g.fest?g.fest[0]:Math.floor(lo/sy+1e-9)*sy,y1=g.fest?g.fest[1]:Math.max(sy,Math.ceil(hi/sy-1e-9)*sy);
  const kx=(x1-x0)/sx,ky=(y1-y0)/sy,gross=kx<=7&&ky<=5&&g.klein!==2;      // auf dem Blatt: beide Achsen gleich, höchstens 16 Kästchen breit
  const box=g.klein?(gross||kx<=7&&sx!==sy&&g.klein!==2?2:1):kx<=9?2:1,by=g.klein?(gross?2:1):ky<=5?2:1;
  // Namen dorthin, wo am meisten Platz ist
  const orte=[],texts=[];
  g.gr.filter(h=>h.name).forEach(h=>{let best=[-1];for(let x=Math.max(h.from??x0,x0)+.2*sx;x<Math.min(h.to??x1,x1)-.3*sx;x+=.2*sx)for(const o of [.55,-.95]){
      const y=h.f(x)+o*sy/by;if(!(y<y1-.3*sy&&y>y0+.1*sy))continue;
      const weit=(X,Y)=>Math.hypot((X-x)/sx*box,(Y-y)/sy*by);let w=Math.min(y<0?-y/sy*by-.7:y/sy*by,x<0?-x/sx*box-.9:x/sx*box+.3,...orte.map(q=>weit(...q)),...(g.p||[]).map(q=>weit(q[0],q[1])));
      for(const k of g.gr)for(let i=-6;i<=6;i++){const X=x+i*.15*sx;if(X<(k.from??x0)||X>(k.to??x1))continue;const e=weit(X,k.f(X)-(o>0?0:.25*sy));w=Math.min(w,e)}
      if(w>best[0]+.02)best=[w,x,y]}
    if(best[0]<0)best=[0,x1-.5,(y0+y1)/2];orte.push(best.slice(1));texts.push({x:best[1],y:best[2],t:h.name,anchor:'middle',it:/^[a-zA-Z][′₁₂]?$/.test(h.name),col:h.col?BLAU:undefined})});
  const ganz=new Set((g.p||[]).map(p=>p.join()));
  return {klar:true,...(g.klein?{breite:16}:{}),x:{min:x0,max:x1,step:sx,box,name:g.nx?.replace(/ in .*/,'')||'x'},y:{min:y0,max:y1,step:sy,box:by,name:g.ny||'y'},...(g.sk?{skala:false}:{}),
    flaechen:(g.fl||[]).flatMap(flaeche),graphs:g.gr.map(h=>({f:h.f,from:h.from,to:h.to,w:h.w,dash:h.dash,...(h.col?{col:BLAU}:{})})),lines:g.lin||[],
    points:(g.p||[]).filter(p=>ganz.delete(p.join())).map(([x,y,n])=>({x,y,...(n?{label:n,pos:y<0?'ru':'ro'}:{})})),texts};
}
const svg=g=>MTK.draw({...zeichne(g),lsg:true}).svg;
/* Bild zur Aufgabe: erste Funktion blau, eine zweite schwarz. hoehe in Kästchen */
const blatt=(g,hoehe,eng)=>{const z=zeichne({...g,klein:eng?2:1});z.graphs.forEach((h,i)=>{if(!i||!g.gr[i].name)h.col=BLAU});const b=MTK.draw({...z,hoehe});return b.w>80&&!eng?blatt(g,hoehe,1):b};

/* ---- Allgemeine Skizzen ohne Zahlen ---- */
const A={x:{min:-4,max:5},y:{min:-3,max:4},skala:false,klar:true},Z={x:{min:0,max:8,name:'t'},y:{min:-2,max:4,name:'Rate'},skala:false,klar:true};
const T=(x,y,t,col,anchor='middle')=>({x,y,t,anchor,col}),F1=x=>3-(x-1)**2/3,F2=x=>(x+3)*(x-1)*(x-4)/7,G1=x=>x/3-.5;
const st=(f,l)=>l.slice(1).map((b,i)=>({f,from:l[i],to:b,v:'f'})),senk=(...l)=>l.map(x=>({x1:x,y1:-3,x2:x,y2:4,dash:true}));
const dreh=(r,a,b,mehr={})=>({x:{min:0,max:9},y:{min:-3,max:3},skala:false,klar:true,graphs:[{f:r,from:a,to:b,w:5},{f:x=>-r(x),from:a,to:b,w:5}],flaechen:[{f:r,g:x=>-r(x),from:a,to:b,v:0}],lines:[a,b].map(x=>({x1:x,y1:-r(x),x2:x,y2:r(x)})),...mehr});
const ALLG={
  B02:[()=>{const f=x=>1.5+x*x/5,s=[0,1,2,3];return {...A,x:{min:-1,max:5,box:2},y:{min:-1,max:5},graphs:[{f,from:-1,to:4}],flaechen:s.flatMap(a=>[{f:()=>f(a),from:a,to:a+1,v:1},{f:()=>f(a+1),g:()=>f(a),from:a,to:a+1,v:-1}]),texts:[T(1.3,3.3,'Obersumme',ROT),T(2,.5,'Untersumme',GRUEN)]}},'Grüne Rechtecke bleiben ganz unter dem Graphen. Mit den orangen Stücken reichen sie überall über ihn hinaus.'],
  D01:[()=>{const f=x=>1+x*x/12;return {...A,x:{min:-1,max:6,name:'t'},y:{min:-1,max:4},graphs:[{f,from:0,to:5.5}],flaechen:[{f,from:0,to:3.5,v:0},{f,from:3.5,to:4.4,v:-1}],texts:[T(1.7,.6,'J(x)',BLAU),T(3.5,-.6,'x'),T(4.6,-.6,'x+h')]}},'Wird $x$ um $h$ größer, kommt der orange Streifen dazu. Er ist fast ein Rechteck.'],
  E01:[()=>({...A,graphs:[{f:x=>-.6-x*x/9}],flaechen:[{f:x=>-.6-x*x/9,from:-1,to:3,v:-1}],lines:senk(-1,3),texts:[T(1,-1.9,'A = ?',ROT)]}),'Der Graph bleibt im Intervall auf einer Seite der x-Achse. Hier liegt die Fläche darunter.'],
  E02:[()=>({...A,graphs:[{f:F2}],flaechen:st(F2,[-1.5,1,3]),lines:senk(-1.5,3),texts:[T(-.6,.9,'A₁',GRUEN),T(2.1,-.8,'A₂',ROT)]}),'An der Nullstelle wechselt der Graph die Seite. Beide Teilflächen werden einzeln berechnet und addiert.'],
  E03:[()=>({...A,graphs:[{f:F2}],flaechen:st(F2,[-3,1,4]),points:[-3,1,4].map(x=>({x,y:0})),texts:[T(-1.2,.9,'A₁',GRUEN),T(2.6,-.8,'A₂',ROT)]}),'Die Nullstellen begrenzen die Flächenstücke. Je nach Funktion gibt es ein Stück oder mehrere.'],
  E08:[()=>{const f=x=>Math.exp(x/2)-1.8;return {...A,x:{min:-2,max:5},graphs:[{f}],flaechen:st(f,[0,1.18,2.8]),lines:senk(2.8),texts:[T(2.3,.45,'A₂',GRUEN),T(.4,-1.5,'A₁',ROT)]}},'Liegt die ganze Fläche auf einer Seite, fällt eines der beiden Stücke weg.'],
  F01:[()=>{const f=x=>2+x/4,g=x=>-1+x*x/12;return {...A,graphs:[{f},{f:g}],flaechen:[{f,g,from:-2,to:3,v:1}],lines:senk(-2,3),texts:[T(.8,.8,'A = ?',GRUEN)]}},'Gesucht ist die Fläche zwischen den beiden Graphen. Wo die x-Achse verläuft, spielt keine Rolle.'],
  F02:[()=>({...A,graphs:[{f:F1},{f:G1}],flaechen:[{f:F1,g:G1,from:-2.33,to:3.35,v:1}],points:[{x:-2.28,y:G1(-2.28)},{x:3.28,y:G1(3.28)}],texts:[T(.8,1.2,'A = ?',GRUEN)]}),'Die Schnittpunkte der beiden Graphen begrenzen die Fläche.'],
  F03:[()=>({...A,graphs:[{f:F1},{f:G1}],flaechen:[{f:F1,g:G1,from:-1,to:3.28,v:1},{f:F1,g:G1,from:3.28,to:4.4,v:-1}],lines:senk(-1,4.4),points:[{x:3.28,y:G1(3.28)}],texts:[T(1,1.2,'A₁',GRUEN),T(4.1,-1.7,'A₂',ROT)]}),'Nach dem Schnittpunkt liegt der andere Graph oben. Deshalb wird dort geteilt.'],
  F05:[()=>{const f=x=>x*x/4,t=x=>2*x-4;return {...A,x:{min:-1,max:6,box:2},y:{min:-1,max:5,box:2},graphs:[{f},{f:t}],flaechen:[{f,from:0,to:2,v:1},{f,g:t,from:2,to:4,v:1},{f:t,from:2,to:4,v:-1}],lines:[{x1:4,y1:0,x2:4,y2:4,dash:true,col:ROT},{x1:2,y1:0,x2:4,y2:0,w:8,col:ROT}],points:[{x:2,y:0,col:ROT},{x:4,y:4}],
    texts:[{...T(2.5,2.3,'f'),it:true},{...T(4.75,4.6,'t'),it:true},T(3.42,.55,'A₂',ROT),{...T(3,-.45,'g',ROT),it:true},{...T(4.3,1.8,'h',ROT),it:true},T(1.62,.2,'A',GRUEN)]}},'Grün und orange zusammen sind die Fläche unter dem Graphen von $f$ bis zum Berührpunkt. Das orange Dreieck $A_2$ unter der Tangente gehört nicht dazu, deshalb ziehst du es ab. Es beginnt an der Nullstelle der Tangente. $g$ ist seine Breite, $h$ die Höhe des Berührpunkts.'],
  F05E:[()=>{const f=x=>2-x*x/2,t=x=>4-2*Math.abs(x);return {...A,y:{min:-2,max:4},graphs:[{f},{f:t}],flaechen:[{f:t,g:f,from:-2,to:2,v:1},{f,from:-2,to:2,v:-1}],points:[{x:-2,y:0},{x:2,y:0}],texts:[T(1.6,3,'A = ?',GRUEN),T(.75,.7,'A₂',ROT)]}},'Grün und orange zusammen sind das Dreieck unter den beiden Tangenten. Der orange Teil liegt unter dem Graphen von $f$. Ziehst du ihn ab, bleibt die gesuchte Fläche übrig.'],
  G01:[()=>{const f=x=>1.6+Math.sin(x)*1.2;return {...A,x:{min:-1,max:7},y:{min:-1,max:4},graphs:[{f,from:0,to:6},{f:()=>1.61,from:0,to:6,w:6}],flaechen:[{f,from:0,to:6,v:0}],texts:[T(4.7,2.1,'Mittelwert')]}},'Das Rechteck mit der Höhe des Mittelwerts ist so groß wie die Fläche unter dem Graphen.'],
  H01:[()=>dreh(x=>.8+x/6,1,7,{lines:[1,7].map(x=>({x1:x,y1:-.8-x/6,x2:x,y2:.8+x/6})).concat({x1:4,y1:0,x2:4,y2:1.467,w:7,col:GRUEN}),texts:[T(4.3,.55,'r(x)',GRUEN,'start')]}),'Der Radius ist der Abstand vom Rand bis zur x-Achse. Der Schnitt an dieser Stelle ist ein Kreis.'],
  H02:[()=>dreh(x=>.8+x/6,1,7,{lines:[1,7].map(x=>({x1:x,y1:-.8-x/6,x2:x,y2:.8+x/6})).concat({x1:4,y1:0,x2:4,y2:1.467,w:7,col:GRUEN}),texts:[T(4.3,.55,'r(x)',GRUEN,'start'),T(6,-.8,'V = ?',BLAU)]}),'Ein Drehkörper von der Seite. Der Radius ist an jeder Stelle der Abstand vom Rand zur x-Achse.'],
  H03:[()=>{const r=x=>1.5+x/7,s=()=>.6;return dreh(r,1,7,{graphs:[[r,5],[s,4]].flatMap(([f,w])=>[{f,from:1,to:7,w},{f:x=>-f(x),from:1,to:7,w}]),flaechen:[{f:r,g:s,from:1,to:7,v:0},{f:x=>-r(x),g:()=>-.6,from:1,to:7,v:0}],texts:[T(4,1.2,'Material',BLAU),T(4,.12,'Loch')]})},'Ein Körper mit Loch von der Seite. Liegt die x-Achse dagegen in der Fläche, gibt es kein Loch.'],
  H04:[()=>dreh(x=>x<5?1.8:1.8*(8-x)/3,1,8,{lines:[{x1:1,y1:-1.8,x2:1,y2:1.8},{x1:5,y1:-1.8,x2:5,y2:1.8,dash:true}],texts:[T(3,.5,'Teil 1'),T(6,.5,'Teil 2')]}),'Zerlege den Körper dort, wo sich die Form ändert.'],
  I04:[()=>{const f=t=>2.6-t*.65;return {...Z,y:{min:-3,max:3,name:'v(t)'},graphs:[{f,from:0,to:7}],flaechen:st(f,[0,4,7]),texts:[T(1.4,.6,'vorwärts',GRUEN),T(5.9,-.6,'zurück',ROT)]}},'Über der t-Achse geht es vorwärts, darunter zurück.']
};
const allg=(typ,d)=>d===2&&ALLG[typ+'E']||ALLG[typ];
return {svg,aufgabe:(t,alle=[t])=>t.blatt.map((g,i)=>blatt(g,Math.max(...alle.filter(a=>a.blatt?.[i]).map(a=>blatt(a.blatt[i]).h/5))).svg),text:g=>g.text,hat:typ=>!!ALLG[typ],
  skizze:(typ,d)=>{const g=allg(typ,d)[0]();return MTK.draw({...g,flaechen:(g.flaechen||[]).flatMap(flaeche)}).svg},skizzeText:(typ,d,ohne)=>(ohne?'':'Diese Skizze gehört nicht zu den Zahlen der Aufgabe. ')+allg(typ,d)[1]};
})();
if(typeof module!=='undefined')module.exports=MTB;
