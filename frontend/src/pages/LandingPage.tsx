import { Link, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { 
  Sparkles, 
  Share2, 
  Download, 
  Camera, 
  ArrowRight, 
  Zap, 
  Layers, 
  Hand,
  Monitor
} from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { v4 as uuidv4 } from 'uuid'
import { useCanvasStore } from '@/store/useCanvasStore'
import { useAuthStore } from '@/store/useAuthStore'

export function LandingPage() {
  const navigate = useNavigate()
  const { setCanvas } = useCanvasStore()
  const { user } = useAuthStore()

  const handleStartFree = () => {
    const canvasId = uuidv4()
    setCanvas({
      id: canvasId,
      title: 'Quick Sketch',
      thumbnailUrl: null,
      background: 'white',
      updatedAt: new Date().toISOString(),
      isPublic: false,
      ownerId: user?.id || 'guest',
      width: 1920,
      height: 1080,
      strokes: [],
      collaborators: [],
      createdAt: new Date().toISOString(),
      roomId: null
    })
    navigate(`/canvas/${canvasId}`)
  }

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.15,
      },
    },
  }

  const itemVariants = {
    hidden: { y: 20, opacity: 0 },
    visible: { y: 0, opacity: 1, transition: { type: 'spring', stiffness: 100 } },
  }

  return (
    <div className="relative min-h-[calc(100vh-4rem)] flex flex-col items-center justify-center py-12 px-4 overflow-hidden font-sans">
      {/* Dynamic Background Grids and Glows */}
      <div className="absolute inset-0 grid-bg-dots opacity-75 dark:opacity-30 pointer-events-none" />
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[500px] h-[500px] bg-brand-primary/10 rounded-full blur-3xl pulse-glow pointer-events-none" />
      <div className="absolute bottom-10 left-10 w-96 h-96 bg-brand-secondary/5 rounded-full blur-3xl pulse-glow pointer-events-none" />

      {/* Hero Content */}
      <motion.div 
        variants={containerVariants}
        initial="hidden"
        animate="visible"
        className="max-w-5xl w-full text-center relative z-10 space-y-8"
      >
        <motion.div variants={itemVariants} className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full border border-brand-primary/30 bg-brand-primary/5 text-brand-primary text-xs font-semibold leading-none">
          <Sparkles className="h-3.5 w-3.5" />
          <span>Next-Generation AI Whiteboard is here</span>
        </motion.div>

        <motion.h1 
          variants={itemVariants} 
          className="text-4xl sm:text-6xl font-extrabold tracking-tight text-text-primary"
        >
          Draw in thin air using <br className="hidden sm:inline" />
          <span className="bg-gradient-to-r from-brand-primary via-purple-500 to-brand-secondary bg-clip-text text-transparent">
            Hand Gestures
          </span>
        </motion.h1>

        <motion.p 
          variants={itemVariants} 
          className="max-w-2xl mx-auto text-base sm:text-xl text-text-secondary leading-relaxed"
        >
          No mouse, no touchscreen, no stylus required. AirCanvas captures hand tracking markers via your standard webcam and translates movements into smooth canvas paths.
        </motion.p>

        {/* Action Buttons */}
        <motion.div variants={itemVariants} className="flex flex-col sm:flex-row gap-4 justify-center items-center">
          <Button 
            variant="primary" 
            size="lg" 
            onClick={handleStartFree}
            rightIcon={<ArrowRight className="h-5 w-5" />}
          >
            Start Drawing Free
          </Button>
          <Button 
            variant="outline" 
            size="lg" 
            onClick={() => navigate('/dashboard')}
            leftIcon={<Monitor className="h-5 w-5" />}
          >
            Go to Dashboard
          </Button>
        </motion.div>

        {/* Features Showcase Grid */}
        <motion.div 
          variants={itemVariants}
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 pt-12 text-left"
        >
          <Card className="flex flex-col gap-3 relative group">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-brand-primary/10 text-brand-primary">
              <Camera className="h-5 w-5" />
            </div>
            <h3 className="text-lg font-bold text-text-primary">Camera Control</h3>
            <p className="text-sm text-text-secondary leading-relaxed">
              Standard webcam support. Uses advanced hand tracking vectors to draw fluid lines in real-time.
            </p>
          </Card>

          <Card className="flex flex-col gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-purple-500/10 text-purple-500">
              <Sparkles className="h-5 w-5" />
            </div>
            <h3 className="text-lg font-bold text-text-primary">AI Smoothing</h3>
            <p className="text-sm text-text-secondary leading-relaxed">
              Automatic shape recognition and line smoothing filters rough freehand sketch shapes into geometric models.
            </p>
          </Card>

          <Card className="flex flex-col gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-brand-secondary/10 text-brand-secondary">
              <Share2 className="h-5 w-5" />
            </div>
            <h3 className="text-lg font-bold text-text-primary">Live Share</h3>
            <p className="text-sm text-text-secondary leading-relaxed">
              Invite team members using a fast workspace session code to collaborate on the canvas simultaneously.
            </p>
          </Card>

          <Card className="flex flex-col gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-teal-500/10 text-teal-500">
              <Download className="h-5 w-5" />
            </div>
            <h3 className="text-lg font-bold text-text-primary">Vector Export</h3>
            <p className="text-sm text-text-secondary leading-relaxed">
              Save and export your drawing projects. Supports high resolution PNG, JPEG, SVG, and multi-page PDF vectors.
            </p>
          </Card>
        </motion.div>

        {/* Demo preview dashboard card */}
        <motion.div variants={itemVariants} className="pt-12">
          <Card className="relative overflow-hidden border-gray-200 dark:border-dark-border shadow-2xl p-0 bg-gray-950 rounded-2xl border-4 max-w-4xl mx-auto aspect-video">
            {/* Visual simulation of camera and canvas overlay */}
            <div className="absolute inset-0 flex">
              {/* Webcam view mockup (Left) */}
              <div className="w-1/3 border-r border-gray-800 bg-gray-900 relative flex items-center justify-center overflow-hidden">
                <div className="absolute top-3 left-3 bg-red-500 text-[10px] px-2 py-0.5 rounded-full uppercase tracking-wider font-bold animate-pulse text-white">
                  Camera Feed
                </div>
                <div className="flex flex-col items-center text-gray-500">
                  <Hand className="h-10 w-10 mb-2 animate-bounce" />
                  <span className="text-xs">Gesture active</span>
                </div>
                {/* Simulated hand skeleton dots */}
                <div className="absolute top-1/2 left-1/2 w-4 h-4 bg-brand-primary rounded-full animate-ping -translate-x-1/2 -translate-y-1/2" />
                <div className="absolute top-1/2 left-1/2 w-2.5 h-2.5 bg-brand-primary rounded-full -translate-x-1/2 -translate-y-1/2" />
              </div>
              
              {/* Canvas view mockup (Right) */}
              <div className="flex-1 bg-white relative flex flex-col justify-between p-4">
                <div className="flex justify-between items-center pb-2 border-b">
                  <span className="text-xs font-bold text-gray-800">Mock Canvas Workspace</span>
                  <div className="flex gap-1.5">
                    <span className="h-2 w-2 bg-brand-primary rounded-full" />
                    <span className="h-2 w-2 bg-brand-secondary rounded-full" />
                  </div>
                </div>
                
                {/* Drawn mockup lines */}
                <div className="flex-1 flex items-center justify-center relative">
                  <svg className="w-64 h-32 text-brand-primary" viewBox="0 0 100 50">
                    <path d="M 10 30 Q 30 10 50 30 T 90 30" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
                    <circle cx="50" cy="30" r="1.5" fill="currentColor" />
                  </svg>
                  <div className="absolute flex flex-col items-center gap-1 top-6 right-6 border rounded-lg p-2 bg-white/90 shadow text-[9px] text-gray-800 font-bold">
                    <Zap className="h-3 w-3 text-yellow-500 animate-spin" />
                    <span>Shape recognized</span>
                  </div>
                </div>

                <div className="flex items-center justify-between text-[10px] text-gray-400">
                  <span>Collaborators: 3 Active</span>
                  <span>Brush Size: 4px</span>
                </div>
              </div>
            </div>
          </Card>
        </motion.div>
      </motion.div>
    </div>
  )
}
