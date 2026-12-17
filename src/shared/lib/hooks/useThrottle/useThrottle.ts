import { useCallback,useRef } from "react"

/**
 * A hook that creates a throttled version of the given function.
 *
 * Returns a stable (memoized) wrapper function that invokes `callback` at most
 * once per `delay` milliseconds. Unlike debouncing, which postpones the call
 * until activity stops, throttling fires the call **immediately** on the first
 * invocation and then ignores subsequent calls until the cooldown period ends.
 *
 * The first call goes through right away; any calls made while the throttle
 * window is open are dropped (not queued). Once `delay` has elapsed, the next
 * call is allowed again.
 *
 * @param callback - The function whose invocation should be throttled.
 * @param delay - The minimum interval in milliseconds between two consecutive
 *                invocations of `callback`.
 *
 * @returns A throttled version of `callback` with the same argument signature.
 *          The returned function is stable across renders as long as `callback`
 *          and `delay` remain unchanged.
 *
 * @example
 * const handleScroll = useThrottle(() => {
 *     updateScrollPosition();
 * }, 200);
 *
 * // Fires immediately, then at most once every 200 ms
 * window.addEventListener("scroll", handleScroll);
 */
export function useThrottle(callback: (...args: any[]) => void, delay: number) {
    const throttleRef = useRef(false);

    return useCallback((...args: any[]) => {
        if (!throttleRef.current) {
            callback(...args);
            throttleRef.current = true;
        
            setTimeout(() => {
                throttleRef.current = false;
            }, delay);
        }
    }, [callback, delay]);
}