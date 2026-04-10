import { useEffect, useState } from 'react'

export function DisclaimerModal() {
  const [show, setShow] = useState(false)

  useEffect(() => {
    const seen = localStorage.getItem('hanss-disclaimer')
    if (!seen) setShow(true)
  }, [])

  if (!show) return null

  const handleContinue = () => {
    localStorage.setItem('hanss-disclaimer', '1')
    setShow(false)
  }

  const handleLeave = () => {
    window.history.back()
  }

  return (
    <div
      className="fixed inset-0 z-[9999] flex items-center justify-center p-4"
      style={{ background: 'rgba(0,0,0,0.85)', backdropFilter: 'blur(8px)' }}
    >
      <div
        className="w-full max-w-md rounded-xl p-8"
        style={{ background: 'var(--card)', border: '1px solid var(--border)' }}
      >
        <h2 className="text-xl font-semibold mb-4" style={{ color: 'var(--foreground)' }}>
          Before you continue
        </h2>
        <p className="text-sm leading-relaxed mb-8" style={{ color: 'var(--muted-foreground)' }}>
          Hanss X Delora is an independent DApp built on Delora routing protocol. Not affiliated with or endorsed by Delora officially. By continuing you acknowledge this is not financial advice, crypto transactions are irreversible, and you are responsible for your own funds.
        </p>
        <div className="flex gap-3">
          <button
            onClick={handleContinue}
            className="flex-1 py-3 rounded-lg font-medium text-sm text-white transition-all hover:opacity-90 active:scale-95"
            style={{ background: '#7f77dd' }}
          >
            I understand, continue
          </button>
          <button
            onClick={handleLeave}
            className="px-4 py-3 rounded-lg font-medium text-sm transition-all hover:opacity-80"
            style={{ background: 'var(--input-bg)', color: 'var(--muted-foreground)', border: '1px solid var(--border)' }}
          >
            Leave
          </button>
        </div>
      </div>
    </div>
  )
}
