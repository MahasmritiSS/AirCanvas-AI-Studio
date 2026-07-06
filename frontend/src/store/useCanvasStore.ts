// ─────────────────────────────────────────────────────────────────────────────
//  Canvas Store — Strokes and drawing history state
// ─────────────────────────────────────────────────────────────────────────────

import { create } from 'zustand'
import type { Stroke, Canvas } from '@/types/canvas.types'
import { v4 as uuidv4 } from 'uuid'

interface CanvasStore {
  canvas: Canvas | null
  strokes: Stroke[]
  undoStack: Stroke[][]   // Snapshots for undo
  redoStack: Stroke[][]   // Snapshots for redo
  isSaving: boolean
  lastSavedAt: Date | null

  // Actions
  setCanvas: (canvas: Canvas) => void
  addStroke: (stroke: Stroke) => void
  addRemoteStroke: (stroke: Stroke) => void
  updateStrokePoints: (strokeId: string, points: [number, number][]) => void
  undo: () => Stroke | null
  redo: () => void
  clearCanvas: () => void
  setSaving: (saving: boolean) => void
  setLastSaved: (date: Date) => void
}

export const useCanvasStore = create<CanvasStore>()((set, get) => ({
  canvas: null,
  strokes: [],
  undoStack: [],
  redoStack: [],
  isSaving: false,
  lastSavedAt: null,

  setCanvas: (canvas) =>
    set({ canvas, strokes: canvas.strokes || [], undoStack: [], redoStack: [] }),

  addStroke: (stroke) =>
    set((state) => ({
      strokes: [...state.strokes, stroke],
      undoStack: [...state.undoStack, state.strokes],
      redoStack: [],  // Clear redo on new action
    })),

  addRemoteStroke: (stroke) =>
    set((state) => ({ strokes: [...state.strokes, stroke] })),

  updateStrokePoints: (strokeId, points) =>
    set((state) => ({
      strokes: state.strokes.map((s) =>
        s.id === strokeId ? { ...s, points } : s
      ),
    })),

  undo: () => {
    const { undoStack, strokes } = get()
    if (undoStack.length === 0) return null

    const previous = undoStack[undoStack.length - 1]
    const removed = strokes[strokes.length - 1]

    set((state) => ({
      strokes: previous,
      undoStack: state.undoStack.slice(0, -1),
      redoStack: [...state.redoStack, state.strokes],
    }))

    return removed
  },

  redo: () => {
    const { redoStack } = get()
    if (redoStack.length === 0) return

    const next = redoStack[redoStack.length - 1]
    set((state) => ({
      strokes: next,
      redoStack: state.redoStack.slice(0, -1),
      undoStack: [...state.undoStack, state.strokes],
    }))
  },

  clearCanvas: () =>
    set((state) => ({
      undoStack: [...state.undoStack, state.strokes],
      strokes: [],
      redoStack: [],
    })),

  setSaving: (isSaving) => set({ isSaving }),
  setLastSaved: (date) => set({ lastSavedAt: date }),
}))
