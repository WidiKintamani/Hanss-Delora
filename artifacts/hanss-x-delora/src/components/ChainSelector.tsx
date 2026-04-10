import { useState, useRef, useEffect } from 'react'
import type { DeloraChain } from '../services/delora'
import { TokenLogo } from './TokenLogo'
import { ChevronDownIcon } from './Icons'

interface ChainSelectorProps {
  chains: DeloraChain[]
  selected?: DeloraChain
  onSelect: (chain: DeloraChain) => void
  placeholder?: string
  compact?: boolean
}

export function ChainSelector({ chains, selected, onSelect, placeholder = 'Select chain', compact }: ChainSelectorProps) {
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

  const filtered = chains.filter(c =>
    c.name.toLowerCase().includes(search.toLowerCase())
  )

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={() => setOpen(v => !v)}
        className="flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition-all hover:opacity-80"
        style={{ background: 'var(--input-bg)', border: '1px solid var(--border)', color: 'var(--foreground)', minWidth: compact ? 'auto' : '130px' }}
      >
        {selected ? (
          <>
            <TokenLogo symbol={selected.name} logoURI={selected.logoURI} size={18} />
            {!compact && <span className="truncate max-w-[80px]">{selected.name}</span>}
          </>
        ) : (
          <span style={{ color: 'var(--muted-foreground)' }}>{compact ? '?' : placeholder}</span>
        )}
        <ChevronDownIcon size={12} className={`transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>

      {open && (
        <div
          className="absolute right-0 top-full mt-2 z-50 w-64 rounded-xl overflow-hidden"
          style={{ background: 'var(--card)', border: '1px solid var(--border)', boxShadow: '0 8px 32px rgba(0,0,0,0.3)' }}
        >
          <div className="p-2">
            <input
              type="text"
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="Search chains..."
              className="w-full px-3 py-2 text-sm rounded-lg outline-none"
              style={{ background: 'var(--input-bg)', border: '1px solid var(--border)', color: 'var(--foreground)' }}
              autoFocus
            />
          </div>
          <div className="max-h-56 overflow-y-auto scrollbar-thin pb-2">
            {filtered.length === 0 ? (
              <div className="px-4 py-3 text-sm" style={{ color: 'var(--muted-foreground)' }}>No chains found</div>
            ) : (
              filtered.map((chain) => (
                <button
                  key={chain.id}
                  type="button"
                  onClick={() => { onSelect(chain); setOpen(false); setSearch('') }}
                  className="w-full flex items-center gap-3 px-3 py-2.5 text-sm transition-all text-left hover:opacity-80"
                  style={{
                    background: selected?.id === chain.id ? 'rgba(127,119,221,0.1)' : 'transparent',
                    color: 'var(--foreground)'
                  }}
                >
                  <TokenLogo symbol={chain.name} logoURI={chain.logoURI} size={22} />
                  <span className="font-medium">{chain.name}</span>
                  {selected?.id === chain.id && (
                    <span className="ml-auto w-2 h-2 rounded-full" style={{ background: '#7f77dd' }} />
                  )}
                </button>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  )
}
