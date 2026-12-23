/* Unterstrichene Grundfertigkeiten je Aufgabentyp (Probe, Paul 22.12.2026): wort = was in Aufgabe, Kasten und Hilfe anklickbar ist, karte = Fenster je Stufe (shared/grundwissen.js) */
const GRUNDWISSEN={
  D38:{wort:/Löse zuerst die Klammern? auf|Multipliziere zuerst aus|ausmultiplizierst/,karte:d=>['klammer','klammern','klammern2'][d]},
  D39:{wort:/Potenzgesetzen?|Potenz mit negativem Exponenten/,karte:d=>d===2?'teilen':'bruch'},
  D56:{wort:/Potenzgesetzen?/,karte:()=>'wurzel'}
};
if(typeof module!=='undefined')module.exports=GRUNDWISSEN;
