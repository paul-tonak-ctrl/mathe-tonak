/* mathe-tonak · Leiste Üben, Verstehen, Testen, Meine Übersicht und Merkliste für Themen ohne eigene wege.js.
   „Verstehen“ entsteht aus dem, was die Hilfe schon weiß (helpView): Vorgehen, typischer Fehler, Beispiel in Schritten, Animation. „Testen“ gibt es, sobald das Thema antworten.js hat (shared/antworten.js), sonst steht dort „in Arbeit“.
   Die Seite bindet leiste-oben.html, leiste-pan.html und leiste-teile.html ein und nennt in LEI, was zum Thema gehört:
     uebersicht: ['A01', …]                  // Aufgaben zum Einschätzen, je Bereich die wichtigsten
     typen, bereiche                         // freiwillig, sonst MT.types und MT.blocks: [{ id, name, block }], { Nummer: Name }
     muster(id, seed)                        // freiwillig: Aufgabe, so wie helpView sie bekommt, sonst { t: MT.oneTask(…) }
     hilfe(x)                                // freiwillig: wie helpView, für „Verstehen“ und die Übersicht
     bild(typ, Stufe)                       // freiwillig: Bild (HTML) unter „So gehst du vor“ bei „Verstehen“
     wann: { 3: 'Text' }                     // freiwillig: je Bereich ein Absatz „Wann brauchst du das?“ für „Verstehen“
     ohneBild: ['S2', …]                     // freiwillig: leere Koordinatensysteme, die beim Einschätzen nicht helfen
     leer(x)                                 // freiwillig: Bild wie auf dem Blatt, auch mit leeren Achsen, für „Heute üben“
     blatt(id)                               // freiwillig: stellt st auf ein Blatt mit nur diesem Typ, sonst über choice
     gruppen()                               // freiwillig: [{ typ, n }] in der Reihenfolge der Überschriften auf dem Blatt
     ueBereiche()                            // freiwillig: Nummern der Bereiche für Übersicht und „Verstehen“
     gibt(id, d), key, unten                 // freiwillig: Gibt es den Typ in dieser Stufe? Name im localStorage, Knöpfe unter dem Blatt (merken.js)
   weg: p Übungsblatt, v Verstehen, t Testen, u Meine Übersicht. data-m an einem Element nennt die Bereiche, in denen es zu sehen ist. */
let weg='p';
const LT=(LEI.typen||MT.types).filter(t=>!t.aus),LTYP=new Map(LT.map(t=>[t.id,t])),LB=LEI.bereiche||MT.blocks;
const leGibt=(id,d)=>LTYP.has(id)&&(d===2||!LTYP.get(id).nurExperte)&&(!LEI.gibt||LEI.gibt(id,d));
const leAlle=[...new Set(LT.map(t=>t.block))].sort((a,b)=>a-b),leBereiche=LEI.ueBereiche||(()=>leAlle);
const leHilfe=LEI.hilfe||helpView,leMuster=LEI.muster||((id,seed)=>({t:MT.oneTask(id,st.d,seed)}));
/* breite Rechnungen etwas kleiner setzen statt seitlich scrollen */
const lePasst=el=>el.querySelectorAll('.sol').forEach(e=>{if(e.clientWidth&&e.scrollWidth>e.clientWidth)e.style.fontSize=Math.max(.7,.98*e.clientWidth/e.scrollWidth)+'em'});
/* nur Bild und Wertetabelle, ohne Tipps und leere Rechnung */
const leBild=html=>{const d=document.createElement('div');d.innerHTML=html;return [...d.querySelectorAll('.fig,table')].filter(f=>!f.parentNode.closest('.fig')).map(f=>f.outerHTML).join('')};
if(!MT.UEBERSICHT)var ueQuelle=()=>({
  bereich:b=>LB[b],typ:id=>LTYP.get(id),liste:LEI.uebersicht,folge:LT.map(t=>t.id),max:0,gibt:id=>leGibt(id,st.d),
  blatt:id=>{if(LEI.blatt)LEI.blatt(id);else{st.choice=LTYP.get(id).choice;st.seed=random()}},
  aufgabe:(id,seed,alles)=>{const x=leMuster(id,seed),v=leHilfe(x);return {frage:v.head,bild:alles&&LEI.leer?LEI.leer(x):!alles&&(LEI.ohneBild||[]).includes(id)?'':leBild(v.step(0,false)),
    loesung:()=>v.step(v.n,true),danach:o=>{if(v.shown)v.shown(v.n,true,o);lePasst(o)}}}
});
const ueBereiche=LEI.ueBereiche||(()=>leAlle.filter(b=>LEI.uebersicht.some(id=>LTYP.get(id).block===b&&leGibt(id,st.d)))),TS=typeof ANTWORTEN==='undefined'?null:MTAW.neu(MT,ANTWORTEN),ueTest=TS&&(()=>{teB=0;testN=5;geh('t');controls();if(!te.laeuft())te.null()});
/*@include shared/uebersicht.js*/

/* Verstehen: Bereich und Aufgabentyp wählen, dann Vorgehen und ein Beispiel in Schritten */
let leB=leAlle[0],leT=null,leV=null,leK=0;
const leTypen=()=>LT.filter(t=>t.block===leB&&leGibt(t.id,st.d)&&!(LT.some(x=>x.kern&&x.block===leB)&&!t.kern));
const leText=s=>s.split('\n').map(z=>KM(z)).join('<br>');
const leNeu=()=>{leV=leHilfe(leMuster(leT,zufall()));leK=0};
function verstehen(){if(!leBereiche().includes(leB))leB=leBereiche()[0];const L=leTypen();if(!L.some(t=>t.id===leT))leT=L[0].id;leNeu();leZeig()}
function leZeig(){
  const L=leTypen(),b=LTYP.get(leT),E=leV.expl;
  $('ve').innerHTML=`<h2>${esc(LB[leB])}</h2>${LEI.wann&&LEI.wann[leB]?`<h3>Wann brauchst du das?</h3>${LEI.wann[leB].split('\n').map(z=>'<p>'+KM(z)+'</p>').join('')}`:''}${L.length>1?`<div class="seg" role="group" aria-label="Aufgabentyp">${L.map(t=>`<button type="button" data-t="${t.id}" aria-pressed="${t.id===leT}">${esc(t.name)}</button>`).join('')}</div>`:''}`+
    (E.e&&E.e!==b.name+'.'?`<h3>Worum geht es?</h3><p>${leText(E.e)}</p>`:'')+
    `<h3>So gehst du vor</h3><ol>${E.s.map(s=>'<li>'+leText(s)+'</li>').join('')}</ol>${E.a?`<div class="ei-s"><b>Achtung:</b> ${leText(E.a)}</div>`:''}${LEI.bild&&LEI.bild(leT,st.d)?`<div class="out">${LEI.bild(leT,st.d)}</div>`:''}${leV.note?`<div class="out">${leV.note}</div>`:''}`+
    (leV.anim?`<h3>Animation</h3><p>${esc(leV.animT)}</p><div class="ei-b"><button type="button" class="btn o" data-b="film">Animation ansehen</button></div>`:'')+
    `<h3>Beispiel in Schritten</h3><div class="ei-t">${leV.head}</div><div id="vS"></div>`+
    `<h3>Und jetzt du</h3><div class="ei-b"><button type="button" class="btn o" data-b="blatt">Übungsblatt erstellen</button></div>`;
  leSchritt();
}
/* Knöpfe über der Rechnung: So bleiben sie beim Weiterklicken an ihrem Platz */
function leSchritt(){
  const n=leV.n,ende=leK>=n,o=$('vS');
  o.innerHTML=`<div class="satz" aria-live="polite">${leK?`<small>Schritt ${leK} von ${n}</small>${ende?'Fertig. Rechne jetzt selbst eine Aufgabe.':'Überlege zuerst selbst, was als Nächstes kommt.'}`:`<small>So fängst du an</small>${leText(leV.tip||leV.expl.s[0])}`}</div>`+
    `<div class="ei-b"><button type="button" class="btn o" data-b="zur"${leK?'':' disabled'}>Zurück</button>${ende?'':'<button type="button" class="btn" data-b="vor">Nächster Schritt</button>'}<button type="button" class="btn${ende?'':' o'}" data-b="neu">Anderes Beispiel</button></div>`+
    `<div class="out">${leV.step(leK,ende)}</div>`;
  const out=o.querySelector('.out');out.hidden=!out.textContent.trim()&&!out.querySelector('svg');
  lePasst(o);if(leV.shown)leV.shown(leK,ende,out);
}
$('ve').onclick=e=>{
  const b=e.target.closest('button');if(!b)return;const a=b.dataset.b,q=s=>$('ve').querySelector(s);
  if(b.dataset.t){leT=b.dataset.t;leNeu();leZeig();q(`[data-t="${leT}"]`).focus({preventScroll:true})}
  if(a==='film')MTH.film({title:leV.animT,anim:leV.anim});
  if(a==='vor'||a==='zur'){leK+=a==='vor'?1:-1;leSchritt();if(a==='vor')MTC.insBild($('vS'));(q(`#vS [data-b=${a}]:not(:disabled)`)||q(a==='vor'?'#vS [data-b=neu]':'#vS [data-b=vor]')).focus({preventScroll:true})}
  if(a==='neu'){leNeu();leZeig();(q('#vS [data-b=vor]')||q('#vS [data-b=neu]')).focus({preventScroll:true})}
  if(a==='blatt')blattZu(leT);
};
const erklaeren=id=>{leT=id;leB=LTYP.get(id).block;geh('v')};
if(!TS)$('teUeb').onclick=()=>ueStart();

/* Merkliste je Aufgabentyp und Schwierigkeit, nur auf dem Gerät */
if(!MT.UEBERSICHT)MTM.init({key:(LEI.key||MERK)+'-merkliste',gueltig:(typ,d)=>leGibt(typ,d),name:typ=>LTYP.get(typ).name,unten:LEI.unten,
  gruppen:()=>(LEI.gruppen?LEI.gruppen():sheet.groups.map((g,i)=>({typ:g.typ||g.items[0].typ,n:i+1}))).map(g=>({...g,typ:LTYP.has(g.typ)?g.typ:null,d:st.d,titel:LTYP.get(g.typ)?.name})),
  blatt:(typ,d)=>{st.d=d;blattZu(typ)}});

/* Testen: dieselben Aufgaben ohne Hilfe, das Ergebnis kommt in die Merkliste */
let teB=0,testN=5;
const teBereiche=()=>[...new Set(LT.map(t=>t.block))].filter(b=>TS.typen(b,st.d).length).sort((a,b)=>a-b);
const te=TS&&MTI.test({box:$('te'),KM,pruefe:TS.pruefe,loesung:a=>solHTML(a.t.sol),laeuft:ja=>{document.querySelector('.pan').inert=ja},
  titel:()=>`Test ${esc(teB?LB[teB]:MTC.thema(THEMA).titel)}: ${testN} Aufgaben`,
  kurz:'Rechne wie in einer Klassenarbeit auf Papier und tippe deine Ergebnisse ein. Hilfe gibt es hier nicht. Am Ende siehst du, was du schon kannst und was du noch üben solltest. Dein Ergebnis siehst nur du. Was du noch üben solltest, merkt sich dieses Gerät.',
  aufgaben:()=>TS.test(teB,st.d,testN,Math.random).map(a=>{const b=typeof vorBild==='function'?vorBild(a.t,MTH.figHTML):'',f=frage(a.q);return {...a,text:f,formel:b,kurz:f+b,hinweis:KM(a.hinweis)}}),
  thema:a=>LTYP.get(a.t.typ).name,blatt:a=>{st.d=a.d;blattZu(a.t.typ)},
  ergebnis:L=>MTM.ergebnis(L.filter(x=>x.stand!=='fast').map(x=>[x.a.t.typ,x.a.d,+(x.stand==='ok')])),
  danach:[['Erklärung ansehen',()=>geh('v')],['Weiter üben',()=>geh('p')]]});

/* aufgerufen von controls() */
function wegCtl(){
  seg('sWeg',['Üben','Verstehen','Testen','Meine Übersicht'],()=>'pvtu'.indexOf(weg),i=>i===3?ueStart():geh('pvt'[i]));
  if(TS){
    const B=[0,...teBereiche()];if(!B.includes(teB))teB=0;
    seg('sTw',B.map(b=>b?LB[b]:'Gemischt'),()=>B.indexOf(teB),i=>{teB=B[i];controls();te.null()});
    seg('sTn',['3','5','8'],()=>[3,5,8].indexOf(testN),i=>{testN=[3,5,8][i];controls();te.null()});
  }
  if(weg==='v')seg('sG',leBereiche().map(b=>LB[b]),()=>leBereiche().indexOf(leB),i=>{leB=leBereiche()[i];controls();verstehen()});
}
/* nach einer neuen Einstellung */
function wegZeig(){if(weg==='p')build();else if(weg==='u')uebersicht();else if(weg==='v')verstehen();else if(TS)te.null()}
function geh(w){
  if(w===weg)return;
  if(weg==='p'){MTH.close();if(w==='v'){const g=leNur();if(g){leT=g;leB=LTYP.get(g).block}}}
  weg=w;document.querySelectorAll('[data-m]').forEach(e=>e.hidden=!e.dataset.m.includes(w));
  const lauf=w==='t'&&TS&&(te.laeuft()||te.fertig());      // laufender Test und Ergebnis bleiben stehen
  document.querySelector('.pan').inert=!!(lauf&&te.laeuft());
  controls();if(!lauf)wegZeig();
  if(scrollY>200)scrollTo(0,0);
}
/* Ist das Blatt aus nur einem Aufgabentyp, zeigt „Verstehen“ gleich diesen */
function leNur(){const T=new Set((LEI.gruppen?LEI.gruppen():sheet.groups.map(g=>({typ:g.typ||g.items[0].typ}))).map(g=>g.typ));const t=[...T][0];return T.size===1&&LTYP.has(t)?t:null}
/* ?weg=uebersicht, verstehen oder testen öffnet gleich diesen Bereich, &typ=A01 oder &bereich=2 wählt bei „Verstehen“ die Aufgabe */
function wegStart(suche){
  const q=new URLSearchParams(suche),w={verstehen:'v',testen:'t',uebersicht:'u'}[q.get('weg')],t=q.get('typ'),b=+q.get('bereich');
  if(!w)return;
  if(w==='u')ueStart();else geh(w);
  if(w==='v'&&(LTYP.has(t)||leBereiche().includes(b))){if(LTYP.has(t)){leT=t;leB=LTYP.get(t).block}else leB=b;controls();verstehen()}
}
const AUF=location.search;
