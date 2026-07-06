// ─────────────────────────────────────────────────────────────────────────────
//  App-wide constants
// ─────────────────────────────────────────────────────────────────────────────

export const APP_NAME = import.meta.env.VITE_APP_NAME || 'AirCanvas AI Studio'
export const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000'
export const API_V1 = `${API_BASE_URL}/api/v1`

// ── Canvas defaults ────────────────────────────────────────────────────────
export const CANVAS_WIDTH = 1920
export const CANVAS_HEIGHT = 1080
export const DEFAULT_BRUSH_SIZE = 4
export const DEFAULT_BRUSH_COLOR = '#00D4FF'

// ── Gesture / CV settings ─────────────────────────────────────────────────
export const GESTURE_DRAW_DEBOUNCE_MS = 16    // ~60 FPS
export const GESTURE_CURSOR_THROTTLE_MS = 50   // cursor broadcast rate
export const MOTION_STABILIZER_ALPHA = 0.35    // EMA smoothing factor

// ── Tool names ────────────────────────────────────────────────────────────
export const TOOLS = {
  PEN: 'pen',
  ERASER: 'eraser',
  SHAPE: 'shape',
} as const

// ── Brush colors palette ──────────────────────────────────────────────────
export const COLOR_PALETTE = [
  '#FFFFFF', '#00D4FF', '#FF6B6B', '#4ECDC4',
  '#45B7D1', '#96CEB4', '#FFEAA7', '#DDA0DD',
  '#FF9F43', '#6C5CE7', '#A29BFE', '#FD79A8',
]

// ── Export formats ────────────────────────────────────────────────────────
export const EXPORT_FORMATS = ['PNG', 'JPEG', 'PDF', 'SVG'] as const
export type ExportFormat = typeof EXPORT_FORMATS[number]

// ── Shape types ───────────────────────────────────────────────────────────
export const SHAPE_TYPES = {
  FREEHAND: 'freehand',
  CIRCLE: 'circle',
  RECT: 'rect',
  TRIANGLE: 'triangle',
  ARROW: 'arrow',
  LINE: 'line',
} as const
