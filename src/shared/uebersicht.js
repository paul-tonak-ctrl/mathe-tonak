/* mathe-tonak · „Meine Übersicht“ und „Mein Übungsblatt“, dazu das Öffnen eines passenden Übungsblatts. Aussehen in shared/merken.css und eintippen.css.
   Die Seite braucht #ue, #zurUeb, shared/merken.js, MT mit REIHENFOLGE, UEBERSICHT, MAXWAHL und st.wahl (Blatt aus eigener Auswahl), dazu
     erklaeren(id)                      // öffnet „Verstehen“ bei diesem Aufgabentyp
     weg, geh(w)                        // gewählter Bereich der Seite: p Übungsblatt, u Übersicht
     ueBereiche()                       // Nummern der Bereiche aus MT.blocks, je Bereich ein Schritt
     ueTest                             // öffnet den kurzen Test, null = gibt es noch nicht
     aufgabeHTML(t)                     // freiwillig: Aufgabentext als HTML, sonst frage(aufgabentext(t))
     aufgabentext(t), skizzeZu(t, fertig), helpFig(t, fertig), bind(t, element), solHTML, KM, random, controls, build
   Themen ohne diese Teile in MT benutzen shared/leiste.js: Dort liefert ueQuelle() alles, was hier UE heißt. Ohne UE.max gibt es kein gemeinsames Blatt, dann steht im Ergebnis je Thema ein eigener Knopf. */
const zufall=()=>Math.floor(Math.random()*1e6);
/* Zeilen, die nur aus einer Formel bestehen, stehen groß für sich */
const frage=q=>q.split('\n').map(z=>/^\$[^$]*\$\.?$/.test(z)?`<span class="ff">${KM(z.replace(/\.$/,''))}</span>`:`<span class="fz">${KM(z)}</span>`).join('');
const UE=typeof ueQuelle==='function'?ueQuelle():{
  bereich:b=>MT.blocks[b],typ:id=>MT.byId[id],liste:MT.UEBERSICHT,folge:MT.REIHENFOLGE,max:MT.MAXWAHL,
  /* eine Aufgabe zum Einschätzen: HTML der Aufgabe und des Bilds, Lösung, danach(element). alles: auch leere Koordinatensysteme zeigen („Heute üben“) */
  aufgabe:(id,seed,alles)=>{const t=MT.oneTask(id,st.d,st.tr,seed);return {frage:typeof aufgabeHTML==='function'?aufgabeHTML(t):frage(aufgabentext(t)),bild:!alles&&t.graph&&(t.graph.mode==='draw'||t.graph.blank)?'':helpFig(t,false),      // leeres Koordinatensystem zum Zeichnen: hier nicht nötig
    loesung:()=>helpFig(t,true)+'<div class="sol">'+solHTML(t.sol)+'</div>',danach:o=>{if(!skizzeZu(t,true))bind(t,o)}}}
};
/* Übungsblatt nur mit diesem Aufgabentyp */
const blattZu=id=>{if(UE.blatt)UE.blatt(id);else{delete st.previous;delete st.wahl;st.choice=MT.byId[id].choice;st.seed=random()}blattAuf()};
/* Ein Blatt aus mehreren Typen, das Grundlegende zuerst, Zusatz am Ende. Höchstens MAXWAHL Themen, sonst wird es zu lang */
const blattAus=ids=>{
  const l=(UE.max&&MT.wahlFolge?MT.wahlFolge(ids):UE.folge.filter(id=>ids.includes(id))).slice(0,UE.max||1);if(l.length<2)return blattZu(l[0]);
  delete st.previous;st.choice=0;st.wahl=l;st.c=Math.max(0,MT.CNT.findLastIndex(n=>n<=2*l.length));st.seed=random();blattAuf();
};
const schmal=MTC.schmal;
const blattAuf=()=>{if(weg==='p'){controls();build()}else geh('p');if(schmal())document.querySelector('main .bar').scrollIntoView();else scrollTo(0,0)};
/* Übersicht: je Bereich ein Schritt mit den wichtigsten Aufgaben zum Einschätzen, am Ende ein eigenes Übungsblatt. Antworten landen in der Merkliste */
let ueSeed=zufall(),ueS=0;                                       // ueS: Schritt ab 0, ueN() = Ergebnis
const ueN=()=>ueBereiche().length,ueGibt=id=>!UE.gibt||UE.gibt(id),ueTyp=i=>UE.liste.filter(id=>UE.typ(id).block===ueBereiche()[i]&&ueGibt(id)),ueW=id=>MTM.wert(id,st.d);      // UE.gibt(id): freiwillig, gibt es die Aufgabe in dieser Stufe?
function ueNav(){
  $('ue').querySelector('.te-n').innerHTML=ueBereiche().map((b,i)=>{const n=UE.bereich(b),da=ueTyp(i).every(id=>ueW(id)!==null);
    return `<button type="button" data-s="${i}"${da?' class="da"':''}${i===ueS?' aria-current="step"':''} aria-label="${esc(n)}${da?', eingeschätzt':''}">${i+1}</button>`}).join('')+`<button type="button" class="erg" data-s="${ueN()}"${ueS===ueN()?' aria-current="step"':''}>Ergebnis</button>`;
}
function uebersicht(){
  const box=$('ue'),T={};
  if(ueS===ueN())box.innerHTML='<nav class="te-n" aria-label="Schritte der Übersicht"></nav><h2 tabindex="-1">Dein Ergebnis</h2><div class="ue-v"></div>';
  else box.innerHTML='<nav class="te-n" aria-label="Schritte der Übersicht"></nav><div class="ei-k"><span>Schritt '+(ueS+1)+' von '+ueN()+' · '+DIFF[st.d]+'</span></div><h2 tabindex="-1">'+esc(UE.bereich(ueBereiche()[ueS]))+'</h2>'+(ueS?'':'<p>Könntest du diese Aufgaben lösen? Du musst nichts ausrechnen, nur einschätzen.</p>')+
    ueTyp(ueS).map((id,k)=>{
      const b=UE.typ(id),t=T[id]=UE.aufgabe(id,ueSeed+997*k);
      return `<div class="ue-a" data-u="${id}"><h4>${KM(b.name)}</h4><div class="ei-t">${t.frage}</div>${t.bild}<div class="mk-z" role="group" aria-label="${esc(b.name)}"></div><details><summary>Lösung ansehen</summary><div class="out"></div></details></div>`;
    }).join('')+'<div class="ei-b">'+(ueS?'<button type="button" class="btn o" data-s="'+(ueS-1)+'">Zurück</button>':'')+'<button type="button" class="btn" data-s="'+(ueS+1)+'">'+(ueS===ueN()-1?'Zum Ergebnis':'Weiter')+'</button></div>';
  box.querySelectorAll('.ue-a').forEach(e=>{
    const id=e.dataset.u;MTM.knoepfe(e.querySelector('.mk-z'),{typ:id,d:st.d,titel:UE.typ(id).name},ueNav);
    e.querySelector('details').ontoggle=x=>{const o=x.target.querySelector('.out');if(!o.innerHTML){o.innerHTML=T[id].loesung();T[id].danach(o)}};
  });
  ueNav();if(ueS===ueN())ergebnis();
}
function ergebnis(){
  const B=ueBereiche(),hier=id=>B.includes(UE.typ(id).block)&&ueGibt(id),L=UE.liste.filter(hier),mit=w=>UE.folge.filter(id=>hier(id)&&ueW(id)===w&&(L.includes(id)||w===0)),los=mit(0),da=L.filter(id=>ueW(id)!==null).length,M=UE.max;
  const liste=(name,l)=>l.length?'<h3>'+name+'</h3><p>'+l.map(id=>esc(UE.typ(id).name)).join(' · ')+'</p>':'';
  $('ue').querySelector('.ue-v').innerHTML='<p>Eingeschätzt: '+da+' von '+L.length+' Aufgaben, '+DIFF[st.d]+'</p>'+
    (los.length?'<div class="ei-x"><b>'+(los.length===1?'Dieses Thema übst':'Diese Themen übst')+' du noch</b><ul'+(M?'':' class="te-u"')+'>'+los.map((id,i)=>'<li>'+esc(UE.typ(id).name)+(M?i>=M?' (nächstes Blatt)':'':'<button type="button" class="btn o" data-t="'+id+'" aria-label="Übungsblatt öffnen: '+esc(UE.typ(id).name)+'">Übungsblatt öffnen</button>')+'</li>').join('')+'</ul>'+
      (M?'<div class="ei-b"><button type="button" class="btn" data-b="mein">Mein Übungsblatt erstellen</button></div>':'')+'<p>Die Liste steht auch in <a href="'+BASE+'mein-bereich/">„Mein Bereich“</a>.</p>'+(M&&los.length>M?'<p>Auf das Blatt kommen die ersten '+M+' Themen. Markiere sie danach mit „Kann ich“, dann kommen beim nächsten Blatt die übrigen dran.</p>':'')+'</div>'
     :'<p>'+(da===L.length?'Du hast nichts zum Üben markiert.':'Markiere Aufgaben mit „Noch üben“, dann '+(M?'entsteht hier dein eigenes Übungsblatt.':'steht hier zu jeder ein passendes Übungsblatt.'))+'</p>')+
    liste('Das kannst du schon',mit(1))+(mit(2).length?'<h3>Das hattet ihr noch nicht</h3><p>Du hast gefehlt oder willst schon einmal reinschauen? Hier wird es erklärt.</p><ul class="te-u">'+mit(2).map(id=>'<li>'+esc(UE.typ(id).name)+'<button type="button" class="btn o" data-v="'+id+'" aria-label="Erklärung ansehen: '+esc(UE.typ(id).name)+'">Erklärung ansehen</button></li>').join('')+'</ul>':'')+
    (ueTest?'<h3>Stimmt deine Einschätzung?</h3><p>Der kurze Test hat fünf Aufgaben.</p><div class="ei-b"><button type="button" class="btn o" data-b="test">Kurzen Test machen</button></div>':'');
}
const ueHin=()=>{if(schmal()&&ueS)$('ue').scrollIntoView();else scrollTo(0,0);$('ue').querySelector('h2').focus({preventScroll:true})};
function ueStart(){if(weg!=='u'){ueS=0;ueSeed=zufall();geh('u')}ueHin()}
$('zurUeb').onclick=ueStart;
$('ue').onclick=e=>{
  const s=e.target.closest('[data-s]'),b=e.target.closest('[data-b]'),t=e.target.closest('button[data-t]'),v=e.target.closest('button[data-v]');
  if(s){ueS=+s.dataset.s;uebersicht();ueHin()}
  else if(t)blattZu(t.dataset.t);
  else if(v){erklaeren(v.dataset.v);if(schmal())$('ve').scrollIntoView();const h=$('ve').querySelector('h2');h.tabIndex=-1;h.focus({preventScroll:true})}
  else if(b&&b.dataset.b==='test')ueTest();
  else if(b)blattAus(UE.folge.filter(id=>ueBereiche().includes(UE.typ(id).block)&&ueW(id)===0))
};
