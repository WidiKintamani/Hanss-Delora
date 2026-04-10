import React, { useState, useEffect } from 'react'
import { TokenLogo } from './TokenLogo'

export interface PickerItem {
  id: string
  symbol: string
  name: string
  logoURI?: string
  balance?: string
  original: any // Store original object strictly
}

interface PickerModalProps {
  isOpen: boolean
  onClose: () => void
  title: string
  items: PickerItem[]
  popularItems?: PickerItem[]
  selectedId?: string
  onSelect: (item: PickerItem) => void
  searchPlaceholder?: string
}

export function PickerModal({
  isOpen,
  onClose,
  title,
  items,
  popularItems = [],
  selectedId,
  onSelect,
  searchPlaceholder = 'Search name or paste address'
}: PickerModalProps) {
  const [search, setSearch] = useState('')
  // Reset search when opened
  useEffect(() => {
    if (isOpen) {
      setSearch('')
    }
  }, [isOpen])

  // Close on Escape key
  useEffect(() => {
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    if (isOpen) window.addEventListener('keydown', handleEsc)
    return () => window.removeEventListener('keydown', handleEsc)
  }, [isOpen, onClose])

  if (!isOpen) return null

  const filtered = items.filter(
    (it) =>
      it.symbol.toLowerCase().includes(search.toLowerCase()) ||
      it.name.toLowerCase().includes(search.toLowerCase()) ||
      it.id.toLowerCase().includes(search.toLowerCase())
  )

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4">
      {/* Backdrop */}
      <div 
        className="absolute inset-0 bg-black/60 transition-opacity" 
        onClick={onClose}
      />

      {/* Modal Container */}
      <div 
        className="relative flex flex-col w-full sm:max-w-[420px] max-h-[75vh] sm:max-h-[580px] h-[100%] sm:h-auto rounded-t-2xl sm:rounded-2xl shadow-2xl"
        style={{ background: 'var(--card)', border: '1px solid var(--border)' }}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b shrink-0" style={{ borderColor: 'var(--border)' }}>
          <h2 className="font-semibold text-lg" style={{ color: 'var(--foreground)' }}>{title}</h2>
          <button 
            onClick={onClose}
            className="w-8 h-8 flex items-center justify-center rounded-full transition-colors hover:bg-black/5 dark:hover:bg-white/10"
            style={{ color: 'var(--muted-foreground)' }}
          >
            <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
              <path d="M1 1L13 13M1 13L13 1" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
            </svg>
          </button>
        </div>

        <div className="flex flex-col flex-1 min-h-0">
          {/* Search Bar */}
          <div className="px-5 pt-4 pb-2 shrink-0">
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" style={{ color: 'var(--muted-foreground)' }}>
                  <path d="M11 19C15.4183 19 19 15.4183 19 11C19 6.58172 15.4183 3 11 3C6.58172 3 3 6.58172 3 11C3 15.4183 6.58172 19 11 19Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                  <path d="M21 21L16.65 16.65" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
              </div>
              <input
                type="text"
                autoFocus
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder={searchPlaceholder}
                className="w-full pl-10 pr-4 py-3 text-sm rounded-full outline-none transition-all focus:ring-1 focus:ring-[var(--ring)]"
                style={{ background: 'var(--input-bg)', color: 'var(--foreground)' }}
              />
            </div>
          </div>

          {/* Popular Row */}
          {popularItems.length > 0 && !search && (
            <div className="px-5 py-2 shrink-0">
              <div className="flex items-center gap-2 overflow-x-auto scrollbar-none pb-1">
                {popularItems.map((item) => (
                  <button
                    key={'pop-' + item.id}
                    onClick={() => onSelect(item)}
                    className="flex items-center gap-2 px-3 py-1.5 rounded-full border transition-all hover:border-[var(--ring)] shrink-0"
                    style={{ borderColor: 'var(--border)', background: 'var(--card)' }}
                  >
                    <TokenLogo symbol={item.symbol} logoURI={item.logoURI} size={20} />
                    <span className="text-sm font-medium" style={{ color: 'var(--foreground)' }}>{item.symbol}</span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* List Scroll Area */}
          <div className="flex-1 overflow-y-auto scrollbar-thin px-2 pb-4 mt-2">
            {filtered.length === 0 ? (
              <div className="flex flex-col items-center justify-center p-8 text-sm" style={{ color: 'var(--muted-foreground)' }}>
                No results found
              </div>
            ) : (
              <div className="space-y-0.5">
                {filtered.map((item) => {
                  const isSelected = item.id === selectedId
                  return (
                    <button
                      key={item.id}
                      onClick={() => onSelect(item)}
                      className="w-full flex items-center justify-between px-3 py-2 min-h-[52px] rounded-xl transition-all text-left"
                      style={{ 
                        background: isSelected ? 'rgba(127,119,221,0.08)' : 'transparent',
                        color: 'var(--foreground)'
                      }}
                      onMouseEnter={(e) => {
                        if (!isSelected) e.currentTarget.style.background = 'rgba(127,119,221,0.05)'
                      }}
                      onMouseLeave={(e) => {
                        if (!isSelected) e.currentTarget.style.background = 'transparent'
                      }}
                    >
                      <div className="flex items-center gap-3">
                        <TokenLogo symbol={item.symbol} logoURI={item.logoURI} size={32} />
                        <div className="flex flex-col justify-center">
                          <span className="text-sm font-semibold">{item.symbol}</span>
                          <span className="text-xs" style={{ color: 'var(--muted-foreground)' }}>{item.name}</span>
                        </div>
                      </div>
                      
                      <div className="flex items-center gap-3">
                        {item.balance && (
                          <span className="text-sm font-mono" style={{ color: 'var(--muted-foreground)' }}>
                            {item.balance}
                          </span>
                        )}
                        {isSelected ? (
                          <div className="w-4 h-4 rounded-full flex items-center justify-center bg-[var(--ring)]">
                            <span className="w-1.5 h-1.5 bg-white rounded-full"></span>
                          </div>
                        ) : (
                          // Invisible placeholder for alignment consistency
                          <div className="w-4 h-4"></div>
                        )}
                      </div>
                    </button>
                  )
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
