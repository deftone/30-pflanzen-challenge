import { useState, type FormEvent } from 'react'
import { KATEGORIEN, type KategorieId, type Pflanze } from '../daten/katalog'
import { legeAn, pruefeNeue, type Pruefung } from '../daten/woche'
import { Dialog } from './Dialog'

interface Props {
  vorschlag?: string
  pflanzen: Pflanze[]
  /** Wenn gesetzt, bekommt die Pflanze gleich einen Strich. */
  eintragen?: (pflanze: Pick<Pflanze, 'id' | 'name' | 'kategorie'>) => Promise<void>
  istEingetragen?: (id: string) => boolean
  onSchliessen: () => void
}

export function PflanzeDialog({ vorschlag = '', pflanzen, eintragen, istEingetragen, onSchliessen }: Props) {
  const [name, setName] = useState(vorschlag)
  const [kategorie, setKategorie] = useState<KategorieId>()
  const [problem, setProblem] = useState<Pruefung>()

  async function speichere(e: FormEvent) {
    e.preventDefault()
    const pruefung = pruefeNeue(name, pflanzen) ?? (kategorie ? undefined : { fehler: 'Bitte wähle eine Kategorie.' })
    setProblem(pruefung)
    if (pruefung || !kategorie) return
    try {
      const neue = await legeAn(name, kategorie)
      await eintragen?.(neue)
      onSchliessen()
    } catch {
      setProblem({ fehler: 'Das Speichern hat nicht geklappt. Lade die App neu und versuche es noch einmal.' })
    }
  }

  const gleiche = problem?.gleiche
  return (
    <Dialog titel="Eigene Pflanze" onSchliessen={onSchliessen}>
      <form onSubmit={(e) => void speichere(e)}>
        <label className="feld">
          Name
          <input value={name} maxLength={40} autoComplete="off" onChange={(e) => { setName(e.target.value); setProblem(undefined) }} />
        </label>
        <fieldset>
          <legend>Kategorie</legend>
          {KATEGORIEN.map((k) => (
            <label key={k.id} className={`wahl k-${k.id}`}>
              <input type="radio" name="kategorie" checked={kategorie === k.id} onChange={() => { setKategorie(k.id); setProblem(undefined) }} />
              {k.name}
            </label>
          ))}
        </fieldset>
        {problem && <p className="meldung" role="alert">{problem.fehler}</p>}
        <div className="knopfzeile">
          {gleiche && eintragen && !istEingetragen?.(gleiche.id)
            ? <button type="button" onClick={() => void eintragen(gleiche).then(onSchliessen)}>{gleiche.name} eintragen</button>
            : <button type="submit">{eintragen ? 'Hinzufügen und eintragen' : 'Hinzufügen'}</button>}
          <button type="button" className="zweit" onClick={onSchliessen}>Abbrechen</button>
        </div>
      </form>
    </Dialog>
  )
}
