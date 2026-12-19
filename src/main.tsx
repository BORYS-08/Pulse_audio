import { Component, StrictMode, type ErrorInfo, type ReactNode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'

class PulseErrorBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false }
  static getDerivedStateFromError() { return { failed: true } }
  componentDidCatch(error: Error, info: ErrorInfo) { console.error(error, info) }
  recover = () => { localStorage.removeItem('pulse-rig'); location.reload() }
  render() {
    if (this.state.failed) return <main className="recovery"><h1>PULSE AUDIO needs a reset</h1><button onClick={this.recover}>Safe Recovery Reset</button></main>
    return this.props.children
  }
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <PulseErrorBoundary><App /></PulseErrorBoundary>
  </StrictMode>,
)

if ('serviceWorker' in navigator && import.meta.env.PROD) {
  window.addEventListener('load', () => void navigator.serviceWorker.register('/Pulse_audio/sw.js'))
}
