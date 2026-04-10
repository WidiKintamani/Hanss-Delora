import { useEffect, useRef, useState } from 'react'
import { useAccount } from 'wagmi'
import { animateEnter } from '../utils/animate'

interface SettingsPageProps {
  isDark: boolean
  onToggleTheme: () => void
  slippage: number
  onSlippageChange: (v: number) => void
}

export function SettingsPage({ isDark, onToggleTheme, slippage, onSlippageChange }: SettingsPageProps) {
  const { address, isConnected } = useAccount()
  const containerRef = useRef<HTMLDivElement>(null)
  const [slippageInput, setSlippageInput] = useState(String(slippage * 100))
  const [slippageError, setSlippageError] = useState('')

  useEffect(() => {
    animateEnter(containerRef.current)
  }, [])

  const handleSlippageSave = () => {
    const val = parseFloat(slippageInput)
    if (isNaN(val) || val <= 0) { setSlippageError('Invalid slippage.'); return }
    if (val > 50) { setSlippageError('Slippage too high.'); return }
    setSlippageError('')
    onSlippageChange(val / 100)
  }

  const slippageNum = parseFloat(slippageInput)
  const slippageWarning = !isNaN(slippageNum) && slippageNum > 5 && slippageNum <= 50
  const slippageTooHigh = !isNaN(slippageNum) && slippageNum > 50

  const socials = [
    { label: 'GitHub', href: 'https://github.com/WidiKintamani', icon: <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2C6.48 2 2 6.48 2 12c0 4.42 2.87 8.17 6.84 9.5.5.08.66-.23.66-.5v-1.69c-2.77.6-3.36-1.34-3.36-1.34-.46-1.16-1.11-1.47-1.11-1.47-.91-.62.07-.6.07-.6 1 .07 1.53 1.03 1.53 1.03.87 1.52 2.34 1.07 2.91.83.09-.65.35-1.09.63-1.34-2.22-.25-4.55-1.11-4.55-4.92 0-1.11.38-2 1.03-2.71-.1-.25-.45-1.29.1-2.64 0 0 .84-.27 2.75 1.02.79-.22 1.65-.33 2.5-.33.85 0 1.71.11 2.5.33 1.91-1.29 2.75-1.02 2.75-1.02.55 1.35.2 2.39.1 2.64.65.71 1.03 1.6 1.03 2.71 0 3.82-2.34 4.66-4.57 4.91.36.31.69.92.69 1.85V21c0 .27.16.59.67.5C19.14 20.16 22 16.42 22 12A10 10 0 0012 2z"/></svg> },
    { label: 'Telegram', href: 'https://t.me/akrapovic25', icon: <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm4.64 6.8l-1.69 7.97c-.12.56-.48.7-.97.43l-2.69-1.98-1.3 1.25c-.14.14-.27.27-.55.27l.2-2.77 5.07-4.59c.22-.2-.05-.3-.34-.1L7.19 13.4l-2.67-.84c-.58-.18-.59-.58.12-.86l10.42-4.02c.48-.17.9.12.72.86l.86-.54z"/></svg> },
    { label: 'X', href: 'https://x.com/0xHanssfzl', icon: <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/></svg> },
  ]

  return (
    <div ref={containerRef} className="space-y-6 max-w-xl">
      <div className="animate-card">
        <h1 className="text-2xl font-semibold" style={{ color: 'var(--foreground)' }}>Settings</h1>
        <p className="text-sm mt-1" style={{ color: 'var(--muted-foreground)' }}>Preferences and app information</p>
      </div>

      <div className="animate-card rounded-xl overflow-hidden" style={{ background: 'var(--card)', border: '1px solid var(--border)' }}>
        <div className="px-5 py-4 border-b" style={{ borderColor: 'var(--border)' }}>
          <h2 className="font-semibold text-sm" style={{ color: 'var(--foreground)' }}>Preferences</h2>
        </div>
        <div className="p-5 space-y-5">
          <div className="flex items-center justify-between">
            <div>
              <div className="font-medium text-sm" style={{ color: 'var(--foreground)' }}>Theme</div>
              <div className="text-xs mt-0.5" style={{ color: 'var(--muted-foreground)' }}>Currently {isDark ? 'dark' : 'light'} mode</div>
            </div>
            <button onClick={onToggleTheme} className="px-4 py-2 rounded-lg text-sm font-medium transition-all hover:opacity-80" style={{ background: 'var(--input-bg)', color: 'var(--foreground)', border: '1px solid var(--border)' }}>
              Switch to {isDark ? 'Light' : 'Dark'}
            </button>
          </div>
          <div>
            <div className="flex items-center justify-between mb-2">
              <div>
                <div className="font-medium text-sm" style={{ color: 'var(--foreground)' }}>Slippage Tolerance</div>
                <div className="text-xs mt-0.5" style={{ color: 'var(--muted-foreground)' }}>Current: {(slippage * 100).toFixed(1)}%</div>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <input type="number" value={slippageInput} onChange={e => { setSlippageInput(e.target.value); setSlippageError('') }}
                className="w-24 px-3 py-2 text-sm rounded-lg outline-none"
                style={{ background: 'var(--input-bg)', border: `1px solid ${slippageTooHigh ? '#e74c3c' : 'var(--border)'}`, color: 'var(--foreground)' }}
                step="0.1" min="0.1" max="100" />
              <span className="text-sm" style={{ color: 'var(--muted-foreground)' }}>%</span>
              <button onClick={handleSlippageSave} disabled={slippageTooHigh}
                className="px-4 py-2 rounded-lg text-sm font-medium transition-all hover:opacity-80 disabled:opacity-40"
                style={{ background: '#7f77dd', color: 'white' }}>Save</button>
            </div>
            {slippageWarning && (
              <div className="mt-2 px-3 py-2 rounded-lg text-xs" style={{ background: 'rgba(243,156,18,0.15)', color: '#f39c12', border: '1px solid rgba(243,156,18,0.3)' }}>
                High slippage. May be frontrun.
              </div>
            )}
            {slippageTooHigh && (
              <div className="mt-2 px-3 py-2 rounded-lg text-xs" style={{ background: 'rgba(231,76,60,0.15)', color: '#e74c3c', border: '1px solid rgba(231,76,60,0.3)' }}>
                Slippage too high. Max is 50%.
              </div>
            )}
            {slippageError && <div className="mt-2 text-xs" style={{ color: '#e74c3c' }}>{slippageError}</div>}
          </div>
        </div>
      </div>

      <div className="animate-card rounded-xl overflow-hidden" style={{ background: 'var(--card)', border: '1px solid var(--border)' }}>
        <div className="px-5 py-4 border-b" style={{ borderColor: 'var(--border)' }}>
          <h2 className="font-semibold text-sm" style={{ color: 'var(--foreground)' }}>About</h2>
        </div>
        <div className="p-5 space-y-4">
          <div className="flex items-center gap-3">
            <span className="text-lg font-semibold" style={{ color: 'var(--foreground)' }}>Hanss X Delora</span>
            <span className="px-2 py-0.5 rounded text-xs font-medium" style={{ background: 'rgba(127,119,221,0.2)', color: '#7f77dd' }}>v1.0.0</span>
          </div>
          <p className="text-sm" style={{ color: 'var(--muted-foreground)' }}>
            A personal cross-chain interface built by OxHanss. Swap and bridge across chains powered by Delora routing protocol.
          </p>
          <div className="border-t" style={{ borderColor: 'var(--border)' }} />
          <div className="space-y-2 text-sm">
            <div className="flex items-center justify-between">
              <span style={{ color: 'var(--muted-foreground)' }}>Built by</span>
              <span style={{ color: 'var(--foreground)' }}>OxHanss</span>
            </div>
            <div className="flex items-center justify-between">
              <span style={{ color: 'var(--muted-foreground)' }}>Powered by</span>
              <span style={{ color: '#7f77dd' }}>Delora Protocol</span>
            </div>
          </div>
          <div className="border-t" style={{ borderColor: 'var(--border)' }} />
          <div className="flex items-center gap-2">
            {socials.map(s => (
              <a key={s.label} href={s.href} target="_blank" rel="noopener noreferrer"
                className="w-9 h-9 flex items-center justify-center rounded-lg transition-all hover:scale-105"
                style={{ background: 'var(--input-bg)', color: 'var(--muted-foreground)', border: '1px solid var(--border)' }} title={s.label}>
                {s.icon}
              </a>
            ))}
          </div>
        </div>
      </div>

      {isConnected && address && (
        <div className="animate-card rounded-xl overflow-hidden" style={{ background: 'var(--card)', border: '1px solid var(--border)' }}>
          <div className="px-5 py-4 border-b" style={{ borderColor: 'var(--border)' }}>
            <h2 className="font-semibold text-sm" style={{ color: 'var(--foreground)' }}>Connected Wallet</h2>
          </div>
          <div className="p-5">
            <code className="text-sm font-mono break-all" style={{ color: '#7f77dd' }}>{address}</code>
          </div>
        </div>
      )}
    </div>
  )
}
