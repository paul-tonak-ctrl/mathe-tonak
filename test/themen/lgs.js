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
  assert.equal(n,MT.byId[typ].block===7?3:2);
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
function checkNew(t){
  const {graph,rows,sol,q,v,typ}=t;
  const out=sol.join('\n');
  if(graph){
    const {x,y,lines,read}=graph;
    assert.ok(Math.abs(x)<7&&Math.abs(y)<6);
    assert.notEqual(lines[0].m,lines[1].m);
    assert.ok(out.includes('S('+x+'|'+y+')'));
    const formulas=[...(read?out:q).matchAll(/\$([xy]=[^$]+)\$/g)].map(m=>m[1]);
    assert.equal(formulas.length,2);
    lines.forEach((l,i)=>{
      if(l.x!==undefined){assert.equal(l.x,x);assert.equal(formulas[i],'x='+x);return}
      assert.equal(l.m*x+l.b,y);
      assert.ok(Math.abs(l.b)<=5);
      for(const u of [0,1])assert.ok(value(formulas[i].slice(2),[u])===l.m*u+l.b);
      if(!read)for(const m of sol[i].matchAll(/\((-?\d+)\|(-?\d+)\)/g)){
        assert.ok(+m[2]===l.m*m[1]+l.b&&Math.abs(m[2])<=6);
      }
    });
    return;
  }
  const [[a,b,c],[d,e,f]]=rows,D=a*e-b*d;
  if(t.kind){
    assert.equal(t.kind,D?'one':b*f===c*e?'same':'none');
    q.split('\n').forEach((line,i)=>{
      const [l,r]=line.split('$')[1].split('=');
      for(const p of [[0,0],[1,0],[0,1]])
        assert.ok(value(l,p)-value(r,p)===rows[i][0]*p[0]+rows[i][1]*p[1]-rows[i][2]);
    });
    if(!D)assert.ok(out.includes(t.kind==='same'?'Unendlich viele':'Keine Lösung'));
    else assert.ok(out.includes('('+((c*e-b*f)/D)+'|'+((a*f-c*d)/D)+')'));
    return;
  }
  const nums=q.match(/\d+/g).map(Number);
  if(typ==='karten')assert.deepEqual(nums,[d,e,c,f]);
  if(typ==='hof')assert.deepEqual(nums,[c,f]);
  if(typ==='tarif')assert.deepEqual(nums,[c,-a,f,-d]);
  const x=(c*e-b*f)/D,y=(a*f-c*d)/D;
  assert.deepEqual(v,[x,y]);
  assert.ok(Number.isInteger(x)&&Number.isInteger(y));
  assert.equal(out.includes('Unmöglich'),x<0);
  if(x<0)assert.ok(typ==='hof'&&f>3*c&&out.includes('$'+3*c+'$'));
  else assert.ok(sol.at(-1).includes(String(x))&&sol.at(-1).includes(String(y)));
}
module.exports=function(){
  let count=0;
  const crypto=require('node:crypto');
  for(const [code,hash] of Object.entries(require('../snapshots/lgs-v1.json'))){
    const old=MT.makeSheet(MT.previous(code));
    assert.equal(crypto.createHash('sha1').update(JSON.stringify(old)).digest('hex').slice(0,12),hash);
    count++;
  }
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
          assert.ok(!choice?b.block!==7:choice===b.block||choice===b.choice);
          assert.equal(t.typ,g.typ);
          seen.add(t.q+JSON.stringify(t.graph?.lines));
          if([5,6,8].includes(b.block))checkNew(t);else check(t);
          count++;
        }
        assert.equal(seen.size,MT.CNT[c]);
        if(choice===6||MT.types[choice-MT.blocks.length]?.block===6)
          assert.equal(new Set(sheet.groups.flatMap(g=>g.items.map(t=>t.kind))).size,3);
        for(const g of sheet.grund.concat(sheet.mehr))for(const it of g.items){
          assert.equal(TT.check(it),'');count++;
        }
      }
  assert.equal(MT.decode('999999'),null);
  return {name:'Lineare Gleichungssysteme',count,bad:0};
};
