/* Prüfbereich: Liste, Bewertung und Speichern.
   Ein Eintrag je Aufgabentyp und Stufe, Sammlung „bewertungen“, Schlüssel <slug>_<typ>_<stufe 0–2>:
   Was für alle Stufen gilt, steht unter <slug>_<typ>_alle (nur die Notiz, das Urteil bekommt jede Stufe einzeln).
   { thema, typ, name, stufe, urteil: 'gut' | 'ueber' | '', notiz, erledigt, spur, beispiel: { zufall, tr }, am }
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
const zuPruefen=(t,y,d)=>stand(t,y,d)==='offen'||geaendert(t,y,d);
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
function treffer(t,y){
  const s=$('fStand').value,k=$('fKern').value,b=$('fBereich').value;
  return (!b||y.bereich===b)&&(!k||!!+k===!!y.kern)&&(!s||(s==='notiz'?notizZu(t,y):stufen(y).some(d=>s==='neu'?geaendert(t,y,d):stand(t,y,d)===s)));
}
function liste(){
  const t=lage.thema,alle=t.typen.flatMap(y=>stufen(y).map(d=>stand(t,y,d))),n=alle.filter(s=>s!=='offen').length;
  if(bereit)$('stand').textContent=`${n} von ${alle.length} Stufen bewertet, davon ${alle.filter(s=>s==='ueber').length} zum Ändern`;
  $('balken').style.width=100*n/alle.length+'%';
  let h='',b='';
  for(const y of t.typen.filter(y=>treffer(t,y))){
    if(y.bereich!==b)h+=`<h3>${esc(b=y.bereich)}</h3>`;
    h+=`<button type="button" class="z" data-id="${esc(y.id)}" aria-current="${y===lage.typ}"><span>${esc(y.name)}<small>${esc(y.id)}${art(y)}${notizZu(t,y)?' · mit Notiz':''}</small></span><span class="st">${stufen(y).map(d=>{
      const s=stand(t,y,d),neu=geaendert(t,y,d),w=`${STUFEN[d]}: ${WORT[s]||s}${neu?', seitdem geändert':''}`;
      return `<i class="${s}${neu?' neu':''}" role="img" aria-label="${w}" title="${w}">${s==='gut'?'✓':s==='ueber'?'!':STUFEN[d][0]}</i>`}).join('')}</span></button>`;
  }
  $('liste').innerHTML=h||'<p class="unter">Zu dieser Auswahl gibt es keine Aufgabe.</p>';
}
const art=y=>y.kern===undefined?'':y.kern?' · Kern':' · Zusatz';

/* Aufgabe */
function beispiel(){
  const x=lage.thema.beispiel(lage.typ.id,lage.d,lage.tr,lage.zufall);
  $('aufgabe').innerHTML=x.aufgabe;$('loesung').innerHTML=x.loesung;
  $('dSkizze').hidden=!x.skizze;$('skizze').innerHTML=x.skizze;
  $('kasten').innerHTML=x.kasten.map(s=>`<li>${s}</li>`).join('');$('tipp').innerHTML=x.tipp;$('achtung').innerHTML=x.achtung;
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
  $('tr').setAttribute('aria-pressed',lage.tr);
  beispiel();urteilZeigen();liste();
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
function reihe(){const t=lage.thema;return t.typen.filter(y=>treffer(t,y)||y===lage.typ).flatMap(y=>stufen(y).map(d=>({typ:y,d})))}
function schritt(r,offen){
  const l=reihe(),i=l.findIndex(x=>x.typ===lage.typ&&x.d===lage.d);
  const p=offen?l.slice(i+1).concat(l.slice(0,i+1)).find(x=>zuPruefen(lage.thema,x.typ,x.d)):l[i+r];
  if(!p){$('meld').textContent=offen?'In dieser Auswahl ist nichts mehr offen.':'Hier ist die Liste zu Ende.';return false}
  oeffne({...p});return true;
}
/* Beide Urteile speichern und springen zur nächsten offenen oder geänderten Aufgabe */
function bewerte(u){
  if(!bereit){$('meld').textContent='Einen Moment, deine Bewertungen laden noch.';return}
  const {thema:t,typ:y,d,alle}=lage,ds=alle?stufen(y):[d],wer=y.id+(alle?', alle Stufen':' '+STUFEN[d]),anders=stufen(y).some(i=>geaendert(t,y,i));
  notizFertig();
  for(const i of ds)setze(t,y,i,{urteil:u,spur:spur(t,y,i),beispiel:{zufall:lage.zufall,tr:lage.tr}});
  if(u==='gut'&&anders){
    const passt=stufen(y).every(i=>stand(t,y,i)==='gut'&&!geaendert(t,y,i));
    for(const i of [...ds,...passt?['alle']:[]]){const e=daten[key(t,y,i)];if(e?.notiz?.trim()&&!frisch.has(key(t,y,i)))setze(t,y,i,{notiz:'',erledigt:e.notiz})}
  }
  const satz=wer+(u==='gut'?' passt.':' wird geändert.'),weiter=schritt(1,true);
  if(!weiter){frisch.clear();gezeigt='';urteilZeigen();liste()}
  $('meld').textContent=satz+(weiter?` Weiter mit ${lage.typ.id} ${STUFEN[lage.d]}.`:' In dieser Auswahl ist nichts mehr offen.');
}
let uhr=0;
function notizFertig(){
  clearTimeout(uhr);if(!uhr)return;uhr=0;
  const {thema:t,typ:y,alle}=lage,d=alle?'alle':lage.d;setze(t,y,d,{notiz:$('notiz').value,beispiel:daten[hier()]?.beispiel||{zufall:lage.zufall,tr:lage.tr}});liste();
}
$('notiz').oninput=()=>{frisch.add(hier());knopf();clearTimeout(uhr);uhr=setTimeout(()=>{notizFertig();$('meld').textContent='Notiz gespeichert.'},900)};
/* Tastatur am Handy: „Fertig“ oder ein Wisch außerhalb des Notizfelds schließt sie */
const tippt=an=>document.body.classList.toggle('tippt',an);
$('notiz').onfocus=()=>tippt(true);$('notiz').onblur=()=>{notizFertig();tippt(false)};
$('fertig').onpointerdown=e=>e.preventDefault();$('fertig').onclick=()=>{const n=notiert();$('notiz').blur();if(n)bewerte('ueber')};
document.addEventListener('touchmove',e=>{if(e.target!==$('notiz')&&document.activeElement===$('notiz'))$('notiz').blur()},{passive:true});
$('gilt').onclick=e=>{const b=e.target.closest('button');if(!b)return;notizFertig();lage.alle=b.dataset.i==='1';$('meld').textContent='';urteilZeigen()};
addEventListener('pagehide',notizFertig);document.addEventListener('visibilitychange',()=>{if(document.hidden)notizFertig()});
$('gut').onclick=()=>bewerte('gut');$('ueber').onclick=()=>{
  if(notiert())return bewerte('ueber');
  if(!bereit)return bewerte('ueber');
  $('meld').textContent='Schreib auf, was anders werden soll.';frisch.add(hier());knopf();$('notiz').scrollIntoView({block:'center'});$('notiz').focus({preventScroll:true});
};
$('weiter').onclick=()=>{$('meld').textContent='';schritt(1)};$('vor').onclick=()=>{$('meld').textContent='';schritt(-1)};
$('los').onclick=()=>{lage.d=2;const l=reihe();lage.typ=l[l.length-1].typ;schritt(1,true)||($('stand').textContent='In dieser Auswahl ist nichts mehr offen.')};
$('frisch').onclick=()=>{lage.zufall=zufall();beispiel()};
$('tr').onclick=()=>zeige({tr:!lage.tr,zufall:lage.zufall});
$('stufen').onclick=e=>{const b=e.target.closest('button');if(b)zeige({d:+b.dataset.d})};
$('liste').onclick=e=>{const b=e.target.closest('.z');if(b){$('meld').textContent='';oeffne({typ:lage.thema.typen.find(y=>y.id===b.dataset.id),d:0})}};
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
  liste();urteilZeigen();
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
