import { useState } from 'react'
import { Link, useNavigate, useLocation } from 'react-router-dom'
import { useAuthStore } from '@/store/useAuthStore'
import { useToolStore } from '@/store/useToolStore'
import { useCanvasStore } from '@/store/useCanvasStore'
import { 
  Sun, 
  Moon, 
  Plus, 
  User, 
  LogOut, 
  ChevronDown, 
  Palette, 
  Layers,
  Menu,
  X
} from 'lucide-react'
import { Button } from './ui/Button'
import { v4 as uuidv4 } from 'uuid'

export function Navbar() {
  const navigate = useNavigate()
  const location = useLocation()
  const { user, clearAuth, setUser } = useAuthStore()
  const { isDarkMode, toggleDarkMode } = useToolStore()
  const { setCanvas } = useCanvasStore()
  const [isProfileOpen, setIsProfileOpen] = useState(false)
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false)

  const handleCreateCanvas = () => {
    const canvasId = uuidv4()
    const newCanvas = {
      id: canvasId,
      title: `Untitled Canvas ${new Date().toLocaleDateString()}`,
      thumbnailUrl: null,
      background: 'white' as const,
      updatedAt: new Date().toISOString(),
      isPublic: false,
      ownerId: user?.id || 'guest',
      width: 1920,
      height: 1080,
      strokes: [],
      collaborators: [],
      createdAt: new Date().toISOString(),
      roomId: null
    }
    setCanvas(newCanvas)
    navigate(`/canvas/${canvasId}`)
    setIsMobileMenuOpen(false)
  }

  const handleMockLogin = () => {
    setUser({
      id: 'mock-123',
      email: 'creator@aircanvas.ai',
      displayName: 'Creative Mind',
      photoUrl: null,
      provider: 'email'
    }, 'mock-jwt-token')
  }

  const isActive = (path: string) => location.pathname === path

  return (
    <nav className="sticky top-0 z-40 w-full border-b border-gray-200 dark:border-dark-border glass transition-all duration-300">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex h-16 items-center justify-between">
          {/* Logo */}
          <div className="flex items-center gap-2">
            <Link to="/" className="flex items-center gap-2 group">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-gradient-to-tr from-brand-primary to-brand-secondary text-white shadow-md shadow-brand-primary/20">
                <Palette className="h-5 w-5 transition-transform group-hover:rotate-12" />
              </div>
              <span className="text-xl font-extrabold tracking-tight bg-gradient-to-r from-text-primary via-brand-primary to-brand-secondary bg-clip-text text-transparent">
                AirCanvas
              </span>
            </Link>
          </div>

          {/* Desktop Navigation Links */}
          <div className="hidden md:flex items-center gap-6">
            <Link 
              to="/dashboard" 
              className={`text-sm font-semibold transition-colors duration-200 ${
                isActive('/dashboard') 
                  ? 'text-brand-primary' 
                  : 'text-text-secondary hover:text-text-primary'
              }`}
            >
              Dashboard
            </Link>
            <Link 
              to="/settings" 
              className={`text-sm font-semibold transition-colors duration-200 ${
                isActive('/settings') 
                  ? 'text-brand-primary' 
                  : 'text-text-secondary hover:text-text-primary'
              }`}
            >
              Settings
            </Link>
          </div>

          {/* User Control actions */}
          <div className="hidden md:flex items-center gap-4">
            {/* Theme Toggle */}
            <button
              onClick={toggleDarkMode}
              className="rounded-lg p-2 text-text-secondary hover:text-text-primary hover:bg-gray-100 dark:hover:bg-dark-surface/50 transition-colors cursor-pointer"
              aria-label="Toggle theme"
            >
              {isDarkMode ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
            </button>

            {/* Quick Action Button */}
            <Button
              variant="outline"
              size="sm"
              onClick={handleCreateCanvas}
              leftIcon={<Plus className="h-4 w-4" />}
            >
              New Canvas
            </Button>

            {/* Profile Dropdown */}
            {user ? (
              <div className="relative">
                <button
                  onClick={() => setIsProfileOpen(!isProfileOpen)}
                  className="flex items-center gap-1.5 rounded-full bg-gray-100 dark:bg-dark-surface/50 p-1.5 pr-3 text-sm font-medium text-text-primary hover:bg-gray-200 dark:hover:bg-dark-surface transition-all cursor-pointer"
                >
                  <div className="flex h-7 w-7 items-center justify-center rounded-full bg-brand-primary text-white">
                    <User className="h-4 w-4" />
                  </div>
                  <span className="max-w-[100px] truncate">{user.displayName}</span>
                  <ChevronDown className="h-4 w-4 text-text-secondary" />
                </button>

                {isProfileOpen && (
                  <>
                    <div className="fixed inset-0 z-10" onClick={() => setIsProfileOpen(false)} />
                    <div className="absolute right-0 mt-2 w-48 rounded-lg border border-gray-100 dark:border-dark-border bg-white dark:bg-dark-surface shadow-xl py-1 z-20">
                      <div className="px-4 py-2 border-b border-gray-100 dark:border-dark-border/40">
                        <p className="text-xs text-text-secondary">Logged in as</p>
                        <p className="text-sm font-semibold truncate text-text-primary">{user.email}</p>
                      </div>
                      <button
                        onClick={() => {
                          clearAuth()
                          setIsProfileOpen(false)
                          navigate('/')
                        }}
                        className="w-full flex items-center gap-2 px-4 py-2 text-sm text-red-500 hover:bg-gray-50 dark:hover:bg-dark-border/40 text-left transition-colors cursor-pointer"
                      >
                        <LogOut className="h-4 w-4" />
                        Log out
                      </button>
                    </div>
                  </>
                )}
              </div>
            ) : (
              <Button variant="primary" size="sm" onClick={handleMockLogin}>
                Sign In
              </Button>
            )}
          </div>

          {/* Mobile menu trigger */}
          <div className="md:hidden flex items-center gap-2">
            <button
              onClick={toggleDarkMode}
              className="rounded-lg p-2 text-text-secondary hover:text-text-primary transition-colors cursor-pointer"
            >
              {isDarkMode ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
            </button>
            <button
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className="rounded-lg p-2 text-text-secondary hover:text-text-primary transition-colors cursor-pointer"
            >
              {isMobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Drawer Menu */}
      {isMobileMenuOpen && (
        <div className="md:hidden border-t border-gray-200 dark:border-dark-border bg-white dark:bg-dark-bg p-4 flex flex-col gap-3">
          <Link
            to="/dashboard"
            onClick={() => setIsMobileMenuOpen(false)}
            className="flex items-center gap-2 px-3 py-2 rounded-lg text-base font-semibold text-text-secondary hover:bg-gray-100 dark:hover:bg-dark-surface/50 hover:text-text-primary"
          >
            <Layers className="h-5 w-5" />
            Dashboard
          </Link>
          <Link
            to="/settings"
            onClick={() => setIsMobileMenuOpen(false)}
            className="flex items-center gap-2 px-3 py-2 rounded-lg text-base font-semibold text-text-secondary hover:bg-gray-100 dark:hover:bg-dark-surface/50 hover:text-text-primary"
          >
            <Layers className="h-5 w-5" />
            Settings
          </Link>
          <hr className="border-gray-200 dark:border-dark-border my-1" />
          <Button
            variant="primary"
            onClick={handleCreateCanvas}
            className="w-full justify-center"
            leftIcon={<Plus className="h-5 w-5" />}
          >
            New Canvas
          </Button>
          {user ? (
            <Button
              variant="outline"
              onClick={() => {
                clearAuth()
                setIsMobileMenuOpen(false)
                navigate('/')
              }}
              className="w-full text-red-500 border-red-200 dark:border-red-950 hover:bg-red-50 dark:hover:bg-red-950/20 justify-center"
              leftIcon={<LogOut className="h-5 w-5" />}
            >
              Log out
            </Button>
          ) : (
            <Button variant="outline" className="w-full justify-center" onClick={() => { handleMockLogin(); setIsMobileMenuOpen(false); }}>
              Sign In
            </Button>
          )}
        </div>
      )}
    </nav>
  )
}
