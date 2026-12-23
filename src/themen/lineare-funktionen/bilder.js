/* Bilder und Wertetabellen (t.graph, t.tab → HTML). fertig: Bild zur Lösung, vorher wird nichts verraten.
   vor: 'bild' = der Graph gehört zur Aufgabe, 'leer' = nur Achsen, 'karo' = Achsen ohne Zahlen, die Einteilung wählt der Schüler selbst */
const MTB=(()=>{
const ROT='#b8501a';
/* x-Achse verlängern, bis das Bild 80 mm breit ist wie das Rechenfeld. Ein Ausschnitt (min > 0) behält seinen Bereich, dort wird nur das Karo aufgefüllt */
function breit(g){
  if(g.x.min>0)return g;
  let x={...g.x},s=x.step||1;
  for(let i=0;i<32;i++){
    const n={...x};if(i%2&&x.min<0)n.min-=s;else n.max+=s;
    if(MTK.draw({x:n,y:g.y}).w<=80)x=n;else if(i%2||x.min>=0)break;
  }
  return {...g,x};
}
/* Namen der Geraden dorthin setzen, wo am meisten Platz ist (Abstände in Kästchen) */
function namen(g){
  const {x:ax,y:ay}=g,bx=(ax.box||1)/(ax.step||1),by=(ay.box||1)/(ay.step||1),gesetzt=(g.p||[]).concat(g.loesP||[]).map(([x,y])=>[x*bx,y*by]);
  return g.g.map(([m,n,name,from,to])=>{
    const f=x=>m*x+n,o={f,from,to};if(!name)return o;
    const abst=(X,Y,[a,b])=>Math.abs(a/bx*by*X-Y+b*by)/Math.hypot(a/bx*by,1);
    let beste=null;
    for(let x=ax.min;x<=ax.max+1e-9;x+=.5/bx)for(const v of [-.7,.7]){
      const X=x*bx,Y=f(x)*by+v*Math.hypot(m/bx*by,1);
      if(X<ax.min*bx+.4||X>ax.max*bx-.4||Y<ay.min*by+.5||Y>ay.max*by-.5||X>-1.1&&X<.5||Y>-1.1&&Y<.5||ax.min>0&&X<ax.min*bx+1)continue;
      let frei=1.6;
      for(const h of g.g)if(h[2]!==name)frei=Math.min(frei,abst(X,Y,h));
      for(const [a,b] of gesetzt)frei=Math.min(frei,Math.hypot(a-X,b-Y)*.8);
      const wert=frei+.01*Math.abs(X);
      if(!beste||wert>beste.wert+1e-9)beste={wert,X,Y};
    }
    gesetzt.push([beste.X,beste.Y]);
    return {...o,label:name,anchor:'middle',at:[beste.X/bx,(beste.Y-.2)/by]};
  });
}
function spec(g,fertig){
  g=breit(g);
  const zeig=fertig||g.vor==='bild',schnitt=g.x.min>0,s={x:g.x,y:schnitt?{...g.y,rand:true}:g.y,lsg:fertig,breite:16,skala:zeig||g.vor!=='karo'};
  s.texts=schnitt?[{x:g.x.min,y:-.72*(g.y.step||1),t:String(g.x.min),anchor:'middle',col:'#111'}]:[];   // die y-Achse ist nicht im Bild: Zahl am linken Rand ergänzen
  if(!zeig)return s;
  const steigt=g.g[0][0]>0,pos=steigt?'lo':'ro',P=(g.p||[]).concat(fertig?g.loesP||[]:[]);
  s.graphs=namen(g);
  s.points=P.map(([x,y,label])=>({x,y,label,pos:label==='S'&&g.g.length>1?'o':x===g.x.min&&steigt?'ru':pos}));
  s.lines=[];
  if(g.dr&&(fertig||!g.drL))for(const [a,b] of g.dr){const [x1,y1]=g.p[a],[x2,y2]=g.p[b];s.lines.push({x1,y1,x2,y2:y1,col:ROT,dash:true},{x1:x2,y1,x2,y2,col:ROT,dash:true})}
  if(fertig)for(const [x,y] of g.loes||[]){s.lines.push({x1:x,y1:0,x2:x,y2:y,col:ROT,dash:true},{x1:0,y1:y,x2:x,y2:y,col:ROT,dash:true});s.points.push({x,y,col:ROT})}
  return s;
}
const zahl=(v,geld)=>geld&&v%1?v.toFixed(2).replace('.','{,}'):String(+v.toFixed(4)).replace('.','{,}');
/* Wertetabelle, 80 mm breit wie das Rechenfeld. K = KaTeX. Maße stehen hier, damit Blatt, Hilfe und Prüfbereich gleich aussehen */
function tabelle(t,fertig,K){
  const wort=!/^x$/.test(t.n[0]),td='border:.6pt solid #111;padding:0;text-align:center;font-size:10.5pt;color:#111;height:',kopf=n=>wort?n:K(n);
  const reihe=(n,v,h,leer)=>`<tr><td style="${td}${h}mm;width:${wort?18:12}mm;font-weight:700">${kopf(n)}</td>${v.map(z=>`<td style="${td}${h}mm${t.leer&&fertig?';color:#0f2a78':''}">${leer?'':K(zahl(z,t.geld&&v===t.y))}</td>`).join('')}</tr>`;
  return `<table style="border-collapse:collapse;table-layout:fixed;width:80mm;max-width:100%;margin:0 0 2.5mm;background:#fff">${reihe(t.n[0],t.x,7.5).replace(/;color:#0f2a78/g,'')}${reihe(t.n[1],t.y,t.leer?9:7.5,t.leer&&!fertig)}</table>`;
}
return {spec,tabelle,svg:(g,fertig)=>MTK.draw(spec(g,fertig)).svg};
})();
if(typeof module!=='undefined')module.exports=MTB;
