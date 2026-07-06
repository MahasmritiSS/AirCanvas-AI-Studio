// ─────────────────────────────────────────────────────────────────────────────
//  TypeScript types for Authentication and Users
// ─────────────────────────────────────────────────────────────────────────────

export interface User {
  id: string
  email: string
  displayName: string
  photoUrl: string | null
  provider: 'google' | 'email'
}

export interface AuthState {
  user: User | null
  accessToken: string | null
  isLoading: boolean
  isAuthenticated: boolean
}

export interface LoginCredentials {
  email: string
  password: string
}

export interface RegisterCredentials extends LoginCredentials {
  displayName: string
}
