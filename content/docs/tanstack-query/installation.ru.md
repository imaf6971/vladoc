---
id: installation
title: Установка
---

Вы можете установить React Query через [NPM](https://npmjs.com/),
или старый добрый `<script>` через
[ESM.sh](https://esm.sh/).

### NPM

```bash
npm i @tanstack/react-query
```

или

```bash
pnpm add @tanstack/react-query
```

или

```bash
yarn add @tanstack/react-query
```

или

```bash
bun add @tanstack/react-query
```

React Query совместим с React v18+ и работает с ReactDOM и React Native.

> Хотите попробовать перед установкой? Посмотрите примеры [simple](../examples/simple) или [basic](../examples/basic)!

### CDN

Если вы не используете сборщик модулей или менеджер пакетов, вы также можете использовать эту библиотеку через CDN, совместимый с ESM, такой как [ESM.sh](https://esm.sh/). Просто добавьте тег `<script type="module">` в конец вашего HTML файла:

```html
<script type="module">
  import React from "https://esm.sh/react@18.2.0";
  import ReactDOM from "https://esm.sh/react-dom@18.2.0";
  import { QueryClient } from "https://esm.sh/@tanstack/react-query";
</script>
```

> Вы можете найти инструкции по использованию React без JSX [здесь](https://react.dev/reference/react/createElement#creating-an-element-without-jsx).

### Требования

React Query оптимизирован для современных браузеров. Он совместим со следующей конфигурацией браузеров:

```
Chrome >= 91
Firefox >= 90
Edge >= 91
Safari >= 15
iOS >= 15
Opera >= 77
```

> В зависимости от вашего окружения, вам может потребоваться добавить полифиллы. Если вы хотите поддерживать старые браузеры, вам нужно самостоятельно транспилировать библиотеку из `node_modules`.

### Рекомендации

Рекомендуется также использовать наш [ESLint Plugin Query](../../../eslint/eslint-plugin-query.md), чтобы помочь вам находить ошибки и несоответствия во время написания кода. Вы можете установить его через:

```bash
npm i -D @tanstack/eslint-plugin-query
```

или

```bash
pnpm add -D @tanstack/eslint-plugin-query
```

или

```bash
yarn add -D @tanstack/eslint-plugin-query
```

или

```bash
bun add -D @tanstack/eslint-plugin-query
```
