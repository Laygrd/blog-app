import { useContext } from "react";
import { LOCAL_STORAGE_THEME_KEY } from "../../../const/localStorage";
import { Theme } from "../../../const/theme";
import { ThemeContext } from "../../context/ThemeContext";

/**
 * Shape of the value returned by {@link useTheme}.
 */
interface UseThemeResult {
    /** The currently active theme. Falls back to {@link Theme.LIGHT} if none is set. */
    theme: Theme;

    /**
     * Cycles to the next theme in the order
     * `LIGHT → DARK → GREEN → LIGHT`, applies it to `document.body`,
     * persists it in `localStorage`, and updates the context.
     */
    toggleTheme: () => void;
};

/**
 * A hook that exposes the current theme and a way to cycle it.
 *
 * Reads the active theme from {@link ThemeContext}, applies it as a class name
 * on `document.body` (so the corresponding CSS variables / styles take effect),
 * and returns the theme together with a `toggleTheme` function. Calling
 * `toggleTheme` advances the theme through the cycle
 * `LIGHT → DARK → GREEN → LIGHT`, writes the new value to `localStorage` under
 * {@link LOCAL_STORAGE_THEME_KEY}, and propagates it back to the context via
 * `setTheme`.
 *
 * If the context has no theme yet (e.g. the provider has not mounted), the hook
 * falls back to {@link Theme.LIGHT} both for rendering and for `toggleTheme`.
 *
 * @returns An object with the current `theme` and the `toggleTheme` function.
 *
 * @example
 * const ThemeSwitcher = () => {
 *     const { theme, toggleTheme } = useTheme();
 *
 *     return (
 *         <Button onClick={toggleTheme}>
 *             Current theme: {theme}
 *         </Button>
 *     );
 * };
 */
export function useTheme(): UseThemeResult {
    const {theme, setTheme} = useContext(ThemeContext);

    const applyTheme = (theme: Theme) => {
        document.body.className = theme;
    };

    applyTheme(theme || Theme.LIGHT);

    const toggleTheme = () => {

        let newTheme = Theme.LIGHT;

        switch (theme) {
        case Theme.LIGHT:
            newTheme = Theme.DARK;
            break;
        case Theme.DARK:
            newTheme = Theme.GREEN;
            break;
        case Theme.GREEN:
            newTheme = Theme.LIGHT;
            break;
        default:
            newTheme = Theme.LIGHT
            break;
        }

        applyTheme(newTheme);
        localStorage.setItem(LOCAL_STORAGE_THEME_KEY, newTheme);
        setTheme?.(newTheme);
    };
    return {
        theme: theme || Theme.LIGHT,
        toggleTheme,
    };
};
