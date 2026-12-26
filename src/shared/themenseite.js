/* Steht am Ende jeder Themenseite. Braucht $, BASE, NR.
   1. Zuletzt geöffnete Blätter: Gemerkt wird ein Blatt, wenn es über seine Nummer geöffnet, als PDF geladen oder 30 Sekunden angesehen wurde. Beim Durchklicken der Einstellungen entsteht so kein Eintrag.
   2. Der Stern neben „Neues Blatt“ macht das Blatt zum Favoriten, es steht dann in „Mein Bereich“.
   3. ?film=2 öffnet gleich die dritte Animation (Links von der Seite „Animationen“).
   4. Fußzeile mit Mein Bereich und Für Eltern. */
/*@include shared/zuletzt.js*/
{
let uhr;
const daten=()=>{const h=$('pages').querySelector('h1'),s=/Schwierigkeit: (\S+)/.exec($('pages').textContent);let t=h&&h.textContent.trim();if(t==='Mein Übungsblatt'&&st.wahl)t+=': '+st.wahl.map(id=>MT.byId[id].name).join(', ');return h&&[NR(),t,s?s[1].replace(/Hilfsmittel.*/,''):'']};
const merkBlatt=()=>{const d=daten();if(d)MTL.merke(...d)};
const stern=document.createElement('button');stern.type='button';stern.className='btn o stern';
stern.innerHTML='<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="M12 3l2.8 5.8 6.4.9-4.6 4.4 1.1 6.3L12 17.4l-5.7 3 1.1-6.3L2.8 9.7l6.4-.9z"/></svg>Favorit';
const zeigStern=()=>{const an=MTL.istFavorit(NR());stern.setAttribute('aria-pressed',an);stern.title=an?'Aus den Favoriten entfernen':'Dieses Blatt steht dann in „Mein Bereich“ unter Favoriten'};
stern.onclick=()=>{const d=daten();if(d)MTL.favorit(...d,!MTL.istFavorit(d[0]));zeigStern()};
$('neu').after(stern);zeigStern();
const warte=()=>{clearTimeout(uhr);uhr=setTimeout(()=>document.hidden?warte():merkBlatt(),30000)};
/* Am Handy gleich zum Blatt, sonst sieht man nur die Einstellungen */
const auf=()=>{if(!/geöffnet/.test($('mOpen').textContent))return;merkBlatt();if(MTC.schmal())document.querySelector('main .bar').scrollIntoView()};
auf();$('fOpen').addEventListener('submit',auf);
/* „Üben“ noch einmal angetippt: zurück zu den Einstellungen ganz oben */
$('sWeg').addEventListener('click',e=>{const b=e.target.closest('[aria-pressed=true]');if(b)scrollTo(0,0)},true);
['dlA','dlL'].forEach(i=>$(i).addEventListener('click',merkBlatt));
new MutationObserver(()=>{warte();zeigStern()}).observe($('nr'),{childList:true,characterData:true,subtree:true});warte();
addEventListener('pageshow',zeigStern);
const f=new URLSearchParams(location.search).get('film'),b=f!==null&&document.querySelectorAll('#ani button:not(.alle)')[+f];
if(b){history.replaceState(null,'',location.pathname);b.click()}
const fuss=document.createElement('footer');fuss.className='fuss';
fuss.innerHTML=`<a href="${BASE||'./'}">Alle Themen</a><a href="${BASE}klassenarbeit/">Klassenarbeit</a><a href="${BASE}mein-bereich/">Mein Bereich</a><a href="${BASE}eltern/">Für Eltern</a>`;
document.body.append(fuss);
}
