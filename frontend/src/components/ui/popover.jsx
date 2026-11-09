import React, { createContext, useCallback, useContext, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'

const PopoverContext = createContext(null)

export const Popover = ({ children }) => {
  const [open, setOpen] = useState(false)
  const wrapperRef = useRef(null)
  const contentRef = useRef(null)
  const registerContentRef = useCallback((node) => {
    contentRef.current = node
  }, [])

  useEffect(() => {
    const closeOnOutsideClick = (event) => {
      if (
        wrapperRef.current &&
        !wrapperRef.current.contains(event.target) &&
        !contentRef.current?.contains(event.target)
      ) {
        setOpen(false)
      }
    }
    const closeOnEscape = (event) => {
      if (event.key === 'Escape') setOpen(false)
    }

    document.addEventListener('mousedown', closeOnOutsideClick)
    document.addEventListener('keydown', closeOnEscape)
    return () => {
      document.removeEventListener('mousedown', closeOnOutsideClick)
      document.removeEventListener('keydown', closeOnEscape)
    }
  }, [])

  return (
    <PopoverContext.Provider value={{ open, setOpen, wrapperRef, contentRef, registerContentRef }}>
      <div ref={wrapperRef} className="relative">{children}</div>
    </PopoverContext.Provider>
  )
}

export const PopoverTrigger = ({ children }) => {
  const context = useContext(PopoverContext)
  return React.cloneElement(children, {
    onClick: () => context.setOpen((current) => !current),
    role: 'button',
    tabIndex: 0,
    onKeyDown: (event) => {
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault()
        context.setOpen((current) => !current)
      }
    },
  })
}

export const PopoverContent = ({ children, className = '', placement = 'bottom' }) => {
  const context = useContext(PopoverContext)
  const contentRef = useRef(null)
  const [position, setPosition] = useState(null)
  const { registerContentRef } = context
  const setContentRef = useCallback((node) => {
    contentRef.current = node
    registerContentRef(node)
  }, [registerContentRef])

  useLayoutEffect(() => {
    if (!context.open) return undefined

    const updatePosition = () => {
      const triggerBounds = context.wrapperRef.current?.getBoundingClientRect()
      const contentBounds = contentRef.current?.getBoundingClientRect()
      if (!triggerBounds || !contentBounds) return

      const viewportPadding = 8
      const gap = 8
      const left = Math.min(
        window.innerWidth - contentBounds.width - viewportPadding,
        Math.max(viewportPadding, triggerBounds.right - contentBounds.width),
      )
      const bottomTop = triggerBounds.bottom + gap
      const topPosition = triggerBounds.top - contentBounds.height - gap
      const top = placement === 'top'
        ? Math.max(viewportPadding, topPosition)
        : Math.min(window.innerHeight - contentBounds.height - viewportPadding, bottomTop)

      setPosition({ top, left })
    }

    updatePosition()
    window.addEventListener('resize', updatePosition)
    window.addEventListener('scroll', updatePosition, true)
    return () => {
      window.removeEventListener('resize', updatePosition)
      window.removeEventListener('scroll', updatePosition, true)
    }
  }, [context, placement])

  if (!context.open) return null

  return createPortal(
    <div
      ref={setContentRef}
      role="menu"
      onClick={() => context.setOpen(false)}
      className={`fixed z-[100] rounded-xl border border-gray-200 bg-white p-1.5 shadow-[0_16px_48px_rgba(15,23,42,0.22)] ring-1 ring-black/5 ${className}`}
      style={{
        top: position?.top ?? 0,
        left: position?.left ?? 0,
        visibility: position ? 'visible' : 'hidden',
      }}
    >
      {children}
    </div>,
    document.body
  )
}
