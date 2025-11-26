import { reactDocs, tanstackQueryDocs, nextjsDocs } from 'fumadocs-mdx:collections/server';
import { loader } from 'fumadocs-core/source';
import { i18n } from '@/lib/i18n';


export const tanstackQuerySource = loader({
  baseUrl: '/docs/tanstack-query',
  source: tanstackQueryDocs.toFumadocsSource(),
  i18n,
});

export const reactSource = loader({
  baseUrl: '/docs/react',
  source: reactDocs.toFumadocsSource(),
  i18n,
});

export const nextjsSource = loader({
  baseUrl: '/docs/nextjs',
  source: nextjsDocs.toFumadocsSource(),
  i18n,
});