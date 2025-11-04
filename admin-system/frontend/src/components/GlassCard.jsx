const GlassCard = ({ 
  children, 
  className = '', 
  variant = 'default',
  hover = true,
  glow = false 
}) => {
  const variants = {
    default: 'bg-white/80 border-white/20',
    dark: 'bg-gray-900/80 border-gray-700/30 text-white',
    colored: 'bg-gradient-to-br from-blue-500/10 to-purple-500/10 border-blue-500/20',
    success: 'bg-gradient-to-br from-emerald-500/10 to-green-500/10 border-emerald-500/20',
    warning: 'bg-gradient-to-br from-yellow-500/10 to-orange-500/10 border-yellow-500/20',
    danger: 'bg-gradient-to-br from-red-500/10 to-pink-500/10 border-red-500/20'
  }

  const hoverClass = hover ? 'hover:scale-105 hover:shadow-2xl hover:-translate-y-1' : ''
  const glowClass = glow ? 'shadow-glow' : 'shadow-xl'
  const variantClass = variants[variant] || variants.default

  return (
    <div 
      className={`
        backdrop-blur-md rounded-2xl border shadow-lg
        transition-all duration-300 ease-out
        ${variantClass}
        ${hoverClass}
        ${glowClass}
        ${className}
      `}
    >
      {children}
    </div>
  )
}

export default GlassCard