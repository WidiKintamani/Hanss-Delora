interface IconProps {
  active?: boolean
  size?: number
  className?: string
}

const ACTIVE = '#7f77dd'
const INACTIVE = '#6b6b8a'

export function DashboardIcon({ active, size = 18 }: IconProps) {
  const c = active ? ACTIVE : INACTIVE
  return (
    <svg width={size} height={size} viewBox="0 0 256 256" fill="none" xmlns="http://www.w3.org/2000/svg">
      <rect x="20" y="20" width="90" height="90" rx="14" fill={active ? `${ACTIVE}40` : 'none'} stroke={c} strokeWidth="16"/>
      <rect x="146" y="20" width="90" height="90" rx="14" fill="none" stroke={c} strokeWidth="16"/>
      <rect x="20" y="146" width="90" height="90" rx="14" fill="none" stroke={c} strokeWidth="16"/>
      <rect x="146" y="146" width="90" height="90" rx="14" fill="none" stroke={c} strokeWidth="16"/>
    </svg>
  )
}

export function SwapIcon({ active, size = 18 }: IconProps) {
  const c = active ? ACTIVE : INACTIVE
  return (
    <svg width={size} height={size} viewBox="0 0 256 256" fill="none" xmlns="http://www.w3.org/2000/svg">
      <circle cx="52" cy="128" r="28" fill={c} opacity="0.85"/>
      <circle cx="204" cy="128" r="28" fill={c} opacity="0.85"/>
      <path d="M80 110 L176 110 L155 85" stroke={c} strokeWidth="16" strokeLinecap="round" strokeLinejoin="round" fill="none"/>
      <path d="M176 146 L80 146 L101 171" stroke={c} strokeWidth="16" strokeLinecap="round" strokeLinejoin="round" fill="none"/>
    </svg>
  )
}

export function BridgeIcon({ active, size = 18 }: IconProps) {
  const c = active ? ACTIVE : INACTIVE
  return (
    <svg width={size} height={size} viewBox="0 0 256 256" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M24 180 Q128 60 232 180" stroke={c} strokeWidth="16" fill="none" strokeLinecap="round"/>
      <rect x="24" y="180" width="20" height="52" rx="6" fill={c}/>
      <rect x="212" y="180" width="20" height="52" rx="6" fill={c}/>
      <path d="M24 180 Q128 60 232 180 L232 220 Q128 100 24 220 Z" fill={c} opacity="0.15"/>
      <line x1="96" y1="108" x2="96" y2="232" stroke={c} strokeWidth="10" strokeLinecap="round"/>
      <line x1="160" y1="108" x2="160" y2="232" stroke={c} strokeWidth="10" strokeLinecap="round"/>
    </svg>
  )
}

export function QuoteIcon({ active, size = 18 }: IconProps) {
  const c = active ? ACTIVE : INACTIVE
  return (
    <svg width={size} height={size} viewBox="0 0 256 256" fill="none" xmlns="http://www.w3.org/2000/svg">
      <circle cx="110" cy="110" r="76" stroke={c} strokeWidth="16"/>
      <line x1="166" y1="166" x2="228" y2="228" stroke={c} strokeWidth="20" strokeLinecap="round"/>
      <line x1="110" y1="74" x2="110" y2="146" stroke={c} strokeWidth="16" strokeLinecap="round"/>
      <line x1="74" y1="110" x2="146" y2="110" stroke={c} strokeWidth="16" strokeLinecap="round"/>
    </svg>
  )
}

export function HistoryIcon({ active, size = 18 }: IconProps) {
  const c = active ? ACTIVE : INACTIVE
  return (
    <svg width={size} height={size} viewBox="0 0 256 256" fill="none" xmlns="http://www.w3.org/2000/svg">
      <circle cx="128" cy="128" r="96" fill={active ? `${ACTIVE}20` : 'transparent'} stroke={c} strokeWidth="16"/>
      <path d="M128 72 L128 128 L164 156" stroke={c} strokeWidth="16" strokeLinecap="round" strokeLinejoin="round" fill="none"/>
      <path d="M44 80 Q28 100 28 128" stroke={c} strokeWidth="14" strokeLinecap="round" fill="none" strokeDasharray="4 8"/>
    </svg>
  )
}

export function SettingsIcon({ active, size = 18 }: IconProps) {
  const c = active ? ACTIVE : INACTIVE
  return (
    <svg width={size} height={size} viewBox="0 0 256 256" fill="none" xmlns="http://www.w3.org/2000/svg">
      <circle cx="128" cy="128" r="36" fill={active ? `${ACTIVE}33` : 'none'} stroke={c} strokeWidth="16"/>
      <path d="M128 24 L128 52 M128 204 L128 232 M24 128 L52 128 M204 128 L232 128 M55 55 L75 75 M181 181 L201 201 M201 55 L181 75 M75 181 L55 201" stroke={c} strokeWidth="14" strokeLinecap="round"/>
    </svg>
  )
}

export function SwapArrowIcon({ active, size = 18 }: IconProps) {
  const c = active ? ACTIVE : INACTIVE
  return (
    <svg width={size} height={size} viewBox="0 0 256 256" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M88 52 L88 204 M88 52 L56 88 M88 52 L120 88" stroke={c} strokeWidth="18" strokeLinecap="round" strokeLinejoin="round" fill="none"/>
      <path d="M168 204 L168 52 M168 204 L136 168 M168 204 L200 168" stroke={c} strokeWidth="18" strokeLinecap="round" strokeLinejoin="round" fill="none"/>
    </svg>
  )
}

export function GearIcon({ size = 14, className }: { size?: number; className?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 256 256" fill="none" xmlns="http://www.w3.org/2000/svg" className={className}>
      <circle cx="128" cy="128" r="36" fill="rgba(127,119,221,0.2)" stroke="#6b6b8a" strokeWidth="16"/>
      <path d="M128 24 L128 52 M128 204 L128 232 M24 128 L52 128 M204 128 L232 128 M55 55 L75 75 M181 181 L201 201 M201 55 L181 75 M75 181 L55 201" stroke="#6b6b8a" strokeWidth="14" strokeLinecap="round"/>
    </svg>
  )
}

export function SunIcon({ size = 18 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 256 256" fill="none" xmlns="http://www.w3.org/2000/svg">
      <circle cx="128" cy="128" r="52" fill="#f6c90e" opacity="0.9"/>
      <path d="M128 24 L128 48 M128 208 L128 232 M24 128 L48 128 M208 128 L232 128 M59 59 L76 76 M180 180 L197 197 M197 59 L180 76 M76 180 L59 197" stroke="#f6c90e" strokeWidth="14" strokeLinecap="round"/>
    </svg>
  )
}

export function MoonIcon({ size = 18 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 256 256" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M108 24C60 38 28 84 28 128c0 55 45 100 100 100 44 0 90-32 104-80-88 24-148-36-124-124Z" fill="#a09af0" opacity="0.9"/>
    </svg>
  )
}

export function ChevronDownIcon({ size = 14, className }: { size?: number; className?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 256 256" fill="none" xmlns="http://www.w3.org/2000/svg" className={className}>
      <path d="M52 96 L128 172 L204 96" stroke="currentColor" strokeWidth="20" strokeLinecap="round" strokeLinejoin="round"/>
    </svg>
  )
}

export function ExternalLinkIcon({ size = 12 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 256 256" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M136 44 L212 44 L212 120" stroke="currentColor" strokeWidth="18" strokeLinecap="round" strokeLinejoin="round"/>
      <path d="M212 44 L108 148" stroke="currentColor" strokeWidth="18" strokeLinecap="round"/>
      <path d="M108 64 L44 64 L44 212 L192 212 L192 148" stroke="currentColor" strokeWidth="18" strokeLinecap="round" strokeLinejoin="round"/>
    </svg>
  )
}
