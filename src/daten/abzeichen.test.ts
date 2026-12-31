import 'fake-indexeddb/auto'
import { describe, expect, it } from 'vitest'
import { ABZEICHEN, abzeichenStand, trageMitAbzeichen } from './abzeichen'
import { AppDatenbank, type Eintrag } from './db'
import { plusTage, type Tag } from './kalender'
import { KATALOG, KATEGORIEN, type KategorieId } from './katalog'
import { ladeWoche, schalteUm } from './woche'

const MONTAG = '2026-11-30'
const nachWochen = (n: number) => plusTage(MONTAG, 7 * n)
const eintrag = (woche: Tag, pflanzeId: string, kategorie: KategorieId = 'obst'): Eintrag => (
  { id: `${woche}|${pflanzeId}`, woche, pflanzeId, name: pflanzeId, kategorie, zeit: 0 }
)
/** Die Pflanzen p0, p1, p2 und so weiter, wahlweise ab einer späteren Nummer. */
const pflanzen = (anzahl: number, woche = MONTAG, ab = 0) => Array.from({ length: anzahl }, (_, i) => eintrag(woche, `p${ab + i}`))
const bohnen = (anzahl: number) => Array.from({ length: anzahl }, (_, i) => eintrag(MONTAG, `b${i}`, 'huelsenfruechte'))
const kategorien = (anzahl: number) => KATEGORIEN.slice(0, anzahl).map((k) => eintrag(MONTAG, k.id, k.id))
/** Je dieselbe Pflanze in jeder zweiten Woche. */
const wochen = (anzahl: number) => Array.from({ length: anzahl }, (_, i) => eintrag(nachWochen(2 * i), 'p0'))

const erreichtIn = (id: string, eintraege: Eintrag[]) => abzeichenStand(eintraege).find((s) => s.abzeichen.id === id)?.montag

/** Je Abzeichen: knapp nicht erreicht, gerade erreicht und die Woche dazu. */
const FAELLE: Record<string, [knapp: Eintrag[], gerade: Eintrag[], montag: Tag]> = {
  'erster-strich': [[], pflanzen(1), MONTAG],
  // Knapp: genug Pflanzen, aber auf zwei Wochen verteilt.
  zehn: [[...pflanzen(9), ...pflanzen(9, nachWochen(1), 9)], pflanzen(10), MONTAG],
  'bunte-woche': [pflanzen(19), pflanzen(20), MONTAG],
  'volle-dreissig': [pflanzen(29), pflanzen(30), MONTAG],
  'von-allem': [[...kategorien(5), eintrag(nachWochen(1), 'n', 'nuesse')], kategorien(6), MONTAG],
  bohnenfreund: [[...bohnen(2), eintrag(nachWochen(1), 'b2', 'huelsenfruechte')], bohnen(3), MONTAG],
  // Knapp: in der zweiten Woche sind nur zwei von fünf Pflanzen neu.
  neuland: [[...pflanzen(3), ...pflanzen(5, nachWochen(1))], [...pflanzen(3), ...pflanzen(6, nachWochen(1))], nachWochen(1)],
  // Die Wochen überschneiden sich, doppelte Pflanzen zählen nur einmal.
  pflanzenkenner: [[...pflanzen(30), ...pflanzen(29, nachWochen(1), 20)], [...pflanzen(30), ...pflanzen(30, nachWochen(1), 20)], nachWochen(1)],
  pflanzenprofi: [[...pflanzen(60), ...pflanzen(59, nachWochen(3), 40)], [...pflanzen(60), ...pflanzen(60, nachWochen(3), 40)], nachWochen(3)],
  'wurzeln-geschlagen': [wochen(3), wochen(4), nachWochen(6)],
  'fest-verwurzelt': [wochen(11), wochen(12), nachWochen(22)],
}

describe('Abzeichen', () => {
  it('sind alle geprüft', () => {
    expect(ABZEICHEN.map((a) => a.id)).toEqual(Object.keys(FAELLE))
  })
  it.each(Object.entries(FAELLE))('%s: knapp nicht und gerade erreicht', (id, [knapp, gerade, montag]) => {
    expect(erreichtIn(id, knapp)).toBeUndefined()
    expect(erreichtIn(id, gerade)).toBe(montag)
    // Die Reihenfolge des Eintragens spielt keine Rolle.
    expect(erreichtIn(id, [...gerade].reverse())).toBe(montag)
  })
  it('nennen die erste Woche, auch wenn die Bedingung später noch einmal erfüllt ist', () => {
    expect(erreichtIn('zehn', [...pflanzen(10, nachWochen(3)), ...pflanzen(10, nachWochen(1))])).toBe(nachWochen(1))
  })
  it('vergeben „Neuland“ nicht in der ersten Woche mit Einträgen', () => {
    expect(erreichtIn('neuland', pflanzen(30))).toBeUndefined()
  })
  it('vergleichen für „Neuland“ mit allen früheren Wochen, nicht nur mit der letzten', () => {
    const vorher = [...pflanzen(3), ...pflanzen(1, nachWochen(1), 9)]
    expect(erreichtIn('neuland', [...vorher, ...pflanzen(5, nachWochen(2))])).toBeUndefined()
    expect(erreichtIn('neuland', [...vorher, ...pflanzen(6, nachWochen(2))])).toBe(nachWochen(2))
  })
})

describe('Eintragen', () => {
  const trage = (d: AppDatenbank, tag: Tag, nummer: number) => trageMitAbzeichen(() => schalteUm(tag, KATALOG[nummer]!, d), d).then((neu) => neu.map((a) => a.id))

  it('meldet nur, was neu ist, auch bei schnellem Tippen', async () => {
    const d = new AppDatenbank('abzeichen')
    const obst = KATALOG.flatMap((p, i) => (p.kategorie === 'obst' ? [i] : [])).slice(0, 11)
    const gemeldet = await Promise.all(obst.map((i) => trage(d, MONTAG, i)))
    expect(gemeldet).toEqual([['erster-strich'], [], [], [], [], [], [], [], [], ['zehn'], []])
    // Zwei Striche zurück nehmen das Abzeichen still zurück.
    for (const i of obst.slice(0, 2)) expect(await trage(d, MONTAG, i)).toEqual([])
    expect(erreichtIn('zehn', await d.eintraege.toArray())).toBeUndefined()
  })
  it('wirkt auch beim Nachtragen, ohne die laufende Woche zu ändern', async () => {
    const d = new AppDatenbank('abzeichen-nachtrag')
    for (const n of [0, 2, 3]) await schalteUm(nachWochen(n), KATALOG[0]!, d)
    expect(await trage(d, nachWochen(1), 0)).toEqual(['wurzeln-geschlagen'])
    expect(erreichtIn('wurzeln-geschlagen', await d.eintraege.toArray())).toBe(nachWochen(3))
    expect(await ladeWoche(nachWochen(3), d)).toHaveLength(1)
  })
  it('gibt einen Fehler weiter und ändert nichts', async () => {
    const d = new AppDatenbank('abzeichen-fehler')
    const kaputt = async () => { await schalteUm(MONTAG, KATALOG[0]!, d); throw new Error('voll') }
    await expect(trageMitAbzeichen(kaputt, d)).rejects.toThrow('voll')
    expect(await d.eintraege.count()).toBe(0)
  })
})
