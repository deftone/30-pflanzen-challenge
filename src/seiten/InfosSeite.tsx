import { SicherungBereich } from '../komponenten/SicherungBereich'
import { VerlaufEinstellung } from '../komponenten/VerlaufEinstellung'

export function InfosSeite() {
  return (
    <>
      <h1>So wird gezählt</h1>
      <p>Das Ziel sind 30 verschiedene Pflanzen von Montag bis Sonntag. Jede Pflanze zählt einmal pro Woche, egal wie oft du sie isst.</p>
      <p>Auch weniger als 30 sind völlig in Ordnung. Jede Pflanze ist ein Gewinn.</p>

      <h2>Das zählt</h2>
      <p>Obst, Gemüse, Kräuter und Gewürze, Hülsenfrüchte, Vollkorn, Nüsse und Samen.</p>

      <h2>Das zählt nicht</h2>
      <ul>
        <li>Weißmehl- und Fertigprodukte</li>
        <li>Zucker</li>
        <li>Saft</li>
        <li>Marmelade</li>
        <li>Pflanzendrinks</li>
      </ul>

      <h2>Verlauf</h2>
      <VerlaufEinstellung />

      <h2>Deine Daten</h2>
      <p>Alles bleibt auf diesem Gerät. Es gibt kein Konto und kein Tracking. Wenn du im Browser die Websitedaten löschst, sind auch deine Wochen gelöscht.</p>
      <SicherungBereich />

      <h2>Auf den Startbildschirm</h2>
      <p>Android: Öffne in Chrome das Menü mit den drei Punkten und wähle „Zum Startbildschirm hinzufügen“.</p>
      <p>iPhone: Tippe in Safari auf „Teilen“ und dann auf „Zum Home-Bildschirm“.</p>
      <p>Danach geht die App auch ohne Internet.</p>
    </>
  )
}
