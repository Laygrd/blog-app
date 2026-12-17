import { MutableRefObject, useEffect } from "react";

/**
 * Options for the {@link useInfiniteScroll} hook.
 */
export interface UseInfiniteScrollOptions {
    /**
     * Called when the trigger element enters the visible area of the wrapper.
     * If omitted, no observer is created and nothing happens.
     */
    callback?: () => void;

    /**
     * Ref to the sentinel (trigger) element. When this element becomes fully
     * visible inside the wrapper, `callback` is invoked.
     */
    triggerRef: MutableRefObject<HTMLElement>;

    /**
     * Ref to the scrollable container that acts as the observation root.
     * The trigger element is observed relative to this element.
     */
    wrapperRef: MutableRefObject<HTMLElement>;
}

/**
 * A hook that triggers a callback when a sentinel element scrolls into view
 * inside a scrollable container — the classic "infinite scroll" pattern.
 *
 * Creates an `IntersectionObserver` with `wrapperRef.current` as the root and
 * `triggerRef.current` as the observed target. When the trigger element becomes
 * fully visible (`threshold: 1.0`), `callback` is invoked. This is typically
 * used to load the next page of a list when the user reaches the bottom.
 *
 * The observer is re-created whenever `callback`, `triggerRef`, or `wrapperRef`
 * change, and is properly disconnected on unmount / before the next effect run
 * to avoid leaks and duplicate callbacks.
 *
 * @param options - See {@link UseInfiniteScrollOptions}.
 *
 * @example
 * const ArticleList = () => {
 *     const wrapperRef = useRef<HTMLDivElement>(null);
 *     const triggerRef = useRef<HTMLDivElement>(null);
 *     const { hasMore, isLoading, loadNextPage } = useArticlesList();
 *
 *     useInfiniteScroll({
 *         callback: loadNextPage,
 *         wrapperRef,
 *         triggerRef,
 *     });
 *
 *     return (
 *         <div ref={wrapperRef} className={styles.list}>
 *             {articles.map((article) => (
 *                 <ArticleListItem key={article.id} article={article} />
 *             ))}
 *             {hasMore && !isLoading && (
 *                 <div ref={triggerRef} className={styles.trigger} />
 *             )}
 *         </div>
 *     );
 * };
 */
export function useInfiniteScroll({ callback, triggerRef, wrapperRef}: UseInfiniteScrollOptions) {

    useEffect(() => {
        let observer: IntersectionObserver | null = null;
        const wrapperElement = wrapperRef.current;
        const triggerElement = triggerRef.current;

        if (callback) {

            const options = {
                root: wrapperElement,
                rootMargin: "0px",
                threshold: 1.0,
            };

            observer = new IntersectionObserver(([entry]) => {
                if (entry.isIntersecting) {
                    callback();
                }
            }, options);

            observer.observe(triggerElement);
        }

        return (() => {
            if (observer && triggerElement) {
                // eslint-disable-next-line react-hooks/exhaustive-deps
                observer.unobserve(triggerElement);
            }
        });

    }, [triggerRef, wrapperRef, callback])
};
