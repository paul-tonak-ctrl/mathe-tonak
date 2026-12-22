/* Bilder zu den Aufgaben (t.graph → SVG mit MTK). fertig: Bild zur Lösung, vorher wird nichts verraten.
   aufBlatt: Diese Bilder gehören zur Aufgabe und stehen auf dem Blatt, die anderen nur in der Hilfe. */
const MTB=(()=>{
const aufBlatt=g=>['sekante','stand','bereich'].includes(g.art);
const gerade=(P,Q)=>x=>P[1]+(Q[1]-P[1])/(Q[0]-P[0])*(x-P[0]);
/* Namen neben die Linie: steigt sie, dann links darüber, fällt sie, rechts darüber */
const paar=(P,Q)=>{const pos=Q[1]>P[1]?'lo':'ro';return [{x:P[0],y:P[1],label:'P',pos},{x:Q[0],y:Q[1],label:'Q',pos}]};
function zeichne(g,fertig){
  if(g.art==='wurzel')return {x:{min:0,max:4,step:.5,box:1,every:2},y:{min:0,max:12,step:2,box:1},graphs:[{f:x=>g.a*Math.sqrt(Math.max(0,x))+g.b*x}]};
  if(g.art==='sekante'||g.art==='stand'){
    const {P,Q,c}=g,s=gerade(P,Q),k=x=>s(x)+c*(x-P[0])*(x-Q[0]),achsen=g.art==='sekante'?{x:{min:-5,max:6},y:{min:-4,max:6}}:
      {x:{min:0,max:9*g.sx,step:g.sx,box:1,every:g.sx===.5?2:1,name:g.nx},y:{min:0,max:10*g.sy,step:g.sy,box:1,every:2,name:g.ny}};
    return {...achsen,graphs:[{f:k},{f:s,dash:true}],points:paar(P,Q)};
  }
  if(g.art==='bereich'){
    const {P,x,lo,hi}=g,l=[{x1:x,y1:lo,x2:x,y2:hi,w:12}];
    return {x:{min:0,max:8},y:{min:0,max:9},lines:l,graphs:fertig?[lo,hi].map(y=>({f:gerade(P,[x,y]),dash:true})):[],points:[{x:P[0],y:P[1],label:'P',pos:'l'}],texts:[{x:x+.35,y:(lo+hi)/2-.2,t:'Q'}]};
  }
  const [c,b,a]=g.k,f=x=>c+b*x+a*x*x,xs=g.p,A=Math.min(...xs),E=Math.max(...xs),x0=Math.min(-1,A-1),x1=E+1,w=xs.map(f).concat(f(Math.min(E,Math.max(A,-b/2/a))));
  const sy=[1,2,5,10,20].find(s=>(Math.max(...w)-Math.min(0,...w))/s<=11),unten=Math.floor(Math.min(0,...w)/sy)*sy,oben=(Math.floor(Math.max(...w)/sy)+1)*sy,graphs=[{f}],m=g.tang;
  if(m===undefined){if(fertig)graphs.push({f:gerade([A,f(A)],[E,f(E)]),dash:true})}
  else {for(const x of xs)if(x!==m)graphs.push({f:gerade([m,f(m)],[x,f(x)]),dash:true});if(fertig)graphs.push({f:x=>f(m)+(b+2*a*m)*(x-m),w:6})}
  return {x:{min:x0,max:x1,box:x1-x0<=7?2:1},y:{min:unten,max:oben,step:sy,box:1},graphs,points:xs.map(x=>({x,y:f(x)}))};
}
const TEXT={wurzel:()=>'Der Graph beginnt bei $0$ fast senkrecht.',
  poly:(g,fertig)=>g.tang===undefined?(fertig?'Die Sekante (gestrichelt) verläuft durch die beiden Randpunkte. Ihre Steigung ist die mittlere Änderungsrate.':'Der Graph von $f$ mit den beiden Randpunkten des Intervalls.'):
    (g.p[0]<g.tang?'Gestrichelt: je eine Sekante von links und von rechts ($h=-2$ und $h=2$).':'Gestrichelt: die Sekanten für $h=2$ und $h=1$.')+(fertig?' Die durchgezogene Gerade ist die Tangente.':' Kommt $h$ näher an $0$, rückt der zweite Punkt näher heran.')};
const text=(g,fertig)=>TEXT[g.art]?.(g,fertig)||'';
return {aufBlatt,text,svg:(g,fertig)=>MTK.draw({...zeichne(g,fertig),lsg:fertig}).svg};
})();
if(typeof module!=='undefined')module.exports=MTB;
