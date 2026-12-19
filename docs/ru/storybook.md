# Storybook

Storybook объединяет истории компонентов, виджетов и страниц приложения. Каждая история описывает отдельное состояние интерфейса. Эти же истории служат источником снимков для [визуального сравнения в Loki](tests.md#скриншотные-тесты).

## Структура историй

[Конфигурация Storybook](../../config/storybook/main.js) включает файлы `*.stories.js`, `*.stories.jsx`, `*.stories.ts` и `*.stories.tsx` из `src/`. В проекте истории расположены рядом с компонентами. Экспорт по умолчанию связывает компонент (`component`) с разделом каталога (`title`), а именованные экспорты представляют его состояния.

В [Button.stories.tsx](../../src/shared/ui/Button/Button.stories.tsx) истории `Primary` и `PrimaryDark` используют общий шаблон и одинаковый текст кнопки. Декоратор `ThemeDecorator` меняет тему только для `PrimaryDark`.

```tsx
const Template: ComponentStory<typeof Button> = (args) => <Button {...args} />;

export const Primary = Template.bind({});
Primary.args = { children: 'text' };

export const PrimaryDark = Template.bind({});
PrimaryDark.args = { children: 'text' };
PrimaryDark.decorators = [ThemeDecorator(Theme.DARK)];
```

## Окружение компонентов

[Глобальные декораторы](../../config/storybook/preview.js) подключают стили приложения (`StyleDecorator`), маршрутизацию через `BrowserRouter` (`RouterDecorator`) и светлую тему (`ThemeDecorator`). Пока загружаются отложенные компоненты, `SuspenseDecorator` отображает индикатор загрузки.

Отдельные истории задают собственные [декораторы](../../src/shared/config/storybook/decorators/). Например, в [ArticleList](../../src/entities/Article/ui/ArticleList/ArticleList.stories.tsx) декоратор `ContainerDecorator` задаёт контейнеру виртуализированного списка высоту 700 пикселей.

### Состояние формы входа

[StoreDecorator](../../src/shared/config/storybook/decorators/StoreDecorator.tsx) использует тот же `StoreProvider`, что и приложение. Он подключает редьюсеры формы входа, профиля, статей и комментариев, а затем передаёт хранилищу начальное состояние из истории.

В [истории `Pending`](../../src/features/AuthByUsername/ui/LoginForm/LoginForm.stories.tsx) форма получает значения полей из Redux. Флаг `isLoading` блокирует кнопку входа на время ожидания ответа.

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

## Данные и запросы к API

[Конфигурация Webpack](../../config/storybook/webpack.config.ts) задаёт `__PROJECT__ = 'storybook'`. В этом окружении хук [useInitialEffect](../../src/shared/lib/hooks/useInitialEffect/useInitialEffect.ts) пропускает начальную загрузку данных. Компоненты, в которых загрузка выполняется через этот хук, получают данные из подготовленного состояния Redux.

Запросы RTK Query выполняются и в Storybook. В [историях списка рекомендаций](../../src/features/articleRecommendationsList/ui/ArticleRecommendationsList/ArticleRecommendationsList.stories.tsx) декоратор `withMock` из `storybook-addon-mock` перехватывает запрос `GET /articles?_limit=3`. Ответы описаны в `parameters.mockData`. В истории `Primary` компонент получает три статьи, а в `IsLoading` длительная задержка ответа сохраняет на экране индикатор загрузки.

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

## Сборка

Storybook собирается с помощью Webpack 5. Конфигурация использует те же обработчики SCSS и SVG, что и приложение. Псевдоним `@` указывает на `src/`, а статические файлы загружаются из `public/`.

| Скрипт npm | Результат |
| --- | --- |
| `storybook` | Локальный сервер на [localhost:6006](http://localhost:6006), к которому обращается Loki |
| `storybook:build` | Статическая сборка в каталоге `storybook-static/` |
