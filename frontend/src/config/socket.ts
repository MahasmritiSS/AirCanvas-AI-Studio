// ─────────────────────────────────────────────────────────────────────────────
//  Socket.IO Client Configuration
// ─────────────────────────────────────────────────────────────────────────────

import { io, type Socket } from 'socket.io-client'

const SOCKET_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000'

let socket: Socket | null = null

export function getSocket(): Socket {
  if (!socket) {
    socket = io(SOCKET_URL, {
      path: '/ws/socket.io',
      transports: ['websocket', 'polling'],
      autoConnect: false,  // Manually connect after auth
      reconnection: true,
      reconnectionAttempts: 5,
      reconnectionDelay: 1000,
    })
  }
  return socket
}

export function connectSocket(authToken: string): void {
  const s = getSocket()
  s.auth = { token: authToken }
  if (!s.connected) {
    s.connect()
  }
}

export function disconnectSocket(): void {
  if (socket?.connected) {
    socket.disconnect()
  }
}

export default getSocket
