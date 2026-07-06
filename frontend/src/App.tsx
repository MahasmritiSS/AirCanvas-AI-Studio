import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { ErrorBoundary } from '@/components/ErrorBoundary'
import { ThemeProvider } from '@/providers/ThemeProvider'
import { Toaster } from '@/components/ui/Toast'
import { Layout } from '@/components/Layout'
import { LandingPage } from '@/pages/LandingPage'
import { DashboardPage } from '@/pages/DashboardPage'
import { CanvasPage } from '@/pages/CanvasPage'
import { SettingsPage } from '@/pages/SettingsPage'

function App() {
  return (
    <ErrorBoundary>
      <ThemeProvider>
        <BrowserRouter>
          <Routes>
            {/* Landing page has a standalone route without sidebar or layout restrictions */}
            <Route path="/" element={<LandingPage />} />

            {/* Main Application Layout wrapper */}
            <Route element={<Layout />}>
              <Route path="/dashboard" element={<DashboardPage />} />
              <Route path="/canvas/:canvasId" element={<CanvasPage />} />
              <Route path="/settings" element={<SettingsPage />} />
            </Route>

            {/* Fallback redirection */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </BrowserRouter>
        
        {/* React Hot Toast notification system */}
        <Toaster position="top-right" reverseOrder={false} />
      </ThemeProvider>
    </ErrorBoundary>
  )
}

export default App
