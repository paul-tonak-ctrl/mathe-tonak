/* Vektoren · was im Test eingetippt wird. Aufbau: shared/antworten.js. Die richtigen Werte stehen in t.e, Vektoren und Punkte als [x, y, z]. */
var ANTWORTEN=(function(){
'use strict';
const A=typeof MTAW!=='undefined'?MTAW:require('../../shared/antworten.js'),{zahl,wahl,exakt,zu}=A;
const ja=(vor,e)=>wahl(vor,['Ja','Nein'],e?'Ja':'Nein','Ja oder Nein'), rund=x=>+x.toFixed(10);
/* drei Felder nebeneinander: Punkt mit senkrechten Strichen, Vektor mit Strichpunkten */
const drei=(vor,k,name,t)=>[zahl(vor+'(',rund(k[0]),'','1. Eintrag: '+name),zu(zahl(t,rund(k[1]),'','2. Eintrag: '+name)),zu(zahl(t,rund(k[2]),')','3. Eintrag: '+name))];
const pu=(n,k)=>drei(n,k,n,'|'), ve=(vor,k,name)=>drei(vor+' = ',k,name||vor,';');
const w=(vor,n,nach,name)=>{const r=Math.sqrt(n);return Number.isInteger(r)?zahl(vor,r,nach,name):exakt(vor,r,nach,name,'√('+n+')')};
/* ±√n als zwei Felder */
const beide=(n,was)=>{const a=w('kleinerer Wert'+was+': t = ',n,'','der kleinere Wert'+was),b=w('größerer Wert'+was+': t = ',n,'','der größere Wert'+was);a.soll=-a.soll;if(a.text)a.text='-'+a.text;return [a,b]};
const LIES=' Gib jeden Vektor von oben nach unten ein.', q=(...weg)=>t=>weg.reduce((s,[a,b])=>s.replace(a,b||''),t.q), VEK=(...weg)=>t=>q(...weg)(t).replace('\n',LIES+'\n');
const nurV=(vor,name)=>({q:VEK(),felder:t=>ve(vor,t.e.v,name)});
return {
  A01:{papier:'Zeichnung'},
  A02:{q:q([/Gib alle Möglichkeiten an.*?\./,'Gib die Möglichkeit an, bei der $A$ tiefer liegt als $B$.']),felder:t=>t.e.B?[...pu('A',t.e.A),...pu('B',t.e.B)]:pu('P',t.e.A)},
  A04:{q:t=>t.e.v?VEK()(t):q([/ Erkläre, was an der Aussage nicht stimmt\./])(t),felder:t=>t.e.v?ve('Ortsvektor',t.e.v,'der Ortsvektor'):pu(/\$S\$/.test(t.q)?'Ende':'Q',t.e.k)},
  A05:{q:VEK([/ Von welchem Punkt zu welchem Punkt führt der Gegenvektor\?/]),felder:t=>t.e.u?[...ve('Vektor',t.e.u,'der Vektor'),...ve('Gegenvektor',t.e.v,'der Gegenvektor')]:ve('AB',t.e.v,'der Vektor AB')},
  A06:{felder:t=>t.e.k?pu(/Startpunkt/.test(t.q)?'P':'B',t.e.k):[zahl('a = ',t.e.a,'','a'),zahl('b = ',t.e.b,'','b')]},
  B01:{q:t=>t.graph?VEK([/Zeichne.*?\n/,'Berechne $\\vec{a}+\\vec{b}$.\n'])(t):VEK([' und beschreibe sie in Worten'])(t),felder:t=>ve('Ergebnis',t.e.v,'das Ergebnis')},
  B02:{q:VEK(['Finde den Fehler und rechne richtig.','Hier steckt ein Fehler. Berechne das richtige Ergebnis.']),felder:t=>ve('Ergebnis',t.e.v,'das Ergebnis')},
  B03:{q:t=>t.e.a?q([/ Gib die passenden Vektoren an\.| Was ist anders, wenn .*? ist\?/g])(t):VEK([/ Vergleiche Länge und Richtung mit \$\\vec\{a\}\$\./,' Wievielmal so lang wie $\\vec{a}$ ist das Ergebnis?'])(t),
    felder:t=>t.e.a?[zahl('positive Zahl: r = ',t.e.r,'','die positive Zahl'),zahl('negative Zahl: r = ',-t.e.r,'','die negative Zahl')]:[...ve('Ergebnis',t.e.v,'das Ergebnis'),...('r' in t.e?[zahl('Länge: ',t.e.r,'-mal so lang','die Länge'),wahl('Richtung: ',['gleich','entgegengesetzt'],'entgegengesetzt','die Richtung')]:[])]},
  B04:{q:t=>t.e.f?q([/aus\./,'aus. Gib die drei Faktoren an.'])(t):VEK()(t),felder:t=>t.e.f?['a','b','c'].map((n,i)=>zahl('Faktor vor '+n+': ',t.e.f[i],'','der Faktor vor '+n)):ve('Ergebnis',t.e.v,'das Ergebnis')},
  C01:{geht:t=>!t.e.ja||t.e.k.every(Boolean),q:t=>'ja' in t.e&&t.e.ja?q(['Berechne ihn.','Gib $M$ auch für $t=0$ an.'])(t):t.q,felder:t=>[...('ja' in t.e?[ja('Hängt M von t ab? ',t.e.ja)]:[]),...pu(t.e.ja?'M für t = 0: ':'M',t.e.k)]},
  C02:{felder:t=>pu(t.e.b?'C':/den Punkt \$B\$/.test(t.q)?'B':'A',t.e.k)},
  C04:{felder:t=>'n' in t.e?[w('Länge: ',t.e.n,'','die Länge')]:[zahl('Summe der beiden Längen: ',t.e.s,'','die Summe der Längen'),w('Länge der Summe: ',t.e.z,'','die Länge der Summe'),ja('Stimmt die Behauptung hier? ',t.e.ja)]},
  C05:{q:q([' Begründe mit einer Rechnung.',' Berechne dazu den Abstand.']),felder:t=>'n' in t.e?[w('Abstand in Metern: ',t.e.n,'','der Abstand'),ja('Kann die Länge reichen? ',t.e.ja)]:[zahl('Abstand: ',t.e.x,t.e.l?' m':'','der Abstand')]},
  C07:{q:t=>/Für welche Werte/.test(t.q)?VEK([/Gib ihn an\./,'Gib ihn für $t>0$ an.'])(t):VEK()(t),felder:t=>[...(/Für welche Werte/.test(t.q)?[zahl('Keinen gibt es für t = ',0,'','der Wert von t')]:[]),...ve('Ergebnis',t.e.v,'das Ergebnis')]},
  D01:{q:q([/ und begründe\.| Begründe\./]),felder:t=>'t' in t.e?[zahl('t = ',t.e.t,'','t')]:[ja(/linear/.test(t.q)?'Linear abhängig? ':'Kollinear? ',t.e.ja),...(t.e.ja&&/Gib in diesem Fall/.test(t.q)?[zahl('r = ',t.e.r,'','r')]:[])]},
  D02:{q:q([' Begründe mit einer Rechnung.']),felder:t=>'t' in t.e?[zahl('t = ',t.e.t,'','t'),wahl('Besonders ist: ',['Drei verschiedene Punkte liegen auf einer Geraden.','Zwei Punkte fallen zusammen.'],t.e.w,'die Besonderheit')]:[ja('Antwort: ',t.e.ja)]},
  D03:{q:q([/ Gib dann alle Lösungen an\./,' Wie hängt $x$ dann von $y$ ab? Schreibe $x$ als eine Zahl plus ein Vielfaches von $y$.']),felder:t=>'t' in t.e?[zahl('t = ',t.e.t,'','t'),zahl('x = ',t.e.z,'','die Zahl ohne y'),zu(zahl('+',t.e.f,'· y','die Zahl vor y'))]:[zahl('x = ',t.e.x,'','x'),zahl('y = ',t.e.y,'','y')]},
  D04:{q:q(['Zeige, dass','Die Vektoren'],[/ linear abhängig sind\. Bestimme dazu/,' sind linear abhängig. Bestimme']),felder:t=>'x' in t.e?[ja('Linear unabhängig? ',t.e.ja)]:[zahl('r = ',t.e.r,'','r'),zahl('s = ',t.e.s,'','s'),...(/Behauptung/.test(t.q)?[wahl('Die drei Vektoren sind ',['linear abhängig','linear unabhängig'],'linear abhängig','das Urteil')]:[])]},
  E01:{felder:t=>[zahl('Skalarprodukt: ',t.e.s,'','das Skalarprodukt')]},
  E02:{q:q([' Begründe zuerst, welches Vorzeichen es hat.'],[' Wann entstehen der kleinste und der größte Wert?']),felder:t=>'w' in t.e?[zahl('Skalarprodukt: ',t.e.s,'','das Skalarprodukt')]:[zahl('kleinster Wert: ',-t.e.s,'','der kleinste Wert'),zahl('größter Wert: ',t.e.s,'','der größte Wert')]},
  E04:{felder:t=>t.e.u?[zahl('für t > 0: α = ',t.e.w,'°','der Winkel für t > 0'),zahl('für t < 0: α = ',t.e.u,'°','der Winkel für t < 0'),ja('Gibt es für t = 0 einen Winkel? ',false)]:[zahl('α = ',t.e.w,'°','der Winkel')]},
  E05:{q:q([/ Ändert sich das Ergebnis, wenn .*?\?/]),felder:t=>'t' in t.e?[zahl('t = ',t.e.t,'','t')]:[zahl('Skalarprodukt: ',t.e.s,'','das Skalarprodukt'),ja('Stehen sie senkrecht? ',t.e.ja)]},
  E06:{q:t=>t.e.n?VEK([/Bestimme alle Einheitsvektoren.*?\n/,'Gesucht ist ein Vektor $\\vec{n}$, der zu $\\vec{a}$ und zu $\\vec{b}$ senkrecht steht und unten den Eintrag $1$ hat. Gib $\\vec{n}$ und seine Länge an.\n'])(t):'x' in t.e?t.q.replace(/ Kein Eintrag soll .*?\n/,` Seine ersten beiden Einträge sind $x=${t.e.x}$ und $y=${t.e.y}$. Gib den dritten Eintrag an.\n`):t.q,
    felder:t=>t.e.n?[...ve('n',t.e.n,'der Vektor n'),w('Länge: ',t.e.L,'','die Länge')]:'x' in t.e?[zahl('z = ',t.e.z,'','z')]:[zahl('t = ',t.e.t,'','t')]},
  F01:{q:q([' Untersuche alle Paare von Seiten.']),fest:t=>!t.e.l,felder:t=>'gs' in t.e?[ja('Gleich lang? ',t.e.gs),ja('Rechter Winkel bei A? ',t.e.re)]:[wahl('Seiten: ',['gleichseitig','gleichschenklig','ungleichseitig'],t.e.se,'die Einteilung nach Seiten'),wahl('Winkel: ',['spitzwinklig','rechtwinklig','stumpfwinklig'],t.e.wi,'die Einteilung nach Winkeln')],
    liste:t=>({frage:'Wie viele Werte von t gibt es?',namen:['keinen','einen','zwei','drei','vier','fünf','sechs'],wort:'Lösung',leer:()=>[exakt('t = ',0,'','t','√(2)')],da:t.e.l.map(([x,s])=>[exakt('t = ',x,'','t',s)])})},
  F02:{q:q(['Finde den Fehler und berechne den richtigen','Hier steckt ein Fehler. Berechne den richtigen']),felder:t=>[zahl('Winkel: ',t.e.w,'°','der Winkel')]},
  F03:{felder:t=>[('n' in t.e)?w('Fläche: F = ',t.e.n,'','die Fläche'):zahl('Fläche: F = ','F' in t.e?t.e.F:t.e.f,'F' in t.e?' m²':'','die Fläche')]},
  F04:{fest:t=>!t.e.l,felder:t=>pu(/der Punkt \$B\$/.test(t.q)?'B':'D',t.e.k),liste:t=>({frage:'Wie viele Punkte kommen infrage?',namen:['keiner','einer','zwei','drei','vier'],wort:'Lösung',leer:()=>pu('D',[0,0,0]),da:t.e.l.map(k=>pu('D',k))})},
  F05:{q:q([' Begründe mit einer Rechnung.'],['ein Rechteck, eine Raute oder ein Quadrat?','ein Rechteck, für welche eine Raute?']),felder:t=>t.e.w?[wahl('Genauester Name: ',['Quadrat','Rechteck','Raute','Parallelogramm'],t.e.w,'die Art des Vierecks')]:[zahl('Rechteck: t = ',0,'','der Wert für das Rechteck'),...(t.e.k?beide(t.e.k,' für die Raute'):[zahl('Raute: t = ',0,'','der Wert für die Raute')]),ja('Kann es ein Quadrat sein? ',t.e.k===0)]},
  G01:{q:VEK([/ Prüfe mit dem Skalarprodukt.*?\n/,'\n'],['Prüfe, ob das Ergebnis stimmt, und begründe.','Die Behauptung ist falsch. Berechne das richtige Ergebnis.']),felder:t=>ve('a × b',t.e.v,'das Kreuzprodukt')},
  G02:{felder:t=>t.e.k?beide(t.e.k,''):[t.e.f?zahl('F = ',t.e.f,'','die Fläche'):Number.isInteger(Math.sqrt(t.e.n))?zahl('F = ',Math.sqrt(t.e.n)/2,'','die Fläche'):exakt('F = ',Math.sqrt(t.e.n)/2,'','die Fläche','√('+t.e.n+')/2')]},
  G03:{q:t=>t.e.v?VEK([/ Vergleiche Länge und Richtung .*?\n/,'\n'])(t):q([' Begründe.',' Berechne dazu das Skalarprodukt.'],[/ Was bedeutet das für die beiden Vektoren\?/])(t),felder:t=>t.e.v?ve('b × a',t.e.v,'das Kreuzprodukt'):'s' in t.e?[zahl('Skalarprodukt: ',t.e.s,'','das Skalarprodukt'),ja('Stimmt die Behauptung? ',false)]:[zahl('t = ',t.e.t,'','t'),wahl('Die Vektoren sind dann ',['linear abhängig','linear unabhängig'],'linear abhängig','die Bedeutung')]}
};
})();
if(typeof module!=='undefined')module.exports=ANTWORTEN;
