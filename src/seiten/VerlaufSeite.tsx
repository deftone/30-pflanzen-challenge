import { useLiveQuery } from 'dexie-react-hooks'
import { Link } from 'react-router'
import { Serienstand } from '../komponenten/Serienstand'
import { Strichliste } from '../komponenten/Strichliste'
import { useHeute } from '../komponenten/useHeute'
import { db } from '../daten/db'
import { formatiereTag, montagVon, plusTage, type Tag } from '../daten/kalender'
import { KATEGORIEN } from '../daten/katalog'
import { ladeVerlauf, type AlteWoche } from '../daten/woche'

export function VerlaufSeite() {
  const montag = montagVon(useHeute())
  const alle = useLiveQuery(() => db.eintraege.toArray())
  const wochen = useLiveQuery(() => ladeVerlauf(montag), [montag])
  // Erst zeigen, wenn beides da ist, sonst springt die Seite.
  if (!alle || !wochen) return null

  return (
    <>
      <h1>Verlauf</h1>
      <Serienstand eintraege={alle} heute={montag} />
      {wochen.every((w) => w.eintraege.length === 0) && <p>Hier stehen deine früheren Wochen. Die laufende Woche kommt am Montag dazu.</p>}
      {wochen.map((w) => w.eintraege.length === 0
        ? (
          <div key={w.montag} className="alteWoche leer">
            <span>{zeitraum(w.montag)}</span>
            <Link className="knopf zweit" to={`/woche/${w.montag}`}>Nachtragen</Link>
          </div>
        )
        : <AlteWocheZeile key={w.montag} woche={w} />)}
    </>
  )
}

function zeitraum(montag: Tag): string {
  return `${formatiereTag(montag, { day: 'numeric', month: 'short' })} bis ${formatiereTag(plusTage(montag, 6), { day: 'numeric', month: 'short', year: 'numeric' })}`
}

function AlteWocheZeile({ woche: { montag, eintraege } }: { woche: AlteWoche }) {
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
