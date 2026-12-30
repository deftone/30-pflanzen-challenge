import 'fake-indexeddb/auto'
import { beforeEach, describe, expect, it } from 'vitest'
import { AppDatenbank } from './db'
import { findeGleiche, KATALOG, KATEGORIEN, suche, warumNicht } from './katalog'
import { allePflanzen, entferneEigene, ladeVerlauf, ladeWoche, legeAn, pruefeNeue, schalteUm } from './woche'

const pflanze = (id: string) => KATALOG.find((p) => p.id === id)!
const namen = (text: string) => suche(text, KATALOG).map((p) => p.name)
let d: AppDatenbank
let nummer = 0
beforeEach(() => { d = new AppDatenbank(`test-${nummer++}`) })

describe('Pflanzenliste', () => {
  it('führt keine Pflanze doppelt, auch nicht unter anderem Namen', () => {
    expect(new Set(KATALOG.map((p) => p.id)).size).toBe(KATALOG.length)
    for (const p of KATALOG) for (const n of [p.name, ...p.auch]) expect(findeGleiche(n, KATALOG)?.name).toBe(p.name)
  })
  it('hat in jeder Kategorie Pflanzen, die nach den Regeln zählen', () => {
    for (const k of KATEGORIEN) expect(KATALOG.filter((p) => p.kategorie === k.id).length).toBeGreaterThan(10)
    for (const p of KATALOG) expect(warumNicht(p.name)).toBeUndefined()
  })
})

describe('Suche', () => {
  it('versteht Umlaute, ae/oe/ue, andere Namen und die Mehrzahl', () => {
    for (const text of ['Möhre', 'moehre', 'mohre', 'KAROTTE', 'Karotten']) expect(namen(text)).toEqual(['Möhre'])
    expect(namen('Äpfel')).toContain('Apfel')
    expect(namen('gibtesnicht')).toEqual([])
  })
})

describe('Woche', () => {
  it('zählt jede Pflanze einmal pro Woche, nochmal antippen nimmt den Strich zurück', async () => {
    await schalteUm('2026-12-28', pflanze('apfel'), d)
    await schalteUm('2027-01-03', pflanze('birne'), d)
    expect((await ladeWoche('2026-12-30', d)).map((e) => e.name)).toEqual(['Apfel', 'Birne'])
    await schalteUm('2027-01-02', pflanze('apfel'), d)
    expect((await ladeWoche('2026-12-30', d)).map((e) => e.name)).toEqual(['Birne'])
  })
  it('beginnt am Montag leer und legt die alte Woche in den Verlauf', async () => {
    await schalteUm('2027-01-03', pflanze('apfel'), d)
    expect(await ladeVerlauf('2027-01-03', d)).toEqual([])
    expect(await ladeWoche('2027-01-04', d)).toEqual([])
    await schalteUm('2027-01-04', pflanze('apfel'), d)
    expect((await ladeVerlauf('2027-01-12', d)).map((w) => [w.montag, w.eintraege.length])).toEqual([['2027-01-04', 1], ['2026-12-28', 1]])
  })
})

describe('Eigene Pflanzen', () => {
  it('weist Doppeltes und nicht Gezähltes ab', async () => {
    const liste = () => d.eigene.toArray().then(allePflanzen)
    expect(pruefeNeue('Karotten', await liste())?.gleiche?.name).toBe('Möhre')
    for (const n of ['Apfelsaft', 'Haferdrink', 'Hafermilch', 'Erdbeermarmelade', 'Rohrzucker', 'Weißmehl', ' ']) expect(pruefeNeue(n, await liste())).toBeDefined()
    expect(pruefeNeue('Löwenzahn', await liste())).toBeUndefined()
    await legeAn('Löwenzahn', 'kraeuter', d)
    expect(pruefeNeue('loewenzahn', await liste())?.gleiche?.name).toBe('Löwenzahn')
  })
  it('bleibt nach dem Entfernen im Verlauf stehen', async () => {
    const p = await legeAn('Löwenzahn', 'kraeuter', d)
    await schalteUm('2026-12-21', p, d)
    await schalteUm('2026-12-28', p, d)
    await entferneEigene(p.id, '2026-12-30', d)
    expect(await ladeWoche('2026-12-30', d)).toEqual([])
    expect((await ladeVerlauf('2026-12-30', d))[0]?.eintraege[0]?.name).toBe('Löwenzahn')
  })
})
