# Testing

Unit tests cover application logic, while component tests check how the interface responds to user actions. Both run in Jest. Visual regression tests compare screenshots of [Storybook](storybook.md) components with reference images.

## Unit tests

Selector tests check how selectors read data from Redux. Reducer tests verify how actions change state. For example, the [article feed tests](../../src/pages/ArticlesPage/model/slice/articlesPageSlice.test.ts) cover switching display modes, restoring settings from `localStorage`, and entering the loading state.

For Redux Toolkit async thunks, [TestAsyncThunk](../../src/shared/lib/tests/TestAsyncThunk/TestAsyncThunk.ts) provides mocks for `dispatch`, `getState`, `navigate`, and the Axios client. Its `callThunk` method runs the thunk with these dependencies and returns the resulting Redux action.

The [login tests](../../src/features/AuthByUsername/model/services/loginByUsername.test.ts) cover two API responses.

| API response | Expected result |
| --- | --- |
| User data | The thunk passes the `setAuthData` action to `dispatch` and returns a `fulfilled` action with the user data |
| HTTP 403 without user data | The thunk returns a `rejected` action with the message key `LoginForm.errors.invalidCreds` |

In the successful login scenario, `thunk.api.post` returns mock user data. The test checks that `dispatch` receives the action created by `setAuthData` and verifies the status and payload of the returned action.

```ts
test('success login', async () => {
    const userData = { username: 'user', id: '1' };
    const thunk = new TestAsyncThunk(loginByUsername);
    thunk.api.post.mockReturnValue(Promise.resolve({ data: userData }));

    const result = await thunk.callThunk({ username: 'user', password: 'qwerty' });

    expect(thunk.dispatch).toHaveBeenCalledWith(userActions.setAuthData(userData));
    expect(thunk.dispatch).toHaveBeenCalledTimes(3);
    expect(thunk.api.post).toHaveBeenCalled();
    expect(result.meta.requestStatus).toBe('fulfilled');
    expect(result.payload).toEqual(userData);
});
```

## Component tests

React Testing Library renders components in `jsdom`. In the [Button tests](../../src/shared/ui/Button/Button.test.tsx), `render` creates the button. Assertions check that the button text appears in the document and that the button has the CSS class for the selected style.

For components that depend on routing, Redux, and translations, [componentRender](../../src/shared/lib/tests/componentRender/componentRender.tsx) provides `MemoryRouter`, `StoreProvider`, and `I18nextProvider`. The `route`, `initialState`, and `asyncReducers` options define the initial route, store state, and additional reducers.

In the [profile editing tests](../../src/features/editableProfileCard/ui/EditableProfileCard/EditableProfileCard.test.tsx), the `options` object contains the initial user and profile data and the profile reducer. The test verifies that the form enters edit mode by checking that the Cancel button appears after the user clicks Edit.

```tsx
test('readonly mode should toggle to edit mode', async () => {
    componentRender(<EditableProfileCard id={'1'} />, options);
    await userEvent.click(screen.getByTestId('EditableProfileCardHeader.EditBtn'));

    expect(screen.getByTestId('EditableProfileCardHeader.CancelBtn')).toBeInTheDocument();
});
```

The remaining tests verify that canceling an edit restores the original values, an empty first name triggers a validation error, and saving valid data calls `$api.put`.

## Jest environment

The [Jest configuration](../../config/jest/jest.config.ts) matches files under `src/` with a `.test` or `.spec` suffix and a `.ts`, `.tsx`, `.js`, or `.jsx` extension.

- The `@/` alias maps to `src/`. Jest uses `identity-obj-proxy` for CSS and SCSS imports and a [stub component](../../config/jest/jestEmptyComponent.tsx) for SVG imports.
- The test environment sets `__IS_DEV__ = true`, `__API__ = ''`, and `__PROJECT__ = 'jest'`. With this value of `__PROJECT__`, the [useInitialEffect](../../src/shared/lib/hooks/useInitialEffect/useInitialEffect.ts) hook skips the initial effect when a component mounts.
- The [`laygrd-plugin/public-api-imports` ESLint rule](../../.eslintrc.js) allows imports from a slice's testing API (`/testing`) in `*.test.*`, `*.stories.*`, and `StoreDecorator.tsx`. This list excludes `*.spec.*` files.

The `test:unit` script runs both unit and component tests. Jest prints the results to the terminal and saves an HTML report to `reports/unit/report.html`.

## Visual regression tests

The `test:ui` script runs Loki. To capture screenshots, Loki opens stories from the [local Storybook server](http://localhost:6006) in Chrome running inside a Docker container. The `loki.configurations` section of [package.json](../../package.json) defines two display configurations, a 1366 × 768 viewport and an emulated iPhone 7.

```json
{
    "chrome.laptop": {
        "target": "chrome.docker",
        "width": 1366,
        "height": 768,
        "deviceScaleFactor": 1,
        "mobile": false
    },
    "chrome.iphone7": {
        "target": "chrome.docker",
        "preset": "iPhone 7"
    }
}
```

Both configurations use Chrome `118.0.5993.117`, pinned in `loki.chromeDockerImage`. Loki disables CSS animations and transitions during capture.

Loki compares screenshots in `.loki/current/` with the [reference images](../../.loki/reference/). A `chromeTolerance` of `0.4` sets the Pixelmatch color difference threshold to `0.004` per pixel. With `includeAA: false`, Pixelmatch excludes pixels it identifies as anti-aliasing. A single remaining pixel above the threshold fails the test.

Each `test:ui` run clears `.loki/current/` and `.loki/difference/`. Both the [report generator](../../scripts/generate-visual-json-report/generate-visual-json-report.js) and the approval command use the list of files in `.loki/difference/` from the latest run.

| npm script | Result |
| --- | --- |
| `test:ui:json` | List of differences and image paths in `.loki/report.json` |
| `test:ui:html` | HTML report at `.loki/report.html` generated from the JSON file |
| `test:ui:report` | Both reports, generated in sequence |
| `test:ui:ok` | `loki approve --diffOnly` copies only screenshots with differences from `.loki/current/` and preserves all other references |

## GitHub Actions

The [GitHub Actions workflow](../../.github/workflows/main.yml) uses Node.js 17.4.0. It builds the application for production, runs ESLint, Stylelint, and Jest, and generates a static Storybook build.

The visual regression testing step is disabled. The `test:ui:ci` script expects an existing build in `storybook-static/` and requires reference images. The `loki.config.js` file referenced by the script is missing from the repository.
