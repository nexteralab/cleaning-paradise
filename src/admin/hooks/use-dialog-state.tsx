import { useState, useEffect, useCallback } from "react";
import { cleanupPointerEventsWithDelay } from "@/admin/lib/cleanup-pointer-events";

export function useDialogState(initialState = false) {
  const [isOpen, setIsOpen] = useState(initialState);

  // Handle open state
  const handleOpen = useCallback(() => {
    setIsOpen(true);
  }, []);

  // Handle close state with cleanup
  const handleClose = useCallback(() => {
    setIsOpen(false);
    // Clean up pointer-events after a short delay to ensure modal is fully closed
    cleanupPointerEventsWithDelay(100);
  }, []);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      cleanupPointerEventsWithDelay(100);
    };
  }, []);

  // Cleanup when modal state changes
  useEffect(() => {
    if (!isOpen) {
      // Clean up pointer-events when modal is closed
      cleanupPointerEventsWithDelay(100);
    }
  }, [isOpen]);

  return {
    isOpen,
    onOpenChange: (open: boolean) => {
      if (open) {
        handleOpen();
      } else {
        handleClose();
      }
    },
    handleOpen,
    handleClose,
  };
}

// Export por defecto para compatibilidad con las importaciones existentes
export default useDialogState;
