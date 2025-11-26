---
id: upgrading
title: Upgrading
description: Learn how to upgrade your Next.js application to the latest version or canary.
---
## Latest version

To update to the latest version of Next.js, you can use the `upgrade` command:

```bash
next upgrade
```

Next.js 15 and earlier do not support the `upgrade` command and need to use a separate package instead:

```bash
npx @next/codemod@canary upgrade latest
```

If you prefer to upgrade manually, install the latest Next.js and React versions:

```bash
pnpm i next@latest react@latest react-dom@latest eslint-config-next@latest
```

```bash
npm i next@latest react@latest react-dom@latest eslint-config-next@latest
```

```bash
yarn add next@latest react@latest react-dom@latest eslint-config-next@latest
```

```bash
bun add next@latest react@latest react-dom@latest eslint-config-next@latest
```

## Canary version

To update to the latest canary, make sure you're on the latest version of Next.js and everything is working as expected. Then, run the following command:

```bash
npm i next@canary
```

### Features available in canary

The following features are currently available in canary:

**Authentication**:

- [`forbidden`](./app/api-reference/functions/forbidden)
- [`unauthorized`](./app/api-reference/functions/unauthorized)
- [`forbidden.js`](./app/api-reference/file-conventions/forbidden)
- [`unauthorized.js`](./app/api-reference/file-conventions/unauthorized)
- [`authInterrupts`](./app/api-reference/config/next-config-js/authInterrupts)
