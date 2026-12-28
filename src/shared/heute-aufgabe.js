/* „Heute üben“ auf der Themenseite: eine Aufgabe, dann die Lösung, dann „Kann ich“ oder „Noch üben“. Alles andere auf der Seite ist solange ausgeblendet.
   Braucht UE (shared/uebersicht.js), MTM, MTHT, THEMA, BASE, DIFF und st. Aussehen in shared/merken.css */
const heute=MTHT.lese(location.search);
if(heute){
  const {P,e}=heute,x=P[e.length],b=x&&x.t===THEMA&&UE.typ(x.typ);
  if(!b)location.replace(BASE+'mein-bereich/');
  else{
    const vorher=st.d;st.d=x.d;                                            // die eigene Einstellung bleibt, wie sie war
    const A=UE.aufgabe(x.typ,x.z,true),loesung=A.loesung();st.d=vorher;
    const mittel=MT.mitTr?MT.mitTr(x.typ,x.d)?'Taschenrechner (auf DEG stellen)':'ohne Taschenrechner':THEMA===5?'Taschenrechner (auf RAD stellen)':(st.tr?'mit':'ohne')+' Taschenrechner';
    const m=document.createElement('main');m.className='ei he';
    m.innerHTML=`<div class="ei-k"><span>Heute üben · Aufgabe ${e.length+1} von ${P.length}</span><span>${DIFF[x.d]}</span></div><h2 tabindex="-1">${KM(b.name)}</h2><p class="ei-a">${esc(MTC.thema(THEMA).titel)} · ${mittel}</p>`+
      `<div class="ue-a"><div class="ei-t">${A.frage}</div>${A.bild}</div>`+
      '<div id="heV"><p class="ei-h">Löse die Aufgabe auf Papier. Vergleiche danach mit der Lösung.</p><div class="ei-b"><button type="button" class="btn">Lösung ansehen</button></div></div>'+
      '<div id="heL" hidden><h3 tabindex="-1">Lösung</h3><div class="ue-a"><div class="out"></div></div><h3>Hat es geklappt?</h3><div class="ei-b"><button type="button" class="btn" data-w="1">Kann ich</button><button type="button" class="btn o" data-w="0">Noch üben</button></div></div>'+
      `<p class="he-x"><a href="${BASE}mein-bereich/">Runde beenden</a></p>`;
    document.body.classList.add('heute');document.querySelector('.wrap').after(m);scrollTo(0,0);m.querySelector('h2').focus({preventScroll:true});
    $('heV').querySelector('button').onclick=()=>{
      const o=$('heL').querySelector('.out');$('heV').hidden=true;$('heL').hidden=false;o.innerHTML=loesung;A.danach(o);$('heL').querySelector('h3').focus();
    };
    $('heL').addEventListener('click',k=>{
      const w=k.target.closest('[data-w]');if(!w)return;
      MTM.ergebnis([[x.typ,x.d,+w.dataset.w]]);location.href=MTHT.adresse(BASE,P,e+w.dataset.w);
    });
  }
}
if(!heute||document.body.classList.contains('heute'))document.documentElement.classList.remove('gleich');
