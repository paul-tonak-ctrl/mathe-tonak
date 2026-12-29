/* Bilder zur Funktionsuntersuchung (SVG mit MTK). Seit dem 29.12.2026 beschreiben neue Aufgaben ihr Bild für shared/graph.js (g.gr).
   svg(g): Bild zur Lösung mit den Zahlen der Aufgabe (t.graph). Es erscheint erst am Ende des Rechenwegs.
   aufgabe(g): Skizze, die schon auf dem Aufgabenblatt steht (g.blatt, bisher C01 Basis): Graph von f′ ohne Zahlen.
   skizze(typ, d, t): ALLG[typ], für Standard typ+'S' und Experte typ+'E', falls vorhanden. Allgemeine Skizze, die nur die Begriffe zeigt. Sie hat nichts mit den Zahlen der Aufgabe zu tun. */
const MTB=(()=>{
const {flaeche,svg:graphBild,blatt}=typeof MTGR!=='undefined'?MTGR:require('../../shared/graph.js');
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
/* Planfiguren ohne Koordinatensystem für Extremwertaufgaben: Maße in mm, grün = x, orange = gesucht. Nicht maßstäblich */
const plan=(w,h,teile)=>`<svg class="ks" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" style="width:${w}mm;height:${h}mm" role="img" aria-label="Skizze zur Aufgabe" font-family="KaTeX_Main,serif" font-size="4.6">${teile.join('')}</svg>`;
const re=(x,y,w,h,mehr='fill="#eef4fb" stroke="#222"')=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" stroke-width=".5" ${mehr}/>`,li=(x1,y1,x2,y2,c='#222',w=.5,mehr='')=>`<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${c}" stroke-width="${w}" ${mehr}/>`,wort=(x,y,t,c='#222',a='middle')=>`<text x="${x}" y="${y}" fill="${c}" text-anchor="${a}">${t}</text>`;
const recht=innen=>plan(80,46,[re(14,6,54,30),...innen,wort(41,43,'y',ROT),wort(9,22.5,'x',GRUEN)]);
const schachtel=()=>{const x=12,b=62,h=40,q=8;return plan(90,50,[re(x,5,b,h),...[[x,5],[x+b-q,5],[x,5+h-q],[x+b-q,5+h-q]].map(([a,c])=>re(a,c,q,q,'fill="#fff" stroke="#b8501a" stroke-dasharray="1.2 1"')),li(x+q,5+q,x+b-q,5+q,'#222',.4,'stroke-dasharray="1.6 1.2"'),li(x+q,5+h-q,x+b-q,5+h-q,'#222',.4,'stroke-dasharray="1.6 1.2"'),li(x+q,5+q,x+q,5+h-q,'#222',.4,'stroke-dasharray="1.6 1.2"'),li(x+b-q,5+q,x+b-q,5+h-q,'#222',.4,'stroke-dasharray="1.6 1.2"'),wort(x+b/2,27,'Boden'),wort(x-4,10.5,'x',GRUEN),wort(x+q/2,4,'x',GRUEN)])};
const GEHEGE=t=>{const n=/zwei Zwischenzäunen|Zwei weitere Seile/.test(t?.q)?4:3;return recht(Array.from({length:n-2},(_,i)=>li(14+54*(i+1)/(n-1),6,14+54*(i+1)/(n-1),36)).concat(Array.from({length:n-1},(_,i)=>i?wort(14+54*i/(n-1)+3,22.5,'x',GRUEN):'')))};
const TX=(x,y,t,col,anchor='middle')=>({x,y,t,anchor,col}),PF=x=>3-x*x/5;
Object.assign(ALLG,{
  A02:[()=>({...A,graphs:[{f:S3}],texts:[TX(3.4,3.1,'x → ∞',GRUEN,'end'),TX(-2.2,-3.4,'x → −∞',ROT,'start')]}),'Gefragt ist nur, was ganz links und ganz rechts passiert, weit außerhalb des Bildes.'],
  A03:[()=>({...A,graphs:[{f:x=>x*x/3-1.5},{f:x=>x**3/12,dash:true}],points:[{x:-3,y:1.5},{x:3,y:1.5}],texts:[TX(-3.6,.4,'zur y-Achse',undefined,'end'),TX(1.6,-1.6,'zum Ursprung',undefined,'start')]}),'Der durchgezogene Graph ist symmetrisch zur y-Achse. Der gestrichelte ist symmetrisch zum Ursprung: Drehst du ihn um $180^{\\circ}$, sieht er gleich aus.'],
  B02:[()=>({...A,graphs:[{f:x=>(x+2)**2*(2.5-x)/5}],points:[{x:-2,y:0},{x:2.5,y:0}],texts:[TX(-2,-.9,'berührt',GRUEN),TX(2.8,.6,'schneidet',ROT,'start')]}),'Beim Berühren bleibt der Graph auf derselben Seite der x-Achse. Beim Schneiden wechselt er die Seite.'],
  B03:[()=>({...A,graphs:[{f:x=>x*x/2-2}],lines:[{x1:-5,y1:0,x2:-2,y2:0,w:9,col:GRUEN},{x1:2,y1:0,x2:5,y2:0,w:9,col:GRUEN},{x1:-2,y1:0,x2:2,y2:0,w:9,col:ROT}],points:[{x:-2,y:0},{x:2,y:0}],texts:[TX(3.7,-.9,'positiv',GRUEN),TX(-3.7,-.9,'positiv',GRUEN),TX(1,.6,'negativ',ROT)]}),'Die Lösung sind alle x-Werte auf der x-Achse, über denen oder unter denen der Graph passend liegt.'],
  E01:[()=>({...A,graphs:[{f:S3},{f:x=>(3*x*x-12)/8,dash:true}],lines:[-2,2].map(x=>({x1:x,y1:-4,x2:x,y2:4,dash:true})),points:[{x:-2,y:2},{x:2,y:-2},{x:-2,y:0},{x:2,y:0}],texts:[TX(4.6,2.1,'f'),TX(-2.9,3.1,'f′')]}),"Durchgezogen ist der Graph von $f$, gestrichelt der Graph von $f'$. Wo $f$ einen Hochpunkt oder Tiefpunkt hat, hat $f'$ eine Nullstelle."],
  F01:[()=>recht([]),'Das Material liegt an allen vier Seiten. $x$ kommt zweimal vor und $y$ auch.'],
  F02:[()=>recht([wort(41,23,'A = ?',ROT)]),'Gesucht ist das Rechteck mit dem größten Flächeninhalt. Wird $x$ länger, wird die andere Seite kürzer.'],
  F05:[()=>{const f=PF,g=x=>x/3-1.5;return {...A,graphs:[{f},{f:g}],lines:[-2,0,2.5].map((x,i)=>({x1:x,y1:g(x),x2:x,y2:f(x),w:i===1?7:4,col:GRUEN})),texts:[TX(-3.7,1.2,'f'),TX(-4.4,-2.3,'g')]}},'Jede grüne Strecke steht senkrecht. Sie verbindet zwei Punkte mit demselben x-Wert. Gesucht ist die längste.'],
  F06:[()=>({...A,graphs:[{f:PF}],flaechen:[{f:()=>PF(2),from:0,to:2,v:1}],points:[{x:2,y:PF(2)}],texts:[TX(2,-.9,'u'),TX(2.4,PF(2)+.4,'P',undefined,'start')]}),'Die Breite des Rechtecks liest du auf der x-Achse ab. Die Höhe ist der y-Wert des Punkts auf dem Graphen.'],
  F06S:[()=>({...A,graphs:[{f:PF}],flaechen:[{f:()=>PF(2),from:-2,to:2,v:1}],points:[{x:2,y:0}],texts:[TX(2,-.9,'u'),TX(-2,-.9,'−u'),TX(2.3,.4,'P',undefined,'start')]}),'Links und rechts der y-Achse ist das Rechteck gleich breit. Die Höhe ist der y-Wert auf dem Graphen.'],
  F06E:[()=>{const f=x=>x*(5-x)/2;return {...A,x:{min:-1,max:6},y:{min:-1,max:4},graphs:[{f}],flaechen:[{f:x=>f(3.8)/3.8*x,from:0,to:3.8,v:1}],points:[{x:3.8,y:f(3.8)},{x:3.8,y:0},{x:0,y:0}],texts:[TX(3.8,-.8,'P'),TX(4.1,f(3.8)+.2,'Q',undefined,'start'),TX(-.4,.3,'O',undefined,'end')]}},'Die Grundseite des Dreiecks liegt auf der x-Achse. Die Höhe ist die Strecke von $P$ nach $Q$.'],
  G02:[()=>({...A,graphs:[{f:x=>x*x/3-1.5},{f:x=>x**3/12,dash:true}]}),'Durchgezogen: symmetrisch zur y-Achse. Gestrichelt: symmetrisch zum Ursprung.'],
  G04:[()=>({...A,graphs:[{f:x=>(x+2)**2*(2.5-x)/5}],points:[{x:-2,y:0},{x:2.5,y:0},{x:0,y:2}],texts:[TX(-2,-.9,'doppelt',GRUEN),TX(2.8,.6,'einfach',ROT,'start')]}),'Die Nullstellen legen die Faktoren fest. Der weitere Punkt legt fest, wie stark der Graph gestreckt ist.']
});
ALLG.F01S=[()=>plan(80,46,[li(6,6,76,6,'#666',2.4),re(14,7,54,29),wort(41,43,'y',ROT),wort(9,22.5,'x',GRUEN),wort(73,22.5,'x',GRUEN)]),'Oben, an der dicken Linie, braucht man kein Material. $x$ kommt zweimal vor, $y$ nur einmal.'];
ALLG.F01E=ALLG.F02E=[schachtel,'Die weißen Quadrate an den Ecken fallen weg. An den gestrichelten Linien wird geknickt.'];
ALLG.F02S=[GEHEGE,'Alle Stücke der Länge $x$ liegen parallel. Dazu kommen zwei Stücke der Länge $y$.'];
const aufgabe=g=>{const [n,m]=g.k,z=2*Math.sign(-n/m)||0;return MTK.draw({x:{min:-5,max:5},y:{min:-3,max:3,name:'f′(x)'},skala:false,graphs:[{f:x=>Math.sign(m)*(x-z)}]}).svg};
const allg=(typ,d)=>d&&ALLG[typ+'.SE'[d]]||ALLG[typ], fertig=b=>typeof b==='string'?b:MTK.draw({...b,flaechen:(b.flaechen||[]).flatMap(flaeche)}).svg;
return {aufgabe,hat:typ=>!!ALLG[typ],text:g=>g.gr?g.text:TEXT[g.art](g),svg:g=>g.gr?graphBild(g):MTK.draw({...zeichne(g),lsg:true}).svg,klein:g=>blatt({...g,breite:14}).svg,skizze:(typ,d,t)=>fertig(allg(typ,d)[0](t)),skizzeText:(typ,d)=>'Diese Skizze gehört nicht zu den Zahlen der Aufgabe. '+allg(typ,d)[1]};
})();
if(typeof module!=='undefined')module.exports=MTB;
