# Blog App

[Russian version](docs/ru/README.md)

Blog App is a React and TypeScript application for reading and discussing articles. The feed supports search, filtering, and sorting. Each article page includes a rating widget, recommendations, and comments. The application uses i18next to provide the interface in [Russian and English](public/locales/).

## Architecture

The codebase follows [Feature-Sliced Design](https://feature-sliced.design/). The article page uses all six layers.

| Layer | Responsibilities and implementation |
| --- | --- |
| [app](src/app/) | Application initialization, shared providers, and routing |
| [pages](src/pages/) | [ArticleDetailsPage](src/pages/ArticleDetailsPage/ui/ArticleDetailsPage/ArticleDetailsPage.tsx) brings together the article content, rating widget, recommendations, and comments |
| [widgets](src/widgets/) | Shared interface elements. `Page` provides the page container, while `Navbar` and `Sidebar` handle navigation |
| [features](src/features/) | Individual features, including article ratings and recommendations |
| [entities](src/entities/) | Domain models and components. The `Article` module defines article types and provides the `ArticleDetails` component |
| [shared](src/shared/) | Reusable UI components, API clients, hooks, and utilities |

[ESLint rules](.eslintrc.js) from [eslint-plugin-laygrd-plugin](https://www.npmjs.com/package/eslint-plugin-laygrd-plugin) enforce relative imports within a slice (`fsd-relative-path`), restrict access to other slices to their public APIs (`public-api-imports`), and check the direction of dependencies between layers (`layer-imports`).

## Initialization and routing

The [entry point](src/index.tsx) sets up React Router, the Redux store, an error boundary, and the theme provider. When [App](src/app/App.tsx) first renders, it dispatches an action to [restore user data](src/entities/User/model/slice/userSlice.ts) from `localStorage`. Once initialization is complete, `AppRouter` selects the page that matches the current URL.

The [route configuration](src/app/providers/routerProvider/config/routerConfig.tsx) defines access to each page. Users must sign in to view articles and profiles. The admin panel is available to users with the `ADMIN` or `MANAGER` role. When a user requests a protected page, the [router](src/app/providers/routerProvider/ui/AppRouter.tsx) redirects guests to the home page and users who lack the required role to the access denied page.

## State management and data fetching

The [Redux Toolkit store](src/app/providers/StoreProvider/config/store.ts) holds user data, UI state, a counter, and the RTK Query cache. [DynamicReducerLoader](src/shared/lib/components/DynamicReducerLoader/DynamicReducerLoader.tsx) registers additional reducers as components mount. When the article page unmounts, the loader removes its `articleDetailsPage` reducer. The store retains the [feed](src/pages/ArticlesPage/ui/ArticlesPage/ArticlesPage.tsx) state while the user reads an article. When the user returns, the [list](src/pages/ArticlesPage/ui/ArticlesInfiniteList/ArticlesInfiniteList.tsx) reuses the loaded articles and the index of the last article opened.

- On first load, the [feed](src/pages/ArticlesPage/model/services/initArticlesPage/initArticlesPage.ts) reads search, filter, and sort parameters from the URL and the display mode from `localStorage`. [fetchArticles](src/pages/ArticlesPage/model/services/fetchArticles/fetchArticles.ts) retrieves articles through Axios and writes the filter parameters to the URL.
- The [recommendations list](src/features/articleRecommendationsList/api/articleRecommendationsApi.ts) uses RTK Query to request three recommendations on the article page. Redux caches the result.

## Development environment and builds

The [local API](json-server/index.js) runs on JSON Server at [localhost:8000](http://localhost:8000). It stores data in `json-server/db.json` and simulates 800 ms of network latency. The `POST /login` handler checks the username and password. For other resources, the server checks for the presence of the `Authorization` header.

For local development, [npm scripts](package.json) start the client with [Webpack](webpack.config.ts) at [localhost:3000](http://localhost:3000) or with [Vite](vite.config.ts). Both use the same local API. Webpack produces the development and production builds.

| npm scripts | Purpose |
| --- | --- |
| `start`, `start:vite` | Run the client and local API in separate processes |
| `start:front`, `start:front:vite`, `start:api` | Run the client or API independently |
| `build:dev`, `build:prod` | Build the application in `build/` |
| `analyze:dev`, `analyze:prod` | Analyze module sizes in the bundle |
| `lint:ts`, `lint:scss` | Run ESLint and Stylelint checks, which also run in the [pre-commit hook](.husky/pre-commit) |
| `lint:ts:fix`, `lint:scss:fix` | Apply automatic fixes from ESLint and Stylelint |
| `generate:slice` | Generate a slice from [templates](scripts/createSlice/) |

## Documentation

- [Storybook](docs/en/storybook.md) covers component states, decorators, and mock API responses.
- [Testing](docs/en/tests.md) covers unit, component, and visual regression tests, reports, and GitHub Actions integration.
