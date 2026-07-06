import React, { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'

interface TooltipProps {
  content: string
  children: React.ReactElement
  position?: 'top' | 'bottom' | 'left' | 'right'
}

export function Tooltip({ content, children, position = 'top' }: TooltipProps) {
  const [isVisible, setIsVisible] = useState(false)

  const positions = {
    top: 'bottom-full left-1/2 -translate-x-1/2 mb-2',
    bottom: 'top-full left-1/2 -translate-x-1/2 mt-2',
    left: 'right-full top-1/2 -translate-y-1/2 mr-2',
    right: 'left-full top-1/2 -translate-y-1/2 ml-2',
  }

  const arrowStyles = {
    top: 'top-full left-1/2 -translate-x-1/2 border-t-black dark:border-t-dark-surface',
    bottom: 'bottom-full left-1/2 -translate-x-1/2 border-b-black dark:border-b-dark-surface',
    left: 'left-full top-1/2 -translate-y-1/2 border-l-black dark:border-l-dark-surface',
    right: 'right-full top-1/2 -translate-y-1/2 border-r-black dark:border-r-dark-surface',
  }

  return (
    <div
      className="relative flex items-center"
      onMouseEnter={() => setIsVisible(true)}
      onMouseLeave={() => setIsVisible(false)}
      onFocus={() => setIsVisible(true)}
      onBlur={() => setIsVisible(false)}
    >
      {children}
      <AnimatePresence>
        {isVisible && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            transition={{ duration: 0.15 }}
            className={`absolute z-55 pointer-events-none whitespace-nowrap bg-black dark:bg-dark-surface text-white text-xs font-medium py-1 px-2.5 rounded shadow-md border border-gray-800 dark:border-dark-border/40 ${positions[position]}`}
          >
            {content}
            <div
              className={`absolute border-[5px] border-transparent ${arrowStyles[position]}`}
            />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
