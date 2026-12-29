/* Funktionsuntersuchung · was im Test eingetippt wird. Aufbau: shared/antworten.js.
   Die richtigen Werte kommen aus t.graph (Vorfaktoren k, Punkte p, Intervalle b) aus dem letzten Satz der Lösung oder bei den neueren Typen aus t.e. */
var ANTWORTEN=(function(){
'use strict';
const A=typeof MTAW!=='undefined'?MTAW:require('../../shared/antworten.js'),{zahl,punkt,wahl,term,grenze,funktion:fkt,zu}=A;
const an=(k,x)=>k.reduce((s,c,e)=>s+c*x**e,0),abl=k=>k.slice(1).map((c,e)=>c*(e+1)),f1=(t,x)=>an(abl(t.graph.k),x),f2=(t,x)=>an(abl(abl(t.graph.k)),x);
const letzte=t=>t.sol.at(-1),funktion=t=>t.q.split('\n').pop(),mit=auftrag=>t=>auftrag+'\n'+funktion(t);
const EXT=['Hochpunkt','Tiefpunkt'],WP=['Links-Rechts-Wendepunkt','Rechts-Links-Wendepunkt'],JA=['Ja','Nein'];
const MONO=['von Steigen zu Fallen','von Fallen zu Steigen'],KRUEMM=['von links- zu rechtsgekrümmt','von rechts- zu linksgekrümmt'];
const zahlen=['keiner','einer','zwei'],SYM=['symmetrisch zur y-Achse','symmetrisch zum Ursprung','weder noch'],BER=['berührt die x-Achse','schneidet die x-Achse'];
const stimmt=t=>wahl('Die Behauptung ',['stimmt','stimmt nicht'],t.e.ok?'stimmt':'stimmt nicht','die Behauptung');
const text=k=>k.map((c,e)=>c?(c<0?'-':'+')+Math.abs(c)+(e>1?'x^'+e:e?'x':''):'').reverse().join('').replace(/^\+/,'');
/* Punkt mit seiner Art, zum Beispiel Hochpunkt (2|3) */
const artPunkt=(opt,x,y,art)=>[wahl('',opt,art,'die Art'),...punkt(' ',x,y).map(zu)];
/* Stellen, an denen sich Steigung oder Krümmung ändert: Daraus folgen alle Intervalle */
const wechsel=(frage,opt)=>t=>({frage,namen:['an keiner','an einer','an zwei'],wort:'Stelle',leer:()=>[zahl('Bei x = ',0,'','die Stelle'),zu(wahl(' ',opt,'','der Wechsel'))],
  da:t.graph.b.slice(1).map(([a],i)=>[zahl('',a),wahl(' ',opt,opt[t.graph.b[i][2]>0?0:1])])});
const werte=t=>t.graph.p.map(p=>p[1]);
const TYP={
  C02:{q:mit('Berechne die Extrempunkte des Graphen von $f$.'),liste:t=>({frage:'Wie viele Extrempunkte gibt es?',namen:[...zahlen,'drei'],wort:'Extrempunkte',leer:()=>artPunkt(EXT,0,0,''),da:t.graph.p.map(([x,y,n])=>artPunkt(EXT,x,y,EXT[n==='H'?0:1]))})},
  C01:{q:t=>(t.graph.n?"Von $f$ kennst du nur die Ableitung $f'$. ":'')+'Untersuche, wo der Graph von $f$ steigt und wo er fällt.\n'+funktion(t),liste:wechsel('An wie vielen Stellen wechselt der Graph zwischen Steigen und Fallen?',MONO)},
  C03:{geht:t=>!t.graph.offen,q:mit('Bestimme den größten und den kleinsten Wert von $f$ im angegebenen Intervall.'),felder:t=>[zahl('größter Wert: ',Math.max(...werte(t)),'','der größte Wert'),zahl('kleinster Wert: ',Math.min(...werte(t)),'','der kleinste Wert')]},
  C04:{q:t=>'Bestimme die Wertemenge von $f$.'+(t.sol[0].startsWith('Das Quadrat')?' $x$ darf jede Zahl sein.':'')+'\n'+funktion(t),felder:t=>{const [a,b]=t.graph.w[0],[,l,r]=/\$([[(]).*([\])])\$/.exec(letzte(t));
    return [wahl('',['[','('],l,'die linke Klammer'),zu(grenze('',a,' ; ','die linke Grenze')),zu(grenze('',b,'','die rechte Grenze')),zu(wahl('',[']',')'],r,'die rechte Klammer'))]}},
  D02:{q:mit('Berechne die Wendepunkte des Graphen von $f$ und gib jeweils die Art an.'),liste:t=>({frage:'Wie viele Wendepunkte gibt es?',namen:zahlen,wort:'Wendepunkte',leer:()=>artPunkt(WP,0,0,''),da:t.graph.p.map(([x,y])=>artPunkt(WP,x,y,WP[f2(t,x-.01)>0?0:1]))})},
  D03:{q:t=>t.sol.some(z=>z.startsWith('Steigung im'))?t.q:t.q.split('\n')[0].replace('Prüfe, ob','Hat').replace('Untersuche, ob','Hat').replace(' einen Sattelpunkt hat.',' einen Sattelpunkt?').replace(/ Erkläre, warum.*$/,'')+'\n'+funktion(t),
    felder:t=>{const [x,y,n]=t.graph.p[0],ja=wahl('Sattelpunkt? ',JA,JA[n==='W'&&!f1(t,x)?0:1],'die Antwort');return t.sol.some(z=>z.startsWith('Steigung im'))?[...punkt('W',x,y),ja]:[ja]}},
  D01:{q:t=>t.graph.ganz?t.q:(t.graph.n?"Von $f$ kennst du nur die zweite Ableitung $f''$. ":'')+'Untersuche, wo der Graph von $f$ linksgekrümmt und wo er rechtsgekrümmt ist.\n'+funktion(t),
    felder:t=>{const [a,b]=t.graph.b[0],m=a>-Infinity?b<Infinity?(a+b)/2:a+1:b-1;return [grenze('von x = ',a,'','der Anfang des Intervalls'),zu(grenze(' bis x = ',b,'','das Ende des Intervalls')),wahl('Der Graph wird dort ',['steiler','flacher'],f1(t,m)*f2(t,m)>0?'steiler':'flacher','steiler oder flacher')]},
    liste:wechsel('An wie vielen Stellen wechselt die Krümmung?',KRUEMM),fest:t=>!!t.graph.ganz},
  D04:{felder:t=>{const p=t.graph.p,x=p[0][0];
    if(p.length>1){const B=p.map(q=>Math.abs(f1(t,q[0])));return [wahl('Die Behauptung ',['stimmt','stimmt nicht'],t.sol.some(z=>z==='Die Behauptung stimmt.')?'stimmt':'stimmt nicht','die Behauptung'),zahl('Am schnellsten bei t = ',p[B.indexOf(Math.max(...B))][0],'','der Zeitpunkt')]}
    return [zahl('Zeitpunkt: t = ',x,'','der Zeitpunkt'),zahl(/r\(t\)=/.test(t.q)?'Wert: ':'Stärke der Änderung: ',/r\(t\)=/.test(t.q)?p[0][1]:Math.abs(f1(t,x)),'','der Wert')]}},
  D05:{felder:t=>t.graph.ex?[zahl('Flächeninhalt: ',Math.abs(t.graph.ex[0][1]*t.graph.ex[1][0]),'','der Flächeninhalt')]:[term('t(x) = ',t.graph.t[0],'die Gleichung der Tangente')]},
  A01:{felder:t=>'ok' in t.e?[stimmt(t)]:[zahl('Grad: ',t.e.g,'','der Grad'),zahl('Leitkoeffizient: ',t.e.l,'','der Leitkoeffizient')]},
  A02:{felder:t=>Array.isArray(t.e)?[['x → ∞',0],['x → −∞',1]].map(([w,i])=>wahl('Für '+w+' geht f(x) gegen ',['∞','−∞'],t.e[i]>0?'∞':'−∞','das Verhalten für '+w)):[stimmt(t)]},
  A03:{felder:t=>[wahl('Der Graph ist ',SYM,SYM[t.e],'die Symmetrie')]},
  A05:{q:t=>t.q.replace(' und mit der y-Achse',''),liste:t=>({frage:'Wie viele Schnittpunkte mit der x-Achse gibt es?',namen:[...zahlen,'drei'],wort:'Schnittpunkte',leer:()=>punkt('N',0,0),da:t.e.x.map(x=>punkt('N',x,0))})},
  B01:{q:t=>t.q.replace(/^Zeige.*/,'Berechne alle Nullstellen von $f$.'),liste:t=>({frage:'Wie viele Nullstellen gibt es?',namen:['keine','eine','zwei','drei','vier'],wort:'Nullstellen',leer:()=>[zahl('x = ',0,'','die Nullstelle')],da:t.e.map(x=>[zahl('x = ',x)])})},
  B02:{fest:t=>!Array.isArray(t.e),felder:t=>[stimmt(t)],liste:t=>({frage:'Wie viele Nullstellen gibt es?',namen:['keine','eine','zwei','drei'],wort:'Nullstellen',leer:()=>[zahl('x = ',0,'','die Nullstelle'),zu(wahl(' ',BER,'','schneiden oder berühren'))],da:t.e.map(([r,n])=>[zahl('x = ',r),wahl(' ',BER,BER[n%2?1:0])])})},
  B03:{geht:t=>t.e.seg.length===1&&!t.e.ein.length,q:t=>t.q.replace(' in Intervallen',' als Intervall'),felder:t=>{const [a,b]=t.e.seg[0];return [grenze('von x = ',a,'','der Anfang des Intervalls'),zu(grenze(' bis x = ',b,'','das Ende des Intervalls'))]}},
  E01:{max:1,q:t=>t.q.replace(/ und skizziere den Graphen.*$/,'.'),felder:t=>[term("f'(x) = ",t.e,'der Term der Ableitung')]},
  E02:{papier:'Den Graphen skizzierst du auf Papier.'},
  E04:{papier:'Den Graphen skizzierst du auf Papier.'},
  F01:{felder:t=>[t.e.k.length>3?fkt('V(x) = ',x=>an(t.e.k,x),text(t.e.k),'der Funktionsterm'):term('A(x) = ',t.e.k,'der Funktionsterm'),zahl('x geht von 0 bis ',t.e.T,'','das Ende des Definitionsbereichs')]},
  F02:{felder:t=>[zahl('x = ',t.e.x,'','die Stelle'),zahl(/³/.test(t.e.E)?'Volumen: ':'Flächeninhalt: ',t.e.v,' '+t.e.E,'der größte Wert')]},
  F03:{felder:t=>[zahl('Anzahl: ',t.e.x,'','die Anzahl'),zahl('Gewinn: ',t.e.v,' Euro','der Gewinn')]},
  F05:{felder:t=>[zahl('größter Abstand: ',t.e.v,'','der Abstand'),zahl('an der Stelle x = ',t.e.x,'','die Stelle')]},
  F06:{felder:t=>[[t.e.x,t.e.v],...('x2' in t.e?[[t.e.x2,t.e.v2]]:[])].flatMap(([x,v],i,l)=>[zahl((l.length>1?(i?'zweites':'erstes')+' Intervall: ':'')+'u = ',x,'','die Stelle'),zahl('Flächeninhalt: ',v,'','der Flächeninhalt')])},
  G01:{q:t=>t.q.replace(/^.*\n/,"Ergänze die Gleichungen, die aus den Angaben folgen.\n"),felder:t=>t.e.map(([n,x,v])=>zahl(`${n}(${x}) = `,v,'',`${n}(${x})`))},
  G02:{felder:t=>'s' in t.e?[zahl('In der Klammer steht x minus ',t.e.s,'','die Zahl in der Klammer'),zahl('c = ',t.e.c,'','die Zahl c')]:[wahl('Im Ansatz stehen nur ',['gerade Exponenten','ungerade Exponenten'],t.e.ger?'gerade Exponenten':'ungerade Exponenten','die Exponenten'),wahl('Unbekannte, die noch zu berechnen sind: ',['1','2','3','4'],String(t.e.u),'die Anzahl der Unbekannten')],
    q:t=>'s' in t.e?t.q.replace(/ Stelle einen Ansatz.*$/,' Ansatz: $f(x)=a\\cdot (x-s)^4+b\\cdot (x-s)^2+c$. Bestimme $s$ und $c$.'):t.q.replace(/ (Gib einen Ansatz|Stelle einen Ansatz).*$/,' Welcher Ansatz mit möglichst wenigen Unbekannten passt, wenn du '+(/schneidet die y-Achse|Steigung/.test(t.q)?'alle Angaben außer $P$':'nur die Symmetrie')+' schon benutzt hast?')},
  G03:{felder:t=>Object.entries(t.e).map(([n,v])=>zahl(n+' = ',v,'','die Zahl '+n)),q:t=>/Bestimme die Funktionsgleichung/.test(t.q)?t.q.replace(/Bestimme die Funktionsgleichung\./,'Ansatz: $f(x)=ax^3+bx^2+cx+d$. Bestimme $a$, $b$, $c$ und $d$.'):t.q.replace(/ und gib \$f\(x\)\$ an/,'')},
  G04:{felder:t=>[fkt('f(x) = ',x=>t.e.a*t.e.L.reduce((p,[r,n])=>p*(x-r)**n,1),(t.e.a+'').replace('.',',')+'*'+t.e.L.map(([r,n])=>(r?'(x'+(r>0?'-'+r:'+'+-r)+')':'x')+(n>1?'^'+n:'')).join('*'),'der Funktionsterm')]},
  H05:{felder:t=>[t.e.k.length>3?fkt('y = ',x=>an(t.e.k,x),text(t.e.k),'die Gleichung der Ortskurve'):term('y = ',t.e.k,'die Gleichung der Ortskurve')],q:t=>t.q.replace(/ Gib auch an, welcher Punkt.*?wird\./,'')}
};
for(const id of ['H01','H02','H03','H04'])TYP[id]={papier:'Lösungen mit einem Parameter schreibst du auf Papier.'};
return TYP;
})();
if(typeof module!=='undefined')module.exports=ANTWORTEN;
