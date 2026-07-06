import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { 
  Plus, 
  Trash2, 
  ExternalLink, 
  Grid, 
  Calendar, 
  Globe, 
  Lock,
  Search,
  SlidersHorizontal,
  ChevronRight
} from 'lucide-react'
import { useCanvasStore } from '@/store/useCanvasStore'
import { useAuthStore } from '@/store/useAuthStore'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { Input } from '@/components/ui/Input'
import { Modal } from '@/components/ui/Modal'
import { showToast } from '@/components/ui/Toast'
import { v4 as uuidv4 } from 'uuid'

export function DashboardPage() {
  const navigate = useNavigate()
  const { setCanvas } = useCanvasStore()
  const { user } = useAuthStore()
  
  // Dashboard Mock Canvases State
  const [canvases, setCanvases] = useState([
    {
      id: '1',
      title: 'Brainstorm Flowchart',
      background: 'dots',
      isPublic: true,
      updatedAt: new Date(Date.now() - 3600000 * 2).toISOString(),
    },
    {
      id: '2',
      title: 'Website Interface Architecture',
      background: 'lines',
      isPublic: false,
      updatedAt: new Date(Date.now() - 3600000 * 24).toISOString(),
    },
    {
      id: '3',
      title: 'Freehand Sketch Drafts',
      background: 'white',
      isPublic: false,
      updatedAt: new Date(Date.now() - 3600000 * 120).toISOString(),
    }
  ])

  const [searchQuery, setSearchQuery] = useState('')
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false)
  
  // Create Canvas form state
  const [newTitle, setNewTitle] = useState('')
  const [newBackground, setNewBackground] = useState<'white' | 'dark'>('white')
  const [gridStyle, setGridStyle] = useState<'blank' | 'dots' | 'lines'>('dots')
  const [isPublicCanvas, setIsPublicCanvas] = useState(false)

  const handleCreateCanvas = (e: React.FormEvent) => {
    e.preventDefault()
    if (!newTitle.trim()) {
      showToast.error('Please enter a canvas title')
      return
    }

    const canvasId = uuidv4()
    const newCanvasItem = {
      id: canvasId,
      title: newTitle,
      background: newBackground,
      isPublic: isPublicCanvas,
      updatedAt: new Date().toISOString(),
    }

    // Add to local state list
    setCanvases([newCanvasItem, ...canvases])

    // Load active canvas store
    setCanvas({
      id: canvasId,
      title: newTitle,
      thumbnailUrl: null,
      background: newBackground,
      updatedAt: new Date().toISOString(),
      isPublic: isPublicCanvas,
      ownerId: user?.id || 'guest',
      width: 1920,
      height: 1080,
      strokes: [],
      collaborators: [],
      createdAt: new Date().toISOString(),
      roomId: null
    })

    // Reset Form
    setNewTitle('')
    setIsCreateModalOpen(false)
    
    showToast.success('Canvas created successfully!')
    navigate(`/canvas/${canvasId}`)
  }

  const handleDeleteCanvas = (id: string, e: React.MouseEvent) => {
    e.stopPropagation()
    setCanvases(canvases.filter(c => c.id !== id))
    showToast.success('Deleted canvas successfully')
  }

  const handleOpenCanvas = (canvas: any) => {
    setCanvas({
      id: canvas.id,
      title: canvas.title,
      thumbnailUrl: null,
      background: canvas.background,
      updatedAt: canvas.updatedAt,
      isPublic: canvas.isPublic,
      ownerId: user?.id || 'guest',
      width: 1920,
      height: 1080,
      strokes: [],
      collaborators: [],
      createdAt: new Date().toISOString(),
      roomId: null
    })
    navigate(`/canvas/${canvas.id}`)
  }

  const filteredCanvases = canvases.filter(c => 
    c.title.toLowerCase().includes(searchQuery.toLowerCase())
  )

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Welcome Banner */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 border-b border-gray-200 dark:border-dark-border pb-5">
        <div>
          <h1 className="text-3xl font-extrabold text-text-primary">
            Welcome back{user ? `, ${user.displayName}` : ''}
          </h1>
          <p className="text-text-secondary text-sm">
            Create web sketches, manage workspaces, or collaborate instantly.
          </p>
        </div>
        <Button 
          variant="primary" 
          onClick={() => setIsCreateModalOpen(true)}
          leftIcon={<Plus className="h-4 w-4" />}
        >
          Create Canvas
        </Button>
      </div>

      {/* Control panel */}
      <div className="flex flex-col sm:flex-row justify-between items-center gap-3">
        {/* Search */}
        <div className="relative w-full sm:max-w-xs">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-text-secondary" />
          <Input 
            placeholder="Search recent drawings..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-9 text-sm"
          />
        </div>
        
        {/* Filter Indicator */}
        <div className="flex items-center gap-2 text-text-secondary text-sm">
          <SlidersHorizontal className="h-4 w-4" />
          <span>Showing {filteredCanvases.length} of {canvases.length} project(s)</span>
        </div>
      </div>

      {/* Grid of Canvases */}
      {filteredCanvases.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredCanvases.map((canvas) => (
            <Card 
              key={canvas.id} 
              onClick={() => handleOpenCanvas(canvas)}
              className="flex flex-col justify-between cursor-pointer border border-gray-200 dark:border-dark-border h-48 bg-white dark:bg-dark-surface/40 hover:bg-gray-50/50 dark:hover:bg-dark-surface/80"
            >
              {/* Card Header info */}
              <div className="space-y-2">
                <div className="flex justify-between items-start">
                  <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-brand-primary/10 text-brand-primary">
                    <Grid className="h-5 w-5" />
                  </div>
                  <div className="flex gap-1.5">
                    {canvas.isPublic ? (
                      <span className="inline-flex items-center gap-1 text-[10px] font-bold text-green-500 bg-green-500/10 px-2 py-0.5 rounded-full">
                        <Globe className="h-3 w-3" />
                        Collab
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 text-[10px] font-bold text-gray-500 bg-gray-500/10 px-2 py-0.5 rounded-full">
                        <Lock className="h-3 w-3" />
                        Private
                      </span>
                    )}
                  </div>
                </div>

                <h3 className="text-lg font-bold text-text-primary truncate" title={canvas.title}>
                  {canvas.title}
                </h3>
              </div>

              {/* Card Footer details */}
              <div className="flex justify-between items-center border-t dark:border-dark-border/40 pt-4 mt-4 text-xs text-text-secondary">
                <div className="flex items-center gap-1">
                  <Calendar className="h-3.5 w-3.5" />
                  <span>{new Date(canvas.updatedAt).toLocaleDateString()}</span>
                </div>
                
                <div className="flex items-center gap-1.5">
                  <button 
                    onClick={(e) => handleDeleteCanvas(canvas.id, e)}
                    className="p-1 rounded text-text-secondary hover:text-red-500 transition-colors cursor-pointer"
                    title="Delete canvas"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                  <ChevronRight className="h-4 w-4 text-brand-primary" />
                </div>
              </div>
            </Card>
          ))}
        </div>
      ) : (
        <div className="text-center py-16 rounded-xl border border-dashed dark:border-dark-border">
          <Grid className="mx-auto h-12 w-12 text-text-secondary" />
          <h3 className="mt-4 text-lg font-bold text-text-primary">No canvases found</h3>
          <p className="mt-2 text-sm text-text-secondary">Create a new canvas or modify your search terms to get started.</p>
          <Button 
            variant="outline" 
            onClick={() => setIsCreateModalOpen(true)}
            className="mt-4"
          >
            Create first canvas
          </Button>
        </div>
      )}

      {/* Create Canvas Modal */}
      <Modal 
        isOpen={isCreateModalOpen} 
        onClose={() => setIsCreateModalOpen(false)}
        title="Create New Whiteboard"
      >
        <form onSubmit={handleCreateCanvas} className="space-y-4">
          <Input 
            label="Canvas Title"
            placeholder="e.g. Brainstorm Session"
            value={newTitle}
            onChange={(e) => setNewTitle(e.target.value)}
            required
          />

          {/* Theme background selection */}
          <div className="space-y-2">
            <span className="text-sm font-medium text-text-primary block">
              Default Canvas Theme
            </span>
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setNewBackground('white')}
                className={`py-3 rounded-lg border text-center font-bold text-sm cursor-pointer transition-all ${
                  newBackground === 'white' 
                    ? 'border-brand-primary bg-brand-primary/5 text-brand-primary' 
                    : 'border-gray-200 dark:border-dark-border hover:bg-gray-50 dark:hover:bg-dark-surface/50'
                }`}
              >
                Light Theme
              </button>
              <button
                type="button"
                onClick={() => setNewBackground('dark')}
                className={`py-3 rounded-lg border text-center font-bold text-sm cursor-pointer transition-all ${
                  newBackground === 'dark' 
                    ? 'border-brand-primary bg-brand-primary/5 text-brand-primary' 
                    : 'border-gray-200 dark:border-dark-border hover:bg-gray-50 dark:hover:bg-dark-surface/50'
                }`}
              >
                Dark Theme
              </button>
            </div>
          </div>

          {/* Grid Selection */}
          <div className="space-y-2">
            <span className="text-sm font-medium text-text-primary block">
              Background Style Overlay
            </span>
            <div className="grid grid-cols-3 gap-2">
              {(['blank', 'dots', 'lines'] as const).map((style) => (
                <button
                  key={style}
                  type="button"
                  onClick={() => setGridStyle(style)}
                  className={`py-2 px-1 rounded-md border text-center text-xs capitalize cursor-pointer transition-all ${
                    gridStyle === style 
                      ? 'border-brand-primary bg-brand-primary/5 text-brand-primary font-semibold' 
                      : 'border-gray-200 dark:border-dark-border hover:bg-gray-50 dark:hover:bg-dark-surface/50'
                  }`}
                >
                  {style}
                </button>
              ))}
            </div>
          </div>

          {/* Permissions Toggle */}
          <label className="flex items-center gap-3 py-1 cursor-pointer">
            <input 
              type="checkbox"
              checked={isPublicCanvas}
              onChange={(e) => setIsPublicCanvas(e.target.checked)}
              className="rounded border-gray-300 dark:border-dark-border text-brand-primary focus:ring-brand-primary h-4 w-4"
            />
            <div className="text-left">
              <span className="text-sm font-medium text-text-primary block">Allow Collaboration Room Session</span>
              <span className="text-xs text-text-secondary block">Generates room join codes for peer users automatically.</span>
            </div>
          </label>

          <div className="mt-6 flex justify-end gap-3 border-t dark:border-dark-border/40 pt-4">
            <Button variant="outline" type="button" onClick={() => setIsCreateModalOpen(false)}>
              Cancel
            </Button>
            <Button variant="primary" type="submit">
              Start Sketching
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  )
}
