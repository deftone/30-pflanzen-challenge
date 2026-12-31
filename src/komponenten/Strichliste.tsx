import type { KategorieId } from '../daten/katalog'

// Vier Striche und ein Querstrich, leicht schief wie von Hand.
export const STRICHE = ['M7 5L6 45', 'M17 4L17.5 46', 'M28 5L27 44', 'M38 4L38.5 46', 'M1 37L44 12']

/** Striche in Fünferbündeln, jeder in der Farbe seiner Kategorie. Bis „ziel“ sind freie Plätze zu sehen. */
export function Strichliste({ kategorien, ziel = 0 }: { kategorien: KategorieId[]; ziel?: number }) {
  const buendel = Math.ceil(Math.max(kategorien.length, ziel) / 5)
  return (
    <div className="strichliste" aria-hidden="true">
      {Array.from({ length: buendel }, (_, b) => (
        <svg key={b} viewBox="0 0 45 50">
          {STRICHE.map((pfad, s) => {
            const nummer = b * 5 + s
            const kategorie = kategorien[nummer]
            if (kategorie) return <path key={`${s}-voll`} d={pfad} pathLength={1} className={`strich k-${kategorie}`} />
            return nummer < ziel ? <path key={s} d={pfad} className="platz" /> : null
          })}
        </svg>
      ))}
    </div>
  )
}
