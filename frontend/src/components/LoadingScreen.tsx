import { motion } from 'framer-motion'
import { APP_NAME } from '@/config/constants'

export function LoadingScreen() {
  return (
    <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-gray-50 dark:bg-dark-bg transition-colors duration-300">
      {/* Decorative gradient glowing circles */}
      <div className="absolute top-1/4 left-1/4 w-72 h-72 bg-brand-primary/10 rounded-full blur-3xl pulse-glow" />
      <div className="absolute bottom-1/4 right-1/4 w-72 h-72 bg-brand-secondary/10 rounded-full blur-3xl pulse-glow" />

      <div className="flex flex-col items-center gap-6 relative z-10">
        {/* Pulsing AirCanvas Logo mockup */}
        <motion.div
          animate={{
            scale: [1, 1.08, 1],
            rotate: [0, 10, -10, 0],
          }}
          transition={{
            duration: 2.5,
            repeat: Infinity,
            ease: 'easeInOut',
          }}
          className="relative flex items-center justify-center w-24 h-24 rounded-2xl bg-white dark:bg-dark-surface shadow-2xl border border-gray-100 dark:border-dark-border"
        >
          {/* Neon inner glow */}
          <div className="absolute inset-0 rounded-2xl bg-gradient-to-tr from-brand-primary/20 to-brand-secondary/20 blur-sm" />
          
          {/* AirCanvas Pencil-Hands Custom Logo */}
          <svg className="w-12 h-12 text-brand-primary relative z-10" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
          </svg>
        </motion.div>

        {/* Text descriptions */}
        <div className="text-center">
          <h2 className="text-xl font-extrabold tracking-wide text-text-primary">
            {APP_NAME}
          </h2>
          <p className="text-sm text-text-secondary mt-1.5 animate-pulse">
            Initializing AI Creative Studio...
          </p>
        </div>

        {/* Custom Progress Bar */}
        <div className="w-48 h-1.5 bg-gray-200 dark:bg-dark-border rounded-full overflow-hidden">
          <motion.div
            initial={{ left: '-100%' }}
            animate={{ left: '100%' }}
            transition={{
              repeat: Infinity,
              duration: 1.6,
              ease: 'easeInOut',
            }}
            className="relative w-1/2 h-full bg-gradient-to-r from-brand-primary to-brand-secondary rounded-full"
          />
        </div>
      </div>
    </div>
  )
}
