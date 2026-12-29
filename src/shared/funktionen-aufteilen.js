  const gb=sheet.grund.concat(sheet.mehr).map(g=>{g.items.forEach(x=>{x.html=x.s.map(l=>'<div>'+K(l)+'</div>').join('')});
    const wide=g.wide||g.items.some(x=>measure(x.html,40,1).w>39.5||qwid(`a)&nbsp;${K(x.q)}`)>39.5);const w=wide?80:40;   // Aufgabe oder Lösung passt nicht in 40 mm: zwei Spalten
    const need=Math.max(10,c5(Math.max(...g.items.map(x=>measure(x.html,w,1).h))+2));
    return {k:'gr',g,w,need,fh:Math.max(g.min,need),lines:Math.ceil(g.items.length*w/160)}});
  const gItems=gb.map((x,i)=>{x.g.l=String(an+i);return Object.assign(x,{first:i===0,n:an+i})});
  let head=headHTML();
  // echte Höhen messen
  const mc=$('mC');mc.innerHTML='<div class="it">'+head+'</div>'+items.concat(gItems).map(it=>'<div class="it">'+itemHTML(it)+'</div>').join('');
  const hs=[...mc.children].map(e=>e.offsetHeight/PXMM);
  // Passt Aufgabe 1 nicht unter den Kasten, rückt er enger zusammen. Umsortieren geht nicht: Mit und ohne Kasten sollen die Aufgaben gleich heißen.
  if(items.length&&hs[0]+hs[1]>CAP){head=head.replace('class="box"','class="box eng"');mc.innerHTML='<div class="it">'+head+'</div>';hs[0]=mc.firstChild.offsetHeight/PXMM;
    // Reicht das nicht, gibt das Rechenfeld Reihen ab, solange die Lösung hineinpasst
    const it=items[0],min=Math.max(...it.g.items.map(t=>measure(t.html,it.breit||80).h));while(hs[0]+hs[1]>CAP&&it.fh-5>=min){it.fh-=5;hs[1]-=5}}
  mc.innerHTML='';
  const headH=hs[0];items.concat(gItems).forEach((it,i)=>it.h=hs[i+1]);
  function paginate(gis){
    const pages=[{items:[],used:headH}];
    items.concat(gis).forEach(it=>{let cur=pages[pages.length-1];if(cur.used+it.h>CAP&&cur.items.length){cur={items:[],used:0};pages.push(cur)}
      cur.items.push(it);cur.used+=it.h+(cur.items.length===1&&it.k==='row'&&!it.first?CONT:0)});
    return pages;
  }
  const gn=sheet.grund.length;let gis=gItems.slice(0,gn),pages=paginate(gis);
  while(gis.length>1){const L=pages[pages.length-1];if(pages.length>1&&L.items.every(i=>i.k==='gr')&&L.used<0.5*CAP){gis.pop();pages=paginate(gis)}else break}
  if(gis.length<gn){const P=paginate(gItems.slice(0,gn));if(P.length===pages.length){gis=gItems.slice(0,gn);pages=P}}   // Streichen hat keine Seite gespart
  let B=balance(items.concat(gis),pages.length,headH);
  // bliebe viel Platz leer oder würden die Rechenfelder viel zu groß, kommt weiteres Grundlagen-Training dazu (ohne neue Seite)
  if(gis.length===gn&&(B.leer>25||B.gross>80)){let top=0;
    for(let k=1;gn+k<=gItems.length;k++){const M=balance(items.concat(gItems.slice(0,gn+k)),pages.length,headH);if(!M)break;if(M.c+15000*k<B.c+15000*top){B=M;top=k}}
    gis=gItems.slice(0,gn+top);B=balance(items.concat(gis),pages.length,headH)}
  pages=B.pages;
