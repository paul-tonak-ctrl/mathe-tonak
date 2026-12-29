/* mathe-tonak · Baustein Bilder aus Graphen (MTGR) für Themen der Oberstufe (Integralrechnung, e-Funktion), zeichnet mit MTK. Eine Aufgabe beschreibt ihr Bild so:
     xs [von, bis] · gr Graphen { f, from, to, name, w, dash, col } · fl Flächen { f, g, from, to, v } · p Punkte [x, y, Name] · lin Linien
     v der Fläche: > 0 grün, < 0 orange, 0 blau, 'f' = grün, wo f über g liegt, sonst orange
     nx, ny Achsennamen · fest [unten, oben] · eng = steile Graphen am Bildrand abschneiden (2: zwischen den Punkten ganz zeigen) · ganz = auch bei Flächen den ganzen Graphen zeigen · sk = Achsen ohne Zahlen · klein = halbe Blattbreite
     lin auch { y, dash: true } für eine Asymptote
   svg(g): Bild zur Lösung · blatt(g, Höhe in Kästchen): Bild zur Aufgabe · flaeche(a): Fläche mit Farbe für MTK.draw */
var MTGR=(()=>{
const GRUEN='#1d7a3a',ROT='#b8501a',BLAU='#2d69af',SY=[.5,1,2,5,10,20,25,50,100,200,500,1000,2000],NULL=()=>0;
const farbe=v=>v>0?GRUEN:v<0?ROT:BLAU;
const flaeche=a=>a.v!=='f'?[{...a,col:farbe(a.v)}]:[{...a,f:x=>Math.max(a.f(x),(a.g||NULL)(x)),col:GRUEN},{...a,f:x=>Math.min(a.f(x),(a.g||NULL)(x)),col:ROT}];
function zeichne(g){
  const zeit=!!g.nx,a=Math.min(...g.xs),b=Math.max(...g.xs),rand=g.rand??(g.eng||g.sk||g.dreh?0:.5);
  let x0=zeit?0:Math.min(g.dreh?0:-1,Math.floor(a-rand)),x1=Math.max(1,Math.ceil(b+(zeit?.3:rand)));
  const L=g.klein?12:14,sx=x1-x0>2*L?5:x1-x0>L?2:1;x0=Math.floor(x0/sx)*sx;x1=Math.ceil(x1/sx)*sx;
  const ys=(g.p||[]).map(p=>p[1]).concat(0),nimm=(f,von,bis)=>{for(let i=0;i<=40;i++){const y=f(von+(bis-von)*i/40);if(isFinite(y))ys.push(y)}};
  if(!g.fest)for(const h of zeit||g.sk||g.ganz||!(g.fl||[]).length?[...g.gr,...(g.fl||[])]:g.dreh?g.fl:g.fl.flatMap(x=>[x,{...x,f:x.g||NULL}]))nimm(h.f,Math.max(h.from??a,a),Math.min(h.to??b,b));
  let hi=Math.max(...ys),lo=Math.min(...ys);if(g.eng){const P=(g.p||[]).map(p=>p[1]);if(g.eng===2&&P.length>1){const X=g.p.map(p=>p[0]),u=Math.min(...X),v=Math.max(...X);for(let i=0;i<=40;i++)P.push(g.gr[0].f(u+(v-u)*i/40))}hi=Math.min(hi,Math.max(6,...P));lo=Math.max(lo,Math.min(-6,...P))}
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
  return {klar:true,...(g.klein?{breite:g.breite||16}:{}),x:{min:x0,max:x1,step:sx,box,name:g.nx?.replace(/ in .*/,'')||'x'},y:{min:y0,max:y1,step:sy,box:by,name:g.ny||'y'},...(g.sk?{skala:false}:{}),
    flaechen:(g.fl||[]).flatMap(flaeche),graphs:g.gr.map(h=>({f:h.f,from:h.from,to:h.to,w:h.w,dash:h.dash,...(h.col?{col:BLAU}:{})})),lines:g.lin||[],
    points:(g.p||[]).filter(p=>ganz.delete(p.join())).map(([x,y,n])=>({x,y,...(n?{label:n,pos:y<0?'ru':'ro'}:{})})),texts};
}
const svg=g=>MTK.draw({...zeichne(g),lsg:true}).svg;
/* Bild zur Aufgabe: erste Funktion blau, eine zweite schwarz. hoehe in Kästchen */
const blatt=(g,hoehe,eng)=>{const z=zeichne({...g,klein:eng?2:1});z.graphs.forEach((h,i)=>{if(!i||!g.gr[i].name)h.col=BLAU});const b=MTK.draw({...z,hoehe});return b.w>(g.breite||16)*5&&!eng?blatt(g,hoehe,1):b};

return {GRUEN,ROT,BLAU,flaeche,svg,blatt};
})();
if(typeof module!=='undefined')module.exports=MTGR;
