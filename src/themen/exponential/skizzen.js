// Zeitstrahlen zu Halbwerts- und Verdopplungszeit (MTZ, shared/skizze.js). null: keine Skizze.
function skizzeE(t,fertig){
  const g=t.giv,z=MTZ.z,rund=v=>(Math.abs(v-+v.toFixed(2))>1e-9?'rund ':'')+z(+v.toFixed(2));
  const viel=auf=>auf?'doppelt so viel (200 %)':'halb so viel (50 %)',voll=auf=>auf?'200 %':'50 %';
  switch(t.typ){
    case 'G02':return MTZ.zeitstrahl({a:g.a,T:g.T,n:g.n,b:g.b,rueck:g.E!==undefined,ende:t.q.match(/nach (\d+ (?:Minuten|Stunden))/i)[1].replace('Minuten','min').replace('Stunden','h')},fertig);
    case 'G03':{const [a,T,b]=t.ans,n=Math.round(Math.log(t.ans[3]/a)/Math.log(b));return MTZ.zeitstrahl({a,T,n,b,ende:n*T+' h'},fertig)}
    case 'G04':case 'G05':{
      const auf=t.typ==='G04',[,dauer,p]=t.q.replace(/\{,\}/g,'.').match(/In (\d+) h .*?([\d.]+)\\,/);
      return MTZ.spannen({oben:{dauer:+dauer,was:`In ${dauer} h: ${auf?'+':'−'}${z(+p)} %`,offen:1,prozent:z(100+(auf?1:-1)*p)+' %'},unten:{prozent:voll(auf),dauer:t.ans,offen:`[In ? h]: ${viel(auf)}`,was:`[In ${rund(t.ans)} h]: ${viel(auf).split(' (')[0]}`},
        gegeben:`die Änderung in ${dauer} h.`,gesucht:`die Zeit, nach der ${auf?'doppelt':'nur noch halb'} so viel da ist.`,dann:`Mit welchem Faktor rechnest du für ${dauer} h? Wie oft musst du damit malnehmen, bis ${auf?'das Doppelte (200 %)':'die Hälfte (50 %)'} herauskommt?`,
        schluss:`Der untere Pfeil ist ${rund(t.ans/dauer)}-mal so lang wie der obere. So oft wird der Faktor ${z((100+(auf?1:-1)*p)/100)} malgenommen.`},fertig);
    }
    case 'G06':{
      const auf=t.ans>0,T=g.period;
      return MTZ.spannen({fest:true,oben:{dauer:T,was:`In ${T} h: ${viel(auf)}`,prozent:voll(auf)},unten:{dauer:1,offen:'In 1 h: [? %]',was:`In 1 h: [${rund(t.ans)} %]`},
        gegeben:`die ${auf?'Verdopplungszeit':'Halbwertszeit'}.`,gesucht:'die Änderung in nur einer Stunde, in Prozent.',dann:`Der Faktor für 1 h wird ${T}-mal malgenommen. Welche Zahl muss dabei herauskommen?`},fertig);
    }
    case 'G08':{
      const p=t.q.replace(/\{,\}/g,'.').match(/sind noch .*?([\d.]+)\\,/)[1];
      return MTZ.spannen({oben:{dauer:g.n,was:`In ${g.n} Jahren: halb so viel`,prozent:'50 %'},unten:{prozent:z(+p)+' %',dauer:t.ans,offen:'[? Jahre]: so alt ist die Probe',was:`[${rund(t.ans)} Jahre]: so alt ist die Probe`},
        gegeben:'die Halbwertszeit und wie viel am Ende noch übrig ist.',gesucht:'das Alter, also die Zeit bis heute.',dann:'Ist mehr oder weniger als die Hälfte übrig? Was sagt das über die Zeit?'},fertig);
    }
  }
  return null;
}
if(typeof module!=='undefined')module.exports=skizzeE;
