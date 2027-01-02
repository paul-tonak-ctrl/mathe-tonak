/* Binomialverteilung · Bilder: Histogramm { art: 'hist', von, p: [Höhen], zahl: Höhen anschreiben, mark: [von, bis], name }, Tabelle wie bei den Wahrscheinlichkeiten,
   dazu allgemeine Skizzen ohne Zahlen der Aufgabe. Maße im SVG in 0,1 mm. */
/*@include themen/wahrscheinlichkeit/bilder.js*/
var MTB=(B=>{
const INK='#111',BLAU='#2d69af',ROT='#b8501a',GRUEN='#1d7a3a',zahl=(v,n)=>v.toFixed(n).replace('.',',');
const svg=(w,h,sagen,g)=>`<svg class="ks" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" style="width:${w/10}mm;height:${h/10}mm" role="img" aria-label="${sagen}"><g font-family="KaTeX_Main,'Times New Roman',serif" font-size="30" text-anchor="middle">${g}</g></svg>`;
const strich=(a,b,c,d,w=3,col=INK)=>`<line x1="${a}" y1="${b}" x2="${c}" y2="${d}" stroke="${col}" stroke-width="${w}"/>`, text=(x,y,s,m='')=>`<text x="${x}" y="${y}"${m}>${s}</text>`;
function hist(g){
  const L=92,O=62,H=270,n=g.p.length,b=n<11?60:Math.floor(620/n),max=Math.max(...g.p),step=[.02,.05,.1,.2].find(s=>max/s<=6)||.2,m=Math.ceil(max/step+(g.zahl?.15:0)),h=H/m/step,u=O+H,w=L+b*n+38;let o='';
  for(let i=1;i<=m;i++)o+=strich(L,u-H/m*i,L+b*n,u-H/m*i,1.5,'#c9d3de')+text(L-12,u-H/m*i+10,zahl(step*i,2),' text-anchor="end" font-size="26"');
  g.p.forEach((v,i)=>{const k=g.von+i,x=L+b*i,y=u-v*h;
    if(v*h>1)o+=`<rect x="${x}" y="${y}" width="${b}" height="${v*h}" fill="${g.mark&&k>=g.mark[0]&&k<=g.mark[1]?'#f0b48c':'#dbe8f6'}" stroke="${INK}" stroke-width="2"/>`;
    if(g.zahl)o+=text(x+b/2,y-7,zahl(v,2),' font-size="23"');
    if(b>=36||k%(b>=14?5:10)===0)o+=text(x+b/2,u+32,k,b<36?' font-size="26"':'')});
  return svg(w,u+42,'Histogramm',o+strich(L,O-20,L,u,4)+strich(L,u,L+b*n+22,u,4)+text(8,28,g.name||'P(X = k)',' text-anchor="start"')+text(w-10,u+32,'k',' font-style="italic"'));
}
/* alle Trefferzahlen nebeneinander, mit den vier Wörtern */
const streifen=()=>{const b=62,x0=20,y0=120,F=['0','1','2','…','','k','','…','n'];let o='';
  F.forEach((t,i)=>o+=`<rect x="${x0+b*i}" y="${y0}" width="${b}" height="${b}" fill="${i<5?'#dbe8f6':i>5?'#dff0e2':'#fff'}" stroke="${INK}" stroke-width="2.5"/>`+text(x0+b*i+b/2,y0+42,t));
  const pfeil=(a,c,y,s,col)=>strich(x0+b*a,y,x0+b*c,y,4,col)+strich(x0+b*a,y-9,x0+b*a,y+9,4,col)+strich(x0+b*c,y-9,x0+b*c,y+9,4,col)+`<g fill="${col}">`+text(x0+b*(a+c)/2,y+(y<y0?-14:32),s)+'</g>';
  return svg(600,300,'Trefferzahlen von 0 bis n als Streifen',o+pfeil(0,6,92,'höchstens k',BLAU)+pfeil(0,5,212,'weniger als k',BLAU)+pfeil(6,9,92,'mehr als k',GRUEN)+pfeil(5,9,244,'mindestens k',GRUEN))};
const baum=()=>B.svg({art:'baum',k:[{t:'T',w:'?',k:[{t:'T',w:'?'},{t:'N',w:'?'}]},{t:'N',w:'?',k:[{t:'T',w:'?'},{t:'N',w:'?'}]}]});
const STR='In dem Streifen stehen alle möglichen Trefferzahlen. Markiere für deine Aufgabe, welche dazugehören, und achte darauf, ob die genannte Zahl selbst dabei ist.',
  PF='T steht für Treffer und N für Niete. Der Baum zeigt zwei Versuche. Überlege, welche Pfade zu deiner Aufgabe gehören und was an den Ästen steht.';
const ALLG={C01:[streifen,STR],C02:[streifen,STR],C03:[streifen,STR],C04:[streifen,STR],B01:[baum,PF,[0]],B03:[baum,PF,[0]],F03:[baum,PF]};
return {svg:g=>g.art==='hist'?hist(g):B.svg(g),aufgabe:t=>[t.blatt.art==='hist'?hist(t.blatt):B.svg(t.blatt)],text:g=>g.mark?'Die farbig hervorgehobenen Säulen gehören zum gesuchten Ereignis.':'Alle Säulen sind gleich breit. Ihre Höhen ergeben zusammen $1$.',
  hat:(typ,d)=>!!ALLG[typ]&&(!ALLG[typ][2]||ALLG[typ][2].includes(d)),skizze:typ=>ALLG[typ][0](),skizzeText:typ=>'Diese Skizze gehört nicht zu den Zahlen der Aufgabe. '+ALLG[typ][1]};
})(typeof MTB!=='undefined'?MTB:require('../wahrscheinlichkeit/bilder.js'));
if(typeof module!=='undefined')module.exports=MTB;
