/* Steht am Ende jeder Themenseite. Braucht $, BASE, NR.
   1. Zuletzt geöffnete Blätter: Gemerkt wird ein Blatt, wenn es über seine Nummer geöffnet, als PDF geladen oder 30 Sekunden angesehen wurde oder wenn jemand darauf Hilfe, Skizze oder Lösung öffnet. Beim Durchklicken der Einstellungen entsteht so kein Eintrag.
   2. Der Stern neben „Neues Blatt“ macht das Blatt zum Favoriten, es steht dann in „Mein Bereich“.
   3. ?film=2 öffnet gleich die dritte Animation (Links von der Seite „Animationen“).
   4. ?heute=… zeigt eine Aufgabe der täglichen Runde (shared/heute.js), das Blatt dahinter zählt dann nicht als geöffnet.
   5. Fußzeile mit Mein Bereich und Für Eltern. */
/*@include shared/zuletzt.js*/
/*@include shared/konto.js*/
/*@include shared/heute.js*/
{
/*@include shared/heute-aufgabe.js*/
let uhr;
const daten=()=>{const h=$('pages').querySelector('h1'),s=/Schwierigkeit: (\S+)/.exec($('pages').textContent);let t=h&&h.textContent.trim();if(t==='Mein Übungsblatt'&&st.wahl)t+=': '+st.wahl.map(id=>MT.byId[id].name).join(', ');return h&&[NR(),t,s?s[1].replace(/Hilfsmittel.*/,''):'']};
const merkBlatt=()=>{const d=!heute&&daten();if(d)MTL.merke(...d)};
const stern=document.createElement('button');stern.type='button';stern.className='btn o stern';
stern.innerHTML='<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="M12 3l2.8 5.8 6.4.9-4.6 4.4 1.1 6.3L12 17.4l-5.7 3 1.1-6.3L2.8 9.7l6.4-.9z"/></svg>Favorit';
const zeigStern=()=>{const an=MTL.istFavorit(NR());stern.setAttribute('aria-pressed',an);stern.title=an?'Aus den Favoriten entfernen':'Dieses Blatt steht dann in „Mein Bereich“ unter Favoriten'};
stern.onclick=()=>{const d=daten();if(d)MTL.favorit(...d,!MTL.istFavorit(d[0]));zeigStern();wo.innerHTML=MTL.istFavorit(NR())?`Gemerkt in <a href="${BASE}mein-bereich/">„Mein Bereich“</a>`:''};
const wo=document.createElement('span');wo.className='msg fav';wo.setAttribute('role','status');
$('neu').after(stern);stern.after(wo);zeigStern();
const warte=()=>{clearTimeout(uhr);uhr=setTimeout(()=>document.hidden?warte():merkBlatt(),30000)};
/* Am Handy gleich zum Blatt, sonst sieht man nur die Einstellungen */
const auf=()=>{if(!/geöffnet/.test($('mOpen').textContent))return;merkBlatt();if(MTC.schmal())document.querySelector('main .bar').scrollIntoView()};
auf();$('fOpen').addEventListener('submit',auf);
/* „Üben“ noch einmal angetippt: zurück zu den Einstellungen ganz oben */
$('sWeg').addEventListener('click',e=>{const b=e.target.closest('[aria-pressed=true]');if(b)scrollTo(0,0)},true);
['dlA','dlL'].forEach(i=>$(i).addEventListener('click',merkBlatt));
$('pgwrap').addEventListener('click',e=>{if(e.target.closest('button,[data-l]'))merkBlatt()});
new MutationObserver(()=>{warte();wo.textContent='';zeigStern()}).observe($('nr'),{childList:true,characterData:true,subtree:true});warte();
/* Reiter „Mein Bereich“: angemeldet mit Benutzername, bei „Heute üben“ der aktive */
const zeigMb=()=>{const k=MTKO.konto();$('rMb').lastChild.textContent=k&&k.an?' · '+k.name:''};zeigMb();
if(heute){document.querySelector('.reiter [aria-current]').removeAttribute('aria-current');$('rMb').setAttribute('aria-current','true')}
addEventListener('pageshow',()=>{zeigStern();zeigMb()});
MTKO.start(()=>{if(heute)return;MTM.neu();zeigStern()});
const f=new URLSearchParams(location.search).get('film'),b=f!==null&&document.querySelectorAll('#ani button:not(.alle)')[+f];
if(b){history.replaceState(null,'',location.pathname);b.click()}
const fuss=document.createElement('footer');fuss.className='fuss';
fuss.innerHTML=`<a href="${BASE||'./'}">Alle Themen</a><a href="${BASE}klassenarbeit/">Klassenarbeit</a><a href="${BASE}mein-bereich/">Mein Bereich</a><a href="${BASE}anleitung/#thema">Anleitung</a><a href="${BASE}eltern/">Für Eltern</a><a href="${BASE}impressum/">Impressum und Datenschutz</a>`;
document.body.append(fuss);
}
