import * as React from 'react'
import { cn } from '@/admin/lib/utils'

const MIN_THUMB = 48   // px: por debajo de esto no hay dónde agarrarlo con el mouse

/**
 * Barra de scroll horizontal pegada al fondo de la pantalla, sincronizada con
 * el contenedor de la tabla.
 *
 * Dos razones para dibujarla en vez de usar la nativa:
 * - la del contenedor vive en su borde inferior: con una tabla larga hay que
 *   bajar hasta el final para verla (y acotar el alto de la tabla obligaría a
 *   dos scrolls verticales, que en móvil es peor el remedio);
 * - en macOS las barras son overlay y se esconden solas — con trackpad da igual,
 *   pero con mouse no hay cómo mover la tabla en horizontal si no hay un thumb
 *   visible que arrastrar, y `-webkit-appearance: none` ya no alcanza para
 *   forzarlas.
 *
 * Va con `position: fixed`, no `sticky`: varias páginas envuelven su contenido
 * en un div con `overflow-auto` sin alto fijo (`-mx-4 flex-1 overflow-auto px-4`),
 * y cualquier overflow distinto de visible convierte al ancestro en el
 * "scrollport" del sticky, que entonces nunca se pega. Fixed ignora eso: se
 * alinea al ancho de la tabla y solo se muestra mientras el borde inferior de
 * la tabla queda por debajo de la ventana (si la tabla cabe entera, sobra).
 *
 * ponytail: ~80 líneas de posicionar un div. La alternativa era meter una
 * librería de scrollbars para esto solo.
 */
export function StickyXScrollbar({
    targetRef,
    className,
}: {
    targetRef: React.RefObject<HTMLDivElement | null>
    className?: string
}) {
    const trackRef = React.useRef<HTMLDivElement>(null)
    const [track, setTrack] = React.useState(0)      // ancho del riel
    const [thumb, setThumb] = React.useState(0)      // ancho del thumb
    const [offset, setOffset] = React.useState(0)    // posición del thumb en el riel
    const [visible, setVisible] = React.useState(false)
    const [rect, setRect] = React.useState({ left: 0, width: 0 })   // dónde va la barra (fixed)

    // Recalcula tamaños y posición: al scrollear, al cambiar los datos y al
    // cambiar el tamaño de la ventana.
    const medir = React.useCallback(() => {
        const target = targetRef.current
        const riel = trackRef.current
        if (!target) return

        const { scrollWidth, clientWidth, scrollLeft } = target
        const box = target.getBoundingClientRect()
        const desborda = scrollWidth > clientWidth + 1
        // la barra existe mientras el fondo de la tabla esté fuera de la ventana; cuando
        // se llega al final, la tabla ya muestra su propio borde y la barra se retira
        const fondoOculto = box.bottom > window.innerHeight && box.top < window.innerHeight
        setVisible(desborda && fondoOculto)
        setRect({ left: box.left, width: box.width })
        if (!desborda || !riel) return

        const anchoRiel = riel.clientWidth
        const anchoThumb = Math.max(MIN_THUMB, (clientWidth / scrollWidth) * anchoRiel)
        const recorrido = scrollWidth - clientWidth
        setTrack(anchoRiel)
        setThumb(anchoThumb)
        setOffset(recorrido > 0 ? (scrollLeft / recorrido) * (anchoRiel - anchoThumb) : 0)
    }, [targetRef])

    React.useEffect(() => {
        const target = targetRef.current
        if (!target) return
        medir()

        const observer = new ResizeObserver(medir)
        observer.observe(target)
        // la <table> es la que cambia de ancho (columnas, datos), no el wrapper
        const tabla = target.querySelector('table') ?? target.firstElementChild
        if (tabla) observer.observe(tabla)
        if (trackRef.current) observer.observe(trackRef.current)
        target.addEventListener('scroll', medir, { passive: true })
        // capture: atrapa el scroll de la ventana y el de cualquier wrapper con overflow
        window.addEventListener('scroll', medir, { passive: true, capture: true })
        window.addEventListener('resize', medir)
        return () => {
            observer.disconnect()
            target.removeEventListener('scroll', medir)
            window.removeEventListener('scroll', medir, { capture: true })
            window.removeEventListener('resize', medir)
        }
    }, [targetRef, medir, visible])

    /** Mueve la tabla según dónde quede el thumb (en px del riel). */
    const scrollAt = (posThumb: number) => {
        const target = targetRef.current
        if (!target || track <= thumb) return
        const proporcion = Math.min(Math.max(posThumb, 0), track - thumb) / (track - thumb)
        target.scrollLeft = proporcion * (target.scrollWidth - target.clientWidth)
    }

    const onThumbDown = (e: React.PointerEvent<HTMLDivElement>) => {
        e.preventDefault()
        e.stopPropagation()      // el riel no debe interpretarlo como un salto
        const inicioX = e.clientX
        const inicioOffset = offset
        const mover = (ev: PointerEvent) => scrollAt(inicioOffset + (ev.clientX - inicioX))
        const soltar = () => {
            window.removeEventListener('pointermove', mover)
            window.removeEventListener('pointerup', soltar)
            window.removeEventListener('pointercancel', soltar)
        }
        window.addEventListener('pointermove', mover)
        window.addEventListener('pointerup', soltar)
        window.addEventListener('pointercancel', soltar)
    }

    /** Click en el riel: salta hasta ahí, con el thumb centrado en el puntero. */
    const onTrackDown = (e: React.PointerEvent<HTMLDivElement>) => {
        const riel = trackRef.current
        if (!riel) return
        scrollAt(e.clientX - riel.getBoundingClientRect().left - thumb / 2)
    }

    if (!visible) return null

    return (
        <div
            style={{ left: rect.left, width: rect.width }}
            className={cn(
                // va montada sobre las últimas filas: fondo y borde propios para
                // que se lea como una barra y no como una raya en la tabla
                'border-border/60 bg-background/90 fixed bottom-0 z-20 border-t px-2 py-1 backdrop-blur',
                className,
            )}
        >
            <div
                ref={trackRef}
                onPointerDown={onTrackDown}
                className='bg-muted-foreground/10 relative h-1.5 cursor-pointer rounded-full'
            >
                <div
                    onPointerDown={onThumbDown}
                    role='scrollbar'
                    aria-orientation='horizontal'
                    aria-valuenow={Math.round(track > thumb ? (offset / (track - thumb)) * 100 : 0)}
                    className={cn(
                        'bg-muted-foreground/40 hover:bg-muted-foreground/70 active:bg-muted-foreground/70',
                        'absolute inset-y-0 cursor-grab rounded-full transition-colors active:cursor-grabbing',
                    )}
                    style={{ width: thumb, transform: `translateX(${offset}px)` }}
                />
            </div>
        </div>
    )
}
