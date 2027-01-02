/* Vektoren · Bilder. Maße im SVG in 0,1 mm, ein Kästchen ist 5 mm.
   { art: 'raum', p: [{ n, k: [x,y,z], weg: Hilfsweg }], v: [{ n, a, b, c: Farbe }], l: [[a,b]] }   Schrägbild: auf der x-Achse 1 Kästchen schräg nach links unten, auf y und z 2 Kästchen je Einheit
   { art: 'ansichten', von: kleinster Wert, oben: [[Name, x, y]], seite: [[Name, y, z]] }   Draufsicht und Seitenansicht
   { art: 'quader', p: [{ n, k }], v: [Start, Ende] }   Quader ABCDEFGH mit den Kanten a, b, c; k in Teilen der Kanten, v = Weg über A
   Dazu allgemeine Skizzen ohne Zahlen der Aufgabe. */
var MTB=(()=>{
const INK='#111',BLAU='#2d69af',ROT='#b8501a',GRUEN='#1d7a3a',GRAU='#8a97a6',r=v=>+v.toFixed(1);
const svg=(w,h,sagen,g)=>`<svg class="ks" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" style="width:${w/10}mm;height:${h/10}mm" role="img" aria-label="${sagen}"><g font-family="KaTeX_Main,'Times New Roman',serif" font-size="32" text-anchor="middle">${g}</g></svg>`;
const strich=(a,b,c,d,w=3,col=INK,m='')=>`<line x1="${r(a)}" y1="${r(b)}" x2="${r(c)}" y2="${r(d)}" stroke="${col}" stroke-width="${w}"${m}/>`, text=(x,y,s,m='')=>`<text x="${r(x)}" y="${r(y)}"${m}>${s}</text>`;
const punkt=(x,y,c=INK)=>`<circle cx="${r(x)}" cy="${r(y)}" r="8" fill="${c}"/>`, kursiv=' font-style="italic"', dash=' stroke-dasharray="10 8"';
function pfeil(a,b,c,d,w=5,col=INK){
  const l=Math.hypot(c-a,d-b)||1,x=(c-a)/l,y=(d-b)/l,k=22,s=8;
  return strich(a,b,c-x*k*.7,d-y*k*.7,w,col)+`<path d="M${r(c)} ${r(d)}L${r(c-x*k-y*s)} ${r(d-y*k+x*s)}L${r(c-x*k+y*s)} ${r(d-y*k-x*s)}Z" fill="${col}"/>`;
}
/* Name eines Vektors mit Pfeil darüber, auch „a + b“; weißer Rand, damit Linien nicht stören */
function vname(x,y,s,col=INK){
  const T=s.split(' '),b=T.map(t=>t.length>1&&!/[+−]/.test(t)?40:22),ges=b.reduce((p,q)=>p+q,0);let o='',q=x-ges/2;
  T.forEach((t,i)=>{const m=q+b[i]/2;o+=text(m,y+10,t,` fill="${col}"${/[+−]/.test(t)?'':kursiv} stroke="#fff" stroke-width="7" paint-order="stroke"`);if(!/[+−]/.test(t))o+=strich(m-10,y-18,m+12,y-18,2.5,col)+`<path d="M${r(m+5)} ${r(y-23)}L${r(m+13)} ${r(y-18)}L${r(m+5)} ${r(y-13)}" fill="none" stroke="${col}" stroke-width="2.5"/>`;q+=b[i]});
  return o;
}
const FARBE=[BLAU,GRUEN,ROT], rand=' stroke="#fff" stroke-width="7" paint-order="stroke"';
function raum(g){
  const X0=375,Y0=375,B=([x,y,z])=>[X0+50*(2*y-x),Y0-50*(2*z-x)];let o='';
  for(let i=0;i<=14;i++)o+=strich(25+50*i,25,25+50*i,675,1.5,'#d3dae2');
  for(let i=0;i<=13;i++)o+=strich(25,25+50*i,725,25+50*i,1.5,'#d3dae2');
  const [a,b]=[B([5.9,0,0]),B([-5.6,0,0])];
  o+=pfeil(b[0],b[1],a[0],a[1],3)+pfeil(25,Y0,738,Y0,3)+pfeil(X0,675,X0,14,3);
  for(const i of [1,2,3]){for(const s of [-1,1]){const y=B([0,i*s,0]),z=B([0,0,i*s]);o+=strich(y[0],y[1]-9,y[0],y[1]+9,3)+text(y[0],y[1]+36,s<0?'−'+i:i,' font-size="25"');if(s>0||i<3)o+=strich(z[0]-9,z[1],z[0]+9,z[1],3)+text(z[0]+(s>0?26:28),z[1]+9,s<0?'−'+i:i,' font-size="25"')}}
  for(const i of [1,2,3,4,5,-1,-2,-3,-4,-5]){const p=B([i,0,0]);o+=strich(p[0]-7,p[1]-7,p[0]+7,p[1]+7,3)+text(p[0]-(i>0?22:24),p[1]-(i>0?12:10),i<0?'−'+-i:i,' font-size="25"')}
  o+=text(a[0]+34,a[1]+4,'x',kursiv+rand)+text(715,Y0-20,'y',kursiv+rand)+text(X0-26,44,'z',kursiv+rand);
  for(const [p,q] of g.l||[]){const c=B(p),d=B(q);o+=strich(...c,...d,5,BLAU)}
  for(const p of g.p||[])if(p.weg){const c=B(p.k),w=[[0,0,0],[p.k[0],0,0],[p.k[0],p.k[1],0],p.k].map(B);for(let i=1;i<4;i++)if(w[i][0]!==w[i-1][0]||w[i][1]!==w[i-1][1])o+=strich(...w[i-1],...w[i],4,ROT,dash)}
  for(const v of g.v||[]){const c=B(v.a),d=B(v.b);o+=pfeil(...c,...d,6,FARBE[v.c])}
  /* Namen stehen außen am Dreieck, also auf der Seite, auf der die dritte Ecke nicht liegt */
  const ecken=(g.v||[]).flatMap(v=>[v.a,v.b]).map(B),mitte=[0,1].map(i=>ecken.reduce((p,q)=>p+q[i],0)/(ecken.length||1));
  for(const v of g.v||[]){const c=B(v.a),d=B(v.b),l=Math.hypot(d[0]-c[0],d[1]-c[1]),m=[(c[0]+d[0])/2,(c[1]+d[1])/2],n=[(d[1]-c[1])/l,(c[0]-d[0])/l],u=(m[0]-mitte[0])*n[0]+(m[1]-mitte[1])*n[1]<0?-1:1,w=v.c===2?30+30*Math.abs(n[0]):34;o+=vname(m[0]+u*n[0]*w,m[1]+u*n[1]*w,v.n,FARBE[v.c])}
  for(const p of g.p||[]){const c=B(p.k);o+=punkt(...c);if(p.n){const lang=p.n.length>1,x=c[0]>600?-1:1;o+=text(c[0]+x*(lang?56:26),c[1]-14,p.n,kursiv+rand)}}
  return svg(750,700,g.p&&g.p.length?'Räumliches Koordinatensystem mit '+g.p.map(p=>p.n).filter(Boolean).join(' und '):'Leeres räumliches Koordinatensystem',o);
}
function ansichten(g){
  const n=6,f=(x0,titel,a,b,l)=>{const y0=62,X=v=>x0+50*(v-g.von),Y=v=>y0+50*(n-v+g.von);let o=text(x0+150,30,titel,' font-size="30"');
    for(let i=0;i<=n;i++)o+=strich(x0+50*i,y0,x0+50*i,y0+300,1.5,'#d3dae2')+strich(x0,y0+50*i,x0+300,y0+50*i,1.5,'#d3dae2');
    o+=pfeil(x0-8,Y(0),x0+318,Y(0),3)+pfeil(X(0),y0+308,X(0),y0-16,3)+text(x0+312,Y(0)-16,a,kursiv)+text(X(0)+(g.von?24:-22),y0-2,b,kursiv+rand);
    for(let v=g.von;v<=g.von+n-1;v++)if(v)o+=strich(X(v),Y(0)-7,X(v),Y(0)+7,2.5)+text(X(v),Y(0)+32,String(v).replace('-','−'),' font-size="24"'+rand)+strich(X(0)-7,Y(v),X(0)+7,Y(v),2.5)+text(X(0)-22,Y(v)+8,String(v).replace('-','−'),' font-size="24"'+rand);
    for(const [s,p,q] of l)o+=punkt(X(p),Y(q),BLAU)+(s?text(X(p)+24,Y(q)-12,s,kursiv+rand+` fill="${BLAU}"`):'');
    return o};
  return svg(745,420,'Draufsicht und Seitenansicht',f(40,'Draufsicht','x','y',g.oben)+f(412,'Seitenansicht','y','z',g.seite));
}
const ECKEN=[['A',0,0,0],['B',1,0,0],['C',1,1,0],['D',0,1,0],['E',0,0,1],['F',1,0,1],['G',1,1,1],['H',0,1,1]];
function quader(g){
  const Q=([x,y,z])=>[60+330*x+170*y,400-110*y-210*z],E=Object.fromEntries(ECKEN.map(([n,...k])=>[n,Q(k)]));let o='';
  for(const k of ['DC','DH'])o+=strich(...E[k[0]],...E[k[1]],3,GRAU,dash);
  for(const k of ['BC','CG','EF','FG','GH','HE','BF'])o+=strich(...E[k[0]],...E[k[1]],3);
  [['B','a'],['D','b'],['E','c']].forEach(([e,n],i)=>{const m=[(E.A[0]+E[e][0])/2,(E.A[1]+E[e][1])/2];o+=pfeil(...E.A,...E[e],6,BLAU);o+=vname(m[0]+[0,26,-28][i],m[1]+[36,26,4][i],n,BLAU)});
  if(g.v)o+=pfeil(...Q(g.v[0]),...E.A,5,ROT)+pfeil(...E.A,...Q(g.v[1]),5,ROT);
  for(const [n,...k] of ECKEN){const [x,y]=Q(k);o+=text(x+(k[0]?22:-22),y+(k[2]||n==='D'?-10:26),n,kursiv+rand)}
  for(const p of g.p||[]){const c=Q(p.k);o+=punkt(...c,ROT)+text(c[0]+28,c[1]-10,p.n,kursiv+rand+` fill="${ROT}"`)}
  return svg(620,460,'Quader mit den Kanten a, b und c',o);
}
/* ---- allgemeine Skizzen ---- */
const winkelB=(x,y,a,b,R)=>{const p=w=>[r(x+R*Math.cos(w)),r(y-R*Math.sin(w))];return `<path d="M${p(a)}A${R} ${R} 0 0 0 ${p(b)}" fill="none" stroke="${ROT}" stroke-width="5"/>`};
const ortsvektoren=()=>svg(600,330,'Ursprung O mit den Punkten A und B',pfeil(90,280,200,80,5,GRAU)+pfeil(90,280,500,190,5,GRAU)+pfeil(200,80,500,190,6,BLAU)+punkt(90,280)+punkt(200,80)+punkt(500,190)+text(62,300,'O',kursiv)+text(190,52,'A',kursiv)+text(532,196,'B',kursiv));
const kette=()=>svg(600,300,'Zwei Pfeile hintereinander und ihre Summe',pfeil(60,250,270,60,6,BLAU)+pfeil(270,60,530,150,6,GRUEN)+pfeil(60,250,530,150,6,ROT)+vname(130,130,'a',BLAU)+vname(420,74,'b',GRUEN)+vname(320,232,'a + b',ROT));
const differenz=()=>svg(600,300,'Zwei Pfeile mit gemeinsamem Anfang und der Pfeil zwischen ihren Spitzen',pfeil(60,250,270,60,6,BLAU)+pfeil(60,250,530,180,6,GRUEN)+pfeil(530,180,270,60,6,ROT)+vname(130,130,'a',BLAU)+vname(320,246,'b',GRUEN)+vname(450,92,'a − b',ROT));
const strecke=()=>svg(600,200,'Strecke AB mit dem Mittelpunkt M',pfeil(70,160,300,110,6,BLAU)+pfeil(300,110,530,60,6,BLAU)+[[70,160,'A'],[300,110,'M'],[530,60,'B']].map(([x,y,n])=>punkt(x,y)+text(x,y-24,n,kursiv)).join(''));
const kasten=()=>{const Q=(x,y,z)=>[70+340*x+150*y,330-100*y-190*z],[O,a,b,c]=[Q(0,0,0),Q(1,0,0),Q(1,1,0),Q(1,1,1)],l=(p,q,m='',w=3,f=GRAU)=>strich(...p,...q,w,f,m);
  return svg(620,370,'Pfeil als Diagonale in einem Quader',l(Q(0,0,1),Q(1,0,1))+l(Q(1,0,1),c)+l(c,Q(0,1,1))+l(Q(0,1,1),Q(0,0,1))+l(O,Q(0,0,1))+l(a,Q(1,0,1))+l(O,Q(0,1,0),dash)+l(Q(0,1,0),b,dash)+l(Q(0,1,0),Q(0,1,1),dash)+l(O,a,'',5,GRUEN)+l(a,b,'',5,GRUEN)+l(b,c,'',5,GRUEN)+l(O,b,dash,4,BLAU)+pfeil(...O,...c,6,ROT)+text(240,362,'1. Eintrag',` fill="${GRUEN}" font-size="26"`)+text(b[0]-44,300,'2.',` fill="${GRUEN}" font-size="26"`)+text(b[0]+26,145,'3.',` fill="${GRUEN}" font-size="26"`))};
const zweiPfeile=()=>svg(600,300,'Zwei Pfeile mit gemeinsamem Anfang und dem Winkel dazwischen',winkelB(90,250,Math.atan2(50,430),Math.atan2(190,210),100)+pfeil(90,250,300,60,6,BLAU)+pfeil(90,250,520,200,6,GRUEN)+vname(166,130,'a',BLAU)+vname(330,262,'b',GRUEN)+text(218,186,'α',` fill="${ROT}"`));
const E3=[[70,250,'A',-26,20],[520,250,'B',28,20],[230,60,'C',0,-20]], eck=l=>l.map(([x,y,n,a,b])=>punkt(x,y)+text(x+a,y+b,n,kursiv)).join(''), viel=(l,f='#eef4fb')=>`<path d="M${l.map(([x,y])=>x+' '+y).join('L')}Z" fill="${f}" stroke="${INK}" stroke-width="4"/>`;
const dreieck=()=>svg(600,300,'Dreieck ABC',viel(E3)+eck(E3));
const innen=e=>()=>{const [P,Q,R]=e?[E3[1],E3[0],E3[2]]:E3,w=(a,b)=>Math.atan2(a[1]-b[1],b[0]-a[0]),[a,b]=[w(P,Q),w(P,R)].sort((x,y)=>x-y);return svg(600,300,'Dreieck ABC mit zwei Pfeilen ab Ecke '+P[2],viel(E3)+winkelB(P[0],P[1],a,b,80)+pfeil(P[0],P[1],Q[0],Q[1],6,BLAU)+pfeil(P[0],P[1],R[0],R[1],6,BLAU)+eck(E3))};
const rechtD=()=>{const l=[[70,250,'A',-26,20],[520,250,'B',28,20],[70,60,'C',-26,0]];return svg(600,300,'Dreieck mit rechtem Winkel bei A',viel(l)+`<path d="M70 210H110V250" fill="none" stroke="${ROT}" stroke-width="4"/>`+eck(l))};
const PG=[[50,250,'A',-4,38],[390,250,'B',4,38],[540,70,'C',24,-8],[200,70,'D',-24,-8]];
const para=(namen=1,mehr='')=>svg(600,300,'Parallelogramm',viel(PG)+mehr+(namen?eck(PG):''));
const hoehe=()=>para(0,strich(200,70,200,250,4,ROT,dash)+`<path d="M200 222H228V250" fill="none" stroke="${ROT}" stroke-width="4"/>`+pfeil(50,250,390,250,6,BLAU)+pfeil(50,250,200,70,6,GRUEN)+vname(220,286,'u',BLAU)+vname(96,140,'v',GRUEN)+text(238,160,'Höhe',` text-anchor="start" fill="${ROT}"`));
const platte=()=>{const l=[[60,250,'A',-4,38],[530,250,'B',4,38],[360,70,'C',20,-12],[60,70,'D',-4,-14]];return svg(600,300,'Viereck mit zwei parallelen Seiten',viel(l)+strich(360,70,360,250,4,ROT,dash)+eck(l))};
const senkrecht=()=>svg(600,400,'Parallelogramm mit einem Pfeil, der senkrecht darauf steht',`<path d="M70 330L400 360L560 260L230 230Z" fill="#eef4fb" stroke="${INK}" stroke-width="3"/>`+pfeil(70,330,70,70,6,ROT)+pfeil(70,330,400,360,6,BLAU)+pfeil(70,330,230,230,6,GRUEN)+vname(250,384,'a',BLAU)+vname(140,250,'b',GRUEN)+vname(150,90,'a × b',ROT));
const KEIN='Die Skizze gehört nicht zu den Zahlen der Aufgabe. ',
  T={o:[ortsvektoren,'Die grauen Pfeile sind die Ortsvektoren von $A$ und $B$. Der blaue Pfeil führt von $A$ nach $B$. Überlege, welche Pfeile du kennst und welcher gesucht ist.'],
  k:[kette,'Der zweite Pfeil beginnt an der Spitze des ersten. Der rote Pfeil führt auf direktem Weg vom Anfang bis zum Ende.'],
  f:[differenz,'Beide Pfeile beginnen am selben Punkt. Der rote Pfeil verbindet ihre Spitzen. Achte darauf, in welche Richtung er zeigt.'],
  m:[strecke,'$M$ liegt genau in der Mitte. Der Weg von $A$ nach $M$ und der Weg von $M$ nach $B$ sind gleich.'],
  l:[kasten,'Der rote Pfeil ist die Diagonale eines Quaders. Die drei grünen Kanten gehören zu den drei Einträgen. Mit dem Satz des Pythagoras kommst du zuerst zur blauen und dann zur roten Linie.'],
  w:[zweiPfeile,'Beide Pfeile beginnen am selben Punkt. Dort liegt der Winkel. Er kann auch stumpf sein.'],
  d:[dreieck,'Überlege, welche drei Seiten es gibt und welche zwei sich an einer Ecke treffen.'],
  a:[innen(0),'Beide blauen Pfeile beginnen bei $A$. Zwischen ihnen liegt der gesuchte Winkel.'],
  b:[innen(1),'Beide blauen Pfeile beginnen bei $B$. Zwischen ihnen liegt der gesuchte Winkel.'],
  r:[rechtD,'Der rechte Winkel liegt bei $A$. Überlege, welche Seiten dann Grundseite und Höhe sind.'],
  h:[hoehe,'Die Höhe steht senkrecht auf der Grundseite. Sie ist kürzer als die schräge Seite.'],
  t:[platte,'Die gestrichelte Linie zerlegt die Fläche in ein Rechteck und ein Dreieck.'],
  p:[()=>para(),'Die Ecken werden der Reihe nach außen herum benannt. Das Viereck in der Aufgabe kann auch rechte Winkel oder gleich lange Seiten haben.'],
  n:[senkrecht,'Der rote Pfeil steht senkrecht auf beiden Vektoren. Seine Länge ist so groß wie die Fläche des Parallelogramms.']};
const ALLG={A05:'oo',A06:'oo',B01:['k',,'k'],B02:'ff',C01:'mm',C02:'mm',C04:['l','l','k'],C05:'lll',D02:'ddd',E02:'www',E04:'ww',F01:'dd',F02:'abb',F03:'rht',F04:'pp',F05:'ppp',G01:'nn',G02:'nnn'};
return {svg:g=>({raum,ansichten,quader})[g.art](g),aufgabe:t=>[({raum,ansichten,quader})[t.blatt.art](t.blatt)],
  text:g=>g.art==='quader'?'Der Weg führt zuerst zu $A$ und von dort an den Kanten entlang zum Ziel.':g.v?'Der rote Pfeil beginnt im Ursprung und endet an der Spitze des zweiten Pfeils.':'Die gestrichelten Linien zeigen den Weg: erst in x-Richtung, dann in y-Richtung, dann in z-Richtung.',
  hat:(typ,d)=>!!(ALLG[typ]&&ALLG[typ][d]),skizze:(typ,d)=>T[ALLG[typ][d]][0](),skizzeText:(typ,d)=>KEIN+T[ALLG[typ][d]][1]};
})();
if(typeof module!=='undefined')module.exports=MTB;
