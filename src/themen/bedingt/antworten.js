/* Bedingte Wahrscheinlichkeit · was im Test eingetippt wird. Aufbau: shared/antworten.js. Die richtigen Werte stehen in t.e, Brüche als [Zähler, Nenner]. */
var ANTWORTEN=(function(){
'use strict';
const A=typeof MTAW!=='undefined'?MTAW:require('../../shared/antworten.js'),{zahl,wahl,chance}=A,ja=(vor,e)=>wahl(vor,['Ja','Nein'],e?'Ja':'Nein','Ja oder Nein');
const w=p=>Array.isArray(p)?p[0]/p[1]:p,P=(vor,p,name)=>chance(vor,w(p),'',name||'die Wahrscheinlichkeit'),nurP={felder:t=>[P('P = ',t.e.p)]};
const ohne=(...weg)=>t=>weg.reduce((q,[a,b])=>q.replace(a,b||''),t.q), zwei=(a,b)=>t=>[P(a,t.e.p),P(b,t.e.r,'die zweite Wahrscheinlichkeit')];
const ab=e=>wahl('A und B sind ',['unabhängig','abhängig'],e?'unabhängig':'abhängig','das Urteil'), str=x=>x+'\u0305', sort=l=>[...l].sort();
const SE='P(T | K) = ',SP='P(T̅ | K̅) = ',KT='P(K | T) = ',AB='P(A | B) = ';
return {
  A01:{q:ohne([/Beschreibe (\$.*?\$) in Worten\./,'Welcher Satz beschreibt $1 richtig?'],['Schreibe das mit Zeichen.','Welche Schreibweise passt?'],['Schreibe beide mit Zeichen und erkläre den Unterschied.','Welche Schreibweise passt?']),
    felder:t=>t.e.zwei?t.e.zwei.map((z,i)=>wahl('Aussage ('+(i+1)+'): ',sort(t.e.opt),z,'Aussage '+(i+1))):t.e.w?[wahl('',t.e.opt,t.e.w,'der Satz')]:[wahl('',sort(t.e.opt),t.e.t,'die Schreibweise')]},
  A02:nurP,
  A03:{felder:t=>t.e.r?zwei(AB,'P(B | A) = ')(t):nurP.felder(t)},
  A04:{q:ohne(['Prüfe das an dieser Vierfeldertafel und gib auch','Das stimmt nicht. Berechne den richtigen Wert aus dieser Vierfeldertafel und gib auch']),felder:t=>t.e.x?[P('P('+t.e.x+' | '+str(t.e.b)+') = ',t.e.p),P('P('+str(t.e.x)+' | '+t.e.b+') = ',t.e.g,'die zweite Wahrscheinlichkeit')]:nurP.felder(t)},
  B01:{q:ohne([/Schreibe die Zahl am letzten Ast mit Zeichen und erkläre, .*? ist\./,'Wozu gehört die Zahl am letzten Ast?']),felder:t=>t.e.opt?[wahl('',sort(t.e.opt),t.e.t,'die Schreibweise')]:nurP.felder(t)},
  B02:{papier:'Zeichnung'},
  B03:nurP,B04:nurP,C01:nurP,
  C02:{papier:'Zeichnung'},
  C04:{q:ohne(['Finde den Fehler und berechne den richtigen Anteil.','Das ist falsch. Berechne den richtigen Anteil.'],[' Erkläre auch, wann beide gleich groß wären.']),
    felder:t=>t.e.k?[zahl('Es ist ',t.e.k,'-mal so groß.','die Zahl')]:[...(t.e.schritt?[wahl('Falsch ist Schritt ',['1','2'],String(t.e.schritt),'der Schritt')]:[]),P(AB,t.e.p)]},
  D01:{q:ohne([/ Reicht die Meldung .*?\?/]),felder:t=>t.e.m?[P('bei '+t.e.m+': ',t.e.p),P('bei '+t.e.M+': ',t.e.r,'die zweite Wahrscheinlichkeit')]:t.e.r?zwei(SE,SP)(t):[P(t.e.se?SE:SP,t.e.p)]},
  D02:{felder:t=>[P(KT,t.e.p),...('ja' in t.e?[ja('Stimmt die Werbung? ',t.e.ja)]:[])]},
  D03:{felder:t=>[P('P = ',t.e.p),...('ja' in t.e?[ja('Erfüllt der Test die Vorschrift? ',t.e.ja)]:[])]},
  D04:{q:ohne([/ Erkläre, was .*?passiert\./]),felder:t=>'x' in t.e?[P('x = ',t.e.x,'der Anteil')]:[...zwei('Gruppe 1: ','Gruppe 2: ')(t),wahl('Größer ist der Anteil in ',['Gruppe 1','Gruppe 2'],'Gruppe '+t.e.gr,'der Vergleich')]},
  E01:{felder:t=>[P('P(A) · P(B) = ',t.e.m,'das Produkt'),ab(t.e.ja)]},
  E02:nurP,
  E03:{q:ohne([/Gib ein Ereignis \$B\$ mit genau (\d+) Zahlen an, das von \$A\$ unabhängig ist\. Weise .*$/,'Welches Ereignis $$B$$ ist von $$A$$ unabhängig?'],[' Kann beides zugleich gelten?']),
    felder:t=>t.e.opt?[wahl('B = ',t.e.opt,t.e.b,'das Ereignis')]:t.e.r?[P('Fall 1: ',t.e.p),P('Fall 2: ',t.e.r,'die zweite Wahrscheinlichkeit')]:[ja('Schließen sie einander aus? ',t.e.aus),ab(t.e.ja)]},
  E05:{q:ohne(['Beurteile, ob die Daten das beweisen.','Die Daten beweisen das nicht. Welcher Satz begründet das richtig?']),
    felder:t=>t.e.m?[P('P(A) · P(B) = ',t.e.m,'das Produkt'),ab(t.e.ja),ja('Auf die ganze Stadt übertragbar? ',t.e.ueb)]:[P('erste Gruppe: ',t.e.p,'der erste Anteil'),P('zweite Gruppe: ',t.e.r,'der zweite Anteil'),t.e.w?wahl('',t.e.opt,t.e.w,'der Satz'):ja('Hängen die Merkmale zusammen? ',t.e.ja)]},
  F01:{q:ohne([' und erkläre, was $x$ bedeutet']),felder:t=>t.e.w?[wahl('',['jeder Wert passt','kein Wert passt','genau ein Wert passt'],t.e.w,'das Urteil')]:[P('x = ',t.e.x,'der Anteil')]},
  F02:{felder:t=>[P('x = ',t.e.x,'der Anteil'),...('ja' in t.e?[ja('Kann die Meldung stimmen? ',t.e.ja)]:[])]},
  F04:{q:ohne([/ Ist \$[^$]*\$ durch .*?festgelegt\?/]),felder:t=>t.e.o?[P('kleinster Wert: ',t.e.u,'der kleinste Wert'),P('größter Wert: ',t.e.o,'der größte Wert')]:t.e.r?[P('bei '+t.e.x+': ',t.e.p),P('bei '+t.e.y+': ',t.e.r,'die zweite Wahrscheinlichkeit')]:[P('P(A ∩ B) = ',t.e.s),ja('Passen die Angaben zusammen? ',t.e.ja)]}
};
})();
if(typeof module!=='undefined')module.exports=ANTWORTEN;
