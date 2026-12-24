/* Lineare Gleichungssysteme · Bereiche der Seite: p Übungsblatt, v Verstehen, u Meine Übersicht. data-m an einem Element nennt die Bereiche, in denen es zu sehen ist.
   Läuft in der Seite und nutzt deren st, system, skizzeL, helpGraph, solHTML, controls und build */
let weg='p';
const ueBereiche=()=>[1,2,3,4,5],ueTest=null;
const aufgabentext=t=>t.q,aufgabeHTML=t=>system(t.q),skizzeZu=skizzeL,bind=bindGraph;
/* Ein leeres Koordinatensystem hilft am Bildschirm nicht: Gezeichnet wird auf Papier */
const helpFig=(t,fertig)=>{const s=skizzeL(t,fertig);return s?MTH.figHTML(s.svg):t.graph&&(fertig||t.graph.read)?helpGraph(t,fertig):''};
/*@include shared/uebersicht.js*/

/* Verstehen: Überblick „Welches Verfahren passt?“ oder ein Aufgabentyp mit Beispiel in Schritten */
const $v=s=>$('ve').querySelector(s),satzHTML=s=>s.split('**').map((p,i)=>i%2?'<b>'+KM(mitStrich(p))+'</b>':KM(mitStrich(p))).join('');
let vB=0,vT='C1',vMin=0,vt=null,vs=null,vk=0,vq=null;      // vMin: Dieser Fall kommt erst ab dieser Stufe vor (zuerst multiplizieren)
const vD=()=>Math.max(st.d,vMin),absatz=t=>t.split('\n').map(z=>'<p>'+satzHTML(z)+'</p>').join('');
const beispiel=()=>{vt=MTV.eine(vT,vD(),st.tr,zufall());vs=MTV.schritte(vt);vk=0};
function verstehen(){if(vB){if(MT.byId[vT].block!==vB){vT=MTV.typen(vB)[0];vMin=0}beispiel();typZeig()}else{if(!vq)vq=MTV.frage(st.d,Math.random);planZeig()}}
function planZeig(){
  const r=vq.a,ok=r&&r.ok;
  $('ve').innerHTML='<h2>Welches Verfahren passt?</h2><p>Alle Verfahren haben dasselbe Ziel: Am Ende bleibt nur eine Variable übrig. Sieh dir an, was schon dasteht. Dann findest du den kürzesten Weg. Klicke auf eine Zeile für die Erklärung.</p><ol class="ve-p q">'+
    MTV.PLAN.map((p,i)=>`<li><button type="button" data-v="${i}"><span>${satzHTML(p.f)}</span><span>${satzHTML(p.s)}</span></button></li>`).join('')+'</ol>'+
    '<h3>Probiere es aus</h3><p>Welches Verfahren passt hier am besten? Du musst nicht rechnen.</p><div class="ei-t ve-q">'+system(vq.q)+'</div><div class="seg">'+
    MTV.PLAN.map((p,i)=>`<button type="button" data-q="${i}" aria-pressed="${vq.g===i}"${ok?' disabled':''}>${esc(p.k)}</button>`).join('')+'</div><div class="ei-r" aria-live="polite">'+
    (!r?'':ok?'<p class="ei-ok">Richtig!</p><div class="ei-x">'+absatz(r.text)+'</div>':'<div class="ei-s">'+absatz(r.text)+'</div>')+
    '</div><div class="ei-b"><button type="button" class="btn'+(ok?'':' o')+'" data-b="rate">'+(ok?'Nächste Aufgabe':'Andere Aufgabe')+'</button></div>';
}
function typZeig(){
  const b=MT.byId[vT],k=KASTEN[vT],s=typeof k==='function'?k(vD(),st.tr):k;
  $('ve').innerHTML=`<h2>${esc(MT.blocks[vB])}</h2>${MTV.typen(vB).length>1?`<div class="seg" role="group" aria-label="Aufgabentyp">${MTV.typen(vB).map(id=>`<button type="button" data-t="${id}" aria-pressed="${id===vT}">${esc(MT.byId[id].name)}</button>`).join('')}</div>`:''}`+
    `<h3>So gehst du vor</h3><ol>${s.map(x=>'<li>'+zeilenKM(umbruch(x))+'</li>').join('')}</ol><div class="ei-s"><b>Achtung:</b> ${KM(b.trap)}</div>`+
    `<h3>Beispiel in Schritten</h3><div class="ei-t">${system(vt.q)}</div><div id="vS"></div>`+
    `<h3>Und jetzt du</h3><div class="ei-b"><button type="button" class="btn o" data-b="blatt">Übungsblatt erstellen</button></div>`;
  schrittZeig();
}
/* Bild zum Schritt: Beim Zeichnen kommt je Schritt eine Gerade dazu */
function schrittBild(ende){
  if(!vt.graph||vt.graph.read||ende)return helpFig(vt,ende);
  return vs[vk].bild?MTH.figHTML(picture(vt,vt.sol.slice(0,vs[vk].bis).some(z=>/^Schnitt/.test(z)),vs[vk].bild)):'';
}
function schrittZeig(){
  const n=vs.length,ende=vk>=n-1;
  $('vS').innerHTML=`<div class="satz" aria-live="polite"><small>Schritt ${vk+1} von ${n}</small>${satzHTML(vs[vk].satz)}</div>`+
    `<div class="ei-b"><button type="button" class="btn o" data-b="zur"${vk?'':' disabled'}>Zurück</button>${ende?'':'<button type="button" class="btn" data-b="vor">Nächster Schritt</button>'}<button type="button" class="btn${ende?'':' o'}" data-b="neu">Anderes Beispiel</button></div>`+      // Knöpfe über der Rechnung: So bleiben sie beim Weiterklicken an ihrem Platz
    `<div class="out">${schrittBild(ende)}<div class="sol">${solHTML(vt.sol.slice(0,vs[vk].bis))}</div></div>`;
}
$('ve').onclick=e=>{
  const b=e.target.closest('button');if(!b)return;const a=b.dataset.b,D=b.dataset;
  if(D.v){const p=MTV.PLAN[+D.v];vT=p.typ;vMin=p.d||0;vB=MT.byId[vT].block;controls();verstehen();scrollTo(0,0);return}
  if(D.t){vT=D.t;vMin=0;verstehen();$v(`[data-t=${vT}]`).focus({preventScroll:true});return}
  if(D.q){vq.g=+D.q;vq.a=MTV.antwort(vq,vq.g);planZeig();$v(vq.a.ok?'[data-b=rate]':`[data-q="${vq.g}"]`).focus({preventScroll:true});return}
  if(a==='rate'){const alt=vq.r;do vq=MTV.frage(st.d,Math.random);while(vq.r===alt);planZeig();$v('[data-q]').focus({preventScroll:true})}
  if(a==='vor'||a==='zur'){vk+=a==='vor'?1:-1;schrittZeig();($v(`#vS [data-b=${a}]:not(:disabled)`)||$v(a==='vor'?'#vS [data-b=neu]':'#vS [data-b=vor]')).focus({preventScroll:true})}
  if(a==='neu'){beispiel();typZeig();($v('#vS [data-b=vor]')||$v('#vS [data-b=neu]')).focus({preventScroll:true})}
  if(a==='blatt'){st.d=vD();blattZu(vT)}
};

/* Einstellungen links, die nur zu diesen Bereichen gehören; aufgerufen von controls() */
function wegWahl(){
  wegCtl();
  seg('sG',['Überblick',...ueBereiche().map(b=>MT.blocks[b])],()=>vB,i=>{vB=i;controls();verstehen()});
}
function frisch(){if(weg==='u')uebersicht();else if(weg==='v'){vq=null;verstehen()}}      // nach einer neuen Einstellung
function wegCtl(){seg('sWeg',['Üben','Verstehen','Meine Übersicht'],()=>'pvu'.indexOf(weg),i=>i===2?ueStart():geh('pv'[i]))}
function geh(w){
  if(w===weg)return;
  if(weg==='p')MTH.close();
  weg=w;document.querySelectorAll('[data-m]').forEach(e=>e.hidden=!e.dataset.m.includes(w));
  controls();if(w==='p')build();else if(w==='v')verstehen();else uebersicht();
  if(scrollY>200)scrollTo(0,0);
}
/* ?weg=uebersicht oder ?weg=verstehen öffnet gleich diesen Bereich, &bereich=1 bis 5 oder &typ=C3 wählt die Aufgaben */
function wegStart(suche){
  const q=new URLSearchParams(suche),w={verstehen:'v',uebersicht:'u'}[q.get('weg')],b=+q.get('bereich'),t=q.get('typ');
  if(!w)return;
  if(MT.byId[t]?.kern){vT=t;vB=MT.byId[t].block}else if(ueBereiche().includes(b)){vB=b;vT=MTV.typen(b)[0]}
  geh(w);
}
