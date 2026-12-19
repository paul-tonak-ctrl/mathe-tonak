/* Animationen mit shared/experiment.js: Knöpfe über dem Blatt; anim.js lädt erst beim ersten Klick. Braucht $, KM, MTH. */
const films=[...$('ani').querySelectorAll('button')];
let script;
function mount(el,i){
  if(!script)script=new Promise((ok,fail)=>{
    const s=document.createElement('script');s.src='anim.js';s.onload=ok;s.onerror=()=>{script=null;s.remove();fail()};document.head.appendChild(s);
  });
  return script.then(()=>{if(el.isConnected)MTA.mount(el,i,KM)});
}
films.forEach((b,i)=>b.onclick=()=>MTH.film({title:b.textContent,anim:el=>mount(el,i)}));
