import { Toaster } from 'sonner'
import { useState, useEffect } from 'react'
import { useChainId } from 'wagmi'
import { Switch, Route, useLocation } from 'wouter'
import { TopBar } from './components/TopBar'
import { Sidebar } from './components/Sidebar'
import { DisclaimerModal } from './components/DisclaimerModal'
import { DashboardPage } from './pages/DashboardPage'
import { SwapPage } from './pages/SwapPage'
import { BridgePage } from './pages/BridgePage'
import { QuotePage } from './pages/QuotePage'
import { HistoryPage } from './pages/HistoryPage'
import { SettingsPage } from './pages/SettingsPage'
import { fetchChains } from './services/delora'
import { useAppContext } from './context/AppContext'
import { PageTransition } from './components/PageTransition'

export default function App() {
  const [location, setLocation] = useLocation()
  const { isDark, toggleTheme, slippage, setSlippage } = useAppContext()
  const [chainName, setChainName] = useState('')
  const [isSidebarOpen, setSidebarOpen] = useState(false)
  const chainId = useChainId()

  useEffect(() => {
    fetchChains().then(chains => {
      const c = chains.find(ch => ch.id === chainId)
      if (c) setChainName(c.name)
    })
  }, [chainId])

  const currentPath = location === '/' ? 'dashboard' : location.slice(1)
  const handleNavigate = (id: string) => setLocation(id === 'dashboard' ? '/' : `/${id}`)

  const renderPage = () => {
    return (
      <Switch>
        <Route path="/" component={() => <DashboardPage chainName={chainName} />} />
        <Route path="/swap" component={() => <SwapPage slippage={slippage} />} />
        <Route path="/bridge" component={() => <BridgePage slippage={slippage} />} />
        <Route path="/quote" component={QuotePage} />
        <Route path="/history" component={HistoryPage} />
        <Route path="/settings" component={() => <SettingsPage isDark={isDark} onToggleTheme={toggleTheme} slippage={slippage} onSlippageChange={setSlippage} />} />
        <Route component={() => <DashboardPage chainName={chainName} />} />
      </Switch>
    )
  }

  return (
    <div className="flex flex-col min-h-screen" style={{ background: 'var(--background)' }}>
      <Toaster position="top-right" />
      <DisclaimerModal />

      {/* Global Top Bar */}
      <TopBar isDark={isDark} onToggleTheme={toggleTheme} onOpenSidebar={() => setSidebarOpen(true)} />

      <div className="flex flex-1 pt-[64px]">
        {/* Sidebar (Desktop Persistent, Mobile Overlay) */}
        <Sidebar
          activePage={currentPath}
          onNavigate={(path: string) => { handleNavigate(path); setSidebarOpen(false); }}
          isOpen={isSidebarOpen}
          onClose={() => setSidebarOpen(false)}
        />

        {/* Main content */}
        <main className="flex-1 min-w-0 md:ml-[220px] px-4 md:px-8 py-6 pb-24 md:pb-8 w-full">
          <div className="max-w-6xl mx-auto w-full">
            <PageTransition>
              {renderPage()}
            </PageTransition>
          </div>
        </main>
      </div>

    </div>
  )
}
