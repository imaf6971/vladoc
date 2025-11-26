import { TransformConfig, TransformResult, MetaJson } from './types';
import * as path from 'path';
import * as fs from 'fs';

function fixRelativeLinks(content: string): string {
  // Fix relative links within tanstack-query docs
  return content
    .replace(/\]\(\.\.\/installation\.md\)/g, '](./installation.md)')
    .replace(/\]\(\.\.\/reference\//g, '](./reference/')
    .replace(/\]\(\.\.\/guides\//g, '](./guides/')
    .replace(/\]\(\.\.\/plugins\//g, '](./plugins/');
}

function removeHiddenComments(content: string): string {
  // Remove [//]: # 'comment' style hidden comments
  return content.replace(/\[\/\/\]: # ['"][^'"]*['"]\n?/g, '');
}

interface LinkReferences {
  ghRepos: Map<string, string>; // key (e.g., 'react-query') -> repo (e.g., 'tannerlinsley/react-query')
  bpPackages: Map<string, string>; // key -> package name
}

function parseComparisonLinkReferences(content: string): LinkReferences {
  const ghRepos = new Map<string, string>();
  const bpPackages = new Map<string, string>();

  // Parse GitHub repo links: [gh-X]: https://github.com/OWNER/REPO
  const ghPattern = /\[gh-([^\]]+)\]:\s*https:\/\/github\.com\/([^\s]+)/g;
  let match;
  while ((match = ghPattern.exec(content)) !== null) {
    ghRepos.set(match[1], match[2]);
  }

  // Parse bundlephobia links: [bpl-X]: https://bundlephobia.com/...?p=PACKAGE or /package/PACKAGE
  const bplPattern = /\[bpl-([^\]]+)\]:\s*https:\/\/bundlephobia\.com\/(?:result\?p=|package\/)([^\s]+)/g;
  while ((match = bplPattern.exec(content)) !== null) {
    bpPackages.set(match[1], decodeURIComponent(match[2]));
  }

  return { ghRepos, bpPackages };
}

function transformComparisonBadges(content: string): string {
  const refs = parseComparisonLinkReferences(content);
  let result = content;

  // Replace GitHub stars badges: [![][stars-X]][gh-X] -> <GitHubStars repo="..." />
  for (const [key, repo] of refs.ghRepos) {
    // Match patterns like [![][stars-react-query]][gh-react-query]
    const badgePattern = new RegExp(
      `\\[!\\[\\]\\[stars-${escapeRegExp(key)}\\]\\]\\[gh-${escapeRegExp(key)}\\]`,
      'g'
    );
    result = result.replace(badgePattern, `<GitHubStars repo="${repo}" />`);
  }

  // Replace bundle size badges: [![][bp-X]][bpl-X] -> <BundleSize package="..." />
  for (const [key, pkg] of refs.bpPackages) {
    // Match patterns like [![][bp-react-query]][bpl-react-query]
    const badgePattern = new RegExp(
      `\\[!\\[\\]\\[bp-${escapeRegExp(key)}\\]\\]\\[bpl-${escapeRegExp(key)}\\]`,
      'g'
    );
    result = result.replace(badgePattern, `<BundleSize package="${pkg}" />`);
  }

  // Remove link reference definitions for stars, gh, bp, and bpl
  result = result.replace(/^\[stars-[^\]]+\]:\s*https:\/\/[^\n]+\n?/gm, '');
  result = result.replace(/^\[gh-[^\]]+\]:\s*https:\/\/[^\n]+\n?/gm, '');
  result = result.replace(/^\[bp-[^\]]+\]:\s*https:\/\/[^\n]+\n?/gm, '');
  result = result.replace(/^\[bpl-[^\]]+\]:\s*https:\/\/[^\n]+\n?/gm, '');

  return result;
}

function escapeRegExp(string: string): string {
  return string.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function generateIdFromPath(filePath: string): string {
  const basename = path.basename(filePath, path.extname(filePath));
  // Handle overview.md -> tanstack-query id
  if (basename === 'overview') return 'tanstack-query';
  return basename === 'index' ? path.basename(path.dirname(filePath)) : basename;
}

export const tanstackQueryTransformer: TransformConfig = {
  name: 'tanstack-query',
  sourceDir: 'docs-upstream/tanstack-query/docs/framework/react',
  outputDir: 'content/docs/tanstack-query',

  transform(content: string, filePath: string): TransformResult {
    // Extract existing frontmatter
    const frontmatterMatch = content.match(/^---\n([\s\S]*?)\n---\n([\s\S]*)$/);

    let frontmatter: Record<string, unknown> = {};
    let body = content;

    if (frontmatterMatch) {
      const fmContent = frontmatterMatch[1];
      body = frontmatterMatch[2];

      // Simple YAML parsing
      for (const line of fmContent.split('\n')) {
        const match = line.match(/^(\w+):\s*(.*)$/);
        if (match) {
          frontmatter[match[1]] = match[2].replace(/^['"]|['"]$/g, '');
        }
      }
    }

    // TanStack Query docs already have id and title in frontmatter
    const basename = path.basename(filePath, path.extname(filePath));
    const isOverview = basename === 'overview';
    const isComparison = basename === 'comparison';
    
    // For overview.md, use special id and title
    const id = isOverview ? 'tanstack-query' : ((frontmatter.id as string) || generateIdFromPath(filePath));
    
    // For comparison page, extract "Comparison" as title and the rest as description
    let title: string;
    let comparisonDescription: string | undefined;
    if (isComparison && typeof frontmatter.title === 'string') {
      const titleParts = frontmatter.title.split(' | ');
      title = titleParts[0] || 'Comparison';
      comparisonDescription = titleParts[1];
    } else {
      title = isOverview ? 'TanStack Query' : ((frontmatter.title as string) || id.replace(/-/g, ' '));
    }

    // Transform content
    let transformedContent = body;
    transformedContent = fixRelativeLinks(transformedContent);
    transformedContent = removeHiddenComments(transformedContent);

    // Transform comparison page badges to MDX components
    if (basename === 'comparison') {
      transformedContent = transformComparisonBadges(transformedContent);
    }

    // Clean up multiple blank lines
    transformedContent = transformedContent.replace(/\n{3,}/g, '\n\n').trim();

    const result: TransformResult = {
      frontmatter: {
        id,
        title,
      },
      content: transformedContent,
    };
    
    // Rename overview.md to index.md
    if (isOverview) {
      result.outputPath = 'index.md';
    }
    
    // comparison.md needs to be .mdx for JSX components to work
    if (basename === 'comparison') {
      result.outputPath = 'comparison.mdx';
    }
    
    if (comparisonDescription) {
      result.frontmatter.description = comparisonDescription;
    } else if (frontmatter.description) {
      result.frontmatter.description = frontmatter.description;
    }
    
    return result;
  },

  generateMeta(files: string[], sourceDir: string): Record<string, MetaJson> {
    const metas: Record<string, MetaJson> = {};

    // Group files by directory
    const dirGroups = new Map<string, string[]>();

    for (const file of files) {
      const relPath = path.relative(sourceDir, file);
      const dir = path.dirname(relPath);
      
      if (!dirGroups.has(dir)) {
        dirGroups.set(dir, []);
      }
      
      let basename = path.basename(file, path.extname(file));
      // Rename overview to index in meta tracking
      if (basename === 'overview') basename = 'index';
      
      dirGroups.get(dir)!.push(basename);
    }

    // Get files from each directory
    const rootFiles = dirGroups.get('.') || [];
    const guidesFiles = (dirGroups.get('guides') || []).filter(f => f !== 'index').sort();
    const pluginsFiles = (dirGroups.get('plugins') || []).filter(f => f !== 'index').sort();
    const referenceFiles = (dirGroups.get('reference') || []).filter(f => f !== 'index').sort();
    
    // Build flat structure with separators
    const rootPages: string[] = [];
    
    // Add root files in specific order
    const rootOrder = ['installation', 'quick-start', 'typescript', 'devtools', 'graphql', 'react-native', 'comparison'];
    for (const item of rootOrder) {
      if (rootFiles.includes(item)) {
        rootPages.push(item);
      }
    }
    
    // Add any remaining root files
    for (const file of rootFiles) {
      if (file !== 'index' && !rootPages.includes(file)) {
        rootPages.push(file);
      }
    }
    
    // Add Guides section
    if (guidesFiles.length > 0) {
      rootPages.push('---Guides---');
      for (const file of guidesFiles) {
        rootPages.push(`guides/${file}`);
      }
    }
    
    // Add Plugins section
    if (pluginsFiles.length > 0) {
      rootPages.push('---Plugins---');
      for (const file of pluginsFiles) {
        rootPages.push(`plugins/${file}`);
      }
    }
    
    // Add Reference section
    if (referenceFiles.length > 0) {
      rootPages.push('---Reference---');
      for (const file of referenceFiles) {
        rootPages.push(`reference/${file}`);
      }
    }

    metas['.'] = {
      title: 'TanStack Query',
      pages: rootPages,
    };

    // Don't generate meta.json for subdirectories - they're flattened into root

    return metas;
  },
};

