import 'fake-indexeddb/auto'
import { beforeEach, describe, expect, it } from 'vitest'
import { AppDatenbank } from './db'
import { KATALOG } from './katalog'
import { erstelleSicherung, leseSicherung, SicherungsFehler, stelleWiederHer } from './sicherung'
import { entferneEigene, ladeWoche, legeAn, schalteUm } from './woche'

const ALT = '2026-12-21'
const NEU = '2026-12-28'
let d: AppDatenbank
let nummer = 0
beforeEach(async () => {
  d = new AppDatenbank(`sicherung-${nummer++}`)
  await schalteUm(ALT, KATALOG[0]!, d)
  await schalteUm(NEU, KATALOG[1]!, d)
  await schalteUm(NEU, await legeAn('Löwenzahn', 'kraeuter', d), d)
  // Diese eigene Pflanze gibt es nicht mehr, ihr Strich in der alten Woche bleibt.
  const giersch = await legeAn('Giersch', 'kraeuter', d)
  await schalteUm(ALT, giersch, d)
  await entferneEigene(giersch.id, NEU, d)
})

const stand = async (x: AppDatenbank) => ({ eintraege: await x.eintraege.toArray(), eigene: await x.eigene.toArray() })

/** Eine gültige Sicherung, an der einzelne Teile ausgetauscht sind. */
async function mit(teile: object): Promise<string> {
  return JSON.stringify({ ...JSON.parse(await erstelleSicherung(d)), ...teile })
}

describe('Sicherung', () => {
  it('stellt nach dem Löschen alles gleich wieder her', async () => {
    const vorher = await stand(d)
    const text = await erstelleSicherung(d, new Date('2026-12-31T12:00:00Z'))
    await d.eintraege.clear()
    await d.eigene.clear()
    const s = leseSicherung(text)
    expect(s.erstelltAm).toBe('2026-12-31T12:00:00.000Z')
    await stelleWiederHer(s, d)
    expect([vorher.eintraege.length, vorher.eigene.length]).toEqual([4, 1])
    expect(await stand(d)).toEqual(vorher)
  })

  it('ersetzt den jetzigen Stand, auch auf einem neuen Gerät, und danach lässt sich weiter eintragen', async () => {
    const vorher = await stand(d)
    const s = leseSicherung(await erstelleSicherung(d))
    await schalteUm(NEU, KATALOG[2]!, d)
    await legeAn('Brennnessel', 'kraeuter', d)
    for (const ziel of [d, new AppDatenbank(`sicherung-neu-${nummer}`)]) {
      await stelleWiederHer(s, ziel)
      expect(await stand(ziel)).toEqual(vorher)
      await schalteUm(NEU, KATALOG[3]!, ziel)
      await schalteUm(NEU, KATALOG[1]!, ziel)
      expect((await ladeWoche(NEU, ziel)).map((e) => e.name).sort()).toEqual([KATALOG[3]!.name, 'Löwenzahn'].sort())
    }
  })

  it('enthält jede Tabelle der Datenbank', async () => {
    // Schlägt dieser Test fehl, fehlt eine neue Tabelle in sicherung.ts.
    const { app, art, formatVersion, erstelltAm, ...tabellen } = JSON.parse(await erstelleSicherung(d))
    expect(Object.keys(tabellen).sort()).toEqual(d.tables.map((t) => t.name).sort())
  })

  it('kommt mit einer leeren App zurecht', async () => {
    const leer = new AppDatenbank(`sicherung-leer-${nummer}`)
    expect(leseSicherung(await erstelleSicherung(leer))).toMatchObject({ eintraege: [], eigene: [] })
  })

  it('lehnt fremde und neuere Dateien ab', async () => {
    const ganz = await erstelleSicherung(d)
    for (const text of ['', 'Hallo', 'null', '[]', '{}', ganz.slice(0, -5), await mit({ app: 'ballaststoff-app' })]) {
      expect(() => leseSicherung(text), text).toThrow(SicherungsFehler)
    }
    expect(() => leseSicherung('{}')).toThrow('keine Sicherung dieser App')
    const neuer = await mit({ formatVersion: 2 })
    expect(() => leseSicherung(neuer)).toThrow('neueren Fassung')
  })

  it('lehnt beschädigte Dateien ab', async () => {
    const { eintraege: [e], eigene: [p] } = await stand(d)
    for (const teile of [
      { formatVersion: undefined }, { erstelltAm: 'gestern' },
      { eintraege: undefined }, { eintraege: [null] }, { eintraege: [e, e] },
      { eigene: undefined }, { eigene: ['Löwenzahn'] }, { eigene: [p, p] },
      ...[{ id: 'falsch' }, { name: '' }, { kategorie: 'fleisch' }, { zeit: '5' }, { zeit: null }].map((f) => ({ eintraege: [{ ...e, ...f }] })),
      // Kein Montag, kein echter Tag, keine Pflanze. Die ID passt jeweils dazu, damit nur dieser Fehler zählt.
      ...[['2026-12-22', 'apfel'], ['2026-02-30', 'apfel'], [ALT, '']].map(([woche, pflanzeId]) => ({ eintraege: [{ ...e, id: `${woche}|${pflanzeId}`, woche, pflanzeId }] })),
      ...[{ id: 'apfel' }, { name: ' ' }, { kategorie: undefined }].map((f) => ({ eigene: [{ ...p, ...f }] })),
    ]) {
      const text = await mit(teile)
      expect(() => leseSicherung(text), text).toThrow('beschädigt')
    }
  })

  it('behält den alten Stand, wenn das Ersetzen scheitert', async () => {
    const vorher = await stand(d)
    const p = vorher.eigene[0]!
    // Die Einträge gehen durch, erst die doppelte eigene Pflanze scheitert. Trotzdem darf nichts geändert sein.
    await expect(stelleWiederHer({ erstelltAm: '2026-12-31T12:00:00Z', eintraege: [], eigene: [p, p] }, d)).rejects.toThrow()
    expect(await stand(d)).toEqual(vorher)
  })
})
