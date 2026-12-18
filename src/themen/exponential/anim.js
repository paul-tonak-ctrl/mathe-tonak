/* Die vier Experimente verwenden eigene Beispiele. */
var MTA=(function(){
'use strict';
const fields=[
  [['Runde',0,4,1,0]],
  [['Schwelle',.5,8,.5,2],['Punkte (0) oder Kurve (1)',0,1,1,0],['Höchstens (0) oder unter (1)',0,1,1,0]],
  [['Vorfaktor a',-2,2,.25,1],['Basis b',.5,2,.25,2],['Verschiebung c',-2,2,.5,0]],
  [['Stelle x',-2,2,.25,0]]
];
const puzzles=[
  'Wann ist der blaue Wert zum ersten Mal mehr als doppelt so groß wie der orange?',
  'Wähle die Schwelle 2. Ändere nur das Vergleichszeichen. Warum verschiebt sich die erste passende Runde?',
  'Erzeuge eine fallende Kurve mit Startwert 3 und Asymptote y = 2.',
  'Welcher Punkt der Umkehrfunktion gehört zu P(2|4)? Sage die Koordinaten vor dem Verschieben voraus.'
];
// Je ein vollständiger Satz von Reglerwerten pro Vorführschritt.
const demos=[
  [[1],[2],[3],[4],[0]],
  [[2,0,1],[2,1,1],[2,1,0],[3,0,0],[2,0,0]],
  [[2,2,0],[2,.5,0],[2,.5,2],[-1,.5,2]],
  [[1],[2],[-1],[0]]
];
function model(i,values){
  if(i===0){
    const n=values[0],f=x=>2**x,g=x=>1+x;
    return {f,g,n,points:Array.from({length:n+1},(_,x)=>[x,f(x)])};
  }
  if(i===1){
    const [h,continuous,strict]=values,f=x=>8*.5**x;
    const points=Array.from({length:6},(_,x)=>[x,f(x)]);
    return {h,continuous,strict,f,points,first:points.findIndex(([,y])=>strict?y<h:y<=h)};
  }
  if(i===2){
    const [a,b,c]=values,f=x=>a*b**x+c;
    return {a,b,c,f,points:[[0,f(0)],[1,f(1)]]};
  }
  const u=values[0],v=2**u;
  return {u,v,points:[[u,v],[v,u]]};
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
  .experiment table{border-collapse:collapse;width:100%;margin-top:.6em;font-variant-numeric:tabular-nums}
  .experiment td,.experiment th{padding:3px;text-align:center;border:1px solid #b1c6df}
  .experiment .current{background:#dcecff;font-weight:700}
  @media(max-width:750px){.experiment{grid-template-columns:1fr;gap:8px}.experiment svg.ks{max-height:37vh}.experiment .desk{padding:10px}}
  </style><div class="experiment"><div class="stage"></div><div class="desk">
    <div class="formula"></div>${controls.map(([label,min,max,step,value])=>`<label class="exp-label">${label}<output></output><input type="range" min="${min}" max="${max}" step="${step}" value="${value}" aria-label="${label}"></label>`).join('')}
    <button class="btn o demo">Vormachen</button> <button class="btn o reset">Zurücksetzen</button>
    <div class="feedback" aria-live="polite"></div><b>Zum Nachstellen</b><p>${puzzles[i]}</p></div></div>`;
  const $=s=>el.querySelector(s),inputs=[...el.querySelectorAll('input')],outputs=el.querySelectorAll('output');
  function paint(){
    const z=model(i,values),blue='#0f408c',orange='#c04e12';
    const spec={x:{min:-4,max:5,box:2},y:{min:-7,max:7,box:2},
      graphs:[],points:z.points.map(([x,y])=>({x,y,col:blue})),lines:[]};
    let msg,formula;
    if(i===0){
      const {n,f,g}=z;
      spec.x={min:-.5,max:4.5,box:3};spec.y={min:-2,max:18,step:2,box:2};
      for(let j=0;j<=n;j++){
        spec.points.push({x:j,y:g(j),col:orange,mark:'x'});
        if(j)spec.lines.push({x1:j,y1:g(j-1),x2:j,y2:g(j),col:orange});
      }
      formula='Blau $y=f(x)=2^x$ · Orange $g(x)=1+x$';
      msg=`Runde ${n} · Blau ${f(n)} (mal 2), Orange ${g(n)} (plus 1). `+(n===1?'Was passiert in Runde 2?':'Wann stimmen beide Werte überein?');
    }else if(i===1){
      const {h,continuous,strict,first,f}=z;
      spec.x={min:-.5,max:5.5,box:3};spec.y={min:-1,max:9,box:2};
      spec.lines.push({y:h,col:orange,dash:true});
      if(continuous)spec.graphs.push({f,col:blue});
      else spec.points[first].col=orange;
      formula='$y=f(x)=8\\cdot 0{,}5^x$';
      msg=(strict?'Unter ':'Höchstens ')+num(h)+'. '+(continuous?
        'Die Kurve trifft die Linie bei x ≈ '+num(Math.log2(8/h))+'. '+(strict?'Der Treffpunkt zählt nicht mit.':'Der Treffpunkt zählt mit.'):
        `Erstmals in Runde ${first} mit ${num(f(first))}. `+(first?'Davor waren es '+num(f(first-1))+'.':'Schon der Startwert passt.'));
    }else if(i===2){
      const {a,b,c,f}=z;
      spec.graphs.push({f:x=>2**x,col:'#8994a1',dash:true},{f,col:blue});
      spec.lines.push({y:c,col:orange,dash:true});
      for(const x of [0,1])spec.lines.push({x1:x,x2:x,y1:c,y2:f(x),col:orange,w:5});
      formula='$y=f(x)=a\\cdot b^x+c$ · Grau $2^x$';
      msg=`Startwert ${num(a+c)}. Abstände zu y = ${num(c)} bei x = 0 und 1 sind ${num(Math.abs(a))} und ${num(Math.abs(a*b))}. `+(a===0||b===1?'Sonderfall einer konstanten Funktion.':'Der zweite Abstand ist das '+num(b)+'-Fache.');
    }else{
      const {u,v}=z;
      spec.x=spec.y={min:-2,max:5,box:2};
      spec.graphs.push({f:x=>2**x,col:blue},{f:x=>x>0?Math.log2(x):NaN,col:orange},{f:x=>x,dash:true});
      spec.lines.push({x1:u,y1:v,x2:v,y2:u,dash:true});
      spec.points[1].col=orange;
      formula='Blau $y=f(x)=2^x$ · Orange $y=\\log_2(x)$';
      msg=`P(${num(u)}|${num(v)}) wird zu Q(${num(v)}|${num(u)}). Die Spiegelachse ist y = x. Aus der waagerechten Asymptote y = 0 wird x = 0.`;
    }
    $('.stage').innerHTML=MTK.draw(spec).svg;
    if(i===0){
      const row=(name,fn)=>'<tr><th scope="row">'+name+'</th>'+[0,1,2,3,4].map(x=>
        '<td'+(x===z.n?' class="current"':'')+'>'+(name==='Runde'||x<=z.n?fn(x):'·')+'</td>').join('')+'</tr>';
      $('.stage').innerHTML+='<table aria-label="Werte je Runde">'+row('Runde',x=>x)+row('Mal 2',z.f)+row('Plus 1',z.g)+'</table>';
    }
    $('.formula').innerHTML=KM(formula);
    $('.feedback').textContent=msg;
    values.forEach((v,j)=>{inputs[j].value=v;outputs[j].textContent=num(v)});
  }
  const stops=demos[i];
  let step=0,frame;
  const stop=()=>{cancelAnimationFrame(frame);$('.demo').textContent='Vormachen'};
  inputs.forEach((input,j)=>input.oninput=()=>{stop();values[j]=Number(input.value);paint()});
  $('.reset').onclick=()=>{stop();step=0;Object.assign(values,initial);paint()};
  $('.demo').onclick=()=>{
    stop();
    const next=()=>{Object.assign(values,stops[step]);step=(step+1)%stops.length;paint()};
    if(i<2||matchMedia('(prefers-reduced-motion: reduce)').matches){next();return}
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
return {mount,model,demos,fields};
})();
if(typeof module!=='undefined')module.exports=MTA;
