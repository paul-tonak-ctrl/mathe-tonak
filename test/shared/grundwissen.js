// Grundfertigkeiten zum Nachschlagen: jede Zeile nachrechnen, Verweise treffen, Blattnummern stimmen
const assert=require('node:assert/strict');
const W=require('../../src/shared/grundwissen.js'),TT=require('../../src/shared/terme.js');
const V=require('../../src/themen/ableitungen/grundwissen.js'),A=require('../../src/themen/ableitungen/gen.js'),T=require('../../src/themen/terme/gen.js');
module.exports=()=>{
  let count=0;const glatt=s=>s.replace(/\\cdot|[\s{}]/g,'');
  const pruef=b=>{count++;assert.equal(TT.check(b),'',b.qs);assert.ok(!/undefined|NaN|\+ -/.test(b.qs+b.ss.join()),b.qs)};
  for(const [n,c] of Object.entries(W.KARTEN)){
    for(const b of c.bsp){pruef(b);assert.equal(b.satz.length,b.ss.length,n)}
    for(let i=0;i<400;i++)pruef(W.uebung(n,i,i));
    const s=T.decode(W.blattNr(n,1230));count++;assert.deepEqual([s.ty,s.d,s.tp,s.c,s.seed],[+c.typ.slice(1),0,1,0,5]);
  }
  for(const [typ,v] of Object.entries(V))for(let d=0;d<3;d++){
    const n=v.karte(d),c=W.KARTEN[n];assert.ok(c,typ+d);
    assert.ok(A.byId[typ].tip.match(v.wort),'Tipp '+typ);
    for(let i=0;i<300;i++){
      const t=A.oneTask(typ,d,i);count++;
      if(typ!=='D56'||d<2)assert.equal((W.link(t.q,V,typ).match(/class="gw"/g)||[]).length,1,t.q);
      for(const b of c.bsp.concat(W.uebung(n,i,i,t.q)))assert.ok(!glatt(t.q).includes(glatt(TT.tex(b.qs))),'verrät die Aufgabe: '+t.q);
    }
  }
  assert.equal(W.link('Multipliziere zuerst aus.',V,'D35'),'Multipliziere zuerst aus.');
  return {name:'Grundfertigkeiten',count,bad:0};
};
