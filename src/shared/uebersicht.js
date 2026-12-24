/* mathe-tonak · „Meine Übersicht“ und „Mein Übungsblatt“, dazu das Öffnen eines passenden Übungsblatts. Aussehen in shared/merken.css und eintippen.css.
   Die Seite braucht #ue, #zurUeb, shared/merken.js, MT mit REIHENFOLGE, UEBERSICHT, MAXWAHL und st.wahl (Blatt aus eigener Auswahl), dazu
     weg, geh(w)                        // gewählter Bereich der Seite: p Übungsblatt, u Übersicht
     ueBereiche()                       // Nummern der Bereiche aus MT.blocks, je Bereich ein Schritt
     ueTest                             // öffnet den kurzen Test, null = gibt es noch nicht
     aufgabeHTML(t)                     // freiwillig: Aufgabentext als HTML, sonst frage(aufgabentext(t))
     aufgabentext(t), skizzeZu(t, fertig), helpFig(t, fertig), bind(t, element), solHTML, KM, random, controls, build */
const zufall=()=>Math.floor(Math.random()*1e6);
/* Zeilen, die nur aus einer Formel bestehen, stehen groß für sich */
const frage=q=>q.split('\n').map(z=>/^\$[^$]*\$\.?$/.test(z)?`<span class="ff">${KM(z.replace(/\.$/,''))}</span>`:`<span class="fz">${KM(z)}</span>`).join('');
/* Übungsblatt nur mit diesem Aufgabentyp */
const blattZu=id=>{delete st.previous;delete st.wahl;st.choice=MT.byId[id].choice;st.seed=random();blattAuf()};
/* Ein Blatt aus mehreren Kerntypen, das Grundlegende zuerst. Höchstens MAXWAHL Themen, sonst wird es zu lang */
const blattAus=ids=>{
  const l=MT.REIHENFOLGE.filter(id=>ids.includes(id)).slice(0,MT.MAXWAHL);if(l.length<2)return blattZu(l[0]);
  delete st.previous;st.choice=0;st.wahl=l;st.c=Math.max(0,MT.CNT.findLastIndex(n=>n<=2*l.length));st.seed=random();blattAuf();
};
/* Am Handy stehen die Einstellungen über dem Blatt: dann gleich zum Blatt springen */
const schmal=()=>innerWidth<=900;
const blattAuf=()=>{if(weg==='p'){controls();build()}else geh('p');if(schmal())document.querySelector('main .bar').scrollIntoView();else scrollTo(0,0)};
/* Übersicht: je Bereich ein Schritt mit den wichtigsten Aufgaben zum Einschätzen, am Ende ein eigenes Übungsblatt. Antworten landen in der Merkliste */
let ueSeed=zufall(),ueS=0;                                       // ueS: Schritt ab 0, ueN() = Ergebnis
const leer=t=>t.graph&&(t.graph.mode==='draw'||t.graph.blank);      // leeres Koordinatensystem zum Zeichnen: hier nicht nötig
const ueN=()=>ueBereiche().length,ueTyp=i=>MT.UEBERSICHT.filter(id=>MT.byId[id].block===ueBereiche()[i]),ueW=id=>MTM.wert(id,st.d);
function ueNav(){
  $('ue').querySelector('.te-n').innerHTML=ueBereiche().map((b,i)=>{const n=MT.blocks[b],da=ueTyp(i).every(id=>ueW(id)!==null);
    return `<button type="button" data-s="${i}"${da?' class="da"':''}${i===ueS?' aria-current="step"':''} aria-label="${esc(n)}${da?', eingeschätzt':''}">${i+1}</button>`}).join('')+`<button type="button" class="erg" data-s="${ueN()}"${ueS===ueN()?' aria-current="step"':''}>Ergebnis</button>`;
}
function uebersicht(){
  const box=$('ue'),T={};
  if(ueS===ueN())box.innerHTML='<nav class="te-n" aria-label="Schritte der Übersicht"></nav><h2 tabindex="-1">Dein Ergebnis</h2><div class="ue-v"></div>';
  else box.innerHTML='<nav class="te-n" aria-label="Schritte der Übersicht"></nav><div class="ei-k"><span>Schritt '+(ueS+1)+' von '+ueN()+' · '+DIFF[st.d]+'</span></div><h2 tabindex="-1">'+esc(MT.blocks[ueBereiche()[ueS]])+'</h2>'+(ueS?'':'<p>Könntest du diese Aufgaben lösen? Du musst nichts ausrechnen, nur einschätzen.</p>')+
    ueTyp(ueS).map((id,k)=>{
      const b=MT.byId[id],t=T[id]=MT.oneTask(id,st.d,st.tr,ueSeed+997*k);
      return `<div class="ue-a" data-u="${id}"><h4>${KM(b.name)}</h4><div class="ei-t">${typeof aufgabeHTML==='function'?aufgabeHTML(t):frage(aufgabentext(t))}</div>${leer(t)?'':helpFig(t,false)}<div class="mk-z" role="group" aria-label="${esc(b.name)}"></div><details><summary>Lösung ansehen</summary><div class="out"></div></details></div>`;
    }).join('')+'<div class="ei-b">'+(ueS?'<button type="button" class="btn o" data-s="'+(ueS-1)+'">Zurück</button>':'')+'<button type="button" class="btn" data-s="'+(ueS+1)+'">'+(ueS===ueN()-1?'Zum Ergebnis':'Weiter')+'</button></div>';
  box.querySelectorAll('.ue-a').forEach(e=>{
    const id=e.dataset.u;MTM.knoepfe(e.querySelector('.mk-z'),{typ:id,d:st.d,titel:MT.byId[id].name},ueNav);
    e.querySelector('details').ontoggle=x=>{const o=x.target.querySelector('.out');if(!o.innerHTML){o.innerHTML=helpFig(T[id],true)+'<div class="sol">'+solHTML(T[id].sol)+'</div>';if(!skizzeZu(T[id],true))bind(T[id],o)}};
  });
  ueNav();if(ueS===ueN())ergebnis();
}
function ergebnis(){
  const B=ueBereiche(),hier=id=>B.includes(MT.byId[id].block),L=MT.UEBERSICHT.filter(hier),mit=w=>MT.REIHENFOLGE.filter(id=>hier(id)&&ueW(id)===w&&(L.includes(id)||w===0)),los=mit(0),da=L.filter(id=>ueW(id)!==null).length,M=MT.MAXWAHL;
  const liste=(name,l)=>l.length?'<h3>'+name+'</h3><p>'+l.map(id=>esc(MT.byId[id].name)).join(' · ')+'</p>':'';
  $('ue').querySelector('.ue-v').innerHTML='<p>Eingeschätzt: '+da+' von '+L.length+' Aufgaben, '+DIFF[st.d]+'</p>'+
    (los.length?'<div class="ei-x"><b>'+(los.length===1?'Dieses Thema übst':'Diese Themen übst')+' du noch</b><ul>'+los.map((id,i)=>'<li>'+esc(MT.byId[id].name)+(i>=M?' (nächstes Blatt)':'')+'</li>').join('')+'</ul>'+
      '<div class="ei-b"><button type="button" class="btn" data-b="mein">Mein Übungsblatt erstellen</button></div>'+(los.length>M?'<p>Auf das Blatt kommen die ersten '+M+' Themen. Markiere sie danach mit „Kann ich“, dann kommen beim nächsten Blatt die übrigen dran.</p>':'')+'</div>'
     :'<p>'+(da===L.length?'Du hast nichts zum Üben markiert.':'Markiere Aufgaben mit „Noch üben“, dann entsteht hier dein eigenes Übungsblatt.')+'</p>')+
    liste('Das kannst du schon',mit(1))+liste('Das hattet ihr noch nicht',mit(2))+
    (ueTest?'<h3>Stimmt deine Einschätzung?</h3><p>Der kurze Test hat fünf Aufgaben.</p><div class="ei-b"><button type="button" class="btn o" data-b="test">Kurzen Test machen</button></div>':'');
}
const ueHin=()=>{if(schmal()&&ueS)$('ue').scrollIntoView();else scrollTo(0,0);$('ue').querySelector('h2').focus({preventScroll:true})};
function ueStart(){if(weg!=='u'){ueS=0;ueSeed=zufall();geh('u')}ueHin()}
$('zurUeb').onclick=ueStart;
$('ue').onclick=e=>{
  const s=e.target.closest('[data-s]'),b=e.target.closest('[data-b]');
  if(s){ueS=+s.dataset.s;uebersicht();ueHin()}
  else if(b&&b.dataset.b==='test')ueTest();
  else if(b)blattAus(MT.REIHENFOLGE.filter(id=>ueBereiche().includes(MT.byId[id].block)&&ueW(id)===0))
};
