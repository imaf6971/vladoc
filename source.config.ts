import { defineDocs, defineConfig } from 'fumadocs-mdx/config';

export const reactDocs = defineDocs({
  dir: 'content/docs/react',
});

export const tanstackQueryDocs = defineDocs({
  dir: 'content/docs/tanstack-query',
});

export const nextjsDocs = defineDocs({
  dir: 'content/docs/nextjs',
});

export default defineConfig({
  mdxOptions: {
    providerImportSource: '@/mdx-components',
  },
});

