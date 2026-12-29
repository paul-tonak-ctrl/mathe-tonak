/* e-Funktion · was im Test eingetippt wird. Aufbau: shared/antworten.js. Die richtigen Werte stehen in t.e, Zahlen und Terme als [Wert, TeX]. */
var ANTWORTEN=(function(){
'use strict';
const A=typeof MTAW!=='undefined'?MTAW:require('../../shared/antworten.js'),{zahl,punkt,wahl,term,grenze,exakt,funktion,zu}=A,JA=['Ja','Nein'];
/* TeX der Lösung in Schülerschreibweise */
const tex=s=>String(s).replace(/\{,\}/g,',').replace(/\\frac\{([^{}]*)\}\{([^{}]*)\}/g,'($1)/($2)').replace(/\\cdot /g,'*').replace(/\^\{([^{}]*)\}/g,'^($1)').replace(/\\ln/g,'ln').replace(/ /g,'');
const ex=(vor,[v,t],nach,name)=>exakt(vor,v,nach||'',name,tex(t)), fn=(vor,[f,t],name)=>funktion(vor,f,tex(t),name);
const kurz=(t,...weg)=>weg.reduce((q,w)=>q.replace(w[0],w[1]),t.q);
const intervall=([a,b],l='(',r=')')=>[wahl('',['[','('],l,'die linke Klammer'),zu(grenze('',a,' ; ','die linke Grenze')),zu(grenze('',b,'','die rechte Grenze')),zu(wahl('',[']',')'],r,'die rechte Klammer'))];
const loesungen=t=>({frage:'Wie viele Lösungen gibt es?',namen:['keine','eine','zwei'],wort:'Lösung',leer:()=>[exakt('x = ',0,'','die Lösung','0')],da:t.e.x.map(x=>[ex('x = ',x,'','die Lösung')])});
/* Punkt mit seiner Art, der y-Wert darf e enthalten */
const artPunkt=(opt,x,y,art)=>[wahl('',opt,art,'die Art'),zu(zahl(' (',x,'','der x-Wert')),zu(ex('|',y,')','der y-Wert'))];
const punkte=(wort,opt,erste)=>t=>({frage:'Wie viele '+wort+' gibt es?',namen:['keiner','einer','zwei'],wort,leer:()=>artPunkt(opt,0,[0,'0'],''),da:t.e.p.map(([x,y,a])=>artPunkt(opt,x,y,opt[erste(a)?0:1]))});
const GENAU=' Gib alle Ergebnisse genau an, zum Beispiel mit $e$ oder $\\ln$.',genau=q=>{const z=q.split('\n');z[0]+=GENAU;return z.join('\n')};
const TYP={
  A01:{geht:t=>t.e.t||t.e.y||t.e.a,felder:t=>t.e.t?[term('t(x) = ',t.e.t,'die Tangente')]:t.e.y?[ex('y-Wert: ',t.e.y,'','der y-Wert'),ex('Steigung: ',t.e.y,'','die Steigung')]:[fn('f(x) = ',[x=>t.e.a*Math.exp(x),(t.e.a===1?'':t.e.a===-1?'-':t.e.a)+'e^x'],'die Funktionsgleichung'),...(t.e.m?[zahl('Steigung: ',t.e.m,'','die Steigung')]:[])]},
  A03:{felder:t=>[typeof t.e.a[0]==='function'?fn('erster Term: ',t.e.a,'der erste Term'):zahl('erster Term: ',t.e.a[0],'','der erste Term'),zahl('zweiter Term: ',t.e.b[0],'','der zweite Term')]},
  A04:{felder:t=>intervall(t.e.iv)},
  A05:{felder:t=>[t.e.f?fn('Term im Logarithmus: ',[t.e.f,t.e.t],'der Term im Logarithmus'):zahl('ln(',t.e.v,')','die Zahl im Logarithmus')]},
  B01:{q:t=>kurz(t,[' Gib die Lösung an.','']),liste:loesungen,fest:t=>!!t.e.iv,felder:t=>[wahl('Eine Lösung gibt es für a ',['<','>'],t.e.iv[0]===-Infinity?'<':'>','das Zeichen'),zu(zahl(' ',t.e.iv.find(isFinite),'','die Grenze'))]},
  B02:{liste:loesungen},B03:{liste:loesungen},B04:{liste:loesungen},
  B08:{q:t=>kurz(t,[/ Wähle: nach .*? Begründe kurz\./,'']),liste:loesungen,fest:t=>t.e.b!==undefined||/^Mit welchem/.test(t.q),felder:t=>t.e.b!==undefined?[zahl('b = ',t.e.b,'','die Zahl b'),zahl('c = ',t.e.c,'','die Zahl c')]:[wahl('Verfahren: ',VERF,VERF[t.e.v],'das Verfahren')]},
  C01:{felder:t=>t.e.ja!==undefined?[wahl('Gilt f′(x) = f(x)? ',JA,JA[t.e.ja?0:1],'die Antwort')]:[fn('f′(x) = ',t.e.f,'die Ableitung')]},
  C02:{felder:t=>t.e.f?[fn('f′(x) = ',t.e.f,'die Ableitung')]:[zahl('a = ',t.e.a,'','die Zahl a'),zahl('k = ',t.e.k,'','die Zahl k')]},
  C03:{felder:t=>[fn('f′(x) = ',t.e.f,'die Ableitung'),...(t.e.x0!==undefined?[zahl('Steigung 0 bei x = ',t.e.x0,'','die Stelle')]:[])]},
  C04:{q:t=>kurz(t,[' und klammere $e^x$ aus','']),felder:t=>[fn('f′(x) = ',t.e.f,'die Ableitung')]},
  C05:{q:t=>kurz(t,[/Berechne die ersten drei Ableitungen .*? und gib die/,'Finde das Muster in den ersten drei Ableitungen von $f$ und gib die']),felder:t=>t.e.n?[fn(t.e.n+'. Ableitung: ',t.e.fn,'die Ableitung')]:[...(t.e.f1?[fn('f′(x) = ',t.e.f1,'die erste Ableitung')]:[]),fn('f″(x) = ',t.e.f2,'die zweite Ableitung')]},
  C07:{felder:t=>[...(t.e.iv?intervall(t.e.iv):[]),fn('f′(x) = ',t.e.f,'die Ableitung')]},
  D01:{liste:t=>t.e.art?{frage:'Wie viele Nullstellen gibt es?',namen:['keine','eine','zwei','drei'],wort:'Nullstelle',leer:()=>[zahl('x = ',0,'','die Nullstelle'),zu(wahl(' ',['schneidet','berührt'],'','schneidet oder berührt'))],da:t.e.x.map((x,i)=>[zahl('',x[0]),wahl('',['schneidet','berührt'],t.e.art[i])])}:
    {...loesungen(t),frage:'Wie viele Nullstellen gibt es?',wort:'Nullstelle'}},
  D02:{felder:t=>[grenze('Für x → ∞ geht f(x) gegen ',t.e.g[0],'','der Grenzwert für x → ∞'),grenze('Für x → −∞ geht f(x) gegen ',t.e.g[1],'','der Grenzwert für x → −∞'),zahl('Asymptote: y = ',t.e.a,'','die Asymptote'),...(t.e.S!==undefined?punkt('S',t.e.S,t.e.a):t.e.s?[wahl('Annäherung von ',['oben','unten'],t.e.s,'die Seite')]:[])]},
  D03:{q:t=>kurz(t,['Untersuche den Graphen von $f$ auf Extrempunkte. Gib an, wo er steigt und wo er fällt.','Berechne die Extrempunkte des Graphen von $f$.']),liste:punkte('Extrempunkte',['Hochpunkt','Tiefpunkt'],a=>a==='H')},
  D05:{liste:punkte('Wendepunkte',['Links-Rechts-Wendepunkt','Rechts-Links-Wendepunkt'],a=>a<0)},
  D07:{papier:'Zeichnung'},
  E01:{q:t=>genau(kurz(t,[' und erkläre, was der Wert bedeutet',''],[' Gib das Ergebnis genau an und auf zwei Nachkommastellen gerundet.',''],[/Jemand sagt: .*? nimm Stellung\./,"Berechne $B'(0)$ und $B(1)-B(0)$."])),felder:t=>[ex('Änderungsrate: ',t.e.r,'','die Änderungsrate'),...(t.e.D!==undefined?[zahl('B(1) − B(0) = ',t.e.D,'','die Differenz')]:[])]},
  E02:{q:t=>genau(t.q),felder:t=>[...(t.e.k?[zahl('k = ',t.e.k,'','die Zahl k'),ex('B(0) = ',t.e.B0,'','der Bestand zu Beginn')]:[]),fn('B(t) = ',t.e.B,'die Funktionsgleichung'),...(t.e.r!==undefined?[zahl('B′(0) = ',t.e.r,'','die Rate zu Beginn')]:[])]},
  E03:{q:t=>genau(kurz(t,[/ Berechne die mittlere (.*) Vergleiche\./,' Bestimme $k$. Berechne die mittlere $1'])),felder:t=>[...(t.e.M!==undefined?[zahl('mittlere Änderungsrate: ',t.e.M,'','die mittlere Änderungsrate')]:[]),ex('k = ',t.e.k,'','die Zahl k'),ex('Änderungsrate: ',t.e.r,'','die Änderungsrate')]},
  E05:{q:t=>genau(t.q),felder:t=>[zahl('t = ',t.e.t,'','der Zeitpunkt'),ex(/am größten, und/.test(t.q)?'größter Wert: ':'Änderungsrate: ',t.e.y,'','der Wert')]},
  F01:{q:t=>genau(kurz(t,[/Mia sagt: .*? Prüfe das und berechne den Wert/,'Berechne den Wert zu Beginn und den Wert'],[' Gib den Abstand genau und gerundet an.',''])),
    felder:t=>t.e.b0?[ex('zu Beginn: ',t.e.b0,'','der Wert zu Beginn'),zahl('zum genannten Zeitpunkt: ',t.e.a,'','der Wert zum genannten Zeitpunkt'),zahl('Grenze: ',t.e.G,'','die Grenze')]:[zahl('zu Beginn: ',t.e.a,'','der Wert zu Beginn'),zahl('Grenze: ',t.e.G,'','die Grenze'),t.e.x?ex('Abstand: ',t.e.x,'','der Abstand'):wahl('Der Wert ',['steigt','sinkt'],t.e.v,'steigt oder sinkt')]},
  F02:{felder:t=>[fn('B(t) = ',t.e.B,'die Funktionsgleichung'),...(t.e.r!==undefined?[zahl('B′(0) = ',t.e.r,'','die Rate zu Beginn')]:[])]},
  F03:{geht:t=>t.e.ja!==0,q:t=>genau(kurz(t,[', falls beide Messwerte zu diesem Modell passen',''])),felder:t=>[ex('k = ',t.e.k,'','die Zahl k'),...(t.e.a!==undefined?[zahl('B(0) = ',t.e.a,'','der Wert zu Beginn')]:[])]},
  F04:{q:t=>t.e.iv?kurz(t,[' Gib diesen Zeitpunkt in Abhängigkeit von $z$ an.',' Gib alle diese Werte als Intervall an.']):genau(t.q),felder:t=>t.e.iv?intervall(t.e.iv,t.e.up?'[':'(',t.e.up?')':']'):[ex('t = ',t.e.t,'','der Zeitpunkt')]}
};
const VERF=(typeof MT!=='undefined'?MT:require('./gen.js')).VERF;
return TYP;
})();
if(typeof module!=='undefined')module.exports=ANTWORTEN;
