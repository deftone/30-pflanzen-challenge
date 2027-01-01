import { describe, expect, it } from 'vitest'
import { ladeAbzeichenSichtbar, ladeWochenImVerlauf, speichereAbzeichenSichtbar, speichereWochenImVerlauf, WOCHEN_AUSWAHL } from './einstellungen'

/** Ein Speicher wie localStorage, nur im Arbeitsspeicher. */
function testSpeicher(vorgabe?: string) {
  let wert = vorgabe ?? null
  return { getItem: () => wert, setItem: (_: string, neu: string) => { wert = neu } }
}

describe('Wochen im Verlauf', () => {
  it('sind ohne Einstellung und bei ungültigen Werten zwei', () => {
    expect(ladeWochenImVerlauf(testSpeicher())).toBe(2)
    for (const wert of ['', '3', '0', '-1', 'quatsch']) expect(ladeWochenImVerlauf(testSpeicher(wert))).toBe(2)
  })
  it('merken sich jede Auswahl', () => {
    const speicher = testSpeicher()
    for (const wert of WOCHEN_AUSWAHL) {
      expect(speichereWochenImVerlauf(wert, speicher)).toBe(true)
      expect(ladeWochenImVerlauf(speicher)).toBe(wert)
    }
  })
  it('kommen mit einem gesperrten Speicher zurecht', () => {
    const gesperrt = () => { throw new Error('gesperrt') }
    expect(ladeWochenImVerlauf({ getItem: gesperrt })).toBe(2)
    expect(speichereWochenImVerlauf(4, { setItem: gesperrt })).toBe(false)
  })
})

describe('Abzeichen', () => {
  it('sind ohne Einstellung und bei ungültigen Werten sichtbar', () => {
    expect(ladeAbzeichenSichtbar(testSpeicher())).toBe(true)
    expect(ladeAbzeichenSichtbar(testSpeicher('quatsch'))).toBe(true)
  })
  it('lassen sich ausblenden und wieder einblenden', () => {
    const speicher = testSpeicher()
    for (const sichtbar of [false, true]) {
      expect(speichereAbzeichenSichtbar(sichtbar, speicher)).toBe(true)
      expect(ladeAbzeichenSichtbar(speicher)).toBe(sichtbar)
    }
  })
  it('kommen mit einem gesperrten Speicher zurecht', () => {
    const gesperrt = () => { throw new Error('gesperrt') }
    expect(ladeAbzeichenSichtbar({ getItem: gesperrt })).toBe(true)
    expect(speichereAbzeichenSichtbar(false, { setItem: gesperrt })).toBe(false)
  })
})
