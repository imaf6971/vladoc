---
id: typedRoutes
title: typedRoutes
description: Enable support for statically typed links.
---
> **Note**: This option has been marked as stable, so you should use `typedRoutes` instead of `experimental.typedRoutes`.

Support for [statically typed links](./app/api-reference/config/typescript#statically-typed-links). This feature requires using TypeScript in your project.

```js
/** @type {import('next').NextConfig} */
const nextConfig = {
  typedRoutes: true,
}

module.exports = nextConfig
```
