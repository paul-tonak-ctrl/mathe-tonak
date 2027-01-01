/* mathe-tonak · „Fehler melden“: in der Fußzeile jeder Seite, über dem Blatt und in der Hilfe zu einer Aufgabe. Braucht MTC, auf Themenseiten NR.
   Geschickt wird nur beim Klick auf „Absenden“, an meldung.php auf demselben Server. Was mitgeht, steht im Fenster und in senden().
   Aussehen in shared/ui.css. Steht auf jeder Seite nach der Fußzeile. */
{
const {$,esc}=MTC,WEG='%BASE%meldung.php',ARTEN={falsch:'Etwas ist falsch',unklar:'Das verstehe ich nicht',idee:'Ich habe eine Idee'};
/* Text mit Formeln: statt der doppelten Ausgabe von KaTeX die TeX-Schreibweise */
const lesbar=e=>{const k=e.cloneNode(true);k.querySelectorAll('.katex').forEach(x=>x.replaceWith('$'+(x.querySelector('annotation')||x).textContent+'$'));return k.textContent.replace(/\s+/g,' ').trim()};
const sichtbar=e=>!!(e&&e.getClientRects().length);
/* Wo ist jemand gerade? Auf dem Blatt Nummer und Aufgabe, am Bildschirm der Text der einen Aufgabe, die zu sehen ist */
function wo(){
  const blatt=sichtbar($('pgwrap')),an=$('sWeg')&&$('sWeg').querySelector('[aria-pressed=true]');
  const offen=blatt?[]:[...document.querySelectorAll('.ei-t')].filter(sichtbar),t=offen.length===1?[offen[0],offen[0].parentNode.querySelector('.ei-f')].filter(Boolean).map(lesbar).join(' '):'';
  return {blatt,nr:blatt?NR():'',aufgaben:blatt?[...new Set([...$('pages').querySelectorAll('[data-l]')].map(e=>e.dataset.l))]:[],
    inhalt:[an&&!blatt?an.textContent.trim():'',t].filter(Boolean).join(': ').slice(0,1500)};
}
let dlg;
function oeffne(aufgabe){
  const w=wo();
  if(!dlg){dlg=document.createElement('dialog');dlg.className='fm';dlg.setAttribute('aria-labelledby','fmT');document.body.append(dlg);
    dlg.onkeydown=e=>e.stopPropagation()}                                  // Esc schließt nur dieses Fenster, nicht auch die Hilfe
  dlg.innerHTML=`<form novalidate><h2 id="fmT">Fehler melden</h2>
    <fieldset><legend>Worum geht es?</legend>${Object.entries(ARTEN).map(([k,n],i)=>`<label><input type="radio" name="art" value="${k}"${i?'':' checked'}> ${n}</label>`).join('')}</fieldset>
    ${w.blatt?`<label class="fz">Aufgabe<select name="aufgabe"><option value="">Ganzes Blatt</option>${w.aufgaben.map(l=>`<option${l===aufgabe?' selected':''}>${esc(l)}</option>`).join('')}</select></label>`:''}
    <label class="fz"><span id="fmL"></span><textarea name="text" rows="4" maxlength="1000"></textarea></label>
    <p class="kl">Bitte schreibe keine Namen hinein. Du bekommst keine Antwort. ${w.nr?`Mitgeschickt wird die Blattnummer #${esc(w.nr)}.`:w.inhalt?'Mitgeschickt wird, welche Seite und welche Aufgabe du gerade siehst.':'Mitgeschickt wird, auf welcher Seite du bist.'} <a href="%BASE%impressum/#meldung">Datenschutz</a></p>
    <div class="row"><button class="btn" type="submit">Absenden</button><button class="btn o" type="button">Abbrechen</button></div><p class="msg" role="alert"></p></form>`;
  const f=dlg.querySelector('form'),[los,zu]=f.querySelectorAll('.row button'),msg=f.querySelector('.msg');
  /* Ohne Blatt oder bei einer Idee sagt erst der Text, worum es geht */
  const pflicht=()=>{f.text.required=!w.nr||f.art.value==='idee';dlg.querySelector('#fmL').textContent=f.art.value==='idee'?'Was ist deine Idee?':'Was ist dir aufgefallen?'+(f.text.required?'':' (freiwillig)')};
  f.onchange=pflicht;pflicht();zu.onclick=()=>dlg.close();
  f.onsubmit=async e=>{
    e.preventDefault();const text=f.text.value.trim();
    if(f.text.required&&!text){msg.textContent='Beschreibe bitte kurz, worum es geht.';f.text.focus();return}
    los.disabled=true;msg.textContent='Wird gesendet …';
    let ok=false;
    try{const r=await fetch(WEG,{method:'POST',headers:{'Content-Type':'application/json'},signal:AbortSignal.timeout(15000),
      body:JSON.stringify({art:f.art.value,text,seite:location.pathname.slice(0,200),nr:w.nr,aufgabe:w.blatt?f.aufgabe.value:'',inhalt:w.inhalt})});ok=r.ok&&(await r.json()).ok===true}catch(e){}
    if(!ok){los.disabled=false;msg.textContent='Das hat gerade nicht geklappt. Dein Text steht noch da, versuche es später noch einmal.';return}
    dlg.innerHTML='<h2 id="fmT" tabindex="-1">Danke für deine Meldung</h2><p>Sie ist angekommen und wird geprüft.</p><div class="row"><button class="btn" type="button">Schließen</button></div>';
    dlg.querySelector('button').onclick=()=>dlg.close();dlg.querySelector('h2').focus();
  };
  dlg.showModal();
}
/* Nur auf der Website und in der Vorschau, nicht in Pauls privater Fassung von „Klassenarbeit“: Dort gibt es keinen Empfang */
if(/(^|\.)(mathe-tonak\.de|localhost)$/.test(location.hostname)){
  const knopf=(ziel,text,aufgabe)=>{if(!ziel)return;const b=document.createElement('button');b.type='button';b.className='fb';b.textContent=text;b.onclick=()=>oeffne(aufgabe&&aufgabe());ziel.append(b)};
  knopf(document.querySelector('footer.fuss'),'Fehler melden');
  const h=document.querySelector('.hint');if(h)h.append(' Stimmt etwas nicht? ');knopf(h,'Fehler melden');
  knopf($('hilfe'),'Fehler in dieser Aufgabe melden',()=>{const e=$('pages').querySelector('[data-l].on');return e&&e.dataset.l});
}
}
