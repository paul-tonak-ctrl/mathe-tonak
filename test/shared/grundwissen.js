// Grundfertigkeiten zum Nachschlagen: jede Zeile nachrechnen, Verweise treffen, Blattnummern stimmen
const assert=require('node:assert/strict'),fs=require('fs'),path=require('path');
const W=require('../../src/shared/grundwissen.js'),TT=require('../../src/shared/terme.js');
const V=require('../../src/themen/ableitungen/grundwissen.js'),A=require('../../src/themen/ableitungen/gen.js'),X=require('../../src/themen/exponential/gen.js'),T=require('../../src/themen/terme/gen.js');
const D=require('../../src/themen/trigonometrie/gen.js'),F=require('../../src/themen/kurven/gen.js'),I=require('../../src/themen/integrale/gen.js'),E=require('../../src/themen/e-funktion/gen.js'),S15=require('../../src/themen/wahrscheinlichkeit/gen.js'),S16=require('../../src/themen/bedingt/gen.js'),S17=require('../../src/themen/binomial/gen.js'),S18=require('../../src/themen/tests/gen.js'),S19=require('../../src/themen/vektoren/gen.js');
const KASTEN=Function(fs.readFileSync(path.join(__dirname,'../../src/themen/ableitungen/kasten.js'),'utf8')+';return KASTEN')();
const KX={...Object.fromEntries(X.types.map(t=>[t.id,[t.method]])),...require('../../src/themen/exponential/kasten.js')};
const zeilen=(k,d,tr)=>typeof k==='function'?k(d,tr):k;
const THEMEN=[{V,G:A,K:KASTEN,trs:[false],eins:(typ,d,tr,s)=>A.oneTask(typ,d,s)},{V:require('../../src/themen/exponential/grundwissen.js'),G:X,K:KX,trs:[false,true],eins:X.oneTask},{V:require('../../src/themen/trigonometrie/grundwissen.js'),G:D,K:require('../../src/themen/trigonometrie/kasten.js'),trs:[false],eins:(typ,d,tr,s)=>D.oneTask(typ,d,s)},{V:require('../../src/themen/kurven/grundwissen.js'),G:F,K:require('../../src/themen/kurven/kasten.js'),trs:[false],eins:(typ,d,tr,s)=>F.oneTask(typ,d,s)},{V:require('../../src/themen/integrale/grundwissen.js'),G:I,K:require('../../src/themen/integrale/kasten.js'),trs:[false],eins:(typ,d,tr,s)=>I.oneTask(typ,d,s)},{V:require('../../src/themen/e-funktion/grundwissen.js'),G:E,K:require('../../src/themen/e-funktion/kasten.js'),trs:[false],eins:(typ,d,tr,s)=>E.oneTask(typ,d,s)},{V:require('../../src/themen/wahrscheinlichkeit/grundwissen.js'),G:S15,K:require('../../src/themen/wahrscheinlichkeit/kasten.js'),trs:[false],eins:(typ,d,tr,s)=>S15.oneTask(typ,d,s)},{V:require('../../src/themen/bedingt/grundwissen.js'),G:S16,K:require('../../src/themen/bedingt/kasten.js'),trs:[false],eins:(typ,d,tr,s)=>S16.oneTask(typ,d,s)},{V:require('../../src/themen/binomial/grundwissen.js'),G:S17,K:require('../../src/themen/binomial/kasten.js'),trs:[false],eins:(typ,d,tr,s)=>S17.oneTask(typ,d,s)},{V:require('../../src/themen/tests/grundwissen.js'),G:S18,K:require('../../src/themen/tests/kasten.js'),trs:[false],eins:(typ,d,tr,s)=>S18.oneTask(typ,d,s)},{V:require('../../src/themen/vektoren/grundwissen.js'),G:S19,K:require('../../src/themen/vektoren/kasten.js'),trs:[false],eins:(typ,d,tr,s)=>S19.oneTask(typ,d,s)}];
// TeX mit Dezimalzahlen ausrechnen, e = Werte für x und b
const tw=(t,e={})=>{
  let s=t.replace(/\\quad.*$/,'').replace(/\{,\}/g,'.').replace(/\\alpha/g,'x').replace(/\^\{\\circ\}/g,'').replace(/\\,\\text\{(mm|cm|dm|m)\}/g,(m,e)=>'*'+{mm:.1,cm:1,dm:10,m:100}[e]).replace(/\\,\\text\{min\}/g,'/60').replace(/\\,\\text\{h\}/g,'').replace(/\\,\\%/g,'/100').replace(/\\cdot/g,'*').replace(/\\ln\(/g,'Math.log(');
  s=s.replace(/\\log_\{([\d.]+)\}\(([\d.]+)\)/g,'(Math.log($2)/Math.log($1))');
  for(let v;v!==s;){v=s;s=s.replace(/\^\{([^{}]*)\}/g,'**($1)').replace(/\\frac\{([^{}]*)\}\{([^{}]*)\}/g,'(($1)/($2))').replace(/\\sqrt(?:\[(\d)\])?\{([^{}]*)\}/g,(m,n,a)=>`((${a})**(1/${n||2}))`)}
  return Function('x','b','return '+s.replace(/\^x/g,'**x'))(e.x,e.b);
};
module.exports=()=>{
  let count=0;const glatt=s=>s.replace(/\\cdot|[\s{}]/g,''),nah=(a,b)=>assert.ok(Math.abs(a-b)<1e-9,a+' ≠ '+b);
  // Gleichungszeile „links=rechts | Schritt“ als Differenz an einer Stelle
  const seite=(t,x,y,n)=>Function('x','y','n','return '+t.replace(/\\cdot/g,'*').replace(/\^2/g,'**2').replace(/(\d|\))(?=[a-z(])/g,'$1*').replace(/(\d+)\*\(/g,'$1*('))(x,y,n);
  const pruef=b=>{
    count++;const alles=JSON.stringify(b);assert.ok(!/undefined|NaN|\+ -|\+-|--/.test(alles),alles);
    if(b.satz)assert.equal(b.satz.length,(b.z||b.kette||b.ss).length,alles);
    if(b.kette){for(const k of b.kette)nah(tw(k),tw(b.gl));return}
    if(b.wahr){for(const z of [b.gl,...b.z]){const [l,r]=z.split(/=|\\approx/);assert.ok(Math.abs(tw(l,b.wahr)-tw(r,b.wahr))<(z.includes('approx')?.005:1e-9),z)}assert.equal(b.z.at(-1).split(/=|\\approx/).length,2);return}
    if(b.z){
      for(const x of b.x){
        nah(b.wert(x),0);const rein=b.z.map(z=>z.replace(/\\quad.*/,''));
        for(const z of rein){
          if(z.startsWith('p=')){const [,p,q]=z.match(/^p=(-?\d+),\\quad q=(-?\d+)$/)||b.z[0].match(/^p=(-?\d+),\\quad q=(-?\d+)$/);nah(x*x+p*x+ +q,b.wert(x));continue}
          assert.ok(!z.includes('_{1,2}'),z);
          if(z.startsWith('x_{1;2}=')||z[0]==='='){if(z.includes('p'+'}{'))continue;const [,m,w]=z.match(/^(?:x_\{1;2\})?=(-?\d+)\\pm\\sqrt\{(.+)\}$/);nah((x-m)**2,seite(w));continue}
          if(/x_1|text/.test(z)||z.startsWith('y='))continue;
          const [l,r]=z.split('=');nah(seite(l,x,0,x),seite(r,x,0,x));
        }
        assert.ok(rein.at(-1).split(',\\; ').some(s=>+s.split('=')[1]===x),alles);
      }
      if(b.gl&&!b.gl.includes('cdot'))for(const x of b.x)nah(seite(b.gl.split('=')[0],x),+b.gl.split('=')[1]);
      return;
    }
    if(b.punkte){const [x,y,u,v]=b.punkte;assert.ok(b.auftrag.includes(`P(${x}|${y})`)&&b.auftrag.includes(`Q(${u}|${v})`));for(const s of b.ss)nah(TT.val(s,{}),(v-y)/(u-x));return}
    assert.equal(TT.check(b),'',b.qs);
    if(b.env)assert.ok(b.auftrag.includes('x='+b.env.x+'$'));
  };
  for(const [n,c] of Object.entries(W.KARTEN)){
    c.bsp.forEach(pruef);for(let i=0;i<400;i++)pruef(W.uebung(n,i,i));
    count++;
    if(c.typ){const s=T.decode(W.blattNr(n,1230));assert.deepEqual([s.ty,s.d,s.tp,s.c,s.seed],[+c.typ.slice(1),c.d||0,1,0,5])}
    else if(!c.blatt)continue;
    else if(c.blatt[0]===6){const s=X.decode(c.blatt[1]);assert.deepEqual([X.types.find(t=>t.choice===s.choice).id,s.d,n],['F04',0,'logarithmus'])}
    else if(c.blatt[0]===7){const M=require('../../src/themen/lineare-funktionen/gen.js'),s=M.decode(c.blatt[1]);assert.equal(M.types.find(t=>t.choice===s.choice).id,{steigung:'LF32',nberechnen:'LF45',linear:'LF21',umstellen:'LF21'}[n])}
    else assert.equal(require('../../src/themen/gleichungen/gen.js').decode(c.blatt[1]).v,{nullprodukt:1,quadrat:2,pq:4}[n]);
  }
  const benutzt=new Set();
  for(const {V,G,K,trs,eins} of THEMEN)for(const [typ,l] of Object.entries(V))for(const [i,e] of l.entries()){
    let trifft=0;
    for(const tr of trs)for(let d=0;d<3;d++){
      const n=e.karte(d,tr);if(!n)continue;const c=W.KARTEN[n];assert.ok(c,typ+d);benutzt.add(n);
      const texte=[...zeilen(K[typ],d,tr),...[].concat(G.byId[typ].tip),G.byId[typ].trap];
      for(let s=0;s<200;s++){
        const t=eins(typ,d,tr,s);count++;if(!s)texte.push(t.q);
        for(const b of c.bsp.concat(W.uebung(n,s,s,t.q)))assert.ok(!glatt(t.q).includes(glatt(b.gl?b.gl.replace(/=0$/,''):b.qs?TT.tex(b.qs):b.auftrag)),'verrät die Aufgabe: '+t.q);
      }
      for(const x of texte){const g=(W.link(x,V,typ,d,tr).match(/data-gw="[^"]+"/g)||[]);assert.ok(g.length<2,x);if(g[0]===`data-gw="${typ}.${i}"`)trifft++}
    }
    assert.ok(trifft,`${typ}: Verweis ${e.wort} kommt nirgends vor`);
  }
  for(const n in W.KARTEN)assert.ok(benutzt.has(n),'Karte ohne Verweis: '+n);
  for(const [typ,d] of [['D38',0],['D38',1],['D38',2],['D39',0],['D39',1],['D39',2],['D56',0],['D56',1]])assert.match(W.link(A.oneTask(typ,d,1).q,V,typ,d),/class="gw"/);
  assert.equal(W.link('Multipliziere zuerst aus.',V,'D35',1),'Multipliziere zuerst aus.');
  return {name:'Grundfertigkeiten',count,bad:0};
};
