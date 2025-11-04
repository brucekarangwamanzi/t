const GradientText = ({ 
  children, 
  gradient = 'blue-purple', 
  className = '', 
  animate = false 
}) => {
  const gradients = {
    'blue-purple': 'from-blue-600 via-purple-600 to-indigo-600',
    'pink-orange': 'from-pink-500 via-red-500 to-orange-500',
    'green-blue': 'from-emerald-500 via-teal-500 to-blue-500',
    'purple-pink': 'from-purple-600 via-pink-600 to-rose-500',
    'gold': 'from-yellow-400 via-orange-500 to-red-500',
    'ocean': 'from-blue-400 via-cyan-500 to-teal-500',
    'sunset': 'from-orange-400 via-pink-500 to-purple-600',
    'forest': 'from-green-400 via-emerald-500 to-teal-600',
    'royal': 'from-indigo-500 via-purple-600 to-pink-500',
    'fire': 'from-red-500 via-orange-500 to-yellow-500'
  }

  const animationClass = animate ? 'bg-animated-gradient bg-clip-text' : 'bg-gradient-to-r bg-clip-text'
  const gradientClass = gradients[gradient] || gradients['blue-purple']

  return (
    <span 
      className={`${animationClass} ${gradientClass} text-transparent font-bold ${className}`}
    >
      {children}
    </span>
  )
}

export default GradientText