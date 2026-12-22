/* Planfigur zur Sachaufgabe „Rechteck“ (E4). Die Seiten sind immer gleich gezeichnet und verraten nichts. */
function skizzeL(t,fertig){
  const g=t.giv;
  if(t.typ!=='E4'||!g?.recht)return null;
  const {C,t:text,quer,hoch,strich}=MTZ,L=100,R=270,M=214,O=52,U=150,o={c:C.rot,f:1},gr={c:C.gruen,f:1};
  const h=`<rect x="${L}" y="${O}" width="${R-L}" height="${U-O}" fill="#eef6ea" stroke="${C.blau}" stroke-width="3"/>`
    +text((L+R)/2,96,'Umfang',{a:'middle',c:C.gruen,g:15,w:1})+text((L+R)/2,117,g.U+' '+g.e,{a:'middle',...gr,w:1})
    +hoch(L-12,O,U,C.rot)+text(L-20,107,fertig?g.b+' '+g.e:'y = ?',{a:'end',...o})
    +quer(O-10,L,R,C.rot)+text((L+R)/2,O-17,fertig?g.l+' '+g.e:'x = ?',{a:'middle',...o})
    +strich(M,U,M,U+22,C.grau,1.5,1)+quer(U+14,L,M,C.grau)+text((L+M)/2,U+34,'wie breit',{a:'middle',c:C.grau,g:15})
    +quer(U+14,M,R,C.gruen)+text((M+R)/2,U+34,g.k+' '+g.e,{a:'middle',...gr});
  return {svg:MTZ.svg(184,'Rechteck mit '+g.U+' '+g.e+' Umfang, '+g.k+' '+g.e+' länger als breit. '+(fertig?g.l+' '+g.e+' lang und '+g.b+' '+g.e+' breit.':'Länge x und Breite y sind gesucht.'),h),
    text:MTZ.text('der Umfang und wie viel länger das Rechteck als breit ist.','die Länge x und die Breite y.','Wie oft kommt jede Seite im Umfang vor? Wie schreibst du die Länge mit der Breite?','Die Skizze ist nicht maßstabsgetreu.')};
}
if(typeof module!=='undefined')module.exports=skizzeL;
