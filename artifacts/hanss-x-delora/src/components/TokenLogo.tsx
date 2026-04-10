import { useState } from 'react'

interface TokenLogoProps {
  logoURI?: string
  symbol?: string
  size?: number
  className?: string
}

export function TokenLogo({ logoURI, symbol = '?', size = 28, className = '' }: TokenLogoProps) {
  const [err, setErr] = useState(false)
  const letter = (symbol || '?')[0].toUpperCase()

  const colors = [
    '#7f77dd', '#4f8ef7', '#e67e22', '#2ecc71',
    '#e74c3c', '#9b59b6', '#1abc9c', '#f39c12'
  ]
  const colorIdx = letter.charCodeAt(0) % colors.length
  const bg = colors[colorIdx]

  if (!logoURI || err) {
    return (
      <div
        className={`inline-flex items-center justify-center rounded-full font-semibold text-white shrink-0 ${className}`}
        style={{ width: size, height: size, background: bg, fontSize: size * 0.42 }}
      >
        {letter}
      </div>
    )
  }

  return (
    <img
      src={logoURI}
      alt={symbol}
      onError={() => setErr(true)}
      className={`rounded-full shrink-0 object-cover ${className}`}
      style={{ width: size, height: size }}
    />
  )
}
