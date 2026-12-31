/** Wie viele vergangene Wochen der Verlauf zeigen kann. Ältere bleiben gespeichert und zählen für Serie und Abzeichen. */
export const WOCHEN_AUSWAHL = [2, 4, 8, 'alle'] as const

export type WochenImVerlauf = (typeof WOCHEN_AUSWAHL)[number]

const VOREINSTELLUNG: WochenImVerlauf = 2
const SCHLUESSEL = '30-pflanzen-challenge.wochen-im-verlauf'

/** Liest die Einstellung. Fehlt sie oder ist sie ungültig, gilt die Voreinstellung. */
export function ladeWochenImVerlauf(speicher?: Pick<Storage, 'getItem'>): WochenImVerlauf {
  try {
    const wert = (speicher ?? localStorage).getItem(SCHLUESSEL)
    return WOCHEN_AUSWAHL.find((w) => String(w) === wert) ?? VOREINSTELLUNG
  } catch {
    // Manche Browser sperren den Speicher, zum Beispiel wenn Websitedaten blockiert sind.
    return VOREINSTELLUNG
  }
}

/** Ergibt false, wenn der Browser das Speichern ablehnt. */
export function speichereWochenImVerlauf(wert: WochenImVerlauf, speicher?: Pick<Storage, 'setItem'>): boolean {
  try {
    (speicher ?? localStorage).setItem(SCHLUESSEL, String(wert))
    return true
  } catch {
    return false
  }
}
