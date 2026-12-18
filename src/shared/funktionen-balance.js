const gap=it=>it.gap?` style="margin-bottom:${5+it.gap}mm"`:'';
/* Aufgaben so auf die Seiten verteilen, dass keine Seite halb leer bleibt (Reihenfolge bleibt): vor allem zählt der Platz,
   den die Aufgaben einer Seite auch mit Wachsen nicht füllen können, dann der, für den sie größer als gewünscht werden müssten, danach gleichmäßig viel freier Platz */
const CONT=7;                                            // Höhe der Zeile „Aufgabe n (Fortsetzung)“
function balance(its,np,headH){
  const N=its.length,memo={};
  const used=(a,b)=>{let u=a===0?headH:0;for(let i=a;i<b;i++)u+=its[i].h;return u+(a&&its[a].k==='row'&&!its[a].first?CONT:0)};
  const cost=(a,b)=>{const f=CAP-used(a,b);let r=0,w=0;for(let i=a;i<b;i++){r+=room(its[i],true);w+=room(its[i],false)}return 20*Math.max(0,f-r)**2+6*Math.max(0,f-w)**2+f*f};
  const best=(a,p)=>{const key=a+'|'+p;if(memo[key])return memo[key];let res={c:Infinity};
    if(p===1){const u=used(a,N);if(u<=CAP||N-a===1)res={c:cost(a,N),cut:N}}
    else for(let b=a+1;b<=N-p+1;b++){const u=used(a,b);if(u>CAP&&b>a+1)break;const r=best(b,p-1),c=cost(a,b)+r.c;if(c<res.c)res={c,cut:b}}
    return memo[key]=res};
  const all=best(0,np);if(all.c===Infinity)return null;
  its.forEach(it=>it.cont=false);
  let leer=0,gross=0;                                    // was auch mit Wachsen leer bleibt bzw. über die Wunschgrößen hinausgeht (mm, schlechteste Seite)
  const pages=[];for(let a=0,p=np;p>0;p--){const b=best(a,p).cut,f=CAP-used(a,b),sum=x=>its.slice(a,b).reduce((s,it)=>s+room(it,x),0);leer=Math.max(leer,f-sum(true));gross=Math.max(gross,f-sum(false));const its2=its.slice(a,b);if(a&&its2[0].k==='row'&&!its2[0].first)its2[0].cont=true;pages.push({items:its2});a=b}
  return {pages,c:all.c,leer,gross};
}
/* freier Platz unter dem letzten Element einer Seite in mm */
function freeMM(pg){const ct=pg.querySelector('.ct'),r=ct.getBoundingClientRect();return (r.bottom-Math.max(...[...ct.children].map(k=>k.getBoundingClientRect().bottom)))*262/r.height-3}
