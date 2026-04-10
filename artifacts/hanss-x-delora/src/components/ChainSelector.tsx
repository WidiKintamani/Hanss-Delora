import { useState, useMemo } from 'react'
import type { DeloraChain } from '../services/delora'
import { TokenLogo } from './TokenLogo'
import { ChevronDownIcon } from './Icons'
import { PickerModal, type PickerItem } from './PickerModal'

interface ChainSelectorProps {
  chains: DeloraChain[]
  selected?: DeloraChain
  onSelect: (chain: DeloraChain) => void
  placeholder?: string
  compact?: boolean
}

const POPULAR_CHAINS = ['Ethereum', 'Arbitrum', 'Optimism', 'Base', 'Polygon', 'BSC']

export function ChainSelector({ chains, selected, onSelect, placeholder = 'Select chain', compact }: ChainSelectorProps) {
  const [open, setOpen] = useState(false)

  const items = useMemo<PickerItem[]>(() => {
    return chains.map(c => ({
      id: String(c.id),
      symbol: c.name,
      name: `Chain ID: ${c.id}`,
      logoURI: c.logoURI,
      original: c
    }))
  }, [chains])

  const popularItems = useMemo<PickerItem[]>(() => {
    return POPULAR_CHAINS.map(name => items.find(i => i.symbol === name)).filter(Boolean) as PickerItem[]
  }, [items])

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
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

      <PickerModal
        isOpen={open}
        onClose={() => setOpen(false)}
        title="Select a chain"
        searchPlaceholder="Search chain name or ID"
        items={items}
        popularItems={popularItems}
        selectedId={selected ? String(selected.id) : undefined}
        onSelect={(item) => {
          onSelect(item.original as DeloraChain)
          setOpen(false)
        }}
      />
    </>
  )
}
