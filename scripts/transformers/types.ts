export interface TransformConfig {
  name: string;
  sourceDir: string;
  outputDir: string;
  /** Output file extension, defaults to preserving source extension */
  outputExtension?: '.md' | '.mdx';
  transform: (content: string, filePath: string) => TransformResult;
  generateMeta?: (files: string[], sourceDir: string) => Record<string, MetaJson>;
}

export interface TransformResult {
  frontmatter: Record<string, unknown>;
  content: string;
  outputPath?: string; // Override output path if needed
}

export interface MetaJson {
  title?: string;
  description?: string;
  root?: boolean;
  pages?: string[];
}


