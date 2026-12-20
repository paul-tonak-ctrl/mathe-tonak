/* Animationen mit shared/experiment.js: Knöpfe über dem Blatt; anim.js lädt erst beim ersten Klick. Braucht $, KM, MTH. */
const films=[...$('ani').querySelectorAll('button')];
let script;
function mount(el,i){
  if(!script)script=new Promise((ok,fail)=>{
    const s=document.createElement('script');s.src='anim.js';s.onload=ok;s.onerror=()=>{script=null;s.remove();fail()};document.head.appendChild(s);
  });
  return script.then(()=>{if(el.isConnected)MTA.mount(el,i,KM)});
}
films.forEach((b,i)=>b.onclick=()=>MTH.film({title:b.textContent,anim:el=>mount(el,i)}));
/* Über dem Blatt stehen nur die passenden Animationen, höchstens drei und am Laptop in einer Zeile; „Alle 9“ klappt den Rest auf.
   Reicht der Platz nicht oder ist alles aufgeklappt, steht der Schalter oben rechts neben der Überschrift (Klasse kopf).
   Die Seite liefert filmOf(t) -> Nummer des Knopfs oder -1. feste: Nummern zum gewählten Bereich, wichtigste zuerst; ohne sie (Gemischt, ein Aufgabentyp)
   zählen die Aufgaben auf dem Blatt, die häufigsten zuerst. sonst: falls keine Aufgabe eine Animation hat */
const alleBtn=document.createElement('button');let alleAuf=false,passend=[];
alleBtn.type='button';alleBtn.className='alle';$('ani').append(alleBtn);
function filmZeile(){
  const n=passend.length,zeig=k=>films.forEach((b,i)=>b.hidden=!alleAuf&&!passend.slice(0,k).includes(i));
  alleBtn.hidden=n===films.length;alleBtn.setAttribute('aria-expanded',alleAuf);
  alleBtn.textContent=alleAuf?'Weniger':'Alle '+films.length;alleBtn.setAttribute('aria-label',alleAuf?'Weniger Animationen anzeigen':`Alle ${films.length} Animationen anzeigen`);
  const eng=()=>alleBtn.offsetTop>films.find(b=>!b.hidden).offsetTop+20||films.findLast(b=>!b.hidden).offsetTop>films.find(b=>!b.hidden).offsetTop+20;
  $('ani').classList.toggle('kopf',alleAuf);zeig(n);
  if(alleAuf||alleBtn.hidden)return;
  for(let k=n-1;k>1&&eng();k--)zeig(k);
  $('ani').classList.toggle('kopf',eng());
}
function filmWahl(feste,sonst){
  const z=new Map;
  for(const g of sheet.groups)for(const i of new Set(g.items.map(filmOf)))if(i>=0)z.set(i,(z.get(i)||0)+1);
  passend=feste||[...z.keys()].sort((a,b)=>z.get(b)-z.get(a)).slice(0,3);
  if(!passend.length)passend=sonst;
  filmZeile();
}
alleBtn.onclick=()=>{alleAuf=!alleAuf;filmZeile()};
addEventListener('resize',filmZeile);
