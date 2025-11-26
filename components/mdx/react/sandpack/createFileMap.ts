import type { SandpackFile } from '@codesandbox/sandpack-react';
import type { ReactElement, ReactNode } from 'react';
import { Children, isValidElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';

export const AppJSPath = `/src/App.js`;
export const StylesCSSPath = `/src/styles.css`;
export const SUPPORTED_FILES = [AppJSPath, StylesCSSPath];

/**
 * Tokenize meta attributes while ignoring brace-wrapped metadata (e.g. {expectedErrors: …}).
 */
function splitMeta(meta: string): string[] {
  const tokens: string[] = [];
  let current = '';
  let depth = 0;
  const trimmed = meta.trim();

  for (let ii = 0; ii < trimmed.length; ii++) {
    const char = trimmed[ii];

    if (char === '{') {
      if (depth === 0 && current) {
        tokens.push(current);
        current = '';
      }
      depth += 1;
      continue;
    }

    if (char === '}') {
      if (depth > 0) {
        depth -= 1;
      }
      if (depth === 0) {
        current = '';
      }
      if (depth < 0) {
        throw new Error(`Unexpected closing brace in meta: ${meta}`);
      }
      continue;
    }

    if (depth > 0) {
      continue;
    }

    if (/\s/.test(char)) {
      if (current) {
        tokens.push(current);
        current = '';
      }
      continue;
    }

    current += char;
  }

  if (current) {
    tokens.push(current);
  }

  if (depth !== 0) {
    throw new Error(`Unclosed brace in meta: ${meta}`);
  }

  return tokens;
}

/**
 * Get the type name of a React element
 */
function getTypeName(element: ReactElement): string {
  const type = element.type;
  if (typeof type === 'string') return type;
  
  const typeObj = type as { mdxName?: string; displayName?: string; name?: string };
  return typeObj?.mdxName || typeObj?.displayName || typeObj?.name || '';
}

/**
 * Extract text content from React nodes by rendering to HTML and stripping tags
 * This handles Shiki-highlighted code correctly by using the same approach as DOM textContent
 */
function extractTextContent(node: ReactNode): string {
  if (typeof node === 'string') return node;
  if (typeof node === 'number') return String(node);
  if (!node) return '';
  
  // For React elements, render to HTML and strip tags to get text content
  if (isValidElement(node)) {
    try {
      const html = renderToStaticMarkup(node as ReactElement);
      // Strip HTML tags and decode entities
      return html
        .replace(/<[^>]*>/g, '') // Remove HTML tags
        .replace(/&lt;/g, '<')
        .replace(/&gt;/g, '>')
        .replace(/&amp;/g, '&')
        .replace(/&quot;/g, '"')
        .replace(/&#39;/g, "'")
        .replace(/&nbsp;/g, ' ');
    } catch {
      // Fallback to recursive extraction if renderToStaticMarkup fails
      const props = node.props as Record<string, unknown>;
      return extractTextContent(props.children as ReactNode);
    }
  }
  
  if (Array.isArray(node)) {
    return node.map(extractTextContent).join('');
  }
  
  // Handle other iterable objects (like React's internal types)
  if (typeof node === 'object' && node !== null) {
    if (Symbol.iterator in node) {
      const arr = Array.from(node as Iterable<ReactNode>);
      return arr.map(extractTextContent).join('');
    }
  }
  
  return '';
}

interface CodeBlockInfo {
  code: string;
  language?: string;
  meta?: string;
}

/**
 * Extract code info from a code element (the innermost element with the actual code)
 */
function extractFromCodeElement(element: ReactElement): CodeBlockInfo | null {
  const props = element.props as Record<string, unknown>;
  const typeName = getTypeName(element);
  
  if (typeName === 'code' || element.type === 'code') {
    const className = (props.className || '') as string;
    const langMatch = className.match(/language-(\w+)/);
    
    // Use renderToStaticMarkup for the entire code element to get accurate text
    let code = '';
    try {
      const html = renderToStaticMarkup(element);
      // Strip HTML tags and decode entities
      code = html
        .replace(/<[^>]*>/g, '') // Remove HTML tags
        .replace(/&lt;/g, '<')
        .replace(/&gt;/g, '>')
        .replace(/&amp;/g, '&')
        .replace(/&quot;/g, '"')
        .replace(/&#39;/g, "'")
        .replace(/&nbsp;/g, ' ');
    } catch {
      // Fallback to extractTextContent if renderToStaticMarkup fails
      code = extractTextContent(props.children as ReactNode);
    }
    
    if (code) {
      return {
        code,
        language: langMatch ? langMatch[1] : undefined,
        meta: (props.meta || '') as string,
      };
    }
  }
  
  return null;
}

/**
 * Recursively search for code element in children
 */
function findCodeElement(node: ReactNode): CodeBlockInfo | null {
  if (!node) return null;
  
  if (Array.isArray(node)) {
    for (const child of node) {
      const result = findCodeElement(child);
      if (result) return result;
    }
    return null;
  }
  
  if (isValidElement(node)) {
    // Try to extract from this element if it's a code element
    const codeInfo = extractFromCodeElement(node as ReactElement);
    if (codeInfo) return codeInfo;
    
    // Otherwise search in children
    const props = node.props as Record<string, unknown>;
    return findCodeElement(props.children as ReactNode);
  }
  
  return null;
}

/**
 * Extract code from various code block formats:
 * - React docs format: pre > code with className
 * - Fumadocs format: CodeBlock > Pre > ... > code
 * - Direct code element
 */
function extractCodeBlock(element: ReactElement): CodeBlockInfo | null {
  const props = element.props as Record<string, unknown>;
  const typeName = getTypeName(element);
  
  // Handle pre element directly (React docs format)
  if (typeName === 'pre' || element.type === 'pre') {
    // Look for code element inside
    return findCodeElement(props.children as ReactNode);
  }

  // Handle fumadocs CodeBlock or figure wrapper
  if (typeName === 'CodeBlock' || typeName === 'figure' || typeName === 'Pre') {
    // Look for code element inside
    return findCodeElement(props.children as ReactNode);
  }
  
  // Try direct children search for any element
  return findCodeElement(props.children as ReactNode);
}

/**
 * Check if an element is potentially a code block wrapper
 */
function isCodeBlockElement(element: ReactElement): boolean {
  const typeName = getTypeName(element);
  
  return typeName === 'pre' || 
         element.type === 'pre' || 
         typeName === 'CodeBlock' || 
         typeName === 'figure' ||
         typeName === 'Pre';
}

export const createFileMap = (codeSnippets: ReactElement[]): Record<string, SandpackFile> => {
  const result: Record<string, SandpackFile> = {};
  
  for (const snippet of codeSnippets) {
    if (!isValidElement(snippet)) continue;
    
    // Skip non-code-block elements
    if (!isCodeBlockElement(snippet)) {
      // But still try to extract code from any element
      const codeInfo = extractCodeBlock(snippet);
      if (codeInfo && codeInfo.code) {
        let filePath: string | undefined;
        const lang = codeInfo.language;
        if (lang === 'js' || lang === 'jsx' || lang === 'javascript') {
          filePath = AppJSPath;
        } else if (lang === 'css') {
          filePath = StylesCSSPath;
        } else if (lang === 'ts' || lang === 'tsx' || lang === 'typescript') {
          filePath = '/src/App.tsx';
        } else {
          filePath = AppJSPath;
        }
        
        if (!result[filePath]) {
          result[filePath] = {
            code: codeInfo.code,
            hidden: false,
            active: false,
          };
        }
      }
      continue;
    }
    
    const codeInfo = extractCodeBlock(snippet);
    if (!codeInfo || !codeInfo.code) continue;
    
    let filePath: string | undefined;
    let fileHidden = false;
    let fileActive = false;
    
    // Parse meta for file info
    if (codeInfo.meta) {
      const tokens = splitMeta(codeInfo.meta);
      const name = tokens.find(
        (token) => token.includes('/') || token.includes('.')
      );
      if (name) {
        filePath = name.startsWith('/') ? name : `/${name}`;
      }
      if (tokens.includes('hidden')) {
        fileHidden = true;
      }
      if (tokens.includes('active')) {
        fileActive = true;
      }
    }
    
    // Determine file path from language if not specified
    if (!filePath) {
      const lang = codeInfo.language;
      if (lang === 'js' || lang === 'jsx' || lang === 'javascript') {
        filePath = AppJSPath;
      } else if (lang === 'css') {
        filePath = StylesCSSPath;
      } else if (lang === 'ts' || lang === 'tsx' || lang === 'typescript') {
        filePath = '/src/App.tsx';
      } else {
        // Default to App.js for unknown languages
        filePath = AppJSPath;
      }
    }
    
    // Skip if file already exists
    if (result[filePath]) {
      console.warn(`File ${filePath} was defined multiple times. Using first definition.`);
      continue;
    }
    
    result[filePath] = {
      code: codeInfo.code,
      hidden: fileHidden,
      active: fileActive,
    };
  }
  
  return result;
};
