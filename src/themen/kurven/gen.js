/* #11 · Funktionsuntersuchung. Kennungen wie im Katalog (C02 …). Gebaut sind Extrempunkte und Monotonie, Wendepunkte und Krümmung.
   Aufgabe: { typ, q (erste Zeile Auftrag, danach die Funktion), sol (Zeilen), graph (nur für das Bild zur Lösung) }
   Blattnummer: Die Bereiche stehen an festen Plätzen (blocks, A bis H wie im Katalog), Aufgabentypen beginnen erst bei AB.
   So können die übrigen Bereiche später dazukommen. Neue Typen immer HINTEN an die Liste types anhängen: Ihre Stelle steckt in der Blattnummer. */
var MT=(function(){
'use strict';
const TT=typeof MTT!=='undefined'?MTT:require('../../shared/terme.js');
const blocks=['Gemischt','Verlauf und Symmetrie','Nullstellen und Vorzeichen','Extrempunkte und Monotonie','Wendepunkte und Krümmung','Graphen von f, f′ und f″','Extremwertaufgaben','Funktionen aus Bedingungen','Funktionenscharen'];
const AB=20;
const types=[
  [3,'C02','Extrempunkte berechnen',['An einem Extrempunkt ist die Tangente waagerecht. Welche Stellen kommen dann infrage?',"Ist $f$ eine Funktion 3. Grades, dann ist $f'$ eine Funktion 2. Grades. Wie viele Nullstellen kann $f'$ also höchstens haben?",'An einem Extrempunkt ist die Tangente waagerecht. Welche Stellen kommen dann infrage?'],"Den y-Wert berechnest du mit $f$. Setzt du die Stelle in $f'$ ein, kommt immer $0$ heraus."],
  [3,'C01','Monotonie untersuchen','Der Graph kann nur an einer Extremstelle zwischen Steigen und Fallen wechseln. Welche Extremstellen gibt es?','In den Intervallen stehen x-Werte und nicht die y-Werte der Hochpunkte und Tiefpunkte.'],
  [3,'C03','Globale Extrema mit Rand',['Wo liegt der Scheitelpunkt der Parabel, im Intervall oder außerhalb?','Der größte Wert kann innen oder am Rand liegen. Wie viele Stellen kommen insgesamt infrage?','Manchmal kommt der größte oder kleinste Wert an zwei Stellen vor. Welche Stellen musst du vergleichen?'],'Der y-Wert eines Hochpunkts ist nicht automatisch der größte Wert im ganzen Intervall.'],
  [3,'C04','Wertemenge bestimmen','Wie tief und wie hoch kommt der Graph?','Der Definitionsbereich besteht aus x-Werten, die Wertemenge aus y-Werten. Verwechsle die beiden nicht.'],
  [4,'D02','Wendepunkte berechnen',['An welcher Stelle wird aus einer Linkskurve eine Rechtskurve oder umgekehrt?',"Ist $f$ eine Funktion 4. Grades, dann ist $f''$ eine Funktion 2. Grades. Wie viele Nullstellen kann $f''$ also höchstens haben?",'An welcher Stelle wird aus einer Linkskurve eine Rechtskurve oder umgekehrt?'],"Die Nullstellen von $f'$ sind mögliche Extremstellen. Für Wendepunkte brauchst du sie nicht."],
  [4,'D03','Sattelpunkte','Ein Sattelpunkt hat zwei besondere Eigenschaften. Welche sind das?','Waagerecht ist die Tangente auch am Hochpunkt und am Tiefpunkt. Das allein beweist noch keinen Sattelpunkt.'],
  [4,'D01','Krümmung untersuchen',["Die Funktion $f$ brauchst du hier nicht. Wo ist $f''$ positiv und wo negativ?",'Stell dir vor, du fährst mit dem Rad von links nach rechts auf dem Graphen. Lenkst du nach links oder nach rechts?','Welche Ableitung sagt dir, ob der Graph steigt? Welche sagt dir, wie er gekrümmt ist?'],'Linksgekrümmt heißt nicht, dass der Graph steigt. Er kann dabei auch fallen.'],
  [4,'D04','Stärkste Änderung im Sachzusammenhang',['Die Funktion $r$ ist schon die Änderungsrate. Wo ist ihr Wert am größten?','Der Graph von $f$ ist dort am steilsten. Welche besonderen Punkte haben diese Eigenschaft?','Welche drei Zeitpunkte kommen für die stärkste Änderung infrage?'],'Die stärkste Änderung ist etwas anderes als der größte Bestand.'],
  [4,'D05','Wendetangente','Für eine Gerade brauchst du einen Punkt und die Steigung. Woher bekommst du beides?',"$f''$ liefert nicht die Steigung der Tangente. An der Wendestelle kommt dort immer $0$ heraus."]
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
/* Die Bedingung steht zuerst da, dann wird gelöst. Bei Extrempunkten und Wendepunkten heißt sie notwendig, danach folgt die hinreichende */
const bed=(n,nw)=>(nw?'Notwendige Bedingung: ':'Bedingung: ')+S(n+'(x)=0'), null0=(n,k,nw)=>[bed(n,nw),...loese(k).z];
const HIN=n=>`Hinreichende Bedingung: $${n}$ wechselt an der Stelle das Vorzeichen.`, HIN2="Hinreichende Bedingung: $f'(x)=0$ und $f''(x)\\neq 0$", HIN3="Hinreichende Bedingung: $f''(x)=0$ und $f'''(x)\\neq 0$";
/* Probestellen: links, zwischen und rechts der Stellen, möglichst ganze Zahlen */
const mitte=(a,b)=>b-a>1?Math.min(Math.max(0,a+1),b-1):(a+b)/2;
const proben=xs=>[xs[0]-1,...xs.slice(1).map((x,i)=>mitte(xs[i],x)),xs.at(-1)+1];
const zeichen=(n,k,x)=>eine(n,k,x,'',gg0(an(k,x)));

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
      sol:[gl("f'",l),...null0("f'",l,1),HIN("f'"),...[s-1,s+1].flatMap(x=>zeichen("f'",l,x)),`$f'$ wechselt bei ${S(s)} ${von(-a)}. Dort liegt ein ${art(a)}.`,...wert('f',k,s),punktSatz([[s,e,a]])],graph:extrem(k,[[s,e,a]])};
  }
  if(d===1){
    const [p,q]=zweiStellen(R,i),a=R.sign()*R.pick([3,3,6]),k=kubisch(a,p,q,R.int(-5,5)),l=abl(k),m=abl(l),P=[p,q].map(x=>[x,an(k,x),an(m,x)]);
    if(P.some(z=>Math.abs(z[1])>60)||Math.abs(k[1])>45||P.some(z=>z[1]%1))return null;
    return {q:kopf+gl('f',k),sol:[gl("f'",l),...null0("f'",l,1),HIN2,gl("f''",m),...P.flatMap(([x,,v])=>eine("f''",m,x,`. Bei ${S(x)} liegt ein ${art(v)}.`,gg0(v))),...P.flatMap(([x])=>wert('f',k,x)),punktSatz(P)],graph:extrem(k,P)};
  }
  const s=R.sign(),c=R.int(-6,6),f=i%3,p=f===1?2:nz(R,2);
  const k=(f===0?[0,0,0,-4*p,3]:f===1?[0,0,0,-20,0,3]:[0,0,6*p*p,-8*p,3]).map(v=>v*s||0);k[0]=c;
  const l=abl(k),m=abl(l),g=loese(l),xs=g.x,offen=xs.filter(x=>!an(m,x)),P=xs.filter(x=>an(m,x)).map(x=>[x,an(k,x),an(m,x)]),pr=proben(xs);
  return {q:"Untersuche den Graphen von $f$ auf Extrempunkte. An einer Stelle ist auch die zweite Ableitung $0$. Erkläre, wie du dort vorgehst.\n"+gl('f',k),
    sol:[gl("f'",l),bed("f'",1),...g.z,HIN2,gl("f''",m),...P.flatMap(([x,,v])=>eine("f''",m,x,`. Bei ${S(x)} liegt ein ${art(v)}.`,gg0(v))),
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
  const wechsel=(x,v)=>`$f'$ wechselt bei ${S(x)} ${von(v)}. Dort liegt ein ${art(-v)}.`;
  if(!d){
    const m=R.sign()*R.int(2,6),s=i%2?nz(R,5):R.int(-4,4),l=[-m*s,m],b=bereiche([s],-m);
    return {q:nur+'Die Skizze zeigt den Graphen von $f\'$ ohne Zahlen. In welchem Intervall steigt der Graph von $f$ und in welchem fällt er?\n'+gl("f'",l),
      sol:[...null0("f'",l),...[s-1,s+1].flatMap(x=>zeichen("f'",l,x)),wechsel(s,-m),`Der Graph ${tut(-m)} also bis ${S(s)} und ${tut(m)} danach.`,monoSatz(b)],graph:{art:'vorzeichen',n:"f'",k:l,b,w:[s],blatt:1}};
  }
  if(d===1){
    const [p,q]=zweiStellen(R,i+1),a=R.sign()*R.pick([3,3,6]),k=kubisch(a,p,q,R.int(-5,5)),l=abl(k),b=bereiche([p,q],a);
    if(Math.abs(k[1])>45||[p,q].some(x=>an(k,x)%1))return null;
    return {q:'Gib alle Intervalle an, in denen der Graph von $f$ steigt oder fällt.\n'+gl('f',k),
      sol:[gl("f'",l),...null0("f'",l),...proben([p,q]).flatMap(x=>zeichen("f'",l,x)),wechsel(p,a),wechsel(q,-a),monoSatz(b)],graph:{art:'verlauf',k,b,p:[p,q].map(x=>[x,an(k,x)])}};
  }
  const a=R.sign()*R.pick([1,1,2]),p=nz(R,3),x2=i%2,A=a===1?'':a===-1?'-':a,K='(x'+plus(-p)+')';   // x²·(x−p) oder x·(x−p)²
  const l=(x2?[0,p*p,-2*p,1]:[0,0,-p,1]).map(v=>v*a||0),fak=x=>x2?A+(A&&A!=='-'?'\\cdot ':'')+kl(x)+'\\cdot '+kl(x-p)+'^2':A+(A&&A!=='-'?'\\cdot ':'')+kl(x)+'^2\\cdot '+kl(x-p);
  const [n0,ein]=x2?[p,0]:[0,p],xs=[0,p].sort((u,v)=>u-v),b=bereiche([ein],-a),pr=proben(xs),j=xs.indexOf(n0);
  return {q:nur+'Gib die Intervalle an, in denen der Graph von $f$ steigt oder fällt. Begründe, ob du bei jeder Nullstelle von $f\'$ ein neues Intervall beginnen musst.\n'+S("f'(x)="+A+(x2?'x\\cdot '+K+'^2':'x^{2}\\cdot '+K)),
    sol:[bed("f'"),S('0='+A+(x2?'x\\cdot '+K+'^2':'x^{2}\\cdot '+K)),NULLP,...(x2?[S('x_1=0'),S('0='+K+'^2'+WURZEL)]:[S('0=x^{2}'+WURZEL),S('x_1=0')]),S('0=x'+plus(-p)+STR+plus(p)),S('x_2='+p),...pr.map(x=>S("f'("+komma(x)+')='+fak(x)+'='+komma(an(l,x))+gg0(an(l,x)))),
      `Bei ${S(n0)} bleibt $f'$ ${vz(an(l,pr[j]))}. Dort liegt ein Sattelpunkt und es beginnt kein neues Intervall, der Graph ${tut(an(l,pr[j]))} einfach weiter.`,wechsel(ein,-a),monoSatz(b)],graph:{art:'vorzeichen',n:"f'",k:l,b,w:[ein],flach:n0}};
}
/* ---- C03 · Globale Extrema mit Rand ---- */
const wertSatz=(wort,y,xs)=>`Der ${wort} Wert ist ${S(zt(y))} an ${xs.length>1?'den Stellen':'der Stelle'} ${und(xs.map(x=>S(zt(x))))}.`;
function c03(R,d,i){
  const kopf='Bestimme den größten und den kleinsten Wert von $f$ im angegebenen Intervall. Gib auch die Stellen an, also die x-Werte.\n';
  if(!d){
    const a=R.pick([1,1,-1,2,-2]),s=R.int(-3,3),k=[a*s*s+R.int(-5,5),-2*a*s,a],l=abl(k),re=R.f()<.5,u=re?s+R.int(1,2):s-R.int(3,4),v=re?u+R.int(2,3):s-R.int(1,u-s<-3?2:1),w=[u,v].map(x=>an(k,x)),[lo,hi]=w[0]<w[1]?[0,1]:[1,0];
    if(Math.abs(u)>5||Math.abs(v)>5||v-u<2||w.some(y=>Math.abs(y)>50))return null;
    return {q:kopf+gl('f',k)+', Intervall '+S('['+u+';'+v+']'),
      sol:[gl("f'",l),...null0("f'",l),`Die Stelle ${S(s)} liegt nicht im Intervall. Innen gibt es also keine Extremstelle. Vergleiche nur die Werte am Rand.`,...wert('f',k,u),...wert('f',k,v),wertSatz('kleinste',w[lo],[[u,v][lo]]),wertSatz('größte',w[hi],[[u,v][hi]])],
      graph:{art:'intervall',k,von:u,bis:v,p:[[u,w[0]],[v,w[1]]]}};
  }
  if(d===1){
    // Der Wert am Rand kommt innen noch einmal vor: f(h−2r) = f(h+r) und f(h+2r) = f(h−r)
    const r=R.pick([1,1,2]),h=i%2?nz(R,2):0,a=R.sign()*3,k=kubisch(a,h-r,h+r,R.int(-5,5)),l=abl(k),voll=R.f()<.5,li=R.f()<.5,u=voll||li?h-2*r:h-r-1,v=voll||!li?h+2*r:h+r+1;
    if(!voll&&r===1||Math.abs(u)>5||Math.abs(v)>5)return null;
    const xs=[u,h-r,h+r,v],y=xs.map(x=>an(k,x)),mi=Math.min(...y),ma=Math.max(...y),bei=z=>xs.filter((x,j)=>y[j]===z);
    if(y.some(z=>Math.abs(z)>60))return null;
    return {q:kopf+gl('f',k)+', Intervall '+S('['+u+';'+v+']'),
      sol:[gl("f'",l),...null0("f'",l),'Beide Stellen liegen im Intervall. Vergleiche ihre Werte mit den Werten am Rand.',...xs.flatMap(x=>wert('f',k,x)),wertSatz('kleinste',mi,bei(mi)),wertSatz('größte',ma,bei(ma))],
      graph:{art:'intervall',k,von:u,bis:v,p:xs.map((x,j)=>[x,y[j]])}};
  }
  if(i%3){                                                                     // f = ±x⁴ ∓ 2p²x² + c: drei Stellen mit f′ = 0, mindestens eine liegt außerhalb
    const a=R.sign(),p=R.int(1,2),k=[R.int(-6,6),0,-2*a*p*p,0,a],l=abl(k),u=R.int(-3,1),v=R.int(u+2,3),alle=[-p,0,p],in_=alle.filter(x=>x>u&&x<v),aus=alle.filter(x=>x<u||x>v);
    if(!in_.length||!aus.length||in_.length+aus.length<3)return null;
    const xs=[u,...in_,v],y=xs.map(x=>an(k,x)),mi=Math.min(...y),ma=Math.max(...y),bei=z=>xs.filter((x,j)=>y[j]===z),liegt=l=>l.length>1?'liegen':'liegt';
    return {q:kopf+gl('f',k)+', Intervall '+S('['+u+';'+v+']'),
      sol:[gl("f'",l),...null0("f'",l),`Im Intervall ${liegt(in_)} ${und(in_.map(x=>S(x)))}. Nicht im Intervall ${liegt(aus)} ${und(aus.map(x=>S(x)))}.`,'Vergleiche die Werte innen mit den Werten am Rand.',...xs.flatMap(x=>wert('f',k,x)),wertSatz('kleinste',mi,bei(mi)),wertSatz('größte',ma,bei(ma))],
      graph:{art:'intervall',k,von:u,bis:v,p:xs.map((x,j)=>[x,y[j]])}};
  }
  const a=R.pick([1,1,-1,-1,2,-2]),s=R.int(-3,3),e=R.int(-5,5),k=[a*s*s+e,-2*a*s,a],l=abl(k),kurz=R.int(1,2),lang=kurz+R.int(1,2),offenWeit=i%2===0,rechts=R.f()<.5;
  // offen ist entweder die weit entfernte Stelle (dann fehlt ein Wert) oder die nahe (dann gibt es beide)
  const O=s+(rechts?1:-1)*(offenWeit?lang:kurz),Z=s-(rechts?1:-1)*(offenWeit?kurz:lang),[u,v]=[Math.min(O,Z),Math.max(O,Z)],yO=an(k,O),yZ=an(k,Z),aussen=a>0?'größte':'kleinste',innen=a>0?'kleinste':'größte';
  if(Math.abs(O)>5||Math.abs(Z)>5||Math.max(Math.abs(yO),Math.abs(yZ))>40)return null;
  return {q:'Untersuche, ob $f$ im angegebenen Intervall einen größten und einen kleinsten Wert hat. Begründe, falls ein Wert fehlt.\n'+gl('f',k)+', Intervall '+S(iv(u,v,u===O?'(':'[',v===O?')':']')),
    sol:[gl("f'",l),...null0("f'",l),`Die Stelle ${S(s)} liegt im Intervall.`,...wert('f',k,s),`Der Rand ${S(Z)} gehört zum Intervall.`,...wert('f',k,Z),`Der Rand ${S(O)} gehört nicht zum Intervall. Rechne den Wert dort trotzdem aus:`,...wert('f',k,O),`Nähert sich $x$ diesem Rand, nähert sich $f(x)$ der Zahl ${S(yO)}.`,wertSatz(innen,e,[s]),
      ...(offenWeit?[`Einen ${aussen}n Wert gibt es nicht. $f(x)$ kommt beliebig nah an ${S(yO)} heran, erreicht diese Zahl im Intervall aber nie.`]:[wertSatz(aussen,yZ,[Z]),`Die Zahl ${S(yO)} am offenen Rand ändert daran nichts, denn sie liegt zwischen ${S(Math.min(e,yZ))} und ${S(Math.max(e,yZ))}.`])],
    graph:{art:'intervall',k,von:u,bis:v,p:[[s,e],[Z,yZ]],offen:[[O,yO]]}};
}
/* ---- C04 · Wertemenge ---- */
function c04(R,d,i){
  const kopf='Bestimme die Wertemenge von $f$. Sie enthält alle Werte, die $f(x)$ annimmt.',menge=t=>'Die Wertemenge ist '+S(t)+'.';
  if(!d){
    const a=R.pick([1,1,-1,2,-2,3,-3]),s=nz(R,6),e=nz(R,9),A=Math.abs(a)===1?(a<0?'-':''):a,W=a>0?iv(e,Infinity):iv(-Infinity,e);
    return {q:kopf+' $x$ darf jede Zahl sein.\n'+S('f(x)='+A+'(x'+plus(-s)+')^2'+plus(e)),
      sol:['Das Quadrat ist nie negativ. Am kleinsten ist es, wenn die Klammer $0$ ist.',S('0=x'+plus(-s)+STR+plus(s)),S('x='+s),...kette('f('+s+')',(A&&A!=='-'?A+'\\cdot ':A)+(s<0?'('+s+'+'+-s+')':'('+s+'-'+s+')')+'^2'+plus(e),e),
        `Der Scheitelpunkt ist ${pkt('S',s,e)}. Die Parabel ist nach ${a>0?'oben':'unten'} geöffnet. ${S(e)} ist also der ${a>0?'kleinste':'größte'} Wert.`,`Einen ${a>0?'größten':'kleinsten'} Wert gibt es nicht. Alle ${a>0?'größeren':'kleineren'} Zahlen kommen vor.`,menge(W)],graph:{art:'menge',k:[a*s*s+e,-2*a*s,a],teile:[[-Infinity,Infinity]],w:[[a>0?e:-Infinity,a>0?Infinity:e]],p:[[s,e]]}};
  }
  const a=R.pick([1,1,-1,-1,2,-2]),s=R.int(-2,2),e=R.int(-5,5),k=[a*s*s+e,-2*a*s,a],l=abl(k),f=i%3,r=R.int(1,3),t=f===0&&d===2?r:f===2?r-1:r+1,se=R.sign(),O=s+se*r,Z=s-se*t;   // Experte: O ist der offene Rand, bei f = 2 liegt er weiter weg
  if(!t||Math.abs(O)>5||Math.abs(Z)>5||Math.abs(k[0])>20)return null;
  const [u,v]=[Math.min(O,Z),Math.max(O,Z)],yO=an(k,O),yZ=an(k,Z),fern=r>t?yO:yZ,wort=a>0?'kleinste':'größte',gegen=a>0?'größte':'kleinste';
  const kopfZeilen=[gl("f'",l),...null0("f'",l),`Die Stelle ${S(s)} liegt im Definitionsbereich.`,...wert('f',k,s),`Die Parabel ist nach ${a>0?'oben':'unten'} geöffnet. Das ist also der ${wort} Wert.`];
  if(d===1)return {q:kopf+'\n'+gl('f',k)+' für '+S('x\\in ['+u+';'+v+']'),
    sol:[...kopfZeilen,'Berechne die Werte an den beiden Rändern:',...wert('f',k,u),...wert('f',k,v),`Der ${gegen} Wert ist ${S(fern)}. Alle Zahlen dazwischen kommen auch vor.`,menge(iv(Math.min(e,fern),Math.max(e,fern)))],
    graph:{art:'menge',k,teile:[[u,v]],w:[[Math.min(e,fern),Math.max(e,fern)]],p:[[s,e],[u,an(k,u)],[v,an(k,v)]]}};
  const D=iv(u,v,u===O?'(':'[',v===O?')':']'),W=a>0?iv(e,fern,'[',f===2?')':']'):iv(fern,e,f===2?'(':'[',']'),Sp=2*s-O;
  return {q:kopf+' Ein Rand gehört nicht zum Definitionsbereich. Begründe die Klammern, die du verwendest.\n'+gl('f',k)+' für '+S('x\\in '+D),
    sol:[...kopfZeilen,`${S(e)} kommt vor. Deshalb steht dort eine eckige Klammer.`,`Der Rand ${S(Z)} gehört zum Definitionsbereich.`,...wert('f',k,Z),`Der Rand ${S(O)} gehört nicht zum Definitionsbereich. Rechne den Wert dort trotzdem aus:`,...wert('f',k,O),
      f===2?`Weiter weg vom Scheitelpunkt liegt ${S(O)}. ${S('f(x)')} kommt beliebig nah an ${S(yO)} heran, erreicht diese Zahl aber nie. Deshalb steht dort eine runde Klammer.`:
      f?`Weiter weg vom Scheitelpunkt liegt ${S(Z)}. Der ${gegen} Wert ist also ${S(yZ)}. Er kommt vor, deshalb steht dort eine eckige Klammer.`:
        `Beide Ränder sind gleich weit vom Scheitelpunkt entfernt. Der Wert ${S(yO)} kommt trotzdem vor, denn es ist auch ${S('f('+Sp+')='+yO)}. Deshalb steht dort eine eckige Klammer.`,menge(W)],
    graph:{art:'menge',k,teile:[[u,v]],offen:[[O,yO]],w:[a>0?[e,fern]:[fern,e]],p:[[s,e],[Z,yZ]]}};
}
/* ---- Wendepunkte und Krümmung. v = Vorzeichen von f″ links der Stelle: positiv heißt Links-Rechts ---- */
const wArt=v=>v>0?'Links-Rechts-Wendepunkt':'Rechts-Links-Wendepunkt', gekr=v=>v>0?'linksgekrümmt':'rechtsgekrümmt';
const F2="f''", F3="f'''";
const wSatz=(x,v)=>`$f''$ wechselt bei ${S(zt(x))} ${von(v)}. Dort liegt ein ${wArt(v)}.`;
/* Dritte Ableitung (Paul, 26.12.2026): f‴ < 0 heißt Links-Rechts, f‴ > 0 heißt Rechts-Links. Ist die Art nicht gefragt, genügt ≠ 0 */
const mitArt=(l3,x)=>{const v=an(l3,x);return eine(F3,l3,x,`. Bei ${S(zt(x))} liegt ein ${wArt(-v)}.`,gg0(v))};
const ohneArt=(l3,x)=>eine(F3,l3,x,`. Bei ${S(zt(x))} liegt ein Wendepunkt.`,'\\neq 0');
const wPunkte=l=>'Der Graph hat '+und(l.map(([x,y,v],i)=>`den ${wArt(v)} ${pkt(l.length>1?'W_'+(i+1):'W',x,y)}`))+'.';
const alleAbl=k=>{const a=abl(k),b=abl(a);return [a,b,abl(b)]};
/* Grad 4 mit f″ = 12a(x−p)(x−q), p+q gerade */
const grad4=(a,p,q,c,d)=>[d,c,6*p*q,-2*(p+q),1].map((v,i)=>i<2?v:a*v||0);
/* ---- D02 · Wendepunkte ---- */
function d02(R,d,i){
  if(!d){
    const a=R.pick([1,1,-1,-1,2,-2]),w=i%4?nz(R,2):0,c=R.int(-5,5),e=R.int(-6,6),k=[e,c,-3*a*w||0,a],[l,m,n]=alleAbl(k),y=an(k,w);
    return {q:'Berechne den Wendepunkt des Graphen von $f$ und gib seine Art an. Beim Links-Rechts-Wendepunkt geht eine Linkskurve in eine Rechtskurve über, beim Rechts-Links-Wendepunkt ist es umgekehrt.\n'+gl('f',k),
      sol:[gl("f'",l),gl(F2,m),gl(F3,n),...null0(F2,m,1),HIN3,...mitArt(n,w),`Links von ${S(w)} ist es eine ${a>0?'Rechtskurve':'Linkskurve'}, rechts davon eine ${a>0?'Linkskurve':'Rechtskurve'}.`,...wert('f',k,w),wPunkte([[w,y,-a]])],graph:{art:'punkte',k,p:[[w,y,'W']]}};
  }
  if(d===1){
    const [p,q]=zweiStellen(R,i),a=R.sign(),k=grad4(a,p,q,...(R.f()<.5?[R.int(-6,6),0]:[0,R.int(-6,6)])),[l,m,n]=alleAbl(k),P=[[p,an(k,p),a],[q,an(k,q),-a]];
    if(P.some(z=>Math.abs(z[1])>90))return null;
    return {q:'Berechne die Wendepunkte des Graphen von $f$ und gib jeweils die Art an.\n'+gl('f',k),
      sol:[gl("f'",l),gl(F2,m),gl(F3,n),...null0(F2,m,1),HIN3,...P.flatMap(([x])=>mitArt(n,x)),...P.flatMap(([x])=>wert('f',k,x)),wPunkte(P)],graph:{art:'punkte',k,p:P.map(([x,y])=>[x,y,'W'])}};
  }
  const s=R.sign(),p=i%3===2?nz(R,2):R.sign()*R.pick([1,1,2]),c=R.f()<.5?0:R.int(-6,6),e=R.int(-6,6),k=(i%3===2?[0,0,6*p*p,-4*p,1]:[0,0,0,0,-5*p,3]).map(v=>v*s||0);k[0]=e;k[1]=c;
  const [l,m,o]=alleAbl(k),g=loese(m),xs=g.x,pr=proben(xs),L=xs.map((x,j)=>[x,an(m,pr[j]),an(m,pr[j+1])]),P=L.filter(([,u,v])=>u*v<0).map(([x,u])=>[x,an(k,x),Math.sign(u)]),flach=L.filter(([,u,v])=>u*v>0).map(z=>z[0]);
  if(P.some(z=>Math.abs(z[1])>90))return null;
  return {q:"Untersuche den Graphen von $f$ auf Wendepunkte. Begründe bei jeder Lösung von $f''(x)=0$, ob dort ein Wendepunkt liegt.\n"+gl('f',k),
    sol:[gl("f'",l),gl(F2,m),gl(F3,o),bed(F2,1),...g.z,HIN3,...L.flatMap(([x,u,v],j)=>u*v<0?mitArt(o,x):[...eine(F3,o,x,`. Das entscheidet nichts. Prüfe deshalb, ob $f''$ bei ${S(x)} das Vorzeichen wechselt.`),...[pr[j],pr[j+1]].flatMap(z=>zeichen(F2,m,z)),`$f''$ bleibt ${vz(u)}. Bei ${S(x)} liegt kein Wendepunkt.`]),...P.flatMap(([x])=>wert('f',k,x)),
      P.length?wPunkte(P):`Der Graph hat keinen Wendepunkt. Er ist überall ${gekr(s)}.`],graph:{art:'punkte',k,p:P.map(([x,y])=>[x,y,'W']),flach}};
}
/* ---- D03 · Sattelpunkte ---- */
const hoch3=(a,s,m,e)=>[e-a*s**3-m*s,3*a*s*s+m,-3*a*s||0,a].map(v=>v||0);   // a(x−s)³ + m(x−s) + e
function d03(R,d,i){
  if(!d){
    // mal Sattelpunkt, mal Wendepunkt mit Steigung g, mal Extrempunkt mit f″(s) = 2b (Paul, 25.12.2026)
    const a=R.pick([1,1,-1,-1,2,-2]),s=i%4?nz(R,2):0,e=R.int(-9,9),fall=R.pick(['ja','ja','ja','steigung','steigung','extrem','extrem']),g=fall==='steigung'?nz(R,4):0,b=fall==='extrem'?nz(R,3):0;
    const k=hoch3(a,s,g,e).map((v,j)=>v+[b*s*s,-2*b*s,b,0][j]||0),[l,m,n]=alleAbl(k),nein=`Der Graph hat an der Stelle ${S('x='+s)} keinen Sattelpunkt.`;
    return {q:`Prüfe, ob der Graph von $f$ an der Stelle ${S('x='+s)} einen Sattelpunkt hat. Ein Sattelpunkt ist ein Wendepunkt mit waagerechter Tangente.\n`+gl('f',k),
      sol:g?[gl("f'",l),...eine("f'",l,s,'. Die Tangente ist nicht waagerecht.'),nein]:b?[gl("f'",l),...eine("f'",l,s,'. Die Tangente ist waagerecht.'),gl(F2,m),...eine(F2,m,s,'. Das ist nicht $0$, also liegt dort kein Wendepunkt.'),nein]:
      [gl("f'",l),...eine("f'",l,s,'. Die Tangente ist waagerecht.'),gl(F2,m),...eine(F2,m,s,''),gl(F3,n),...mitArt(n,s),...wert('f',k,s),`Der Graph hat den Sattelpunkt ${pkt('W',s,e)}. Er ist zugleich ein ${wArt(-a)}.`],graph:{art:'punkte',k,p:[[s,e,b?b<0?'H':'T':'W']],t:[[e-g*s,g]]}};
  }
  if(d===1){
    const a=R.pick([1,1,-1,-1,2,-2]),s=nz(R,2),g=i%2?0:nz(R,4),e=R.int(-9,9),k=hoch3(a,s,g,e),[l,m,n]=alleAbl(k);
    return {q:'Berechne den Wendepunkt des Graphen von $f$. Entscheide, ob er ein Sattelpunkt ist.\n'+gl('f',k),
      sol:[gl("f'",l),gl(F2,m),gl(F3,n),...null0(F2,m,1),HIN3,...ohneArt(n,s),...wert('f',k,s),`Steigung im Wendepunkt ${pkt('W',s,e)}:`,...kette("f'("+s+')',setz(l,s),g),
        g?`Die Steigung ist nicht $0$. ${pkt('W',s,e)} ist kein Sattelpunkt.`:`Die Tangente ist waagerecht. ${pkt('W',s,e)} ist ein Sattelpunkt.`],graph:{art:'punkte',k,p:[[s,e,'W']],t:[[e-g*s,g]]}};
  }
  const n=[5,4,7,6][i%4],a=R.sign()*R.int(1,3),e=R.int(-9,9),k=[e,...Array(n-1).fill(0),a],[l,m,o]=alleAbl(k),ja=n%2===1;
  return {q:"Untersuche, ob der Graph von $f$ an der Stelle $x=0$ einen Sattelpunkt hat. Erkläre, warum dir $f'''(0)$ dabei nicht hilft.\n"+gl('f',k),
    sol:[gl("f'",l),"$f'(0)=0$. Die Tangente ist waagerecht.",gl(F2,m),"$f''(0)=0$",gl(F3,o),"$f'''(0)=0$. Damit kannst du einen Wendepunkt weder nachweisen noch ausschließen. Prüfe das Vorzeichen von $f''$.",...[-1,1].flatMap(x=>zeichen(F2,m,x)),
      ...(ja?[wSatz(0,-a),...wert('f',k,0),`Der Graph hat den Sattelpunkt ${pkt('W',0,e)}. Er ist zugleich ein ${wArt(-a)}.`]:
        [`$f''$ bleibt ${vz(a)}. Bei $0$ liegt kein Wendepunkt, also auch kein Sattelpunkt.`,...[-1,1].flatMap(x=>zeichen("f'",l,x)),...wert('f',k,0),`$f'$ wechselt bei $0$ ${von(-a)}. Der Graph hat dort den ${art(a)} ${pkt(a<0?'H':'T',0,e)}.`])],
    graph:{art:'punkte',k,p:[[0,e,ja?'W':a<0?'H':'T']],t:[[e,0]]}};
}
/* ---- D01 · Krümmung ---- */
const krSatz=b=>'Der Graph von $f$ ist '+und(b.map(([a,e,v])=>gekr(v)+' für '+inIv(a,e)))+'.';
function d01(R,d,i){
  if(!d){
    const m=R.sign()*R.pick([2,3,4,6,6,12]),s=i%4?nz(R,5):0,l=[-m*s||0,m],b=bereiche([s],-m);
    return {q:"Von der Funktion $f$ kennst du nur die zweite Ableitung $f''$. In welchem Intervall ist der Graph von $f$ linksgekrümmt und in welchem rechtsgekrümmt?\n"+gl(F2,l),
      sol:[...null0(F2,l),...[s-1,s+1].flatMap(x=>zeichen(F2,l,x)),wSatz(s,-m),krSatz(b)],graph:{art:'vorzeichen',n:F2,k:l,b,w:[s]}};
  }
  if(d===1){
    const [p,q]=zweiStellen(R,i+1),a=R.sign(),k=grad4(a,p,q,R.int(-6,6),R.int(-6,6)),[l,m]=alleAbl(k),b=bereiche([p,q],a);
    return {q:'Gib alle Intervalle an, in denen der Graph von $f$ linksgekrümmt oder rechtsgekrümmt ist.\n'+gl('f',k),
      sol:[gl("f'",l),gl(F2,m),...null0(F2,m),...proben([p,q]).flatMap(x=>zeichen(F2,m,x)),wSatz(p,a),wSatz(q,-a),krSatz(b)],graph:{art:'verlauf',kr:1,k,b,p:[p,q].map(x=>[x,an(k,x)])}};
  }
  const [p,q]=zweiStellen(R,i),a=R.sign()*R.pick([3,3,6]),k=kubisch(a,p,q,R.int(-5,5)),[l,m]=alleAbl(k),h=(p+q)/2,B=bereiche([p,q],a),C=bereiche([h],-a);
  const [mo,kr]=[[1,1],[-1,1],[1,-1],[-1,-1]][i%4],[A]=B.filter(z=>z[2]*mo>0).flatMap(([u,v])=>C.filter(z=>z[2]*kr>0).map(([x,y])=>[Math.max(u,x),Math.min(v,y)])).filter(([u,v])=>u<v),flach=mo*kr<0;
  return {q:`Gib das Intervall an, in dem der Graph von $f$ ${tut(mo)} und zugleich ${gekr(kr)} ist. Beschreibe, ob er dort immer steiler oder immer flacher wird.\n`+gl('f',k),
    sol:[gl("f'",l),...null0("f'",l),...proben([p,q]).flatMap(x=>zeichen("f'",l,x)),monoSatz(B),gl(F2,m),...null0(F2,m),...[h-1,h+1].flatMap(x=>zeichen(F2,m,x)),wSatz(h,-a),krSatz(C),`Beides zusammen gilt für ${inIv(...A)}.`,
      `Die Steigung ist dort ${vz(mo)} und wird ${kr>0?'größer':'kleiner'}. Der Graph ${tut(mo)} also immer ${flach?'flacher':'steiler'}.`],graph:{art:'verlauf',kr:1,k,b:[[...A,kr]],p:[[h,an(k,h),'W']],ganz:1}};
}
/* ---- D04 · Stärkste Änderung. Alle Sachtexte sind eigene ---- */
const zeit=s=>s.replace(/\$([^$]+)\$/g,(m,f)=>'$'+f.replace(/\\text\{[^}]*\}|x/g,z=>z==='x'?'t':z)+'$');       // x wird zu t
const RATE=[   // t = Text, f = Frage, a = Antwort (Zeit, Wert), A = Vorfaktoren, s = mögliche Stellen, b = Rate am Rand mindestens (von, bis), nx und ny = Achsen
  {t:'Auf einem Schulfest backt die 10b Waffeln. Die Funktion $r$ gibt an, wie viele Waffeln pro Stunde $t$ Stunden nach Beginn des Festes verkauft werden.',f:'Berechne, wann der Verkauf am besten läuft und wie viele Waffeln pro Stunde es dann sind.',a:(t,v)=>`Nach ${t} Stunden läuft der Verkauf am besten. Dann werden ${v} Waffeln pro Stunde verkauft.`,A:[2,3],s:[2,3,4],b:[6,12],nx:'Stunden',ny:'Waffeln pro Stunde'},
  {t:'Eine Bücherei nimmt Bücher an einem Automaten zurück. Die Funktion $r$ gibt an, wie viele Bücher pro Stunde $t$ Stunden nach dem Öffnen abgegeben werden.',f:'Berechne, wann die meisten Bücher pro Stunde zurückkommen und wie viele es dann sind.',a:(t,v)=>`Nach ${t} Stunden kommen die meisten Bücher zurück, nämlich ${v} Bücher pro Stunde.`,A:[2,5],s:[3,4],nx:'Stunden',ny:'Bücher pro Stunde'},
  {t:'Am Vormittag wird der Wind stärker, später lässt er wieder nach. Die Funktion $r$ gibt an, welche Leistung in Kilowatt ein Windrad $t$ Stunden nach 8 Uhr hat. Die Leistung ist die Änderungsrate der Energie.',f:'Berechne, wann die Leistung am größten ist und wie groß sie dann ist.',a:(t,v)=>`Nach ${t} Stunden ist die Leistung am größten, nämlich ${v} Kilowatt.`,A:[5,10,20],s:[4,5,6],nx:'Stunden',ny:'kW'},
  {t:'Eine Schülerband stellt ein neues Lied ins Netz. Die Funktion $r$ gibt an, wie viele Aufrufe pro Tag das Lied nach $t$ Tagen bekommt.',f:'Berechne, wann das Lied die meisten Aufrufe pro Tag bekommt und wie viele es dann sind.',a:(t,v)=>`Nach ${t} Tagen bekommt das Lied die meisten Aufrufe, nämlich ${v} Aufrufe pro Tag.`,A:[10,20,50],nx:'Tage',ny:'Aufrufe pro Tag'}];
const BESTAND=[   // auf: 1 nimmt zu, −1 nimmt ab. A = Vorfaktoren, s = mögliche Wendestellen, g = zusätzliche Rate, r = Rest am Anfang bzw. Ende
  {auf:1,t:'Apfelringe sollen bei niedriger Temperatur trocknen. Dafür heizt ein Ofen auf. Die Funktion $f$ gibt die Temperatur im Ofen in Grad Celsius nach $t$ Minuten an.',f:'Berechne, wann die Temperatur am schnellsten steigt und wie schnell sie dann steigt.',a:(t,v)=>`Nach ${t} Minuten steigt die Temperatur am schnellsten, nämlich um ${v} Grad pro Minute.`,A:[1],s:[2],g:[0,1,2,3],r:[18,24,1],nx:'Minuten',ny:'°C'},
  {auf:1,t:'Ein Sportverein startet einen neuen Kanal. Die Funktion $f$ gibt an, wie viele Menschen dem Kanal nach $t$ Wochen folgen.',f:'Berechne, wann die Zahl am schnellsten wächst und wie schnell sie dann wächst.',a:(t,v)=>`Nach ${t} Wochen wächst die Zahl am schnellsten, nämlich um ${v} Menschen pro Woche.`,A:[2,3,5],s:[2,3,4],g:[0,5,10],r:[10,80,10],nx:'Wochen',ny:'Menschen'},
  {auf:-1,t:'Aus einem Silo rieselt Futter in einen Anhänger. Die Funktion $f$ gibt an, wie viele Kilogramm Futter nach $t$ Minuten noch im Silo sind.',f:'Berechne, wann das Futter am schnellsten herausrieselt und wie schnell es dann herausrieselt.',a:(t,v)=>`Nach ${t} Minuten rieselt das Futter am schnellsten heraus, nämlich mit ${v} Kilogramm pro Minute.`,A:[5,10],s:[2,3,4],g:[0,5,10],r:[50,400,50],nx:'Minuten',ny:'kg'},
  {auf:-1,t:'Auf einer Wiese taut der Schnee. Die Funktion $f$ gibt die Schneehöhe in Zentimetern nach $t$ Tagen an.',f:'Berechne, wann die Schneehöhe am schnellsten abnimmt und wie schnell sie dann abnimmt.',a:(t,v)=>`Nach ${t} Tagen nimmt die Schneehöhe am schnellsten ab, nämlich um ${v} Zentimeter pro Tag.`,A:[1],s:[2],g:[0,1,2,3],r:[0,20,1],nx:'Tage',ny:'cm'},
  {auf:-1,t:'Ein Lautsprecher läuft mit Akku. Die Funktion $f$ gibt den Ladestand in Prozent nach $t$ Stunden an.',f:'Berechne, wann der Ladestand am schnellsten sinkt und wie schnell er dann sinkt.',a:(t,v)=>`Nach ${t} Stunden sinkt der Ladestand am schnellsten, nämlich um ${v} Prozentpunkte pro Stunde.`,A:[1,2],s:[2],g:[0,1,2],r:[4,20,1],nx:'Stunden',ny:'Prozent'}];
const URTEIL=[
  {t:'Ein Tauchroboter untersucht einen tiefen Bergsee. Die Funktion $f$ gibt an, wie viele Meter er nach $t$ Minuten über dem Grund ist.',w:'sein Abstand zum Grund',e:'Meter pro Minute',max:60,z:'Minuten',ez:'Minute',nx:'Minuten',ny:'Meter'},
  {t:'An einem Stausee wird jeden Tag gemessen. Die Funktion $f$ gibt den Wasserstand in Zentimetern über einer Marke nach $t$ Tagen an.',w:'der Wasserstand',e:'Zentimeter pro Tag',z:'Tagen',ez:'Tag',nx:'Tage',ny:'cm'},
  {t:'Ein Museum zählt seine Gäste. Die Funktion $f$ gibt an, wie viele Menschen $t$ Stunden nach 11 Uhr im Haus sind.',w:'die Zahl der Gäste',e:'Menschen pro Stunde',z:'Stunden',ez:'Stunde',nx:'Stunden',ny:'Menschen'},
  {t:'An einer Station werden Leihräder abgeholt und zurückgebracht. Die Funktion $f$ gibt an, wie viele Räder $t$ Stunden nach 8 Uhr dort stehen.',w:'die Zahl der Räder',e:'Räder pro Stunde',z:'Stunden',ez:'Stunde',nx:'Stunden',ny:'Räder'}];
const NAMEN=['Mira','Jonas','Elif','Tom','Lena','Samir','Ida','Noah'];
function d04(R,d,i){
  if(!d){
    const c=RATE[i%4],a=R.pick(c.A),s=c.s?R.pick(c.s):R.int(2,6),T=s+R.int(2,s),rand=R.int(...(c.b||[0,8])),e=a*Math.max(s,T-s)**2+rand*(a<5?1:a);
    if(T>12)return null;
    const k=[e-a*s*s,2*a*s,-a],A=a===1?'-':'-'+betrag(a),D=S('t\\in [0;'+T+']');
    return {q:`${c.t} ${c.f}\n${S('r(t)='+A+'(t-'+s+')^2+'+komma(e))} für ${D}`,
      sol:['Das Quadrat ist nie negativ. Davor steht ein Minus. Am größten ist $r(t)$ also, wenn die Klammer $0$ ist.',S('0=t-'+s+STR+'+'+s),S('t='+s),...kette('r('+s+')',A+(a===1?'':'\\cdot ')+'('+s+'-'+s+')^2+'+komma(e),komma(e)),`${S(s)} liegt im Intervall ${S('[0;'+T+']')}.`,c.a(S(s),S(komma(e)))],graph:{art:'sach',k,T,p:[[s,e]],nx:c.nx,ny:c.ny}};
  }
  if(d===1){
    const c=BESTAND[i%5],A=R.pick(c.A),s=R.pick(c.s),T=2*s,g=R.pick(c.g),rest=c.r[0]+c.r[2]*R.int(0,Math.floor((c.r[1]-c.r[0])/c.r[2])),ganz=4*A*s**3+g*T;
    const start=c.auf>0?rest:rest+ganz,k=[start,c.auf*g||0,3*A*s*c.auf,-A*c.auf],[l,m,n]=alleAbl(k),v=an(l,s);
    if(c.ny==='Prozent'&&start>100||c.ny==='cm'&&start+(c.auf>0?ganz:0)>200)return null;
    const sol=[`$f'$ gibt an, wie schnell sich der Wert ändert. Gesucht ist der ${c.auf>0?'größte':'kleinste'} Wert von $f'$.`,gl("f'",l),gl(F2,m),gl(F3,n),...null0(F2,m,1),HIN3,...ohneArt(n,s),
      ...wert("f'",l,s),'Zum Vergleich die beiden Ränder:',...wert("f'",l,0),...wert("f'",l,T),...(c.auf<0?['Das Minus bedeutet: Der Wert nimmt ab.']:[])];
    return {q:`${c.t} ${c.f}\n${zeit(gl('f',k))} für ${S('t\\in [0;'+T+']')}`,sol:[...sol.map(zeit),c.a(S(s),S(Math.abs(v)))],graph:{art:'sach',k,T,p:[[s,an(k,s)]],nx:c.nx,ny:c.ny}};
  }
  const c=URTEIL[i%4],a=R.sign(),s=R.int(1,4),T=s+R.int(1,4),b=R.int(-30,30),l=[b,-6*a*s,3*a],k=[0,b,-3*a*s,a],m=abl(l),O=[0,s,T],r=O.map(t=>an(l,t)),B=r.map(Math.abs),M=Math.max(...B),sieg=B.indexOf(M);
  if(M>(c.max||1/0)||sieg!==i%3||B.filter(x=>x===M).length>1||r.some(x=>!x))return null;
  let tief=0,hoch=0;for(let t=0;t<=T;t+=.05){tief=Math.min(tief,an(k,t));hoch=Math.max(hoch,an(k,t))}
  k[0]=Math.ceil(-tief/10)*10+10*R.int(1,4);if(hoch-tief<8||hoch-tief>160)return null;
  const wann=j=>j===0?'ganz am Anfang':j===1?`nach ${S(s)} ${s===1?c.ez:c.z}`:`am Ende, also nach ${S(T)} ${c.z}`,sagt=R.f()<.5?sieg:R.pick([0,1,2].filter(j=>j!==sieg)),n=R.pick(NAMEN);
  const sol=["$f'$ gibt an, wie schnell sich der Wert ändert.",gl("f'",l),gl(F2,m),gl(F3,abl(m)),...null0(F2,m,1),HIN3,...ohneArt(abl(m),s),'Vergleiche die Änderungsrate dort mit den beiden Rändern:',...wert("f'",l,0),...wert("f'",l,s),...wert("f'",l,T)];
  return {q:`${c.t} ${n} behauptet: „Am schnellsten ändert sich ${c.w} ${wann(sagt)}.“ Beurteile die Behauptung. Zunahme und Abnahme zählen dabei gleich.\n${zeit(gl('f',k))} für ${S('t\\in [0;'+T+']')}`,
    sol:[...sol.map(zeit),`Vergleiche die Beträge, also die Zahlen ohne Vorzeichen: ${S(B[0])}, ${S(B[1])} und ${S(B[2])}. Am größten ist ${S(M)}.`,`Die Behauptung stimmt ${sagt===sieg?'':'nicht'}.`.replace(' .','.'),
      `Am schnellsten ändert sich ${c.w} ${wann(sieg)}. Die Änderungsrate ist dort ${S(r[sieg])} ${c.e}, der Wert nimmt also ${r[sieg]>0?'zu':'ab'}.`],graph:{art:'sach',k,T,p:O.map(t=>[t,an(k,t)]),nx:c.nx,ny:c.ny}};
}
/* ---- D05 · Wendetangente ---- */
/* Gerade durch (w|y) mit Steigung m, Name t */
const gerade=(w,y,m)=>{
  const n=y-m*w,mx=term([0,m]),ein=w?setz([0,m],w):zt(m)+'\\cdot 0',aus=zt(m*w),l=zt(y)+'=';   // erst einsetzen, dann ausrechnen
  return [S('t(x)='+mx+'+n'),`Setze den Punkt ${S('('+zt(w)+'|'+zt(y)+')')} ein.`,...(ein===aus||m===1&&w?[]:[S(l+ein+'+n')]),...(w?[S(l+aus+'+n'+STR+plus(-m*w))]:[]),S('n='+zt(n)),S('t(x)='+term([n,m]))];
};
function d05(R,d,i){
  if(d<2){
    const a=R.pick([1,1,-1,-1,2,-2]),w=d||i%3?nz(R,2):0,g=nz(R,6),e=R.int(-8,8),k=hoch3(a,w,g,e),[l,m,o]=alleAbl(k),n=e-g*w;
    if(Math.abs(k[1])>30||Math.abs(k[0])>30)return null;
    const tang=['Idee: '+S('t(x)=mx+n'),...kette("m=f'("+w+')',w?setz(l,w):g,g),...gerade(w,e,g)],graph={art:'punkte',k,p:[[w,e,'W']],t:[[n,g]]};
    if(!d)return {q:`Der Graph von $f$ hat den Wendepunkt ${pkt('W',w,e)}. Berechne die Gleichung der Tangente $t$ in diesem Punkt.\n`+gl('f',k),sol:[gl("f'",l),...tang],graph};
    return {q:'Berechne den Wendepunkt des Graphen von $f$. Stelle dann die Gleichung der Wendetangente $t$ auf. Das ist die Tangente im Wendepunkt.\n'+gl('f',k),
      sol:[gl("f'",l),gl(F2,m),gl(F3,o),...null0(F2,m,1),HIN3,...ohneArt(o,w),...wert('f',k,w),`Wendepunkt: ${pkt('W',w,e)}`,...tang],graph};
  }
  const p=i%4===3?2:1,a=R.sign()*(p===2?.25:R.pick([1,2,.5])),z=R.pick(p===2?[.5,1,2]:[.5,1,2,3]),h=8*a*p**3*z,c=h-3*a*p**4,k=[c,0,-6*a*p*p,0,a],[l,m,o]=alleAbl(k),y=an(k,p),g=8*a*p**3,F=z*Math.abs(h);
  return {q:'Berechne die Gleichungen der beiden Wendetangenten. Zusammen mit der x-Achse begrenzen sie ein Dreieck. Berechne seinen Flächeninhalt.\n'+gl('f',k),
    sol:[gl("f'",l),gl(F2,m),gl(F3,o),...null0(F2,m,1),HIN3,...ohneArt(o,-p),...ohneArt(o,p),...wert('f',k,-p),'Idee: '+S('t(x)=mx+n'),...kette("m=f'("+-p+')',setz(l,-p),zt(g)),...gerade(-p,y,g).map(s=>s.replace('t(x)','t_1(x)')),'Andere Möglichkeit: Setze gleich alles in eine Formel ein. Dann musst du $n$ nicht extra berechnen.',S("t_1(x)=f'("+-p+')\\cdot (x-('+-p+'))+f('+-p+')'),S('t_1(x)='+zt(g)+'\\cdot (x+'+p+')'+(y?plus(y):'')),S('t_1(x)='+term([h,g])),
      'In $f(x)$ kommen nur gerade Exponenten vor. Der Graph ist also symmetrisch zur y-Achse, die zweite Tangente auch.',S('t_2(x)='+term([h,-g])),'Schnittpunkte mit der x-Achse:',...loese([h,g]).z.map(s=>s.replace('x=','x_1=')),`Wegen der Symmetrie ist ${S('x_2='+zt(z))}.`,
      'Grundseite: '+S(zt(z)+'-('+zt(-z)+')='+zt(2*z))+' Längeneinheiten',`Beide Tangenten schneiden die y-Achse bei ${S(zt(h))}. Die Höhe ist ${S(zt(Math.abs(h)))}.`,...kette('A','\\frac{1}{2}\\cdot '+zt(2*z)+'\\cdot '+zt(Math.abs(h)),zt(F)),`Der Flächeninhalt beträgt ${S(zt(F))} Flächeneinheiten.`],
    graph:{art:'punkte',k,p:[[-p,y,'W'],[p,y,'W']],t:[[h,g],[h,-g]],ex:[[0,h],[z,0],[-z,0]]}};
}
const BAU={C01:c01,C02:c02,C03:c03,C04:c04,D01:d01,D02:d02,D03:d03,D04:d04,D05:d05};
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
    let erste;                                             // Gleichung von a), b) hat immer eine andere
    for(let versuch=0;items.length<2;versuch++){
      const t=task(R,b.id,s.d,lauf[b.id]);
      // Auch dieselbe Gleichung kommt nur einmal vor: Unterscheiden sich zwei Funktionen nur in der Zahl ohne x, ist die Rechnung gleich
      const j=t.sol.findIndex(z=>/edingung: /.test(z)),g=j<0?t.q:t.typ+t.sol[j+1];
      if(versuch<300&&(seen.has(t.q)||g===erste)||versuch<150&&seen.has(g))continue;
      erste=g;
      lauf[b.id]++;seen.add(t.q).add(g);items.push(t);
    }
    groups.push({typ:b.id,title:b.name,items});
  }
  const G=R.shuffle(['T5','T13','T6','T4']),basics=Array.from({length:Math.ceil(n/4)+3},(_,i)=>TT.grund(R,G[i%4],s.d,{v:'x',noGap:true}));
  return {code,groups,grund:basics.slice(0,-3),mehr:basics.slice(-3)};
}
return {types,byId,tipp,blocks,AB,KERN,CNT,VAR,encode,decode,makeSheet,oneTask:(typ,d,seed)=>task(TT.makeRng(seed),typ,d)};
})();
if(typeof module!=='undefined')module.exports=MT;
