import { Outlet } from 'react-router-dom'
import { Navbar } from './Navbar'
import { Sidebar } from './Sidebar'

export function Layout() {
  return (
    <div className="flex flex-col h-screen overflow-hidden bg-gray-50 dark:bg-dark-bg text-text-primary transition-colors duration-300">
      {/* Top Navbar */}
      <Navbar />

      {/* Main Container */}
      <div className="flex flex-1 overflow-hidden">
        {/* Collapsible Sidebar */}
        <Sidebar />

        {/* Dynamic Route Content */}
        <main className="flex-1 overflow-y-auto relative p-4 md:p-6">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
