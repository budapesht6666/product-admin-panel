import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { PersistStorage } from 'zustand/middleware'

interface AuthState {
  token: string | null
  user: { username: string } | null
  isAuthenticated: boolean
  rememberMe: boolean
  error: string | null
  login: (username: string, password: string, rememberMe: boolean) => Promise<void>
  logout: () => void
  clearError: () => void
}

const authStorage: PersistStorage<AuthState> = {
  getItem: (name) => {
    const raw = localStorage.getItem(name)
    if (!raw) return null
    const parsed = JSON.parse(raw)
    // Если rememberMe false, не восстанавливаем токен и пользователя
    if (parsed.state?.rememberMe === false) {
      parsed.state.token = null
      parsed.state.user = null
      parsed.state.isAuthenticated = false
    }
    return parsed
  },
  setItem: (name, value) => {
    localStorage.setItem(name, JSON.stringify(value))
  },
  removeItem: (name) => localStorage.removeItem(name),
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      token: null,
      user: null,
      isAuthenticated: false,
      rememberMe: false,
      error: null,
      login: async (username, password, rememberMe) => {
        try {
          // DummyJSON auth endpoint
          const response = await fetch('https://dummyjson.com/auth/login', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ username, password }),
          })
          const data = await response.json()
          if (!response.ok) throw new Error(data.message || 'Login failed')
          
          set({
            token: data.token,
            user: { username: data.username },
            isAuthenticated: true,
            rememberMe,
            error: null,
          })
        } catch (err: unknown) {
          const message = err instanceof Error ? err.message : 'Unknown error'
          set({ error: message })
          throw err
        }
      },
      logout: () => {
        set({ token: null, user: null, isAuthenticated: false, rememberMe: false })
      },
      clearError: () => set({ error: null }),
    }),
    {
      name: 'auth-storage',
      storage: authStorage,
    }
  )
)