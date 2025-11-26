// source.config.ts
import { defineDocs, defineConfig } from "fumadocs-mdx/config";
var reactDocs = defineDocs({
  dir: "content/docs/react"
});
var tanstackQueryDocs = defineDocs({
  dir: "content/docs/tanstack-query"
});
var nextjsDocs = defineDocs({
  dir: "content/docs/nextjs"
});
var source_config_default = defineConfig({
  mdxOptions: {
    providerImportSource: "@/mdx-components"
  }
});
export {
  source_config_default as default,
  nextjsDocs,
  reactDocs,
  tanstackQueryDocs
};
