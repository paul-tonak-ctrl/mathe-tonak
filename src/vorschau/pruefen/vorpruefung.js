/* Entscheiden (Paul, 26.12.2026): Paul will wenig Zeit mit dem Bewerten verbringen. Claude prüft jede Aufgabe selbst und legt hier nur vor,
   was allein Paul entscheiden kann (Kern oder Zusatz, zwei gleich gute Wege), höchstens drei Einträge je Thema.
   HINSEHEN[Thema][Typ] = [Stufen (0 Basis, 1 Standard, 2 Experte), eine Frage]. Beantwortetes löschen. Leer ist der Normalfall.
   Pauls Notizen nicht hierher kopieren, das Repository ist öffentlich. */
const HINSEHEN={};
const hinsehen=(t,y,d)=>{const h=HINSEHEN[t.slug]?.[y.id];return h&&h[0].includes(d)?h[1]:''};
if(typeof module!=='undefined')module.exports={HINSEHEN};
