import { useEffect, useState } from 'react'

const AnimatedOrbs = ({ count = 5, size = 'medium', opacity = 0.1, speed = 'slow' }) => {
  const [orbs, setOrbs] = useState([])

  const sizeClasses = {
    small: 'w-32 h-32',
    medium: 'w-48 h-48',
    large: 'w-64 h-64',
    xlarge: 'w-80 h-80'
  }

  const speedClasses = {
    slow: 'animate-float',
    medium: 'animate-bounce-soft',
    fast: 'animate-pulse-soft'
  }

  const colors = [
    'from-blue-400 to-indigo-600',
    'from-purple-400 to-pink-600',
    'from-emerald-400 to-teal-600',
    'from-orange-400 to-red-600',
    'from-cyan-400 to-blue-600',
    'from-violet-400 to-purple-600',
    'from-rose-400 to-pink-600',
    'from-amber-400 to-orange-600'
  ]

  useEffect(() => {
    const generateOrbs = () => {
      const newOrbs = []
      for (let i = 0; i < count; i++) {
        newOrbs.push({
          id: i,
          x: Math.random() * 100,
          y: Math.random() * 100,
          color: colors[Math.floor(Math.random() * colors.length)],
          delay: Math.random() * 5,
          duration: 10 + Math.random() * 10
        })
      }
      setOrbs(newOrbs)
    }

    generateOrbs()
  }, [count])

  return (
    <div className="fixed inset-0 pointer-events-none overflow-hidden">
      {orbs.map((orb) => (
        <div
          key={orb.id}
          className={`
            absolute rounded-full blur-3xl
            bg-gradient-to-br ${orb.color}
            ${sizeClasses[size]}
            ${speedClasses[speed]}
          `}
          style={{
            left: `${orb.x}%`,
            top: `${orb.y}%`,
            opacity: opacity,
            animationDelay: `${orb.delay}s`,
            animationDuration: `${orb.duration}s`,
            transform: 'translate(-50%, -50%)'
          }}
        />
      ))}
    </div>
  )
}

export default AnimatedOrbs