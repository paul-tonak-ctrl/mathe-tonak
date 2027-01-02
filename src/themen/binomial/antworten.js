/* Binomialverteilung · was im Test eingetippt wird. Aufbau: shared/antworten.js. Die richtigen Werte stehen in t.e, Brüche als [Zähler, Nenner]. */
var ANTWORTEN=(function(){
'use strict';
const A=typeof MTAW!=='undefined'?MTAW:require('../../shared/antworten.js'),{zahl,wahl,chance,menge}=A;
const ja=(vor,e)=>wahl(vor,['Ja','Nein'],e?'Ja':'Nein','Ja oder Nein'),w=p=>Array.isArray(p)?p[0]/p[1]:p,P=(vor,p,name)=>chance(vor,w(p),'',name||'die Wahrscheinlichkeit'),M=l=>'{'+l.join(';')+'}';
const ohne=(...weg)=>t=>weg.reduce((q,[a,b])=>q.replace(a,b||''),t.q),nurP={felder:t=>[P('P = ',t.e.p)]},grenzen=(a='kleinster Wert: ',b='größter Wert: ')=>t=>[zahl(a,t.e.a,'','der kleinste Wert'),zahl(b,t.e.b,'','der größte Wert')],nurN={q:ohne([' Begründe, warum auch jede größere Anzahl passt.']),felder:t=>[zahl('n = ',t.e.n,'','die Anzahl')]};
return {
  A01:{q:ohne([' Ändere die Nieten so, dass die Einteilung stimmt.'],['Gib alle Treffer und alle Nieten an und berechne','Gib alle Treffer an und berechne']),felder:t=>t.e.T?[menge('Treffer: ',M(t.e.T),'die Treffer'),P('p = ',t.e.p)]:t.e.beide?[menge('Beides: ',M(t.e.beide),'die Zahlen, die beides sind'),menge('Keines von beiden: ',M(t.e.keine),'die Zahlen, die keines von beiden sind')]:[P('Treffer: ',t.e.p),P('Niete: ',t.e.r,'die Wahrscheinlichkeit für eine Niete')]},
  A02:{q:ohne([' Begründe.']),felder:t=>[wahl('',t.e.opt,t.e.w,'das Urteil')]},
  A03:{felder:t=>[zahl('n = ',t.e.n,'','n'),P('p = ',t.e.p,'p')]},
  A04:{felder:t=>t.q.includes('Unterschied')?[P('ohne Zurücklegen: ',t.e.p),ja('Ist der Unterschied kleiner? ',t.e.ja)]:[P('erster Zug: ',t.e.p),P('zweiter Zug: ',t.e.r,'die zweite Wahrscheinlichkeit'),ja('Ist das eine Bernoulli-Kette? ',t.e.ja)]},
  B01:{felder:t=>t.e.p?[P('P('+t.e.f+') = ',t.e.p)]:[zahl('P('+t.e.f+') = p hoch ',t.e.a,'','der Exponent von p'),zahl('mal (1 − p) hoch ',t.e.b,'','der Exponent von 1 − p'),ja('Sind beide immer gleich groß? ',t.e.ja)]},
  B02:{q:ohne(['\nSchreibe sie mit T für Treffer und N für Niete auf.'],[/ Erkläre, warum .*$/]),felder:t=>'r' in t.e?[zahl('mit Treffer am Anfang: ',t.e.m,'','die erste Anzahl'),zahl('mit Niete am Anfang: ',t.e.r,'','die zweite Anzahl')]:[zahl('Anzahl: ',t.e.m,'','die Anzahl')]},
  B03:{q:ohne([/Erkläre, wofür die Faktoren .*? stehen\./,'Wofür stehen die Faktoren in diesem Term?'],[/Stelle einen Term für (\$.*?\$) auf und erkläre jeden Faktor\./,'Welcher Term passt zu $1?'],['Finde den Fehler und schreibe den Term richtig auf.','Welcher Teil des Terms ist falsch?']),
    felder:t=>t.e.opt?[wahl('',t.e.opt,t.e.w||t.e.t,'der Term')]:[wahl('Die '+t.e.c+' am Anfang zählt ',['alle Versuche','die Treffer','die Reihenfolgen'],'die Reihenfolgen','die Bedeutung des ersten Faktors'),wahl(String(t.e.s).replace('.',',')+' ist die Wahrscheinlichkeit für ',['einen Treffer','eine Niete'],'eine Niete','die Bedeutung des letzten Faktors')]},
  B04:{felder:t=>t.q.includes('genau $')?[zahl('k = ',t.e.k,'','die Anzahl k'),P('P(X = k) = ',t.e.p)]:nurP.felder(t)},
  C01:{q:ohne([' Schreibe die Wahrscheinlichkeit mit Zeichen.']),felder:grenzen()},
  C02:nurP,
  C03:{felder:t=>'j' in t.e?[zahl('Y ≤ ',t.e.j,'','die Grenze für Y'),P('P = ',t.e.p)]:nurP.felder(t)},
  C04:nurP,
  C06:{felder:t=>'u' in t.e?[P('kleinster Wert: ',t.e.u,'der kleinste Wert'),P('größter Wert: ',t.e.o,'der größte Wert')]:nurP.felder(t)},
  D01:{q:ohne([/(Ella|Jonas|Samu) sagt: .*? Histogramm\. Berechne auch, mit welcher Wahrscheinlichkeit eine der beiden häufigsten Trefferzahlen eintritt\./,'Welche beiden Trefferzahlen sind am wahrscheinlichsten? Mit welcher Wahrscheinlichkeit tritt eine der beiden ein?']),
    felder:t=>'k' in t.e?[P('P = ',t.e.p),zahl('am wahrscheinlichsten: ',t.e.k,' Treffer','die häufigste Trefferzahl')]:t.e.n?[zahl('kleinere Trefferzahl: ',t.e.a,'','die kleinere Trefferzahl'),zahl('größere Trefferzahl: ',t.e.b,'','die größere Trefferzahl'),P('P = ',t.e.p)]:nurP.felder(t)},
  D02:{papier:'Zeichnung'},
  D03:{q:ohne([' Begründe mit dem Erwartungswert.'],['Widerlege das. ','Das ist falsch. ']),felder:t=>t.e.opt?[wahl('',t.e.opt,t.e.w,'die Verteilung')]:'r' in t.e?[P('p bei n = '+t.e.m+': ',t.e.p,'das erste p'),P('p bei n = '+t.e.n+': ',t.e.r,'das zweite p')]:[zahl('n = ',t.e.n,'','n'),P('p = ',t.e.p,'p')]},
  D04:{q:ohne([' und begründe, warum beide Werte gleich sind']),felder:t=>'z' in t.e?[wahl('Y ',['≤','≥'],t.e.z,'das Zeichen'),zahl('',t.e.y,'','die Grenze für Y'),P('p für Y: ',t.e.p,'p')]:'y' in t.e?[zahl('Nieten: ',t.e.y,'','die Anzahl der Nieten'),P('P = ',t.e.p)]:grenzen('kleinster Wert von Y: ','größter Wert von Y: ')(t)},
  E01:{q:ohne([' und erkläre, was er bedeutet']),felder:t=>[zahl('μ = ',t.e.m,'','der Erwartungswert'),...('ja' in t.e?[ja('Kann X diesen Wert annehmen? ',t.e.ja)]:'k' in t.e?[zahl('am wahrscheinlichsten: X = ',t.e.k,'','die häufigste Anzahl')]:[])]},
  E02:{q:ohne([' Erkläre das Ergebnis.']),felder:t=>'v' in t.e?[zahl('V(X) = ',t.e.v,'','die Varianz'),zahl('σ = ',t.e.s,'','die Standardabweichung')]:[P('p = ',t.e.p,'p'),zahl('μ = ',t.e.m,'','der Erwartungswert'),zahl('σ = ',t.e.s,'','die Standardabweichung')]},
  E03:{q:ohne(['Vergleiche die Erwartungswerte und die Varianzen','Berechne die Erwartungswerte und die Varianzen'],['Wie ändern sich der Erwartungswert und die Standardabweichung?','Wievielmal so groß werden der Erwartungswert und die Standardabweichung?']),
    felder:t=>'f' in t.e?[zahl('Erwartungswert: ',t.e.f,'-mal so groß','der Erwartungswert'),zahl('Standardabweichung: ',t.e.k,'-mal so groß','die Standardabweichung')]:'a' in t.e?[zahl('μ von X: ',t.e.a,'','der erste Erwartungswert'),zahl('μ von Y: ',t.e.b,'','der zweite Erwartungswert'),zahl('V(X) = ',t.e.v,'','die erste Varianz'),zahl('V(Y) = ',t.e.v,'','die zweite Varianz')]:[P('p = ',t.e.p,'p'),zahl('größte Varianz: ',t.e.v,'','die Varianz')]},
  E04:{felder:t=>t.q.startsWith('Bestimme')?grenzen('linke Grenze: ','rechte Grenze: ')(t):grenzen()(t)},
  E05:{felder:t=>[zahl('Genauer Wert: ',t.e.p,' %','der genaue Wert'),wahl('Das ist ',['mehr','weniger'],t.e.w,'der Vergleich')]},
  F01:{felder:t=>'ja' in t.e?[zahl(t.e.v+' = ',t.e.x,'',t.e.v),ja('Gibt es diese Verteilung? ',t.e.ja)]:/Wie viele/.test(t.q)?[zahl('n = ',t.e.x,'','n')]:[P('p = ',t.e.x,'p')]},
  F02:{felder:t=>'ja' in t.e?[zahl('1 − p = ',t.e.s,'','der Wert von 1 − p'),ja('Gibt es diese Verteilung? ',t.e.ja)]:[P('p = ',t.e.p,'p'),zahl('n = ',t.e.n,'','n')]},
  F03:{felder:t=>'a' in t.e?[P('kleinerer Wert: ',t.e.a,'der kleinere Wert'),P('größerer Wert: ',t.e.b,'der größere Wert')]:[P('p = ',t.e.p,'p')]},
  F05:{felder:t=>'x' in t.e?[zahl('nötige Stückzahl: ',t.e.k,'','die Stückzahl'),zahl('Packungen, Kisten oder Kartons: ',t.e.x,'','die Anzahl der Packungen')]:[zahl('k = ',t.e.k,'','k')]},
  G01:{felder:t=>'ja' in t.e?[ja('Reicht die Anzahl? ',t.e.ja),zahl('kleinste Anzahl: ',t.e.n,'','die kleinste Anzahl')]:[zahl('n = ',t.e.n,'','die Anzahl')]},
  G02:nurN,
  G03:{q:ohne([' Finde alle Möglichkeiten.']),fest:t=>!t.e.l,felder:nurN.felder,liste:t=>({frage:'Wie viele Möglichkeiten gibt es?',namen:['keine','eine','zwei','drei'],wort:'Möglichkeit',leer:()=>[zahl('n = ',0,'','die Anzahl')],da:t.e.l.map(n=>[zahl('n = ',n,'','die Anzahl')])})}
};
})();
if(typeof module!=='undefined')module.exports=ANTWORTEN;
