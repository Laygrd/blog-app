# Тестирование

Как уже было описано в [README](../../README.md), в проекте используется 4 вида тестов:
- Классические Unit-тесты на `jest` - `npm run test:unit`
- Тесты на компоненты с `React Testing Library` - `npm run test:unit`
- Скриншотные тесты с `loki` - `npm run test:ui` (Предварительно запусти Docker + Storybook)
- E2E-тесты с `Cypress` - `npm run test:e2e`

---

## Unit-тесты

Unit-тесты на проекте реализованы с помощью [**Jest**](https://jestjs.io/). 
Конфигурация **Jest** расположена по пути [config/jest](../../config/jest/).

Импорт тестовых данных из Testing Public API может осуществляться только в тестовые файлы, на соблюдение указанного правила настроен линтер (`laygrd-plugin/public-api-imports`)

### Файлы с тестами

Файлы с тестами ищутся по регулярному выражению `'<rootDir>src/**/*(*.)@(spec|test).[tj]s?(x)'`, 
т.е достаточно добавить `'.test.'` или `'.spec.'` в названии файла.

### Маппинг не JS/TS-кода и ассетов

Используется следующий маппинг:

- `scss\css - файлы`: библиотека `identity-object-proxy`
- `svg` - кастомный [компонент-заглушка](../../config/jest/jestEmptyComponent.tsx)

### Переменные окружения для тестовой среды

- `__IS_DEV__`: `true`
- `__API__`: `''`
- `__PROJECT__`: `'jest'`

### Тестирование Async-thunk (redux-toolkit)

Для тестирования redux async-thunk`ов используется кастомный класс-хелпер **[TestAsyncThunk](../../src/shared/lib/tests/TestAsyncThunk/TestAsyncThunk.ts)**

Данный класс инкапсулирует в себе и предоставляет всё необходимое для тестирования: dispatch, getState, инстанс api и др. 
Указанные зависимости не нужно вручную тянуть в каждый тест заново. 
Подробнее о списке предоставляемых классом объектах можно ознакомиться в коде класса. 

В качестве примера использования рассмотрим классический **redux async thunk**:

[loginByUsername.ts](../../src/features/AuthByUsername/model/services/loginByUsername.ts)

```ts
export const loginByUsername = createAsyncThunk<
    User,
    LoginByUsernameProps,
    ThunkAPIOptions<string>
>(
    'login/loginByUsername',
    async (authData, ThunkAPI) => {
        const { extra, dispatch, rejectWithValue} = ThunkAPI;

        try {
            const response = await extra.api?.post<User>('/login', authData);
            if (!response?.data) {
                throw new Error()
            };

            const stringifiedData = JSON.stringify(response.data);

            localStorage.setItem(USER_LOCALSTORAGE_KEY, stringifiedData);
            dispatch(userActions.setAuthData(response.data));

            return response.data;
        } catch (error) {
            console.log(error);
            return rejectWithValue('LoginForm.errors.invalidCreds');
        }
    }
)
```

Как можно заметить, в коде используется `dispatch`, есть обращение к инстансу api:

```ts
...
const { extra, dispatch, rejectWithValue} = ThunkAPI;
...
const response = await extra.api?.post<User>('/login', authData);
...
dispatch(userActions.setAuthData(response.data));
...
```

С точки зрения тестирования данного метода, всё вышеперечисленное - внешние зависимости, при каждом новом тесте, их придется заново импортировать и мокать, код тестов нагромождается.

Теперь рассмотрим тест  использованием нашего кастомного класса:

[loginByUsername.test.ts](../../src/features/AuthByUsername/model/services/loginByUsername.test.ts)

```ts
describe('loginByUsername.test', () => {
    // mock dispatch and getState for action on each test case
    let dispatch: Dispatch;
    let getState: () => StateSchema;

    beforeEach(() => {
        dispatch = jest.fn();
        getState = jest.fn()

    });

    test('success login', async () => {
        const userData = {username: 'user', id: '1'};
       
        const thunk = new TestAsyncThunk(loginByUsername);                              // <-- создание хелпера
        thunk.api.post.mockReturnValue(Promise.resolve({data: userData}));              // <-- мокаем вызов api
        const result = await thunk.callThunk({username: 'user', password: 'qwerty'})    // <-- вызов самого async thunk

        expect(thunk.dispatch).toHaveBeenCalledWith(userActions.setAuthData(userData))  // <--|
        expect(thunk.dispatch).toHaveBeenCalledTimes(3);                                //    | данные из моков
        expect( thunk.api.post).toHaveBeenCalled();                                     // <--|
        expect(result.meta.requestStatus).toBe('fulfilled');
        expect(result.payload).toEqual(userData);
    });
})
```

---

## Тесты на компоненты

Тесты на компоненты так же построены поверх **Jest** с использованием `React Testing Library`.

Примеры тестов на компоненты:

[Button.test.tsx](../../src/shared/ui/Button/Button.test.tsx)

```tsx
describe('shared/Button', () => {
    test('default render', () => {

        render(<Button>test</Button>);
        expect(screen.getByText('test')).toBeInTheDocument();
    });
    test('render with theme', () => {

        render(<Button theme={ButtonTheme.CLEAR}>test</Button>);
        expect(screen.getByText('test')).toHaveClass('clear');
        screen.debug()
    });
})
```

Для имитации действий пользователя (нажатия, ввод) используется `userEvent` из `@testing-library/user-event`:

[EditableProfileCard.test.tsx](../../src/features/editableProfileCard/ui/EditableProfileCard/EditableProfileCard.test.tsx)

```tsx
const profile: Profile = {
    id: '1',
    username: 'admin123',
    firstname: 'admin',
    lastname: 'admin',
    age: 20,
    city: 'somecity',
    country: Country.Not_set,
    currency: Currency.Not_set,
};

const options: { initialState: DeepPartial<StateSchema>, asyncReducers: DeepPartial<ReducersMapObject<StateSchema>>} = {
    initialState: {
        profile: {
            isLoading: false,
            readonly: true,
            data: profile,
            form: profile,
            error: undefined,
            validateErrors: [],
        },
        user: {
            authData: {
                id: '1',
                username: 'admin'
            }
        }
    },
    asyncReducers: {
        profile: profileReducer
    }
}

describe('features/EditableProfileCard', () => {
    test('default render', () => {
        componentRender(<EditableProfileCard id={'1'}/>, options )
        expect(screen.getByTestId('EditableProfileCard')).toBeInTheDocument();
    });

    test('readonly mode should toggle to edit mode', async () => {
        componentRender(<EditableProfileCard id={'1'}/>, options )
        await userEvent.click(screen.getByTestId('EditableProfileCardHeader.EditBtn'));
        
        expect(screen.getByTestId('EditableProfileCardHeader.CancelBtn')).toBeInTheDocument()
    });

    test('cancel btn should reset form data equal to data', async () => {
        componentRender(<EditableProfileCard id={'1'}/>, options )
        await userEvent.click(screen.getByTestId('EditableProfileCardHeader.EditBtn'));
        
        await userEvent.clear(screen.getByTestId('ProfileCard.firstname'));
        await userEvent.clear(screen.getByTestId('ProfileCard.lastname'));

        await userEvent.type(screen.getByTestId('ProfileCard.firstname'), 'user');
        await userEvent.type(screen.getByTestId('ProfileCard.lastname'), 'user');

        expect(screen.getByTestId('ProfileCard.firstname')).toHaveValue('user')
        expect(screen.getByTestId('ProfileCard.lastname')).toHaveValue('user')

        await userEvent.click(screen.getByTestId('EditableProfileCardHeader.CancelBtn'));

        expect(screen.getByTestId('ProfileCard.firstname')).toHaveValue('admin')
        expect(screen.getByTestId('ProfileCard.lastname')).toHaveValue('admin')
    });

    test('validation shoud reject incorrect firstname data', async () => {
        componentRender(<EditableProfileCard id={'1'}/>, options )
        await userEvent.click(screen.getByTestId('EditableProfileCardHeader.EditBtn'));
        
        await userEvent.clear(screen.getByTestId('ProfileCard.firstname'));

        expect(screen.getByTestId('ProfileCard.firstname')).toHaveValue('')

        await userEvent.click(screen.getByTestId('EditableProfileCardHeader.SaveBtn'));

        expect(
            screen.getByTestId('EditableProfileCard.ErrorMessageBlock.Paragraph')
        ).toBeInTheDocument();
        expect(
            screen.getByTestId('EditableProfileCard.ErrorMessageBlock.Paragraph')
        ).toHaveTextContent('errors.INCORRECT_USER_DATA');
    });

    test('save btn with correct data should pass through validation and call $api PUT method', async () => {
        const mockedPutRequest = jest.spyOn($api, 'put');

        componentRender(<EditableProfileCard id={'1'}/>, options )

        await userEvent.click(screen.getByTestId('EditableProfileCardHeader.EditBtn'));
        await userEvent.clear(screen.getByTestId('ProfileCard.firstname'));
        await userEvent.type(screen.getByTestId('ProfileCard.firstname'), 'user');

        expect(screen.getByTestId('ProfileCard.firstname')).toHaveValue('user')

        await userEvent.click(screen.getByTestId('EditableProfileCardHeader.SaveBtn'));

        expect(mockedPutRequest).toHaveBeenCalled();
        
    });
})
```

---

## Скриншотные тесты

Скриншотные тесты необходимы для проверки, что осознанные изменения в стилях или вёрстке приложения не приведут к неожиданным изменениям в других участках UI.

В качестве инструмента для скриншотного тестирования используется библиотека **[loki](https://loki.js.org/)**

Конфигурация **loki** расположена прямо в package.json, в блоке с одноименным названием.
Для прогона скриншотных тестов необходимо предварительно запустить **storybook**.

Рабочая директория **loki**: [.loki/](../../.loki).
В папке `reference/` находится актаульное состояние всех компонентов и их состояний.
В папке `difference/` находятся результаты неуспешных проверок.

Для более удобной работы настроен скрипт генерации **html-отчета** о неуспешных проверках после прогона:

```bash
npm run test:ui:report
```

Отчет генерируется в рабочей директории **loki**.

Если найденные во время прогона изменения в вёрстке и стилях вас устраивают (тесты падают на любое изменение, даже осознанное),
необходимо пометить найденные кейсы как валидные: 

```bash
npm run test:ui:ok
```

После этого потребуется запустить прогон скриншотных тестов повторно.

---

## E2E-тесты

Скоро тут появится новая информация)