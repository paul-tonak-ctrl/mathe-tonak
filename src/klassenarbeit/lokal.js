/* Private Fassung auf dem eigenen Rechner (node serve.js), kommt nie auf die Website: Die Anfrage geht über serve.js an OpenRouter, der Key bleibt dort */
LOKAL = /(^|\.)localhost$/.test(location.hostname);
if (LOKAL) $('kiName').textContent = 'OpenRouter';
const alsUrl = b => new Promise((ok, nein) => { const r = new FileReader(); r.onload = () => ok(r.result); r.onerror = nein; r.readAsDataURL(b); });
openrouter = async (auftrag, bilder, signal) => {
  const a = await fetch('/api/foto', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ auftrag, bilder: await Promise.all(bilder.map(alsUrl)) }), signal }), j = await a.json();
  if (!a.ok) throw { text: j.fehler }; return j;
};
