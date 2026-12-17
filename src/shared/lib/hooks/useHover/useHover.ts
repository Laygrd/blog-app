import { useCallback, useMemo, useState } from "react"

/**
 * Bindings returned by {@link useHover} to attach to a hoverable element.
 */
interface UseHoverBind {
    onHover: () => void;
    onBlur: () => void;
}

/**
 * Tuple returned by {@link useHover}:
 * `[isHover, { onHover, onBlur }]`.
 */
type UseHoverResult = [boolean, UseHoverBind];

/**
 * A hook that tracks whether the mouse pointer is currently hovering over an
 * element and returns ready-to-use event handlers for that element.
 *
 * Returns a memoized tuple `[isHover, bind]`, where `isHover` is the current
 * hover state and `bind` is an object with `onHover` / `onBlur` handlers to be
 * attached to `onMouseEnter` / `onMouseLeave` of the target element. The tuple
 * and handlers are stable and only change when the hover state actually flips,
 * so they can safely be passed to memoized children or used in effect deps.
 *
 * @returns A memoized tuple `[isHover, { onHover, onBlur }]`.
 *
 * @example
 * const Tooltip = () => {
 *     const [isHover, { onHover, onBlur }] = useHover();
 *
 *     return (
 *         <div onMouseEnter={onHover} onMouseLeave={onBlur}>
 *             Hover me
 *             {isHover && <span className="tooltip">Hi!</span>}
 *         </div>
 *     );
 * };
 */
export const useHover = () => {
    const [isHover, setIsHover] = useState<boolean>(false);

    const onMouseEnter = useCallback(() => {
        setIsHover(true);
    }, [setIsHover]);

    const onMouseLeave = useCallback(() => {
        setIsHover(false);
    }, [setIsHover])

    return useMemo(() => [
        isHover,
        {
            onMouseEnter,
            onMouseLeave
        }
    ], [isHover, onMouseEnter, onMouseLeave]);

};
