/* Hypothesentests · Bilder aus t.blatt (zur Aufgabe) und t.graph (zur Lösung), Beschreibung der Daten im Kopf von gen.js, dazu allgemeine Skizzen ohne Zahlen der Aufgabe. Maße im SVG in 0,1 mm. */
var MTB=(()=>{
const INK='#111',BLAU='#2d69af',ROT='#b8501a',GRUEN='#1d7a3a',HELL='#dbe8f6',ORANGE='#f0b48c',LINIE='#8a9bb0';
const komma=v=>String(Math.round(v*100)/100).replace('.',',').replace('-','−');
const svg=(w,h,sagen,g)=>`<svg class="ks" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" style="width:${w/10}mm;height:${h/10}mm" role="img" aria-label="${sagen}"><g font-family="KaTeX_Main,'Times New Roman',serif" font-size="30" text-anchor="middle">${g}</g></svg>`;
const strich=(a,b,c,d,w=3,col=INK,m='')=>`<line x1="${a}" y1="${b}" x2="${c}" y2="${d}" stroke="${col}" stroke-width="${w}"${m}/>`, text=(x,y,s,col=INK,m='')=>`<text x="${x}" y="${y}" fill="${col}"${m}>${s}</text>`, kasten=(x,y,b,h,f,m='')=>`<rect x="${x}" y="${y}" width="${b}" height="${h}" fill="${f}"${m}/>`;
function werte(g){
  const A=170,B=112,H=62,w=A+B*g.k.length+4;let o=strich(0,H,w,H,4)+strich(A,0,A,2*H,4)+text(A/2,42,'k',INK,' font-style="italic"')+text(A/2,H+42,g.rechts?'P(X ≥ k)':'P(X ≤ k)');
  g.k.forEach((k,i)=>{if(i)o+=strich(A+B*i,0,A+B*i,2*H,2);o+=text(A+B*i+B/2,42,k)+text(A+B*i+B/2,H+42,g.w[i].toFixed(4).replace('.',','))});
  return svg(w,2*H,'Wertetabelle',o);
}
/* Säulen für alle Anzahlen, die nicht verschwindend selten sind. Gefärbt ist der Ablehnungsbereich, mit innen der Bereich dazwischen */
function hist(g){
  const P=[];let lg=g.n*Math.log(1-g.p);for(let k=0;k<=g.n;k++){P.push(Math.exp(lg));lg+=Math.log((g.n-k)/(k+1))+Math.log(g.p/(1-g.p))}
  const max=Math.max(...P),sicht=P.map((v,k)=>v>max*.004||k===g.l||k===g.r?k:-1).filter(k=>k>=0),a=sicht[0],z=sicht.at(-1),n=z-a+1,b=Math.min(56,640/n),L=30,U=250,w=L+b*n+70;let o='';
  for(let k=a;k<=z;k++){const h=P[k]/max*225,an=k<=g.l||k>=g.r;if(h>.4)o+=kasten(L+b*(k-a),U-h,b,h,an!==!!g.innen?ORANGE:HELL,` stroke="${INK}" stroke-width="${b<14?1:2}"`)}
  const M=[g.l,g.r].filter(k=>k>=a&&k<=z),da=[],mark=(k,col,m='')=>{const x=L+b*(k-a)+b/2;if(da.some(y=>Math.abs(x-y)<48))return;da.push(x);o+=strich(x,U,x,U+10,3,col)+text(x,U+40,k,col,m)};
  M.forEach(k=>mark(k,ROT,' font-weight="700"'));const sch=[1,2,5,10,20,50].find(s=>s*b>=60)||50;for(let k=Math.ceil(a/sch)*sch;k<=z;k+=sch)mark(k,INK);
  return svg(w,300,'Säulendiagramm der Binomialverteilung',o+strich(L-20,U,w-10,U,4)+text(w-22,U+36,'k',INK,' font-style="italic"'));
}
/* Zahlengerade von 0 bis n, gefärbt bis l und ab r, mit Beobachtung x */
function strahl(g){
  const L=40,B=620,X=k=>L+B*k/g.n,y=90;let o=kasten(L,y-22,B,44,HELL);const da=[],mark=(k,col,m)=>{if(da.some(v=>Math.abs(X(k)-v)<50))return;da.push(X(k));o+=text(X(k),y+62,k,col,m||'')};
  const m=B/g.n/2;if(g.l>=0)o+=kasten(L,y-22,X(g.l)+m-L,44,ORANGE);if(g.r<=g.n)o+=kasten(X(g.r)-m,y-22,L+B-X(g.r)+m,44,ORANGE);
  o+=strich(L-10,y,L+B+10,y,4);[[g.l,g.l>=0],[g.r,g.r<=g.n]].forEach(([k,an])=>{if(an){o+=strich(X(k),y-22,X(k),y+22,5,ROT);mark(k,ROT,' font-weight="700"')}});mark(0,INK);mark(g.n,INK);
  if(g.x!==undefined)o+=`<circle cx="${X(g.x)}" cy="${y}" r="11" fill="${BLAU}"/>`+text(Math.max(60,Math.min(L+B-20,X(g.x))),y-38,'x = '+g.x,BLAU);
  return svg(700,170,'Zahlengerade mit Ablehnungsbereich',o);
}
function glocke(g,ohneZahlen){
  const {mu,s,mu0}=g,a=Math.min(mu,mu0??mu,g.x??mu,g.l??mu)-3.3*s,z=Math.max(mu,mu0??mu,g.x??mu,g.r??mu)+3.3*s,L=20,B=680,U=240,X=v=>L+B*(v-a)/(z-a),Y=(v,m)=>U-190*Math.exp(-((v-m)**2)/2/s/s),r1=v=>Math.round(v*10)/10;
  const kurve=(m,von,bis)=>Array.from({length:81},(_,i)=>{const v=von+(bis-von)*i/80;return r1(X(v))+' '+r1(Y(v,m))}),fl=(von,bis)=>`<path d="M${r1(X(von))} ${U}L${kurve(mu,von,bis).join('L')}L${r1(X(bis))} ${U}Z" fill="${ORANGE}"/>`;let o='';
  if(g.innen)o+=fl(g.l??a,g.r??z);else{if(g.l!==undefined)o+=fl(a,g.l);if(g.r!==undefined)o+=fl(g.r,z)}
  if(mu0!==undefined)o+=`<path d="M${kurve(mu0,a,z).join('L')}" fill="none" stroke="${LINIE}" stroke-width="4" stroke-dasharray="14 10"/>`;
  o+=`<path d="M${kurve(mu,a,z).join('L')}" fill="none" stroke="${BLAU}" stroke-width="5"/>`+strich(L-10,U,L+B+10,U,4);
  const da=[],mark=(v,s,col)=>{if(v===undefined)return;o+=strich(X(v),U-8,X(v),U+10,4,col);const e=[40,74].find(h=>!da.some(([x,y])=>y===h&&Math.abs(x-X(v))<100));if(!e)return;da.push([X(v),e]);o+=text(Math.max(55,Math.min(665,X(v))),U+e,s,col)};
  if(ohneZahlen){mark(mu,'μ',BLAU);mark(g.r,'Grenze',ROT)}else{mark(mu,komma(mu),BLAU);mark(g.l,komma(g.l),ROT);mark(g.r,komma(g.r),ROT);mark(mu0,komma(mu0),'#5a6b80');if(g.x!==undefined&&g.x!==mu){mark(g.x,komma(g.x),GRUEN);o+=`<circle cx="${X(g.x)}" cy="${U}" r="10" fill="${GRUEN}"/>`}}
  return svg(720,330,'Glockenkurve',o);
}
const ART={werte,hist,strahl,glocke};
/* allgemeine Skizzen */
const seiten=()=>{let o='';[['linksseitig',1,0],['rechtsseitig',0,1],['zweiseitig',1,1]].forEach(([s,l,r],i)=>{const y=40+i*80;o+=text(110,y+10,s)+kasten(240,y-18,440,36,HELL)+(l?kasten(240,y-18,90,36,ORANGE):'')+(r?kasten(590,y-18,90,36,ORANGE):'')+strich(230,y,690,y,4)});return svg(720,290,'Ablehnungsbereich links, rechts oder auf beiden Seiten',o+text(240,262,'0')+text(680,262,'n'))};
const fehler=()=>{const Z=[['','H₀ stimmt','H₀ stimmt nicht'],['abgelehnt','Fehler 1. Art','richtig'],['nicht abgelehnt','richtig','Fehler 2. Art']],B=240,H=76;let o='';Z.forEach((z,i)=>z.forEach((s,j)=>{const f=/Fehler/.test(s);o+=kasten(B*j+2,H*i+2,B,H,f?ORANGE:i&&j?'#dff0e2':'#fff',` stroke="${INK}" stroke-width="2.5"`)+text(B*j+B/2+2,H*i+48,s)}));return svg(B*3+4,H*3+4,'Übersicht der beiden Fehler',o)};
const kurve=()=>glocke({mu:0,s:1,r:1.6},true);
const SEI='Orange ist der Ablehnungsbereich. Überlege, auf welcher Seite er bei deiner Aufgabe liegt.', FEH='In den Spalten steht, was wirklich gilt, in den Zeilen die Entscheidung. Suche das Feld, das zu deiner Aufgabe passt.', GLO='Bei der Normalverteilung ist die Wahrscheinlichkeit eine Fläche unter der Kurve. Hier liegt der Ablehnungsbereich rechts von der Grenze. Überlege, wie es bei deiner Aufgabe ist.';
const ALLG={B02:[seiten,SEI,[1,2]],C01:[seiten,SEI],C02:[seiten,SEI],C03:[seiten,SEI],C04:[seiten,SEI],B03:[fehler,FEH],D01:[fehler,FEH],D02:[fehler,FEH],D03:[fehler,FEH],D05:[fehler,FEH],F02:[kurve,GLO],F03:[kurve,GLO]};
return {svg:g=>ART[g.art](g),aufgabe:t=>[ART[t.blatt.art](t.blatt)],
  text:g=>g.art==='werte'?'Die Werte sind auf vier Stellen gerundet.':g.auf?'Orange sind die auffälligen Ergebnisse.':g.innen?`Die farbige Fläche zeigt den Fehler 2. Art: $H_0$ stimmt nicht, wird aber nicht abgelehnt.${g.mu0!==undefined?' Gestrichelt ist die Kurve, die zu $H_0$ gehört.':''}`:g.l===undefined&&g.r===undefined?'Der Punkt zeigt das Ergebnis der Messung.':'Orange ist der Ablehnungsbereich.'+(g.x!==undefined?' Der Punkt zeigt das Ergebnis.':''),
  hat:(typ,d)=>!!ALLG[typ]&&(!ALLG[typ][2]||ALLG[typ][2].includes(d)),skizze:typ=>ALLG[typ][0](),skizzeText:typ=>'Diese Skizze gehört nicht zu den Zahlen der Aufgabe. '+ALLG[typ][1]};
})();
if(typeof module!=='undefined')module.exports=MTB;
