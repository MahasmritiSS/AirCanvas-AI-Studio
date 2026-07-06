// ─────────────────────────────────────────────────────────────────────────────
//  TypeScript types for Gestures and Computer Vision
// ─────────────────────────────────────────────────────────────────────────────

export type GestureState = 'draw' | 'erase' | 'idle' | 'pause' | 'pinch'

export interface HandLandmark {
  x: number  // normalized 0–1
  y: number  // normalized 0–1
  z: number  // normalized depth
}

export interface GestureResult {
  gesture: GestureState
  drawPoint: [number, number] | null   // pixel coordinates for drawing
  landmarks: HandLandmark[]
  handedness: 'Left' | 'Right'
}

export interface WebcamConfig {
  width: number
  height: number
  facingMode: 'user' | 'environment'
  frameRate: number
}
