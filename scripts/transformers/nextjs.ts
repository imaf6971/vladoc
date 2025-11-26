import { TransformConfig, TransformResult, MetaJson } from './types';
import * as path from 'path';

// Custom Next.js components to handle
const CONDITIONAL_COMPONENTS = ['AppOnly', 'PagesOnly'];

function stripConditionalComponents(content: string): string {
  let result = content;

  // For now, keep AppOnly content and remove PagesOnly content
  // This prioritizes App Router documentation

  // Remove PagesOnly sections entirely
  result = result.replace(/<PagesOnly>[\s\S]*?<\/PagesOnly>/g, '');

  // Keep AppOnly content but remove the tags
  result = result.replace(/<AppOnly>/g, '');
  result = result.replace(/<\/AppOnly>/g, '');

  return result;
}

function convertCodeBlocks(content: string): string {
  // Convert Next.js code blocks with metadata to standard markdown
  // Examples:
  // ```tsx filename="app/page.tsx" switcher
  // ```bash package="pnpm"
  // Keep only the language identifier, remove everything else

  return content.replace(
    /```(\w+)[^\n]*\n/g,
    (match, lang) => {
      return `\`\`\`${lang}\n`;
    }
  );
}

function stripImages(content: string): string {
  // Remove Next.js Image components entirely (we don't have the image files)
  // Handle various attribute orderings
  let result = content.replace(
    /<Image\s+[^>]*\/>/g,
    ''
  );

  // Also remove markdown images that reference /docs/ paths (Next.js docs images)
  result = result.replace(
    /!\[[^\]]*\]\(\/docs\/[^)]+\)/g,
    ''
  );

  // Remove external image URLs (like Vercel assets that might be unavailable)
  result = result.replace(
    /!\[[^\]]*\]\(https?:\/\/[^)]+\)/g,
    ''
  );

  return result;
}

function fixRelativeLinks(content: string): string {
  // Fix internal documentation links
  return content
    .replace(/\]\(\/docs\/app\//g, '](./app/')
    .replace(/\]\(\/docs\/pages\//g, '](./pages/')
    .replace(/\]\(\/docs\/architecture\//g, '](./architecture/')
    .replace(/\]\(\/docs\/community\//g, '](./community/');
}

function removeNumberPrefix(name: string): string {
  // Remove numeric prefixes like "01-", "02-" from folder/file names
  return name.replace(/^\d+-/, '');
}

function generateIdFromPath(filePath: string): string {
  const basename = path.basename(filePath, path.extname(filePath));
  const cleanName = removeNumberPrefix(basename);
  return cleanName === 'index' ? removeNumberPrefix(path.basename(path.dirname(filePath))) : cleanName;
}

function generateOutputPath(filePath: string, sourceDir: string): string {
  // Convert numbered paths to clean paths
  const relPath = path.relative(sourceDir, filePath);
  const parts = relPath.split(path.sep);
  const cleanParts = parts.map(removeNumberPrefix);
  
  // Change extension from .mdx to .md
  const lastPart = cleanParts[cleanParts.length - 1];
  if (lastPart.endsWith('.mdx')) {
    cleanParts[cleanParts.length - 1] = lastPart.replace('.mdx', '.md');
  }

  return cleanParts.join(path.sep);
}

export const nextjsTransformer: TransformConfig = {
  name: 'nextjs',
  sourceDir: 'docs-upstream/next.js/docs',
  outputDir: 'content/docs/nextjs',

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

    // Generate id from file path
    const id = generateIdFromPath(filePath);
    const title = (frontmatter.title as string) || id.replace(/-/g, ' ');
    const description = frontmatter.description as string | undefined;

    // Transform content
    let transformedContent = body;
    transformedContent = stripConditionalComponents(transformedContent);
    transformedContent = convertCodeBlocks(transformedContent);
    transformedContent = stripImages(transformedContent);
    transformedContent = fixRelativeLinks(transformedContent);

    // Remove JSX comments
    transformedContent = transformedContent.replace(/\{\/\*[\s\S]*?\*\/\}/g, '');

    // Clean up multiple blank lines
    transformedContent = transformedContent.replace(/\n{3,}/g, '\n\n').trim();

    const result: TransformResult = {
      frontmatter: {
        id,
        title,
      },
      content: transformedContent,
      outputPath: generateOutputPath(filePath, 'docs-upstream/next.js/docs'),
    };
    
    if (description) {
      result.frontmatter.description = description;
    }
    
    return result;
  },

  generateMeta(files: string[], sourceDir: string): Record<string, MetaJson> {
    const metas: Record<string, MetaJson> = {};

    // Group files by directory
    const dirGroups = new Map<string, { original: string; clean: string }[]>();

    for (const file of files) {
      const relPath = path.relative(sourceDir, file);
      const dir = path.dirname(relPath);
      const cleanDir = dir.split(path.sep).map(removeNumberPrefix).join(path.sep);

      if (!dirGroups.has(cleanDir)) {
        dirGroups.set(cleanDir, []);
      }

      const basename = path.basename(file, path.extname(file));
      dirGroups.get(cleanDir)!.push({
        original: basename,
        clean: removeNumberPrefix(basename),
      });
    }

    // Generate meta.json for each directory
    for (const [dir, fileInfos] of dirGroups) {
      const dirName = dir === '.' ? 'nextjs' : path.basename(dir);
      const title = dirName.replace(/-/g, ' ');

      // Sort files by original name (which has numeric prefix), then use clean names
      const sortedFiles = fileInfos
        .sort((a, b) => {
          if (a.clean === 'index') return -1;
          if (b.clean === 'index') return 1;
          return a.original.localeCompare(b.original);
        })
        .map(f => f.clean);

      metas[dir] = {
        title: title.charAt(0).toUpperCase() + title.slice(1),
        pages: sortedFiles.filter(f => f !== 'index'),
      };
    }

    return metas;
  },
};

