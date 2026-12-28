/* #9b · Aufgabentypen nach dem Katalog (Kennungen A1 bis E4). Version 1 (gen-v1.js) bleibt für alte Nummern
   und liefert die Systeme mit drei Variablen. Im Browser steht gen-v1.js direkt vor diesem Skript.
   Aufgabe: { typ, q (Zeilen; „I $…$“ = Gleichung des Systems), sol, rows [[a,b,c]] für ax+by=c, v = Lösung, giv }
   sol: je Eintrag ein Lösungsschritt, auch mehrzeilig. „I' $…$“ = Gleichung mit Namen, „---“ = Trennstrich.
   Schreibweise (Paul, 23.12.2026): beide Gleichungen, rechts die Umformung, Trennstrich, dann I' und II'.
   Steht nur noch eine Variable in der Gleichung (oder keine), hat sie keinen Namen mehr (Paul, 24.12.2026). */
var MT=(function(old){
'use strict';
const TT=typeof MTT!=='undefined'?MTT:require('../../shared/terme.js');
const blocks=['Gemischt','Zahlenpaare prüfen','Grafisch lösen','Rechnerisch lösen','Verfahren und Sonderfälle','Sachaufgaben','Drei Variablen'];
const KERN=['A1','B1','B3','C1','C2','C3','C4','D1','D3','E1','E4'];
/* Kern vom Grundlegenden zum Schwierigen: In dieser Reihenfolge kommen die Typen auf das Blatt aus einer eigenen Auswahl.
   Die Plätze stecken in der zehnstelligen Blattnummer, nach dem Einfrieren also nicht mehr ändern. */
const REIHENFOLGE=['A1','B1','B3','C1','C2','C3','C4','D1','D3','E1','E4'];
/* „Meine Übersicht“: je Bereich ein Schritt */
const UEBERSICHT=KERN;
const types=[
  [1,'A1','Zahlenpaare prüfen','Schreibe die Gleichung auf und direkt darunter dieselbe Gleichung mit den Zahlen.','Verwechsle $x$ und $y$ nicht: $(2|5)$ und $(5|2)$ sind verschiedene Paare.'],
  [1,'A2','Lösung durch Probieren finden','Stelle I zuerst nach $y$ um. Dann geht das Ausrechnen schneller.','Ein Paar, das nur in I passt, ist noch keine Lösung.'],
  [1,'A3','Eine Gleichung oder ein System','Ein Paar ist eine Lösung, wenn die Gleichung nach dem Einsetzen stimmt.','Eine einzelne Gleichung hat viele Lösungen. Das System verlangt, dass beide stimmen.'],
  [2,'B1','Grafisch lösen','Wähle für den zweiten Punkt eine Stelle, an der $y$ eine ganze Zahl ist.','Bei negativer Steigung geht es nach rechts und nach unten. Eine Gleichung wie $x=2$ ergibt eine senkrechte Gerade.'],
  [2,'B2','Gleichungen am Graphen ablesen','Suche auf jeder Geraden zwei Punkte, die genau auf dem Gitter liegen.','Verwechsle Steigung und y-Achsenabschnitt nicht.'],
  [2,'B3','Anzahl der Lösungen begründen','Stehen beide Gleichungen in der Form $y=mx+n$? Forme sonst zuerst um.','Verschiedene y-Achsenabschnitte bedeuten nicht „keine Lösung“. Bei verschiedenen Steigungen schneiden sich die Geraden trotzdem.'],
  [3,'C1','Gleichsetzungsverfahren','Auf den linken Seiten steht dasselbe. Also sind auch die rechten Seiten gleich.','Eine Zahl allein ist noch keine Lösung. Die Lösung ist ein Paar $(x|y)$.'],
  [3,'C2','Einsetzungsverfahren','Suche die Gleichung, in der eine Variable allein steht oder leicht allein zu stellen ist.','Steht vor der Klammer ein Minus, ändern sich beim Auflösen alle Vorzeichen in der Klammer.'],
  [3,'C3','Additionsverfahren','Schreibe die Gleichungen so untereinander, dass $x$ unter $x$ und $y$ unter $y$ steht.','Beim Vervielfachen musst du auch die rechte Seite malnehmen.'],
  [3,'C4','Subtraktionsverfahren','Rechne Spalte für Spalte: erst $x$, dann $y$, dann die rechte Seite.','Minus und minus ergibt plus: $5-(-3)=5+3$.'],
  [4,'D1','Verfahren wählen und begründen','Vergleiche I und II: Was ist bei $x$ gleich, was bei $y$?','Auch andere Wege führen zum Ziel. Gesucht ist der kürzeste.'],
  [4,'D2','Fehler finden','Rechne die Aufgabe selbst und vergleiche dann.','Gesucht ist die erste falsche Zeile. Die Zeilen danach sind nur Folgefehler.'],
  [4,'D3','Letzte Gleichung deuten','Ist die linke Seite von II ein Vielfaches der linken Seite von I?','$0=0$ heißt nicht, dass $x=0$ ist.'],
  [5,'E1','Gleichungen aus dem Text aufstellen','Unterstreiche im Text alle Zahlen und schreibe dazu, was gezählt wird.','Zähle in einer Gleichung nur Gleiches zusammen, also nur Stückzahlen oder nur Euro.'],
  [5,'E2','Geschichte erfinden','Überlege, was man zählen oder bezahlen kann, zum Beispiel Tiere, Karten oder Stunden.','Zähle in einer Gleichung nur Gleiches zusammen, also nur Stückzahlen oder nur Euro.'],
  [5,'E3','Ergebnis im Sachzusammenhang prüfen','Stell dir die Situation vor: Welche Zahlen können dort vorkommen?','Eine Lösung der Gleichungen muss nicht zur Situation passen.'],
  [5,'E4','Sachaufgabe ganz lösen','Jede Angabe im Text ergibt eine Gleichung.','Beantworte am Ende die Frage aus dem Text, nicht nur „$x=5$“.'],
  [6,'C5a','Drei Variablen mit beiden Verfahren','Sieh dir die Zahlen vor $z$ an. Wann fallen sie beim Addieren oder Subtrahieren weg?','Benutze beim zweiten Mal nicht wieder dieselben beiden Gleichungen.'],
  [6,'C5b','Drei Variablen durch Addition','Sieh dir die Zahlen vor $z$ an. Wann fallen sie beim Addieren oder Subtrahieren weg?','Benutze beim zweiten Mal nicht wieder dieselben beiden Gleichungen.'],
  [6,'C5c','Drei Variablen durch Subtraktion','Sieh dir die Zahlen vor $z$ an. Wann fallen sie beim Addieren oder Subtrahieren weg?','Benutze beim zweiten Mal nicht wieder dieselben beiden Gleichungen.']
].map(([block,id,name,tip,trap],i)=>({block,id,name,tip,trap,choice:blocks.length+i,kern:KERN.includes(id)}));
const byId=Object.fromEntries(types.map(t=>[t.id,t]));
// Typnamen aus Version 1, damit Hilfe und Kasten auch bei alten Blättern passen
const ALT={gleich:'C1',ein:'C2',ax:'C3',ay:'C3',sx:'C4',sy:'C4',mix:'C5a',aaa:'C5b',sss:'C5c'};
for(const t of old.types)byId[t.id]={...byId[ALT[t.id]],id:t.id,name:t.name};
// 27 Auswahlen × 3 Stufen × 2 Hilfsmittel × 4 Längen × 1543 Varianten.
const VAR=1543,CNT=old.CNT;
/* Zehn Stellen: Blatt aus einer eigenen Auswahl von höchstens MAXWAHL Kerntypen.
   Auswahl als Bits nach REIHENFOLGE (11 Bit) · Schwierigkeit · Taschenrechner · Anzahl · 99 Varianten */
const WVAR=99,MAXWAHL=6;
const wahlFolge=ids=>TT.wahlFolge(REIHENFOLGE,types,ids);
function encode({choice,d,tr,c,seed,wahl}){
  if(wahl&&wahl.some(id=>!REIHENFOLGE.includes(id)))return TT.wahlCode(wahl.map(id=>types.indexOf(byId[id])),d,tr,c,seed);
  if(wahl)return String((((wahl.reduce((m,id)=>m+2**REIHENFOLGE.indexOf(id),0)*3+d)*2+Number(tr))*4+c)*WVAR+seed%WVAR).padStart(10,'0');
  return String((((choice*3+d)*2+Number(tr))*4+c)*VAR+seed).padStart(6,'0');
}
function decode(code){
  if(/^\d{13}$/.test(code))return TT.wahlLies(code,REIHENFOLGE,types,MAXWAHL);        // mit Zusatztypen
  if(/^\d{10}$/.test(code)){
    const n=Math.floor(+code/WVAR),m=Math.floor(n/24),wahl=REIHENFOLGE.filter((_,i)=>Math.floor(m/2**i)%2);
    return m>=2**REIHENFOLGE.length||!wahl.length||wahl.length>MAXWAHL?null:{choice:0,wahl,d:Math.floor(n/8)%3,tr:!!(n&4),c:n%4,seed:+code%WVAR};
  }
  if(!/^\d{6}$/.test(code)||+code>=24*(blocks.length+types.length)*VAR)return null;
  const n=Math.floor(+code/VAR);
  return {choice:Math.floor(n/24),d:Math.floor(n/8)%3,tr:!!(n&4),c:n%4,seed:+code%VAR};
}
function previous(code){
  const s=old.decode(code);
  if(!s)return null;
  const one=old.types[s.choice-old.blocks.length];
  const choice=one?byId[ALT[one.id]].choice:[0,3,byId.C3.choice,byId.C4.choice,6][s.choice];
  return {...s,choice,previous:code};
}

/* ---- Schreibhilfen ---- */
const R9=v=>+v.toFixed(9);
// ganze Zahl oder Bruch mit Nenner bis 6
function fr(v){
  for(const d of [1,2,3,4,5,6]){const n=Math.round(v*d);if(Math.abs(v*d-n)<1e-9)return d===1?String(n):(n<0?'-':'')+'\\tfrac{'+Math.abs(n)+'}{'+d+'}'}
  throw Error('Bruch '+v);
}
const par=v=>v<0?'('+fr(v)+')':fr(v);
const mal=(c,u)=>c===1?u:c===-1?'-'+u:fr(c)+u;
// Summe aus [Zahl, Variable], Nullen fallen weg
function poly(...ts){
  let s='';
  for(const [c,u] of ts){if(!c)continue;const x=u?mal(c,u):fr(c);s+=s&&c>0?'+'+x:x}
  return s||'0';
}
const eq=([a,b,c])=>poly([a,'x'],[b,'y'])+'='+c;
const line=(m,b)=>'y='+poly([m,'x'],[b,'']);
const pair=(x,y)=>'('+fr(x)+'|'+fr(y)+')';
// eingesetzte Zahlen: 2·3+(−1)
const ein=(c,v,first)=>{
  const z=Math.abs(c)===1?(first&&c>0?fr(v):par(v)):fr(Math.abs(c))+'\\cdot '+par(v);
  return (c<0?'-':first?'':'+')+z;
};
const wert=([a,b],[x,y])=>a&&b?ein(a,x,true)+ein(b,y):a?ein(a,x,true):ein(b,y,true);
const S=s=>'$'+s+'$';
const op=s=>'\\quad|\\,'+s;
const minus=(c,u)=>op((c>0?'-':'+')+(u?mal(Math.abs(c),u):fr(Math.abs(c))));
const durch=a=>op('{:}\\,'+par(a));
/* ---- einheitliches Lösungsbild: I, II, Umformung rechts, Trennstrich, I', II', … ---- */
const TR='---\n';
const strich=n=>"'".repeat(n);
const RN=(n,p=0)=>'\\text{'+n+'}'+strich(p);                                   // Gleichungsname in der Umformung
const rm=(n,p,e,o='')=>n+strich(p)+' '+S(e+o);                                // Zeile „II' $…$“
/* a·u + b = c·u + d Zeile für Zeile lösen; tr = Trennstrich davor */
function loese(L,u,a,b,c,d,{tr=false}={}){
  const z=o=>{const e=poly([a,u],[b,''])+'='+poly([c,u],[d,'']);L.push((tr?TR:'')+S(e+o));tr=false};
  if(c){z(minus(c,u));a-=c;c=0}
  if(b){z(minus(b));d-=b;b=0}
  if(a!==1){z(durch(a));d=R9(d/a);a=1}
  z('');
  return d;
}
/* Werte in die gedruckte Gleichung einsetzen: 2x-3y=1 → 2\cdot 5-3\cdot 3=1 */
const setze=(e,werte)=>e.replace(/(\d|\})?([xyz])/g,(m,a,w,i,s)=>!(w in werte)?m:a?a+'\\cdot '+par(werte[w]):i===0||s[i-1]==='='?fr(werte[w]):par(werte[w]));
/* bekannten Wert in eine Gleichung einsetzen und nach der anderen Variable auflösen; j = 0: x ist bekannt.
   Die Gleichung steht zuerst mit den Variablen da, genau darunter mit dem Wert. kopf = false: Sie steht schon darüber. */
function rest(L,row,j,v,name,kopf=true){
  const A=row[j],B=row[1-j],w='xy'[1-j],known=A*v[j],e=eq(row),roh=setze(e,{['xy'[j]]:v[j]});
  const vor=kopf?S('xy'[j])+' in '+name+' einsetzen:\n'+name+' '+S(e)+'\n':TR;
  if(!known){L.push(vor+S(roh));loese(L,w,B,0,0,row[2]);return}
  if(Math.abs(A)===1&&v[j]>0)L.push(vor+S(roh+minus(known)));
  else {L.push(vor+S(roh));L.push(S((j?poly([B,w],[known,'']):poly([known,''],[B,w]))+'='+row[2]+minus(known)))}
  loese(L,w,B,0,0,row[2]-known);
}
/* Wert in „w = Term“ (oder „k·w = Term“) einsetzen */
function terme(L,u,wert,name,e,k,w,erg){
  const roh=setze(e,{[u]:wert}),kurz=mal(k,w)+'='+fr(k*erg);
  L.push(S(u)+' in '+name+' einsetzen:\n'+name+' '+S(e)+'\n'+S(roh));
  if(k>1)L.push(S(kurz+durch(k)));
  if(roh!==w+'='+fr(erg))L.push(S(w+'='+fr(erg)));
}
const lsg=v=>'Lösung: '+S(pair(...v));
/* Probe: Gleichung mit Variablen, genau darunter mit den Werten, dann beide Seiten ausgerechnet; w = Wert der Seiten */
function probe(name,e,v,w){
  const roh=setze(e,Object.fromEntries(v.map((t,i)=>['xyz'[i],t]))),aus=fr(w)+'='+fr(w);
  return 'Probe in '+name+':\n'+name+' '+S(e)+'\n'+S(roh)+(roh===aus?'':'\n'+S(aus));
}
/* I und II vervielfachen (Faktoren f, g) und verrechnen; o(p) = Umformung, zum Beispiel I' + II'. Die neue Gleichung schreibt der Aufrufer, ohne Namen */
function kombi(L,e1,e2,f,g,m1,m2,o){
  if(f===1&&g===1){L.push(rm('I',0,e1)+'\n'+rm('II',0,e2,op(o(0))));return}
  const k=n=>n>1?op('\\cdot '+n):'';
  L.push(rm('I',0,e1,k(f))+'\n'+rm('II',0,e2,k(g)));
  L.push(TR+rm('I',1,m1)+'\n'+rm('II',1,m2,op(o(1))));
}
const plusO=plus=>p=>RN('I',p)+(plus?'+':'-')+RN('II',p), IIminusI=p=>RN('II',p)+'-'+RN('I',p);
const mult=(r,k)=>r.map(z=>z*k);
const gleichO=op(RN('I')+'='+RN('II'));
const inO=(a,b,p=0)=>op(RN(a,p)+'\\text{ in }'+RN(b,p));
const sys=(a,b)=>'I '+S(a)+'\nII '+S(b);
const row=(a,b,v)=>[a,b,R9(a*v[0]+b*v[1])];
const det=(p,q)=>p[0]*q[1]-p[1]*q[0];
const WAHL=(arr,i)=>arr[i%arr.length];
function bis(f){for(let i=0;i<5000;i++){const x=f();if(x)return x}throw Error('keine Aufgabe gefunden')}
const punkt=(R,d,tr)=>{const m=[6,7,9][d]+(tr?4:0);return d?[R.sign()*R.int(1,m),R.sign()*R.int(1,m)]:[R.int(1,m),R.int(1,m)]};
const nz=(R,m)=>R.sign()*R.int(1,m);

/* ---- A · Zahlenpaare ---- */
/* Paar in Gleichung r einsetzen: Gleichung, darunter mit den Zahlen, darunter das Ergebnis (Paul, 24.12.2026) */
const einsetzen=(name,r,p)=>{const w=R9(r[0]*p[0]+r[1]*p[1]),ok=Math.abs(w-r[2])<1e-9;
  return name+' '+S(eq(r))+'\n'+S(wert(r,p)+'='+r[2])+'\n'+S(fr(w)+(ok?'=':'\\neq ')+r[2])+(ok?' stimmt':' stimmt nicht')};
function a1(R,d,tr,i){
  const rows=[],stimmt=(r,p)=>Math.abs(r[0]*p[0]+r[1]*p[1]-r[2])<1e-9;
  if(!d)return bis(()=>{
    const v=punkt(R,0,tr),r1=row(1,1,v),r2=R.pick([row(1,-1,v),row(2,1,v),row(1,2,v),row(2,-1,v)]);
    const t=R.int(1,3)*R.sign(),nur1=[v[0]+t,v[1]-t],s=R.sign(),nur2=r2[1]===1?[v[0]+s,v[1]-2*s]:r2[0]===1?[v[0]-r2[1]*s,v[1]+s]:[v[0]+s,v[1]+2*s],keins=[v[1],v[0]];
    const ps=[v,nur1,nur2,keins];
    if(ps.flat().some(x=>x<0)||r2[2]<0||new Set(ps.map(String)).size<4||stimmt(r1,nur2)||stimmt(r2,nur1)||!stimmt(r2,nur2)||stimmt(r2,keins))return null;
    // „keins“ darf I erfüllen (vertauscht): dann um 1 verändern
    if(stimmt(r1,keins))keins[0]+=1;
    if(stimmt(r2,keins)||ps.filter(p=>String(p)===String(keins)).length>1)return null;
    // nur zwei Paare, jedes für sich geprüft (Paul, 24.12.2026)
    const M=R.shuffle([v,R.pick([nur1,nur2,keins])]),sol=[];
    for(const p of M){
      const ok=[r1,r2].map(r=>stimmt(r,p));
      sol.push('Paar '+S(pair(...p))+':',einsetzen('I',r1,p),einsetzen('II',r2,p),
        ok[0]&&ok[1]?'Beide Gleichungen stimmen. '+S(pair(...p))+' ist die Lösung.':(ok[0]?'II stimmt nicht. ':ok[1]?'I stimmt nicht. ':'Keine Gleichung stimmt. ')+S(pair(...p))+' ist keine Lösung.');
    }
    return {q:'Prüfe beide Zahlenpaare. Welches ist die Lösung des Systems?\n'+sys(eq(r1),eq(r2))+'\n'+M.map(p=>S(pair(...p))).join(' und '),sol,rows:[r1,r2],v,giv:{paare:M}};
  });
  return bis(()=>{
    const p=d===1?[nz(R,5),nz(R,5)]:R.shuffle([R.sign()*R.pick([1/2,1/3,2/3,3/2,1/4,3/4]),nz(R,4)]);
    const nenner=x=>[1,2,3,4].find(n=>Math.abs(x*n-Math.round(x*n))<1e-9),k=nenner(p[0]),l=nenner(p[1]);
    const art=WAHL(['beide','I','II','beide','keine'],i),rs=[0,1].map(j=>row(k*nz(R,d===1?4:k>1?2:4),l*nz(R,d===1?4:l>1?2:4),p));
    if(d===1&&(p[0]>0&&p[1]>0)||!det(...rs))return null;
    if(art==='I'||art==='keine')rs[1][2]+=nz(R,4);
    if(art==='II'||art==='keine')rs[0][2]+=nz(R,4);
    const sol=[];
    rs.forEach((r,j)=>sol.push('Einsetzen in '+['I','II'][j]+':\n'+einsetzen(['I','II'][j],r,p)));
    sol.push(art==='beide'?S(pair(...p))+' erfüllt beide Gleichungen und ist die Lösung des Systems.':
      art==='keine'?S(pair(...p))+' erfüllt keine der beiden Gleichungen.':S(pair(...p))+' erfüllt nur Gleichung '+art+' und ist keine Lösung des Systems.');
    return {q:'Welche Gleichungen erfüllt das Zahlenpaar '+S(pair(...p))+'? Ist es eine Lösung des Systems?\n'+sys(eq(rs[0]),eq(rs[1])),sol,rows:rs,giv:{p,art}};
  });
}
const dez=v=>String(v).replace('.','{,}');
function a2(R,d,tr){
  return bis(()=>{
    const n=d===2?3:R.int(4,d?6:5),x=d===2?R.int(1,3)-.5:R.int(1,n-1),m=d===2?R.pick([3,5]):d?R.int(2,3):0;
    const s=d===2?R.int(3,9):R.int(n,n+5),y=s-x,r1=[1,1,s],r2=d?[m,1,m*x+y]:[1,-1,x-y];
    if(y<0||r2[2]!==Math.round(r2[2]))return null;
    const sol=['I nach $y$ umstellen: '+S('y='+s+'-x')],zeile=u=>{
      const w=s-u,e=r2[0]*u+r2[1]*w;
      sol.push(S('x='+dez(u)+'{:}\\ y='+dez(w))+', in II '+S((m?m+'\\cdot ':'')+dez(u)+(m?'+':'-')+dez(w)+'='+dez(e)+(e===r2[2]?'':'\\neq '+r2[2])))};
    for(let u=0;u<=(d===2?n:x);u++)zeile(u);
    if(d===2){sol.push('Zwischen '+S('x='+(x-.5))+' und '+S('x='+(x+.5))+' wird '+r2[2]+' übersprungen. Probiere die Mitte:');zeile(x)}
    sol.push('Lösung: '+S('('+dez(x)+'|'+dez(y)+')'));
    return {q:(d===2?'Finde die Lösung durch Probieren. Setze für $x$ zuerst '+S('0, 1, 2, 3')+' ein. Wähle dann kleinere Schritte.':'Finde die Lösung durch Probieren. Setze für $x$ der Reihe nach '+S('0, 1, 2, \\ldots')+' ein.')+'\n'+sys(eq(r1),eq(r2)),sol,rows:[r1,r2],v:[x,y]};
  });
}
function a3(R,d,tr){
  const v=[R.int(1,5),R.int(1,5)],m=R.int(1,3);
  if(!d){
    const c=R.int(5,12)+(m-1),r=[m,1,c],y=u=>c-m*u;
    return {q:'Nenne zwei verschiedene Lösungen der Gleichung.\n'+S(eq(r)),sol:['Wähle '+S('x=0')+': '+S('y='+y(0)),'Wähle '+S('x=1')+': '+S(ein(m,1,true)+'+y='+c)+', also '+S('y='+y(1)),
      'Zum Beispiel '+S(pair(0,y(0)))+' und '+S(pair(1,y(1))),'Es gibt noch viele weitere Lösungen.'],rows:[r],giv:{ps:[[0,y(0)],[1,y(1)]]}};
  }
  if(d===1)return bis(()=>{
    const r1=row(1,1,v),r2=row(R.int(2,4),R.pick([1,-1]),v),t=R.sign()*R.int(1,2),w=[v[0]+t,v[1]-t];
    if(w[1]<0||w[0]<0)return null;
    const ps=R.shuffle([v,w]);
    return {q:'Beide Paare '+S(pair(...ps[0]))+' und '+S(pair(...ps[1]))+' erfüllen Gleichung I. Welches Paar löst auch das System?\n'+sys(eq(r1),eq(r2)),
      sol:ps.map(p=>S(pair(...p))+' in II einsetzen:\n'+einsetzen('II',r2,p)),rows:[r1,r2],v,fin:'Nur '+S(pair(...v))+' löst das System.'};
  });
  const c=R.int(3,9),k=R.int(2,4),r1=[m,1,c];
  return {q:'Gib alle Lösungen des Systems an und nenne zwei Beispiele.\n'+sys(eq(r1),eq(r1.map(z=>z*k))),sol:['II ist das '+['Doppelte','Dreifache','Vierfache'][k-2]+' von I. Beide Gleichungen haben dieselben Lösungen.',
    'I umstellen: '+S('y='+poly([-m,'x'],[c,''])),'Lösungen sind alle Paare '+S('(x|'+poly([-m,'x'],[c,''])+')')+'.','Zum Beispiel '+S(pair(0,c))+' und '+S(pair(1,c-m))],rows:[r1,r1.map(z=>z*k)],kind:'same',giv:{ps:[[0,c],[1,c-m]]}};
}

/* ---- B · Geraden ---- */
function graphTask(R,typ,d,tr,i){
  return bis(()=>{
    const halb=d>0,x=halb?2*R.sign()*R.int(1,2):nz(R,3),y=nz(R,d?4:3),read=typ==='B2',senk=d===2&&(typ==='B1'||i%2===0);
    const ms=d===0?[1,-1,2,-2].concat(read?0:[]):R.shuffle([.5,-.5]).slice(0,1).concat(R.shuffle(d===2?[1.5,-1.5,1,-1]:[1,-1,2,-2]));
    let lines=R.shuffle(d===0?R.shuffle(ms).slice(0,2):ms.slice(0,2)).map(m=>({m,b:R9(y-m*x)}));
    if(senk)lines[0]={x};
    if(lines.some(l=>l.m!==undefined&&Math.abs(l.b)>5)||lines.every(l=>l.m===undefined))return null;
    const eqs=lines.map(l=>l.x!==undefined?'x='+l.x:l.m?line(l.m,l.b):'y='+l.b),sol=[],N=['I','II'];
    if(read)sol.push('Schnittpunkt: '+S('S'+pair(x,y)));
    let gut=true;
    lines.forEach((l,j)=>{
      if(l.x!==undefined){sol.push(N[j]+' ist senkrecht: '+(read?S(eqs[j]):'alle Punkte mit '+S(eqs[j])));return}
      if(!l.m){sol.push(N[j]+' ist waagerecht: '+(read?S(eqs[j]):'alle Punkte mit '+S(eqs[j])));return}
      if(read){sol.push(N[j]+': '+S('n='+l.b)+', '+S('m='+fr(l.m)));sol.push('also '+S(eqs[j]));return}
      const st=[2,-2,1,-1,4,-4].find(s=>Number.isInteger(l.b+s*l.m)&&Math.abs(l.b+s*l.m)<=5&&(s!==x||Math.abs(s)>2));
      if(!st){gut=false;return}
      sol.push(N[j]+' geht durch '+S(pair(0,l.b))+' und '+S(pair(st,l.b+st*l.m))+'.');
    });
    if(!gut)return null;
    if(!read)sol.push('Schnittpunkt: '+S('S'+pair(x,y)));
    lines.forEach((l,j)=>{if(l.m)sol.push(probe(N[j],eqs[j],[x,y],y))});
    if(!read)sol.push('Lösung: '+S(pair(x,y)));
    return {q:read?'Lies den Schnittpunkt $S$ ab. Bestimme dann die Gleichungen beider Geraden. I ist durchgezogen, II gestrichelt.':'Zeichne beide Geraden und lies die Lösung ab.\n'+sys(...eqs),sol,
      rows:lines.map(l=>l.x!==undefined?[1,0,x]:[-l.m,1,l.b]),v:[x,y],graph:{lines,x,y,read}};
  });
}
const ANZ={one:'genau eine Lösung',none:'keine Lösung',same:'unendlich viele Lösungen'};
function b3(R,d,tr,i){
  if(d===2)return bis(()=>{
    // Schnittpunkt außerhalb des gezeichneten Bereichs (−5 bis 5), gemischt mit echten Parallelen
    const one=i%3!==1,m=R.pick([.5,-.5,1,-1,0]),n=one?m+R.pick([.5,-.5]):m,x=R.sign()*2*R.int(3,5),b=nz(R,4),c=one?R9(b+(m-n)*x):b+nz(R,4);
    if(!m&&one||!n||Math.abs(c)>4||!m||Math.abs(m)===1&&one&&Math.abs(n)>1)return null;
    const y=R9(m*x+b);if(one&&(!Number.isInteger(y)||!Number.isInteger(c)))return null;
    const wer=R.pick(['Tom','Lea','Emre','Mia']),rows=[[-m,1,b],[-n,1,c]];
    const sol=['Steigungen: '+S('m_1='+fr(m))+' und '+S('m_2='+fr(n))];
    if(one){sol.push('Sie sind verschieden. Die Geraden schneiden sich in genau einem Punkt.',rm('I',0,line(m,b))+'\n'+rm('II',0,line(n,c),gleichO));loese(sol,'x',m,b,n,c,{tr:true});
      terme(sol,'x',x,'I',line(m,b),1,'y',y);sol.push(S('S'+pair(x,y))+' liegt außerhalb des Bildes.',wer+' hat nicht recht. Es gibt genau eine Lösung.')}
    else sol.push('Sie sind gleich, die y-Achsenabschnitte '+S(b)+' und '+S(c)+' aber nicht.','Die Geraden sind parallel und treffen sich nie.',wer+' hat recht. Es gibt keine Lösung.');
    return {q:'Im Bild ist kein Schnittpunkt zu sehen. '+wer+' sagt: „Das System hat keine Lösung.“ Hat '+wer+' recht? Begründe.\n'+sys(line(m,b),line(n,c)),sol,rows,kind:one?'one':'none',v:one?[x,y]:undefined,
      graph:{lines:[{m,b},{m:n,b:c}],x,y,read:true,fern:true}};
  });
  const kind=WAHL(['none','one','same'],i);
  return bis(()=>{
    if(!d&&kind==='same')return b3Basis(R);
    const m=nz(R,3),b=nz(R,5),h=kind==='one'?nz(R,3):m,c=kind==='same'?b:nz(R,5),k=d?R.int(2,4):1;
    if(kind==='one'&&h===m||kind==='none'&&c===b)return null;
    const sol=[];
    if(k>1){sol.push(rm('II',0,mal(k,'y')+'='+poly([k*h,'x'],[k*c,'']),durch(k)),rm('II',1,line(h,c)))}
    return b3Fertig(sol,sys(line(m,b),mal(k,'y')+'='+poly([k*h,'x'],[k*c,''])),m,b,h,c,k,kind);
  });
}
function b3Fertig(sol,q,m,b,h,c,k,kind){
  sol.push('Steigungen: '+S('m_1='+m)+' und '+S('m_2='+h));
  if(kind==='one')sol.push('Die Steigungen sind verschieden, die Geraden schneiden sich einmal.');
  else {sol.push('y-Achsenabschnitte: '+S('n_1='+b)+' und '+S('n_2='+c));
    sol.push(kind==='none'?'Gleiche Steigung, verschiedene y-Achsenabschnitte: Die Geraden sind parallel.':'Alles ist gleich: Beide Gleichungen beschreiben dieselbe Gerade.')}
  sol.push('Es gibt '+ANZ[kind]+'.');
  return {q:'Wie viele Lösungen hat das System? Begründe mit der Lage der Geraden, ohne die Lösung zu berechnen.\n'+q,sol,rows:[[-m,1,b],[-k*h,k,k*c]],kind};
}
// Basis, dieselbe Gerade: nur die Reihenfolge der Summanden ist vertauscht
function b3Basis(R){
  const m=nz(R,3),b=R.int(1,5);
  return b3Fertig([],sys(line(m,b),'y='+poly([b,''],[m,'x'])),m,b,m,b,1,'same');
}

/* ---- C · Rechnen ---- */
function c1(R,d,tr){
  return bis(()=>{
    const v=punkt(R,d,tr),j=d===0?1:d===1?0:R.int(0,1),w='xy'[j],u='xy'[1-j],k=d===2?R.int(2,4):1;   // k·w = Term mit u
    const m=d?nz(R,4):R.int(1,3),n=nz(R,d?4:3),b=k*v[j]-m*v[1-j],c=k*v[j]-n*v[1-j];
    if(m===n||!b||!c||Math.abs(b)>30||Math.abs(c)>30||d===2&&[m,b].every(z=>z%k===0)&&[n,c].every(z=>z%k===0))return null;
    const T=[poly([m,u],[b,'']),poly([n,u],[c,''])],[e1,e2]=T.map(t=>mal(k,w)+'='+t),sol=[rm('I',0,e1)+'\n'+rm('II',0,e2,gleichO)];
    loese(sol,u,m,b,n,c,{tr:true});
    terme(sol,u,v[1-j],'I',e1,k,w,v[j]);
    sol.push(lsg(v),probe('II',e2,v,k*v[j]));
    return {q:sys(mal(k,w)+'='+T[0],mal(k,w)+'='+T[1]),sol,rows:[[m,b],[n,c]].map(([p,q])=>j?[-p,k,q]:[k,-p,q]),v};
  });
}
function c2(R,d,tr){
  return bis(()=>{
    const v=punkt(R,d,tr),j=R.int(0,1),w='xy'[j],u='xy'[1-j],L=[];                // w wird ersetzt
    const zu=(a,e)=>j?row(a,e,v):row(e,a,v);
    if(!d){
      const r1=j?[0,1,v[1]]:[1,0,v[0]],r2=zu(R.int(1,3),R.int(1,3));
      L.push(rm('I',0,w+'='+v[j])+'\n'+rm('II',0,eq(r2),inO('I','II')));
      rest(L,r2,j,v,'II',false);L.push(lsg(v),probe('II',eq(r2),v,r2[2]));
      return {q:sys(w+'='+v[j],eq(r2)),sol:L,rows:[r1,r2],v};
    }
    const m=nz(R,3),b=v[j]-m*v[1-j],a=nz(R,4),e=d===1?-1:R.sign()*R.int(2,4),r2=zu(a,e);
    if(!b||Math.abs(b)>20||Math.abs(r2[2])>60||!(a+e*m))return null;
    const T=poly([m,u],[b,'']),r1=zu(-m,1);
    if(d===2)L.push(rm('I',0,eq(r1),minus(-m,u))+'\n'+rm('II',0,eq(r2)),TR+rm('I',1,w+'='+T)+'\n'+rm('II',1,eq(r2),inO('I','II',1)));
    else L.push(rm('I',0,w+'='+T)+'\n'+rm('II',0,eq(r2),inO('I','II')));
    const kl=(e<0?'-':'')+(Math.abs(e)>1?Math.abs(e)+'\\cdot ':'')+'('+T+')',teil=j?[poly([a,u])+(e>0?'+':'')+kl]:[kl+(a>0?'+':'')+mal(a,u)];
    L.push(TR+S(teil[0]+'='+r2[2]));
    L.push(S((j?poly([a,u],[e*m,u],[e*b,'']):poly([e*m,u],[e*b,''],[a,u]))+'='+r2[2]));
    loese(L,u,a+e*m,e*b,0,r2[2]);
    terme(L,u,v[1-j],d===2?"I'":'I',w+'='+T,1,w,v[j]);L.push(lsg(v),probe('II',eq(r2),v,r2[2]));
    return {q:sys(d===2?eq(r1):w+'='+T,eq(r2)),sol:L,rows:[r1,r2],v};
  });
}
const ggt=(a,b)=>b?ggt(b,a%b):Math.abs(a);
// j fällt weg; f, g = Faktoren vor I und II; plus = addieren
function elim(R,d,tr,plus){
  return bis(()=>{
    const v=punkt(R,d,tr),j=R.int(0,1),h=d===0?R.int(1,3):1;
    let [p,q]=d===0?[h,h]:d===1?R.shuffle([1,R.int(2,4)]):R.pick([[2,3],[3,2],[3,4],[4,3],[2,5],[5,2],[3,5],[5,3]]);
    const s=R.sign()<0&&d?-1:1,a=nz(R,d?4:3),b=nz(R,d?4:3),zu=(c,o)=>j?row(o,c,v):row(c,o,v);
    const r1=zu(s*p,a),r2=zu((plus?-s:s)*q,b),f=q/ggt(p,q),g=p/ggt(p,q),z=plus?1:-1,A=f*a+z*g*b,C=f*r1[2]+z*g*r2[2];
    if(!A||[r1,r2].some(r=>ggt(ggt(r[0],r[1]),r[2])>1)||Math.abs(A)>40)return null;
    if(d<2&&Math.abs(a)===Math.abs(b)&&d===0)return null;                          // sonst ginge es mit beiden Variablen sofort
    return {v,j,r1,r2,f,g,A,C,plus};
  });
}
function c34(R,typ,d,tr){
  const x=elim(R,d,tr,typ==='C3'),{v,j,r1,r2,f,g,A,C}=x,L=[],u='xy'[1-j];
  kombi(L,eq(r1),eq(r2),f,g,eq(mult(r1,f)),eq(mult(r2,g)),plusO(x.plus));
  loese(L,u,A,0,0,C,{tr:true});
  rest(L,r1,1-j,v,'I');
  L.push(lsg(v),probe('II',eq(r2),v,r2[2]));
  return {q:sys(eq(r1),eq(r2)),sol:L,rows:[r1,r2],v,giv:{j}};
}

/* ---- D · Verfahren und Sonderfälle ---- */
function d1(R,d,tr,i){
  const frage='Welches Verfahren passt hier am besten? Begründe, ohne die Lösung zu berechnen.\n',auch='Andere Verfahren sind auch richtig, dauern aber länger.';
  if(d===2){
    const plus=i%2===0,x=bis(()=>{const y=elim(R,0,tr,plus),a=Math.abs(y.r1[1-y.j]),b=Math.abs(y.r2[1-y.j]);return a>1&&b>1&&a%b&&b%a&&y}),{v,j,r1,r2,A,C}=x,o=1-j;
    const a=r1[o],b=r2[o],t=ggt(a,b),F=Math.abs(b)/t,G=Math.abs(a)/t,z=a*b<0?1:-1,B=F*r1[j]+z*G*r2[j],D=F*r1[2]+z*G*r2[2];
    if(!B)return d1(R,d,tr,i);
    const L=['Weg 1: '+S('xy'[j])+' fällt weg.'],ende=e=>L.push(TR+S(e));
    kombi(L,eq(r1),eq(r2),1,1,'','',plusO(plus));ende(poly([A,'xy'[o]])+'='+C);
    L.push('Weg 2: '+S('xy'[o])+' fällt weg.');
    kombi(L,eq(r1),eq(r2),F,G,eq(mult(r1,F)),eq(mult(r2,G)),plusO(z>0));ende(poly([B,'xy'[j]])+'='+D);
    L.push('Weg 1 ist kürzer: Vor '+S('xy'[j])+(plus?' stehen schon Gegenzahlen.':' steht schon dieselbe Zahl.'),'Beide Wege führen zu '+S(pair(...v))+'.');
    return {q:'Vergleiche zwei Wege: Forme das System einmal so um, dass $x$ wegfällt, und einmal so, dass $y$ wegfällt. Rechne jeweils bis zur Gleichung mit nur einer Variable. Welcher Weg ist kürzer?\n'+sys(eq(r1),eq(r2)),rows:[r1,r2],v,
      sol:L,giv:{plus}};
  }
  const art=WAHL([d?'C2':'C1','C3',d?'C2':'C1','C4'],i);
  if(art==='C1'){
    const t=c1(R,0,tr),[r,s]=t.rows,T=z=>poly([-z[0],'x'],[z[2],'']);
    return {q:frage+t.q,rows:t.rows,v:t.v,giv:{art},sol:['Gleichsetzungsverfahren','Beide Gleichungen sind schon nach $y$ aufgelöst.','Du kannst sofort gleichsetzen: '+S(T(r)+'='+T(s)),'Danach gibt es nur noch $x$.',auch]};
  }
  if(art==='C2')return bis(()=>{
    const t=c2(R,1,tr),[kopf,zwei]=t.q.split('\n'),[w,T]=kopf.split('$')[1].split('='),j=w==='y'?1:0,a=t.rows[1][1-j];
    if(Math.abs(a)===1)return null;
    return {q:frage+t.q,rows:t.rows,v:t.v,giv:{art},sol:['Einsetzungsverfahren','In I steht '+S(w)+' schon allein.','Du ersetzt '+S(w)+' in II durch '+S('('+T+')')+'.','Danach gibt es nur noch '+S('xy'[1-j])+'.',auch]};
  });
  const plus=art==='C3',x=bis(()=>{const y=elim(R,0,tr,plus);return Math.abs(y.r1[y.j])>1&&y}),w='xy'[x.j];
  return {q:frage+sys(eq(x.r1),eq(x.r2)),rows:[x.r1,x.r2],v:x.v,giv:{art},sol:[plus?'Additionsverfahren':'Subtraktionsverfahren',
    'Vor '+S(w)+(plus?' stehen Gegenzahlen: ':' steht zweimal dieselbe Zahl: ')+S(poly([x.r1[x.j],w]))+' und '+S(poly([x.r2[x.j],w]))+'.','Bei I '+(plus?'+':'−')+' II fällt '+S(w)+' sofort weg.','Danach gibt es nur noch '+S('xy'[1-x.j])+'.',auch]};
}
function d3(R,d,tr,i){
  const frage='Wie viele Lösungen hat das System? Rechne, bis eine Variable wegfällt, und begründe mit der letzten Gleichung.\n';
  if(d===2)return bis(()=>{
    const a=nz(R,3),b=R.sign()*R.int(1,3),c=nz(R,6),k=R.int(2,4),I=S(eq([a,b,c])),links=poly([k*a,'x'],[k*b,'y']);
    if(Math.abs(a)===1&&Math.abs(b)===1||ggt(a,b)>1)return null;
    if(i%2===0)return {q:'Für welche Zahlen $k$ hat das System unendlich viele Lösungen, für welche keine?\nI '+I+'\nII '+S(links+'=k'),rows:[[a,b,c],[k*a,k*b,null]],giv:{k:k*c,wo:2},
      sol:[rm('I',0,eq([a,b,c]),op('\\cdot '+k))+'\n'+rm('II',0,links+'=k'),TR+rm('I',1,links+'='+k*c)+'\n'+rm('II',1,links+'=k',op(plusO(false)(1))),TR+S('0='+k*c+'-k'),'Für '+S('k='+k*c)+' steht da '+S('0=0')+'. Das ist immer wahr: unendlich viele Lösungen.','Für alle anderen $k$ ist die Gleichung falsch: keine Lösung.','Genau eine Lösung gibt es nie, weil beide Geraden dieselbe Steigung haben.']};
    const e=k*c+nz(R,5),A=k*a;
    return {q:'Für welche Zahl $k$ hat das System keine Lösung? Wie viele Lösungen hat es für alle anderen $k$?\nI '+I+'\nII '+S(poly([A,'x'])+'+ky='+e),rows:[[a,b,c],[A,null,e]],giv:{k:k*b,wo:1},
      sol:[rm('I',0,eq([a,b,c]),op('\\cdot '+k))+'\n'+rm('II',0,poly([A,'x'])+'+ky='+e),TR+rm('I',1,links+'='+k*c)+'\n'+rm('II',1,poly([A,'x'])+'+ky='+e,op(plusO(false)(1))),TR+S('('+k*b+'-k)\\cdot y='+(k*c-e)),'Für '+S('k='+k*b)+' steht da '+S('0='+(k*c-e))+'. Das ist falsch: keine Lösung.','Für alle anderen $k$ kannst du durch die Klammer teilen: genau eine Lösung.']};
  });
  const kind=d?WAHL(['same','none','same'],i):WAHL(['none','one','none'],i);
  return bis(()=>{
    const a=nz(R,3),b=d?R.sign():R.pick([1,-1,2,3]),v=punkt(R,d,tr),r1=row(a,b,v),k=d?R.int(2,4):1,sol=[];
    if(!r1[2])return null;
    const r2=r1.map(z=>z*k);
    if(kind==='none')r2[2]+=nz(R,5);
    if(kind==='one'){r2[0]+=R.int(1,3);r2[2]=r2[0]*v[0]+r2[1]*v[1];if(!r2[0])return null}
    const D=r2[2]-k*r1[2],A=r2[0]-k*r1[0];
    kombi(sol,eq(r1),eq(r2),k,1,eq(mult(r1,k)),eq(r2),IIminusI);
    if(kind==='one'){loese(sol,'x',A,0,0,D,{tr:true});rest(sol,r1,0,v,'I');sol.push('$y$ fällt weg, $x$ bleibt übrig: genau eine Lösung '+S(pair(...v)))}
    else {sol.push(TR+S('0='+D));
      if(kind==='none')sol.push('Das ist immer falsch. Das System hat keine Lösung.','Die Geraden sind parallel.');
      else {const n=r1[2]/b,m=-a/b;sol.push('Das ist immer wahr. Das System hat unendlich viele Lösungen.','Beide Gleichungen beschreiben dieselbe Gerade '+S(line(m,n))+'.','Lösungen sind zum Beispiel '+S(pair(0,n))+' und '+S(pair(1,m+n))+'.')}}
    return {q:frage+sys(eq(r1),eq(r2)),sol,rows:[r1,r2],kind,v:kind==='one'?v:undefined};
  });
}
const KREIS=['①','②','③','④','⑤'];
function d2(R,d,tr,i){
  return bis(()=>{
    let q,z,falsch,grund,gut,v=[R.int(1,6),R.int(1,6)],rows;
    if(!d){
      const a=i%2?R.int(2,4):1,c=a*v[0]+v[1];rows=[[a,1,c],[1,0,v[0]]];q=sys(eq(rows[0]),'x='+v[0]);
      if(a===1){z=[S(v[0]+'+y='+c),S('y='+c+'+'+v[0]),S('y='+(c+v[0]))];falsch=1;grund='Um '+S(v[0])+' auf die andere Seite zu bringen, musst du abziehen.';gut=[S('y='+c+'-'+v[0]),S('y='+v[1])]}
      else {const f=a+v[0];if(f===a*v[0]||c-f<=0)return null;z=[S(a+'\\cdot '+v[0]+'+y='+c),S(f+'+y='+c),S('y='+(c-f))];falsch=1;grund=S(a+'\\cdot '+v[0])+' ist '+a*v[0]+', nicht '+f+'.';gut=[S(a*v[0]+'+y='+c),S('y='+v[1])]}
    }else if(d===1&&i%2===0){
      const m=R.int(1,3),b=v[1]-m*v[0],a=m+R.int(1,3),c=a*v[0]-v[1],n=a-m,x=(c-b)/n;if(!b||!Number.isInteger(x))return null;
      rows=[[-m,1,b],[a,-1,c]];q=sys(line(m,b),eq(rows[1]));
      z=[S(mal(a,'x')+'-('+poly([m,'x'],[b,''])+')='+c),S(poly([a,'x'],[-m,'x'],[b,''])+'='+c),S(poly([n,'x'],[b,''])+'='+c),S('x='+x)];falsch=1;
      grund='Das Minus vor der Klammer gilt auch für '+S(b)+'.';gut=[S(poly([a,'x'],[-m,'x'],[-b,''])+'='+c),S(poly([n,'x'],[-b,''])+'='+c),S('x='+v[0])];
    }else if(d===1){
      const b=R.int(1,4),a2=R.int(1,3),a1=a2+R.int(2,4),r1=row(a1,b,v),r2=row(a2,b,v),n=a1-a2,x=(r1[2]+r2[2])/n;if(!Number.isInteger(x))return null;
      rows=[r1,r2];q=sys(eq(r1),eq(r2));z=['I − II: '+S(mal(n,'x')+'='+r1[2]+'+'+r2[2]),S(mal(n,'x')+'='+(r1[2]+r2[2])),S('x='+x)];falsch=0;
      grund='Auch die rechten Seiten musst du voneinander abziehen.';gut=[];kombi(gut,eq(r1),eq(r2),1,1,'','',plusO(false));gut.push(TR+S(mal(n,'x')+'='+r1[2]+'-'+r2[2]));loese(gut,'x',n,0,0,n*v[0]);
    }else if(i%2===0){
      const k=R.int(2,3),a=R.int(1,3),e=R.int(1,3),r1=row(a,1,v),r2=row(e,-k,v),n=k*a+e,x=(r1[2]+r2[2])/n;if(!Number.isInteger(x)||x<=0)return null;
      rows=[r1,r2];q=sys(eq(r1),eq(r2));z=[k+' · I: '+S(poly([k*a,'x'],[k,'y'])+'='+r1[2]),k+' · I + II: '+S(mal(n,'x')+'='+(r1[2]+r2[2])),S('x='+x)];falsch=0;
      grund='Auch die rechte Seite von I musst du mit '+k+' malnehmen.';gut=[];kombi(gut,eq(r1),eq(r2),k,1,eq(mult(r1,k)),eq(r2),plusO(true));loese(gut,'x',n,0,0,n*v[0],{tr:true});
    }else{
      const a=R.int(1,3),k=R.int(2,4),r1=row(a,-1,v);if(!r1[2])return null;rows=[r1,r1.map(t=>t*k)];q=sys(eq(r1),eq(rows[1]));
      z=[k+' · I: '+S(eq(rows[1])),k+' · I − II: '+S('0=0'),'Also ist '+S('x=0')+' und '+S('y=0')+'.'];falsch=2;v=undefined;
      grund=S('0=0')+' ist immer wahr. Über $x$ sagt das nichts aus.';gut=['Es gibt unendlich viele Lösungen, zum Beispiel '+S(pair(0,-r1[2]))+' und '+S(pair(1,a-r1[2]))+'.'];
    }
    if(v&&gut.at(-1).includes('x=')){gut.push('Einsetzen ergibt '+S('y='+v[1])+'.')}
    return {q:'In der Rechnung ist ein Fehler. Finde die erste falsche Zeile, erkläre den Fehler und rechne richtig weiter.\n'+q+'\n'+z.map((s,k)=>KREIS[k]+' '+s).join('\n'),
      sol:['Zeile '+KREIS[falsch]+' ist falsch.',grund,'Richtig:',...gut].concat(v?[lsg(v)]:[]),rows,v,giv:{falsch,zeilen:z,gut}};
  });
}

/* ---- E · Sachaufgaben ---- */
const CTX=[
  {n:n=>`In einer Werkstatt warten ${n} Fahrzeuge auf die Reparatur, nur Fahrräder und Dreiräder.`,s:s=>`Zusammen haben sie ${s} Räder.`,eins:'Ein Fahrrad hat 2 Räder, ein Dreirad 3 Räder.',A:'Fahrräder',B:'Dreiräder',alle:'Fahrzeuge',mass:'Räder',a:2,b:3,mehr:(P,k,Q)=>`Die ${P} haben zusammen ${k===1?'1 Rad':k+' Räder'} mehr als die ${Q}.`},
  {n:n=>`In einem Stall leben ${n} Tiere, nur Hühner und Kaninchen.`,s:s=>`Zusammen haben sie ${s} Beine.`,eins:'Ein Huhn hat 2 Beine, ein Kaninchen 4 Beine.',A:'Hühner',B:'Kaninchen',alle:'Tiere',mass:'Beine',a:2,b:4,mehr:(P,k,Q)=>`Die ${P} haben zusammen ${k} Beine mehr als die ${Q}.`},
  {n:n=>`In einem Café stehen ${n} Tische, nur Zweiertische und Vierertische.`,s:s=>`Zusammen haben sie ${s} Plätze.`,eins:'Ein Zweiertisch hat 2 Plätze, ein Vierertisch 4 Plätze.',A:'Zweiertische',B:'Vierertische',alle:'Tische',mass:'Plätze',a:2,b:4,mehr:(P,k,Q)=>`Die ${P} haben zusammen ${k} Plätze mehr als die ${Q}.`},
  {n:n=>`In einer Kasse liegen ${n} Geldscheine, nur Scheine zu 5 € und Scheine zu 10 €.`,s:s=>`Zusammen sind sie ${s} € wert.`,eins:'Ein kleiner Schein ist 5 € wert, ein großer 10 €.',A:'Scheine zu 5 €',B:'Scheine zu 10 €',alle:'Geldscheine',mass:'Euro',a:5,b:10,mehr:(P,k,Q)=>`Die ${P} sind zusammen ${k} € mehr wert als die ${Q}.`},
  {kino:1,n:(n,a,b)=>`Eine Gruppe kauft ${n} Kinokarten. Eine Kinderkarte kostet ${a} €, eine Erwachsenenkarte ${b} €.`,s:s=>`Zusammen bezahlt sie ${s} €.`,A:'Kinderkarten',B:'Erwachsenenkarten',alle:'Karten',mass:'Euro',mehr:(P,k,Q)=>`Die ${P} kosten zusammen ${k} € mehr als die ${Q}.`}
];
function lage(R,d,tr,i,ohne){
  let c=CTX[i%(ohne?4:5)];
  if(c.kino){const a=R.int(4,7);c={...c,a,b:a+R.int(2,4)}}
  const m=[7,9,12][d]+(tr?8:0),x=R.int(2,m),y=R.int(2,m);
  return {c,x,y,n:x+y,s:c.a*x+c.b*y};
}
// Dativ: „zu den Fahrrädern“
const dat=w=>w.replace(/^\S+/,x=>x.endsWith('n')?x:x+'n');
const anz=c=>'$x$ ist die Anzahl der '+c.A+', $y$ die Anzahl der '+c.B+'.';
const sagen=(c,x,y)=>`Es sind ${x} ${c.A} und ${y} ${c.B}.`;
function rechne(L,c,n,s){
  const D=c.b-c.a,e2=c.a+'x+'+c.b+'y='+s,y=(s-c.a*n)/D;
  L.push('I zählt die '+c.alle+', II '+(c.mass==='Euro'?'das Geld in Euro':'die '+c.mass)+'.');
  kombi(L,'x+y='+n,e2,c.a,1,c.a+'x+'+c.a+'y='+c.a*n,e2,IIminusI);
  if(Number.isInteger(y)){loese(L,'y',D,0,0,s-c.a*n,{tr:true});rest(L,[1,1,n],1,[n-y,y],'I')}
  else L.push(TR+S(mal(D,'y')+'='+(s-c.a*n)+(D===1?'':durch(D))),S('y='+dez(y)));
  return y;
}
/* Sätze zu E1 (Paul, 24.12.2026): ganze, einfache Sätze, die jede Gleichung erklären. $5x$ € steht als Einheit zusammen */
const einheit=c=>c.mass==='Euro'?'€':c.mass;
const menge=(c,N,t)=>'Die '+N+(c.mass!=='Euro'?' haben zusammen '+S(t)+' '+c.mass+'.':c.kino?' kosten zusammen '+S(t)+' €.':' sind zusammen '+S(t)+' € wert.');
const eins=c=>c.kino?`Eine Kinderkarte kostet ${c.a} €, eine Erwachsenenkarte ${c.b} €.`:c.eins;
function e1(R,d,tr,i){
  const zahl=(c,n)=>`Zusammen sind es ${n} ${c.alle}:`;
  if(d<2){
    const {c,x,y,n,s}=lage(R,d,tr,i),kopf=c.n(n,c.a,c.b)+' '+c.s(s)+' '+anz(c),I=S('x+y='+n),II=S(c.a+'x+'+c.b+'y='+s),rows=[[1,1,n],[c.a,c.b,s]];
    const mengen=[eins(c),menge(c,c.A,c.a+'x'),menge(c,c.B,c.b+'y'),`Insgesamt sind es ${s} ${einheit(c)}:`];
    if(!d){const zwei=i%2===1;
      return {q:kopf+' Stelle nur eine Gleichung auf, und zwar für '+(zwei?(c.mass==='Euro'?'das Geld':'die '+c.mass):'die Anzahl der '+c.alle)+'.',rows:[rows[+zwei]],v:[x,y],giv:{c,n,s,zwei},
        sol:zwei?[...mengen,II]:[`Es gibt $x$ ${c.A} und $y$ ${c.B}.`,zahl(c,n),I]}}
    return {q:kopf+' Stelle zwei Gleichungen auf. Du musst sie nicht lösen.',rows,v:[x,y],giv:{c,n,s},sol:[zahl(c,n),'I '+I,...mengen,'II '+II]};
  }
  return bis(()=>{
    const l=lage(R,d,tr,i),{c}=l,kopf=n=>c.n(n,c.a,c.b)+' ';
    if(i%2){const k=R.int(2,3),y=R.int(2,5+(tr?4:0)),x=k*y,umg=R.sign()<0,n=x+y,[P,Q,p,q]=umg?[c.B,c.A,'y','x']:[c.A,c.B,'x','y'],viele=`Es sind ${k===2?'doppelt':'dreimal'} so viele ${P} wie ${Q}.`;
      return {q:kopf(n)+viele+' '+anz(c)+' Stelle zwei Gleichungen auf. Du musst sie nicht lösen.',rows:[[1,1,n],umg?[-k,1,0]:[1,-k,0]],v:umg?[y,x]:[x,y],giv:{c,n,k},
        sol:[zahl(c,n),'I '+S('x+y='+n),viele,`Nimmst du die Anzahl der ${Q} mal ${k}, erhältst du die Anzahl der ${P}:`,'II '+S(p+'='+k+q),'Kontrolle: Ist '+S(q+'=1')+', dann ist '+S(p+'='+k)+`. Es sind also mehr ${P}. Das passt zum Text.`]}}
    const D=c.b*l.y-c.a*l.x;if(!D||Math.abs(D)>20)return null;
    const k=Math.abs(D),[P,Q,g,h]=D>0?[c.B,c.A,c.b+'y',c.a+'x']:[c.A,c.B,c.a+'x',c.b+'y'],um=k===1&&c.mass==='Räder'?'1 Rad':k+' '+einheit(c);
    return {q:kopf(l.n)+c.mehr(P,k,Q)+' '+anz(c)+' Stelle zwei Gleichungen auf. Du musst sie nicht lösen.',rows:[[1,1,l.n],D>0?[-c.a,c.b,k]:[c.a,-c.b,k]],v:[l.x,l.y],giv:{c,n:l.n,k},
      sol:[zahl(c,l.n),'I '+S('x+y='+l.n),menge(c,Q,h),menge(c,P,g),`Das ${um==='1 Rad'?'ist':'sind'} ${um} mehr als bei den ${dat(Q)}.`,'Rechne zu '+S(h)+` also noch ${k} dazu. Dann sind beide Seiten gleich:`,'II '+S(g+'='+h+'+'+k)]};
  });
}
const TARIF=[
  {A:'Verleih A',B:'Verleih B',g:'Grundpreis',je:'je Stunde',e:'Stunden',E:'Stunden',was:'Du leihst ein Fahrrad.'},
  {A:'Halle A',B:'Halle B',g:'Monatsbeitrag',je:'je Besuch',e:'Besuchen',E:'Besuche',was:'Du möchtest klettern gehen und vergleichst zwei Hallen für einen Monat.'},
  {A:'Anbieter A',B:'Anbieter B',g:'Versand',je:'je Fotobuch',e:'Fotobüchern',E:'Fotobücher',was:'Du bestellst Fotobücher.'}
];
function tarif(R,d,tr,i){
  const T=TARIF[i%3],lo=T.je==='je Stunde'?1:4,b=R.int(lo,lo+2),a=b+R.int(1,3),x=R.int(3,8+(tr?6:0)),g=R.int(3,9),h=g+(a-b)*x,tausch=R.sign()<0;
  // die erste Rate ist die teurere je Stück; tausch dreht die Namen
  const [p,q]=tausch?[[b,h],[a,g]]:[[a,g],[b,h]];
  const satz=(N,[m,n],zwei)=>`${N}${zwei?'':' nimmt'} ${n} € ${T.g} und ${m} € ${T.je}`;
  return {T,p,q,x,y:a*x+g,gut:tausch?T.A:T.B,text:T.was+' '+satz(T.A,p)+', '+satz(T.B,q,1)+'.',je:[a,g,b,h]};
}
const RECHT=[[U=>`Rund um ein rechteckiges Beet liegen ${U} m Rasenkante.`,'m'],[U=>`Um den Rand einer rechteckigen Grußkarte klebst du genau ${U} cm Zierband.`,'cm'],[U=>`Die vier Außenlinien eines rechteckigen Spielfelds sind zusammen ${U} m lang.`,'m'],[U=>`Für den Rahmen eines rechteckigen Mosaiks werden ${U} cm Leiste verklebt, einmal ganz um das Mosaik herum.`,'cm']];
function e4(R,d,tr,i){
  if(!d){
    const {c,x,y,n,s}=lage(R,0,tr,i),L=[];
    rechne(L,c,n,s);L.push(probe('II',c.a+'x+'+c.b+'y='+s,[x,y],s),sagen(c,x,y));
    return {q:c.n(n,c.a,c.b)+' '+c.s(s)+' '+anz(c)+' Wie viele sind es jeweils?',sol:L,rows:[[1,1,n],[c.a,c.b,s]],v:[x,y],giv:{c,n,s}};
  }
  if(d===2){
    const t=tarif(R,d,tr,i),{p,q,x,y,T,gut}=t,L=['$x$: Anzahl der '+T.E+', $y$: Preis in Euro',rm('I',0,line(...p))+'\n'+rm('II',0,line(...q),gleichO)];
    loese(L,'x',p[0],p[1],q[0],q[1],{tr:true});
    terme(L,'x',x,'I',line(...p),1,'y',y);
    L.push(probe('II',line(...q),[x,y],y),`Bei ${x} ${T.e} kosten beide ${y} €.`,`${gut} nimmt weniger ${T.je} und ist bei mehr als ${x} ${T.e} günstiger.`);
    return {q:t.text+' Wann kosten beide gleich viel? Ab wann ist '+gut+' günstiger?',sol:L,rows:[[-p[0],1,p[1]],[-q[0],1,q[1]]],v:[x,y],giv:{tarif:1,p,q,gut}};
  }
  const L=[],art=i%3;
  if(art===0){
    const [rand,e]=RECHT[Math.floor(i/3)%4],k=R.int(2,6),b=R.int(4,12+(tr?10:0)),l=b+k,U=2*(l+b);
    L.push('$x$: lange Seite in '+e+', $y$: kurze Seite in '+e,'I beschreibt den Umfang, II vergleicht die Seiten.',rm('I',0,'2x+2y='+U,inO('II','I'))+'\n'+rm('II',0,'x=y+'+k),TR+S('2\\cdot (y+'+k+')+2y='+U),S('2y+'+2*k+'+2y='+U));
    loese(L,'y',4,2*k,0,U);terme(L,'y',b,'II','x=y+'+k,1,'x',l);L.push(probe('I','2x+2y='+U,[l,b],U),`Die lange Seite misst ${l} ${e}, die kurze ${b} ${e}.`);
    return {q:`${rand(U)} Die lange Seite misst ${k} ${e} mehr als die kurze. Wie lang sind die beiden Seiten? Lege zuerst fest, wofür $x$ und $y$ stehen.`,sol:L,rows:[[2,2,U],[1,-1,k]],v:[l,b],giv:{recht:1,U,k,e,l,b}};
  }
  if(art===1){
    const k=R.int(3,4),kind=k===3?R.int(11,15):R.int(8,11),el=k*kind,n=kind+el,[K,E,die]=R.pick([['Mia','Vater','ihr'],['Tom','Mutter','seine'],['Lea','Mutter','ihre'],['Emre','Vater','sein']]);
    L.push('$x$: Alter von '+K+', $y$: Alter '+(E==='Vater'?'des Vaters':'der Mutter'),rm('I',0,'x+y='+n,inO('II','I'))+'\n'+rm('II',0,'y='+k+'x'),TR+S('x+'+k+'x='+n));
    loese(L,'x',k+1,0,0,n);terme(L,'x',kind,'II','y='+k+'x',1,'y',el);L.push(probe('I','x+y='+n,[kind,el],n),`${K} wird ${kind} Jahre alt, ${E==='Vater'?'der Vater':'die Mutter'} ${el}.`);
    return {q:`${K} und ${die} ${E} feiern zusammen Geburtstag. Auf der Torte steht für jedes Lebensjahr der beiden eine Kerze, insgesamt sind es ${n}. Für ${E==='Vater'?'den Vater':'die Mutter'} sind es ${k===3?'dreimal':'viermal'} so viele Kerzen wie für ${K}. Wie alt werden beide? Lege zuerst fest, wofür $x$ und $y$ stehen.`,sol:L,rows:[[1,1,n],[-k,1,0]],v:[kind,el],giv:{n,k}};
  }
  return bis(()=>{
    const x=R.int(3,14+(tr?10:0)),y=R.int(3,14+(tr?10:0)),k=2*x-y,n=x+y;if(k<1||k>15)return null;
    const l=['$x$: erste Zahl, $y$: zweite Zahl',rm('I',0,'x+y='+n)+'\n'+rm('II',0,'2x=y+'+k,minus(k)),TR+rm('I',1,'x+y='+n,inO('II','I',1))+'\n'+rm('II',1,'2x-'+k+'=y'),TR+S('x+(2x-'+k+')='+n)];
    loese(l,'x',3,-k,0,n);rest(l,[1,1,n],0,[x,y],'I');l.push(probe('II','2x=y+'+k,[x,y],2*x),`Die erste Zahl ist ${x}, die zweite ${y}.`);
    return {q:`Die Summe zweier Zahlen ist ${n}. Das Doppelte der ersten Zahl ist um ${k} größer als die zweite Zahl. Wie heißen die Zahlen? Lege zuerst fest, wofür $x$ und $y$ stehen.`,sol:l,rows:[[1,1,n],[2,-1,k]],v:[x,y],giv:{n,k}};
  });
}
function e3(R,d,tr,i){
  if(d===2){
    const l=lage(R,1,tr,i,true),{c}=l,h=R.int(3,9+(tr?8:0)),n=2*h,wahr=(c.a+c.b)*h,passt=i%3===1,s=passt?wahr:wahr+R.sign()*(c.b-c.a)*R.int(1,2);
    return {q:c.n(n)+' '+c.s(s)+' Außerdem sind es von jeder Sorte gleich viele. Passen alle drei Angaben zusammen? '+anz(c),rows:[[1,1,n],[1,-1,0]],v:[h,h],giv:{c,n,s,passt},
      sol:['Gleich viele: '+S('x=y'),'In '+S('x+y='+n)+' einsetzen:',S('2x='+n+durch(2)),S('x='+h)+', also auch '+S('y='+h),c.mass+': '+S(c.a+'\\cdot '+h+'+'+c.b+'\\cdot '+h+'='+wahr),passt?'Das stimmt mit der Angabe überein. Alle drei Angaben passen zusammen.':`Im Text stehen aber ${s}. Die drei Angaben passen nicht zusammen.`]};
  }
  const art=WAHL(d?['minus','gut','bruch']:['gut','bruch'],i);
  return bis(()=>{
    const l=lage(R,d,tr,art==='bruch'?1+i%2:Math.floor(i/2),true),{c,n}=l,D=c.b-c.a;
    const s=art==='gut'?l.s:art==='bruch'?l.s+1:c.b*n+D*R.int(1,3),L=[],y=rechne(L,c,n,s);
    if(art==='bruch'&&Math.abs(y%1)!==.5)return null;
    L.push(art==='gut'?'Beide Anzahlen sind ganze Zahlen und nicht negativ. '+sagen(c,n-y,y):art==='bruch'?`Halbe ${c.alle} gibt es nicht. Die Angaben können nicht stimmen.`:
      `Eine negative Anzahl gibt es nicht. Bei ${n} ${c.alle}n sind höchstens ${c.b*n} ${c.mass} möglich.`);
    return {q:c.n(n)+' '+c.s(s)+' '+anz(c)+' Wie viele sind es jeweils? Prüfe, ob dein Ergebnis zur Situation passt.',sol:L,rows:[[1,1,n],[c.a,c.b,s]],v:[n-y,y],giv:{c,n,s,art}};
  });
}
function e2(R,d,tr,i){
  const frage='Erfinde eine Situation, die zu diesen Gleichungen passt. Schreibe auch auf, wofür $x$ und $y$ stehen.\n';
  if(!d){
    const x=R.int(2,8),y=R.int(2,9),n=x+y,[text,a,b]=WAHL([[`In einer Schale liegen ${n} Kugeln, nur rote und blaue. ${x} Kugeln sind rot.`,'roten Kugeln','blauen Kugeln'],[`In einer Gruppe sind ${n} Kinder. ${x} Kinder kommen mit dem Bus, die anderen zu Fuß.`,'Kinder mit Bus','Kinder zu Fuß'],[`Ein Regal hat ${n} Bücher, nur Romane und Comics. ${x} sind Romane.`,'Romane','Comics']],i);
    return {q:frage+sys('x+y='+n,'x='+x),sol:['Zum Beispiel:',text,`$x$: Anzahl der ${a}, $y$: Anzahl der ${b}`,'Lösung: '+S(pair(x,y))],rows:[[1,1,n],[1,0,x]],v:[x,y]};
  }
  if(d===1){const {c,x,y,n,s}=lage(R,d,tr,i);return {q:frage+sys('x+y='+n,c.a+'x+'+c.b+'y='+s),sol:['Zum Beispiel:',c.n(n,c.a,c.b)+' '+c.s(s),anz(c),'Lösung: '+S(pair(x,y))],rows:[[1,1,n],[c.a,c.b,s]],v:[x,y]}}
  const t=tarif(R,d,tr,i);
  return {q:frage+sys(line(...t.p),line(...t.q)),sol:['Zum Beispiel:',t.text,'$x$: Anzahl der '+t.T.E+', $y$: Preis in Euro','Lösung: '+S(pair(t.x,t.y))+'. Dort kosten beide gleich viel.'],rows:[[-t.p[0],1,t.p[1]],[-t.q[0],1,t.q[1]]],v:[t.x,t.y]};
}
// Auftrag über den reinen Rechenaufgaben; steht auf dem Blatt einmal in der Überschrift
const AUFTRAG={C1:'Löse das System mit dem Gleichsetzungsverfahren.',C2:'Löse das System mit dem Einsetzungsverfahren.',C3:'Löse das System mit dem Additionsverfahren.',C4:'Löse das System mit dem Subtraktionsverfahren.',
  C5a:'Löse das System. Addiere und subtrahiere dazu Gleichungen.',C5b:'Löse das System mit dem Additionsverfahren.',C5c:'Löse das System mit dem Subtraktionsverfahren.'};
const BAU={A1:a1,A2:a2,A3:a3,B3:b3,C1:c1,C2:c2,D1:d1,D2:d2,D3:d3,E1:e1,E2:e2,E3:e3,E4:e4};
/* Drei Variablen: Aufgabe aus Version 1, Lösung im einheitlichen Bild. ops = [II', III', Gleichung nur mit x] als m·Gleichung + n·Gleichung */
function drei(t){
  const {rows,v,ops:[a,b,c]}=t,V=['x','y','z'],L=[],e3=r=>poly(...r.slice(0,-1).map((k,i)=>[k,V[i]]))+'='+r.at(-1);
  const was=(o,A,B,p)=>(o.m===1?'':o.m+'\\cdot ')+RN(A,p)+(o.n>0?'+':'-')+(Math.abs(o.n)===1?'':Math.abs(o.n)+'\\cdot ')+RN(B,p),komb=(...l)=>op(was(...l));
  // alle bekannten Werte einsetzen und nach Variable j auflösen
  const weiter=(r,j,name)=>{
    const da=V.filter((_,i)=>i!==j&&r[i]),e=e3(r),known=r.slice(0,3).reduce((s,k,i)=>i===j?s:s+k*v[i],0),d=r.at(-1);
    const roh=setze(e,Object.fromEntries(da.map(w=>[w,v[V.indexOf(w)]]))),kurz=poly([known,''],[r[j],V[j]])+'='+d,gleich=known&&roh===kurz;
    L.push(da.map(S).join(' und ')+' in '+name+' einsetzen:\n'+name+' '+S(e)+'\n'+S(roh+(gleich?minus(known):'')));
    if(known&&!gleich)L.push(S(kurz+minus(known)));
    loese(L,V[j],r[j],0,0,d-known);
  };
  L.push('So fällt $z$ zweimal weg:',rm('I',0,e3(rows[0]))+'\n'+rm('II',0,e3(rows[1]),komb(a,'I','II',0))+'\n'+rm('III',0,e3(rows[2]),komb(b,'I','III',0)));
  L.push(TR+rm('II',1,e3(a.row))+'\n'+rm('III',1,e3(b.row),komb(c,'II','III',1)));
  loese(L,'x',c.row[0],0,0,c.row.at(-1),{tr:true});
  weiter(a.row,1,"II'");weiter(rows[0],2,'I');
  L.push('Lösung: '+S('('+v.join('|')+')'),'Probe:\n'+rows.map((r,i)=>probe(['I','II','III'][i],e3(r),v,r.at(-1)).split('\n').slice(1,3).join('\n')).join('\n'));   // kurz, sonst passt die Lösung nicht auf eine Seite
  const {ops,...ohne}=t;
  return {...ohne,sol:L,start:`Beginne mit ${S(was(a,'I','II',0))} und ${S(was(b,'I','III',0))}.`};
}
/* i = laufende Variante (a, b, …), damit auf einem Blatt nicht immer dieselbe Antwort steht */
function task(R,typ,d,tr,i=R.int(0,59)){
  const alt=Object.keys(ALT).find(k=>/^C5/.test(typ)&&ALT[k]===typ);
  if(alt||old.byId[typ]){const t=old.oneTask(alt||typ,d,tr,R.int(0,999999));if(!alt)return {...t,typ};
    const {start,...neu}=drei(t);return {...neu,typ,q:AUFTRAG[typ]+'\n'+t.q+(d<2?'\n'+start:'')}}      // Basis und Standard nennen den ersten Schritt (Paul, 26.12.2026)
  const t=typ==='B1'||typ==='B2'?graphTask(R,typ,d,tr,i):typ==='C3'||typ==='C4'?c34(R,typ,d,tr):BAU[typ](R,d,tr,i);
  if(t.fin){t.sol.push(t.fin);delete t.fin}
  if(t.giv?.c)t.giv={...t.giv,c:{a:t.giv.c.a,b:t.giv.c.b,A:t.giv.c.A,B:t.giv.c.B}};
  if(AUFTRAG[typ])t.q=AUFTRAG[typ]+'\n'+t.q;
  return {typ,...t};
}
/* Welche Typen kommen auf das Blatt? Gemischt: nur Kern, zuerst ein Rechenverfahren, höchstens eine Sachaufgabe je Runde */
function folge(R,s,n){
  // Eigene Auswahl: jeder Typ mindestens einmal
  if(s.wahl){const l=wahlFolge(s.wahl);return Array.from({length:n},(_,i)=>byId[l[i%l.length]]).sort((a,b)=>l.indexOf(a.id)-l.indexOf(b.id))}
  const one=types[s.choice-blocks.length];
  if(one)return Array(n).fill(one);
  const aus=b=>{const l=types.filter(t=>t.block===b),k=l.filter(t=>t.kern);return k.length?k:l};
  const out=[];
  if(s.choice){let v=[];while(out.length<n){if(!v.length)v=R.shuffle(aus(s.choice));out.push(v.pop())}return out}
  const vorrat={};
  const zieh=b=>{if(!vorrat[b]?.length)vorrat[b]=R.shuffle(aus(b));return vorrat[b].pop()};
  let runde=[];
  while(out.length<n){if(!runde.length)runde=[3].concat(R.shuffle([1,2,4,5]));out.push(zieh(runde.shift()))}
  return out.sort((a,b)=>a.choice-b.choice);
}
function makeSheet(s){
  if(s.previous)return old.makeSheet(old.decode(s.previous));
  const code=encode(s),R=TT.makeRng(+code),n=s.wahl?Math.max(CNT[s.c],2*s.wahl.length):CNT[s.c],groups=[],seen=new Set(),lauf={};
  for(const b of folge(R,s,n/2)){
    const items=[];
    lauf[b.id]??=R.int(0,59);
    for(let versuch=0;items.length<2;versuch++){
      const t=task(R,b.id,s.d,s.tr,lauf[b.id]),key=t.q+JSON.stringify(t.graph?.lines);
      if(seen.has(key)&&versuch<200)continue;
      lauf[b.id]++;seen.add(key);items.push(t);
    }
    groups.push({typ:b.id,title:b.name,items});
  }
  const basics=Array.from({length:Math.ceil(n/4)+3},(_,i)=>TT.grund(R,['T2','T3','T5'][i%3],s.d,{v:'x',noGap:true}));
  return {code,groups,grund:basics.slice(0,-3),mehr:basics.slice(-3)};
}
return {types,wahlFolge,byId,blocks,KERN,REIHENFOLGE,UEBERSICHT,MAXWAHL,CNT,VAR,encode,decode,previous,makeSheet,oneTask:(typ,d,tr,seed)=>task(TT.makeRng(seed),typ,d,tr)};
})(typeof module!=='undefined'?require('./gen-v1.js'):MT);
if(typeof module!=='undefined')module.exports=MT;
