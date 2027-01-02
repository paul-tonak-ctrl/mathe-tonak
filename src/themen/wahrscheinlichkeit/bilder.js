/* Wahrscheinlichkeiten · Bilder aus den Angaben in t.blatt (zur Aufgabe) und t.graph (zur Lösung): Vierfeldertafel, Verteilungstabelle, Baumdiagramm, Stabdiagramm,
   dazu allgemeine Skizzen ohne Zahlen der Aufgabe (ALLG). Maße im SVG in 0,1 mm wie in shared/koord.js. „!A“ = A mit Strich darüber, [z, n] = Bruch. */
var MTB=(()=>{
const INK='#111',LSG='#0f2a78',GRUEN='#1d7a3a',ROT='#b8501a',BLAU='#2d69af',K=typeof MTK!=='undefined'?MTK:require('../../shared/koord.js');
const minus=s=>String(s).replace('-','−');
const svg=(w,h,sagen,g)=>`<svg class="ks" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" style="width:${w/10}mm;height:${h/10}mm" role="img" aria-label="${sagen}"><g font-family="KaTeX_Main,'Times New Roman',serif" font-size="34" text-anchor="middle">${g}</g></svg>`;
const strich=(a,b,c,d,w=3,col=INK)=>`<line x1="${a}" y1="${b}" x2="${c}" y2="${d}" stroke="${col}" stroke-width="${w}"/>`;
/* Text, Ereignis mit Strich darüber oder Bruch, mittig um (x|y) */
const wort=(x,y,s,col=INK,mehr='')=>{
  if(Array.isArray(s))return `<g fill="${col}" font-size="28"><text x="${x}" y="${y-6}">${s[0]}</text><text x="${x}" y="${y+27}">${s[1]}</text></g>`+strich(x-9*Math.max(...s.map(v=>String(v).length))-3,y,x+9*Math.max(...s.map(v=>String(v).length))+3,y,2.2,col);
  const t=String(s),q=t[0]==='!';return `<text x="${x}" y="${y+11}" fill="${col}"${mehr}>${minus(q?t.slice(1):t)}</text>`+(q?strich(x-12,y-18,x+12,y-18,2.5,col):'');
};
function tafel(g){
  const B=130,H=70,V=g.v,r=g.r||V.map(z=>z[0]+z[1]),c=g.c||[0,1].map(j=>V[0][j]+V[1][j]),n='n' in g?g.n:r[0]+r[1],voll=!g.ohne,S=voll?4:3,w=S*B,h=S*H,col=g.neu?INK:LSG;
  const leer=v=>v===null,z=(x,y,v,f)=>leer(v)?'':wort(B*x+B/2,H*y+H/2,v,f);let o='';
  for(let i=1;i<S;i++)o+=strich(0,H*i,w,H*i,i===1||i===3?4:2)+strich(B*i,0,B*i,h,i===1||i===3?4:2);
  g.s.forEach((s,j)=>o+=z(j+1,0,s));g.z.forEach((s,i)=>{o+=z(0,i+1,s);V[i].forEach((v,j)=>o+=z(j+1,i+1,v,INK))});
  if(voll){o+=wort(B*3.5,H/2,'Summe')+wort(B/2,H*3.5,'Summe');r.forEach((v,i)=>o+=z(3,i+1,v,LSG));c.forEach((v,j)=>o+=z(j+1,3,v,LSG));o+=z(3,3,n,LSG)}
  return svg(w,h,'Vierfeldertafel',o);
}
function verteilung(g){
  const A=170,B=g.x.length>5?90:100,br=g.p.some(Array.isArray),H=br?100:70,w=A+B*g.x.length,h=70+H;let o=strich(0,70,w,70,4)+strich(A,0,A,h,4);
  o+=wort(A/2,35,g.k||'x',INK,' font-style="italic"')+wort(A/2,70+H/2,g.name||'P(X = x)');
  g.x.forEach((v,i)=>{const m=A+B*i+B/2;if(i)o+=strich(A+B*i,0,A+B*i,h,2);o+=wort(m,35,v)+wort(m,70+H/2,g.p[i])});
  return svg(w,h,'Tabelle der Wahrscheinlichkeitsverteilung',o);
}
function baum(g,fertig){
  const tief=k=>k?1+Math.max(...k.map(x=>tief(x.k))):0,D=tief(g.k),DX=D>2?215:250,ZY=112,W=g.k.some(a=>a.e||(a.k||[]).some(b=>b.e));let n=0,o='',u='';
  const setz=(k,t)=>k.map(a=>{const e={...a,x:30+DX*t,u:a.k&&a.k.length?setz(a.k,t+1):null};e.y=e.u?(e.u[0].y+e.u.at(-1).y)/2:ZY*n+++ZY/2;return e});
  const B=setz(g.k,1),y0=(B[0].y+B.at(-1).y)/2,mal=(x,y,l)=>l.forEach(a=>{
    o+=strich(x,y,a.x-28,a.y,2.5,BLAU);const f=.56,mx=x+(a.x-28-x)*f,my=y+(a.y-y)*f;
    const b=Array.isArray(a.p)?52:17*String(a.p||"").length+10;                                           // Dezimalzahlen brauchen mehr Platz als Brüche
    if(a.p)u+=`<rect x="${mx-b/2}" y="${my-34}" width="${b}" height="68" fill="#fff"/>`+wort(mx,my,a.p);
    if(a.w)u+=`<rect x="${mx-18}" y="${my-24}" width="36" height="48" fill="#fff"/>`+wort(mx,my,a.w,GRUEN);
    u+=wort(a.x,a.y,a.t,INK,' font-weight="700"');if(a.e)u+=wort(a.x+75,a.y,a.e);if(a.u)mal(a.x+28,a.y,a.u)});
  mal(14,y0,B);
  return svg(30+DX*D+(W?120:35),ZY*n,'Baumdiagramm',`<circle cx="10" cy="${y0}" r="7" fill="${INK}"/>`+o+u);
}
const stab=g=>{const a=g.x[0]<0?g.x[0]-1:0,b=g.x.at(-1)+1,m=Math.max(...g.p);return K.draw({x:{min:a,max:b,step:1,box:b-a>6?1:2},y:{min:0,max:Math.min(1,m+.1),step:.1,box:1,name:'P(X = x)'},lsg:true,lines:g.x.map((x,i)=>({x1:x,y1:0,x2:x,y2:g.p[i],w:14}))}).svg};
const ART={tafel,verteilung,baum,stab};
/* zwei Kreise für A und B */
const kreise=(f={})=>svg(620,330,'Zwei überlappende Kreise für A und B',`<defs><clipPath id="wkA"><circle cx="235" cy="175" r="115"/></clipPath></defs><rect x="4" y="4" width="612" height="322" fill="#fff" stroke="${INK}" stroke-width="3"/>`+
  `<circle cx="235" cy="175" r="115" fill="#dbe8f6"/><circle cx="385" cy="175" r="115" fill="#dff0e2"/><circle cx="385" cy="175" r="115" fill="#f6dfcf" clip-path="url(#wkA)"/><circle cx="235" cy="175" r="115" fill="none" stroke="${BLAU}" stroke-width="4"/><circle cx="385" cy="175" r="115" fill="none" stroke="${GRUEN}" stroke-width="4"/>`+
  wort(150,48,'A',BLAU)+wort(470,48,'B',GRUEN)+'<g font-size="28">'+wort(185,175,'nur A')+wort(310,175,'beides',ROT)+wort(435,175,'nur B')+wort(560,300,'keines')+'</g>');
const MENGE='Jedes Ergebnis liegt in genau einem der vier Bereiche: nur in $A$, nur in $B$, in beiden oder in keinem. Überlege, welche Bereiche zu deiner Aufgabe gehören.';
const BAUM=()=>baum({k:[{t:'1',w:'?',k:[{t:'1',w:'?'},{t:'2',w:'?'}]},{t:'2',w:'?',k:[{t:'1',w:'?'},{t:'2',w:'?'}]}]});
const PFAD='Jeder Weg vom Start bis ganz rechts ist ein Pfad. Die Ziffern 1 und 2 stehen für zwei mögliche Ergebnisse, zum Beispiel zwei Farben. Zeichne so einen Baum für deine Aufgabe und überlege, welche Pfade du brauchst.';
const ALLG={A03:[kreise,MENGE],A04:[kreise,MENGE],D03:[kreise,MENGE],D04:[kreise,MENGE+' Es kann auch sein, dass sich die Kreise nicht überlappen oder einer ganz im anderen liegt.'],D05:[kreise,MENGE],
  C03:[BAUM,PFAD],C04:[BAUM,PFAD],C05:[BAUM,PFAD],C06:[BAUM,PFAD]};
const TEXT={tafel:'Die vier Felder in der Mitte ergeben zusammen die Gesamtzahl.',verteilung:'Alle Wahrscheinlichkeiten in der Tabelle ergeben zusammen $1$.',baum:'Die Wahrscheinlichkeiten an den Ästen, die von einem Punkt ausgehen, ergeben zusammen $1$.',stab:'Die Höhen aller Stäbe ergeben zusammen $1$.'};
const zeig=g=>ART[g.art](g);
return {svg:zeig,aufgabe:t=>[zeig(t.blatt)],text:g=>TEXT[g.art],hat:typ=>!!ALLG[typ],skizze:typ=>ALLG[typ][0](),skizzeText:typ=>'Diese Skizze gehört nicht zu den Zahlen der Aufgabe. '+ALLG[typ][1]};
})();
if(typeof module!=='undefined')module.exports=MTB;
