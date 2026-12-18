/* Lineare Gleichungssysteme · #9. Jede Zeile enthält die Koeffizienten
   von x, y (und z), gefolgt von der rechten Seite. */
var MT=(function(){
'use strict';
const TT=typeof MTT!=='undefined'?MTT:require('../../shared/terme.js');
const blocks=['Gemischt','Gleichsetzen und Einsetzen','Additionsverfahren','Subtraktionsverfahren','Drei Variablen'];
const types=[
  [1,'gleich','Gleichsetzungsverfahren'],
  [1,'ein','Einsetzungsverfahren'],
  [2,'ax','Addieren, x beseitigen'],[2,'ay','Addieren, y beseitigen'],
  [3,'sx','Subtrahieren, x beseitigen'],[3,'sy','Subtrahieren, y beseitigen'],
  [4,'aaa','Drei Variablen durch Addition'],
  [4,'sss','Drei Variablen durch Subtraktion'],
  [4,'mix','Drei Variablen mit beiden Verfahren']
].map(([block,id,name],i)=>({block,id,name,choice:blocks.length+i}));
const byId=Object.fromEntries(types.map(t=>[t.id,t]));
// 14 Auswahlen × 3 Stufen × 2 Hilfsmittel × 4 Längen × 2976 Varianten.
const CNT=[4,6,8,12],VAR=2976;
function encode({choice,d,tr,c,seed}){
  return String((((choice*3+d)*2+Number(tr))*4+c)*VAR+seed).padStart(6,'0');
}
function decode(code){
  if(!/^\d{6}$/.test(code)||+code>=336*VAR)return null;
  let n=Math.floor(+code/VAR);
  return {choice:Math.floor(n/24),d:Math.floor(n/8)%3,tr:!!(n&4),c:n%4,seed:+code%VAR};
}
const vars='xyz',roman=['I','II','III','IV','V'];
const num=n=>n<0?'('+n+')':String(n);
const unit=n=>Math.abs(n)===1?'':String(Math.abs(n));
function left(a,values){
  let s='';
  a.forEach((v,i)=>{
    if(!v)return;
    const term=values?Math.abs(v)+'\\cdot '+num(values[i]):unit(v)+vars[i];
    s+=(v<0?'-':s?'+':'')+term;
  });
  return s||'0';
}
const eq=(r,values)=>left(r.slice(0,-1),values)+'='+r.at(-1);
const dot=(a,v)=>a.reduce((s,n,i)=>s+n*v[i],0);
const gcd=(a,b)=>b?gcd(b,a%b):a;
function eliminate(a,b,j){
  const g=gcd(Math.abs(a[j]),Math.abs(b[j]));
  const m=Math.abs(b[j])/g,n=-Math.sign(a[j]*b[j])*Math.abs(a[j])/g;
  return {m,n,row:a.map((x,i)=>m*x+n*b[i])};
}
function task(R,typ,d,tr){
  const triple=byId[typ].block===4,N=triple?3:2;
  const max=[4,6,8][d]+(tr?3:0);
  const v=Array.from({length:N},()=>d?R.int(-max,max):R.int(1,max));
  const nz=()=>R.sign()*R.int(1,d+2);
  const row=a=>[...a,dot(a,v)];
  const lines=[],ops=[];
  const math=s=>lines.push('$'+s+'$');
  let rows,q;
  // Eine verbleibende Unbekannte isolieren, dann in die vorige Zeile einsetzen.
  function isolate(r,j,label){
    const c=r[j],unknown=left(r.slice(0,N).map((a,i)=>i===j?a:0));
    const other=r.slice(0,N).map((a,i)=>i===j?0:a);
    const b=r.at(-1)-dot(other,v);
    if(other.some(Boolean)){
      const known=dot(other,v);
      lines.push(label+' $'+left(other,v)+(c>0?'+':'')+unknown+'='+r.at(-1)+'$');
      if(known)math(unknown+'='+r.at(-1)+(known<0?'+':'-')+Math.abs(known));
    }else if(c===1)return;
    math((c===1?'':unknown+'='+b+'\\quad |:'+num(c)+'\\quad ')+vars[j]+'='+v[j]);
  }
  function combine(op,i,k,name){
    const {m,n,row}=op;
    ops.push({i,k,m,n,row});
    const label=unit(m)+roman[i]+(n>0?' + ':' − ')+unit(n)+roman[k];
    if(Math.abs(m)>1||Math.abs(n)>1)lines.push(label);
    lines.push((Math.abs(m)>1||Math.abs(n)>1?'':label+' → ')+(name?name+' ':'')+'$'+eq(row)+'$');
  }
  if(typ==='gleich'||typ==='ein'){
    const a=d?nz():1,b=v[1]-a*v[0],term=a+'x'+(b<0?'':'+')+b;
    const rhs=term.replace(/^(-?)1x/,'$1x').replace(/\+0$/,'');
    const first=row([-a,1]);
    let c,e;
    do{
      c=d?nz():R.int(1,3);
      e=typ==='gleich'?1:d===0?1:d===1?-1:R.sign()*R.int(2,4);
    }while(c+e*a===0);
    const second=row([c,e]);
    rows=[first,second];
    const other=left([-c])+(second[2]<0?'':'+')+second[2];
    q=['y='+rhs,typ==='gleich'?'y='+other.replace(/\+0$/,''):eq(second)];
    math(typ==='gleich'?rhs+'='+q[1].slice(2):left([c])+(e>0?'+':'-')+unit(e)+'('+rhs+')='+second[2]);
    const reduced=second.map((x,i)=>x-e*first[i]);
    math(eq(reduced));
    isolate(reduced,0);
    math('y='+a+'\\cdot '+num(v[0])+(b<0?'-':'+')+Math.abs(b)+'='+v[1]);
  }else{
    const j=triple?2:typ[1]==='x'?0:1;
    const sign=typ.startsWith('s')?1:-1;
    // Gleiche Beträge, ein Vielfaches oder zwei verschiedene Faktoren.
    const magnitudes=d===0?[1,1,1]:d===1?[1,...R.shuffle([2,3])]:
      R.pick([[2,3,5],[3,2,4],[2,5,3],[3,4,2]]);
    if(!triple&&R.sign()<0)[magnitudes[0],magnitudes[1]]=[magnitudes[1],magnitudes[0]];
    // Wähle die y-Spalte so, dass auch der letzte Schritt zum Verfahren passt.
    const ys=triple?R.pick(yColumns(typ,d,magnitudes)):null;
    let u,w,last;
    do{
      rows=v.map((_,i)=>{
        const a=v.map(nz);
        if(triple)a[1]=ys[i];
        a[j]=magnitudes[i]*(i===0||typ==='mix'&&i===2?1:sign);
        return row(a);
      });
      u=eliminate(rows[0],rows[1],j);
      if(!triple)continue;
      w=eliminate(rows[0],rows[2],j);
      last=eliminate(u.row,w.row,1);
    }while(triple?(!last.row[0]||!u.row[0]||!w.row[0]):!u.row[1-j]);
    q=rows.map(r=>eq(r));
    combine(u,0,1,triple?'IV':'');
    if(triple){
      combine(w,0,2,'V');
      combine(last,3,4,'');
      isolate(last.row,0);
      isolate(u.row,1,'IV');
    }else isolate(u.row,1-j);
    isolate(rows[0],j,'I');
  }
  math('('+v.join('|')+')');
  rows.forEach((r,i)=>{
    const check=i===0&&typ==='ein'||typ==='gleich'?v[1]+'='+(-r[0])+'\\cdot '+num(v[0])+(r[2]<0?'-':'+')+Math.abs(r[2]):eq(r,v);
    lines.push((i?'':'Probe ')+roman[i]+' $'+check+'$');
  });
  return {typ,q:q.map((s,i)=>roman[i]+' $'+s+'$').join('\n'),sol:lines,rows,v,ops};
}
const columns=new Map();
function yColumns(typ,d,mags){
  const key=[typ,d,...mags].join(',');
  if(columns.has(key))return columns.get(key);
  const max=d===2?4:3,limit=[1,3,6][d],pool=[];
  for(let a=-max;a<=max;a++)for(let b=-max;b<=max;b++)for(let c=-max;c<=max;c++){
    if(!a||!b||!c)continue;
    const u=mags[1]*a+(typ==='sss'?-1:1)*mags[0]*b;
    const w=mags[2]*a+(typ==='aaa'?1:-1)*mags[0]*c;
    if(!u||!w||typ==='aaa'&&u*w>0||typ==='sss'&&u*w<0)continue;
    if(Math.max(Math.abs(u),Math.abs(w))/gcd(Math.abs(u),Math.abs(w))<=limit)pool.push([a,b,c]);
  }
  columns.set(key,pool);
  return pool;
}
function makeSheet(s){
  const code=encode(s),R=TT.makeRng(+code),n=CNT[s.c],groups=[],seen=new Set();
  const single=types[s.choice-blocks.length];
  const pool=single?[single]:types.filter(t=>s.choice?t.block===s.choice:t.block!==4);
  let order=[];
  while(groups.length<n/2){
    if(!order.length)order=R.shuffle(pool.slice());
    const b=order.pop(),items=[];
    while(items.length<2){
      const t=task(R,b.id,s.d,s.tr);
      if(!seen.has(t.q)){seen.add(t.q);items.push(t)}
    }
    groups.push({typ:b.id,title:b.name,items});
  }
  const basics=Array.from({length:Math.ceil(n/4)+3},(_,i)=>TT.grund(R,['T2','T3','T5'][i%3],s.d,{v:'x',noGap:true}));
  return {code,groups,grund:basics.slice(0,-3),mehr:basics.slice(-3)};
}
return {types,byId,blocks,CNT,VAR,encode,decode,makeSheet,oneTask:(typ,d,tr,seed)=>task(TT.makeRng(seed),typ,d,tr)};
})();
if(typeof module!=='undefined')module.exports=MT;
