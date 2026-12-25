/* Steht am Ende jeder Themenseite. Braucht $, BASE, NR.
   1. Zuletzt geöffnete Blätter: Gemerkt wird ein Blatt, wenn es über seine Nummer geöffnet, als PDF geladen oder 30 Sekunden angesehen wurde. Beim Durchklicken der Einstellungen entsteht so kein Eintrag.
   2. ?film=2 öffnet gleich die dritte Animation (Links von der Seite „Animationen“).
   3. Fußzeile mit Mein Bereich und Für Eltern. */
/*@include shared/zuletzt.js*/
{
let uhr;
const merkBlatt=()=>{const h=$('pages').querySelector('h1'),s=/Schwierigkeit: (\S+)/.exec($('pages').textContent);if(h)MTL.merke(NR(),h.textContent.trim(),s?s[1].replace(/Hilfsmittel.*/,''):'')};
const warte=()=>{clearTimeout(uhr);uhr=setTimeout(()=>document.hidden?warte():merkBlatt(),30000)};
if(/geöffnet/.test($('mOpen').textContent))merkBlatt();
$('fOpen').addEventListener('submit',()=>{if(/geöffnet/.test($('mOpen').textContent))merkBlatt()});
['dlA','dlL'].forEach(i=>$(i).addEventListener('click',merkBlatt));
new MutationObserver(warte).observe($('nr'),{childList:true,characterData:true,subtree:true});warte();
const f=new URLSearchParams(location.search).get('film'),b=f!==null&&document.querySelectorAll('#ani button:not(.alle)')[+f];
if(b){history.replaceState(null,'',location.pathname);b.click()}
const fuss=document.createElement('footer');fuss.className='fuss';
fuss.innerHTML=`<a href="${BASE||'./'}">Alle Themen</a><a href="${BASE}klassenarbeit/">Klassenarbeit</a><a href="${BASE}mein-bereich/">Mein Bereich</a><a href="${BASE}eltern/">Für Eltern</a>`;
document.body.append(fuss);
}
