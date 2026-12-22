/* Quadratische Funktionen · Wege: Üben (auf Papier, am Bildschirm) · Verstehen · Testen. Aufbau wie bei „Gleichungen lösen“.
   weg: v verstehen, p auf Papier, b am Bildschirm, t testen. data-m an einem Element nennt die Wege, in denen es zu sehen ist.
   Läuft in der Seite und nutzt deren st, figure, helpFig, solHTML, text, films, mount, filmOf, controls und build */
let weg='p',uebWeg='p',testN=5,wb=0,wt=null;      // wb, wt: Bereich und Aufgabentyp am Bildschirm und im Test (null = alle Typen)
const zufall=()=>Math.floor(Math.random()*1e6),$v=s=>$('ve').querySelector(s);
/* Zeilen, die nur aus einer Formel bestehen, stehen groß für sich */
const frage=q=>q.split('\n').map(z=>/^\$[^$]*\$\.?$/.test(z)?`<span class="ff">${KM(z.replace(/\.$/,''))}</span>`:`<span class="fz">${KM(z)}</span>`).join('');
const aufgabe=(t,hilfe)=>{
  const a=MTQ.aufgabe(t),D=MTQ.TYP[t.typ],s=hilfe&&skizzeZu(t),bild=s?MTH.figHTML(s.svg):t.graph?MTH.figHTML(figure(t,false).svg):t.table&&t.table.filled?MTH.figHTML('',null,tableHTML(t)):'';
  return {...a,t,tr:st.tr,d:MTV.stufe(t.typ,st.d),text:frage(a.q),formel:bild,kurz:frage(a.q)+bild,
    hinweis:(/^(C01|E13|G01|B0[12567]|C06|E01|F01)$/.test(t.typ)?'Trage deine Antwort ein.':'Rechne auf Papier und tippe dein Ergebnis ein.')+(a.hinweis?' '+KM(a.hinweis):'')+(st.tr&&st.d===2&&D.menge?' Runde auf zwei Nachkommastellen, wenn das Ergebnis nicht glatt ist.':'')+(wt&&D.max<st.d?` Diese Aufgaben gibt es am Bildschirm nur bis ${DIFF[D.max]}.`:'')};
};
const wahl=()=>wt||wb, wahlName=()=>wt?MT.byId[wt].name:wb?MT.blocks[wb]:'Quadratische Funktionen';
/* Lösungsweg mit einem Satz zu jedem Schritt, dieselben Sätze wie bei „Verstehen“ */
const wegHTML=t=>{let a=0;return MTV.schritte(t).map(s=>{const z=t.sol.slice(a,s.bis);a=s.bis;return `<div class="ls"><p>${KM(s.satz)}</p>${solHTML(z)}</div>`}).join('')};
const teile={KM,pruefe:(a,n,ein)=>MTQ.pruefe(a.t,a.d,a.tr,n,ein),loesung:a=>helpFig(a.t,true)+wegHTML(a.t)};
let letzte='';      // am Bildschirm nicht zweimal dieselbe Aufgabe hintereinander
const ei=MTI.start({...teile,box:$('ei'),neu:()=>{let t;for(let k=0;k<20;k++){t=MTQ.testAufgaben(wahl(),st.d,st.tr,1,zufall())[0];if(wt?t.q+JSON.stringify(t.giv)!==letzte:t.typ!==letzte.slice(0,3))break}letzte=wt?t.q+JSON.stringify(t.giv):t.typ;return aufgabe(t,true)}});
/* Übungsblatt nur mit diesem Aufgabentyp */
let testBlatt=-1;      // vom Testergebnis aus geöffnet: Das Ergebnis bleibt stehen, bis etwas anderes gewählt wird
const blattZu=id=>{delete st.previous;delete st.wahl;st.choice=MT.byId[id].choice;st.seed=random();blattAuf()};
/* Ein Blatt aus mehreren Kerntypen, das Grundlegende zuerst. Höchstens MAXWAHL Themen, sonst wird es zu lang */
const blattAus=ids=>{
  const l=MT.REIHENFOLGE.filter(id=>ids.includes(id)).slice(0,MT.MAXWAHL);if(l.length<2)return blattZu(l[0]);
  delete st.previous;st.choice=0;st.wahl=l;st.c=Math.max(0,MT.CNT.findLastIndex(n=>n<=2*l.length));st.seed=random();blattAuf();
};
/* Am Handy stehen die Einstellungen über dem Blatt: dann gleich zum Blatt springen */
const schmal=()=>innerWidth<=900;
const blattAuf=()=>{if(weg==='p'){controls();build()}else geh('p');if(schmal())document.querySelector('main .bar').scrollIntoView();else scrollTo(0,0)};
const te=MTI.test({...teile,box:$('te'),titel:()=>`Test ${esc(wahlName())}: ${testN} Aufgaben`,
  kurz:'Rechne wie in einer Klassenarbeit auf Papier und tippe deine Ergebnisse ein. Hilfe gibt es hier nicht. Am Ende siehst du, was du schon kannst und was du noch üben solltest. Dein Ergebnis siehst nur du. Was du noch üben solltest, merkt sich dieses Gerät.',
  aufgaben:()=>MTQ.testAufgaben(wahl(),st.d,st.tr,testN,zufall()).map(t=>aufgabe(t,false)),thema:(a,f)=>MTQ.ueben(a.t,a.d,f),ergebnis:L=>MTM.ergebnis(L.filter(x=>x.stand!=='fast').map(x=>[x.a.t.typ,x.a.d,+(x.stand==='ok')])),blatt:a=>{st.d=a.d;blattZu(a.t.typ);testBlatt=st.choice},laeuft:ja=>{document.querySelector('.pan').inert=ja},
  danach:[['Erklärung ansehen',()=>{vB=wb;vT=wt||MTV.typen(wb||1)[0];geh('v')}],['Weiter üben',()=>geh('b')]]});

/* Verstehen: Überblick „Was ist dein erster Schritt?“ oder ein Aufgabentyp mit Beispiel in Schritten */
let vB=0,vT='B07',vt=null,vs=null,vk=0,vq=null;
const absatz=t=>t.split('\n').map(z=>'<p>'+KM(z)+'</p>').join('');
const beispiel=()=>{vt=MTV.eine(vT,MTV.stufe(vT,st.d),st.tr,zufall());vs=MTV.schritte(vt);vk=0};
function verstehen(){if(vB){if(MT.byId[vT].block!==vB&&!MTV.typen(vB).includes(vT))vT=MTV.typen(vB)[0];beispiel();typZeig()}else{if(!vq)vq=MTV.frage(st.d,Math.random);planZeig()}}
function planZeig(){
  const r=vq.a,ok=r&&r.ok;
  $('ve').innerHTML='<h2>Was ist gesucht, was ist der erste Schritt?</h2><p>Bei quadratischen Funktionen gibt es nur wenige Fragen. Lies zuerst, was gesucht ist. Dann weißt du, wie du anfängst. Klicke auf eine Zeile für die Erklärung.</p><ol class="ve-p q">'+
    MTV.PLAN.map((p,i)=>`<li><button type="button" data-v="${i}"><span>${KM(p.f)}</span><b>${KM(p.s)}</b></button></li>`).join('')+'</ol>'+
    '<h3>Probiere es aus</h3><p>Was ist bei dieser Aufgabe der erste Schritt? Du musst nicht rechnen.</p><div class="ei-t ve-q">'+frage(vq.q)+'</div><div class="seg">'+
    MTV.PLAN.map((p,i)=>`<button type="button" data-q="${i}" aria-pressed="${vq.g===i}"${ok?' disabled':''}>${KM(p.k)}</button>`).join('')+'</div><div class="ei-r" aria-live="polite">'+
    (!r?'':ok?'<p class="ei-ok">Richtig!</p><div class="ei-x">'+absatz(r.text)+'</div>':'<div class="ei-s">'+absatz(r.text)+'</div>')+
    '</div><div class="ei-b"><button type="button" class="btn'+(ok?'':' o')+'" data-b="rate">'+(ok?'Nächste Aufgabe':'Andere Aufgabe')+'</button></div>'+
    '<h3>Animationen</h3><p>Hier siehst du, wie sich Parabeln verändern und wo die Regeln herkommen.</p><div class="ei-b">'+films.map((b,i)=>`<button type="button" class="btn o" data-f="${i}">${esc(b.textContent)}</button>`).join('')+'</div>';
}
function typZeig(){
  const b=MT.byId[vT],d=MTV.stufe(vT,st.d),k=KASTEN[vT],s=typeof k==='function'?k(d,st.tr):k,f=filmOf(vt),tippt=!!MTQ.TYP[vT];
  const knoepfe=kern=>MTV.typen(vB).filter(id=>MT.byId[id].kern===kern).map(id=>`<button type="button" data-t="${id}" aria-pressed="${id===vT}">${KM(MT.byId[id].name)}</button>`).join('');
  $('ve').innerHTML=`<h2>${esc(MT.blocks[vB])}</h2><div class="seg" role="group" aria-label="Aufgabentyp">${knoepfe(true)}</div>${knoepfe(false)&&`<details class="fein"${b.kern?'':' open'}><summary>Weitere Aufgaben</summary><div class="seg" role="group" aria-label="Weitere Aufgaben">${knoepfe(false)}</div></details>`}`+
    `<h3>So gehst du vor</h3><ol>${s.map(x=>'<li>'+KM(x)+'</li>').join('')}</ol><div class="ei-s"><b>Achtung:</b> ${KM(b.trap)}</div>`+
    (f<0?'':`<div class="ei-b"><button type="button" class="btn o" data-f="${f}">Animation ansehen: ${esc(films[f].textContent)}</button></div>`)+
    `<h3>Beispiel in Schritten</h3><div class="ei-t">${frage(aufgabentext(vt))}</div><div id="vS"></div>`+
    `<h3>Und jetzt du</h3><div class="ei-b"><button type="button" class="btn o" data-b="blatt">Übungsblatt erstellen</button>${tippt?'<button type="button" class="btn o" data-b="ueben">Am Bildschirm üben</button><button type="button" class="btn o" data-b="test">Test machen</button>':''}</div>`;
  schrittZeig();
}
function schrittZeig(){
  const n=vs.length,ende=vk>=n-1;
  $('vS').innerHTML=`<div class="satz" aria-live="polite"><small>Schritt ${vk+1} von ${n}</small>${KM(vs[vk].satz)}</div>`+
    `<div class="ei-b"><button type="button" class="btn o" data-b="zur"${vk?'':' disabled'}>Zurück</button>${ende?'':'<button type="button" class="btn" data-b="vor">Nächster Schritt</button>'}<button type="button" class="btn${ende?'':' o'}" data-b="neu">Anderes Beispiel</button></div>`+      // Knöpfe über der Rechnung: So bleiben sie beim Weiterklicken an ihrem Platz
    `<div class="out">${helpFig(vt,ende)}<div class="sol">${solHTML(vt.sol.slice(0,vs[vk].bis))}</div></div>`;
}
$('ve').onclick=e=>{
  const b=e.target.closest('button');if(!b)return;const a=b.dataset.b,D=b.dataset;
  if(D.v){vT=MTV.PLAN[+D.v].typ;vB=MTV.BLOCK(vT);controls();verstehen();scrollTo(0,0);return}
  if(D.t){vT=D.t;verstehen();$v(`[data-t=${vT}]`).focus({preventScroll:true});return}
  if(D.f){const i=+D.f;MTH.film({title:films[i].textContent,anim:el=>mount(el,i)});return}
  if(D.q){vq.g=+D.q;vq.a=MTV.antwort(vq,vq.g);planZeig();$v(vq.a.ok?'[data-b=rate]':`[data-q="${vq.g}"]`).focus({preventScroll:true});return}
  if(a==='rate'){const alt=vq.r;do vq=MTV.frage(st.d,Math.random);while(vq.r===alt);planZeig();$v('[data-q]').focus({preventScroll:true})}
  if(a==='vor'||a==='zur'){vk+=a==='vor'?1:-1;schrittZeig();($v(`#vS [data-b=${a}]:not(:disabled)`)||$v(a==='vor'?'#vS [data-b=neu]':'#vS [data-b=vor]')).focus({preventScroll:true})}
  if(a==='neu'){beispiel();typZeig();($v('#vS [data-b=vor]')||$v('#vS [data-b=neu]')).focus({preventScroll:true})}
  if(a==='test'||a==='ueben'){if(!te.laeuft()&&wt!==vT){wb=vB;wt=vT;te.null()}geh(a==='test'?'t':'b')}      // ein laufender Test bleibt stehen
  if(a==='blatt')blattZu(vT)
};

/* Übersicht: je Bereich ein Schritt mit drei Beispielaufgaben zum Einschätzen, am Ende ein eigenes Übungsblatt. Antworten landen in der Merkliste */
let ueSeed=zufall(),ueS=0;                                       // ueS: Schritt 0 bis 5, 6 = Ergebnis
const leer=t=>t.graph&&(t.graph.mode==='draw'||t.graph.blank);      // leeres Koordinatensystem zum Zeichnen: hier nicht nötig
const ueTyp=i=>MT.UEBERSICHT.filter(id=>MT.byId[id].block===i+1),ueW=id=>MTM.wert(id,st.d);
function ueNav(){
  $('ue').querySelector('.te-n').innerHTML=MT.blocks.slice(1).map((n,i)=>{const da=ueTyp(i).every(id=>ueW(id)!==null);
    return `<button type="button" data-s="${i}"${da?' class="da"':''}${i===ueS?' aria-current="step"':''} aria-label="${esc(n)}${da?', eingeschätzt':''}">${i+1}</button>`}).join('')+`<button type="button" class="erg" data-s="6"${ueS===6?' aria-current="step"':''}>Ergebnis</button>`;
}
function uebersicht(){
  const box=$('ue'),T={};
  if(ueS===6)box.innerHTML='<nav class="te-n" aria-label="Schritte der Übersicht"></nav><h2 tabindex="-1">Dein Ergebnis</h2><div class="ue-v"></div>';
  else box.innerHTML='<nav class="te-n" aria-label="Schritte der Übersicht"></nav><div class="ei-k"><span>Schritt '+(ueS+1)+' von 6 · '+DIFF[st.d]+'</span></div><h2 tabindex="-1">'+esc(MT.blocks[ueS+1])+'</h2>'+(ueS?'':'<p>Könntest du diese Aufgaben lösen? Du musst nichts ausrechnen, nur einschätzen.</p>')+
    ueTyp(ueS).map((id,k)=>{
      const b=MT.byId[id],t=T[id]=MT.oneTask(id,st.d,st.tr,ueSeed+997*k);
      return `<div class="ue-a" data-u="${id}"><h4>${KM(b.name)}</h4><div class="ei-t">${frage(aufgabentext(t))}</div>${leer(t)?'':helpFig(t,false)}<div class="mk-z" role="group" aria-label="${esc(b.name)}"></div><details><summary>Lösung ansehen</summary><div class="out"></div></details></div>`;
    }).join('')+'<div class="ei-b">'+(ueS?'<button type="button" class="btn o" data-s="'+(ueS-1)+'">Zurück</button>':'')+'<button type="button" class="btn" data-s="'+(ueS+1)+'">'+(ueS===5?'Zum Ergebnis':'Weiter')+'</button></div>';
  box.querySelectorAll('.ue-a').forEach(e=>{
    const id=e.dataset.u;MTM.knoepfe(e.querySelector('.mk-z'),{typ:id,d:st.d,titel:MT.byId[id].name},ueNav);
    e.querySelector('details').ontoggle=x=>{const o=x.target.querySelector('.out');if(!o.innerHTML){o.innerHTML=helpFig(T[id],true)+'<div class="sol">'+solHTML(T[id].sol)+'</div>';if(!skizzeZu(T[id],true))bind(T[id],o)}};
  });
  ueNav();if(ueS===6)ergebnis();
}
function ergebnis(){
  const L=MT.UEBERSICHT,mit=w=>MT.REIHENFOLGE.filter(id=>ueW(id)===w&&(L.includes(id)||w===0)),los=mit(0),da=L.filter(id=>ueW(id)!==null).length,M=MT.MAXWAHL;
  const liste=(name,l)=>l.length?'<h3>'+name+'</h3><p>'+l.map(id=>esc(MT.byId[id].name)).join(' · ')+'</p>':'';
  $('ue').querySelector('.ue-v').innerHTML='<p>Eingeschätzt: '+da+' von '+L.length+' Aufgaben, '+DIFF[st.d]+'</p>'+
    (los.length?'<div class="ei-x"><b>'+(los.length===1?'Dieses Thema übst':'Diese Themen übst')+' du noch</b><ul>'+los.map((id,i)=>'<li>'+esc(MT.byId[id].name)+(i>=M?' (nächstes Blatt)':'')+'</li>').join('')+'</ul>'+
      '<div class="ei-b"><button type="button" class="btn" data-b="mein">Mein Übungsblatt erstellen</button></div>'+(los.length>M?'<p>Auf das Blatt kommen die ersten '+M+' Themen. Markiere sie danach mit „Kann ich“, dann kommen beim nächsten Blatt die übrigen dran.</p>':'')+'</div>'
     :'<p>'+(da===L.length?'Du hast nichts zum Üben markiert.':'Markiere Aufgaben mit „Noch üben“, dann entsteht hier dein eigenes Übungsblatt.')+'</p>')+
    liste('Das kannst du schon',mit(1))+liste('Das hattet ihr noch nicht',mit(2))+
    '<h3>Stimmt deine Einschätzung?</h3><p>Der kurze Test hat fünf Aufgaben.</p><div class="ei-b"><button type="button" class="btn o" data-b="test">Kurzen Test machen</button></div>';
}
const ueHin=()=>{if(schmal()&&ueS)$('ue').scrollIntoView();else scrollTo(0,0);$('ue').querySelector('h2').focus({preventScroll:true})};
function ueStart(){if(weg!=='u'){ueS=0;ueSeed=zufall();geh('u')}ueHin()}
$('zurUeb').onclick=ueStart;
$('ue').onclick=e=>{
  const s=e.target.closest('[data-s]'),b=e.target.closest('[data-b]');
  if(s){ueS=+s.dataset.s;uebersicht();ueHin()}
  else if(b&&b.dataset.b==='test')kurzerTest();
  else if(b){blattAus(MT.REIHENFOLGE.filter(id=>ueW(id)===0))}
};

/* Einstellungen links, die nur zu diesen Wegen gehören; aufgerufen von controls() */
function wegWahl(){
  seg('sG',['Überblick',...MT.blocks.slice(1)],()=>vB,i=>{vB=i;controls();verstehen()});
  seg('sB2',MT.blocks,()=>wb,i=>{wb=i;wt=null;controls();frisch()});
  typWahl('2',wb?MTQ.typen(wb).map(id=>MT.byId[id]):[],wt&&MT.byId[wt],t=>{wt=t&&t.id;controls();frisch()});
  seg('sN',['3','5','8'],()=>[3,5,8].indexOf(testN),i=>{testN=[3,5,8][i];controls();te.null()});
}
function frisch(){if(weg==='u')uebersicht();else if(weg==='v'){vq=null;verstehen()}else if(weg==='b')ei.null();else te.null()}      // nach einer neuen Einstellung
function geh(w){
  if(w===weg)return;
  if(weg==='p'){
    MTH.close();
    if('bt'.includes(w)&&!te.laeuft()&&!(w==='t'&&te.fertig()&&st.choice===testBlatt)){const o=single(),b=Math.max(0,block());if(b!==wb||o){wb=b;wt=o&&MTQ.TYP[o.id]?o.id:null;if(te.fertig())te.null()}}      // Bereich vom Blatt übernehmen
  }
  weg=w;document.querySelectorAll('[data-m]').forEach(e=>e.hidden=!e.dataset.m.includes(w));
  document.querySelector('.pan').inert=w==='t'&&te.laeuft();                  // ein laufender Test bleibt stehen, wenn man kurz woanders hingeht
  wegCtl();controls();
  if(w==='p')build();else if(w==='u')uebersicht();else if(w==='v')verstehen();else if(w==='b')ei.null();else if(!te.laeuft()&&!te.fertig())te.null();
  if(scrollY>200)scrollTo(0,0);
}
function kurzerTest(){geh('t');if(!te.laeuft()){wb=0;wt=null;testN=5;controls();te.null()}}
function wegCtl(){
  if('pb'.includes(weg))uebWeg=weg;
  seg('sWeg',['Üben','Verstehen','Testen','Meine Übersicht'],()=>'pvtu'.indexOf(weg==='b'?'p':weg),i=>i===3?ueStart():geh([uebWeg,'v','t'][i]));
  seg('sUeb',['Auf Papier','Am Bildschirm'],()=>'pb'.indexOf(weg),i=>geh('pb'[i]));
}
/* ?weg=uebersicht, ?weg=verstehen, ?weg=bildschirm oder ?weg=testen öffnet gleich diesen Bereich, &bereich=1 bis 6 oder &typ=E07 wählt die Aufgaben */
function wegStart(suche){
  const q=new URLSearchParams(suche),w={verstehen:'v',bildschirm:'b',testen:'t',uebersicht:'u'}[q.get('weg')],b=+q.get('bereich'),t=q.get('typ');
  wegCtl();if(!w)return;
  if(MT.byId[t]&&MTV.BLOCK(t)){vT=t;vB=MTV.BLOCK(t)}else if(MT.blocks[b]&&b){vB=b;vT=MTV.typen(b)[0]}
  geh(w);
  if(w!=='v'&&(t||b)){wb=vB;wt=MTQ.TYP[t]?t:null;controls();frisch()}
}
