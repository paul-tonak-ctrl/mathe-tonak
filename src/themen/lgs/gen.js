/* #9b · Die Rechenverfahren aus Version 1 werden weiterhin genutzt.
   Im Browser steht der unveränderte Baustein direkt vor diesem Skript. */
var MT=(function(old){
'use strict';
const TT=typeof MTT!=='undefined'?MTT:require('../../shared/terme.js');
const blocks=['Gemischt','Gleichsetzungsverfahren','Einsetzungsverfahren','Additionsverfahren',
  'Subtraktionsverfahren','Grafisch lösen','Sonderfälle','Drei Variablen','Sachaufgaben'];
const types=[
  ...old.types.map(t=>[t.block===4?7:t.id==='gleich'?1:t.block+1,t.id,t.name]),
  [5,'zeichnen','Zeichne beide Geraden und lies den Schnittpunkt ab.'],
  [5,'ablesen','Lies den Schnittpunkt ab und bestimme beide Gleichungen.'],
  [6,'anzahl','Wie viele Lösungen gibt es? Begründe mit der Lage der Geraden.'],
  [6,'rest','Löse das System und deute die letzte Gleichung.'],
  [8,'karten','Eintrittskarten'],[8,'hof','Fahrzeuge und Räder'],[8,'tarif','Tarife vergleichen']
].map(([block,id,name],i)=>({block,id,name,choice:blocks.length+i}));
const byId=Object.fromEntries(types.map(t=>[t.id,t]));
// 25 Auswahlen × 24 Einstellungen × 1666 Varianten.
const VAR=1666,CNT=old.CNT;
function encode({choice,d,tr,c,seed}){
  return String((((choice*3+d)*2+Number(tr))*4+c)*VAR+seed).padStart(6,'0');
}
function decode(code){
  if(!/^\d{6}$/.test(code)||+code>=24*(blocks.length+types.length)*VAR)return null;
  const n=Math.floor(+code/VAR);
  return {choice:Math.floor(n/24),d:Math.floor(n/8)%3,tr:!!(n&4),c:n%4,seed:+code%VAR};
}
function previous(code){
  const s=old.decode(code);
  if(!s)return null;
  const one=old.types[s.choice-old.blocks.length];
  const choice=one?byId[one.id].choice:[0,0,3,4,7][s.choice];
  return {...s,choice,previous:code};
}
const signed=n=>n>0?'+'+n:n<0?String(n):'';
const coeff=n=>n===1?'':n===-1?'-':String(n);
const line=(m,b)=>'y='+coeff(m)+'x'+signed(b);
const pair=(x,y)=>'('+x+'|'+y+')';
function graphTask(R,typ,d){
  const x=R.sign()*R.int(1,d===0?2:3),y=R.sign()*R.int(1,3);
  const slopes=R.shuffle(d===0?[1,-1]:[-2,-1,1,2]);
  const vertical=d===2&&R.sign()>0;
  const lines=slopes.slice(0,2).map((m,i)=>{
    if(vertical&&!i)return {x};
    if(Math.abs(y-m*x)>5)m=Math.sign(y*x)*Math.abs(m);
    return {m,b:y-m*x};
  });
  if(!vertical&&lines[0].m===lines[1].m){
    lines[1].m=Math.sign(y*x)*(Math.abs(lines[0].m)===1?2:1);
    lines[1].b=y-lines[1].m*x;
  }
  const eqs=lines.map(l=>l.x!==undefined?'x='+x:line(l.m,l.b));
  const read=typ==='ablesen';
  const q=read?'Bestimme $S$ und die Gleichungen der durchgezogenen und gestrichelten Geraden.':
    eqs.map((s,i)=>(i?'II':'I')+' $'+s+'$').join('\n');
  const sol=[];
  if(read)sol.push('$S'+pair(x,y)+'$');
  lines.forEach((l,i)=>{
    const label=i?'II':'I';
    if(l.x!==undefined)sol.push(label+' senkrecht bei $x='+x+'$');
    else if(read)sol.push(label+' $n='+l.b+',\\ m='+l.m+'$','$'+eqs[i]+'$');
    else {
      const step=Math.abs(l.b+l.m)>5?-1:1;
      sol.push(label+' $'+pair(0,l.b)+'$, $'+pair(step,l.b+step*l.m)+'$');
    }
  });
  if(!read)sol.push('$S'+pair(x,y)+'$');
  return {typ,q,sol,graph:{lines,x,y,read}};
}
function special(R,typ,d,kind){
  const m=R.sign()*R.int(1,d+2),b=R.int(-5,5);
  const k=d===0?1:d===1?R.int(2,4):-R.int(2,5);
  const delta=kind==='one'?R.sign():0,offset=kind==='same'?0:R.sign()*R.int(1,5);
  const h=m+delta,c=b+offset;
  const eq2=coeff(k)+'y='+coeff(k*h)+'x'+signed(k*c);
  const q='I $'+line(m,b)+'$\nII $'+eq2+'$';
  const sol=[];
  if(k!==1)sol.push('II durch $('+k+')$ teilen','$'+line(h,c)+'$');
  if(typ==='rest')sol.push('II − I ergibt $0='+(delta?coeff(delta)+'x'+signed(offset):offset)+'$');
  if(delta){
    const x=-offset/delta;
    sol.push('Verschiedene Steigungen','Eine Lösung $'+pair(x,m*x+b)+'$');
  }else if(offset)sol.push('Verschiedene parallele Geraden','Keine Lösung');
  else sol.push('Beide Geraden sind identisch.','Unendlich viele Lösungen','$'+pair('t',coeff(m)+'t'+signed(b))+'$, $t\\in\\mathbb R$');
  return {typ,q,sol,kind,rows:[[-m,1,b],[-k*h,k,k*c]]};
}
function context(R,typ,d,tr){
  const limit=[6,12,20][d]+(tr?8:0);
  const x=R.int(2,limit),y=R.int(2,limit),total=x+y;
  if(typ==='tarif'){
    const a=R.int(2,d+4),b=R.int(1,a-1),base=R.int(2,limit);
    const other=base+(a-b)*x,price=base+a*x;
    const q='Radverleih A verlangt '+base+' € Grundpreis und '+a+' € pro Stunde. Bei B sind es '+other+
      ' € Grundpreis und '+b+' € pro Stunde. Nach wie vielen Stunden kosten beide gleich viel? Wie viel ist das?';
    const sol=['$x$ Stunden, $y$ Kosten in Euro','$'+line(a,base)+'$, $'+line(b,other)+'$',
      '$'+coeff(a)+'x+'+base+'='+coeff(b)+'x+'+other+'$',
      '$'+coeff(a-b)+'x='+(other-base)+'$, $x='+x+'$',
      '$y='+a+'\\cdot '+x+'+'+base+'='+price+'$',
      'Probe $'+b+'\\cdot '+x+'+'+other+'='+price+'$',
      'Nach '+x+' Stunden jeweils '+price+' €.'];
    return {typ,q,sol,rows:[[-a,1,base],[-b,1,other]],v:[x,price]};
  }
  const tickets=typ==='karten',a=tickets?R.int(3,6):2,b=tickets?a+R.int(1,d+3):3;
  const impossible=!tickets&&d===2&&R.sign()<0;
  const amount=impossible?3*total+R.int(1,4):a*x+b*y;
  const Y=(amount-a*total)/(b-a),X=total-Y;
  const q=tickets?'Im Kino kosten Kinderkarten '+a+' € und Erwachsenenkarten '+b+' €. Für '+total+
    ' Karten werden '+amount+' € bezahlt. Wie viele Karten jeder Sorte wurden verkauft?':
    'Auf dem Hof stehen insgesamt '+total+' Fahrräder und Dreiräder mit zusammen '+amount+
    ' Rädern. Wie viele sind es jeweils?'+(d===2?' Prüfe, ob die Angaben möglich sind.':'');
  const sol=[tickets?'$x$ Kinder, $y$ Erwachsene':'$x$ Fahrräder, $y$ Dreiräder',
    'I $x+y='+total+'$','II $'+a+'x+'+b+'y='+amount+'$',
    'II − '+a+'I ergibt $'+coeff(b-a)+'y='+(amount-a*total)+'$',
    '$y='+Y+'$, $x='+total+'-'+Y+'='+X+'$',
    'Probe $'+a+'\\cdot '+(X<0?'('+X+')':X)+'+'+b+'\\cdot '+Y+'='+amount+'$'];
  if(impossible)sol.push('Unmöglich. Höchstens $'+3*total+'$ Räder.');
  else sol.push(tickets?X+' Kinderkarten, '+Y+' für Erwachsene.':X+' Fahrräder und '+Y+' Dreiräder.');
  return {typ,q,sol,rows:[[1,1,total],[a,b,amount]],v:[X,Y],impossible};
}
function task(R,typ,d,tr,kind){
  if(old.byId[typ])return old.oneTask(typ,d,tr,R.int(0,999999));
  if(byId[typ].block===5)return graphTask(R,typ,d);
  if(byId[typ].block===6)return special(R,typ,d,kind||R.pick(['same','none','one']));
  return context(R,typ,d,tr);
}
function makeSheet(s){
  if(s.previous)return old.makeSheet(old.decode(s.previous));
  const code=encode(s),R=TT.makeRng(+code),n=CNT[s.c],groups=[],seen=new Set();
  const single=types[s.choice-blocks.length];
  const pool=single?[single]:types.filter(t=>s.choice?t.block===s.choice:t.block!==7);
  let order=[],kinds=[];
  while(groups.length<n/2){
    if(!order.length)order=R.shuffle(pool);
    const b=order.pop(),items=[];
    while(items.length<2){
      if(b.block===6&&!kinds.length)kinds=R.shuffle(['same','none','one']);
      const t=task(R,b.id,s.d,s.tr,kinds.at(-1)),key=t.q+JSON.stringify(t.graph?.lines);
      if(seen.has(key))continue;
      if(b.block===6)kinds.pop();
      seen.add(key);items.push(t);
    }
    groups.push({typ:b.id,title:b.name,items});
  }
  const basics=Array.from({length:Math.ceil(n/4)+3},(_,i)=>TT.grund(R,['T2','T3','T5'][i%3],s.d,{v:'x',noGap:true}));
  return {code,groups,grund:basics.slice(0,-3),mehr:basics.slice(-3)};
}
return {types,byId,blocks,CNT,VAR,encode,decode,previous,makeSheet,oneTask:(typ,d,tr,seed)=>task(TT.makeRng(seed),typ,d,tr)};
})(typeof module!=='undefined'?require('./gen-v1.js'):MT);
if(typeof module!=='undefined')module.exports=MT;
