// Experimente mit einem veränderlichen Wert und einem Griff im Bild.
function lernkurve(MTE){
  const {C,near}=MTE;
  function bild(x,y,kurven,punkt,extras={}){
    const achse=([min,max,step=1,box=2])=>({min,max,step,box});
    const graphs=kurven.map((f,i)=>({f,col:i?C.gruen:C.blau,dash:!!i,w:6}));
    const [u,v,zieh=x=>x]=punkt;
    const {lines=[],...rest}=extras;
    return {spec:{x:achse(x),y:achse(y),graphs,lines},
      griffe:[{x:u,y:v,zieh:(x,y)=>({p:zieh(x,y)})}],...rest};
  }
  function film(name,list,leg,formel,zeichnen,text,schritte,frage,tipp){
    return {
      regler:[{id:'p',n:name,list,v:list[0]}],
      leg:leg.map((t,i)=>[i?C.gruen:C.blau,t,i]),
      formel:({p})=>formel(p),bild:({p})=>zeichnen(p),text:({p})=>text(p),
      folge:schritte.map(([p,t])=>({v:{p},t})),
      raetsel(zu){
        const ziel=list[1+Math.floor(zu()*(list.length-1))];
        return {v:{p:list[0]},t:frage(ziel),ok:({p})=>near(p,ziel),
          tipp:({p})=>tipp(p,ziel),lob:'Richtig! '+text(ziel)};
      }
    };
  }
  return {film,bild};
}
if(typeof module!=='undefined')module.exports=lernkurve;
