import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import App from './App'
import './index.css'

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 30_000,
      retry: 2,
      refetchOnWindowFocus: true,
    },
  },
})

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <QueryClientProvider client={queryClient}>
      <App />
    </QueryClientProvider>
  </StrictMode>,
)

// Service Worker registration
if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js').catch(() => {})
  })
}

// Global error tracking
window.addEventListener('error', (e) => {
  console.error('[NightPass Error]', e.message, '@', `${e.filename}:${e.lineno}`)
  document.body.innerHTML += `<div style="color:red;padding:20px;z-index:9999;position:absolute;top:0;"><h3>Error: ${e.message}</h3><p>${e.filename}:${e.lineno}</p></div>`
})
window.addEventListener('unhandledrejection', (e) => {
  console.error('[NightPass Promise]', e.reason)
  document.body.innerHTML += `<div style="color:red;padding:20px;z-index:9999;position:absolute;top:0;"><h3>Promise Rejection:</h3><pre>${e.reason?.stack || e.reason}</pre></div>`
})
