/* Blatt öffnen: "3-482193" (oder nur "482193" für dieses Thema); Nummern anderer Themen führen zu deren Seite */
function openNr(raw){
  const p=MTC.parseNr(raw);
  if(!p)return 'Bitte die Blattnummer eingeben, z. B. '+THEMA+'-482193.';
  if(p.id!==null&&p.id!==THEMA){const t=MTC.thema(p.id);
    if(t&&t.fertig){location.href=MTC.themaUrl(BASE,t,MTC.fmtNr(p.id,p.code,p.ver));return ''}
    return t?`Das Thema „${t.titel}“ ist noch in Arbeit.`:'Diese Blattnummer gibt es nicht.'}
  if(p.ver!==VER)return 'Diese Blattnummer gibt es nicht.';   // ältere Versionen: alten Generator nachladen (CLAUDE.md, Versionen)
  const s=MT.decode(p.code);if(!s)return 'Diese Blattnummer gibt es nicht.';
  st=s;controls();build();return 'Blatt #'+NR()+' geöffnet.';
}
$('fOpen').onsubmit=e=>{e.preventDefault();$('mOpen').textContent=openNr($('iCode').value)};
window.__mt={pdf:async m=>{const b=await makePDF(m);let s='';for(let i=0;i<b.length;i+=8192)s+=String.fromCharCode.apply(null,b.subarray(i,i+8192));return btoa(s)},set:o=>{st=Object.assign(st,o);controls();build()},view:m=>{view=m;controls();applyView()},st:()=>st};
MTC.themeCtl();controls();
/* Link mit Blattnummer (z. B. aus der Startseite oder einem QR-Code): ?nr=3-482193 öffnet genau dieses Blatt */
{const q=new URLSearchParams(location.search).get('nr');if(q){$('mOpen').textContent=openNr(q);history.replaceState(null,'',location.pathname)}}
if(!sheet)build();
(async()=>{try{if(window.claude&&claude.use){dl=await claude.use('downloads');}}catch(e){dl=null}
})();
