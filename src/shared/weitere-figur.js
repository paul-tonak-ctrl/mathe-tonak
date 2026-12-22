// Platz für den Namen f oder g: dicht am eigenen Graphen, möglichst weit weg vom anderen und von den Achsen.
function namensPlatz(graphs,i,x,y){
  const punkte=g=>{const l=[];for(let u=x.min;u<=x.max;u+=.05)if((g.from===undefined||u>=g.from)&&(g.to===undefined||u<=g.to)){const v=g.f(u);if(v>=y.min-1&&v<=y.max+1)l.push([u,v])}return l};
  const eigen=punkte(graphs[i]),fremd=graphs.flatMap((g,j)=>j===i?[]:punkte(g)),nah=(l,u,v)=>Math.min(9,...l.map(p=>Math.hypot(p[0]-u,p[1]-v)));
  let best=[-9];
  for(const [a,b] of eigen.filter((_,j)=>j%3===0))for(const [p,q] of [[.4,0],[-.4,0],[.3,.35],[-.3,.35],[.3,-.35],[-.3,-.35],[0,.42],[0,-.42]]){
    const u=a+p,v=b+q;if(u<x.min+.3||u>x.max-.3||v<y.min+.4||v>y.max-.4)continue;
    const wert=Math.min(nah(eigen,u,v),.36)*4+Math.min(nah(fremd,u,v),1.2)+Math.min(u>0?u:Math.max(0,-u-.5),.5)+Math.min(v>0?v:Math.max(0,-v-.5),.5);
    if(wert>best[0]+1e-6)best=[wert,u-.08,v-.1];
  }
  return best.slice(1);
}
// Zusätzliche Zeichnungen. Reine Daten im Blatt, erst beim Anzeigen zu Kurven machen.
function weitereFigur(t,solution){
  const {curves,points,blank,noAxes,inverse,maxY,bereich,fenster,vor=[],namen}=t.graph;
  const x=fenster?fenster.x:{min:-3.5,max:3.5,box:2}, y=fenster?fenster.y:maxY?{min:-2,max:maxY,step:2,box:2}:{min:-5,max:5,box:2};
  const graphs=curves.flatMap(([p,u,v,w],i)=>{
    if(!solution&&(blank||inverse&&i))return [];
    const f=p==='line'?x=>u*x+v:p==='abs'?x=>w*Math.abs(x-u)+v:
      p==='exp'?x=>u*v**x+w:p==='log'?x=>Math.log((x-w)/u)/Math.log(v):
      p===0?x=>u*x+v:x=>p*(x-u)**2+v;
    return [{f,dash:!!i,...bereich?{from:bereich[i][0],to:bereich[i][1]}:{}}];
  });
  // namen als Text, etwa 'gf': Die Namen gehören zur Lösung und fehlen auf dem Aufgabenblatt.
  if(namen===true||namen&&solution)graphs.forEach((g,i)=>{g.label=(namen===true?'fg':namen)[i];g.at=namensPlatz(graphs,i,x,y)});
  const lines=inverse&&solution?[{x1:-3,y1:-3,x2:3,y2:3,dash:true}]:[];
  const svg=MTK.draw({x,y,graphs,lines,lsg:solution,axes:!noAxes||solution,
    points:[...solution?points.map(([x,y])=>({x,y})):[],...vor.map(([x,y])=>({x,y,label:'S',pos:curves[0][0]>0?'u':'o'}))]}).svg;
  const data={x,y,xs:points.map(p=>p[0]),ys:points.map(p=>p[1]),names:points.map(([x,y])=>'$('+MT.N(x)+'|'+MT.N(y)+')$'),
    say:i=>'Punkt '+data.names[i]};
  return {svg,data};
}
