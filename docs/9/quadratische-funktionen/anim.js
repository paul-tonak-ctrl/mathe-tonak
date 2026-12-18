/* Drei unabhängige Experimente. Alle Werte gehören zum Beispiel, nie zur aktuellen Aufgabe. */
var MTA = (function(){
'use strict';
const fields=[
  [['Faktor a',-2,2,.25,1],['Verschiebung d',-2,2,.5,0],['Höhe e',-3,3,.5,0]],
  [['Höhe n',-4,4,.25,0],['Steigung m',-2,2,.5,0]],
  [['Mitte des Fahrzeugs',-2.5,2.5,.25,0],['Breite',1,3,.5,2],['Höhe',1,4,.25,3]]
];
const puzzles=[
  'Stelle eine nach unten geöffnete Parabel mit S(1|2) ein. Beide markierten Punkte sollen eine halbe Einheit tiefer liegen.',
  'Verschiebe zuerst eine waagerechte Gerade, bis sie die Parabel berührt. Wie ändert sich die Lage bei Steigung 1?',
  'Schiebe das Fahrzeug nach rechts. Ab wann reicht die Höhe nicht mehr? Verkleinere dann seine Breite.'
];
function model(i,v){
  if(i===0){
    const [a,d,e]=v;
    return {f:x=>a*(x-d)**2+e,points:[d-1,d,d+1].map(x=>[x,a*(x-d)**2+e]),a,d,e};
  }
  if(i===1){
    const [n,m]=v,h=m/2,r=h*h+n+2, xs=r<0?[]:r===0?[h]:[h-Math.sqrt(r),h+Math.sqrt(r)];
    return {f:x=>x*x-2,g:x=>m*x+n,points:xs.map(x=>[x,m*x+n]),r};
  }
  const [u,w,H]=v,f=x=>4-x*x/4,left=u-w/2,right=u+w/2;
  return {f,points:[[left,f(left)],[right,f(right)]],H,left,right,space:Math.min(f(left),f(right))-H};
}
function mount(el,i,KM){
  const controls=fields[i], initial=controls.map(c=>c[4]),values=initial.slice();
  const num=x=>String(+x.toFixed(3)).replace('.',',');
  el.innerHTML=`<style>
  .experiment{display:grid;grid-template-columns: minmax(0,1.3fr) minmax(260px,1fr);gap:22px;align-items:center}
  .experiment svg.ks{width:100%!important;height:auto!important;max-height:65vh;display:block;margin:auto;background:white}
  .experiment .desk{background:#f1f6fc;color:#142d4b;border-radius:12px;padding:18px}
  .experiment .exp-label{display:block;font-weight:600;margin:.55em 0}
  .experiment output{float:right;font-variant-numeric:tabular-nums}
  .experiment input{display:block;width:100%;height:28px;accent-color:#2d69af}
  .experiment .feedback{min-height:6em;border-left:3px solid #2d69af;padding:6px 12px;margin:12px 0}
  .experiment .formula{min-height:2.5em}
  @media(max-width:750px){.experiment{grid-template-columns:1fr;gap:8px}.experiment svg.ks{max-height:37vh}.experiment .desk{padding:10px}}
  </style><div class="experiment"><div class="stage"></div><div class="desk">
    <div class="formula"></div>${controls.map(([label,min,max,step,value])=>`<label class="exp-label">${label}<output></output><input type="range" min="${min}" max="${max}" step="${step}" value="${value}" aria-label="${label}"></label>`).join('')}
    <button class="btn o demo">Vormachen</button> <button class="btn o reset">Zurücksetzen</button>
    <div class="feedback" aria-live="polite"></div><b>Zum Nachstellen</b><p>${puzzles[i]}</p></div></div>`;
  const $=s=>el.querySelector(s),inputs=[...el.querySelectorAll('input')],outputs=el.querySelectorAll('output');
  function paint(){
    const z=model(i,values),spec={x:{min:-4.5,max:4.5,box:2},y:{min:i===2?-1:-5,max:i===2?5:i===1?12:6,box:2,step:i===1?2:1},
      graphs:[{f:z.f,col:'#0f2a78'}],points:z.points.map(([x,y])=>({x,y})),lines:[]};
    let msg,formula;
    if(i===0){
      const {a,d,e}=z;
      spec.graphs.unshift({f:x=>x*x,col:'#929dad',dash:true});
      spec.lines.push({x:d,dash:true},{x1:d,y1:e,x2:d+1,y2:e},{x1:d+1,y1:e,x2:d+1,y2:e+a});
      formula='$f(x)=a(x-d)^2+e$';
      msg=a===0?'Für a = 0 entsteht eine waagerechte Gerade. Es gibt keinen eindeutigen Scheitel.':
        `S(${num(d)}|${num(e)}). Bei einem Schritt nach rechts oder links ändert sich die Höhe um ${num(a)}. Grau gestrichelt siehst du die Normalparabel.`;
    }else if(i===1){
      spec.graphs.push({f:z.g,col:'#bf4d14'});
      formula='$f(x)=x^2-2$, $g(x)=mx+n$';
      msg=(z.r<0?'Kein Schnittpunkt.':z.r===0?'Ein Berührpunkt.':'Zwei Schnittpunkte.')+' Der Ausdruck unter der Wurzel ist '+num(z.r)+'.';
    }else{
      const {left,right,H,space}=z,col=space<0?'#ab2b22':'#126958';
      spec.lines.push({x1:left,x2:right,y1:H,y2:H,col,w:6});
      for(const x of [left,right])spec.lines.push({x1:x,x2:x,y1:0,y2:H,col,w:6},{x1:x,x2:x,y1:H,y2:z.f(x),dash:true,col:'#bf4d14'});
      formula='$h(x)=4-0{,}25x^2$ · Maße in m';
      msg=space<0?'Zu hoch. Es fehlen ca. '+num(-space)+' m.':space===0?'Genau passend, ohne Spielraum.':'Freie Höhe an der engeren Ecke: ca. '+num(space)+' m.';
    }
    $('.stage').innerHTML=MTK.draw(spec).svg;
    $('.formula').innerHTML=KM(formula);
    $('.feedback').textContent=msg;
    values.forEach((v,j)=>{inputs[j].value=v;outputs[j].textContent=num(v)});
  }
  const stops=[[[1,1,0],[1,1,2],[-.5,1,2]], [[-2,0],[-3,0],[-2,1],[0,1]], [[1,2,3],[2,2,3],[2,1,2]]][i];
  let step=0,frame;
  const stop=()=>{cancelAnimationFrame(frame);$('.demo').textContent='Vormachen'};
  inputs.forEach((input,j)=>input.oninput=()=>{stop();values[j]=Number(input.value);paint()});
  $('.reset').onclick=()=>{stop();step=0;Object.assign(values,initial);paint()};
  $('.demo').onclick=()=>{
    stop();
    const next=()=>{Object.assign(values,stops[step]);step=(step+1)%stops.length;paint()};
    if(matchMedia('(prefers-reduced-motion: reduce)').matches){next();return}
    const from=values.slice(),start=performance.now();
    function draw(now){
      if(!el.isConnected||!el.closest('dialog[open]'))return;
      const t=Math.max(0,Math.min(1,(now-start)/900));
      values.forEach((v,j)=>{values[j]=from[j]+(stops[step][j]-from[j])*t*t*(3-2*t)});
      paint();
      if(t<1)frame=requestAnimationFrame(draw);else next();
    }
    frame=requestAnimationFrame(draw);
  };
  paint();
}
return {mount,model};
})();
if(typeof module!=='undefined')module.exports=MTA;
