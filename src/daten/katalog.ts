export const KATEGORIEN = [
  { id: 'obst', name: 'Obst' },
  { id: 'gemuese', name: 'Gemüse' },
  { id: 'kraeuter', name: 'Kräuter und Gewürze' },
  { id: 'huelsenfruechte', name: 'Hülsenfrüchte' },
  { id: 'vollkorn', name: 'Vollkorn' },
  { id: 'nuesse', name: 'Nüsse und Samen' },
] as const

export type KategorieId = (typeof KATEGORIEN)[number]['id']

export interface Pflanze {
  id: string
  name: string
  kategorie: KategorieId
  /** Andere Namen derselben Pflanze. Die Suche findet sie, gezählt wird trotzdem nur einmal. */
  auch: string[]
}

/**
 * Eine Pflanze pro Eintrag, andere Namen nach dem Doppelpunkt.
 * Achtung: Aus dem ersten Namen entsteht die ID. Wird er geändert, verliert die laufende Woche diesen Strich.
 */
const LISTE: Record<KategorieId, string> = {
  obst: `Ananas; Apfel; Aprikose: Marille; Banane; Birne; Blaubeeren: Heidelbeeren; Brombeeren; Cranberrys;
    Datteln; Erdbeeren; Feigen; Granatapfel; Grapefruit: Pampelmuse; Himbeeren; Holunderbeeren;
    Honigmelone: Zuckermelone; Johannisbeeren: Ribisel, Cassis; Kaki: Sharon; Kirschen; Kiwi; Kokosnuss: Kokosraspeln;
    Limette; Litschi; Mandarine: Clementine; Mango; Maracuja: Passionsfrucht; Mirabellen; Nektarine;
    Orange: Apfelsine; Papaya; Pfirsich; Pflaumen: Zwetschgen; Physalis; Quitte; Rhabarber; Sanddorn; Stachelbeeren;
    Wassermelone; Weintrauben: Trauben, Rosinen, Sultaninen; Zitrone`,
  gemuese: `Artischocke; Aubergine: Melanzani; Avocado; Blumenkohl: Karfiol; Brokkoli: Broccoli; Champignons;
    Chicorée; Chinakohl; Eisbergsalat; Endivie; Feldsalat: Ackersalat, Rapunzel; Fenchel: Fenchelsamen;
    Frühlingszwiebel: Lauchzwiebel; Grünkohl; Gurke; Kartoffel: Erdäpfel; Knoblauch; Kohlrabi; Kopfsalat;
    Kürbis: Hokkaido, Butternut; Lauch: Porree; Mais: Popcorn; Mangold; Möhre: Karotte; Okra; Oliven; Pak Choi;
    Paprika: Paprikapulver; Pastinake; Petersilienwurzel; Pfifferlinge; Radicchio; Radieschen; Rettich; Romanasalat;
    Rosenkohl; Rote Bete: Rote Rübe, Randen; Rotkohl: Blaukraut; Rucola: Rauke; Schwarzwurzel; Sellerie: Knollensellerie;
    Spargel; Spinat; Spitzkohl; Staudensellerie: Stangensellerie; Steckrübe; Süßkartoffel; Tomate: Paradeiser;
    Topinambur; Weißkohl: Weißkraut, Sauerkraut; Wirsing; Zucchini; Zwiebel`,
  kraeuter: `Anis; Bärlauch; Basilikum; Bohnenkraut; Chili: Peperoncino; Dill; Estragon; Gewürznelken: Nelken; Ingwer;
    Kardamom; Kerbel; Koriander; Kresse; Kreuzkümmel: Cumin; Kümmel; Kurkuma: Gelbwurz; Liebstöckel: Maggikraut; Lorbeer;
    Majoran; Meerrettich: Kren; Minze: Pfefferminze; Muskatnuss; Oregano; Petersilie; Pfeffer; Piment; Rosmarin; Safran;
    Salbei; Schnittlauch; Schwarzkümmel; Senfkörner: Senfsaat; Sternanis; Thymian; Vanille; Wacholderbeeren; Zimt;
    Zitronengras; Zitronenmelisse: Melisse`,
  huelsenfruechte: `Augenbohnen; Belugalinsen; Berglinsen; Dicke Bohnen: Ackerbohnen, Saubohnen; Erbsen;
    Grüne Bohnen: Buschbohnen, Prinzessbohnen; Grüne Linsen: Tellerlinsen; Kichererbsen: Hummus; Kidneybohnen; Lupinen;
    Mungbohnen: Mungbohnensprossen; Rote Linsen; Schwarze Bohnen; Sojabohnen: Edamame, Tofu, Tempeh; Wachtelbohnen;
    Weiße Bohnen; Zuckerschoten: Kaiserschoten`,
  vollkorn: `Amaranth; Buchweizen; Dinkel: Dinkelvollkorn, Grünkern; Einkorn; Emmer; Gerste; Hafer: Haferflocken, Porridge;
    Hirse; Quinoa; Roggen: Roggenvollkorn; Teff; Vollkornreis: Naturreis; Weizenvollkorn: Vollkornweizen; Wildreis`,
  nuesse: `Cashewkerne; Chiasamen; Erdnüsse; Flohsamen; Hanfsamen; Haselnüsse; Kürbiskerne; Leinsamen;
    Macadamianüsse; Mandeln; Maronen: Esskastanien; Mohn; Paranüsse; Pekannüsse; Pinienkerne; Pistazien;
    Sesam: Tahin; Sonnenblumenkerne; Walnüsse`,
}

/** Kleinbuchstaben ohne Umlaute: „Möhre“, „MOEHRE“ und „moehre“ werden gleich. */
export function vereinfache(text: string): string {
  return text.trim().toLowerCase()
    .replaceAll('ä', 'ae').replaceAll('ö', 'oe').replaceAll('ü', 'ue').replaceAll('ß', 'ss')
    .normalize('NFD').replace(/[^a-z0-9 -]/g, '').replace(/[ -]+/g, '-')
}

export const KATALOG: Pflanze[] = KATEGORIEN.flatMap(({ id: kategorie }) =>
  LISTE[kategorie].split(';').map((eintrag) => {
    const [name = '', auch = ''] = eintrag.split(':').map((t) => t.trim())
    return { id: vereinfache(name), name, kategorie, auch: auch ? auch.split(',').map((t) => t.trim()) : [] }
  }),
)

/** Zum Vergleichen: ohne Umlautpunkte und Mehrzahl-Endung, damit „Äpfel“ und „Apfel“ dieselbe Pflanze sind. */
function stamm(text: string): string {
  return vereinfache(text).replace(/ae/g, 'a').replace(/oe/g, 'o').replace(/ue/g, 'u').replace(/(en|n|e|s)$/, '')
}

export function findeGleiche(name: string, pflanzen: Pflanze[]): Pflanze | undefined {
  const gesucht = stamm(name)
  return gesucht ? pflanzen.find((p) => [p.name, ...p.auch].some((n) => stamm(n) === gesucht)) : undefined
}

export function suche(text: string, pflanzen: Pflanze[]): Pflanze[] {
  const wort = vereinfache(text)
  if (!wort) return pflanzen
  const ohnePunkte = wort.replace(/ae/g, 'a').replace(/oe/g, 'o').replace(/ue/g, 'u')
  return pflanzen.filter((p) => [p.name, ...p.auch].some((n) => {
    const v = vereinfache(n)
    return v.includes(wort) || v.replace(/ae/g, 'a').replace(/oe/g, 'o').replace(/ue/g, 'u').includes(ohnePunkte)
  }) || findeGleiche(text, [p]) !== undefined)
}

const ZAEHLT_NICHT: [RegExp, string][] = [
  [/(saft|nektar|limonade|smoothie)$/, 'Saft zählt nicht. Die ganze Frucht schon.'],
  [/(marmelade|konfituere|gelee)$/, 'Marmelade zählt nicht. Die ganze Frucht schon.'],
  [/(drink|milch)$/, 'Pflanzendrinks zählen nicht. Die Pflanze selbst schon.'],
  [/(zucker|sirup)$/, 'Zucker zählt nicht.'],
  [/(weissmehl|weissbrot|toast|toastbrot|broetchen)$/, 'Weißmehl zählt nicht. Das volle Korn schon.'],
  [/(chips|pommes|fertigpizza|fertiggericht)$/, 'Fertigprodukte zählen nicht. Frische Zutaten schon.'],
]

/** Erklärt, warum etwas nach den Regeln nicht zählt. Ergibt undefined, wenn nichts dagegen spricht. */
export function warumNicht(name: string): string | undefined {
  const wort = vereinfache(name)
  return ZAEHLT_NICHT.find(([muster]) => muster.test(wort))?.[1]
}
