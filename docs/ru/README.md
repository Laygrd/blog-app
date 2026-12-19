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

Для локальной разработки [скрипты npm](../../package.json) запускают клиент через [Webpack](../../webpack.config.ts) на [localhost:3000](http://localhost:3000) или через [Vite](../../vite.config.ts). Оба варианта используют один локальный API. Сборки для разработки и публикации формирует Webpack.

| Скрипты npm | Назначение |
| --- | --- |
| `start`, `start:vite` | Клиент и локальный API в отдельных процессах |
| `start:front`, `start:front:vite`, `start:api` | Независимый запуск клиента или API |
| `build:dev`, `build:prod` | Сборка приложения в каталоге `build/` |
| `analyze:dev`, `analyze:prod` | Анализ размера модулей в сборке |
| `lint:ts`, `lint:scss` | Проверки ESLint и Stylelint, также подключённые к [хуку pre-commit](../../.husky/pre-commit) |
| `lint:ts:fix`, `lint:scss:fix` | Автоматическое исправление замечаний ESLint и Stylelint |
| `generate:slice` | Создание слайса по [шаблонам](../../scripts/createSlice/) |

## Документация

- [Storybook](storybook.md) — состояния компонентов, декораторы и имитация ответов API.
- [Тестирование](tests.md) — модульные, компонентные и скриншотные тесты, отчёты и интеграция с GitHub Actions.
