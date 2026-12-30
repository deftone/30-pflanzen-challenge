import { useLiveQuery } from 'dexie-react-hooks'
import { useState } from 'react'
import { Dialog } from '../komponenten/Dialog'
import { PflanzeDialog } from '../komponenten/PflanzeDialog'
import { useHeute } from '../komponenten/useHeute'
import { db, type EigenePflanze } from '../daten/db'
import { KATEGORIEN } from '../daten/katalog'
import { allePflanzen, entferneEigene } from '../daten/woche'

export function EigeneSeite() {
  const tag = useHeute()
  const eigene = useLiveQuery(() => db.eigene.toArray())
  const [neu, setNeu] = useState(false)
  const [weg, setWeg] = useState<EigenePflanze>()
  if (!eigene) return null

  return (
    <>
      <h1>Eigene Pflanzen</h1>
      {eigene.length === 0 && <p>Isst du etwas, das in der Liste fehlt? Füge es hier hinzu, dann kannst du es jede Woche antippen.</p>}
      <ul className="eigene">
        {[...eigene].sort((a, b) => a.name.localeCompare(b.name, 'de')).map((p) => (
          <li key={p.id}>
            <span><strong>{p.name}</strong><small>{KATEGORIEN.find((k) => k.id === p.kategorie)?.name}</small></span>
            <button type="button" className="zweit" aria-label={`${p.name} entfernen`} onClick={() => setWeg(p)}>Entfernen</button>
          </li>
        ))}
      </ul>
      <button type="button" className="breit" onClick={() => setNeu(true)}>Eigene Pflanze hinzufügen</button>

      {neu && <PflanzeDialog pflanzen={allePflanzen(eigene)} onSchliessen={() => setNeu(false)} />}
      {weg && (
        <Dialog titel={`${weg.name} entfernen?`} onSchliessen={() => setWeg(undefined)}>
          <p>Die Pflanze verschwindet aus der Liste und aus dieser Woche. In früheren Wochen bleibt sie stehen.</p>
          <div className="knopfzeile">
            <button type="button" onClick={() => void entferneEigene(weg.id, tag).then(() => setWeg(undefined))}>Entfernen</button>
            <button type="button" className="zweit" onClick={() => setWeg(undefined)}>Abbrechen</button>
          </div>
        </Dialog>
      )}
    </>
  )
}
