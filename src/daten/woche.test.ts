import 'fake-indexeddb/auto'
import { beforeEach, describe, expect, it } from 'vitest'
import { AppDatenbank } from './db'
import { istFruehereWoche } from './kalender'
import { findeGleiche, KATALOG, KATEGORIEN, suche, warumNicht } from './katalog'
import { allePflanzen, entferneEigene, ladeVerlauf, ladeWoche, legeAn, mitEingetragenen, pruefeNeue, schalteUm, zuspruch } from './woche'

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
    expect(await ladeVerlauf('2027-01-03', 'alle', d)).toEqual([{ montag: '2026-12-21', eintraege: [] }])
    expect(await ladeWoche('2027-01-04', d)).toEqual([])
    await schalteUm('2027-01-04', pflanze('apfel'), d)
    expect((await ladeVerlauf('2027-01-12', 'alle', d)).map((w) => [w.montag, w.eintraege.length])).toEqual([['2027-01-04', 1], ['2026-12-28', 1]])
  })
})

describe('Nachtragen', () => {
  it('ändert nur die frühere Woche, auch über den Jahreswechsel', async () => {
    await schalteUm('2027-01-05', pflanze('apfel'), d)
    await schalteUm('2026-12-28', pflanze('apfel'), d)
    await schalteUm('2026-12-28', pflanze('birne'), d)
    expect((await ladeWoche('2027-01-05', d)).map((e) => e.name)).toEqual(['Apfel'])
    expect((await ladeVerlauf('2027-01-05', 'alle', d)).map((w) => [w.montag, w.eintraege.map((e) => e.name)])).toEqual([['2026-12-28', ['Apfel', 'Birne']]])
  })
  it('bietet die letzte Woche immer an, auch wenn sie leer ist', async () => {
    await schalteUm('2026-12-07', pflanze('apfel'), d)
    expect((await ladeVerlauf('2026-12-30', 'alle', d)).map((w) => [w.montag, w.eintraege.length])).toEqual([['2026-12-21', 0], ['2026-12-07', 1]])
  })
  it('zeigt nur so viele vergangene Wochen wie eingestellt und behält die älteren', async () => {
    for (const montag of ['2026-12-21', '2026-12-14', '2026-12-07', '2026-11-30', '2026-11-23']) await schalteUm(montag, pflanze('apfel'), d)
    expect((await ladeVerlauf('2026-12-30', 2, d)).map((w) => w.montag)).toEqual(['2026-12-21', '2026-12-14'])
    // Eine leere letzte Woche zählt mit.
    expect((await ladeVerlauf('2027-01-06', 2, d)).map((w) => w.montag)).toEqual(['2026-12-28', '2026-12-21'])
    expect(await ladeVerlauf('2026-12-30', 4, d)).toHaveLength(4)
    expect(await ladeVerlauf('2026-12-30', 'alle', d)).toHaveLength(5)
    expect(await d.eintraege.count()).toBe(5)
  })
  it('öffnet nur Montage vor der laufenden Woche', () => {
    expect(istFruehereWoche('2026-12-21', '2027-01-03')).toBe(true)
    for (const wert of ['2026-12-28', '2027-01-04', '2026-12-22', '2026-02-30', 'quatsch', '', undefined]) expect(istFruehereWoche(wert, '2027-01-03')).toBe(false)
  })
  it('begrüßt eine leere frühere Woche nicht als neue Woche', () => {
    expect(zuspruch(0)).toContain('neue Woche')
    expect(zuspruch(0, true)).not.toContain('neue Woche')
  })
  it('zeigt entfernte eigene Pflanzen dort, wo sie einen Strich haben', async () => {
    const p = await legeAn('Löwenzahn', 'kraeuter', d)
    await schalteUm('2026-12-21', p, d)
    await entferneEigene(p.id, '2026-12-30', d)
    const liste = allePflanzen(await d.eigene.toArray())
    expect(mitEingetragenen(liste, await ladeWoche('2026-12-30', d))).toEqual(liste)
    const ergaenzt = mitEingetragenen(liste, await ladeWoche('2026-12-21', d))
    expect(ergaenzt).toHaveLength(liste.length + 1)
    await schalteUm('2026-12-21', ergaenzt.find((x) => x.name === 'Löwenzahn')!, d)
    expect(await ladeWoche('2026-12-21', d)).toEqual([])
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
    expect((await ladeVerlauf('2026-12-30', 'alle', d))[0]?.eintraege[0]?.name).toBe('Löwenzahn')
  })
})
