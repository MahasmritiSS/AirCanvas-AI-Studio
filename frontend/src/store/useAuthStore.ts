// ─────────────────────────────────────────────────────────────────────────────
//  Auth Store — Zustand global state for authentication
// ─────────────────────────────────────────────────────────────────────────────

import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { User } from '@/types/user.types'

interface AuthStore {
  user: User | null
  accessToken: string | null
  isLoading: boolean

  // Computed
  isAuthenticated: () => boolean

  // Actions
  setUser: (user: User, token: string) => void
  clearAuth: () => void
  setLoading: (loading: boolean) => void
  updateToken: (token: string) => void
}

export const useAuthStore = create<AuthStore>()(
  persist(
    (set, get) => ({
      user: null,
      accessToken: null,
      isLoading: true,

      isAuthenticated: () => get().user !== null && get().accessToken !== null,

      setUser: (user, token) => set({ user, accessToken: token, isLoading: false }),

      clearAuth: () => set({ user: null, accessToken: null, isLoading: false }),

      setLoading: (isLoading) => set({ isLoading }),

      updateToken: (token) => set({ accessToken: token }),
    }),
    {
      name: 'aircanvas-auth',
      partialize: (state) => ({
        user: state.user,
        accessToken: state.accessToken,
      }),
    }
  )
)
