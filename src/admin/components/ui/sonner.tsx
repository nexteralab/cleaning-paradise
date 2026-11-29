import { CircleAlert, CircleCheck, Info, Loader2, TriangleAlert } from 'lucide-react'
import { Toaster as Sonner, type ToasterProps } from 'sonner'

// CMS toasts in the Pharmarket snackbar style: a compact dark pill, bottom center, one line + optional action.
// Colores Cleaning Paradise: pastilla ink-900, errores en rojo, acción en rosa. Sonner pauses the timer on hover.
export function Toaster({ ...props }: ToasterProps) {
  return (
    <Sonner
      position="bottom-center"
      visibleToasts={1} // one at a time, like the snackbar; a new one replaces the current
      style={{ '--width': 'min(440px, calc(100vw - 2rem))' } as React.CSSProperties}
      offset={24}
      icons={{
        success: <CircleCheck className="size-4 text-[#FF85CD]" />,
        error: <CircleAlert className="size-4 text-white" />,
        warning: <TriangleAlert className="size-4 text-[#FF85CD]" />,
        info: <Info className="size-4 text-white/80" />,
        loading: <Loader2 className="size-4 animate-spin text-white/80" />,
      }}
      toastOptions={{
        unstyled: true,
        classNames: {
          toast:
            // Fit to the text and centered (sonner positions each toast absolutely inside a --width wide list).
            '!right-0 !left-0 mx-auto !w-fit max-w-full pointer-events-auto flex items-center gap-2.5 rounded-lg bg-[#131320] px-4 py-2.5 font-sans text-sm font-semibold text-white shadow-[0_10px_30px_rgba(19,19,32,0.28)]',
          error: '!bg-red-700',
          title: 'min-w-0 leading-snug',
          description: 'text-xs font-normal text-white/80',
          icon: 'shrink-0',
          actionButton:
            '-my-1 ml-1 shrink-0 cursor-pointer rounded-md px-2 py-1 font-bold text-[#FF85CD] transition-colors hover:bg-white/10 focus-visible:ring-2 focus-visible:ring-[#FF85CD]/60 focus-visible:outline-none',
          cancelButton: '-my-1 shrink-0 cursor-pointer rounded-md px-2 py-1 font-semibold text-white/70 hover:bg-white/10',
          closeButton: 'text-white/70',
        },
      }}
      {...props}
    />
  )
}
