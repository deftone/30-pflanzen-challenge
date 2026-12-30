import { useLiveQuery } from 'dexie-react-hooks'
import { useEffect, useRef, useState } from 'react'
import { PflanzeDialog } from '../komponenten/PflanzeDialog'
import { Strichliste } from '../komponenten/Strichliste'
import { Symbol } from '../komponenten/Symbol'
import { useHeute } from '../komponenten/useHeute'
import { db } from '../daten/db'
import { formatiereTag, montagVon, plusTage } from '../daten/kalender'
import { KATEGORIEN, suche, warumNicht, type Pflanze } from '../daten/katalog'
import { allePflanzen, ladeWoche, schalteUm, ZIEL, zuspruch } from '../daten/woche'

const TAG_UND_MONAT = { day: 'numeric', month: 'long' } as const

export function WocheSeite() {
  const montag = montagVon(useHeute())
  const eintraege = useLiveQuery(async () => ({ montag, liste: await ladeWoche(montag) }), [montag])
  const eigene = useLiveQuery(() => db.eigene.toArray())
  const [text, setText] = useState('')
  const [dialogOffen, setDialogOffen] = useState(false)
  const [kopfSichtbar, setKopfSichtbar] = useState(true)
  const stand = useRef<HTMLHeadingElement>(null)
  const eingabe = useRef<HTMLInputElement>(null)
  const geladen = eintraege?.montag === montag && eigene !== undefined

  useEffect(() => {
    if (!stand.current) return
    const waechter = new IntersectionObserver(([e]) => setKopfSichtbar(e?.isIntersecting ?? true))
    waechter.observe(stand.current)
    return () => waechter.disconnect()
  }, [geladen])

  if (!geladen) return null

  const striche = eintraege.liste
  const gegessen = new Set(striche.map((e) => e.pflanzeId))
  const pflanzen = allePflanzen(eigene)
  const treffer = suche(text, pflanzen)
  const gesucht = text.trim()
  const trage = (pflanze: Pick<Pflanze, 'id' | 'name' | 'kategorie'>) => schalteUm(montag, pflanze)

  function springeZu(id: string) {
    setText('')
    // Erst nach dem Neuzeichnen, weil die Suche Kategorien ausblenden kann.
    requestAnimationFrame(() => document.getElementById(id)?.scrollIntoView())
  }

  return (
    <>
      <section className="tafel">
        <p>{formatiereTag(montag, TAG_UND_MONAT)} bis {formatiereTag(plusTage(montag, 6), TAG_UND_MONAT)}</p>
        <h1 ref={stand} aria-live="polite">{striche.length} von {ZIEL}</h1>
        <Strichliste kategorien={striche.map((e) => e.kategorie)} ziel={ZIEL} />
        <p>{zuspruch(striche.length)}</p>
      </section>

      <div className="suchleiste">
        <div className="suchzeile">
          {!kopfSichtbar && <strong aria-hidden="true">{striche.length} von {ZIEL}</strong>}
          <div className="suchfeld">
            <input ref={eingabe} type="search" aria-label="Pflanze suchen" placeholder="Pflanze suchen" autoComplete="off" enterKeyHint="search"
              value={text} onChange={(e) => setText(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter') e.currentTarget.blur() }} />
            {text && (
              <button type="button" aria-label="Suche leeren" onClick={() => { setText(''); eingabe.current?.focus() }}><Symbol name="leeren" /></button>
            )}
          </div>
        </div>
        <nav className="sprungmarken" aria-label="Kategorien">
          {KATEGORIEN.map((k) => (
            <button key={k.id} type="button" className={`k-${k.id}`} onClick={() => springeZu(k.id)}>{k.name}</button>
          ))}
        </nav>
      </div>

      {KATEGORIEN.map((k) => {
        const liste = treffer.filter((p) => p.kategorie === k.id)
        if (liste.length === 0) return null
        return (
          <section key={k.id} id={k.id} className={`kategorie k-${k.id}`} aria-labelledby={`${k.id}-titel`}>
            <h2 id={`${k.id}-titel`}>{k.name}</h2>
            <div className="pflanzen">
              {liste.map((p) => (
                <button key={p.id} type="button" aria-pressed={gegessen.has(p.id)} onClick={() => void trage(p)}>
                  <Symbol name="haken" />
                  {p.name}
                </button>
              ))}
            </div>
          </section>
        )
      })}

      <section className="fehlt">
        {gesucht && warumNicht(gesucht)
          ? <p>{warumNicht(gesucht)}</p>
          : (
            <>
              <p>{gesucht && treffer.length === 0 ? `„${gesucht}“ ist noch nicht in der Liste.` : 'Fehlt eine Pflanze?'}</p>
              <button type="button" onClick={() => setDialogOffen(true)}>Eigene Pflanze hinzufügen</button>
            </>
          )}
      </section>

      {dialogOffen && (
        <PflanzeDialog vorschlag={treffer.length === 0 ? gesucht : ''} pflanzen={pflanzen} eintragen={trage}
          istEingetragen={(id) => gegessen.has(id)} onSchliessen={() => setDialogOffen(false)} />
      )}
    </>
  )
}
