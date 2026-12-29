/* Integralrechnung · was im Test eingetippt wird. Aufbau: shared/antworten.js. Die richtigen Werte stehen in t.e. */
var ANTWORTEN=(function(){
'use strict';
const A=typeof MTAW!=='undefined'?MTAW:require('../../shared/antworten.js'),{zahl,punkt,wahl,exakt,funktion,zu}=A,JA=['Ja','Nein'];
/* so schreibt es ein Schüler: Bruch statt langer Dezimalzahl */
const br=v=>{for(let n=1;n<400;n++)if(Math.abs(v*n-Math.round(v*n))<1e-7)return Math.round(v*n)+(n>1?'/'+n:'');throw Error('kein Bruch: '+v)};
const pot=(l,x='x')=>l.filter(([c])=>c).map(([c,e])=>(c<0?'-':'+')+(e&&Math.abs(c)===1?'':br(Math.abs(c)))+(e?(e&&Math.abs(c)!==1?'*':'')+x+(e===1?'':'^('+br(e)+')'):'')).join('').replace(/^\+/,'')||'0';
const pf=l=>x=>l.reduce((s,[c,e])=>s+c*x**e,0), liste=k=>k.map((c,e)=>[c,e]).reverse();
/* TeX der Lösung in Schülerschreibweise */
const tex=s=>s.replace(/\\frac\{([^{}]*)\}\{([^{}]*)\}/g,'($1)/($2)').replace(/\\cdot /g,'*').replace(/\^\{([^{}]*)\}/g,'^($1)').replace(/\\(sin|cos|ln)/g,'$1').replace(/\\(?:left|right)/g,'');
const stamm=t=>{const l=t.e.Fp||t.e.F&&liste(t.e.F);return funktion('F(x) = ',l?pf(l):t.e.fn,l?pot(l):tex(t.e.t),'die Stammfunktion','stamm')};
const pi=(vor,v,name)=>exakt(vor,v*Math.PI,'',name,br(v)+'*π'), flaeche=t=>[zahl('Flächeninhalt: ',t.e.A,' FE','der Flächeninhalt')], integral=t=>[zahl('Integral = ',t.e.I,'','das Integral')];
const kurz=(t,...weg)=>weg.reduce((q,w)=>q.replace(w,''),t.q), mitArt=(name,v,ein)=>[zahl(name+' um ',Math.abs(v),' '+ein+' ','die Änderung'),zu(wahl('',['mehr','weniger'],v>0?'mehr':'weniger','mehr oder weniger'))];
const papier=g=>({papier:g});
const TYP={
  A01:{felder:t=>mitArt('Änderung:',t.e.D,t.e.ein)},
  A02:{felder:t=>[zahl('Am Ende: ',t.e.E,' '+t.e.ein,'der Endbestand')]},
  A04:{max:0,q:t=>kurz(t,' Begründe.')+' Berechne auch die Änderung.',felder:t=>[wahl('Endbestand berechenbar? ',JA,JA[t.e.ja?0:1],'die Antwort'),zahl('Änderung: ',t.e.D,'','die Änderung')]},
  B01:{felder:integral},B04:{felder:integral},B05:{felder:integral},
  B02:{q:t=>kurz(t,' Begründe, welche Höhen du nimmst.'),felder:t=>[zahl('U = ',t.e.U,'','die Untersumme'),zahl('O = ',t.e.O,'','die Obersumme')]},
  C01:{q:t=>kurz(t,' Wenn nicht, gib eine richtige Stammfunktion an.'),felder:t=>[wahl('Ist F eine Stammfunktion von f? ',JA,JA[t.e.ja?0:1],'die Antwort')]},
  C02:{felder:t=>[stamm(t)]},
  C03:{max:1,q:t=>kurz(t,' Begründe, warum es keine weiteren gibt.'),felder:t=>{const l=liste(t.e.F);return [funktion('F(x) = ',pf(l),pot(l)+'+C','alle Stammfunktionen','alle')]}},
  C04:{felder:t=>{const l=t.e.Fp||liste(t.e.F);return [funktion('F(x) = ',pf(l),pot(l),'die gesuchte Stammfunktion')]}},
  C05:{felder:t=>[stamm(t)]},C06:{felder:t=>[stamm(t)]},C07:{felder:t=>[stamm(t)]},
  D01:papier('Begründung'),D04:papier('Zeichnung'),
  D02:{felder:integral},
  D03:{max:1,felder:t=>[funktion('J(x) = ',pf(liste(t.e.J)),pot(liste(t.e.J)),'die Integralfunktion')]},
  D07:{q:t=>kurz(t,' Begründe.'),felder:t=>t.e.h!==undefined?[zahl('Hochpunkt bei x = ',t.e.h,'','der Hochpunkt'),zahl('Tiefpunkt bei x = ',t.e.t,'','der Tiefpunkt'),zahl('Wendepunkt bei x = ',t.e.w,'','der Wendepunkt'),wahl('Stammfunktion von f: ',['F₁','F₂'],t.e.N==='F_1'?'F₁':'F₂','die Stammfunktion')]:
    t.e.nF?[wahl('F ist ',['g','h'],t.e.nF,'die Stammfunktion'),...punkt('H',...t.e.H),...punkt('T',...t.e.T)]:[wahl('Stammfunktion von f: ',['F₁','F₂'],t.e.N==='F_1'?'F₁':'F₂','die Stammfunktion')]},
  E01:{felder:flaeche},E02:{felder:flaeche},E03:{felder:flaeche},F01:{felder:flaeche},F02:{felder:flaeche},F03:{felder:flaeche},F05:{felder:flaeche},
  E08:{q:t=>t.e.t?kurz(t,/ Zeige, dass .*?berechne den Flächeninhalt\./,/, und erkläre.*?(?=\n)/,/ und erkläre, warum es kein Flächeninhalt ist/).replace(' Berechne auch',' Berechne den Flächeninhalt und').replace('das Integral von $0$ bis','das Integral von $0$ bis'):t.q,
    felder:t=>t.e.t?[exakt('Flächeninhalt: ',t.e.A,' FE','der Flächeninhalt',tex(t.e.t)),...integral(t)]:flaeche(t)},
  G01:{q:t=>kurz(t,' Entscheide, ob du aufteilen musst.'),felder:t=>[zahl('Mittelwert: ',t.e.M,'','der Mittelwert')]},G02:{felder:t=>[zahl('Mittelwert: ',t.e.M,'','der Mittelwert')]},
  G03:papier('Begründung'),
  H01:{felder:t=>[funktion('r(x) = ',pf(liste(t.e.r)),pot(liste(t.e.r)),'der Radius'),zahl('Grenzen des Integrals: von ',t.e.a,'','die untere Grenze'),zu(zahl(' bis ',t.e.b,'','die obere Grenze'))]},
  H02:{felder:t=>[pi('V = ',t.e.V,'das Volumen')]},
  H03:{felder:t=>[...(t.e.loch===0?[wahl('Hat der Körper ein Loch? ',JA,'Nein','die Antwort')]:[]),pi('V = ',t.e.V,'das Volumen')]},
  H04:{felder:t=>[pi('V = ',t.e.V,'das Volumen'),...(t.e.l?[zahl('Länge: ',t.e.l,'','die Länge')]:[])]},
  I01:{felder:t=>{const l=t.e.B&&liste(t.e.B);return [funktion('B(t) = ',l?pf(l):t.e.fn,l?pot(l,'t'):tex(t.e.t),'die Bestandsfunktion')]}},
  I02:{felder:t=>mitArt('Änderung:',t.e.D,t.e.ein)},
  I03:{felder:t=>t.e.t.length>1?[zahl('zuerst nach ',t.e.t[0],' '+t.e.ein+'n','der erste Zeitpunkt'),zahl('dann nach ',t.e.t[1],' '+t.e.ein+'n','der zweite Zeitpunkt')]:[zahl('nach ',t.e.t[0],' '+t.e.ein+'n','der Zeitpunkt')]},
  I04:{felder:t=>[zahl('Weg: ',t.e.s,' m','der Weg'),zahl('Entfernung vom Start: ',Math.abs(t.e.D),' m','die Entfernung')]},
  I07:papier('Erklärung in Worten')
};
return TYP;
})();
if(typeof module!=='undefined')module.exports=ANTWORTEN;
