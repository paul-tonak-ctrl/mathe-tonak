/* Liest Aufgabe und Rechenweg nur aus dem gedruckten Text und leitet zahlenmäßig ab, unabhängig vom Generator. */
const assert=require('node:assert/strict');
const MT=require('../../src/themen/ableitungen/gen.js');
const TT=require('../../src/shared/terme.js');

const STELLEN=[.7,1.3,2.1], nah=(a,b)=>Math.abs(a-b)<=1e-5*Math.max(1,Math.abs(a),Math.abs(b));
/* TeX → JavaScript: Brüche, Wurzeln und Hochstellungen mit passenden Klammern */
function js(t){
  let s=t.replace(/\{,\}/g,'.').replace(/\\quad.*$/,''),o='';
  const gruppe=i=>{if(s[i]!=='{')return [s[i],i+1];let n=0,j=i;do{if(s[j]==='{')n++;if(s[j]==='}')n--;j++}while(n);return [s.slice(i+1,j-1),j]};
  for(let i=0;i<s.length;){
    let m;
    if(m=s.slice(i).match(/^\\[td]?frac/)){const [a,j]=gruppe(i+m[0].length),[b,k]=gruppe(j);o+='(('+js(a)+')/('+js(b)+'))';i=k}
    else if(s.startsWith('\\sqrt',i)){const [a,j]=gruppe(i+5);o+='Math.sqrt('+js(a)+')';i=j}
    else if(s.startsWith('\\cdot',i)){o+='*';i+=5}
    else if(s[i]==='^'){const [a,j]=gruppe(i+1);o+='**('+js(a)+')';i=j}
    else o+=s[i++];
  }
  return o.replace(/\s/g,'').replace(/(\d|\)|x|n)(?=[xn(M])/g,(m,a,i,g)=>a+'*').replace(/\*\*\*/g,'**');
}
function wert(t,x,n){
  const e=js(t).replace(/(^|[(*\/+-])-(\d+|x)\*\*/g,'$1-1*$2**');
  assert.match(e.replace(/Math\.sqrt/g,''),/^[0-9xn().+*\/-]+$/,t+' → '+e);
  return Function('x','n','return '+e)(x,n);
}
const formeln=s=>[...s.matchAll(/\$([^$]+)\$/g)].map(m=>m[1]);
const dif=(f,x)=>{const h=1e-4*x;return (f(x-2*h)-8*f(x-h)+8*f(x+h)-f(x+2*h))/(12*h)};
const zahl=t=>/^[-+0-9.{},]+$/.test(t);

function check(t,d){
  const F={},{giv}=t;let n=giv.n;
  for(const z of formeln(t.q)){const m=z.match(/^([fg])\(x\)=(.*)$/);if(m&&!F[m[1]])F[m[1]]=x=>wert(m[2],x,n)}
  if(t.typ==='D35'&&d===2){                                 // n aus der Bedingung selbst suchen
    const [,x,k]=t.q.match(/\$f'\((-?1)\)=(-?\d+)\$/).map(Number),alle=[];
    for(let i=1;i<=60;i++)if(i*x**(i-1)===k)alle.push(i);
    assert.deepEqual(alle,[n]);
  }
  assert.ok(F.f);
  let letzte={},zeilen=0,vor=null;
  for(const z of t.sol){
    assert.ok(!/NaN|undefined|--|\+-|\+\+|(^|[^\d{,}])1x|\b0x/.test(z),z);
    const aus=z.match(/^Aus \$(.+)\$ wird \$(.+)\$\.$/);
    if(aus){for(const x of STELLEN)assert.ok(nah(dif(u=>wert(aus[1],u),x),wert(aus[2],x)),z);continue}
    for(const f of formeln(z)){
      let m;
      if(m=f.match(/^([fg])('?)\(x\)=(.*)$/)){
        for(const x of STELLEN){const soll=m[2]?dif(F[m[1]],x):F[m[1]](x);assert.ok(nah(soll,wert(m[3],x,n)),z)}
        if(m[2])letzte[m[1]]=m[3];zeilen++;assert.notEqual(f,vor,'Zeile doppelt: '+z);vor=f;
      }else if(m=f.match(/^f'\((-?\d+)\)=(.*)$/)){
        const x=+m[1],soll=x>0?dif(F.f,x):(dif(u=>F.f(u+x-1),1));
        for(const teil of m[2].split('='))assert.ok(nah(soll,wert(teil,x,n)),z);
      }else if(m=f.match(/^\\dfrac\{f\((.+)\)-f\(0\)\}\{(.+?)\}=(.*)$/)){
        const x=wert(m[1]);assert.ok(f.includes('}{'+m[1]+'}='),z);
        for(const teil of f.slice(f.indexOf('}{'+m[1]+'}=')+m[1].length+4).split('='))assert.ok(nah((F.f(x)-F.f(0))/x,wert(teil)),z);
        t.sek=(t.sek||0)+1;
      }else if(m=f.match(/^n=(\d+)$/))assert.equal(+m[1],n);
      else if(/=/.test(f)&&!/n/.test(f)){const [a,b]=f.split('=');assert.ok(nah(wert(a),wert(b)),z)}
    }
  }
  assert.ok(zeilen&&letzte.f);
  const e=letzte.f,s=t.sol.join('\n');
  // Merkmale der freigegebenen Stufen
  const PR={
    D35(){if(d<2){assert.ok(letzte.g);const g=formeln(t.q).at(-1);if(!d)assert.ok(giv.a<=6&&giv.b<=6);else assert.ok(giv.a>=5&&(g==='g(x)=x'||giv.b>=5))}},
    D37(){const f=formeln(t.q).at(-1).slice(5),z=(f.match(/[+-]/g)||[]).length+(f[0]==='-'?0:1);if(!d)assert.ok(z===2&&!f.includes('-'));else assert.equal(z,4);
      assert.equal(/frac/.test(f),d===2);if(d===2){const ex=[...e.matchAll(/x(?:\^\{(\d)\})?/g)].map(m=>+(m[1]||1));assert.deepEqual(ex,[...ex].sort((a,b)=>b-a));assert.equal(ex.length,3);
        for(const m of e.matchAll(/frac\{(\d+)\}\{(\d+)\}/g)){for(let i=2;i<10;i++)assert.ok(m[1]%i||m[2]%i,'nicht gekürzt')}}},
    D38(){assert.equal((t.q.match(/\(x|\(\dx/g)||[]).length>=1,true);assert.ok(!e.includes('('));if(d===2){const p=+t.q.match(/=(\d+)\$\.$/)[1];assert.ok(!nah(dif(u=>F.f(u-1),1),p));assert.ok(t.sol.at(-1).includes('nicht $'+p+'$'))}},
    D39(){assert.ok(!/\{-/.test(e)&&/dfrac/.test(e)&&/neq 0/.test(t.q))},
    D56(){assert.ok(/sqrt/.test(e)&&!/\^/.test(e)&&/geq 0/.test(t.q)&&/x>0/.test(t.q));if(d===1){const x=+t.q.match(/Stelle \$x=(\d+)\$/)[1];assert.ok(Number.isInteger(Math.sqrt(x)));assert.ok(nah(dif(F.f,x),+t.sol.at(-1).match(/=(-?\d+)\$$/)[1]))}
      if(d===2){assert.equal(t.sek,2);assert.ok(t.graph)}}
  };
  PR[t.typ]();
  assert.ok(!/Hochzahl/.test(t.q+s));
}
module.exports=function(){
  let count=0;
  for(const b of MT.types)for(let d=0;d<3;d++)for(let i=0;i<300;i++){
    const t=MT.oneTask(b.id,d,i*7919+d);
    try{check(t,d)}catch(e){e.message=b.id+' Stufe '+d+' Nr. '+i+'\n'+t.q+'\n'+t.sol.join('\n')+'\n'+e.message;throw e}
    count++;
  }
  const wahl=[0,2,...MT.types.map(t=>t.choice)];
  for(const choice of wahl)for(let d=0;d<3;d++)for(let c=0;c<4;c++)for(const seed of [0,1,41,500,MT.VAR-1]){
    const s={choice,d,c,seed},code=MT.encode(s);
    assert.match(code,/^\d{6}$/);assert.deepEqual(MT.decode(code),s);
    const sheet=MT.makeSheet(s),seen=new Set();
    assert.equal(sheet.code,code);
    for(const g of sheet.groups)for(const t of g.items){
      const b=MT.byId[t.typ];assert.ok(!choice||choice===b.block||choice===b.choice);assert.equal(t.typ,g.typ);
      if(choice<6)assert.ok(b.kern);
      seen.add(t.q);check(t,d);count++;
    }
    assert.equal(seen.size,MT.CNT[c],'doppelte Aufgabe in '+code);
    if(choice<6&&c===3)assert.equal(new Set(sheet.groups.map(g=>g.typ)).size,Math.min(6,MT.types.filter(t=>t.kern).length));
    for(const g of sheet.grund.concat(sheet.mehr))for(const it of g.items){assert.equal(TT.check(it),'');count++}
  }
  for(const c of ['999999',MT.encode({choice:1,d:0,c:0,seed:0}),MT.encode({choice:60,d:0,c:0,seed:0})])assert.equal(MT.decode(c),null);
  return {name:'Ableitungen',count,bad:0};
};
