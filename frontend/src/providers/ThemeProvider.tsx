import { useEffect } from 'react'
import { useToolStore } from '@/store/useToolStore'

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const isDarkMode = useToolStore((state) => state.isDarkMode)

  useEffect(() => {
    const root = window.document.documentElement
    
    // Set initial theme based on store or localStorage
    if (isDarkMode) {
      root.classList.add('dark')
      root.style.colorScheme = 'dark'
    } else {
      root.classList.remove('dark')
      root.style.colorScheme = 'light'
    }
  }, [isDarkMode])

  return <>{children}</>
}
