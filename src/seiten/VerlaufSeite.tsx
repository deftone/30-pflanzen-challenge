import { useLiveQuery } from 'dexie-react-hooks'
import { useState } from 'react'
import { Link } from 'react-router'
import { AbzeichenBereich } from '../komponenten/AbzeichenBereich'
import { Serienstand } from '../komponenten/Serienstand'
import { Strichliste } from '../komponenten/Strichliste'
import { useHeute } from '../komponenten/useHeute'
import { db } from '../daten/db'
import { ladeAbzeichenSichtbar, ladeWochenImVerlauf } from '../daten/einstellungen'
import { formatiereTag, montagVon, plusTage, type Tag } from '../daten/kalender'
import { KATEGORIEN } from '../daten/katalog'
import { ladeVerlauf, type AlteWoche } from '../daten/woche'

export function VerlaufSeite() {
  const montag = montagVon(useHeute())
  // Umgestellt wird in den Einstellungen, beim Wechsel hierher wird neu gelesen.
  const [anzahl] = useState(ladeWochenImVerlauf)
  const [abzeichenSichtbar] = useState(ladeAbzeichenSichtbar)
  const alle = useLiveQuery(() => db.eintraege.toArray())
  const wochen = useLiveQuery(() => ladeVerlauf(montag, anzahl), [montag, anzahl])
  // Erst zeigen, wenn beides da ist, sonst springt die Seite.
  if (!alle || !wochen) return null

  // Die letzte Woche ist immer dabei und steht vorn.
  const [letzte, ...frueher] = wochen

  return (
    <>
      <h1>Verlauf</h1>
      <Serienstand eintraege={alle} heute={montag} />

      {/* Über den Abzeichen, damit sich die letzte Woche ohne Scrollen nachtragen lässt. */}
      <h2>Letzte Woche</h2>
      {letzte && <AlteWocheZeile woche={letzte} />}

      {abzeichenSichtbar && <AbzeichenBereich eintraege={alle} />}

      {frueher.length > 0 && (
        <>
          <h2>{frueher.length === 1 ? 'Frühere Woche' : 'Frühere Wochen'}</h2>
          {frueher.map((w) => <AlteWocheZeile key={w.montag} woche={w} />)}
        </>
      )}
    </>
  )
}

function zeitraum(montag: Tag): string {
  return `${formatiereTag(montag, { day: 'numeric', month: 'short' })} bis ${formatiereTag(plusTage(montag, 6), { day: 'numeric', month: 'short', year: 'numeric' })}`
}

function AlteWocheZeile({ woche: { montag, eintraege } }: { woche: AlteWoche }) {
  if (eintraege.length === 0) return (
    <div className="alteWoche leer">
      <span>{zeitraum(montag)}</span>
      <Link className="knopf zweit" to={`/woche/${montag}`}>Nachtragen</Link>
    </div>
  )
  return (
    <details className="alteWoche">
      <summary>
        <span>{zeitraum(montag)}</span>
        <strong>{eintraege.length} {eintraege.length === 1 ? 'Pflanze' : 'Pflanzen'}</strong>
        <Strichliste kategorien={eintraege.map((e) => e.kategorie)} />
      </summary>
      <dl>
        {KATEGORIEN.map((k) => {
          const namen = eintraege.filter((e) => e.kategorie === k.id).map((e) => e.name).sort((a, b) => a.localeCompare(b, 'de'))
          return namen.length > 0 && (
            <div key={k.id} className={`k-${k.id}`}>
              <dt>{k.name}</dt>
              <dd>{namen.join(', ')}</dd>
            </div>
          )
        })}
      </dl>
      <Link className="knopf zweit" to={`/woche/${montag}`}>Woche bearbeiten</Link>
    </details>
  )
}
