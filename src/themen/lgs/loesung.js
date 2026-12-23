/* Lösungswege der Gleichungssysteme als HTML. Einheitliches Bild (Paul, 23.12.2026): Name der Gleichung, x unter x, y unter y,
   = unter =, rechts die Umformung, dazwischen Trennstriche. Aufbau der Zeilen: siehe Kopf von gen.js.
   Die Seite liefert KM (Text mit $Formeln$) und K (Formel). alt = Lösungsweg aus Version 1, ohne Ausrichtung. */
const GLZEILE=/^(?:(I{1,3}'*|\$\([^$]*\)\$:) )?\$([^$]*=[^$]*)\$( stimmt(?: nicht)?)?$/;
/* Summanden einer Seite, Klammern bleiben zusammen: 2x-3\cdot (y+1) → 2x | -3\cdot (y+1) */
function glieder(t){
  const out=[];let k=0,a=0;
  for(let i=0;i<t.length;i++){
    if('({'.includes(t[i]))k++;else if(')}'.includes(t[i]))k--;
    else if(i>a&&!k&&'+-'.includes(t[i])){out.push(t.slice(a,i));a=i}
  }
  return out.concat(t.slice(a));
}
/* Gleichungsnamen mit Strichen im Satz als Formel: Einsetzen in II' */
const mitStrich=z=>z.split('$').map((t,i)=>i%2?t:t.replace(/\b(I{1,3})('+)/g,(m,n,p)=>'$\\text{'+n+'}'+p+'$')).join('$');
function solHTML(lines,alt=false){
  const alle=lines.flatMap(l=>l.split('\n'));
  if(alt||!alle.some(z=>GLZEILE.test(z)))return alle.map(z=>'<div>'+KM(z)+'</div>').join('');
  const n=alle.some(z=>/^I+'* \$[^$|]*z/.test(z))?3:2,G=1+n;                      // so viele Spalten links vom =
  const zelle=(von,bis,cls,h)=>`<span class="${cls}" style="grid-column:${von}/${bis}">${h}</span>`;
  const seite=(g,von,anz,links)=>g.length===1||g.length>anz?zelle(von,von+anz,links?'zr':'',K((links?'':'{}=')+g.join(''))):
    g.map((t,i)=>zelle(von+i,i===g.length-1?von+anz:von+i+1,links&&!i?'zr':'',K((links?'':i?'':'{}=')+(i?'{}':'')+t))).join('');
  const h=alle.map(z=>{
    if(z==='---')return '<i class="zs"></i>';
    const m=GLZEILE.exec(z);
    if(!m)return '<span class="zt">'+KM(mitStrich(z))+'</span>';
    const [gl,um]=m[2].split('\\quad'),i=gl.indexOf('=');
    return '<span class="zn">'+(m[1]?KM(mitStrich(m[1])):'')+'</span>'+seite(glieder(gl.slice(0,i)),2,n,true)+seite(glieder(gl.slice(i+1)),G+1,2,false)+
      (um||m[3]?zelle(G+3,G+4,'zu',um?K(um):m[3]):'');
  }).join('');
  return `<div class="gz lgz${n===3?' drei':''}" data-z="${alle.length}" style="--sp:${G+3}">${h}</div>`;
}
