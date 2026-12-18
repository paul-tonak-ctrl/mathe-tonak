const assert=require('node:assert/strict');
const MT=require('../../src/themen/lgs/gen.js');
const TT=require('../../src/shared/terme.js');

// Unabhängig vom Generator die gedruckten Terme auswerten.
function value(term,v){
  const expr=term.replace(/\\cdot /g,'*').replace(/(\d)(?=[xyz(])/g,'$1*')
    .replace(/[xyz]/g,x=>'('+v['xyz'.indexOf(x)]+')');
  assert.match(expr,/^[0-9()+*-]+$/);
  return Function('return '+expr)();
}
function check(t){
  const {v,rows,ops,typ}=t,n=v.length;
  assert.equal(n,MT.byId[typ].block===4?3:2);
  const [[a,b,c],[d,e,f],[g,h,i]=[]]=rows;
  assert.ok(n===2?a*e-b*d:a*(e*i-f*h)-b*(d*i-f*g)+c*(d*h-e*g));
  const printed=t.q.split('\n');
  assert.equal(printed.length,n);
  printed.forEach((s,j)=>{
    const [l,r]=s.split('$')[1].split('=');
    for(let k=0;k<=n;k++){
      const p=v.map((_,m)=>+(k===m));
      assert.equal(value(l,p)-value(r,p)+0,(k<n?rows[j][k]:0)-rows[j][n]);
    }
  });
  assert.equal(t.sol.at(-n-1),'$('+v.join('|')+')$');
  for(const s of printed.concat(t.sol)){
    for(const [,tex] of s.matchAll(/\$([^$]+)\$/g)){
      for(const eq of tex.split(/\\quad \|:[()0-9-]+\\quad /)){
        if(!eq.includes('='))continue;
        const result=eq.split('=').map(term=>value(term,v));
        assert.ok(result.every(x=>x===result[0]),s);
      }
    }
  }
  assert.equal(ops.length,n===3?3:['ein','gleich'].includes(typ)?0:1);
  const all=rows.slice();
  ops.forEach(({i,k,m,n:factor,row},idx)=>{
    assert.ok(m>0&&factor);
    if(typ!=='mix'||idx<2)assert.equal(factor>0,typ==='mix'?idx===0:typ[0]==='a');
    assert.deepEqual(row,all[i].map((x,j)=>m*x+factor*all[k][j]));
    assert.equal(row[n===3?idx===2?1:2:typ[1]==='x'?0:1],0);
    all.push(row);
  });
}
module.exports=function(){
  let count=0;
  for(let choice=0;choice<MT.blocks.length+MT.types.length;choice++)
    for(let d=0;d<3;d++)for(const tr of [false,true])for(let c=0;c<4;c++)
      for(const seed of [0,41,MT.VAR-1]){
        const s={choice,d,tr,c,seed},code=MT.encode(s);
        assert.match(code,/^\d{6}$/);
        assert.deepEqual(MT.decode(code),s);
        const sheet=MT.makeSheet(s),seen=new Set();
        assert.equal(sheet.code,code);
        for(const g of sheet.groups)for(const t of g.items){
          const b=MT.byId[t.typ];
          assert.ok(!choice?b.block!==4:choice===b.block||choice===b.choice);
          assert.equal(t.typ,g.typ);
          seen.add(t.q);
          check(t);count++;
        }
        assert.equal(seen.size,MT.CNT[c]);
        for(const g of sheet.grund.concat(sheet.mehr))for(const it of g.items){
          assert.equal(TT.check(it),'');count++;
        }
      }
  assert.equal(MT.decode('999999'),null);
  return {name:'Lineare Gleichungssysteme',count,bad:0};
};
