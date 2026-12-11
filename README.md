## Запуск проекта

```bash

nvm use 17.4.0 - рекомендованния версия node
npm install - устанавливаем зависимости (если возникают ошибки, то --force)
npm run start / npm run start:vite - запуск проекта в dev-режиме (frontend + mock backend. Сборка через webpack / vite)
```


## Скрипты

- `start:api` - Запуск мокового backend-сервера (json-server)

#### Запуск проекта в dev-режиме (сборка через webpack)

- `start:front` - Запуск проекта на webpack dev server
- `start` - Запуск проекта на webpack dev server + mock backend

#### Запуск проекта в dev-режиме (сборка через vite)

- `start:front:vite` - Запуск проекта на vite
- `start:vite` - Запуск проекта на vite + mock backend

#### Сборка проекта (через webpack)

- `build:dev` - Сборка проекта в dev-режиме (не минимизирован)
- `build:prod` - Сборка проекта в prod-режиме

#### Анализ размера бандла

- `analyze:dev` - Анализ размера бандла в dev-режиме
- `analyze:prod`- Анализ размера бандла в prod-режиме

#### Линтеры

- `lint:ts` - Проверка .ts-файлов линтером
- `lint:ts:fix` - Исправление .ts-файлов линтером
- `lint:scss` - Проверка .scss-файлов style линтером
- `lint:scss:fix` - Исправление .scss-файлов style линтером

#### Storybook

- `storybook` - Запуск сторибука
- `storybook:build` - Сборка сторибука

#### Тесты

- `test:unit` - Запуск unit-тестов (jest + rtl)
- `test:ui` - Запуск скриншотных тестов (предварительно необходимо запустить storybook + docker)
- `test:ui:ok` - Подтверждение найденных скриншотными тестами изменений как валидных
- `test:ui:ci` - Скрипт для запуска скриншотных тестов в CI-пайплайне
- `test:ui:json` - Генерация данных для отчета о скриншотных тестах
- `test:ui:html` - Генерация HTML-страницы для отчета о скриншотных тестах
- `test:ui:report` - Генерация отчета о скришотных тестах (test:ui:json + test:ui:html)

#### Кастомные скрипты

- `generate:slice` - Генерация FSD слайса (npm run generate:slice <слой> <название_слайса>)


## Архитектура проекта

Проект написан в соответствии с методологией Feature Sliced Design (FSD)

[Документация FSD](https://feature-sliced.design/)

## Интернационализация

Проект поддерживает 2 языка (англ. и рус.), интернационализация в проекте реализована с помощью i18-next.

[Документация i18next](https://www.i18next.com/)

Файлы с пепреводами расположены по пути [./public/locales](./public/locales/)

