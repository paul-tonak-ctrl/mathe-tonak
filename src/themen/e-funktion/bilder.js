/* e-Funktion · Bilder zur Lösung (t.graph, gezeichnet von shared/graph.js) und allgemeine Skizzen je Aufgabentyp (ALLG, ohne Zahlen der Aufgabe) */
var MTB=(()=>{
const {GRUEN,ROT,svg,blatt}=typeof MTGR!=='undefined'?MTGR:require('../../shared/graph.js');
const A={x:{min:-4,max:4},y:{min:-2,max:5},skala:false,klar:true},Z={x:{min:0,max:9,name:'t'},y:{min:0,max:6,name:'B'},skala:false,klar:true};
const T=(x,y,t,col,anchor='middle')=>({x,y,t,anchor,col}),e=Math.exp,WACHS=t=>5-4*e(-t/2.5),STOSS=t=>2.6*t*e(-t/2);
const ALLG={
  A01:[()=>({...A,graphs:[{f:e,to:1.6},{f:x=>x+1,from:-3,to:3,dash:1}],points:[{x:0,y:1}],texts:[{...T(1.05,4.2,'f'),it:true}]}),'Der Graph von $e^x$ und seine Tangente auf der y-Achse. Die Tangente steigt dort genau so stark, wie der y-Wert groß ist.'],
  D01:[()=>({...A,graphs:[{f:x=>(x+1)*e(x/1.4)*.9}],points:[{x:-1,y:0,col:ROT}],texts:[T(-1.3,.6,'x = ?',ROT)]}),'Links kommt der Graph der x-Achse sehr nahe. Eine Nullstelle liegt aber nur dort, wo er sie wirklich trifft.'],
  D02:[()=>({...A,graphs:[{f:x=>1.5+e(x)*.5}],lines:[{x1:-4,y1:1.5,x2:4,y2:1.5,dash:true,col:ROT}],texts:[T(-2.4,.8,'Asymptote',ROT)]}),'Auf einer Seite wird der Graph immer flacher und kommt der Asymptote beliebig nahe. Auf der anderen Seite wird er immer steiler.'],
  D03:[()=>({...A,graphs:[{f:x=>3.6*x*e(-x/1.5)+.0}],points:[{x:1.5,y:5.4*e(-1),col:GRUEN}],lines:[{x1:.3,y1:5.4*e(-1),x2:2.7,y2:5.4*e(-1),dash:true,col:GRUEN}],texts:[T(1.5,2.6,'Steigung null',GRUEN)]}),'Im Extrempunkt ist die Tangente waagerecht. Davor steigt der Graph und danach fällt er oder umgekehrt.'],
  D05:[()=>({...A,x:{min:-1,max:7},graphs:[{f:x=>3.6*x*e(-x/1.5)}],points:[{x:3,y:10.8*e(-2),col:ROT}],texts:[{...T(3.4,1.9,'W',ROT),it:true}]}),'Im Wendepunkt $W$ wechselt die Krümmung. Hier fällt der Graph davor immer steiler und danach immer flacher.'],
  E01:[()=>({...Z,graphs:[{f:t=>.8*e(t/4.6),from:0,to:9},{f:t=>.8*e(5/4.6)*(1+(t-5)/4.6),from:2,to:8,dash:1}],points:[{x:5,y:.8*e(5/4.6),col:ROT}],texts:[T(5.3,1.2,'Änderungsrate',ROT)]}),'Der y-Wert im Punkt ist der Bestand. Die Steigung der Tangente ist die Änderungsrate.'],
  E05:[()=>({...Z,y:{min:0,max:3,name:'B'},graphs:[{f:STOSS,from:0,to:9}],points:[{x:2,y:STOSS(2),col:GRUEN},{x:4,y:STOSS(4),col:ROT}],texts:[T(2.2,2.35,'größter Wert',GRUEN),T(4.4,1.6,'stärkster Rückgang',ROT,'start')]}),'Am größten Wert ist die Steigung null. Der stärkste Rückgang kommt erst später, im Wendepunkt.'],
  F01:[()=>({...Z,graphs:[{f:WACHS,from:0,to:9}],lines:[{x1:0,y1:5,x2:9,y2:5,dash:true,col:ROT}],points:[{x:0,y:1,col:GRUEN}],texts:[T(4.5,5.4,'Grenze',ROT),T(.4,.6,'Start',GRUEN,'start')]}),'Der Wert startet auf der B-Achse und nähert sich der Grenze immer langsamer. Er kann sich der Grenze auch von oben nähern.'],
  F03:[()=>({...Z,graphs:[{f:WACHS,from:0,to:9}],lines:[{x1:0,y1:5,x2:9,y2:5,dash:true,col:ROT},...[1.5,4].map(t=>({x1:t,y1:WACHS(t),x2:t,y2:5,w:6,col:GRUEN}))],points:[1.5,4].map(t=>({x:t,y:WACHS(t)})),texts:[T(6.6,5.4,'Grenze',ROT),T(4.3,2.6,'Abstände zur Grenze',GRUEN,'start')]}),'Die Abstände zur Grenze werden kleiner. Sie nehmen exponentiell ab.'],
  F04:[()=>({...Z,graphs:[{f:WACHS,from:0,to:9}],lines:[{x1:0,y1:5,x2:9,y2:5,dash:true,col:ROT},{x1:0,y1:WACHS(3),x2:3,y2:WACHS(3),dash:true,col:GRUEN},{x1:3,y1:0,x2:3,y2:WACHS(3),dash:true,col:GRUEN}],points:[{x:3,y:WACHS(3)}],texts:[T(6.6,5.4,'Grenze',ROT),T(3.9,.5,'t = ?',GRUEN)]}),'Der Wert auf der B-Achse ist gegeben. Gesucht ist der Zeitpunkt darunter auf der t-Achse.']
};
return {svg,aufgabe:t=>[blatt({...t.graph,breite:14}).svg],text:g=>g.text,hat:typ=>!!ALLG[typ],skizze:typ=>{return MTK.draw(ALLG[typ][0]()).svg},skizzeText:typ=>'Diese Skizze gehört nicht zu den Zahlen der Aufgabe. '+ALLG[typ][1]};
})();
if(typeof module!=='undefined')module.exports=MTB;
