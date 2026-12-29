/* Umzug auf mathe-tonak.de: Die alte Adresse bei GitHub führt samt Blattnummer zur selben Seite der neuen */
if(/\.github\.io$/.test(location.hostname))location.replace('//mathe-tonak.de'+location.pathname.replace(/^\/mathe-tonak(?=\/|$)/,'')+location.search+location.hash);
/* Hell/Dunkel vor dem ersten Zeichnen setzen, damit nichts aufblitzt *//* Standard ist Dunkel, Hell nur auf Wunsch (Paul, 14.12.2026; neuer Schlüssel, damit alte Einstellungen nicht gelten) */
var t='dark';try{if(localStorage.getItem('mathe-tonak-thema')==='light')t='light'}catch(e){}document.documentElement.dataset.theme=t;
/* „Heute üben“ und Probeklassenarbeit: das Übungsblatt blitzt sonst kurz auf. heute-aufgabe.js nimmt die Klasse wieder weg */if(/[?&](heute|probe)=/.test(location.search))document.documentElement.classList.add('gleich');
/* Angemeldet (shared/konto.js): Benutzername am Reiter „Mein Bereich“, auf jeder Seite */
function kontoName(){var a=document.querySelector('.reiter a:last-child'),k=null;if(!a)return;try{k=JSON.parse(localStorage.getItem('mathe-tonak-konto'))}catch(e){}var s=a.querySelector('span')||a.appendChild(document.createElement('span'));s.textContent=k&&k.rt?k.name:''}
addEventListener('DOMContentLoaded',kontoName);addEventListener('pageshow',kontoName);
