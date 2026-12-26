/* Bilder zur Funktionsuntersuchung (SVG mit MTK).
   svg(g): Bild zur Lösung mit den Zahlen der Aufgabe (t.graph). Es erscheint erst am Ende des Rechenwegs.
   aufgabe(g): Skizze, die schon auf dem Aufgabenblatt steht (g.blatt, bisher C01 Basis): Graph von f′ ohne Zahlen.
   skizze(typ): allgemeine Skizze, die nur die Begriffe zeigt. Sie hat nichts mit den Zahlen der Aufgabe zu tun. */
const MTB=(()=>{
const poly=k=>x=>k.reduce((s,c,e)=>s+c*x**e,0),GRUEN='#1d7a3a',ROT='#b8501a',farbe=v=>v>0?GRUEN:ROT;
const SY=[.5,1,2,5,10,20,50,100];
/* Rahmen um die x-Werte xs und die y-Werte ys, höchstens 10 Schritte hoch */
function rahmen(xs,ys,rand=2){
  const x0=Math.min(-1,Math.floor(Math.min(...xs)-rand)),x1=Math.max(1,Math.ceil(Math.max(...xs)+rand)),hi=Math.max(0,...ys),lo=Math.min(0,...ys),sy=SY.find(s=>(hi-lo)/s<=9)||200;
  return {x:{min:x0,max:x1,box:x1-x0<=7?2:1},y:{min:Math.floor(lo/sy+1e-9)*sy-sy,max:Math.ceil(hi/sy-1e-9)*sy+sy,step:sy,box:1}};
}
const POS={H:'o',T:'u',W:'ro'};
/* Schrift neben die Stelle, aber nicht auf die y-Achse */
const frei=(a,b)=>{let m=(a+b)/2,z=m;for(let x=a+.5;x<=b-.5;x+=.25)if(Math.abs(x)>=1.5&&(Math.abs(z)<1.5||Math.abs(x-m)<Math.abs(z-m)))z=x;return z};
function zeichne(g){
  const f=g.k&&poly(g.k),P=(g.p||[]).map(([x,y,n])=>({x,y,...(n?{label:n[0],pos:POS[n[0]]}:{})})),O=(g.offen||[]).map(([x,y])=>({x,y,mark:'o'}));
  if(g.art==='punkte'){
    const xs=g.p.map(p=>p[0]).concat(g.flach||[]),r=rahmen(xs,xs.map(f).concat((g.ex||[]).map(z=>z[1]),g.p.length<2?[f(xs[0]-1.5),f(xs[0]+1.5)]:g.ex?[]:[...Array(23)].map((_,i)=>{const a=Math.min(...xs)-.6,b=Math.max(...xs)+.6;return f(a+(b-a)*i/22)})));
    return {...r,graphs:[{f},...(g.t||[]).map(([n,m])=>({f:x=>m*x+n,w:6}))],points:P.concat((g.flach||[]).map(x=>({x,y:f(x)})))};
  }
  if(g.art==='sach'){                                       // Sachaufgabe: nur der Zeitraum aus der Aufgabe, Achsen mit Größe
    const ys=[];for(let t=0;t<=g.T;t+=.1)ys.push(f(t));const hi=Math.max(...ys),sy=SY.find(s=>hi/s<=9)||[200,500,1000].find(s=>hi/s<=9)||2000;
    return {x:{min:0,max:g.T+1,box:g.T<=6?2:1,name:g.nx},y:{min:0,max:Math.ceil(hi/sy)*sy+sy,step:sy,box:1,name:g.ny},graphs:[{f,from:0,to:g.T,w:6}],points:P};
  }
  if(g.ganz){                                               // gesuchter Bereich farbig, der übrige Graph dünn. Offene Bereiche laufen bis zum Bildrand
    const [a,b]=g.b[0],e=[a===-Infinity?b-2:a,b===Infinity?a+2:b],r=rahmen(e.concat(P.map(p=>p.x)),e.map(f).concat(P.map(p=>p.y)),1);
    return {...r,graphs:[{f},{f,from:Math.max(a,r.x.min),to:Math.min(b,r.x.max),col:GRUEN,w:9}],points:P.concat([a,b].filter(x=>isFinite(x)&&!P.some(q=>q.x===x)).map(x=>({x,y:f(x)})))};
  }
  if(g.art==='verlauf'){
    const r=rahmen(g.p.map(p=>p[0]),g.p.map(p=>p[1]).concat(g.p.length<2?[f(g.p[0][0]-1),f(g.p[0][0]+1)]:[]));
    return {...r,graphs:g.b.map(([a,b,v])=>({f,from:Math.max(a,r.x.min),to:Math.min(b,r.x.max),col:farbe(v),w:7})),points:P};
  }
  if(g.art==='vorzeichen'){
    const st=g.w.concat(g.flach??[]),A=Math.min(...st),E=Math.max(...st),ys=[];for(let x=A-1;x<=E+1;x+=.25)ys.push(f(x));
    const r=rahmen(st,ys,3),sy=r.y.step;
    r.y.min=Math.min(r.y.min,-3*sy);r.y.max=Math.max(r.y.max,3*sy);r.y.name=g.n.replace(/'/g,'′')+'(x)';r.x.box=g.n==="f''"&&r.x.max-r.x.min<=10?2:1;
    const w=g.n==="f'"?['f steigt','f fällt']:r.x.box>1?['linksgekrümmt','rechtsgekrümmt']:['links','rechts'],T=g.b.map(([a,b,v])=>[Math.max(a,r.x.min),Math.min(b,r.x.max),v]);
    return {...r,graphs:[{f}],lines:T.map(([a,b,v])=>({x1:a,y1:0,x2:b,y2:0,w:9,col:farbe(v)})),points:st.map(x=>({x,y:0})),
      texts:T.map(([a,b,v])=>({x:frei(a,b),y:(v>0?-1.9:1.2)*sy,t:w[v>0?0:1],anchor:'middle',col:farbe(v)}))};
  }
  if(g.art==='intervall'){
    const r=rahmen([g.von,g.bis],P.concat(O).map(p=>p.y),1);
    return {...r,graphs:[{f,from:g.von,to:g.bis,w:6}],points:P.concat(O)};
  }
  // Wertemenge: Graph und auf der y-Achse alle Werte, die vorkommen
  const s=g.p[0][0],ganz=g.teile[0][0]===-Infinity,ends=ganz?[s]:g.teile.flat(),r=rahmen(ends,P.concat(O).map(p=>p.y).concat(ganz?[f(s-2),f(s+2)]:[]),ganz?3:1);
  return {...r,graphs:g.teile.map(([a,b])=>({f,from:Math.max(a,r.x.min),to:Math.min(b,r.x.max)})),
    lines:g.w.map(([a,b])=>({x1:0,y1:Math.max(a,r.y.min),x2:0,y2:Math.min(b,r.y.max),w:14,col:GRUEN})),points:P.concat(O)};
}
const TEXT={punkte:g=>g.t?'Der Graph mit dem, was du berechnet hast. Die Tangente ist dicker gezeichnet.':g.flach?.length?'Der Graph mit den berechneten Punkten. Der Punkt ohne Namen gehört zur Stelle, die du genauer prüfen musstest.':'Der Graph mit den berechneten Punkten.',
  sach:g=>g.p.length<2?'Der markierte Punkt gehört zum berechneten Zeitpunkt.':'Markiert sind Anfang, Wendepunkt und Ende. Vergleiche, wie steil der Graph dort ist.',
  verlauf:g=>g.ganz?'Der grüne Teil des Graphen erfüllt beide Bedingungen.':g.kr?'Grün ist der Graph linksgekrümmt, orange ist er rechtsgekrümmt.':'Grün steigt der Graph, orange fällt er.',
  vorzeichen:g=>g.n==="f'"?"Das ist der Graph von $f'$. Liegt er über der x-Achse, steigt $f$. Liegt er darunter, fällt $f$.":"Das ist der Graph von $f''$. Liegt er über der x-Achse, ist $f$ linksgekrümmt. Liegt er darunter, ist $f$ rechtsgekrümmt.",
  intervall:g=>'Der Graph im angegebenen Intervall.'+(g.offen?' Der leere Kreis gehört nicht dazu.':''),
  menge:g=>'Der grüne Balken auf der y-Achse zeigt die Wertemenge.'+(g.offen?' Der leere Kreis gehört nicht zum Graphen.':'')};

/* ---- Allgemeine Skizzen ohne Zahlen ---- */
const S3=x=>(x**3-12*x)/8,waag=(x,y,l=1.3)=>({x1:x-l,y1:y,x2:x+l,y2:y,dash:true}),A={x:{min:-5,max:5},y:{min:-4,max:4},skala:false};
const ALLG={
  C02:[()=>({...A,graphs:[{f:S3}],lines:[waag(-2,2),waag(2,-2)],points:[{x:-2,y:2},{x:2,y:-2}],texts:[{x:-2,y:2.6,t:'Hochpunkt',anchor:'middle'},{x:2,y:-3.1,t:'Tiefpunkt',anchor:'middle'}]}),
    'Am Hochpunkt und am Tiefpunkt ist die Tangente waagerecht. Am Hochpunkt steigt der Graph zuerst und fällt danach, am Tiefpunkt ist es umgekehrt.'],
  C01:[()=>({...A,graphs:[[-5,-2,1],[-2,2,-1],[2,5,1]].map(([from,to,v])=>({f:S3,from,to,col:farbe(v),w:7})),points:[{x:-2,y:2},{x:2,y:-2}],texts:[{x:-3.9,y:.8,t:'steigt',anchor:'end',col:GRUEN},{x:.6,y:.5,t:'fällt',col:ROT},{x:3.9,y:.8,t:'steigt',col:GRUEN}]}),
    'Gehe von links nach rechts am Graphen entlang. Grün geht es nach oben, orange nach unten.'],
  // Experte: f′ ist an einer Stelle 0, wechselt dort aber nicht das Vorzeichen
  C01E:[()=>{const f=x=>(2*x*x+8*x-x**4/4-2*x**3/3-4)/5;return {...A,graphs:[[-5,2,1],[2,5,-1]].map(([from,to,v])=>({f,from,to,col:farbe(v),w:7})),lines:[waag(-2,f(-2)),waag(2,f(2))],points:[{x:-2,y:f(-2)},{x:2,y:f(2)}],texts:[{x:-2.2,y:-1.4,t:'steigt',anchor:'end',col:GRUEN},{x:-.7,y:.6,t:'steigt weiter',anchor:'end',col:GRUEN},{x:3.6,y:.8,t:'fällt',col:ROT}]}},
    'An beiden markierten Punkten ist die Tangente waagerecht. Links steigt der Graph danach einfach weiter, rechts fällt er.'],
  C03:[()=>({...A,graphs:[{f:S3,from:-4,to:3}],lines:[-4,3].map(x=>({x1:x,y1:-4,x2:x,y2:4,dash:true})),points:[{x:-4,y:S3(-4)},{x:-2,y:2},{x:2,y:-2},{x:3,y:S3(3)}],texts:[{x:-4.1,y:-3.6,t:'Rand',anchor:'end'},{x:3.1,y:-3.6,t:'Rand'},{x:-2,y:2.6,t:'innen',anchor:'middle'},{x:2,y:-3.1,t:'innen',anchor:'middle'}]}),
    'Nur der Teil zwischen den gestrichelten Linien zählt. Infrage kommen die Extremstellen innen und die beiden Ränder.'],
  C04:[()=>({...A,graphs:[{f:x=>x*x/2-2,from:-1.5,to:3}],lines:[{x1:0,y1:-2,x2:0,y2:2.5,w:14,col:GRUEN},{x1:0,y1:2.5,x2:3,y2:2.5,dash:true}],points:[{x:-1.5,y:-.875},{x:0,y:-2},{x:3,y:2.5}],texts:[{x:-.4,y:1.2,t:'Wertemenge',anchor:'end',col:GRUEN}]}),
    'Der grüne Balken auf der y-Achse zeigt alle y-Werte, die der Graph erreicht. Das ist die Wertemenge.'],
  D02:[()=>({...A,graphs:[{f:S3,from:-5,to:0,col:ROT,w:7},{f:S3,from:0,to:5,col:GRUEN,w:7}],points:[{x:0,y:0}],texts:[{x:-1.2,y:2.6,t:'Rechtskurve',anchor:'end',col:ROT},{x:1.2,y:-3,t:'Linkskurve',col:GRUEN},{x:.4,y:.4,t:'Wendepunkt'}]}),
    'Fahre in Gedanken von links nach rechts auf dem Graphen. Hier kommt zuerst eine Rechtskurve und dann eine Linkskurve. Das ist ein Rechts-Links-Wendepunkt. Am Links-Rechts-Wendepunkt ist es umgekehrt.'],
  D03:[()=>({...A,graphs:[{f:x=>x**3/12}],lines:[waag(0,0,2.5)],points:[{x:0,y:0}],texts:[{x:-.4,y:.7,t:'Sattelpunkt',anchor:'end'}]}),
    'Am Sattelpunkt wechselt die Krümmung, und die Tangente ist waagerecht. Der Graph steigt davor und danach.'],
  D01:[()=>({...A,graphs:[{f:S3,from:-5,to:0,col:ROT,w:7},{f:S3,from:0,to:5,col:GRUEN,w:7}],points:[{x:0,y:0}],texts:[{x:-1.2,y:2.6,t:'rechtsgekrümmt',anchor:'end',col:ROT},{x:1.2,y:-3,t:'linksgekrümmt',col:GRUEN}]}),
    'In einer Rechtskurve ist der Graph rechtsgekrümmt, in einer Linkskurve linksgekrümmt. An der Wendestelle geht das eine in das andere über.'],
  D04:[()=>({x:{min:0,max:8,name:'t'},y:{min:0,max:7,name:'Bestand'},skala:false,graphs:[{f:t=>1+5*(3*(t/7)**2-2*(t/7)**3),from:0,to:7,w:6}],lines:[{x1:1.9,y1:3.5-1.6*7.5/7,x2:5.1,y2:3.5+1.6*7.5/7,dash:true}],points:[{x:3.5,y:3.5}],texts:[{x:4,y:3,t:'am steilsten'}]}),
    'Je steiler der Graph ist, desto schneller ändert sich der Bestand. Hier ist er am Wendepunkt am steilsten. Am Anfang und am Ende des Zeitraums kann er in anderen Fällen aber noch steiler sein.'],
  D05:[()=>({...A,graphs:[{f:S3,from:-5,to:5}],lines:[{x1:-2.6,y1:3.9,x2:2.6,y2:-3.9}],points:[{x:0,y:0}],texts:[{x:.4,y:.5,t:'Wendepunkt'},{x:1.9,y:-3.6,t:'Tangente'}]}),
    'Die Wendetangente berührt den Graphen im Wendepunkt. Auf der einen Seite liegt sie über dem Graphen, auf der anderen darunter.']
};
const aufgabe=g=>{const [n,m]=g.k,z=2*Math.sign(-n/m)||0;return MTK.draw({x:{min:-5,max:5},y:{min:-3,max:3,name:'f′(x)'},skala:false,graphs:[{f:x=>Math.sign(m)*(x-z)}]}).svg};
const allg=(typ,d)=>d===2&&ALLG[typ+'E']||ALLG[typ];
return {aufgabe,text:g=>TEXT[g.art](g),svg:g=>MTK.draw({...zeichne(g),lsg:true}).svg,skizze:(typ,d)=>MTK.draw(allg(typ,d)[0]()).svg,skizzeText:(typ,d)=>'Diese Skizze gehört nicht zu den Zahlen der Aufgabe. '+allg(typ,d)[1]};
})();
if(typeof module!=='undefined')module.exports=MTB;
