/* Lineare Gleichungssysteme · Bereiche der Seite: p Übungsblatt, u Meine Übersicht. data-m an einem Element nennt die Bereiche, in denen es zu sehen ist.
   Läuft in der Seite und nutzt deren st, system, skizzeL, helpGraph, solHTML, controls und build */
let weg='p';
const ueBereiche=()=>[1,2,3,4,5],ueTest=null;
const aufgabentext=t=>t.q,aufgabeHTML=t=>system(t.q),skizzeZu=skizzeL,bind=bindGraph;
/* Ein leeres Koordinatensystem hilft am Bildschirm nicht: Gezeichnet wird auf Papier */
const helpFig=(t,fertig)=>{const s=skizzeL(t,fertig);return s?MTH.figHTML(s.svg):t.graph&&(fertig||t.graph.read)?helpGraph(t,fertig):''};
/*@include shared/uebersicht.js*/
function wegCtl(){seg('sWeg',['Üben','Meine Übersicht'],()=>+(weg==='u'),i=>i?ueStart():geh('p'))}
function geh(w){
  if(w===weg)return;
  if(weg==='p')MTH.close();
  weg=w;document.querySelectorAll('[data-m]').forEach(e=>e.hidden=!e.dataset.m.includes(w));
  controls();if(w==='p')build();else uebersicht();
  if(scrollY>200)scrollTo(0,0);
}
function wegStart(suche){wegCtl();if(new URLSearchParams(suche).get('weg')==='uebersicht')ueStart()}
