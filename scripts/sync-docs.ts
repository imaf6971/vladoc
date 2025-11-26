#!/usr/bin/env tsx

import * as fs from 'fs';
import * as path from 'path';
import { glob } from 'glob';
import matter from 'gray-matter';
import { TransformConfig, MetaJson } from './transformers/types';
import { reactTransformer } from './transformers/react';
import { nextjsTransformer } from './transformers/nextjs';
import { tanstackQueryTransformer } from './transformers/tanstack-query';

const ROOT_DIR = path.resolve(__dirname, '..');

const transformers: TransformConfig[] = [
  reactTransformer,
  nextjsTransformer,
  tanstackQueryTransformer,
];

async function syncDocs(transformerNames?: string[]): Promise<void> {
  const selectedTransformers = transformerNames?.length
    ? transformers.filter(t => transformerNames.includes(t.name))
    : transformers;

  if (selectedTransformers.length === 0) {
    console.error('No transformers selected');
    process.exit(1);
  }

  for (const transformer of selectedTransformers) {
    console.log(`\n📚 Syncing ${transformer.name} docs...`);
    await processTransformer(transformer);
  }

  console.log('\n✅ Docs sync complete!');
}

async function processTransformer(transformer: TransformConfig): Promise<void> {
  const sourceDir = path.join(ROOT_DIR, transformer.sourceDir);
  const outputDir = path.join(ROOT_DIR, transformer.outputDir);

  // Check if source directory exists
  if (!fs.existsSync(sourceDir)) {
    console.error(`  ❌ Source directory not found: ${sourceDir}`);
    console.error('  Run: git submodule update --init --recursive');
    return;
  }

  // Clean output directory
  if (fs.existsSync(outputDir)) {
    fs.rmSync(outputDir, { recursive: true });
  }
  fs.mkdirSync(outputDir, { recursive: true });

  // Find all markdown files
  const pattern = path.join(sourceDir, '**/*.{md,mdx}');
  const files = await glob(pattern, { nodir: true });

  console.log(`  Found ${files.length} files`);

  // Process each file
  let successCount = 0;
  let errorCount = 0;

  for (const file of files) {
    try {
      await processFile(file, transformer, sourceDir, outputDir);
      successCount++;
    } catch (error) {
      console.error(`  ❌ Error processing ${file}:`, error);
      errorCount++;
    }
  }

  // Generate meta.json files
  if (transformer.generateMeta) {
    console.log('  Generating meta.json files...');
    const metas = transformer.generateMeta(files, sourceDir);
    
    for (const [dir, meta] of Object.entries(metas)) {
      const metaPath = path.join(outputDir, dir, 'meta.json');
      fs.mkdirSync(path.dirname(metaPath), { recursive: true });
      fs.writeFileSync(metaPath, JSON.stringify(meta, null, 2) + '\n');
    }
  }

  console.log(`  ✓ Processed ${successCount} files, ${errorCount} errors`);
}

async function processFile(
  filePath: string,
  transformer: TransformConfig,
  sourceDir: string,
  outputDir: string
): Promise<void> {
  // Read file content
  const content = fs.readFileSync(filePath, 'utf-8');

  // Transform content
  const result = transformer.transform(content, filePath);

  // Determine output path
  let relPath: string;
  if (result.outputPath) {
    relPath = result.outputPath;
  } else {
    relPath = path.relative(sourceDir, filePath);
  }

  // Apply output extension if specified
  if (transformer.outputExtension) {
    const ext = path.extname(relPath);
    if (ext === '.md' || ext === '.mdx') {
      relPath = relPath.slice(0, -ext.length) + transformer.outputExtension;
    }
  }

  const outputPath = path.join(outputDir, relPath);

  // Create directory if needed
  fs.mkdirSync(path.dirname(outputPath), { recursive: true });

  // Build final content with frontmatter
  const finalContent = matter.stringify(result.content, result.frontmatter);

  // Write file
  fs.writeFileSync(outputPath, finalContent);
}

// CLI handling
const args = process.argv.slice(2);

if (args.includes('--help') || args.includes('-h')) {
  console.log(`
Usage: tsx scripts/sync-docs.ts [options] [transformer names...]

Options:
  --help, -h     Show this help message
  --list, -l     List available transformers

Transformers:
  react          Sync React documentation
  nextjs         Sync Next.js documentation
  tanstack-query Sync TanStack Query documentation

Examples:
  tsx scripts/sync-docs.ts                    # Sync all docs
  tsx scripts/sync-docs.ts react              # Sync only React docs
  tsx scripts/sync-docs.ts react nextjs       # Sync React and Next.js docs
`);
  process.exit(0);
}

if (args.includes('--list') || args.includes('-l')) {
  console.log('Available transformers:');
  for (const t of transformers) {
    console.log(`  - ${t.name}`);
  }
  process.exit(0);
}

const transformerNames = args.filter(a => !a.startsWith('-'));
syncDocs(transformerNames.length > 0 ? transformerNames : undefined);


