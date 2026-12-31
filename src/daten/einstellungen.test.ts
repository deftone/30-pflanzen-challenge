import { describe, expect, it } from 'vitest'
import { ladeWochenImVerlauf, speichereWochenImVerlauf, WOCHEN_AUSWAHL } from './einstellungen'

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
