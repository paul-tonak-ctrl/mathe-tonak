// Experimente mit einem veränderlichen Wert und einem Griff im Bild. schritte: {p, t, d, r, neu, f, z} wie in experiment.js,
// mehr: worum und andere Felder des Experiments; extras.bis zeichnet die Kurven nur bis zu dieser Stelle.
function lernkurve(MTE){
  const {C,near}=MTE;
  function bild(x,y,kurven,punkt,extras={}){
    const achse=([min,max,step=1,box=2,name])=>({min,max,step,box,...(name?{name}:{})});
    const graphs=kurven.map((f,i)=>({f,col:i?C.gruen:C.blau,dash:!!i,w:6,...(extras.bis===undefined?{}:{from:Math.max(0,x[0]),to:Math.max(.02,extras.bis)})}));
    const [u,v,zieh=x=>x]=punkt;
    const {lines=[],bis,...rest}=extras;
    return {spec:{x:achse(x),y:achse(y),graphs,lines},
      griffe:[{x:u,y:v,zieh:(x,y)=>({p:zieh(x,y)})}],...rest};
  }
  function film(name,list,leg,formel,zeichnen,text,schritte,frage,tipp,mehr){
    return {
      regler:[{id:'p',n:name,list,v:list[0]}],
      leg:leg.map((t,i)=>[i?C.gruen:C.blau,t,i]),
      formel:({p})=>formel(p),bild:({p},o)=>zeichnen(p,o),text:({p})=>text(p),
      folge:schritte.map(({p,...rest})=>({v:{p},...rest})),
      raetsel(zu){
        const ziel=list[1+Math.floor(zu()*(list.length-1))];
        return {v:{p:list[0]},t:frage(ziel),ok:({p})=>near(p,ziel),
          tipp:({p})=>tipp(p,ziel),lob:text(ziel).replace(/\s*(Ziehe|Wann ist)[^.?]*[.?]/g,'')};
      },
      ...mehr
    };
  }
  return {film,bild};
}
if(typeof module!=='undefined')module.exports=lernkurve;
