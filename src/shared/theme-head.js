/* Hell/Dunkel vor dem ersten Zeichnen setzen, damit nichts aufblitzt *//* Standard ist Dunkel, Hell nur auf Wunsch (Paul, 14.12.2026; neuer Schlüssel, damit alte Einstellungen nicht gelten) */
var t='dark';try{if(localStorage.getItem('mathe-tonak-thema')==='light')t='light'}catch(e){}document.documentElement.dataset.theme=t;
/* „Heute üben“: das Übungsblatt blitzt sonst kurz auf. heute-aufgabe.js nimmt die Klasse wieder weg */if(/[?&]heute=/.test(location.search))document.documentElement.classList.add('gleich');
