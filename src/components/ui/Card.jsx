import React from 'react'

const Card = ({ children, className = '', elevated = false, onClick }) => {
  const baseClasses = 'bg-surface rounded-lg transition-all'
  const shadowClass = elevated ? 'shadow-modal' : 'shadow-card'
  const hoverClass = onClick ? 'hover:shadow-lg cursor-pointer' : ''
  
  return (
    <div 
      className={`${baseClasses} ${shadowClass} ${hoverClass} ${className}`}
      onClick={onClick}
    >
      {children}
    </div>
  )
}

export default Card