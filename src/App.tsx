import { Link, Navigate, NavLink, Route, Routes, ScrollRestoration } from 'react-router'
import { DatenbankHinweis } from './komponenten/DatenbankHinweis'
import { Symbol, type SymbolName } from './komponenten/Symbol'
import { UpdateHinweis } from './komponenten/UpdateHinweis'
import { EigeneSeite } from './seiten/EigeneSeite'
import { EinstellungenSeite } from './seiten/EinstellungenSeite'
import { InfosSeite } from './seiten/InfosSeite'
import { VerlaufSeite } from './seiten/VerlaufSeite'
import { FruehereWocheSeite, WocheSeite } from './seiten/WocheSeite'

const BEREICHE: { pfad: string; name: string; symbol: SymbolName }[] = [
  { pfad: '/', name: 'Woche', symbol: 'woche' },
  { pfad: '/verlauf', name: 'Verlauf', symbol: 'verlauf' },
  { pfad: '/eigene', name: 'Eigene', symbol: 'eigene' },
  { pfad: '/infos', name: 'Infos', symbol: 'infos' },
]

export function App() {
  return (
    <>
      <header className="kopf">
        <span className="marke">30-Pflanzen-Challenge</span>
        <Link to="/einstellungen" className="symbolknopf" aria-label="Einstellungen">
          <Symbol name="einstellungen" />
        </Link>
      </header>

      <main>
        <DatenbankHinweis />
        <Routes>
          <Route path="/" element={<WocheSeite />} />
          <Route path="/woche/:montag" element={<FruehereWocheSeite />} />
          <Route path="/verlauf" element={<VerlaufSeite />} />
          <Route path="/eigene" element={<EigeneSeite />} />
          <Route path="/infos" element={<InfosSeite />} />
          <Route path="/einstellungen" element={<EinstellungenSeite />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>

      <ScrollRestoration />
      <UpdateHinweis />
      <nav className="leiste" aria-label="Hauptbereiche">
        {BEREICHE.map((b) => (
          <NavLink key={b.pfad} to={b.pfad} end={b.pfad === '/'}>
            <Symbol name={b.symbol} />
            <span>{b.name}</span>
          </NavLink>
        ))}
      </nav>
    </>
  )
}
