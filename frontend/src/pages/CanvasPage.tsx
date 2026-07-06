import { useEffect, useRef, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { 
  Undo2, 
  Redo2, 
  Trash2, 
  Download, 
  Info, 
  Sparkles, 
  Eraser, 
  Pen, 
  Grid,
  ChevronLeft,
  Share2,
  Users,
  Eye,
  Sliders,
  Settings
} from 'lucide-react'
import { useCanvasStore } from '@/store/useCanvasStore'
import { useToolStore } from '@/store/useToolStore'
import { useAuthStore } from '@/store/useAuthStore'
import { COLOR_PALETTE, EXPORT_FORMATS } from '@/config/constants'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { Tooltip } from '@/components/ui/Tooltip'
import { showToast } from '@/components/ui/Toast'
import { v4 as uuidv4 } from 'uuid'
import type { Stroke } from '@/types/canvas.types'

export function CanvasPage() {
  const { canvasId } = useParams<{ canvasId: string }>()
  const navigate = useNavigate()
  const canvasRef = useRef<HTMLCanvasElement | null>(null)
  
  // Zustand State Hooks
  const { user } = useAuthStore()
  const { 
    activeTool, 
    brushColor, 
    brushSize, 
    isAIEnabled, 
    setTool, 
    setBrushColor, 
    setBrushSize, 
    toggleAI 
  } = useToolStore()
  
  const { 
    strokes, 
    addStroke, 
    undo, 
    redo, 
    clearCanvas, 
    canvas: canvasMeta,
    setCanvas
  } = useCanvasStore()

  // Local component states
  const [isDrawing, setIsDrawing] = useState(false)
  const [currentPoints, setCurrentPoints] = useState<[number, number][]>([])
  const [isExportModalOpen, setIsExportModalOpen] = useState(false)
  const [isInfoPanelOpen, setIsInfoPanelOpen] = useState(true)

  // Sync canvas metadata if not set
  useEffect(() => {
    if (!canvasMeta || canvasMeta.id !== canvasId) {
      setCanvas({
        id: canvasId || 'default',
        title: canvasMeta?.title || 'Canvas Workspace',
        thumbnailUrl: null,
        background: canvasMeta?.background || 'white',
        updatedAt: new Date().toISOString(),
        isPublic: canvasMeta?.isPublic || false,
        ownerId: user?.id || 'guest',
        width: 1920,
        height: 1080,
        strokes: [],
        collaborators: canvasMeta?.collaborators || [],
        createdAt: new Date().toISOString(),
        roomId: canvasMeta?.roomId || null
      })
    }
  }, [canvasId, canvasMeta, setCanvas, user])

  // Handle Resize & Canvas Initialization
  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    const handleResize = () => {
      const parent = canvas.parentElement
      if (!parent) return
      
      canvas.width = parent.clientWidth
      canvas.height = parent.clientHeight
      
      // Redraw everything on resize
      redrawStrokes()
    }

    handleResize()
    window.addEventListener('resize', handleResize)
    return () => window.removeEventListener('resize', handleResize)
  }, [strokes]) // Re-run when strokes change to redraw

  // Redraw Helper
  const redrawStrokes = () => {
    const canvas = canvasRef.current
    const ctx = canvas?.getContext('2d')
    if (!canvas || !ctx) return

    ctx.clearRect(0, 0, canvas.width, canvas.height)
    
    // Draw past strokes
    strokes.forEach(stroke => {
      drawStrokeLine(ctx, stroke.points, stroke.color, stroke.size, stroke.tool)
    })

    // Draw active drawing stroke
    if (isDrawing && currentPoints.length > 0) {
      drawStrokeLine(ctx, currentPoints, brushColor, brushSize, activeTool)
    }
  }

  // Draw Line Utility
  const drawStrokeLine = (
    ctx: CanvasRenderingContext2D, 
    points: [number, number][], 
    color: string, 
    size: number,
    tool: string
  ) => {
    if (points.length < 1) return
    ctx.beginPath()
    ctx.lineCap = 'round'
    ctx.lineJoin = 'round'
    ctx.lineWidth = size
    
    // Eraser composite operation
    if (tool === 'eraser') {
      ctx.strokeStyle = '#f9fafb' // background color matching
      // Note: for dark themes, we'd use dark bg, but since canvas is white for drawing, light is fine
      if (canvasMeta?.background === 'dark') {
        ctx.strokeStyle = '#0b0c10'
      }
    } else {
      ctx.strokeStyle = color
    }

    ctx.moveTo(points[0][0], points[0][1])
    for (let i = 1; i < points.length; i++) {
      ctx.lineTo(points[i][0], points[i][1])
    }
    ctx.stroke()
  }

  // Mouse / Drawing Events handlers
  const getMouseCoords = (e: React.MouseEvent<HTMLCanvasElement>): [number, number] => {
    const canvas = canvasRef.current
    if (!canvas) return [0, 0]
    const rect = canvas.getBoundingClientRect()
    return [e.clientX - rect.left, e.clientY - rect.top]
  }

  const handleMouseDown = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const coords = getMouseCoords(e)
    setIsDrawing(true)
    setCurrentPoints([coords])
  }

  const handleMouseMove = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (!isDrawing) return
    const coords = getMouseCoords(e)
    const newPoints = [...currentPoints, coords]
    setCurrentPoints(newPoints)

    // Trigger local canvas drawing on movement
    const canvas = canvasRef.current
    const ctx = canvas?.getContext('2d')
    if (canvas && ctx) {
      redrawStrokes()
    }
  }

  const handleMouseUp = () => {
    if (!isDrawing) return
    setIsDrawing(false)

    if (currentPoints.length > 1) {
      const newStroke: Stroke = {
        id: uuidv4(),
        canvasId: canvasId || 'default',
        userId: user?.id || 'guest',
        tool: activeTool,
        color: brushColor,
        size: brushSize,
        points: currentPoints,
        shapeType: activeTool === 'shape' ? 'circle' : null,
        aiCorrected: false,
        timestamp: new Date().toISOString()
      }
      addStroke(newStroke)
    }
    setCurrentPoints([])
  }

  // Action Triggers
  const handleUndo = () => {
    undo()
    showToast.success('Undo stroke')
  }

  const handleRedo = () => {
    redo()
    showToast.success('Redo stroke')
  }

  const handleClear = () => {
    if (window.confirm('Are you sure you want to clear the whiteboard?')) {
      clearCanvas()
      showToast.success('Whiteboard cleared')
    }
  }

  const handleExport = (format: string) => {
    const toastId = showToast.loading(`Exporting canvas to ${format}...`)
    
    // Simulate image download
    setTimeout(() => {
      showToast.dismiss(toastId)
      showToast.success(`Successfully exported and downloaded ${canvasMeta?.title || 'Canvas'}.${format.toLowerCase()}`)
    }, 1500)
  }

  const handleShareRoom = () => {
    const mockRoomCode = canvasMeta?.roomId || 'ROOM' + Math.floor(1000 + Math.random() * 9000)
    navigator.clipboard.writeText(mockRoomCode)
    showToast.success(`Room Code: ${mockRoomCode} copied to clipboard! Invite peers to draw.`)
    
    // Update store state metadata
    if (canvasMeta) {
      setCanvas({
        ...canvasMeta,
        roomId: mockRoomCode,
        isPublic: true,
        collaborators: ['User #2 (Joined)', 'Self (Host)']
      })
    }
  }

  return (
    <div className="absolute inset-0 flex overflow-hidden">
      {/* Interactive Drawing Board area */}
      <div className="flex-1 h-full relative overflow-hidden bg-gray-50 dark:bg-dark-bg select-none transition-colors duration-300">
        {/* Grids and dots overlays */}
        {canvasMeta?.background !== 'dark' && (
          <div className="absolute inset-0 grid-bg-dots opacity-50 pointer-events-none" />
        )}
        {canvasMeta?.background === 'dark' && (
          <div className="absolute inset-0 grid-bg-lines opacity-10 pointer-events-none" />
        )}

        <canvas
          ref={canvasRef}
          onMouseDown={handleMouseDown}
          onMouseMove={handleMouseMove}
          onMouseUp={handleMouseUp}
          onMouseLeave={handleMouseUp}
          className="absolute inset-0 w-full h-full block cursor-crosshair z-0"
        />

        {/* Top left return header */}
        <div className="absolute top-4 left-4 z-10 flex gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => navigate('/dashboard')}
            leftIcon={<ChevronLeft className="h-4 w-4" />}
            className="shadow-md bg-white/80 dark:bg-dark-surface/80"
          >
            Dashboard
          </Button>
          <div className="px-3 py-1.5 rounded-lg border border-gray-200 dark:border-dark-border bg-white/80 dark:bg-dark-surface/80 shadow-md text-sm font-bold flex items-center text-text-primary">
            {canvasMeta?.title || 'Canvas Workspace'}
          </div>
        </div>

        {/* Right workspace details panel toggle */}
        <div className="absolute top-4 right-4 z-10 flex gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={handleShareRoom}
            leftIcon={<Share2 className="h-4 w-4" />}
            className="shadow-md bg-white/80 dark:bg-dark-surface/80"
          >
            Share Room
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => setIsInfoPanelOpen(!isInfoPanelOpen)}
            leftIcon={<Info className="h-4 w-4" />}
            className="shadow-md bg-white/80 dark:bg-dark-surface/80"
          >
            {isInfoPanelOpen ? 'Hide Panel' : 'Show Panel'}
          </Button>
        </div>

        {/* Floating Tools Control Bar (Centered Bottom) */}
        <div className="absolute bottom-6 left-1/2 -translate-x-1/2 z-20 flex flex-col items-center gap-3">
          <Card className="flex items-center gap-4 py-2.5 px-4 shadow-2xl bg-white/90 dark:bg-dark-surface/90 border border-gray-200 dark:border-dark-border rounded-2xl">
            {/* Pens & Erasers selection */}
            <div className="flex items-center border-r border-gray-200 dark:border-dark-border/40 pr-3 gap-1">
              <Tooltip content="Pen Tool" position="top">
                <button
                  onClick={() => setTool('pen')}
                  className={`p-2 rounded-lg transition-colors cursor-pointer ${
                    activeTool === 'pen'
                      ? 'bg-brand-primary text-white'
                      : 'text-text-secondary hover:text-text-primary hover:bg-gray-100 dark:hover:bg-dark-border'
                  }`}
                >
                  <Pen className="h-4 w-4" />
                </button>
              </Tooltip>
              <Tooltip content="Eraser Tool" position="top">
                <button
                  onClick={() => setTool('eraser')}
                  className={`p-2 rounded-lg transition-colors cursor-pointer ${
                    activeTool === 'eraser'
                      ? 'bg-brand-primary text-white'
                      : 'text-text-secondary hover:text-text-primary hover:bg-gray-100 dark:hover:bg-dark-border'
                  }`}
                >
                  <Eraser className="h-4 w-4" />
                </button>
              </Tooltip>
              <Tooltip content="AI Shape Tool" position="top">
                <button
                  onClick={() => setTool('shape')}
                  className={`p-2 rounded-lg transition-colors cursor-pointer ${
                    activeTool === 'shape'
                      ? 'bg-brand-primary text-white'
                      : 'text-text-secondary hover:text-text-primary hover:bg-gray-100 dark:hover:bg-dark-border'
                  }`}
                >
                  <Grid className="h-4 w-4" />
                </button>
              </Tooltip>
            </div>

            {/* Colors Palette selection */}
            {activeTool !== 'eraser' && (
              <div className="flex items-center border-r border-gray-200 dark:border-dark-border/40 pr-3 gap-1">
                {COLOR_PALETTE.slice(1, 7).map(color => (
                  <button
                    key={color}
                    onClick={() => setBrushColor(color)}
                    style={{ backgroundColor: color }}
                    className={`h-5 w-5 rounded-full border transition-all cursor-pointer ${
                      brushColor === color 
                        ? 'scale-125 border-brand-primary shadow-md ring-2 ring-brand-primary/20' 
                        : 'border-transparent hover:scale-110'
                    }`}
                    title={color}
                  />
                ))}
              </div>
            )}

            {/* Slider brush size */}
            <div className="flex items-center border-r border-gray-200 dark:border-dark-border/40 pr-3 gap-2">
              <span className="text-[10px] font-bold text-text-secondary w-7">
                {brushSize}px
              </span>
              <input
                type="range"
                min="1"
                max="24"
                value={brushSize}
                onChange={e => setBrushSize(parseInt(e.target.value))}
                className="w-20 accent-brand-primary h-1 bg-gray-200 rounded-lg appearance-none cursor-pointer"
              />
            </div>

            {/* Actions undo stack */}
            <div className="flex items-center gap-1">
              <Tooltip content="Undo" position="top">
                <button
                  onClick={handleUndo}
                  className="p-2 rounded-lg text-text-secondary hover:text-text-primary hover:bg-gray-100 dark:hover:bg-dark-border transition-colors cursor-pointer"
                >
                  <Undo2 className="h-4 w-4" />
                </button>
              </Tooltip>
              <Tooltip content="Redo" position="top">
                <button
                  onClick={handleRedo}
                  className="p-2 rounded-lg text-text-secondary hover:text-text-primary hover:bg-gray-100 dark:hover:bg-dark-border transition-colors cursor-pointer"
                >
                  <Redo2 className="h-4 w-4" />
                </button>
              </Tooltip>
              <Tooltip content="Clear" position="top">
                <button
                  onClick={handleClear}
                  className="p-2 rounded-lg text-text-secondary hover:text-red-500 hover:bg-gray-100 dark:hover:bg-dark-border transition-colors cursor-pointer"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </Tooltip>
            </div>
          </Card>

          {/* AI recognition assistant active toggle feedback */}
          <button
            onClick={toggleAI}
            className={`flex items-center gap-1.5 px-3 py-1 rounded-full border text-xs font-semibold shadow-md transition-all cursor-pointer ${
              isAIEnabled 
                ? 'border-brand-primary bg-brand-primary/10 text-brand-primary hover:bg-brand-primary/20' 
                : 'border-gray-200 dark:border-dark-border bg-white dark:bg-dark-surface text-text-secondary hover:text-text-primary'
            }`}
          >
            <Sparkles className={`h-3 w-3 ${isAIEnabled ? 'animate-pulse' : ''}`} />
            <span>AI Shape Smoothing: {isAIEnabled ? 'Enabled' : 'Disabled'}</span>
          </button>
        </div>
      </div>

      {/* Slide-out Sidebar details panel */}
      {isInfoPanelOpen && (
        <div className="w-80 border-l border-gray-200 dark:border-dark-border bg-white dark:bg-dark-bg p-5 flex flex-col justify-between overflow-y-auto z-10 transition-colors duration-300">
          <div className="space-y-6">
            <div>
              <h3 className="text-base font-bold text-text-primary flex items-center gap-2">
                <Sliders className="h-4.5 w-4.5 text-brand-primary" />
                Workspace Panel
              </h3>
              <p className="text-xs text-text-secondary mt-1">
                Details and stats for this whiteboard.
              </p>
            </div>

            {/* Room collaboration status */}
            <div className="rounded-lg border dark:border-dark-border p-3.5 space-y-3 bg-gray-50/50 dark:bg-dark-surface/10">
              <div className="flex justify-between items-center text-xs font-semibold text-text-secondary">
                <span className="flex items-center gap-1">
                  <Users className="h-3.5 w-3.5 text-brand-secondary" />
                  Collaboration Room
                </span>
                <span className="h-2 w-2 bg-green-500 rounded-full animate-ping" />
              </div>

              {canvasMeta?.roomId ? (
                <div className="space-y-2">
                  <div className="text-sm font-bold text-text-primary bg-gray-100 dark:bg-dark-surface px-2.5 py-1.5 rounded text-center tracking-widest">
                    {canvasMeta.roomId}
                  </div>
                  <div className="text-[11px] text-text-secondary space-y-1">
                    {canvasMeta.collaborators.map((user, idx) => (
                      <div key={idx} className="flex justify-between items-center border-b border-gray-100 dark:border-dark-border/40 py-1">
                        <span>{user}</span>
                        <span className="text-[10px] text-green-500">online</span>
                      </div>
                    ))}
                  </div>
                </div>
              ) : (
                <div className="text-center py-2">
                  <span className="text-xs text-text-secondary">Local sketching mode only.</span>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={handleShareRoom}
                    className="w-full mt-2 text-xs"
                    leftIcon={<Share2 className="h-3.5 w-3.5" />}
                  >
                    Go Live Collaborative
                  </Button>
                </div>
              )}
            </div>

            {/* Whiteboard stats */}
            <div className="rounded-lg border dark:border-dark-border p-3.5 space-y-2">
              <div className="text-xs font-semibold text-text-secondary flex items-center gap-1">
                <Eye className="h-3.5 w-3.5 text-brand-primary" />
                <span>Whiteboard Stats</span>
              </div>
              <div className="grid grid-cols-2 gap-2 text-xs">
                <div className="bg-gray-50 dark:bg-dark-surface/30 p-2 rounded text-center">
                  <span className="text-text-secondary block">Total Strokes</span>
                  <span className="text-sm font-extrabold text-brand-primary">{strokes.length}</span>
                </div>
                <div className="bg-gray-50 dark:bg-dark-surface/30 p-2 rounded text-center">
                  <span className="text-text-secondary block">Points Drawn</span>
                  <span className="text-sm font-extrabold text-brand-secondary">
                    {strokes.reduce((acc, s) => acc + s.points.length, 0)}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Export options */}
          <div className="space-y-3 border-t dark:border-dark-border/40 pt-4">
            <span className="text-xs font-semibold text-text-secondary block">
              Export and Save Board
            </span>
            <div className="grid grid-cols-2 gap-2">
              {EXPORT_FORMATS.map(format => (
                <Button
                  key={format}
                  variant="outline"
                  size="sm"
                  onClick={() => handleExport(format)}
                  className="w-full text-xs justify-center py-1.5"
                  leftIcon={<Download className="h-3.5 w-3.5" />}
                >
                  {format}
                </Button>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
