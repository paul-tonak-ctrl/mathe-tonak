/* Lineare Gleichungssysteme · Bereiche der Seite: p Übungsblatt, b am Bildschirm, v Verstehen, t Testen, u Meine Übersicht. data-m an einem Element nennt die Bereiche, in denen es zu sehen ist.
   Läuft in der Seite und nutzt deren st, system, skizzeL, helpGraph, solHTML, controls und build */
let weg='p',uebWeg='p',testN=5,wb=0,wt=null;      // wb, wt: Bereich und Aufgabentyp am Bildschirm und im Test (null = alle Typen), wb 'm' = „Das übst du noch“
const mein=()=>MTM.offen(st.d).filter(id=>MTLG.TYP[id]);
const ueBereiche=()=>[1,2,3,4,5],ueTest=()=>kurzerTest();
const aufgabentext=t=>t.q,aufgabeHTML=t=>system(t.q),skizzeZu=skizzeL,bind=bindGraph;
/* Ein leeres Koordinatensystem hilft am Bildschirm nicht: Gezeichnet wird auf Papier */
const helpFig=(t,fertig)=>{const s=skizzeL(t,fertig);return s?MTH.figHTML(s.svg):t.graph&&(fertig||t.graph.read)?helpGraph(t,fertig):''};
/*@include shared/uebersicht.js*/

/* Aufgabe zum Eintippen. Beim Üben hilft die Skizze, im Test gibt es sie nicht */
const aufgabe=(t,hilfe)=>{
  const a=MTLG.aufgabe(t),D=MTLG.TYP[t.typ],s=hilfe&&skizzeL(t),bild=s?MTH.figHTML(s.svg):t.graph&&t.graph.read?MTH.figHTML(picture(t,false)):'',q=system(a.q).replace(/<div>/g,'<span style="display:block">').replace(/<div/g,'<span').replace(/<\/div>/g,'</span>');      // steht in einem Absatz, dort sind keine <div> erlaubt
  return {...a,t,tr:st.tr,d:D.max===undefined?st.d:Math.min(st.d,D.max),text:q,formel:bild,kurz:q+bild,
    hinweis:(/^(B3|D1|E1)$/.test(t.typ)?'':(t.typ==='B1'?'Zeichne':'Rechne')+' auf Papier und tippe dein Ergebnis ein. ')+KM(a.hinweis)+(wt&&D.max<st.d?` Diese Aufgaben gibt es am Bildschirm nur bis ${DIFF[D.max]}.`:'')};
};
const wahl=()=>{if(wb==='m'&&!mein().length)wb=0;return wt||(wb==='m'?mein():wb)},wahlName=()=>wt?MT.byId[wt].name:wb==='m'?'„Das übst du noch“':wb?MT.blocks[wb]:'Lineare Gleichungssysteme';
/* Lösungsweg mit einem Satz zu jedem Schritt, dieselben Sätze wie bei „Verstehen“. Alles in einem Raster, damit = unter = steht */
const wegHTML=t=>{let a=0;return solHTML(MTV.schritte(t).map(s=>{const z=t.sol.slice(a,s.bis).join('\n'),tr=z.startsWith('---\n');a=s.bis;return (tr?'---\n':'')+'§ '+s.satz+'\n'+(tr?z.slice(4):z)}))};
const teile={KM:s=>KM(mitStrich(s)),pruefe:(a,n,ein)=>MTLG.pruefe(a.t,a.d,a.tr,n,ein),loesung:a=>helpFig(a.t,true)+wegHTML(a.t)};
let letzte='';      // am Bildschirm nicht zweimal dieselbe Aufgabe hintereinander
const ei=MTI.start({...teile,box:$('ei'),neu:()=>{let t;for(let k=0;k<20;k++){t=MTLG.testAufgaben(wahl()||MT.UEBERSICHT[zufall()%MT.UEBERSICHT.length],st.d,st.tr,1,zufall())[0];if((wt?t.q:t.typ)!==letzte)break}letzte=wt?t.q:t.typ;return aufgabe(t,true)}});
const te=MTI.test({...teile,box:$('te'),titel:()=>`Test ${wb==='m'&&!wt?'„Das übst du noch“':esc(wahlName())}: ${testN} Aufgaben`,
  kurz:'Rechne wie in einer Klassenarbeit auf Papier und tippe deine Ergebnisse ein. Hilfe gibt es hier nicht. Am Ende siehst du, was du schon kannst und was du noch üben solltest. Dein Ergebnis siehst nur du. Was du noch üben solltest, merkt sich dieses Gerät.',
  aufgaben:()=>MTLG.testAufgaben(wahl(),st.d,st.tr,testN,zufall()).map(t=>aufgabe(t,false)),thema:(a,f)=>MTLG.ueben(a.t,a.d,f),ergebnis:L=>MTM.ergebnis(L.filter(x=>x.stand!=='fast').map(x=>[x.a.t.typ,x.a.d,+(x.stand==='ok')])),blatt:a=>{st.d=a.d;blattZu(a.t.typ);testBlatt=st.choice},laeuft:ja=>{document.querySelector('.pan').inert=ja},
  danach:[['Erklärung ansehen',()=>{vMin=0;const m=wt||wb==='m'&&mein()[0];vB=m?MT.byId[m].block:wb==='m'?0:wb;if(vB)vT=m||MTV.typen(vB)[0];geh('v')}],['Weiter üben',()=>geh('b')]]});
let testBlatt=-1;      // vom Testergebnis aus geöffnet: Das Ergebnis bleibt stehen, bis etwas anderes gewählt wird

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
    `<h3>Und jetzt du</h3><div class="ei-b"><button type="button" class="btn o" data-b="blatt">Übungsblatt erstellen</button><button type="button" class="btn o" data-b="ueben">Am Bildschirm üben</button><button type="button" class="btn o" data-b="test">Test machen</button></div>`;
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
  if(a==='vor'||a==='zur'){vk+=a==='vor'?1:-1;schrittZeig();if(a==='vor')MTC.insBild($('vS'));($v(`#vS [data-b=${a}]:not(:disabled)`)||$v(a==='vor'?'#vS [data-b=neu]':'#vS [data-b=vor]')).focus({preventScroll:true})}
  if(a==='neu'){beispiel();typZeig();($v('#vS [data-b=vor]')||$v('#vS [data-b=neu]')).focus({preventScroll:true})}
  if(a==='test'||a==='ueben'){st.d=vD();if(!te.laeuft()&&wt!==vT){wb=vB;wt=vT;te.null()}geh(a==='test'?'t':'b')}      // ein laufender Test bleibt stehen
  if(a==='blatt'){st.d=vD();blattZu(vT)}
};

/* Einstellungen links, die nur zu diesen Bereichen gehören; aufgerufen von controls() */
function wegWahl(){
  wegCtl();
  seg('sG',['Überblick',...ueBereiche().map(b=>MT.blocks[b])],()=>vB,i=>{vB=i;controls();verstehen()});
  seg('sN',['3','5','8'],()=>[3,5,8].indexOf(testN),i=>{testN=[3,5,8][i];controls();te.null()});
  /* dieselben Gruppen wie beim Übungsblatt, nur ohne „Drei Variablen“ */
  if(!mein().length&&wb==='m')wb=0;
  const G=GRUPPEN.map((g,i)=>({...g,knoepfe:g.knoepfe.filter(k=>k[0]!==6).concat(!i&&mein().length?[['m','Das übst du noch']]:[])})),an=wt?MT.byId[wt].choice:wb,typ=i=>MT.types.find(t=>t.choice===i);
  $('sWas').innerHTML=G.map((g,i)=>(g.titel?`<h4 id="hE${i}">${esc(g.titel)}</h4>`:'')+`<div class="seg" id="sE${i}" role="group" ${g.titel?`aria-labelledby="hE${i}"`:'aria-label="Alle Bereiche"'}></div>`).join('');
  G.forEach((g,i)=>{
    seg('sE'+i,g.knoepfe.map(k=>k[1]),()=>g.knoepfe.findIndex(k=>k[0]===(wt&&MT.byId[wt].block!==3?wb:an)),j=>{const c=g.knoepfe[j][0],t=typ(c);wb=t?t.block:c;wt=t?t.id:null;controls();frisch()});
    g.knoepfe.forEach((k,j)=>$('sE'+i).children[j].classList.toggle('br',!!k[2]));
  });
}
function frisch(){if(weg==='u')uebersicht();else if(weg==='v'){vq=null;verstehen()}else if(weg==='b')ei.null();else te.null()}      // nach einer neuen Einstellung
const erklaeren=id=>{vT=id;vMin=0;vB=MT.byId[id].block;geh('v')};
/* Wer am Bildschirm übt und ein Thema aus „Das übst du noch“ anklickt, bleibt am Bildschirm */
function amBildschirm(typ){wb=MT.byId[typ].block;wt=typ;controls();frisch();if(MTC.schmal())$('ei').scrollIntoView()}
function kurzerTest(){geh('t');if(!te.laeuft()){wb=0;wt=null;testN=5;controls();te.null()}}
function wegCtl(){
  if('pb'.includes(weg))uebWeg=weg;
  seg('sWeg',['Üben','Verstehen','Testen','Meine Übersicht'],()=>'pvtu'.indexOf(weg==='b'?'p':weg),i=>i===3?ueStart():geh([uebWeg,'v','t'][i]));
  seg('sUeb',['Auf Papier','Am Bildschirm'],()=>'pb'.indexOf(weg),i=>geh('pb'[i]));
}
function geh(w){
  if(w===weg)return;
  if(weg==='p'){
    MTH.close();
    if('bt'.includes(w)&&!te.laeuft()&&!(w==='t'&&te.fertig()&&st.choice===testBlatt)){const o=single(),b=st.wahl&&mein().length?'m':Math.max(0,block())%6;if(b!==wb||(o&&o.kern?o.id:null)!==wt){wb=b;wt=o&&o.kern?o.id:null;if(te.fertig())te.null()}}      // Bereich vom Blatt übernehmen
  }
  weg=w;document.querySelectorAll('[data-m]').forEach(e=>e.hidden=!e.dataset.m.includes(w));
  document.querySelector('.pan').inert=w==='t'&&te.laeuft();                  // ein laufender Test bleibt stehen, wenn man kurz woanders hingeht
  controls();if(w==='p')build();else if(w==='u')uebersicht();else if(w==='v')verstehen();else if(w==='b')ei.null();else if(!te.laeuft()&&!te.fertig())te.null();
  if(w==='b'&&MTC.schmal())$('ei').scrollIntoView();else if(scrollY>200)scrollTo(0,0);
}
/* ?weg=uebersicht, verstehen, bildschirm oder testen öffnet gleich diesen Bereich, &bereich=1 bis 5 oder &typ=C3 wählt die Aufgaben */
function wegStart(suche){
  const q=new URLSearchParams(suche),w={verstehen:'v',bildschirm:'b',testen:'t',uebersicht:'u'}[q.get('weg')],b=+q.get('bereich'),t=q.get('typ');
  if(!w)return;
  if(MT.byId[t]?.kern){vT=t;vB=MT.byId[t].block}else if(ueBereiche().includes(b)){vB=b;vT=MTV.typen(b)[0]}
  geh(w);
  if('bt'.includes(w)&&vB){wb=vB;wt=MT.byId[t]?.kern?t:null;controls();frisch()}
}
