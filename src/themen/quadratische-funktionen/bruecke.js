// Der Kontrollpunkt der quadratischen Bézierkurve liegt doppelt so hoch wie der Scheitelpunkt.
// Die Skizze nutzt nur Angaben aus der Frage, keine berechneten Randhöhen oder Lösungswerte.
function brueckenSkizze(t){
  const {mitte,halb,hoehe,links,rechts,fahrzeug}=t.bruecke;
  const X=x=>320+260*(x-mitte)/halb;
  const L=X(links),R=X(rechts),H=270*fahrzeug/hoehe,Y=320-H;
  const zahl=n=>String(n).replace('.',',').replace('-','−');
  const kante=(x,w,seite)=>`
    <path d="M${x} ${Y-26}V344" stroke="#ae460e" stroke-width="2" stroke-dasharray="6 5"/>
    <circle cx="${x}" cy="${Y}" r="8" fill="#c8430a" stroke="white" stroke-width="3"/>
    <text x="${x}" y="369">${seite}</text>
    <text x="${x}" y="396">x = ${zahl(w)}</text>`;
  return `<div style="max-width:820px;margin:auto">
    <p>Der Bogen über der Fahrbahn wird durch ${KM(t.q.split('\n')[0])} beschrieben.</p>
    <svg viewBox="0 0 640 410" style="display:block;width:100%;max-height:54dvh;background:#fff" role="img"
      aria-label="Brückenbogen und Fahrzeug von vorn. Die markierten oberen Ecken liegen bei x gleich ${zahl(links)} und ${zahl(rechts)}. Fahrzeughöhe ${zahl(fahrzeug)} Meter.">
      <g font-family="system-ui,sans-serif" text-anchor="middle" font-size="22" fill="#132f51">
        <path d="M60 320 Q320 -220 580 320" stroke="#d8e6f5" stroke-width="20" fill="none"/>
        <path d="M60 320 Q320 -220 580 320" stroke="#164983" stroke-width="5" fill="none"/>
        <text x="320" y="28">Brückenbogen</text>
        <rect x="${L}" y="${Y}" width="${R-L}" height="${H}" rx="1" fill="#c7e9e3" fill-opacity=".72" stroke="#14685b" stroke-width="3"/>
        <path d="M22 320H618" stroke="#354658" stroke-width="5"/>
        <path d="M607 312L620 320L607 328" stroke="#354658" stroke-width="4" fill="none"/>
        <text x="620" y="301" font-style="italic">x</text>
        ${kante(L,links,'links')}${kante(R,rechts,'rechts')}
        <path d="M${(L+R)/2} ${Y}V${Math.min(190,Y-38)}" stroke="#14685b" stroke-width="2"/>
        <text x="${(L+R)/2}" y="${Math.min(180,Y-48)}" font-weight="600" fill="#14685b" stroke="white" stroke-width="6" paint-order="stroke">Höhe ${zahl(fahrzeug)} m</text>
      </g>
    </svg>
    <p>Das grüne Rechteck zeigt den Schwertransport. Die Fahrbahn liegt auf Höhe null. Die Achsen sind unterschiedlich skaliert.</p>
    <p><b>Tipp</b> Setze die beiden markierten x-Werte einzeln in die Gleichung ein. Welche der beiden Höhen entscheidet, ob der Transport durchpasst?</p>
  </div>`;
}
