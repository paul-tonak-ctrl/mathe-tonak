// Skizze zum Riesenrad (S5): d und a am Rad sehen. Dreht wie im Einheitskreis, „mittlere Höhe, steigend“ liegt deshalb rechts.
function skizzeRad(t,fertig){
  if(t.ctx!=='rad')return null;
  const {C,z,t:T,hoch,strich,punkt,pfad}=MTZ,{max,min,p,x0}=t.giv,B=224,m=[170,130],R=72,o={c:C.rot,f:1,g:15},g={c:C.gruen,f:1},unten=x0>0;
  const oben=m[1]-R,tief=m[1]+R,start=unten?[m[0],tief]:[m[0]+R,m[1]];
  let h=pfad(`M170 130L150 ${B}M170 130L190 ${B}`,'#9aa5b3',3);
  for(let i=0;i<8;i++){const w=i*Math.PI/4;h+=strich(m[0],m[1],m[0]+R*Math.cos(w),m[1]+R*Math.sin(w),'#d5dbe4',1.5)}
  h+=`<circle cx="170" cy="130" r="${R}" fill="none" stroke="${C.blau}" stroke-width="4"/>`+pfad(`M6 ${B}H334`,C.boden,2.5);
  h+=strich(22,oben,170,oben,C.gruen,1.5,1)+hoch(22,oben,B,C.gruen)+T(31,146,z(max)+' m',g);
  h+=strich(170,tief,272,tief,C.gruen,1.5,1)+hoch(264,tief,B,C.gruen)+T(272,B-5,z(min)+' m',{...g,w:1});
  h+=strich(170,130,322,130,C.rot,1.5,1)+hoch(318,130,B,C.rot)+T(310,186,'d = '+(fertig?z((max+min)/2)+' m':'?'),{a:'end',...o,w:1});
  h+=strich(170,130,170,oben,C.rot,3)+T(166,114,'a = '+(fertig?z((max-min)/2)+' m':'?'),{a:'end',...o,g:14})+punkt(170,130,C.rot);
  h+=`<circle cx="${start[0]}" cy="${start[1]}" r="8" fill="${C.gruen}"/>`+T(unten?170:start[0]-12,unten?tief-13:start[1]+20,'Start',{a:unten?'middle':'end',...g,w:1});
  h+=pfad('M251 95A88 88 0 0 0 214 54M216 63L212 53L223 53',C.gruen)+T(330,32,`1 Umdrehung: ${z(p)} min`,{a:'end',...g,g:16});
  return {svg:MTZ.svg(222,`Riesenrad, höchster Punkt ${z(max)} Meter, tiefster Punkt ${z(min)} Meter über dem Boden. Start `+(unten?'ganz unten':'auf mittlerer Höhe, es geht nach oben')+'.',h),
    text:MTZ.text('der höchste und der tiefste Punkt, der Start und die Dauer einer Umdrehung.','d ist die Höhe der Radmitte über dem Boden, a der Radius des Rades.',unten?'Wie viel von einer Umdrehung fehlt vom Start, bis die Gondel auf der Höhe der Radmitte ist?':'Welche Höhe hat die Gondel beim Start im Vergleich zur Radmitte?')};
}
// Wasserstand im Hafen: d ist der mittlere Wasserstand, a der Abstand von dort bis Hochwasser.
function skizzeFlut(t,fertig){
  const {C,z,t:T,hoch,strich,pfad}=MTZ,{max,min,p,x0}=t.giv,B=220,H=66,N=170,M=118,o={c:C.rot,f:1},g={c:C.gruen,f:1},k={c:C.gruen,g:15,w:1};
  const tief=/\$0\$ Uhr ist Niedrigwasser/.test(t.q),mitte=x0===0;
  let h=`<rect x="58" y="${H}" width="272" height="${N-H}" fill="#e3effb"/><rect x="58" y="${N}" width="272" height="${B-N}" fill="#bcd8f3"/><path d="M8 40H58V${B}H8Z" fill="#b9b3a8"/>`+pfad(`M6 ${B}H334`,C.boden,3);
  h+=strich(58,H,330,H,C.gruen,2)+strich(58,N,330,N,C.gruen,2)+strich(58,M,330,M,C.rot,2,1);
  h+=T(104,H-7,'Hochwasser'+(tief||mitte?'':` ${z(x0+3)} Uhr`),k)+T(104,N-7,'Niedrigwasser'+(tief?' 0 Uhr':mitte?'':` ${z(x0+9)} Uhr`),k);
  if(mitte)h+=T(120,M-7,'0 Uhr, steigt',k)+pfad(`M111 ${M-3}V${M-20}M107 ${M-14}L111 ${M-21}L115 ${M-14}`,C.gruen);
  h+=hoch(72,H,B,C.gruen)+T(80,M+20,z(max)+' m',{...g,w:1})+hoch(112,N,B,C.gruen)+T(120,202,z(min)+' m',g);
  h+=hoch(232,H,M,C.rot)+T(240,98,'a = '+(fertig?z((max-min)/2)+' m':'?'),o)+hoch(318,M,B,C.rot)+T(310,202,'d = '+(fertig?z((max+min)/2)+' m':'?'),{a:'end',...o});
  h+=T(330,32,`wiederholt sich alle ${z(p)} Stunden`,{a:'end',...g,g:15});
  return {svg:MTZ.svg(220,`Hafenbecken im Schnitt. Hochwasser ${z(max)} Meter, Niedrigwasser ${z(min)} Meter über dem Grund.`,h),
    text:MTZ.text('Hochwasser, Niedrigwasser, die Uhrzeit und wie oft sich das wiederholt.','d ist der mittlere Wasserstand über dem Grund, a der Abstand von dort bis Hochwasser.',
      mitte?'Welchen Wasserstand gibt es um 0 Uhr im Vergleich zur Mitte?':'Wie viele Stunden vergehen von Niedrigwasser, bis das Wasser die mittlere Höhe erreicht?')};
}
function skizzeS5(t,fertig){return t.ctx==='flut'?skizzeFlut(t,fertig):skizzeRad(t,fertig)}
if(typeof module!=='undefined')module.exports=skizzeS5;
