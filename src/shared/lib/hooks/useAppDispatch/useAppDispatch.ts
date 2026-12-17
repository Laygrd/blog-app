import { AppDispatch } from "@/app/providers/StoreProvider";
import { useDispatch } from "react-redux";

/**
 * A typed wrapper around react-redux's `useDispatch` hook.
 *
 * Returns the `dispatch` function typed with the application's `AppDispatch`
 * type, so that thunks, async actions, and plain actions are all correctly
 * inferred without manual casting. Use this hook instead of the raw
 * `useDispatch` from `react-redux` to keep dispatch calls type-safe.
 *
 * @returns The `dispatch` function typed as `AppDispatch`.
 *
 * @example
 * // Usage is identical to the native `useDispatch`:
 *
 * const AddCommentForm = (props: AddCommentFormProps) => {
 *     const { onSendComment } = props;
 *     const dispatch = useAppDispatch();
 *     const text = useSelector(getAddCommentFormText);
 *
 *     const onChangeText = useCallback((text: string) => {
 *         dispatch(addCommentFormActions.setText(text));
 *     }, [dispatch]);
 *
 *     const onSendWrapper = useCallback(() => {
 *         onSendComment(text || '');
 *         onChangeText('');
 *     }, [onSendComment, text, onChangeText]);
 *
 *     return (
 *         <div>
 *             <Input
 *                 onChange={onChangeText}
 *                 value={text}
 *             />
 *             <Button
 *                 theme={ButtonTheme.OUTLINE}
 *                 onClick={onSendWrapper}
 *             >
 *                 Submit
 *             </Button>
 *         </div>
 *     );
 * };
 */
export const useAppDispatch = () => useDispatch<AppDispatch>();