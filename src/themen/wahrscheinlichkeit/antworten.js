/* Wahrscheinlichkeiten · was im Test eingetippt wird. Aufbau: shared/antworten.js. Die richtigen Werte stehen in t.e, Brüche als [Zähler, Nenner]. */
var ANTWORTEN=(function(){
'use strict';
const A=typeof MTAW!=='undefined'?MTAW:require('../../shared/antworten.js'),{zahl,wahl,grenze,menge,chance,zu}=A,JA=['Ja','Nein'],ja=(vor,e)=>wahl(vor,JA,JA[e?0:1],'Ja oder Nein');
const w=p=>Array.isArray(p)?p[0]/p[1]:p,P=(vor,p,name)=>chance(vor,w(p),'',name||'die Wahrscheinlichkeit'),nurP=(vor='P = ')=>({felder:t=>[P(vor,t.e.p)]});
const ohne=(...weg)=>t=>weg.reduce((q,[a,b])=>q.replace(a,b||''),t.q);
const text=l=>'{'+l.join(';')+'}';
/* Ereignisse in Zeichen, der Strich ist U+0305 */
const Z={und:'A ∩ B',oder:'A ∪ B',nichtA:'A̅',nichtB:'B̅',nurA:'A ∩ B̅',nurB:'A̅ ∩ B',keines:'A̅ ∩ B̅',nichtbeide:'A̅ ∪ B̅',genau:'(A ∩ B̅) ∪ (A̅ ∩ B)',nichtAoderB:'A̅ ∪ B'};
const NEBEN={und:['oder','keines'],oder:['und','nichtbeide'],nichtA:['nichtB','nurB'],nichtB:['nichtA','nurA'],nurA:['nurB','und'],nurB:['nurA','und'],keines:['nichtbeide','und'],genau:['oder','nichtbeide'],nichtbeide:['keines','genau'],nichtAoderB:['nurB','nichtbeide']};
const VORTEIL=['fair','Vorteil für dich','Vorteil für den Anbieter'];
return {
  A01:{felder:t=>[menge('Ω = ',text(t.e.m),'die Ergebnismenge')]},
  A02:{felder:t=>[menge('A = ',text(t.e.m),'die Menge')]},
  A03:{felder:t=>[wahl('',[t.e.f,...NEBEN[t.e.f]].map(k=>Z[k]).sort(),Z[t.e.f],'das Ereignis')]},
  A04:{q:ohne(['Beschreibe das Ereignis','Welcher Satz beschreibt das Ereignis'],['in Worten.','richtig?']),felder:t=>[wahl('',t.e.opt,t.e.w,'der Satz')]},
  A06:{felder:t=>t.e.w?[wahl('',t.e.opt,t.e.w,'der Satz')]:t.e.a?[wahl('',['höchstens','mindestens'],t.e.a,'das Wort'),zu(zahl(' ',t.e.k,'','die Anzahl'))]:[zahl('höchstens ',t.e.u,'','die Anzahl hinter „höchstens“'),zu(zahl(' oder mindestens ',t.e.o,'','die Anzahl hinter „mindestens“'))]},
  B01:{felder:t=>[P('h = ',t.e.h,'die relative Häufigkeit')]},
  B02:{felder:t=>[P('Anteil: ',t.e.h,'der Anteil'),...(t.e.ja!==undefined?[ja('Eignet er sich als Schätzwert? ',t.e.ja)]:[])]},
  B06:{felder:t=>t.e.x?[...t.e.x.map((x,i)=>P('P('+x+') = ',t.e.p[i],'die Wahrscheinlichkeit für '+x)),ja('Alle drei gleich wahrscheinlich? ',t.e.ja)]:t.e.s?[...t.e.s.map((s,i)=>P('P(Summe '+s+') = ',t.e.p[i],'die Wahrscheinlichkeit für die Summe '+s)),ja('Stimmt die Aussage? ',t.e.ja)]:[ja('Alle gleich wahrscheinlich? ',t.e.ja),P('P = ',t.e.p)]},
  B07:nurP(),
  B08:{felder:t=>t.e.o?[zahl('Kleinste Zahl für t: ',0,'','die kleinste Zahl'),zahl('Größte Zahl für t: ',w(t.e.o),'','die größte Zahl')]:t.e.r!==undefined?[P('P(c) = ',t.e.r),P('P für beide Felder = ',t.e.s,'die Wahrscheinlichkeit für beide Felder')]:[zahl('Summe: ',t.e.s,'','die Summe'),ja('Kann das sein? ',t.e.ja)]},
  C01:{papier:'Zeichnung'},
  C03:nurP(),C04:nurP(),C05:nurP(),
  C06:{max:1,q:ohne([' Vergleiche.',' Was ist wahrscheinlicher?']),felder:t=>[P('mit Zurücklegen: ',t.e.m,'der Wert mit Zurücklegen'),P('ohne Zurücklegen: ',t.e.o,'der Wert ohne Zurücklegen'),wahl('Wahrscheinlicher ist es ',['mit Zurücklegen','ohne Zurücklegen'],t.e.mehr+' Zurücklegen','der Vergleich')]},
  D01:{q:ohne(['Fülle die Vierfeldertafel vollständig aus.','Berechne die fehlenden Anzahlen in der Vierfeldertafel.'],['Fülle die Vierfeldertafel mit Anzahlen aus.','Berechne die fehlenden Anzahlen in der Vierfeldertafel.']),
    felder:t=>{const [a,b,c,e]=t.e.v;return t.graph.neu?[['Zeile A: ',a+b],['Zeile A̅: ',c+e],['Spalte B: ',a+c],['Spalte B̅: ',b+e],['insgesamt: ',a+b+c+e]].map(([s,v])=>zahl(s,v,'',s.slice(0,-2))):[...(/haben beides/.test(t.q)?[]:[['A und B: ',a]]),['nur A: ',b],['nur B: ',c],...(/haben beides/.test(t.q)?[['keines: ',e]]:[])].map(([s,v])=>zahl(s,v,'',s.slice(0,-2)))}},
  D02:nurP(),
  D03:{q:ohne(['Finde den Fehler und rechne richtig.','Was ist mit dem Feld für „beides“ passiert? Rechne richtig.']),felder:t=>[...(t.e.fehler?[wahl('Das Feld „beides“ ',['fehlt','ist doppelt gezählt'],t.e.fehler==='fehlt'?'fehlt':'ist doppelt gezählt','der Fehler')]:[]),P('P = ',t.e.p)]},
  D04:{q:ohne([/ und erkläre, warum .* falsch ist/]),felder:t=>[P('P(A ∪ B) = ',t.e.p)]},
  D05:{felder:t=>[t.e.x>1?zahl('beides: ',t.e.x,'','die Anzahl'):P(/Wahrscheinlichkeit \$x\$/.test(t.q)?'x = ':'P(A ∩ B) = ',t.e.x)]},
  E01:{q:ohne([' Gib eine passende Ergebnismenge an.',' Wie viele Ergebnisse hat eine passende Ergebnismenge?']),felder:t=>t.e.n?[ja('Reicht die Farbe? ',t.e.ja),zahl('Anzahl der Ergebnisse: ',t.e.n,'','die Anzahl')]:t.e.m?[menge('Werte von X: ',text(t.e.m),'die Menge der Werte')]:t.e.w.map(([f,x])=>zahl('X('+f+') = ',x,'','der Wert für '+f))},
  E02:{q:ohne([/Stelle die Wahrscheinlichkeitsverteilung .* dar\./,'Berechne für jeden Wert von $X$ die Wahrscheinlichkeit.']),felder:t=>t.e.x.map((x,i)=>P('P(X = '+x+') = ',t.e.p[i],'der Wert für X = '+x))},
  E03:nurP(),
  E04:{papier:'Zeichnung'},
  F01:{felder:t=>[zahl('E(X) = ',t.e.E,'','der Erwartungswert')]},
  F02:{q:t=>t.e.w?t.q.replace(/ Erkläre, was .*$/,' Welcher Satz beschreibt ihn richtig?'):t.q.replace('Prüfe das an dieser Verteilung. Berechne dazu','Ein Gegenbeispiel zeigt diese Verteilung. Berechne'),felder:t=>t.e.w?[wahl('',t.e.opt,t.e.w,'der Satz')]:[zahl('E(X) = ',t.e.E,'','der Erwartungswert'),t.e.o?P('P(X > E(X)) = ',t.e.o):zahl('häufigster Betrag: ',t.e.h,' Euro','der häufigste Betrag')]},
  F03:{felder:t=>t.e.g.map((g,i)=>zahl((/Euro/.test(t.e.t[i])?'Gewinn bei Auszahlung '+t.e.t[i]:'Gewinn bei „'+t.e.t[i]+'“')+': ',g,' Euro','der Gewinn bei '+t.e.t[i]))},
  F04:{felder:t=>[zahl('E(G) = ',t.e.E,' Euro','der mittlere Gewinn'),wahl('Das Spiel: ',VORTEIL,t.e.w,'das Urteil')]},
  F05:{q:ohne([/ Bei welchen beiden ganzen Centbeträgen .*$/,' Nenne auch die beiden ganzen Centbeträge direkt darunter und darüber.']),felder:t=>t.e.u!==undefined?[zahl('fairer Einsatz: ',w(t.e.s),' Cent','der faire Einsatz'),zahl('Vorteil für dich bei ',t.e.u,' Cent','der Betrag mit Vorteil für dich'),zahl('Vorteil für den Anbieter bei ',t.e.o,' Cent','der Betrag mit Vorteil für den Anbieter')]:[zahl('fairer Einsatz: ',t.e.s,' Euro','der faire Einsatz')]}
};
})();
if(typeof module!=='undefined')module.exports=ANTWORTEN;
