// Wird in gen.js eingebunden. Nutzt dessen Term- und Zahlenformatierung.
function neueAufgaben({N,M,eq,nf,sp,lin,pt,coef,addN,par,horiz,vert,range,pq}){
// Variante B. Die Parameter werden aus gut prüfbaren Punkten und Nullstellen konstruiert.
function vertiefung(R,typ,l,tr,teil=0){
  const {int,pick,sign}=R, n=int(2,9+l), k=int(1,5+l), h=sign()*int(1,4+l);
  const a=pick([['E03','E05','F12'].includes(typ)?[1,2,3]:[1],[1,-1,2],[-2,.5,-.5,3]][l]), d=h, e=sign()*n;
  const b=-2*a*d, c=a*d*d+e, f=x=>a*(x-d)**2+e;
  const r=d-k,s=d+k, prod=(u,v,A=1)=>coef(A)+'(x'+addN(-u)+')(x'+addN(-v)+')';
  const roots=(u,v)=>M('x_1='+N(u)+',\\quad x_2='+N(v));
  const fun=eq(nf(a,b,c)), vertex=M(pt(d,e,'S')), normal=eq(sp(a,d,e));
  const P=x=>M(pt(x,f(x))), seq=xs=>xs.map(N).join('; ').replaceAll('{,}',',');
  const giv={a,d,e,n,k}, out=(q,ans,...sol)=>({typ,l,q,ans,sol,giv,extraTask:true});
  // Rechenweg zu z = A(x − D)² + E, eine Umformung je Zeile. So sieht man, wo die Zahl eingesetzt wird.
  const rueckwaerts=(A,D,E,z,x='x')=>{
    const w=(z-E)/A,u=Math.sqrt(w),q=D?'('+x+addN(-D)+')^2':x+'^2',strich=s=>'\\quad | '+s,wurzel=strich('\\sqrt{\\phantom{x}}');
    const zeile=(g,s)=>M('{'+g+'}')+' '+M(s);   // Umbruch nur vor dem Strich, nie mitten in der Gleichung
    const zeilen=[zeile(N(z)+'='+sp(A,D,E,x),strich((E<0?'+':'-')+N(Math.abs(E))))];
    zeilen.push(zeile(N(z-E)+'='+coef(A)+q,A===1?wurzel:strich(':'+par(A))));
    if(A!==1)zeilen.push(zeile(N(w)+'='+q,wurzel));
    // Zwei einzelne Gleichungen statt ±
    for(const i of [1,2])zeilen.push(...D?[zeile(N(i===1?-u:u)+'='+x+addN(-D),strich((D<0?'-':'+')+N(Math.abs(D))))]:[],M(x+'_'+i+'='+(D?N(D)+(i===1?'-':'+')+N(u)+'=':'')+N(D+(i===1?-u:u))));
    return zeilen;
  };
  // f(x) mit eingesetzter Zahl, ohne Glieder mit null
  const wertBei=(a,b,c,x)=>(a===1?'':a===-1?'-':N(a)+'\\cdot ')+par(x)+'^2'+(b?(b<0?'-':'+')+(Math.abs(b)===1?'':N(Math.abs(b))+'\\cdot ')+par(x):'')+addN(c);
  const grid=(t,curves,points=[],options={})=>({...t,graph:{mode:'extra',curves,points,...options}});
  const tab=(t,xs)=>({...t,table:{xs,ys:xs.map(f),holes:[],filled:true},show:20});
  // Zahlen für Bereich D selbst wählen. ausgleich: −a·d² als Rechnung, nach dem Auflösen der Klammer
  const setze=(a,d,c)=>Object.assign(giv,{a,d,e:c-a*d*d}), ganz=m=>sign()*int(1,m), ausgleich=(a,d)=>(a<0?'+':'-')+(Math.abs(a)===1?'':N(Math.abs(a))+'\\cdot ')+N(d*d);
  const bruch=(z,n)=>{let u=Math.abs(z),v=n;while(v)[u,v]=[v,u%v];z/=u;n/=u;return n===1?N(z):(z<0?'-':'')+'\\frac{'+Math.abs(z)+'}{'+n+'}'};
  const stelle=(a,b)=>M('d=\\frac{'+N(-b)+'}{2\\cdot '+par(a)+'}='+N(-b/(2*a))), einsetzen=(a,b,c,x,name='f')=>M(name+'('+N(x)+')='+(a===1?'':a===-1?'-':N(a)+'\\cdot ')+par(x)+'^2'+(b<0?'-':'+')+(Math.abs(b)===1?'':N(Math.abs(b))+'\\cdot ')+par(x)+addN(c)+'='+N((a*x+b)*x+c));
  // Nullstellen: Rechenwege für Bereich E, je Zeile eine Umformung
  const strich=s=>'\\quad | '+s, weg=v=>(v>0?'-':'+')+N(Math.abs(v)), WZ='\\sqrt{\\phantom{x}}', fuer=(name,L)=>['Für '+M(name)+':',...L];
  const alles=s=>M(strich((s[0]==='-'?'':'+')+s));   // ganze rechte Seite auf einmal abziehen
  // Aus z = (x − D)² die Lösungen: keine, eine, glatt oder mit Wurzel (mit Taschenrechner auch gerundet)
  const wurzeln=(z,D)=>{
    const q=D?'(x'+addN(-D)+')^2':'x^2',rest='x'+addN(-D);
    if(z<0)return [M(N(z)+'='+q),'Ein Quadrat ist nie negativ. Es gibt keine Nullstelle.'];
    if(!z)return [M('0='+q),'Es gibt nur eine Nullstelle: '+M('x='+N(D))+'.'];
    const s=Math.sqrt(z),glatt=Number.isInteger(4*s),g=glatt?1:[3,2].find(t=>z%(t*t)===0)||1,W=glatt?N(s):(g>1?g:'')+'\\sqrt{'+N(z/(g*g))+'}';
    return [M(N(z)+'='+q+strich(WZ)),...(g>1?['Vereinfache die Wurzel:',M('\\sqrt{'+z+'}=\\sqrt{'+g*g+'\\cdot '+z/(g*g)+'}='+W)]:[]),
      ...['','-'].flatMap((v,i)=>[...(D?[M(v+W+'='+rest+strich(weg(-D)))]:[]),M('x_'+(i+1)+'='+(glatt?N(i?D-s:D+s):(D?N(D)+(i?'-':'+'):v)+W))]),...(tr&&!glatt?[M('x_1\\approx '+N(+(D+s).toFixed(2))+',\\quad x_2\\approx '+N(+(D-s).toFixed(2)))]:[])];
  };
  // 0 = A(x − D)² + C umstellen
  const freistellen=(A,D,C)=>[...(C||A!==1?[M('0='+sp(A,D,C)+strich(C?weg(C):':'+par(A)))]:[]),...(C&&A!==1?[M(N(-C)+'='+sp(A,D,0)+strich(':'+par(A)))]:[]),...wurzeln(-C/A,D)];
  const nst=(z,D)=>z<0?[]:z?[D+Math.sqrt(z),D-Math.sqrt(z)]:[D], genau=tr?' Gib sie genau und auf zwei Nachkommastellen gerundet an.':' Gib sie genau an.';
  const satz='Ein Produkt ist null, wenn ein Faktor null ist.';
  const xs=[d-2,d-1,d,d+1,d+2], delta=vs=>vs.slice(1).map((y,i)=>y-vs[i]);
  const U=int(1,2)*sign(), V=int(1,3)*sign(), A=pick([[1,-1],[.5,-.5],[-1.5,1.5]][l]);
  const pos=R.int(0,1), order=(x,y)=>pos?[y,x]:[x,y];
  Object.assign(giv,{U,V,A,pos});
  switch(typ){
    case 'A01':{
      const L=int(2,l?9:6),B=int(1,Math.min(l?L-1:L,l?5:4)),F=L*B,wert=l===2?pick([1.5,2,2.5,3,4]):int(2,5),kaestchen=x=>M(x)+' Kästchen';
      Object.assign(giv,{L,B,m:wert});
      if(!l)return out((L===B?'Ein Quadrat ist '+kaestchen(L)+' breit.':'Ein Rechteck ist '+kaestchen(L)+' lang und '+kaestchen(B)+' breit.')+' Alle Seiten werden verdoppelt. Aus wie vielen Kästchen besteht es vorher und nachher? Wie oft passt das alte in das neue hinein?',
        [F,4*F,4],'Vorher: '+M(L+'\\cdot '+B+'='+F)+' Kästchen','Nachher: '+M(2*L+'\\cdot '+2*B+'='+4*F)+' Kästchen',M(4*F+':'+F+'=4'),'Das alte passt viermal hinein. Die Fläche ist viermal so groß.');
      if(l===1)return out('Ein Rechteck ist '+M(L)+' cm lang und '+M(B)+' cm breit. Beide Seiten werden mit '+M('k')+' multipliziert. Berechne die Fläche für '+M('k='+wert)+'. Gib dann die Fläche '+M('A(k)')+' für jedes '+M('k')+' an.',
        [F*wert*wert,F],'Seiten für '+M('k='+wert)+': '+M(wert+'\\cdot '+L+'='+wert*L)+' cm und '+M(wert+'\\cdot '+B+'='+wert*B)+' cm',M('A('+wert+')='+wert*L+'\\cdot '+wert*B+'='+F*wert*wert)+' cm²',
        'Seiten für jedes '+M('k')+': '+M(coef(L)+'k')+' und '+M(coef(B)+'k'),M('A(k)='+coef(L)+'k\\cdot '+coef(B)+'k='+coef(F)+'k^2'));
      const A0=Number.isInteger(wert)?int(3,15):4*int(1,6),A1=A0*wert*wert;Object.assign(giv,{A0,A1});
      return {...out('Ein Rechteck hat eine Fläche von '+M(A0)+' cm². Beide Seiten werden mit '+M('k')+' multipliziert. Danach ist die Fläche '+M(N(A1))+' cm² groß. Bestimme '+M('k')+'. Begründe, warum es nur eine Lösung gibt.',
        wert,'Die Fläche wächst mit '+M('k^2')+':',M(N(A1)+'='+A0+'k^2\\quad | :'+A0),M(N(wert*wert)+'=k^2\\quad | \\sqrt{\\phantom{x}}'),M('k_1='+N(wert)+',\\quad k_2='+N(-wert)),'Eine Länge ist nie negativ, deshalb muss '+M('k')+' positiv sein. Also '+M('k='+N(wert))+'.'),tip:'Mit welcher Zahl wächst die Fläche, wenn beide Seiten mit $k$ multipliziert werden?'};
    }
    case 'A03':{
      const one=[A,U,V],two=l===0?[0,U,V]:['abs',U,V,-A];
      if(l===2){
        // Nur kurze Stücke: links und rechts der y-Achse je eins, das gekrümmte ohne Scheitelpunkt, das andere mit Knick.
        const s=sign(),p=pick([.5,-.5,.75,-.75]),w=pick([1,-1,1.5,-1.5]),rund=[p,s*.1,-2*Math.sign(p)],knick=['abs',-s*1.75,int(-2,1),w],feld=(u,v)=>[Math.min(u,v),Math.max(u,v)];
        const [A,B]=order(knick,rund),name=pos?'g':'f',andere=pos?'f':'g',b=order(feld(-s*.5,-s*3),feld(s*.6,s*2.6));
        return {...grid(out('Von '+M('f')+' und '+M('g')+' siehst du nur ein kurzes Stück des Graphen. Welcher Graph ist sicher keine Parabel? Ist der andere sicher eine? Begründe.',name,
          'Der Graph von '+M(name)+' besteht aus geraden Stücken mit einem Knick. Er ist sicher keine Parabel.','Der Graph von '+M(andere)+' ist gekrümmt. Das kann eine Parabel sein.','Das Stück ist aber zu kurz. Es kann auch zu einer anderen gekrümmten Kurve gehören, also ist es nicht sicher.'),[A,B],[],{bereich:b,namen:true}),tip:'Was kannst du am Bild sicher sehen? Was liegt außerhalb des Bildes?'};
      }
      const name=pos?'g':'f';
      return grid(out('Welcher Graph ist eine Parabel, der von '+M('f')+' oder der von '+M('g')+'? Begründe.',name,'Eine Parabel ist rund gebogen und links und rechts vom Scheitelpunkt gleich.',
        'Der Graph von '+M(name)+' hat den Scheitelpunkt '+M(pt(U,V,'S'))+'.'),order(one,two),[],{namen:true});
    }
    case 'H01':{
      // Nur Bilder, keine Terme. Basis: hoch oder tief. Standard: Start und größte Höhe prüfen. Experte: Beides passt zweimal, eine Messung entscheidet.
      const bild=(t,K,ende,pts)=>({...grid(t,order(K[0],K[1]),pts,{namen:true,bereich:order([0,ende[0]],[0,ende[1]]),fenster:{x:{min:0,max:7,box:2},y:{min:0,max:6,box:2}}})});
      const name=pos?'g':'f',andere=pos?'f':'g',achsen=' Nach rechts ist die Entfernung in Metern angegeben, nach oben die Höhe in Metern.';
      const wurf=(s,D,E)=>[(s-E)/(D*D),D,E],ende=([w,D,E])=>D+Math.sqrt(E/-w),wert=([w,D,E],x)=>w*(x-D)**2+E;
      if(!l){
        const D=pick([1.5,2,2.5,3,3.5]),s=int(1,2),E=s+int(2,6-s),tief=pick([.5,1]),hoch=int(4,6),seil=int(0,1),berg=wurf(s,D,E),tal=[(hoch-tief)/(D*D),D,tief];
        const [ja,nein]=seil?[tal,berg]:[berg,tal];Object.assign(giv,{seil});
        return {...bild(out((seil?'Ein Seil hängt zwischen zwei gleich hohen Pfosten durch.':'Ein Ball wird geworfen. Er steigt und fällt wieder.')+' Welcher Graph passt dazu, der von '+M('f')+' oder der von '+M('g')+'? Begründe.'+achsen,name,
          seil?'Ein Seil, das durchhängt, hat einen tiefsten Punkt.':'Ein Ball, der steigt und wieder fällt, hat einen höchsten Punkt.','Nur der Graph von '+M(name)+' ist nach '+(seil?'oben':'unten')+' geöffnet. Er passt.'),[ja,nein],[2*D,2*D],[[D,seil?tief:E]]),tip:seil?'Hat das Seil in der Mitte einen höchsten oder einen tiefsten Punkt?':'Hat der Flug einen höchsten oder einen tiefsten Punkt?'};
      }
      const [stoff,flug]=pick([['Ein Wasserstrahl','startet'],['Ein Ball','startet'],['Eine Kugel','startet']]),er=stoff==='Eine Kugel'?'sie':'er';
      const alle=[];for(const s of [1,2])for(let E=s+2;E<=6;E++)for(const D of [1,1.5,2,2.5,3,3.5]){const K=wurf(s,D,E);if(ende(K)<=6.8)alle.push([s,E,D,K])}
      if(l===1){
        // Der andere Graph verletzt genau eine der beiden Bedingungen.
        const [s,E,D,K]=pick(alle),start=E>3?int(0,1):0,rest=alle.filter(v=>start?v[0]!==s&&v[1]===E:v[0]===s&&v[1]!==E),[s2,E2,D2,K2]=pick(rest);
        Object.assign(giv,{start:s,hoch:E});
        return {...bild(out(stoff+' '+flug+' in '+M(s)+' m Höhe und erreicht höchstens '+M(E)+' m Höhe. Welcher Graph passt dazu, der von '+M('f')+' oder der von '+M('g')+'? Prüfe beide Angaben.'+achsen,name,
          'Start bei '+M('x=0')+': '+(start?'Der Graph von '+M(name)+' beginnt in '+M(s)+' m Höhe, der von '+M(andere)+' in '+M(s2)+' m Höhe.':'Beide Graphen beginnen in '+M(s)+' m Höhe.'),'Höchster Punkt: '+(start?'Beide Graphen reichen bis '+M(E)+' m.':'Der Graph von '+M(name)+' reicht bis '+M(E)+' m, der von '+M(andere)+' bis '+M(E2)+' m.'),
          'Beim Graphen von '+M(andere)+' stimmt '+(start?'der Start':'die größte Höhe')+' nicht. Es passt der Graph von '+M(name)+'.'),[K,K2],[ende(K),ende(K2)],[[0,s],[D,E]]),tip:'Wo beginnen die beiden Graphen? Wie hoch reichen sie?'};
      }
      const paare=[];for(const [s,E,D,K] of alle)for(const [s2,E2,D2,K2] of alle)if(s===s2&&E===E2&&D!==D2)for(let x=1;x<7;x++){const y=wert(K,x),z=wert(K2,x);if(x!==D&&x<ende(K)&&x<ende(K2)&&y>0&&Number.isInteger(2*y)&&y!==s&&Math.abs(y-z)>=.75)paare.push([s,E,D,K,K2,x,y,y>z])}
      const [s,E,D,K,K2,x,y,hoeher]=pick(paare);
      Object.assign(giv,{start:s,hoch:E,x,y});
      return {...bild(out(stoff+' '+flug+' in '+M(s)+' m Höhe und erreicht höchstens '+M(E)+' m Höhe. In '+M(x)+' m Entfernung vom Start ist '+er+' '+M(N(y))+' m hoch. Welcher Graph passt dazu, der von '+M('f')+' oder der von '+M('g')+'? Welche der drei Angaben entscheidet?'+achsen,name,
        'Start: Beide Graphen beginnen in '+M(s)+' m Höhe.','Höchster Punkt: Beide Graphen reichen bis '+M(E)+' m.','Bei '+M('x='+x)+': Der Graph von '+M(name)+' ist dort '+M(N(y))+' m hoch, der von '+M(andere)+' liegt '+(hoeher?'tiefer':'höher')+'.',
        'Nur die dritte Angabe entscheidet. Es passt der Graph von '+M(name)+'.'),[K,K2],[ende(K),ende(K2)],[[0,s],[D,E],[x,y]]),tip:'Welche Angaben erfüllen beide Graphen?'};
    }
    case 'A07':{
      // Basis: erste Differenzen gegeben. Standard: alles selbst. Experte: Schrittweite 2 oder 0,5.
      const [w,s]=l===2?pick([[1,2],[-1,2],[.5,2],[-.5,2],[2,2],[2,.5],[-2,.5],[4,.5],[-4,.5]]):[pick(l?[1,-1,2,-2,3]:[1,-1,2]),1],m=int(-2,2),y0=int(-4,4),n0=l?5:4;
      const X=Array.from({length:n0},(_,i)=>(i-pos)*s),ys=X.map(x=>w*(x-m)**2+y0),D1=delta(ys),D2=delta(D1)[0],reihe=v=>M(v.map(N).join(';\\;'));
      Object.assign(giv,{a:w,d:m,e:y0,schritt:s});
      const q=l===2?'Die Wertetabelle gehört zu einer Parabel. Bestimme '+M('a')+'. Achte darauf, um wie viel '+M('x')+' in jedem Schritt wächst.':
        l?'Schreibe auf, wie weit es von einem '+M('y')+'-Wert zum nächsten ist. Ändern sich diese Zahlen immer um gleich viel, gehört die Wertetabelle zu einer Parabel. Prüfe das und bestimme '+M('a')+'.':
        'Die Wertetabelle gehört zu einer Parabel. Von einem '+M('y')+'-Wert zum nächsten sind es '+reihe(D1)+'. Um wie viel ändern sich diese Zahlen in jedem Schritt? Die Hälfte davon ist '+M('a')+'. Bestimme '+M('a')+'.';
      const ende=l===2?[M('x')+' wächst immer um '+M('h='+N(s))+'. Dann ist diese Änderung '+M('2a\\cdot h^2')+':',M(N(D2)+'=2a\\cdot '+N(s)+'^2'),M(N(D2)+'='+coef(2*s*s)+'a'+(2*s*s===1?'':'\\quad | :'+N(2*s*s))),M('a='+N(w))]:
        [...l?['Das ist immer gleich viel. Die Wertetabelle gehört zu einer Parabel.']:[],M('x')+' wächst immer um '+M('1')+'. Dann ist diese Änderung '+M('2a')+':',M(N(D2)+'=2a\\quad | :2'),M('a='+N(w))];
      return {...out(q,w,...l?['Von einem '+M('y')+'-Wert zum nächsten: '+reihe(D1)]:[],'Diese Zahlen ändern sich um: '+reihe(delta(D1)),...ende),table:{xs:X,ys,holes:[],filled:true},show:20,...l===2?{tip:'Wie groß ist der Abstand von einem $x$-Wert zum nächsten?'}:{}};
    }
    case 'B08':{
      // Schrittregel immer vom Scheitelpunkt aus: s zur Seite, a mal s² nach oben oder unten.
      // Basis: S steht schon im Bild. Standard: einfache Faktoren, positiv und negativ. Experte: auf der y-Achse ist ein Kästchen 2 Einheiten.
      // Basis ohne Faktor, immer beide Seiten (Paul, 22.12.2026).
      const w=pick([[1],[-1,2,-2,.5,-.5],[1,-1,2,-2]][l]),u=l===1?U:sign()*int(1,3),y=-Math.sign(w)*(l===2?2:1)*Math.abs(V),seite=[-1,1];
      const weit=l===1?[1,2]:[1,2,3],alle=weit.map(j=>seite.map(s=>[u+s*j,y+w*j*j])),pts=[[u,y],...alle.flat()].sort((p,q)=>p[0]-q[0]);
      const zeile=(p,i)=>{const j=weit[i],h=w*j*j;return M(j)+' zur Seite: '+M((w===1?'':N(w)+'\\cdot ')+j+'^2='+N(h))+', also '+M(N(Math.abs(h)))+(w>0?' hoch':' runter')+' zu '+p.map(v=>M(pt(...v))).join(' und ')};
      Object.assign(giv,{U:u,V:y,A:w});
      const q=l===2?'Skizziere die Parabel mit der Schrittregel. Auf der x-Achse ist ein Kästchen '+M('1')+' Einheit, auf der y-Achse '+M('2')+' Einheiten.':'Skizziere die Parabel mit der Schrittregel.'+(l?'':' Der Scheitelpunkt ist schon eingezeichnet.');
      const achse=(m,h)=>({min:-m,max:m,step:h,box:1,every:2}),fenster=l===1?{x:{min:u>1?-2:u<-1?-5:-3.5,max:u>1?5:u<-1?2:3.5,box:2},y:Math.abs(w)===2?{min:w>0?-3:-7,max:w>0?7:3,box:2}:{min:-5,max:5,box:2}}:{x:achse(7,1),y:l?achse(18,2):achse(9,1)};
      return {...grid(out(q+'\n'+eq(sp(w,u,y)),pts,M(pt(u,y,'S'))+'. Gehe immer von '+M('S')+' aus.',...alle.map(zeile)),[[w,u,y]],pts,
        {blank:true,fenster,...l?{}:{vor:[[u,y]]}}),
        ...l===2?{tip:'Wie viele Kästchen sind $2$ Einheiten auf der y-Achse?'}:{}};
    }
    case 'B10':{
      // Basis: eine Achse geht durch S. Standard: keine. Experte: allgemeine Form, also erst S berechnen. Beide Achsen haben immer dieselbe Einheit: 1 oder 2 Kästchen.
      const h=l===2?pick([1,.5]):1,null0=l?0:pick([1,2]),weit=()=>sign()*(h===.5?2*int(1,2):int(l===1?1:2,5)),u=null0===1?0:weit(),v=null0===2?0:weit();   // u, v in Kästchen, h Einheiten je Kästchen
      const w=pick(l<2?[1,-1]:[1,-1,2,-2]),x=u*h,y=v*h;
      Object.assign(giv,{U:x,V:y,A:w});
      // Ausschnitt so verschoben, dass der Ursprung nicht immer in der Mitte liegt. Fest je Aufgabe, damit a) und b) verschieden bleiben.
      const lage=(p,vor,nach,k)=>{const lo=Math.max(p+nach,1)-14,hi=Math.min(p-vor,-1);return lo+Math.abs(k)%(hi-lo+1)};
      const xm=lage(u,3,3,5*u+3*v+40),ym=w>0?lage(v,1,7,u+4*v+30):lage(v,7,1,u+4*v+30),achse=m=>({min:m*h,max:(m+14)*h,step:h,box:1,every:2});
      const zahl=p=>(h===1?'':M(N(Math.abs(p*h)))+(Math.abs(p*h)===1?' Einheit':' Einheiten')+', also ')+M(Math.abs(p))+' Kästchen';
      const einheit=(h===1?'Ein Kästchen ist':'Zwei Kästchen sind')+' auf beiden Achsen '+M('1')+' Einheit.';
      const term=l===2?nf(w,-2*w*x,w*x*x+y):sp(w,x,y),s=l===2?[M('d=-\\frac{'+N(-2*w*x)+'}{2\\cdot '+par(w)+'}='+N(x)),M('f('+N(x)+')='+(w===1?'':w===-1?'-':N(w)+'\\cdot ')+par(x)+'^2'+(w*x>0?'-'+N(2*w*x):'+'+N(-2*w*x))+'\\cdot '+par(x)+addN(w*x*x+y)+'='+N(y))]:[];
      return {...grid(out('Zum Graphen von '+eq(term)+' fehlen die Achsen. '+einheit+' Ergänze beide Achsen.',[x,y],...s,M(pt(x,y,'S')),
        u?'Die y-Achse liegt '+zahl(u)+' '+(u>0?'links':'rechts')+' von '+M('S')+'.':'Die y-Achse geht durch '+M('S')+'.',
        v?'Die x-Achse liegt '+zahl(v)+' '+(v>0?'unter ':'über ')+M('S')+'.':'Die x-Achse geht durch '+M('S')+'.'),[[w,x,y]],[],{noAxes:true,vor:[[x,y]],fenster:{x:achse(xm),y:achse(ym)}}),
        ...l===2?{tip:'Berechne zuerst den Scheitelpunkt.'}:{}};
    }
    case 'B11':{
      // Basis: verschiedene Scheitelpunkte und Öffnungen. Standard: gleicher Scheitelpunkt, verschiedene Breite. Experte: allgemeine Form und Produktform.
      // Die Gleichungen von f und g stehen da, die Namen am Bild erst in der Lösung. Welcher Graph zuerst (durchgezogen) kommt, ist Zufall.
      const dreh=int(0,1),paar=K=>dreh?[K[1],K[0]]:K,auftrag=T=>eq(T[0])+'\n'+eq(T[1],'g')+'\nWelcher Graph gehört zu '+M('f')+', welcher zu '+M('g')+'? Beschrifte beide Graphen.',namen={namen:dreh?'gf':'fg'};
      const ende='Der durchgezogene Graph gehört zu '+M(dreh?'g':'f')+', der gestrichelte zu '+M(dreh?'f':'g')+'.',zu=dreh?['g','f']:['f','g'];
      if(!l){
        const T=[sp(A,U,V),sp(-A,-U,-V)],satz=(n,z,x,y)=>'Der Graph von '+M(n)+' hat '+M(pt(x,y,'S'))+' und ist nach '+(z>0?'oben':'unten')+' geöffnet.';
        return grid(out(auftrag(T),zu,satz('f',A,U,V),satz('g',-A,-U,-V),ende),paar([[A,U,V],[-A,-U,-V]]),[],namen);
      }
      if(l===1){
        const s=sign(),P=R.shuffle(pick([[1,3],[1,.25],[.5,2],[.25,2],[.5,3]])).map(x=>x*s),y=-s*int(0,3),T=P.map(w=>sp(w,U,y));
        const satz=(w,i)=>'Bei '+M('fg'[i])+' ist '+M('a='+N(w))+'. Vom Scheitelpunkt '+M('1')+' zur Seite geht es '+M(N(Math.abs(w)))+(s>0?' hoch.':' runter.');
        Object.assign(giv,{V:y,A:P[0]});
        return {...grid(out(auftrag(T),zu,'Beide Graphen haben '+M(pt(U,y,'S'))+'. Vergleiche die Breite.',...P.map(satz),ende),paar(P.map(w=>[w,U,y])),[],namen),tip:'Gehe vom Scheitelpunkt $1$ zur Seite. Wie weit geht es dann hoch oder runter?'};
      }
      const w=sign(),[d1,d2]=R.shuffle([-2,-1,1,2]),k1=int(1,2),k2=int(1,2),wer=int(0,1),S=[[d1,k1],[d2,k2]],kurven=S.map(([x,j])=>[w,x,-w*j*j]);
      const T=S.map(([x,j],i)=>i===wer?x===j||x===-j?coef(w)+'x(x'+addN(-2*x)+')':prod(x-j,x+j,w):nf(w,-2*w*x,w*(x*x-j*j)));
      const [x,j]=S[wer],[x2]=S[1-wer];Object.assign(giv,{A:w,U:d1,V:-w*k1*k1});
      return {...grid(out(auftrag(T),zu,'Produktform: Die Nullstellen sind '+M(N(x-j))+' und '+M(N(x+j))+'. Genau in der Mitte, bei '+M('x='+N(x))+', liegt der Scheitelpunkt.',
        'Allgemeine Form: '+M('d=\\frac{'+N(2*w*x2)+'}{2\\cdot '+par(w)+'}='+N(x2))+'. Bei '+M('x='+N(x2))+' liegt der Scheitelpunkt.',ende),paar(kurven),[],namen),tip:'An welcher Stelle liegt bei jeder Funktion der Scheitelpunkt?'};
    }
    case 'B12':{
      // Basis: x² und eine Richtung. Standard: verschobene Parabel, zwei Richtungen. Experte: Ergebnis ohne Klammern.
      const wird=(t,weg,frage)=>t+' wird um '+weg+' verschoben. '+frage;
      if(!l){
        const w=sign()*int(1,6),x=pos?w:0,y=pos?0:w;Object.assign(giv,{a:1,d:0,e:0,U:x,V:y});
        return out(wird(eq('x^2'),pos?horiz(w):vert(w),'Gib die neue Funktionsgleichung an.'),[1,x,y],M(pt(0,0,'S')),M(pt(x,y,'S_{neu}')),eq(sp(1,x,y)));
      }
      if(l===1)return out(wird(normal,horiz(U)+' und '+vert(V),'Gib die neue Funktionsgleichung an.'),[a,d+U,e+V],vertex,M(pt(d+U,e+V,'S_{neu}')),eq(sp(a,d+U,e+V)));
      const w=pick([-2,-1,2,3]),x=pick([-3,-2,-1,1,2,3].filter(x=>x+U)),D=x+U,E=e+V;Object.assign(giv,{a:w,d:x});
      return {...out(wird(eq(sp(w,x,e)),horiz(U)+' und '+vert(V),'Gib die neue Funktionsgleichung ohne Klammern an.'),[w,D,E],M(pt(x,e,'S')),M(pt(D,E,'S_{neu}')),eq(sp(w,D,E)),
        M('f(x)='+coef(w)+'('+nf(1,-2*D,D*D)+')'+addN(E)),M('='+nf(w,-2*w*D,w*D*D)+addN(E)),eq(nf(w,-2*w*D,w*D*D+E))),tip:'Verschiebe zuerst den Scheitelpunkt. Löse erst am Ende die Klammer auf.'};
    }
    case 'B13':{
      // Basis: allgemeine Form an der x-Achse. Standard: beide Achsen getrennt. Experte: an einer anderen Geraden.
      if(!l){
        const w=pick([1,-1,2,-2]),v=sign()*int(1,6);Object.assign(giv,{a:w,d:-v/(2*w),e:-v*v/(4*w)});
        return out(eq(nf(w,v,0))+'. Spiegle den Graphen an der x-Achse. Gib die neue Funktionsgleichung an.',[-w,-v,0],'Jede Höhe wechselt das Vorzeichen:',M('-('+nf(w,v,0)+')='+nf(-w,-v,0)),eq(nf(-w,-v,0)));
      }
      if(l===1)return out(normal+'. Spiegle den Graphen einmal an der x-Achse und einmal an der y-Achse. Gib beide neuen Funktionsgleichungen an.',[[-a,d,-e],[a,-d,e]],vertex,
        'An der x-Achse: '+M(pt(d,-e,'S_{neu}'))+', die Öffnung dreht sich um.',eq(sp(-a,d,-e)),'An der y-Achse: '+M(pt(-d,e,'S_{neu}'))+', die Öffnung bleibt.',eq(sp(a,-d,e)));
      const alt=pos?e:d,weg=pick([-3,-2,-1,1,2,3].filter(w=>alt-w)),g=alt-weg,neu=g-weg,Z=pos?[-a,d,neu]:[a,neu,e];giv.g=g;
      return {...out(normal+'. Spiegle den Graphen an der Geraden '+M((pos?'y=':'x=')+N(g))+'. Gib die neue Funktionsgleichung an.',Z,vertex,
        M('S')+' liegt '+M(N(Math.abs(weg)))+' '+(Math.abs(weg)===1?'Einheit':'Einheiten')+' '+(pos?weg>0?'über':'unter':weg>0?'rechts von':'links von')+' der Geraden. Gehe auf der anderen Seite genauso weit.',
        M(pt(Z[1],Z[2],'S_{neu}')),pos?'Die Öffnung dreht sich um.':'Die Öffnung bleibt.',eq(sp(...Z))),tip:'Wie weit ist der Scheitelpunkt von der Geraden entfernt?'};
    }
    case 'C07':{
      // Basis: Intervall gleich weit um S. Standard: S liegt außerhalb. Experte: Ein Rand gehört nicht dazu.
      const wert=x=>M('f('+N(x)+')='+(d||e?coef(a)+(d?'('+N(x)+addN(-d)+')^2':par(x)+'^2')+addN(e)+'=':'')+N(f(x))),up=a>0,W=up?['Minimum','Maximum']:['Maximum','Minimum'],satz=(w,xs)=>'Das '+w+' ist '+M(N(f(xs[0])))+' bei '+xs.map(x=>M('x='+N(x))).join(' und ')+'.';
      const frage=I=>'Bestimme das Minimum und das Maximum der Funktion auf dem Intervall '+M(I)+'. Gib auch die Stellen an.\n'+normal,sortiert=(s,r)=>up?[s,r]:[r,s];
      if(!l)return out(frage(range(r,s)),sortiert(e,f(r)),vertex+' liegt im Intervall. Die Parabel ist nach '+(up?'oben':'unten')+' geöffnet.',satz(W[0],[d]),'Werte an den Rändern:',wert(r),wert(s),satz(W[1],[r,s]));
      if(l===1){
        const nah=int(1,2),fern=nah+int(1,2),[L,H]=pos?[d+nah,d+fern]:[d-fern,d-nah],[n0,w0]=pos?[L,H]:[H,L];Object.assign(giv,{L,H});
        return {...out(frage(range(L,H)),sortiert(f(n0),f(w0)),vertex+' liegt nicht im Intervall. Es kommt nur auf die Ränder an.',wert(L),wert(H),satz('Minimum',[up?n0:w0]),satz('Maximum',[up?w0:n0])),tip:'Gehört die Stelle des Scheitelpunkts zum Intervall?'};
      }
      // zu: Abstand des Rands, der dazugehört. offen: Abstand des Rands, der fehlt.
      const [zu,offen]=pick([[1,2],[2,3],[1,3],[2,2],[3,3],[2,1],[3,2]]),X=pos?d+zu:d-zu,O=pos?d-offen:d+offen,gibt=zu>=offen;
      Object.assign(giv,{L:Math.min(X,O),H:Math.max(X,O),offen:O});
      const D0=pos?N(O)+'<x\\le '+N(X):N(X)+'\\le x<'+N(O);
      return {...out('Untersuche die Funktion für '+M(D0)+' auf Minimum und Maximum. Gib auch die Stellen an.\n'+normal,sortiert(e,gibt?f(X):null),
        vertex+' liegt im Bereich. Die Parabel ist nach '+(up?'oben':'unten')+' geöffnet.',satz(W[0],[d]),'Werte an den Rändern:',wert(X),wert(O),M('x='+N(O))+' gehört nicht dazu.',
        gibt?satz(W[1],[X]):'Es gibt kein '+W[1]+'. Die Werte kommen der '+M(N(f(O)))+' beliebig nahe, erreichen sie aber nicht.'),tip:'Welcher Rand gehört dazu, welcher nicht?'};
    }
    case 'D01':{
      // Basis: ablesen. Standard: sortieren, bei b) fehlt ein Glied. Experte: erst Klammern auflösen.
      const nz=m=>sign()*int(1,m), schluss=(a,b,c)=>M('a='+N(a)+',\\ b='+N(b)+',\\ c='+N(c));
      const summe=teile=>teile.filter(([v])=>v).map(([v,x],i)=>(i&&v>0?'+':'')+(x?coef(v)+x:N(v))).join('');
      const frage=s=>'Bestimme $a$, $b$ und $c$ der allgemeinen Form $ax^2+bx+c$.\n'+eq(s);
      if(l===0){const C=c||n;return out(frage(nf(a,b,C)),[a,b,C],'Vor '+M('x^2')+' steht keine Zahl, das heißt '+M('a=1')+'.',schluss(a,b,C))}
      if(l===1){
        const A=nz(4),B=teil&&pos?0:nz(7),C=teil&&!pos?0:nz(9),q=[A,'x^2'],x=[B,'x'],z=[C,''];
        return {...out(frage(summe(teil?[z,x,q]:pick([[x,z,q],[z,q,x],[z,x,q],[x,q,z]]))),[A,B,C],'Sortiert:',eq(nf(A,B,C)),...teil?['Es gibt '+(pos?'kein Glied mit '+M('x')+', also '+M('b=0'):'keine Zahl ohne '+M('x')+', also '+M('c=0'))+'.']:[],schluss(A,B,C)),tip:'Ordne zuerst: $x^2$, dann $x$, dann die Zahl.'};
      }
      const tip='Löse zuerst die Klammer auf.';
      if(!teil)return {...out(frage(sp(a,d,e)),[a,b,c],M('f(x)='+coef(a)+'('+nf(1,-2*d,d*d)+')'+addN(e)),M('='+nf(a,b,a*d*d)+addN(e)),eq(nf(a,b,c)),schluss(a,b,c)),tip};
      const p=sign()*int(2,4),u=nz(5),A=pick([1,-1,2,-2,3].filter(v=>v+p)),B=nz(6),C=nz(9);
      return {...out(frage(coef(p)+'x(x'+addN(u)+')'+(A>0?'+':'')+coef(A)+'x^2'+(B>0?'+':'')+coef(B)+'x'+addN(C)),[p+A,p*u+B,C],
        M('f(x)='+nf(p,p*u,0)+(A>0?'+':'')+coef(A)+'x^2'+(B>0?'+':'')+coef(B)+'x'+addN(C)),'Gleichartige Glieder zusammenfassen:',eq(nf(p+A,p*u+B,C)),schluss(p+A,p*u+B,C)),tip};
    }
    case 'D03':{
      // Basis: a = 1, b gerade. Standard: a ausklammern. Experte: a negativ, Scheitelpunkt mit Komma.
      const A=l?pick(l===1?[2,3,-2]:[-1,-2]):1,x=l===2?sign()*pick([.5,1.5,2.5]):ganz(l?4:6),C=ganz(9),q=x*x;setze(A,x,C);
      return {...out('Ergänze quadratisch und gib den Scheitelpunkt an.\n'+eq(nf(A,-2*A*x,C)),[A,x,C-A*q],...(l?[M('='+coef(A)+'('+nf(1,-2*x,0)+')'+addN(C))]:[]),
        M('='+(l?coef(A)+'('+nf(1,-2*x,q)+'-'+N(q)+')':nf(1,-2*x,q)+'-'+N(q))+addN(C)),M('='+sp(A,x,0)+ausgleich(A,x)+addN(C)),eq(sp(A,x,C-A*q)),M(pt(x,C-A*q,'S'))),tip:l?'Klammere zuerst die Zahl vor $x^2$ aus.':'Halbiere die Zahl vor $x$ und quadriere sie.'};
    }
    case 'D04':{
      // Basis: a = 1, b gerade. Standard: a negativ oder Stelle mit Komma. Experte: Brüche und Probe.
      if(l<2){
        const A=l&&!teil?pick([-1,-2]):1,x=l&&teil?sign()*pick([.5,1.5,2.5]):ganz(l?4:6),C=ganz(9),B=-2*A*x;setze(A,x,C);
        return out('Berechne den Scheitelpunkt mit '+M('d=\\frac{-b}{2a}')+'.\n'+eq(nf(A,B,C)),[x,C-A*x*x],stelle(A,B),einsetzen(A,B,C,x),M(pt(x,C-A*x*x,'S')));
      }
      const A=pick([3,-3,6]),p=sign()*pick([1,2,4]),C=ganz(6),B=-2*A*p/3,z=9*C-A*p*p,X=bruch(p,3),Y=bruch(z,9),klammer=p<0?'\\left('+X+'\\right)':X,plus=s=>s[0]==='-'?s:'+'+s;setze(A,p/3,C);
      return {...out('Berechne den Scheitelpunkt mit '+M('d=\\frac{-b}{2a}')+'. Rechne mit Brüchen. Prüfe dein Ergebnis, indem du in der Scheitelpunktform die Klammer auflöst.\n'+eq(nf(A,B,C)),[p/3,z/9],
        M('d=\\frac{'+N(-B)+'}{2\\cdot '+par(A)+'}='+X),M('f\\left('+X+'\\right)='+N(A)+'\\cdot\\left('+X+'\\right)^2'+(B<0?'-':'+')+N(Math.abs(B))+'\\cdot '+klammer+addN(C)),M('='+bruch(A*p*p,9)+plus(bruch(B*p,3))+addN(C)+'='+Y),M('S\\left('+X+'\\middle|'+Y+'\\right)'),
        'Probe:',M(N(A)+'\\left(x'+plus(bruch(-p,3))+'\\right)^2'+plus(Y)),M('='+nf(A,B,0)+plus(bruch(A*p*p,9))+plus(Y)),M('='+nf(A,B,C))),tip:'Kürze zuerst den Bruch für $d$.'};
    }
    case 'D05':{
      // Basis: nur c ändert sich. Standard: nur b. Experte: b beliebig.
      const A=l===2?pick([1,-1,2,.5]):l?pick([1,-1]):1,x=ganz(4),C=ganz(8),B=-2*A*x;setze(A,x,C);
      if(l===2){
        const D={1:'-\\frac{b}{2}','-1':'\\frac{b}{2}',2:'-\\frac{b}{4}',.5:'-b'}[A];
        return {...out('In '+eq(coef(A)+'x^2+bx'+addN(C))+' steht '+M('b')+' für eine beliebige Zahl. An welcher Stelle liegt der Scheitelpunkt? Gib sie mit '+M('b')+' an. Welchen Punkt haben alle diese Graphen gemeinsam? Begründe.',[A,C],
          'Stelle des Scheitelpunkts:',M('d=\\frac{-b}{2\\cdot '+par(A)+'}='+D),'Für '+M('x=0')+' ist '+M('bx')+' immer null:',M('f(0)='+(A===1?'':A===-1?'-':N(A)+'\\cdot ')+'0^2+b\\cdot 0'+addN(C)+'='+N(C)),'Alle Graphen gehen durch '+M(pt(0,C,'P'))+'.'),tip:'Für welches $x$ spielt $b$ keine Rolle?'};
      }
      if(!l){
        let C2=C+ganz(5);const w=C2-C;
        return out('Vergleiche die Symmetrieachsen und die Schnittpunkte mit der y-Achse.\n'+eq(nf(A,B,C))+'\n'+eq(nf(A,B,C2),'g'),[x,C,x,C2],'Beide Funktionen haben dasselbe '+M('a')+' und '+M('b')+':',stelle(A,B),'Beide Symmetrieachsen liegen bei '+M('x='+N(x))+'.',M('f(0)='+N(C))+' und '+M('g(0)='+N(C2)),'Der Graph von '+M('g')+' liegt um '+M(N(Math.abs(w)))+' '+(w>0?'höher':'tiefer')+'.');
      }
      let y=ganz(4);while(y===x)y=ganz(4);
      return out('Vergleiche die Scheitelpunkte und die Schnittpunkte mit der y-Achse.\n'+eq(nf(A,B,C))+'\n'+eq(nf(A,-2*A*y,C),'g'),[x,C-A*x*x,y,C-A*y*y,C],
        ...[['f',x],['g',y]].flatMap(([name,u])=>['Scheitelpunkt von '+M(name)+':',stelle(A,-2*A*u),einsetzen(A,-2*A*u,C,u,name),M(pt(u,C-A*u*u,'S_'+name))]),M('f(0)=g(0)='+N(C)),'Mit '+M('b')+' ändert sich der Scheitelpunkt. Beide Graphen schneiden die y-Achse im selben Punkt.');
    }
    case 'D06':{
      // Basis: zwei Terme. Standard: drei ähnliche. Experte: p und q so, dass beide Terme gleich sind.
      const A=l?pick([1,-1,2]):1,x=ganz(l?4:6),E=ganz(9),C=A*x*x+E,B=-2*A*x;setze(A,x,C);
      const auf=M('='+(A===1?nf(1,B,x*x):coef(A)+'('+nf(1,-2*x,x*x)+')')+addN(E)),mal=A===1?[]:[M('='+nf(A,B,A*x*x)+addN(E))];
      if(l===2)return {...out('Welche Zahlen musst du für '+M('p')+' und '+M('q')+' einsetzen, damit beide Terme für jedes '+M('x')+' gleich sind?\n'+M(coef(A)+'(x-p)^2+q')+' und '+M(nf(A,B,C)),[x,E],
        'Klammer auflösen:',M(coef(A)+'(x-p)^2+q'),...(A===1?[]:[M('='+coef(A)+'(x^2-2px+p^2)+q')]),M('='+coef(A)+'x^2'+(A>0?'-':'+')+2*Math.abs(A)+'px'+(A>0?'+':'')+coef(A)+'p^2+q'),'Die Zahlen vor '+M('x')+' müssen gleich sein:',M(N(-2*A)+'p='+N(B)+'\\quad | :'+par(-2*A)),M('p='+N(x)),
        'Die Zahlen ohne '+M('x')+' müssen gleich sein:',M(coef(A)+'p^2+q='+N(C)),M(N(A*x*x)+'+q='+N(C)+'\\quad | '+(A>0?'-':'+')+N(Math.abs(A*x*x))),M('q='+N(E))),tip:'Löse die Klammer mit $p$ auf und vergleiche.'};
      const T=R.shuffle(l?[[B,C],[-B,C],[B,A*x*x-E]]:[[B,C],[-B,C]]),nr=T.findIndex(([u,v])=>u===B&&v===C);giv.pos=nr;
      return out('Welcher Term ist gleichwertig zu '+M(sp(A,x,E))+'? Rechne nach.\n'+T.map(([u,v])=>M(nf(A,u,v))).join('\n'),[A,B,C],M(sp(A,x,E)),auf,...mal,M('='+nf(A,B,C)),'Der '+['erste','zweite','dritte'][nr]+' Term ist gleichwertig.');
    }
    case 'D07':{
      // Basis: Mittelglied fehlt. Standard: falsch ausgeglichen. Experte: Die erste falsche von fünf Zeilen finden.
      if(!l){
        const x=ganz(9),E=teil?ganz(9):0,q=x*x;setze(1,x,q+E);
        return out('Finde den Fehler und rechne richtig.\n'+eq(sp(1,x,E))+'\n'+M('='+nf(1,0,q)+addN(E)),[1,-2*x,q+E],'Das mittlere Glied fehlt. Zur binomischen Formel gehört auch '+M('2\\cdot x\\cdot '+Math.abs(x)+'='+2*Math.abs(x)+'x')+'.',...(E?[M('='+nf(1,-2*x,q)+addN(E))]:[]),eq(nf(1,-2*x,q+E)));
      }
      if(l===1){
        const A=pick([2,3,-2]),x=ganz(4),q=x*x,C=ganz(12);setze(A,x,C);const kl=coef(A)+'('+nf(1,-2*x,q)+')';
        return out('Finde den Fehler und rechne richtig.\n'+eq(nf(A,-2*A*x,C))+'\n'+M('='+kl+'-'+q+addN(C))+'\n'+M('='+sp(A,x,C-q)),[A,x,C-A*q],'In der Klammer wurde '+M(q)+' ergänzt. Die Klammer wird aber mit '+M(A)+' multipliziert. Es kommen '+M(A+'\\cdot '+q+'='+A*q)+' dazu.','Das musst du ausgleichen:',M('='+kl+addN(-A*q)+addN(C)),eq(sp(A,x,C-A*q)));
      }
      const v=pick([2,3,4]),A=v===2?pick([2,-2]):pick([2,3,-2]),x=ganz(v===2?2:3),C=ganz(9),u=v===2?A*x:v===3?2*x:x,w=v===4?x*x:A*u*u;setze(A,x,C);
      const z2=t=>M('='+coef(A)+'('+nf(1,-2*t,0)+')'+addN(C)),z3=t=>M('='+coef(A)+'('+sp(1,t,-t*t)+')'+addN(C)),z4=(t,m)=>M('='+sp(A,t,0)+addN(-m)+addN(C));
      const falsch=[eq(nf(A,-2*A*x,C)),z2(v===2?u:x),z3(u),z4(u,w),M('='+sp(A,u,C-w))],richtig=[z2(x),z3(x),z4(x,A*x*x)].slice(v-2),m=Math.abs(2*x);
      return {...out('Eine Zeile ist falsch umgeformt. Danach wurde richtig weitergerechnet. Welche Zeile ist zuerst falsch? Rechne ab dort richtig.\n'+falsch.map((s,i)=>'('+(i+1)+') '+s).join('\n'),[v,x,C-A*x*x],'Zeile ('+v+') ist zuerst falsch.',
        v===2?'Beim Ausklammern von '+M(A)+' wird auch die Zahl vor '+M('x')+' geteilt: '+M(N(-2*A*x)+':'+par(A)+'='+N(-2*x))+'.':v===3?'Die Zahl vor '+M('x')+' muss halbiert werden: '+M(m+':2='+m/2)+'.':'Die '+M(-x*x)+' steht in der Klammer. Sie wird auch mit '+M(A)+' multipliziert: '+M(A+'\\cdot ('+(-x*x)+')='+(-A*x*x))+'.',
        'Richtig:',...richtig,eq(sp(A,x,C-A*x*x))),tip:'Vergleiche immer nur zwei Zeilen, die direkt untereinander stehen.'};
    }
    case 'D08':{
      // Basis: zwei Formen, zwei Merkmale. Standard: drei Formen, eine Frage. Experte: drei Formen, drei Fragen.
      const A=l?pick(l===1?[1,-1,2]:[-1,2,-2]):1,x=ganz(4),w=pick([1,2,3,4].filter(t=>t!==Math.abs(x))),u=x-w,v=x+w,E=-A*w*w,z=A*u*v,j=int(0,2);setze(A,x,z);Object.assign(giv,{j});
      const F=[prod(u,v,A),sp(A,x,E),nf(A,-2*A*x,z)].map(s=>eq(s)),S=M(pt(x,E,'S')),mitS=['Scheitelpunktform:',S],mitY=['Allgemeine Form, denn für '+M('x=0')+' bleibt nur die letzte Zahl:',M('f(0)='+N(z))];
      if(!l)return out('Beide Terme gehören zur Funktion '+M('f')+'. Welche Form nimmst du für den Scheitelpunkt, welche für den Schnittpunkt mit der y-Achse? Lies beide Punkte ab.\n'+order(F[1],F[2]).join('\n'),[x,E,z],...mitS,...mitY,M(pt(0,z,'S_y')));
      const T=R.shuffle(F).join('\n');
      if(l===1)return out('Alle drei Terme gehören zur Funktion '+M('f')+'. Welche Form eignet sich am besten zum Ablesen '+['der Nullstellen','des Scheitelpunkts','des Schnittpunkts mit der y-Achse'][j]+'? Begründe und lies ab.\n'+T,[[u,v],[x,E],[0,z]][j],
        ...[['Produktform, denn jede Klammer kann null werden:',roots(u,v)],['Scheitelpunktform, denn für '+M('x='+N(x))+' wird die Klammer null:',S],[...mitY,M(pt(0,z,'S_y'))]][j]);
      const wert=A>0?'kleinste':'größte';
      return out('Alle drei Terme gehören zur Funktion '+M('f')+'. Bestimme die Nullstellen, den '+wert+'n Funktionswert und '+M('f(0)')+'. Wähle jedes Mal die Form, bei der du am wenigsten rechnen musst, und begründe.\n'+T,[u,v,E,z],
        'Produktform, denn jede Klammer kann null werden:',roots(u,v),'Scheitelpunktform, denn das Quadrat ist mindestens null:','Der '+wert+' Funktionswert ist '+M(N(E))+' bei '+M('x='+N(x))+'.',...mitY);
    }
    case 'E03':{
      // Basis: x² = Quadratzahl. Standard: auch Zahl vor x². Experte: keine, eine oder zwei Lösungen mit Wurzel.
      if(l<2){const A=l?pick([2,3,5,-1,-2]):1,w=int(1,l?7:12);setze(A,0,-A*w*w);return out('Bestimme die Nullstellen.\n'+eq(nf(A,0,-A*w*w)),[w,-w],...freistellen(A,0,-A*w*w))}
      const Z=R.shuffle([-int(1,9),0,pick([2,3,5,6,7,10])]),K=Z.map(z=>z?pick([1,1,2,-1]):pick([2,3,-1,-2])),F=['f','g','h'];giv.tr=tr;
      return {...out('Bestimme die Nullstellen der drei Funktionen, wenn es welche gibt.'+genau+'\n'+Z.map((z,i)=>eq(nf(K[i],0,-K[i]*z),F[i])).join('\n'),Z.map(z=>nst(z,0)),...Z.flatMap((z,i)=>fuer(F[i],freistellen(K[i],0,z?-K[i]*z:0)))),tip:'Stelle nach $x^2$ um. Was darf ein Quadrat sein und was nicht?'};
    }
    case 'E04':{
      // Basis: a = 1. Standard: a negativ. Experte: Die Wurzel geht nicht auf.
      const A=pick([[1],[-1,-2,-3],[1,-1,2,.5]][l]),x=ganz(5),z=l===2?pick([2,3,5,6,7,10]):int(1,l?4:5)**2;setze(A,x,A*x*x-A*z);giv.tr=tr;
      return out('Bestimme die Nullstellen.'+(l===2?genau:'')+'\n'+eq(sp(A,x,-A*z)),nst(z,x),...freistellen(A,x,-A*z));
    }
    case 'E05':{
      // Basis: x² + bx. Standard: Faktor vor x², zweite Lösung mit Komma. Experte: Glieder auf beiden Seiten.
      if(!l){const w=ganz(9);setze(1,w/2,0);return out('Bestimme die Nullstellen.\n'+eq(nf(1,-w,0)),[0,w],'Klammere '+M('x')+' aus:',M('0=x(x'+addN(-w)+')'),satz,M('x_1=0')+' oder '+M('0=x'+addN(-w)),M('x_2='+N(w)))}
      if(l===1){
        const g=pick([1,2,3,-1,-2]),m=pick([2,2,4]),t=sign()*pick([1,3,5,7]),w=-t/m,G=coef(g)+'x';setze(g*m,w/2,0);
        return out('Bestimme die Nullstellen.\n'+eq(nf(g*m,g*t,0)),[0,w],'Klammere '+M(G)+' aus:',M('0='+G+'('+m+'x'+addN(t)+')'),satz,M('x_1=0')+' oder '+M('0='+m+'x'+addN(t)+strich(weg(t))),M(N(-t)+'='+m+'x'+strich(':'+m)),M('x_2='+N(w)));
      }
      const A=pick([1,1,2]),w=ganz(7),C=ganz(9);let E;do E=ganz(6);while(E===A*w);const B=E-A*w;setze(A,w/2,0);
      return {...out('Löse die Gleichung.\n'+M(nf(A,B,C)+'='+lin(E,C)),[0,w],M(nf(A,B,C)+'='+lin(E,C)+strich(weg(C))),M(nf(A,B,0)+'='+coef(E)+'x'+strich((E>0?'-':'+')+coef(Math.abs(E))+'x')),M(nf(A,-A*w,0)+'=0'),'Klammere '+M(coef(A)+'x')+' aus:',M(coef(A)+'x(x'+addN(-w)+')=0'),satz,M('x_1=0,\\quad x_2='+N(w))),tip:'Bringe zuerst alles auf eine Seite.'};
    }
    case 'E06':{
      // Basis: (x − r)(x − s). Standard: ein Faktor wie 2x + 5. Experte: Das Produkt ist nicht null.
      if(l<2){
        const A=l?pick([1,2,3,-1,-2]):1,u=ganz(l?6:9),t=l?sign()*pick([1,3,5,7]):0;let w=l?-t/2:ganz(9);while(w===u)w=ganz(9);setze(l?2*A:1,(u+w)/2,(l?2*A:1)*u*w);
        const F1='x'+addN(-u),F2=l?'2x'+addN(t):'x'+addN(-w);
        return out('Bestimme die Nullstellen.\n'+eq(coef(A)+'('+F1+')('+F2+')'),[u,w],satz,M('0='+F1)+' oder '+M('0='+F2),M('x_1='+N(u)),...(l?[M('0='+F2+strich(weg(t))),M(N(-t)+'=2x'+strich(':2'))]:[]),M('x_2='+N(w)));
      }
      let m,i,j;do{m=ganz(4);i=int(1,5);j=int(1,4)}while(i===j||j===Math.abs(m)||i===Math.abs(m));
      const u=m-j,w=m+j,K=i*i-j*j,sol=[];setze(1,m,m*m-i*i);const xs=pq(1,-2*m,m*m-i*i,sol);
      return {...out('Löse die Gleichung.\n'+M('(x'+addN(-u)+')(x'+addN(-w)+')='+K),xs,'Rechts steht nicht null. Deshalb darfst du die Klammern nicht einzeln gleich null setzen. Löse sie auf:',M(nf(1,-2*m,u*w)+'='+K+strich(weg(K))),...sol),tip:'Der Satz vom Nullprodukt gilt nur, wenn auf der anderen Seite null steht.'};
    }
    case 'E09':{
      // Basis: a = 1, glatte Wurzel. Standard: Wurzel vereinfachen. Experte: durch einen Bruch teilen, ungerade Zahl vor x.
      const A=l===2?pick([.5,-.5,.25]):1,x=l===2?sign()*pick([.5,1.5,2.5]):ganz(l?5:6);let z;do z=l===2?pick([.5,1.5,2.5,3.5])**2:l?pick([8,12,18,20]):int(1,5)**2;while(z===x*x);
      const q=x*x-z;setze(A,x,A*x*x-A*z);giv.tr=tr;
      return {...out('Bestimme die Nullstellen durch quadratische Ergänzung.'+(l===1?' Vereinfache die Wurzel.'+(tr?' Runde danach auf zwei Nachkommastellen.':''):'')+'\n'+eq(nf(A,-2*A*x,A*q)),nst(z,x),...(A===1?[]:[M('0='+nf(A,-2*A*x,A*q)+strich(':'+par(A)))]),M('0='+nf(1,-2*x,q)+strich(weg(q))),
        M(N(-q)+'='+nf(1,-2*x,0)+strich('+'+N(x*x))),M(N(-q)+'+'+N(x*x)+'='+nf(1,-2*x,x*x)),...wurzeln(z,x)),tip:l===2?'Teile zuerst durch die Zahl vor $x^2$.':'Bringe zuerst die Zahl ohne $x$ auf die andere Seite.'};
    }
    case 'E10':{
      // Basis: Zahl unter der Wurzel gegeben. Standard: selbst bilden. Experte: ganz nah an null.
      const wort=n=>['Es gibt keine Nullstelle.','Es gibt genau eine Nullstelle.','Es gibt zwei Nullstellen.'][n];
      if(!l){
        const F=['f','g','h'],Z=R.shuffle([int(1,20),0,-int(1,20)]);
        return {...out('Du rechnest mit der pq-Formel. Unter der Wurzel steht bei '+M('f')+' die Zahl '+M(Z[0])+', bei '+M('g')+' die Zahl '+M(Z[1])+' und bei '+M('h')+' die Zahl '+M(Z[2])+'. Wie viele Nullstellen hat jede Funktion? Was bedeutet das für den Graphen?',Z.map(z=>1+Math.sign(z)),
          ...Z.map((z,i)=>M(F[i])+': '+(z?M(z+(z>0?'>0':'<0')):'Unter der Wurzel steht null')+'. '+wort(1+Math.sign(z))+' Der Graph '+(z>0?'schneidet die x-Achse zweimal.':z?'trifft die x-Achse nicht.':'berührt die x-Achse.'))),tip:'Ist die Zahl unter der Wurzel positiv, null oder negativ?'};
      }
      const rund=v=>+v.toFixed(4),x=l===1?ganz(5):sign()*pick([.3,.4,.6,.7,.8,.9,1.1,1.2,1.3,1.4]),D=l===1?pick([-k,0,k].filter(z=>z!==x*x)):pick([-.01,0,.01]),A=l===1?pick([1,-1,2]):pick([1,1,2]),q=rund(x*x-D);
      Object.assign(giv,{a:A,d:x,e:-A*D,D});
      return {...out('Wie viele Nullstellen gibt es? Rechne nur die Zahl unter der Wurzel der pq-Formel aus.'+(l===2?' Runde dabei nicht.':'')+'\n'+eq(nf(A,rund(-2*A*x),rund(A*q))),1+Math.sign(D),M('0='+nf(A,rund(-2*A*x),rund(A*q))+(A===1?'':strich(':'+par(A)))),...(A===1?[]:[M('0='+nf(1,rund(-2*x),q))]),
        M('p='+N(rund(-2*x))+',\\quad q='+N(q)),M('\\left(\\frac p2\\right)^2-q='+par(-x)+'^2-'+par(q)+'='+N(D)),...(l===2&&D?['Die Zahl ist zwar fast null, aber '+(D>0?'positiv.':'negativ.')]:[]),wort(1+Math.sign(D))),tip:'Nur das Vorzeichen der Zahl unter der Wurzel zählt.'};
    }
    case 'E12':{
      // Basis: zwei Verfahren. Standard: drei zuordnen. Experte: zwei Wege rechnen und vergleichen.
      const F=['f','g','h'];
      if(!l){
        const w=int(2,9),A=ganz(9),T=R.shuffle([['W',nf(1,0,-w*w)],['A',nf(1,-A,0)]]);
        return out('Ausklammern oder Wurzelziehen? Entscheide für jede Funktion, begründe kurz und bestimme die Nullstellen.\n'+T.map(([,t],i)=>eq(t,F[i])).join('\n'),T.map(([v])=>v==='W'?[w,-w]:[0,A]),
          ...T.flatMap(([v],i)=>v==='W'?['Für '+M(F[i])+': Wurzelziehen, denn '+M('x')+' kommt nur im Quadrat vor.',...freistellen(1,0,-w*w)]:['Für '+M(F[i])+': Ausklammern, denn in jedem Glied steht '+M('x')+'.',M('0=x(x'+addN(-A)+')'),M('x_1=0,\\quad x_2='+N(A))]));
      }
      if(l===1){
        const A=pick([1,2,-1,3]),B=ganz(9),C=pick([1,2,3]),w=int(1,5),T=R.shuffle([['A',nf(A,B,0)],['W',nf(C,0,-C*w*w)],['P',nf(1,2*ganz(5),-int(1,9))]]);
        return out('Ausklammern, Wurzelziehen oder pq-Formel? Ordne jeder Funktion das kürzeste Verfahren für die Nullstellen zu. Nenne jeweils das Merkmal, an dem du es erkennst. Du musst nicht rechnen.\n'+T.map(([,t],i)=>eq(t,F[i])).join('\n'),T.map(([v])=>v),
          ...T.map(([v],i)=>M(F[i])+': '+{A:'Ausklammern. In jedem Glied steht '+M('x')+', eine Zahl allein fehlt.',W:'Wurzelziehen. '+M('x')+' kommt nur im Quadrat vor.',P:'pq-Formel. Es gibt '+M('x^2')+', '+M('x')+' und eine Zahl allein.'}[v]));
      }
      const sol=[];
      if(!teil){
        const x=ganz(5);let w=int(1,5);while(w===Math.abs(x))w=int(1,5);setze(1,x,x*x-w*w);const xs=pq(1,-2*x,x*x-w*w,sol);
        return out('Bestimme die Nullstellen auf zwei Wegen: durch Wurzelziehen und mit der pq-Formel. Vergleiche die beiden Wege.\n'+eq(sp(1,x,-w*w)),xs,'Weg 1, Wurzelziehen:',...freistellen(1,x,-w*w),'Weg 2, pq-Formel. Löse zuerst die Klammer auf:',M('0='+nf(1,-2*x,x*x)+addN(-w*w)),...sol,'Beide Wege ergeben dieselben Nullstellen. Wurzelziehen ist kürzer, denn du musst keine Klammer auflösen.');
      }
      const w=2*ganz(5);setze(1,w/2,0);const xs=pq(1,-w,0,sol);
      return out('Bestimme die Nullstellen auf zwei Wegen: durch Ausklammern und mit der pq-Formel. Vergleiche die beiden Wege.\n'+eq(nf(1,-w,0)),xs,'Weg 1, Ausklammern:',M('0=x(x'+addN(-w)+')'),M('x_1='+N(xs[0])+',\\quad x_2='+N(xs[1])),'Weg 2, pq-Formel:',...sol,'Beide Wege ergeben dieselben Nullstellen. Ausklammern ist kürzer, und du kannst dich weniger leicht verrechnen.');
    }
    case 'E14':{
      if(l===2&&teil){
        const x=sign()*pick([1.2,1.3,1.4,1.6,1.7,2.1,2.3,2.4]),A=pick([1,1,2,-1]),T=[-.1,0,.1].map(t=>+(x+t).toFixed(1)),wert=t=>+(A*(t-x)**2).toFixed(4);Object.assign(giv,{a:A,d:x,e:0});
        return {...out('Berechne '+M('f('+N(T[0])+')')+', '+M('f('+N(T[1])+')')+' und '+M('f('+N(T[2])+')')+'. Warum findest du diese Nullstelle nicht über einen Wechsel des Vorzeichens?\n'+eq(sp(A,x,0)),T.map(wert),...T.map(t=>M('f('+N(t)+')='+N(wert(t)))),
          'Die Nullstelle ist '+M('x='+N(x))+'. Links und rechts davon sind die Werte '+(A>0?'positiv':'negativ')+', das Vorzeichen wechselt nicht.','Der Graph berührt die x-Achse nur.'),tip:'Welches Vorzeichen haben die Werte links und rechts der Nullstelle?'};
      }
      const z=n*n+1+(k-1)%(2*n), scale=10**l, lo=Math.floor(Math.sqrt(z)*scale)/scale,hi=+(lo+1/scale).toFixed(2);
      return out('Grenze die positive Nullstelle bis auf '+M(N(1/scale))+' ein.\n'+eq(nf(1,0,-z)),[lo,hi],...Array.from({length:l+1},(_,i)=>{const x=Math.floor(Math.sqrt(z)*10**i)/10**i;return M(N(x)+'^2<'+z+'<'+N(x+10**-i)+'^2')}),M(N(lo)+'<x<'+N(hi)));
    }
    case 'E15':{
      // Basis: alles gegeben. Standard: Nullstellen selbst berechnen. Experte: doppelte Nullstelle oder keine Zerlegung.
      if(!l){
        const u=ganz(6);let v=ganz(6);while(v===u)v=ganz(6);setze(1,(u+v)/2,u*v);
        return out('Eine Parabel hat die Nullstellen '+M('x_1='+N(u))+' und '+M('x_2='+N(v))+'. Es gilt '+M('a=1')+'. Gib die Produktform an.',[1,u,v],M('f(x)=a'+prod(u,v)),eq(prod(u,v)));
      }
      if(l===1){
        const A=pick([2,3,-1,-2]),x=ganz(3);let w=int(1,4);while(w===Math.abs(x))w=int(1,4);const sol=[],c=A*(x*x-w*w);setze(A,x,c);const [u,v]=pq(A,-2*A*x,c,sol);
        return out('Berechne die Nullstellen und schreibe die Funktion in der Produktform.\n'+eq(nf(A,-2*A*x,c)),[A,u,v],...sol,'Die Zahl vor '+M('x^2')+' bleibt als Faktor stehen:',eq(prod(u,v,A)));
      }
      const F=['f','g'],Z=R.shuffle(pick([[0,-1],[0,1],[-1,1]])).map(t=>{const x=ganz(5);let z=t<0?-int(1,9):t?int(1,4)**2:0;while(z===x*x)z=int(1,4)**2;return [x,z]});
      return {...out('Schreibe jede Funktion in der Produktform, wenn es geht. Begründe, wenn es nicht geht.\n'+Z.map(([x,z],i)=>eq(nf(1,-2*x,x*x-z),F[i])).join('\n'),Z.map(([x,z])=>nst(z,x)),
        ...Z.flatMap(([x,z],i)=>{const s=Math.sqrt(z),kl='(x'+addN(-x)+')';return ['Für '+M(F[i])+' unter der Wurzel der pq-Formel:',M('\\left(\\frac p2\\right)^2-q='+par(-x)+'^2-'+par(x*x-z)+'='+N(z)),
          ...(z<0?['Es gibt keine Nullstelle, also auch keine Produktform.']:z?[M('x_1='+N(x)+'+'+s+'='+N(x+s)),M('x_2='+N(x)+'-'+s+'='+N(x-s)),eq(prod(x+s,x-s),F[i])]:['Es gibt nur eine Nullstelle: '+M('x='+N(x))+'. Beide Klammern sind gleich.',eq(kl+kl+'='+kl+'^2',F[i])])]})),tip:'Wie viele Nullstellen gibt es jeweils?'};
    }
    case 'F10':{
      // Basis ganze Nullstellen und a = 1, Standard a negativ und Nullstellen mit verschiedenen Vorzeichen, Experte doppelt oder mit Wurzel
      let A,u,v,m=0;
      if(l===0){A=1;[u,v]=[r,s]}else if(l===1){A=pick([-1,-2,-3]);u=-int(1,5);v=int(1,5)}
      else if(teil%2===0){A=pick([2,-2,3,.5,-1]);u=v=sign()*int(1,5)}else{A=pick([2,-1,3,-2]);m=pick([2,3,5,6,7]);u=-Math.sqrt(m);v=Math.sqrt(m)}
      giv.m=m;const rt=x=>m?(x<0?'-':'')+'\\sqrt{'+m+'}':N(x),kl=x=>x===0?'x':'(x'+(x<0?'+':'-')+(m?'\\sqrt{'+m+'}':N(Math.abs(x)))+')',S=Math.round(u+v),Pr=Math.round(u*v);
      const q='Eine Parabel hat '+(u===v?'die doppelte Nullstelle '+M('x='+N(u)):'die Nullstellen '+M('x_1='+rt(u))+' und '+M('x_2='+rt(v)))+'. Die Zahl vor '+M('x^2')+' ist '+M('a='+N(A))+'. Gib die allgemeine Form an.';
      return {...out(q,[A,u,v],M('f(x)=a(x-x_1)(x-x_2)'),eq(coef(A)+(u===v?kl(u)+'^2':v===0?kl(v)+kl(u):kl(u)+kl(v))),'Löse die Klammern auf:',...A===1?[]:[eq(coef(A)+'('+nf(1,-S,Pr)+')')],eq(nf(A,-A*S,A*Pr))),
        tip:u===v?'Bei einer doppelten Nullstelle sind beide Klammern gleich.':'Jede Nullstelle liefert eine Klammer. Das Vorzeichen dreht sich um.'};
    }
    case 'F11':{
      // Basis Punkt auf der y-Achse, Standard beliebiger Punkt, Experte prüfen, ob die Angaben reichen
      const u=r||-1,v=s||1,fall=l===2?teil%2:1,x0=l===0?0:!fall?pick([u,v]):pos?v+l:u-l,x=l&&!x0?(v+1||u-1):x0,y=a*(x-u)*(x-v),p=(x-u)*(x-v),kl=w=>'(x'+addN(-w)+')';
      const q='Eine Parabel hat die Nullstellen '+M('x_1='+N(u))+' und '+M('x_2='+N(v))+' und geht durch '+M(pt(x,y,'P'))+'. '+(l===2?'Ist sie dadurch eindeutig bestimmt? Wenn ja, gib die allgemeine Form an.':'Gib die allgemeine Form an.');
      const start=[M('f(x)=a'+kl(u)+kl(v)),'Setze '+M('P')+' ein:',M(N(y)+'=a\\cdot '+par(x-u)+'\\cdot '+par(x-v))];
      if(!fall)return {...out(q,false,...start,M('0=0'),'Das gilt für jedes '+M('a')+', denn '+M('P')+' ist selbst eine Nullstelle.','Nein. Jede Funktion '+M('f(x)=a'+kl(u)+kl(v))+' mit '+M('a\\neq 0')+' passt.'),tip:'Liegt $P$ auf der $x$-Achse?'};
      return {...out(q,[a,u,v],...start,M(N(y)+'='+coef(p)+'a')+(p===1?'':' '+M(strich(':'+par(p)))),M('a='+N(a)),eq(prod(u,v,a)),eq(nf(a,-a*(u+v),a*u*v)),...l===2?['Ja, die Parabel ist eindeutig bestimmt.']:[]),tip:'Setze $P$ in $a(x-x_1)(x-x_2)$ ein.'};
    }
    case 'F12':{
      // Basis doppelte Nullstelle, Standard „berührt die x-Achse“, Experte berührt eine waagerechte Gerade
      const A=l?pick([.5,-.5,2,-2,3,-3]):a,w=l?pick([1,2,-1,-2]):1,K=l===2?sign()*int(1,6):0,x=d+w,y=A*w*w+K,kl='(x'+addN(-d)+')^2';
      const q=['Eine Parabel hat die doppelte Nullstelle '+M('x='+N(d)),'Eine Parabel berührt die '+M('x')+'-Achse bei '+M('x='+N(d)),'Eine Parabel berührt die Gerade '+M('y='+N(K))+' bei '+M('x='+N(d))][l]+' und geht durch '+M(pt(x,y,'P'))+'. Gib die Gleichung in Scheitelpunktform und in allgemeiner Form an.';
      const sol=[[ 'An der doppelten Nullstelle liegt der Scheitelpunkt:','Wo die Parabel die '+M('x')+'-Achse berührt, liegt der Scheitelpunkt:','Die Parabel berührt die waagerechte Gerade in ihrem Scheitelpunkt:'][l]+' '+M(pt(d,K,'S')),
        M('f(x)=a'+kl+addN(K)),'Setze '+M('P')+' ein:',M(N(y)+'=a\\cdot '+par(w)+'^2'+addN(K))+(K?' '+M(strich(weg(K))):''),...w*w===1?[]:[M(N(y-K)+'='+N(w*w)+'a')+' '+M(strich(':'+N(w*w)))],M('a='+N(A)),eq(sp(A,d,K)),eq(nf(A,-2*A*d,A*d*d+K))];
      return {...out(q,[A,d,K],...sol),tip:'Wo liegt der Scheitelpunkt?'};
    }
    case 'F03':{
      // Basis x² + e, Standard mit Klammer und Zahl davor, Experte Punkt mit Komma
      if(l===2){
        const A=pick([2,3,4,-2,-4]),x=pick([.5,-.5,1.5,-1.5]),Q=A*x*x,y=Q+e;
        return {...out('Der Graph geht durch den Punkt '+M(pt(x,y,'P'))+'. Bestimme '+M('e')+'.\n'+eq(coef(A)+'x^2+e'),e,M(N(y)+'='+N(A)+'\\cdot '+par(x)+'^2+e'),M(N(y)+'='+N(Q)+'+e')+' '+M(strich(weg(Q))),M('e='+N(e)),eq(coef(A)+'x^2'+addN(e))),tip:'Rechne zuerst das Quadrat der Kommazahl aus.'};
      }
      const A=l?a:1,Dd=l?d:0,x=l?d+k:sign()*int(1,4),Q=A*(x-Dd)**2,y=Q+e,teil1=(A===1?'':A===-1?'-':N(A)+'\\cdot ');
      return {...out('Der Graph geht durch den Punkt '+M(pt(x,y,'P'))+'. Bestimme '+M('e')+'.\n'+eq(sp(A,Dd,0)+'+e'),e,M(N(y)+'='+teil1+(Dd?'('+N(x)+addN(-Dd)+')^2':par(x)+'^2')+'+e'),
        ...Dd?[M(N(y)+'='+teil1+par(x-Dd)+'^2+e')]:[],M(N(y)+'='+N(Q)+'+e')+' '+M(strich(weg(Q))),M('e='+N(e)),eq(sp(A,Dd,e))),tip:'Setze die Koordinaten von $P$ ein.'};
    }
    case 'F04':{
      // Basis eine Lösung über die Lage, Standard beide Werte, Experte Anzahl abhängig von der Höhe
      if(l===2){
        const A=pick([1,2,-1]),E=e,x0=sign()*int(1,4),kl='('+N(x0)+'-d)^2',kein=A>0?'<':'>',zwei=A>0?'>':'<';
        return {...out('Für welche Werte von '+M('d')+' geht der Graph durch den Punkt '+M('P('+N(x0)+'|h)')+'? Wie viele Werte gibt es? Unterscheide nach '+M('h')+'.\n'+eq(coef(A)+'(x-d)^2'+addN(E)),[E,x0,A>0],
          'Setze '+M('P')+' ein:',M('h='+coef(A)+kl+addN(E))+' '+M(strich(weg(E))),M('h'+addN(-E)+'='+coef(A)+kl),'Ein Quadrat ist nie negativ. Die rechte Seite ist also nie '+(A>0?'negativ.':'positiv.'),
          M('h'+kein+N(E))+': kein Wert.',M('h='+N(E))+': ein Wert, nämlich '+M('d='+N(x0))+'.',M('h'+zwei+N(E))+': zwei Werte.'),tip:'Wann ist die Gleichung für das Quadrat lösbar?'};
      }
      const A=l?a:1,E=l?e:0,x0=l?d+k:sign()*int(1,3),y=A*k*k+E,rechts=R.int(0,1),dd=l?d:rechts?x0+k:x0-k,kl='('+N(x0)+'-d)^2';
      const sol=['Setze '+M('P')+' ein:',...E?[M(N(y)+'='+coef(A)+kl+addN(E))+' '+M(strich(weg(E)))]:[],...A!==1?[M(N(y-E)+'='+coef(A)+kl)+' '+M(strich(':'+par(A)))]:[],
        M(N(k*k)+'='+kl)+' '+M(strich(WZ)),M(k+'='+N(x0)+'-d'),M('d_1='+N(x0)+'-'+k+'='+N(x0-k)),M('-'+k+'='+N(x0)+'-d'),M('d_2='+N(x0)+'+'+k+'='+N(x0+k))];
      if(l)return {...out('Für welche Werte von '+M('d')+' geht der Graph durch den Punkt '+M(pt(x0,y,'P'))+'?\n'+eq(coef(A)+'(x-d)^2'+addN(E)),[x0-k,x0+k],...sol),tip:'Es gibt zwei Werte.'};
      return {...out('Der Graph geht durch den Punkt '+M(pt(x0,y,'P'))+'. Sein Scheitelpunkt liegt '+(rechts?'rechts':'links')+' von '+M('P')+'. Bestimme '+M('d')+'.\n'+eq('(x-d)^2'),dd,...sol,
        'Der Scheitelpunkt liegt '+(rechts?'rechts':'links')+' von '+M('P')+', also ist '+M('d')+' '+(rechts?'größer':'kleiner')+' als '+M(N(x0))+': '+M('d='+N(dd))+'.'),tip:'Setze $P$ ein und ziehe die Wurzel.'};
    }
    case 'F07':{
      // Basis Scheitelpunkt genannt, Standard Scheitelpunkt aus gleichen Werten finden, Experte Scheitelpunkt nicht in der Tabelle
      const sp1=[M('f(x)=a'+(d?'(x'+addN(-d)+')^2':'x^2')+addN(e)),'Setze den Punkt '+P(d+1)+' ein:',M(N(f(d+1))+'=a'+addN(e))+' '+M(strich(weg(e))),M('a='+N(a)),normal];
      if(l===0)return tab({...out('Bestimme die Funktionsgleichung aus der Wertetabelle. Der Scheitelpunkt ist '+vertex+'.',[a,d,e],...sp1),tip:'Setze den Scheitelpunkt in $a(x-d)^2+e$ ein.'},[d-1,d,d+1]);
      if(l===1)return tab({...out('Bestimme die Funktionsgleichung aus der Wertetabelle.',[a,d,e],'Gleiche Werte bei '+M('x='+N(d-1))+' und '+M('x='+N(d+1))+'. In der Mitte liegt der Scheitelpunkt '+vertex+'.',...sp1),tip:'Suche zwei gleiche $y$-Werte.'},pos?[d-1,d,d+1,d+2,d+3]:[d-3,d-2,d-1,d,d+1]);
      const X=d>0&&d<=2?[-2,-1,0]:[0,1,2],t=X[1]+X[2]>0?1:-1,y1=f(t),y2=f(2*t),C=f(0),pm=t>0?'+':'-';
      return tab({...out('Bestimme die Funktionsgleichung aus der Wertetabelle.',[a,d,e],'Der Scheitelpunkt steht nicht in der Wertetabelle. Setze an:',M('f(x)=ax^2+bx+c'),'Aus '+M('x=0')+': '+M('c='+N(C)),
        'Aus '+M('x='+N(t))+': '+M(N(y1)+'=a'+pm+'b'+addN(C))+(C?' '+M(strich(weg(C))):''),...C?[M(N(y1-C)+'=a'+pm+'b')]:[],'Aus '+M('x='+N(2*t))+': '+M(N(y2)+'=4a'+pm+'2b'+addN(C))+(C?' '+M(strich(weg(C))):''),...C?[M(N(y2-C)+'=4a'+pm+'2b')]:[],
        'Zweite Gleichung minus zweimal die erste:',M(N(y2-C-2*(y1-C))+'=2a,\\quad a='+N(a)),M(N(y1-C)+'='+N(a)+pm+'b,\\quad b='+N(b)),fun),tip:'Lies bei $x=0$ die Zahl $c$ ab.'},X);
    }
    case 'F08':{
      // Basis ein Punkt auf der y-Achse, Standard zwei Stellen ungleich null, Experte Kommazahl für a, Stellen weiter auseinander, eindeutig?
      const A=l===2?pick([.5,-.5,1.5,-1.5]):l?pick([1,-1,2]):1,B=sign()*int(1,5),C=sign()*int(1,6),g=x=>A*x*x+B*x+C,x1=l?(U>0?U:U-1):0,x2=x1+(l===2?pick([2,3]):1);
      const zeile=x=>[M(N(g(x))+'='+(x?(A===1?'':A===-1?'-':N(A)+'\\cdot ')+par(x)+'^2'+(x<0?'-':'+')+coef(Math.abs(x))+'b+':'')+'c')+(x?' '+M(strich(weg(A*x*x))):''),...x?[M(N(g(x)-A*x*x)+'='+coef(x)+'b+c')]:[]];
      const r1=g(x1)-A*x1*x1,r2=g(x2)-A*x2*x2;
      return {...out('Eine Parabel geht durch '+M(pt(x1,g(x1)))+' und '+M(pt(x2,g(x2)))+'. Die Zahl vor '+M('x^2')+' ist '+M('a='+N(A))+'. Bestimme die allgemeine Form.'+(l===2?' Ist die Parabel dadurch eindeutig bestimmt?':''),[A,B,C],
        M('f(x)='+coef(A)+'x^2+bx+c'),'Setze beide Punkte ein:',...zeile(x1),...zeile(x2),'Zweite minus erste Gleichung:',M(N(r2-r1)+'='+coef(x2-x1)+'b')+(x2-x1>1?' '+M(strich(':'+N(x2-x1))):''),...x2-x1>1?[M('b='+N(B))]:[],
        ...x1?['Setze '+M('b')+' in die erste Gleichung ein:',M('c='+N(r1)+'-'+par(x1)+'\\cdot '+par(B)+'='+N(C))]:[],eq(nf(A,B,C)),...l===2?['Ja, sie ist eindeutig bestimmt. Zwei verschiedene Stellen ergeben genau ein '+M('b')+' und ein '+M('c')+'.']:[]),tip:'Setze beide Punkte ein und ziehe die Gleichungen voneinander ab.'};
    }
    case 'F13':{
      const fk=w=>w?'(x'+addN(-w)+')':'x',paar=(u,v)=>v===0?fk(v)+fk(u):fk(u)+fk(v);
      // Basis zwei Terme zum selben Scheitelpunkt prüfen, Standard zwei eigene Parabeln, Experte keine, eine oder unendlich viele
      if(l===0){const w=pick([2,3,-1,.5,-2]);
        return {...out('Eine Parabel hat den Scheitelpunkt '+vertex+'. Passen '+eq(sp(1,d,e))+' und '+eq(sp(w,d,e),'g')+'? Ist die Parabel durch den Scheitelpunkt eindeutig bestimmt?',false,
          'Beide Terme sind in Scheitelpunktform mit '+M('d='+N(d))+' und '+M('e='+N(e))+'.','Beide haben also den Scheitelpunkt '+vertex+'. Beide passen.','Nein, die Parabel ist nicht eindeutig bestimmt. Die Zahl vor der Klammer ist frei.'),tip:'Lies an beiden Termen den Scheitelpunkt ab.'};}
      if(l===1){const u=r,v=s,kl=paar(u,v);
        return {...out('Gib zwei verschiedene Parabeln an, die durch '+M(pt(u,0))+' und '+M(pt(v,0))+' gehen. Was folgt daraus?',[u,v],'Beide Punkte liegen auf der '+M('x')+'-Achse. Es sind Nullstellen.',
          'Zum Beispiel:',eq(kl+'='+nf(1,-(u+v),u*v)),eq('-'+kl+'='+nf(-1,u+v,-u*v),'g'),'Jede Zahl '+M('a\\neq 0')+' vor den Klammern passt. Zwei Punkte legen eine Parabel nicht fest.'),tip:'Die beiden Punkte liegen auf der $x$-Achse.'};}
      const reihe=R.shuffle([0,1,2]),A=pick([1,2,-1,3,-2]),w=pick([1,2,-1,-2]),u=r,v=s;
      const angabe=c=>c===0?'Scheitelpunkt '+vertex+', Punkt '+M(pt(d+w,e,'P')):c===1?'Scheitelpunkt '+vertex+', Punkt '+M(pt(d+w,e+A*w*w,'P')):'Nullstellen '+M('x_1='+N(u))+' und '+M('x_2='+N(v));
      const loes=(c,i)=>{const nr='('+(i+1)+') ';
        if(c===0)return [nr+'Setze '+M('P')+' in '+M('a(x-d)^2+e')+' ein:',M(N(e)+'=a\\cdot '+par(w)+'^2'+addN(e))+' '+M(strich(weg(e))),M('0='+coef(w*w)+'a'),'Dann wäre '+M('a=0')+', das ist keine Parabel. Es passt keine.'];
        if(c===1)return [nr+'Setze '+M('P')+' in '+M('a(x-d)^2+e')+' ein:',M(N(e+A*w*w)+'=a\\cdot '+par(w)+'^2'+addN(e))+' '+M(strich(weg(e))),M(N(A*w*w)+'='+coef(w*w)+'a'+(w*w===1?'':',\\quad a='+N(A))),'Genau eine: '+eq(sp(A,d,e))];
        return [nr+'Jede Funktion '+M('f(x)=a'+(paar(u,v)[0]==='x'?'\\cdot ':'')+paar(u,v))+' mit '+M('a\\neq 0')+' passt. Es passen unendlich viele.'];};
      giv.reihe=reihe;
      return {...out('Wie viele Parabeln passen zu den Angaben? Begründe.\n'+reihe.map((c,i)=>'('+(i+1)+') '+angabe(c)).join('\n'),reihe.map(c=>[0,1,'viele'][c]),...reihe.flatMap(loes)),tip:'Setze die Angaben ein. Bleibt $a$ frei, oder ergibt sich $a=0$?'};
    }
    case 'F14':{
      // Basis c fehlt, Standard b fehlt, Experte erkennen, ob b sich bestimmen lässt
      const vor=A=>A===1?'':A===-1?'-':N(A)+'\\cdot ',bx=(B,x)=>(B<0?'-':'+')+(Math.abs(B)===1?'':N(Math.abs(B))+'\\cdot ')+par(x);
      if(l===0){let B=sign()*int(1,6);if(d*d+B*d===0)B++;const Q=d*d+B*d;
        return {...out('Die Funktion hat die Nullstelle '+M('x='+N(d))+'. Bestimme '+M('c')+'.\n'+eq(nf(1,B,0)+'+c'),-Q,'Setze die Nullstelle ein. Der Funktionswert ist null:',M('0='+par(d)+'^2'+(B?bx(B,d):'')+'+c'),M('0='+N(Q)+'+c')+' '+M(strich(weg(Q))),M('c='+N(-Q))),tip:'Setze $x='+N(d)+'$ ein.'};}
      const fall=l===2?teil%2:1;
      if(!fall){const A=pick([1,2,-1,3,-2,4,-3,.5]),C0=R.int(0,1)?0:sign()*int(1,6),frage='Die Funktion hat die Nullstelle '+M('x=0')+'. Kannst du '+M('b')+' bestimmen? Begründe.\n'+eq(coef(A)+'x^2+bx'+addN(C0));
        if(C0)return {...out(frage,'nie','Setze die Nullstelle ein:',M('f(0)='+vor(A)+'0^2+b\\cdot 0'+addN(C0)+'='+N(C0)),'Für jedes '+M('b')+' ist '+M('f(0)='+N(C0))+', also nicht null.','Nein. Dann kann '+M('x=0')+' gar keine Nullstelle sein. Die Angabe ist falsch.'),tip:'Was passiert mit $b$, wenn du $x=0$ einsetzt?'};
        return {...out(frage,null,'Setze die Nullstelle ein:',M('0='+vor(A)+'0^2+b\\cdot 0'),M('0=0'),'Das gilt für jedes '+M('b')+'.','Nein, '+M('b')+' lässt sich nicht bestimmen.'),tip:'Was passiert mit $b$, wenn du $x=0$ einsetzt?'};}
      const C=-a*d*d-k*d,Q=a*d*d+C;
      return {...out('Die Funktion hat die Nullstelle '+M('x='+N(d))+'. '+(l===2?'Kannst du '+M('b')+' bestimmen? Wenn ja, bestimme '+M('b')+'.':'Bestimme '+M('b')+'.')+'\n'+eq(nf(a,0,C)+'+bx'),k,'Setze die Nullstelle ein:',
        M('0='+vor(a)+par(d)+'^2'+addN(C)+'+b\\cdot '+par(d)),M('0='+N(Q)+'+b\\cdot '+par(d))+' '+M(strich(weg(Q))),M(N(-Q)+'=b\\cdot '+par(d))+' '+M(strich(':'+par(d))),M('b='+N(k)),...l===2?['Ja, '+M('b')+' lässt sich bestimmen, weil die Nullstelle nicht bei '+M('x=0')+' liegt.']:[]),tip:'Setze die Nullstelle für $x$ ein.'};
    }
    case 'F09':{
      const w=pick([[1,-1,2],[1,-1,2,-2],[1,-1,2]][l]),X=pick([[[-1,0,1]],[[1,2,3],[2,3,4],[-3,-2,-1]],[[0,1,2],[1,2,3],[-2,-1,0]]][l]);
      let v,z;const g=x=>w*x*x+v*x+z;
      do{v=sign()*int(1,5);z=sign()*int(1,5)}while(X.some(x=>Math.abs(g(x))>16));
      const Q=(x,y,i)=>M(pt(x,y,'ABC'[i]));
      const zeile=(x,y)=>M(N(y)+'='+(x?coef(x*x)+'a'+(x<0?'':'+')+coef(x)+'b+':'')+'c'),start=M('f(x)=ax^2+bx+c'),fertig=eq(nf(w,v,z));
      const liste=p=>p.slice(0,-1).map(([x,y],i)=>Q(x,y,i)).join(', ')+' und '+Q(...p[2],2);
      // Standard: zweimal subtrahieren, dann rückwärts einsetzen.
      const schritte=X=>{
        const [p,q,r]=X,m1=g(q)-g(p),m2=g(r)-g(q);
        return [start,...X.map(x=>zeile(x,g(x))),'Zweite minus erste Gleichung:',M(N(m1)+'='+coef(p+q)+'a+b'),'Dritte minus zweite Gleichung:',M(N(m2)+'='+coef(q+r)+'a+b'),
          'Beides voneinander abziehen:',M(N(m2-m1)+'=2a,\\quad a='+N(w)),M(N(m1)+'='+N((p+q)*w)+'+b,\\quad b='+N(v)),M(N(g(p))+'='+N(w*p*p)+addN(v*p)+'+c,\\quad c='+N(z)),fertig];
      };
      const punkte=X=>X.map(x=>[x,g(x)]);
      if(l<2){
        const q='Eine Parabel geht durch '+liste(punkte(X))+'. Bestimme die allgemeine Form.';
        if(l)return out(q,[w,v,z],...schritte(X));
        return {...out(q,[w,v,z],start,'Punkt $B$ einsetzen: '+M('c='+N(z)),'Punkte $A$ und $C$ einsetzen:',M(N(g(-1))+'=a-b'+addN(z)+'\\quad | '+(z<0?'+':'-')+Math.abs(z)),M(N(g(1))+'=a+b'+addN(z)+'\\quad | '+(z<0?'+':'-')+Math.abs(z)),
          M(N(w-v)+'=a-b'),M(N(w+v)+'=a+b'),'Beide Gleichungen addieren:',M(N(2*w)+'=2a,\\quad a='+N(w)),M(N(w+v)+'='+N(w)+'+b,\\quad b='+N(v)),fertig),tip:'Bei welchem Punkt fallen $a$ und $b$ beim Einsetzen weg?'};
      }
      // Experte: a) vielleicht auf einer Geraden, b) vielleicht zweimal derselbe x-Wert. Beides kann auch gut gehen.
      const tip='Haben zwei Punkte denselben $x$-Wert? Liegen alle drei auf einer Geraden?',auftrag=p=>'Gibt es eine quadratische Funktion, deren Graph durch '+liste(p)+' geht? Wenn ja, gib die allgemeine Form an. Wenn nein, begründe.';
      const fall=int(0,2)?1+teil%2:0;giv.fall=fall;
      if(fall===2){
        const x=sign()*int(1,3),y=int(-3,3),p=pick([[0,1,2],[0,2,1],[2,0,1]]).map(i=>[[x,y],[x,y+int(2,4)],[x+sign()*int(1,2),y+sign()*int(1,3)]][i]),[i,j]=[0,1,2].filter(i=>p[i][0]===x);
        return {...out(auftrag(p),false,'$'+'ABC'[i]+'$ und $'+'ABC'[j]+'$ haben denselben $x$-Wert '+M(N(x))+', aber verschiedene $y$-Werte.','Eine Funktion hat zu jedem $x$-Wert nur einen $y$-Wert.','Nein, es gibt keine solche Funktion.'),tip};
      }
      const steig=([x1,y1],[x2,y2],n)=>M('m_{'+n+'}=\\frac{'+N(y2)+'-'+par(y1)+'}{'+N(x2)+'-'+par(x1)+'}='+N((y2-y1)/(x2-x1)));
      const p=fall?pick([[0,1,3],[-1,1,2],[1,2,4],[-2,0,1],[-1,0,2]]).map(x=>[x,v*x+z]):punkte(X);
      const kopf=['Steigung von Punkt zu Punkt:',steig(p[0],p[1],'AB'),steig(p[1],p[2],'BC')];
      if(fall)return {...out(auftrag(p),false,...kopf,'Beide Steigungen sind gleich. Die drei Punkte liegen auf einer Geraden.','Nein. Eine Parabel trifft eine Gerade höchstens zweimal.'),tip};
      return {...out(auftrag(p),[w,v,z],...kopf,'Die Steigungen sind verschieden, also liegen die Punkte nicht auf einer Geraden. Ja, es gibt eine Parabel.',...schritte(p.map(x=>x[0]))),tip};
    }
    case 'G01':{
      // Nur Experte: Achsen selbst wählen, die Schnittpunkte liegen nicht auf dem Gitter. 1 Einheit sind 2 Kästchen.
      const A=sign(),x0=sign()*int(2,3),y0=-A*int(1,5),w=pick([1,3,4]),m=sign(),n0=y0+A*w-m*x0,W=Math.sqrt(.25+w),mitte=x0+m/(2*A),g=x=>m*x+n0;
      const pts=[mitte-W,mitte+W].map(x=>[x,g(x)]),fenster={x:{min:x0>0?-1:-6,max:x0>0?6:1,box:2},y:{min:A>0?y0-1:y0-8,max:A>0?y0+8:y0+1,box:2}},z=v=>N(+v.toFixed(1)+0);
      Object.assign(giv,{A,U:x0,V:y0,m,n:n0});
      return {...grid(out('Zeichne beide Graphen in das Gitter. Lege dafür selbst passende Achsen fest. Lies dann die Schnittpunkte ab und gib an, wie genau du ablesen kannst.\n'+eq(sp(A,x0,y0))+'\n'+eq(lin(m,n0),'g'),{points:pts},
        'Der Scheitelpunkt ist '+M(pt(x0,y0,'S'))+'. Die Achsen passen zum Beispiel so:','x-Achse von '+M(N(fenster.x.min))+' bis '+M(N(fenster.x.max))+', y-Achse von '+M(N(fenster.y.min))+' bis '+M(N(fenster.y.max))+'.',
        'Schnittpunkte:',...pts.map(([x,y],i)=>M('S_'+(i+1)+'\\approx ('+z(x)+'|'+z(y)+')')),'Ein Kästchen entspricht '+M(N(.5))+'. Ablesen kannst du auf etwa '+M(N(.1))+' genau.'),[[A,x0,y0],['line',m,n0]],pts,{blank:true,noAxes:true,fenster}),
        tip:'Wo liegt der Scheitelpunkt? Er und beide Schnittpunkte müssen ins Bild passen.'};
    }
    case 'G05':{
      // Basis x², Standard anderer Faktor vor x², Experte auch keine oder unendlich viele gemeinsame Punkte
      const A=l===1?pick([-1,2,-2,3]):a,B=-2*A*d,C=A*d*d+e,h=x=>(A*x+B)*x+C,fall=l<2?2:teil%2?int(0,1):pick([2,2,0]),frage=l===2?'Untersuche die beiden Parabeln auf gemeinsame Punkte.\n':'Berechne den Schnittpunkt.\n';
      const quad=coef(A)+'x^2',ohne=M(strich((A>0?'-':'+')+coef(Math.abs(A))+'x^2')),minus=v=>M(strich((v>0?'-':'+')+coef(Math.abs(v))+'x')),fx=nf(A,B,C);
      Object.assign(giv,{A,fall});const tip='Was bleibt übrig, wenn du auf beiden Seiten den Teil mit $x^2$ abziehst?';
      if(fall===1)return {...out(frage+eq(sp(A,d,C-A*d*d))+'\n'+eq(fx,'g'),'alle','Löse die Klammer bei '+M('f')+' auf:',eq(coef(A)+'(x^2'+(d>0?'-':'+')+coef(Math.abs(2*d))+'x+'+N(d*d)+')'+addN(C-A*d*d)),eq(nf(A,B,A*d*d)+addN(C-A*d*d)),eq(fx),
        'Das ist derselbe Term wie bei '+M('g')+'. Beide Graphen sind gleich, es gibt unendlich viele gemeinsame Punkte.'),tip:'Bringe beide Terme in dieselbe Form.'};
      if(fall===0){const v=sign()*int(1,6);
        return {...out(frage+eq(fx)+'\n'+eq(nf(A,B,C+v),'g'),[],'Setze beide Terme gleich:',M('f(x)=g(x)'),M(fx+'='+nf(A,B,C+v))+' '+ohne,M(lin(B,C)+'='+lin(B,C+v))+' '+minus(B),M(N(C)+'='+N(C+v)),'Das ist nie wahr. Es gibt keinen gemeinsamen Punkt.',
          'Der Graph von '+M('g')+' liegt überall '+M(N(Math.abs(v)))+(Math.abs(v)===1?' Einheit ':' Einheiten ')+(v>0?'über':'unter')+' dem Graphen von '+M('f')+'.'),tip};}
      const L=B+k,E=C-k*d,Q=B-L,teile=Q===1?'':' '+M(strich(':'+par(Q)));   // Q·x = E − C
      return {...out(frage+eq(fx)+'\n'+eq(nf(A,L,E),'g'),[[d,h(d)]],'Setze beide Terme gleich:',M('f(x)=g(x)'),M(fx+'='+nf(A,L,E))+' '+ohne,M(lin(B,C)+'='+(L?lin(L,E):N(E)))+(L?' '+minus(L):C?' '+M(strich(weg(C))):teile),
        ...L?[M(lin(Q,C)+'='+N(E))+(C?' '+M(strich(weg(C))):teile)]:[],...C?[M(coef(Q)+'x='+N(E-C))+teile]:[],...Q===1?[]:[M('x='+N(d))],
        'Setze '+M('x='+N(d))+' in '+M('f(x)')+' ein:',M('f('+N(d)+')='+wertBei(A,B,C,d)+'='+N(h(d))),M(pt(d,h(d),'S'))),tip};
    }
    case 'G06':{
      // Basis ohne Glied mit x, Standard verschiedene Achsen, Experte auch Berührung, kein Punkt oder Kommazahlen
      if(l===0){const t=int(1,4),A=sign(),C=sign()*int(1,8),E=C+2*A*t*t,y=A*t*t+C,Q=2*A;
        Object.assign(giv,{A});
        return {...out('Berechne die Schnittpunkte.\n'+eq(nf(A,0,C))+'\n'+eq(nf(-A,0,E),'g'),[[-t,y],[t,y]],'Setze beide Terme gleich:',M('f(x)=g(x)'),M(nf(A,0,C)+'='+nf(-A,0,E))+' '+M(strich((A>0?'+':'-')+'x^2')),M(nf(Q,0,C)+'='+N(E))+' '+M(strich(weg(C))),
          M(nf(Q,0,0)+'='+N(E-C))+' '+M(strich(':'+par(Q))),M('x^2='+N(t*t))+' '+M(strich(WZ)),M('x_1='+N(-t)+',\\quad x_2='+t),'Setze in '+M('f(x)')+' ein. Beide Stellen haben dasselbe Quadrat:',M('f('+N(-t)+')=f('+t+')='+(A<0?'-':'')+N(t*t)+addN(C)+'='+N(y)),M(pt(-t,y,'S_1')),M(pt(t,y,'S_2'))),tip:'Setze beide Terme gleich und stelle nach $x^2$ um.'};}
      const fall=l===1?2:teil%2?pick([2,2,1]):int(0,1);let A,G,B,C,L,E,Q,u,p,xs;
      do{
        [A,G]=pick([[1,-1],[-1,1],[2,1],[1,2],[2,-1],[-1,-2]]);Q=A-G;B=int(-4,4);C=int(-6,6);
        if(l===1){const v=int(-4,3),w=int(v+1,5);xs=[w,v];u=(v+w)/2;p=v*w}
        else{u=sign()*int(1,3);if(fall===0){xs=[];p=u*u+int(1,4)}else if(fall===1){xs=[u];p=u*u}else{const w=pick([.5,1.5,2.5]);xs=[u+w,u-w];p=u*u-w*w}}
        L=B+2*Q*u;E=C-Q*p;   // f − g = Q·(x² − 2u·x + p)
      }while(!u||B*G===L*A||!C||!E||Math.abs(L)>12||Math.abs(E)>24||xs.some(x=>Math.abs((A*x+B)*x+C)>20));
      const h=x=>(A*x+B)*x+C,lines=[];pq(Q,B-L,C-E,lines);Object.assign(giv,{A,fall});
      return {...out((l===1?'Berechne die Schnittpunkte.\n':'Untersuche die beiden Parabeln auf gemeinsame Punkte.\n')+eq(nf(A,B,C))+'\n'+eq(nf(G,L,E),'g'),xs.map(x=>[x,h(x)]),'Setze beide Terme gleich:',M('f(x)=g(x)'),M(nf(A,B,C)+'='+nf(G,L,E))+' '+alles(nf(-G,-L,-E)),...lines,
        ...xs.length?['Setze in '+M('f(x)')+' ein:',...xs.map(x=>M('f('+N(x)+')='+wertBei(A,B,C,x)+'='+N(h(x)))),...xs.map((x,i)=>M(pt(x,h(x),xs.length>1?'S_'+(i+1):'S')))]:['Es gibt keinen gemeinsamen Punkt.'],
        ...fall===1?['Es gibt nur einen gemeinsamen Punkt. Die Parabeln berühren sich dort.']:[]),tip:'Setze beide Terme gleich und bringe alles auf eine Seite.'};
    }
    case 'G09':{
      // Basis am Bild, Standard Ungleichung mit Grenze, die dazugehört, Experte Vergleich mit einer schrägen Geraden
      const menge=(u,v,aussen,mit)=>{const o=mit?'\\le ':'<',g=mit?'\\ge ':'>';return aussen?M('x'+o+N(u))+' oder '+M('x'+g+N(v)):M(N(u)+o+'x'+o+N(v))};
      const ueber=!!int(0,1);
      if(l===0){const A=sign(),x0=int(-3,3),w=int(1,3),u=x0-w,v=x0+w,aussen=(A>0)===ueber,achse=(m,b=1)=>({min:-m,max:m,step:b,box:1,every:2});
        Object.assign(giv,{A,U:x0,V:-A*w*w,ueber});const lage=o=>o?'über':'unter';
        return {...grid(out('Für welche '+M('x')+' liegt der Graph '+(ueber?'oberhalb':'unterhalb')+' der x-Achse? Lies am Bild ab.',[u,v,aussen],'Nullstellen ablesen:',M('x_1='+N(u)+',\\quad x_2='+N(v)),'Zwischen den Nullstellen liegt der Graph '+lage(A<0)+' der x-Achse, links und rechts davon '+lage(A>0)+' der x-Achse.','Gesucht: '+menge(u,v,aussen)),
          [[A,x0,-A*w*w]],[[u,0],[v,0]],{fenster:{x:achse(7),y:achse(10)}}),tip:'Wo schneidet der Graph die x-Achse?'};}
      if(l===1){const t=e+a*k*k,aussen=(a>0)===ueber;Object.assign(giv,{t,ueber});
        return {...out('Für welche '+M('x')+' gilt '+M('f(x)'+(ueber?'\\ge ':'\\le ')+N(t))+'?\n'+normal,[r,s,aussen],'Bestimme zuerst die Stellen mit '+M('f(x)='+N(t))+':',...rueckwaerts(a,d,e,t),'Die Parabel ist nach '+(a>0?'oben':'unten')+' geöffnet. Zwischen den beiden Stellen liegt sie '+(a>0?'unter':'über')+' '+M('y='+N(t))+'.',
          'Die Grenzen gehören dazu, weil auch „gleich“ erlaubt ist:',menge(r,s,aussen,1)),tip:'Bestimme zuerst die Stellen, an denen $f(x)='+N(t)+'$ ist.'};}
      const A=pick([1,-1,2,-2]),m=sign()*int(1,3),n0=sign()*int(1,5),u=d-Math.min(k,4),v=d+Math.min(k,4),B=m-2*A*d,C=n0+A*u*v,aussen=(A>0)===ueber,lines=[];pq(A,B-m,C-n0,lines);Object.assign(giv,{A,m,n:n0,ueber});
      return {...out('Für welche '+M('x')+' gilt '+M('f(x)'+(ueber?'>':'<')+'g(x)')+'?\n'+eq(nf(A,B,C))+'\n'+eq(lin(m,n0),'g'),[u,v,aussen],'Bestimme zuerst die Schnittstellen:',M('f(x)=g(x)'),M(nf(A,B,C)+'='+lin(m,n0))+' '+alles(lin(-m,-n0)),...lines,
        'Die Parabel ist nach '+(A>0?'oben':'unten')+' geöffnet. Zwischen den Schnittstellen liegt sie '+(A>0?'unter':'über')+' der Geraden, links und rechts davon '+(A>0?'über':'unter')+' der Geraden.','Gesucht: '+menge(u,v,aussen)),tip:'Wo schneiden sich die beiden Graphen?'};
    }
    case 'H02':{
      // Bögen wie echte Brücken: höchstens so hoch wie breit. w ist die halbe Breite.
      const [w,J]=pick([[3,.25],[3,.5],[4,.125],[4,.25],[4,.5],[5,.2],[5,.1],[6,.125],[6,.25],[7,.25],[8,.125],[8,.25],[9,.1],[10,.05],[10,.1],[10,.2],[12,.125]]),H=J*w*w,m=s=>M(N(s))+' m';
      const start='Ein symmetrischer Brückenbogen ist '+m(2*w)+' breit und '+m(H)+' hoch. ',boden=M(pt(-w,0))+', '+M(pt(w,0)),spitze=M(pt(0,H,'S'));
      Object.assign(giv,{w,J,H});
      if(l===0)return {...out(start+'Der Ursprung des Koordinatensystems liegt am Boden genau in der Mitte. Gib die beiden Fußpunkte und den Scheitelpunkt an.',[w,H],'Von der Mitte bis zu jedem Ende:',M(2*w+':2='+w)+' m',boden,spitze),tip:'Wie weit ist es von der Mitte bis zu einem Ende?'};
      if(l===1)return out(start+'Lege selbst ein Koordinatensystem fest. Gib dann die beiden Fußpunkte und den Scheitelpunkt an.',[w,H],'Ursprung mittig am Boden. x nach rechts, y nach oben, Einheit 1 m.',boden,spitze);
      return {...out(start+'Lege den Ursprung am Boden einmal in die Mitte und einmal an den linken Fußpunkt. Gib für beide Fälle die Funktionsgleichung an. Was ist gleich, was ändert sich?',[-J,w,H],
        'Ursprung in der Mitte: '+spitze+', rechter Fußpunkt '+M(pt(w,0)),M('0=a\\cdot '+w+'^2+'+N(H)+'\\quad | -'+N(H)),M(N(-H)+'='+w*w+'a\\quad | :'+w*w),M('a='+N(-J)),eq(sp(-J,0,H)),
        'Ursprung am linken Fußpunkt: '+M(pt(w,H,'S')),eq(sp(-J,w,H),'g'),'Gleich bleiben '+M('a')+' und die Höhe. Nur die Stelle des Scheitelpunkts ändert sich, von '+M('0')+' zu '+M(w)+'.'),tip:'Wo liegt der Scheitelpunkt in beiden Fällen?'};
    }
    case 'H04':{
      // Basis: eine Zahl aus dem Term deuten. Standard: Anfangswert und Scheitelpunkt. Experte: dazu die Grenze des Modells.
      const s0=v=>M(N(v));
      if(l<2){
        const ball=!!int(0,1),D=pick(ball?[1,1.5,2]:[2.5,3,3.5,4,4.5,5]),s=pick(ball?[1,1.5,2]:l?[2,3,4,5,6]:[0,2,3,4,5]),E=5*D*D+s,er=ball?'er':'sie',Er=ball?'Er':'Sie';
        const start=(ball?'Ein Ball wird bei '+M('t=0')+' nach oben geworfen. Seine':'Eine Modellrakete startet bei '+M('t=0')+'. Ihre')+' Höhe in Metern nach '+M('t')+' Sekunden ist\n'+M('h(t)='+sp(-5,D,E,'t'))+'.\n',S=M(pt(D,E,'S'));
        Object.assign(giv,{D,E,s});
        if(!l){
          const zeit=!!pos;
          return {...out(start+'Was bedeutet die Zahl '+s0(zeit?D:E)+' für '+(ball?'den Ball':'die Rakete')+'?',zeit?D:E,'Der Scheitelpunkt ist '+S+'. Er ist der höchste Punkt.','Die Zahl '+s0(zeit?D:E)+' ist seine '+(zeit?'erste':'zweite')+' Koordinate, also eine '+(zeit?'Zeit':'Höhe')+'.',
            zeit?'Nach '+s0(D)+' s ist '+(ball?'der Ball':'die Rakete')+' am höchsten.':(ball?'Der Ball':'Die Rakete')+' ist höchstens '+s0(E)+' m hoch.'),tip:'Welche Koordinate des Scheitelpunkts ist das: Zeit oder Höhe?'};
        }
        return {...out(start+'Berechne '+M('h(0)')+' und gib den Scheitelpunkt an. Erkläre in ganzen Sätzen, was beides für '+(ball?'den Ball':'die Rakete')+' bedeutet.',[s,D,E],M('h(0)=-5\\cdot (0-'+N(D)+')^2+'+N(E)+'='+N(s)),Er+' startet in '+s0(s)+' m Höhe.',S,'Nach '+s0(D)+' s ist '+er+' am höchsten, und zwar '+s0(E)+' m hoch.'),tip:'Zu welcher Zeit gehört $h(0)$?'};
      }
      const [name,satz,anfang,einheit,zeit,wer,danach,A,D,E]=(v=>[...v.slice(0,7),...pick(v[7])])(pick([
        ['L','Ein Akku wird entladen. Seine Ladung in Prozent nach '+M('t')+' Stunden ist','Am Anfang ist der Akku zu',' % geladen.','Stunden','die Ladung','Beim Entladen ist das nicht möglich.',[[2,5,10],[1,8,10],[3,5,5],[1,7,20],[2,6,20],[.5,12,10],[1,9,15],[3,4,20]]],
        ['V','Ein Wassertank läuft aus. Die Wassermenge in Litern nach '+M('t')+' Minuten ist','Am Anfang sind',' Liter im Tank.','Minuten','die Wassermenge','Beim Auslaufen ist das nicht möglich.',[[2,10,0],[3,10,0],[.5,20,0],[1,20,50],[2,15,30],[5,8,0],[4,10,20]]],
        ['T','Ein Tee kühlt ab. Seine Temperatur in Grad Celsius nach '+M('t')+' Minuten ist','Am Anfang ist der Tee',' °C heiß.','Minuten','die Temperatur','Beim Abkühlen ist das nicht möglich.',[[.1,25,20],[.2,18,20],[.1,24,22],[.5,11,20],[.05,36,21],[.2,17,22]]]]));
      const W=+(A*D*D+E).toFixed(6),S=M(pt(D,E,'S')),stand={L:'ist er noch zu '+s0(E)+' % geladen',V:E?'sind noch '+s0(E)+' Liter im Tank':'ist der Tank leer',T:'ist er noch '+s0(E)+' °C warm'}[name];
      Object.assign(giv,{D,E,s:W});
      return {...out(satz+'\n'+M(name+'(t)='+sp(A,D,E,'t'))+'.\nWas bedeuten '+M(name+'(0)')+' und der Scheitelpunkt? Bis wann ist das Modell sinnvoll? Begründe.',[W,D,E],M(name+'(0)='+N(A)+'\\cdot (0-'+N(D)+')^2'+addN(E)+'='+N(W)).replace('=1\\cdot ','='),anfang+' '+s0(W)+einheit,
        S,'Nach '+s0(D)+' '+zeit+' '+stand+'. Das ist der kleinste Wert.','Danach würde '+wer+' nach dem Modell wieder steigen. '+danach,'Sinnvoll ist das Modell nur für '+M('0\\le t\\le '+N(D))+'.'),tip:'Was macht der Graph rechts vom Scheitelpunkt?'};
    }
    case 'H06':case 'H14':{
      // Bögen wie echte Brücken: höchstens so hoch wie breit. w ist die halbe Breite.
      const [w,J]=pick([[3,.5],[4,.25],[4,.5],[5,.2],[5,.4],[6,.25],[6,.2],[7,.25],[8,.25],[9,.2],[10,.1],[10,.2],[12,.1]]),D=l?w+int(0,4):0,H=+(J*w*w).toFixed(6),y=u=>+(H-J*u*u).toFixed(6),m=v=>M(N(v))+' m';
      const info='Die Höhe eines Brückenbogens über der Fahrbahn wird durch die folgende Funktion beschrieben. Die waagerechte Position $x$ und die Höhe sind in Metern angegeben.\n'+eq(sp(-J,D,H))+'\n';
      const an=u=>M('f('+N(D+u)+')=-'+N(J)+'\\cdot '+(D?'('+N(D+u)+'-'+D+')':par(D+u))+'^2+'+N(H)+'='+N(y(u)))+' m';
      Object.assign(giv,{w,J,D,H});
      if(typ==='H06'){
        const u=int(Math.max(l===2?2:1,Math.ceil(w/3)),w-1),z=y(u),weg=['Setze die Höhe '+M(N(z))+' für '+M('f(x)')+' ein:',...rueckwaerts(-J,D,H,z)];
        Object.assign(giv,{halb:u,ziel:z});
        if(l<2)return out(info+'Wie breit ist die Öffnung in '+m(z)+' Höhe?',2*u,...weg,'Berechne den Abstand der beiden Stellen:',M('x_2-x_1='+N(D+u)+'-'+par(D-u)+'='+2*u)+' m');
        const v=int(1,u-1),wand=pos?D+v:D-v,[von,bis]=pos?[D-u,wand]:[wand,D+u];
        Object.assign(giv,{wand,rechts:!!pos});
        return {...out(info+'Bei '+M('x='+wand)+' steht eine senkrechte Mauer. Frei ist nur der Teil '+(pos?'links':'rechts')+' davon. Wie breit ist die freie Öffnung in '+m(z)+' Höhe?',u+v,...weg,'Ohne die Mauer reicht die Öffnung von '+M('x='+(D-u))+' bis '+M('x='+(D+u))+'. Die Mauer steht dazwischen.',
          'Frei ist nur der Teil von '+M('x='+von)+' bis '+M('x='+bis)+'. Berechne diesen Abstand:',M((pos?wand+'-x_1':'x_2-'+wand)+'='+bis+'-'+von+'='+(u+v))+' m'),tip:'Welche der beiden Stellen liegt hinter der Mauer?'};
      }
      if(l<2){
        const u=int(1,w-1)*(l?sign():1),err=l?int(1,5)/10*sign():pos?0:pick([.1,.2,-.1,-.2]),g=+(y(u)+err).toFixed(6),ab=Math.abs(err);
        Object.assign(giv,{x:D+u,modell:y(u),gemessen:g,err:ab});
        const mess=info+'Bei '+M('x='+(D+u))+' misst man eine Höhe von '+m(g)+'. ';
        if(!l)return {...out(mess+'Stimmt das Modell dort genau?',!err,'Höhe nach der Funktion:',an(u),err?'Nein. Gemessen sind '+m(g)+', das Modell liefert '+m(y(u))+'.':'Ja. Das ist genau die gemessene Höhe.'),tip:'Welche Höhe liefert die Funktion an dieser Stelle?'};
        return out(mess+'Weicht die Funktion dort um höchstens '+M('0{,}3')+' m von der Messung ab?',ab<=.3,'Höhe nach der Funktion:',an(u),'Abweichung: '+M(N(Math.max(g,y(u)))+'-'+N(Math.min(g,y(u)))+'='+N(ab))+' m. '+(ab<=.3?'Ja.':'Nein.'));
      }
      // Drei Messungen, die größte Abweichung ist eindeutig.
      const misch=v=>{v=v.slice();for(let i=v.length-1;i>0;i--){const j=int(0,i);[v[i],v[j]]=[v[j],v[i]]}return v};
      const us=misch(Array.from({length:2*w-1},(_,i)=>i-w+1)).slice(0,3).sort((p,q)=>p-q),ab=misch([.05,.1,.15,.2,.25,.3]).slice(0,3),mess=us.map((u,i)=>+(y(u)+ab[i]*sign()).toFixed(6)),i=ab.indexOf(Math.max(...ab));
      Object.assign(giv,{stellen:us.map((u,j)=>({x:D+u,modell:y(u),gemessen:mess[j],err:ab[j]}))});
      return {...out(info+'Man misst '+us.map((u,j)=>(j?j<2?', ':' und ':'')+m(mess[j])+' bei '+M('x='+(D+u))).join('')+'. An welcher Stelle ist die Abweichung am größten? Weißt du damit sicher, dass das Modell überall gut passt?',D+us[i],
        'Höhen nach der Funktion:',...us.map(an),'Abweichungen:',...us.map((u,j)=>'Bei '+M('x='+(D+u))+': '+M(N(Math.max(mess[j],y(u)))+'-'+N(Math.min(mess[j],y(u)))+'='+N(ab[j]))+' m'),
        'Am größten ist die Abweichung bei '+M('x='+(D+us[i]))+'.','Nein. Geprüft sind nur diese drei Stellen. Dazwischen kann der Bogen anders verlaufen.'),tip:'Was liefert die Funktion an den drei Stellen?'};
    }
    case 'H07':{
      // [J, halbe Breite des Bogens, Abstand der näheren und der entscheidenden Kante von der Mitte]:
      // Maße wie bei echten Schwertransporten, 2 bis 6 m breit und 2 bis 6 m hoch. Negativ: beide Kanten auf einer Seite.
      const [J,halb,nah0,fern]=(v=>v[(k+(5+l)*Math.abs(h))%v.length])([
        [[.5,3,1,1],[.5,3,2,2],[.5,4,3,3],[.25,4,1,1],[.25,4,2,2],[.25,5,2,2],[.25,5,3,3],[.2,5,1,1],[.2,5,2,2],[.2,5,3,3],[.2,6,3,3]],
        [[.5,3,1,1],[.5,3,2,2],[.5,4,3,3],[.25,4,1,1],[.25,4,2,2],[.25,5,2,2],[.25,5,3,3],[.2,5,1,1],[.2,5,2,2],[.2,5,3,3],[.2,6,3,3]],
        [[.125,7,1,3],[.125,7,1,5],[.125,8,0,4],[.25,5,1,3],[.25,5,-1,3],[.25,6,0,4],[.25,6,2,4],[.25,4,0,2],[.2,5,2,3],[.2,6,2,4],[.2,6,1,4]]][l]);
      // Standard: Nur die Breite steht da, der Ursprung liegt in der Mitte oder am linken Ende. Experte: versetzt, mit vorgeschriebenem Abstand nach oben.
      const D=l===2?n:l&&int(0,1)?halb:0,nah=nah0,abstand=l===2?pick([.4,.5,.6]):0,spiel=abstand?abstand+(pos?-1:1)*pick([.1,.2]):pos?-.5:.5;giv.abstand=abstand;
      // Mal entscheidet die linke, mal die rechte Kante.
      const H=J*halb*halb,arch=eq(sp(-J,D,H)),L=h>0?D-nah:D-fern,B=h>0?D+fern:D+nah,y=x=>H-J*(x-D)**2,top=+(J*(halb**2-fern**2)-spiel).toFixed(6);
      const einstieg='Ein Schwertransport soll unter einer Brücke hindurchfahren. Von vorn betrachtet bilden Fahrzeug und Ladung ein Rechteck. Die Funktion gibt die Höhe des Brückenbogens über der Fahrbahn an. Dabei ist $x$ die waagerechte Position. Beide Größen sind in Metern angegeben.';
      const q=arch+'\nDer Transport ist '+(l===1?M(N(B-L))+' m breit und '+M(N(top))+' m hoch. Er fährt genau durch die Mitte des Bogens.':M(N(top))+' m hoch. Seine linke Kante liegt bei '+M('x='+L)+', die rechte bei '+M('x='+B)+'.'+(abstand?' Nach oben müssen überall mindestens '+M(N(abstand))+' m frei bleiben.':''));
      const frage=abstand?'Darf der Transport an dieser Stelle hindurchfahren? Begründe rechnerisch.':l?'Passt der Transport unter der Brücke hindurch? Begründe rechnerisch.':'Passt der Transport an dieser Stelle unter der Brücke hindurch? Begründe rechnerisch.';
      const hoehe=x=>M('f('+x+')='+N(-J)+'\\cdot '+(D?'('+x+'-'+D+')':par(x))+'^2+'+N(H))+'\n'+M('='+N(y(x)))+' m';
      const frei=+(Math.min(y(L),y(B))-top).toFixed(6);
      const vorab=l===1?['Halbe Breite: '+M(N(B-L)+':2='+fern)+' m','Kanten: '+(D?M('x='+D+'-'+fern+'='+L)+' und '+M('x='+D+'+'+fern+'='+B):M('x='+L)+' und '+M('x='+B))]:[];
      const t=out(q+'\n'+frage,frei>=abstand,...vorab,'Höhe des Bogens über beiden Kanten:',hoehe(L),hoehe(B),
        'Die kleinste Durchfahrtshöhe beträgt '+M(N(Math.min(y(L),y(B))))+' m.',
        M(N(Math.min(y(L),y(B)))+'-'+N(top)+'='+N(frei))+' m',
        abstand?(frei>=abstand?'Ja, er darf fahren. '+M(N(frei))+' m sind mehr':'Nein, er darf nicht fahren. '+M(N(frei))+' m sind weniger')+' als '+M(N(abstand))+' m.':frei>=0?'Ja, es bleiben '+M(N(frei))+' m Platz.':'Nein, es fehlen '+M(N(-frei))+' m Höhe.');
      t.einstieg=einstieg;
      t.bruecke={mitte:D,halb,hoehe:H,links:L,rechts:B,fahrzeug:top,...l===1?{breite:B-L}:{},...abstand?{abstand}:{}};
      return t;
    }
    case 'H10':{
      // Basis: am Graphen ablesen, alle Werte auf Karolinien und deutlich unter dem höchsten Punkt. Standard: Dauer. Experte: Eine Kamera filmt nur einen Teil davon.
      // Glatte Zeiten in halben Sekunden, so bleiben die Höhen im Kopf rechenbar.
      const [T,dt]=l===0?pick([[2,1],[2.5,1.5],[3,1],[3,2],[3.5,1.5],[3.5,2.5],[4,2],[4.5,1.5],[4.5,2.5],[4.5,3.5],[5,1],[5,3]])
        :(v=>[((n-1)%6+1)/2+v,v])(l===1?((k-1)%5+1)/2:((k-1)%4+2)/2);
      const von=T-dt,bis=T+dt,gipfel=5*T*T,ziel=gipfel-5*dt*dt,ball=gipfel<=25;   // über 25 m passt kein geworfener Ball mehr
      const er=ball?'er':'sie',ihn=ball?'den Ball':'die Rakete',sek=v=>M(N(v))+' s';
      Object.assign(giv,{T,ziel,zeiten:[von,bis]});
      if(l===0){
        const t=out('Das Bild zeigt die Höhe '+(ball?'eines Balls':'einer Modellrakete')+' nach '+M('t')+' Sekunden. Die Höhe '+M('h')+' ist in Metern angegeben. Nach wie vielen Sekunden ist '+er+' genau '+M(N(ziel))+' m hoch? Lies beide Zeiten ab.',[von,bis],
          'Suche '+M(N(ziel))+' m auf der senkrechten Achse und gehe waagerecht zum Graphen.','Dort liest du ab: '+M('t_1='+N(von))+' und '+M('t_2='+N(bis))+'.','Beim Steigen nach '+sek(von)+' und beim Sinken nach '+sek(bis)+'.');
        return {...t,tip:'Auf welcher Achse steht die Höhe?',graph:{mode:'zeit',ziel,curves:[[-5,T,gipfel]],points:[[von,ziel],[bis,ziel]]}};
      }
      const start=(ball?'Ein Ball fliegt bei '+M('t=0')+' vom Boden aus nach oben. Seine':'Eine Modellrakete startet bei '+M('t=0')+' am Boden. Ihre')+' Höhe in Metern nach '+M('t')+' Sekunden ist\n'+M('h(t)='+sp(-5,T,gipfel,'t'))+'.\n';
      const weg=['Setze die Höhe '+M(N(ziel))+' für '+M('h(t)')+' ein:',...rueckwaerts(-5,T,gipfel,ziel,'t'),'Dazwischen ist '+er+' höher als '+M(N(ziel))+' m.'];
      if(l===1)return out(start+'Wie viele Sekunden lang ist '+er+' mindestens '+M(N(ziel))+' m hoch?',2*dt,...weg,'Berechne den Abstand der beiden Zeiten:',M('t_2-t_1='+N(bis)+'-'+par(von)+'='+N(2*dt))+' s');
      const grenze=von+int(1,4*dt-1)/2,a0=pos?grenze:von,b0=pos?bis:grenze;
      giv.kamera=pos?{ab:grenze}:{bis:grenze};
      return {...out(start+'Eine Kamera filmt '+(pos?'erst ab '+M('t='+N(grenze)):'vom Start bis '+M('t='+N(grenze)))+'. Wie viele Sekunden lang zeigt sie '+ihn+' in mindestens '+M(N(ziel))+' m Höhe?',b0-a0,
        ...weg,'Gefilmt wird davon nur die Zeit von '+M('t='+N(a0))+' bis '+M('t='+N(b0))+'. Berechne diesen Abstand:',M((pos?'t_2-'+N(grenze):N(grenze)+'-t_1')+'='+N(b0)+'-'+N(a0)+'='+N(b0-a0))+' s'),tip:'Wann ist die Höhe erreicht, wann läuft die Kamera?'};
    }
    case 'H11':{
      // Basis: Quadrat. Standard: feste Differenz der Seiten. Experte: gleich breiter Rahmen um ein Bild.
      const lines=[];
      if(l===0){
        const s=int(3,15);giv.s=s;
        return {...out('Ein Quadrat mit der Seitenlänge '+M('x')+' hat einen Flächeninhalt von '+s*s+' cm². Stelle eine Gleichung auf und bestimme '+M('x')+'.',s,M('x^2='+s*s+'\\quad | \\sqrt{\\phantom{x}}'),M('x_1='+s+',\\quad x_2=-'+s),'Eine Länge ist positiv. Die Seiten sind '+s+' cm lang.'),tip:'Wie berechnest du die Fläche eines Quadrats?'};
      }
      if(l===2){
        // Die Summe beider Seiten ist durch 4 teilbar, dann steht unter der Wurzel eine Quadratzahl.
        const [B,H]=pick([[10,14],[12,16],[12,20],[15,25],[16,20],[18,26],[18,30],[24,28],[24,32]]),x=int(1,4),F=(B+2*x)*(H+2*x);
        Object.assign(giv,{B,H,x,F});pq(4,2*(B+H),B*H-F,lines);
        return {...out('Ein Bild ist '+B+' cm breit und '+H+' cm hoch. Es bekommt einen Rahmen, der überall gleich breit ist. Bild und Rahmen haben zusammen einen Flächeninhalt von '+F+' cm². Wie breit ist der Rahmen?',x,
          'Breite des Rahmens: '+M('x')+'. Er kommt an jeder Seite dazu, also zweimal je Richtung:',M('('+B+'+2x)('+H+'+2x)='+F),M(B*H+'+'+2*(B+H)+'x+4x^2='+F+'\\quad | -'+F),...lines,'Nur die positive Lösung passt. Der Rahmen ist '+x+' cm breit.'),tip:'Um wie viel wird das Bild mit dem Rahmen breiter?'};
      }
      pq(1,k,-n*(n+k),lines);
      return out('Ein Rechteck hat einen Flächeninhalt von '+n*(n+k)+' cm². Eine Seite ist '+k+' cm länger als die andere. Wie lang sind die beiden Seiten?',[n,n+k],'Kürzere Seite '+M('x')+', längere Seite '+M('x+'+k)+':',M('x(x+'+k+')='+n*(n+k)),...lines,'Nur positive Längen: '+n+' cm und '+(n+k)+' cm.');
    }
    case 'H12':{
      // Basis: Term der Fläche gegeben. Standard: selbst aufstellen. Experte: Trennzaun und nur ganze Meter.
      const w=2*n+k;
      if(l===0)return {...out('Mit '+4*w+' m Zaun wird ein rechteckiges Beet an einer Mauer eingezäunt. An der Mauer ist kein Zaun nötig. Das Beet reicht '+M('x')+' Meter von der Mauer weg. Seine Fläche in m² ist\n'+M('A(x)='+sp(-2,w,2*w*w))+'.\nWie groß ist die Fläche höchstens? Wie lang sind dann die Seiten?',[w,2*w,2*w*w],
        'Die größte Fläche steht am Scheitelpunkt:',M(pt(w,2*w*w,'S')),'Das Beet reicht '+w+' m von der Mauer weg. Zwei Seiten sind so lang. Für die dritte bleiben:',M(4*w+'-2\\cdot '+w+'='+2*w)+' m','Die Seiten sind '+w+' m und '+2*w+' m lang, die Fläche ist höchstens '+2*w*w+' m².'),tip:'Welcher Punkt der Parabel gehört zur größten Fläche?'};
      if(l===2){
        const Z=pick([20,22,26,28,32,34,38,40,44,46,50,52,56,58,62,64]),u=Math.floor(Z/6),F=x=>x*(Z-3*x),x=F(u)>F(u+1)?u:u+1,A=v=>M('A('+v+')='+v+'\\cdot('+Z+'-'+3*v+')='+F(v));
        Object.assign(giv,{Z,x});
        return {...out('An einer Mauer wird ein rechteckiges Gehege eingezäunt. Ein weiterer Zaun, der von der Mauer weg verläuft, teilt es in zwei Teile. An der Mauer ist kein Zaun nötig. Insgesamt gibt es '+Z+' m Zaun, und alle Längen sollen ganze Meter sein. Bei welchen Seitenlängen ist die Fläche am größten?',[x,Z-3*x,F(x)],
          'Drei Zäune sind '+M('x')+' lang, der vierte '+M(Z+'-3x')+':',M('A(x)=x\\cdot('+Z+'-3x)'),'Die Fläche ist null bei '+M('x=0')+' und bei '+M('x=\\frac{'+Z+'}{3}')+'. Der Scheitelpunkt liegt genau dazwischen:',M('x=\\frac{'+Z+'}{6}\\approx '+N(+(Z/6).toFixed(1))),'Vergleiche die ganzen Zahlen daneben:',A(u),A(u+1),
          'Vierter Zaun: '+M(Z+'-3\\cdot '+x+'='+(Z-3*x)),x+' m mal '+(Z-3*x)+' m, die Fläche ist '+F(x)+' m².'),tip:'Wie viele Zäune sind gleich lang?'};
      }
      return out('Mit '+4*w+' m Zaun soll ein rechteckiges Beet an einer Mauer eingezäunt werden. An der Mauer ist kein Zaun nötig. Bei welchen Seitenlängen ist die Fläche am größten?',[w,2*w,2*w*w],'Zwei Seiten sind '+M('x')+' lang, die dritte '+M(4*w+'-2x')+'.',M('0<x<'+2*w),M('A(x)=x\\cdot('+4*w+'-2x)'),M('=-2x^2+'+4*w+'x'),M('=-2(x^2-'+2*w+'x)'),M('=-2((x-'+w+')^2-'+w*w+')'),M('='+sp(-2,w,2*w*w)),M(pt(w,2*w*w,'S')),'Dritte Seite: '+M(4*w+'-2\\cdot '+w+'='+2*w),w+' m mal '+2*w+' m, maximal '+2*w*w+' m².');
    }
    case 'I04':{
      // Basis: am Bild. Standard: Gegenbeispiel auswählen und nachrechnen. Experte: allgemein zeigen.
      if(!l){
        const hoch=A<0,z=V+(pos?int(0,1):-int(1,2))*(hoch?1:-1),rel=hoch?'\\le ':'\\ge ',art=hoch?'höchste':'tiefste';
        Object.assign(giv,{z});
        return {...grid(out('Das Bild zeigt den Graphen von '+M('f')+'. Gilt '+M('f(x)'+rel+N(z))+' für alle '+M('x')+'? Begründe mit dem Bild.',!!pos,'Der '+art+' Punkt ist '+M(pt(U,V,'S'))+'.',
          pos?'Ja. Kein Funktionswert ist '+(hoch?'größer':'kleiner')+' als '+M(V)+(z===V?'.':', also auch keiner '+(hoch?'größer':'kleiner')+' als '+M(z)+'.'):'Nein. Bei '+M('x='+U)+' ist der Funktionswert '+M(V)+', und das ist '+(hoch?'größer':'kleiner')+' als '+M(z)+'.'),[[A,U,V]],[[U,V]]),tip:'Welcher Punkt des Graphen liegt am '+(hoch?'höchsten':'tiefsten')+'?'};
      }
      const Q=int(1,9),z2=pick([1,4,9,16]),w2=Math.sqrt(z2),g=int(1,9);
      if(l===1){
        // Drei Funktionen: eine bestätigt die Behauptung, für eine gilt die Bedingung nicht, eine widerlegt sie.
        const x1=int(1,3),x2=x1+int(1,3),t=sign(),b1=-t*(x1+x2),c1=x1*x2,k1=int(1,3)*sign(),k2=int(1,3)*sign();
        const [satz,frage,ok,egal,gegen,W]=pick([
          ['Jede nach oben geöffnete Parabel hat zwei Nullstellen.','nach oben geöffnet',[1,0,-z2,'hat zwei Nullstellen, '+M('x_1='+w2)+' und '+M('x_2='+-w2)+'. Sie passt zur Behauptung.'],[-1,0,-g,'ist nach unten geöffnet. Über sie sagt die Behauptung nichts.'],[1,0,Q,'ist nach oben geöffnet und hat den Scheitelpunkt '+M(pt(0,Q,'S'))+'. Er liegt über der x-Achse, also gibt es keine Nullstelle.']],
          ['Jede nach unten geöffnete Parabel hat zwei Nullstellen.','nach unten geöffnet',[-1,0,z2,'hat zwei Nullstellen, '+M('x_1='+w2)+' und '+M('x_2='+-w2)+'. Sie passt zur Behauptung.'],[1,0,g,'ist nach oben geöffnet. Über sie sagt die Behauptung nichts.'],[-1,0,-Q,'ist nach unten geöffnet und hat den Scheitelpunkt '+M(pt(0,-Q,'S'))+'. Er liegt unter der x-Achse, also gibt es keine Nullstelle.']],
          ['Ist die Zahl ohne '+M('x')+' positiv, dann hat die Parabel keine Nullstelle.','positiv',[1,0,Q,'hat keine Nullstelle, denn '+M('x^2+'+Q)+' ist immer positiv. Sie passt zur Behauptung.'],[1,0,-z2,'hat die negative Zahl '+M(-z2)+'. Über sie sagt die Behauptung nichts.'],[1,b1,c1,'hat die positive Zahl '+M(c1)+'. Trotzdem ist '+M(t*x1)+' eine Nullstelle: '+M(par(t*x1)+'^2'+(b1<0?'-':'+')+Math.abs(b1)+'\\cdot '+par(t*x1)+'+'+c1+'=0')+'.']],
          ['Ist '+M('a')+' größer als '+M('1')+', dann ist die Parabel breiter als die Normalparabel.','größer',[.5,0,0,'ist breiter als die Normalparabel, aber '+M('a=0{,}5')+' ist nicht größer als '+M('1')+'. Über sie sagt die Behauptung nichts.'],[.25,0,0,'ist breiter als die Normalparabel, aber '+M('a=0{,}25')+' ist nicht größer als '+M('1')+'. Über sie sagt die Behauptung nichts.'],[x2,0,0,'hat '+M('a='+x2)+'. Bei '+M('x=1')+' ist sie schon '+M(x2)+' hoch, die Normalparabel nur '+M('1')+'. Sie ist also schmaler.']],
          ['Liegt der Scheitelpunkt unter der x-Achse, dann hat die Parabel zwei Nullstellen.','unter',[1,k1,-z2,'hat zwei Nullstellen, '+M('x_1='+N(k1+w2))+' und '+M('x_2='+N(k1-w2))+'. Sie passt zur Behauptung.',1],[1,k2,g,'hat den Scheitelpunkt '+M(pt(k2,g,'S'))+' über der x-Achse. Über sie sagt die Behauptung nichts.',1],[-1,k1,-Q,'hat den Scheitelpunkt '+M(pt(k1,-Q,'S'))+' unter der x-Achse. Sie ist nach unten geöffnet, also gibt es keine Nullstelle.',1]]]);
        const drei=[ok,egal,gegen],folge=pick([[0,1,2],[0,2,1],[1,0,2],[1,2,0],[2,0,1],[2,1,0]]),namen=['f','g','h'],i=folge.indexOf(2),term=v=>v[4]?sp(v[0],v[1],v[2]):nf(v[0],v[1],v[2]);
        Object.assign(giv,{satz,frage});
        return {...out('Die folgende Behauptung ist falsch: „'+satz+'“\nWelche dieser Funktionen ist ein Gegenbeispiel? Begründe.\n'+folge.map((j,r)=>eq(term(drei[j]),namen[r])).join('\n'),namen[i],
          ...folge.map((j,r)=>'Die Parabel von '+M(namen[r])+' '+drei[j][3]),'Das Gegenbeispiel ist '+M(namen[i])+'.'),tip:'Für welche Funktionen gilt der erste Teil der Behauptung?'};
      }
      const art=int(0,3),a2=pick([2,3,4,5,-2,-3,.5,-.5]),D=int(1,6)*sign(),E=int(1,9);
      Object.assign(giv,{art});
      if(!art)return {...out('Die Parabeln zu '+M('f(x)='+N(a2)+'x^2+bx+c')+' und '+M('g(x)='+N(a2)+'x^2+rx+s')+' sind verschieden. Zeige: Sie haben höchstens einen gemeinsamen Punkt.',[a2],'Setze beide Terme gleich:',M('f(x)=g(x)'),M(N(a2)+'x^2+bx+c='+N(a2)+'x^2+rx+s'+strich(weg(a2)+'x^2')),M('bx+c=rx+s'+strich('-rx-c')),M('(b-r)x=s-c'),
        'Fall 1: '+M('b\\ne r')+'. Dann kannst du durch '+M('b-r')+' teilen. Es gibt genau eine Lösung.','Fall 2: '+M('b=r')+'. Dann ist '+M('c\\ne s')+', weil die Parabeln verschieden sind. Links steht null, rechts nicht. Es gibt keine Lösung.','Also haben sie höchstens einen gemeinsamen Punkt.'),tip:'Was fällt beim Gleichsetzen weg?'};
      if(art===1){
        const e2=E*sign(),r=x=>N(a2)+'\\cdot '+x+'^2'+addN(e2);
        return {...out('Für die Funktion gilt '+M('f(x)='+sp(a2,D,e2))+'. Zeige: An den Stellen '+M(D+'+t')+' und '+M(D+'-t')+' hat '+M('f')+' für jede Zahl '+M('t')+' denselben Funktionswert.',[a2,D,e2],'Setze beide Stellen ein:',M('f('+D+'+t)='+N(a2)+'('+D+'+t'+addN(-D)+')^2'+addN(e2)),M('='+N(a2)+'t^2'+addN(e2)),M('f('+D+'-t)='+N(a2)+'('+D+'-t'+addN(-D)+')^2'+addN(e2)),M('='+r('(-t)')),M('='+N(a2)+'t^2'+addN(e2)),
          'Beide Ergebnisse sind gleich, egal welche Zahl '+M('t')+' ist.','Der Graph ist also symmetrisch zur Geraden '+M('x='+D)+'.'),tip:'Was bleibt in der Klammer übrig?'};
      }
      if(art===2)return {...out('Für die Funktion gilt '+M('f(x)=x^2+px-'+E)+'. Zeige: '+M('f')+' hat für jede Zahl '+M('p')+' zwei Nullstellen.',[E],'Setze in die pq-Formel ein. Hier ist '+M('q=-'+E)+':',M('x_{1;2}=-\\frac{p}{2}\\pm\\sqrt{\\left(\\frac{p}{2}\\right)^2+'+E+'}'),
        M('\\left(\\frac{p}{2}\\right)^2')+' ist ein Quadrat und nie negativ. Unter der Wurzel steht also mindestens '+M(E)+'.','Die Wurzel ist immer größer als null. Mit '+M('+')+' und '+M('-')+' kommen zwei verschiedene Lösungen heraus.'),tip:'Was steht in der pq-Formel unter der Wurzel?'};
      const c2=D*D+E;
      return {...out('Für die Funktion gilt '+M('f(x)='+nf(1,-2*D,c2))+'. Zeige: '+M('f(x)')+' ist für jede Zahl '+M('x')+' positiv.',[D,E],'Bringe den Term in die Scheitelpunktform:',M('f(x)=x^2'+addN(-2*D)+'x+'+D*D+'-'+D*D+'+'+c2),eq(sp(1,D,E)),'Ein Quadrat ist nie negativ, also ist '+M('(x'+addN(-D)+')^2\\ge 0')+'.','Deshalb ist '+M('f(x)')+' immer mindestens '+M(E)+' und damit positiv.'),tip:'Welche Form zeigt dir den kleinsten Wert?'};
    }
    default:throw Error(typ);
  }
}

return vertiefung;
}
if(typeof module!=='undefined')module.exports=neueAufgaben;
