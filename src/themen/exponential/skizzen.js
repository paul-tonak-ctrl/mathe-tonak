// Zeitstrahlen zu Halbwerts- und Verdopplungszeit (MTZ, shared/skizze.js). null: keine Skizze.
function skizzeE(t,fertig){
  const g=t.giv,z=MTZ.z,rund=v=>(Math.abs(v-+v.toFixed(2))>1e-9?'rund ':'')+z(+v.toFixed(2));
  const viel=auf=>auf?'doppelt so viel (200 %)':'halb so viel (50 %)',voll=auf=>auf?'200 %':'50 %';
  switch(t.typ){
    case 'G02':return MTZ.zeitstrahl({a:g.a,T:g.T,n:g.n,b:g.b,rueck:g.E!==undefined,ende:t.q.match(/nach (\d+ (?:Minuten|Stunden))/i)[1].replace('Minuten','min').replace('Stunden','h')},fertig);
    case 'G03':{const [a,T,b]=t.ans,n=Math.round(Math.log(t.ans[3]/a)/Math.log(b));return MTZ.zeitstrahl({a,T,n,b,ende:n*T+' h'},fertig)}
    case 'G04':case 'G05':{
      const auf=t.typ==='G04',[,dauer,p]=t.q.replace(/\{,\}/g,'.').match(/In (\d+) h .*?([\d.]+)\\,/);
      return MTZ.spannen({oben:{dauer:+dauer,was:`In ${dauer} h ${auf?'kommen':'gehen'} ${z(+p)} % ${auf?'dazu':'verloren'}`,offen:1,prozent:z(100+(auf?1:-1)*p)+' %'},unten:{prozent:voll(auf),dauer:t.ans,offen:`[In ? h]: ${viel(auf)}`,was:`[In ${rund(t.ans)} h]: ${viel(auf).split(' (')[0]}`},
        gegeben:`die Änderung in ${dauer} h.`,gesucht:`die Zeit, nach der ${auf?'doppelt':'nur noch halb'} so viel da ist.`,dann:`Mit welchem Faktor rechnest du für ${dauer} h? Wie oft musst du damit malnehmen, bis ${auf?'das Doppelte (200 %)':'die Hälfte (50 %)'} herauskommt?`,
        schluss:`Der untere Pfeil ist ${rund(t.ans/dauer)}-mal so lang wie der obere. So oft wird der Faktor ${z((100+(auf?1:-1)*p)/100)} malgenommen.`},fertig);
    }
    case 'G06':{
      /* Zeitstrahl ohne Pfeile: unter jedem Zeitpunkt steht, wie viel da ist (Paul, 26.12.2026) */
      const auf=t.ans>0,T=g.period,{C,strich,svg}=MTZ,mehr=auf?'mehr':'weniger',p=fertig?rund(Math.abs(t.ans)):'?';
      const marke=(x,zeit,wert,c)=>strich(x,34,x,46,C.boden,2.5)+MTZ.t(x,68,zeit,{a:'middle',c:C.gruen,f:1})+MTZ.t(x,94,wert,{a:'middle',c,f:1});
      return {svg:svg(130,`Zeitstrahl: zu Beginn 100 Prozent, nach ${T} Stunden ${auf?200:50} Prozent. Gesucht ist die Menge nach 1 Stunde.`,
          strich(82,40,215,40,C.boden,2.5)+strich(215,40,262,40,C.boden,2.5,1)+strich(262,40,322,40,C.boden,2.5)+MTZ.t(6,68,'Zeit',{c:C.grau,g:14})+MTZ.t(6,94,'Menge',{c:C.grau,g:14})
          +marke(90,'0 h','100 %',C.gruen)+marke(185,'1 h',fertig?z(+(100+t.ans).toFixed(2))+' %':'? %',C.rot)+marke(295,T+' h',voll(auf),C.gruen)
          +MTZ.t(170,126,g.tr||fertig?`In 1 h: ${p} % ${mehr}`:'Wachstumsfaktor für 1 h: ?',{a:'middle',c:C.rot,f:1})),
        text:MTZ.text(`die ${auf?'Verdopplungszeit':'Halbwertszeit'}. Nach ${T} h ist ${auf?'doppelt':'halb'} so viel da.`,g.tr?'die Änderung in nur einer Stunde, in Prozent.':'der Wachstumsfaktor für nur eine Stunde.',`Der Wachstumsfaktor für 1 h wird ${T}-mal malgenommen. Welche Zahl muss dabei herauskommen?`)};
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
