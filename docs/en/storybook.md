# Storybook

Storybook collects stories for the application's components, widgets, and pages. Each story represents a distinct UI state. [Loki](tests.md#visual-regression-tests) captures screenshots of these stories for visual regression testing.

## Story structure

The [Storybook configuration](../../config/storybook/main.js) includes `*.stories.js`, `*.stories.jsx`, `*.stories.ts`, and `*.stories.tsx` files under `src/`. Stories sit alongside their components. The default export associates a component (`component`) with its location in the Storybook sidebar (`title`). Named exports represent individual component states.

In [Button.stories.tsx](../../src/shared/ui/Button/Button.stories.tsx), `Primary` and `PrimaryDark` share a template and display the same button text. `ThemeDecorator` changes the theme only for `PrimaryDark`.

```tsx
const Template: ComponentStory<typeof Button> = (args) => <Button {...args} />;

export const Primary = Template.bind({});
Primary.args = { children: 'text' };

export const PrimaryDark = Template.bind({});
PrimaryDark.args = { children: 'text' };
PrimaryDark.decorators = [ThemeDecorator(Theme.DARK)];
```

## Component environment

[Global decorators](../../config/storybook/preview.js) load application styles (`StyleDecorator`), provide routing through `BrowserRouter` (`RouterDecorator`), and apply the light theme (`ThemeDecorator`). `SuspenseDecorator` displays a loading indicator while lazy-loaded components resolve.

Individual stories can also define their own [decorators](../../src/shared/config/storybook/decorators/). In [ArticleList](../../src/entities/Article/ui/ArticleList/ArticleList.stories.tsx), for example, `ContainerDecorator` sets the height of the virtualized list container to 700 pixels.

### Login form state

[StoreDecorator](../../src/shared/config/storybook/decorators/StoreDecorator.tsx) uses the same `StoreProvider` as the application. It registers reducers for the login form, profile, articles, and comments and passes the story's initial state to the store.

In the [`Pending` story](../../src/features/AuthByUsername/ui/LoginForm/LoginForm.stories.tsx), the form reads its field values from Redux. The `isLoading` flag disables the login button while the form awaits a response.

```tsx
export const Pending = Template.bind({});
Pending.args = {};
Pending.decorators = [StoreDecorator({
    loginForm: {
        username: 'user1',
        password: 'password',
        isLoading: true,
    },
})];
```

## Data and API requests

The [Webpack configuration](../../config/storybook/webpack.config.ts) sets `__PROJECT__ = 'storybook'`. In this environment, the [useInitialEffect](../../src/shared/lib/hooks/useInitialEffect/useInitialEffect.ts) hook skips the initial data fetch. Components that normally fetch data through this hook read it from the preloaded Redux state.

RTK Query still sends requests in Storybook. In the [article recommendation stories](../../src/features/articleRecommendationsList/ui/ArticleRecommendationsList/ArticleRecommendationsList.stories.tsx), the `withMock` decorator from `storybook-addon-mock` intercepts `GET /articles?_limit=3`. Each story defines its response in `parameters.mockData`. In `Primary`, the component receives three articles. In `IsLoading`, a long response delay keeps the loading indicator visible.

```tsx
export const IsLoading = Template.bind({});
IsLoading.args = {};
IsLoading.decorators = [StoreDecorator({})];
IsLoading.parameters = {
    mockData: [{
        url: `${__API__}/articles?_limit=3`,
        method: 'GET',
        status: 200,
        delay: 9999999,
        response: [],
    }],
};
```

## Build

Storybook uses Webpack 5 and the same SCSS and SVG loaders as the application. The `@` alias points to `src/`. Storybook serves static assets from `public/`.

| npm script | Result |
| --- | --- |
| `storybook` | Local server at [localhost:6006](http://localhost:6006) that Loki uses to access stories |
| `storybook:build` | Static build in `storybook-static/` |
