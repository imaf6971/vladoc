import { reactSource, nextjsSource, tanstackQuerySource } from '@/lib/source';
import { createI18nSearchAPI } from 'fumadocs-core/search/server';
import { i18n } from '@/lib/i18n';
import { basename, extname } from 'path';

// Build index function that works with any source
function buildIndex(source: typeof reactSource) {
  function isBreadcrumbItem(item: unknown): item is string {
    return typeof item === "string" && item.length > 0;
  }
  
  // Helper function to find path in tree
  function findPath(children: any[], predicate: (node: any) => boolean): any[] | null {
    for (const child of children) {
      if (predicate(child)) {
        return [child];
      }
      if (child.children) {
        const path = findPath(child.children, predicate);
        if (path) {
          return [child, ...path];
        }
      }
    }
    return null;
  }
  
  return async (page: any) => {
    let breadcrumbs: string[] | undefined;
    let structuredData;
    if ("structuredData" in page.data) {
      structuredData = page.data.structuredData;
    } else if ("load" in page.data && typeof page.data.load === "function") {
      structuredData = (await page.data.load()).structuredData;
    }
    if (!structuredData) {
      throw new Error(
        "Cannot find structured data from page, please define the page to index function."
      );
    }
    const pageTree = source.getPageTree(page.locale);
    const path = findPath(
      pageTree.children,
      (node: any) => node.type === "page" && node.url === page.url
    );
    if (path) {
      breadcrumbs = [];
      path.pop();
      if (isBreadcrumbItem(pageTree.name)) {
        breadcrumbs.push(pageTree.name);
      }
      for (const segment of path) {
        if (!isBreadcrumbItem(segment.name)) continue;
        breadcrumbs.push(segment.name);
      }
    }
    return {
      title: page.data.title ?? basename(page.path, extname(page.path)),
      breadcrumbs,
      description: page.data.description,
      url: page.url,
      id: page.url,
      structuredData
    };
  };
}

const searchAPI = createI18nSearchAPI("advanced", {
  i18n,
  localeMap: {
    // [locale]: Orama options
    ru: { language: 'russian' },
    en: { language: 'english' },
  },
  indexes: async () => {
    // Get all pages from all three sources
    const reactPages = reactSource.getLanguages().flatMap((entry) =>
      entry.pages.map(async (page) => ({
        ...await buildIndex(reactSource)(page),
        locale: entry.language
      }))
    );
    
    const nextjsPages = nextjsSource.getLanguages().flatMap((entry) =>
      entry.pages.map(async (page) => ({
        ...await buildIndex(nextjsSource)(page),
        locale: entry.language
      }))
    );
    
    const tanstackQueryPages = tanstackQuerySource.getLanguages().flatMap((entry) =>
      entry.pages.map(async (page) => ({
        ...await buildIndex(tanstackQuerySource)(page),
        locale: entry.language
      }))
    );
    
    // Combine all pages from all sources
    const allPages = await Promise.all([
      ...reactPages,
      ...nextjsPages,
      ...tanstackQueryPages
    ]);
    
    return allPages;
  }
});

// Determine which source to filter by based on referer or source parameter
function getSourceFromRequest(request: Request): 'react' | 'nextjs' | 'tanstack-query' | null {
  const url = new URL(request.url);
  const sourceParam = url.searchParams.get('source');
  
  if (sourceParam === 'react' || sourceParam === 'nextjs' || sourceParam === 'tanstack-query') {
    return sourceParam;
  }
  
  // Try to infer from referer header
  const referer = request.headers.get('referer');
  if (referer) {
    try {
      const refererUrl = new URL(referer);
      const pathname = refererUrl.pathname;
      
      // Check for paths like /ru/docs/react, /en/docs/react, or /docs/react
      if (pathname.match(/^\/[^\/]+\/docs\/react/) || pathname.startsWith('/docs/react')) {
        return 'react';
      } else if (pathname.match(/^\/[^\/]+\/docs\/nextjs/) || pathname.startsWith('/docs/nextjs')) {
        return 'nextjs';
      } else if (pathname.match(/^\/[^\/]+\/docs\/tanstack-query/) || pathname.startsWith('/docs/tanstack-query')) {
        return 'tanstack-query';
      }
    } catch {
      // Invalid referer URL, ignore
    }
  }
  
  return null;
}

// Filter results by source
function filterResultsBySource(results: any[], source: 'react' | 'nextjs' | 'tanstack-query'): any[] {
  // URLs can be like /docs/react/... or /ru/docs/react/... or /en/docs/react/...
  // Match: /docs/{source} or /{lang}/docs/{source}
  const patterns = {
    'react': /^(\/[^\/]+)?\/docs\/react/,
    'nextjs': /^(\/[^\/]+)?\/docs\/nextjs/,
    'tanstack-query': /^(\/[^\/]+)?\/docs\/tanstack-query/
  };
  
  const pattern = patterns[source];
  return results.filter(result => {
    const url = result.url;
    if (!url) return false;
    return pattern.test(url);
  });
}

export async function GET(request: Request) {
  const source = getSourceFromRequest(request);
  
  // Call the original GET handler
  const response = await searchAPI.GET(request);
  
  // If we can determine the source, filter results
  if (source) {
    const results = await response.json();
    const filteredResults = filterResultsBySource(results, source);
    return Response.json(filteredResults);
  }
  
  // If source cannot be determined, return all results
  return response;
}

