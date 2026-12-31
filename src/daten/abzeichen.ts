import { db, type AppDatenbank, type Eintrag } from './db'
import type { Tag } from './kalender'
import { KATEGORIEN, type KategorieId } from './katalog'

/** Eine Woche mit mindestens einem Eintrag. Jede Pflanze steht darin höchstens einmal. */
interface Wochenbild {
  montag: Tag
  eintraege: Eintrag[]
}

/** Sucht in den Wochen mit Einträgen, die früheste zuerst, die Woche, in der die Bedingung zum ersten Mal erfüllt war. */
type Bedingung = (wochen: Wochenbild[]) => Tag | undefined

export interface Abzeichen {
  id: string
  name: string
  /** Kurze Erklärung. Bei offenen Abzeichen ist sie zugleich die Einladung. */
  satz: string
  /** Jeder Strich hat die Farbe einer Kategorie. Platz ist für 30 Striche, 18 Strahlen, 3 Bohnen, 3 Keime und 6 Zweige. */
  bild: { form: 'striche' | 'stern' | 'schote' | 'keime' | 'wurzeln'; teile: KategorieId[] }
  erreichtIn: Bedingung
}

const inEinerWoche = (passt: (eintraege: Eintrag[]) => boolean): Bedingung => (wochen) => wochen.find((w) => passt(w.eintraege))?.montag

const pflanzenProWoche = (anzahl: number) => inEinerWoche((eintraege) => eintraege.length >= anzahl)

const wochenMitEintraegen = (anzahl: number): Bedingung => (wochen) => wochen[anzahl - 1]?.montag

/** Geht die Wochen durch und merkt sich dabei alle Pflanzen aus den Wochen davor. */
const mitVorgeschichte = (passt: (eintraege: Eintrag[], vorher: Set<string>) => boolean): Bedingung => (wochen) => {
  const vorher = new Set<string>()
  return wochen.find(({ eintraege }) => {
    const ergebnis = passt(eintraege, vorher)
    for (const e of eintraege) vorher.add(e.pflanzeId)
    return ergebnis
  })?.montag
}

const neue = (eintraege: Eintrag[], vorher: Set<string>) => eintraege.filter((e) => !vorher.has(e.pflanzeId)).length

const verschiedene = (anzahl: number) => mitVorgeschichte((eintraege, vorher) => vorher.size + neue(eintraege, vorher) >= anzahl)

const mal = (anzahl: number, kategorie: KategorieId): KategorieId[] => Array.from({ length: anzahl }, () => kategorie)
const bunt = (anzahl: number): KategorieId[] => Array.from({ length: anzahl }, (_, i) => KATEGORIEN[i % KATEGORIEN.length]!.id)

/** Alle Abzeichen in der Reihenfolge der Anzeige. Ein neues braucht nur einen Eintrag hier und einen Fall im Test. */
export const ABZEICHEN: Abzeichen[] = [
  {
    id: 'erster-strich', name: 'Erster Strich', satz: 'Die erste Pflanze',
    bild: { form: 'striche', teile: ['obst'] }, erreichtIn: pflanzenProWoche(1),
  },
  {
    id: 'zehn', name: 'Zehn auf einen Streich', satz: '10 Pflanzen in einer Woche',
    bild: { form: 'striche', teile: [...mal(5, 'gemuese'), ...mal(5, 'obst')] }, erreichtIn: pflanzenProWoche(10),
  },
  {
    id: 'bunte-woche', name: 'Bunte Woche', satz: '20 Pflanzen in einer Woche',
    bild: { form: 'striche', teile: bunt(20) }, erreichtIn: pflanzenProWoche(20),
  },
  {
    id: 'volle-dreissig', name: 'Volle Dreißig', satz: '30 Pflanzen in einer Woche',
    bild: { form: 'striche', teile: KATEGORIEN.flatMap((k) => mal(5, k.id)) }, erreichtIn: pflanzenProWoche(30),
  },
  {
    id: 'von-allem', name: 'Von allem etwas', satz: 'Etwas aus allen sechs Kategorien in einer Woche',
    bild: { form: 'stern', teile: bunt(6) },
    erreichtIn: inEinerWoche((eintraege) => new Set(eintraege.map((e) => e.kategorie)).size === KATEGORIEN.length),
  },
  {
    id: 'bohnenfreund', name: 'Bohnenfreund', satz: '3 verschiedene Hülsenfrüchte in einer Woche',
    bild: { form: 'schote', teile: mal(3, 'huelsenfruechte') },
    erreichtIn: inEinerWoche((eintraege) => eintraege.filter((e) => e.kategorie === 'huelsenfruechte').length >= 3),
  },
  {
    id: 'neuland', name: 'Neuland', satz: '3 Pflanzen in einer Woche, die in keiner früheren Woche dabei waren',
    bild: { form: 'keime', teile: ['kraeuter', 'gemuese', 'vollkorn'] },
    // In der allerersten Woche wäre jede Pflanze neu, deshalb zählt sie nicht.
    erreichtIn: mitVorgeschichte((eintraege, vorher) => vorher.size > 0 && neue(eintraege, vorher) >= 3),
  },
  {
    id: 'pflanzenkenner', name: 'Pflanzenkenner', satz: 'Insgesamt 50 verschiedene Pflanzen',
    bild: { form: 'stern', teile: bunt(12) }, erreichtIn: verschiedene(50),
  },
  {
    id: 'pflanzenprofi', name: 'Pflanzenprofi', satz: 'Insgesamt 100 verschiedene Pflanzen',
    bild: { form: 'stern', teile: bunt(18) }, erreichtIn: verschiedene(100),
  },
  {
    id: 'wurzeln-geschlagen', name: 'Wurzeln geschlagen', satz: '4 Wochen mit Einträgen, auch mit Pausen',
    bild: { form: 'wurzeln', teile: mal(2, 'gemuese') }, erreichtIn: wochenMitEintraegen(4),
  },
  {
    id: 'fest-verwurzelt', name: 'Fest verwurzelt', satz: '12 Wochen mit Einträgen, auch mit Pausen',
    bild: { form: 'wurzeln', teile: mal(6, 'gemuese') }, erreichtIn: wochenMitEintraegen(12),
  },
]

/** Alle Abzeichen mit dem Montag der Woche, in der sie erreicht wurden. Offene haben keinen. */
export function abzeichenStand(eintraege: Eintrag[]): { abzeichen: Abzeichen; montag?: Tag }[] {
  const jeWoche = new Map<Tag, Eintrag[]>()
  for (const e of eintraege) {
    const liste = jeWoche.get(e.woche)
    if (liste) liste.push(e)
    else jeWoche.set(e.woche, [e])
  }
  const wochen = [...jeWoche].map(([montag, liste]) => ({ montag, eintraege: liste })).sort((a, b) => a.montag.localeCompare(b.montag))
  return ABZEICHEN.map((abzeichen) => {
    const montag = abzeichen.erreichtIn(wochen)
    return { abzeichen, ...(montag && { montag }) }
  })
}

/** Führt das Eintragen aus und ergibt die Abzeichen, die dadurch neu sind. Schnelles Tippen läuft nacheinander. */
export function trageMitAbzeichen(eintragen: () => Promise<void>, d: AppDatenbank = db): Promise<Abzeichen[]> {
  return d.transaction('rw', d.eintraege, async () => {
    const erreicht = async () => abzeichenStand(await d.eintraege.toArray()).filter((s) => s.montag).map((s) => s.abzeichen)
    const vorher = await erreicht()
    await eintragen()
    return (await erreicht()).filter((a) => !vorher.includes(a))
  })
}
