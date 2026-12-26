/* #7 · Lineare Funktionen (Klasse 8). 25 Kerntypen, Kennungen wie im Katalog (LF06 = Lernziel 06). Stufen von Paul freigegeben am 22.12.2026.
   Aufgabe: { typ, q (zuerst die Angaben, letzte Zeile Auftrag), sol (Zeilen), graph?, tab?, hilfen? }
   graph: { x, y (Achsen wie in MTK), g: [[m, n, Name, von, bis]], p: [[x, y, Name]], vor } – vor: 'bild' (Graph gehört zur Aufgabe), 'leer' (nur Achsen), 'karo' (Achsen ohne Zahlen)
   tab: { n: [Kopf oben, Kopf unten], x, y, leer (y-Zeile zum Ausfüllen) }
   Neue Typen immer HINTEN an die Liste types anhängen: Ihre Stelle steckt in der Blattnummer. */
var MT=(function(){
'use strict';
const TT=typeof MTT!=='undefined'?MTT:require('../../shared/terme.js');
const blocks=['Gemischt','Was ist linear?','Mit der Gleichung rechnen','Zeichnen und ablesen','Gleichung aufstellen','Zwei Geraden','Sachaufgaben'];
const types=[
  [1,'LF06','Proportionalität prüfen',['Stell dir vor, $x$ ist eine Menge und $y$ der Preis dafür. Kostet jedes Stück gleich viel?','Stell dir vor, $x$ ist eine Menge und $y$ der Preis dafür. Kostet jedes Stück gleich viel?','Was kostet $1$ kg oder $1$ Meter? Wie viel Wasser fließt in $1$ Minute? Das muss überall gleich sein.'],'Es reicht nicht, dass beide Werte wachsen. Bei $y=2x+1$ wachsen auch beide, aber $y$ ist nicht proportional zu $x$.'],
  [1,'LF12','Wertetabelle auf Linearität prüfen',['Bei einer linearen Funktion liegen alle Punkte auf einer Geraden. Was gilt dann für die Steigung zwischen zwei Punkten?','Bei einer linearen Funktion liegen alle Punkte auf einer Geraden. Was gilt dann für die Steigung zwischen zwei Punkten?','Gerundete Werte sind höchstens $0{,}5$ zu groß oder zu klein. Passt das zu den Unterschieden?'],'Achte auf die Abstände der $x$-Werte. Sind sie verschieden, reichen die Unterschiede der $y$-Werte nicht.'],
  [1,'LF15','m und n ablesen',['Welche Zahl gehört zum $x$, welche steht allein?','Welche Zahl gehört zum $x$, welche steht allein?','Welche Summanden darfst du zusammenfassen?'],'Die Reihenfolge im Term entscheidet nicht. In $6-x$ ist $m=-1$, denn $-x=-1\\cdot x$.'],
  [1,'LF18','Steigt oder fällt der Graph?','Was passiert mit $f(x)$, wenn $x$ um $1$ größer wird?','$n$ sagt nur, wo der Graph die y-Achse schneidet. Auch mit negativem $n$ kann er steigen.'],
  [2,'LF20','Funktionswert berechnen','Schreibe die Gleichung ab und lass für $x$ eine Lücke. Welche Zahl gehört hinein?','$4x$ heißt $4\\cdot x$. Für $x=5$ ist das $20$ und nicht $45$. Minus mal minus ergibt plus.'],
  [2,'LF21','Stelle berechnen','Ist hier ein x-Wert oder ein y-Wert gegeben?','Bei $f(x)=14$ ist $14$ der y-Wert. Rechne also nicht $f(14)$ aus.'],
  [2,'LF25','Punktprobe',['Welche Zahl des Punktes gehört zu $x$?','Welche Zahl des Punktes gehört zu $x$?','Zwei Dinge entscheiden: der erlaubte Bereich für $x$ und die Rechnung.'],'Der erste Wert eines Punktes ist $x$, der zweite ist $y$. Verwechsle sie nicht.'],
  [2,'LF27','Schnittpunkt mit der y-Achse',['Welchen x-Wert hat jeder Punkt auf der y-Achse?','Welchen x-Wert hat jeder Punkt auf der y-Achse?','Welcher Summand fällt weg, wenn der Punkt auf der y-Achse liegt?'],'Achte auf die Reihenfolge: Bei $S_y$ steht die $0$ vorne.'],
  [2,'LF29','Nullstelle berechnen','An der Nullstelle schneidet der Graph die x-Achse. Welchen y-Wert hat er dort?','Setze nicht $x=0$ ein. Damit bekommst du den Schnittpunkt mit der y-Achse.'],
  [3,'LF37','Wertetabelle und Graph',['Welcher y-Wert gehört zum ersten $x$ der Wertetabelle?','Welcher y-Wert gehört zum ersten $x$ der Wertetabelle?','„Gleichmäßig“ heißt: In gleichen Zeiten ändert sich der Wert immer um gleich viel.'],'Liegt ein Punkt nicht auf der Geraden, hast du dich verrechnet.'],
  [3,'LF24','Werte am Graphen ablesen','Bei $f(2)$ ist $2$ der x-Wert. Bei $f(x)=2$ ist $2$ der y-Wert.','Zähle nicht nur Kästchen. Schau nach, welche Zahl an der Achse steht.'],
  [3,'LF31','Steigung am Graphen ablesen',['Steigt oder fällt die Gerade? Daran erkennst du das Vorzeichen von $m$.','Steigt oder fällt die Gerade? Daran erkennst du das Vorzeichen von $m$.','Rechne für beide Dreiecke getrennt. Was fällt dir an den Brüchen vor dem Kürzen auf?'],'Vertausche Höhe und Breite nicht: $1$ nach rechts und $3$ nach oben ergibt $m=3$ und nicht $m=\\frac{1}{3}$.'],
  [3,'LF39','Gerade mit m und n zeichnen',['Was sagen dir $m$ und $n$ über die Gerade?','Was sagen dir $m$ und $n$ über die Gerade?','Wo auf der x-Achse beginnt das Bild? Ist die y-Achse dabei?'],'Vertausche Zähler und Nenner nicht: Eine Gerade mit $m=\\frac{1}{3}$ ist flach und nicht steil.'],
  [4,'LF41','Gleichung am Graphen bestimmen',['Welche Punkte der Geraden liegen genau auf dem Gitter?','Welche Punkte der Geraden liegen genau auf dem Gitter?','Die y-Achse fehlt im Bild. Wie findest du $n$ trotzdem?'],'Fällt die Gerade, ist $m$ negativ. Das Minus wird oft vergessen.'],
  [4,'LF42','Gleichung aus einer Wertetabelle',['Welche Zahl in $f(x)=mx+n$ kannst du ohne Rechnung finden?','Welche Zahl in $f(x)=mx+n$ kannst du ohne Rechnung finden?','Fehlt der Wert zu $x=0$, brauchst du zuerst $m$.'],'Springt $x$ um $2$, ist die Änderung von $f(x)$ noch nicht $m$. Teile sie zuerst durch $2$.'],
  [4,'LF32','Steigung aus zwei Punkten','Welche Zahlen der Punkte sind x-Werte, welche sind y-Werte?','Minus und minus ergibt plus: $2-(-4)=2+4=6$.'],
  [4,'LF45','Gleichung aus Steigung und Punkt',['In $f(x)=mx+n$ kennst du die Steigung schon. Welche Zahl fehlt noch?','In $f(x)=mx+n$ kennst du die Steigung schon. Welche Zahl fehlt noch?','Wie weit nach rechts und wie weit nach oben oder unten? Welche Zahl gehört in den Nenner?'],'Der y-Wert des Punktes ist nicht $n$, außer der Punkt liegt auf der y-Achse.'],
  [4,'LF47','Gleichung aus zwei Punkten','Für $n$ brauchst du $m$. Wie bekommst du $m$ aus zwei Punkten?','Ziehe oben und unten in derselben Reihenfolge ab: beide Male zweiter Punkt minus erster Punkt.'],
  [5,'LF55','Lage zweier Geraden',['Welche Zahl in der Gleichung bestimmt die Richtung der Geraden?','Welche Zahl in der Gleichung bestimmt die Richtung der Geraden?','Schreibe beide Geraden in derselben Form auf. Was kannst du dann vergleichen?'],'Gleiches $n$ heißt nicht parallel. Dann schneiden sich die Geraden auf der y-Achse.'],
  [5,'LF57','Schnittpunkt zeichnerisch bestimmen',['Was haben beide Geraden im Schnittpunkt gemeinsam?','Was haben beide Geraden im Schnittpunkt gemeinsam?','Je ähnlicher die Steigungen sind, desto weiter weg liegt der Schnittpunkt.'],'Zeichne mit dem Lineal und lang genug. Schon eine leicht schiefe Gerade verschiebt den Schnittpunkt.'],
  [5,'LF59','Schnittpunkt berechnen','Der Schnittpunkt liegt auf beiden Geraden. Was gilt dort für die beiden y-Werte?','Mit $x$ bist du noch nicht fertig. Zum Schnittpunkt gehört auch der y-Wert.'],
  [6,'LF63','m und n im Alltag deuten',['Welche der beiden Zahlen wird mit der Zeit multipliziert?','Welche der beiden Zahlen wird mit der Zeit multipliziert?','Was ist zur neuen Startzeit schon da? Regnet, fährt oder lädt es danach schneller oder gleich schnell weiter?'],'$n$ und $m$ haben verschiedene Einheiten, zum Beispiel „cm“ und „cm pro Stunde“.'],
  [6,'LF64','Gleichung aus einem Text',['Welche Zahl gilt nur einmal, welche für jede Stunde, jeden Tag oder jede Seite?','Welche Zahl gilt nur einmal, welche für jede Stunde, jeden Tag oder jede Seite?','Die Änderung ist für mehrere Minuten oder Stunden angegeben. Du brauchst sie für eine.'],'Nicht jede Zahl im Text gehört in die Gleichung. Wird es weniger, ist $m$ negativ.'],
  [6,'LF66','Zielwert erreichen',['Welche Zahl im Text soll am Ende herauskommen? Ist das ein x-Wert oder ein y-Wert?','Welche Zahl im Text soll am Ende herauskommen? Ist das ein x-Wert oder ein y-Wert?','Ab welcher Uhrzeit zählst du die Zeit? Wie viel ist dann schon geschafft?'],'Gibt es einen Anfangswert, darfst du den Zielwert nicht einfach durch $m$ teilen.'],
  [6,'LF74','Zwei Angebote vergleichen','Achte auf zwei Dinge: Was zahlst du schon am Anfang? Wie schnell wird es dann teurer?','Wer pro Stunde oder pro Kilometer weniger verlangt, ist nicht sofort günstiger. Die Grundgebühr zählt mit.']
].map(([block,id,name,tip,trap],i)=>({block,id,name,tip,trap,choice:blocks.length+i,kern:true}));
const byId=Object.fromEntries(types.map(t=>[t.id,t])), KERN=types.map(t=>t.id);
/* Bis zu 100 Auswahlen × 3 Stufen × 4 Längen × 829 Varianten. Ein Taschenrechner wird hier nie gebraucht. */
const VAR=829,CNT=[4,6,8,12];
const encode=({choice,d,c,seed})=>String(((choice*3+d)*4+c)*VAR+seed).padStart(6,'0');
function decode(code){
  if(!/^\d{6}$/.test(code))return null;
  const n=Math.floor(+code/VAR),choice=Math.floor(n/12);
  return choice<blocks.length+types.length?{choice,d:Math.floor(n/4)%3,c:n%4,seed:+code%VAR}:null;
}

/* ---- Schreibhilfen ---- */
const S=s=>'$'+s+'$', rund=v=>+v.toFixed(9), nz=(R,m)=>R.sign()*R.int(1,m), glatt=(v,k=2)=>Math.abs(v*10**k-Math.round(v*10**k))<1e-7, ganz=v=>glatt(v,0);
const Z=v=>String(+v.toFixed(6)||0).replace('.','{,}');                         // Dezimalzahl
function zn(v){for(let d=1;d<=200;d++)if(ganz(v*d))return [Math.round(v*d),d];throw Error('kein Bruch '+v)}
const B=v=>{const [z,n]=zn(v);return n===1?String(z||0):(z<0?'-':'')+'\\frac{'+Math.abs(z)+'}{'+n+'}'};   // Bruch
const eu=v=>ganz(v)?Z(v):v.toFixed(2).replace('.','{,}');                       // 7,50 (€)
const kl=(v,F=Z)=>v<0?'('+F(v)+')':F(v);                                        // negative Zahl in Klammern
const pm=(v,F=Z)=>(v<0?'-':'+')+F(Math.abs(v));
const mx=(m,F=Z,x='x')=>m===1?x:m===-1?'-'+x:F(m)+x;
const term=(m,n,F=Z,x='x')=>m?mx(m,F,x)+(n?pm(n,F):''):F(n);
const ein=(m,n,x,F=Z)=>(m===1?F(x):m===-1?'-'+kl(x,F):F(m)+'\\cdot '+kl(x,F))+(n?pm(n,F):'');            // Zahl x eingesetzt
const STR='\\quad |',P=(n,x,y,F=Z)=>S(n+'('+F(x)+'|'+F(y)+')'), fr=(a,b)=>'\\dfrac{'+a+'}{'+b+'}';
const f1=(m,n,F=Z,name='f')=>S(name+'(x)='+term(m,n,F));
/* m·x + n = w Zeile für Zeile lösen; Brüche: mal Kehrwert */
function loese(m,n,w,F=Z,v='x'){
  const l=[],r=rund(w-n),x=rund(r/m);
  if(n)l.push(S(term(m,n,F,v)+'='+F(w)+STR+pm(-n,F)));
  if(m!==1){
    const [z,q]=zn(m);
    l.push(S(mx(m,F,v)+'='+F(r)+STR+(m===-1?'\\cdot (-1)':F===B&&q>1?'\\cdot '+kl(q/z,B):'{:}\\,'+kl(m,F))));
  }
  return l.concat(S(v+'='+F(x)));
}
/* Funktionswert Zeile für Zeile */
const wert=(m,n,x,F=Z,name='f')=>{
  const a=S(name+'('+F(x)+')='+ein(m,n,x,F)),y=rund(m*x+n),p=rund(m*x);
  return [a,...(n&&Math.abs(m)!==1||n&&m===-1&&x<0?[S(name+'('+F(x)+')='+F(p)+pm(n,F))]:[]),S(name+'('+F(x)+')='+F(y))].filter((s,i,l)=>s!==l[i-1]);
};
/* Steigung aus zwei Punkten. Zuerst steht immer die Formel da, dann die Zahlen (Paul, 26.12.2026) */
const FORMEL=S('m=\\dfrac{y_2-y_1}{x_2-x_1}');
function steigung(x1,y1,x2,y2,F=Z){
  const o=rund(y2-y1),u=rund(x2-x1),m=rund(o/u);
  const fertig=F===B&&ganz(o)&&ganz(u)&&o>0&&u>1&&ggt(o,u)===1;   // der Bruch ist schon das Ergebnis
  return [FORMEL,S('m='+fr(F(y2)+'-'+kl(y1,F),F(x2)+'-'+kl(x1,F))),...(u!==1?[S('m='+fr(F(o),F(u)))]:[]),...(fertig?[]:[S('m='+F(m))])];
}
/* n aus Punkt und Steigung */
function nAus(name,m,x,y,F=Z,f='f'){
  const p=rund(m*x),n=rund(y-p);
  return [`Setze ${P(name,x,y,F)} in ${S(f+'(x)='+mx(m,F)+'+n')} ein.`,...(m===1||m===-1&&x>0?[]:[S(F(y)+'='+(m===-1?'-'+kl(x,F):F(m)+'\\cdot '+kl(x,F))+'+n')]),S(F(y)+'='+F(p)+'+n'+STR+pm(-p,F)),S('n='+F(n))];
}
const teile=(l,x)=>l.map((y,i)=>S(fr(Z(y),Z(x[i]))+'='+Z(y/x[i])));
const achse=(min,max,z={})=>({min,max,...z}),K5={x:achse(-5,5),y:achse(-5,5)};

/* ---------------- Was ist linear? ---------------- */
function d06(R,d,i){
  const kopf='In der Wertetabelle ist jedem $x$ ein $y$ zugeordnet. Prüfe, ob $y$ proportional zu $x$ ist. Gib die Gleichung an, wenn das stimmt.';
  if(d===2){
    const L=R.pick([['Auf einer Preistafel stehen Preise für Äpfel.','Der Preis soll proportional zum Gewicht sein, aber ein Preis ist falsch.','kg','€',[1.5,2.5,3.5],x=>`Der Preis für ${S(x)} kg ist falsch.`,'Preis pro Kilogramm'],
      ['Auf einer Preistafel stehen Preise für Stoff.','Der Preis soll proportional zur Länge sein, aber ein Preis ist falsch.','Meter','€',[4.5,6.5,7.5,8.5],x=>`Der Preis für ${S(x)} Meter ist falsch.`,'Preis pro Meter'],
      ['Ein Wasserhahn läuft gleichmäßig. Jemand notiert, wie viel Wasser geflossen ist.','Die Wassermenge soll proportional zur Zeit sein, aber ein Wert ist falsch.','Minuten','Liter',[6,7,8,9,12],x=>`Die Wassermenge nach ${S(x)} Minuten ist falsch.`,'Wert pro Minute'],
      ['Auf einem Farbeimer steht, für welche Fläche die Farbe reicht.','Die Fläche soll proportional zur Farbmenge sein, aber ein Wert ist falsch.','Liter','m²',[6,7,8,9],x=>`Die Fläche für ${S(x)} Liter ist falsch.`,'Wert pro Liter']]);
    const m=R.pick(L[4]),x=R.shuffle([2,3,4,5,6,8,10]).slice(0,4).sort((a,b)=>a-b),j=R.int(0,3),f=x[j],e=R.pick([-1,1])*(L[3]==='€'?.5:1)*R.int(1,2);
    if(![2,4,5,8,10].includes(f)||!glatt((m*f+e)/f))return null;
    const y=x.map((v,k)=>m*v+(k===j?e:0)),F=L[3]==='€'?eu:Z;
    return {q:`${L[0]} ${L[1]} Finde ihn und berichtige ihn.`,tab:{n:[L[2],L[3]],x,y,geld:L[3]==='€'},sol:[...teile(y,x),`Der ${L[6]} ist sonst immer ${S(F(m))} ${L[3]}. Nur bei ${S(f)} ${{Meter:'Metern',Liter:'Litern'}[L[2]]||L[2]} passt er nicht.`,S(Z(m)+'\\cdot '+f+'='+Z(m*f)),`${L[5](f)} Richtig sind ${S(F(m*f))} ${L[3]}.`]};
  }
  const ja=i%2,x=d?[0,...R.shuffle([2,4,5,8,10]).slice(0,3).sort((a,b)=>a-b)]:R.shuffle([1,2,4,5,10]).slice(0,3).sort((a,b)=>a-b),m=d?R.pick([.5,1.5,2.5,3.5,4.5]):R.int(2,9);
  const art=d&&!ja?R.int(0,1):0,c=ja?0:R.int(1,5),j=x.length-1,y=x.map((v,k)=>m*v+(art?(k===j?c:0):c));
  if(!ja&&!y.every((v,k)=>!x[k]||glatt(v/x[k])))return null;
  const w=x[0]===0?[`Zu ${S('x=0')} gehört ${S('y='+Z(y[0]))}. ${y[0]?'Bei einer proportionalen Zuordnung müsste dort $0$ stehen.':'Das passt.'}`]:[];
  return {q:kopf,tab:{n:['x','y'],x,y},sol:[...w,...teile(y.filter((_,k)=>x[k]),x.filter(Boolean)),ja?`Der Quotient ist immer ${S(Z(m))}.`:'Die Quotienten sind nicht alle gleich.',ja?`Ja, $y$ ist proportional zu $x$. Die Gleichung ist ${S('y='+Z(m)+'x')}.`:'Nein, $y$ ist nicht proportional zu $x$.']};
}
function d12(R,d,i){
  const ja=i%2,kopf='Prüfe, ob die Wertetabelle zu einer linearen Funktion gehört.';
  if(!d){
    const a=R.int(0,3),m=nz(R,6),s=R.int(-5,12),e=ja?0:R.pick([-2,-1,1,2]),D=[m,m,m];if(!ja)D[R.int(0,2)]+=e;
    const y=[s];D.forEach(v=>y.push(y.at(-1)+v));if(D.includes(0))return null;
    return {q:kopf,tab:{n:['x','y'],x:[0,1,2,3].map(v=>v+a),y},sol:['$x$ wächst immer um $1$. Berechne jedes Mal die Änderung $y_2-y_1$.',...D.map((v,k)=>S(y[k+1]+'-'+kl(y[k])+'='+v)),ja?`$y$ ändert sich immer um ${S(m)}.`:'$y$ ändert sich nicht immer gleich.',ja?`Ja, die Wertetabelle gehört zu einer linearen Funktion. Die Steigung ist ${S('m='+m)}.`:'Nein, die Wertetabelle gehört nicht zu einer linearen Funktion.']};
  }
  if(d===1){
    const D=R.shuffle([1,2,3,4]).slice(0,3),x=[R.int(-4,0)];D.forEach(v=>x.push(x.at(-1)+v));
    const m=nz(R,4),M=[m,m,m];if(!ja)M[R.int(0,2)]+=R.sign();if(M.includes(0))return null;
    const y=[R.int(-6,9)];D.forEach((v,k)=>y.push(y.at(-1)+v*M[k]));
    return {q:kopf+' Achte auf die Abstände der $x$-Werte.',tab:{n:['x','y'],x,y},sol:['Die $x$-Werte haben verschiedene Abstände. Berechne deshalb jedes Mal die Steigung:',FORMEL,...D.map((v,k)=>S(fr(y[k+1]+'-'+kl(y[k]),x[k+1]+'-'+kl(x[k]))+'='+M[k])),ja?`Ja, die Wertetabelle gehört zu einer linearen Funktion. Die Steigung ist überall ${S('m='+m)}.`:'Nein, die Steigungen sind nicht alle gleich. Die Wertetabelle gehört nicht zu einer linearen Funktion.']};
  }
  const L=R.pick([['Wasser läuft gleichmäßig in eine Wanne.','abgelesen','Minuten','Liter'],['Ein Förderband schüttet gleichmäßig Sand auf einen Haufen.','gewogen','Minuten','kg'],['Eine Pumpe füllt gleichmäßig ein Becken.','abgelesen','Minuten','Liter']]);
  const q=R.pick([3,3,6]),p=R.int(q===3?4:7,q===3?29:41),x=R.pick([[1,2,3,4],[2,4,6,8],[2,3,5,6]]);if(p%3===0||q===6&&p%2===0)return null;
  const w=x.map(v=>v*p/q),y=w.map(Math.round),D=y.slice(1).map((v,k)=>v-y[k]),St=y.slice(1).map((v,k)=>(v-y[k])/(x[k+1]-x[k]));
  if(w.some(v=>Math.abs(v%1-.5)<.01)||new Set(St).size<2||x[2]-x[1]!==x[1]-x[0]||x[3]-x[2]!==x[1]-x[0])return null;
  const passt=i%3!==0,g=passt?p:p+R.pick([-1,1])*(q===3?2:5),G=ggt(g,q);if(g<=0||G>1)return null;
  const u=x.map(v=>v*g/q),un=u.map(Math.round);if(u.some(v=>Math.abs(v%1-.5)<.01)||!passt&&un.filter((v,k)=>v!==y[k]).length<3)return null;
  return {q:`${L[0]} Alle Werte sind auf ganze ${L[3]} gerundet. Prüfe zuerst, ob die gerundeten Werte genau auf einer Geraden liegen. Prüfe dann, ob die Funktion ${S('f(x)='+'\\frac{'+g+'}{'+q+'}x')} zu den Messwerten passt.`,tab:{n:[L[2],L[3]],x,y},
    sol:[...D.map((v,k)=>S(y[k+1]+'-'+y[k]+'='+v)),'Die Änderungen sind nicht alle gleich. Die gerundeten Werte liegen also nicht genau auf einer Geraden.',
      ...x.map((v,k)=>S('f('+v+')=\\frac{'+g+'}{'+q+'}\\cdot '+v+(glatt(u[k],1)?'=':'\\approx ')+Z(+u[k].toFixed(1)))),
      `Gerundet sind das ${un.slice(0,3).map(S).join(', ')} und ${S(un[3])}.`,passt?'Die Funktion passt. Die kleinen Abweichungen entstehen nur durch das Runden.':'Die Funktion passt nicht. Die Abweichungen sind zu groß, sie kommen nicht vom Runden.']};
}
function ggt(a,b){return b?ggt(b,a%b):Math.abs(a)}
function d15(R,d,i){
  if(!d){const m=nz(R,9),n=nz(R,9);if(Math.abs(m)===1||m===n)return null;
    return {q:'Gib die Steigung $m$ und den y-Achsenabschnitt $n$ an.\n'+f1(m,n),sol:[`Vor dem $x$ steht ${S(m)}.`,`Ohne $x$ steht ${S(n)}.`,S('m='+m)+' und '+S('n='+n)]}}
  if(d===1){const m=i%2?R.sign():nz(R,8)/2,n=nz(R,9);if(m===n)return null;
    return {q:'Gib die Steigung $m$, den y-Achsenabschnitt $n$ und den Schnittpunkt $S_y$ mit der y-Achse an.\n'+S('f(x)='+n+(m<0?'-':'+')+mx(Math.abs(m))),
      sol:[f1(m,n),...(Math.abs(m)===1?[S('f(x)='+m+'\\cdot x'+pm(n))]:[]),S('m='+Z(m))+' und '+S('n='+n),S('S_y(0|'+n+')')]}}
  const [p,q]=R.pick([[2,4],[2,6],[3,6],[2,3],[4,8],[5,10],[3,4]]),a=nz(R,p-1)/p,b=nz(R,q-1)/q,m=rund(a+b),n1=nz(R,9),n2=nz(R,9),n=n1+n2,N=p*q/ggt(p,q);
  if(!m||!n||zn(a)[1]!==p||zn(b)[1]!==q||zn(m)[1]>12)return null;
  const roh=(v)=>'\\frac{'+Math.abs(Math.round(v*N))+'}{'+N+'}x',z2=S('f(x)='+(a<0?'-':'')+roh(a)+(b<0?'-':'+')+roh(b)+pm(n));
  return {q:'Fasse zuerst zusammen. Gib dann die Steigung $m$ und den y-Achsenabschnitt $n$ an.\n'+S('f(x)='+mx(a,B)+pm(n1)+(b<0?'-':'+')+mx(Math.abs(b),B)+pm(n2)),
    sol:[S('f(x)='+mx(a,B)+(b<0?'-':'+')+mx(Math.abs(b),B)+pm(n1)+pm(n2)),z2,f1(m,n,B),S('m='+B(m))+' und '+S('n='+n)]};
}
function d18(R,d){
  const art=m=>m>0?'steigt':m<0?'fällt':'verläuft waagerecht',vz=m=>m>0?'positiv':'negativ';
  if(d===2){
    const p=R.int(2,4),a=R.int(1,5)*R.pick([1,1,-1]),q=-p*a,n=nz(R,9),k=S('m='+p+'a'+pm(q)),w=x=>`Für ${S('a='+x)} ist ${S('m='+p+'\\cdot '+kl(x)+pm(q)+'='+(p*x+q))}, also ${vz(p*x+q)}. Der Graph ${art(p*x+q)}.`;
    return {q:`Die Steigung der Funktion $f$ hängt von der Zahl $a$ ab. Setze zuerst ${S('a='+(a+1))} und dann ${S('a='+(a-1))} ein. Entscheide jeweils, ob der Graph steigt oder fällt. Berechne danach, für welches $a$ der Graph waagerecht verläuft. Gib zum Schluss an, für welche $a$ er steigt und für welche er fällt.\n`+S('f(x)=('+p+'a'+pm(q)+')x'+pm(n)),
      hilfen:[`Die Zahl vor dem $x$ ist die Steigung. Hier ist das die ganze Klammer ${S(p+'a'+pm(q))}.`,`Setze für $a$ eine Zahl ein, zum Beispiel ${S(a+1)}. Ist die Klammer dann positiv oder negativ?`,`Waagerecht heißt Steigung $0$. Löse also ${S(p+'a'+pm(q)+'=0')}.`,'Prüfe je eine Zahl links und rechts von deinem Ergebnis.'],
      sol:[`Die Steigung ist ${k}.`,w(a+1),w(a-1),'Waagerecht ist der Graph, wenn die Steigung $0$ ist.',...loese(p,q,0,Z,'a'),`Der Graph steigt für ${S('a>'+a)}, verläuft waagerecht für ${S('a='+a)} und fällt für ${S('a<'+a)}.`]};
  }
  const namen=['f','g','h'],M=d?R.shuffle([0,R.sign(),nz(R,9)/2]):R.shuffle([R.int(2,7),-R.int(2,7)]),N=M.map(()=>nz(R,9));
  if(new Set(M).size<M.length)return null;
  return {q:`Entscheide für jede Funktion, ob der Graph steigt${d?', fällt oder waagerecht verläuft':' oder fällt'}. Begründe mit der Steigung $m$.\n`+M.map((m,k)=>f1(m,N[k],Z,namen[k])).join('\n'),
    sol:[...M.map((m,k)=>m?`Bei ${S(namen[k])} ist ${S('m='+Z(m))}, also ${vz(m)}.`:`${S(namen[k]+'(x)=0\\cdot x'+pm(N[k]))}, also ist ${S('m=0')}.`),...M.map((m,k)=>`Der Graph von ${S(namen[k])} ${art(m)}.`)]};
}
/* ---------------- Mit der Gleichung rechnen ---------------- */
function d20(R,d){
  const q=(t,x)=>`Berechne den Funktionswert ${S('f('+x+')')}.\n`+S('f(x)='+t);
  if(d===2){
    const [p,s]=R.pick([[2,3],[1,3],[3,2],[1,2],[4,3],[3,4]]),x=(2*R.int(0,4)+1)/2*R.pick([1,1,-1]),a=nz(R,6),m=p/s*R.pick([1,1,-1]),r=R.pick([1/2,1/3,-1/2,3/2,-1/3,1/4]),v=rund(x-a),t=rund(m*v),y=rund(t+r);
    if(ganz(v)||zn(t)[1]>4||zn(y)[1]>6||!t)return null;
    const h='f('+B(x)+')=';
    return {q:q(B(m)+'\\cdot (x'+pm(-a)+')'+pm(r,B),B(x)),sol:[S(h+B(m)+'\\cdot ('+B(x)+pm(-a)+')'+pm(r,B)),S(h+B(m)+'\\cdot '+kl(v,B)+pm(r,B)),S(h+B(t)+pm(r,B)),S(h+B(y))]};
  }
  const m=d?nz(R,9)/2:R.int(2,9)*R.pick([1,1,-1]),n=nz(R,9),x=d?-R.int(2,8):R.int(2,9);if(Math.abs(m)===1)return null;
  return {q:q(term(m,n),x),sol:wert(m,n,x)};
}
function d21(R,d,i){
  if(d===2){
    const c=nz(R,9),w=c+nz(R,5);if(!w)return null;
    const A=[`Setze ${S('f(x)='+c)} ein.`,S('0\\cdot x'+pm(c)+'='+c+STR+pm(-c)),S('0\\cdot x=0'),'Das stimmt für jede Zahl $x$.'],N=[`Setze ${S('f(x)='+w)} ein.`,S('0\\cdot x'+pm(c)+'='+w+STR+pm(-c)),S('0\\cdot x='+(w-c)),'Das stimmt für keine Zahl $x$.'],alle=i%2;
    const e=[`${S('f(x)='+c)} gilt für alle $x$.`,`${S('f(x)='+w)} gilt für kein $x$.`];
    return {q:`Bestimme alle Stellen $x$ mit ${S('f(x)='+(alle?c:w))} und danach alle Stellen $x$ mit ${S('f(x)='+(alle?w:c))}. Begründe deine Antworten.\n`+S('f(x)=0\\cdot x'+pm(c)),sol:alle?[...A,...N,...e]:[...N,...A,e[1],e[0]]};
  }
  const m=d?-R.pick([.5,1.5,2.5,.2,.4]):R.int(2,9),n=nz(R,9),x=d?nz(R,8):R.int(2,9),w=rund(m*x+n);if(!glatt(w,1)||w===n)return null;
  return {q:`Berechne die Stelle $x$, an der ${S('f(x)='+Z(w))} gilt.\n`+f1(m,n),sol:[S('f(x)='+Z(w)),...loese(m,n,w),`Die Stelle ist ${S('x='+x)}.`]};
}
function d25(R,d,i){
  if(d===2){
    const m=R.pick([1,3,-1,-3])/R.pick([2,4]),n=nz(R,5)/2,b=R.pick([4,5,6]),f=x=>rund(m*x+n),[x1,x2]=R.shuffle([1,2,3,4]).slice(0,2),x3=b+R.int(1,3),e=R.pick([.5,-.5,1,-1,.25]),namen=R.shuffle(['P','Q','R']);
    const pk=[[x1,f(x1),1],[x2,rund(f(x2)+e),0],[x3,f(x3),2]].map((p,k)=>[namen[k],...p]).sort((u,v)=>u[0]<v[0]?-1:1);
    return {q:`Die Funktion $f$ gilt nur für ${S('0\\le x\\le '+b)}. Prüfe durch eine Rechnung, welche der Punkte ${pk.map(([a,x,y])=>P(a,x,y,B)).join(', ').replace(/, (?=[^,]*$)/,' und ')} auf dem Graphen von $f$ liegen.\n`+f1(m,n,B),
      sol:[...pk.flatMap(([a,x,y,k])=>k===2?[`Bei ${S(a)} ist ${S('x='+x)}. Das liegt nicht zwischen $0$ und ${S(b)}.`]:[S('f('+x+')='+ein(m,n,x,B)+'='+B(f(x))),k?`${S(a)} liegt auf dem Graphen.`:`Der y-Wert von ${S(a)} ist aber ${S(B(y))}.`]),`Nur ${S(pk.find(p=>p[3]===1)[0])} liegt auf dem Graphen von $f$.`]};
  }
  const ja=i%2,m=nz(R,6),n=nz(R,9),x=d?-R.int(1,6):R.int(1,8),w=m*x+n,y=ja?w:w+R.pick([-2,-1,1,2]);if(Math.abs(m)===1||w===y&&!ja)return null;
  return {q:`Prüfe durch eine Rechnung, ob der Punkt $P$ auf dem Graphen von $f$ liegt.\n`+f1(m,n)+' und '+P('P',x,y),
    sol:[...wert(m,n,x),ja?`Der y-Wert von $P$ ist auch ${S(y)}.`:`Der y-Wert von $P$ ist ${S(y)}, nicht ${S(w)}.`,ja?'Ja, der Punkt $P$ liegt auf dem Graphen von $f$.':'Nein, der Punkt $P$ liegt nicht auf dem Graphen von $f$.']};
}
function d27(R,d){
  const kopf='Bestimme den Schnittpunkt $S_y$ des Graphen mit der y-Achse.';
  if(!d){const m=nz(R,9),n=nz(R,9);if(Math.abs(m)===1)return null;return {q:kopf+'\n'+f1(m,n),sol:[S('f(0)='+ein(m,n,0)),S('f(0)='+n),S('S_y(0|'+n+')')]}}
  if(d===1){const q=R.int(2,6),a=nz(R,9),n=nz(R,6),z=q*n;if(ggt(a,q)>1||Math.abs(a)===1)return null;
    return {q:kopf+'\n'+S('f(x)='+fr(a+'x'+pm(z),q)),sol:[S('f(0)='+fr(a+'\\cdot 0'+pm(z),q)),S('f(0)='+fr(z,q)),S('f(0)='+n),S('S_y(0|'+n+')')]}}
  const k=R.int(1,4),l=R.int(1,3),n=nz(R,5),c=(k+l)*n,a=nz(R,5),K=k===1?'':k,L=l===1?'':l;
  return {q:'Eine Gerade hat die Gleichung '+S(K+'y'+(a<0?'-':'+')+mx(Math.abs(a))+'='+c+'-'+L+'y')+'.\nBestimme den Schnittpunkt $S_y$ der Geraden mit der y-Achse.',
    sol:[`Setze ${S('x=0')} ein.`,S(K+'y'+(a<0?'-':'+')+Math.abs(a)+'\\cdot 0='+c+'-'+L+'y'),S(K+'y='+c+'-'+L+'y'+STR+'+'+L+'y'),S((k+l)+'y='+c+STR+'{:}\\,'+(k+l)),S('y='+n),S('S_y(0|'+n+')')]};
}
function d29(R,d){
  const kopf='Berechne die Nullstelle der Funktion $f$.',e=(x,F=Z)=>`Die Nullstelle ist ${S('x='+F(x))}.`;
  if(d===2){
    const a=nz(R,6),b=nz(R,6),c=nz(R,12),n=a*b+c,x=-n/a;if(Math.abs(a)===1||!n||ganz(x)||zn(x)[1]>6)return null;
    return {q:kopf+' Gib das Ergebnis als Bruch an.\n'+S('f(x)='+a+'\\cdot (x'+pm(b)+')'+pm(c)),sol:[S('f(x)=0'),S(a+'\\cdot (x'+pm(b)+')'+pm(c)+'=0'),S(a+'x'+pm(a*b)+pm(c)+'=0'),...loese(a,n,0,(v)=>B(v)),e(x,B)]};
  }
  const [p,q]=d?R.pick([[1,2],[2,3],[3,4],[1,3],[3,2],[2,5],[1,4]]):[R.int(2,9),1],x=d?p*R.int(1,4)*q/ggt(p,1)*R.sign():nz(R,8),m=p/q*(d?R.sign():1);
  const n=rund(-m*x);if(Math.abs(x)>12||Math.abs(n)>15||!ganz(n)||!n)return null;
  return {q:kopf+'\n'+f1(m,n,B),sol:[S('f(x)=0'),...loese(m,n,0,B),e(x)]};
}
/* ---------------- Zeichnen und ablesen ---------------- */
function d37(R,d){
  if(d===2){
    const L=R.pick([['Wasser läuft gleichmäßig aus einem Tank. Die Wertetabelle zeigt, wie viel Liter noch im Tank sind.','Minuten','Liter',10,100,()=>-R.int(5,11)*10,()=>R.int(45,60)*10],['Ein Löschteich wird leer gepumpt. Die Pumpe arbeitet gleichmäßig. Die Wertetabelle zeigt, wie viel Wasser noch im Teich ist.','Stunden','m³',2,100,()=>-R.int(5,11)*10,()=>R.int(45,60)*10],['Eine Wandergruppe steigt gleichmäßig auf einen Berg. Die Wertetabelle zeigt ihre Höhe über dem Meeresspiegel.','Minuten','Meter',20,100,()=>R.int(5,10)*10,()=>R.int(10,20)*10]]);
    const h=L[3],D=L[5](),s=L[6](),x=[0,1,2,3,4].map(k=>k*h),r=x.map((_,k)=>s+k*D),j=R.int(1,3),e=R.pick([-20,-10,10,20]),y=r.map((v,k)=>v+(k===j?e:0));if(r.some(v=>v<0||v>620)||Math.abs(D)<=20)return null;
    const Dn=y.slice(1).map((v,k)=>v-y[k]);
    return {q:`${L[0]} Ein Wert wurde falsch notiert. Finde und berichtige ihn. Beschrifte dann die Achsen passend und zeichne den Graphen.`,tab:{n:[L[1],L[2]],x,y},
      sol:[...Dn.map((v,k)=>S(y[k+1]+'-'+y[k]+'='+v)),`Meistens ist die Änderung ${S(D)}. Der Wert nach ${S(x[j])} ${L[1]} passt nicht.`,S(r[j-1]+pm(D)+'='+r[j]),S(r[j]+pm(D)+'='+r[j+1]),`Nach ${S(x[j])} ${L[1]} sind es ${S(r[j])} ${L[2]}.`,`Passende Einteilung: ${S(1)} cm für ${S(h)} ${L[1]} und ${S(1)} cm für ${S(100)} ${L[2]}.`],
      graph:{x:achse(0,5*h,{step:h,box:2,name:L[1]}),y:achse(0,Math.ceil(Math.max(...r)/100)*100,{step:100,box:2,name:L[2]}),g:[[D/h,s,'',0,4*h]],p:x.map((v,k)=>[v,r[k]]),vor:'karo'}};
  }
  const m=d?R.pick([-1.5,-.5,.5,1.5,-1,1]):R.pick([-3,-2,-1,1,2,3]),n=d?R.int(-4,4):R.int(m<0?1:-4,m<0?8:4),x=d?[-2,0,2,4]:[0,1,2,3],y=x.map(v=>m*v+n);
  if(!n||y.some(v=>d?Math.abs(v)>5:v<-4||v>8)||Math.max(...y)-Math.min(...y)>10)return null;
  return {q:(d?`Die Funktion $f$ gilt nur für ${S('-2\\le x\\le 4')}. `:'')+'Fülle die Wertetabelle aus und zeichne den Graphen von $f$.\n'+f1(m,n),tab:{n:['x','f(x)'],x,y,leer:1},
    sol:[...x.map((v,k)=>S('f('+v+')='+ein(m,n,v)+'='+Z(y[k]))),d?'Verbinde die Punkte. Zeichne nicht über die beiden Endpunkte hinaus.':'Trage die Punkte ein und zeichne die Gerade.'],
    graph:{x:achse(d?-3:-1,5),y:achse(Math.min(-1,...y)-(d?0:1),Math.max(1,...y)+1),g:[[m,n,'',...(d?[-2,4]:[])]],p:x.map((v,k)=>[v,y[k]]),vor:'leer'}};
}
function d24(R,d){
  let m,n,xs,A,Bb,ach,a,b;
  if(!d){m=R.pick([1,2,-1,-2,.5]);n=m<0?R.int(4,6):R.int(0,3);ach={x:achse(0,6),y:achse(0,7)};xs=[0,1,2,3,4,5,6].filter(x=>ganz(m*x+n)&&m*x+n>=0&&m*x+n<=7)}
  else if(d===1){m=R.pick([1.5,-1.5,.5,-.5,2,-2]);n=nz(R,3);ach=K5;xs=[-4,-3,-2,-1,0,1,2,3,4].filter(x=>ganz(m*x+n)&&Math.abs(m*x+n)<=5)}
  else {m=R.pick([1,2])/3*R.sign();n=m<0?R.int(3,4):1;ach={x:achse(0,6,{box:2}),y:achse(0,5,{box:2})};xs=[0,3,6].filter(x=>m*x+n>=0&&m*x+n<=5)}
  const f=x=>rund(m*x+n);
  if(xs.length<(d===2?2:4))return null;
  if(d===2){[A,Bb]=xs;a=R.pick([1,2,4,5]);b=R.pick([1.5,3,4.5,6].filter(x=>glatt(m*x+n,0)||ganz(2*f(x))));if(b===undefined||f(a)<0||f(a)>5||f(b)<0||xs.includes(b)||a===b)return null}
  else {[A,Bb]=R.shuffle(xs).slice(0,2).sort((u,v)=>u-v);const r=R.shuffle(xs.filter(x=>x!==A&&x!==Bb));[a,b]=r;if(!b)return null}
  const yb=f(b),ya=f(a),bild={...ach,g:[[m,n,'f']],p:[[A,f(A),'A'],[Bb,f(Bb),'B']],vor:'bild',loes:[[a,ya],[b,yb]]};
  if(d<2)return {q:`Lies am Graphen von $f$ den Funktionswert ${S('f('+a+')')} ab. Lies dann die Stelle $x$ mit ${S('f(x)='+yb)} ab.`,graph:bild,
    sol:[a?`Gehe bei ${S('x='+a)} senkrecht zum Graphen und dann waagerecht zur y-Achse. Dort steht ${S(ya)}.`:`Bei ${S('x=0')} schneidet der Graph die y-Achse auf der Höhe ${S(ya)}.`,yb?`Gehe bei ${S('y='+yb)} waagerecht zum Graphen und dann senkrecht zur x-Achse. Dort steht ${S(b)}.`:`Bei ${S('y=0')} schneidet der Graph die x-Achse. Dort steht ${S(b)}.`,`${S('f('+a+')='+ya)}. Die gesuchte Stelle ist ${S('x='+b)}.`]};
  const lo=Math.floor(ya*2)/2,nah=ya-lo<.25?lo:lo+.5,rd=Z(+ya.toFixed(1));
  return {q:`Zwei Kästchen sind eine Einheit. Lies am Graphen von $f$ den Funktionswert ${S('f('+a+')')} auf eine Nachkommastelle genau ab. Lies dann die Stelle $x$ mit ${S('f(x)='+Z(yb))} ab. Welchen der beiden Werte kannst du genau ablesen? Begründe.`,graph:bild,
    sol:[`Bei ${S('x='+a)} liegt der Graph zwischen den Höhen ${S(Z(lo))} und ${S(Z(lo+.5))}, etwas näher an ${S(Z(nah))}. Du liest ungefähr ${S(rd)} ab.`,`Bei ${S('y='+Z(yb))} trifft der Graph genau eine Kreuzung im Karo. Darunter steht ${S(Z(b))}.`,`${S('f('+a+')\\approx '+rd)}. Die gesuchte Stelle ist ${S('x='+Z(b))}.`,'Nur die Stelle ist genau ablesbar, weil der Graph dort durch eine Kreuzung im Karo geht.']};
}
const gang=(b,h)=>`${S(b)} nach rechts und ${S(Z(Math.abs(h)))} nach ${h<0?'unten':'oben'}`;
function d31(R,d){
  if(d===2){
    const u=R.int(1,3),h=nz(R,3),k=R.int(2,3),n=h>0?R.int(0,2):R.int(7,10),x=[0,u,u+k*u],y=[n,n+h,n+h+k*h],a=h/u,m=B(a),st=(p,q)=>fr(y[q]+'-'+y[p],x[q]+'-'+x[p]);
    if(y[2]<0||y[2]>11||x[2]>9||u===1)return null;
    return {q:`Auf der Geraden liegen die Punkte ${P('A',x[0],y[0])}, ${P('B',x[1],y[1])} und ${P('C',x[2],y[2])}. Berechne die Steigung mit dem Steigungsdreieck von $A$ nach $B$ und mit dem Steigungsdreieck von $B$ nach $C$. Erkläre, warum beide Ergebnisse gleich sind.`,
      sol:[FORMEL,'Von $A$ nach $B$: '+S('m='+st(0,1)+'='+m),'Von $B$ nach $C$: '+S('m='+st(1,2)+'='+m),`Das zweite Dreieck ist ${S(k)}-mal so breit und ${S(k)}-mal so hoch. Der Faktor ${S(k)} kürzt sich weg.`,`Beide Dreiecke ergeben ${S('m='+m)}. Die Größe des Steigungsdreiecks ändert die Steigung nicht.`],
      graph:{x:achse(0,Math.max(6,x[2]+1)),y:achse(0,Math.max(...y)+1),g:[[a,n]],p:x.map((v,j)=>[v,y[j],'ABC'[j]]),dr:[[0,1],[1,2]],vor:'bild'}};
  }
  if(!d){
    const m=nz(R,3),b=R.int(1,3),x=R.int(0,3),y=R.int(m<0?3:0,m<0?6:3),X=x+b,Y=y+m*b;if(Y<0||Y>7||b===1&&Math.abs(m)===1||X>6)return null;
    return {q:'Die Gerade geht durch die Punkte $A$ und $B$. Zeichne ein Steigungsdreieck ein und gib die Steigung $m$ an.',graph:{x:achse(0,7),y:achse(0,8),g:[[m,y-m*x]],p:[[x,y,'A'],[X,Y,'B']],dr:[[0,1]],drL:1,vor:'bild'},
      sol:[`Von $A$ nach $B$ gehst du ${gang(b,m*b)}.`,S('m='+fr(m*b,b)),S('m='+m)].filter((s,k)=>k!==1||b>1)};
  }
  const s=R.pick([2,5,10,20]),b=R.pick([2,4,5]),h=nz(R,4),x=R.int(0,2),y=h>0?R.int(0,3):R.int(4,7),Y=y+h,m=h*s/b;if(Y<0||Y>8||!glatt(m,1)||x+b>7)return null;
  return {q:'Die Gerade geht durch die Punkte $A$ und $B$. Achte auf die Einteilung der y-Achse. Bestimme die Steigung $m$.',graph:{x:achse(0,8),y:achse(0,8*s,{step:s,box:1}),g:[[m,y*s-m*x]],p:[[x,y*s,'A'],[x+b,Y*s,'B']],dr:[[0,1]],drL:1,vor:'bild'},
    sol:[`Ein Kästchen ist auf der y-Achse ${S(s)} Einheiten hoch.`,`${S(b)} Kästchen nach rechts: `+S(b+'\\cdot 1='+b),`${S(Math.abs(h))} Kästchen nach ${h<0?'unten':'oben'}: `+S(Math.abs(h)+'\\cdot '+kl(Math.sign(h)*s)+'='+h*s),S('m='+fr(h*s,b)),S('m='+Z(m))]};
}
function d39(R,d){
  if(d===2){
    const m=R.pick([1,2,-1,-2]),x0=R.int(3,6),x1=x0+6,[a,b]=[x0+R.int(1,2),x1-R.int(0,1)],mitte=R.int(-1,1),n=mitte-m*(x0+3),f=x=>m*x+n;
    if([a,b].some(x=>Math.abs(f(x))>6)||Math.abs(n)<=8)return null;
    return {q:`Zeichne den Graphen von $f$. Das Koordinatensystem zeigt nur den Bereich ${S(x0+'\\le x\\le '+x1)}. Erkläre, warum du nicht mit dem y-Achsenabschnitt beginnen kannst.\n`+f1(m,n),
      sol:[`Der y-Achsenabschnitt gehört zu ${S('x=0')}. Diese Stelle ist nicht zu sehen.`,'Berechne deshalb zwei Punkte im sichtbaren Bereich.',...[a,b].map(x=>S('f('+x+')='+ein(m,n,x)+'='+f(x))),`Die Gerade geht zum Beispiel durch ${P('',a,f(a))} und ${P('',b,f(b))}.`],
      graph:{x:achse(x0,x1),y:achse(-7,7),g:[[m,n]],p:[[a,f(a)],[b,f(b)]],vor:'leer'}};
  }
  const [z,q]=d?R.pick([[1,2],[3,2],[1,3],[2,3],[4,3],[3,4],[1,4]]):[R.int(1,3),1],v=R.sign(),h=v*z,n=nz(R,4),m=h/q;if(Math.abs(n+h)>5)return null;
  return {q:'Zeichne den Graphen von $f$ ohne Wertetabelle.\n'+f1(m,n,B),sol:[`Markiere ${S('S_y(0|'+n+')')}, denn ${S('n='+n)}.`,`Wegen ${S('m='+(h<0?'-':'')+'\\frac{'+z+'}{'+q+'}')} gehst du ${gang(q,h)}. Dort liegt ${P('',q,n+h)}.`,'Zeichne die Gerade durch beide Punkte.'],
    graph:{...K5,g:[[m,n]],p:[[0,n],[q,n+h]],dr:[[0,1]],drL:1,vor:'leer'}};
}
/* ---------------- Gleichung aufstellen ---------------- */
function d41(R,d){
  const kopf='Bestimme die Funktionsgleichung der Geraden.';
  if(d===2){
    const x0=R.int(1,4),x1=x0+7,a=x0+R.int(1,2),b=a+R.int(2,4),m=R.pick([1,2,-1,-2,1.5,-1.5,.5,-.5]),y=R.int(-4,5),Y=y+m*(b-a),n=rund(y-m*a);if(!ganz(Y)||Math.abs(Y)>5||!n||b>x1-1)return null;
    return {q:kopf+` Das Bild zeigt nur den Bereich ${S(x0+'\\le x\\le '+x1)}.`,graph:{x:achse(x0,x1),y:achse(-6,6),g:[[m,n]],p:[[a,y,'A'],[b,Y,'B']],vor:'bild'},
      sol:['Die y-Achse ist nicht zu sehen. Berechne zuerst $m$.',`Lies ab: ${P('A',a,y)} und ${P('B',b,Y)}`,...steigung(a,y,b,Y),...nAus('A',m,a,y),f1(m,n)]};
  }
  const [z,q]=d?R.pick([[1,2],[3,2],[1,3],[2,3],[4,3],[3,4],[1,4]]):[R.int(1,3),1],v=R.sign(),k=d?1:R.int(1,3),b=q*k,h=v*z*k,n=d?nz(R,4):R.int(-2,4),m=v*z/q;if(!n||Math.abs(n+h)>5)return null;
  return {q:kopf,graph:{...K5,g:[[m,n]],p:[[0,n,'S'],[b,n+h,'P']],dr:[[0,1]],drL:1,vor:'bild'},sol:[`Die Gerade schneidet die y-Achse bei ${S(n)}, also ist ${S('n='+n)}.`,`Von $S$ nach $P$ gehst du ${gang(b,h)}.`,S('m='+fr(h,b)),...(b>1&&ggt(h,b)===1&&h>0?[]:[S('m='+B(m))]),f1(m,n,B)]};
}
function d42(R,d){
  const kopf='Die Wertetabelle gehört zu einer linearen Funktion $f$. Bestimme ihre Funktionsgleichung.',n=nz(R,9);
  if(!d){const m=nz(R,7),x=[0,1,2,3],y=x.map(v=>m*v+n);
    return {q:kopf,tab:{n:['x','f(x)'],x,y},sol:[`Bei ${S('x=0')} steht ${S(n)}, also ist ${S('n='+n)}.`,`Wächst $x$ um $1$, ändert sich ${S('f(x)')} um ${S(y[1]+'-'+kl(n)+'='+m)}. Also ist ${S('m='+m)}.`,f1(m,n)]}}
  if(d===1){const m=R.pick([-2.5,-1.5,-.5,.5,1.5,2.5]),x=[0,...R.shuffle([1,2,3,4,5,6,7]).slice(0,3).sort((a,b)=>a-b)],y=x.map(v=>m*v+n);if(new Set(x.slice(1).map((v,k)=>v-x[k])).size<2)return null;
    const j=x.findIndex((v,k)=>k&&v%2===0);if(j<0)return null;
    return {q:kopf,tab:{n:['x','f(x)'],x,y},sol:[`Bei ${S('x=0')} steht ${S(n)}, also ist ${S('n='+n)}.`,`Berechne $m$ mit den Paaren ${P('',0,n)} und ${P('',x[j],y[j])}.`,...steigung(0,n,x[j],y[j]),f1(m,n)]}}
  const m=nz(R,5),x=[R.int(1,4)];x.push(x[0]+R.int(2,4));x.push(x[1]+R.int(1,4));const y=x.map(v=>m*v+n);if(Math.abs(m)===1)return null;
  return {q:kopf+' Prüfe sie mit dem letzten Wert.',tab:{n:['x','f(x)'],x,y},sol:[`Der Wert zu ${S('x=0')} fehlt. Berechne zuerst $m$.`,...steigung(x[0],y[0],x[1],y[1]),...nAus('',m,x[0],y[0]),f1(m,n),S('f('+x[2]+')='+ein(m,n,x[2])+'='+y[2]),'Der letzte Wert passt.']};
}
function d32(R,d){
  if(d===2){
    const a=nz(R,5),y=nz(R,5),b=y+nz(R,6),m=nz(R,4),s=R.int(2,4),c=a+s,yc=y+m*s;if(Math.abs(yc)>12||yc===b)return null;
    return {q:'Berechne, wenn möglich, die Steigung der Geraden durch $A$ und $B$ und die Steigung der Geraden durch $A$ und $C$. Erkläre, was dir auffällt.\n'+[P('A',a,y),P('B',a,b),P('C',c,yc)].join(', '),
      sol:[`Für $A$ und $B$ wäre der Nenner ${S(a+'-'+kl(a)+'=0')}. Durch $0$ kannst du nicht teilen.`,'Die Gerade durch $A$ und $B$ hat keine Steigung. Sie verläuft senkrecht, weil beide Punkte denselben x-Wert haben.','Für $A$ und $C$:',...steigung(a,y,c,yc),`Die Gerade durch $A$ und $C$ hat die Steigung ${S('m='+m)}.`]};
  }
  const e=m=>`Die Steigung ist ${S('m='+B(m))}.`;
  if(!d){const m=nz(R,6),x=R.int(2,6);return {q:`Berechne die Steigung der Geraden durch die beiden Punkte.\n${S('O(0|0)')} und ${P('P',x,m*x)}`,sol:[FORMEL,S('m='+fr(m*x+'-0',x+'-0')),S('m='+fr(m*x,x)),e(m)]}}
  const a=-R.int(1,6),b=a+R.int(3,9),y=nz(R,8),Y=nz(R,8),m=(Y-y)/(b-a);if(Y===y||!b||zn(m)[1]>6||y>0&&Y>0)return null;
  return {q:`Berechne die Steigung der Geraden durch die beiden Punkte.\n${P('A',a,y)} und ${P('B',b,Y)}`,sol:[...steigung(a,y,b,Y,Z).slice(0,3),...(ggt(Y-y,b-a)>1||Y<y?[S('m='+B(m))]:[]),e(m)]};
}
function d45(R,d){
  const kopf='Bestimme die Funktionsgleichung der Geraden.';
  if(d===2){
    const [h,b]=R.pick([[3,4],[1,2],[3,2],[1,4],[2,3],[4,3],[1,3]]),v=R.sign(),m=v*h/b,x=R.pick([2,3,-2,4,-3]),n=nz(R,4),y=rund(m*x+n);if(ganz(y)||zn(y)[1]>4)return null;
    return {q:`Eine Gerade ${v>0?'steigt':'fällt'} auf ${S(b)} Einheiten nach rechts um ${S(h)} ${h===1?'Einheit':'Einheiten'}. Sie geht durch den Punkt ${P('P',x,y,B)}.\n${kopf}`,sol:[S('m='+B(m)),...nAus('P',m,x,y,B),f1(m,n,B)]};
  }
  const m=d?-R.pick([.5,1.5,2.5]):R.int(2,6)*R.pick([1,1,-1]),x=d?-R.int(1,3)*2:R.int(1,6),n=nz(R,9),y=m*x+n;
  return {q:`Eine Gerade hat die Steigung ${S('m='+Z(m))} und geht durch den Punkt ${P('P',x,y)}.\n${kopf}`,sol:[...nAus('P',m,x,y),f1(m,n)]};
}
function d47(R,d){
  const probe=(m,n,b,Y,F=Z)=>[`Probe mit ${P('B',b,Y,F)}:`,S('f('+F(b)+')='+ein(m,n,b,F)+'='+F(Y))];
  const q=(a,y,b,Y,F)=>`Bestimme die Funktionsgleichung der Geraden durch die beiden Punkte.\n${P('A',a,y,F)} und ${P('B',b,Y,F)}`;
  if(!d){const m=nz(R,5),n=nz(R,9),b=R.int(1,5),Y=m*b+n;return {q:q(0,n,b,Y),sol:[...steigung(0,n,b,Y),`$A$ liegt auf der y-Achse, also ist ${S('n='+n)}.`,f1(m,n),...probe(m,n,b,Y)]}}
  if(d===1){const m=nz(R,5),n=nz(R,9),a=-R.int(1,4),b=R.int(1,5),y=m*a+n,Y=m*b+n;if(Math.abs(y)>15||Math.abs(Y)>15)return null;return {q:q(a,y,b,Y),sol:[...steigung(a,y,b,Y),...nAus('A',m,a,y),f1(m,n),...probe(m,n,b,Y)]}}
  const a=(2*R.int(0,2)+1)/2*R.sign(),b=a+R.int(1,3),m=R.pick([1,3,5,2,4])/R.pick([2,3])*R.sign(),y=nz(R,12)/2,Y=rund(y+m*(b-a)),n=rund(y-m*a);
  if(ganz(m)||!n||ganz(n)||zn(Y)[1]>2||zn(n)[1]>6||Math.abs(Y)>9)return null;
  return {q:q(a,y,b,Y,B),sol:[...steigung(a,y,b,Y,B).filter((s,k,l)=>s!==l[k-1]),...nAus('A',m,a,y,B),f1(m,n,B),...probe(m,n,b,Y,B)]};
}
/* ---------------- Zwei Geraden ---------------- */
function d55(R,d,i){
  if(d===2){
    /* g steht nicht als g(x) = mx + n da: a) als Gleichung mit y, b) durch zwei Punkte oder umgekehrt (Paul, 26.12.2026: ohne Parameter) */
    const m=nz(R,5),n=nz(R,9),art=R.pick(['par','gleich','schn']),M=art==='schn'?R.pick([-m,m+1,m-1]):m,N=art==='gleich'?n:nz(R,9);if(Math.abs(m)===1||!M||Math.abs(M)===1||art==='par'&&N===n)return null;
    const kopf='Entscheide, ob die Geraden parallel sind, gleich sind oder sich in einem Punkt schneiden. Begründe mit $m$ und $n$.\n'+f1(m,n)+'\n';
    const ende=art==='schn'?[`Die Steigungen ${S(m)} und ${S(M)} sind verschieden.`,'Die Geraden schneiden sich in einem Punkt.']:[`Beide Geraden haben die Steigung ${S(m)}.`,...(art==='par'?[`Die y-Achsenabschnitte ${S(n)} und ${S(N)} sind verschieden.`,'Die Geraden sind parallel. Sie haben keinen gemeinsamen Punkt.']:[`Auch der y-Achsenabschnitt ${S(n)} ist gleich.`,'$f$ und $g$ sind dieselbe Gerade.'])];
    if(i%2){
      const c=R.int(2,4),k=-c*M;
      return {q:kopf+`Für die Gerade $g$ gilt ${S(c+'y'+pm(k)+'x='+c*N)}.`,sol:['Löse die Gleichung von $g$ nach $y$ auf.',S(c+'y'+pm(k)+'x='+c*N+STR+pm(-k)+'x'),S(c+'y='+term(-k,c*N)+STR+'{:}\\,'+c),S('y='+term(M,N)),...ende]};
    }
    const a=R.int(-3,3),b=a+R.int(1,4),y=M*a+N,Y=M*b+N;if(!a||!b||Math.abs(y)>12||Math.abs(Y)>12)return null;
    return {q:kopf+`Die Gerade $g$ geht durch ${P('A',a,y)} und ${P('B',b,Y)}.`,sol:['Berechne zuerst die Steigung von $g$.',...steigung(a,y,b,Y),...(art==='schn'?[]:nAus('A',M,a,y,Z,'g')),...ende]};
  }
  const m=nz(R,6),n=nz(R,9);if(Math.abs(m)===1)return null;
  if(!d){
    const par=i%2,M=par?m:R.pick([-m,m+1,m-1]),N=par?nz(R,9):R.pick([n,nz(R,9)]);if(par&&N===n||!M||Math.abs(M)===1)return null;
    return {q:`Entscheide, ob die Geraden parallel sind, gleich sind oder sich in einem Punkt schneiden. Begründe mit $m$ und $n$.\n${f1(m,n)}\n${f1(M,N,Z,'g')}`,
      sol:par?[`Beide Geraden haben die Steigung ${S(m)}.`,`Die y-Achsenabschnitte ${S(n)} und ${S(N)} sind verschieden.`,'Die Geraden sind parallel. Sie haben keinen gemeinsamen Punkt.']:[`Die Steigungen ${S(m)} und ${S(M)} sind verschieden.`,'Die Geraden schneiden sich in einem Punkt.']};
  }
  const u=nz(R,6),w=m-u,N=nz(R,9),M=R.pick([-m,m+1,m-1]);if(!w||N===n||!M||Math.abs(M)===1)return null;
  const namen=['g','h','k'],F=R.shuffle([0,1,2]),T=[mx(u)+(w<0?'-':'+')+mx(Math.abs(w))+pm(n),term(m,N),term(M,n)],E=[x=>[`${S(x+'(x)='+term(m,n))}, also gleiches $m$ und gleiches $n$ wie bei $f$.`,`${S(x)} ist dieselbe Gerade wie $f$.`],x=>[`${S(x)} hat dieselbe Steigung ${S(m)}, aber ein anderes $n$.`,`${S(x)} ist parallel zu $f$.`],x=>[`${S(x)} hat die Steigung ${S(M)}, also eine andere.`,`${S(x)} schneidet $f$ in einem Punkt.`]];
  return {q:`Vergleiche die Gerade $f$ mit jeder der drei anderen Geraden. Entscheide, ob sie parallel sind, gleich sind oder sich in einem Punkt schneiden.\n${f1(m,n)}\n${F.map((k,j)=>S(namen[j]+'(x)='+T[k])).join('\n')}`,sol:F.flatMap((k,j)=>E[k](namen[j]))};
}
function d57(R,d){
  const pruef=(m,n,x,name,F)=>S(name+'('+x+')='+ein(m,n,x,F)+'='+Z(m*x+n)),e=(x,y)=>`Der Schnittpunkt ist ${P('S',x,y)}.`;
  if(d===2){
    const x=R.int(7,12),D=R.pick([.1,.2,.25]),n2=rund(1+x*D),m2=R.pick([.1,.2,.3,.4,.5,.6]),n=R.int(1,4),N=rund(n+x*D),m=rund(m2+D),y=rund(m*x+n);
    if(!ganz(N)||!ganz(y)||y>10)return null;
    const diff=N-n;
    return {q:`Die Geraden sind fast parallel. Beschrifte die Achsen so, dass ihr Schnittpunkt $S$ ins Bild passt. Zeichne beide Geraden, lies $S$ ab und prüfe dein Ergebnis durch Einsetzen.\n${f1(m,n)}\n${f1(m2,N,Z,'g')}`,
      sol:[`Bei ${S('x=0')} liegt $g$ um ${S(N+'-'+n+'='+diff)} höher. Geht man $1$ nach rechts, holt $f$ nur ${S(Z(m)+'-'+Z(m2)+'='+Z(D))} auf.`,`Der Schnittpunkt liegt also weit rechts. Zeichne $x$ mindestens bis ${S(x+1)}.`,`Die Geraden treffen sich bei ${S('x='+x)} und ${S('y='+y)}.`,pruef(m,n,x,'f'),pruef(m2,N,x,'g'),e(x,y)],
      graph:{x:achse(0,13),y:achse(0,Math.min(12,y+2)),g:[[m,n,'f'],[m2,N,'g']],p:[[x,y,'S']],vor:'karo'}};
  }
  const x=nz(R,3),y=nz(R,3),[a,b]=d?[R.pick([.5,-.5,1.5,-1.5]),R.pick([1,-1,2,-2])]:[R.pick([1,2,-1]),R.pick([-1,1,-2,.5])],n=rund(y-a*x),N=rund(y-b*x);
  if(a===b||!ganz(n)||!ganz(N)||Math.abs(n)>4||Math.abs(N)>4||!n||!N||n===N||d&&[[a,n],[b,N]].some(([m,k])=>Math.abs(k+zn(m)[0])>5))return null;
  const F=d?B:Z,start=(m,k,name)=>{const [z,q]=zn(m);return `$${name}$ schneidet die y-Achse in ${P('',0,k)}. Gehe von dort ${gang(q,z)} zu ${P('',q,k+z)}.`};
  return {q:`${d?'Zeichne die Geraden $f$ und $g$':'Die Geraden $f$ und $g$ sind gezeichnet'}. Lies ihren Schnittpunkt $S$ ab und prüfe ihn durch Einsetzen.\n${f1(a,n,F)}\n${f1(b,N,F,'g')}`,
    sol:[...(d?[start(a,n,'f'),start(b,N,'g')]:[]),`Die Geraden treffen sich bei ${S('x='+x)} und ${S('y='+y)}.`,pruef(a,n,x,'f',F),pruef(b,N,x,'g',F),e(x,y)],
    graph:{...K5,g:[[a,n,'f'],[b,N,'g']],p:d?[[x,y,'S']]:[],loesP:d?0:[[x,y,'S']],vor:d?'leer':'bild'}};
}
function gleich(a,n,b,N,F=Z){                              // a·x + n = b·x + N, a > b
  const m=rund(a-b),r=F(N),l=[];
  if(b)l.push(S(term(a,n,F)+'='+term(b,N,F)+STR+(b<0?'+':'-')+mx(Math.abs(b),F)));
  const w=loese(m,n,N,F);
  return n?l.concat(w):l.concat(w);
}
function d59(R,d){
  const kopf='Berechne den Schnittpunkt $S$ der Geraden $f$ und $g$.';
  if(d===2){
    const [p,q]=R.pick([[2,3],[1,3],[3,4],[1,2],[4,3],[3,2]]),[r,s]=R.pick([[1,2],[1,3],[1,4],[2,3],[1,6]]),a=p/q,b=-r/s,n=nz(R,4),N=nz(R,4),H=q*s/ggt(q,s),A=Math.round(a*H),Bb=Math.round(b*H),x=rund((N-n)/(a-b)),y=rund(a*x+n);
    if(n===N||q===s||ganz(x)||zn(x)[1]>17||zn(y)[1]>17||!y)return null;
    const h='f('+B(x)+')=';
    return {q:kopf+` Gib die Koordinaten als Brüche an.\n${f1(a,n,B)}\n${f1(b,N,B,'g')}`,sol:[S('f(x)=g(x)'),S(term(a,n,B)+'='+term(b,N,B)+STR+'\\cdot '+H),...gleich(A,n*H,Bb,N*H,B),`Setze ${S('x='+B(x))} in $f$ ein.`,S(h+ein(a,n,x,B)),S(h+B(a*x)+pm(n)),S(h+B(y)),`Der Schnittpunkt ist ${P('S',x,y,B)}.`]};
  }
  let a,b,x;const n=nz(R,9);
  if(!d){a=R.int(2,6);b=R.int(-3,a-1);x=nz(R,6)}else{b=nz(R,5)/2;a=rund(b+R.int(1,4));x=nz(R,6);if(ganz(b)&&ganz(a))return null}
  const N=rund((a-b)*x+n),y=rund(a*x+n);if(!b||!N||Math.abs(N)>20||Math.abs(y)>25||n===N)return null;
  return {q:`${kopf}\n${f1(a,n)}\n${f1(b,N,Z,'g')}`,sol:[S('f(x)=g(x)'),...gleich(a,n,b,N),`Setze ${S('x='+x)} in $f$ ein.`,S('f('+x+')='+ein(a,n,x)+'='+Z(y)),`Der Schnittpunkt ist ${P('S',x,y)}.`]};
}
/* ---------------- Sachaufgaben ---------------- */
const vonBis=(R,[a,b,s=1])=>a+s*R.int(0,Math.round((b-a)/s));
/* Wachstum: Satz mit Funktionsterm, Bedeutung von n und m */
const DEUTEN=[[
  ['h',t=>`Eine Sonnenblume ist $t$ Wochen nach dem Einpflanzen ${t} Zentimeter hoch.`,[5,20],[8,25],n=>`Beim Einpflanzen ist die Sonnenblume ${n} cm hoch.`,m=>`Sie wächst jede Woche um ${m} cm.`],
  ['w',t=>`In einer Regentonne sind $t$ Minuten nach Beginn des Regens ${t} Liter Wasser.`,[2,6],[20,80,5],n=>`Zu Beginn des Regens sind ${n} Liter in der Tonne.`,m=>`Jede Minute kommen ${m} Liter dazu.`],
  ['g',t=>`Tim hat $t$ Wochen nach seinem Geburtstag ${t} Euro gespart.`,[3,12],[20,90,5],n=>`An seinem Geburtstag hat Tim ${n} €.`,m=>`Jede Woche kommen ${m} € dazu.`],
  ['s',t=>`Eine Wandergruppe hat $t$ Stunden nach der Mittagspause insgesamt ${t} Kilometer zurückgelegt.`,[3,5],[6,12],n=>`Bis zur Mittagspause hat die Gruppe schon ${n} km zurückgelegt.`,m=>`Danach schafft sie jede Stunde ${m} km.`],
  ['w',t=>`Das Wasser in einem Topf ist $t$ Minuten nach dem Einschalten der Herdplatte ${t} Grad warm.`,[5,10],[12,20],n=>`Beim Einschalten ist das Wasser ${n} Grad warm.`,m=>`Es wird jede Minute um ${m} Grad wärmer.`]],[
  ['k',t=>`Eine Kerze ist $t$ Stunden nach dem Anzünden ${t} Zentimeter hoch.`,[1.5,2.5,1],[16,30],n=>`Am Anfang ist die Kerze ${n} cm hoch.`,m=>`Sie wird pro Stunde um ${m} cm kürzer.`,'cm pro Stunde'],
  ['a',t=>`Der Akku eines Handys ist $t$ Stunden nach dem Ausstecken zu ${t} Prozent geladen.`,[4.5,12.5,1],[70,100,5],n=>`Beim Ausstecken ist der Akku zu ${n} % geladen.`,m=>`Er verliert pro Stunde ${m} Prozentpunkte.`,'Prozentpunkte pro Stunde'],
  ['w',t=>`Eine Regentonne hat ein kleines Loch. $t$ Stunden nach dem Regen sind darin ${t} Liter Wasser.`,[2.5,7.5,1],[80,200,10],n=>`Direkt nach dem Regen sind ${n} Liter in der Tonne.`,m=>`Pro Stunde laufen ${m} Liter aus.`,'Liter pro Stunde'],
  ['h',t=>`Ein Flugzeug ist $t$ Minuten nach Beginn des Sinkflugs ${t} Kilometer hoch.`,[.3,.5,.1],[8,11],n=>`Zu Beginn des Sinkflugs ist das Flugzeug ${n} km hoch.`,m=>`Es sinkt pro Minute um ${m} km.`,'km pro Minute'],
  ['s',t=>`Eine Schneedecke ist $t$ Tage nach Beginn des Tauwetters ${t} Zentimeter hoch.`,[1.5,4.5,1],[20,45],n=>`Zu Beginn des Tauwetters ist die Schneedecke ${n} cm hoch.`,m=>`Sie wird pro Tag um ${m} cm niedriger.`,'cm pro Tag']],[
  ['Es regnet gleichmäßig. In einer Regentonne sind $t$ Stunden nach',t=>`Uhr ${t} Liter Wasser.`,[5,15],[20,60,5],1,'Liter'],
  ['Ein Pool wird gleichmäßig geleert. Darin sind $t$ Stunden nach',t=>`Uhr noch ${t} Liter Wasser.`,[300,700,50],[8000,12000,500],-1,'Liter'],
  ['Ein Zug fährt mit gleichbleibender Geschwindigkeit. Er ist $t$ Stunden nach',t=>`Uhr ${t} Kilometer vom Startbahnhof entfernt.`,[80,160,10],[30,90,10],1,'Kilometer'],
  ['Der Akku eines E-Bikes wird gleichmäßig geladen. Er ist $t$ Stunden nach',t=>`Uhr zu ${t} Prozent voll.`,[10,14],[10,30,5],1,'Prozentpunkte']]];
function d63(R,d){
  const L=R.pick(DEUTEN[d]);
  if(d<2){
    const m=rund(vonBis(R,L[2]))*(d?-1:1),n=vonBis(R,L[3]),F=L[0];
    return {q:`${L[1](S(F+'(t)='+term(m,n,Z,'t')))} Erkläre, was die Zahlen ${S(n)} und ${S(Z(m))} in dieser Situation bedeuten.${d?' Gib auch die Einheiten an.':''}`,
      sol:[`Am Anfang ist ${S('t=0')}.`,S(F+'(0)='+ein(m,n,0)+'='+n),L[4](S(n)),...(d?[`Das Minus bei ${S(Z(m))} zeigt, dass der Wert kleiner wird.`]:[]),L[5](S(Z(Math.abs(m)))),...(d?[`Die Steigung ist ${S(Z(m))} ${L[6]}.`]:[])]};
  }
  const m=vonBis(R,L[2])*L[4],n=vonBis(R,L[3]),H=R.int(7,10),k=R.int(2,4),N=m*k+n,wer=R.pick(['Lina','Amir','Jonas','Mia','Elif']),T=term(m,n,Z,'t');
  return {q:`${L[0]} ${S(H)} ${L[1](S('w(t)='+T))} ${wer} möchte die Zeit ab ${S(H+k)} Uhr zählen. Stelle die neue Funktionsgleichung ${S('v(s)')} auf. Dabei ist $s$ die Zeit in Stunden nach ${S(H+k)} Uhr. Erkläre, welche Zahl gleich bleibt und welche sich ändert.`,
    sol:[`Um ${S(H+k)} Uhr sind ${S(k)} Stunden vergangen.`,S('w('+k+')='+ein(m,n,k)+'='+N),`Der neue Anfangswert ist ${S(N)}.`,`Pro Stunde ändert sich der Wert weiter um ${S(m)} ${L[5]}.`,`Mit $s$ Stunden nach ${S(H+k)} Uhr gilt ${S('v(s)='+term(m,N,Z,'s'))}.`,`Die Steigung ${S(m)} bleibt gleich. Der Anfangswert ändert sich von ${S(n)} auf ${S(N)}.`]};
}
const AUF='Stelle eine Funktionsgleichung auf';
const TEXTE=[[
  [(m,n)=>`An einer Eisbahn kostet das Ausleihen von Schlittschuhen einmalig ${n} €. Dazu kommen ${m} € für jede Stunde auf dem Eis.`,'den Preis','in Euro für $x$ Stunden',[2,6],[3,8],'Pro Stunde','€'],
  [(m,n)=>`Ein Handwerker verlangt ${n} € für die Anfahrt und ${m} € für jede Arbeitsstunde.`,'den Preis','in Euro für $x$ Arbeitsstunden',[40,65,5],[15,35,5],'Pro Arbeitsstunde','€'],
  [(m,n)=>`Ein Fotobuch kostet ${n} € für den Einband und ${m} € für jede Seite.`,'den Preis','in Euro für $x$ Seiten',[2,2],[8,15],'Pro Seite','€'],
  [(m,n)=>`In der Klassenkasse sind ${n} €. Jede Woche zahlt die Klasse zusammen ${m} € ein.`,'den Betrag in der Kasse','in Euro nach $x$ Wochen',[10,25],[30,80,5],'Pro Woche','€'],
  [(m,n)=>`Ein Baum ist beim Pflanzen ${n} cm hoch. Er wächst jedes Jahr um ${m} cm.`,'die Höhe','in Zentimetern nach $x$ Jahren',[20,45,5],[80,160,10],'Pro Jahr','cm']],[
  [(m,n,u,v)=>`In eine Regentonne passen ${u} Liter. Sie ist ${v} cm hoch. Gerade sind ${n} Liter Wasser in der Tonne. Eine Pumpe entnimmt in jeder Minute ${m} Liter.`,'die Wassermenge','in Litern nach $x$ Minuten',[10,20],[120,190,10],'Pro Minute','Liter',[200,300,50],'Liter',[80,110,5],'cm'],
  [(m,n,u,v)=>`Eine Kerze ist ${n} cm hoch und ${u} cm dick. Sie hat ${v} € gekostet. In jeder Stunde brennen ${m} cm ab.`,'die Höhe','in Zentimetern nach $x$ Stunden',[1.5,2.5,1],[16,28],'Pro Stunde','cm',[5,8],'cm',[9,13],'€'],
  [(m,n,u,v)=>`Ein Buch hat ${n} Seiten und kostet ${u} €. Es ist ${v} Jahre alt. Lena liest jeden Tag ${m} Seiten.`,'die Anzahl der übrigen Seiten','nach $x$ Tagen',[15,25,5],[240,400,20],'Pro Tag','Seiten',[9,14],'€',[2,8],'Jahre'],
  [(m,n,u,v)=>`Ein Zug hat ${u} Sitzplätze und ${v} Wagen. Bis zum Ziel sind es noch ${n} km. In jeder Minute fährt der Zug ${m} km.`,'die restliche Strecke','in Kilometern nach $x$ Minuten',[2,3],[180,360,30],'Pro Minute','km',[400,600,20],'Sitzplätze',[7,12],'Wagen']],[
  ['Tank',(b,k,n)=>`In einem Tank sind ${n} Liter Wasser. In je ${k} Minuten fließen gleichmäßig ${b} Liter ab.`,'die Wassermenge','in Litern nach $x$ Minuten','Minuten','fließen','Liter ab','sind '+'%n'+' Liter im Tank','ist der Tank leer',[4,9],[4,5,10],[30,60,5]],
  ['Kerze',(b,k,n)=>`Eine Kerze ist ${n} cm hoch. In je ${k} Stunden brennen gleichmäßig ${b} cm ab.`,'die Höhe','in Zentimetern nach $x$ Stunden','Stunden','brennen','cm ab','ist die Kerze %n cm hoch','ist die Kerze abgebrannt',[.5,2.5,1],[2,4],[8,14,2]],
  ['Akku',(b,k,n)=>`Der Akku eines Tablets ist zu ${n} % geladen. In je ${k} Stunden verliert er gleichmäßig ${b} Prozentpunkte.`,'den Ladestand','in Prozent nach $x$ Stunden','Stunden','verliert der Akku','Prozentpunkte','ist der Akku zu %n % geladen','ist der Akku leer',[4,9],[3,5],[9,16]],
  ['Pool',(b,k,n)=>`In einem Planschbecken sind ${n} Liter Wasser. In je ${k} Minuten pumpt eine Pumpe gleichmäßig ${b} Liter ab.`,'die Wassermenge','in Litern nach $x$ Minuten','Minuten','pumpt sie','Liter ab','sind %n Liter im Becken','ist das Becken leer',[8,15],[5,10],[20,40,5]]]];
function d64(R,d){
  const L=R.pick(TEXTE[d]);
  if(d<2){
    const m=vonBis(R,L[3])*(d?-1:1),n=vonBis(R,L[4]),a=S(Z(Math.abs(m))),g=`${AUF}, mit der du ${L[1]} ${S('f(x)')} ${L[2]} berechnen kannst.`;
    if(!d)return {q:`${L[0](a,S(n))} ${g}`,sol:[`${L[1]==='den Preis'?'Der feste Betrag ist':'Am Anfang sind es'} ${S(n)} ${L[6]}, also ist ${S('n='+n)}.`,`${L[5]} kommen ${a} ${L[6]} dazu, also ist ${S('m='+m)}.`,f1(m,n)]};
    const u=vonBis(R,L[7]),v=vonBis(R,L[9]);if(u===v||[u,v].includes(n)||[u,v].includes(-m)||m===-n)return null;
    return {q:`${L[0](a,S(n),S(u),S(v))} ${g} Welche Angaben brauchst du nicht?`,sol:[`Am Anfang sind es ${S(n)} ${L[6]}, also ist ${S('n='+n)}.`,`${L[5]} werden es ${a} ${L[6]} weniger, also ist ${S('m='+Z(m))}.`,f1(m,n),`Die Angaben ${S(u)} ${L[8]} und ${S(v)} ${L[10]} brauchst du nicht.`]};
  }
  const m=vonBis(R,L[9]),k=R.pick(L[10]),x=vonBis(R,L[11]),b=m*k,n=m*x;if(!ganz(b)||!ganz(n)||b===1||L[0]==='Akku'&&(n>100||n<40))return null;
  return {q:`${L[1](S(b),S(k),S(n))} Stelle eine Funktionsgleichung für ${L[2]} ${S('f(x)')} ${L[3]} auf. Gib auch an, für welche $x$ die Gleichung zur Situation passt.`,
    sol:[`Pro ${L[4].slice(0,-1)} ${L[5]} ${S(fr(b,k)+'='+Z(m))} ${L[6]}, also ist ${S('m='+Z(-m))}.`,`Am Anfang ${L[7].replace('%n',S(n))}, also ist ${S('n='+n)}.`,f1(-m,n),`Berechne, wann ${L[8].replace(/^(\S+) (.*) (\S+)$/,'$2 $3 $1')}.`,...loese(-m,n,0),`Die Gleichung passt für ${S('0\\le x\\le '+x)}, denn nach ${S(x)} ${L[4]} ${L[8]}.`]};
}
const ZIEL=[[
  [m=>`Ein Drucker druckt ${m} Seiten pro Minute.`,f=>`Nach $x$ Minuten sind ${f} Seiten gedruckt.`,z=>`nach wie vielen Minuten ${z} Seiten fertig sind`,(x,z)=>`Nach ${x} Minuten sind ${z} Seiten fertig.`,[8,25]],
  [m=>`Aus einem Wasserhahn fließen ${m} Liter pro Minute.`,f=>`Nach $x$ Minuten sind ${f} Liter geflossen.`,z=>`nach wie vielen Minuten ${z} Liter geflossen sind`,(x,z)=>`Nach ${x} Minuten sind ${z} Liter geflossen.`,[6,15]],
  [m=>`Eine Radgruppe fährt ${m} km pro Stunde.`,f=>`Nach $x$ Stunden hat sie ${f} Kilometer geschafft.`,z=>`nach wie vielen Stunden sie ${z} km geschafft hat`,(x,z)=>`Nach ${x} Stunden hat sie ${z} km geschafft.`,[12,20]],
  [m=>`Eine Maschine stellt ${m} Schrauben pro Minute her.`,f=>`Nach $x$ Minuten sind ${f} Schrauben fertig.`,z=>`nach wie vielen Minuten ${z} Schrauben fertig sind`,(x,z)=>`Nach ${x} Minuten sind ${z} Schrauben fertig.`,[20,60,5]]],[
  [(m,n,z)=>`Eine Taxifahrt kostet ${n} € Grundpreis und ${m} € für jeden Kilometer. Mia hat ${z} €.`,'den Preis','in Euro bei $x$ Kilometern','wie weit Mia damit fahren kann',x=>`Mia kann ${x} km weit fahren.`,[1.5,3,.5],[3,6]],
  [(m,n,z)=>`Ein Fotobuch kostet ${n} € für den Einband und ${m} € für jede Seite. Amir möchte genau ${z} € ausgeben.`,'den Preis','in Euro bei $x$ Seiten','wie viele Seiten sein Fotobuch haben kann',x=>`Das Fotobuch kann ${x} Seiten haben.`,[.5,1.5,.5],[8,14]],
  [(m,n,z)=>`Elif hat schon ${n} € gespart. Jede Woche legt sie ${m} € dazu. Sie möchte sich Kopfhörer für ${z} € kaufen.`,'den gesparten Betrag','in Euro nach $x$ Wochen','nach wie vielen Wochen das Geld reicht',x=>`Nach ${x} Wochen reicht das Geld.`,[2.5,7.5,.5],[10,30]],
  [(m,n,z)=>`In einer Kletterhalle kostet die Ausrüstung einmalig ${n} €. Dazu kommen ${m} € für jede Stunde. Jonas hat ${z} €.`,'den Preis','in Euro für $x$ Stunden','wie viele Stunden Jonas klettern kann',x=>`Jonas kann ${x} Stunden klettern.`,[3.5,5.5,1],[4,8]]],[
  [(r,H,a,z)=>`Ein leeres Becken wird gleichmäßig mit ${r} Litern pro Stunde gefüllt. Um ${H} Uhr sind schon ${a} Liter im Becken. Voll ist es bei ${z} Litern.`,'das Füllen',[50,90,10]],
  [(r,H,a,z)=>`Eine Radgruppe fährt gleichmäßig ${r} km pro Stunde. Um ${H} Uhr hat sie schon ${a} km geschafft. Am Ziel ist sie nach ${z} km.`,'die Fahrt',[12,18]],
  [(r,H,a,z)=>`Eine Maschine füllt gleichmäßig ${r} Flaschen pro Stunde ab. Um ${H} Uhr sind schon ${a} Flaschen fertig. Der Auftrag ist bei ${z} Flaschen erledigt.`,'der Auftrag',[200,600,50]]]];
function d66(R,d){
  const L=R.pick(ZIEL[d]);
  if(!d){const m=vonBis(R,L[4]),x=R.int(3,/Radgruppe/.test(L[0](1))?6:9),z=m*x;return {q:`${L[0](S(m))} ${L[1](S('f(x)='+m+'x'))} Berechne, ${L[2](S(z))}.`,sol:[`Setze ${S('f(x)='+z)} ein.`,...loese(m,0,z),L[3](S(x),S(z))]}}
  if(d===1){const m=vonBis(R,L[5]),n=vonBis(R,L[6]),x=/Seite/.test(L[3])?R.int(6,12)*2:/klettern/.test(L[3])?R.int(2,5):R.int(3,10),z=m*x+n;if(!ganz(z)||m===1)return null;
    return {q:`${L[0](S(eu(m)),S(n),S(z))} Stelle eine Funktionsgleichung für ${L[1]} ${S('f(x)')} ${L[2]} auf. Berechne, ${L[3]}.`,sol:[f1(m,n),`Setze ${S('f(x)='+z)} ein.`,...loese(m,n,z),L[4](S(x))]}}
  const r=vonBis(R,L[2]),v=R.int(2,5),x=R.int(2,5),H=R.int(10,15),a=r*v,z=r*(v+x);if(v===x||L[1]==='die Fahrt'&&v+x>7)return null;
  return {q:`${L[0](S(r),S(H),S(a),S(z))} Berechne, wie lange es ab ${S(H)} Uhr noch dauert. Berechne dann, wie lange ${L[1]} insgesamt dauert.`,
    sol:[`Zähle $x$ in Stunden ab ${S(H)} Uhr. Dann ist ${f1(r,a)}.`,...loese(r,a,z),`Bis ${S(H)} Uhr sind schon ${S(fr(a,r)+'='+v)} Stunden vergangen.`,S(v+'+'+x+'='+(v+x)),`Ab ${S(H)} Uhr dauert es noch ${S(x)} Stunden, also bis ${S(H+x)} Uhr. Insgesamt dauert ${L[1]} ${S(v+x)} Stunden.`]};
}
const ANG=[[['Bootsverleihen','Verleih','Stunden'],['Fahrradverleihen','Verleih','Stunden'],['Kletterhallen','Halle','Stunden'],['Taxi-Unternehmen','Unternehmen','Kilometer','km']],
  [['Verleih','für ein Fahrrad','Grundgebühr','pro Stunde','Stunden',[2,6],[3,12]],['Unternehmen','für eine Taxifahrt','Grundpreis','pro Kilometer','Kilometern',[1,3],[2,8]],['Anbieter','für ein Fotobuch','Grundpreis','pro Seite','Seiten',[.5,1.5,.5],[4,14]]],
  [['Fotolabor','Labor','Grundgebühr','Foto','Fotos'],['Kopierladen','Laden','Grundgebühr','Kopie','Kopien'],['Druckerei','Druckerei','Grundgebühr','Flyer','Flyer']]];
function d74(R,d){
  const L=R.pick(ANG[d]);
  if(!d){
    const x=R.int(3,L[3]?8:6),y=2*R.int(4,9),n=2*R.int(0,3),N=2*R.int(1,6);if(n===N||n>=y||N>=y)return null;
    const a=(y-n)/x,b=(y-N)/x;if(Math.min(a,b)<1||Math.max(a,b)>4)return null;
    const [l,r]=n<N?['A','B']:['B','A'],ein1=L[3]||L[2],w=L[1];
    return {q:`Das Bild zeigt die Preise von zwei ${L[0]} (A und B). Auf der x-Achse stehen die ${L[2]}, auf der y-Achse die Euro. Lies ab, bei wie vielen ${L[2]==='Kilometer'?'Kilometern':L[2]} beide gleich viel kosten. Gib an, was für weniger und was für mehr ${L[2]} günstiger ist.`,
      graph:{x:achse(0,12,{every:2,name:L[2]}),y:achse(0,20,{step:2,box:1,every:2,name:'Euro'}),g:[[a,n,'A'],[b,N,'B']],p:[],loesP:[[x,y,'S']],vor:'bild'},
      sol:[`Die Geraden schneiden sich im Punkt ${P('S',x,y)}.`,`Links davon liegt die Gerade von ${l} tiefer.`,`Rechts davon liegt die Gerade von ${r} tiefer.`,`Bei ${S(x)} ${ein1==='Kilometer'||ein1==='km'?'km':ein1} kosten beide ${S(y)} €. Für weniger als ${S(x)} ${ein1} ist ${w} ${l} günstiger, für mehr als ${S(x)} ${ein1} ist ${w} ${r} günstiger.`]};
  }
  if(d===1){
    const [w,was,gr,pro,E,rm,rn]=L,a=vonBis(R,rm),D=R.pick(E==='Seiten'?[.5,1]:[.5,1,1.5,2]),b=a+D,x=E==='Seiten'?R.int(5,12)*2:R.int(3,10),N=R.int(rn[0],rn[1]),n=N+D*x,AB=R.sign()>0,EA=E==='Kilometern'?'Kilometer':E;
    if(!ganz(n)||n>30)return null;
    const [mA,nA,mB,nB]=AB?[a,n,b,N]:[b,N,a,n],fl=AB?'A':'B',st=AB?'B':'A',y=a*x+n;
    const gl=[S(term(mA,nA)+'='+term(mB,nB)+STR+'-'+mx(a)),...(AB?[S(n+'='+term(D,N)+STR+'-'+N),...(D===1?[]:[S(Z(n-N)+'='+mx(D)+STR+'{:}\\,'+Z(D))])]:[S(term(D,N)+'='+n+STR+'-'+N),...(D===1?[]:[S(mx(D)+'='+Z(n-N)+STR+'{:}\\,'+Z(D))])]),S('x='+x)];
    return {q:`${w} A verlangt ${was} ${S(eu(nA))} € ${gr} und ${S(eu(mA))} € ${pro}. ${w} B verlangt ${S(eu(nB))} € ${gr} und ${S(eu(mB))} € ${pro}. Berechne, bei wie vielen ${E} beide gleich viel kosten. Gib an, wann was günstiger ist.`,
      sol:['A: '+f1(mA,nA),'B: '+f1(mB,nB,Z,'g'),S('f(x)=g(x)'),...gl,S('f('+x+')='+ein(mA,nA,x)+'='+Z(y)),`Bei ${S(x)} ${E} kosten beide ${S(eu(y))} €.`,`Vergleiche bei ${S('x=0')}: A kostet ${S(nA)} €, B kostet ${S(nB)} €.`,`Für weniger als ${S(x)} ${EA} ist ${w} ${st} günstiger, für mehr als ${S(x)} ${EA} ist ${w} ${fl} günstiger.`]};
  }
  const a=R.int(1,5)*.05,D=R.pick([.05,.1,.1]),b=rund(a+D),n=R.int(2,9),x=Math.round(n/D),F=eu,c=v=>rund(a*v+n),g=v=>rund(b*v);if(x>120||!glatt(a))return null;
  const [w,k,gr,e1,E]=L;
  return {q:`${w} A verlangt ${S(n)} € ${gr} und ${S(F(a))} € pro ${e1}. ${w} B verlangt keine ${gr}, aber ${S(F(b))} € pro ${e1}. Berechne, bei wie vielen ${E==='Flyer'?'Flyern':E} beide gleich viel kosten. Ab wie vielen ${E==='Flyer'?'Flyern':E} ist ${k} A zum ersten Mal günstiger?`,
    sol:['A: '+f1(a,n),'B: '+f1(b,0,Z,'g'),S('f(x)=g(x)'),S(term(a,n)+'='+mx(b)+STR+'-'+mx(a)),S(n+'='+mx(D)+STR+'{:}\\,'+Z(D)),S('x='+x),S('g('+x+')='+Z(b)+'\\cdot '+x+'='+Z(g(x))),`Bei ${S(x)} ${E==='Flyer'?'Flyern':E} kosten beide ${S(F(g(x)))} €. Prüfe die nächste ganze Zahl ${S(x+1)}.`,
      S('f('+(x+1)+')='+ein(a,n,x+1)+'='+Z(c(x+1))),S('g('+(x+1)+')='+Z(b)+'\\cdot '+(x+1)+'='+Z(g(x+1))),`Ab ${S(x+1)} ${E==='Flyer'?'Flyern':E} ist ${k} A günstiger.`]};
}
const BAU={LF06:d06,LF12:d12,LF15:d15,LF18:d18,LF20:d20,LF21:d21,LF25:d25,LF27:d27,LF29:d29,LF37:d37,LF24:d24,LF31:d31,LF39:d39,LF41:d41,LF42:d42,LF32:d32,LF45:d45,LF47:d47,LF55:d55,LF57:d57,LF59:d59,LF63:d63,LF64:d64,LF66:d66,LF74:d74};
/* Eine Aufgabe beginnt mit „Gegeben ist f(x) = …“, der Auftrag steht darunter (Paul, 23.12.2026) */
function gegeben(q){
  const [a,...r]=q.split('\n');if(!r.length||!r.every(z=>z[0]==='$'))return q;
  const F=r.join(' ').match(/\$[^$]+\$/g);
  return 'Gegeben '+(F.length>1?'sind '+F.slice(0,-1).join(', ')+' und ':'ist ')+F.at(-1)+'.\n'+a;
}
/* Rechenkette (Paul, 23.12.2026): m = … oder f(5) = … steht nur in der ersten Zeile, danach beginnt jede Zeile mit = */
function kette(sol){
  let links='';
  return sol.map(l=>{const k=l.match(/^\$(m|[fg]\([^x]+?\))=/)?.[1]||'',gleich=k&&k===links;links=k;return gleich?'$'+l.slice(k.length+1):l});
}
/* i = laufende Variante (a, b, …), damit auf einem Blatt nicht immer dieselbe Form steht */
function task(R,typ,d,i=R.int(0,59)){
  for(let n=0;n<5000;n++){const t=BAU[typ](R,d,i);if(t)return {typ,...t,q:gegeben(t.q),sol:kette(t.sol)}}
  throw Error('keine Aufgabe gefunden: '+typ+' '+d);
}
/* „Gemischt“ wechselt zwischen den Bereichen, ein Bereich zwischen seinen Typen */
function folge(R,choice,n){
  const one=types[choice-blocks.length];
  if(one)return Array(n).fill(one);
  const da=choice?[choice]:[1,2,3,4,5,6],out=[],vorrat={};let runde=[];
  while(out.length<n){
    if(!runde.length)runde=R.shuffle(da);
    const b=runde.pop();
    if(!vorrat[b]?.length)vorrat[b]=R.shuffle(types.filter(t=>t.block===b));
    out.push(vorrat[b].pop());
  }
  return out.sort((a,b)=>a.choice-b.choice);
}
/* a) und b) stehen nebeneinander: gleicher Ausschnitt, damit die Achsen auf einer Höhe liegen */
function gleichGross([a,b]){
  const g=a.graph,h=b.graph;if(!g||!h)return;
  for(const k of ['x','y']){
    const u=g[k],v=h[k];if(u.step!==v.step&&k==='x'||u.box!==v.box||u.min>0||v.min>0)continue;
    const p=u.step||1,q=v.step||1,lo=Math.min(u.min/p,v.min/q),hi=Math.max(u.max/p,v.max/q);
    Object.assign(u,{min:lo*p,max:hi*p});Object.assign(v,{min:lo*q,max:hi*q});
  }
}
function makeSheet(s){
  const code=encode(s),R=TT.makeRng(+code),n=CNT[s.c],groups=[],seen=new Set(),lauf={};
  for(const b of folge(R,s.choice,n/2)){
    const items=[];lauf[b.id]??=R.int(0,59);
    for(let versuch=0;items.length<2;versuch++){
      const t=task(R,b.id,s.d,lauf[b.id]),key=t.q+JSON.stringify([t.graph,t.tab]);
      if(seen.has(key)&&versuch<300)continue;
      lauf[b.id]++;seen.add(key);items.push(t);
    }
    gleichGross(items);groups.push({typ:b.id,title:b.name,items});
  }
  const G=R.shuffle(['T1','T2','T3']),basics=Array.from({length:Math.ceil(n/4)+3},(_,i)=>TT.grund(R,G[i%3],s.d,{v:'x',noGap:true}));
  return {code,groups,grund:basics.slice(0,-3),mehr:basics.slice(-3)};
}
return {types,byId,blocks,tipp:(id,d)=>{const t=byId[id].tip;return Array.isArray(t)?t[d]:t},   // manche Tipps gibt es je Stufe
  KERN,CNT,VAR,encode,decode,makeSheet,oneTask:(typ,d,seed)=>task(TT.makeRng(seed),typ,d)};
})();
if(typeof module!=='undefined')module.exports=MT;
