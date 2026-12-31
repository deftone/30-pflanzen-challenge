import 'fake-indexeddb/auto'
import { describe, expect, it } from 'vitest'
import { AppDatenbank } from './db'
import { plusTage, type Tag } from './kalender'
import { KATALOG } from './katalog'
import { wochenserie } from './serie'
import { ladeWoche, schalteUm } from './woche'

// Der 28. Dezember 2026 ist ein Montag, die Woche reicht bis in das neue Jahr.
const MONTAG = '2026-12-28'
const SONNTAG = '2027-01-03'
const woche = (montag: Tag, pflanzen = 30) => Array.from({ length: pflanzen }, () => ({ woche: montag }))
const vorWochen = (n: number) => plusTage(MONTAG, -7 * n)

describe('Wochenserie', () => {
  it('ist ohne Einträge null', () => {
    expect(wochenserie([], MONTAG)).toEqual({ besteWoche: 0, aktuell: 0, laengste: 0 })
  })
  it('zählt eine Woche ab 30 Pflanzen', () => {
    expect(wochenserie(woche(vorWochen(1), 29), MONTAG)).toEqual({ besteWoche: 29, aktuell: 0, laengste: 0 })
    expect(wochenserie(woche(vorWochen(1), 30), MONTAG)).toEqual({ besteWoche: 30, aktuell: 1, laengste: 1 })
  })
  it('verlängert sich durch die laufende Woche, endet aber nicht durch sie', () => {
    const vorher = [...woche(vorWochen(2)), ...woche(vorWochen(1))]
    expect(wochenserie(vorher, MONTAG).aktuell).toBe(2)
    expect(wochenserie([...vorher, ...woche(MONTAG, 29)], SONNTAG).aktuell).toBe(2)
    expect(wochenserie([...vorher, ...woche(MONTAG, 30)], SONNTAG).aktuell).toBe(3)
  })
  it('nimmt die laufende Woche in die beste Woche auf', () => {
    expect(wochenserie([...woche(vorWochen(1), 12), ...woche(MONTAG, 26)], MONTAG).besteWoche).toBe(26)
  })
  it('läuft über den Jahreswechsel weiter', () => {
    const eintraege = [vorWochen(1), MONTAG, '2027-01-04'].flatMap((m) => woche(m))
    expect(wochenserie(eintraege, '2027-01-12')).toEqual({ besteWoche: 30, aktuell: 3, laengste: 3 })
  })
  it('läuft über beide Zeitumstellungen weiter', () => {
    // Umgestellt wird am 29. März und am 25. Oktober 2026, beides Sonntage.
    for (const montag of ['2026-03-16', '2026-10-12']) {
      const eintraege = [0, 7, 14, 21].flatMap((n) => woche(plusTage(montag, n)))
      expect(wochenserie(eintraege, plusTage(montag, 28)).aktuell).toBe(4)
    }
  })
  it('wird durch eine leere Woche unterbrochen und merkt sich die längste', () => {
    const eintraege = [6, 5, 4, 2, 1].flatMap((n) => woche(vorWochen(n)))
    expect(wochenserie(eintraege, MONTAG)).toMatchObject({ aktuell: 2, laengste: 3 })
    expect(wochenserie(eintraege, plusTage(MONTAG, 7))).toMatchObject({ aktuell: 0, laengste: 3 })
  })
  it('wächst durch einen Nachtrag, ohne die laufende Woche zu ändern', async () => {
    const d = new AppDatenbank('serie')
    const trage = async (montag: Tag, von: number, bis: number) => { for (const p of KATALOG.slice(von, bis)) await schalteUm(montag, p, d) }
    await trage(vorWochen(2), 0, 30)
    await trage(vorWochen(1), 0, 29)
    await trage(MONTAG, 0, 3)
    expect(wochenserie(await d.eintraege.toArray(), MONTAG)).toEqual({ besteWoche: 30, aktuell: 0, laengste: 1 })
    await trage(vorWochen(1), 29, 30)
    expect(wochenserie(await d.eintraege.toArray(), MONTAG)).toEqual({ besteWoche: 30, aktuell: 2, laengste: 2 })
    expect(await ladeWoche(MONTAG, d)).toHaveLength(3)
  })
})
