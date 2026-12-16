const ICONS = {
  salto: <path d="M12 20V6M5 12l7-7 7 7" />,
  pulso: <><circle cx="12" cy="12" r="3.2" fill="currentColor" /><path d="M2 12h4M18 12h4M12 2v4M12 18v4" /></>,
  cambio: <path d="M4 9h13l-4-4M20 15H7l4 4" />,
  rayo: <path d="M13 2 5 14h6l-1 8 9-13h-6l1-7Z" fill="currentColor" />,
  escudo: <path d="M12 2.5 20 5.5v6c0 5-3.4 8.4-8 10-4.6-1.6-8-5-8-10v-6Z" />,
  turbo: <path d="m4 6 6 6-6 6M12 6l6 6-6 6" />,
  onda: <><circle cx="12" cy="12" r="2.5" fill="currentColor" /><circle cx="12" cy="12" r="6.2" /><circle cx="12" cy="12" r="9.8" className="opacity-50" /></>,
  disco: <><ellipse cx="12" cy="12" rx="9.5" ry="5" transform="rotate(-25 12 12)" /><circle cx="12" cy="12" r="2.2" fill="currentColor" /></>,
}

export default function ActionIcon({ name, size = 24 }) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {ICONS[name]}
    </svg>
  )
}
