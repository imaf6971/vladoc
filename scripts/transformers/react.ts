import { TransformConfig, TransformResult, MetaJson } from './types';
import * as path from 'path';

function generateIdFromPath(filePath: string, basePath: string): string {
  const relPath = path.relative(basePath, filePath);
  const basename = path.basename(filePath, path.extname(filePath));
  
  if (basename === 'index') {
    const dirName = path.basename(path.dirname(filePath));
    return dirName;
  }
  
  return basename;
}

function generateOutputPath(filePath: string, sourceDir: string): string {
  const relPath = path.relative(sourceDir, filePath);
  // Change extension from .md to .mdx
  return relPath.replace(/\.md$/, '.mdx');
}

function convertCodeBlockHighlights(content: string): string {
  let result = content;
  
  // React docs use ```lang{N} or ```lang{N-M} syntax for line highlights
  // Shiki expects a space: ```lang {N}
  // Match code blocks like ```typescript{3} or ```js{1,3-5}
  result = result.replace(
    /```(\w+)(\{[^}]+\})/g,
    (_, lang, highlights) => `\`\`\`${lang} ${highlights}`
  );
  
  // React docs sometimes use ``` [[1, 6, "text"], ...] format for highlights
  // This JSON array after backticks is parsed as language, causing errors
  // Convert to plain code block (strip the highlight metadata)
  result = result.replace(
    /```\s*\[\[[\s\S]*?\]\]\n/g,
    '```js\n'
  );
  
  return result;
}

function stripImages(content: string): string {
  let result = content;
  
  // Remove markdown images that reference local paths (/images/, ../images/, etc.)
  result = result.replace(
    /!\[[^\]]*\]\((?:\/|\.\.\/)*images\/[^)]+\)/g,
    ''
  );
  
  // Remove <Image ... /> components
  result = result.replace(
    /<Image\s+[^>]*\/>/g,
    ''
  );
  
  // Remove <YouTubeIframe ... /> components
  result = result.replace(
    /<YouTubeIframe\s+[^>]*\/>/g,
    ''
  );
  
  // Clean up any double blank lines created by removing images
  result = result.replace(/\n{3,}/g, '\n\n');
  
  return result;
}

function moveBadgesOutsideHeadings(content: string): string {
  // Move <CanaryBadge />, etc. from inside headings to after them
  // This prevents issues with TOC generation where components aren't available
  // ### <CanaryBadge /> Title {/*id*/} -> ### Title {/*id*/}\n\n<CanaryBadge />
  
  // Pattern for headings with badges
  const badgePattern = /<(CanaryBadge|ExperimentalBadge|DeprecatedBadge)\s*\/>/g;
  
  return content.replace(
    /^(#{1,6})\s*<(CanaryBadge|ExperimentalBadge|DeprecatedBadge)\s*\/>\s*(.+?)(\s*\{\/\*.*?\*\/\})?\s*$/gm,
    (_, hashes, badge, title, id) => {
      const heading = `${hashes} ${title.trim()}${id || ''}`;
      return `${heading}\n\n<${badge} />`;
    }
  );
}


function fixInternalLinks(content: string): string {
  // Convert absolute internal links to relative
  // /learn/xxx -> ./xxx or ../learn/xxx depending on context
  // /reference/xxx -> ./xxx or ../reference/xxx
  // /blog/xxx -> ./xxx or ../blog/xxx
  // For simplicity, we keep the links relative to the root
  return content
    .replace(/\]\(\/learn\//g, '](/docs/react/learn/')
    .replace(/\]\(\/reference\//g, '](/docs/react/reference/')
    .replace(/\]\(\/blog\//g, '](/docs/react/blog/')
    .replace(/\]\(\/community\//g, '](/docs/react/community/')
    .replace(/\]\(\/errors\//g, '](/docs/react/errors/')
    .replace(/\]\(\/warnings\//g, '](/docs/react/warnings/');
}

// Learn section order based on sidebarLearn.json
const LEARN_SECTION_ORDER = [
  // GET STARTED
  'index', // Quick Start
  'tutorial-tic-tac-toe',
  'thinking-in-react',
  'installation',
  'creating-a-react-app',
  'build-a-react-app-from-scratch',
  'add-react-to-an-existing-project',
  'setup',
  'editor-setup',
  'typescript',
  'react-developer-tools',
  'react-compiler',
  // LEARN REACT - Describing the UI
  'describing-the-ui',
  'your-first-component',
  'importing-and-exporting-components',
  'writing-markup-with-jsx',
  'javascript-in-jsx-with-curly-braces',
  'passing-props-to-a-component',
  'conditional-rendering',
  'rendering-lists',
  'keeping-components-pure',
  'understanding-your-ui-as-a-tree',
  // Adding Interactivity
  'adding-interactivity',
  'responding-to-events',
  'state-a-components-memory',
  'render-and-commit',
  'state-as-a-snapshot',
  'queueing-a-series-of-state-updates',
  'updating-objects-in-state',
  'updating-arrays-in-state',
  // Managing State
  'managing-state',
  'reacting-to-input-with-state',
  'choosing-the-state-structure',
  'sharing-state-between-components',
  'preserving-and-resetting-state',
  'extracting-state-logic-into-a-reducer',
  'passing-data-deeply-with-context',
  'scaling-up-with-reducer-and-context',
  // Escape Hatches
  'escape-hatches',
  'referencing-values-with-refs',
  'manipulating-the-dom-with-refs',
  'synchronizing-with-effects',
  'you-might-not-need-an-effect',
  'lifecycle-of-reactive-effects',
  'separating-events-from-effects',
  'removing-effect-dependencies',
  'reusing-logic-with-custom-hooks',
];

// Community section order based on sidebarCommunity.json
const COMMUNITY_SECTION_ORDER = [
  'index',
  'conferences',
  'meetups',
  'videos',
  'team',
  'docs-contributors',
  'translations',
  'acknowledgements',
  'versioning-policy',
];

export const reactTransformer: TransformConfig = {
  name: 'react',
  sourceDir: 'docs-upstream/react.dev/src/content',
  outputDir: 'content/docs/react',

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
          let value = match[2].replace(/^['"]|['"]$/g, '');
          frontmatter[match[1]] = value;
        }
      }
    }

    const sourceDir = 'docs-upstream/react.dev/src/content';
    const id = generateIdFromPath(filePath, sourceDir);
    const title = (frontmatter.title as string) || id.replace(/-/g, ' ');

    // Transform content
    let transformedContent = body;
    transformedContent = convertCodeBlockHighlights(transformedContent);
    transformedContent = stripImages(transformedContent);
    transformedContent = moveBadgesOutsideHeadings(transformedContent);
    transformedContent = fixInternalLinks(transformedContent);

    // Clean up multiple blank lines
    transformedContent = transformedContent.replace(/\n{3,}/g, '\n\n').trim();

    const result: TransformResult = {
      frontmatter: {
        title,
      },
      content: transformedContent,
      outputPath: generateOutputPath(filePath, sourceDir),
    };

    // Add description if present
    if (frontmatter.description) {
      result.frontmatter.description = frontmatter.description;
    }
    
    // Add author and date for blog posts
    if (frontmatter.author) {
      result.frontmatter.author = frontmatter.author;
    }
    if (frontmatter.date) {
      result.frontmatter.date = frontmatter.date;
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
      
      const basename = path.basename(file, path.extname(file));
      dirGroups.get(dir)!.push(basename);
    }
    
    // Root meta.json
    metas['.'] = {
      title: 'React',
      pages: ['learn', 'reference', 'community', 'blog', 'warnings', 'errors', 'versions'],
    };
    
    // Learn section
    const learnFiles = dirGroups.get('learn') || [];
    const learnPages = LEARN_SECTION_ORDER.filter(page => {
      if (page === 'react-compiler') {
        // Check if react-compiler directory exists
        return dirGroups.has('learn/react-compiler');
      }
      return learnFiles.includes(page);
    });
    
    metas['learn'] = {
      title: 'Learn React',
      pages: learnPages,
      root: true,
      description: 'Learn React fundamentals and best practices',
    };
    
    // Learn/react-compiler subdirectory
    const reactCompilerLearnFiles = dirGroups.get('learn/react-compiler') || [];
    if (reactCompilerLearnFiles.length > 0) {
      metas['learn/react-compiler'] = {
        title: 'React Compiler',
        pages: ['index', 'introduction', 'installation', 'incremental-adoption', 'debugging'].filter(
          p => reactCompilerLearnFiles.includes(p)
        ),
      };
    }
    
    // Reference section - complex nested structure
    metas['reference'] = {
      title: 'API Reference',
      pages: ['react', 'rsc', 'rules', 'react-dom', 'react-compiler', 'eslint-plugin-react-hooks', 'dev-tools'].filter(
        p => dirGroups.has(`reference/${p}`) || dirGroups.get('reference')?.includes(p)
      ),
      root: true,
      description: 'API reference and detailed documentation',
    };
    
    // Reference/react
    const reactRefFiles = dirGroups.get('reference/react') || [];
    if (reactRefFiles.length > 0) {
      // Order: index (overview), hooks, components, apis, legacy
      const hooksOrder = [
        'hooks', 'useActionState', 'useCallback', 'useContext', 'useDebugValue',
        'useDeferredValue', 'useEffect', 'useEffectEvent', 'useId', 'useImperativeHandle',
        'useInsertionEffect', 'useLayoutEffect', 'useMemo', 'useOptimistic', 'useReducer',
        'useRef', 'useState', 'useSyncExternalStore', 'useTransition'
      ];
      const componentsOrder = ['components', 'Fragment', 'Profiler', 'StrictMode', 'Suspense', 'Activity', 'ViewTransition'];
      const apisOrder = [
        'apis', 'act', 'addTransitionType', 'cache', 'cacheSignal', 'captureOwnerStack',
        'createContext', 'lazy', 'memo', 'startTransition', 'use',
        'experimental_taintObjectReference', 'experimental_taintUniqueValue'
      ];
      const legacyOrder = ['legacy', 'Children', 'cloneElement', 'Component', 'createElement', 'createRef', 'forwardRef', 'isValidElement', 'PureComponent'];
      
      const orderedPages = ['index', ...hooksOrder, ...componentsOrder, ...apisOrder, ...legacyOrder]
        .filter(p => reactRefFiles.includes(p));
      
      metas['reference/react'] = {
        title: 'react',
        pages: orderedPages,
      };
    }
    
    // Reference/react-dom
    const reactDomFiles = dirGroups.get('reference/react-dom') || [];
    if (reactDomFiles.length > 0) {
      metas['reference/react-dom'] = {
        title: 'react-dom',
        pages: [
          'index', 'hooks', 'components', 
          'createPortal', 'flushSync',
          'preconnect', 'prefetchDNS', 'preinit', 'preinitModule', 'preload', 'preloadModule',
          'client', 'server', 'static'
        ].filter(p => reactDomFiles.includes(p) || dirGroups.has(`reference/react-dom/${p}`)),
      };
    }
    
    // Reference/react-dom subdirectories
    for (const subDir of ['hooks', 'components', 'client', 'server', 'static']) {
      const subDirFiles = dirGroups.get(`reference/react-dom/${subDir}`) || [];
      if (subDirFiles.length > 0) {
        const titleMap: Record<string, string> = {
          hooks: 'Hooks',
          components: 'Components',
          client: 'Client APIs',
          server: 'Server APIs',
          static: 'Static APIs',
        };
        metas[`reference/react-dom/${subDir}`] = {
          title: titleMap[subDir] || subDir,
          pages: subDirFiles.filter(f => f !== 'index').sort(),
        };
      }
    }
    
    // Reference/react-compiler
    const reactCompilerRefFiles = dirGroups.get('reference/react-compiler') || [];
    if (reactCompilerRefFiles.length > 0) {
      metas['reference/react-compiler'] = {
        title: 'React Compiler',
        pages: [
          'configuration', 'compilationMode', 'gating', 'logger', 'panicThreshold', 'target',
          'directives', 'compiling-libraries'
        ].filter(p => reactCompilerRefFiles.includes(p) || dirGroups.has(`reference/react-compiler/${p}`)),
      };
    }
    
    // Reference/react-compiler/directives
    const directivesFiles = dirGroups.get('reference/react-compiler/directives') || [];
    if (directivesFiles.length > 0) {
      metas['reference/react-compiler/directives'] = {
        title: 'Directives',
        pages: directivesFiles.filter(f => f !== 'index').sort(),
      };
    }
    
    // Reference/rsc
    const rscFiles = dirGroups.get('reference/rsc') || [];
    if (rscFiles.length > 0) {
      metas['reference/rsc'] = {
        title: 'React Server Components',
        pages: ['server-components', 'server-functions', 'directives', 'use-client', 'use-server']
          .filter(p => rscFiles.includes(p)),
      };
    }
    
    // Reference/rules
    const rulesFiles = dirGroups.get('reference/rules') || [];
    if (rulesFiles.length > 0) {
      metas['reference/rules'] = {
        title: 'Rules of React',
        pages: ['index', 'components-and-hooks-must-be-pure', 'react-calls-components-and-hooks', 'rules-of-hooks']
          .filter(p => rulesFiles.includes(p)),
      };
    }
    
    // Reference/eslint-plugin-react-hooks
    const eslintFiles = dirGroups.get('reference/eslint-plugin-react-hooks') || [];
    if (eslintFiles.length > 0 || dirGroups.has('reference/eslint-plugin-react-hooks/lints')) {
      metas['reference/eslint-plugin-react-hooks'] = {
        title: 'eslint-plugin-react-hooks',
        pages: ['index', 'lints'].filter(p => eslintFiles.includes(p) || dirGroups.has(`reference/eslint-plugin-react-hooks/${p}`)),
      };
    }
    
    // Reference/eslint-plugin-react-hooks/lints
    const lintsFiles = dirGroups.get('reference/eslint-plugin-react-hooks/lints') || [];
    if (lintsFiles.length > 0) {
      metas['reference/eslint-plugin-react-hooks/lints'] = {
        title: 'Lints',
        pages: lintsFiles.filter(f => f !== 'index').sort(),
      };
    }
    
    // Reference/dev-tools
    const devToolsFiles = dirGroups.get('reference/dev-tools') || [];
    if (devToolsFiles.length > 0) {
      metas['reference/dev-tools'] = {
        title: 'React DevTools',
        pages: devToolsFiles.filter(f => f !== 'index').sort(),
      };
    }
    
    // Community section
    const communityFiles = dirGroups.get('community') || [];
    if (communityFiles.length > 0) {
      metas['community'] = {
        title: 'Community',
        pages: COMMUNITY_SECTION_ORDER.filter(p => communityFiles.includes(p)),
        root: true,
        description: 'React community resources',
      };
    }
    
    // Blog section - collect all blog posts and order by date (newest first)
    const blogPosts: { dir: string; files: string[] }[] = [];
    for (const [dir, files] of dirGroups) {
      if (dir.startsWith('blog/') && dir !== 'blog') {
        // Check if this is a date directory (e.g., blog/2024/12/05)
        const match = dir.match(/^blog\/(\d{4})\/(\d{2})\/(\d{2})$/);
        if (match) {
          blogPosts.push({ dir, files });
        }
      }
    }
    
    // Sort blog posts by date (newest first)
    blogPosts.sort((a, b) => {
      const dateA = a.dir.replace('blog/', '').replace(/\//g, '');
      const dateB = b.dir.replace('blog/', '').replace(/\//g, '');
      return dateB.localeCompare(dateA);
    });
    
    // Generate blog meta
    const blogPages = ['index'];
    
    for (const { dir } of blogPosts) {
      // Convert blog/2024/12/05 to 2024/12/05
      const datePath = dir.replace('blog/', '');
      blogPages.push(datePath);
    }
    
    metas['blog'] = {
      title: 'Blog',
      pages: blogPages,
      root: true,
      description: 'React blog posts and announcements',
    };
    
    // Generate meta.json for each blog date directory
    for (const { dir, files } of blogPosts) {
      // Get the slug from the files (e.g., react-19)
      const slugs = files.filter(f => f !== 'index');
      if (slugs.length > 0) {
        metas[dir] = {
          pages: slugs,
        };
      }
    }
    
    // Warnings section
    const warningsFiles = dirGroups.get('warnings') || [];
    if (warningsFiles.length > 0) {
      metas['warnings'] = {
        title: 'Warnings',
        pages: warningsFiles.filter(f => f !== 'index').sort(),
      };
    }
    
    // Errors section
    const errorsFiles = dirGroups.get('errors') || [];
    if (errorsFiles.length > 0) {
      metas['errors'] = {
        title: 'Errors',
        pages: ['index', 'generic', ...errorsFiles.filter(f => f !== 'index' && f !== 'generic').sort()],
      };
    }

    return metas;
  },
};

