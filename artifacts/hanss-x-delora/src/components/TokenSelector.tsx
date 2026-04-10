import { useState, useRef, useEffect } from 'react'
import type { DeloraToken } from '../services/delora'
import { TokenLogo } from './TokenLogo'
import { ChevronDownIcon } from './Icons'

interface TokenSelectorProps {
  tokens: DeloraToken[]
  selected?: DeloraToken
  onSelect: (token: DeloraToken) => void
  placeholder?: string
}

export function TokenSelector({ tokens, selected, onSelect, placeholder = 'Select token' }: TokenSelectorProps) {
  const [open, setOpen] = useState(false)
  const [search, setSearch] = useState('')
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false)
        setSearch('')
      }
    }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [])

  const filtered = tokens.filter(t =>
    t.symbol.toLowerCase().includes(search.toLowerCase()) ||
    t.name.toLowerCase().includes(search.toLowerCase()) ||
    t.address.toLowerCase().includes(search.toLowerCase())
  )

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={() => setOpen(v => !v)}
        className="flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition-all hover:opacity-80 shrink-0"
        style={{ background: 'var(--input-bg)', border: '1px solid var(--border)', color: 'var(--foreground)', minWidth: '100px' }}
      >
        {selected ? (
          <>
            <TokenLogo symbol={selected.symbol} logoURI={selected.logoURI} size={20} />
            <span className="truncate max-w-[70px]">{selected.symbol}</span>
          </>
        ) : (
          <span style={{ color: 'var(--muted-foreground)' }}>{placeholder}</span>
        )}
        <ChevronDownIcon size={12} className={`transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>

      {open && (
        <div
          className="absolute right-0 top-full mt-2 z-50 w-72 rounded-xl overflow-hidden"
          style={{ background: 'var(--card)', border: '1px solid var(--border)', boxShadow: '0 8px 32px rgba(0,0,0,0.3)' }}
        >
          <div className="p-2">
            <input
              type="text"
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="Search tokens..."
              className="w-full px-3 py-2 text-sm rounded-lg outline-none"
              style={{ background: 'var(--input-bg)', border: '1px solid var(--border)', color: 'var(--foreground)' }}
              autoFocus
            />
          </div>
          <div className="max-h-60 overflow-y-auto scrollbar-thin pb-2">
            {filtered.length === 0 ? (
              <div className="px-4 py-3 text-sm" style={{ color: 'var(--muted-foreground)' }}>No tokens found</div>
            ) : (
              filtered.slice(0, 50).map((token, i) => (
                <button
                  key={`${token.address}-${i}`}
                  type="button"
                  onClick={() => { onSelect(token); setOpen(false); setSearch('') }}
                  className="w-full flex items-center gap-3 px-3 py-2.5 text-sm transition-all text-left hover:opacity-80"
                  style={{
                    background: selected?.address === token.address ? 'rgba(127,119,221,0.1)' : 'transparent',
                    color: 'var(--foreground)'
                  }}
                >
                  <TokenLogo symbol={token.symbol} logoURI={token.logoURI} size={28} />
                  <div className="flex-1 min-w-0">
                    <div className="font-medium truncate">{token.symbol}</div>
                    <div className="text-xs truncate" style={{ color: 'var(--muted-foreground)' }}>{token.name}</div>
                  </div>
                </button>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  )
}
