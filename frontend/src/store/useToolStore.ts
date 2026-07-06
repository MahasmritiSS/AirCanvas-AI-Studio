// ─────────────────────────────────────────────────────────────────────────────
//  Tool Store — Active drawing tool state
// ─────────────────────────────────────────────────────────────────────────────

import { create } from 'zustand'
import { DEFAULT_BRUSH_COLOR, DEFAULT_BRUSH_SIZE, TOOLS } from '@/config/constants'
import type { ToolType } from '@/types/canvas.types'

interface ToolStore {
  activeTool: ToolType
  brushColor: string
  brushSize: number
  isAIEnabled: boolean
  isDarkMode: boolean

  // Actions
  setTool: (tool: ToolType) => void
  setBrushColor: (color: string) => void
  setBrushSize: (size: number) => void
  toggleAI: () => void
  toggleDarkMode: () => void
}

export const useToolStore = create<ToolStore>()((set) => ({
  activeTool: TOOLS.PEN,
  brushColor: DEFAULT_BRUSH_COLOR,
  brushSize: DEFAULT_BRUSH_SIZE,
  isAIEnabled: true,
  isDarkMode: true,

  setTool: (activeTool) => set({ activeTool }),
  setBrushColor: (brushColor) => set({ brushColor }),
  setBrushSize: (brushSize) => set({ brushSize }),
  toggleAI: () => set((s) => ({ isAIEnabled: !s.isAIEnabled })),
  toggleDarkMode: () => set((s) => ({ isDarkMode: !s.isDarkMode })),
}))
