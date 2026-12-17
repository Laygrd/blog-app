import { MutableRefObject, useCallback, useEffect, useRef, useState } from "react";

/**
 * Options for the {@link useModal} hook.
 */
interface UseModalProps {
    /** Whether the modal is currently open. Controls mounting and visibility. */
    isOpen?: boolean;

    /**
     * Called when the modal should close — either because the user pressed
     * Escape or because {@link close} was invoked. Invoked **after** the
     * closing animation delay elapses.
     */
    onClose?: () => void;

    /**
     * Duration in milliseconds of the closing animation. The modal stays
     * mounted for this long after `close()` is called, so the exit animation
     * can play before `onClose` fires and the modal unmounts.
     */
    animationDelay?: number;
}

/**
 * A hook that manages the lifecycle of a modal component: lazy mounting,
 * open/close animation state, Escape-key handling, and cleanup.
 *
 * The hook splits the modal state into three booleans to support smooth
 * enter/exit animations without keeping the modal in the DOM when it is not
 * needed:
 *
 * - `isMounted` — becomes `true` the first time `isOpen` turns `true`, and
 *   stays `true` while the close animation is playing. Used to conditionally
 *   render the modal (`{isMounted && <Modal />}`).
 * - `isVisible` — toggled to `true` on the next tick after mount so CSS
 *   transitions can animate from the closed state to the open state
 *   (typically toggles an `.opened` class).
 * - `isClosing` — set to `true` while the exit animation is playing, so the
 *   component can apply a closing class before `onClose` fires.
 *
 * The hook also attaches a `keydown` listener while the modal is open and
 * closes the modal when Escape is pressed. All listeners and timers are
 * cleaned up on unmount or when `isOpen` changes.
 *
 * @param props - See {@link UseModalProps}.
 *
 * @returns An object with the modal state and a `close` handler:
 *          `{ isClosing, isMounted, isVisible, close }`.
 *
 * @example
 * const Modal = (props: ModalProps) => {
 *     const { isOpen, onClose, children } = props;
 *     const { isClosing, isMounted, isVisible, close } = useModal({
 *         isOpen,
 *         onClose,
 *         animationDelay: 300,
 *     });
 *
 *     if (!isMounted) return null;
 *
 *     return (
 *         <Portal>
 *             <div className={clsx(styles.overlay, {
 *                 [styles.opened]: isVisible,
 *                 [styles.closing]: isClosing,
 *             })}>
 *                 <div className={styles.content}>{children}</div>
 *             </div>
 *         </Portal>
 *     );
 * };
 */
export function useModal(props: UseModalProps) {
    const {
        isOpen,
        onClose,
        animationDelay,
    } = props;

    const [isClosing, setIsClosing] = useState(false); // for closing animation
    const [isMounted, setIsMounted] = useState(false); // for lazy mounting
    const [isVisible, setIsVisible] = useState(false); // instead of isOpen controls the cls.opened
    const timerRef = useRef() as MutableRefObject<ReturnType<typeof setTimeout>>;


    const close = useCallback(() => {
        if (onClose) {
            setIsClosing(true);
            timerRef.current = setTimeout(() => {
                onClose();
                setIsClosing(false)
                setIsVisible(false);
            }, animationDelay)
        }
    }, [onClose, animationDelay]);

    // escape keydown logic
    const keyDownHandler = useCallback((e: KeyboardEvent) => {
        if (e.key === 'Escape') {
            close()
        }
    }, [close]);

    // refs and listeners apply + cleanup
    useEffect(() => {
        if (isOpen) {
            window.addEventListener('keydown', keyDownHandler);
        };

        return () => {
            window.removeEventListener('keydown', keyDownHandler);
            clearTimeout(timerRef.current);
        }
    }, [isOpen, keyDownHandler]);

   
    // lazy modal mounting logic
    useEffect(() => {
        if (isOpen) {
            setIsMounted(true)
        } else {
            setIsVisible(false);
        }
    }, [isOpen]);

    useEffect(() => {
        if (isOpen) {
            const id = setTimeout(() => setIsVisible(true), 0);
            return () => clearTimeout(id);
        }
    }, [isOpen]);


    return {
        isClosing,
        isMounted,
        isVisible,
        close,
    }
}