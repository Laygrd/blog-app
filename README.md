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

Both [Webpack](webpack.config.ts) and [Vite](vite.config.ts) use the same local API during development. Webpack produces the development and production builds. Each [build](config/build/buildWebpackConfig.ts) cleans `build/` before writing the new files.

## npm scripts

[package.json](package.json) defines the scripts below. The command format is `npm run <script>`. The `start` script also has the shorthand `npm start`.

| Script | Behavior and output |
| --- | --- |
| `start:api` | Starts JSON Server on port 8000 with the routes in `json-server/index.js` and data from `json-server/db.json`. |
| `start:front` | Starts the Webpack development server at [localhost:3000](http://localhost:3000) with hot reloading. The browser error overlay is disabled. The API runs separately. |
| `start:front:vite` | Starts only the Vite development server. The client sends API requests to `http://localhost:8000`. |
| `start` | Uses `concurrently` to run `start:api` and `start:front` in parallel. |
| `start:vite` | Uses `concurrently` to run `start:api` and `start:front:vite` in parallel. |
| `build:dev` | Creates a development build with inline source maps and the local API URL. [Webpack](config/build/buildPlugins.ts) fails the build if it detects circular dependencies. |
| `build:prod` | Creates an optimized production build with `https://blog-app-server-swart.vercel.app/` as the API URL. |
| `analyze:dev` | Builds the development bundle and opens an interactive breakdown of module sizes in Webpack Bundle Analyzer. |
| `analyze:prod` | Builds the production bundle and opens Webpack Bundle Analyzer to show module sizes after optimization. |
| `lint:ts` | Checks `.ts` and `.tsx` files against the [ESLint rules](.eslintrc.js), including the import rules for FSD layers and slices. |
| `lint:ts:fix` | Runs ESLint with `--fix`, writes automatic fixes to TypeScript files, and reports remaining issues. |
| `lint:scss` | Checks `.scss` files against the project's [Stylelint rules](.stylelintrc.json). |
| `lint:scss:fix` | Runs Stylelint with `--fix`, writes automatic fixes to SCSS files, and reports remaining issues. |
| `storybook` | Serves the component catalog at [localhost:6006](http://localhost:6006) using the [Storybook configuration](config/storybook/). Loki uses this server for local tests. |
| `storybook:build` | Generates a static copy of the component catalog in `storybook-static/` for use in CI. |
| `test:unit` | Runs unit and component tests in `jsdom` using [Jest](config/jest/jest.config.ts). Prints results to the terminal and writes `reports/unit/report.html`. |
| `test:ui` | Requires Docker and the local Storybook server. Loki captures screenshots in Chrome at 1366 × 768 and with iPhone 7 emulation, then compares them with [reference images](.loki/reference/). |
| `test:ui:ok` | Runs `loki approve --diffOnly`. Only screenshots flagged in the latest comparison replace their reference images. A partial run leaves other references intact. |
| `test:ui:ci` | Targets Chrome in Docker and requires a prebuilt `storybook-static/` directory and reference images. The script references a missing `loki.config.js` file. This step is disabled in [GitHub Actions](.github/workflows/main.yml). |
| `test:ui:json` | The [report generator](scripts/generate-visual-json-report/generate-visual-json-report.js) reads `.loki/difference/` and writes the list of differences and image paths to `.loki/report.json`. |
| `test:ui:html` | Uses `reg-cli` to turn an existing `.loki/report.json` into a visual comparison report at `.loki/report.html`. |
| `test:ui:report` | Runs `test:ui:json` and, if it succeeds, `test:ui:html`. Both reports use the latest Loki results without rerunning the tests. |
| `generate:slice` | Takes a layer and a slice name. The [generator](scripts/createSlice/index.js) creates a Redux model, a React component, SCSS styles, a Storybook story, and a public API in `src/<layer>/<name>/`. |

The [pre-commit hook](.husky/pre-commit) runs `lint:ts` and `lint:scss` without applying automatic fixes.

The slice generator accepts `features` and `pages`, as in `npm run generate:slice -- features articleSearch`.

## Documentation

- [Storybook](docs/en/storybook.md) covers component states, decorators, and mock API responses.
- [Testing](docs/en/tests.md) covers unit, component, and visual regression tests, reports, and GitHub Actions integration.
