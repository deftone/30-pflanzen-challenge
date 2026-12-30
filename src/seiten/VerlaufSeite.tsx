import { useLiveQuery } from 'dexie-react-hooks'
import { Strichliste } from '../komponenten/Strichliste'
import { useHeute } from '../komponenten/useHeute'
import { formatiereTag, montagVon, plusTage } from '../daten/kalender'
import { KATEGORIEN } from '../daten/katalog'
import { ladeVerlauf } from '../daten/woche'

export function VerlaufSeite() {
  const montag = montagVon(useHeute())
  const wochen = useLiveQuery(() => ladeVerlauf(montag), [montag])

  return (
    <>
      <h1>Verlauf</h1>
      {wochen?.length === 0 && <p>Hier stehen deine früheren Wochen. Die laufende Woche kommt am Montag dazu.</p>}
      {wochen?.map((w) => (
        <details key={w.montag} className="alteWoche">
          <summary>
            <span>
              {formatiereTag(w.montag, { day: 'numeric', month: 'short' })} bis {formatiereTag(plusTage(w.montag, 6), { day: 'numeric', month: 'short', year: 'numeric' })}
            </span>
            <strong>{w.eintraege.length} {w.eintraege.length === 1 ? 'Pflanze' : 'Pflanzen'}</strong>
            <Strichliste kategorien={w.eintraege.map((e) => e.kategorie)} />
          </summary>
          <dl>
            {KATEGORIEN.map((k) => {
              const namen = w.eintraege.filter((e) => e.kategorie === k.id).map((e) => e.name).sort((a, b) => a.localeCompare(b, 'de'))
              return namen.length > 0 && (
                <div key={k.id} className={`k-${k.id}`}>
                  <dt>{k.name}</dt>
                  <dd>{namen.join(', ')}</dd>
                </div>
              )
            })}
          </dl>
        </details>
      ))}
    </>
  )
}
