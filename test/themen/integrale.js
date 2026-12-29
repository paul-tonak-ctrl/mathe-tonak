/* Liest Aufgabe und Rechenweg nur aus dem gedruckten Text und rechnet alles selbst nach: jede Zeile mit = an Zahlen, jede Umformung,
   dazu das Ergebnis aus dem Aufgabentext (Flächen, Integrale und Volumen numerisch), unabhängig vom Generator. */
const assert=require('node:assert/strict');
const MT=require('../../src/themen/integrale/gen.js'),KASTEN=require('../../src/themen/integrale/kasten.js');
global.MTK=require('../../src/shared/koord.js');
const MTB=require('../../src/themen/integrale/bilder.js');

const nah=(a,b,e=1e-7)=>Math.abs(a-b)<=e*Math.max(1,Math.abs(a),Math.abs(b));
/* Integral numerisch: Gauß mit fünf Stellen auf 60 Stücken */
const GX=[0,.5384693101056831,.906179845938664],GW=[.5688888888888889,.47862867049936647,.23692688505618908];
function int(f,a,b){let s=0;const n=60,h=(b-a)/n/2;for(let i=0;i<n;i++){const m=a+(2*i+1)*h;s+=GW[0]*f(m);for(const j of [1,2])s+=GW[j]*(f(m-h*GX[j])+f(m+h*GX[j]))}return s*h}
/* TeX → JavaScript. Buchstaben kommen aus V, Funktionen aus F */
function js(t){
  let s=t.replace(/\{,\}/g,'.').replace(/\\left|\\right|\\displaystyle/g,'').replace(/\\text\{[^}]*\}/g,'').replace(/\\overline\{m\}/g,'M').replace(/\\Delta /g,'D').replace(/\\pi/g,'π').replace(/\\,(?!d)/g,''),o='';
  const gruppe=i=>{if(s[i]!=='{')return [s[i],i+1];let n=0,j=i;do{if(s[j]==='{')n++;if(s[j]==='}')n--;j++}while(n);return [s.slice(i+1,j-1),j]};
  const mal=()=>{if(/[\w)π]$/.test(o.trim()))o+='*'};
  let betrag=false;
  for(let i=0;i<s.length;){
    let m;const r=s.slice(i);
    if(m=r.match(/^\\[td]?frac/)){const [a,j]=gruppe(i+m[0].length),[b,k]=gruppe(j);mal();o+='(('+js(a)+')/('+js(b)+'))';i=k}
    else if(r.startsWith('\\sqrt')){const [a,j]=gruppe(i+5);mal();o+='Math.sqrt('+js(a)+')';i=j}
    else if(r.startsWith('\\int_')){const [a,j]=gruppe(i+5),[b,k]=gruppe(j+1),e=/\\,d([a-z])/.exec(s.slice(k));mal();o+='INT(('+e[1]+')=>'+js(s.slice(k,k+e.index)).replace(/^\s*\{/,'({')+',('+js(a)+'),('+js(b)+'))';i=k+e.index+e[0].length}
    else if(r.startsWith('\\cdot')){o+='*';i+=5}
    else if(m=r.match(/^\\(sin|cos|ln)/)){mal();o+=m[1]==='ln'?'Math.log':'Math.'+m[1];i+=m[0].length}
    else if(m=r.match(/^e(?=\^)/)){const [a,j]=gruppe(i+2);mal();o+='Math.exp('+js(a)+')';i=j}
    else if(s[i]==='^'){const [a,j]=gruppe(i+1);o+='**('+js(a)+')';i=j}
    else if(s[i]==='|'){if(betrag)o+=')';else{mal();o+='Math.abs('}betrag=!betrag;i++}
    else if((m=r.match(/^[A-Za-z]_?[a0-9]?('*)\(/))&&NAMEN.has(r.slice(0,m[0].length-1))){mal();o+='F["'+r.slice(0,m[0].length-1)+'"](';i+=m[0].length}
    else if(m=r.match(/^D?[A-Za-zπ](_\d)?/)){mal();o+=/^[xt]$/.test(m[0])?m[0]:'V["'+m[0]+'"]';i+=m[0].length}
    else if(s[i]==='('){if(!/Math\.\w+$/.test(o))mal();o+='(';i++}
    else if(m=r.match(/^\d+(\.\d+)?/)){if(/[)\]]$/.test(o))o+='*';o+=m[0];i+=m[0].length}
    else o+=s[i++];
  }
  return o;
}
const NAMEN=new Set(['f','g','h','H','F','F_0','F_1','F_2',"F'","f'","g'","h'",'J','J_a',"J'",'G','r','R','B',"B'",'v','z','u',"u'","v'",'t','t_1','t_2','d','Q']);
const cache=new Map();
function wert(t,x,V={},F={}){
  let f=cache.get(t);
  if(!f){const e=js(t).replace(/\s/g,'').replace(/(^|[(,*\/+\-?]|=>)-(\d[\d.]*|x|t|V\["[^"]+"\])\*\*/g,'$1-1*$2**').replace(/(^|[(,*\/+-]|=>)-(\()/g,'$1-1*$2').replace(/(^|[(,*\/+-]|=>)-(Math)/g,'$1-1*$2');
    try{f=Function('x','t','V','F','INT','return '+e)}catch(err){throw Error('nicht lesbar: '+t+' → '+e)}cache.set(t,f)}
  return f(x,x,{e:Math.E,'π':Math.PI,...V},F,(g,a,b)=>int(g,a,b));
}
const formeln=s=>[...s.matchAll(/\$([^$]+)\$/g)].map(m=>m[1]);
/* an = trennen, aber nicht in Klammern oder tiefgestellt */
const teile=s=>{const o=[''];let n=0;for(const c of s){if('{('.includes(c))n++;if('})'.includes(c))n--;if(c==='='&&!n)o.push('');else o[o.length-1]+=c}return o};
const STR=/\\quad \|(.+)$/, PROBEN=[.37,1.3,2.1];
const frei=t=>/(?<![a-zA-Z\\'_])[xt](?![a-z])/.test(t.replace(/\\int_\{[^}]*\}\^\{[^}]*\}.*?\\,d[xt]/g,m=>m.match(/\^\{([^}]*)\}/)[1]).replace(/\\text\{[^}]*\}/g,'').replace(/\\(int|text|sqrt|cdot|frac|left|right)/g,''));

/* Alle Zeilen prüfen: Rechenketten, Funktionsterme, Ableitungen, Gleichungen und jede Umformung mit Strich */
const UNLESBAR=/<|>|\\pm|\\in |\\in\\|\\leq|\\geq|\\neq|\\to|\\text\{ (min|h|s)\}|\\ldots|mx\+n|r\^2|\)\)'|^V\(|^[fF]=[gh]$|\\quad q=/;
function zeilen(t){
  for(const z of t.sol.concat(t.q.split('\n')))assert.ok(!/NaN|undefined|\bnull\}|Infinity|--|\+-|\+\+|-\+|(^|[^\d{,}])1[xt](?![a-z])|(^|[^\d},.])0[xt](?![a-z])|\\cdot -|[(=]\+|\\frac\{-1\}|\{\d+\}\{1\}|Hochzahl|(^|[ $])1 (Liter pro|Tonnen|Menschen|Kubikmeter|Kilowattstunden)/.test(z),z);
  const F={},V={C:.7,C_1:.4,C_2:.6,h:.3,a:-1.2,b:2.4},def=(name,rechts)=>{F[name]=x=>wert(rechts,x,V,F)},ablt=g=>x=>(g(x+1e-4)-g(x-1e-4))/2e-4;
  for(const u of formeln(t.q)){const m=u.match(/^([a-zA-Z](?:_a)?)\((x|t)\)=(.+)$/);if(m&&!/f\(t\)/.test(m[3])){def(m[1],m[3]);const k=u.match(/^J.*?\^\{x\}(.+)\\,dt$/);if(k)def('f',k[1]);if(k)F["J'"]=F.f}}
  for(const g of (t.blatt||[]).flatMap(b=>b.gr))if(/^[fgh]$/.test(g.name))F[g.name]=g.f;
  const loes={x:[],t:[]},L=(l,r)=>{if(!/[a-zA-Z](?![a-z])/.test(r.replace(/\\[a-z]+|(?<![a-z])e(?=\^)/g,'')))loes[l].push(wert(r,0))};
  for(const z of t.sol)for(const u of formeln(z)){let m;if(m=u.match(/^([xt])(?:_\d)?=([^;]+)$/))L(m[1],teile(m[2]).at(-1));if(m=u.match(/^(.+)=([Cn])$/))V[m[2]]=wert(m[1],0)}
  let letzter=null,anfang=false,pq=null,n=0;
  const gleich=(z,w,e=1e-6)=>{for(const v of w)if(isFinite(w[0]))assert.ok(nah(v,w[0],e),z+' → '+w);n++};
  t.sol.forEach((z,i)=>formeln(z).forEach((u,k)=>{
    let m;const allein=z.startsWith('$')&&!k,strich=u.match(STR)?.[1],rein=u.replace(STR,'');
    if(m=u.match(/^([\d.]+)\\text\{ (?:min|s)\}=(.+)\\text\{ (?:h|min)\}$/)){gleich(z,[m[1]/60,wert(m[2])]);return}
    if(m=u.match(/^p=(-?\d+),\\quad q=(-?\d+)$/)){pq=[+m[1],+m[2]];const v=teile(formeln(t.sol[i-1])[0])[1];for(const x of PROBEN)gleich(z,[wert(v,x),x*x+pq[0]*x+pq[1]]);return}
    if(m=u.match(/^(?:[xt]_\{1;2\})?=(-?\d+)\\pm\\sqrt\{(.+)\}$/)){gleich(z,[+m[1],-pq[0]/2]);gleich(z,[wert(m[2]),pq[0]**2/4-pq[1]]);return}
    if(/,\\quad \w'/.test(u)){const [a,b]=u.split(',\\quad ').map(p=>teile(p)[1]);def(u[0],a);def(u[0]+"'",b);for(const x of PROBEN)gleich(z,[ablt(F[u[0]])(x),wert(b,x)],1e-4);return}
    if(UNLESBAR.test(u)||!u.includes('=')||/^f\(x\)=g\(x\)$/.test(u)||!allein&&/^Setze|, wenn /.test(z))return;
    let T=teile(rein);if(T[0].startsWith("(\\")||/^y_|^m=\\frac\{y_2/.test(rein)&&/y_2/.test(rein)){letzter=null;anfang=true;return}
    const fort=rein[0]==='=';if(fort)assert.ok(anfang&&allein,'Rechenkette ohne Anfang: '+z);
    if(fort)T=letzter===null?T.slice(1):[letzter,...T.slice(1)];
    if(allein){anfang=true;letzter=T.at(-1)}
    const kopf=fort?null:T[0].match(/^([a-zA-Z](?:_[a\d])?'?)\((x|t)\)$/)?.[1];
    if(/f\(x\)|g\(x\)|f\(t\)|r\(t\)|f\(a\)/.test(rein)&&!F.f&&!F.r&&!F.h&&!/^J\(\d/.test(rein)){                       // f ist unbekannt: nur Teile ohne f vergleichen
      T=T.filter((s,j)=>!j&&kopf||!/[fgr]\(/.test(s));if(allein&&/[fgr]\(/.test(letzter))letzter=null}
    if(T.length<2&&(kopf||!T.length))return;
    if(/^\\overline|^J\(\d+\)$|^\\Delta |^[A-Z](_[\dHT])?$|^m$|^y_|^s(_\d)?$|^b-a$/.test(T[0])&&!fort&&T.length>1){   // neue Größe
      const name=T[0].replace(/\\overline\{m\}/,'M').replace(/\\Delta /,'D');if(F.J&&/^J/.test(name)){gleich(z,T.map(s=>wert(s,0,V,F)));return}T=T.slice(1);
      if(/\\int_a\^b|^\\frac\{y_2/.test(T[0])){letzter=null;return}V[name]=wert(T.at(-1),.5,V,F)}
    if(kopf){
      T=T.slice(1);const neu=!F[kopf]||/Gesucht|Richtig ist|Alle S|Für \$x/.test(t.sol[i-1])||kopf==='B'&&/=C\$$|unendlich/.test(t.sol[i-1])||/^u/.test(kopf)||kopf==='F'&&/^Eine Stammf|^Zusammen/.test(t.sol[i-1]);
      if(T[0]==='0')return;                                                                // f(x)=0 ist eine Forderung
      if(/'$/.test(kopf)&&F[kopf.slice(0,-1)]&&!/^u/.test(kopf)||kopf==="u'")for(const x of PROBEN)gleich(z+' Ableitung',[ablt(F[kopf.slice(0,-1)])(x),wert(T[0],x,V,F)],1e-4);
      if(neu)def(kopf,T[0]);T.unshift(kopf+'(x)');NAMEN.add(kopf);
      for(const x of PROBEN)gleich(z,[F[kopf](x),...T.slice(1).map(s=>wert(s,x,V,F))]);return;
    }
    if(/^[xt](_\d)?$/.test(T[0])&&!frei(T[1])){gleich(z,T.slice(1).map(s=>wert(s,0,V,F)));return}
    if(T.length<2)return;
    const W=x=>T.map(s=>wert(s,x,V,F));
    if(PROBEN.every(x=>W(x).every(v=>nah(v,W(x)[0],1e-6)||!isFinite(v))))n++;
    else{assert.ok(!fort&&T.length===2&&frei(rein),z+' → '+W(.37));                          // Gleichung mit Unbekannter
      const v=/(?<![a-zA-Z\\])x/.test(rein)?'x':'t';assert.ok(loes[v].some(x=>nah(...W(x),1e-6)),'Gleichung stimmt für keine Lösung: '+z+' '+loes[v]);n++}
    if(strich){
      const [l2,r2]=teile(formeln(t.sol[i+1])[0].replace(STR,'')),op=strich.match(/^([+-])(.+)$/),du=strich.match(/^\{:\}\\,(.+)$/);
      assert.ok(op||du||/ausklammern|tauschen|sqrt|\\ln/.test(strich),z);
      if(op||du)for(const x of PROBEN){const c=wert((op||du).at(-1),x,V,F),A=W(x).map(w=>op?op[1]==='+'?w+c:w-c:w/c);
        const B=/^[xt](_\d)?$/.test(l2)&&!frei(r2)?[x,wert(r2,0,V,F)]:[wert(l2,x,V,F),wert(r2,x,V,F)];
        assert.ok(nah(A[0],B[0],1e-6)&&nah(A[1],B[1],1e-6)||nah(A[1],B[0],1e-6)&&nah(A[0],B[1],1e-6),'Umformung '+z+' → '+t.sol[i+1])}
    }
  }));
  assert.ok(n||!/\d=|=\d/.test(t.sol.join('')),'keine Rechnung');
}

/* ---- Ergebnis aus dem Aufgabentext, je Aufgabentyp ---- */
const fkt=(q,n)=>{for(const u of formeln(q)){const m=u.match(new RegExp('^'+n+'\\((?:x|t)\\)=(.+)$'));if(m)return x=>wert(m[1],x)}throw Error('Funktion '+n+' fehlt')};
const interv=q=>{const m=q.match(/\[([^\];]+);([^\]]+)\]/);return [wert(m[1],0),wert(m[2],0)]};
function nullst(f,a,b,n=4000){const l=[];let x0=a,y0=f(a);for(let i=1;i<=n;i++){const x=a+(b-a)*i/n+1e-9,y=f(x);if(y0*y<0){let u=x0,o=x;for(let k=0;k<60;k++){const m=(u+o)/2;(f(m)>0)===(y0>0)?u=m:o=m}l.push((u+o)/2)}x0=x;y0=y}return l}
const flaeche=(f,a,b)=>{const st=[a,...nullst(f,a,b),b];return st.slice(1).reduce((s,x,i)=>s+Math.abs(int(f,st[i],x)),0)};
/* Berührstellen zählen auch als Grenze: Betrag klein und Minimum */
const rand=f=>{const l=nullst(f,-12.0137,12.0191);for(let i=-1200;i<=1200;i++){const x=i/100;if(Math.abs(f(x))<1e-9&&!l.some(y=>Math.abs(y-x)<.005))l.push(x)}return l.sort((a,b)=>a-b)};
const zahlen=s=>(s.replace(/\{,\}/g,'.').match(/-?\d+(\.\d+)?/g)||[]).map(Number);
const RAUS=/heraus|abgeholt|nach Hause|fließen \S+ .*ab|verbraucht/;
const phasen=q=>[...q.matchAll(/(\d+) (Minuten?|Stunden?|Sekunden) lang (\d+) (\S+) pro (Minute|Stunde)( [^.]*)/g)].map(m=>{const T=+m[1]/(m[2].startsWith(m[5])?1:60);return T*m[3]*(/^ (hinein|dazu|an)\b/.test(m[6])?1:/^ (heraus|abgeholt|nach Hause|ab|verbraucht)\b/.test(m[6])?-1:NaN)});
const summe=l=>l.reduce((a,b)=>a+b,0), tang=(f,a)=>{const m=(f(a+1e-4)-f(a-1e-4))/2e-4,y=f(a);return x=>y+m*(x-a)};
const ERG={
  A01:t=>[t.e.D,summe(phasen(t.q))],
  A02:(t,d)=>{const B=+t.q.match(/am Anfang (\d+)/)[1];if(d<2)return [t.e.E,B+summe(phasen(t.q))];const [,a,h,b,,c,g]=t.q.match(/\$\((-?\d+)\|(-?\d+)\)\$, \$\((-?\d+)\|(-?\d+)\)\$ und \$\((-?\d+)\|(-?\d+)\)\$/).map(Number);return [t.e.E,B+(b-a)*h/2+(c-b)*g/2]},
  A04:(t,d)=>{if(d)return null;assert.equal(!!t.e.ja,/am Anfang \d/.test(t.q));return [t.e.D,summe(phasen(t.q))]},
  B01:(t,d)=>{if(!d){const m=[...t.q.matchAll(/liegt (?:er|im Intervall \S+) (über|unter) der x-Achse(?:\. Dort| und) schließt[^.]*? (\d+) FE/g)];assert.equal(m.length,/schneidet/.test(t.q)?2:1);return [t.e.I,summe(m.map(x=>(x[1]==='über'?1:-1)*wert(x[2],0)))]}
    const P=[...t.q.matchAll(/[PQR]\(([^|]+)\|([^)]+)\)/g)].map(m=>[wert(m[1],0),wert(m[2],0)]);return [t.e.I,P.slice(1).reduce((s,[x,y],i)=>s+(x-P[i][0])*(y+P[i][1])/2,0)]},
  B02:t=>{const f=fkt(t.q,'f'),[a,b]=interv(t.q),n=t.q.match(/in (\d+) gleich/),st=n?Array.from({length:+n[1]+1},(_,i)=>a+(b-a)*i/n[1]):[a,...zahlen(t.q.match(/Teile es bei (.+?)\./)[1]),b];
    let U=0,O=0;st.slice(1).forEach((x,i)=>{const w=Array.from({length:601},(_,j)=>f(st[i]+(x-st[i])*j/600));U+=Math.min(...w)*(x-st[i]);O+=Math.max(...w)*(x-st[i])});return [[t.e.U,t.e.O],[U,O]]},
  B04:t=>{const G=[...t.q.split('Gesucht')[0].matchAll(/\\int_\{(-?\d+)\}\^\{(-?\d+)\}f\(x\)\\,dx=(-?\d+)/g)].map(m=>m.slice(1).map(Number)),[,a,b]=t.q.split('Gesucht')[1].match(/\\int_\{(-?\d+)\}\^\{(-?\d+)\}/).map(Number);
    const F={[G[0][0]]:0};for(let k=0;k<4;k++)for(const [u,o,w] of G){if(u in F)F[o]=F[u]+w;else if(o in F)F[u]=F[o]-w}assert.ok(a in F&&b in F);return [t.e.I,F[b]-F[a]]},
  B05:t=>{const [,g,s]=t.q.split(/Gegeben|Gesucht/),G=Object.fromEntries([...g.matchAll(/\}([fg])\(x\)\\,dx=(-?\d+)/g)].map(m=>[m[1],+m[2]])),[,a,b,k]=s.match(/\\int_\{(-?\d+)\}\^\{(-?\d+)\}(.+)\\,dx/);
    const T=k.replace(/f\(x\)/g,'A').replace(/g\(x\)/g,'E'),w=(A,E)=>wert(T,0,{A,E}),c=w(0,0);return [t.e.I,c*(b-a)+(w(1,0)-c)*(G.f||0)+(w(0,1)-c)*(G.g||0)]},
  C01:t=>{const F=fkt(t.q,'F'),f=fkt(t.q,'f');return [t.e.ja?1:0,PROBEN.every(x=>nah((F(x+1e-4)-F(x-1e-4))/2e-4,f(x),1e-5))?1:0]},
  D04:t=>{const g=t.blatt[0].gr;for(const [x,y] of t.e.P)assert.ok(nah(g.reduce((s,k)=>s+(k.from<x?int(k.f,k.from,Math.min(x,k.to)):0),0),y)&&t.sol.join().includes('J('+x+')'));return null},
  D07:(t,d)=>{const gleichF=(F,f)=>PROBEN.every(x=>nah((F(x-1+1e-4)-F(x-1-1e-4))/2e-4,f(x-1),1e-5)),alle=Object.fromEntries(t.blatt.flatMap(b=>b.gr).map(g=>[g.name,g.f]));
    if(d===2){const F=alle[t.e.nF],f=alle[t.e.nF==='g'?'h':'g'],[,px,py]=t.q.match(/P\(([^|]+)\|([^)]+)\)/).map(Number),c=py-F(px);assert.ok(gleichF(F,f)&&!gleichF(f,F));for(const [[x,y],v] of [[t.e.H,-1],[t.e.T,1]])assert.ok(nah(F(x)+c,y)&&Math.abs(f(x))<1e-9&&f(x+.1)*v>0);return null}
    const f=alle.f;for(const [n,N] of [['F₁','F_1'],['F₂','F_2']])assert.equal(gleichF(alle[n],f),N===t.e.N);if(d)assert.ok(Math.abs(f(t.e.h))<1e-9&&f(t.e.h+.1)<0&&Math.abs(f(t.e.t))<1e-9&&f(t.e.t+.1)>0&&nah(f(t.e.w+1e-3),f(t.e.w-1e-3)));return null},
  D02:t=>{const [,a,b,k]=t.q.match(/\\int_\{([^}]+)\}\^\{([^}]+)\}(.+)\\,dx/);return [t.e.I,int(x=>wert(k,x),wert(a,0),wert(b,0))]},
  D03:(t,d)=>{const [,a,k]=t.q.match(/\\int_\{([^}]+)\}\^\{x\}(.+)\\,dt/),J=t.sol.filter(z=>/^\$(J|=)/.test(z)).at(-1).replace(/^\$.*?=/,'').replace(/\$$/,'');const A=d===2?-1.2:wert(a,0);for(const x of PROBEN)assert.ok(nah(wert(J,x,{a:A}),int(s=>wert(k,s),A,x)),'J falsch');return null},
  E08:(t,d)=>{const f=fkt(t.q,'f');if(d===2){const F=fkt(t.q,'F'),n=nullst(f,-9,9)[0],b=+t.q.match(/von \$0\$ bis \$(\d+)\$/)[1];for(const x of PROBEN)assert.ok(nah((F(x+1e-4)-F(x-1e-4))/2e-4,f(x),1e-5));return [[t.e.A,t.e.I],[Math.abs(int(f,0,n)),int(f,0,b)]]}return [t.e.A,flaeche(f,...interv(t.q))]},
  E03:t=>{const f=fkt(t.q,'f'),r=rand(f);return [t.e.A,flaeche(f,r[0],r.at(-1))]},
  F02:t=>{const f=fkt(t.q,'f'),g=fkt(t.q,'g'),h=x=>f(x)-g(x),r=rand(h);return [t.e.A,flaeche(h,r[0],r.at(-1))]},
  F05:(t,d)=>{const f=fkt(t.q,'f');if(d===2){const [a,b]=rand(f),s=tang(f,a),u=tang(f,b);return [t.e.A,Math.abs(int(x=>f(x)-s(x),a,0)+int(x=>f(x)-u(x),0,b))]}
    const a=d?+t.q.match(/x=(-?\d+)/)[1]:+t.q.match(/P\((-?\d+)/)[1],s=tang(f,a),n=nullst(s,-20,20.001)[0];if(!d){const g=fkt(t.q,'t');assert.ok(nah(g(1),s(1),1e-5)&&nah(g(4),s(4),1e-5))}return [t.e.A,Math.abs(int(f,0,a))-Math.abs(int(s,n,a))]},
  G01:(t,d)=>{const [a,b]=interv(t.q);return [t.e.M,(d?int(fkt(t.q,'f'),a,b):wert(t.q.match(/dx=(.+)\$$/)[1],0))/(b-a)]},
  G02:(t,d)=>{if(d<2){const [T,x,U,y]=t.q.match(/(\d+) (?:Minuten?|Stunden?) lang (\d+)[^.]*?danach (\d+) (?:Minuten?|Stunden?) lang (\d+)/).slice(1).map(Number);return [t.e.M,(T*x+U*y)/(T+U)]}
    const z=zahlen(t.q.replace(/einer Ampel/,'').replace(/der ersten Stunde|eine (Minute|Stunde)/g,'1').replace(/von \$0\$ auf/g,''));assert.equal(z.length,4,t.q);const r=/Radfahrerin/.test(t.q)?z[2]:z[2],h=z[3];return [t.e.M,(z[1]*r/2+h*r)/(z[0]+z[1]+h)]},
  G03:(t,d)=>d===1?[t.e.M,int(fkt(t.q,'f'),0,interv(t.q)[1])/interv(t.q)[1]]:null,
  H01:(t,d)=>{const f=fkt(t.q,d===2?'d':'f'),[a,b]=d===2?t.q.match(/von \$0\$ bis \$(\d+)/).slice(0,2).map((x,i)=>i?+x:0):interv(t.q),r=x=>d===2?f(x)/2:Math.abs(f(x));for(const x of [a,(a+b)/2,b])assert.ok(r(x)>0);
    const v=t.sol.at(-1).match(/^\$V=(.+)\$$/)[1];return [wert(v,0),Math.PI*int(x=>r(x)**2,a,b)]},
  H02:t=>[t.e.V,int(x=>fkt(t.q,'f')(x)**2,...interv(t.q))],
  H03:t=>{const f=fkt(t.q,'f'),g=fkt(t.q,'g'),[a,b]=interv(t.q),durch=f(a)*g(a)<0;for(const x of [a,(a+b)/2,b])assert.equal(f(x)*g(x)<0,durch);return [t.e.V,int(x=>{const u=Math.max(Math.abs(f(x)),Math.abs(g(x)))**2,o=durch?0:Math.min(Math.abs(f(x)),Math.abs(g(x)))**2;return u-o},a,b)]},
  H04:(t,d)=>{const z=zahlen(t.q);if(!d){const [,h,r,e,s]=z;return [t.e.V,r*r*h+s*s*(e-h)]}if(d===1){const [,h,r,e]=z;return [t.e.V,r*r*h+r*r*(e-h)/3]}if(/Halbkugel/.test(t.q)){const [r,h]=z;return [[t.e.V,t.e.l],[r*r*h+4*r**3/3,h+2*r]]}const [r,a,b,l]=z;return [t.e.V,r*r*(l-a-b)+r*r*(a+b)/3]},
  I01:(t,d)=>{const B=t.e.fn||(x=>t.e.B.reduce((s,c,e)=>s+c*x**e,0)),ab=x=>(B(x+1e-4)-B(x-1e-4))/2e-4;if(d===2){const r=fkt(t.q,'r'),[,n,M]=t.q.match(/\\ln\((\d+)\)\$ \S+ misst man \$([^$]+)\$/);for(const x of PROBEN)assert.ok(nah(ab(x),r(x),1e-5));return [B(Math.log(n)),wert(M,0)]}
    const r=d?fkt(t.q,'r'):null,p=d?0:phasen(t.q)[0],T=d?0:+t.q.match(/(\d+) (?:Minuten?|Stunden?) lang/)[1];for(const x of PROBEN)assert.ok(nah(ab(x),d?r(x):p/T,1e-5));return [B(0),+t.q.match(/am Anfang (\d+)/)[1]]},
  I02:(t,d)=>{if(!d){const z=zahlen(t.q),T=z[0];return [t.e.D,(z[1]-z[2])*T]}const z=fkt(t.q,'z'),a=d===2?60*t.q.match(/gleichmäßig (\d+) Liter pro Minute/)[1]:+t.q.match(/konstant (\d+)/)[1],T=+t.q.match(/ersten (\d+)/)[1];return [t.e.D,int(x=>z(x)-a,0,T)]},
  I03:(t,d)=>{const B0=+t.q.match(/am Anfang (\d+)/)[1],Z=+t.q.match(/sind es (?:genau )?(\d+)/)[1];let r;if(d)r=fkt(t.q,'r');else{const m=t.q.match(/gleichmäßig (\d+) \S+ pro \S+ ([^.]+)\./);r=()=>m[1]*(/^(hinein|dazu|an)$/.test(m[2])?1:-1)}
    for(const T of t.e.t){assert.ok(T>0);assert.ok(nah(B0+int(r,0,T),Z))}if(d===2){const T=+t.q.match(/(\d+) \S+ lang/)[1];assert.equal(t.e.t.length,2);assert.ok(t.e.t.every(x=>x<=T))}return null},
  I04:(t,d)=>{if(!d){const [a,v,b,w]=zahlen(t.q);return [[t.e.s,t.e.D],[a*v+b*w,a*v-b*w]]}const v=fkt(t.q,'v'),T=+t.q.match(/dauert (\d+)/)[1];return [[t.e.s,t.e.D],[flaeche(v,0,T),int(v,0,T)]]}
};
ERG.E01=ERG.E02=t=>[t.e.A,flaeche(fkt(t.q,'f'),...interv(t.q))];
ERG.F01=ERG.F03=t=>{const f=fkt(t.q,'f'),g=fkt(t.q,'g');return [t.e.A,flaeche(x=>f(x)-g(x),...interv(t.q))]};
const stamm=t=>{const f=fkt(t.q,'f'),Z=t.sol.filter(z=>/^\$(F\(x\)|)=/.test(z)).at(-1).replace(/^\$(F\(x\))?=/,'').replace(/\$$/,'').replace(/\\quad.*/,''),neg=/-\\infty;0/.test(t.q);for(const x of neg?PROBEN.map(x=>-x):PROBEN){const F=y=>wert(Z,y,{C:1,C_2:1});assert.ok(nah((F(x+1e-4)-F(x-1e-4))/2e-4,f(x),1e-5),'keine Stammfunktion: '+Z)}
  if(t.typ==='C04'){const m=t.q.match(/F\(([^)]+)\)=([^$]+)\$/)||t.q.match(/P\(([^|]+)\|([^)]+)\)/);assert.ok(nah(wert(Z,wert(m[1],0)),wert(m[2],0)),'Punkt')}return null};
for(const id of ['C02','C03','C04','C05','C06','C07'])ERG[id]=stamm;
/* Endergebnis steht auch in der letzten Zahl des Rechenwegs, das prüft test/shared/antworten.js */
function pruef(t,d){
  zeilen(t);const r=ERG[t.typ]&&ERG[t.typ](t,d);
  if(r){const [a,b]=r.map(x=>[].concat(x));assert.ok(a.length===b.length&&a.every((v,i)=>nah(v,b[i],1e-5)),'Ergebnis '+a+', nachgerechnet '+b)}
}
const BILD=['A02','B01','D04','D07','F05'];
module.exports=function(){
  let count=0;const N=+process.env.N||250;
  for(const b of MT.types)for(let d=0;d<3;d++){
    const seen=new Set();
    for(let i=0;i<N;i++){
      const t=MT.oneTask(b.id,d,i*7919+d);seen.add(t.q+t.sol.join());
      try{
        pruef(t,d);
        for(const g of [...(t.graph?[MTB.svg(t.graph)]:[]),...(t.blatt?MTB.aufgabe(t):[])]){
          assert.ok(!/NaN|Infinity|undefined/.test(g),'Bild');const [,w,h]=g.match(/width:([\d.]+)mm;height:([\d.]+)mm/).map(Number);assert.ok(w<=130&&h<=80,'Bild zu groß: '+w+' × '+h);
          const c=g.match(/<svg x="([\d.-]+)" y="([\d.-]+)" width="([\d.]+)" height="([\d.]+)"/).slice(1).map(Number);for(const [,x,y] of g.matchAll(/<circle cx="([\d.-]+)" cy="([\d.-]+)"/g))assert.ok(+x>=c[0]&&+x<=c[0]+c[2]&&+y>=c[1]&&+y<=c[1]+c[3],'Punkt außerhalb des Bildes')}
        if(t.blatt)for(const g of MTB.aufgabe(t))assert.ok(+g.match(/style="width:(\d+)mm/)[1]<=80,'Bild breiter als das Rechenfeld');
        if(t.graph)assert.ok(MTB.text(t.graph).length>10);
        assert.ok(!/\bBild\b/.test(t.q)||t.blatt,'Bild fehlt');assert.ok(!t.blatt||BILD.includes(t.typ));
      }catch(e){e.message=b.id+' Stufe '+d+' Nr. '+i+'\n'+t.q+'\n'+t.sol.join('\n')+'\n'+e.message;throw e}
      count++;
    }
    assert.ok(seen.size>=Math.min(b.id==='D07'?10:18,N/10),b.id+' Stufe '+d+': nur '+seen.size+' verschiedene Aufgaben');
  }
  // allgemeine Skizzen enthalten keine Zahlen
  for(const b of MT.types)for(let d=0;d<3;d++)if(MTB.hat(b.id)){const z=[...MTB.skizze(b.id,d).matchAll(/<text[^>]*>([^<]*)</g)].map(m=>m[1]);assert.ok(z.every(x=>!/\d/.test(x.replace(/Teil \d/,''))),b.id);assert.match(MTB.skizzeText(b.id,d),/gehört nicht zu den Zahlen/)}
  const da=[...new Set(MT.types.map(t=>t.block))];
  for(let c=0;c<100;c++)assert.equal(!!MT.decode(MT.encode({choice:c,d:0,c:0,seed:0})),c===0||da.includes(c)||MT.types.some(t=>t.choice===c),'Auswahl '+c);
  for(const choice of [0,...da,...MT.types.map(t=>t.choice)])for(let d=0;d<3;d++)for(let c=0;c<4;c++)for(const seed of [0,1,41,500,MT.VAR-1]){
    const s={choice,d,c,seed},code=MT.encode(s);
    assert.match(code,/^\d{6}$/);assert.deepEqual(MT.decode(code),s);
    const sheet=MT.makeSheet(s),seen=new Set();assert.equal(sheet.code,code);
    for(const g of sheet.groups)for(const t of g.items){const b=MT.byId[t.typ];assert.ok(!choice&&b.kern||choice===b.block||choice===b.choice,'Auswahl');assert.equal(t.typ,g.typ);seen.add(t.q+JSON.stringify(t.blatt||'')+t.sol.join());count++}
    assert.equal(seen.size,MT.CNT[c],'doppelte Aufgabe in '+code);
  }
  count+=require('../doppelt.js')(MT.types,KASTEN);
  return {name:'Integralrechnung',count,bad:0};
};
Object.assign(module.exports,{wert,formeln,teile,nah,nullst,NAMEN});   // auch für test/themen/e-funktion.js
if(require.main===module)console.log(module.exports());
