const PFADE = {
  woche: 'M6 5v14M10 5v14M14 5v14M18 5v14M3.5 15.5l17-7',
  verlauf: 'M4 6h16v14H4zM4 10.5h16M8 3.5v4M16 3.5v4',
  eigene: 'M12 21v-9M12 14c-5 0-7.5-2.5-7.5-7 5 0 7.5 2.5 7.5 7zM12 11c0-4 2.5-6.5 7.5-6.5 0 4.5-2.5 6.5-7.5 6.5z',
  einstellungen: 'M4 7h9M17 7h3M4 17h3M11 17h9M15 5v4M9 15v4',
  infos: 'M12 11v6M12 7.5v.1M3.5 12a8.5 8.5 0 1 0 17 0 8.5 8.5 0 1 0-17 0',
  haken: 'M5 12.5l4.5 4.5L19 7.5',
  leeren: 'M6 6l12 12M18 6L6 18',
}

export type SymbolName = keyof typeof PFADE

export function Symbol({ name }: { name: SymbolName }) {
  return (
    <svg className="symbol" viewBox="0 0 24 24" aria-hidden="true">
      <path d={PFADE[name]} />
    </svg>
  )
}
