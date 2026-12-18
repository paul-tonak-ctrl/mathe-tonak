/* Klasse 9 · Quadratische Funktionen. Nummern bleiben unabhängig von #3 und #7.
   Auswahl 0 = gemischt, 1..6 = Bereich, 7..46 = Einzeltyp in fester Reihenfolge.
   47 × 3 Stufen × 2 Hilfsmittel × 4 Längen × 880 Varianten = 992640 Nummern. */
var MT = (function () {
'use strict';
const TT = typeof MTT !== 'undefined' ? MTT : require('../../shared/terme.js');
const CNT = [4,6,8,12], VAR = 880;
const blocks = ['Gemischt','Zeichnen und Ablesen','Verschieben und Strecken','Eigenschaften','Nullstellen','Gleichung aufstellen','Schnittpunkte'];
/* Häufige Grundaufgaben kommen in gemischten Blättern doppelt so oft dran. */
const KERN = ['A10','B09','C01','B05','B06','A09','B07','C08','C10','E07','C09','F05','F06','G01','G03'];
const types = [], byId = {};
function add(block,id,name,tip,method,trap) {
  const type = {block,id,name,choice:blocks.length+types.length,tip,method,trap};
  types.push(type); byId[id]=type;
}
add(3,'A02','Quadratische Terme erkennen','Löse zuerst die Klammern auf.','Fasse die Potenzen zusammen und prüfe den Faktor vor $x^2$.','Zwei quadratische Summanden können sich aufheben.');
add(1,'A04','Tabelle der Normalparabel','Setze jeden Wert mit Vorzeichen ein.','Quadriere die Zahl. Vergleiche gegenüberliegende Stellen.','Das Quadrat einer negativen Zahl ist positiv.');
add(1,'A05','Parabeln y = ax² zeichnen','Beginne mit dem Ursprung.','Quadriere zuerst und multipliziere dann mit $a$. Verbinde die Punkte zu einer glatten Kurve.','Beachte die Einheit jeder Achse.');
add(3,'A06','Änderungen vergleichen','Gehe in gleich großen Schritten nach rechts.','Ziehe jeweils den vorigen Wert ab. Vergleiche die Zuwächse.','Nur bei der Geraden ist der Zuwachs konstant.');
add(3,'A08','Funktionswerte','Ersetze jedes $x$ durch die gegebene Zahl.','Rechne erst die Klammer, dann das Quadrat, dann den Rest.','Negative Zahlen vor dem Quadrieren einklammern.');
add(3,'A09','Punktprobe','Setze die erste Koordinate für $x$ ein.','Vergleiche das Ergebnis mit der zweiten Koordinate.','Prüfe jeden Punkt einzeln.');
add(1,'A10','Tabelle einer Parabel','Wo liegt der Scheitel?','Berechne die Werte auf einer Seite und nutze die Spiegelung.','Gleiche Höhe bedeutet gleichen Abstand von der Achse.');
add(2,'B01','Nach oben oder unten','Vergleiche die Zahlen außerhalb des Quadrats.','Ziehe die alte Höhe von der neuen ab.','Auch zwei negative Höhen können einen positiven Unterschied haben.');
add(2,'B02','Nach links oder rechts','Wann wird die Klammer null?','Löse die Gleichung für die Scheitelstelle.','Ein Plus in der Klammer verschiebt nach links.');
add(2,'B03','Öffnung und Breite','Vergleiche zuerst die Beträge der Faktoren.','Der größere Betrag macht die Parabel schmaler. Dann prüfe die Vorzeichen.','Ein negatives Vorzeichen dreht die Öffnung um.');
add(2,'B05','Veränderungen beschreiben','Beginne bei der Normalparabel.','Betrachte zuerst den Faktor und dann die beiden Verschiebungen.','Eine spätere Spiegelung ändert auch die Höhe.');
add(2,'B06','Vom Text zum Term','Notiere die neue Scheitelstelle.','Setze den Faktor und die Verschiebung in $a(x-d)^2+e$ ein.','Bei abschließender Spiegelung wechselt auch das Vorzeichen von $e$.');
add(3,'B07','Scheitel und Achse','Setze den Inhalt der Klammer null.','Lies die Höhe ab und schreibe $S(d|e)$ und $x=d$ auf.','Die Achse ist eine senkrechte Gerade.');
add(1,'B09','Mit Tabelle zeichnen','Suche zuerst die Scheitelstelle.','Wähle Stellen links und rechts davon, setze ein und zeichne die Punkte.','Verbinde die Punkte ohne Lineal.');
add(1,'C01','Kennpunkte ablesen','Prüfe die Skala beider Achsen.','Lies den Scheitel und die Schnitte mit den Achsen ab.','Ein Punkt kann mehrere Rollen haben.');
add(3,'C02','Spiegelpunkt','Wie weit liegt der Punkt von der Achse entfernt?','Gehe genauso weit auf die andere Seite. Die Höhe bleibt gleich.','Ein Punkt auf der Achse bleibt fest.');
add(3,'C03','Achse aus zwei Punkten','Beide Punkte liegen auf derselben Höhe.','Bilde den Mittelwert der beiden verschiedenen x-Koordinaten.','Die Höhe des Scheitels ist dadurch noch nicht festgelegt.');
add(5,'F01','Normalbreite ablesen','Lies den Scheitel ab.','Prüfe die Öffnung und setze $a=1$ oder $a=-1$ ein.','Achte auf halbe Einheiten.');
add(5,'F06','Gleichung aus dem Graphen','Suche S und einen weiteren Gitterpunkt.','Teile den Höhenunterschied durch das Quadrat des waagerechten Abstands.','Der Abstand wird vom Scheitel aus gemessen.');
add(3,'C04','Monotonie','Wo wechselt die Richtung?','Lies beide Äste von links nach rechts und beschränke die Intervalle auf $D$.','Bei Öffnung nach unten steigt der linke Ast.');
add(3,'C05','Definitions- und Wertebereich','Welche x-Werte sind erlaubt?','Bestimme die erreichbaren Höhen am Scheitel und an den Rändern.','Ein offener Randpunkt gehört nicht zum Intervall.');
add(3,'C06','Extremwert','Suche den Scheitelpunkt.','Das Vorzeichen vor dem Quadrat entscheidet über Maximum oder Minimum.','Stelle und Wert sind zwei verschiedene Angaben.');
add(3,'C08','Schnitt mit der y-Achse','Welche x-Koordinate hat jeder Punkt auf der y-Achse?','Prüfe, ob null erlaubt ist. Berechne dann $f(0)$.','Der Schnitt mit der y-Achse ist im Allgemeinen keine Nullstelle.');
add(4,'C09','Stellen zu einem Funktionswert','Setze den Wert für $f(x)$ ein.','Forme zur normierten Gleichung um und verwende die pq-Formel.','Prüfe beide Stellen auf Zulässigkeit.');
add(3,'C10','Eigenschaften verbinden','Suche den Scheitel und die Öffnung.','Ergänze Achse, Achsenschnitte und erreichbare Höhen, soweit verlangt.','Rechne jeden Achsenschnitt einzeln nach.');
add(5,'D02','Ausmultiplizieren','Löse zuerst das Quadrat mit der binomischen Formel auf.','Verteile den Vorfaktor auf alle Glieder und fasse zusammen.','Vergiss das gemischte Glied nicht.');
add(4,'E01','Anzahl der Nullstellen','Vergleiche Scheitelhöhe und Zielhöhe.','Überlege, in welche Richtung sich die Äste vom Scheitel entfernen.','Eine Berührung zählt als eine Stelle.');
add(4,'E02','Nullstellen prüfen','Setze die vermutete Nullstelle ein.','Vergleiche das Ergebnis mit null und kontrolliere gegebenenfalls die zweite Stelle.','Gerundete Zahlen können einen kleinen Rest lassen.');
add(4,'E07','pq-Formel','Bringe alles auf eine Seite.','Teile durch den Faktor vor $x^2$ und setze $p$ und $q$ mit Vorzeichen ein.','Eine negative Zahl unter der Wurzel bedeutet keine reelle Lösung.');
add(4,'E13','Grafisch lösen','Zeichne die gesuchte Höhe als waagerechte Gerade ein.','Lies die Stellen unter den Schnittpunkten ab.','Gesucht sind die x-Koordinaten.');
add(5,'F02','Faktor aus einem Punkt','Setze beide Koordinaten ein.','Teile die Höhe durch das Quadrat der Stelle, sofern diese nicht null ist.','Bei $x=0$ musst du die Bedingung gesondert prüfen.');
add(5,'F05','Scheitel und Punkt','Setze die Koordinaten des Scheitels in die Scheitelpunktform ein.','Setze dann den weiteren Punkt ein und löse nach $a$ auf.','Ziehe zuerst die Scheitelhöhe ab.');
add(6,'G01','Schnitte ablesen','Suche Stellen mit gleicher Höhe.','Lies an jeder Begegnung beide Koordinaten ab.','Berücksichtige die Skalierung.');
add(6,'G02','Gemeinsamer Punkt','Setze die Stelle in beide Funktionen ein.','Vergleiche beide Ergebnisse mit der angegebenen Höhe.','Gleiche Ergebnisse allein reichen nicht aus.');
add(6,'G03','Gerade und Parabel','Setze $f(x)=g(x)$.','Löse die Differenzgleichung mit der pq-Formel und setze die Stellen in die Gerade ein.','Berechne die Höhe vor dem Runden.');
add(6,'G04','Lage der Geraden','Wie viele gemeinsame Punkte gibt es?','Untersuche die Differenz beider Terme oder zähle am Bild.','Bei genau einem gemeinsamen Punkt ist die Gerade Tangente.');
add(5,'H03','Brückenbogen aufstellen','Markiere Mitte und beide Enden.','Setze den Scheitel und einen Endpunkt in die Scheitelpunktform ein.','Die Spannweite ist doppelt so groß wie der Abstand zur Mitte.');
add(3,'H05','Höhe am Bogen','Wo ist der Ursprung?','Rechne den Abstand in eine x-Koordinate um und setze sie ein.','Die Entfernung vom Rand ist nicht der Abstand zur Mitte.');
add(3,'H08','Höchster Punkt','Suche den Scheitel der Flugbahn.','Bestimme Zeitpunkt und Höhe. Für den Höhengewinn ziehst du die Anfangshöhe ab.','Verwechsle Sekunden und Meter nicht.');
add(4,'H09','Landung und Zielhöhe','Setze die Zielhöhe für $h(t)$ ein.','Löse mit der pq-Formel und prüfe die Zeiten am Modell.','Der Flug beginnt erst bei null Sekunden.');

const encode=s=>String(((((s.choice*3+s.d)*2+Number(s.tr))*4+s.c)*VAR)+s.seed).padStart(6,'0');
function decode(code){
  if(!/^\d{6}$/.test(code)||+code>=992640)return null;
  const n=Math.floor(+code/VAR);
  return {choice:Math.floor(n/24),d:Math.floor(n/8)%3,tr:!!(n&4),c:n%4,seed:+code%VAR};
}
const N=v=>String(+v.toFixed(8)).replace('.','{,}');
const M=s=>'$'+s+'$';
const addN=v=>v<0?N(v):v>0?'+'+N(v):'';
const coef=v=>v===1?'':v===-1?'-':N(v);
const par=v=>v<0?'('+N(v)+')':N(v);
const pt=(x,y,n='')=>n+'('+N(x)+'|'+N(y)+')';
const nf=(a,b,c,x='x')=>coef(a)+x+'^2'+(b?(b>0?'+':'')+coef(b)+x:'')+addN(c);
const sp=(a,d,e,x='x')=>coef(a)+(d?'('+x+addN(-d)+')':x)+'^2'+addN(e);
const lin=(m,n)=>m?coef(m)+'x'+addN(n):N(n);
const range=(lo,hi)=>'['+N(lo)+';'+N(hi)+']';
const eq=(s,name='f')=>M('y='+name+'(x)='+s);
const arrow=(v,left,right)=>M(N(Math.abs(v)))+' '+(Math.abs(v)===1?'Einheit':'Einheiten')+' '+(v<0?left:right);
const horiz=v=>arrow(v,'nach links','nach rechts'), vert=v=>arrow(v,'nach unten','nach oben');
const form=a=>(a<0?'nach unten':'nach oben')+' geöffnet';
const fact=a=>Math.abs(a)===1?'Normalbreite':(Math.abs(a)>1?'gestreckt':'gestaucht')+' mit Faktor '+M(N(Math.abs(a)));
const pqText='x_{1,2}=-\\frac p2\\pm\\sqrt{\\left(\\frac p2\\right)^2-q}';
/* Erst normieren, dann den Radikanden auswerten. Nur die letzte Zeile runden. */
function pq(a,b,c,sol,x='x'){
  const p=b/a,q=c/a,h=-p/2,r=h*h-q;
  if(b||a!==1)sol.push(M('0='+nf(a,b,c,x)+(a===1?'':'\\quad | :'+par(a))));
  if(a!==1)sol.push(M('0='+nf(1,p,q,x)));
  if(b===0){   // nur x² und eine Zahl: umstellen statt pq-Formel
    sol.push(M(x+'^2='+N(-q)));
    if(q>0){sol.push('Ein Quadrat ist nie negativ. Keine reelle Lösung.');return []}
    const w=Math.sqrt(-q),xs=q?[w,-w]:[0];
    if(q)sol.push(M(x+'_{1,2}=\\pm\\sqrt{'+N(-q)+'}'));
    sol.push(M(xs.map((z,i)=>x+'_'+(i+1)+(Number.isInteger(16*z)?'=':'\\approx')+N(+z.toFixed(2))).join(',\\quad ')));
    return xs;
  }
  sol.push(M('p='+N(p)+',\\quad q='+N(q)),M(pqText.replace('x',x)));
  sol.push(M(x+'_{1,2}='+N(h)+'\\pm\\sqrt{'+par(h)+'^2-'+par(q)+'}'));
  if(r<0){sol.push(M(N(r)+'<0')+' unter der Wurzel. Keine reelle Lösung.');return []}
  const xs=r?[h+Math.sqrt(r),h-Math.sqrt(r)]:[h];
  sol.push(M(x+'_{1,2}='+N(h)+'\\pm\\sqrt{'+N(r)+'}'));
  sol.push(M(xs.map((z,i)=>x+'_'+(i+1)+(Number.isInteger(16*z)?'=':'\\approx')+N(+z.toFixed(2))).join(',\\quad ')));
  return xs;
}

function task(R,typ,l,tr,k=0){
  const {int,pick,sign}=R, advanced=l===2, base=l===0;
  const nz=(n=4)=>sign()*int(1,n), half=()=>sign()*(int(0,3)+.5);
  let show;   // gedruckte Lösungszeilen bei Wertetabellen
  let a=base?1:pick(advanced?[.25,-.25,1.5,-1.5,-.5,.5]:[1,-1,2,-2,.5,-.5]);
  let d=base?0:nz(3), e=nz(), q='', sol=[], ans={}, extra={}, graph, table;
  const f=x=>a*(x-d)**2+e, S=()=>pt(d,e,'S'), term=()=>sp(a,d,e);
  const expanded=()=>nf(a,-2*a*d,f(0));
  const square=x=>d?'('+N(x)+addN(-d)+')^2':par(x)+'^2';   // (−1,5)² bzw. (−2+3)²
  const insert=x=>(a===1?'':a===-1?'-':N(a)+'\\cdot ')+square(x)+addN(e);
  const value=x=>'f('+N(x)+')='+insert(x)+'='+N(f(x));
  const pic=(points,mode='read',other={})=>{
    const unique=points.filter(([x],i)=>points.findIndex(p=>p[0]===x)===i);
    graph={mode,points:unique,scale:1,...other};
  };
  const makeTable=(xs,free=false,holes=[])=>{
    const ys=xs.map(f);
    table={xs,ys,free,holes};
    ans.ys=ys;
    xs.forEach((x,i)=>sol.push(M(holes.includes(i)?'x='+N(x)+',\\quad '+par(x)+'^2='+N(ys[i]):value(x))));
  };
  const ab=()=>M('a='+N(a)+',\\quad '+S());
  const points=xs=>xs.map(x=>[x,f(x)]);
  const describe=()=>[M('a='+N(a))+', '+form(a),'An der x-Achse spiegeln,',fact(a)+',',horiz(d)+',',vert(e)];
  const solveA=(x,y)=>{
    sol.push(M('y='+sp(2,d,e).replace(/^2/,'a')), M(N(y)+'=a\\cdot '+square(x)+addN(e)),
      ...((x-d)**2===1?[]:[M(N(y-e)+'='+N((x-d)**2)+'a')]),M('a='+N(a)),eq(term()));
  };
  switch(typ){
    case 'A02': {
      const b=nz(5), c=nz(5);
      if(advanced){
        q='Für welches '+M('k')+' ist '+M('(k'+addN(-b)+')x^2'+addN(c)+'x')+' linear?';
        sol=[M('k'+addN(-b)+'=0'),M('k='+N(b)),M('f(x)='+coef(c)+'x')];ans={parameter:b};
      }else{
        const quad=!!int(0,1);
        q='Quadratisch oder linear? Begründe. '+(base?eq(quad?nf(b,c,e):lin(c,e)):eq('x(x'+addN(c)+')'+(quad?'+':'-')+'x^2'+addN(e)));
        sol=[eq(base?(quad?nf(b,c,e):lin(c,e)):(quad?nf(2,c,e):lin(c,e))),quad?'Quadratisch, der Faktor vor '+M('x^2')+' ist ungleich null.':'Linear, kein quadratisches Glied.'];
        ans={quad};
      }
      extra={b,c};break;
    }
    case 'A04': case 'A05': case 'A10': case 'B09': {
      const draw=typ==='A05'||typ==='B09', normal=typ==='A04'||typ==='A05';
      let h=1;
      if(normal){a=draw?pick([1,-1,.5,-.5,2,-2]):1;d=e=0;if(!base)h=advanced?pick([.25,.5,.75]):.5}
      else {d=nz(draw?1:3);a=base?(draw?sign():1):pick(advanced?[-.5,.5,-.25,.25]:[-1,.5,-.5,1]);e=-Math.sign(a)*int(1,3)}
      let xs=[-2,-1,0,1,2].map(i=>d+i*h);
      if(typ==='A04'){
        const size=advanced?7:pick([5,6,7]);
        const start=int(-size+1,0);
        xs=Array.from({length:size},(_,i)=>(start+i)*h);
      }
      if(normal&&base&&typ==='A05')xs=R.shuffle([-2,-1.5,-1,-.5,.5,1,1.5,2].filter(x=>Math.abs(a*x*x)<=4.5)).slice(0,4).concat(0).sort((a,b)=>a-b);
      const free=(draw&&!base)||(typ==='A10'&&advanced);
      q=eq(advanced&&typ==='B09'?expanded():term())+'\n';
      if(typ==='A04'&&advanced)q+='Ergänze die Lücken. Die x-Werte haben gleiche Abstände.';
      else q+=(free?'Wähle fünf symmetrische Stellen um den Scheitel. ':'')+'Fülle die Tabelle aus.'+(draw?' Zeichne die Parabel.':'');

      if(free){
        const step=normal?(Math.abs(a)===1?int(1,advanced?7:8)/4:pick(Math.abs(a)===2||advanced?[.5,1,1.5]:[1,2])):pick([.5,1]);
        const radius=step<1?1.5:step,inner=step<1?step:.5;
        xs=[d-radius,d-inner,d,d+inner,d+radius];
        q=q.replace('Wähle fünf symmetrische Stellen um den Scheitel.', 'Wähle fünf Stellen um den Scheitel, darunter '+M('x='+N(d+sign()*step))+'.');
        if(advanced&&typ==='B09')sol.push(M('d=-\\frac{'+N(-2*a*d)+'}{2\\cdot '+par(a)+'}='+N(d)),M('f('+N(d)+')='+N(e)),'Also '+eq(term())+'.');
        sol.push('Eine mögliche Wahl um '+M(S())+':');
        show=sol.length+2;
      }
      makeTable(xs,free,typ==='A04'&&advanced?[1,5]:[]);
      if(draw){
        pic(points(xs),'draw',{scale:advanced&&typ==='A05'?.5:1});
        sol.push('Punkte zu einer glatten, symmetrischen Kurve verbinden.');
      }
      break;
    }
    case 'A06': {
      a=1;d=0;e=nz();const m=nz(3),u=int(-3,0),xs=[u,u+1,u+2,u+3],ys=xs.map(f),zs=xs.map(x=>m*x+e);
      const dif=vs=>vs.slice(1).map((v,i)=>N(v-vs[i])).join(',\\;');
      q=eq(term())+', '+eq(lin(m,e),'g')+'\nVergleiche die Zuwächse bei '+M('x='+xs.join(',\\;'))+'.';
      if(base)q+='\n'+M('f:\\ '+ys.join(',\\;'))+'\n'+M('g:\\ '+zs.join(',\\;'));
      else sol.push(M('f:\\ '+ys.join(',\\;')),M('g:\\ '+zs.join(',\\;')));
      sol.push(M('\\Delta f:\\ '+dif(ys)),M('\\Delta g:\\ '+dif(zs)),'Nur bei g sind sie konstant.');
      if(advanced){q+=' Begründe für Schrittweite '+M('h>0')+'.';sol.push(M('\\Delta f=(x+h)^2-x^2'),M('=2xh+h^2'),M('\\Delta g='+coef(m)+'h'))}
      extra={xs,m};ans={ys,zs};break;
    }
    case 'A08': case 'A09': {
      if(typ==='A09'&&base)e=0;
      const x=base?int(1,6):advanced?half():-int(1,5);
      if(typ==='A08'){
        if(advanced)a=pick([-.5,-.25,-1.5]);
        q=eq(term())+'\nBerechne '+M('f('+(advanced?(x<0?'-':'')+'\\frac{'+N(Math.abs(x)*2)+'}{2}':N(x))+')')+'.';
        sol=[M('f('+N(x)+')='+insert(x)),M('='+N(f(x)))];extra={x};ans={y:f(x)};
      }else{
        const P=[x,f(x)+(int(0,1)?0:sign())],Q=[x+1,f(x+1)],g=x=>f(x)+x-P[0];
        const pts=advanced?[P,Q]:[P];
        q=eq(term())+(advanced?'\n'+eq(nf(a,1-2*a*d,f(0)-x),'g'):'')+'\nPrüfe die Zugehörigkeit von '+pts.map(([u,v],i)=>M(pt(u,v,'PQ'[i]))).join(' und ')+'.';
        ans.matches=pts.map(([u,v],i)=>(advanced?[f,g]:[f]).map((fn,j)=>{
          const y=fn(u),ok=y===v;
          sol.push(M('fg'[j]+'('+N(u)+')='+N(y))+' → '+ 'PQ'[i]+(ok?' liegt auf ':' liegt nicht auf ')+'fg'[j]+'.');return ok;
        }));extra={pts};
      }
      break;
    }
    case 'B01': {
      const from=advanced?nz():0;
      a=1;d=0;e=from+(base?nz(6):sign()*(int(0,6)+.5));
      q='Wie verschiebst du '+M('f(x)='+sp(1,0,from))+' zu '+M('g(x)='+term())+'?';
      sol=[M('\\Delta y='+N(e)+'-'+par(from)+'='+N(e-from)),vert(e-from)];extra={from};ans={dy:e-from};break;
    }
    case 'B02': case 'B07': {
      d=base?nz(6):typ==='B02'?half():nz();
      if(typ==='B02'||base)e=0;
      if(advanced){a=4;d=sign()*(int(0,6)+.5)}
      const expr=advanced?'(2x'+addN(-2*d)+')^2'+addN(e):term();
      q=eq(expr)+'\n'+(typ==='B02'?'Beschreibe die horizontale Verschiebung.':'Gib Scheitel und Symmetrieachse an.');
      sol=[M((advanced?'2x'+addN(-2*d):'x'+addN(-d))+'=0'),M('x='+N(d)),typ==='B02'?horiz(d):M(S()+',\\quad x='+N(d))];ans={d,e};break;
    }
    case 'B03': {
      d=e=0;a=base?pick([1,-1,2,-2]):advanced?sign()*pick([.25,.5,.75,1.25,1.5,1.75,2.5]):pick([-.5,-2,.5,2]);
      const b=advanced?-a:base?pick([1,-1,2,-2].filter(v=>v!==a)):pick([-.25,1,-1]);
      q=eq(term())+', '+eq(sp(b,0,0),'g')+'\nVergleiche Öffnung und Breite.';
      const cmp=Math.sign(Math.abs(a)-Math.abs(b));
      sol=['f '+form(a)+', g '+form(b),M('|'+N(a)+'|'+(cmp>0?'>':cmp<0?'<':'=')+'|'+N(b)+'|'),cmp===0?'Gleich breit.':(cmp>0?'f':'g')+' ist schmaler.'];
      if(base)pic([],'read',{second:b});
      extra={b};ans={cmp};break;
    }
    case 'B05': case 'B06': {
      d=nz();if(!base)a=pick([-.5,-2,-3]);
      const move=horiz(d)+' und '+vert(advanced?-e:e);
      if(typ==='B05'){
        q=eq(term())+'\nBeschreibe den Weg von '+M('y=x^2')+' zur Parabel.';
        sol=base?[horiz(d),vert(e)]:describe();
        if(advanced){q+=' Welche Verschiebung ist nötig, wenn du zuletzt an der x-Achse spiegelst?';sol.push('Vor der Spiegelung:',move+'.')}
        ans={dy:advanced?-e:e};
      }else{
        q='Gehe von '+M('y=x^2')+' aus. '+(base?'':'Multipliziere alle Höhen mit '+M(N(advanced?-a:a))+'. ')+'Verschiebe '+move+'.'+(advanced?' Spiegle dann an der x-Achse.':'')+' Gib den Term an.';
        if(advanced)sol.push('Vor der Spiegelung:',M(sp(-a,d,-e)));
        sol.push(ab(),eq(term()));ans={a,d,e};
      }
      break;
    }
    case 'C01': case 'F01': case 'F06': {
      d=base?0:advanced&&typ!=='F06'?sign()*.5:sign();
      a=typ==='F06'?(base?sign():advanced?pick([-.25,.25]):pick([-.5,.5])):base?1:sign();
      const h=base||typ==='F01'?1:2;
      e=nz(2);
      if(typ==='C01'){
        const r=base?1:advanced?pick([.5,1]):pick([1,2]);
        if(base){a=sign()*int(1,4);d=pick([0,1,-1]);if(d!==0){e=0}else e=-a;}
        else{
          d=advanced?sign()*pick([.5,1.5]):sign();
          a=sign()*(advanced?(Math.abs(d)===.5?pick([2,4]):2):r===1?int(1,3):1);
          e=-a*r*r;
        }
        const xs=e===0?[d]:[d-r,d+r];
        q='Lies Scheitel und alle Achsenschnittpunkte ab.';
        sol=[M(S()),M(pt(0,f(0),'Y')),M(xs.map((x,i)=>pt(x,0,'N_'+(i+1))).join(',\\quad '))];
        pic([[d,e],[0,f(0)],...points(xs)]);ans={d,e,xs,y:f(0)};
      }else{
        if(base){d=nz(1);if(typ==='F01')a=sign()}
        const x=d-Math.sign(d)*h,y=f(x);
        q='Bestimme die Funktionsgleichung.'+(advanced?(typ==='F06'?' Prüfe an einem dritten Punkt.':' Gib auch die allgemeine Form an.'):'');
        sol.push(M(S()));
        if(typ==='F01'){sol.push(form(a)+', '+M('a='+N(a)),eq(term()));if(advanced)sol.push(eq(expanded()))}
        else {sol.push(M(pt(x,y,'P')));solveA(x,y);if(advanced)sol.push('Probe am Spiegelpunkt:',M(value(2*d-x)))}
        const probe=advanced&&typ==='F06';
        pic(probe?points([d,x,2*d-x]):points([d,x]),'read',{given:base&&typ==='F06'?[[x,y]]:[],scale:probe?2:1});
        ans={a,d,e};
      }
      break;
    }
    case 'C02': case 'C03': {
      d=base?(typ==='C02'?0:int(2,5)):half();const h=int(1,4),y=typ==='C03'&&base||typ==='C02'&&advanced?0:nz();
      const u=d-h,v=d+h;
      if(typ==='C02'){
        q=advanced?'Eine Parabel hat '+M(pt(d,-h*h,'S'))+' und die Nullstelle '+M('x_1='+N(u))+'. Bestimme die zweite. Was gilt beim Spiegeln von S?':'Spiegle '+M(pt(u,y,'P'))+' an '+M('x='+N(d))+'.';
        sol=[M('x_{2}=2\\cdot '+par(d)+'-'+par(u)+'='+N(v)),M(pt(v,y,advanced?'N_2':"P'"))];
        if(advanced)sol.push('S bleibt auf der Achse fest.');
        ans={v,y};
      }else{
        q=M(pt(u,y,'P'))+', '+M(pt(v,y,'Q'))+' liegen auf einer Parabel. Bestimme ihre Achse.'+(advanced?' Kennst du auch die Scheitelhöhe?':'');
        sol=[M('d=\\frac{'+N(u)+addN(v)+'}{2}='+N(d)),M('x='+N(d))];
        if(advanced)sol.push('Nein. Verschiedene Breiten sind möglich.');
        ans={d};
      }
      extra={u,v,y};break;
    }

    case 'C04': case 'C05': case 'C06': {
      if(base)a=sign();
      const up=a>0,ext=up?'Minimum':'Maximum',lo=d-int(1,3),hi=d+int(1,3);
      if(typ==='C04'){
        const left=up?'fallend':'steigend',right=up?'steigend':'fallend';
        q=eq(term())+'\nWo steigt und fällt der Graph?'+(advanced?' Untersuche nur '+M('D='+range(lo,hi))+'.':'');
        sol=[M(S())+', '+form(a),M(advanced?range(lo,d):'(-\\infty;'+N(d)+']')+' '+left,M(advanced?range(d,hi):'['+N(d)+';\\infty)')+' '+right];
        if(base)pic([[d,e]]);
        extra={lo,hi};ans={d,left,right};
      }else if(typ==='C05'){
        const domain=advanced?'('+N(d)+';'+N(hi)+']':'\\mathbb R';
        const w=advanced?(up?'('+N(e)+';'+N(f(hi))+']':'['+N(f(hi))+';'+N(e)+')'):up?'['+N(e)+';\\infty)':'(-\\infty;'+N(e)+']';
        q=eq(term())+'\nGib Definitions- und Wertebereich an.'+(advanced?' Beschränke dich auf '+M(N(d)+'<x\\le '+N(hi))+'.':'');
        sol=[M('D='+domain),M(S())+', '+form(a)];
        if(advanced)sol.push('S ausgeschlossen, '+M('f('+N(hi)+')='+N(f(hi))));
        sol.push(M('W='+w));extra={hi};ans={w,domain};
      }else if(advanced){
        const x=d+2,y=f(x);
        q='Bestimme die Parabel mit '+ext+' '+M(N(e))+' bei '+M('x='+N(d))+' durch '+M(pt(x,y,'P'))+'.';
        sol=[M(S())];solveA(x,y);extra={x,y};ans={a,d,e};
      }else{
        q=eq(term())+'\nGib das Extremum an.'+(base?'':' Begründe.');
        sol=[M(S())+', '+form(a),ext+' '+M(N(e))+' bei '+M('x='+N(d))];ans={d,e,ext};
      }
      break;
    }
    case 'C08': {
      if(base)a=sign();
      const exclude=advanced&&k%2===1;
      q=eq(base?expanded():advanced?coef(a)+'(x'+addN(-d)+')(x'+addN(-d)+')'+addN(e):term())+(exclude?', '+M('D=(0;\\infty)'):'')+'\nBestimme den Schnitt mit der y-Achse.';
      sol=exclude?[M('0\\notin D'),'Kein Schnittpunkt.']:[M(value(0)),M(pt(0,f(0),'Y'))];
      extra={exclude};ans={y:exclude?null:f(0)};break;
    }
    case 'C10': {
      a=sign();d=pick([-1,0,1]);e=-a*pick([1,4]);
      const h=Math.sqrt(-e/a),xs=[d-h,d+h];
      q=(base?'Lies ab. ':eq(advanced?expanded():term())+'\n')+'Gib S, Achse und Öffnung an.'+(base?'':' Ergänze Achsenschnitte und Wertebereich.');
      if(base)pic([[d,e]]);
      if(advanced)sol.push(M('d=-\\frac{'+N(-2*a*d)+'}{2\\cdot '+par(a)+'}='+N(d)),M('f('+N(d)+')='+N(e)));
      sol.push(M(S()+',\\quad x='+N(d)),form(a));ans={d,e,a};
      if(!base){
        sol.push(M(pt(0,f(0),'Y')),M('W='+(a>0?'['+N(e)+';\\infty)':'(-\\infty;'+N(e)+']')));
        ans.xs=pq(a,-2*a*d,f(0),sol);
        sol.push(M(xs.map(x=>pt(x,0)).join(',\\quad ')));
      }
      break;
    }
    case 'D02': {
      d=advanced?half():nz();if(l===1)a=pick([-1,-2,-3]);
      q=eq(term())+'\nMultipliziere aus und fasse zusammen.';
      sol=[M('y='+coef(a)+'('+nf(1,-2*d,d*d)+')'+addN(e)),M('='+nf(a,-2*a*d,a*d*d)+addN(e)),eq(expanded())];
      ans={coeff:[a,-2*a*d,f(0)]};break;
    }
    case 'E01': {
      a=sign();d=nz(2);e=pick([-2,-1,0,1,2]);
      q=(base?'Betrachte das Bild. ':eq(term())+'\n')+(advanced?'Für welche Höhen '+M('k')+' gibt es 0, 1 oder 2 Schnittpunkte mit '+M('y=k')+'?':'Begründe die Anzahl der Nullstellen.');
      const count=a*e<0?2:e===0?1:0;
      sol=[M(S())+', '+form(a)];
      if(base)pic([[d,e]]);
      if(advanced){
        sol.push(M('k'+(a>0?'<':'>')+N(e))+': kein Schnitt',M('k='+N(e))+': Berührung',M('k'+(a>0?'>':'<')+N(e))+': zwei Schnitte');
        ans={a,e};
      }else{
        sol.push(e===0?'S liegt auf der x-Achse.':'S liegt '+(e>0?'oberhalb':'unterhalb')+' der x-Achse.',count===1?'Eine Nullstelle.':count===2?'Zwei Nullstellen.':'Keine Nullstelle.');ans={count};
      }
      break;
    }
    case 'C09': case 'E02': case 'E07': case 'E13': {
      const read=typ==='E13', check=typ==='E02',level=typ==='C09'||read;
      const irr=advanced&&tr&&!read&&int(0,1);
      const h=base?int(1,typ==='C09'?12:3):pick([1,2,3]), target=typ==='C09'&&base?h*h:level&&!base?nz(3):0;
      a=read?sign():base?1:advanced?pick([.5,-.5,-2]):pick([-1,2,-2]);
      d=typ==='C09'&&base?0:read?int(-1,1):l===1&&typ==='E07'?half():nz(3);
      const r=irr?pick([2,3,5]):read?(base?pick([1,4]):1):typ==='E07'&&advanced?pick([0,-1,1,4,9]):l===1&&typ==='E07'?2.25:h*h;
      e=target-a*r;
      const b=-2*a*d,c=f(0);
      extra={target};
      if(read){
        const xs=[d-Math.sqrt(r),d+Math.sqrt(r)];
        q='Löse '+M('f(x)='+N(target))+' grafisch.'+(advanced?' Vergleiche mit dem Graphen von '+M('f(x)'+addN(-target))+'.':'');
        pic(points(xs),'level',{target});
        sol=[M('y='+N(target))+' waagerecht einzeichnen.',M('x_1='+N(xs[0])+',\\quad x_2='+N(xs[1]))];
        if(advanced)sol.push('Nach der Verschiebung liegen die Schnitte auf der x-Achse. Die Stellen bleiben gleich.');
        ans={xs};
      }else if(check){
        const candidates=base?[d+h+int(0,1)]:irr?[d+Math.sqrt(r),d-Math.sqrt(r)].map(x=>+x.toFixed(2)):[d+h,d-h+(advanced?1:0)];
        q=eq(expanded())+'\nPrüfe '+M(candidates.map(N).join(',\\;'))+' auf Nullstellen.'+(base?'':irr?' Sind sie exakt?':' Sind das alle?');
        const ok=candidates.map(x=>f(x)===0);
        sol=candidates.map((x,i)=>M('f('+N(x)+')='+N(f(x)))+(ok[i]?' → ja':' → nein'));
        if(!base)sol.push(irr?'Nur Näherungswerte.':ok.every(Boolean)?'Ja, zwei verschiedene sind bei Grad 2 alle.':'Nein, ein Wert ist falsch.');
        extra={candidates};ans={ok};
      }else{
        q=eq(level?term():expanded())+'\n'+(level?'Bestimme alle Stellen zu '+M('f(x)='+N(target))+(advanced?' für '+M('x\\ge '+N(d)):'')+'.':'Berechne die Nullstellen.');
        if(level)sol.push(M(N(target)+'='+expanded()));
        const roots=pq(a,b,c-target,sol);
        ans.xs=advanced&&level?roots.filter(x=>x>=d):roots;
        if(advanced&&level)sol.push('Zulässig ist nur '+M('x_1')+'.');
      }
      break;
    }
    case 'F02': case 'F05': {
      if(typ==='F02'){d=0;e=0}
      else d=advanced?half():nz();
      a=base?nz(6):advanced?pick([-2,2,-.5,.5]):pick([-2,-.5,.5]);
      const boundary=typ==='F02'&&advanced&&k%2;
      const x=boundary?0:d+(base?1:advanced&&typ==='F05'?1.5:nz(3));
      const y=boundary?pick([0,nz()]):f(x);
      extra={x,y};
      if(typ==='F02'){
        q='Für welche '+M('a\\ne 0')+' liegt '+M(pt(x,y,'P'))+' auf '+eq('ax^2')+'?';
        sol=[M(N(y)+'=a\\cdot '+par(x)+'^2')];
        if(boundary){ans={possible:y?'none':'all'};sol.push(y?'Widerspruch. Kein a passt.':'Jedes '+M('a\\ne 0')+' passt.')}
        else {sol.push(M('a=\\frac{'+N(y)+'}{'+N(x*x)+'}='+N(a)));ans={a}}
      }else{
        q='Bestimme die Gleichung mit '+M(S())+' durch '+M(pt(x,y,'P'))+'.'+(advanced?' Prüfe in allgemeiner Form.':'');
        solveA(x,y);
        if(l===1)sol.push('Probe am Spiegelpunkt:',M(value(2*d-x)));
        if(advanced)sol.push(eq(expanded()),M('f('+N(x)+')='+N(a*x*x)+addN(-2*a*d*x)+addN(f(0))),M('='+N(y)));
        ans={a,d,e};
      }
      break;
    }
    case 'G01': case 'G02': case 'G03': case 'G04': {
      const visual=typ==='G01'||typ==='G04'&&base;
      const m=base&&typ==='G03'?0:sign(),n=visual?int(-1,1):nz(3);
      const u=base||visual?0:nz(2),r=typ==='G04'?pick([-1,0,1]):advanced&&tr&&typ==='G03'?pick([2,3,5]):advanced&&typ==='G03'?2.25:visual?1:int(1,3)**2;
      a=base&&!visual?1:sign();d=u-m/(2*a);e=n+a*(u*u-r)-a*d*d;
      const g=x=>m*x+n, xs=r<0?[]:r===0?[u]:[u+Math.sqrt(r),u-Math.sqrt(r)];
      extra={m,n};
      const pair=eq(expanded())+'\n'+eq(lin(m,n),'g');
      if(visual)pic(points(xs),'compare',{m,n,hideLine:typ==='G01'&&!base});
      if(typ==='G01'){
        q=(base?'':('Zeichne auch '+eq(lin(m,n),'g')+'. '))+'Lies die gemeinsamen Punkte ab.'+(advanced?' Gib die Ablesegenauigkeit an.':'');
        sol=['Suche gleiche Höhen.',M(points(xs).map(p=>pt(...p)).join(',\\quad '))];
        if(advanced)sol.push('Beide liegen auf Gitterpunkten. Ein Kästchen entspricht 0,5.');
        ans={points:points(xs)};
      }else if(typ==='G02'){
        const x=advanced?xs[0]:xs[0]+int(0,1),y=g(x)+(advanced&&int(0,1)?sign():0);
        extra={m,n,x,y};ans={ok:f(x)===y&&g(x)===y};
        q=pair+'\nPrüfe, ob '+M(pt(x,y,'P'))+' auf beiden liegt.';
        sol=[M('f('+N(x)+')='+N(f(x))),M('g('+N(x)+')='+N(g(x))),ans.ok?'Ja, beide Höhen stimmen.':'Nein, die Höhe passt nicht zu beiden.'];
      }else if(typ==='G03'){
        q=pair+'\nBerechne die Schnittpunkte.';
        sol=[M(expanded()+'='+lin(m,n))];
        const roots=pq(a,-2*a*u,a*(u*u-r),sol);
        const pts=roots.map(x=>[x,g(x)]);
        pts.forEach(([x,y],i)=>sol.push(M('S_'+(i+1)+(Number.isInteger(2*x)?'':'\\approx')+pt(+x.toFixed(2),+y.toFixed(2)))));
        sol.splice(-2,0,M('y_i=g(x_i)='+lin(m,n).replace('x','x_i')));
        ans={points:pts};
      }else{
        q=(base?'':pair+'\n')+'Ist die Gerade Sekante, Tangente oder Passante? Begründe.'+(advanced?' Gib ggf. den Berührpunkt an.':'');
        if(!base)sol.push(M('0='+nf(1,-2*u,u*u-r))+' (normiert)',M('R='+par(-u)+'^2-'+par(u*u-r)+'='+N(r)));
        sol.push(['Kein Schnitt → Passante','Eine Berührung → Tangente','Zwei Schnitte → Sekante'][xs.length]);
        if(advanced&&r===0)sol.push(M(pt(u,g(u),'B')));
        ans={count:xs.length};
      }
      break;
    }
    case 'H03': case 'H05': {
      // Halbe Breite und Faktor so, dass die Bögen wie echte Brücken aussehen (nie höher als breit).
      const [w,k0]=pick([[4,-.125],[4,-.25],[4,-.5],[5,-.2],[6,-.125],[6,-.25],[8,-.125],[8,-.25],[10,-.05],[10,-.1],[10,-.125],[12,-.125],[14,-.125],[20,-.05]]),baseY=l===1?int(1,3):0;
      d=typ==='H03'&&advanced?w:0;
      a=k0;e=baseY-a*w*w;
      const x=int(1,w-1),y=f(x);
      extra={w,x};
      if(typ==='H03'){
        q='Ein Parabelbogen ist '+M(N(2*w))+' m breit. Die Enden liegen '+(baseY?M(N(baseY))+' m über dem Boden':'am Boden')+', die Spitze liegt '+M(N(e))+' m hoch. Der Ursprung liegt am Boden '+(d?'links am Bogen.':'unter der Spitze.')+' Bestimme die Gleichung.';
        const u=d+w;
        sol=[M(S()+',\\quad '+pt(u,baseY,'P'))];solveA(u,baseY);
        sol.push(M('D='+range(d-w,d+w))+' (in m)');ans={a,d,e};
      }else{
        const road=advanced?int(1,3)/4:0;
        q='Bogenhöhe in m ab Boden, Mitte bei '+M('x=0')+': '+M('h(x)='+term())+'. '+(base?'':'Der Bogen ist '+M(N(2*w))+' m breit. ')+(advanced?'Die Fahrbahn liegt '+M(N(road))+' m hoch. ':'')+'Wie hoch ist der freie Raum '+M(N(base?x:w-x))+' m '+(base?'rechts der Mitte':'vom rechten Rand')+(advanced?' in cm?':' in m?');
        if(!base)sol.push(M('x='+N(w)+'-'+N(w-x)+'='+N(x)));
        sol.push(M('h('+N(x)+')='+insert(x)+'='+N(y)));
        if(advanced)sol.push(M('('+N(y)+'-'+N(road)+')\\cdot100='+N((y-road)*100)));
        ans={height:advanced?(y-road)*100:y};extra.road=road;
        sol.push('Freie Höhe: '+M(N(ans.height))+(advanced?' cm':' m'));
      }
      break;
    }
    case 'H08': case 'H09': {
      a=-5;d=typ==='H09'?int(1,base?12:8)/2:int(1,4);
      const target=advanced&&typ==='H09'?int(1,4):0;
      e=typ==='H08'?5*d*d+int(1,3):5*(d+(base?0:int(1,2)))**2+target;
      const ht=advanced&&typ==='H08'||typ==='H09'?nf(a,-2*a*d,f(0),'t'):sp(a,d,e,'t');
      const ball=e<=25,er=ball?'er':'sie';   // über 25 m passt kein geworfener Ball mehr
      q=(ball?'Ein Ball':'Eine Modellrakete')+' fliegt ab '+M('t=0')+'. Höhe in m nach '+M('t')+' Sekunden:\n'+M('h(t)='+ht)+'.\n';
      if(typ==='H08'){
        q+='Wann und wie hoch ist '+er+' am höchsten?'+(!base?' Wie viel höher als beim Start?':'');
        if(advanced)sol.push(M('h(t)=-5(t^2'+addN(-2*d)+'t)'+addN(f(0))),M('=-5((t-'+N(d)+')^2-'+N(d*d)+')'+addN(f(0))),M('='+sp(a,d,e,'t')));
        sol.push(M(S()),'Nach '+M(N(d))+' s auf '+M(N(e))+' m.');
        if(!base)sol.push(M('h(0)='+N(f(0))), 'Gewinn: '+M(N(e)+'-'+N(f(0))+'='+N(e-f(0)))+' m');
        ans={d,e,gain:e-f(0)};
      }else{
        q+=target?'Wann erreicht '+er+' beim Sinken '+M(N(target))+' m?':'Wann landet '+er+' wieder am Boden?';
        sol.push(M('h(t)='+N(target)));
        const ts=pq(a,-2*a*d,f(0)-target,sol,'t');
        sol.push(base?'Null ist die Startzeit.':'Negative Zeit entfällt.','Nach '+M(N(ts[0]))+' s.');
        extra={target};ans={t:ts[0]};
      }
      break;
    }
    default:throw Error('Aufgabentyp '+typ);
  }
  return {typ,l,q,sol,giv:{a,d,e,...extra},ans,graph,table,show};
}

function makeSheet(s){
  const code=encode(s),R=TT.makeRng(+code),n=CNT[s.c],groups=[],seen=new Set();
  const single=types[s.choice-blocks.length], mixed=!s.choice;
  const order=[];
  if(single)while(order.length<n/2)order.push(single);
  else{
    const word=t=>t.id.startsWith('H');
    if(mixed){
      // Jede Aufgabe aus einem anderen Bereich, mindestens einmal Graph oder Eigenschaften und einmal Rechnen.
      const first=R.shuffle([1,2,3]),second=R.shuffle([4,5,6]);
      const areas=[first.pop(),second.pop(),...R.shuffle(first.concat(second))].slice(0,n/2);
      for(const b of areas){
        const own=types.filter(t=>t.block===b&&!word(t));
        order.push(R.pick(own.concat(own.filter(t=>KERN.includes(t.id)))));
      }
      // Ab Standard auf einem Teil der Blätter eine Anwendung, passend zu einem der Bereiche.
      const apps=types.filter(t=>word(t)&&areas.includes(t.block));
      if(s.d>0&&n>=6&&apps.length&&R.f()<.4){
        const app=R.pick(apps);order[areas.indexOf(app.block)]=app;
      }
    }else{
      const pool=types.filter(t=>t.block===s.choice);
      while(order.length<n/2)order.push(...R.shuffle(pool.slice()));
      order.length=n/2;
    }
    order.sort((x,y)=>x.block-y.block);
  }
  for(const type of order){
    const typ=type.id,items=[];
    // Im gemischten Blatt bereitet Teil a die einzige Anwendung in b vor.
    const intro=mixed&&({H03:'F05',H05:'A08',H08:'C06',H09:'E07'})[typ];
    for(let i=0;i<2;i++){
      let t,key,fn;
      for(let j=0;j<120;j++){
        t=task(R,intro&&i===0?intro:typ,s.d,s.tr,i);
        // Zufällige Grenzen, die gar nicht im Auftrag stehen, sind keine neue Aufgabe.
        key=JSON.stringify([t.q,t.graph&&[t.giv.a,t.giv.d,t.giv.e,t.graph],t.table]);
        // Beim Zeichnen möglichst jedes Mal eine andere Parabel, nicht nur andere x-Werte.
        if(t.graph?.mode==='draw')fn='f'+[t.giv.a,t.giv.d,t.giv.e];else fn=null;
        if(!seen.has(key)&&(!fn||j>60||!seen.has(fn)))break;
      }
      seen.add(key);if(fn)seen.add(fn);items.push(t);
    }
    groups.push({typ,items,title:intro?'Vom Term zur Anwendung':type.name});
  }
  const ids=R.shuffle(['T6','T3','T11']);
  const basics=Array.from({length:Math.ceil(n/4)+3},(_,i)=>TT.grund(R,ids[i%3],s.d,{v:'x',noGap:true}));
  return {code,groups,grund:basics.slice(0,-3),mehr:basics.slice(-3)};
}
return {types,byId,blocks,CNT,VAR,encode,decode,makeSheet,oneTask:(typ,l,tr,seed)=>task(TT.makeRng(seed),typ,l,tr,seed%2),N,pqText};
})();
if(typeof module!=='undefined')module.exports=MT;
