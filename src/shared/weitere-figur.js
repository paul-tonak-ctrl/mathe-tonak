// Zusätzliche Zeichnungen. Reine Daten im Blatt, erst beim Anzeigen zu Kurven machen.
function weitereFigur(t,solution){
  const {curves,points,blank,noAxes,inverse,maxY,bereich}=t.graph;
  const x={min:-3.5,max:3.5,box:2}, y=maxY?{min:-2,max:maxY,step:2,box:2}:{min:-5,max:5,box:2};
  const graphs=curves.flatMap(([p,u,v,w],i)=>{
    if(!solution&&(blank||inverse&&i))return [];
    const f=p==='line'?x=>u*x+v:p==='abs'?x=>w*Math.abs(x-u)+v:
      p==='exp'?x=>u*v**x+w:p==='log'?x=>Math.log((x-w)/u)/Math.log(v):
      p===0?x=>u*x+v:x=>p*(x-u)**2+v;
    return [{f,dash:!!i,...bereich?{from:bereich[i][0],to:bereich[i][1]}:{}}];
  });
  const lines=inverse&&solution?[{x1:-3,y1:-3,x2:3,y2:3,dash:true}]:[];
  const svg=MTK.draw({x,y,graphs,lines,lsg:solution,axes:!noAxes||solution,
    points:solution?points.map(([x,y])=>({x,y})):[]}).svg;
  const data={x,y,xs:points.map(p=>p[0]),ys:points.map(p=>p[1]),names:points.map(([x,y])=>'$('+MT.N(x)+'|'+MT.N(y)+')$'),
    say:i=>'Punkt '+data.names[i]};
  return {svg,data};
}
