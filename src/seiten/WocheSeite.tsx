import { useLiveQuery } from 'dexie-react-hooks'
import { useCallback, useEffect, useRef, useState } from 'react'
import { Link, Navigate, useParams } from 'react-router'
import { AbzeichenHinweis } from '../komponenten/AbzeichenHinweis'
import { PflanzeDialog } from '../komponenten/PflanzeDialog'
import { Strichliste } from '../komponenten/Strichliste'
import { Symbol } from '../komponenten/Symbol'
import { useHeute } from '../komponenten/useHeute'
import { trageMitAbzeichen, type Abzeichen } from '../daten/abzeichen'
import { db, type Eintrag } from '../daten/db'
import { ladeAbzeichenSichtbar } from '../daten/einstellungen'
import { formatiereTag, istFruehereWoche, montagVon, plusTage, type Tag } from '../daten/kalender'
import { KATEGORIEN, suche, warumNicht, type Pflanze } from '../daten/katalog'
import { allePflanzen, ladeWoche, mitEingetragenen, schalteUm, ZIEL, zuspruch } from '../daten/woche'

const TAG_UND_MONAT = { day: 'numeric', month: 'long' } as const

export function WocheSeite() {
  const montag = montagVon(useHeute())
  // Der Schlüssel setzt beim Wochenwechsel alles zurück, auch einen noch offenen Dialog.
  return <Wochenansicht key={montag} montag={montag} dieseWoche={montag} />
}

/** Eine frühere Woche aus dem Verlauf, zum Ansehen und Nachtragen. */
export function FruehereWocheSeite() {
  const { montag } = useParams()
  const heute = useHeute()
  if (!istFruehereWoche(montag, heute)) return <Navigate to="/" replace />
  return <Wochenansicht key={montag} montag={montag} dieseWoche={montagVon(heute)} />
}

function Wochenansicht({ montag, dieseWoche }: { montag: Tag; dieseWoche: Tag }) {
  const istFrueher = montag < dieseWoche
  const striche = useLiveQuery(() => ladeWoche(montag), [montag])
  const eigene = useLiveQuery(() => db.eigene.toArray())
  const [text, setText] = useState('')
  // Gerade zurückgenommene Striche. So bleibt auch eine entfernte eigene Pflanze stehen, falls es ein Versehen war.
  const [zurueckgenommen, setZurueckgenommen] = useState<Eintrag[]>([])
  const [abzeichenSichtbar] = useState(ladeAbzeichenSichtbar)
  const [neueAbzeichen, setNeueAbzeichen] = useState<Abzeichen[]>([])
  const schliesseHinweis = useCallback(() => setNeueAbzeichen([]), [])
  const [dialogOffen, setDialogOffen] = useState(false)
  const [kopfSichtbar, setKopfSichtbar] = useState(true)
  const stand = useRef<HTMLHeadingElement>(null)
  const eingabe = useRef<HTMLInputElement>(null)
  const geladen = striche !== undefined && eigene !== undefined

  useEffect(() => {
    if (!stand.current) return
    const waechter = new IntersectionObserver(([e]) => setKopfSichtbar(e?.isIntersecting ?? true))
    waechter.observe(stand.current)
    return () => waechter.disconnect()
  }, [geladen])

  if (!striche || !eigene) return null

  const gegessen = new Set(striche.map((e) => e.pflanzeId))
  const pflanzen = mitEingetragenen(allePflanzen(eigene), [...striche, ...zurueckgenommen.filter((e) => !gegessen.has(e.pflanzeId))])
  const treffer = suche(text, pflanzen)
  const gesucht = text.trim()

  async function trage(pflanze: Pick<Pflanze, 'id' | 'name' | 'kategorie'>) {
    const strich = striche?.find((e) => e.pflanzeId === pflanze.id)
    if (strich) setZurueckgenommen((bisher) => [...bisher.filter((e) => e.id !== strich.id), strich])
    const neue = await trageMitAbzeichen(() => schalteUm(montag, pflanze))
    // Auch ein zurückgenommener Strich kann „Neuland“ in einer späteren Woche auslösen. Gelobt wird nur das Eintragen.
    if (abzeichenSichtbar && !strich && neue.length > 0) setNeueAbzeichen(neue)
  }

  function springeZu(id: string) {
    setText('')
    // Erst nach dem Neuzeichnen, weil die Suche Kategorien ausblenden kann.
    requestAnimationFrame(() => document.getElementById(id)?.scrollIntoView())
  }

  return (
    <>
      <section className="tafel">
        {istFrueher && <p className="wochenname">{montag === plusTage(dieseWoche, -7) ? 'Letzte Woche' : 'Frühere Woche'}</p>}
        <p>{formatiereTag(montag, TAG_UND_MONAT)} bis {formatiereTag(plusTage(montag, 6), istFrueher ? { ...TAG_UND_MONAT, year: 'numeric' } : TAG_UND_MONAT)}</p>
        <h1 ref={stand} aria-live="polite">{striche.length} von {ZIEL}</h1>
        <Strichliste kategorien={striche.map((e) => e.kategorie)} ziel={ZIEL} />
        <p>{zuspruch(striche.length, istFrueher)}</p>
      </section>

      {istFrueher && <p className="zurueck"><Link to="/verlauf">Zurück zum Verlauf</Link></p>}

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

      <AbzeichenHinweis neue={neueAbzeichen} onSchliessen={schliesseHinweis} />
      {dialogOffen && (
        <PflanzeDialog vorschlag={treffer.length === 0 ? gesucht : ''} pflanzen={pflanzen} eintragen={trage}
          istEingetragen={(id) => gegessen.has(id)} onSchliessen={() => setDialogOffen(false)} />
      )}
    </>
  )
}
