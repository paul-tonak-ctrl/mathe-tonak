/* mathe-tonak · Baustein Funktionen rechnen (MTP) für die Themen der Oberstufe (Funktionsuntersuchung, Integralrechnung). Browser und Node.
   hilfen(NENNER): Schreibweisen, Rechenketten und Gleichungen als fertige Lösungszeilen. NENNER = größter Nenner, der als Bruch erscheint
   blatt({types, BAU, grund, gleich}): Blattnummer und Blattaufbau. BAU[typ](R, Stufe, Lauf) liefert { q, sol, … } oder null,
     grund = Typen im Grundlagen-Training, gleich(t) = Kennzeichen der Rechnung, damit a) und b) nie auf dasselbe hinauslaufen */
var MTP=(function(){
'use strict';
const TT=typeof MTT!=='undefined'?MTT:require('./terme.js');
function hilfen(NENNER){
/* ---- Schreibhilfen. Funktionen als Liste k = [Zahl, vor x, vor x², …] ---- */
const S=s=>'$'+s+'$', STR='\\quad |', WURZEL=STR+'\\sqrt{\\ }';
const komma=v=>String(+v.toFixed(6)).replace('.','{,}');
/* Betrag einer Zahl: ganz, als Bruch mit Nenner bis NENNER oder als Dezimalzahl */
function betrag(v){v=Math.abs(v);for(let n=1;n<=NENNER;n++){const z=v*n;if(Math.abs(z-Math.round(z))<1e-9)return n===1?String(Math.round(z)):'\\frac{'+Math.round(z)+'}{'+n+'}'}return komma(v)}
const zt=v=>(v<0?'-':'')+betrag(v);
const kl=v=>v<0?'('+komma(v)+')':komma(v);                                     // eingesetzte Zahl, negative in Klammern
const pot=e=>e===1?'x':'x^{'+e+'}';
const summe=l=>l.map(([v,t],i)=>(v<0?'-':i?'+':'')+t).join('');
const hoch=k=>k.map((c,e)=>[c,e]).reverse().filter(([c])=>c);
const term=k=>summe(hoch(k).map(([c,e])=>[c,(Math.abs(c)===1&&e?'':betrag(c))+(e?pot(e):'')]))||'0';
/* Zahl einsetzen: (-1)^3-3·(-1)+1 */
const setz=(k,x)=>summe(hoch(k).map(([c,e])=>[c,e?(Math.abs(c)===1?'':betrag(c)+'\\cdot ')+kl(x)+(e>1?'^'+e:''):betrag(c)]))||'0';
const an=(k,x)=>k.reduce((s,c,e)=>s+c*x**e,0), abl=k=>k.slice(1).map((c,e)=>c*(e+1));
const plus=v=>(v<0?'-':'+')+betrag(v), durch=v=>STR+'{:}\\,'+(v<0?'('+zt(v)+')':zt(v));
/* Geschätzte Breite einer Formel in em. In das Rechenfeld (80 mm) passen etwa 19, mit Umformungsstrich 17,7 */
const EM={'*':.72,'+':1.22,'-':1.22,'=':1.33,'(':.39,')':.39,'[':.28,']':.28,',':.45,';':.45,'|':.28,"'":.25,' ':0};
const em=t=>[...t.replace(/\\(?:sin|cos|ln)/g,'aaa').replace(/\{,\}/g,',').replace(/\\cdot /g,'*').replace(/\\quad/g,'..').replace(/\\[a-z]+|[{}^_]/g,'')].reduce((s,c)=>s+(EM[c]??.53),0);
const passt=z=>[...z.matchAll(/\$([^$]+)\$/g)].every(([,f])=>em(f)<=(f.includes('\\quad |')?17.7:19));
const nz=(R,m)=>R.sign()*R.int(1,m);
/* Rechenkette (Paul, 23.12.2026): Die linke Seite steht nur in der ersten Zeile, danach beginnt jede Zeile mit = */
const kette=(links,...z)=>z.filter((s,i)=>s!==z[i-1]).map((s,i)=>S((i?'':links)+'='+s));
const wert=(n,k,x)=>x===0?[S(n+'(0)='+zt(k[0]||0))]:kette(n+'('+zt(x)+')',setz(k,x),zt(an(k,x)));
/* Wert mit Folgerung dahinter: in einer Zeile, wenn der Platz reicht, sonst als Rechenkette. mit = Vergleich mit 0, z. B. „>0“ (Paul, 26.12.2026) */
const gg0=v=>v>0?'>0':'<0';
function eine(n,k,x,danach,mit=''){
  const v=komma(an(k,x))+mit,l=n+'('+komma(x)+')=';
  if(x===0||k.length===1)return [S(l+v)+danach];
  const t=l+setz(k,x);return em(t+'='+v)<=19?[S(t+'='+v)+danach]:[S(t),S('='+v)+danach];
}
const gl=(n,k)=>S(n+'(x)='+term(k)), pkt=(n,x,y)=>S(n+'('+zt(x)+'|'+zt(y)+')');
const vz=v=>v>0?'positiv':'negativ', von=v=>v<0?'von minus zu plus':'von plus zu minus';   // v = Vorzeichen links der Stelle
const oo='\\infty', iv=(a,b,l,r)=>(a===-Infinity?'(-'+oo:(l==='('?'(':'[')+zt(a))+';'+(b===Infinity?oo+')':zt(b)+(r===')'?')':']'));
const inIv=(a,b,l,r)=>'${x\\in '+iv(a,b,l,r)+'}$';
const und=l=>l.length<2?l.join(''):l.slice(0,-1).join(', ')+' und '+l.at(-1);

/* ---- Gleichung 0 = Term lösen, jede Umformung mit Strich. Liefert Zeilen und Lösungen (der Größe nach) ---- */
// x_{1;2} steht nur vor der Formel und beim Einsetzen von p und q, danach beginnt jede Zeile mit = (Paul, 24.12.2026)
const PQ='-\\frac{p}{2}\\pm\\sqrt{\\left(\\frac{p}{2}\\right)^2-q}';
function pq(b,c,i=1){                                                          // 0 = x² + bx + c mit ganzen Lösungen, i = Nummer der ersten Lösung
  const h=-b/2,w=h*h-c,r=Math.sqrt(w),n='x_{'+i+';'+(i+1)+'}=',z=[S('p='+b+',\\quad q='+c),S(n+PQ),S(n+h+'\\pm\\sqrt{'+kl(-h||0)+'^2-'+kl(c)+'}'),S('='+h+'\\pm\\sqrt{'+w+'}')];
  return w?{z:[...z,S('x_'+i+'='+h+'-'+r+'='+(h-r)),S('x_'+(i+1)+'='+h+'+'+r+'='+(h+r))],x:[h-r,h+r]}:{z:[...z,S('x_'+i+'='+h)],x:[h]};
}
const wurzel=n=>n===2?'\\sqrt{\\ }':'\\sqrt['+n+']{\\ }';
const NULLP='Ein Produkt ist $0$, wenn ein Faktor $0$ ist.';
function loese(k){
  const n=k.length-1,a=k[n],unten=k.findIndex(c=>c),T='0='+term(k);
  if(n===1){
    const [b]=k,s=-b/a;
    return {z:b?[S(T+STR+plus(-b)),...(a===1?[]:[S(zt(-b)+'='+term([0,a])+durch(a))]),S('x='+zt(s))]:[S(T+durch(a)),S('x=0')],x:[s]};
  }
  if(unten){                                                                   // jeder Summand hat ein x: ausklammern
    const f=[...Array(unten).fill(0),1],norm=k.map(c=>c/a),rest=norm.slice(unten),m=rest.length-1,z=a===1?[]:[S(T+durch(a))];
    if(!m)return {z:[...z,...(n>1?[S('0='+pot(n)+STR+wurzel(n))]:[]),S('x=0')],x:[0]};
    z.push(S('0='+term(norm)+STR+'\\,'+term(f)+'\\text{ ausklammern}'),S('0='+term(f)+'\\cdot ('+term(rest)+')'),NULLP,...(unten>1?[S('0='+pot(unten)+STR+wurzel(unten))]:[]),S('x_1=0'));
    if(m===1)return {z:[...z,S('0='+term(rest)+STR+plus(-rest[0])),S('x_2='+zt(-rest[0]))],x:[0,-rest[0]].sort((p,q)=>p-q)};
    const r=rest[1]?(q=>({...q,z:[S('0='+term(rest)),...q.z]}))(pq(rest[1],rest[0],2)):(w=>({z:[S('0='+term(rest)+STR+plus(-rest[0])),S(w*w+'=x^2'+WURZEL),S('x_2='+-w),S('x_3='+w)],x:[-w,w]}))(Math.sqrt(-rest[0]));
    return {z:[...z,...r.z],x:[0,...r.x].sort((p,q)=>p-q)};
  }
  const [c,b]=k;
  if(!b){const w=Math.sqrt(-c/a);return {z:[S(T+STR+plus(-c)),...(a===1?[]:[S(zt(-c)+'='+term([0,0,a])+durch(a))]),S(w*w+'=x^2'+WURZEL),S('x_1='+-w),S('x_2='+w)],x:[-w,w]}}
  const r=pq(b/a,c/a);
  return {z:[...(a===1?[S(T)]:[S(T+durch(a)),S('0='+term([c/a,b/a,1]))]),...r.z],x:r.x};
}
return {S,STR,WURZEL,komma,betrag,zt,kl,pot,summe,hoch,term,setz,an,abl,plus,durch,EM,em,passt,nz,kette,wert,gg0,eine,gl,pkt,vz,von,oo,iv,inIv,und,PQ,pq,wurzel,NULLP,loese};
}
function blatt({types,BAU,grund,gleich,AB,passt}){
const byId=Object.fromEntries(types.map(t=>[t.id,t])), KERN=types.filter(t=>t.kern).map(t=>t.id);
const tipp=(id,d)=>[byId[id].tip].flat()[d]??byId[id].tip;                     // ein Tipp für alle Stufen oder je Stufe einer
/* Bis zu 100 Auswahlen × 3 Stufen × 4 Längen × 829 Varianten. Ein Taschenrechner wird hier nie gebraucht. */
const VAR=829,CNT=[4,6,8,12];
const gibtEs=c=>c<AB?!c||types.some(t=>t.block===c):!!types[c-AB];
const encode=({choice,d,c,seed})=>String(((choice*3+d)*4+c)*VAR+seed).padStart(6,'0');
function decode(code){
  if(!/^\d{6}$/.test(code))return null;
  const n=Math.floor(+code/VAR),choice=Math.floor(n/12);
  return gibtEs(choice)?{choice,d:Math.floor(n/4)%3,c:n%4,seed:+code%VAR}:null;
}
function task(R,typ,d,i=R.int(0,59)){
  for(let n=0;n<5000;n++){const t=BAU[typ](R,d,i);if(t&&t.sol.every(passt))return {typ,...t}}
  throw Error('keine Aufgabe gefunden: '+typ);
}
/* Welche Typen kommen auf das Blatt? „Gemischt“ und Bereiche: nur Kern. Ein Bereich ganz ohne Kern (Leistungskurs) zieht aus allen seinen Typen. „Gemischt“ wechselt zwischen den Bereichen */
function folge(R,choice,n){
  const one=types[choice-AB];
  if(one)return Array(n).fill(one);
  const kern=types.filter(t=>(t.kern||choice&&!types.some(u=>u.kern&&u.block===choice))&&(!choice||t.block===choice)),da=[...new Set(kern.map(t=>t.block))],out=[],vorrat={};let runde=[];
  while(out.length<n){
    if(!runde.length)runde=da.length>1?R.shuffle(da):da.slice();
    const b=runde.pop();
    if(!vorrat[b]?.length)vorrat[b]=R.shuffle(kern.filter(t=>t.block===b));
    out.push(vorrat[b].pop());
  }
  return out.sort((a,b)=>a.block-b.block||a.choice-b.choice);
}
function makeSheet(s){
  const code=encode(s),R=TT.makeRng(+code),n=CNT[s.c],groups=[],seen=new Set(),lauf={};
  for(const b of folge(R,s.choice,n/2)){
    const items=[];lauf[b.id]??=R.int(0,59);
    let erste;                                             // Gleichung von a), b) hat immer eine andere
    for(let versuch=0;items.length<2;versuch++){
      const t=task(R,b.id,s.d,lauf[b.id]);
      const g=gleich(t),q=t.blatt?g:t.q;                   // mit Bild ist der Text oft derselbe, gleiche Rechnung wie bei einer anderen Aufgabe?
      if(versuch<300&&(seen.has(q)||g===erste)||versuch<150&&seen.has(g))continue;
      erste=g;
      lauf[b.id]++;seen.add(q).add(g);items.push(t);
    }
    groups.push({typ:b.id,title:b.name,items});
  }
  const G=R.shuffle(grund.slice()),basics=Array.from({length:Math.ceil(n/4)+3},(_,i)=>TT.grund(R,G[i%G.length],s.d,{v:'x',noGap:true}));
  return {code,groups,grund:basics.slice(0,-3),mehr:basics.slice(-3)};
}
return {byId,tipp,KERN,CNT,VAR,encode,decode,makeSheet,oneTask:(typ,d,seed)=>task(TT.makeRng(seed),typ,d)};
}
return {hilfen,blatt};
})();
if(typeof module!=='undefined')module.exports=MTP;
