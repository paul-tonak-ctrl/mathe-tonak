/* Steht am Ende jeder Themenseite. Braucht $, BASE, NR.
   1. Zuletzt geöffnete Blätter: Gemerkt wird ein Blatt, wenn es über seine Nummer geöffnet, als PDF geladen oder 30 Sekunden angesehen wurde oder wenn jemand darauf Hilfe, Skizze oder Lösung öffnet. Beim Durchklicken der Einstellungen entsteht so kein Eintrag.
   2. Der Stern neben „Neues Blatt“ macht das Blatt zum Favoriten, es steht dann in „Mein Bereich“.
   „Teilen“ daneben gibt den Link zu genau diesem Blatt weiter: am Handy über das Teilen-Menü des Geräts, sonst über die Zwischenablage.
   3. ?film=2 öffnet gleich die dritte Animation (Links von der Seite „Animationen“).
   4. ?heute=… zeigt eine Aufgabe der täglichen Runde (shared/heute.js), ?probe=… eine der Probeklassenarbeit, das Blatt dahinter zählt dann nicht als geöffnet.
   5. Blatt mit den Ziffern 314159: Dreimal π antippen startet das versteckte Spiel (shared/spiel.js).
   6. Fußzeile mit Mein Bereich und Für Eltern, dazu „Fehler melden“ (shared/feedback.js). */
/*@include shared/zuletzt.js*/
/*@include shared/konto.js*/
/*@include shared/heute.js*/
/*@include shared/termin.js*/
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
const teilen=document.createElement('button');teilen.type='button';teilen.className='btn o teilen';teilen.title='Link zu genau diesem Blatt weitergeben';
teilen.innerHTML='<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path class="tp" d="M12 15V3.5M7.5 8L12 3.5 16.5 8M5 12.5V20h14v-7.5"/><path class="th" d="M5 12.5l4.6 4.6L19 7.5"/></svg><i><b>Teilen</b><b aria-hidden="true">Kopiert</b></i>';
let ruhe;
teilen.onclick=async()=>{
  const d=daten();if(!d)return;
  const url=location.origin+location.pathname+'?nr='+encodeURIComponent(d[0]),text=`${d[1]}, Blatt #${d[0]}`;merkBlatt();
  if(navigator.share&&matchMedia('(pointer:coarse)').matches){try{await navigator.share({title:text,text,url});return}catch(e){if(e.name==='AbortError')return}}      // abgebrochen: nichts tun
  try{await navigator.clipboard.writeText(url)}catch(e){wo.textContent='Kopieren geht hier nicht. Der Link: '+url;return}
  wo.innerHTML='<span class="nurvor">Der Link zu diesem Blatt ist kopiert.</span>';teilen.classList.add('ok');clearTimeout(ruhe);ruhe=setTimeout(()=>{teilen.classList.remove('ok');wo.textContent=''},2200)};
$('neu').after(stern);stern.after(teilen);teilen.after(wo);zeigStern();
const pi=document.createElement('p');pi.className='pi';pi.innerHTML='Du hast das Pi-Blatt gefunden. <button type="button" aria-label="Pi">π</button>';$('pgwrap').before(pi);
let pn=0;const zeigPi=()=>{pi.hidden=!!heute||!/-314159$/.test(NR());pn=0;pi.lastChild.style.scale=1};
pi.lastChild.onclick=()=>{pi.lastChild.style.scale=1+.25*++pn;if(pn<3)return;zeigPi();
  MTH.film({title:'Punkt P',anim:async el=>{if(!window.MTSP)await new Promise((ok,nein)=>{const s=document.createElement('script');s.src=BASE+'spiel.js';s.onload=ok;s.onerror=()=>{s.remove();nein()};document.head.append(s)});if(el.isConnected)MTSP.mount(el)}})};
const warte=()=>{clearTimeout(uhr);uhr=setTimeout(()=>document.hidden?warte():merkBlatt(),30000)};
/* Am Handy gleich zum Blatt, sonst sieht man nur die Einstellungen */
const auf=()=>{if(!/geöffnet/.test($('mOpen').textContent))return;merkBlatt();if(MTC.schmal())document.querySelector('main .bar').scrollIntoView()};
auf();$('fOpen').addEventListener('submit',auf);
/* „Üben“ noch einmal angetippt: zurück zu den Einstellungen ganz oben */
$('sWeg').addEventListener('click',e=>{const b=e.target.closest('[aria-pressed=true]');if(b)scrollTo(0,0)},true);
['dlA','dlL'].forEach(i=>$(i).addEventListener('click',merkBlatt));
$('pgwrap').addEventListener('click',e=>{if(e.target.closest('button,[data-l]'))merkBlatt()});
new MutationObserver(()=>{warte();wo.textContent='';zeigStern();zeigPi()}).observe($('nr'),{childList:true,characterData:true,subtree:true});warte();zeigPi();
addEventListener('pageshow',zeigStern);
MTKO.start(()=>{if(heute)return;MTM.neu();zeigStern()});
const f=new URLSearchParams(location.search).get('film'),b=f!==null&&document.querySelectorAll('#ani button:not(.alle)')[+f];
if(b){history.replaceState(null,'',location.pathname);b.click()}
const fuss=document.createElement('footer');fuss.className='fuss';
fuss.innerHTML=`<a href="${BASE||'./'}">Alle Themen</a><a href="${BASE}klassenarbeit/">Klassenarbeit</a><a href="${BASE}mein-bereich/">Mein Bereich</a><a href="${BASE}anleitung/#thema">Anleitung</a><a href="${BASE}eltern/">Für Eltern</a><a href="${BASE}impressum/">Impressum und Datenschutz</a>`;
document.body.append(fuss);
/*@include shared/feedback.js*/
}
