// Exakte Potenzen bei Blättern ohne Rechner. Bei Messwerten erst am Schluss runden.
function neueAufgaben({M,N,num,term,sign,lead,exp,point,calc,pct,mul,strich,durch,weg,lg,groesser}){
return function vertiefung(R,typ,l,tr){
  const {int,pick}=R, n=int(2,15+l), k=int(1,3+l);
  const a=8*n,b=pick([[2,.5],[1.5,2,.5],[.5,1.25,1.5,2]][l]), c=R.sign()*k;
  const m=int(2,5), j=l+1, z=int(1,typ==='F13'?3:4);
  const f=x=>a*b**x, F=M(term(a,b)), giv={a,b,c,n,k,m,z,tr};
  const out=(q,ans,...sol)=>({typ,l,q,ans,sol,giv,extraTask:true});
  const grid=(t,curves,points,opts={})=>({...t,graph:{mode:'extra',curves,points,...opts}});
  const table=(t,xs,ys)=>({...t,table:{xs,ys,hidden:[]}});
  const log=(B,x)=>'\\log_{'+N(B)+'}('+N(x)+')';
  const power=(B,x)=>exp(B,String(x)), ratio=(x,y)=>'\\frac{'+N(x)+'}{'+N(y)+'}';
  const p=power(m,z), u=m**z, w=m**j, A=n*100;
  const period=j+int(1,8);giv.period=period;
  const lines=(x,y)=>[M('b='+ratio(y,x)+'='+N(y/x)),M('a='+N(x))];
  const val=(x)=>M('f('+x+')='+N(f(x)));
  switch(typ){
    case 'B11':{
      const rate=tr?n:l===0?10:25, B=1+rate/100,capital=tr?A:n*[100,64,256][l],t=j+1,end=capital*B**t;
      return out(capital+' € werden zu '+rate+' % Zinsen pro Jahr angelegt. Die Zinsen werden jedes Jahr gutgeschrieben. Berechne das Endkapital und die gesamten Zinsen nach '+t+' Jahren.',[end,end-capital],
        M('b='+N(B)),calc('K='+capital+mul+power(B,t),end)+' €',calc('Z=K-'+capital,end-capital)+' €');
    }
    case 'B12':{
      const row=n+j, col=['C','D','E'][l],B=1+(l===2?-1:1)*n/100;
      return out('In einer Tabellenkalkulation steht in Zelle B'+row+' der Wert '+A+' und in '+col+'2 der Faktor '+num(B)+'. In B'+(row+1)+' soll der nächste Wert stehen. Gib eine Formel an, die man nach unten kopieren kann. Welcher Wert steht dann in B'+(row+2)+'?',A*B**2,
        'Faktor mit absolutem Bezug festhalten.','=B'+row+'*＄'+col+'＄2',calc('B_{'+(row+2)+'}='+A+mul+power(B,2),A*B**2));
    }
    case 'C01':{
      const terms=R.shuffle([term(n,b,l?c:0).slice(5),n+'x^'+m+sign(l?c:0),l===2?'('+n+'x)^2':n+'x']);
      return out('Welcher Term ist exponentiell? Begründe.\n'+terms.map(M).join(', '),b,'Nur bei '+M(term(n,b,l?c:0))+' steht x im Exponenten einer festen Basis.',M('b='+N(b)));
    }
    case 'C09':{
      const B=l===0?2:l===1?1.5:1.25,y=int(1,3),up=int(0,1),base=up?B:1/B;
      giv.up=up;const X=up?[0,1,2]:[-2,-1,0], Y=X.map(x=>y*base**x);
      const opts=[M(term(y,B)),M('g(x)='+lead(y)+power(B,'-x'))];
      return grid(table(out('Welcher Term gehört zur Tabelle? Ordne dann beiden Termen ihren Graphen zu. Graph A ist durchgezogen, Graph B gestrichelt.\n'+opts.join(', '),[y,base],M('a='+y),'Die Tabelle '+(up?'steigt und gehört zu f.':'fällt und gehört zu g.'),'A gehört zu '+(c>0?'f, B zu g.':'g, B zu f.')),X,Y),
        (c>0?[B,1/B]:[1/B,B]).map(v=>['exp',y,v,0]),X.map((x,i)=>[x,Y[i]]),{maxY:12});
    }
    case 'C10':{
      const x=j+int(0,3),v=m**x,y=x**m;giv.x=x;
      return out('Vergleiche die beiden Funktionswerte an der Stelle '+M('x='+x)+'. Um welche Arten von Funktionen handelt es sich?\n'+M('f(x)='+power(m,'x'))+', '+M('g(x)=x^{'+m+'}'),[v,y],
        'f exponentiell, g Potenzfunktion.',M('f('+x+')='+v),M('g('+x+')='+y),M('f('+x+')'+(v===y?'=':v>y?'>':'<')+'g('+x+')'));
    }
    case 'C11':{
      /* Basis: linear oder exponentiell, „antiproportional“ erst ab Standard (Paul, 26.12.2026). ans: true, wenn die Abnahme nicht exponentiell ist */
      const nicht=c>0,X=l?[1,2,3,4]:[0,1,2,3],u=l?24*n*j:8*n,Y=X.map((x,i)=>!nicht?u/2**i:l?u/x:2*n*(4+k-x));
      const Q=Y.slice(1).map((y,i)=>calc(ratio(y,Y[i]),y/Y[i])),und=a=>a.slice(0,-1).join(', ')+' und '+a.at(-1),D='Differenzen: '+und(Y.slice(1).map((y,i)=>num(y-Y[i])));
      return table(out('Nehmen die $y$-Werte in der Wertetabelle '+(l?'exponentiell oder antiproportional':'linear oder exponentiell')+' ab? Begründe.',nicht,
        ...l?[]:[D+(nicht?'':'. Sie sind verschieden.')],...nicht&&!l?[]:['Quotienten:',...Q],
        ...nicht&&l?['Die Quotienten sind verschieden. Berechne $x\\cdot y$:',...X.map((x,i)=>M(x+mul+Y[i]+'='+u))]:[],
        !nicht?'Die Quotienten sind gleich. Die Werte nehmen exponentiell ab.':l?'Die Produkte sind gleich. Die Werte nehmen antiproportional ab.':'Die Differenzen sind gleich. Die Werte nehmen linear ab.'),X,Y);
    }
    case 'D06':case 'D07':case 'D08':case 'D09':case 'D10':{
      const B=typ==='D09'?m:typ==='D08'&&b>1?2:b, original=M(term(n,B)), shift=typ==='D08'?Math.sign(c)*j:0;
      const s=c===1?2:c,A=typ==='D06'?n*s:typ==='D08'?n*B**shift:n, C=typ==='D07'?c:0;
      const base=typ==='D09'?1/m:typ==='D10'?B**(j+1):B;
      const instruction={D06:'Multipliziere alle Funktionswerte mit '+num(s)+'. Beschreibe die Wirkung.',D07:'Verschiebe um '+k+' nach '+(c>0?'oben':'unten')+'. Gib auch die Asymptote an.',D08:'Ersetze x durch '+M('x'+sign(shift))+'. Schreibe die Verschiebung als Faktor.',D09:'Spiegle an der y-Achse. Gib die neue Basis an.',D10:'Ersetze x durch '+M((j+1)+'x')+'. Bestimme Basis und horizontale Streckung.'}[typ];
      const step={D06:(s<0?'Der Graph wird an der x-Achse gespiegelt. ':'')+(s===-1?'Gestreckt wird er nicht.':(s<0?'Er':'Der Graph')+' wird in y-Richtung mit dem Faktor '+num(Math.abs(s))+' gestreckt.'),D07:'Asymptote '+M('y='+C),D08:M(power(B,'x'+sign(shift))+'='+power(B,shift)+mul+power(B,'x')),D09:M(power(m,'-x')+'=(\\frac1{'+m+'})^x'),D10:M('b='+power(B,j+1)+'='+N(base))+', Streckfaktor '+M('\\frac1{'+(j+1)+'}')}[typ];
      return out(original+'. '+instruction,[A,base,C],step,typ==='D09'?M('g(x)='+lead(n)+'(\\frac1{'+m+'})^x'):M(term(A,base,C).replace('f(','g(')));
    }
    case 'D12':return out('Mit welchem Faktor ändert sich der Funktionswert in '+(j+k)+' Schritten? Weise ihn allgemein nach.\n'+F,b**(j+k),M('\\frac{f(x+'+(j+k)+')}{f(x)}=\\frac{'+power(b,'x+'+(j+k))+'}{'+power(b,'x')+'}'),M('='+power(b,j+k)));
    case 'E03':return out('Der Graph geht durch '+point(j,f(j),'P')+'. Bestimme die Basis '+M('b')+'.\n'+M('f(x)='+a+mul+'b^x'),b,M('b^{'+j+'}='+ratio(f(j),a)+'='+N(b**j)),M('b='+N(b)));
    case 'E05':case 'E06':case 'E07':{
      const C=typ==='E05'?0:c,y=a+C,Y=f(1)+C,v=f(j+1)+(c>0?0:1);
      const q='Der Graph einer Exponentialfunktion geht durch '+point(0,y,'P')+' und '+point(1,Y,'Q')+'. ';
      if(typ==='E05')return out(q+'Er ist nicht verschoben. Liegt auch '+point(j+1,v,'R')+' darauf?',v===f(j+1),...lines(a,f(1)),F,val(j+1),v===f(j+1)?'Ja.':'Nein.');
      const known=typ==='E07';
      return out(q+(known?'Die Basis ist '+num(b):'Die Asymptote ist '+M('y='+C))+'. Bestimme die Funktionsgleichung.',[a,b,C],
        ...known?[M('a+c='+N(y)),M(N(b)+'a+c='+N(Y)),...b===2?[]:[M(N(b-1)+'a='+N(Y-y))],M('a='+a+',\\ c='+C)]:['Verschiebung abziehen: '+num(a)+' und '+num(f(1))+'.',...lines(a,f(1))],M(term(a,b,C)));
    }
    case 'E08':return out(F+' beschreibt den Bestand nach '+M('x')+' Stunden. Die Zeit soll erst '+j+' h später ab null gezählt werden. Gib den neuen Term an.',[f(j),b],val(j),'Der Faktor bleibt '+num(b)+'.',M(term(f(j),b).replace('f(','g(')));
    case 'F06':{
      const div=l===1||l===2&&c<0;
      return out('Fasse zusammen und berechne.\n'+M(log(m,u)+(div?'-':'+')+log(m,w)),div?z-j:z+j,M(div?'\\log_{'+m+'}('+ratio(u,w)+')':log(m,u*w)),M('='+z+(div?'-':'+')+j+'='+N(div?z-j:z+j)));
    }
    case 'F07':return out('Löse durch Basisangleichung.\n'+M(power(m*m,'x'+sign(c))+'='+power(m,2*z)),z-c,M(power(m,'2(x'+sign(c)+')')+'='+power(m,2*z)),M('2(x'+sign(c)+')='+2*z),M('x='+N(z-c)));
    case 'F09':case 'F10':{
      const target=typ==='F10'&&c<0?(k%2?0:-u):u;
      return out(M(term(n,m,-n*target))+'. '+(typ==='F10'?'Prüfe, ob die Funktion eine Nullstelle hat. Berechne sie, falls es sie gibt.':'Berechne die Nullstelle.'),target>0?z:null,M('0='+lead(n)+power(m,'x')+sign(-n*target)),M(power(m,'x')+'='+N(target)),...target>0?[M('x='+log(m,u)+'='+z),...typ==='F10'?['Es gibt genau eine Nullstelle.']:[]]:[groesser(m)+' Es gibt also keine Nullstelle.']);
    }
    case 'F11':{
      const div=l===1||l===2&&c<0;
      const s=div&&c===j?-c:c;   // gleiche Exponenten ergäben nur die Zahl 1
      return out('Vereinfache zu einer Potenz.\n'+M(power(m,'x'+sign(s))+(div?' : ':mul)+power(m,'x+'+j)),div?[0,s-j]:[2,s+j],M('x'+sign(s)+(div?'-':'+')+'(x+'+j+')='+ (div?N(s-j):'2x'+sign(s+j))),M(power(m,div?s-j:'2x'+sign(s+j))));
    }
    case 'F12':return out('Löse durch Ausklammern.\n'+M(power(m,'x+'+j)+'+'+power(m,'x')+'='+(w+1)*u),z,
      'Zerlege die größere Potenz:\n'+M(power(m,'x+'+j)+'='+power(m,'x')+mul+power(m,j)+'='+power(m,'x')+mul+w),
      'Setze das ein:\n'+M(power(m,'x')+mul+w+'+'+power(m,'x')+'='+(w+1)*u),
      'Jetzt steckt '+M(power(m,'x'))+' in beiden Summanden:\n'+M(power(m,'x')+mul+w+'+'+power(m,'x')+mul+'1='+(w+1)*u),
      'Klammere '+M(power(m,'x'))+' aus:\n'+M(power(m,'x')+mul+'('+w+'+1)='+(w+1)*u),
      M(power(m,'x')+mul+(w+1)+'='+(w+1)*u+durch(w+1)),M(power(m,'x')+'='+u+lg(m)),M('x='+log(m,u)+'='+z)+', denn '+M(p+'='+u)+'.');
    case 'F13':{
      const v=l===2&&c<0?-1:1,mid=(u+v)/2;
      return out('Löse durch Substitution.\n'+M('0='+power(m,'2x')+sign(-u-v)+mul+power(m,'x')+sign(u*v)),v>0?[z,0]:[z],M('u='+power(m,'x')),M('0=u^2'+sign(-u-v).replace(/^-1$/,'-')+'u'+sign(u*v)),...[['+',u],['-',v]].map(([o,w],i)=>M('u_'+(i+1)+'='+N(mid)+o+'\\sqrt{'+N(mid*mid-u*v)+'}='+w)),'Setze für $u$ wieder '+M(power(m,'x'))+' ein:',M(power(m,'x')+'='+u+lg(m)),M('x_1='+z),...v>0?[M(power(m,'x')+'=1'+lg(m)),M('x_2=0')]:[groesser(m)+' Deshalb hat '+M(power(m,'x')+'=-1')+' keine Lösung.']);
    }
    case 'F14':case 'G10':{
      const t=typ==='G10',B=l===2?1.5:2,D=B*2,T=n*2**z;
      return out(t?'Zwei Bestände werden nach '+M('x')+' Tagen durch diese Funktionen beschrieben:\n'+M(term(n,D))+'\n'+M(term(T,B).replace('f(','g('))+'.\nNach wie vielen Tagen sind sie gleich groß? Wie groß sind sie dann?':'Löse '+M(lead(n)+power(D,'x')+'='+lead(T)+power(B,'x'))+'.',t?[z,n*D**z]:z,
        ...t?[M('f(x)=g(x)')]:[],M(lead(n)+power(D,'x')+'='+lead(T)+power(B,'x')+durch(n)),M(power(D,'x')+'='+2**z+mul+power(B,'x')+strich(':'+power(B,'x'))),M('\\frac{'+power(D,'x')+'}{'+power(B,'x')+'}='+2**z),M('\\left('+ratio(D,B)+'\\right)^{x}='+2**z),M(power(2,'x')+'='+2**z+lg(2)),M('x='+log(2,2**z)+'='+z),...t?[M('f('+z+')='+n+mul+power(D,z)+'='+N(n*D**z)),'Nach '+z+(z===1?' Tag':' Tagen')+' sind beide Bestände gleich groß.']:[]);
    }
    case 'G03':case 'G06':{
      const B=c>0?2:.5,T=typ==='G06'?period:n,rate=100*(B**(1/T)-1);
      const stoff=B<1,q=stoff?'Die Halbwertszeit eines Stoffs beträgt '+T+' h. ':'Die Verdopplungszeit einer Bakterienkultur beträgt '+T+' h. ';
      if(typ==='G03')return out(q+'Zu Beginn sind es '+A+' mg. Stelle die Funktionsgleichung für die Menge nach '+M('x')+' Stunden auf. Berechne dann die Menge nach '+j*T+' Stunden.',[A,T,B,A*B**j],M('f(x)='+A+mul+power(B,'x/'+T)),M('f('+j*T+')='+A+mul+power(B,j)+'='+N(A*B**j))+' mg');
      const w='\\sqrt'+(T===2?'':'['+T+']')+'{'+N(B)+'}',b1=B**(1/T),g=v=>N(Math.round(v*1e4)/1e4);
      const vor=(stoff?'Nach '+T+' h ist noch die Hälfte da. ':'Nach '+T+' h ist doppelt so viel da. ')+'Der Wachstumsfaktor für '+T+' h ist also '+num(B)+':';
      if(!tr)return out(q+'Mit welchem Wachstumsfaktor '+(stoff?'nimmt die Menge pro Stunde ab':'wächst sie pro Stunde')+'? Schreibe ihn als Wurzel.',rate,vor,M('b^{'+T+'}='+N(B)+'\\quad | \\sqrt'+(T===2?'':'['+T+']')+'{\\phantom{x}}'),M('b='+w),'Das ist der Wachstumsfaktor für eine Stunde.');
      return out(q+'Um wie viel Prozent '+(stoff?'nimmt die Menge pro Stunde ab':'nimmt ihre Masse pro Stunde zu')+'? Runde auf zwei Nachkommastellen.',rate,vor,M('b^{'+T+'}='+N(B)+'\\quad | \\sqrt'+(T===2?'':'['+T+']')+'{\\phantom{x}}'),M('b='+w+'\\approx '+g(b1)),M(g(b1)+'-1='+g(b1-1)),(stoff?'Die Menge':'Die Masse')+' nimmt pro Stunde um rund '+pct(Math.round(Math.abs(rate)*100)/100)+(stoff?' ab.':' zu.'));
    }
    case 'G04':case 'G05':{
      const up=typ==='G04',target=up?2:.5,dauer=tr?k:n;
      const B=tr?1+(up?1:-1)*n*j/100:target**(l?2:1);
      const anteil=Math.abs(B-1),zeit=dauer*Math.log(target)/Math.log(B);
      const name=up?'Verdopplungszeit':'Halbwertszeit';
      const frage='Ein Bestand '+(up?'wächst':'sinkt')+' exponentiell. In '+dauer+' h '+(up?'nimmt er um ':'verliert er ')+pct(100*anteil)+(up?' zu.':' seines Wertes.')+' Berechne die '+name+'.';
      const perioden=dauer===1?'t':'\\frac{t}{'+dauer+'}';
      const L=log(B,target);
      const weg=[
        'Faktor für '+dauer+' h: '+M('b=1'+(up?'+':'-')+N(anteil)+'='+N(B)),
        'In '+M('t')+' Stunden vergehen '+M(perioden)+' Zeitabschnitte von je '+dauer+' h.',
        up?'Der Bestand soll doppelt so groß sein.':'Gesucht ist die Zeit, nach der noch 50 % übrig sind.',
        M(power(B,perioden)+'='+N(target)),
        'Bestimme den Exponenten mit dem Logarithmus.',
        M(perioden+'='+L)
      ];
      if(dauer!==1)weg.push(M('t='+dauer+mul+L));
      if(tr)weg.push(calc('t='+(dauer===1?'':dauer+mul)+'\\frac{\\ln('+N(target)+')}{\\ln('+N(B)+')}',zeit)+' h');
      else weg.push('Denn '+M(power(B,N(zeit/dauer))+'='+N(target))+'.');
      weg.push('Die '+name+' beträgt '+(Math.abs(zeit-Math.round(zeit*100)/100)>1e-8?'rund ':'')+M(N(Math.round(zeit*100)/100)+'\\,\\mathrm{h}')+'.');
      return out(frage,zeit,...weg);
    }
    case 'G08':{
      const periods=z,percent=tr&&l?5*n:100*.5**periods,t=n*Math.log2(100/percent);
      return out('Ein Stoff hat eine Halbwertszeit von '+n+' Jahren. In einer Probe sind noch '+pct(percent)+' der Anfangsmenge übrig. Wie alt ist die Probe?',t,M(power(.5,'t/'+n)+'='+N(percent/100)),calc('t='+n+mul+log(.5,percent/100),t)+' Jahre');
    }
    case 'G11':{
      const t=j+1,L=a+n*t;
      return out('Zwei Bakterienkulturen A und B wiegen zu Beginn je '+a+' mg. Kultur A nimmt jeden Tag um '+n+' mg zu, Kultur B jeden Tag um 50 %. Stelle beide Funktionsgleichungen auf. Welche Kultur wiegt nach '+t+' Tagen mehr?',[L,a*1.5**t],M('f(x)='+n+'x+'+a),M(term(a,1.5).replace('f(','g(')),M('f('+t+')='+L)+' mg',M('g('+t+')='+N(a*1.5**t))+' mg','B ist größer.');
    }
    case 'G12':{
      const x=l+1,B=c>0?2:.5,t=c>0?x:-x,C=int(-1,5),slope=(2**x-1)/t;
      return grid(out('Lies alle Schnittpunkte ab und prüfe sie.\n'+M(term(1,B,C))+'\n'+M('g(x)='+(t<0?'-':'')+(x===1?'':ratio(2**x-1,x))+'x'+sign(1+C)),[[0,1+C],[t,2**x+C]],M('f(0)=g(0)='+(1+C)),M('f('+t+')=g('+t+')='+(2**x+C)),point(0,1+C,'S_1')+', '+point(t,2**x+C,'S_2')),[['exp',1,B,C],['line',slope,1+C]],[[0,1+C],[t,2**x+C]],{maxY:14});
    }
    case 'H01':case 'H03':{
      const L=(v,C)=>'\\log_{'+N(b)+'}\\left(\\frac{'+v+sign(-C)+'}{'+a+'}\\right)';
      const umkehr=(a,b,C)=>['Schreibe $y$ statt $f(x)$ und löse nach $x$ auf:',M('y='+lead(a)+power(b,'x')+sign(C)+(C?weg(C):durch(a))),...C?[M('y'+sign(-C)+'='+lead(a)+power(b,'x')+durch(a))]:[],
        M('\\frac{y'+sign(-C)+'}{'+a+'}='+power(b,'x')+lg(b)),M(L('y',C)+'=x'),'Vertausche $x$ und $y$:',M('y='+L('x',C)),'Die Umkehrfunktion ist '+M('f^{-1}(x)='+L('x',C))+'.','Die Klammer des Logarithmus muss positiv sein: '+M('\\frac{x'+sign(-C)+'}{'+a+'}>0')+'. Der Definitionsbereich ist also '+M('x>'+C)+'.'];
      const C=l?c:0;
      if(typ==='H03')return out('Nenne Definitionsmenge, Wertemenge und Monotonie der Umkehrfunktion.\n'+M(term(a,b,C)),[C,b>1],M('f')+' hat als Funktionswerte alle Zahlen größer als '+num(C)+'. Sie sind die Definitionsmenge der Umkehrfunktion: '+M('D=('+C+';\\infty)'),'In '+M('f')+' darfst du alle reellen Zahlen einsetzen. Sie sind die Wertemenge der Umkehrfunktion: '+M('W=\\mathbb R'),M('f')+' ist streng '+(b>1?'steigend':'fallend')+', also ist auch die Umkehrfunktion streng '+(b>1?'steigend.':'fallend.'));
      return out('Bestimme die Umkehrfunktion und ihren Definitionsbereich.\n'+M(term(a,b,C)),[a,b,C],...umkehr(a,b,C));
    }
    case 'H02':{
      const B=c>0?2:.5,C=int(-2,1),A=pick(l===2?[.5,.75,1,1.25]:[.5,1,1.25]),pts=[-1,0,1].map(x=>[A*B**x+C,x]);
      return grid(out('Zeichne den Umkehrgraphen zu '+M(term(A,B,C))+'.',pts,'Vertausche bei jedem Punkt die Koordinaten:',...pts.map(([y,x])=>'Aus '+point(x,y)+' wird '+point(y,x)+'.'),'Die Asymptote ist jetzt senkrecht: '+M('x='+C)),[['exp',A,B,C],['log',A,B,C]],pts,{inverse:true});
    }
    case 'H04':return out('Löse '+M('\\log_{'+m+'}(x'+sign(c)+')='+z)+'.',u-c,M('x'+sign(c)+'='+p),M('x='+N(u-c)),'Probe: Argument '+M(u+'>0')+'.');
    case 'I01':{
      const C=c>0?2:1, X=[0,j,j+j+1],Y=[A,A*2**j,A*2**j*C**(j+1)];
      return table(out('Die Tabelle zeigt einen Bestand nach '+M('x')+' Stunden. Kann er exponentiell gewachsen sein? Begründe mit den Faktoren pro Stunde.',C===2,M('b_1^{'+j+'}='+2**j+',\\ b_1=2'),M('b_2^{'+(j+1)+'}='+C**(j+1)+',\\ b_2='+C),C===2?'Ja, gleiche Faktoren pro Stunde.':'Nein, die Faktoren unterscheiden sich.'),X,Y);
    }
    case 'I02':{
      const X=[0,1,2,3],Y=X.map(x=>a*(l?1.5:2)**x),D=Y.slice(1).map((v,i)=>v-Y[i]);
      return table(out('Berechne, um wie viel der Bestand in jedem Schritt zunimmt. Mit welchem Faktor wachsen diese Zunahmen?',D,'Jeweils neuer minus alter Bestand:',D.map(num).join(', '),M(ratio(D[1],D[0])+'='+ratio(D[2],D[1])+'='+N(D[1]/D[0]))),X,Y);
    }
    case 'I03':{
      const B=l?1.5:2,v=B+(c>0?.01:.05),Y=[A,A*B,A*B*v];
      return table(out('Berechne die Faktoren zwischen benachbarten Werten. Weichen alle höchstens um 0,02 von '+num(B)+' ab?',c>0,M(ratio(Y[1],Y[0])+'='+N(B)),M(ratio(Y[2],Y[1])+'='+N(v)),c>0?'Ja, Abweichung 0,01.':'Nein, Abweichung 0,05.'),[0,1,2],Y);
    }
    case 'I04':case 'I05':{
      const limit=f(j)+c,t=typ==='I04',tage=j+(j===1?' Tag':' Tagen');
      return out('Die Menge eines Stoffs in mg nach '+M('x')+' Tagen soll nach dieser Funktion verlaufen:\n'+F+'.\n'+(t?'Nach '+tage+' misst man '+num(limit)+' mg. Weicht die Vorhersage um höchstens 2 mg davon ab?':'Nach '+tage+' können höchstens '+num(Math.max(.5,limit))+' mg vorhanden sein. Kann die Vorhersage dann stimmen?'),t?k<=2:c>0,val(j),t?'Abweichung '+k+' mg. '+(k<=2?'Ja.':'Nein.'):c>0?'Ja, sie bleibt unter der Grenze.':'Nein, sie überschreitet die verfügbare Menge.');
    }
    case 'I06':return out('Von einem Stoff sind zu Beginn '+A+' mg vorhanden. Zuerst nimmt die Menge '+j+(j===1?' Tag':' Tage')+' lang täglich um 50 % zu, danach '+k+(k===1?' Tag':' Tage')+' lang täglich um 50 % ab. Wie viel Milligramm sind es am Ende?',A*1.5**j*.5**k,M('B_1='+A+mul+power(1.5,j)+'='+N(A*1.5**j))+' mg',M('B_2='+N(A*1.5**j)+mul+power(.5,k)+'='+N(A*1.5**j*.5**k))+' mg');
    default:throw Error(typ);
  }
};
}
if(typeof module!=='undefined')module.exports=neueAufgaben;
