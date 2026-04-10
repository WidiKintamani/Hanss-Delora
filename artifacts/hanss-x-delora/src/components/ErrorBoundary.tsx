import { Component, type ReactNode } from 'react'

interface Props {
  children: ReactNode
}

interface State {
  hasError: boolean
  error?: Error
}

export default class ErrorBoundary extends Component<Props, State> {
  constructor(props: Props) {
    super(props)
    this.state = { hasError: false }
  }

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error }
  }

  componentDidCatch(error: Error) {
    console.error('App error:', error)
  }

  render() {
    if (this.state.hasError) {
      return (
        <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#0d0d12' }}>
          <div style={{ background: '#13131a', border: '1px solid #1e1e2e', borderRadius: '12px', padding: '40px', maxWidth: '400px', textAlign: 'center' }}>
            <h2 style={{ color: '#e8e8f0', marginBottom: '8px', fontSize: '18px', fontWeight: 600 }}>Something went wrong</h2>
            <p style={{ color: '#6b6b8a', marginBottom: '24px', fontSize: '14px' }}>{this.state.error?.message || 'An unexpected error occurred.'}</p>
            <button
              onClick={() => window.location.reload()}
              style={{ background: '#7f77dd', color: '#fff', border: 'none', borderRadius: '8px', padding: '10px 24px', cursor: 'pointer', fontSize: '14px', fontWeight: 500 }}
            >
              Refresh
            </button>
          </div>
        </div>
      )
    }
    return this.props.children
  }
}
