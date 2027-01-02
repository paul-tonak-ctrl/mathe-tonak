/* „Heute üben“ auf der Themenseite: eine Aufgabe, dann die Lösung, dann „Kann ich“ oder „Noch üben“. Alles andere auf der Seite ist solange ausgeblendet.
   Bei der Probeklassenarbeit stehen erst alle Aufgaben ohne Lösung da, nach „Abgeben“ alle Lösungen.
   Braucht UE (shared/uebersicht.js), MTM, MTHT, MTKA, THEMA, BASE, DIFF und st. Aussehen in shared/merken.css */
const heute=MTHT.lese(location.search);
if(heute){
  const {P,e,probe}=heute,schreibt=probe&&probe.k!==null,nr=schreibt?probe.k:e.length,x=P[nr],b=x&&x.t===THEMA&&UE.typ(x.typ),raus=BASE+(probe?'klassenarbeit/':'mein-bereich/');
  if(!b)location.replace(raus);
  else{
    const vorher=st.d;st.d=x.d;                                            // die eigene Einstellung bleibt, wie sie war
    const A=UE.aufgabe(x.typ,x.z,true),loesung=A.loesung();st.d=vorher;
    const mittel=MT.mitTr?MT.mitTr(x.typ,x.d)?'Taschenrechner'+(THEMA===4?' (auf DEG stellen)':''):'ohne Taschenrechner':THEMA===5?'Taschenrechner (auf RAD stellen)':(st.tr?'mit':'ohne')+' Taschenrechner';
    const m=document.createElement('main'),letzte=nr===P.length-1;m.className='ei he';
    // Beim Schreiben ohne Namen des Aufgabentyps: „pq-Formel“ wäre schon ein Tipp
    m.innerHTML=`<div class="ei-k he-k"><b>${schreibt?'Probeklassenarbeit':(probe?'Lösung ':'Aufgabe ')+(nr+1)+' von '+P.length}</b>${schreibt?'<span id="heZ"></span>':''}<a class="btn o" href="${raus}">Beenden</a></div><progress max="${P.length}" value="${nr}" aria-hidden="true"></progress><h2 tabindex="-1">${schreibt?`Aufgabe ${nr+1} von ${P.length}`:KM(b.name)}</h2><p class="ei-a">${schreibt?'':esc(MTC.thema(THEMA).titel)+' · '}${DIFF[x.d]} · ${mittel}</p>`+
      `<div class="ue-a"><div class="ei-t">${A.frage}</div>${A.bild}</div>`+
      '<div id="heV">'+(schreibt?`<p class="ei-h">${letzte?'Das ist die letzte Aufgabe. Nach dem Abgeben siehst du die Lösungen.':'Löse die Aufgabe auf Papier.'}</p><div class="ei-b"><button type="button" class="btn">${letzte?'Abgeben':'Weiter'}</button>${nr?'<button type="button" class="btn o">Zurück</button>':''}</div>`
        :'<p class="ei-h">Löse die Aufgabe auf Papier. Vergleiche danach mit der Lösung.</p><div class="ei-b"><button type="button" class="btn">Lösung ansehen</button></div>')+'</div>'+
      '<div id="heL" hidden><h3 tabindex="-1">Lösung</h3><div class="ue-a"><div class="out"></div></div><h3>Hat es geklappt?</h3><div class="ei-b"><button type="button" class="btn" data-w="1">Kann ich</button><button type="button" class="btn o" data-w="0">Noch üben</button></div></div>';
    let sicher=!probe;                                                     // eine Probeklassenarbeit ist nach „Beenden“ weg, deshalb wird einmal nachgefragt
    m.querySelector('.he-k a').onclick=k=>{k.preventDefault();if(!sicher){sicher=true;k.target.textContent='Wirklich beenden?';return}location.replace(k.target.href)};         // jeder Schritt ersetzt den vorigen: „Zurück“ im Browser führt immer zu „Mein Bereich“ oder „Klassenarbeit“
    document.body.classList.add('heute');document.querySelector('.wrap').after(m);scrollTo(0,0);m.querySelector('h2').focus({preventScroll:true});
    const zeigLoesung=()=>{const o=$('heL').querySelector('.out');$('heV').hidden=true;$('heL').hidden=false;o.innerHTML=loesung;A.danach(o)};
    if(schreibt){
      const zeit=()=>{const r=probe.bis-Date.now()/6e4;$('heZ').textContent=r>=2?`Noch ${Math.floor(r)} Minuten`:r>0?'Noch 1 Minute':'Zeit ist um, rechne ruhig fertig'};zeit();setInterval(zeit,5000);
      const [vor,zurueck]=$('heV').querySelectorAll('button'),geh=k=>location.replace(MTHT.adresse(BASE,P,'',{k,bis:probe.bis}));
      vor.onclick=()=>geh(letzte?null:nr+1);if(zurueck)zurueck.onclick=()=>geh(nr-1);
    }else if(probe)zeigLoesung();
    else $('heV').querySelector('button').onclick=()=>{zeigLoesung();$('heL').querySelector('h3').focus()};
    $('heL').addEventListener('click',k=>{
      const w=k.target.closest('[data-w]');if(!w)return;
      // Kommt ein Aufgabentyp in der Probe mehrmals vor, reicht einmal „Noch üben“
      const gut=+w.dataset.w&&!(probe&&P.some((y,i)=>i<nr&&y.t===x.t&&y.typ===x.typ&&y.d===x.d&&e[i]==='0'))?1:0;
      MTM.ergebnis([[x.typ,x.d,gut]]);MTKA.geuebt(x,MTM.heute());location.replace(MTHT.adresse(BASE,P,e+w.dataset.w,probe));
    });
  }
}
if(!heute||document.body.classList.contains('heute'))document.documentElement.classList.remove('gleich');
