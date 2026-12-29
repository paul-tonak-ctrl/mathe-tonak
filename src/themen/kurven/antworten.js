/* Funktionsuntersuchung · was im Test eingetippt wird. Aufbau: shared/antworten.js.
   Die richtigen Werte kommen aus t.graph (Vorfaktoren k, Punkte p, Intervalle b) oder aus dem letzten Satz der Lösung. */
var ANTWORTEN=(function(){
'use strict';
const A=typeof MTAW!=='undefined'?MTAW:require('../../shared/antworten.js'),{zahl,punkt,wahl,term,grenze,zu}=A;
const an=(k,x)=>k.reduce((s,c,e)=>s+c*x**e,0),abl=k=>k.slice(1).map((c,e)=>c*(e+1)),f1=(t,x)=>an(abl(t.graph.k),x),f2=(t,x)=>an(abl(abl(t.graph.k)),x);
const letzte=t=>t.sol.at(-1),funktion=t=>t.q.split('\n').pop(),mit=auftrag=>t=>auftrag+'\n'+funktion(t);
const EXT=['Hochpunkt','Tiefpunkt'],WP=['Links-Rechts-Wendepunkt','Rechts-Links-Wendepunkt'],JA=['Ja','Nein'];
const MONO=['von Steigen zu Fallen','von Fallen zu Steigen'],KRUEMM=['von links- zu rechtsgekrümmt','von rechts- zu linksgekrümmt'];
const zahlen=['keiner','einer','zwei'];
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
  D05:{felder:t=>t.graph.ex?[zahl('Flächeninhalt: ',Math.abs(t.graph.ex[0][1]*t.graph.ex[1][0]),'','der Flächeninhalt')]:[term('t(x) = ',t.graph.t[0],'die Gleichung der Tangente')]}
};
return TYP;
})();
if(typeof module!=='undefined')module.exports=ANTWORTEN;
