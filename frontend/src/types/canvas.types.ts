// ─────────────────────────────────────────────────────────────────────────────
//  TypeScript types for the Canvas domain
// ─────────────────────────────────────────────────────────────────────────────

export type Point = [number, number]

export type ToolType = 'pen' | 'eraser' | 'shape'

export type ShapeType = 'freehand' | 'circle' | 'rect' | 'triangle' | 'arrow' | 'line'

export type BackgroundType = 'white' | 'dark'

export interface Stroke {
  id: string
  canvasId: string
  userId: string
  tool: ToolType
  color: string
  size: number
  points: Point[]
  shapeType: ShapeType | null
  aiCorrected: boolean
  timestamp: string
}

export interface CanvasSummary {
  id: string
  title: string
  thumbnailUrl: string | null
  background: BackgroundType
  updatedAt: string
  isPublic: boolean
}

export interface Canvas extends CanvasSummary {
  ownerId: string
  width: number
  height: number
  strokes: Stroke[]
  collaborators: string[]
  createdAt: string
  roomId: string | null
}

export interface DrawingState {
  isDrawing: boolean
  currentStrokeId: string | null
  currentPoints: Point[]
}
