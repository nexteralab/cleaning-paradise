import * as React from 'react'

/** Ejecuta el callback sólo cuando pasan `delay` ms sin nuevas llamadas. */
export function useDebouncedCallback<T extends (...args: never[]) => unknown>(
    callback: T,
    delay: number
) {
    const callbackRef = React.useRef(callback)
    callbackRef.current = callback

    const timerRef = React.useRef(0)
    React.useEffect(() => () => window.clearTimeout(timerRef.current), [])

    return React.useCallback(
        (...args: Parameters<T>) => {
            window.clearTimeout(timerRef.current)
            timerRef.current = window.setTimeout(() => callbackRef.current(...args), delay)
        },
        [delay]
    )
}
