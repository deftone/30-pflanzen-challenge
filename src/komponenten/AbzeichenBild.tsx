import type { CSSProperties, ReactNode } from 'react'
import type { Abzeichen } from '../daten/abzeichen'
import type { KategorieId } from '../daten/katalog'
import { STRICHE } from './Strichliste'

const WURZELN = ['M24 30V45', 'M24 31C22 37 18 40 13 42', 'M24 31C26 37 30 40 35 42', 'M24 30C18 32 13 33 6 36', 'M24 30C30 32 35 33 42 36']

/** Setzt die Strichstärke für alles darin, gemessen im eigenen Maßstab. */
function Stift({ staerke, transform, children }: { staerke: number; transform?: string; children: ReactNode }) {
  return <g transform={transform} style={{ '--staerke': `${staerke}px` } as CSSProperties}>{children}</g>
}

function Strich({ d, kategorie }: { d: string; kategorie: KategorieId }) {
  return <path d={d} className={`k-${kategorie}`} />
}

/** Fünferbündel wie in der großen Strichliste, in ein bis drei Spalten. */
function Buendel({ teile }: { teile: KategorieId[] }) {
  if (teile.length === 1) return <Stift staerke={5}><Strich d="M25.5 7L22.5 41" kategorie={teile[0]!} /></Stift>
  const anzahl = Math.ceil(teile.length / 5)
  const spalten = anzahl > 4 ? 3 : Math.min(anzahl, 2)
  const zeilen = Math.ceil(anzahl / spalten)
  const breite = spalten * 45 + (spalten - 1) * 14
  const hoehe = zeilen * 50 + (zeilen - 1) * 14
  const mass = 44 / Math.max(breite, hoehe)
  return (
    <Stift staerke={5.5} transform={`translate(24 24) scale(${mass}) translate(${-breite / 2} ${-hoehe / 2})`}>
      {Array.from({ length: anzahl }, (_, b) => (
        <g key={b} transform={`translate(${(b % spalten) * 59} ${Math.floor(b / spalten) * 64})`}>
          {teile.slice(b * 5, b * 5 + 5).map((kategorie, i) => <Strich key={i} d={STRICHE[i]!} kategorie={kategorie} />)}
        </g>
      ))}
    </Stift>
  )
}

/** Außen bis zu 12 Strahlen, weitere 6 innen. */
function Stern({ teile }: { teile: KategorieId[] }) {
  const aussen = Math.min(teile.length, 12)
  const innen = teile.length - aussen
  return (
    <Stift staerke={aussen > 6 ? 3 : 4.5} transform="translate(24 24)">
      {teile.map((kategorie, i) => {
        const istAussen = i < aussen
        const winkel = istAussen ? (i / aussen) * 360 : ((i - aussen + 0.5) / innen) * 360
        const [von, bis] = !istAussen ? [4.5, 8.5] : innen > 0 ? [13.5, 21] : [aussen > 6 ? 10 : 8, 21]
        return <g key={i} transform={`rotate(${winkel})`}><Strich d={`M0 ${-von}V${-bis}`} kategorie={kategorie} /></g>
      })}
    </Stift>
  )
}

export function AbzeichenBild({ abzeichen: { bild: { form, teile } }, erreicht }: { abzeichen: Abzeichen; erreicht: boolean }) {
  return (
    <svg className={erreicht ? 'abzeichenbild erreicht' : 'abzeichenbild'} viewBox="0 0 48 48" aria-hidden="true">
      {form === 'striche' && <Buendel teile={teile} />}
      {form === 'stern' && <Stern teile={teile} />}
      {form === 'schote' && (
        <g transform="rotate(-25 24 24)">
          <Stift staerke={2}><path d="M2 24C10 9 38 9 46 24C38 39 10 39 2 24Z" /></Stift>
          <Stift staerke={5}>{teile.map((k, i) => <Strich key={i} d={`M${14.5 + i * 10} 20.5L${13.5 + i * 10} 27.5`} kategorie={k} />)}</Stift>
        </g>
      )}
      {form === 'keime' && (
        <>
          <Stift staerke={2}><path d="M4 41H44" /></Stift>
          <Stift staerke={3.5}>
            {teile.map((k, i) => {
              const x = 11 + i * 13
              const y = [22, 12, 18][i % 3]!
              return <Strich key={i} d={`M${x} 40V${y}M${x} ${y + 9}L${x - 5} ${y + 3}M${x} ${y + 9}L${x + 5} ${y + 3}`} kategorie={k} />
            })}
          </Stift>
        </>
      )}
      {form === 'wurzeln' && (
        <>
          <Stift staerke={2}>
            <path d="M5 29H43" />
            {WURZELN.slice(0, teile.length > 2 ? 5 : 3).map((d) => <path key={d} d={d} />)}
          </Stift>
          <Stift staerke={3.5}>
            <Strich d={`M24 28V${teile.length > 2 ? 4 : 12}`} kategorie={teile[0]!} />
            {teile.map((k, i) => {
              const y = 24 - Math.floor(i / 2) * 7
              return <Strich key={i} d={`M24 ${y}L${i % 2 === 0 ? 15 : 33} ${y - 6}`} kategorie={k} />
            })}
          </Stift>
        </>
      )}
    </svg>
  )
}
