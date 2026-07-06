import { useState } from 'react'
import { 
  Settings, 
  Sun, 
  Moon, 
  Sliders, 
  Tv, 
  Database, 
  Cpu, 
  Wifi, 
  WifiOff, 
  RefreshCw,
  Info
} from 'lucide-react'
import { useToolStore } from '@/store/useToolStore'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { Input } from '@/components/ui/Input'
import { Tooltip } from '@/components/ui/Tooltip'
import { showToast } from '@/components/ui/Toast'

export function SettingsPage() {
  const { isDarkMode, toggleDarkMode, isAIEnabled, toggleAI } = useToolStore()

  // Calibration settings (mock local state representation of constants.ts values)
  const [debounceMs, setDebounceMs] = useState(16)
  const [throttleMs, setThrottleMs] = useState(50)
  const [stabilizerAlpha, setStabilizerAlpha] = useState(0.35)
  
  // Connection states
  const [isTestingConn, setIsTestingConn] = useState(false)
  const [backendStatus, setBackendStatus] = useState<'unchecked' | 'online' | 'offline'>('unchecked')

  const handleSaveSettings = (e: React.FormEvent) => {
    e.preventDefault()
    showToast.success('Gesture drawing settings saved locally!')
  }

  const handleTestConnection = () => {
    setIsTestingConn(true)
    setBackendStatus('unchecked')
    
    // Simulate testing connection to FastAPI
    setTimeout(() => {
      setIsTestingConn(false)
      setBackendStatus('offline') // Offline since backend is deferred
      showToast.error('FastAPI server is currently unreachable. Drawing locally.')
    }, 1200)
  }

  return (
    <div className="space-y-6 max-w-4xl mx-auto font-sans text-left">
      {/* Settings Header */}
      <div className="border-b border-gray-200 dark:border-dark-border pb-5">
        <h1 className="text-3xl font-extrabold text-text-primary flex items-center gap-2">
          <Settings className="h-8 w-8 text-brand-primary" />
          Calibration & Settings
        </h1>
        <p className="text-text-secondary text-sm">
          Customize gesture recognition algorithms, UI colors, and check connection details.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Left Column Settings Form */}
        <form onSubmit={handleSaveSettings} className="md:col-span-2 space-y-6">
          {/* General Theme settings Card */}
          <Card className="space-y-4">
            <h3 className="text-lg font-bold text-text-primary flex items-center gap-2">
              <Tv className="h-5 w-5 text-brand-primary" />
              Theme & Interface
            </h3>

            <div className="flex items-center justify-between border-t dark:border-dark-border/40 pt-4">
              <div>
                <span className="text-sm font-semibold text-text-primary block">Dark Mode Theme</span>
                <span className="text-xs text-text-secondary">Toggles application wide colors between light and dark modes.</span>
              </div>
              <button
                type="button"
                onClick={toggleDarkMode}
                className="flex items-center gap-1.5 p-2 rounded-lg border border-gray-200 dark:border-dark-border hover:bg-gray-100 dark:hover:bg-dark-surface/50 text-sm font-bold cursor-pointer transition-all"
              >
                {isDarkMode ? (
                  <>
                    <Sun className="h-4.5 w-4.5 text-yellow-500" />
                    <span>Dark</span>
                  </>
                ) : (
                  <>
                    <Moon className="h-4.5 w-4.5 text-brand-primary" />
                    <span>Light</span>
                  </>
                )}
              </button>
            </div>

            <div className="flex items-center justify-between border-t dark:border-dark-border/40 pt-4">
              <div>
                <span className="text-sm font-semibold text-text-primary block">AI Assist Panel</span>
                <span className="text-xs text-text-secondary">Enables rough shape conversion into perfect geometrical shapes.</span>
              </div>
              <button
                type="button"
                onClick={toggleAI}
                className={`px-3 py-1.5 rounded-lg border text-xs font-semibold cursor-pointer transition-all ${
                  isAIEnabled
                    ? 'border-brand-primary bg-brand-primary/10 text-brand-primary'
                    : 'border-gray-200 dark:border-dark-border text-text-secondary hover:text-text-primary'
                }`}
              >
                {isAIEnabled ? 'Enabled' : 'Disabled'}
              </button>
            </div>
          </Card>

          {/* CV & Gesture Calibration parameters Card */}
          <Card className="space-y-4">
            <h3 className="text-lg font-bold text-text-primary flex items-center gap-2">
              <Sliders className="h-5 w-5 text-brand-secondary" />
              Gesture Calibration (MediaPipe)
            </h3>

            {/* Gesture Debounce MS */}
            <div className="space-y-2 border-t dark:border-dark-border/40 pt-4">
              <div className="flex justify-between items-center">
                <label className="text-sm font-semibold text-text-primary flex items-center gap-1.5">
                  Gesture Draw Debounce
                  <Tooltip content="Miliseconds required to register a stroke path input. Lower means more responsive, higher reduces jitter." position="right">
                    <Info className="h-3.5 w-3.5 text-text-secondary cursor-help" />
                  </Tooltip>
                </label>
                <span className="text-xs font-bold text-brand-primary">{debounceMs} ms</span>
              </div>
              <input 
                type="range"
                min="8"
                max="64"
                value={debounceMs}
                onChange={e => setDebounceMs(parseInt(e.target.value))}
                className="w-full accent-brand-primary h-1.5 bg-gray-200 rounded-lg appearance-none cursor-pointer"
              />
            </div>

            {/* Cursor Throttle MS */}
            <div className="space-y-2 pt-2">
              <div className="flex justify-between items-center">
                <label className="text-sm font-semibold text-text-primary flex items-center gap-1.5">
                  Cursor Broadcast Throttle
                  <Tooltip content="Throttles collaborative cursor events sent over websockets. Reduces server traffic load." position="right">
                    <Info className="h-3.5 w-3.5 text-text-secondary cursor-help" />
                  </Tooltip>
                </label>
                <span className="text-xs font-bold text-brand-primary">{throttleMs} ms</span>
              </div>
              <input 
                type="range"
                min="20"
                max="200"
                value={throttleMs}
                onChange={e => setThrottleMs(parseInt(e.target.value))}
                className="w-full accent-brand-primary h-1.5 bg-gray-200 rounded-lg appearance-none cursor-pointer"
              />
            </div>

            {/* Motion Stabilizer Alpha */}
            <div className="space-y-2 pt-2">
              <div className="flex justify-between items-center">
                <label className="text-sm font-semibold text-text-primary flex items-center gap-1.5">
                  Stabilizer Alpha (EMA Smoothing)
                  <Tooltip content="Exponential Moving Average factor for hand tracking stabilization. Lower means smoother lines but slight lag." position="right">
                    <Info className="h-3.5 w-3.5 text-text-secondary cursor-help" />
                  </Tooltip>
                </label>
                <span className="text-xs font-bold text-brand-primary">{stabilizerAlpha.toFixed(2)}</span>
              </div>
              <input 
                type="range"
                min="0.10"
                max="0.90"
                step="0.05"
                value={stabilizerAlpha}
                onChange={e => setStabilizerAlpha(parseFloat(e.target.value))}
                className="w-full accent-brand-primary h-1.5 bg-gray-200 rounded-lg appearance-none cursor-pointer"
              />
            </div>
          </Card>

          {/* Submit Actions button */}
          <div className="flex justify-end gap-3">
            <Button variant="primary" type="submit">
              Save Calibration Settings
            </Button>
          </div>
        </form>

        {/* Right Column Diagnostics panel */}
        <div className="space-y-6">
          <Card className="space-y-4">
            <h3 className="text-lg font-bold text-text-primary flex items-center gap-2">
              <Database className="h-5 w-5 text-teal-500" />
              Diagnostics & API
            </h3>

            {/* API server connection test */}
            <div className="space-y-4 border-t dark:border-dark-border/40 pt-4">
              <div className="flex items-center justify-between text-sm">
                <span className="text-text-secondary">Backend API Status</span>
                {backendStatus === 'unchecked' && (
                  <span className="inline-flex items-center gap-1 text-xs font-semibold text-gray-500">
                    <RefreshCw className="h-3.5 w-3.5 animate-spin" />
                    Unknown
                  </span>
                )}
                {backendStatus === 'online' && (
                  <span className="inline-flex items-center gap-1 text-xs font-semibold text-green-500 bg-green-500/10 px-2 py-0.5 rounded-full">
                    <Wifi className="h-3.5 w-3.5" />
                    Online
                  </span>
                )}
                {backendStatus === 'offline' && (
                  <span className="inline-flex items-center gap-1 text-xs font-semibold text-red-500 bg-red-500/10 px-2 py-0.5 rounded-full">
                    <WifiOff className="h-3.5 w-3.5" />
                    Offline
                  </span>
                )}
              </div>

              <div className="flex items-center justify-between text-sm">
                <span className="text-text-secondary">Local Database Status</span>
                <span className="inline-flex items-center gap-1 text-xs font-semibold text-green-500 bg-green-500/10 px-2 py-0.5 rounded-full">
                  <Database className="h-3.5 w-3.5" />
                  Synced
                </span>
              </div>

              <Button
                variant="outline"
                size="sm"
                className="w-full text-xs"
                onClick={handleTestConnection}
                isLoading={isTestingConn}
                leftIcon={<RefreshCw className="h-3.5 w-3.5" />}
              >
                Test Connections
              </Button>
            </div>
          </Card>

          {/* Tracking hardware stats */}
          <Card className="space-y-4 bg-gray-50/50 dark:bg-dark-surface/10">
            <h3 className="text-lg font-bold text-text-primary flex items-center gap-2">
              <Cpu className="h-5 w-5 text-brand-primary" />
              Machine Hardware
            </h3>
            
            <div className="space-y-2 border-t dark:border-dark-border/40 pt-4 text-xs text-text-secondary">
              <div className="flex justify-between">
                <span>GPU Acceleration</span>
                <span className="font-bold text-text-primary text-green-500">Available</span>
              </div>
              <div className="flex justify-between">
                <span>Camera Frame Rate</span>
                <span className="font-bold text-text-primary">30 FPS (Webcam)</span>
              </div>
              <div className="flex justify-between">
                <span>Rendering Latency</span>
                <span className="font-bold text-text-primary">&lt; 12ms</span>
              </div>
            </div>
          </Card>
        </div>
      </div>
    </div>
  )
}
