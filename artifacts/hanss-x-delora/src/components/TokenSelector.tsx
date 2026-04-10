import { useState, useMemo } from 'react'
import type { DeloraToken } from '../services/delora'
import { TokenLogo } from './TokenLogo'
import { ChevronDownIcon } from './Icons'
import { PickerModal, type PickerItem } from './PickerModal'

interface TokenSelectorProps {
  tokens: DeloraToken[]
  selected?: DeloraToken
  onSelect: (token: DeloraToken) => void
  placeholder?: string
}

const POPULAR_SYMBOLS = ['ETH', 'USDC', 'USDT', 'WETH', 'WBTC', 'BNB', 'DAI']

export function TokenSelector({ tokens, selected, onSelect, placeholder = 'Select token' }: TokenSelectorProps) {
  const [open, setOpen] = useState(false)

  // Map tokens to generic PickerItems
  const items = useMemo<PickerItem[]>(() => {
    return tokens.map(t => ({
      id: t.address,
      symbol: t.symbol,
      name: t.name,
      logoURI: t.logoURI,
      original: t
    }))
  }, [tokens])

  const popularItems = useMemo<PickerItem[]>(() => {
    return POPULAR_SYMBOLS.map(sym => items.find(i => i.symbol === sym)).filter(Boolean) as PickerItem[]
  }, [items])

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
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

      <PickerModal
        isOpen={open}
        onClose={() => setOpen(false)}
        title="Select a token"
        searchPlaceholder="Search token name or paste address"
        items={items}
        popularItems={popularItems}
        selectedId={selected?.address}
        onSelect={(item) => {
          onSelect(item.original as DeloraToken)
          setOpen(false)
        }}
      />
    </>
  )
}
