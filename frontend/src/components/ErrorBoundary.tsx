import React, { Component, ErrorInfo, ReactNode } from 'react'
import { AlertOctagon, RotateCcw, Home, Trash2 } from 'lucide-react'
import { Button } from './ui/Button'
import { Card } from './ui/Card'

interface Props {
  children: ReactNode
}

interface State {
  hasError: boolean
  error: Error | null
}

export class ErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false,
    error: null,
  }

  public static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error }
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('Uncaught error in React Tree:', error, errorInfo)
  }

  private handleReset = () => {
    window.location.reload()
  }

  private handleClearStorage = () => {
    localStorage.clear()
    sessionStorage.clear()
    window.location.href = '/'
  }

  private handleGoHome = () => {
    window.location.href = '/'
  }

  public render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen w-full flex items-center justify-center bg-gray-50 dark:bg-dark-bg p-4 font-sans transition-colors duration-300">
          <Card className="max-w-md w-full text-center border-red-500/20 shadow-2xl relative overflow-hidden">
            {/* Background color glow */}
            <div className="absolute -top-24 -left-24 w-48 h-48 bg-red-500/10 rounded-full blur-3xl" />
            <div className="absolute -bottom-24 -right-24 w-48 h-48 bg-brand-primary/10 rounded-full blur-3xl" />

            <div className="flex flex-col items-center gap-4 relative z-10">
              <div className="bg-red-100 dark:bg-red-950/30 p-4 rounded-full text-red-600 dark:text-red-400">
                <AlertOctagon className="h-12 w-12 stroke-[1.5]" />
              </div>

              <h1 className="text-2xl font-extrabold text-text-primary tracking-tight">
                Something went wrong
              </h1>
              
              <p className="text-sm text-text-secondary">
                An unexpected exception was caught in the user interface. Please try recovering using the controls below.
              </p>

              {this.state.error && (
                <div className="w-full text-left bg-gray-100 dark:bg-dark-surface/50 border dark:border-dark-border p-3 rounded-lg overflow-x-auto font-mono text-xs text-red-500 max-h-32">
                  {this.state.error.stack || this.state.error.message}
                </div>
              )}

              <div className="grid grid-cols-2 gap-3 w-full mt-4">
                <Button 
                  variant="outline" 
                  onClick={this.handleReset}
                  leftIcon={<RotateCcw className="h-4 w-4" />}
                >
                  Reload Page
                </Button>
                <Button 
                  variant="primary" 
                  onClick={this.handleGoHome}
                  leftIcon={<Home className="h-4 w-4" />}
                >
                  Go Home
                </Button>
              </div>

              <Button 
                variant="ghost" 
                onClick={this.handleClearStorage}
                className="w-full text-xs text-red-500 hover:text-red-600 dark:hover:text-red-400 gap-1.5"
                leftIcon={<Trash2 className="h-3.5 w-3.5" />}
              >
                Clear Saved Application State
              </Button>
            </div>
          </Card>
        </div>
      )
    }

    return this.props.children
  }
}
