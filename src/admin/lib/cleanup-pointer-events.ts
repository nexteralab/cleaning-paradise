import React from 'react'

/**
 * Utility function to clean up pointer-events from body
 * This is used to fix the issue where pointer-events: none remains on body after modal closes
 */
export function cleanupPointerEvents() {
  if (document.body.style.pointerEvents === 'none') {
    document.body.style.pointerEvents = ''
  }
}

/**
 * Utility function to clean up pointer-events with a delay
 * This is useful when the modal closing animation needs time to complete
 */
export function cleanupPointerEventsWithDelay(delay: number = 100) {
  setTimeout(() => {
    cleanupPointerEvents()
  }, delay)
}

/**
 * Utility function to ensure pointer-events is always enabled on body
 * This can be called on app initialization or when needed
 */
export function ensurePointerEventsEnabled() {
  // Only set to auto if it's currently none, otherwise leave it as is
  if (document.body.style.pointerEvents === 'none') {
    document.body.style.pointerEvents = 'auto'
  }
}

/**
 * Hook to clean up pointer-events on component unmount
 */
export function usePointerEventsCleanup() {
  React.useEffect(() => {
    return () => {
      cleanupPointerEvents()
    }
  }, [])
} 