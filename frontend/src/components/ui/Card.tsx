import React from 'react'
import { motion } from 'framer-motion'
import { clsx } from 'clsx'
import { twMerge } from 'tailwind-merge'

interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  glass?: boolean
  hoverEffect?: boolean
  glowColor?: string
}

export const Card = React.forwardRef<HTMLDivElement, CardProps>(
  ({ className, glass = true, hoverEffect = true, glowColor, children, ...props }, ref) => {
    const cardStyles = twMerge(
      clsx(
        'rounded-xl border p-5 overflow-hidden transition-all duration-300',
        glass ? 'glass' : 'bg-white dark:bg-dark-surface border-gray-200 dark:border-dark-border',
        hoverEffect && 'hover:shadow-lg hover:shadow-brand-primary/5 hover:border-brand-primary/30',
        className
      )
    )

    if (hoverEffect) {
      return (
        <motion.div
          ref={ref}
          whileHover={{ y: -4, transition: { duration: 0.2 } }}
          className={cardStyles}
          {...(props as any)}
        >
          {children}
        </motion.div>
      )
    }

    return (
      <div ref={ref} className={cardStyles} {...props}>
        {children}
      </div>
    )
  }
)

Card.displayName = 'Card'
