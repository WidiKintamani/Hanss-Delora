import { CustomConnectButton } from './CustomConnectButton'
import { SunIcon, MoonIcon } from './Icons'

interface TopBarProps {
  isDark: boolean
  onToggleTheme: () => void
  onOpenSidebar?: () => void
}

export function TopBar({ isDark, onToggleTheme, onOpenSidebar }: TopBarProps) {
  return (
    <header
      className="fixed top-0 left-0 right-0 z-50 flex items-center justify-between px-4 md:px-6"
      style={{ minHeight: '64px', background: 'var(--card)', backdropFilter: 'blur(24px)', WebkitBackdropFilter: 'blur(24px)', borderBottom: '1px solid var(--border)' }}
    >
      {/* Hamburger Menu & Logo */}
      <div className="flex items-center gap-3">
        <button
          onClick={onOpenSidebar}
          className="md:hidden p-1 mr-1 text-foreground hover:opacity-80 transition-opacity"
          aria-label="Open Menu"
        >
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <line x1="3" y1="12" x2="21" y2="12"></line>
            <line x1="3" y1="6" x2="21" y2="6"></line>
            <line x1="3" y1="18" x2="21" y2="18"></line>
          </svg>
        </button>
        <div className="flex items-center justify-center w-8 h-8 rounded-lg" style={{ background: '#7f77dd' }}>
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
            <path d="M4 6 L12 4 L20 6 L20 12 C20 17 12 21 12 21 C12 21 4 17 4 12 Z" stroke="white" strokeWidth="1.5" fill="none"/>
            <path d="M8 12 L11 15 L16 9" stroke="white" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
        </div>
        <div className="font-bold text-[15px] tracking-tight" style={{ color: 'var(--foreground)' }}>
          Hanss <span style={{ color: '#7f77dd' }}>X</span> Delora
        </div>
      </div>

      <div className="flex items-center gap-3">
        <button
          onClick={onToggleTheme}
          className="w-10 h-10 flex items-center justify-center rounded-full transition-all hover:opacity-80"
          style={{ background: 'var(--input-bg)', border: '1px solid var(--border)', color: 'var(--foreground)' }}
        >
          {isDark ? <SunIcon size={16} /> : <MoonIcon size={16} />}
        </button>
        <CustomConnectButton />
      </div>
    </header>
  )
}
