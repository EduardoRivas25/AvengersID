import { Archive, Crown, Fingerprint, IdCard, Library, Medal, Orbit, Rocket, Shapes, ShieldCheck, Sparkles, Swords, UserCog, Users } from 'lucide-react'

const ICONS = {
  ficha: IdCard,
  variante: Shapes,
  multiverso: Orbit,
  perfil: UserCog,
  mision: Rocket,
  equipo: Users,
  elite: Medal,
  veterano: Swords,
  archivo: Archive,
  pleno: Sparkles,
  leyenda: Crown,
  categorias: Library,
  agente: Fingerprint,
}

export default function BadgeIcon({ name, size = 22, className = '' }) {
  const Icon = ICONS[name] ?? ShieldCheck
  return <Icon aria-hidden="true" size={size} className={className} />
}
