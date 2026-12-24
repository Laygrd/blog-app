# Тестирование

Модульные тесты проверяют логику приложения, компонентные — поведение интерфейса при действиях пользователя. Обе группы выполняются в Jest. Скриншотные тесты сравнивают внешний вид компонентов в [Storybook](storybook.md) с эталонными снимками.

## Модульные тесты

Тесты селекторов проверяют чтение данных из Redux, а тесты редьюсеров — изменение состояния при обработке действий. Например, [тесты ленты статей](../../src/pages/ArticlesPage/model/slice/articlesPageSlice.test.ts) охватывают смену режима отображения, восстановление настроек из `localStorage` и переход в состояние загрузки.

Для асинхронных операций Redux Toolkit класс [TestAsyncThunk](../../src/shared/lib/tests/TestAsyncThunk/TestAsyncThunk.ts) подменяет `dispatch`, `getState`, `navigate` и клиент Axios. Метод `callThunk` выполняет операцию с этими зависимостями и возвращает итоговое действие Redux.

[Тесты входа в систему](../../src/features/AuthByUsername/model/services/loginByUsername.test.ts) охватывают два варианта ответа API.

| Ответ API | Ожидаемый результат |
| --- | --- |
| Данные пользователя | Операция получает статус `fulfilled`, возвращает данные пользователя и передаёт в `dispatch` действие `setAuthData` |
| Статус 403 без данных пользователя | Операция получает статус `rejected` и возвращает ключ сообщения `LoginForm.errors.invalidCreds` |

В сценарии успешного входа `thunk.api.post` возвращает подготовленные данные. Тест проверяет вызов `setAuthData` через `dispatch` и результат операции.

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

## Компонентные тесты

React Testing Library отображает компоненты в среде `jsdom`. В [тестах Button](../../src/shared/ui/Button/Button.test.tsx) функция `render` создаёт кнопку, а проверки по тексту и CSS-классу подтверждают наличие элемента и применение выбранного стиля.

Для компонентов, зависящих от маршрутизации, Redux и переводов, [componentRender](../../src/shared/lib/tests/componentRender/componentRender.tsx) подключает `MemoryRouter`, `StoreProvider` и `I18nextProvider`. Параметры `route`, `initialState` и `asyncReducers` определяют начальный маршрут, состояние и набор дополнительных редьюсеров.

В [тестах редактирования профиля](../../src/features/editableProfileCard/ui/EditableProfileCard/EditableProfileCard.test.tsx) объект `options` содержит начальные данные пользователя и профиля, а также редьюсер профиля. Переход в режим редактирования проверяется по появлению кнопки отмены после нажатия на кнопку редактирования.

```tsx
test('readonly mode should toggle to edit mode', async () => {
    componentRender(<EditableProfileCard id={'1'} />, options);
    await userEvent.click(screen.getByTestId('EditableProfileCardHeader.EditBtn'));

    expect(screen.getByTestId('EditableProfileCardHeader.CancelBtn')).toBeInTheDocument();
});
```

Остальные тесты проверяют, что отмена редактирования восстанавливает исходные значения, пустое имя вызывает ошибку валидации, а сохранение корректных данных приводит к вызову `$api.put`.

## Окружение Jest

[Конфигурация Jest](../../config/jest/jest.config.ts) охватывает файлы с суффиксом `.test` или `.spec` и расширением `.ts`, `.tsx`, `.js` или `.jsx` в каталоге `src/`.

- Псевдоним `@/` соответствует каталогу `src/`. Импорты CSS и SCSS обрабатывает `identity-obj-proxy`, а SVG заменяет [компонент-заглушка](../../config/jest/jestEmptyComponent.tsx).
- В тестовой среде заданы `__IS_DEV__ = true`, `__API__ = ''` и `__PROJECT__ = 'jest'`. При таком значении `__PROJECT__` хук [useInitialEffect](../../src/shared/lib/hooks/useInitialEffect/useInitialEffect.ts) пропускает начальные эффекты компонентов.
- [Правило ESLint `laygrd-plugin/public-api-imports`](../../.eslintrc.js) разрешает импорт из тестового API слайса (`/testing`) в файлах `*.test.*`, `*.stories.*` и `StoreDecorator.tsx`. Файлы `*.spec.*` в этот список не входят.

Скрипт `test:unit` объединяет модульные и компонентные тесты. Результаты выводятся в терминал и сохраняются в `reports/unit/report.html`.

## Скриншотные тесты

Скрипт `test:ui` запускает Loki. Для создания снимков Loki открывает истории с [локального сервера Storybook](http://localhost:6006) в браузере Chrome внутри контейнера Docker. В разделе `loki.configurations` файла [package.json](../../package.json) заданы два режима отображения — окно 1366 × 768 и эмуляция iPhone 7.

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

Для обоих режимов в `loki.chromeDockerImage` закреплена версия Chrome `118.0.5993.117`. На время съёмки Loki отключает CSS-анимации и переходы.

Loki сравнивает снимки из `.loki/current/` с [эталонами](../../.loki/reference/). Значение `chromeTolerance: 0.4` соответствует порогу цветового различия `0.004` в Pixelmatch. Порог применяется к каждому пикселю. При `includeAA: false` Pixelmatch исключает пиксели, которые распознал как сглаживание. Для провала теста достаточно одного оставшегося различия выше порога.

При каждом запуске `test:ui` Loki очищает `.loki/current/` и `.loki/difference/`. [Генератор отчёта](../../scripts/generate-visual-json-report/generate-visual-json-report.js) и команда подтверждения используют список файлов в `.loki/difference/` за последний прогон.

| Скрипт npm | Результат |
| --- | --- |
| `test:ui:json` | Список расхождений и пути к изображениям в `.loki/report.json` |
| `test:ui:html` | HTML-отчёт `.loki/report.html` на основе JSON |
| `test:ui:report` | Последовательное формирование обоих отчётов |
| `test:ui:ok` | `loki approve --diffOnly` копирует из `.loki/current/` только снимки с расхождениями. Остальные эталоны сохраняются |

## GitHub Actions

[Рабочий процесс GitHub Actions](../../.github/workflows/main.yml) использует Node.js 17.4.0. В него входят сборка приложения для публикации, проверки ESLint и Stylelint, тесты Jest и статическая сборка Storybook.

Шаг скриншотного тестирования отключён. Скрипт `test:ui:ci` рассчитан на готовую сборку `storybook-static/` и требует эталонных снимков. Указанный в скрипте файл `loki.config.js` отсутствует в репозитории.
