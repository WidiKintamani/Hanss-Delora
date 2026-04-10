import { ConnectButton } from '@rainbow-me/rainbowkit'
import { SunIcon, MoonIcon } from './Icons'

interface MobileHeaderProps {
  isDark: boolean
  onToggleTheme: () => void
}

export function MobileHeader({ isDark, onToggleTheme }: MobileHeaderProps) {
  return (
    <header
      className="fixed top-0 left-0 right-0 z-40 md:hidden flex items-center justify-between px-4"
      style={{ height: '56px', background: 'var(--card)', borderBottom: '1px solid var(--border)' }}
    >
      <div className="flex items-center gap-2">
        <div className="flex items-center justify-center w-7 h-7 rounded-lg" style={{ background: '#7f77dd' }}>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
            <path d="M4 6 L12 4 L20 6 L20 12 C20 17 12 21 12 21 C12 21 4 17 4 12 Z" stroke="white" strokeWidth="1.5" fill="none"/>
            <path d="M8 12 L11 15 L16 9" stroke="white" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
        </div>
        <span className="font-semibold text-sm" style={{ color: 'var(--foreground)' }}>
          Hanss <span style={{ color: '#7f77dd' }}>X</span> Delora
        </span>
      </div>

      <div className="flex items-center gap-2">
        <button
          onClick={onToggleTheme}
          className="w-8 h-8 flex items-center justify-center rounded-lg transition-all hover:opacity-80"
          style={{ background: 'var(--input-bg)', border: '1px solid var(--border)' }}
        >
          {isDark ? <SunIcon size={14} /> : <MoonIcon size={14} />}
        </button>
        <ConnectButton
          chainStatus="none"
          accountStatus="avatar"
          showBalance={false}
        />
      </div>
    </header>
  )
}
