import { useEffect, useState } from 'react'
import AnimatedOrbs from './AnimatedOrbs'

const BackgroundManager = ({ 
  variant = 'cosmic', 
  intensity = 'medium',
  animated = true,
  children 
}) => {
  const [mousePosition, setMousePosition] = useState({ x: 50, y: 50 })

  useEffect(() => {
    if (!animated) return

    const handleMouseMove = (e) => {
      setMousePosition({
        x: (e.clientX / window.innerWidth) * 100,
        y: (e.clientY / window.innerHeight) * 100,
      })
    }

    window.addEventListener('mousemove', handleMouseMove)
    return () => window.removeEventListener('mousemove', handleMouseMove)
  }, [animated])

  const intensitySettings = {
    low: { opacity: 0.05, orbCount: 3, patternOpacity: 0.1 },
    medium: { opacity: 0.1, orbCount: 5, patternOpacity: 0.2 },
    high: { opacity: 0.15, orbCount: 8, patternOpacity: 0.3 }
  }

  const settings = intensitySettings[intensity] || intensitySettings.medium

  const backgroundVariants = {
    cosmic: (
      <>
        <div className="fixed inset-0 bg-cosmic opacity-80" />
        <div className="fixed inset-0 bg-pattern-hexagon" style={{ opacity: settings.patternOpacity }} />
        <AnimatedOrbs count={settings.orbCount} opacity={settings.opacity} />
      </>
    ),
    
    aurora: (
      <>
        <div className="fixed inset-0 bg-aurora opacity-60" />
        <div className="fixed inset-0 bg-pattern-dots" style={{ opacity: settings.patternOpacity }} />
        <AnimatedOrbs count={settings.orbCount} size="large" opacity={settings.opacity} speed="slow" />
      </>
    ),
    
    mesh: (
      <>
        <div className="fixed inset-0 bg-mesh-gradient opacity-70" />
        <div className="fixed inset-0 bg-pattern-grid" style={{ opacity: settings.patternOpacity }} />
        <AnimatedOrbs count={settings.orbCount} size="medium" opacity={settings.opacity} speed="medium" />
      </>
    ),
    
    waves: (
      <>
        <div className="fixed inset-0 bg-waves opacity-50" />
        <div className="fixed inset-0 bg-pattern-diagonal" style={{ opacity: settings.patternOpacity }} />
        <AnimatedOrbs count={settings.orbCount} size="small" opacity={settings.opacity} speed="fast" />
      </>
    ),
    
    minimal: (
      <>
        <div className="fixed inset-0 bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50" />
        <div className="fixed inset-0 bg-pattern-dots opacity-10" />
      </>
    ),
    
    dynamic: (
      <>
        <div className="fixed inset-0 bg-cosmic opacity-60" />
        <div className="fixed inset-0 bg-pattern-hexagon" style={{ opacity: settings.patternOpacity }} />
        
        {/* Interactive mouse-following orbs */}
        {animated && (
          <>
            <div 
              className="fixed w-96 h-96 bg-gradient-to-br from-blue-400/10 to-transparent rounded-full blur-3xl transition-all duration-1000 ease-out"
              style={{
                left: `${mousePosition.x * 0.3}%`,
                top: `${mousePosition.y * 0.3}%`,
                transform: 'translate(-50%, -50%)'
              }}
            />
            <div 
              className="fixed w-80 h-80 bg-gradient-to-br from-purple-400/8 to-transparent rounded-full blur-3xl transition-all duration-1500 ease-out"
              style={{
                right: `${(100 - mousePosition.x) * 0.2}%`,
                bottom: `${(100 - mousePosition.y) * 0.2}%`,
                transform: 'translate(50%, 50%)'
              }}
            />
          </>
        )}
        
        <AnimatedOrbs count={settings.orbCount} opacity={settings.opacity} />
      </>
    )
  }

  return (
    <div className="relative min-h-screen">
      {/* Background layers */}
      <div className="fixed inset-0 -z-50">
        {backgroundVariants[variant] || backgroundVariants.cosmic}
      </div>
      
      {/* Content */}
      <div className="relative z-10">
        {children}
      </div>
    </div>
  )
}

export default BackgroundManager