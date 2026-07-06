import React from 'react'
import { clsx } from 'clsx'
import { twMerge } from 'tailwind-merge'

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string
  error?: string
  helperText?: string
}

export const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ className, type = 'text', label, error, helperText, id, ...props }, ref) => {
    const inputId = id || `input-${Math.random().toString(36).substr(2, 9)}`
    
    return (
      <div className="w-full flex flex-col gap-1.5 text-left">
        {label && (
          <label htmlFor={inputId} className="text-sm font-medium text-text-primary">
            {label}
          </label>
        )}
        <input
          ref={ref}
          type={type}
          id={inputId}
          className={twMerge(
            clsx(
              'px-3.5 py-2 rounded-lg border text-base outline-none transition-all duration-200 bg-white dark:bg-dark-surface/40',
              error
                ? 'border-red-500 focus:ring-2 focus:ring-red-500/20 focus:border-red-500'
                : 'border-gray-300 dark:border-dark-border focus:ring-2 focus:ring-brand-primary/20 focus:border-brand-primary',
              'placeholder-gray-400 dark:placeholder-gray-500 text-text-primary'
            ),
            className
          )}
          {...props}
        />
        {error && (
          <span className="text-xs text-red-500 font-medium">{error}</span>
        )}
        {!error && helperText && (
          <span className="text-xs text-text-secondary">{helperText}</span>
        )}
      </div>
    )
  }
)

Input.displayName = 'Input'
