// Kasten, Tipp und Achtung sagen nicht dasselbe (Paul, 23.12.2026): kein Satz mit mindestens fünf Wörtern teilt 70 % seiner Wörter mit einem Satz aus einem anderen Teil.
const assert=require('node:assert/strict');
const woerter=t=>t.split(/(?<=[.?!:]) /).map(x=>[...new Set(x.replace(/[^a-zäöüß0-9 ]/gi,'').toLowerCase().split(' ').filter(Boolean))]);
module.exports=(types,KASTEN)=>{
  let n=0;
  for(const b of types)for(let d=0;d<3;d++)for(const tr of [false,true]){
    const k=KASTEN[b.id]||[b.method],s=[(typeof k==='function'?k(d,tr):k).join(' '),Array.isArray(b.tip)?b.tip[d]:b.tip,b.trap].map(woerter);
    for(const [i,j] of [[0,1],[0,2],[1,2]])for(const x of s[i])for(const y of s[j]){
      const m=Math.min(x.length,y.length),g=y.filter(z=>x.includes(z)).length;
      assert.ok(m<5||g<.7*m,b.id+' sagt zweimal dasselbe: „'+x.join(' ')+'“ / „'+y.join(' ')+'“');
    }
    n++;
  }
  return n;
};
