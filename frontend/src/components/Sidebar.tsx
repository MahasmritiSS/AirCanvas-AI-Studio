import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { 
  Keyboard, 
  Settings, 
  ChevronLeft, 
  ChevronRight, 
  Layers, 
  Plus, 
  Users, 
  History,
  Grid,
  Zap
} from 'lucide-react'
import { useCanvasStore } from '@/store/useCanvasStore'
import { useAuthStore } from '@/store/useAuthStore'
import { Button } from './ui/Button'
import { Input } from './ui/Input'
import { Modal } from './ui/Modal'
import { showToast } from './ui/Toast'
import { v4 as uuidv4 } from 'uuid'

export function Sidebar() {
  const navigate = useNavigate()
  const [isCollapsed, setIsCollapsed] = useState(false)
  const [isShortcutModalOpen, setIsShortcutModalOpen] = useState(false)
  const [roomCode, setRoomCode] = useState('')
  const { user } = useAuthStore()
  const { setCanvas, strokes } = useCanvasStore()

  // Mock list of recent canvases
  const recentCanvases = [
    { id: '1', title: 'Interactive Flowchart' },
    { id: '2', title: 'AI Shape Draft' },
    { id: '3', title: 'Team Brainstorm Session' },
  ]

  const handleCreateCanvas = () => {
    const canvasId = uuidv4()
    setCanvas({
      id: canvasId,
      title: `Canvas ${recentCanvases.length + 1}`,
      thumbnailUrl: null,
      background: 'white',
      updatedAt: new Date().toISOString(),
      isPublic: false,
      ownerId: user?.id || 'guest',
      width: 1920,
      height: 1080,
      strokes: [],
      collaborators: [],
      createdAt: new Date().toISOString(),
      roomId: null
    })
    navigate(`/canvas/${canvasId}`)
    showToast.success('Created new workspace')
  }

  const handleJoinRoom = (e: React.FormEvent) => {
    e.preventDefault()
    if (!roomCode.trim()) {
      showToast.error('Please enter a valid room code')
      return
    }
    
    // Simulate room joining
    const toastId = showToast.loading('Connecting to collaboration room...')
    setTimeout(() => {
      showToast.dismiss(toastId)
      showToast.success(`Joined room: ${roomCode.toUpperCase()} successfully!`)
      
      const newCanvasId = uuidv4()
      setCanvas({
        id: newCanvasId,
        title: `Collab Room - ${roomCode.toUpperCase()}`,
        thumbnailUrl: null,
        background: 'white',
        updatedAt: new Date().toISOString(),
        isPublic: true,
        ownerId: 'remote-host',
        width: 1920,
        height: 1080,
        strokes: [],
        collaborators: ['Guest User', 'Host artist'],
        createdAt: new Date().toISOString(),
        roomId: roomCode
      })
      navigate(`/canvas/${newCanvasId}`)
      setRoomCode('')
    }, 1500)
  }

  return (
    <>
      <div 
        className={`relative flex flex-col border-r border-gray-200 dark:border-dark-border bg-white dark:bg-dark-bg transition-all duration-300 ${
          isCollapsed ? 'w-16' : 'w-64'
        }`}
      >
        {/* Toggle Collapse Button */}
        <button
          onClick={() => setIsCollapsed(!isCollapsed)}
          className="absolute top-3 -right-3.5 z-10 flex h-7 w-7 items-center justify-center rounded-full border border-gray-200 dark:border-dark-border bg-white dark:bg-dark-surface text-text-secondary hover:text-text-primary shadow-sm hover:shadow transition-all cursor-pointer"
        >
          {isCollapsed ? <ChevronRight className="h-4 w-4" /> : <ChevronLeft className="h-4 w-4" />}
        </button>

        {/* Sidebar Content */}
        <div className="flex-1 flex flex-col justify-between p-4 overflow-y-auto">
          <div className="flex flex-col gap-6">
            {/* New Drawing Section */}
            {!isCollapsed ? (
              <Button
                variant="primary"
                onClick={handleCreateCanvas}
                className="w-full"
                leftIcon={<Plus className="h-4 w-4" />}
              >
                New Canvas
              </Button>
            ) : (
              <button
                onClick={handleCreateCanvas}
                className="flex items-center justify-center p-2.5 rounded-lg bg-brand-primary text-white hover:bg-brand-primary/95 transition-all cursor-pointer"
              >
                <Plus className="h-5 w-5" />
              </button>
            )}

            {/* Collaboration Room Join panel */}
            {!isCollapsed ? (
              <form onSubmit={handleJoinRoom} className="space-y-2 border-b border-gray-100 dark:border-dark-border/40 pb-4">
                <div className="flex items-center gap-1.5 text-xs font-semibold text-text-secondary">
                  <Users className="h-3.5 w-3.5" />
                  <span>Join Session</span>
                </div>
                <div className="flex gap-2">
                  <Input
                    placeholder="CODE12"
                    value={roomCode}
                    onChange={(e) => setRoomCode(e.target.value)}
                    className="py-1 px-2.5 text-sm uppercase text-center font-bold tracking-wider"
                  />
                  <Button variant="outline" size="sm" type="submit" className="px-3">
                    Join
                  </Button>
                </div>
              </form>
            ) : (
              <div className="flex justify-center border-b border-gray-100 dark:border-dark-border/40 pb-4">
                <Users className="h-5 w-5 text-text-secondary" />
              </div>
            )}

            {/* Recent files list */}
            <div className="flex flex-col gap-2">
              {!isCollapsed ? (
                <div className="flex items-center gap-1.5 text-xs font-semibold text-text-secondary px-1">
                  <History className="h-3.5 w-3.5" />
                  <span>Recent Canvases</span>
                </div>
              ) : (
                <div className="flex justify-center">
                  <History className="h-5 w-5 text-text-secondary" />
                </div>
              )}
              
              {!isCollapsed ? (
                <div className="space-y-1">
                  {recentCanvases.map((canvas) => (
                    <button
                      key={canvas.id}
                      onClick={() => navigate(`/canvas/${canvas.id}`)}
                      className="w-full flex items-center gap-2 rounded-lg px-2 py-1.5 text-sm text-text-secondary hover:text-text-primary hover:bg-gray-100 dark:hover:bg-dark-surface/50 text-left transition-colors cursor-pointer truncate"
                    >
                      <Grid className="h-4 w-4 shrink-0 text-brand-primary" />
                      <span className="truncate">{canvas.title}</span>
                    </button>
                  ))}
                </div>
              ) : (
                <div className="space-y-2 flex flex-col items-center">
                  {recentCanvases.map((canvas) => (
                    <button
                      key={canvas.id}
                      onClick={() => navigate(`/canvas/${canvas.id}`)}
                      className="p-1.5 rounded-lg text-text-secondary hover:text-brand-primary hover:bg-gray-100 dark:hover:bg-dark-surface/50 transition-colors cursor-pointer"
                      title={canvas.title}
                    >
                      <Grid className="h-4 w-4" />
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Bottom Settings / Help panel */}
          <div className="flex flex-col gap-2 border-t border-gray-100 dark:border-dark-border/40 pt-4 mt-6">
            {/* Keyboard Cheatsheet trigger */}
            <button
              onClick={() => setIsShortcutModalOpen(true)}
              className={`flex items-center gap-3 rounded-lg px-3 py-2 text-sm text-text-secondary hover:text-text-primary hover:bg-gray-100 dark:hover:bg-dark-surface/50 transition-all cursor-pointer ${
                isCollapsed ? 'justify-center' : 'justify-start'
              }`}
              title="Keyboard Shortcuts"
            >
              <Keyboard className="h-5 w-5" />
              {!isCollapsed && <span className="font-medium">Shortcuts</span>}
            </button>

            {/* Settings shortcut */}
            <button
              onClick={() => navigate('/settings')}
              className={`flex items-center gap-3 rounded-lg px-3 py-2 text-sm text-text-secondary hover:text-text-primary hover:bg-gray-100 dark:hover:bg-dark-surface/50 transition-all cursor-pointer ${
                isCollapsed ? 'justify-center' : 'justify-start'
              }`}
              title="Calibration & Settings"
            >
              <Settings className="h-5 w-5" />
              {!isCollapsed && <span className="font-medium">Settings</span>}
            </button>
          </div>
        </div>
      </div>

      {/* Cheatsheet Modal */}
      <Modal 
        isOpen={isShortcutModalOpen} 
        onClose={() => setIsShortcutModalOpen(false)}
        title="AirCanvas Shortcuts & Gestures"
      >
        <div className="space-y-4">
          <div className="flex items-center gap-2 text-brand-primary font-bold text-sm">
            <Zap className="h-4 w-4" />
            <span>Gesture Tracking Command Guides</span>
          </div>

          <div className="grid grid-cols-2 gap-3 text-sm">
            <div className="rounded-lg border dark:border-dark-border p-3">
              <span className="font-bold block text-text-primary mb-1">Index Finger Up</span>
              <span className="text-xs text-text-secondary">Drawing Mode — Moves cursor and writes active color strokes.</span>
            </div>
            <div className="rounded-lg border dark:border-dark-border p-3">
              <span className="font-bold block text-text-primary mb-1">Index & Middle Up</span>
              <span className="text-xs text-text-secondary">Selection/Hover Mode — Move hands to hover tools without writing.</span>
            </div>
            <div className="rounded-lg border dark:border-dark-border p-3">
              <span className="font-bold block text-text-primary mb-1">Full Fist Close</span>
              <span className="text-xs text-text-secondary">Eraser / Palm Rejection — Stop active drawing operations.</span>
            </div>
            <div className="rounded-lg border dark:border-dark-border p-3">
              <span className="font-bold block text-text-primary mb-1">Open Palm (5 Fingers)</span>
              <span className="text-xs text-text-secondary">Pan Board — Shift whiteboard canvas layout in workspace.</span>
            </div>
          </div>

          <hr className="border-gray-100 dark:border-dark-border/40" />

          <div className="flex items-center gap-2 text-brand-primary font-bold text-sm">
            <Keyboard className="h-4 w-4" />
            <span>Keyboard Control Keys</span>
          </div>

          <div className="space-y-2 text-sm">
            <div className="flex justify-between items-center py-1 border-b dark:border-dark-border/30">
              <span className="text-text-secondary">Undo Stroke</span>
              <kbd className="px-2 py-0.5 bg-gray-100 dark:bg-dark-border text-xs rounded shadow">Ctrl + Z</kbd>
            </div>
            <div className="flex justify-between items-center py-1 border-b dark:border-dark-border/30">
              <span className="text-text-secondary">Redo Stroke</span>
              <kbd className="px-2 py-0.5 bg-gray-100 dark:bg-dark-border text-xs rounded shadow">Ctrl + Y</kbd>
            </div>
            <div className="flex justify-between items-center py-1 border-b dark:border-dark-border/30">
              <span className="text-text-secondary">Toggle AI Correction</span>
              <kbd className="px-2 py-0.5 bg-gray-100 dark:bg-dark-border text-xs rounded shadow">Ctrl + A</kbd>
            </div>
            <div className="flex justify-between items-center py-1 border-b dark:border-dark-border/30">
              <span className="text-text-secondary">Clear Whiteboard</span>
              <kbd className="px-2 py-0.5 bg-gray-100 dark:bg-dark-border text-xs rounded shadow">Ctrl + Shift + C</kbd>
            </div>
          </div>
          
          <div className="mt-6 flex justify-end">
            <Button variant="primary" onClick={() => setIsShortcutModalOpen(false)}>
              Got it
            </Button>
          </div>
        </div>
      </Modal>
    </>
  )
}
