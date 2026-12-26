/* Prüfbereich: Liste, Bewertung und Speichern.
   Ein Eintrag je Aufgabentyp und Stufe, Sammlung „bewertungen“, Schlüssel <slug>_<typ>_<stufe 0–2>:
   Was für alle Stufen gilt, steht unter <slug>_<typ>_alle (nur die Notiz, das Urteil bekommt jede Stufe einzeln).
   { thema, typ, name, stufe, urteil: 'gut' | 'ueber' | '', notiz, geltung, erledigt, spur, beispiel: { zufall, tr }, am }
   geltung sagt, wofür die Notiz gilt: 'aufgabe' (oder leer), 'thema' = ähnliche Aufgaben im Thema, 'alle' = alle Themen.
   Unter <slug>_<typ>_alle steht auch zuerst: true | false, wenn Paul die Auswahl „Zuerst prüfen“ geändert hat.
   „Passt“ an einer geänderten Aufgabe schiebt die alte Notiz nach „erledigt“. In „notiz“ steht also nur, was noch zu tun ist.
   Als Claude-Seite liegt das in der Datenbank der Seite. Lokal (node serve.js) nur im Browser, zum Ausprobieren. */
const STUFEN=['Basis','Standard','Experte'],WORT={gut:'passt',ueber:'ändern'};
let daten={},db=null,bereit=false;
let lage={thema:THEMEN_PRUEFEN[0],typ:THEMEN_PRUEFEN[0].typen[0],d:0,tr:false,alle:false,zufall:zufall()},gezeigt='';
function zufall(){return Math.floor(Math.random()*1e6)}
const stufen=y=>y.stufen||[0,1,2];             // Substitution gibt es zum Beispiel nur in Experte
const key=(t,y,d)=>`${t.slug}_${y.id}_${d}`;
const hier=()=>key(lage.thema,lage.typ,lage.alle?'alle':lage.d);          // Eintrag, zu dem die Notiz gehört
const notizZu=(t,y)=>[0,1,2,'alle'].some(d=>daten[key(t,y,d)]?.notiz?.trim());

/* Fingerabdruck: ändert sich, sobald Aufgaben, Lösungen, Kasten oder Tipp dieser Stufe anders sind */
const spuren={};
function spur(t,y,d){
  const k=key(t,y,d);if(spuren[k])return spuren[k];
  let a=0xdeadbeef,b=0x41c6ce57;
  for(const c of t.spur(y.id,d)){const n=c.charCodeAt(0);a=Math.imul(a^n,2654435761);b=Math.imul(b^n,1597334677)}
  return spuren[k]=(a>>>0).toString(16)+(b>>>0).toString(16);
}
const geaendert=(t,y,d)=>{const e=daten[key(t,y,d)];return !!(e?.urteil&&e.spur!==spur(t,y,d))};
const stand=(t,y,d)=>daten[key(t,y,d)]?.urteil||'offen';
/* Zwei Bereiche (Paul, 22.12.2026): „neu“ = noch nie angesehen, „alt“ = schon bewertet, auch wenn bisher nur eine Notiz da ist.
   Zuerst kommen nur die neuen. Geänderte Aufgaben sieht Paul erst danach unter „Schon bewertet“ wieder. */
/* fach: 'hin' = Entscheiden (vorpruefung.js), 'zuerst' = Zuerst prüfen, 'neu' = Noch offen, 'alt' = Schon bewertet.
   Seit dem 26.12.2026 prüft Claude selbst. Die Seite legt Paul von sich aus nur „Entscheiden“ vor, alles andere öffnet Paul nur bei Interesse. */
let fach='hin';
/* „Zuerst prüfen“ (Paul, 23.12.2026): je Thema fünf verschiedene Typen. Ihr Feedback wird danach auf die übrigen übertragen. */
const zuerst=(t,y)=>daten[key(t,y,'alle')]?.zuerst??t.zuerst.includes(y.id);
const GELTUNG=[['aufgabe','Nur diese Aufgabe'],['thema','Ähnliche im Thema'],['alle','Alle Themen']],gewaehlt={};
const geltung=()=>gewaehlt[hier()]||daten[hier()]?.geltung||'aufgabe';
const gesehen=(t,y,d)=>stand(t,y,d)!=='offen'||[d,'alle'].some(i=>!!daten[key(t,y,i)]?.notiz?.trim());
const nochmal=(t,y,d)=>gesehen(t,y,d)&&(stand(t,y,d)==='offen'||geaendert(t,y,d));
const unfertig=(t,y,d)=>!gesehen(t,y,d)||nochmal(t,y,d);
const geradeBewertet=new Set();   // bleiben über „Zurück“ erreichbar, solange die Seite offen ist
const frisch=new Set();   // Notizen, die seit dem Öffnen der Aufgabe geschrieben wurden

/* Speichern: immer nur ein Schreibvorgang je Eintrag, der letzte Stand gewinnt */
const laeuft={},wartet={};
const ENTWURF='pruefen-ungesichert';
const entwuerfe=()=>{try{return JSON.parse(localStorage.getItem(ENTWURF))||{}}catch(e){return {}}};
function entwurf(k,e){const a=entwuerfe();if(e)a[k]=e;else delete a[k];try{localStorage.setItem(ENTWURF,JSON.stringify(a))}catch(x){}}
function setze(t,y,d,neu){
  const k=key(t,y,d);
  daten[k]={thema:t.slug,typ:y.id,name:y.name,stufe:STUFEN[d]||'Alle Stufen',urteil:'',notiz:'',...daten[k],...neu,am:new Date().toISOString()};
  entwurf(k,daten[k]);sichere(k);
}
async function sichere(k){
  if(!bereit)return;
  if(laeuft[k]){wartet[k]=1;return}
  laeuft[k]=1;
  try{
    do{wartet[k]=0;const e=daten[k];if(db)await db.doc('bewertungen/'+k).set(e);else lokal()}while(wartet[k]);
    entwurf(k);
    if(!Object.keys(entwuerfe()).length)$('warn').hidden=true;
  }catch(e){entwurf(k,daten[k]);warnen('Noch nicht gespeichert. Deine Eingabe bleibt auf diesem Gerät und wird beim nächsten Öffnen nachgeholt.')}
  laeuft[k]=0;
}
const LOKAL='pruefen-lokal';
function lokal(){localStorage.setItem(LOKAL,JSON.stringify(daten))}
function warnen(s){$('warn').textContent=s;$('warn').hidden=false}

/* Liste */
const F=['fThema','fBereich','fStand','fKern'];
/* Stufen dieses Typs, die zum Bereich („neu“ oder „alt“) und zu den Filtern gehören */
function treffer(t,y){
  const s=fach==='alt'?$('fStand').value:'',k=$('fKern').value,b=$('fBereich').value;
  if(b&&y.bereich!==b||k&&!!+k!==!!y.kern||s==='notiz'&&!notizZu(t,y)||fach==='zuerst'&&!zuerst(t,y))return [];
  if(fach==='hin')return stufen(y).filter(d=>hinsehen(t,y,d));
  return stufen(y).filter(d=>(fach==='zuerst'||gesehen(t,y,d)===(fach==='alt'))&&(!s||s==='notiz'||(s==='neu'?nochmal(t,y,d):stand(t,y,d)===s)));
}
/* Unter „Zuerst prüfen“ kommen die geänderten Stufen, sobald dort alles einmal angesehen ist */
const offene=t=>{
  const l=t.typen.flatMap(y=>treffer(t,y).map(d=>({typ:y,d}))),neu=l.filter(x=>!gesehen(t,x.typ,x.d));
  return fach==='neu'||fach==='zuerst'&&neu.length?neu:fach==='hin'?l.filter(x=>unfertig(t,x.typ,x.d)):l.filter(x=>nochmal(t,x.typ,x.d));
};
function liste(){
  const t=lage.thema,alle=t.typen.flatMap(y=>stufen(y).map(d=>[y,d])),n=alle.filter(([y,d])=>gesehen(t,y,d)).length,wieder=alle.filter(([y,d])=>nochmal(t,y,d)).length;
  if(bereit)$('stand').textContent=`${n} von ${alle.length} Stufen einmal bewertet`;
  $('balken').style.width=100*n/alle.length+'%';
  const vorn=alle.filter(([y,d])=>zuerst(t,y)&&!gesehen(t,y,d)).length;
  const hin=alle.filter(([y,d])=>hinsehen(t,y,d)&&unfertig(t,y,d)).length;
  $('fach').innerHTML=[['hin','Entscheiden',hin],['zuerst','Zuerst prüfen',vorn],['neu','Noch offen',alle.length-n],['alt','Schon bewertet',n]].map(([f,s,z])=>`<button type="button" data-f="${f}" aria-pressed="${f===fach}">${s}${bereit?` (${z})`:''}</button>`).join('');
  $('lStand').hidden=fach!=='alt';
  $('los').disabled=!bereit||fach==='hin'&&!hin;$('los').textContent=fach==='hin'?`Entscheiden${bereit?` (${hin})`:''}`:fach==='neu'||fach==='zuerst'&&vorn?'Nächste neue Aufgabe':`Geänderte noch einmal ansehen${bereit?` (${fach==='alt'?wieder:offene(t).length})`:''}`;
  let h='',b='';
  for(const y of t.typen){
    const ds=treffer(t,y);if(!ds.length)continue;
    if(y.bereich!==b)h+=`<h3>${esc(b=y.bereich)}</h3>`;
    h+=`<button type="button" class="z" data-id="${esc(y.id)}" aria-current="${y===lage.typ}"><span>${esc(y.name)}<small>${esc(y.id)}${art(y)}${notizZu(t,y)?' · mit Notiz':''}${stufen(y).some(d=>hinsehen(t,y,d))?' · <b>entscheiden</b>':''}</small></span><span class="st">${ds.map(d=>{
      const s=stand(t,y,d),neu=nochmal(t,y,d),w=`${STUFEN[d]}: ${WORT[s]||(neu?'nur Notiz':s)}${geaendert(t,y,d)?', seitdem geändert':''}`;
      return `<i class="${s}${neu?' neu':''}" role="img" aria-label="${w}" title="${w}">${s==='gut'?'✓':s==='ueber'?'!':STUFEN[d][0]}</i>`}).join('')}</span></button>`;
  }
  $('liste').innerHTML=h||`<p class="unter">${fach==='hin'?'In diesem Thema gibt es nichts zu entscheiden. Claude hat die Aufgaben geprüft. Ansehen kannst du sie trotzdem jederzeit unter „Noch offen“ und „Schon bewertet“.':fach==='neu'&&n===alle.length?'Hier hast du alles einmal bewertet.':'Zu dieser Auswahl gibt es keine Aufgabe.'}</p>`;
}
const art=y=>y.kern===undefined?'':y.kern?' · Kern':' · Zusatz';

/* Aufgabe */
function beispiel(){
  const x=lage.thema.beispiel(lage.typ.id,lage.d,lage.tr,lage.zufall);
  $('aufgabe').innerHTML=x.aufgabe;$('loesung').innerHTML=x.loesung;
  $('dSkizze').hidden=!x.skizze;$('skizze').innerHTML=x.skizze;
  $('kasten').innerHTML=x.kasten.map(s=>`<li>${s}</li>`).join('');$('tipp').innerHTML=x.tipp;$('achtung').innerHTML=x.achtung;
}
/* Ergebnis der Vorprüfung über der Aufgabe */
function hinweis(){
  const {thema:t,typ:y,d}=lage,h=hinsehen(t,y,d),i=stufen(y).find(i=>hinsehen(t,y,i));
  $('hin').className='hin'+(h?' ja':'');
  $('hin').innerHTML=h?`<b>Deine Entscheidung:</b> ${esc(h)}`:'Von Claude geprüft, hier ist nichts zu entscheiden.'+(i===undefined?'':` Eine Frage gibt es bei ${STUFEN[i]}.`);
}
function urteilZeigen(){
  const {thema:t,typ:y,d,alle}=lage,e=daten[hier()],a=daten[key(t,y,'alle')]?.notiz,u=alle?(stufen(y).every(i=>stand(t,y,i)===stand(t,y,stufen(y)[0]))?stand(t,y,stufen(y)[0]):''):stand(t,y,d);
  $('gut').setAttribute('aria-pressed',u==='gut');$('ueber').setAttribute('aria-pressed',u==='ueber');
  $('gilt').hidden=stufen(lage.typ).length<2;
  $('gilt').innerHTML=['Nur '+STUFEN[d],'Alle drei Stufen'].map((s,i)=>`<button type="button" data-i="${i}" aria-pressed="${!!i===alle}">${s}</button>`).join('');
  $('notizZu').textContent=`${y.id}, ${alle?'alle drei Stufen':STUFEN[d]}`;
  $('auch').textContent=!alle&&a?'Für alle drei Stufen notiert: '+a:'';
  $('alt').hidden=!geaendert(t,y,d);
  $('stufen').innerHTML=STUFEN.map((s,i)=>`<button type="button" data-d="${i}"${stufen(y).includes(i)?'':' disabled'} aria-pressed="${i===d}">${s}${{gut:' ✓',ueber:' !'}[stand(t,y,i)]||''}</button>`).join('');
  if(gezeigt!==hier()||document.activeElement!==$('notiz'))$('notiz').value=e?.notiz||'';
  $('geltung').innerHTML=GELTUNG.map(([g,s])=>`<button type="button" data-g="${g}" aria-pressed="${g===geltung()}">${s}</button>`).join('');
  $('vorn').setAttribute('aria-pressed',zuerst(t,y));$('vorn').textContent=zuerst(t,y)?'★ Wird zuerst geprüft':'☆ Zuerst prüfen';
  gezeigt=hier();knopf();
}
/* Rechter Knopf: erst „Ändern“ (öffnet die Notiz), dann „Speichern und weiter“ */
const notiert=()=>!!(frisch.has(hier())&&$('notiz').value.trim())||(lage.alle?stufen(lage.typ):[lage.d]).some(i=>stand(lage.thema,lage.typ,i)==='ueber'&&!geaendert(lage.thema,lage.typ,i));
function knopf(){const n=notiert();$('ueber').textContent=n?'Speichern und weiter':'Ändern';$('fertig').textContent=n?'Speichern und weiter':'Fertig'}
function zeige(neu){
  notizFertig();if(neu.typ&&neu.typ!==lage.typ)frisch.clear();
  if(neu.typ&&neu.typ!==lage.typ)lage.alle=false;
  Object.assign(lage,neu);if(!stufen(lage.typ).includes(lage.d))lage.d=stufen(lage.typ)[0];if(!neu.zufall)lage.zufall=zufall();
  const y=lage.typ;
  $('name').textContent=y.name;$('wo').textContent=`${y.id} · ${y.bereich}${art(y)}`;
  $('tr').setAttribute('aria-pressed',lage.tr);$('tr').hidden=!!lage.thema.ohneTr;
  beispiel();hinweis();urteilZeigen();liste();
}
/* Adresse einer Aufgabe: im ersten Thema wie bisher #a02, sonst mit Thema davor, #exponential-a02 */
const adresse=(t,y)=>'#'+(t===THEMEN_PRUEFEN[0]?'':t.slug+'-')+y.id.toLowerCase();
const ausAdresse=()=>{for(const t of THEMEN_PRUEFEN)for(const y of t.typen)if(adresse(t,y)===location.hash)return {thema:t,typ:y}};
function zumThema(t){if(t===lage.thema)return;notizFertig();frisch.clear();lage.alle=false;lage.thema=t;lage.typ=t.typen[0];$('fThema').value=THEMEN_PRUEFEN.indexOf(t);$('fKern').value='';bereiche()}
/* Eigener Eintrag im Verlauf, damit „Zurück“ am Handy zur Liste führt */
function oeffne(neu){
  document.body.classList.add('zeigt-typ');zeige(neu);
  const h=adresse(lage.thema,lage.typ);
  if(location.hash!==h){if(location.hash)history.replaceState(null,'',h);else location.hash=h}
  if(matchMedia('(max-width:899px)').matches)scrollTo(0,0);else $('name').scrollIntoView({block:'nearest'});
}
function zurListe(){notizFertig();document.body.classList.remove('zeigt-typ');if(location.hash)history.replaceState(null,'',location.pathname+location.search);liste();$('liste').querySelector('[aria-current=true]')?.scrollIntoView({block:'center'})}
/* Reihenfolge: alle Stufen eines Typs, dann der nächste Typ der gefilterten Liste */
function reihe(){const t=lage.thema;return t.typen.flatMap(y=>{const m=treffer(t,y);return stufen(y).filter(d=>m.includes(d)||y===lage.typ&&d===lage.d||fach!=='zuerst'&&geradeBewertet.has(key(t,y,d))).map(d=>({typ:y,d}))})}
const gefiltert=()=>$('fBereich').value||$('fKern').value||fach==='alt'&&$('fStand').value;
const schluss=()=>fach==='hin'&&!gefiltert()?'Geschafft. Alles ist entschieden.':fach==='zuerst'&&!gefiltert()?'Geschafft. Sag Claude jetzt „Arbeite die Liste ab“, damit dein Feedback in die übrigen Aufgaben kommt.':gefiltert()?'In dieser Auswahl ist nichts mehr offen.':fach==='neu'?'Geschafft, du hast alle Aufgaben einmal bewertet. Geänderte findest du unter „Schon bewertet“.':'Es gibt keine geänderten Aufgaben mehr.';
/* Ist ein Thema durch und kein Filter gesetzt, geht es im nächsten Thema weiter */
function naechstesThema(){
  if(gefiltert()||fach==='zuerst')return false;
  const i=THEMEN_PRUEFEN.indexOf(lage.thema);
  for(const t of THEMEN_PRUEFEN.slice(i+1).concat(THEMEN_PRUEFEN.slice(0,i))){const p=offene(t)[0];if(p){zumThema(t);oeffne(p);return true}}
  return false;
}
function schritt(r,offen){
  if(offen){   // erst die übrigen Stufen desselben Typs, auch wenn sie schon einmal bewertet und seitdem geändert sind
    const s=stufen(lage.typ),d=[...s.filter(i=>i>lage.d),...s.filter(i=>i<lage.d)].find(i=>unfertig(lage.thema,lage.typ,i)&&(fach!=='hin'||hinsehen(lage.thema,lage.typ,i)));
    if(d!==undefined){oeffne({typ:lage.typ,d});return true}
  }
  const l=reihe(),i=l.findIndex(x=>x.typ===lage.typ&&x.d===lage.d);
  const o=offen&&offene(lage.thema),p=offen?l.slice(i+1).concat(l.slice(0,i+1)).find(x=>o.some(q=>q.typ===x.typ&&q.d===x.d)):l[i+r];
  if(!p&&offen&&naechstesThema())return true;
  if(!p){$('meld').textContent=offen?schluss():'Hier ist die Liste zu Ende.';return false}
  oeffne({...p});return true;
}
/* Beide Urteile speichern und springen zur nächsten Stufe desselben Typs, danach zur nächsten Aufgabe des Bereichs: neue oder, unter „Schon bewertet“, geänderte */
function bewerte(u){
  if(!bereit){$('meld').textContent='Einen Moment, deine Bewertungen laden noch.';return}
  const {thema:t,typ:y,d,alle}=lage,ds=alle?stufen(y):[d],wer=y.id+(alle?', alle Stufen':' '+STUFEN[d]),anders=stufen(y).some(i=>geaendert(t,y,i));
  notizFertig();
  for(const i of ds)setze(t,y,i,{urteil:u,spur:spur(t,y,i),beispiel:{zufall:lage.zufall,tr:lage.tr}}),geradeBewertet.add(key(t,y,i));
  if(u==='gut'&&anders){
    const passt=stufen(y).every(i=>stand(t,y,i)==='gut'&&!geaendert(t,y,i));
    for(const i of [...ds,...passt?['alle']:[]]){const e=daten[key(t,y,i)];if(e?.notiz?.trim()&&!frisch.has(key(t,y,i)))setze(t,y,i,{notiz:'',geltung:'',erledigt:e.notiz}),delete gewaehlt[key(t,y,i)]}
  }
  const satz=wer+(u==='gut'?' passt.':' wird geändert.'),weiter=schritt(1,true);
  if(!weiter){frisch.clear();gezeigt='';urteilZeigen();liste()}
  $('meld').textContent=satz+(weiter?` Weiter mit ${lage.thema===t?'':lage.thema.titel+', '}${lage.typ.id} ${STUFEN[lage.d]}.`:' '+schluss());
}
let uhr=0;
function notizFertig(){
  clearTimeout(uhr);if(!uhr)return;uhr=0;
  const {thema:t,typ:y,alle}=lage,d=alle?'alle':lage.d;setze(t,y,d,{notiz:$('notiz').value,geltung:geltung(),beispiel:daten[hier()]?.beispiel||{zufall:lage.zufall,tr:lage.tr}});liste();
}
$('notiz').oninput=()=>{frisch.add(hier());knopf();clearTimeout(uhr);uhr=setTimeout(()=>{notizFertig();$('meld').textContent='Notiz gespeichert.'},900)};
/* Tastatur am Handy: „Fertig“ oder ein Wisch außerhalb des Notizfelds schließt sie */
const tippt=an=>document.body.classList.toggle('tippt',an);
$('notiz').onfocus=()=>tippt(true);$('notiz').onblur=()=>{notizFertig();tippt(false)};
$('fertig').onpointerdown=e=>e.preventDefault();$('fertig').onclick=()=>{const n=notiert();$('notiz').blur();if(n)bewerte('ueber')};
document.addEventListener('touchmove',e=>{if(e.target!==$('notiz')&&document.activeElement===$('notiz'))$('notiz').blur()},{passive:true});
$('gilt').onclick=e=>{const b=e.target.closest('button');if(!b)return;notizFertig();lage.alle=b.dataset.i==='1';$('meld').textContent='';urteilZeigen()};
/* Wofür die Notiz gilt. Ohne Notiz wird die Wahl nur gemerkt und mit ihr gespeichert */
$('geltung').onpointerdown=e=>e.preventDefault();   // Tastatur bleibt offen
$('geltung').onclick=e=>{const b=e.target.closest('button');if(!b)return;gewaehlt[hier()]=b.dataset.g;
  if(uhr)notizFertig();else if(bereit&&daten[hier()]?.notiz?.trim())setze(lage.thema,lage.typ,lage.alle?'alle':lage.d,{geltung:b.dataset.g});
  urteilZeigen()};
$('vorn').onclick=()=>{if(!bereit)return;notizFertig();setze(lage.thema,lage.typ,'alle',{zuerst:!zuerst(lage.thema,lage.typ)});urteilZeigen();liste()};
addEventListener('pagehide',notizFertig);document.addEventListener('visibilitychange',()=>{if(document.hidden)notizFertig()});
$('gut').onclick=()=>bewerte('gut');$('ueber').onclick=()=>{
  if(notiert())return bewerte('ueber');
  if(!bereit)return bewerte('ueber');
  $('meld').textContent='Schreib auf, was anders werden soll.';frisch.add(hier());knopf();$('notiz').scrollIntoView({block:'center'});$('notiz').focus({preventScroll:true});
};
$('weiter').onclick=()=>{$('meld').textContent='';schritt(1)};$('vor').onclick=()=>{$('meld').textContent='';schritt(-1)};
$('los').onclick=()=>{$('meld').textContent='';const p=offene(lage.thema)[0];if(p)oeffne(p);else if(!naechstesThema())$('stand').textContent=schluss()};
$('fach').onclick=e=>{const b=e.target.closest('button');if(!b)return;notizFertig();fach=b.dataset.f;$('fStand').value='';$('meld').textContent='';liste()};
$('frisch').onclick=()=>{lage.zufall=zufall();beispiel()};
$('tr').onclick=()=>zeige({tr:!lage.tr,zufall:lage.zufall});
$('stufen').onclick=e=>{const b=e.target.closest('button');if(b)zeige({d:+b.dataset.d})};
$('liste').onclick=e=>{const b=e.target.closest('.z');if(b){$('meld').textContent='';const y=lage.thema.typen.find(y=>y.id===b.dataset.id);const m=treffer(lage.thema,y);oeffne({typ:y,d:(fach==='zuerst'||fach==='hin'?m.find(d=>unfertig(lage.thema,y,d)):undefined)??m[0]??0})}};
$('zurListe').onclick=zurListe;
function bereiche(){$('fBereich').innerHTML='<option value="">Alle</option>'+[...new Set(lage.thema.typen.map(y=>y.bereich))].map(b=>`<option>${esc(b)}</option>`).join('');$('lKern').hidden=lage.thema.typen.every(y=>y.kern===undefined)}
$('fThema').innerHTML=THEMEN_PRUEFEN.map((t,i)=>`<option value="${i}">${esc(t.titel)}</option>`).join('');
for(const f of F)$(f).onchange=()=>{if(f==='fThema'){zumThema(THEMEN_PRUEFEN[+$(f).value]);zeige({d:0});if(location.hash)history.replaceState(null,'',document.body.classList.contains('zeigt-typ')?adresse(lage.thema,lage.typ):location.pathname+location.search)}liste()};
addEventListener('hashchange',()=>{const z=ausAdresse(),y=z?.typ,anders=z&&z.thema!==lage.thema;if(y)zumThema(z.thema);if(!y){if(document.body.classList.contains('zeigt-typ'))zurListe()}else if(anders||y!==lage.typ||!document.body.classList.contains('zeigt-typ'))oeffne({typ:y,d:0})});

/* Start: Was auf diesem Gerät noch nicht gesichert war, wird nachgeholt, wenn es neuer ist */
function geladen(neu){
  const erst=!bereit,alt=daten;daten=neu;bereit=true;$('notiz').disabled=false;
  for(const [k,e] of Object.entries(entwuerfe()))if(!daten[k]||e.am>daten[k].am){daten[k]=e;if(erst||!laeuft[k])sichere(k)}else entwurf(k);
  for(const k in alt)if(laeuft[k])daten[k]=alt[k];
  const start=erst&&!document.body.classList.contains('zeigt-typ')&&THEMEN_PRUEFEN.find(t=>offene(t).length);
  if(start){zumThema(start);zeige(offene(start)[0])}else{liste();urteilZeigen()}
}
bereiche();
{const z=ausAdresse();if(z){zumThema(z.thema);oeffne({typ:z.typ,d:0})}else zeige({typ:lage.thema.typen[0]})}
(async()=>{
  if(!self.claude?.use){
    if(!/^(localhost|127\.0\.0\.1)$/.test(location.hostname)){warnen('Speichern geht hier nicht. Öffne die Seite über deinen Claude-Link.');return}
    warnen('Lokale Vorschau: Bewertungen bleiben nur in diesem Browser.');
    let l={};try{l=JSON.parse(localStorage.getItem(LOKAL))||{}}catch(e){}
    geladen(l);return;
  }
  const zeit=setTimeout(()=>warnen('Deine Bewertungen laden noch. Prüfe die Internetverbindung.'),10000);
  db=await claude.use('db');
  if(!db){clearTimeout(zeit);warnen('Speichern geht gerade nicht. Melde dich bei Claude an und lade die Seite neu.');return}
  db.collection('bewertungen').onSnapshot(s=>{
    if(s.metadata?.fromCache&&!bereit)return;            // erst der bestätigte Stand zählt
    clearTimeout(zeit);if(!bereit)$('warn').hidden=true;
    geladen(Object.fromEntries(s.docs.map(d=>[d.id,{...d.data()}])));
  },()=>{clearTimeout(zeit);warnen('Deine Bewertungen konnten nicht geladen werden. Lade die Seite neu.')});
})();
