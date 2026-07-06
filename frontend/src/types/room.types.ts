// ─────────────────────────────────────────────────────────────────────────────
//  TypeScript types for Rooms and Collaboration
// ─────────────────────────────────────────────────────────────────────────────

export interface RoomParticipant {
  userId: string
  displayName: string
  photoUrl: string | null
  cursorColor: string
  isActive: boolean
  cursor?: { x: number; y: number }
}

export interface Room {
  id: string
  roomCode: string
  canvasId: string
  hostId: string
  participants: RoomParticipant[]
  isLocked: boolean
  maxParticipants: number
  createdAt: string
  expiresAt: string
}

export interface CreateRoomPayload {
  canvasId: string
}

export interface JoinRoomPayload {
  roomCode: string
}

// WebSocket event payloads
export interface RemoteStrokeStartEvent {
  roomCode: string
  canvasId: string
  strokeId: string
  userId: string
  color: string
  size: number
  tool: string
}

export interface RemoteStrokeUpdateEvent {
  roomCode: string
  strokeId: string
  points: [number, number][]
}

export interface RemoteCursorEvent {
  roomCode: string
  userId: string
  x: number
  y: number
}
