/* #11 · Funktionsuntersuchung. Kennungen wie im Katalog (C02 …). Gebaut sind Extrempunkte und Monotonie.
   Aufgabe: { typ, q (erste Zeile Auftrag, danach die Funktion), sol (Zeilen), graph (nur für das Bild zur Lösung) }
   Blattnummer: Die Bereiche stehen an festen Plätzen (blocks, A bis H wie im Katalog), Aufgabentypen beginnen erst bei AB.
   So können die übrigen Bereiche später dazukommen. Neue Typen immer HINTEN an die Liste types anhängen: Ihre Stelle steckt in der Blattnummer. */
var MT=(function(){
'use strict';
const TT=typeof MTT!=='undefined'?MTT:require('../../shared/terme.js');
const blocks=['Gemischt','Verlauf und Symmetrie','Nullstellen und Vorzeichen','Extrempunkte und Monotonie','Wendepunkte und Krümmung','Graphen von f, f′ und f″','Extremwertaufgaben','Funktionen aus Bedingungen','Funktionenscharen'];
const AB=20;
const types=[
  [3,'C02','Extrempunkte berechnen','An einem Extrempunkt ist die Tangente waagerecht. Welche Stellen kommen dann infrage?',"Den y-Wert berechnest du mit $f$. Setzt du die Stelle in $f'$ ein, kommt immer $0$ heraus."],
  [3,'C01','Monotonie untersuchen','Der Graph kann nur an einer Extremstelle zwischen Steigen und Fallen wechseln. Welche Extremstellen gibt es?','In den Intervallen stehen x-Werte und nicht die y-Werte der Hochpunkte und Tiefpunkte.'],
  [3,'C03','Globale Extrema mit Rand',['Wo liegt der Scheitelpunkt der Parabel, im Intervall oder außerhalb?','Der größte Wert kann innen oder am Rand liegen. Wie viele Stellen kommen insgesamt infrage?','Eine Randstelle gehört nicht zum Intervall. Was bedeutet das für den Wert dort?'],'Der y-Wert eines Hochpunkts ist nicht automatisch der größte Wert im ganzen Intervall.'],
  [3,'C04','Wertemenge bestimmen','Wie tief und wie hoch kommt der Graph?','Der Definitionsbereich besteht aus x-Werten, die Wertemenge aus y-Werten. Verwechsle die beiden nicht.']
].map(([block,id,name,tip,trap],i)=>({block,id,name,tip,trap,choice:AB+i,kern:true}));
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

/* ---- Schreibhilfen. Funktionen als Liste k = [Zahl, vor x, vor x², …] ---- */
const S=s=>'$'+s+'$', STR='\\quad |', WURZEL=STR+'\\sqrt{\\ }';
const komma=v=>String(+v.toFixed(6)).replace('.','{,}');
/* Betrag einer Zahl: ganz, als Bruch mit Nenner bis 10 oder als Dezimalzahl */
function betrag(v){v=Math.abs(v);for(let n=1;n<=10;n++){const z=v*n;if(Math.abs(z-Math.round(z))<1e-9)return n===1?String(Math.round(z)):'\\frac{'+Math.round(z)+'}{'+n+'}'}return komma(v)}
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
const em=t=>[...t.replace(/\{,\}/g,',').replace(/\\cdot /g,'*').replace(/\\quad/g,'..').replace(/\\[a-z]+|[{}^_]/g,'')].reduce((s,c)=>s+(EM[c]??.53),0);
const passt=z=>[...z.matchAll(/\$([^$]+)\$/g)].every(([,f])=>em(f)<=(f.includes('\\quad |')?17.7:19));
const nz=(R,m)=>R.sign()*R.int(1,m);
/* Rechenkette (Paul, 23.12.2026): Die linke Seite steht nur in der ersten Zeile, danach beginnt jede Zeile mit = */
const kette=(links,...z)=>z.filter((s,i)=>s!==z[i-1]).map((s,i)=>S((i?'':links)+'='+s));
const wert=(n,k,x)=>x===0?[S(n+'(0)='+zt(k[0]||0))]:kette(n+'('+zt(x)+')',setz(k,x),zt(an(k,x)));
/* Wert mit Folgerung dahinter: in einer Zeile, wenn der Platz reicht, sonst als Rechenkette */
function eine(n,k,x,danach){
  const v=komma(an(k,x)),l=n+'('+komma(x)+')=';
  if(x===0||k.length===1)return [S(l+v)+danach];
  const t=l+setz(k,x);return em(t+'='+v)<=19?[S(t+'='+v)+danach]:[S(t),S('='+v)+danach];
}
const gl=(n,k)=>S(n+'(x)='+term(k)), pkt=(n,x,y)=>S(n+'('+zt(x)+'|'+zt(y)+')');
const vz=v=>v>0?'positiv':'negativ', von=v=>v<0?'von minus zu plus':'von plus zu minus';   // v = Vorzeichen links der Stelle
const oo='\\infty', iv=(a,b,l,r)=>(a===-Infinity?'(-'+oo:(l==='('?'(':'[')+zt(a))+';'+(b===Infinity?oo+')':zt(b)+(r===')'?')':']'));
const inIv=(a,b,l,r)=>'${x\\in '+iv(a,b,l,r)+'}$';
const und=l=>l.length<2?l.join(''):l.slice(0,-1).join(', ')+' und '+l.at(-1);

/* ---- Gleichung 0 = Term lösen, jede Umformung mit Strich. Liefert Zeilen und Lösungen (der Größe nach) ---- */
const PQ='x_{1,2}=-\\frac{p}{2}\\pm\\sqrt{\\left(\\frac{p}{2}\\right)^2-q}';
function pq(b,c,i=1){                                                          // 0 = x² + bx + c mit ganzen Lösungen, i = Nummer der ersten Lösung
  const h=-b/2,w=h*h-c,r=Math.sqrt(w),n='x_{'+i+(w?','+(i+1):'')+'}',z=[S('p='+b+',\\quad q='+c),S(PQ.replace('x_{1,2}','x_{'+i+','+(i+1)+'}')),S('='+h+'\\pm\\sqrt{'+kl(-h||0)+'^2-'+kl(c)+'}'),S('='+h+'\\pm\\sqrt{'+w+'}')];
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
/* Probestellen: links, zwischen und rechts der Stellen, möglichst ganze Zahlen */
const mitte=(a,b)=>b-a>1?Math.min(Math.max(0,a+1),b-1):(a+b)/2;
const proben=xs=>[xs[0]-1,...xs.slice(1).map((x,i)=>mitte(xs[i],x)),xs.at(-1)+1];
const zeichen=(n,k,x)=>eine(n,k,x,', also '+vz(an(k,x))+'.');

/* ---- C02 · Extrempunkte ---- */
const art=v=>v<0?'Hochpunkt':'Tiefpunkt', punktSatz=l=>'Der Graph hat '+und(l.map(([x,y,v])=>'den '+art(v)+' '+pkt(v<0?'H':'T',x,y)))+'.';
const extrem=(k,l)=>({art:'punkte',k,p:l.map(([x,y,v])=>[x,y,v<0?'H':'T'])});
/* Funktion mit f′ = a(x−p)(x−q), a durch 3 teilbar und p+q gerade */
const kubisch=(a,p,q,c)=>[c,a*p*q,-a*(p+q)/2,a/3];
/* Zwei ganze Nullstellen von f′: symmetrisch, eine bei 0 oder beliebig (pq-Formel). form wechselt mit i */
function zweiStellen(R,i){
  const f=i%3;
  if(!f){const w=R.int(1,3);return [-w,w]}
  if(f===1){const w=R.sign()*R.pick([2,2,4]);return w<0?[w,0]:[0,w]}
  const h=nz(R,2),r=R.int(1,3);return [h-r,h+r];
}
function c02(R,d,i){
  const kopf='Berechne die Extrempunkte des Graphen von $f$. Gib auch an, ob es Hochpunkte oder Tiefpunkte sind.\n';
  if(!d){
    const a=R.pick([1,1,-1,2,-2]),s=nz(R,4),e=R.int(-6,6),k=[a*s*s+e,-2*a*s,a],l=abl(k);
    if(Math.abs(k[0])>20)return null;
    return {q:kopf.replace('die Extrempunkte','den Extrempunkt').replace('es Hochpunkte oder Tiefpunkte sind','es ein Hochpunkt oder ein Tiefpunkt ist')+gl('f',k),
      sol:[gl("f'",l),...loese(l).z,...[s-1,s+1].flatMap(x=>zeichen("f'",l,x)),`$f'$ wechselt bei ${S(s)} ${von(-a)}. Dort liegt ein ${art(a)}.`,...wert('f',k,s),punktSatz([[s,e,a]])],graph:extrem(k,[[s,e,a]])};
  }
  if(d===1){
    const [p,q]=zweiStellen(R,i),a=R.sign()*R.pick([3,3,6]),k=kubisch(a,p,q,R.int(-5,5)),l=abl(k),m=abl(l),P=[p,q].map(x=>[x,an(k,x),an(m,x)]);
    if(P.some(z=>Math.abs(z[1])>60)||Math.abs(k[1])>45||P.some(z=>z[1]%1))return null;
    return {q:kopf+gl('f',k),sol:[gl("f'",l),...loese(l).z,gl("f''",m),...P.flatMap(([x,,v])=>eine("f''",m,x,` ist ${vz(v)}. Bei ${S(x)} liegt ein ${art(v)}.`)),...P.flatMap(([x])=>wert('f',k,x)),punktSatz(P)],graph:extrem(k,P)};
  }
  const s=R.sign(),c=R.int(-6,6),f=i%3,p=f===1?2:nz(R,2);
  const k=(f===0?[0,0,0,-4*p,3]:f===1?[0,0,0,-20,0,3]:[0,0,6*p*p,-8*p,3]).map(v=>v*s||0);k[0]=c;
  const l=abl(k),m=abl(l),g=loese(l),xs=g.x,offen=xs.filter(x=>!an(m,x)),P=xs.filter(x=>an(m,x)).map(x=>[x,an(k,x),an(m,x)]),pr=proben(xs);
  return {q:"Untersuche den Graphen von $f$ auf Extrempunkte. An einer Stelle ist auch die zweite Ableitung $0$. Erkläre, wie du dort vorgehst.\n"+gl('f',k),
    sol:[gl("f'",l),...g.z,gl("f''",m),...P.flatMap(([x,,v])=>eine("f''",m,x,` ist ${vz(v)}. Bei ${S(x)} liegt ein ${art(v)}.`)),
      ...offen.flatMap(x=>{const j=xs.indexOf(x);return [...eine("f''",m,x,` entscheidet nichts. Prüfe deshalb, ob $f'$ bei ${S(x)} das Vorzeichen wechselt.`),...[pr[j],pr[j+1]].flatMap(u=>zeichen("f'",l,u)),`$f'$ bleibt ${vz(an(l,pr[j]))}. Bei ${S(x)} liegt kein Extrempunkt.`]}),
      ...P.flatMap(([x])=>wert('f',k,x)),punktSatz(P)],graph:{...extrem(k,P),flach:offen}};
}
/* ---- C01 · Monotonie ---- */
const tut=v=>v>0?'steigt':'fällt';
/* Intervalle aus den Stellen mit Vorzeichenwechsel, v = Vorzeichen ganz links */
const bereiche=(xs,v)=>[-Infinity,...xs].map((a,i)=>[a,xs[i]??Infinity,i%2?-v:v]);
const monoSatz=b=>'Der Graph von $f$ '+und(b.map(([a,e,v])=>tut(v)+' für '+inIv(a,e)))+'.';
function c01(R,d,i){
  const nur="Von der Funktion $f$ kennst du nur die Ableitung $f'$. ";
  const wechsel=(x,v)=>`$f'$ wechselt bei ${S(x)} ${von(v)}. Dort hat $f$ einen ${art(-v)}.`;
  if(!d){
    const m=R.sign()*R.int(2,6),s=i%2?nz(R,5):R.int(-4,4),l=[-m*s,m],b=bereiche([s],-m);
    return {q:nur+'In welchem Intervall steigt der Graph von $f$ und in welchem fällt er?\n'+gl("f'",l),
      sol:[...loese(l).z,...[s-1,s+1].flatMap(x=>zeichen("f'",l,x)),wechsel(s,-m),`Der Graph ${tut(-m)} also bis ${S(s)} und ${tut(m)} danach.`,monoSatz(b)],graph:{art:'vorzeichen',n:"f'",k:l,b,w:[s]}};
  }
  if(d===1){
    const [p,q]=zweiStellen(R,i+1),a=R.sign()*R.pick([3,3,6]),k=kubisch(a,p,q,R.int(-5,5)),l=abl(k),b=bereiche([p,q],a);
    if(Math.abs(k[1])>45||[p,q].some(x=>an(k,x)%1))return null;
    return {q:'Gib alle Intervalle an, in denen der Graph von $f$ steigt oder fällt.\n'+gl('f',k),
      sol:[gl("f'",l),...loese(l).z,...proben([p,q]).flatMap(x=>zeichen("f'",l,x)),wechsel(p,a),wechsel(q,-a),monoSatz(b)],graph:{art:'verlauf',k,b,p:[p,q].map(x=>[x,an(k,x)])}};
  }
  const a=R.sign()*R.pick([1,1,2]),p=nz(R,3),x2=i%2,A=a===1?'':a===-1?'-':a,K='(x'+plus(-p)+')';   // x²·(x−p) oder x·(x−p)²
  const l=(x2?[0,p*p,-2*p,1]:[0,0,-p,1]).map(v=>v*a||0),fak=x=>x2?A+(A&&A!=='-'?'\\cdot ':'')+kl(x)+'\\cdot '+kl(x-p)+'^2':A+(A&&A!=='-'?'\\cdot ':'')+kl(x)+'^2\\cdot '+kl(x-p);
  const [n0,ein]=x2?[p,0]:[0,p],xs=[0,p].sort((u,v)=>u-v),b=bereiche([ein],-a),pr=proben(xs),j=xs.indexOf(n0);
  return {q:nur+'Gib die Intervalle an, in denen der Graph von $f$ steigt oder fällt. Begründe, ob du bei jeder Nullstelle von $f\'$ ein neues Intervall beginnen musst.\n'+S("f'(x)="+A+(x2?'x\\cdot '+K+'^2':'x^{2}\\cdot '+K)),
    sol:[S('0='+A+(x2?'x\\cdot '+K+'^2':'x^{2}\\cdot '+K)),NULLP,...(x2?[S('x_1=0'),S('0='+K+'^2'+WURZEL)]:[S('0=x^{2}'+WURZEL),S('x_1=0')]),S('0=x'+plus(-p)+STR+plus(p)),S('x_2='+p),...pr.map(x=>S("f'("+komma(x)+')='+fak(x)+'='+komma(an(l,x)))+', also '+vz(an(l,x))+'.'),
      `Bei ${S(n0)} bleibt $f'$ ${vz(an(l,pr[j]))}. Dort beginnt kein neues Intervall, der Graph ${tut(an(l,pr[j]))} einfach weiter.`,wechsel(ein,-a),monoSatz(b)],graph:{art:'vorzeichen',n:"f'",k:l,b,w:[ein],flach:n0}};
}
/* ---- C03 · Globale Extrema mit Rand ---- */
const wertSatz=(wort,y,xs)=>`Der ${wort} Wert ist ${S(zt(y))} an ${xs.length>1?'den Stellen':'der Stelle'} ${und(xs.map(x=>S(zt(x))))}.`;
function c03(R,d,i){
  const kopf='Bestimme den größten und den kleinsten Wert von $f$ im angegebenen Intervall. Gib auch die Stellen an, also die x-Werte.\n';
  if(!d){
    const a=R.pick([1,1,-1,2,-2]),s=R.int(-3,3),k=[a*s*s+R.int(-5,5),-2*a*s,a],l=abl(k),re=R.f()<.5,u=re?s+R.int(1,2):s-R.int(3,4),v=re?u+R.int(2,3):s-R.int(1,u-s<-3?2:1),w=[u,v].map(x=>an(k,x)),[lo,hi]=w[0]<w[1]?[0,1]:[1,0];
    if(Math.abs(u)>5||Math.abs(v)>5||v-u<2||w.some(y=>Math.abs(y)>50))return null;
    return {q:kopf+gl('f',k)+', Intervall '+S('['+u+';'+v+']'),
      sol:[gl("f'",l),...loese(l).z,`Die Stelle ${S(s)} liegt nicht im Intervall. Innen gibt es also keine Extremstelle. Vergleiche nur die Werte am Rand.`,...wert('f',k,u),...wert('f',k,v),wertSatz('kleinste',w[lo],[[u,v][lo]]),wertSatz('größte',w[hi],[[u,v][hi]])],
      graph:{art:'intervall',k,von:u,bis:v,p:[[u,w[0]],[v,w[1]]]}};
  }
  if(d===1){
    // Der Wert am Rand kommt innen noch einmal vor: f(h−2r) = f(h+r) und f(h+2r) = f(h−r)
    const r=R.pick([1,1,2]),h=i%2?nz(R,2):0,a=R.sign()*3,k=kubisch(a,h-r,h+r,R.int(-5,5)),l=abl(k),voll=R.f()<.5,li=R.f()<.5,u=voll||li?h-2*r:h-r-1,v=voll||!li?h+2*r:h+r+1;
    if(!voll&&r===1||Math.abs(u)>5||Math.abs(v)>5)return null;
    const xs=[u,h-r,h+r,v],y=xs.map(x=>an(k,x)),mi=Math.min(...y),ma=Math.max(...y),bei=z=>xs.filter((x,j)=>y[j]===z);
    if(y.some(z=>Math.abs(z)>60))return null;
    return {q:kopf+gl('f',k)+', Intervall '+S('['+u+';'+v+']'),
      sol:[gl("f'",l),...loese(l).z,'Beide Stellen liegen im Intervall. Vergleiche ihre Werte mit den Werten am Rand.',...xs.flatMap(x=>wert('f',k,x)),wertSatz('kleinste',mi,bei(mi)),wertSatz('größte',ma,bei(ma))],
      graph:{art:'intervall',k,von:u,bis:v,p:xs.map((x,j)=>[x,y[j]])}};
  }
  const a=R.pick([1,1,-1,-1,2,-2]),s=R.int(-3,3),e=R.int(-5,5),k=[a*s*s+e,-2*a*s,a],l=abl(k),kurz=R.int(1,2),lang=kurz+R.int(1,2),offenWeit=i%3<2,rechts=R.f()<.5;
  // offen ist entweder die weit entfernte Stelle (dann fehlt ein Wert) oder die nahe (dann gibt es beide)
  const O=s+(rechts?1:-1)*(offenWeit?lang:kurz),Z=s-(rechts?1:-1)*(offenWeit?kurz:lang),[u,v]=[Math.min(O,Z),Math.max(O,Z)],yO=an(k,O),yZ=an(k,Z),aussen=a>0?'größte':'kleinste',innen=a>0?'kleinste':'größte';
  if(Math.abs(O)>5||Math.abs(Z)>5||Math.max(Math.abs(yO),Math.abs(yZ))>40)return null;
  return {q:'Untersuche, ob $f$ im angegebenen Intervall einen größten und einen kleinsten Wert hat. Begründe, falls ein Wert fehlt.\n'+gl('f',k)+', Intervall '+S(iv(u,v,u===O?'(':'[',v===O?')':']')),
    sol:[gl("f'",l),...loese(l).z,`Die Stelle ${S(s)} liegt im Intervall.`,...wert('f',k,s),`Der Rand ${S(Z)} gehört zum Intervall.`,...wert('f',k,Z),`Der Rand ${S(O)} gehört nicht zum Intervall. In seiner Nähe nähert sich $f(x)$ dem Wert ${S('f('+O+')='+yO)}.`,wertSatz(innen,e,[s]),
      ...(offenWeit?[`Einen ${aussen}n Wert gibt es nicht. $f(x)$ kommt beliebig nah an ${S(yO)} heran, erreicht diese Zahl im Intervall aber nie.`]:[wertSatz(aussen,yZ,[Z]),`Der offene Rand stört nicht, denn ${S(yO)} liegt zwischen den beiden Werten.`])],
    graph:{art:'intervall',k,von:u,bis:v,p:[[s,e],[Z,yZ]],offen:[[O,yO]]}};
}
/* ---- C04 · Wertemenge ---- */
function c04(R,d,i){
  const kopf='Bestimme die Wertemenge von $f$. Sie enthält alle Werte, die $f(x)$ annimmt.',menge=t=>'Die Wertemenge ist '+S(t)+'.';
  if(!d){
    const a=R.pick([1,1,-1,2,-2,3,-3]),s=nz(R,6),e=nz(R,9),A=Math.abs(a)===1?(a<0?'-':''):a,W=a>0?iv(e,Infinity):iv(-Infinity,e);
    return {q:kopf+' $x$ darf jede Zahl sein.\n'+S('f(x)='+A+'(x'+plus(-s)+')^2'+plus(e)),
      sol:['Das Quadrat ist nie negativ. Am kleinsten ist es, wenn die Klammer $0$ ist.',S('0=x'+plus(-s)+STR+plus(s)),S('x='+s),...kette('f('+s+')',(A&&A!=='-'?A+'\\cdot ':A)+(s<0?'('+s+'+'+-s+')':'('+s+'-'+s+')')+'^2'+plus(e),e),
        `Die Parabel ist nach ${a>0?'oben':'unten'} geöffnet. ${S(e)} ist also der ${a>0?'kleinste':'größte'} Wert.`,`Einen ${a>0?'größten':'kleinsten'} Wert gibt es nicht. Alle ${a>0?'größeren':'kleineren'} Zahlen kommen vor.`,menge(W)],graph:{art:'menge',k:[a*s*s+e,-2*a*s,a],teile:[[-Infinity,Infinity]],w:[[a>0?e:-Infinity,a>0?Infinity:e]],p:[[s,e]]}};
  }
  if(d===1){
    const a=R.pick([1,1,-1,-1,2,-2]),s=R.int(-2,2),e=R.int(-5,5),k=[a*s*s+e,-2*a*s,a],l=abl(k),f=i%3,r=R.int(1,3),t=f===0?r:f===1?r+1:r-1,se=R.sign(),O=s+se*r,Z=s-se*t;   // f = 2: Der offene Rand liegt weiter weg
    if(!t||Math.abs(O)>5||Math.abs(Z)>5||Math.abs(k[0])>20)return null;
    const [u,v]=[Math.min(O,Z),Math.max(O,Z)],yO=an(k,O),yZ=an(k,Z),D=iv(u,v,u===O?'(':'[',v===O?')':']'),fern=f===2?yO:yZ,W=a>0?iv(e,fern,'[',f===2?')':']'):iv(fern,e,f===2?'(':'[',']'),Sp=2*s-O;
    return {q:kopf+' Begründe die Klammern, die du verwendest.\n'+gl('f',k)+' für '+S('x\\in '+D),
      sol:[gl("f'",l),...loese(l).z,...wert('f',k,s),`Das ist der ${a>0?'kleinste':'größte'} Wert. Er gehört dazu.`,`Rand ${S(Z)}, er gehört zum Definitionsbereich:`,...wert('f',k,Z),`Rand ${S(O)}, er gehört nicht zum Definitionsbereich:`,...wert('f',k,O),
        f===2?`Der Wert ${S(yO)} wird nicht erreicht. Deshalb steht dort eine runde Klammer.`:`Der Wert ${S(yO)} kommt trotzdem vor, denn es ist auch ${S('f('+Sp+')='+yO)}. ${f?'':'Deshalb steht dort eine eckige Klammer.'}`.trim(),menge(W)],
      graph:{art:'menge',k,teile:[[u,v]],offen:[[O,yO]],w:[a>0?[e,fern]:[fern,e]],p:[[s,e],[Z,yZ]]}};
  }
  const drei=i%2===0,a=R.pick(drei?[1,1,-1,2,-2]:[1,-1,2,-2]),c=R.int(-4,4),k=drei?[c,0,0,a]:[c,0,a],l=abl(k),g=drei?2:3,u1=-R.int(2,g),u2=R.int(u1+1,-1),v1=R.int(1,g-1),v2=R.int(v1+1,g);
  if(!drei&&-u1===v1&&-u2===v2)return null;
  // Teile: [u1;u2] und (v1;v2]
  const T=[[u1,u2,1,1],[v1,v2,0,1]].map(([p,q,x,y])=>{const A=an(k,p),B=an(k,q);return A<B?{lo:A,hi:B,l:x,h:y,auf:1}:{lo:B,hi:A,l:y,h:x,auf:0}}),w=t=>iv(t.lo,t.hi,t.l?'[':'(',t.h?']':')');
  const [A,B]=[...T].sort((p,q)=>p.lo-q.lo||q.l-p.l),luecke=B.lo>A.hi||B.lo===A.hi&&!B.l&&!A.h,ganz={lo:A.lo,l:A.l,hi:Math.max(A.hi,B.hi),h:A.hi>B.hi?A.h:B.hi>A.hi?B.h:A.h||B.h},dl=drei?a:-a;
  if(B.lo===A.hi&&luecke)return null;
  return {q:kopf+' Der Definitionsbereich besteht aus zwei Teilen, das Zeichen $\\cup$ verbindet sie. Erkläre, ob es bei den Werten eine Lücke gibt.\n'+gl('f',k)+' für '+S('x\\in ['+u1+';'+u2+']\\cup ('+v1+';'+v2+']'),
    sol:[gl("f'",l),drei?`$x^2$ ist in beiden Teilen positiv. $f'$ ist dort also ${vz(a)}, der Graph ${tut(a)}.`:`Für negative $x$ ist $f'$ ${vz(-a)}, der Graph ${tut(-a)}. Für positive $x$ ist $f'$ ${vz(a)}, der Graph ${tut(a)}.`,
      'Linker Teil:',...wert('f',k,u1),...wert('f',k,u2),`Das ergibt die Werte ${S(w(T[0]))}.`,'Rechter Teil:',...wert('f',k,v1),...wert('f',k,v2),`Das ergibt die Werte ${S(w(T[1]))}. Die Stelle ${S(v1)} gehört nicht dazu, deshalb steht bei ${S(an(k,v1))} eine runde Klammer.`,
      luecke?menge(w(A)+'\\cup '+w(B)):menge(w(ganz)),luecke?`Zwischen ${S(A.hi)} und ${S(B.lo)} ist eine Lücke. Diese Werte nimmt $f$ nicht an, auch nicht ${S(an(k,v1))}.`:'Beide Bereiche zusammen ergeben ein einziges Intervall. Es gibt keine Lücke.'],
    graph:{art:'menge',k,teile:[[u1,u2],[v1,v2]],offen:[[v1,an(k,v1)]],w:luecke?[[A.lo,A.hi],[B.lo,B.hi]]:[[ganz.lo,ganz.hi]],p:[u1,u2,v2].map(x=>[x,an(k,x)])}};
}
/*BEREICH-D*/
const BAU={C01:c01,C02:c02,C03:c03,C04:c04};
/* i = laufende Variante (a, b, …), damit auf einem Blatt nicht immer dieselbe Form steht */
function task(R,typ,d,i=R.int(0,59)){
  for(let n=0;n<5000;n++){const t=BAU[typ](R,d,i);if(t&&t.sol.every(passt))return {typ,...t}}
  throw Error('keine Aufgabe gefunden: '+typ);
}
/* Welche Typen kommen auf das Blatt? „Gemischt“ und Bereiche: nur Kern. „Gemischt“ wechselt zwischen den Bereichen */
function folge(R,choice,n){
  const one=types[choice-AB];
  if(one)return Array(n).fill(one);
  const kern=types.filter(t=>t.kern&&(!choice||t.block===choice)),da=[...new Set(kern.map(t=>t.block))],out=[],vorrat={};let runde=[];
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
    for(let versuch=0;items.length<2;versuch++){
      const t=task(R,b.id,s.d,lauf[b.id]);
      if(seen.has(t.q)&&versuch<300)continue;
      lauf[b.id]++;seen.add(t.q);items.push(t);
    }
    groups.push({typ:b.id,title:b.name,items});
  }
  const G=R.shuffle(['T5','T13','T6','T4']),basics=Array.from({length:Math.ceil(n/4)+3},(_,i)=>TT.grund(R,G[i%4],s.d,{v:'x',noGap:true}));
  return {code,groups,grund:basics.slice(0,-3),mehr:basics.slice(-3)};
}
return {types,byId,tipp,blocks,AB,KERN,CNT,VAR,encode,decode,makeSheet,oneTask:(typ,d,seed)=>task(TT.makeRng(seed),typ,d)};
})();
if(typeof module!=='undefined')module.exports=MT;
