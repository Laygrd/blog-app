import { MutableRefObject, useCallback,useRef } from "react"

/**
 * A hook that creates a debounced (delayed) version of the given function.
 *
 * Returns a stable (memoized) wrapper function that postpones calling
 * `callback` until `delay` milliseconds have passed since the last invocation.
 * If the function is called again before the delay elapses, the timer is
 * reset and the countdown starts over.
 *
 * @template TArgs - The type of arguments accepted by the debounced function.
 *
 * @param callback {(args: TArgs[]) => void} - The function whose invocation should be debounced.
 * @param delay - The delay in milliseconds before `callback` is invoked.
 *
 * @returns A debounced version of `callback` with the same argument signature.
 *          The returned function is stable across renders as long as `callback`
 *          and `delay` remain unchanged.
 *
 * @example
 * const handleSearch = useDebounce((query: string) => {
 *     fetchResults(query);
 * }, 300);
 *
 * // Will be called only once — 300 ms after the last input
 * handleSearch("react");
 * handleSearch("react hooks");
 * handleSearch("react hooks 123");
 */

export function useDebounce(callback: (...args: any[]) => void, delay: number) {
    
    const timer = useRef() as MutableRefObject<any>

    return useCallback((...args: any[]) => {
        if (timer.current) {
            clearTimeout(timer.current);
        };

        timer.current = setTimeout(() => {
            callback(...args);
        }, delay);

    }, [callback, delay]);
}