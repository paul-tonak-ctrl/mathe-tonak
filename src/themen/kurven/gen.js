/* #11 · Funktionsuntersuchung. Kennungen wie im Katalog (C02 …). Bereich 2 ist seit dem 29.12.2026 leer (mit Bereich 1 zusammengelegt).
   Aufgabe: { typ, q (erste Zeile Auftrag, danach die Funktion), sol (Zeilen), graph (nur für das Bild zur Lösung, freiwillig), e (Werte für den Test, freiwillig) }
   Blattnummer: Die Bereiche stehen an festen Plätzen (blocks, A bis H wie im Katalog), Aufgabentypen beginnen erst bei AB.
   So können die übrigen Bereiche später dazukommen. Neue Typen immer HINTEN an die Liste types anhängen: Ihre Stelle steckt in der Blattnummer. */
var MT=(function(){
'use strict';
const MTR=typeof MTP!=='undefined'?MTP:require('../../shared/polynom.js');
const blocks=['Gemischt','Symmetrie, Verlauf und Nullstellen','','Extrempunkte und Monotonie','Wendepunkte und Krümmung','Graphen von f, f′ und f″','Extremwertaufgaben','Funktionen aus Bedingungen','Funktionenscharen (Leistungskurs)'];
const AB=20;
const types=[
  [3,'C02','Extrempunkte berechnen',['An einem Extrempunkt ist die Tangente waagerecht. Welche Stellen kommen dann infrage?',"Ist $f$ eine Funktion 3. Grades, dann ist $f'$ eine Funktion 2. Grades. Wie viele Nullstellen kann $f'$ also höchstens haben?",'An einem Extrempunkt ist die Tangente waagerecht. Welche Stellen kommen dann infrage?'],"Den y-Wert berechnest du mit $f$. Setzt du die Stelle in $f'$ ein, kommt immer $0$ heraus."],
  [3,'C01','Monotonie untersuchen','Der Graph kann nur an einer Extremstelle zwischen Steigen und Fallen wechseln. Welche Extremstellen gibt es?','In den Intervallen stehen x-Werte und nicht die y-Werte der Hochpunkte und Tiefpunkte.'],
  [3,'C03','Globale Extrema mit Rand',['Wo liegt der Scheitelpunkt der Parabel, im Intervall oder außerhalb?','Der größte Wert kann innen oder am Rand liegen. Wie viele Stellen kommen insgesamt infrage?','Manchmal kommt der größte oder kleinste Wert an zwei Stellen vor. Welche Stellen musst du vergleichen?'],'Der y-Wert eines Hochpunkts ist nicht automatisch der größte Wert im ganzen Intervall.'],
  [3,'C04','Wertemenge bestimmen','Wie tief und wie hoch kommt der Graph?','Der Definitionsbereich besteht aus x-Werten, die Wertemenge aus y-Werten. Verwechsle die beiden nicht.'],
  [4,'D02','Wendepunkte berechnen',['An welcher Stelle wird aus einer Linkskurve eine Rechtskurve oder umgekehrt?',"Ist $f$ eine Funktion 4. Grades, dann ist $f''$ eine Funktion 2. Grades. Wie viele Nullstellen kann $f''$ also höchstens haben?",'An welcher Stelle wird aus einer Linkskurve eine Rechtskurve oder umgekehrt?'],"Die Nullstellen von $f'$ sind mögliche Extremstellen. Für Wendepunkte brauchst du sie nicht."],
  [4,'D03','Sattelpunkte','Ein Sattelpunkt hat zwei besondere Eigenschaften. Welche sind das?','Waagerecht ist die Tangente auch am Hochpunkt und am Tiefpunkt. Das allein beweist noch keinen Sattelpunkt.'],
  [4,'D01','Krümmung untersuchen',["Die Funktion $f$ brauchst du hier nicht. Wo ist $f''$ positiv und wo negativ?",'Stell dir vor, du fährst mit dem Rad von links nach rechts auf dem Graphen. Lenkst du nach links oder nach rechts?','Welche Ableitung sagt dir, ob der Graph steigt? Welche sagt dir, wie er gekrümmt ist?'],'Linksgekrümmt heißt nicht, dass der Graph steigt. Er kann dabei auch fallen.'],
  [4,'D04','Stärkste Änderung im Sachzusammenhang',['Die Funktion $r$ ist schon die Änderungsrate. Wo ist ihr Wert am größten?','Der Graph von $f$ ist dort am steilsten. Welche besonderen Punkte haben diese Eigenschaft?','Welche drei Zeitpunkte kommen für die stärkste Änderung infrage?'],'Die stärkste Änderung ist etwas anderes als der größte Bestand.'],
  [4,'D05','Wendetangente','Für eine Gerade brauchst du einen Punkt und die Steigung. Woher bekommst du beides?',"$f''$ liefert nicht die Steigung der Tangente. An der Wendestelle kommt dort immer $0$ heraus."],
  /* Seit dem 29.12.2026. 1 am Ende = Leistungskurs, nicht in „Gemischt“ */
  [1,'A01','Grad und Leitkoeffizient',['Die Summanden sind nicht sortiert. In welchem steht der größte Exponent?','Welche Summanden kannst du zusammenfassen, sobald die Klammern weg sind?','Was bleibt von den Summanden übrig, wenn du alles zusammenfasst?'],'Der erste Summand muss nicht der mit der höchsten Potenz sein.'],
  [1,'A02','Verhalten im Unendlichen',['Stell dir vor, du setzt für $x$ die Zahl $1000$ und dann die Zahl $-1000$ ein. Welcher Summand ist am größten?','Welche Potenz von $x$ entsteht, wenn du alles ausmultiplizierst?','Was passiert, wenn $x$ viel größer wird als alle Zahlen im Term?'],'Links und rechts kann etwas Verschiedenes herauskommen. Untersuche deshalb beide Seiten.'],
  [1,'A03','Symmetrie untersuchen',['Vergleiche den Funktionswert bei $x$ mit dem bei $-x$. Wann sind sie gleich?','In der Form mit Klammern sieht man die Symmetrie schlecht. Wie sieht der Term ohne Klammern aus?','Reicht der Graph links genauso weit wie rechts?'],'Eine Zahl ohne $x$ hat den Exponenten $0$, und $0$ ist gerade. Sie stört die Symmetrie zum Ursprung.'],
  [1,'A05','Schnittpunkte mit den Achsen','Welchen y-Wert haben alle Punkte auf der x-Achse? Welchen x-Wert haben alle Punkte auf der y-Achse?','Ein Schnittpunkt ist ein Punkt mit zwei Koordinaten. Die Zahl allein reicht als Antwort nicht.'],
  [1,'B01','Nullstellen berechnen',['Welchen Faktor haben alle Summanden gemeinsam?','Es kommen nur $x^4$ und $x^2$ vor. Wie wird daraus eine quadratische Gleichung?','Wie prüfst du ohne lange Rechnung, ob eine Zahl eine Nullstelle ist?'],'Teile nie durch $x$. $x$ könnte $0$ sein, und durch $0$ darf man nicht teilen. Die Lösung $0$ ginge verloren.'],
  [1,'B02','Berühren oder schneiden',['Ist $f(x)$ links und rechts der Nullstelle positiv oder negativ?','Ein Quadrat ist nie negativ. Welcher Faktor kann das Vorzeichen also gar nicht ändern?','Lassen sich die Klammern noch weiter zerlegen?'],'Verlass dich nicht auf die waagerechte Tangente. Auch bei einer dreifachen Nullstelle ist sie waagerecht, und trotzdem wechselt $f(x)$ das Vorzeichen.'],
  [1,'B03','Ungleichungen lösen',['Wo liegt der Graph über der x-Achse und wo darunter?','Wechselt $f(x)$ wirklich an jeder Nullstelle das Vorzeichen?','Wie kommst du zu einer Ungleichung, bei der auf einer Seite $0$ steht?'],'Gesucht sind x-Werte. Die Nullstellen allein sind noch nicht die Lösung.'],
  [5,'E01','Den Graphen von f′ skizzieren',['Welche Steigung hat der Graph von $f$ im Extrempunkt?',"Wie viele Nullstellen hat $f'$, und wo liegen sie?","Was macht $f'$ an einem Sattelpunkt, was an einem Tiefpunkt?"],"Übertrage nicht die y-Werte von $f$. Der Graph von $f'$ zeigt nur die Steigungen."],
  [5,'E02','Von f′ auf f schließen',["Was bedeutet es für $f$, wenn der Graph von $f'$ über der x-Achse liegt?","Welche besonderen Punkte hat $f$ dort, wo $f'(x)=0$ ist?","$f'$ hat nur eine Nullstelle. Wechselt dort das Vorzeichen?"],"Wo $f'(x)=0$ ist, schneidet der Graph von $f$ nicht die x-Achse. Dort ist nur seine Tangente waagerecht."],
  [5,'E04','Graphen vollständig skizzieren',['Welche Form hat der Graph einer quadratischen Funktion?','Woher kommt der Graph links, und wohin geht er rechts?','Bei Symmetrie sparst du dir die halbe Arbeit. Ist der Graph symmetrisch?'],'Verbinde die Punkte nicht mit geraden Strichen. An Extrempunkten ist der Graph rund.'],
  [6,'F01','Zielfunktion aufstellen',['Wie lang ist die andere Seite, wenn du $x$ schon kennst?','Welche Seite braucht kein Material?','Wie lang und wie breit ist der Boden noch, wenn die Ecken fehlen?'],'In der Zielfunktion darf am Ende nur noch eine Unbekannte vorkommen.'],
  [6,'F02','Fläche oder Volumen möglichst groß',['Mit welcher Formel berechnest du den Flächeninhalt eines Rechtecks?','Zähle alle Stücke, auch die in der Mitte. Wie hängen die beiden Seitenlängen zusammen?','Wie lang ist eine Seite des Bodens, wenn an beiden Enden ein Quadrat fehlt?'],'Die berechnete Stelle ist noch nicht die ganze Antwort. Oft ist auch der größte Flächeninhalt oder das Volumen gefragt.'],
  [6,'F03','Größter Gewinn',['An welcher Stelle ist die Tangente am Graphen von $G$ waagerecht?','Wie viel Geld kommt herein, wenn $x$ Stück verkauft werden?','Kann die Firma so viele Stück überhaupt verkaufen?'],'Der höchste Umsatz ist nicht automatisch der höchste Gewinn. Die Kosten ändern sich mit der Anzahl.'],
  [6,'F05','Größter senkrechter Abstand',['Welcher der beiden Graphen liegt im Intervall oben?','Wie berechnest du den Abstand zweier Punkte, die genau übereinander liegen?','Liegt immer derselbe Graph oben?'],'Verwechsle die Stelle nicht mit dem Abstand. Die Stelle ist ein x-Wert.'],
  [6,'F06','Rechteck und Dreieck unter dem Graphen',['Wie hoch ist das Rechteck an der Stelle $u$?','Wie breit ist das Rechteck, wenn es links genauso weit reicht wie rechts?','Welche beiden Seiten des Dreiecks stehen senkrecht aufeinander?'],'Setze die Stelle am Ende in $A(u)$ ein und nicht in $f(x)$. Sonst bekommst du nur die Höhe.'],
  [7,'G01','Bedingungen übersetzen',["Welche Angabe gehört zu $f$ und welche zu $f'$?",'In der Angabe eines Extrempunkts stecken zwei Informationen. Welche?','Eine Tangente und der Graph haben im Berührpunkt zwei Dinge gemeinsam. Welche?'],"Ein Punkt gehört immer zu $f$, eine Steigung immer zu $f'$."],
  [7,'G02','Den passenden Ansatz wählen',['Welche Exponenten sind bei dieser Symmetrie erlaubt?','Eine der Angaben liefert dir sofort eine der Unbekannten. Welche?','Was ändert sich, wenn du einen symmetrischen Graphen nach rechts oder links verschiebst?'],'Der Grad allein legt noch keine Zahl vor den Potenzen fest.'],
  [7,'G03','Funktionsgleichung aus Bedingungen','Welche Angabe gilt an der Stelle $0$? Mit ihr bekommst du sofort eine Zahl.','Eine waagerechte Tangente beweist noch nicht die Art des Extrempunkts. Prüfe sie am Schluss.'],
  [7,'G04','Funktionsgleichung aus Nullstellen',['Bei welchem Faktor kommt für diese Nullstelle $0$ heraus?','Wie oft muss ein Faktor vorkommen, damit der Graph die x-Achse nur berührt?','Welche Nullstelle ist mehrfach, und wie viele Faktoren sind es zusammen?'],'Zur Nullstelle $2$ gehört der Faktor $(x-2)$ und nicht $(x+2)$.'],
  [8,'H01','Grad und Ableitung einer Schar','Stell dir für $a$ eine Zahl vor, zum Beispiel $5$. Wie würdest du dann ableiten?','$a^2$ ist eine Zahl. Die Ableitung davon ist $0$ und nicht $2a$.',1],
  [8,'H02','Nullstellen einer Schar',['Welchen Faktor haben beide Summanden gemeinsam?','Wann darfst du die Wurzel aus einem Term mit $a$ ziehen?','Für welche $a$ steht unter der Wurzel eine negative Zahl?'],'Prüfe den Fall $a=0$ einzeln. Oft fallen dort Lösungen zusammen.',1],
  [8,'H03','Extrempunkte einer Schar','Rechne wie bei einer gewöhnlichen Funktion. Wo kommt in der Lösung $a$ vor?','Auch der y-Wert hängt meistens von $a$ ab. Setze die ganze Stelle mit $a$ ein.',1],
  [8,'H04','Wendepunkte einer Schar',"Welche Ableitung brauchst du, und welche Stellen hat sie als Nullstellen?",'Nicht für jeden Wert von $a$ muss es einen Wendepunkt geben.',1],
  [8,'H05','Ortskurven','In den Koordinaten steht überall $a$. Welche der beiden Gleichungen lässt sich leichter nach $a$ auflösen?','In der fertigen Gleichung kommt $a$ nicht mehr vor.',1]
].map(([block,id,name,tip,trap,lk],i)=>({block,id,name,tip,trap,choice:AB+i,kern:!lk}));
const {S,STR,WURZEL,komma,betrag,zt,kl,hoch,term,setz,an,abl,plus,durch,passt,nz,kette,wert,gg0,eine,gl,pkt,vz,von,iv,inIv,und,pq,NULLP,loese}=MTR.hilfen(10);

/* Die Bedingung steht zuerst da, dann wird gelöst. Bei Extrempunkten und Wendepunkten heißt sie notwendig, danach folgt die hinreichende */
const bed=(n,nw)=>(nw?'Notwendige Bedingung: ':'Bedingung: ')+S(n+'(x)=0'), null0=(n,k,nw)=>[bed(n,nw),...loese(k).z];
const HIN=n=>`Hinreichende Bedingung: $${n}$ wechselt an der Stelle das Vorzeichen.`, HIN2="Hinreichende Bedingung: $f'(x)=0$ und $f''(x)\\neq 0$", HIN3="Hinreichende Bedingung: $f''(x)=0$ und $f'''(x)\\neq 0$";
/* Probestellen: links, zwischen und rechts der Stellen, möglichst ganze Zahlen */
const mitte=(a,b)=>b-a>1?Math.min(Math.max(0,a+1),b-1):(a+b)/2;
const proben=xs=>[xs[0]-1,...xs.slice(1).map((x,i)=>mitte(xs[i],x)),xs.at(-1)+1];
const zeichen=(n,k,x)=>eine(n,k,x,'',gg0(an(k,x)));

/* ---- C02 · Extrempunkte ---- */
const art=v=>v<0?'Hochpunkt':'Tiefpunkt', punktSatz=l=>'Der Graph hat '+und(l.map(([x,y,v])=>'den '+art(v)+' '+pkt(v<0?'H':'T',x,y)))+'.';
const extrem=(k,l)=>({art:'punkte',k,p:l.map(([x,y,v])=>[x,y,v<0?'H':'T'])});
/* Funktion mit f′ = a(x−p)(x−q), a durch 3 teilbar und p+q gerade */
const kubisch=(a,p,q,c)=>[c,a*p*q,-a*(p+q)/2,a/3];
/* Zwei ganze Nullstellen von f′: symmetrisch, eine bei 0 oder beliebig (pq-Formel). form wechselt mit i */
function zweiStellen(R,i){
  const f=i%3;
  if(!f){const w=R.int(1,3);return [-w,w]}
  if(f===1){const w=R.sign()*R.pick([2,2,4]);return w<0?[w,0]:[0,w]}
  const h=nz(R,2),r=R.int(1,3);return [h-r,h+r];
}
function c02(R,d,i){
  const kopf='Berechne die Extrempunkte des Graphen von $f$. Gib auch an, ob es Hochpunkte oder Tiefpunkte sind.\n';
  if(!d){
    const a=R.pick([1,1,-1,2,-2]),s=nz(R,4),e=R.int(-6,6),k=[a*s*s+e,-2*a*s,a],l=abl(k);
    if(Math.abs(k[0])>20)return null;
    return {q:kopf.replace('die Extrempunkte','den Extrempunkt').replace('es Hochpunkte oder Tiefpunkte sind','es ein Hochpunkt oder ein Tiefpunkt ist')+gl('f',k),
      sol:[gl("f'",l),...null0("f'",l,1),HIN("f'"),...[s-1,s+1].flatMap(x=>zeichen("f'",l,x)),`$f'$ wechselt bei ${S(s)} ${von(-a)}. Dort liegt ein ${art(a)}.`,...wert('f',k,s),punktSatz([[s,e,a]])],graph:extrem(k,[[s,e,a]])};
  }
  if(d===1){
    const [p,q]=zweiStellen(R,i),a=R.sign()*R.pick([3,3,6]),k=kubisch(a,p,q,R.int(-5,5)),l=abl(k),m=abl(l),P=[p,q].map(x=>[x,an(k,x),an(m,x)]);
    if(P.some(z=>Math.abs(z[1])>60)||Math.abs(k[1])>45||P.some(z=>z[1]%1))return null;
    return {q:kopf+gl('f',k),sol:[gl("f'",l),...null0("f'",l,1),HIN2,gl("f''",m),...P.flatMap(([x,,v])=>eine("f''",m,x,`. Bei ${S(x)} liegt ein ${art(v)}.`,gg0(v))),...P.flatMap(([x])=>wert('f',k,x)),punktSatz(P)],graph:extrem(k,P)};
  }
  const s=R.sign(),c=R.int(-6,6),f=i%3,p=f===1?2:nz(R,2);
  const k=(f===0?[0,0,0,-4*p,3]:f===1?[0,0,0,-20,0,3]:[0,0,6*p*p,-8*p,3]).map(v=>v*s||0);k[0]=c;
  const l=abl(k),m=abl(l),g=loese(l),xs=g.x,offen=xs.filter(x=>!an(m,x)),P=xs.filter(x=>an(m,x)).map(x=>[x,an(k,x),an(m,x)]),pr=proben(xs);
  return {q:"Untersuche den Graphen von $f$ auf Extrempunkte. An einer Stelle ist auch die zweite Ableitung $0$. Erkläre, wie du dort vorgehst.\n"+gl('f',k),
    sol:[gl("f'",l),bed("f'",1),...g.z,HIN2,gl("f''",m),...P.flatMap(([x,,v])=>eine("f''",m,x,`. Bei ${S(x)} liegt ein ${art(v)}.`,gg0(v))),
      ...offen.flatMap(x=>{const j=xs.indexOf(x);return [...eine("f''",m,x,` entscheidet nichts. Prüfe deshalb, ob $f'$ bei ${S(x)} das Vorzeichen wechselt.`),...[pr[j],pr[j+1]].flatMap(u=>zeichen("f'",l,u)),`$f'$ bleibt ${vz(an(l,pr[j]))}. Bei ${S(x)} liegt kein Extrempunkt.`]}),
      ...P.flatMap(([x])=>wert('f',k,x)),punktSatz(P)],graph:{...extrem(k,P),flach:offen}};
}
/* ---- C01 · Monotonie ---- */
const tut=v=>v>0?'steigt':'fällt';
/* Intervalle aus den Stellen mit Vorzeichenwechsel, v = Vorzeichen ganz links */
const bereiche=(xs,v)=>[-Infinity,...xs].map((a,i)=>[a,xs[i]??Infinity,i%2?-v:v]);
const monoSatz=b=>'Der Graph von $f$ '+und(b.map(([a,e,v])=>tut(v)+' für '+inIv(a,e)))+'.';
function c01(R,d,i){
  const nur="Von der Funktion $f$ kennst du nur die Ableitung $f'$. ";
  const wechsel=(x,v)=>`$f'$ wechselt bei ${S(x)} ${von(v)}. Dort liegt ein ${art(-v)}.`;
  if(!d){
    const m=R.sign()*R.int(2,6),s=i%2?nz(R,5):R.int(-4,4),l=[-m*s,m],b=bereiche([s],-m);
    return {q:nur+'Die Skizze zeigt den Graphen von $f\'$ ohne Zahlen. In welchem Intervall steigt der Graph von $f$ und in welchem fällt er?\n'+gl("f'",l),
      sol:[...null0("f'",l),...[s-1,s+1].flatMap(x=>zeichen("f'",l,x)),wechsel(s,-m),`Der Graph ${tut(-m)} also bis ${S(s)} und ${tut(m)} danach.`,monoSatz(b)],graph:{art:'vorzeichen',n:"f'",k:l,b,w:[s],blatt:1}};
  }
  if(d===1){
    const [p,q]=zweiStellen(R,i+1),a=R.sign()*R.pick([3,3,6]),k=kubisch(a,p,q,R.int(-5,5)),l=abl(k),b=bereiche([p,q],a);
    if(Math.abs(k[1])>45||[p,q].some(x=>an(k,x)%1))return null;
    return {q:'Gib alle Intervalle an, in denen der Graph von $f$ steigt oder fällt.\n'+gl('f',k),
      sol:[gl("f'",l),...null0("f'",l),...proben([p,q]).flatMap(x=>zeichen("f'",l,x)),wechsel(p,a),wechsel(q,-a),monoSatz(b)],graph:{art:'verlauf',k,b,p:[p,q].map(x=>[x,an(k,x)])}};
  }
  const a=R.sign()*R.pick([1,1,2]),p=nz(R,3),x2=i%2,A=a===1?'':a===-1?'-':a,K='(x'+plus(-p)+')';   // x²·(x−p) oder x·(x−p)²
  const l=(x2?[0,p*p,-2*p,1]:[0,0,-p,1]).map(v=>v*a||0),fak=x=>x2?A+(A&&A!=='-'?'\\cdot ':'')+kl(x)+'\\cdot '+kl(x-p)+'^2':A+(A&&A!=='-'?'\\cdot ':'')+kl(x)+'^2\\cdot '+kl(x-p);
  const [n0,ein]=x2?[p,0]:[0,p],xs=[0,p].sort((u,v)=>u-v),b=bereiche([ein],-a),pr=proben(xs),j=xs.indexOf(n0);
  return {q:nur+'Gib die Intervalle an, in denen der Graph von $f$ steigt oder fällt. Begründe, ob du bei jeder Nullstelle von $f\'$ ein neues Intervall beginnen musst.\n'+S("f'(x)="+A+(x2?'x\\cdot '+K+'^2':'x^{2}\\cdot '+K)),
    sol:[bed("f'"),S('0='+A+(x2?'x\\cdot '+K+'^2':'x^{2}\\cdot '+K)),NULLP,...(x2?[S('x_1=0'),S('0='+K+'^2'+WURZEL)]:[S('0=x^{2}'+WURZEL),S('x_1=0')]),S('0=x'+plus(-p)+STR+plus(p)),S('x_2='+p),...pr.map(x=>S("f'("+komma(x)+')='+fak(x)+'='+komma(an(l,x))+gg0(an(l,x)))),
      `Bei ${S(n0)} bleibt $f'$ ${vz(an(l,pr[j]))}. Dort liegt ein Sattelpunkt und es beginnt kein neues Intervall, der Graph ${tut(an(l,pr[j]))} einfach weiter.`,wechsel(ein,-a),monoSatz(b)],graph:{art:'vorzeichen',n:"f'",k:l,b,w:[ein],flach:n0}};
}
/* ---- C03 · Globale Extrema mit Rand ---- */
const wertSatz=(wort,y,xs)=>`Der ${wort} Wert ist ${S(zt(y))} an ${xs.length>1?'den Stellen':'der Stelle'} ${und(xs.map(x=>S(zt(x))))}.`;
function c03(R,d,i){
  const kopf='Bestimme den größten und den kleinsten Wert von $f$ im angegebenen Intervall. Gib auch die Stellen an, also die x-Werte.\n';
  if(!d){
    const a=R.pick([1,1,-1,2,-2]),s=R.int(-3,3),k=[a*s*s+R.int(-5,5),-2*a*s,a],l=abl(k),re=R.f()<.5,u=re?s+R.int(1,2):s-R.int(3,4),v=re?u+R.int(2,3):s-R.int(1,u-s<-3?2:1),w=[u,v].map(x=>an(k,x)),[lo,hi]=w[0]<w[1]?[0,1]:[1,0];
    if(Math.abs(u)>5||Math.abs(v)>5||v-u<2||w.some(y=>Math.abs(y)>50))return null;
    return {q:kopf+gl('f',k)+', Intervall '+S('['+u+';'+v+']'),
      sol:[gl("f'",l),...null0("f'",l),`Die Stelle ${S(s)} liegt nicht im Intervall. Innen gibt es also keine Extremstelle. Vergleiche nur die Werte am Rand.`,...wert('f',k,u),...wert('f',k,v),wertSatz('kleinste',w[lo],[[u,v][lo]]),wertSatz('größte',w[hi],[[u,v][hi]])],
      graph:{art:'intervall',k,von:u,bis:v,p:[[u,w[0]],[v,w[1]]]}};
  }
  if(d===1){
    // Der Wert am Rand kommt innen noch einmal vor: f(h−2r) = f(h+r) und f(h+2r) = f(h−r)
    const r=R.pick([1,1,2]),h=i%2?nz(R,2):0,a=R.sign()*3,k=kubisch(a,h-r,h+r,R.int(-5,5)),l=abl(k),voll=R.f()<.5,li=R.f()<.5,u=voll||li?h-2*r:h-r-1,v=voll||!li?h+2*r:h+r+1;
    if(!voll&&r===1||Math.abs(u)>5||Math.abs(v)>5)return null;
    const xs=[u,h-r,h+r,v],y=xs.map(x=>an(k,x)),mi=Math.min(...y),ma=Math.max(...y),bei=z=>xs.filter((x,j)=>y[j]===z);
    if(y.some(z=>Math.abs(z)>60))return null;
    return {q:kopf+gl('f',k)+', Intervall '+S('['+u+';'+v+']'),
      sol:[gl("f'",l),...null0("f'",l),'Beide Stellen liegen im Intervall. Vergleiche ihre Werte mit den Werten am Rand.',...xs.flatMap(x=>wert('f',k,x)),wertSatz('kleinste',mi,bei(mi)),wertSatz('größte',ma,bei(ma))],
      graph:{art:'intervall',k,von:u,bis:v,p:xs.map((x,j)=>[x,y[j]])}};
  }
  if(i%3){                                                                     // f = ±x⁴ ∓ 2p²x² + c: drei Stellen mit f′ = 0, mindestens eine liegt außerhalb
    const a=R.sign(),p=R.int(1,2),k=[R.int(-6,6),0,-2*a*p*p,0,a],l=abl(k),u=R.int(-3,1),v=R.int(u+2,3),alle=[-p,0,p],in_=alle.filter(x=>x>u&&x<v),aus=alle.filter(x=>x<u||x>v);
    if(!in_.length||!aus.length||in_.length+aus.length<3)return null;
    const xs=[u,...in_,v],y=xs.map(x=>an(k,x)),mi=Math.min(...y),ma=Math.max(...y),bei=z=>xs.filter((x,j)=>y[j]===z),liegt=l=>l.length>1?'liegen':'liegt';
    return {q:kopf+gl('f',k)+', Intervall '+S('['+u+';'+v+']'),
      sol:[gl("f'",l),...null0("f'",l),`Im Intervall ${liegt(in_)} ${und(in_.map(x=>S(x)))}. Nicht im Intervall ${liegt(aus)} ${und(aus.map(x=>S(x)))}.`,'Vergleiche die Werte innen mit den Werten am Rand.',...xs.flatMap(x=>wert('f',k,x)),wertSatz('kleinste',mi,bei(mi)),wertSatz('größte',ma,bei(ma))],
      graph:{art:'intervall',k,von:u,bis:v,p:xs.map((x,j)=>[x,y[j]])}};
  }
  const a=R.pick([1,1,-1,-1,2,-2]),s=R.int(-3,3),e=R.int(-5,5),k=[a*s*s+e,-2*a*s,a],l=abl(k),kurz=R.int(1,2),lang=kurz+R.int(1,2),offenWeit=i%2===0,rechts=R.f()<.5;
  // offen ist entweder die weit entfernte Stelle (dann fehlt ein Wert) oder die nahe (dann gibt es beide)
  const O=s+(rechts?1:-1)*(offenWeit?lang:kurz),Z=s-(rechts?1:-1)*(offenWeit?kurz:lang),[u,v]=[Math.min(O,Z),Math.max(O,Z)],yO=an(k,O),yZ=an(k,Z),aussen=a>0?'größte':'kleinste',innen=a>0?'kleinste':'größte';
  if(Math.abs(O)>5||Math.abs(Z)>5||Math.max(Math.abs(yO),Math.abs(yZ))>40)return null;
  return {q:'Untersuche, ob $f$ im angegebenen Intervall einen größten und einen kleinsten Wert hat. Begründe, falls ein Wert fehlt.\n'+gl('f',k)+', Intervall '+S(iv(u,v,u===O?'(':'[',v===O?')':']')),
    sol:[gl("f'",l),...null0("f'",l),`Die Stelle ${S(s)} liegt im Intervall.`,...wert('f',k,s),`Der Rand ${S(Z)} gehört zum Intervall.`,...wert('f',k,Z),`Der Rand ${S(O)} gehört nicht zum Intervall. Rechne den Wert dort trotzdem aus:`,...wert('f',k,O),`Nähert sich $x$ diesem Rand, nähert sich $f(x)$ der Zahl ${S(yO)}.`,wertSatz(innen,e,[s]),
      ...(offenWeit?[`Einen ${aussen}n Wert gibt es nicht. $f(x)$ kommt beliebig nah an ${S(yO)} heran, erreicht diese Zahl im Intervall aber nie.`]:[wertSatz(aussen,yZ,[Z]),`Die Zahl ${S(yO)} am offenen Rand ändert daran nichts, denn sie liegt zwischen ${S(Math.min(e,yZ))} und ${S(Math.max(e,yZ))}.`])],
    graph:{art:'intervall',k,von:u,bis:v,p:[[s,e],[Z,yZ]],offen:[[O,yO]]}};
}
/* ---- C04 · Wertemenge ---- */
function c04(R,d,i){
  const kopf='Bestimme die Wertemenge von $f$. Sie enthält alle Werte, die $f(x)$ annimmt.',menge=t=>'Die Wertemenge ist '+S(t)+'.';
  if(!d){
    const a=R.pick([1,1,-1,2,-2,3,-3]),s=nz(R,6),e=nz(R,9),A=Math.abs(a)===1?(a<0?'-':''):a,W=a>0?iv(e,Infinity):iv(-Infinity,e);
    return {q:kopf+' $x$ darf jede Zahl sein.\n'+S('f(x)='+A+'(x'+plus(-s)+')^2'+plus(e)),
      sol:['Das Quadrat ist nie negativ. Am kleinsten ist es, wenn die Klammer $0$ ist.',S('0=x'+plus(-s)+STR+plus(s)),S('x='+s),...kette('f('+s+')',(A&&A!=='-'?A+'\\cdot ':A)+(s<0?'('+s+'+'+-s+')':'('+s+'-'+s+')')+'^2'+plus(e),e),
        `Der Scheitelpunkt ist ${pkt('S',s,e)}. Die Parabel ist nach ${a>0?'oben':'unten'} geöffnet. ${S(e)} ist also der ${a>0?'kleinste':'größte'} Wert.`,`Einen ${a>0?'größten':'kleinsten'} Wert gibt es nicht. Alle ${a>0?'größeren':'kleineren'} Zahlen kommen vor.`,menge(W)],graph:{art:'menge',k:[a*s*s+e,-2*a*s,a],teile:[[-Infinity,Infinity]],w:[[a>0?e:-Infinity,a>0?Infinity:e]],p:[[s,e]]}};
  }
  const a=R.pick([1,1,-1,-1,2,-2]),s=R.int(-2,2),e=R.int(-5,5),k=[a*s*s+e,-2*a*s,a],l=abl(k),f=i%3,r=R.int(1,3),t=f===0&&d===2?r:f===2?r-1:r+1,se=R.sign(),O=s+se*r,Z=s-se*t;   // Experte: O ist der offene Rand, bei f = 2 liegt er weiter weg
  if(!t||Math.abs(O)>5||Math.abs(Z)>5||Math.abs(k[0])>20)return null;
  const [u,v]=[Math.min(O,Z),Math.max(O,Z)],yO=an(k,O),yZ=an(k,Z),fern=r>t?yO:yZ,wort=a>0?'kleinste':'größte',gegen=a>0?'größte':'kleinste';
  const kopfZeilen=[gl("f'",l),...null0("f'",l),`Die Stelle ${S(s)} liegt im Definitionsbereich.`,...wert('f',k,s),`Die Parabel ist nach ${a>0?'oben':'unten'} geöffnet. Das ist also der ${wort} Wert.`];
  if(d===1)return {q:kopf+'\n'+gl('f',k)+' für '+S('x\\in ['+u+';'+v+']'),
    sol:[...kopfZeilen,'Berechne die Werte an den beiden Rändern:',...wert('f',k,u),...wert('f',k,v),`Der ${gegen} Wert ist ${S(fern)}. Alle Zahlen dazwischen kommen auch vor.`,menge(iv(Math.min(e,fern),Math.max(e,fern)))],
    graph:{art:'menge',k,teile:[[u,v]],w:[[Math.min(e,fern),Math.max(e,fern)]],p:[[s,e],[u,an(k,u)],[v,an(k,v)]]}};
  const D=iv(u,v,u===O?'(':'[',v===O?')':']'),W=a>0?iv(e,fern,'[',f===2?')':']'):iv(fern,e,f===2?'(':'[',']'),Sp=2*s-O;
  return {q:kopf+' Ein Rand gehört nicht zum Definitionsbereich. Begründe die Klammern, die du verwendest.\n'+gl('f',k)+' für '+S('x\\in '+D),
    sol:[...kopfZeilen,`${S(e)} kommt vor. Deshalb steht dort eine eckige Klammer.`,`Der Rand ${S(Z)} gehört zum Definitionsbereich.`,...wert('f',k,Z),`Der Rand ${S(O)} gehört nicht zum Definitionsbereich. Rechne den Wert dort trotzdem aus:`,...wert('f',k,O),
      f===2?`Weiter weg vom Scheitelpunkt liegt ${S(O)}. ${S('f(x)')} kommt beliebig nah an ${S(yO)} heran, erreicht diese Zahl aber nie. Deshalb steht dort eine runde Klammer.`:
      f?`Weiter weg vom Scheitelpunkt liegt ${S(Z)}. Der ${gegen} Wert ist also ${S(yZ)}. Er kommt vor, deshalb steht dort eine eckige Klammer.`:
        `Beide Ränder sind gleich weit vom Scheitelpunkt entfernt. Der Wert ${S(yO)} kommt trotzdem vor, denn es ist auch ${S('f('+Sp+')='+yO)}. Deshalb steht dort eine eckige Klammer.`,menge(W)],
    graph:{art:'menge',k,teile:[[u,v]],offen:[[O,yO]],w:[a>0?[e,fern]:[fern,e]],p:[[s,e],[Z,yZ]]}};
}
/* ---- Wendepunkte und Krümmung. v = Vorzeichen von f″ links der Stelle: positiv heißt Links-Rechts ---- */
const wArt=v=>v>0?'Links-Rechts-Wendepunkt':'Rechts-Links-Wendepunkt', gekr=v=>v>0?'linksgekrümmt':'rechtsgekrümmt';
const F2="f''", F3="f'''";
const wSatz=(x,v)=>`$f''$ wechselt bei ${S(zt(x))} ${von(v)}. Dort liegt ein ${wArt(v)}.`;
/* Dritte Ableitung (Paul, 26.12.2026): f‴ < 0 heißt Links-Rechts, f‴ > 0 heißt Rechts-Links. Ist die Art nicht gefragt, genügt ≠ 0 */
const mitArt=(l3,x)=>{const v=an(l3,x);return eine(F3,l3,x,`. Bei ${S(zt(x))} liegt ein ${wArt(-v)}.`,gg0(v))};
const ohneArt=(l3,x)=>eine(F3,l3,x,`. Bei ${S(zt(x))} liegt ein Wendepunkt.`,'\\neq 0');
const wPunkte=l=>'Der Graph hat '+und(l.map(([x,y,v],i)=>`den ${wArt(v)} ${pkt(l.length>1?'W_'+(i+1):'W',x,y)}`))+'.';
const alleAbl=k=>{const a=abl(k),b=abl(a);return [a,b,abl(b)]};
/* Grad 4 mit f″ = 12a(x−p)(x−q), p+q gerade */
const grad4=(a,p,q,c,d)=>[d,c,6*p*q,-2*(p+q),1].map((v,i)=>i<2?v:a*v||0);
/* ---- D02 · Wendepunkte ---- */
function d02(R,d,i){
  if(!d){
    const a=R.pick([1,1,-1,-1,2,-2]),w=i%4?nz(R,2):0,c=R.int(-5,5),e=R.int(-6,6),k=[e,c,-3*a*w||0,a],[l,m,n]=alleAbl(k),y=an(k,w);
    return {q:'Berechne den Wendepunkt des Graphen von $f$ und gib seine Art an. Beim Links-Rechts-Wendepunkt geht eine Linkskurve in eine Rechtskurve über, beim Rechts-Links-Wendepunkt ist es umgekehrt.\n'+gl('f',k),
      sol:[gl("f'",l),gl(F2,m),gl(F3,n),...null0(F2,m,1),HIN3,...mitArt(n,w),`Links von ${S(w)} ist es eine ${a>0?'Rechtskurve':'Linkskurve'}, rechts davon eine ${a>0?'Linkskurve':'Rechtskurve'}.`,...wert('f',k,w),wPunkte([[w,y,-a]])],graph:{art:'punkte',k,p:[[w,y,'W']]}};
  }
  if(d===1){
    const [p,q]=zweiStellen(R,i),a=R.sign(),k=grad4(a,p,q,...(R.f()<.5?[R.int(-6,6),0]:[0,R.int(-6,6)])),[l,m,n]=alleAbl(k),P=[[p,an(k,p),a],[q,an(k,q),-a]];
    if(P.some(z=>Math.abs(z[1])>90))return null;
    return {q:'Berechne die Wendepunkte des Graphen von $f$ und gib jeweils die Art an.\n'+gl('f',k),
      sol:[gl("f'",l),gl(F2,m),gl(F3,n),...null0(F2,m,1),HIN3,...P.flatMap(([x])=>mitArt(n,x)),...P.flatMap(([x])=>wert('f',k,x)),wPunkte(P)],graph:{art:'punkte',k,p:P.map(([x,y])=>[x,y,'W'])}};
  }
  const s=R.sign(),p=i%3===2?nz(R,2):R.sign()*R.pick([1,1,2]),c=R.f()<.5?0:R.int(-6,6),e=R.int(-6,6),k=(i%3===2?[0,0,6*p*p,-4*p,1]:[0,0,0,0,-5*p,3]).map(v=>v*s||0);k[0]=e;k[1]=c;
  const [l,m,o]=alleAbl(k),g=loese(m),xs=g.x,pr=proben(xs),L=xs.map((x,j)=>[x,an(m,pr[j]),an(m,pr[j+1])]),P=L.filter(([,u,v])=>u*v<0).map(([x,u])=>[x,an(k,x),Math.sign(u)]),flach=L.filter(([,u,v])=>u*v>0).map(z=>z[0]);
  if(P.some(z=>Math.abs(z[1])>90))return null;
  return {q:"Untersuche den Graphen von $f$ auf Wendepunkte. Begründe bei jeder Lösung von $f''(x)=0$, ob dort ein Wendepunkt liegt.\n"+gl('f',k),
    sol:[gl("f'",l),gl(F2,m),gl(F3,o),bed(F2,1),...g.z,HIN3,...L.flatMap(([x,u,v],j)=>u*v<0?mitArt(o,x):[...eine(F3,o,x,`. Das entscheidet nichts. Prüfe deshalb, ob $f''$ bei ${S(x)} das Vorzeichen wechselt.`),...[pr[j],pr[j+1]].flatMap(z=>zeichen(F2,m,z)),`$f''$ bleibt ${vz(u)}. Bei ${S(x)} liegt kein Wendepunkt.`]),...P.flatMap(([x])=>wert('f',k,x)),
      P.length?wPunkte(P):`Der Graph hat keinen Wendepunkt. Er ist überall ${gekr(s)}.`],graph:{art:'punkte',k,p:P.map(([x,y])=>[x,y,'W']),flach}};
}
/* ---- D03 · Sattelpunkte ---- */
const hoch3=(a,s,m,e)=>[e-a*s**3-m*s,3*a*s*s+m,-3*a*s||0,a].map(v=>v||0);   // a(x−s)³ + m(x−s) + e
function d03(R,d,i){
  if(!d){
    // mal Sattelpunkt, mal Wendepunkt mit Steigung g, mal Extrempunkt mit f″(s) = 2b (Paul, 25.12.2026)
    const a=R.pick([1,1,-1,-1,2,-2]),s=i%4?nz(R,2):0,e=R.int(-9,9),fall=R.pick(['ja','ja','ja','steigung','steigung','extrem','extrem']),g=fall==='steigung'?nz(R,4):0,b=fall==='extrem'?nz(R,3):0;
    const k=hoch3(a,s,g,e).map((v,j)=>v+[b*s*s,-2*b*s,b,0][j]||0),[l,m,n]=alleAbl(k),nein=`Der Graph hat an der Stelle ${S('x='+s)} keinen Sattelpunkt.`;
    return {q:`Prüfe, ob der Graph von $f$ an der Stelle ${S('x='+s)} einen Sattelpunkt hat. Ein Sattelpunkt ist ein Wendepunkt mit waagerechter Tangente.\n`+gl('f',k),
      sol:g?[gl("f'",l),...eine("f'",l,s,'. Die Tangente ist nicht waagerecht.'),nein]:b?[gl("f'",l),...eine("f'",l,s,'. Die Tangente ist waagerecht.'),gl(F2,m),...eine(F2,m,s,'. Das ist nicht $0$, also liegt dort kein Wendepunkt.'),nein]:
      [gl("f'",l),...eine("f'",l,s,'. Die Tangente ist waagerecht.'),gl(F2,m),...eine(F2,m,s,''),gl(F3,n),...mitArt(n,s),...wert('f',k,s),`Der Graph hat den Sattelpunkt ${pkt('W',s,e)}. Er ist zugleich ein ${wArt(-a)}.`],graph:{art:'punkte',k,p:[[s,e,b?b<0?'H':'T':'W']],t:[[e-g*s,g]]}};
  }
  if(d===1){
    const a=R.pick([1,1,-1,-1,2,-2]),s=nz(R,2),g=i%2?0:nz(R,4),e=R.int(-9,9),k=hoch3(a,s,g,e),[l,m,n]=alleAbl(k);
    return {q:'Berechne den Wendepunkt des Graphen von $f$. Entscheide, ob er ein Sattelpunkt ist.\n'+gl('f',k),
      sol:[gl("f'",l),gl(F2,m),gl(F3,n),...null0(F2,m,1),HIN3,...ohneArt(n,s),...wert('f',k,s),`Steigung im Wendepunkt ${pkt('W',s,e)}:`,...kette("f'("+s+')',setz(l,s),g),
        g?`Die Steigung ist nicht $0$. ${pkt('W',s,e)} ist kein Sattelpunkt.`:`Die Tangente ist waagerecht. ${pkt('W',s,e)} ist ein Sattelpunkt.`],graph:{art:'punkte',k,p:[[s,e,'W']],t:[[e-g*s,g]]}};
  }
  const n=[5,4,7,6][i%4],a=R.sign()*R.int(1,3),e=R.int(-9,9),k=[e,...Array(n-1).fill(0),a],[l,m,o]=alleAbl(k),ja=n%2===1;
  return {q:"Untersuche, ob der Graph von $f$ an der Stelle $x=0$ einen Sattelpunkt hat. Erkläre, warum dir $f'''(0)$ dabei nicht hilft.\n"+gl('f',k),
    sol:[gl("f'",l),"$f'(0)=0$. Die Tangente ist waagerecht.",gl(F2,m),"$f''(0)=0$",gl(F3,o),"$f'''(0)=0$. Damit kannst du einen Wendepunkt weder nachweisen noch ausschließen. Prüfe das Vorzeichen von $f''$.",...[-1,1].flatMap(x=>zeichen(F2,m,x)),
      ...(ja?[wSatz(0,-a),...wert('f',k,0),`Der Graph hat den Sattelpunkt ${pkt('W',0,e)}. Er ist zugleich ein ${wArt(-a)}.`]:
        [`$f''$ bleibt ${vz(a)}. Bei $0$ liegt kein Wendepunkt, also auch kein Sattelpunkt.`,...[-1,1].flatMap(x=>zeichen("f'",l,x)),...wert('f',k,0),`$f'$ wechselt bei $0$ ${von(-a)}. Der Graph hat dort den ${art(a)} ${pkt(a<0?'H':'T',0,e)}.`])],
    graph:{art:'punkte',k,p:[[0,e,ja?'W':a<0?'H':'T']],t:[[e,0]]}};
}
/* ---- D01 · Krümmung ---- */
const krSatz=b=>'Der Graph von $f$ ist '+und(b.map(([a,e,v])=>gekr(v)+' für '+inIv(a,e)))+'.';
function d01(R,d,i){
  if(!d){
    const m=R.sign()*R.pick([2,3,4,6,6,12]),s=i%4?nz(R,5):0,l=[-m*s||0,m],b=bereiche([s],-m);
    return {q:"Von der Funktion $f$ kennst du nur die zweite Ableitung $f''$. In welchem Intervall ist der Graph von $f$ linksgekrümmt und in welchem rechtsgekrümmt?\n"+gl(F2,l),
      sol:[...null0(F2,l),...[s-1,s+1].flatMap(x=>zeichen(F2,l,x)),wSatz(s,-m),krSatz(b)],graph:{art:'vorzeichen',n:F2,k:l,b,w:[s]}};
  }
  if(d===1){
    const [p,q]=zweiStellen(R,i+1),a=R.sign(),k=grad4(a,p,q,R.int(-6,6),R.int(-6,6)),[l,m]=alleAbl(k),b=bereiche([p,q],a);
    return {q:'Gib alle Intervalle an, in denen der Graph von $f$ linksgekrümmt oder rechtsgekrümmt ist.\n'+gl('f',k),
      sol:[gl("f'",l),gl(F2,m),...null0(F2,m),...proben([p,q]).flatMap(x=>zeichen(F2,m,x)),wSatz(p,a),wSatz(q,-a),krSatz(b)],graph:{art:'verlauf',kr:1,k,b,p:[p,q].map(x=>[x,an(k,x)])}};
  }
  const [p,q]=zweiStellen(R,i),a=R.sign()*R.pick([3,3,6]),k=kubisch(a,p,q,R.int(-5,5)),[l,m]=alleAbl(k),h=(p+q)/2,B=bereiche([p,q],a),C=bereiche([h],-a);
  const [mo,kr]=[[1,1],[-1,1],[1,-1],[-1,-1]][i%4],[A]=B.filter(z=>z[2]*mo>0).flatMap(([u,v])=>C.filter(z=>z[2]*kr>0).map(([x,y])=>[Math.max(u,x),Math.min(v,y)])).filter(([u,v])=>u<v),flach=mo*kr<0;
  return {q:`Gib das Intervall an, in dem der Graph von $f$ ${tut(mo)} und zugleich ${gekr(kr)} ist. Beschreibe, ob er dort immer steiler oder immer flacher wird.\n`+gl('f',k),
    sol:[gl("f'",l),...null0("f'",l),...proben([p,q]).flatMap(x=>zeichen("f'",l,x)),monoSatz(B),gl(F2,m),...null0(F2,m),...[h-1,h+1].flatMap(x=>zeichen(F2,m,x)),wSatz(h,-a),krSatz(C),`Beides zusammen gilt für ${inIv(...A)}.`,
      `Die Steigung ist dort ${vz(mo)} und wird ${kr>0?'größer':'kleiner'}. Der Graph ${tut(mo)} also immer ${flach?'flacher':'steiler'}.`],graph:{art:'verlauf',kr:1,k,b:[[...A,kr]],p:[[h,an(k,h),'W']],ganz:1}};
}
/* ---- D04 · Stärkste Änderung. Alle Sachtexte sind eigene ---- */
const zeit=s=>s.replace(/\$([^$]+)\$/g,(m,f)=>'$'+f.replace(/\\text\{[^}]*\}|x/g,z=>z==='x'?'t':z)+'$');       // x wird zu t
const RATE=[   // t = Text, f = Frage, a = Antwort (Zeit, Wert), A = Vorfaktoren, s = mögliche Stellen, b = Rate am Rand mindestens (von, bis), nx und ny = Achsen
  {t:'Auf einem Schulfest backt die 10b Waffeln. Die Funktion $r$ gibt an, wie viele Waffeln pro Stunde $t$ Stunden nach Beginn des Festes verkauft werden.',f:'Berechne, wann der Verkauf am besten läuft und wie viele Waffeln pro Stunde es dann sind.',a:(t,v)=>`Nach ${t} Stunden läuft der Verkauf am besten. Dann werden ${v} Waffeln pro Stunde verkauft.`,A:[2,3],s:[2,3,4],b:[6,12],nx:'Stunden',ny:'Waffeln pro Stunde'},
  {t:'Eine Bücherei nimmt Bücher an einem Automaten zurück. Die Funktion $r$ gibt an, wie viele Bücher pro Stunde $t$ Stunden nach dem Öffnen abgegeben werden.',f:'Berechne, wann die meisten Bücher pro Stunde zurückkommen und wie viele es dann sind.',a:(t,v)=>`Nach ${t} Stunden kommen die meisten Bücher zurück, nämlich ${v} Bücher pro Stunde.`,A:[2,5],s:[3,4],nx:'Stunden',ny:'Bücher pro Stunde'},
  {t:'Am Vormittag wird der Wind stärker, später lässt er wieder nach. Die Funktion $r$ gibt an, welche Leistung in Kilowatt ein Windrad $t$ Stunden nach 8 Uhr hat. Die Leistung ist die Änderungsrate der Energie.',f:'Berechne, wann die Leistung am größten ist und wie groß sie dann ist.',a:(t,v)=>`Nach ${t} Stunden ist die Leistung am größten, nämlich ${v} Kilowatt.`,A:[5,10,20],s:[4,5,6],nx:'Stunden',ny:'kW'},
  {t:'Eine Schülerband stellt ein neues Lied ins Netz. Die Funktion $r$ gibt an, wie viele Aufrufe pro Tag das Lied nach $t$ Tagen bekommt.',f:'Berechne, wann das Lied die meisten Aufrufe pro Tag bekommt und wie viele es dann sind.',a:(t,v)=>`Nach ${t} Tagen bekommt das Lied die meisten Aufrufe, nämlich ${v} Aufrufe pro Tag.`,A:[10,20,50],nx:'Tage',ny:'Aufrufe pro Tag'}];
const BESTAND=[   // auf: 1 nimmt zu, −1 nimmt ab. A = Vorfaktoren, s = mögliche Wendestellen, g = zusätzliche Rate, r = Rest am Anfang bzw. Ende
  {auf:1,t:'Apfelringe sollen bei niedriger Temperatur trocknen. Dafür heizt ein Ofen auf. Die Funktion $f$ gibt die Temperatur im Ofen in Grad Celsius nach $t$ Minuten an.',f:'Berechne, wann die Temperatur am schnellsten steigt und wie schnell sie dann steigt.',a:(t,v)=>`Nach ${t} Minuten steigt die Temperatur am schnellsten, nämlich um ${v} Grad pro Minute.`,A:[1],s:[2],g:[0,1,2,3],r:[18,24,1],nx:'Minuten',ny:'°C'},
  {auf:1,t:'Ein Sportverein startet einen neuen Kanal. Die Funktion $f$ gibt an, wie viele Menschen dem Kanal nach $t$ Wochen folgen.',f:'Berechne, wann die Zahl am schnellsten wächst und wie schnell sie dann wächst.',a:(t,v)=>`Nach ${t} Wochen wächst die Zahl am schnellsten, nämlich um ${v} Menschen pro Woche.`,A:[2,3,5],s:[2,3,4],g:[0,5,10],r:[10,80,10],nx:'Wochen',ny:'Menschen'},
  {auf:-1,t:'Aus einem Silo rieselt Futter in einen Anhänger. Die Funktion $f$ gibt an, wie viele Kilogramm Futter nach $t$ Minuten noch im Silo sind.',f:'Berechne, wann das Futter am schnellsten herausrieselt und wie schnell es dann herausrieselt.',a:(t,v)=>`Nach ${t} Minuten rieselt das Futter am schnellsten heraus, nämlich mit ${v} Kilogramm pro Minute.`,A:[5,10],s:[2,3,4],g:[0,5,10],r:[50,400,50],nx:'Minuten',ny:'kg'},
  {auf:-1,t:'Auf einer Wiese taut der Schnee. Die Funktion $f$ gibt die Schneehöhe in Zentimetern nach $t$ Tagen an.',f:'Berechne, wann die Schneehöhe am schnellsten abnimmt und wie schnell sie dann abnimmt.',a:(t,v)=>`Nach ${t} Tagen nimmt die Schneehöhe am schnellsten ab, nämlich um ${v} Zentimeter pro Tag.`,A:[1],s:[2],g:[0,1,2,3],r:[0,20,1],nx:'Tage',ny:'cm'},
  {auf:-1,t:'Ein Lautsprecher läuft mit Akku. Die Funktion $f$ gibt den Ladestand in Prozent nach $t$ Stunden an.',f:'Berechne, wann der Ladestand am schnellsten sinkt und wie schnell er dann sinkt.',a:(t,v)=>`Nach ${t} Stunden sinkt der Ladestand am schnellsten, nämlich um ${v} Prozentpunkte pro Stunde.`,A:[1,2],s:[2],g:[0,1,2],r:[4,20,1],nx:'Stunden',ny:'Prozent'}];
const URTEIL=[
  {t:'Ein Tauchroboter untersucht einen tiefen Bergsee. Die Funktion $f$ gibt an, wie viele Meter er nach $t$ Minuten über dem Grund ist.',w:'sein Abstand zum Grund',e:'Meter pro Minute',max:60,z:'Minuten',ez:'Minute',nx:'Minuten',ny:'Meter'},
  {t:'An einem Stausee wird jeden Tag gemessen. Die Funktion $f$ gibt den Wasserstand in Zentimetern über einer Marke nach $t$ Tagen an.',w:'der Wasserstand',e:'Zentimeter pro Tag',z:'Tagen',ez:'Tag',nx:'Tage',ny:'cm'},
  {t:'Ein Museum zählt seine Gäste. Die Funktion $f$ gibt an, wie viele Menschen $t$ Stunden nach 11 Uhr im Haus sind.',w:'die Zahl der Gäste',e:'Menschen pro Stunde',z:'Stunden',ez:'Stunde',nx:'Stunden',ny:'Menschen'},
  {t:'An einer Station werden Leihräder abgeholt und zurückgebracht. Die Funktion $f$ gibt an, wie viele Räder $t$ Stunden nach 8 Uhr dort stehen.',w:'die Zahl der Räder',e:'Räder pro Stunde',z:'Stunden',ez:'Stunde',nx:'Stunden',ny:'Räder'}];
const NAMEN=['Mira','Jonas','Elif','Tom','Lena','Samir','Ida','Noah'];
function d04(R,d,i){
  if(!d){
    const c=RATE[i%4],a=R.pick(c.A),s=c.s?R.pick(c.s):R.int(2,6),T=s+R.int(2,s),rand=R.int(...(c.b||[0,8])),e=a*Math.max(s,T-s)**2+rand*(a<5?1:a);
    if(T>12)return null;
    const k=[e-a*s*s,2*a*s,-a],A=a===1?'-':'-'+betrag(a),D=S('t\\in [0;'+T+']');
    return {q:`${c.t} ${c.f}\n${S('r(t)='+A+'(t-'+s+')^2+'+komma(e))} für ${D}`,
      sol:['Das Quadrat ist nie negativ. Davor steht ein Minus. Am größten ist $r(t)$ also, wenn die Klammer $0$ ist.',S('0=t-'+s+STR+'+'+s),S('t='+s),...kette('r('+s+')',A+(a===1?'':'\\cdot ')+'('+s+'-'+s+')^2+'+komma(e),komma(e)),`${S(s)} liegt im Intervall ${S('[0;'+T+']')}.`,c.a(S(s),S(komma(e)))],graph:{art:'sach',k,T,p:[[s,e]],nx:c.nx,ny:c.ny}};
  }
  if(d===1){
    const c=BESTAND[i%5],A=R.pick(c.A),s=R.pick(c.s),T=2*s,g=R.pick(c.g),rest=c.r[0]+c.r[2]*R.int(0,Math.floor((c.r[1]-c.r[0])/c.r[2])),ganz=4*A*s**3+g*T;
    const start=c.auf>0?rest:rest+ganz,k=[start,c.auf*g||0,3*A*s*c.auf,-A*c.auf],[l,m,n]=alleAbl(k),v=an(l,s);
    if(c.ny==='Prozent'&&start>100||c.ny==='cm'&&start+(c.auf>0?ganz:0)>200)return null;
    const sol=[`$f'$ gibt an, wie schnell sich der Wert ändert. Gesucht ist der ${c.auf>0?'größte':'kleinste'} Wert von $f'$.`,gl("f'",l),gl(F2,m),gl(F3,n),...null0(F2,m,1),HIN3,...ohneArt(n,s),
      ...wert("f'",l,s),'Zum Vergleich die beiden Ränder:',...wert("f'",l,0),...wert("f'",l,T),...(c.auf<0?['Das Minus bedeutet: Der Wert nimmt ab.']:[])];
    return {q:`${c.t} ${c.f}\n${zeit(gl('f',k))} für ${S('t\\in [0;'+T+']')}`,sol:[...sol.map(zeit),c.a(S(s),S(Math.abs(v)))],graph:{art:'sach',k,T,p:[[s,an(k,s)]],nx:c.nx,ny:c.ny}};
  }
  const c=URTEIL[i%4],a=R.sign(),s=R.int(1,4),T=s+R.int(1,4),b=R.int(-30,30),l=[b,-6*a*s,3*a],k=[0,b,-3*a*s,a],m=abl(l),O=[0,s,T],r=O.map(t=>an(l,t)),B=r.map(Math.abs),M=Math.max(...B),sieg=B.indexOf(M);
  if(M>(c.max||1/0)||sieg!==i%3||B.filter(x=>x===M).length>1||r.some(x=>!x))return null;
  let tief=0,hoch=0;for(let t=0;t<=T;t+=.05){tief=Math.min(tief,an(k,t));hoch=Math.max(hoch,an(k,t))}
  k[0]=Math.ceil(-tief/10)*10+10*R.int(1,4);if(hoch-tief<8||hoch-tief>160)return null;
  const wann=j=>j===0?'ganz am Anfang':j===1?`nach ${S(s)} ${s===1?c.ez:c.z}`:`am Ende, also nach ${S(T)} ${c.z}`,sagt=R.f()<.5?sieg:R.pick([0,1,2].filter(j=>j!==sieg)),n=R.pick(NAMEN);
  const sol=["$f'$ gibt an, wie schnell sich der Wert ändert.",gl("f'",l),gl(F2,m),gl(F3,abl(m)),...null0(F2,m,1),HIN3,...ohneArt(abl(m),s),'Vergleiche die Änderungsrate dort mit den beiden Rändern:',...wert("f'",l,0),...wert("f'",l,s),...wert("f'",l,T)];
  return {q:`${c.t} ${n} behauptet: „Am schnellsten ändert sich ${c.w} ${wann(sagt)}.“ Beurteile die Behauptung. Zunahme und Abnahme zählen dabei gleich.\n${zeit(gl('f',k))} für ${S('t\\in [0;'+T+']')}`,
    sol:[...sol.map(zeit),`Vergleiche die Beträge, also die Zahlen ohne Vorzeichen: ${S(B[0])}, ${S(B[1])} und ${S(B[2])}. Am größten ist ${S(M)}.`,`Die Behauptung stimmt ${sagt===sieg?'':'nicht'}.`.replace(' .','.'),
      `Am schnellsten ändert sich ${c.w} ${wann(sieg)}. Die Änderungsrate ist dort ${S(r[sieg])} ${c.e}, der Wert nimmt also ${r[sieg]>0?'zu':'ab'}.`],graph:{art:'sach',k,T,p:O.map(t=>[t,an(k,t)]),nx:c.nx,ny:c.ny}};
}
/* ---- D05 · Wendetangente ---- */
/* Gerade durch (w|y) mit Steigung m, Name t */
const gerade=(w,y,m)=>{
  const n=y-m*w,mx=term([0,m]),ein=w?setz([0,m],w):zt(m)+'\\cdot 0',aus=zt(m*w),l=zt(y)+'=';   // erst einsetzen, dann ausrechnen
  return [S('t(x)='+mx+'+n'),`Setze den Punkt ${S('('+zt(w)+'|'+zt(y)+')')} ein.`,...(ein===aus||m===1&&w?[]:[S(l+ein+'+n')]),...(w?[S(l+aus+'+n'+STR+plus(-m*w))]:[]),S('n='+zt(n)),S('t(x)='+term([n,m]))];
};
function d05(R,d,i){
  if(d<2){
    const a=R.pick([1,1,-1,-1,2,-2]),w=d||i%3?nz(R,2):0,g=nz(R,6),e=R.int(-8,8),k=hoch3(a,w,g,e),[l,m,o]=alleAbl(k),n=e-g*w;
    if(Math.abs(k[1])>30||Math.abs(k[0])>30)return null;
    const tang=['Idee: '+S('t(x)=mx+n'),...kette("m=f'("+w+')',w?setz(l,w):g,g),...gerade(w,e,g)],graph={art:'punkte',k,p:[[w,e,'W']],t:[[n,g]]};
    if(!d)return {q:`Der Graph von $f$ hat den Wendepunkt ${pkt('W',w,e)}. Berechne die Gleichung der Tangente $t$ in diesem Punkt.\n`+gl('f',k),sol:[gl("f'",l),...tang],graph};
    return {q:'Berechne den Wendepunkt des Graphen von $f$. Stelle dann die Gleichung der Wendetangente $t$ auf. Das ist die Tangente im Wendepunkt.\n'+gl('f',k),
      sol:[gl("f'",l),gl(F2,m),gl(F3,o),...null0(F2,m,1),HIN3,...ohneArt(o,w),...wert('f',k,w),`Wendepunkt: ${pkt('W',w,e)}`,...tang],graph};
  }
  const p=i%4===3?2:1,a=R.sign()*(p===2?.25:R.pick([1,2,.5])),z=R.pick(p===2?[.5,1,2]:[.5,1,2,3]),h=8*a*p**3*z,c=h-3*a*p**4,k=[c,0,-6*a*p*p,0,a],[l,m,o]=alleAbl(k),y=an(k,p),g=8*a*p**3,F=z*Math.abs(h);
  return {q:'Berechne die Gleichungen der beiden Wendetangenten. Zusammen mit der x-Achse begrenzen sie ein Dreieck. Berechne seinen Flächeninhalt.\n'+gl('f',k),
    sol:[gl("f'",l),gl(F2,m),gl(F3,o),...null0(F2,m,1),HIN3,...ohneArt(o,-p),...ohneArt(o,p),...wert('f',k,-p),'Idee: '+S('t(x)=mx+n'),...kette("m=f'("+-p+')',setz(l,-p),zt(g)),...gerade(-p,y,g).map(s=>s.replace('t(x)','t_1(x)')),'Andere Möglichkeit: Setze gleich alles in eine Formel ein. Dann musst du $n$ nicht extra berechnen.',S("t_1(x)=f'("+-p+')\\cdot (x-('+-p+'))+f('+-p+')'),S('t_1(x)='+zt(g)+'\\cdot (x+'+p+')'+(y?plus(y):'')),S('t_1(x)='+term([h,g])),
      'In $f(x)$ kommen nur gerade Exponenten vor. Der Graph ist also symmetrisch zur y-Achse, die zweite Tangente auch.',S('t_2(x)='+term([h,-g])),'Schnittpunkte mit der x-Achse:',...loese([h,g]).z.map(s=>s.replace('x=','x_1=')),`Wegen der Symmetrie ist ${S('x_2='+zt(z))}.`,
      'Grundseite: '+S(zt(z)+'-('+zt(-z)+')='+zt(2*z))+' Längeneinheiten',`Beide Tangenten schneiden die y-Achse bei ${S(zt(h))}. Die Höhe ist ${S(zt(Math.abs(h)))}.`,...kette('A','\\frac{1}{2}\\cdot '+zt(2*z)+'\\cdot '+zt(Math.abs(h)),zt(F)),`Der Flächeninhalt beträgt ${S(zt(F))} Flächeneinheiten.`],
    graph:{art:'punkte',k,p:[[-p,y,'W'],[p,y,'W']],t:[[h,g],[h,-g]],ex:[[0,h],[z,0],[-z,0]]}};
}
/* ==== Symmetrie, Verlauf und Nullstellen. e = was im Test eingetippt wird (antworten.js) ==== */
const mal=(p,q)=>p.reduce((s,a,i)=>{q.forEach((b,j)=>s[i+j]=(s[i+j]||0)+a*b);return s},[]);
const klam=(r,n=1)=>r?'(x'+plus(-r)+')'+(n>1?'^'+n:''):n>1?'x^{'+n+'}':'x', vorn=a=>a===1?'':a===-1?'-':zt(a)+'\\cdot ';
/* Produkt aus Linearfaktoren: L = [[Nullstelle, Anzahl], …] */
const prodT=(a,L)=>vorn(a)+L.map(l=>klam(...l)).join('\\cdot '), prodK=(a,L)=>L.reduce((k,[r,n])=>{while(n--)k=mal(k,[-r,1]);return k},[a]).map(v=>v||0);
const reihe=l=>l.map(([c,e],j)=>(c<0?'-':j?'+':'')+(Math.abs(c)===1&&e?'':betrag(c))+(e?e>1?'x^{'+e+'}':'x':'')).join('');
const behauptet=(ja,mehr='')=>`Die Behauptung stimmt${ja?'':' nicht'}.${mehr}`;
/* Ein Produkt gleich 0 setzen */
const nullProd=(a,L)=>[bed('f'),S('0='+prodT(a,L)),NULLP,...L.flatMap(([r,n],j)=>[...(n>1?[S('0='+klam(r,n)+STR+(n===2?'\\sqrt{\\ }':'\\sqrt['+n+']{\\ }'))]:[]),...(r?[S('0='+klam(r).slice(1,-1)+STR+plus(r))]:[]),S('x_'+(j+1)+'='+r)])];
/* ---- A01 · Grad und Leitkoeffizient ---- */
const gradSatz=(n,c)=>[`Die höchste Potenz ist ${S(n>1?'x^{'+n+'}':'x')}. Der Grad ist also ${S(n)}.`,(Math.abs(c)===1?`Davor steht keine Zahl. Gemeint ist ${S(c+'\\cdot '+(n>1?'x^{'+n+'}':'x'))}.`:`Davor steht ${S(c)}.`)+` Der Leitkoeffizient ist ${S(c)}.`];
function a01(R,d,i){
  const kopf='Gib den Grad der Funktion $f$ und den Leitkoeffizienten an.';
  if(!d){
    const n=R.int(3,6),ex=R.shuffle([...Array(n).keys()]).slice(0,2+i%2),c=()=>nz(R,9),l=ex.map(e=>[c(),e]),a=nz(R,5);l.splice(R.int(1,l.length),0,[a,n]);
    return {q:kopf+' Der Leitkoeffizient ist die Zahl vor der höchsten Potenz von $x$.\n'+S('f(x)='+reihe(l)),sol:gradSatz(n,a),e:{g:n,l:a}};
  }
  if(d===1){
    const p=R.int(1,3),a=nz(R,5),c=nz(R,6),q=i%3?p:p+R.sign()*R.int(1,p),k=[a*c,p*c,a,p-q];if(!q)return null;while(!k.at(-1))k.pop();
    return {q:kopf+'\n'+S('f(x)='+klam(0).replace('x','('+(p>1?p:'')+'x'+plus(a)+')')+'\\cdot (x^2'+plus(c)+')-'+(q>1?q:'')+'x^3'),
      sol:['Löse zuerst die Klammern auf.',S('f(x)='+reihe([[p,3],[a,2],[p*c,1],[a*c,0],[-q,3]])),gl('f',k),...(p===q?['Die Summanden mit $x^3$ ergeben zusammen $0$.']:[]),...gradSatz(k.length-1,k.at(-1))],e:{g:k.length-1,l:k.at(-1)}};
  }
  const a=nz(R,7),fall=i%3,b=fall?nz(R,9):-a*a,g=fall===2?nz(R,4):0,n=R.pick(NAMEN),k=[a*a+b,g],l=2*a+g;
  if(!l||fall&&!k[0])return null;
  return {q:`${n} behauptet: „Die Funktion $f$ hat den Grad $0$.“ Beurteile die Behauptung.\n`+S('f(x)=(x'+plus(-a)+')^2-x^2'+(l<0?'-':'+')+(Math.abs(l)===1?'':Math.abs(l))+'x'+plus(b)),
    sol:['Löse zuerst die Klammer auf.',S('f(x)='+reihe([[1,2],[-2*a,1],[a*a,0],[-1,2],[l,1],[b,0]])),S('f(x)='+term(k)),
      ...(fall===0?['Es bleibt nur $0$ übrig. $f$ ist die Nullfunktion. Sie hat keinen Grad, denn vor keiner Potenz steht eine Zahl ungleich $0$.']:fall===1?[`Es bleibt nur die Zahl ${S(k[0])} übrig. Sie ist nicht $0$ und bedeutet ${S(k[0]+'\\cdot x^0')}.`]:['Die höchste Potenz ist $x$. Der Grad ist also $1$.']),
      behauptet(fall===1)],e:{ok:fall===1,g:['kein Grad','0','1'][fall]}};
}
/* ---- A02 · Verhalten im Unendlichen ---- */
const UE=v=>v>0?'\\infty':'-\\infty', geht=(s,v)=>`Für ${S('x\\to'+UE(s))} gilt ${S('f(x)\\to'+UE(v))}.`;
const leit=(c,n)=>reihe([[c,n]]);
const aussen=(c,n)=>[n%2?`Der Exponent ${S(n)} ist ungerade. ${S(leit(1,n))} hat also dasselbe Vorzeichen wie $x$.`:`Der Exponent ${S(n)} ist gerade. ${S(leit(1,n))} ist also für positive und für negative $x$ positiv.`,
  c>0?'Die Zahl davor ist positiv. Das Vorzeichen bleibt.':'Davor steht ein Minus. Es dreht das Vorzeichen um.',geht(1,c),geht(-1,n%2?-c:c)];
function a02(R,d,i){
  const kopf='Untersuche das Verhalten von $f$ für $x\\to\\infty$ und für $x\\to-\\infty$. Gib jeweils an, ob $f(x)$ gegen $\\infty$ oder gegen $-\\infty$ geht.\n';
  if(!d){
    const n=2+i%4,c=(i%8<4?1:-1)*R.int(1,4),k=Array(n+1).fill(0);k[n]=c;k[0]=R.int(-9,9);k[R.int(1,n-1)]=nz(R,6);
    return {q:kopf+gl('f',k),sol:[`Weit außen entscheidet nur der Summand mit der höchsten Potenz. Das ist ${S(leit(c,n))}.`,...aussen(c,n)],e:[c,n%2?-c:c],graph:null};
  }
  if(d===1){
    const m=1+i%3,a=nz(R,4),c=R.int(1,9),um=R.f()<.5,v=R.pick([1,1,2,3]);   // um: Minus vor x in der ersten Klammer, sonst in der zweiten
    const A=(um?'('+a+'-x)':'(x'+plus(-a)+')')+(m>1?'^'+m:''),B=um?'(x^2'+plus(c)+')':'('+c+'-x^2)',L=v*(um?(-1)**m:-1),n=m+2;
    return {q:kopf+S('f(x)='+vorn(v)+A+'\\cdot '+B),sol:['Weit außen entscheidet in jeder Klammer nur der Summand mit der höchsten Potenz.',S(vorn(v)+(um?'(-x)':'x')+(m>1?'^'+m:'')+'\\cdot '+(um?'x^2':'(-x^2)')+'='+leit(L,n)),...aussen(L,n)],e:[L,n%2?-L:L]};
  }
  const n=2+i%3,N=R.pick([15,20,25,30,40,50,60,80,100]),s=R.sign(),li=R.f()<.4,name=R.pick(NAMEN);   // f = s(N·xⁿ − xⁿ⁺¹), im Ausschnitt überwiegt N·xⁿ
  const L=-s,seite=li?-1:1,sicht=li&&n%2?-s:s,wahr=li&&(n+1)%2?-L:L,ja=sicht===wahr,k=Array(n+2).fill(0);k[n]=s*N;k[n+1]=-s;
  return {q:`${name} betrachtet den Graphen von $f$ am Computer für $x\\in[-10;10]$ und behauptet: „${geht(seite,sicht).slice(0,-1)}.“ Beurteile die Behauptung, ohne den Graphen zu zeichnen.\n`+gl('f',k),
    sol:['Der Ausschnitt zeigt nicht, was weit außen passiert. Klammere die höchste gemeinsame Potenz aus.',S('f(x)='+leit(1,n)+'\\cdot ('+term([s*N,-s])+')'),li?'Für negative $x$ haben beide Summanden in der Klammer dasselbe Vorzeichen. Links zeigt der Ausschnitt den Verlauf also schon richtig.':`Erst für ${S('x>'+N)} hat die Klammer dasselbe Vorzeichen wie ${S(leit(-s,1))}. Im Ausschnitt ist das noch nicht zu sehen.`,
      `Weit außen entscheidet nur der Summand mit der höchsten Potenz. Das ist ${S(leit(L,n+1))}.`,...aussen(L,n+1),behauptet(ja)],e:{ok:ja,s:seite,v:wahr}};
}
/* ---- A03 · Symmetrie ---- */
const mitMinus=k=>hoch(k).map(([c,e],j)=>(c<0?'-':j?'+':'')+(e?(Math.abs(c)===1?'':betrag(c)+'\\cdot ')+'(-x)'+(e>1?'^'+e:''):betrag(c))).join('');
const SYM=['symmetrisch zur y-Achse','symmetrisch zum Ursprung','weder symmetrisch zur y-Achse noch zum Ursprung'];
const symArt=k=>k.every((c,e)=>!c||e%2===0)?0:k.every((c,e)=>!c||e%2)?1:2;
const symTeil=k=>{const a=symArt(k),m=k.map((c,e)=>e%2?-c||0:c);return [S('f(-x)='+mitMinus(k)),S('='+term(m)),...(a?[S('-f(x)='+term(k.map(c=>-c||0)))]:[]),
  ['Es gilt $f(-x)=f(x)$.','Es gilt $f(-x)=-f(x)$.','$f(-x)$ ist weder $f(x)$ noch $-f(x)$.'][a],`Der Graph ist ${SYM[a]}.`]};
function a03(R,d,i){
  const kopf='Untersuche, ob der Graph von $f$ symmetrisch zur y-Achse oder zum Ursprung ist.', art=i%3;
  const zufall=art=>{const k=[0,0,0,0,0],E=art===0?[4,2,0]:art===1?[3,1]:R.pick([[4,1],[3,2],[3,0],[4,3],[3,1,0]]);E.forEach(e=>k[e]=nz(R,e?4:9));while(!k.at(-1))k.pop();return k};
  if(!d){const k=zufall(art);return {q:kopf+'\n'+gl('f',k),sol:symTeil(k),e:art}}
  if(d===1){
    const v=R.pick([1,1,-1,2,-2]),a=R.int(1,6),b=art===2?R.int(1,6):a;if(art===2&&a===b)return null;
    const L=[[0,art?1:2],[a,1],[-b,1]],k=prodK(v,L),p=art?'x':'x^{2}';
    return {q:kopf+'\n'+S('f(x)='+prodT(v,L)),sol:['Löse zuerst die Klammern auf.',S('f(x)='+vorn(v)+p+'\\cdot ('+term([-a*b,b-a,1])+')'),gl('f',k),...symTeil(k)],e:art};
  }
  const k=zufall(i%2),u=R.int(1,4),v=art===2?u:u+R.sign()*R.int(1,3);if(v<1||v>6)return null;
  const D=S('['+-u+';'+v+']'),g=Math.max(u,v)*(v>u?1:-1);
  return {q:kopf+' Beachte dabei den Definitionsbereich.\n'+gl('f',k)+' für '+S('x\\in['+-u+';'+v+']'),
    sol:['Zu jedem $x$ im Definitionsbereich muss auch $-x$ dazugehören.',...(u===v?[`Bei ${D} ist das so, denn beide Ränder sind gleich weit von $0$ entfernt.`,...symTeil(k)]:
      [`${S(g)} gehört zu ${D}, ${S(-g)} aber nicht.`,`Zum Punkt mit ${S('x='+g)} fehlt also der gespiegelte Punkt.`,`Der Graph ist ${SYM[2]}. Ohne den Definitionsbereich wäre er ${SYM[i%2]}.`])],e:u===v?i%2:2};
}
/* ---- A05 · Schnittpunkte mit den Achsen ---- */
const achsX=xs=>xs.map((x,j)=>pkt(xs.length>1?'N_'+(j+1):'N',x,0));
const XACHSE=xs=>xs.length?`Schnittpunkt${xs.length>1?'e':''} mit der x-Achse: ${und(achsX(xs))}`:'Es gibt keinen Schnittpunkt mit der x-Achse.';
const achsen=(k,xs,y,mehr={})=>({gr:[{f:poly(k)}],xs:[Math.min(0,...xs)-.6,Math.max(0,...xs)+.6],p:[...xs.map(x=>[x,0]),...(y===null||xs.includes(0)?[]:[[0,y]])],text:'Der Graph mit den Schnittpunkten.',...mehr});
const poly=k=>x=>an(k,x);
function a05(R,d,i){
  const kopf='Berechne die Schnittpunkte des Graphen von $f$ mit der x-Achse und mit der y-Achse.\n',Y='Für den Schnittpunkt mit der y-Achse setzt du $x=0$ ein.';
  if(d<2){
    const h=nz(R,3),r=R.int(1,4),w=R.int(1,5),[p,q]=i%2?[h-r,h+r]:[-w,w],a=R.pick([1,1,-1,2,-2]),k=prodK(a,[...(d?[[0,1]]:[]),[p,1],[q,1]]),g=loese(k);
    if(!p||!q||k.some(c=>Math.abs(c)>70)||d&&Math.max(-p,q)>5)return null;
    return {q:kopf+gl('f',k),sol:[Y,S('f(0)='+k[0]),`Schnittpunkt mit der y-Achse: ${pkt('S_y',0,k[0])}`,bed('f'),...g.z,...(d?['Der Ursprung liegt auf beiden Achsen. Deshalb kommt er zweimal vor.']:[]),XACHSE(g.x)],e:{y:k[0],x:g.x},graph:achsen(k,g.x,k[0],{eng:2})};
  }
  const p=nz(R,3),q=nz(R,4),a=R.pick([1,1,-1,2]),L=[[p,2],[q,1]],k=prodK(a,L),ohne=i%2,offen=i%6===1;       // ohne: 0 gehört nicht zum Definitionsbereich
  const u=ohne?offen?0:R.int(1,2):-R.int(1,3),v=ohne?R.int(3,5):R.int(1,3),drin=x=>x>=u&&x<=v&&!(offen&&x===0),xs=[...new Set([p,q])].filter(drin).sort((x,y)=>x-y),aus=[p,q].filter(x=>!drin(x));
  if(p===q||!aus.length||aus.length>1&&i%4)return null;
  const D=iv(u,v,offen?'(':'['),y0=ohne?null:k[0],liegt=l=>`${und(l.map(x=>S(x)))} ${l.length>1?'gehören':'gehört'}`;
  return {q:kopf.replace('\n',' Beachte den Definitionsbereich.\n')+S('f(x)='+prodT(a,L))+' für '+S('x\\in '+D),
    sol:[Y,...(ohne?['$0$ gehört nicht zum Definitionsbereich. Es gibt also keinen Schnittpunkt mit der y-Achse.']:[...kette('f(0)',vorn(a)+'(0'+plus(-p)+')^2\\cdot (0'+plus(-q)+')',k[0]),`Schnittpunkt mit der y-Achse: ${pkt('S_y',0,k[0])}`]),
      ...nullProd(a,L),...(xs.length?[`${liegt(xs)} zum Definitionsbereich, ${und(aus.map(x=>S(x)))} nicht.`]:[`${liegt(aus)} nicht zum Definitionsbereich.`]),XACHSE(xs)],e:{y:y0,x:xs},
    graph:{gr:[{f:poly(k),from:u,to:v}],xs:[u,v],p:[...xs.map(x=>[x,0]),...(ohne?[]:[[0,k[0]]])],text:'Der Graph im angegebenen Definitionsbereich.'}};
}
/* ---- B01 · Nullstellen berechnen ---- */
const nstSatz=xs=>xs.length>1?`Die Nullstellen sind ${und(xs.map(x=>S(x)))}.`:`Die einzige Nullstelle ist ${S(xs[0])}.`;
const nstBild=(k,xs)=>({gr:[{f:poly(k)}],xs:[Math.min(...xs)-.5,Math.max(...xs)+.5],p:xs.map(x=>[x,0]),eng:2,text:'Der Graph mit den Nullstellen.'});
function b01(R,d,i){
  if(!d){
    const a=R.pick([1,1,-1,2,-2,3]),w=R.int(1,6),p=nz(R,6),k=(i%3?[0,-w*w,0,1]:[0,0,-p,1]).map(v=>v*a||0),g=loese(k);
    return {q:'Berechne alle Nullstellen von $f$.\n'+gl('f',k),sol:[bed('f'),...g.z,nstSatz(g.x)],e:g.x,graph:nstBild(k,g.x)};
  }
  if(d===1){
    const [u,v]=R.pick(i%3?[[1,9],[1,25],[4,16],[9,25],[4,36],[16,36],[1,49]]:[[-1,9],[-3,1],[-1,1],[-2,4],[-7,9],[-4,4],[-9,1],[-12,4],[-6,16],[-5,25],[-9,9]]),a=R.pick([1,1,-1,2,-2]),k=[u*v,0,-u-v,0,1].map(z=>z*a||0),xs=[];let nr=1;
    const r=u+v?pq(-u-v,u*v).z.map(s=>s.replace(/x_/g,'u_')):[S('0=u^2'+plus(u*v)+STR+plus(-u*v)),S(-u*v+'=u^2'+WURZEL),S('u_1='+u),S('u_2='+v)];
    const back=[u,v].flatMap((z,j)=>{const w=Math.sqrt(z);if(z<0)return [`$x^2=${z}$ hat keine Lösung, denn $x^2$ ist nie negativ.`];xs.push(-w,w);return [S(z+'=x^2'+WURZEL),S('x_'+nr+++'='+-w),S('x_'+nr+++'='+w)]});
    xs.sort((x,y)=>x-y);
    return {q:'Berechne alle Nullstellen von $f$. Ersetze dazu $x^2$ durch $u$.\n'+gl('f',k),
      sol:[bed('f'),S('0='+term(k)+(a===1?'':durch(a))),...(a===1?[]:[S('0='+term(k.map(z=>z/a||0)))]),'Ersetze $x^2$ durch $u$. Dann ist $x^4=u^2$.',...(u+v?[S('0='+term([u*v,-u-v,1]).replace(/x/g,'u'))]:[]),...r,'Setze für $u$ wieder $x^2$ ein.',...back,nstSatz(xs)],e:xs,graph:nstBild(k,xs)};
  }
  const p=nz(R,4),drei=i%3===0,w=R.int(1,4),c=drei?-w*w:R.int(1,6),a=1,k=[-p*c,c,-p,1],xs=[...new Set([p,...(drei?[-w,w]:[])])].sort((x,y)=>x-y);
  if(drei&&Math.abs(p)===w)return null;
  return {q:`Zeige, dass ${S(p)} eine Nullstelle von $f$ ist. Untersuche dann, ob es weitere Nullstellen gibt.\n`+gl('f',k),
    sol:[...wert('f',k,p),`${S(p)} ist also eine Nullstelle. Klammere jetzt aus den ersten beiden und aus den letzten beiden Summanden getrennt aus.`,S('f(x)=x^2\\cdot '+klam(p)+(c<0?'-':'+')+(Math.abs(c)===1?'':Math.abs(c)+'\\cdot ')+klam(p)),`${S(klam(p))} steht in beiden Teilen. Klammere es aus.`,S('f(x)='+klam(p)+'\\cdot (x^2'+plus(c)+')'),bed('f'),S('0='+klam(p)+'\\cdot (x^2'+plus(c)+')'),NULLP,S('0=x'+plus(-p)+STR+plus(p)),S('x_1='+p),
      S('0=x^2'+plus(c)+STR+plus(-c)),...(drei?[S(w*w+'=x^2'+WURZEL),S('x_2='+-w),S('x_3='+w)]:[S(-c+'=x^2'),'Das hat keine Lösung, denn $x^2$ ist nie negativ.']),nstSatz(xs)],e:xs,graph:nstBild(k,xs)};
}
/* ---- B02 · Berühren oder schneiden ---- */
const FACH=['','einfache','doppelte','dreifache','vierfache','fünffache'];
const fachSatz=(r,n)=>`${S(r)} ist eine ${FACH[n]} Nullstelle. ${n%2?'$f(x)$ wechselt dort das Vorzeichen. Der Graph schneidet die x-Achse'+(n>1?', und die Tangente ist waagerecht.':'.'):'$f(x)$ wechselt dort das Vorzeichen nicht. Der Graph berührt die x-Achse nur.'}`;
const wieOft=(r,n)=>`Der Faktor ${S(klam(r))} kommt ${n===1?'einmal':n===2?'zweimal':n===3?'dreimal':n===4?'viermal':'fünfmal'} vor.`;
function b02(R,d,i){
  const bild=(a,L)=>({...nstBild(prodK(a,L),L.map(l=>l[0]).sort((x,y)=>x-y)),text:'Achte darauf, wie der Graph an der Nullstelle verläuft.'});
  if(!d){
    const n=2+i%3,a=nz(R,3),r=nz(R,6);
    return {q:'Berechne die Nullstelle von $f$. Entscheide, ob der Graph die x-Achse dort schneidet oder nur berührt.\n'+S('f(x)='+prodT(a,[[r,n]])),
      sol:['Das Produkt ist nur $0$, wenn die Klammer $0$ ist.',S('0=x'+plus(-r)+STR+plus(r)),S('x='+r),wieOft(r,n),fachSatz(r,n)],e:[[r,n]],graph:bild(a,[[r,n]])};
  }
  if(d===1){
    const [m,n]=[[2,1],[3,1],[1,2],[3,2],[1,3],[2,3]][i%6],p=R.int(-4,3),q=R.int(p+1,4),a=R.pick([1,1,-1,2,-2]),L=[[p,m],[q,n]];
    return {q:'Berechne die Nullstellen von $f$. Entscheide bei jeder, ob der Graph die x-Achse dort schneidet oder nur berührt.\n'+S('f(x)='+prodT(a,L)),sol:[...nullProd(a,L),...L.flatMap(([r,n])=>[wieOft(r,n)+' '+fachSatz(r,n)])],e:L,graph:bild(a,L)};
  }
  const p=nz(R,5),m=1+i%2,n=R.int(1,2),v=R.pick([1,1,-1,2,-2,3]),L=[[p,m+n],[-p,m]],[r,z]=R.pick(L),sagt=R.f()<.5,ja=sagt===(z%2===0),name=R.pick(NAMEN),Q='(x^2-'+p*p+')'+(m>1?'^2':'');
  return {q:`${name} behauptet: „An der Stelle ${S('x='+r)} ${sagt?'berührt der Graph von $f$ die x-Achse nur':'schneidet der Graph von $f$ die x-Achse'}.“ Beurteile die Behauptung.\n`+S('f(x)='+vorn(v)+Q+'\\cdot '+klam(p,n)),
    sol:['In der ersten Klammer steckt die dritte binomische Formel.',S('x^2-'+p*p+'='+klam(p)+'\\cdot '+klam(-p)),...(m>1?[S('f(x)='+vorn(v)+klam(p,2)+'\\cdot '+klam(-p,2)+'\\cdot '+klam(p,n))]:[S('f(x)='+vorn(v)+klam(p)+'\\cdot '+klam(-p)+'\\cdot '+klam(p,n))]),'Fasse gleiche Faktoren zusammen.',S('f(x)='+prodT(v,L)),wieOft(r,z)+' '+fachSatz(r,z),behauptet(ja)],e:{ok:ja,r,n:z},graph:bild(v,L)};
}
/* ---- B03 · Ungleichungen ---- */
/* Wo ist s·g(x) ≥ 0? xs = Nullstellen, [u;v] = Definitionsbereich. Liefert Intervalle, einzelne Stellen und Probestellen */
function wo(g,xs,s,u=-Infinity,v=Infinity){
  const P=[u,...xs.filter(x=>x>u&&x<v),v],pr=P.slice(1).map((b,j)=>{const a=P[j];return a===-Infinity?b-1:b===Infinity?a+1:mitte(a,b)}),seg=[];
  pr.forEach((x,j)=>{if(an(g,x)*s<0)return;if(seg.length&&seg.at(-1)[1]===P[j])seg.at(-1)[1]=P[j+1];else seg.push([P[j],P[j+1]])});
  return {pr,seg,ein:xs.filter(x=>x>=u&&x<=v&&!seg.some(([a,b])=>x>=a&&x<=b))};
}
const woSatz=({seg,ein})=>'Die Ungleichung gilt '+und([...seg.map(([a,b])=>'für '+inIv(a,b)),...ein.map(x=>`an der Stelle ${S('x='+x)}`)])+'.';
const woBild=(k,L,xs,h=0,D)=>({gr:[{f:poly(k),...(D?{from:D[0],to:D[1]}:{})}],xs:D||[Math.min(...xs)-1,Math.max(...xs)+1],p:xs.map(x=>[x,h]),...(D?{}:{eng:2}),lin:[...(h?[{y:h,dash:true}]:[]),...L.seg.map(([a,b])=>({x1:Math.max(a,D?D[0]:Math.min(...xs)-1),y1:h,x2:Math.min(b,D?D[1]:Math.max(...xs)+1),y2:h,w:9,col:'#1d7a3a'}))],text:'Grün markiert sind die x-Werte, für die die Ungleichung gilt.'});
function b03(R,d,i){
  const s=i%2?1:-1,rel=s>0?'\\geq ':'\\leq ',seite=s>0?'positiv':'negativ',KLA='Auch $f(x)=0$ ist erlaubt. Deshalb gehören die Nullstellen dazu.';
  if(d<2){
    const p=R.int(-5,4),q=R.int(p+1,5),h=nz(R,2),r=R.int(1,4),w=R.int(1,5),a=R.pick([1,1,-1,2,-2]);
    if(!d){
      const [x,y]=i%4<2?[-w,w]:[h-r,h+r],k=prodK(a,[[x,1],[y,1]]),g=loese(k),L=wo(k,g.x,s);
      return {q:`Für welche $x$ gilt ${S('f(x)'+rel+'0')}? Gib die Lösung in Intervallen an.\n`+gl('f',k),sol:['Das Vorzeichen kann nur an einer Nullstelle wechseln.',bed('f'),...g.z,...L.pr.flatMap(z=>zeichen('f',k,z)),`Gesucht ist, wo $f(x)$ ${seite} ist. `+KLA,woSatz(L)],e:L,graph:woBild(k,L,g.x)};
    }
    const L0=R.f()<.5?[[p,2],[q,1]]:[[p,1],[q,2]],k=prodK(a,L0),L=wo(k,[p,q],s),dop=L0.find(l=>l[1]===2)[0];
    const ein=x=>{const z=vorn(a)+L0.map(([r,n])=>kl(x-r)+(n>1?'^2':'')).join('\\cdot ');return S('f('+komma(x)+')='+z+'='+komma(an(k,x))+gg0(an(k,x)))};
    return {q:`Für welche $x$ gilt ${S('f(x)'+rel+'0')}? Gib die Lösung in Intervallen an.\n`+S('f(x)='+prodT(a,L0)),sol:['Das Vorzeichen kann nur an einer Nullstelle wechseln.',...nullProd(a,L0),...L.pr.map(ein),`Bei ${S(dop)} wechselt das Vorzeichen nicht. `+(L.ein.length?`Dort ist aber ${S('f('+dop+')=0')}, also gehört diese Stelle einzeln dazu.`:L.seg.some(([a,b])=>dop>a&&dop<b)?'Das Intervall läuft dort einfach weiter.':''),`Gesucht ist, wo $f(x)$ ${seite} ist. `+KLA,woSatz(L)].map(z=>z.trim()),e:L,graph:woBild(k,L,[p,q])};
  }
  const a=R.pick([1,1,-1]),w=R.int(1,3),p=nz(R,2)*2,G=(i%4<2?[0,-w*w,0,1]:[0,0,-p,1]).map(z=>z*a||0),c=nz(R,8),k=G.slice();k[0]=c;
  const g=loese(G),u=R.int(-5,-2),v=R.int(2,5),L=wo(G,g.x,s,u,v),alle=g.x.filter(x=>x>=u&&x<=v);if(!L.seg.length||g.x.some(x=>x===u||x===v)||Math.abs(p)>4||Math.max(Math.abs(an(G,u)),Math.abs(an(G,v)))>110)return null;
  return {q:`Für welche ${S('x\\in['+u+';'+v+']')} gilt ${S('f(x)'+rel+c)}? Gib die Lösung in Intervallen an.\n`+gl('f',k),
    sol:['Forme zuerst so um, dass auf einer Seite $0$ steht.',S(term(k)+rel+c+STR+plus(-c)),S(term(G)+rel+'0'),'Die linke Seite nennen wir $g(x)$. Berechne ihre Nullstellen.',bed('g'),...g.z,...(alle.length<g.x.length?[`Im Intervall ${alle.length>1?'liegen':'liegt'} nur ${und(alle.map(x=>S(x)))}.`]:[]),...L.pr.flatMap(z=>zeichen('g',G,z)),
      `Gesucht ist, wo $g(x)$ ${seite} oder $0$ ist. Die Lösung endet spätestens an den Rändern ${S(u)} und ${S(v)}.`,woSatz(L)],e:L,graph:woBild(k,L,alle,c,[u,v])};
}
/* ==== Graphen von f, f′ und f″ ==== */
const waag=(art,n,x)=>`Am ${art} ist die Tangente waagerecht. Also gilt ${S(n+'('+x+')=0')}.`;
/* ---- E01 · f′ skizzieren ---- */
function e01(R,d,i){
  const auf="Bestimme $f'(x)$ und skizziere den Graphen von $f'$ in ein Koordinatensystem.",stg=(x,m)=>`An der Stelle ${S('x='+x)} hat er die Steigung ${S(m)}.`;
  const bild=(l,p,xs)=>({gr:[{f:poly(l)}],xs,p,ny:'f′(x)',eng:1,text:"Das ist der Graph von $f'$."});
  if(!d){
    const s=nz(R,3),c=R.pick([1,-1,2,-2,3,-3]),x0=i%2?0:s+R.sign()*R.int(1,2),e=R.int(-6,6),m=c*(x0-s),l=[-c*s,c];if(!m||i%2===0&&!x0)return null;
    return {q:`Der Graph von $f$ ist eine Parabel mit dem ${art(c)} ${pkt(c<0?'H':'T',s,e)}. ${stg(x0,m)} ${auf}`,
      sol:[waag(art(c),"f'",s),`Die Steigung ${S(m)} bedeutet: ${S("f'("+x0+')='+m)}.`,"$f$ ist eine Funktion 2. Grades. $f'$ ist also linear und ihr Graph eine Gerade.",S('m=\\frac{y_2-y_1}{x_2-x_1}'),S('=\\frac{'+m+'-0}{'+x0+'-'+kl(s)+'}'),S('='+c),...gerade(s,0,c).map(z=>z.replace('t(x)',"f'(x)")),
        `Der Graph von $f'$ geht durch ${S('('+s+'|0)')} und ${S('('+x0+'|'+m+')')}. Der y-Wert ${S(e)} des ${art(c)}s spielt dafür keine Rolle.`],e:l,graph:bild(l,[[s,0],[x0,m]],[s-2,s+2,x0])};
  }
  if(d===1){
    const [p,q]=zweiStellen(R,i),a=R.pick([3,3,-3,6,-6]),k=kubisch(a,p,q,R.int(-5,5)),l=abl(k),x0=p<0&&q>0?0:R.pick([p-1,(p+q)/2,q+1]),m=an(l,x0),h=(p+q)/2,P=[p,q].map(x=>[x,an(k,x)]),fk=(x0-p)*(x0-q);
    if(!m||P.some(z=>z[1]%1||Math.abs(z[1])>30)||Math.abs(m)>30)return null;
    const [H,T]=a>0?P:[P[1],P[0]];
    return {q:`Die Funktion $f$ ist eine Funktion 3. Grades. Ihr Graph hat den Hochpunkt ${pkt('H',...H)} und den Tiefpunkt ${pkt('T',...T)}. ${stg(x0,m)} ${auf}`,
      sol:[`An beiden Extrempunkten ist die Tangente waagerecht. $f'$ hat also die Nullstellen ${S(p)} und ${S(q)}.`,"$f'$ ist eine Funktion 2. Grades. Ansatz:",S("f'(x)=a\\cdot "+klam(p)+'\\cdot '+klam(q)),`Setze ${S("f'("+x0+')='+m)} ein.`,S(m+'=a\\cdot '+kl(x0-p)+'\\cdot '+kl(x0-q)),...(fk===1?[]:[S(m+'='+(fk===-1?'-a':fk+'a')+durch(fk))]),S('a='+a),S("f'(x)="+prodT(a,[[p,1],[q,1]])),gl("f'",l),
        'Der Scheitelpunkt liegt in der Mitte der Nullstellen.',...wert("f'",l,h),`Der Graph von $f'$ ist eine Parabel mit dem Scheitelpunkt ${pkt('S',h,an(l,h))}.`],e:l,graph:bild(l,[[p,0],[q,0],[h,an(l,h)]],[p-.7,q+.7])};
  }
  const s=R.int(-2,2),r=R.sign(),a=R.pick([1,-1,2,-2,.5,-.5]),q=s+3*r,x0=s+r,x1=s+2*r,l=prodK(a,[[s,2],[q,1]]),m=an(l,x0),art_=art(a);
  if(Math.abs(q)>4)return null;
  return {q:`Die Funktion $f$ ist eine Funktion 4. Grades. Ihr Graph hat an der Stelle ${S('x='+s)} einen Sattelpunkt und an der Stelle ${S('x='+q)} einen ${art_}. ${stg(x0,zt(m))} ${auf}`,
    sol:["An beiden Stellen ist die Tangente waagerecht. Beide sind also Nullstellen von $f'$.",`Am Sattelpunkt wechselt $f'$ das Vorzeichen nicht. ${S(s)} ist deshalb eine doppelte Nullstelle, ${S(q)} eine einfache.`,"$f'$ ist eine Funktion 3. Grades. Ansatz:",S("f'(x)=a\\cdot "+klam(s,2)+'\\cdot '+klam(q)),`Setze ${S("f'("+x0+')='+zt(m))} ein.`,S(zt(m)+'=a\\cdot '+kl(r)+'^2\\cdot '+kl(-2*r)),S(zt(m)+'='+(-2*r)+'a'+durch(-2*r)),S('a='+zt(a)),S("f'(x)="+prodT(a,[[s,2],[q,1]])),
      'Berechne für die Skizze noch einen Punkt zwischen den Nullstellen.',S("f'("+x1+')='+vorn(a)+kl(2*r)+'^2\\cdot '+kl(-r)),S('='+zt(an(l,x1))),`Der Graph von $f'$ berührt die x-Achse bei ${S(s)} und schneidet sie bei ${S(q)}.`],e:l,graph:bild(l,[[s,0],[q,0],[x0,m],[x1,an(l,x1)]],[Math.min(s,q)-.7,Math.max(s,q)+.7])};
}
/* ---- E02 · Aus f′ auf f schließen ---- */
function e02(R,d,i){
  const y=R.int(-4,5),q=(l,x)=>`Von der Funktion $f$ kennst du die Ableitung $f'$ und den Punkt ${pkt('P',x,y)} auf dem Graphen. Skizziere den ungefähren Verlauf des Graphen von $f$ und begründe ihn mit $f'$.\n${l}`;
  const bild=(k,p,xs)=>({gr:[{f:poly(k)}],xs,p,eng:1,text:'So verläuft der Graph von $f$.'}),wechsel=(x,v)=>`$f'$ wechselt bei ${S(x)} ${von(v)}. Dort liegt ein ${art(-v)}.`;
  if(!d){
    const s=nz(R,4),m=R.sign()*R.pick([1,2,2,4]),l=[-m*s,m],k=[m*s*s/2+y,-m*s,m/2];
    return {q:q(gl("f'",l),s),sol:[...null0("f'",l),...[s-1,s+1].flatMap(x=>zeichen("f'",l,x)),wechsel(s,-m),`${pkt('P',s,y)} ist also der ${art(m)}.`,`$f'$ ist linear. Der Graph von $f$ ist also eine Parabel. Sie ist nach ${m>0?'oben':'unten'} geöffnet.`],graph:bild(k,[[s,y,m<0?'H':'T']],[s-2,s+2])};
  }
  if(d===1){
    const [p,r]=zweiStellen(R,i),a=R.sign()*R.pick([1,3,3])*(r-p>2?.5:1),h=(p+r)/2,k0=kubisch(a,p,r,0),k=[y-an(k0,h),...k0.slice(1)],l=abl(k).map(c=>c||0);
    if(Math.abs(an(k,p)-y)>12||l.some(c=>c*2%1))return null;
    return {q:q(gl("f'",l),h),sol:[...null0("f'",l),...proben([p,r]).flatMap(x=>zeichen("f'",l,x)),wechsel(p,a),wechsel(r,-a),`Der Graph von $f'$ ist eine Parabel. Ihr Scheitelpunkt liegt in der Mitte der Nullstellen, also bei ${S('x='+h)}.`,`Dort ist die Steigung von $f$ zwischen den Extremstellen am stärksten. ${pkt('P',h,y)} ist der Wendepunkt.`,'Ohne den Punkt $P$ könnte der ganze Graph höher oder tiefer liegen.'],
      graph:bild(k,[[p,an(k,p),a>0?'H':'T'],[r,an(k,r),a>0?'T':'H'],[h,y,'W']],[p-.8,r+.8])};
  }
  const s=nz(R,4),a=R.sign()*R.pick([1,3,2,.5]),k=hoch3(a/3,s,0,y),l=abl(k);
  return {q:q(S("f'(x)="+prodT(a,[[s,2]])),s),sol:[bed("f'"),S('0='+prodT(a,[[s,2]])),'Das Produkt ist nur $0$, wenn die Klammer $0$ ist.',S('0=x'+plus(-s)+STR+plus(s)),S('x='+s),...[s-1,s+1].map(x=>S("f'("+x+')='+vorn(a)+kl(x-s)+'^2='+komma(a)+gg0(a))),`$f'$ bleibt ${vz(a)}. Dort liegt kein Extrempunkt, der Graph ${tut(a)} vorher und nachher.`,`Die Tangente in ${pkt('P',s,y)} ist waagerecht. $P$ ist also ein Sattelpunkt.`,`Weiter weg von ${S(s)} wird der Graph immer steiler.`],graph:bild(k,[[s,y,'W']],[s-1.8,s+1.8])};
}
/* ---- E04 · Graph vollständig skizzieren ---- */
const wzl=n=>'\\sqrt{'+n+'}', rund=v=>komma(Math.round(v*100)/100);
const weitAussen=k=>{const n=k.length-1,c=k[n];return [geht(1,c),geht(-1,n%2?-c:c)]};
function e04(R,d,i){
  const bild=(k,p,xs)=>({gr:[{f:poly(k)}],xs,p,eng:1,text:'Der Graph mit allen berechneten Punkten.'}),YS=k=>[S('f(0)='+zt(k[0])),`Schnittpunkt mit der y-Achse: ${pkt('S_y',0,k[0])}`];
  if(!d){
    const h=i%2?nz(R,2):0,r=R.int(1,3),a=R.pick([1,1,-1,-1,2,-2,.5,-.5]),k=prodK(a,[[h-r,1],[h+r,1]]),g=loese(k),l=abl(k),e=an(k,h);if(Math.abs(e)>9||Math.abs(k[0])>9||k.some(c=>c*2%1))return null;
    return {q:'Berechne die Nullstellen, den Schnittpunkt mit der y-Achse und den Extrempunkt. Skizziere dann den Graphen von $f$.\n'+gl('f',k),
      sol:[bed('f'),...g.z,...YS(k),gl("f'",l),...null0("f'",l,1),HIN2,...eine("f''",abl(l),h,`. Bei ${S(h)} liegt ein ${art(a)}.`,gg0(a)),...wert('f',k,h),punktSatz([[h,e,a]]),'Trage alle Punkte ein und verbinde sie zu einer Parabel.'],graph:bild(k,[[h-r,0],[h+r,0],[h,e,a<0?'H':'T'],...(h&&k[0]?[[0,k[0]]]:[])],[h-r-.6,h+r+.6])};
  }
  if(d===1){
    const f=i%2,big=R.f()<.4,a=R.sign()*(f?big?R.pick([.25,.5]):R.pick([.5,1,2]):big?.25:R.pick([.5,1,2])),w=big?2:1,s=R.sign()*w,k=f?[0,0,-3*a*s,a]:[0,-3*a*w*w||0,0,a];
    const [l,m,n]=alleAbl(k),E=f?[0,2*s].sort((x,y)=>x-y):[-w,w],W=f?s:0,q3=3*w*w,z=f?loese(k):{z:[S('0='+term(k)+(a===1?'':durch(a))),...(a===1?[]:[S('0=x^3-'+q3+'x')]),S('0=x\\cdot (x^2-'+q3+')'),NULLP,S('x_1=0'),S('0=x^2-'+q3+STR+'+'+q3),S(q3+'=x^2'+WURZEL),S('x_2=-'+wzl(q3)+'\\approx -'+rund(Math.sqrt(q3))),S('x_3='+wzl(q3)+'\\approx '+rund(Math.sqrt(q3)))],x:[-Math.sqrt(q3),0,Math.sqrt(q3)]};
    return {q:'Untersuche das Verhalten für $x\\to\\pm\\infty$. Berechne Nullstellen, Extrempunkte und Wendepunkt. Skizziere dann den Graphen von $f$.\n'+gl('f',k),
      sol:[...weitAussen(k),bed('f'),...z.z,...(f?['$0$ ist eine doppelte Nullstelle. Der Graph berührt dort die x-Achse nur.']:[]),gl("f'",l),...null0("f'",l,1),HIN2,gl("f''",m),...E.flatMap(x=>eine("f''",m,x,`. Bei ${S(x)} liegt ein ${art(an(m,x))}.`,gg0(an(m,x)))),...E.flatMap(x=>wert('f',k,x)),punktSatz(E.map(x=>[x,an(k,x),an(m,x)])),
        ...null0(F2,m,1),HIN3,...ohneArt(n,W),...wert('f',k,W),`Wendepunkt: ${pkt('W',W,an(k,W))}`],graph:bild(k,[...z.x.filter(x=>!E.includes(x)&&x!==W).map(x=>[x,0]),...E.map(x=>[x,an(k,x),an(m,x)<0?'H':'T']),[W,an(k,W),'W']],[Math.min(...z.x,...E)-.4,Math.max(...z.x,...E)+.4])};
  }
  const f=i%3,p=R.pick([1,1,2]),a=R.sign()*(f===2?R.pick([.25,.5,.125]):p===2?R.pick([.125,.25,.5]):R.pick([.5,1,2,3])),s=R.sign();   // (x²−p²)², x⁴−2p²x² oder x⁴−4sx³
  const k=(f===0?[p**4,0,-2*p*p,0,1]:f===1?[0,0,-2*p*p,0,1]:[0,0,0,-4*s,1]).map(c=>c*a||0),[l,m]=alleAbl(k),q2=2*p*p,g=loese(l),E=g.x.filter(x=>an(m,x)),flach=g.x.filter(x=>!an(m,x)),A=vorn(a);
  const N=f===0?[bed('f'),S('0='+A+'(x^2-'+p*p+')^2'),'Das Produkt ist nur $0$, wenn die Klammer $0$ ist.',S('0=x^2-'+p*p+STR+'+'+p*p),S(p*p+'=x^2'+WURZEL),S('x_1='+-p),S('x_2='+p),'Die Klammer kommt zweimal vor. Beide Nullstellen sind doppelt, der Graph berührt dort die x-Achse nur.']:
    f===1?[bed('f'),S('0='+term(k)+(a===1?'':durch(a))),...(a===1?[]:[S('0=x^4-'+q2+'x^2')]),S('0=x^2\\cdot (x^2-'+q2+')'),NULLP,S('x_1=0'),S('0=x^2-'+q2+STR+'+'+q2),S(q2+'=x^2'+WURZEL),S('x_2=-'+wzl(q2)+'\\approx -'+rund(Math.sqrt(q2))),S('x_3='+wzl(q2)+'\\approx '+rund(Math.sqrt(q2)))]:null0('f',k);
  const xs=f===0?[-p,p]:f===1?[-Math.sqrt(q2),0,Math.sqrt(q2)]:[0,4*s];
  return {q:'Untersuche die Symmetrie und das Verhalten für $x\\to\\pm\\infty$. Berechne Nullstellen und Extrempunkte. Skizziere dann den Graphen von $f$.\n'+(f?gl('f',k):S('f(x)='+A+'(x^2-'+p*p+')^2')),
    sol:[...(f?[]:['Löse zuerst die Klammer auf.',gl('f',k)]),f===2?`In $f(x)$ kommen gerade und ungerade Exponenten vor. Der Graph ist ${SYM[2]}.`:'In $f(x)$ kommen nur gerade Exponenten vor. Der Graph ist symmetrisch zur y-Achse.',...weitAussen(k),...N,gl("f'",l),...null0("f'",l,1),HIN2,gl("f''",m),...E.flatMap(x=>eine("f''",m,x,`. Bei ${S(x)} liegt ein ${art(an(m,x))}.`,gg0(an(m,x)))),
      ...flach.flatMap(x=>{const pr=proben(g.x),j=g.x.indexOf(x);return [...eine("f''",m,x,` entscheidet nichts. Prüfe deshalb, ob $f'$ bei ${S(x)} das Vorzeichen wechselt.`),...[pr[j],pr[j+1]].flatMap(u=>zeichen("f'",l,u)),`$f'$ bleibt ${vz(an(l,pr[j]))}. Bei ${S(x)} liegt ein Sattelpunkt.`]}),...E.flatMap(x=>wert('f',k,x)),punktSatz(E.map(x=>[x,an(k,x),an(m,x)]))],
    graph:bild(k,[...xs.filter(x=>!E.includes(x)).map(x=>[x,0]),...E.map(x=>[x,an(k,x),an(m,x)<0?'H':'T'])],[Math.min(...xs,...E)-.35,Math.max(...xs,...E)+.35])};
}
/* ==== Extremwertaufgaben. Alle Sachtexte sind eigene ==== */
const EINH={m:['Meter','m','Quadratmeter','Kubikmeter'],cm:['Zentimeter','cm','Quadratzentimeter','Kubikzentimeter'],dm:['Dezimeter','dm','Quadratdezimeter','Kubikdezimeter']};
const RAHMEN=[ // Rechteck aus einem Stück Material, l = ganze Länge
  {t:l=>`Eine Klasse legt mit einer ${l} m langen Schnur ein rechteckiges Feld für ein Bodenspiel aus.`,l:[12,14,16,18,20,22,24,26,28,30],e:'m',s:'Die Schnur liegt einmal um das ganze Feld.'},
  {t:l=>`Aus einem ${l} cm langen Draht wird ein rechteckiger Rahmen für ein Mobile gebogen.`,l:[24,28,30,32,36,40,44,48,50,60],e:'cm',s:'Der ganze Draht wird für die vier Seiten gebraucht.'},
  {t:l=>`Ein Fotokarton soll einen rechteckigen Rand aus Zierband bekommen. Das Band ist ${l} cm lang und wird ganz verbraucht.`,l:[44,46,52,54,56,62,64,68,72,80],e:'cm',s:'Das Band liegt einmal um den ganzen Karton.'}];
const WAND=[ // eine Seite fehlt
  {t:l=>`An einer Hauswand entsteht eine rechteckige Fläche für Kaninchen. Für die drei übrigen Seiten gibt es ${l} m Gitter.`,l:[8,10,12,14,16,18,20,22],e:'m',s:'Das Gitter steht an drei Seiten. An der Wand braucht man keines.'},
  {t:l=>`Vor einer Bühne wird ein rechteckiger Bereich abgesperrt. Die Bühne begrenzt eine Seite, für die anderen drei gibt es ${l} m Absperrband.`,l:[18,20,24,26,28,30,32,36,40],e:'m',s:'Das Band liegt an drei Seiten. An der Bühne braucht man keines.'},
  {t:l=>`Ein rechteckiges Poster hängt direkt unter der Zimmerdecke. Die drei freien Seiten werden mit einem ${l} dm langen Lichtband beklebt.`,l:[22,24,26,28,30,34,36,38,40,42],e:'dm',s:'Das Lichtband klebt an drei Seiten. Oben an der Decke fehlt es.'}];
const KARTON=[
  {t:(a,b)=>`Aus einem Stück Pappe mit ${a} cm und ${b} cm Seitenlänge entsteht eine offene Schachtel für Stifte.`,q:a=>`Aus einem quadratischen Stück Pappe mit ${a} cm Seitenlänge entsteht eine offene Schachtel für Stifte.`},
  {t:(a,b)=>`Eine Bastelgruppe faltet offene Kästchen für Samen. Jedes entsteht aus einem Blatt mit ${a} cm und ${b} cm Seitenlänge.`,q:a=>`Eine Bastelgruppe faltet offene Kästchen für Samen. Jedes entsteht aus einem quadratischen Blatt mit ${a} cm Seitenlänge.`},
  {t:(a,b)=>`In einer Werkstatt wird aus einem Blech mit ${a} cm und ${b} cm Seitenlänge eine offene Wanne gebogen.`,q:a=>`In einer Werkstatt wird aus einem quadratischen Blech mit ${a} cm Seitenlänge eine offene Wanne gebogen.`}];
const ECKEN='An jeder Ecke wird ein Quadrat mit der Seitenlänge $x$ (in cm) herausgeschnitten. Dann werden die Ränder hochgeklappt.';
const zielBild=(n,k,T,s,nx,ny)=>({gr:[{f:poly(k),from:0,to:T}],xs:[0,T],p:s===null?[]:[[s,an(k,s)]],nx,ny,text:s===null?`Das ist der Graph von ${S(n)} im Definitionsbereich.`:`Das ist der Graph von ${S(n)}. Der markierte Punkt gehört zum größten Wert.`});
/* ---- F01 · Zielfunktion aufstellen ---- */
function f01(R,d,i){
  if(d<2){
    const c=(d?WAND:RAHMEN)[i%3],L=R.pick(c.l),[E]=EINH[c.e],y=d?L:L/2,n=d?2:1,k=[0,y,-n],T=L/2;
    return {q:`${c.t(L)} Zwei gegenüberliegende Seiten sind $x$ ${E} lang${d?'. Sie stoßen an '+['die Hauswand','die Bühne','die Decke'][i%3]:''}. Stelle eine Funktion $A$ auf, die den Flächeninhalt in ${EINH[c.e][2]}n angibt. Gib auch an, welche Werte $x$ annehmen kann.`,
      sol:[c.s+' Die andere Seite nennen wir $y$.',...(d?[S('2x+y='+L+STR+'-2x'),S('y='+L+'-2x')]:[S('2x+2y='+L+STR+'-2x'),S('2y='+L+'-2x'+STR+'{:}\\,2'),S('y='+y+'-x')]),'Flächeninhalt des Rechtecks: '+S('A=x\\cdot y'),S('A(x)=x\\cdot ('+y+'-'+(d?'2':'')+'x)'),gl('A',k),`Keine Seite kann negativ sein. Es muss ${S('x\\geq 0')} und ${S(y+'-'+(d?'2':'')+'x\\geq 0')} gelten.`,`Der Definitionsbereich ist ${S('x\\in[0;'+T+']')}.`],
      e:{k,T},graph:zielBild('A',k,T,null,'x in '+c.e,'A(x)')};
  }
  const c=KARTON[i%3],a=2*R.int(8,20),b=2*R.int(5,15),k=[0,a*b,-2*(a+b),4],T=b/2;if(a<=b)return null;
  return {q:`${c.t(a,b)} ${ECKEN} Stelle eine Funktion $V$ auf, die das Volumen in Kubikzentimetern angibt. Gib auch an, welche Werte $x$ annehmen kann.`,
    sol:['An jeder Seite fallen zwei Quadrate weg. Der Boden ist also '+S(a+'-2x')+' lang und '+S(b+'-2x')+' breit.','Die Höhe ist $x$, denn so breit ist der hochgeklappte Rand.','Volumen: Länge mal Breite mal Höhe',S('V(x)=('+a+'-2x)\\cdot ('+b+'-2x)\\cdot x'),S('V(x)=('+a*b+'-'+2*(a+b)+'x+4x^2)\\cdot x'),gl('V',k),`Keine Länge kann negativ sein. Die kürzere Seite entscheidet: ${S(b+'-2x\\geq 0')}`,`Der Definitionsbereich ist ${S('x\\in[0;'+T+']')}.`],
    e:{k,T},graph:zielBild('V',k,T,null,'x in cm','V(x)')};
}
/* ---- F02 · Fläche oder Volumen möglichst groß ---- */
const RECHT=[{t:'Ein Schulgarten bekommt ein rechteckiges Kräuterbeet.',w:'des Beets',e:'m',h:[4,20]},{t:'Für ein Theaterstück wird eine rechteckige Stellwand gebaut.',w:'der Stellwand',e:'dm',h:[30,60]},{t:'Eine Tischlerin sägt eine rechteckige Platte für ein Tablett zu.',w:'der Platte',e:'cm',h:[50,90]},{t:'Auf einem Hof wird ein rechteckiges Feld für Straßenkreide markiert.',w:'des Feldes',e:'m',h:[6,24]}];
const TEILE=[{t:(l,n)=>`Ein Tierheim baut ein rechteckiges Gehege und teilt es mit ${n>3?'zwei Zwischenzäunen':'einem Zwischenzaun'} in ${n>3?'drei':'zwei'} Teile. Insgesamt gibt es ${l} m Zaun.`,s:'Der Zaun'},{t:(l,n)=>`Auf einem Flohmarkt wird eine rechteckige Fläche mit Seil abgegrenzt. ${n>3?'Zwei weitere Seile teilen':'Ein weiteres Seil teilt'} sie in ${n>3?'drei':'zwei'} Stände. Insgesamt sind ${l} m Seil da.`,s:'Das Seil'}];
const randNull=(n,T)=>`Am Rand ist ${S(n+'(0)=0')} und ${S(n+'('+zt(T)+')=0')}. Der größte Wert liegt also innen.`;
function f02(R,d,i){
  if(!d){
    const c=RECHT[i%4],h=2*R.int(c.h[0]/2,c.h[1]/2),s=h/2,k=[0,h,-1],l=abl(k),[E,,Q]=EINH[c.e];
    return {q:`${c.t} Eine Seite ist $x$ ${E} lang, die andere ${S(h+'-x')} ${E}, mit ${S('x\\in[0;'+h+']')}. Berechne, für welches $x$ der Flächeninhalt ${c.w} am größten ist. Gib auch den Flächeninhalt an.`,
      sol:['Flächeninhalt des Rechtecks: Länge mal Breite',S('A(x)=x\\cdot ('+h+'-x)'),gl('A',k),gl("A'",l),...null0("A'",l),...wert('A',k,s),randNull('A',h),`Für ${S('x='+s)} ist der Flächeninhalt am größten. Er beträgt dann ${S(s*s)} ${Q}.`],e:{x:s,v:s*s,E:c.e+'²'},graph:zielBild('A',k,h,s,'x in '+c.e,'A(x)')};
  }
  if(d===1){
    const n=3+i%2,s=R.int(2,14),L=2*n*s,y=L/4,T=L/n,k=[0,L/2,-n/2],l=abl(k),c=TEILE[R.int(0,1)];if(y%1||L>120)return null;
    return {q:`${c.t(L,n)} ${n} Stücke sind gleich lang und liegen parallel zueinander. Jedes ist $x$ Meter lang. Berechne, für welches $x$ die gesamte Fläche am größten ist. Gib auch die andere Seitenlänge und den Flächeninhalt an.`,
      sol:[`${c.s} reicht für ${S(n)} Stücke der Länge $x$ und zwei Stücke der Länge $y$.`,S(n+'x+2y='+L+STR+'-'+n+'x'),S('2y='+L+'-'+n+'x'+STR+'{:}\\,2'),S('y='+L/2+'-'+betrag(n/2)+'x'),'Flächeninhalt: '+S('A=x\\cdot y'),S('A(x)=x\\cdot ('+L/2+'-'+betrag(n/2)+'x)'),gl('A',k),`Keine Seite kann negativ sein, also ${S('x\\in[0;'+zt(T)+']')}.`,gl("A'",l),...null0("A'",l),'Andere Seite:',S('y='+L/2+'-'+betrag(n/2)+'\\cdot '+s),S('='+y),...wert('A',k,s),randNull('A',T),
        `Für ${S('x='+s)} ist die Fläche am größten. Die andere Seite ist ${S(y)} Meter lang, der Flächeninhalt beträgt ${S(s*y)} Quadratmeter.`],e:{x:s,v:s*y,E:'m²'},graph:zielBild('A',k,T,s,'x in m','A(x)')};
  }
  const c=KARTON[i%3],w=R.int(2,12),a=6*w,k=[0,a*a,-4*a,4],l=abl(k),V=16*w**3,T=3*w;if(w===4)return null;                  // 24 cm steht so in einer veröffentlichten Aufgabe
  return {q:`${c.q(a)} ${ECKEN} Berechne, für welches $x$ das Volumen am größten ist, und gib das Volumen an.`,
    sol:[`Der Boden ist ein Quadrat mit der Seitenlänge ${S(a+'-2x')}. Die Höhe ist $x$.`,S('V(x)=('+a+'-2x)^2\\cdot x'),S('V(x)=('+a*a+'-'+4*a+'x+4x^2)\\cdot x'),gl('V',k),`Keine Länge kann negativ sein, also ${S('x\\in[0;'+T+']')}.`,gl("V'",l),...null0("V'",l),`${S(T)} ist zugleich der Rand. Dort bleibt vom Boden nichts übrig. Setze ${S(w)} in $V(x)$ ein, am einfachsten in die Form mit Klammer.`,S('V('+w+')=('+a+'-2\\cdot '+w+')^2\\cdot '+w),S('='+4*w+'^2\\cdot '+w),S('='+V),randNull('V',T),
      `Für ${S('x='+w)} ist das Volumen am größten. Es beträgt dann ${S(V)} Kubikzentimeter.`],e:{x:w,v:V,E:'cm³'},graph:zielBild('V',k,T,w,'x in cm','V(x)')};
}
/* ---- F03 · Gewinn ---- */
const FIRMA=[{t:'Eine Schülerfirma verkauft selbst bedruckte Taschen.',w:'Taschen',d:'Taschen'},{t:'Ein Jugendzentrum baut und verkauft Vogelhäuser.',w:'Vogelhäuser',d:'Vogelhäusern'},{t:'Eine Töpfergruppe verkauft handgemachte Schalen.',w:'Schalen',d:'Schalen'},{t:'Ein Schulchor bietet Karten für ein Konzert im kleinen Saal an.',w:'Karten',d:'Karten'},{t:'Eine Fahrradwerkstatt verkauft reparierte Laufräder.',w:'Laufräder',d:'Laufrädern'}];
function f03(R,d,i){
  const c=FIRMA[i%5],euro=(s,g)=>`Bei ${S(s)} verkauften ${c.d} ist der Gewinn am größten. Er beträgt ${S(g)} Euro.`;
  if(!d){
    const s=R.int(5,20),e=R.int(2,30)*5,a=R.int(1,2),k=[e-a*s*s,2*a*s,-a],l=abl(k),T=s+R.int(3,s);if(T>30||e<20||e-a*(T-s)**2<-60||k[0]>0)return null;
    return {q:`${c.t} Die Funktion $G$ gibt den Gewinn in Euro an, wenn $x$ ${c.w} verkauft werden. Es sind höchstens ${T} Stück. Berechne, bei welcher Anzahl der Gewinn am größten ist und wie hoch er dann ist.\n${gl('G',k)} für ${S('x\\in[0;'+T+']')}`,
      sol:[gl("G'",l),...null0("G'",l),`Vergleiche den Wert bei ${S(s)} mit den Werten am Rand.`,...wert('G',k,s),...wert('G',k,0),...wert('G',k,T),euro(s,e)],e:{x:s,v:e},graph:zielBild('G',k,T,s,c.w,'G(x)')};
  }
  const v=2*R.int(1,8),s=R.int(8,20),P=v+2*s,F=10*R.int(2,9),M=d>1?s-R.int(2,5):P,k=[-F,2*s,-1],l=abl(k),b=d>1?M:s,e=an(k,b);if(P>60||e<20||F>s*s*.8)return null;
  return {q:`${c.t} Sollen $x$ ${c.w} verkauft werden, darf ein Stück höchstens ${S(P+'-x')} Euro kosten. Die Herstellung kostet ${F} Euro und dazu ${v} Euro je Stück. ${d>1?`Es gibt höchstens ${M} Stück. `:''}Berechne, bei welcher Anzahl der Gewinn am größten ist und wie hoch er dann ist.`.replace('Die Herstellung',c.w==='Karten'?'Der Abend':'Die Herstellung'),
    sol:['Der Gewinn ist das, was von den Einnahmen nach Abzug der Kosten bleibt.','Einnahmen: '+S('E(x)=x\\cdot ('+P+'-x)'),'Kosten: '+S('K(x)='+v+'x+'+F),S('G(x)=E(x)-K(x)'),S('G(x)=x\\cdot ('+P+'-x)-('+v+'x+'+F+')'),S('G(x)='+P+'x-x^2-'+v+'x-'+F),gl('G',k),gl("G'",l),...null0("G'",l),
      ...(d>1?[`So viele Stück gibt es nicht. Möglich ist nur ${S('x\\in[0;'+M+']')}.`,`Bis ${S(M)} ist der Graph von $G$ noch steigend, denn:`,...zeichen("G'",l,M),'Der größte Wert liegt also am rechten Rand.',...wert('G',k,M)]:[`Der Preis ${S(P+'-x')} kann nicht negativ sein, also ${S('x\\in[0;'+P+']')}.`,...wert('G',k,s),...wert('G',k,0),...wert('G',k,P)]),euro(b,e),`Ein Stück kostet dann ${S(P-b)} Euro.`],e:{x:b,v:e},graph:zielBild('G',k,d>1?M:P,b,c.w,'G(x)')};
}
/* ---- F05 · Größter senkrechter Abstand ---- */
function f05(R,d,i){
  const kopf='Der senkrechte Abstand zweier Graphen ist der Unterschied ihrer y-Werte an derselben Stelle. Berechne den größten senkrechten Abstand der Graphen von $f$ und $g$ im angegebenen Intervall. Gib auch die Stelle an.\n';
  const bild=(k,g,u,v,s)=>({gr:[{f:poly(k),from:u,to:v,name:'f'},{f:poly(g),from:u,to:v,name:'g',col:1}],xs:[u,v],p:[[s,an(k,s)],[s,an(g,s)]],lin:[{x1:s,y1:an(k,s),x2:s,y2:an(g,s),w:6,col:'#1d7a3a'}],text:'Die grüne Strecke zeigt den größten senkrechten Abstand.'});
  const zwei=(k,g,u,v)=>gl('f',k)+' und '+gl('g',g)+' für '+S('x\\in['+u+';'+v+']');
  const h=R.int(-2,2),a=R.pick([1,1,2,.5]),g=d?[R.int(-3,3),nz(R,3)]:[R.int(-4,4)];
  const minusZ=['$d(x)=f(x)-g(x)$'];
  if(d<2){
    const r=a===.5?2:R.int(1,3),u=h-r,v=h+r,D=prodK(-a,[[u,1],[v,1]]),k=D.map((c,e)=>c+(g[e]||0)||0),l=abl(D);if(Math.abs(k[0])>25||!d&&!g[0]&&i%3)return null;
    return {q:kopf+zwei(k,g,u,v),sol:['Im Intervall liegt der Graph von $f$ über dem Graphen von $g$. Der Abstand ist also:',...minusZ,S('d(x)='+term(k)+'-('+term(g)+')'),gl('d',D),gl("d'",l),...null0("d'",l),...wert('d',D,h),'Vergleiche mit den Rändern.',...wert('d',D,u),...wert('d',D,v),`Der größte senkrechte Abstand ist ${S(zt(a*r*r))}. Er liegt an der Stelle ${S('x='+h)}.`],e:{x:h,v:a*r*r},graph:bild(k,g,u,v,h)};
  }
  const c=R.int(1,4),D=[c-a*h*h,2*a*h,-a].map(z=>z*(i%4<2?1:-1)||0),u=h-R.int(1,4),v=h+R.int(1,4),k=D.map((z,e)=>z+(g[e]||0)||0),l=abl(D),O=[u,h,v],W=O.map(x=>an(D,x)),B=W.map(Math.abs),M=Math.max(...B),j=B.indexOf(M);
  if(a===.5&&W.some(z=>z%1)||B.filter(z=>z===M).length>1||!W.some(z=>z>0)||!W.some(z=>z<0)||M>20||j===1&&i%3||!k[2]||Math.abs(k[0])>20||(j===1?1:0)!==(i%3?0:1))return null;
  return {q:kopf+zwei(k,g,u,v),sol:['Welcher Graph oben liegt, kann im Intervall wechseln. Berechne zuerst den Unterschied:',...minusZ,S('d(x)='+term(k)+'-('+term(g)+')'),gl('d',D),gl("d'",l),...null0("d'",l),'Vergleiche die Werte innen und an beiden Rändern.',...O.flatMap(x=>wert('d',D,x)),'Ein negativer Wert bedeutet: Dort liegt $g$ über $f$. Für den Abstand zählt die Zahl ohne Vorzeichen.',`Verglichen werden also ${und(B.map(z=>S(zt(z))))}.`,`Der größte senkrechte Abstand ist ${S(zt(M))}. Er liegt an der Stelle ${S('x='+O[j])}.`],e:{x:O[j],v:M},graph:bild(k,g,u,v,O[j])};
}
/* ---- F06 · Rechteck oder Dreieck unter dem Graphen ---- */
const FE=v=>S(zt(v))+(v===1?' Flächeneinheit':' Flächeneinheiten');
const mitU=s=>s.replace(/\$([^$]+)\$/g,(m,f)=>'$'+f.replace(/\\text|x/g,z=>z==='x'?'u':z)+'$');
function f06(R,d,i){
  if(d<2){
    const w=R.int(1,6),a=R.pick([1,2,3,4,5,.5,.25,1/3,1.5,2/3].filter(a=>a*w*w*3%1===0&&a*w*w*2%1===0&&a*w*w<30)),c=3*a*w*w,k=[c,0,-a],n=d+1,A=[0,n*c,0,-n*a],l=abl(A),y=2*a*w*w,z=3*w*w,F=n*w*y;if(!a)return null;
    return {q:(d?`Ein Rechteck liegt symmetrisch zur y-Achse unter dem Graphen von $f$. Zwei Ecken liegen auf der x-Achse, zwei auf dem Graphen. Die rechte untere Ecke ist $P(u|0)$. Stelle den Flächeninhalt $A(u)$ auf und berechne, für welches $u$ er am größten ist.`:
      `Ein Rechteck liegt rechts von der y-Achse unter dem Graphen von $f$. Eine Ecke ist der Ursprung, die Ecke gegenüber ist der Punkt $P(u|f(u))$ auf dem Graphen. Berechne, für welches $u$ der Flächeninhalt $A(u)$ am größten ist.`)+` Gib auch den Flächeninhalt an.\n${gl('f',k)} mit ${S('u\\in[0;'+wzl(z)+']')}`,
      sol:[...(d?['Von $-u$ bis $u$ ist das Rechteck $2u$ breit. Die Höhe ist $f(u)$.','$A(u)=2u\\cdot f(u)$']:['Das Rechteck ist $u$ breit und $f(u)$ hoch.','$A(u)=u\\cdot f(u)$']),...[S('A(x)='+(d?'2':'')+'x\\cdot ('+term(k)+')'),gl('A',A),gl("A'",l),...null0("A'",l)].map(mitU),`Nur ${S(w)} liegt im Intervall.`,...wert('A',A,w),`An beiden Rändern ist der Flächeninhalt $0$, denn dort fehlt die Breite oder die Höhe.`,`Für ${S('u='+w)} ist der Flächeninhalt am größten. Er beträgt ${FE(F)}.`],
      e:{x:w,v:F},graph:{ganz:1,gr:[{f:poly(k)}],xs:[d?-Math.sqrt(z):0,Math.sqrt(z)],p:[[w,y]],fl:[{f:()=>y,from:d?-w:0,to:w,v:1}],text:'Das grüne Rechteck hat den größten Flächeninhalt.'}};
  }
  const w=R.int(1,3),z=3*w,s=2*w,a=R.pick([1,2,3,.5,1/3,2/3,1.5].filter(a=>a*w*w*2%1<1e-9&&a*2*w**3%1<1e-9)),k=[0,a*z,-a],A=[0,0,a*z/2,-a/2],l=abl(A),F=2*a*w**3,b=R.int(1,s-1);if(!a||!b||an(A,b)*4%1>1e-9)return null;
  const Fb=an(A,b);
  return {q:`Ein Dreieck unter dem Graphen von $f$ hat die Ecken $O(0|0)$, $P(u|0)$ und $Q(u|f(u))$. Berechne, für welches $u$ sein Flächeninhalt $A(u)$ am größten ist, einmal für ${S('u\\in[0;'+z+']')} und einmal für ${S('u\\in[0;'+b+']')}.\n${gl('f',k)}`,
    sol:['Bei $P$ ist ein rechter Winkel. Die Seiten daran sind $u$ und $f(u)$ lang.','$A(u)=\\frac{1}{2}\\cdot u\\cdot f(u)$',...[S('A(x)=\\frac{1}{2}x\\cdot ('+term(k)+')'),gl('A',A),gl("A'",l),...null0("A'",l)].map(mitU),`Vergleiche für ${S('u\\in[0;'+z+']')}:`,...wert('A',A,s),S('A(0)=0'),...wert('A',A,z),`Dort ist der Flächeninhalt für ${S('u='+s)} am größten. Er beträgt ${FE(F)}.`,
      `In ${S('[0;'+b+']')} liegt ${S(s)} nicht. Vergleiche nur die Ränder:`,S('A(0)=0'),...wert('A',A,b),`Dort ist der Flächeninhalt für ${S('u='+b)} am größten. Er beträgt ${FE(Fb)}.`],e:{x:s,v:F,x2:b,v2:Fb},
    graph:{ganz:1,gr:[{f:poly(k)}],xs:[0,z],p:[[s,an(k,s)]],fl:[{f:x=>an(k,s)/s*x,from:0,to:s,v:1}],text:`Das grüne Dreieck gehört zu ${S('u='+s)}.`}};
}
/* ==== Funktionen aus Bedingungen ==== */
const mitB=(c,b,erst)=>(c<0?'-':erst?'':'+')+(Math.abs(c)===1?'':betrag(c))+b;               // Vorfaktor mal Buchstabe: +3a, -a
const glB=(links,l)=>S(links+'='+(l.filter(([c])=>c).map(([c,b],j)=>b?mitB(c,b,!j):(j?plus(c):zt(c))).join('')||'0'));
/* ---- G01 · Bedingungen übersetzen ---- */
const fgl=(n,x,y)=>S(n+'('+zt(x)+')='+zt(y));
function g01(R,d,i){
  const kopf="Übersetze jede Angabe in eine oder mehrere Gleichungen mit $f$, $f'$ oder $f''$.\n",p=nz(R,4),y=nz(R,6),m=nz(R,5),q=nz(R,4),r=R.int(-6,6);if(p===q)return null;
  const B=[],um=(n,x,v)=>(B.push([n,x,v]),fgl(n,x,v));
  if(!d){
    const [t2,s2]=[[`Er schneidet die y-Achse bei ${S(r)}.`,()=>`An der y-Achse ist $x=0$: ${um('f',0,r)}`],[`Bei ${S('x='+q)} hat $f$ eine Nullstelle.`,()=>`An einer Nullstelle ist der y-Wert $0$: ${um('f',q,0)}`],[`An der Stelle ${S('x='+q)} ist die Tangente waagerecht.`,()=>`Waagerecht bedeutet Steigung $0$: ${um("f'",q,0)}`]][i%3];
    return {q:kopf+`Der Graph von $f$ geht durch ${pkt('P',p,y)} und hat dort die Steigung ${S(m)}. ${t2}`,sol:[`Der Punkt ${pkt('P',p,y)} liegt auf dem Graphen: ${um('f',p,y)}`,`Die Steigung ist der Wert der Ableitung: ${um("f'",p,m)}`,s2()],e:B};
  }
  if(d===1){
    const h=R.f()<.5,a=h?'Hochpunkt':'Tiefpunkt',n=R.int(-5,5);
    const [t2,s2]=[[`Bei ${S('x='+q)} berührt er die x-Achse.`,()=>[`Bei ${S(q)} ist der y-Wert $0$: ${um('f',q,0)}`,`Die x-Achse ist dort Tangente, also ist die Steigung $0$: ${um("f'",q,0)}`]],[`An der Stelle ${S('x='+q)} ist die Tangente parallel zur Geraden mit ${S('y='+term([n,m]))}.`,()=>[`Parallele Geraden haben dieselbe Steigung: ${um("f'",q,m)}`]],[`An der Stelle ${S('x='+q)} hat er einen Wendepunkt.`,()=>[`An der Wendestelle ist die zweite Ableitung $0$: ${um("f''",q,0)}`]]][i%3];
    return {q:kopf+`Der Graph von $f$ hat den ${a} ${pkt(h?'H':'T',p,y)}. ${t2}`,sol:[`Der ${a} liegt auf dem Graphen: ${um('f',p,y)}`,`Die Tangente ist dort waagerecht: ${um("f'",p,0)}`,...s2(),`Ob bei ${S(p)} wirklich ein ${a} liegt, musst du am Ende prüfen. Dafür genügt ${S("f''("+p+')'+(h?'<0':'>0'))}.`],e:B};
  }
  const n=R.int(-6,6),yw=m*p+n,sat=i%2;
  return {q:kopf+`Die Gerade $t$ mit ${S('t(x)='+term([n,m]))} ist die Wendetangente des Graphen von $f$ an der Stelle ${S('x='+p)}. `+(sat?`Außerdem hat der Graph den Sattelpunkt ${pkt('W',q,r)}.`:`Außerdem hat der Graph den Hochpunkt ${pkt('H',q,r)}.`),
    sol:['Die Tangente berührt den Graphen im Wendepunkt. Dort haben beide denselben y-Wert und dieselbe Steigung.',...kette('t('+p+')',setz([n,m],p),yw),`Gleicher y-Wert: ${um('f',p,yw)}`,`Gleiche Steigung: ${um("f'",p,m)}`,`Es ist eine Wendestelle: ${um("f''",p,0)}`,`Der ${sat?'Sattelpunkt':'Hochpunkt'} liegt auf dem Graphen: ${um('f',q,r)}`,`Die Tangente ist dort waagerecht: ${um("f'",q,0)}`,...(sat?[`Ein Sattelpunkt ist auch ein Wendepunkt: ${um("f''",q,0)}`]:[])],e:B};
}
/* ---- G02 · Ansatz wählen ---- */
const ABC='abcdefg', ansatzT=E=>'f(x)='+E.map((e,j)=>(j?'+':'')+ABC[j]+(e>1?'x^{'+e+'}':e?'x':'')).join('');
function g02(R,d,i){
  const ger=i%2===0,n=ger?R.pick([4,4,2,6]):R.pick([3,3,5]),E=[];for(let e=n;e>=0;e-=2)E.push(e);
  const p=nz(R,2),y=nz(R,9),wo=ger?'symmetrisch zur y-Achse':'symmetrisch zum Ursprung';
  const welche=ger?'Bei Symmetrie zur y-Achse kommen nur gerade Exponenten vor. Die Zahl ohne $x$ gehört dazu.':'Bei Symmetrie zum Ursprung kommen nur ungerade Exponenten vor. Eine Zahl ohne $x$ gibt es nicht.';
  const punkt=(l,fest)=>[`Setze ${pkt('P',p,y)} ein. Es gilt ${S('f('+p+')='+y)}:`,S(y+'='+l.map(([e,b],j)=>(j&&!/^-/.test(b)?'+':'')+b+(e?'\\cdot '+kl(p)+(e>1?'^'+e:''):'')).join('')),glB(String(y),l.map(([e,b])=>fest&&fest[b]!==undefined?[fest[b]*p**e,'']:[p**e,b]))];
  if(!d)return {q:`Eine Funktion ${n}. Grades hat einen Graphen, der ${wo} ist. Er geht durch ${pkt('P',p,y)}. Gib einen Ansatz mit möglichst wenigen Unbekannten an. Setze dann den Punkt ein.`,
    sol:[welche,S(ansatzT(E)),...punkt(E.map((e,j)=>[e,ABC[j]]))],e:{ger,n,u:E.length}};
  if(d===1){
    const c=nz(R,7),z=ABC[E.length-1],E2=E.slice(0,-1);if(n===2&&!ger||E.length<2)return null;
    return {q:`Eine Funktion ${n}. Grades hat einen Graphen, der ${wo} ist. ${ger?`Er schneidet die y-Achse bei ${S(c)}`:`Im Ursprung hat er die Steigung ${S(c)}`} und geht durch ${pkt('P',p,y)}. Stelle einen Ansatz mit möglichst wenigen Unbekannten auf und setze alle Angaben ein.`,
      sol:[welche,S(ansatzT(E)),...(ger?[`An der y-Achse ist $x=0$: ${S('f(0)='+z+'='+c)}`]:[S("f'(x)="+E.map((e,j)=>(j?'+':'')+(e>1?e:'')+ABC[j]+(e>2?'x^{'+(e-1)+'}':e>1?'x':'')).join('')),`Steigung im Ursprung: ${S("f'(0)="+z+'='+c)}`]),S('f(x)='+E2.map((e,j)=>(j?'+':'')+ABC[j]+(e>1?'x^{'+e+'}':'x')).join('')+plus(c).replace(/([+-])1$/,ger?'$11':'$1')+(ger?'':'x')),
        ...punkt([...E2.map((e,j)=>[e,ABC[j]]),[E.at(-1),String(c)]],{[c]:c})],e:{ger,n,u:E2.length}};
  }
  const s=nz(R,4),K='(x'+plus(-s)+')',ex=R.f()<.5,h=R.pick([1,2]);
  return {q:`Eine Funktion 4. Grades hat einen Graphen, der symmetrisch zur Geraden ${S('x='+s)} ist. Er geht durch ${pkt('Q',s,y)} und durch ${pkt('P',s+(ex?h:-h),r0(R,y))}. Stelle einen Ansatz mit möglichst wenigen Unbekannten auf. Gib an, wie viele weitere Bedingungen du noch brauchst.`,
    sol:[`Verschiebe die Funktion in Gedanken so, dass die Symmetrieachse die y-Achse ist. Aus $x$ wird dann ${S(K)}.`,'Es kommen nur gerade Exponenten der Klammer vor.',S('f(x)=a\\cdot '+K+'^4+b\\cdot '+K+'^2+c'),`Setze ${pkt('Q',s,y)} ein. Beide Klammern sind $0$: ${S('f('+s+')=c='+y)}`,S('f(x)=a\\cdot '+K+'^4+b\\cdot '+K+'^2'+plus(y)),`Der Punkt $P$ liefert eine Gleichung für $a$ und $b$. Die Klammer ist dort ${S(ex?h:-h)}.`,'Es gibt noch zwei Unbekannte, aber erst eine Gleichung. Du brauchst also noch eine weitere Bedingung.'],e:{s,c:y}};
}
const r0=(R,y)=>{let v;do v=R.int(-8,8);while(v===y);return v};
/* ---- G03 · Funktion aus Bedingungen ---- */
function g03(R,d,i){
  if(!d){
    const p=nz(R,2),a=nz(R,6),b=nz(R,7);
    if(i%2){                                                   // x³ + ax + b
      const m=3*p*p+a;return {q:`Gesucht ist eine Funktion $f$ mit ${S('f(x)=x^3+ax+b')}. Ihr Graph schneidet die y-Achse bei ${S(b)} und hat an der Stelle ${S('x='+p)} die Steigung ${S(m)}. Bestimme $a$ und $b$ und gib $f(x)$ an.`,
        sol:[S("f'(x)=3x^2+a"),`Schnittpunkt mit der y-Achse: ${S('f(0)='+b)}`,S('b='+b),`Steigung: ${S("f'("+p+')='+m)}`,S(m+'=3\\cdot '+kl(p)+'^2+a'),S(m+'='+3*p*p+'+a'+STR+'-'+3*p*p),S('a='+a),S('f(x)='+term([b,a,0,1]))],e:{a,b},graph:g03Bild([b,a,0,1],[[0,b],[p,an([b,a,0,1],p)]])};
    }
    const A=nz(R,3),B=nz(R,6),y=A*p**3+B*p;                    // ax³ + bx
    if(!y)return null;
    return {q:`Gesucht ist eine Funktion $f$ mit ${S('f(x)=ax^3+bx')}. Ihr Graph hat im Ursprung die Steigung ${S(B)} und geht durch ${pkt('P',p,y)}. Bestimme $a$ und $b$ und gib $f(x)$ an.`,
      sol:[S("f'(x)=3ax^2+b"),`Steigung im Ursprung: ${S("f'(0)="+B)}`,S('b='+B),`Punkt $P$: ${S('f('+p+')='+y)}`,S(y+'=a\\cdot '+kl(p)+'^3'+plus(B)+'\\cdot '+kl(p)),S(y+'='+mitB(p**3,'a',1)+plus(B*p)+STR+plus(-B*p)),...(p===1?[]:[S(y-B*p+'='+mitB(p**3,'a',1)+durch(p**3))]),S('a='+A),S('f(x)='+term([0,B,0,A]))],e:{a:A,b:B},graph:g03Bild([0,B,0,A],[[0,0],[p,y]])};
  }
  const w=nz(R,2);
  if(d===1){
    const a=nz(R,w%2?4:2),b=-1.5*a*w,c=R.int(-6,6),k=[c,0,b,a],y=an(k,w),v=6*a*w+2*b,A=art(v),f=-1.5*w;
    if(b%1||y%1||Math.abs(y)>15)return null;
    return {q:`Gesucht ist eine Funktion $f$ mit ${S('f(x)=ax^3+bx^2+c')}. Ihr Graph schneidet die y-Achse bei ${S(c)} und hat den ${A} ${pkt(v<0?'H':'T',w,y)}. Bestimme $a$, $b$ und $c$ und gib $f(x)$ an.`,
      sol:[S("f'(x)=3ax^2+2bx"),`Schnittpunkt mit der y-Achse: ${S('f(0)='+c)}`,S('c='+c),`Punkt auf dem Graphen: ${S('f('+w+')='+y)}`,glB('\\text{I: }'+y,[[w**3,'a'],[w*w,'b'],[c,'']]),`Waagerechte Tangente: ${S("f'("+w+')=0')}`,glB('\\text{II: }0',[[3*w*w,'a'],[2*w,'b']]),'Löse Gleichung II nach $b$ auf.',
        S('0='+mitB(3*w*w,'a',1)+mitB(2*w,'b')+STR+mitB(-3*w*w,'a')),S(mitB(-3*w*w,'a',1)+'='+mitB(2*w,'b',1)+durch(2*w)),S('b='+mitB(f,'a',1)),'Setze das in Gleichung I ein.',S(y+'='+mitB(w**3,'a',1)+(w*w===1?'+(':'+'+w*w+'\\cdot (')+mitB(f,'a',1)+')'+(c?plus(c):'')),S(y+'='+mitB(w**3+w*w*f,'a',1)+(c?plus(c)+STR+plus(-c):durch(w**3+w*w*f))),...(c?[S(y-c+'='+mitB(w**3+w*w*f,'a',1)+durch(w**3+w*w*f))]:[]),S('a='+a),S('b='+zt(f)+'\\cdot '+kl(a)),S('='+b),
        gl('f',k),'Prüfe die Art des Extrempunkts.',gl("f''",[2*b,6*a]),...eine("f''",[2*b,6*a],w,`. Es ist ein ${A}.`,gg0(v))],e:{a,b,c},graph:g03Bild(k,[[w,y,v<0?'H':'T'],[0,c]])};
  }
  const a=R.pick(w%2?[1,-1,2,-2,3,-3]:[1,-1,.5,-.5]),b=-3*a*w,D=R.int(-5,5),k=[D,0,b,a],y=an(k,w),A=art(2*b),g=-2*w**3;
  if(y%1||Math.abs(y)>20)return null;
  return {q:`Gesucht ist eine Funktion 3. Grades. Ihr Graph hat den ${A} ${pkt(b<0?'H':'T',0,D)} und den Wendepunkt ${pkt('W',w,y)}. Bestimme die Funktionsgleichung.`,
    sol:['Ansatz: '+S('f(x)=ax^3+bx^2+cx+d'),S("f'(x)=3ax^2+2bx+c"),S("f''(x)=6ax+2b"),`Der ${A} liegt bei $x=0$: ${S('f(0)=d='+D)}`,`Waagerechte Tangente: ${S("f'(0)=c=0")}`,`$W$ liegt auf dem Graphen: ${S('f('+w+')='+y)}`,glB('\\text{I: }'+y,[[w**3,'a'],[w*w,'b'],[D,'']]),`Wendestelle: ${S("f''("+w+')=0')}`,glB('\\text{II: }0',[[6*w,'a'],[2,'b']]),'Löse Gleichung II nach $b$ auf.',
      S('0='+mitB(6*w,'a',1)+'+2b'+STR+mitB(-6*w,'a')),S(mitB(-6*w,'a',1)+'=2b'+durch(2)),S('b='+mitB(-3*w,'a',1)),'Setze das in Gleichung I ein.',S(y+'='+mitB(w**3,'a',1)+(w*w===1?'+(':'+'+w*w+'\\cdot (')+mitB(-3*w,'a',1)+')'+(D?plus(D):'')),S(y+'='+mitB(g,'a',1)+(D?plus(D)+STR+plus(-D):durch(g))),...(D?[S(y-D+'='+mitB(g,'a',1)+durch(g))]:[]),S('a='+zt(a)),S('b='+-3*w+'\\cdot '+kl(a)),S('='+zt(b)),gl('f',k),
      `Prüfe beide Punkte mit ${S("f''(x)="+term([2*b,6*a]))}.`,...eine("f''",[2*b,6*a],0,`. Bei $0$ liegt ein ${A}.`,gg0(b)),...eine("f'''",[6*a],w,`. Bei ${S(w)} liegt ein Wendepunkt.`,'\\neq 0')],e:{a,b,c:0,d:D},graph:g03Bild(k,[[0,D,b<0?'H':'T'],[w,y,'W']])};
}
const g03Bild=(k,p)=>({gr:[{f:poly(k)}],xs:[Math.min(...p.map(q=>q[0]))-1.3,Math.max(...p.map(q=>q[0]))+1.3],p,text:'Der Graph erfüllt alle Bedingungen.'});
/* ---- G04 · Funktionsgleichung aus Nullstellen ---- */
function g04(R,d,i){
  const a=R.pick([1,-1,2,-2,3,-3,.5,-.5]);let L,x0,text;
  if(!d){
    const z=R.shuffle([-4,-3,-2,-1,0,1,2,3,4]).slice(0,2+i%2).sort((p,q)=>p-q);L=z.map(r=>[r,1]);do x0=R.int(-3,3);while(z.includes(x0));
    text=y=>`Eine Funktion ${z.length}. Grades hat die Nullstellen ${und(z.map(r=>S(r)))}. Ihr Graph geht durch ${pkt('P',x0,y)}. Bestimme die Funktionsgleichung.`;
  }else if(d===1){
    const p=nz(R,3),q=nz(R,4);if(p===q)return null;L=[[p,2],[q,1]];x0=0;
    text=y=>`Der Graph einer Funktion 3. Grades berührt die x-Achse bei ${S(p)} und schneidet sie bei ${S(q)}. Die y-Achse schneidet er bei ${S(zt(y))}. Bestimme die Funktionsgleichung.`;
  }else{
    const p=nz(R,2),q=nz(R,3);if(p===q)return null;L=[[p,3],[q,2]];x0=R.pick([0,p+1,p-1]);if(x0===q)return null;
    text=y=>`Der Graph einer Funktion 5. Grades hat auf der x-Achse den Sattelpunkt ${pkt('W',p,0)} und berührt die x-Achse außerdem bei ${S(q)}. Er geht durch ${pkt('P',x0,y)}. Bestimme die Funktionsgleichung.`;
  }
  const fak=L.reduce((s,[r,n])=>s*(x0-r)**n,1),y=a*fak;if(y%1||Math.abs(y)>80)return null;
  return {q:text(y),sol:[...(d===0?['Jede Nullstelle liefert einen Faktor. Der Grad ist damit erreicht.']:d===1?[`Berühren bedeutet: ${S(L[0][0])} ist eine doppelte Nullstelle. ${S(L[1][0])} ist eine einfache.`]:[`Bei einem Sattelpunkt auf der x-Achse ist die Nullstelle hier dreifach. Bei ${S(L[1][0])} berührt der Graph die x-Achse, die Nullstelle ist doppelt.`,'Zusammen sind das fünf Faktoren. Der Grad ist damit erreicht.']),
    S('f(x)=a\\cdot '+L.map(l=>klam(...l)).join('\\cdot ')),`Setze ${pkt(x0===0&&d===1?'S_y':'P',x0,y)} ein.`,S(zt(y)+'=a\\cdot '+L.map(([r,n])=>kl(x0-r)+(n>1?'^'+n:'')).join('\\cdot ')),...(fak===1?[]:[S(zt(y)+'='+mitB(fak,'a',1)+durch(fak))]),S('a='+zt(a)),S('f(x)='+prodT(a,L))],
    e:{a,L},graph:{gr:[{f:poly(prodK(a,L))}],xs:[Math.min(x0,...L.map(l=>l[0]))-.5,Math.max(x0,...L.map(l=>l[0]))+.5],p:[...L.map(([r])=>[r,0]),[x0,y]],eng:2,text:'Der Graph mit den Nullstellen und dem Punkt.'}};
}
/* ==== Funktionenscharen (Leistungskurs). a ist der Parameter ==== */
const LK='Für den Leistungskurs: ', FEST='Der Parameter $a$ ist eine feste Zahl.', fa=t=>S('f_a(x)='+t), wa='\\sqrt{a}';
const gr1=(c,t,erst)=>c?mitB(c,t,erst):'';
/* ---- H01 · Grad und Ableitung einer Schar ---- */
function h01(R,d,i){
  const c=nz(R,5),q=nz(R,9),p=R.int(1,6);
  if(!d){
    const n=3+i%3,m=R.int(1,n-1),A=mitB(R.int(1,4),'a',1),v=parseInt(A)||1,w=[c+'','a^2',''][0],o=R.f()<.5,z=o?'+a^2':'-3a',pot=e=>e>1?'x^{'+e+'}':e?'x':'';
    return {q:LK+`Gib den Grad von $f_a$ und die Ableitung ${S("f_a'(x)")} an. ${FEST} Sie ist nicht $0$.\n`+fa(A+pot(n)+gr1(c,pot(m))+z),
      sol:['Leite nach $x$ ab. Behandle $a$ dabei wie eine Zahl.',`${S(z.replace(/^\+/,''))} enthält kein $x$. Beim Ableiten fällt dieser Summand weg.`,S("f_a'(x)="+mitB(n*v,'a',1)+pot(n-1)+(m>1?mitB(c*m,pot(m-1)):plus(c))),`Vor der höchsten Potenz ${S(pot(n))} steht ${S(A)}. Weil $a$ nicht $0$ ist, hat $f_a$ den Grad ${S(n)}.`],e:{}};
  }
  if(d===1){
    const n=3+i%3,s=R.sign();const P=s*p;
    return {q:LK+`Bestimme die Ableitung ${S("f_a'(x)")}. Gib an, welchen Grad $f_a$ hat. Unterscheide dabei verschiedene Werte von $a$.\n`+fa('(a'+plus(-P)+')\\cdot x^{'+n+'}'+mitB(c,'ax^2')+plus(q)),
      sol:['Leite nach $x$ ab. Behandle $a$ dabei wie eine Zahl.',S("f_a'(x)="+n+'(a'+plus(-P)+')\\cdot x^{'+(n-1)+'}'+mitB(2*c,'ax')),`Vor ${S('x^{'+n+'}')} steht ${S('a'+plus(-P))}. Wann ist das $0$?`,S('0=a'+plus(-P)+STR+plus(P)),S('a='+P),`Für ${S('a\\neq '+P)} hat $f_a$ den Grad ${S(n)}.`,`Setze ${S('a='+P)} ein:`,S('f_{'+P+'}(x)='+term([q,0,c*P])),`Für ${S('a='+P)} hat die Funktion den Grad $2$.`],e:{}};
  }
  const n=4+i%3;
  return {q:LK+`Bestimme die Ableitung ${S("f_a'(x)")}. Gib für jeden Wert von $a$ den Grad von $f_a$ an.\n`+fa('(a^2-'+p*p+')\\cdot x^{'+n+'}'+(c<0?'-':'+')+(Math.abs(c)===1?'':Math.abs(c))+'(a+'+p+')\\cdot x^2'+plus(q)),
    sol:['Leite nach $x$ ab. Behandle $a$ dabei wie eine Zahl.',S("f_a'(x)="+n+'(a^2-'+p*p+')\\cdot x^{'+(n-1)+'}'+(c<0?'-':'+')+Math.abs(2*c)+'(a+'+p+')\\cdot x'),`Vor ${S('x^{'+n+'}')} steht ${S('a^2-'+p*p)}. Wann ist das $0$?`,S('0=a^2-'+p*p+STR+'+'+p*p),S(p*p+'=a^2'+WURZEL),S('a_1='+-p),S('a_2='+p),`Für alle anderen Werte von $a$ hat $f_a$ den Grad ${S(n)}.`,`Setze ${S('a='+p)} ein:`,S('f_{'+p+'}(x)='+term([q,0,2*p*c])),'Hier ist der Grad $2$.',`Setze ${S('a='+-p)} ein:`,S('f_{'+-p+'}(x)='+q),`Es bleibt nur eine Zahl übrig. Hier ist der Grad $0$.`],e:{}};
}
/* ---- H02 · Nullstellen einer Schar ---- */
function h02(R,d,i){
  const k=R.int(1,9),c=R.pick([1,2,3,-1,-2]),kopf=LK+'Berechne die Nullstellen von $f_a$. '+(d===2?'Gib an, wie viele Nullstellen es für die verschiedenen Werte von $a$ gibt.':'Gib an, wie ihre Anzahl von $a$ abhängt.')+'\n',B='Bedingung: $f_a(x)=0$',z=mitB(k,'a',1);
  if(!d){
    const n=1+i%2,X=n>1?'x^2':'x';
    return {q:kopf+fa(leit(c,n+1)+mitB(-c*k,'a'+X)),sol:[B,S('0='+leit(c,n+1)+mitB(-c*k,'a'+X)+(c===1?'':durch(c))),...(c===1?[]:[S('0='+leit(1,n+1)+mitB(-k,'a'+X))]),S('0='+X+'\\cdot (x-'+z+')'),NULLP,...(n>1?[S('0=x^2'+WURZEL)]:[]),S('x_1=0'),S('0=x-'+z+STR+'+'+z),S('x_2='+z),'Für $a\\neq 0$ gibt es zwei Nullstellen.','Für $a=0$ fallen beide zusammen. Dann gibt es nur die Nullstelle $0$.'],e:{}};
  }
  if(d===1){
    const n=1+i%2,X=n>1?'x^2':'x';
    return {q:kopf+fa(leit(c,n+2)+mitB(-c*k,'a'+X)),sol:[B,S('0='+leit(c,n+2)+mitB(-c*k,'a'+X)+(c===1?'':durch(c))),...(c===1?[]:[S('0='+leit(1,n+2)+mitB(-k,'a'+X))]),S('0='+X+'\\cdot (x^2-'+z+')'),NULLP,...(n>1?[S('0=x^2'+WURZEL)]:[]),S('x_1=0'),S('0=x^2-'+z+STR+'+'+z),S(z+'=x^2'),`Diese Gleichung hängt vom Vorzeichen von ${S(z)} ab.`,'Fall $a>0$: Jetzt darfst du die Wurzel ziehen.',S('x_2=-\\sqrt{'+z+'}'),S('x_3=\\sqrt{'+z+'}'),'Es gibt drei Nullstellen.','Fall $a=0$: Aus $0=x^2$ folgt $x=0$. Es gibt nur die Nullstelle $0$.','Fall $a<0$: $x^2$ ist nie negativ. Es gibt nur die Nullstelle $0$.'],e:{}};
  }
  const v=R.pick([1,2,-1]),m=R.pick([1,1,2,3]),y=mitB(m,'a',1),g=k%m?'\\frac{'+k+'}{'+m+'}':String(k/m);if(k%m&&m===2&&k%2===0)return null;
  return {q:kopf+fa(vorn(v)+'(x^2-'+y+')^2'+plus(-v*k*k)),sol:[B,S('0='+vorn(v)+'(x^2-'+y+')^2'+plus(-v*k*k)+STR+plus(v*k*k)),...(v===1?[]:[S(v*k*k+'='+vorn(v)+'(x^2-'+y+')^2'+durch(v))]),S(k*k+'=(x^2-'+y+')^2'+WURZEL),'Es gibt zwei Möglichkeiten. Die erste:',S(k+'=x^2-'+y+STR+'+'+y),S(y+'+'+k+'=x^2'),'Die zweite:',S(-k+'=x^2-'+y+STR+'+'+y),S(y+'-'+k+'=x^2'),'Ist die Zahl links von $=x^2$ positiv, gibt es zwei Lösungen. Ist sie $0$, gibt es eine, sonst keine.',
    `${S('a>'+g)}: vier Nullstellen, nämlich ${S('\\pm\\sqrt{'+y+'+'+k+'}')} und ${S('\\pm\\sqrt{'+y+'-'+k+'}')}`,`${S('a='+g)}: drei Nullstellen, nämlich $0$ und ${S('\\pm\\sqrt{'+2*k+'}')}`,`${S('-'+g+'<a<'+g)}: zwei Nullstellen, nämlich ${S('\\pm\\sqrt{'+y+'+'+k+'}')}`,`${S('a=-'+g)}: eine Nullstelle, nämlich $0$`,`${S('a<-'+g)}: keine Nullstelle`],e:{}};
}
/* ---- H03 · Extrempunkte einer Schar ---- */
const faP=(n,x,y)=>S(n+'('+x+'|'+y+')'), NB=n=>'Notwendige Bedingung: '+S(n+'(x)=0');
function h03(R,d,i){
  const q=nz(R,9);
  if(!d){
    const k=R.int(1,5),m=R.int(1,6),v=k*k;
    return {q:LK+`Berechne den Extrempunkt des Graphen von $f_a$. ${FEST}\n`+fa('x^2'+mitB(-2*k,'ax')+(i%2?mitB(m,'a'):plus(q))),sol:[S("f_a'(x)=2x"+mitB(-2*k,'a')),NB("f_a'"),S('0=2x'+mitB(-2*k,'a')+STR+mitB(2*k,'a')),S(mitB(2*k,'a',1)+'=2x'+durch(2)),S('x='+mitB(k,'a',1)),HIN2.replace(/f'/g,"f_a'"),"$f_a''(x)=2>0$. Dort liegt ein Tiefpunkt.",S('f_a('+mitB(k,'a',1)+')='+(k===1?'a':'('+mitB(k,'a',1)+')')+'^2'+mitB(-2*k,'a')+'\\cdot '+mitB(k,'a',1)+(i%2?mitB(m,'a'):plus(q))),S('='+mitB(v,'a^2',1)+mitB(-2*v,'a^2')+(i%2?mitB(m,'a'):plus(q))),S('='+mitB(-v,'a^2',1)+(i%2?mitB(m,'a'):plus(q))),`Der Graph hat den Tiefpunkt ${faP('T_a',mitB(k,'a',1),mitB(-v,'a^2',1)+(i%2?mitB(m,'a'):plus(q)))}.`],e:{}};
  }
  const c=R.pick([1,2,-1,-2,3]),V=c>0;
  if(d===1){
    const y1=mitB(2*c,'a'+wa,1)+plus(q),y2=mitB(-2*c,'a'+wa,1)+plus(q);     // links −√a, rechts √a
    return {q:LK+'Bestimme die Extrempunkte des Graphen von $f_a$. Untersuche dabei die Fälle $a>0$, $a=0$ und $a<0$.\n'+fa(leit(c,3)+mitB(-3*c,'ax')+plus(q)),sol:[S("f_a'(x)="+leit(3*c,2)+mitB(-3*c,'a')),S("f_a''(x)="+leit(6*c,1)),NB("f_a'"),S('0='+leit(3*c,2)+mitB(-3*c,'a')+STR+mitB(3*c,'a')),S(mitB(3*c,'a',1)+'='+leit(3*c,2)+durch(3*c)),S('a=x^2'),`Fall $a<0$: Es gibt keine Lösung. Der Graph ${V?'steigt':'fällt'} überall und hat keinen Extrempunkt.`,
      `Fall $a=0$: Die einzige Lösung ist $x=0$. ${S("f_0'(x)="+leit(3*c,2))} wechselt dort das Vorzeichen nicht. Es gibt keinen Extrempunkt.`,'Fall $a>0$: Die Lösungen sind '+S('x_1=-'+wa)+' und '+S('x_2='+wa)+'.',HIN2.replace(/f'/g,"f_a'"),S("f_a''(-"+wa+')='+mitB(-6*c,wa,1)+(V?'<0':'>0'))+`. Dort liegt ein ${V?'Hochpunkt':'Tiefpunkt'}.`,S("f_a''("+wa+')='+mitB(6*c,wa,1)+(V?'>0':'<0'))+`. Dort liegt ein ${V?'Tiefpunkt':'Hochpunkt'}.`,`Für den y-Wert hilft ${S('(\\sqrt{a})^3=a\\sqrt{a}')}.`,S('f_a('+wa+')='+mitB(c,'a'+wa,1)+mitB(-3*c,'a'+wa)+plus(q)),S('='+y2),S('f_a(-'+wa+')='+y1),`Der Graph hat ${V?'den Hochpunkt':'den Tiefpunkt'} ${faP(V?'H_a':'T_a','-'+wa,y1)} und ${V?'den Tiefpunkt':'den Hochpunkt'} ${faP(V?'T_a':'H_a',wa,y2)}.`],e:{}};
  }
  const y=mitB(-c,'a^2',1)+plus(q);
  return {q:LK+'Bestimme die Extrempunkte des Graphen von $f_a$ für alle Werte von $a$.\n'+fa(leit(c,4)+mitB(-2*c,'ax^2')+plus(q)),sol:[S("f_a'(x)="+leit(4*c,3)+mitB(-4*c,'ax')),S("f_a''(x)="+leit(12*c,2)+mitB(-4*c,'a')),NB("f_a'"),S('0='+leit(4*c,3)+mitB(-4*c,'ax')+durch(4*c)),S('0=x^3-ax'),S('0=x\\cdot (x^2-a)'),NULLP,S('x_1=0'),S('0=x^2-a'+STR+'+a'),S('a=x^2'),
    'Fall $a>0$: Es gibt außerdem '+S('x_2=-'+wa)+' und '+S('x_3='+wa)+'.',HIN2.replace(/f'/g,"f_a'"),S("f_a''(0)="+mitB(-4*c,'a',1)+(V?'<0':'>0'))+`. Dort liegt ein ${V?'Hochpunkt':'Tiefpunkt'}.`,S("f_a''(\\pm"+wa+')='+mitB(8*c,'a',1)+(V?'>0':'<0'))+`. Dort liegt je ein ${V?'Tiefpunkt':'Hochpunkt'}.`,S('f_a(0)='+q),S('f_a(\\pm'+wa+')='+mitB(c,'a^2',1)+mitB(-2*c,'a^2')+plus(q)),S('='+y),`Der Graph hat ${V?'den Hochpunkt':'den Tiefpunkt'} ${faP(V?'H':'T','0',q)} und die ${V?'Tiefpunkte':'Hochpunkte'} ${faP((V?'T':'H')+'_1','-'+wa,y)} und ${faP((V?'T':'H')+'_2',wa,y)}.`,
    `Fall $a\\leq 0$: $0$ ist die einzige Lösung. ${S("f_a'")} wechselt dort ${V?'von minus zu plus':'von plus zu minus'}. Der Graph hat nur den ${V?'Tiefpunkt':'Hochpunkt'} ${faP(V?'T':'H','0',q)}.`],e:{}};
}
/* ---- H04 · Wendepunkte einer Schar ---- */
function h04(R,d,i){
  const q=nz(R,9),c=R.pick([1,2,-1,-2,3]),V=c>0,H3=HIN3.replace(/f'/g,"f_a'");
  if(!d){
    const k=R.int(1,4),z=mitB(k,'a',1);
    return {q:LK+`Berechne den Wendepunkt des Graphen von $f_a$. ${FEST}\n`+fa(leit(1,3)+mitB(-3*k,'ax^2')+plus(q)),sol:[S("f_a'(x)=3x^{2}"+mitB(-6*k,'ax')),S("f_a''(x)=6x"+mitB(-6*k,'a')),"$f_a'''(x)=6$",NB("f_a''"),S('0=6x'+mitB(-6*k,'a')+STR+mitB(6*k,'a')),S(mitB(6*k,'a',1)+'=6x'+durch(6)),S('x='+z),H3,`${S("f_a'''("+z+')=6\\neq 0')}. Dort liegt ein Wendepunkt.`,S('f_a('+z+')='+(k===1?'a^3-3a\\cdot a^2':'('+z+')^3'+mitB(-3*k,'a')+'\\cdot ('+z+')^2')+plus(q)),S('='+mitB(k**3,'a^3',1)+mitB(-3*k**3,'a^3')+plus(q)),S('='+mitB(-2*k**3,'a^3',1)+plus(q)),`Der Graph hat den Wendepunkt ${faP('W_a',z,mitB(-2*k**3,'a^3',1)+plus(q))}.`],e:{}};
  }
  if(d===1){
    const m=nz(R,6),k=(1+(i>>1)%4)*(i%2?-1:1),j=6*k,art=v=>wArt(-v)+'.';
    return {q:LK+'Untersuche, für welche Werte von $a$ der Graph von $f_a$ einen Wendepunkt hat. Gib den Wendepunkt und seine Art an.\n'+fa(mitB(k,'ax^3',1)+(Math.abs(m)===1?(m<0?'-x':'+x'):plus(m)+'x')+plus(q)),sol:[S("f_a'(x)="+3*k+'ax^2'+plus(m)),S("f_a''(x)="+j+'ax'),S("f_a'''(x)="+j+'a'),"Fall $a=0$: "+S('f_0(x)='+term([q,m]))+' ist linear. Der Graph ist eine Gerade und hat keinen Wendepunkt.','Fall $a\\neq 0$:',NB("f_a''"),S('0='+j+'ax'+STR+'{:}\\,'+(k<0?'('+j+'a)':j+'a')),'$x=0$',H3,...[1,-1].map(v=>`Für $a${v>0?'>':'<'}0$ ist ${S("f_a'''(0)="+j+'a'+(v*k>0?'>0':'<0'))}. Dort liegt ein ${art(v*k)}`),S('f_a(0)='+q),`Für $a\\neq 0$ hat der Graph den Wendepunkt ${faP('W','0',q)}. Er hängt nicht von $a$ ab.`],e:{}};
  }
  const y=mitB(-5*c,'a^2',1)+plus(q);
  return {q:LK+'Bestimme die Wendepunkte des Graphen von $f_a$ für alle Werte von $a$.\n'+fa(leit(c,4)+mitB(-6*c,'ax^2')+plus(q)),sol:[S("f_a'(x)="+leit(4*c,3)+mitB(-12*c,'ax')),S("f_a''(x)="+leit(12*c,2)+mitB(-12*c,'a')),S("f_a'''(x)="+leit(24*c,1)),NB("f_a''"),S('0='+leit(12*c,2)+mitB(-12*c,'a')+STR+mitB(12*c,'a')),S(mitB(12*c,'a',1)+'='+leit(12*c,2)+durch(12*c)),S('a=x^2'),'Fall $a<0$: Es gibt keine Lösung und keinen Wendepunkt.',`Fall $a=0$: Die einzige Lösung ist $x=0$. ${S("f_0''(x)="+leit(12*c,2))} wechselt dort das Vorzeichen nicht. Es gibt keinen Wendepunkt.`,
    'Fall $a>0$: Die Lösungen sind '+S('x_1=-'+wa)+' und '+S('x_2='+wa)+'.',H3,`${S("f_a'''(-"+wa+')='+mitB(-24*c,wa,1)+(V?'<0':'>0'))}. Dort liegt ein ${wArt(c)}.`,`${S("f_a'''("+wa+')='+mitB(24*c,wa,1)+(V?'>0':'<0'))}. Dort liegt ein ${wArt(-c)}.`,S('f_a(\\pm'+wa+')='+mitB(c,'a^2',1)+mitB(-6*c,'a^2')+plus(q)),S('='+y),`Für $a>0$ hat der Graph die Wendepunkte ${faP('W_1','-'+wa,y)} und ${faP('W_2',wa,y)}.`],e:{}};
}
/* ---- H05 · Ortskurve ---- */
function h05(R,d,i){
  const OK='Die Ortskurve ist der Graph, auf dem alle diese Punkte liegen.',q=R.int(-6,6),Q=q?plus(q):'';
  const kurve=(k,xs)=>({gr:[{f:poly(k)}],xs,p:[],text:'Das ist die Ortskurve.'}),brk=k=>k===1?'x':'\\frac{x}{'+k+'}';
  const raus=k=>[...(k===1?['Der x-Wert ist schon $a$.',S('a=x')]:['Löse die Gleichung für den x-Wert nach $a$ auf.',S('x='+k+'a'+durch(k)),S('a='+brk(k))])];
  if(!d){
    const k=1+i%3,m=nz(R,3)*k,z=i%2,n=z?1:2,v=m/k**n;                       // T_a(ka | m aⁿ + q)
    return {q:LK+`Der Graph von $f_a$ hat für jede Zahl $a$ den Tiefpunkt ${faP('T_a',mitB(k,'a',1),mitB(m,n>1?'a^2':'a',1)+Q)}. ${OK} Bestimme ihre Gleichung.`,sol:[S('x='+mitB(k,'a',1)),S('y='+mitB(m,n>1?'a^2':'a',1)+Q),...raus(k),'Setze das in die Gleichung für den y-Wert ein.',S('y='+(Math.abs(m)===1?(m<0?'-':''):m+'\\cdot ')+(k===1?'x':'\\left('+brk(k)+'\\right)')+(n>1?'^2':'')+Q),...(k===1?[]:[S('y='+term(n>1?[q,0,v]:[q,v]))]),'$a$ kann jede Zahl sein. Deshalb kommt jeder x-Wert vor.'],e:{k:n>1?[q,0,v]:[q,v]},graph:kurve(n>1?[q,0,v]:[q,v],[-3,3])};
  }
  if(d===1){
    const k=R.int(1,3),m=nz(R,5),b=m-k*k,v=b/(k*k);if(!b)return null;           // x² − 2kax + ma² + q
    return {q:LK+`Berechne die Tiefpunkte der Graphen von $f_a$ und bestimme ihre Ortskurve. ${OK}\n`+fa('x^2'+mitB(-2*k,'ax')+mitB(m,'a^2')+Q),sol:[S("f_a'(x)=2x"+mitB(-2*k,'a')),NB("f_a'"),S('0=2x'+mitB(-2*k,'a')+STR+mitB(2*k,'a')),S(mitB(2*k,'a',1)+'=2x'+durch(2)),S('x='+mitB(k,'a',1)),HIN2.replace(/f'/g,"f_a'"),"$f_a''(x)=2>0$. Dort liegt ein Tiefpunkt.",S('f_a('+mitB(k,'a',1)+')='+mitB(k*k,'a^2',1)+mitB(-2*k*k,'a^2')+mitB(m,'a^2')+Q),S('='+mitB(b,'a^2',1)+Q),`Die Tiefpunkte sind ${faP('T_a',mitB(k,'a',1),mitB(b,'a^2',1)+Q)}.`,...raus(k),'Setze das in die Gleichung für den y-Wert ein.',S('y='+(Math.abs(b)===1?(b<0?'-':''):b+'\\cdot ')+(k===1?'x':'\\left('+brk(k)+'\\right)')+'^2'+Q),...(k===1?[]:[S('y='+term([q,0,v]))])],e:{k:[q,0,v]},graph:kurve([q,0,v],[-3,3])};
  }
  const c=R.pick([1,2,-1,-2,3,-3]),K=[q,0,0,-2*c];
  return {q:LK+`Für $a>0$ hat der Graph von $f_a$ einen Hochpunkt und einen Tiefpunkt. Bestimme die Ortskurve dieser Punkte. ${OK} Gib auch an, welcher Punkt der Kurve nicht erreicht wird.\n`+fa(leit(c,3)+mitB(-3*c,'ax')+Q),sol:[S("f_a'(x)="+leit(3*c,2)+mitB(-3*c,'a')),"Bedingung: $f_a'(x)=0$",S('0='+leit(3*c,2)+mitB(-3*c,'a')+STR+mitB(3*c,'a')),S(mitB(3*c,'a',1)+'='+leit(3*c,2)+durch(3*c)),S('a=x^2'),'Diese Gleichung gilt für beide Extremstellen. Setze sie in $f_a(x)$ ein.',S('y='+leit(c,3)+mitB(-3*c,'')+'\\cdot x^2\\cdot x'+Q),S('y='+term(K)),`Wegen $a>0$ ist $x\\neq 0$. Der Punkt ${faP('P','0',q)} gehört also zu keinem Extrempunkt.`],e:{k:K},graph:{...kurve(K,[-1.6,1.6]),p:[]}};
}
const BAU={A01:a01,A02:a02,A03:a03,A05:a05,B01:b01,B02:b02,B03:b03,E01:e01,E02:e02,E04:e04,F01:f01,F02:f02,F03:f03,F05:f05,F06:f06,G01:g01,G02:g02,G03:g03,G04:g04,H01:h01,H02:h02,H03:h03,H04:h04,H05:h05,C01:c01,C02:c02,C03:c03,C04:c04,D01:d01,D02:d02,D03:d03,D04:d04,D05:d05};
/* i = laufende Variante (a, b, …), damit auf einem Blatt nicht immer dieselbe Form steht */
// Auch dieselbe Gleichung kommt nur einmal vor: Unterscheiden sich zwei Funktionen nur in der Zahl ohne x, ist die Rechnung gleich
const gleich=t=>{const j=t.sol.findIndex(z=>/edingung: /.test(z));return j<0?t.q:t.typ+t.sol[j+1]};
return {types,blocks,AB,...MTR.blatt({types,BAU,grund:['T5','T13','T6','T4'],gleich,AB,passt})};
})();
if(typeof module!=='undefined')module.exports=MT;
