import React, { useState } from 'react'

export const Avatar = ({ children, className = '', ...props }) => (
  <div {...props} className={`relative flex h-10 w-10 shrink-0 overflow-hidden rounded-full bg-gray-200 ${className}`}>
    {children}
  </div>
)

export const AvatarImage = ({ className = '', src, ...props }) => {
  const safeSrc = typeof src === 'string' && src.trim() ? src.trim() : null
  const [failedSrc, setFailedSrc] = useState(null)

  if (!safeSrc || failedSrc === safeSrc) return null

  return (
    <img
      src={safeSrc}
      onError={() => setFailedSrc(safeSrc)}
      className={`absolute inset-0 z-10 h-full w-full object-cover object-center ${className}`}
      {...props}
    />
  )
}

export const AvatarFallback = ({ children, className = '' }) => (
  <div className={`absolute inset-0 flex items-center justify-center bg-gray-200 ${className}`}>
    {children}
  </div>
)
