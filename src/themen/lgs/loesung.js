/* Lösungswege der Gleichungssysteme als HTML. Einheitliches Bild (Paul, 23.12.2026): Name der Gleichung, x unter x, y unter y,
   = unter =, rechts die Umformung, dazwischen Trennstriche. Aufbau der Zeilen: siehe Kopf von gen.js.
   „§ …“ ist ein erklärender Satz zwischen den Schritten (am Bildschirm).
   Die Seite liefert KM (Text mit $Formeln$) und K (Formel). alt = Lösungsweg aus Version 1, ohne Ausrichtung. */
const GLZEILE=/^(?:(I{1,3}'*|\$\([^$]*\)\$:) )?\$([^$]*(?:=|\\neq)[^$]*)\$( stimmt(?: nicht)?)?$/;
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
  if(alt||!alle.some(z=>GLZEILE.test(z)))return alle.map(z=>z[0]==='§'?'<div class="satz">'+KM(mitStrich(z.slice(2)))+'</div>':'<div>'+KM(z)+'</div>').join('');
  const drei=alle.some(z=>/^I+'* \$[^$|]*z/.test(z)),n=drei?3:2;                   // so viele Spalten links vom =
  /* Jede Gleichung steht eng zusammen, nur = steht unter = (Paul, 24.12.2026). Spalten für x, y und z gibt es nur
     innerhalb eines Systems, also bei Gleichungen mit Namen direkt untereinander: ein eigenes Raster (.zb) über diese Zeilen. */
  const teile=alle.map(z=>{
    const m=z==='---'?null:GLZEILE.exec(z);
    if(!m)return null;
    const [gl,um]=m[2].split('\\quad'),i=gl.search(/=|\\neq/);
    return {name:m[1],g:glieder(gl.slice(0,i)),links:gl.slice(0,i),rechts:gl.slice(i),um:um?K(um):m[3]||''};
  });
  const zelle=(cls,r,h)=>`<span class="${cls}" style="grid-row:${r}">${h}</span>`;
  const spalten=(t,r)=>t.g.length===1||t.g.length>n?`<span style="grid-area:${r}/1/${r+1}/-1">${K(t.links)}</span>`:
    t.g.map((x,i)=>`<span style="grid-area:${r}/${i+1}/${r+1}/${i===t.g.length-1?n+1:i+2}">${K((i?'{}':'')+x)}</span>`).join('');
  let h='';
  alle.forEach((z,k)=>{
    const t=teile[k],r=k+1;
    if(z==='---'){h+=`<i class="zs" style="grid-row:${r}"></i>`;return}
    if(!t){h+=z[0]==='§'?zelle('zt satz',r,KM(mitStrich(z.slice(2)))):zelle('zt',r,KM(mitStrich(z)));return}
    if(t.name)h+=zelle('zn',r,KM(mitStrich(t.name)));
    if(!t.name||!teile[k-1]?.name){
      let e=k+1;if(t.name)while(teile[e]?.name)e++;
      h+=e-k>1?`<div class="zb" style="grid-row:${r}/${e+1};--n:${n}">${teile.slice(k,e).map((u,i)=>spalten(u,i+1)).join('')}</div>`:zelle('zr',r,K(t.links));
    }
    h+=zelle('ze',r,K('{}'+t.rechts));
    if(t.um)h+=zelle('zu',r,t.um);
  });
  return `<div class="gz lgz${drei?' drei':''}" data-z="${alle.length}">${h}</div>`;
}
