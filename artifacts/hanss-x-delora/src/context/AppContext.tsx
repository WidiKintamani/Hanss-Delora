import React, { createContext, useContext, useState, useEffect } from 'react'

interface AppContextType {
  isDark: boolean
  toggleTheme: () => void
  slippage: number
  setSlippage: (val: number) => void
}

const AppContext = createContext<AppContextType | undefined>(undefined)

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [isDark, setIsDark] = useState<boolean>(() => {
    const saved = localStorage.getItem('hanss-theme')
    return saved ? saved === 'dark' : true
  })

  const [slippage, setSlippageState] = useState<number>(() => {
    const saved = localStorage.getItem('hanss-slippage')
    return saved ? parseFloat(saved) : 0.005
  })

  useEffect(() => {
    document.documentElement.classList.toggle('dark', isDark)
    localStorage.setItem('hanss-theme', isDark ? 'dark' : 'light')
  }, [isDark])

  const toggleTheme = () => setIsDark(!isDark)

  const setSlippage = (val: number) => {
    setSlippageState(val)
    localStorage.setItem('hanss-slippage', String(val))
  }

  return (
    <AppContext.Provider value={{ isDark, toggleTheme, slippage, setSlippage }}>
      {children}
    </AppContext.Provider>
  )
}

export function useAppContext() {
  const context = useContext(AppContext)
  if (context === undefined) {
    throw new Error('useAppContext must be used within an AppProvider')
  }
  return context
}
