/* Bilder zu den Aufgaben (t.graph → SVG mit MTK). fertig: Bild zur Lösung, vorher wird nichts verraten.
   aufBlatt: Diese Bilder gehören zur Aufgabe und stehen auf dem Blatt, die anderen nur in der Hilfe. */
const MTB=(()=>{
const aufBlatt=g=>['sekante','stand','bereich','steigung','wahl'].includes(g.art);
const gerade=(P,Q)=>x=>P[1]+(Q[1]-P[1])/(Q[0]-P[0])*(x-P[0]);
/* Namen neben die Linie: steigt sie, dann links darüber, fällt sie, rechts darüber */
const paar=(P,Q)=>{const pos=Q[1]>P[1]?'lo':'ro';return [{x:P[0],y:P[1],label:'P',pos},{x:Q[0],y:Q[1],label:'Q',pos}]};
const poly=k=>x=>k.reduce((s,c,e)=>s+c*x**e,0);
const ableitung=k=>k.slice(1).map((c,e)=>c*(e+1));
/* Namen mehrerer Graphen dorthin setzen, wo am meisten Platz ist (Abstände in Kästchen) */
function namen(alle,[x0,x1],[y0,y1],box){
  const gesetzt=[],kurven=Object.values(alle).map(k=>{const f=poly(k),l=[];for(let x=x0;x<=x1;x+=.1/box){const y=f(x);if(y>y0-1&&y<y1+1)l.push([x*box,y])}return l});
  return Object.entries(alle).map(([n,k])=>{
    const f=poly(k),nr=Object.keys(alle).indexOf(n);let beste=null;
    for(let x=x0;x<=x1+1e-9;x+=.25)for(const u of [-.55,.55])for(const w of [-.55,0,.55]){
      const X=x*box+u,Y=f(x)+w;
      if(X<x0*box+.3||X>x1*box-.3||Y<y0+.5||Y>y1-.5||X>-1&&X<.3||Y>-1&&Y<.3)continue;
      let eigen=9,fremd=9;
      kurven.forEach((l,j)=>{for(const [a,b] of l){const e=Math.sqrt((a-X)**2+(b-Y)**2);if(j===nr)eigen=Math.min(eigen,e);else fremd=Math.min(fremd,e)}});
      for(const [a,b] of gesetzt)fremd=Math.min(fremd,Math.hypot(a-X,b-Y)-.4);
      const p=Math.min(eigen,.45)*3+Math.min(fremd,1.5);
      if(!beste||p>beste.p+1e-9)beste={p,X,Y};
    }
    gesetzt.push([beste.X,beste.Y]);
    return {f,w:n==='f'?7:4,label:n,anchor:'middle',at:[beste.X/box,beste.Y-.2]};
  });
}
const GRUEN='#1d7a3a',ROT='#b8501a';
function zeichne(g,fertig){
  if(g.art==='steigung'){                                   // oben f, unten f′ (vor der Lösung leer), gleiche x-Achse
    const a=ableitung(g.k),f=poly(a),achsen=n=>({x:{min:-4,max:4},y:{min:-4,max:4,name:n}});
    return [{...achsen('f(x)'),graphs:[{f:poly(g.k)}]},{...achsen('f′(x)'),graphs:fertig?[{f}]:[],points:fertig?g.p.map(x=>({x,y:f(x)})):[]}];
  }
  if(g.art==='wahl'){const box=g.x[1]-g.x[0]<=4?3:1;return {x:{min:g.x[0],max:g.x[1],box},y:{min:-5,max:5},graphs:namen(g.alle,g.x,[-5,5],box)}}
  if(g.art==='tangente'){                                  // Graph, in der Lösung mit Tangenten und Berührpunkten
    const f=g.k?poly(g.k):x=>x>.05?g.a*x+g.c/x:NaN,A=Math.min(...g.s),E=Math.max(...g.s),t=g.t[0],null0=g.k?E:-t[0]/t[1];
    const x0=g.k?Math.min(-1,A-2):0,x1=Math.max(1,E+2,Math.ceil(null0)+1),ex=[];
    if(g.k)for(let x=x0+.01;x<x1;x+=.01)if((f(x)-f(x-.01))*(f(x+.01)-f(x))<0)ex.push(f(x));      // Hochpunkt und Tiefpunkt im Bild lassen
    const w=g.s.map(f).concat(0,ex,g.k?[]:[t[0]],g.t.length===1&&t[1]===0&&g.k?[f(A-2),f(E+2)]:[]);
    const hoch=Math.max(...w),tief=Math.min(...w),sy=[1,2,5,10,20].find(s=>(hoch-tief)/s<=10);
    return {x:{min:x0,max:x1,box:x1-x0<=6?2:1},y:{min:Math.floor(tief/sy)*sy-sy,max:Math.ceil(hoch/sy)*sy+sy,step:sy,box:1},
      graphs:[{f},...(fertig?g.t.map(([n,m])=>({f:x=>m*x+n,w:6})):[])],points:fertig||g.punkt?g.s.map(x=>({x,y:f(x)})):[]};
  }
  if(g.art==='vorzeichen'){
    const st=g.flach===undefined?g.n:g.n.concat(g.flach),x0=Math.min(-1,Math.min(...st)-3),x1=Math.max(1,Math.max(...st)+3),r=[x0,...g.n,x1],s={x:{min:x0,max:x1},y:{min:-5,max:5,name:'f′(x)'},graphs:[{f:poly(g.k)}]};
    if(fertig){
      s.lines=g.z.map((v,i)=>({x1:r[i],y1:0,x2:r[i+1],y2:0,w:9,col:v>0?GRUEN:ROT}));
      const frei=(a,b)=>{let m=(a+b)/2,z=m;for(let x=a+1;x<=b-1;x+=.5)if(Math.abs(x)>=1.5&&(Math.abs(z)<1.5||Math.abs(x-m)<Math.abs(z-m)))z=x;return z};   // nicht auf die y-Achse schreiben
      s.texts=g.z.map((v,i)=>({x:frei(r[i],r[i+1]),y:v>0?-1.9:1.2,t:v>0?'f steigt':'f fällt',anchor:'middle',col:v>0?GRUEN:ROT}));
      s.points=st.map(x=>({x,y:0}));
    }
    return s;
  }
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
const TEXT={tangente:(g,fertig)=>g.punkt?(fertig?'Die dickere Gerade ist die Tangente. Sie berührt den Graphen im Punkt.':'Der Graph von $f$ mit dem Berührpunkt. Dort soll die Tangente liegen.'):
    (fertig?'Die dickeren Geraden sind waagerechte Tangenten. Dort ist die Steigung $0$.':'Der Graph von $f$. An einer waagerechten Tangente hört er auf zu steigen oder zu fallen.'),
  vorzeichen:(g,fertig)=>fertig?"Wo der Graph von $f'$ über der x-Achse liegt, steigt $f$. Wo er darunter liegt, fällt $f$.":"Das ist der Graph von $f'$, nicht der von $f$. Achte darauf, wo er über und wo er unter der x-Achse liegt.",
  wurzel:()=>'Der Graph beginnt bei $0$ fast senkrecht.',
  poly:(g,fertig)=>g.tang===undefined?(fertig?'Die Sekante (gestrichelt) verläuft durch die beiden Randpunkte. Ihre Steigung ist die mittlere Änderungsrate.':'Der Graph von $f$ mit den beiden Randpunkten des Intervalls.'):
    (g.p[0]<g.tang?'Gestrichelt: je eine Sekante von links und von rechts ($h=-2$ und $h=2$).':'Gestrichelt: die Sekanten für $h=2$ und $h=1$.')+(fertig?' Die durchgezogene Gerade ist die Tangente.':' Kommt $h$ näher an $0$, rückt der zweite Punkt näher heran.')};
const text=(g,fertig)=>TEXT[g.art]?.(g,fertig)||'';
return {aufBlatt,text,svg:(g,fertig)=>[zeichne(g,fertig)].flat().map((s,i)=>(i?'<div style="height:2mm"></div>':'')+MTK.draw({...s,lsg:fertig}).svg).join('')};
})();
if(typeof module!=='undefined')module.exports=MTB;
