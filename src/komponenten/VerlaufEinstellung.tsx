import { useState } from 'react'
import { ladeWochenImVerlauf, speichereWochenImVerlauf, WOCHEN_AUSWAHL, type WochenImVerlauf } from '../daten/einstellungen'

export function VerlaufEinstellung() {
  const [auswahl, setAuswahl] = useState(ladeWochenImVerlauf)
  const [fehler, setFehler] = useState(false)

  function waehle(wert: WochenImVerlauf) {
    const gespeichert = speichereWochenImVerlauf(wert)
    setFehler(!gespeichert)
    if (gespeichert) setAuswahl(wert)
  }

  return (
    <>
      <fieldset>
        <legend>Wie viele vergangene Wochen möchtest du sehen?</legend>
        {WOCHEN_AUSWAHL.map((w) => (
          <label key={w} className="wahl">
            <input type="radio" name="wochen-im-verlauf" checked={auswahl === w} onChange={() => waehle(w)} />
            {w === 'alle' ? 'Alle Wochen' : `${w} Wochen`}
          </label>
        ))}
      </fieldset>
      {fehler && <p className="meldung" role="alert">Das Speichern hat nicht geklappt. Vielleicht blockiert dein Browser Websitedaten.</p>}
      <p>Ältere Wochen bleiben gespeichert und zählen weiter für Serie und Abzeichen.</p>
    </>
  )
}
