const PXMM=96/25.4, CAP=258;
const meas=document.createElement('div');meas.className='show-lsg';meas.style.cssText='position:absolute;left:-9999px;top:0;visibility:hidden';
meas.innerHTML='<div class="pg" style="height:auto"><div class="fd" id="mF" style="height:auto"><div class="ls" id="mL" style="position:static;padding:2.2mm 2mm 2mm 3mm"></div></div><div class="ct" id="mC" style="position:static;width:170mm;height:auto"></div></div>';
document.body.appendChild(meas);
/* Breite einer Aufgabenzeile (Grundlagen): passt sie nicht in 40 mm, steht die Gruppe in zwei Spalten */
function qwid(html){const c=$('mC');c.innerHTML='<div class="g4"><div><div class="tq" style="display:inline-flex;white-space:nowrap">'+html+'</div></div></div>';const w=c.querySelector('.tq').getBoundingClientRect().width/PXMM;c.innerHTML='';return w}
function measure(html,wmm,gl){const f=$('mF'),l=$('mL');f.style.width=wmm+'mm';f.classList.toggle('gf',!!gl);l.innerHTML=html;return {h:l.offsetHeight/PXMM,w:l.scrollWidth/PXMM}}
const c5=x=>Math.ceil(x/5)*5;
