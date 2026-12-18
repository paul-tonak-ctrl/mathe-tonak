const room=(it,extra)=>growers(it,extra).reduce((s,x)=>s+(x.all||Math.max(0,x.room())*x.mm),0);
/* Freien Platz einer Seite nach Bedarf verteilen: Es wächst immer das, was am weitesten unter seinem Wunsch liegt.
   Ein Rest wird als Abstand zwischen die Aufgaben gelegt. */
function grow(page,free){
  for(const extra of [false,true]){
    const c=page.items.flatMap(it=>growers(it,extra));
    for(;;){const o=c.filter(x=>x.mm<=free&&x.room()>0).sort((a,b)=>a.lv()-b.lv())[0];if(!o)break;free-=o.mm;o.go()}
  }
  const g=Math.min(10,free/Math.max(1,page.items.length-1));if(g>.3)page.items.slice(0,-1).forEach(it=>it.gap=Math.floor(g*10)/10);
}
