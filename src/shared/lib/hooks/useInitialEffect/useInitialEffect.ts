import { useEffect } from "react";

/**
 * A hook that runs the given callback **once on mount**, but only in real
 * (non-test) environments.
 *
 * Behaves like `useEffect(callback, [])`, except the callback is skipped when
 * the code is executed inside Storybook or Jest. This is useful for effects
 * that should only fire in the actual application — for example, initial data
 * fetching — while avoiding unnecessary requests or side effects during
 * component tests and Storybook snapshots.
 *
 * The callback is intentionally run with an empty dependency array, so it will
 * not re-run on subsequent renders. It is also not re-run when `callback`
 * changes, which is why the exhaustive-deps ESLint rule is disabled inside.
 *
 * @param callback - The function to invoke once on mount (real environment only).
 *
 * @example
 * const ArticleDetails = ({ id }: ArticleDetailsProps) => {
 *     const dispatch = useAppDispatch();
 *
 *     useInitialEffect(() => {
 *         dispatch(fetchArticleById(id));
 *     });
 *
 *     return <ArticleDetailsContent />;
 * };
 */
export function useInitialEffect(callback: () => void) {
    useEffect(() => {
        if (__PROJECT__ !== 'storybook' && __PROJECT__ !== 'jest') {
            callback();
        }
        // eslint-disable-next-line
    }, []);
}