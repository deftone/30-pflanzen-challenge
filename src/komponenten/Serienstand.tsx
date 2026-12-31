import type { Eintrag } from '../daten/db'
import type { Tag } from '../daten/kalender'
import { wochenserie } from '../daten/serie'
import { ZIEL } from '../daten/woche'

/** Beste Woche und Serie. Hier steht nur, was da ist, nie, was fehlt. */
export function Serienstand({ eintraege, heute }: { eintraege: Eintrag[]; heute: Tag }) {
  const { besteWoche, aktuell, laengste } = wochenserie(eintraege, heute)
  if (besteWoche === 0) return null

  return (
    <section className="serie" aria-label="Deine Wochen">
      {aktuell >= 2 && <p><strong>{aktuell} Wochen in Folge mit {ZIEL} Pflanzen</strong></p>}
      <p>Beste Woche: {besteWoche} {besteWoche === 1 ? 'Pflanze' : 'Pflanzen'}</p>
      {laengste >= 2 && laengste > aktuell && <p>Längste Serie: {laengste} Wochen</p>}
    </section>
  )
}
