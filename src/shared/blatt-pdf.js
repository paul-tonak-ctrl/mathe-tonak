const fit=MTS.fitPages('pgwrap','pages');

/* ---------- PDF erzeugen ---------- */
let dl=null;
const pdfTitle=mode=>`mathe-tonak #${NR()} ${mode==='L'?'Lösung':'Aufgaben'}`;
function sheetHTML(mode){const prev=view;view=mode;applyView();const html=$('pages').innerHTML;view=prev;applyView();return html}
const makePDF=mode=>MTS.makePDF(sheetHTML(mode),mode,pdfTitle(mode),(i,n)=>$('dlNote').textContent=`PDF wird erstellt … Seite ${i+1} von ${n}`);
const PDF_MODE=%PDF%;   // eigene Website: echtes PDF · claude.ai-Vorschau: Druckdatei
const sheetDoc=mode=>MTS.sheetDoc(BASE,sheetHTML(mode),mode,pdfTitle(mode));
async function doPDF(mode,btn){
  if(!PDF_MODE){const name=`mathe-tonak_${NR()}_${mode==='L'?'Loesung':'Aufgaben'}.html`;
    if(!dl){$('dlNote').textContent='In dieser Vorschau ist Speichern nicht möglich.';return}
    try{await dl.save({filename:name,data:sheetDoc(mode)});$('dlNote').textContent='Vorschau-Version: Die Datei öffnet beim Öffnen den Druckdialog. Auf der eigenen Website gibt es stattdessen direkt ein PDF.'}
    catch(e){$('dlNote').textContent=e&&e.code==='declined'?'Abgebrochen.':'Speichern ging hier nicht.'}return}
  const name=`mathe-tonak_${NR()}_${mode==='L'?'Loesung':'Aufgaben'}.pdf`;
  btn.disabled=true;
  try{
    const bytes=await makePDF(mode);
    if(dl){await dl.save({filename:name,data:bytes});$('dlNote').textContent='PDF gespeichert: '+name;}
    else{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([bytes],{type:'application/pdf'}));a.download=name;document.body.appendChild(a);a.click();a.remove();$('dlNote').textContent='PDF erstellt: '+name;}
  }catch(e){$('dlNote').textContent=e&&e.code==='declined'?'Abgebrochen.':'Das PDF konnte nicht erstellt werden.';}
  finally{btn.disabled=false}
}
$('dlA').onclick=e=>doPDF('A',e.currentTarget);$('dlL').onclick=e=>doPDF('L',e.currentTarget);
