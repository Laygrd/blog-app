# Blog App

Blog App — приложение на React и TypeScript для чтения и обсуждения статей. Лента поддерживает поиск, фильтрацию и сортировку. На странице статьи доступны оценка, рекомендации и комментарии. Интерфейс переведён на [русский и английский языки](../../public/locales/) с помощью i18next.

## Архитектура

Исходный код организован по методологии [Feature-Sliced Design](https://feature-sliced.design/). На странице статьи задействованы все шесть слоёв.

| Слой | Назначение и реализация |
| --- | --- |
| [app](../../src/app/) | Инициализация приложения, общие провайдеры и маршрутизация |
| [pages](../../src/pages/) | [ArticleDetailsPage](../../src/pages/ArticleDetailsPage/ui/ArticleDetailsPage/ArticleDetailsPage.tsx) объединяет содержимое статьи, оценку, рекомендации и комментарии |
| [widgets](../../src/widgets/) | Общие блоки интерфейса. Виджет `Page` задаёт контейнер страницы, `Navbar` и `Sidebar` отвечают за навигацию |
| [features](../../src/features/) | Отдельные функции, в том числе оценка статьи и подборка рекомендаций |
| [entities](../../src/entities/) | Модели и компоненты предметной области. Модуль `Article` содержит типы статей и компонент `ArticleDetails` |
| [shared](../../src/shared/) | Общие компоненты интерфейса, клиенты API, хуки и утилиты |

[Правила ESLint](../../.eslintrc.js) из пакета [eslint-plugin-laygrd-plugin](https://www.npmjs.com/package/eslint-plugin-laygrd-plugin) контролируют относительные импорты внутри слайса (`fsd-relative-path`), доступ к другим слайсам через публичный API (`public-api-imports`) и направление зависимостей между слоями (`layer-imports`).

## Инициализация и маршрутизация

[Точка входа](../../src/index.tsx) подключает React Router, хранилище Redux, обработчик ошибок и провайдер темы. При первом отображении [App](../../src/app/App.tsx) запускает [восстановление данных пользователя](../../src/entities/User/model/slice/userSlice.ts) из `localStorage`. После завершения инициализации `AppRouter` выбирает страницу по текущему адресу.

[Конфигурация маршрутов](../../src/app/providers/routerProvider/config/routerConfig.tsx) определяет доступ к страницам. Для просмотра статей и профилей требуется вход в систему. Панель управления доступна пользователям с ролью `ADMIN` или `MANAGER`. При обращении к защищённой странице [маршрутизатор](../../src/app/providers/routerProvider/ui/AppRouter.tsx) перенаправляет гостей на главную страницу, а пользователей без необходимой роли — на страницу отказа в доступе.

## Состояние и загрузка данных

[Хранилище Redux Toolkit](../../src/app/providers/StoreProvider/config/store.ts) содержит данные пользователя, состояние интерфейса, счётчик и кеш RTK Query. [DynamicReducerLoader](../../src/shared/lib/components/DynamicReducerLoader/DynamicReducerLoader.tsx) динамически подключает дополнительные редьюсеры при отображении компонентов. При закрытии страницы статьи её редьюсер `articleDetailsPage` удаляется. Состояние [ленты](../../src/pages/ArticlesPage/ui/ArticlesPage/ArticlesPage.tsx) остаётся в хранилище и после перехода к статье. При возврате [список](../../src/pages/ArticlesPage/ui/ArticlesInfiniteList/ArticlesInfiniteList.tsx) использует уже загруженные статьи и индекс последней открытой статьи.

- [Лента](../../src/pages/ArticlesPage/model/services/initArticlesPage/initArticlesPage.ts) при первой загрузке получает параметры поиска, фильтрации и сортировки из URL, а режим отображения — из `localStorage`. [fetchArticles](../../src/pages/ArticlesPage/model/services/fetchArticles/fetchArticles.ts) запрашивает статьи через Axios и записывает параметры фильтрации в URL.
- [Список рекомендаций](../../src/features/articleRecommendationsList/api/articleRecommendationsApi.ts) использует RTK Query. На странице статьи компонент запрашивает три рекомендации. Результат хранится в кеше Redux.

## Среда разработки и сборка

[Локальный API](../../json-server/index.js) работает на базе JSON Server по адресу [localhost:8000](http://localhost:8000). Данные хранятся в `json-server/db.json`. Сервер имитирует задержку сети в 800 мс. Обработчик `POST /login` проверяет имя пользователя и пароль. Для доступа к остальным ресурсам сервер проверяет наличие заголовка `Authorization`.

При разработке [Webpack](../../webpack.config.ts) и [Vite](../../vite.config.ts) используют один локальный API. Сборки для разработки и публикации формирует Webpack. При каждой [сборке](../../config/build/buildWebpackConfig.ts) Webpack очищает каталог `build/` перед записью новых файлов.

## Скрипты npm

В [package.json](../../package.json) определены все перечисленные ниже скрипты. Формат запуска — `npm run <скрипт>`. Для `start` также доступна сокращённая команда `npm start`.

| Скрипт | Назначение и результат |
| --- | --- |
| `start:api` | Запускает JSON Server на порту 8000 с обработчиками из `json-server/index.js` и данными из `json-server/db.json`. |
| `start:front` | Запускает сервер разработки Webpack на [localhost:3000](http://localhost:3000) с горячей заменой модулей. Показ ошибок поверх страницы отключён. API запускается отдельно. |
| `start:front:vite` | Запускает только сервер разработки Vite. Клиент отправляет запросы к API на `http://localhost:8000`. |
| `start` | Параллельно запускает `start:api` и `start:front` с помощью `concurrently`. |
| `start:vite` | Параллельно запускает `start:api` и `start:front:vite` с помощью `concurrently`. |
| `build:dev` | Создаёт сборку для разработки со встроенными картами исходного кода и адресом локального API. При обнаружении циклических зависимостей [Webpack](../../config/build/buildPlugins.ts) завершает сборку с ошибкой. |
| `build:prod` | Создаёт оптимизированную сборку для публикации с адресом API `https://blog-app-server-swart.vercel.app/`. |
| `analyze:dev` | Собирает приложение в режиме разработки и открывает интерактивную диаграмму размеров модулей в Webpack Bundle Analyzer. |
| `analyze:prod` | Собирает приложение для публикации и открывает Webpack Bundle Analyzer с размерами модулей после оптимизации. |
| `lint:ts` | Проверяет файлы `.ts` и `.tsx` по [правилам ESLint](../../.eslintrc.js), включая правила импорта между слоями и слайсами FSD. |
| `lint:ts:fix` | Запускает ESLint с флагом `--fix`, записывает автоматические исправления в файлы TypeScript и выводит оставшиеся замечания. |
| `lint:scss` | Проверяет файлы `.scss` по [правилам Stylelint](../../.stylelintrc.json), принятым в проекте. |
| `lint:scss:fix` | Запускает Stylelint с флагом `--fix`, записывает автоматические исправления в файлы SCSS и выводит оставшиеся замечания. |
| `storybook` | Запускает каталог компонентов на [localhost:6006](http://localhost:6006) с [настройками Storybook](../../config/storybook/). Loki обращается к этому серверу при локальном тестировании. |
| `storybook:build` | Создаёт статическую версию каталога компонентов в `storybook-static/` для использования в CI. |
| `test:unit` | Запускает модульные и компонентные тесты в среде `jsdom` с помощью [Jest](../../config/jest/jest.config.ts). Выводит результаты в терминал и сохраняет отчёт в `reports/unit/report.html`. |
| `test:ui` | Требует запущенных Docker и локального сервера Storybook. Loki делает снимки в Chrome при разрешении 1366 × 768 и в режиме эмуляции iPhone 7, затем сравнивает их с [эталонами](../../.loki/reference/). |
| `test:ui:ok` | Выполняет `loki approve --diffOnly`. Обновляет только эталоны, для которых последний прогон выявил расхождения. При частичном запуске остальные эталоны сохраняются. |
| `test:ui:ci` | Рассчитан на Chrome в Docker, готовую сборку `storybook-static/` и эталонные снимки. Указанный в скрипте файл `loki.config.js` отсутствует. В [GitHub Actions](../../.github/workflows/main.yml) этот шаг отключён. |
| `test:ui:json` | [Генератор отчёта](../../scripts/generate-visual-json-report/generate-visual-json-report.js) читает содержимое `.loki/difference/` и записывает список расхождений и пути к изображениям в `.loki/report.json`. |
| `test:ui:html` | С помощью `reg-cli` формирует отчёт `.loki/report.html` для сравнения снимков на основе готового файла `.loki/report.json`. |
| `test:ui:report` | Выполняет `test:ui:json` и при успешном завершении запускает `test:ui:html`. Оба отчёта формируются по последним результатам Loki без повторного запуска тестов. |
| `generate:slice` | Принимает название слоя и имя слайса. [Генератор](../../scripts/createSlice/index.js) создаёт в `src/<слой>/<имя>/` модель Redux, компонент React, стили SCSS, историю Storybook и публичный API. |

[Хук pre-commit](../../.husky/pre-commit) запускает `lint:ts` и `lint:scss` без автоматического исправления файлов.

Генератор слайсов поддерживает слои `features` и `pages`. Пример вызова — `npm run generate:slice -- features articleSearch`.

## Документация

- [Storybook](storybook.md) — состояния компонентов, декораторы и имитация ответов API.
- [Тестирование](tests.md) — модульные, компонентные и скриншотные тесты, отчёты и интеграция с GitHub Actions.
