'use client';

import { memo, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import {
  useSandpack,
  useActiveCode,
  SandpackCodeEditor,
  SandpackLayout,
} from '@codesandbox/sandpack-react';

import { NavigationBar } from './NavigationBar';
import { Preview, type LintDiagnostic } from './Preview';

export const CustomPreset = memo(function CustomPreset({
  providedFiles,
}: {
  providedFiles: Array<string>;
}) {
  // Simple linting - no complex ESLint integration to avoid bundle size
  const lintErrors: LintDiagnostic = [];
  const lintExtensions: unknown[] = [];
  
  const { sandpack } = useSandpack();
  const { code } = useActiveCode();
  const { activeFile } = sandpack;
  const lineCountRef = useRef<{ [key: string]: number }>({});
  if (!lineCountRef.current[activeFile] && code) {
    lineCountRef.current[activeFile] = code.split('\n').length;
  }
  const lineCount = lineCountRef.current[activeFile] || 0;
  const isExpandable = lineCount > 16;
  return (
    <SandboxShell
      providedFiles={providedFiles}
      lintErrors={lintErrors}
      lintExtensions={lintExtensions}
      isExpandable={isExpandable}
    />
  );
});

const SandboxShell = memo(function SandboxShell({
  providedFiles,
  lintErrors,
  lintExtensions,
  isExpandable,
}: {
  providedFiles: Array<string>;
  lintErrors: LintDiagnostic;
  lintExtensions: unknown[];
  isExpandable: boolean;
}) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [isExpanded, setIsExpanded] = useState(false);
  return (
    <>
      <div
        className="shadow-lg dark:shadow-lg rounded-lg"
        ref={containerRef}
        style={{
          contain: 'content',
        }}>
        <NavigationBar providedFiles={providedFiles} />
        <SandpackLayout
          className={`${
            !(isExpandable || isExpanded) ? 'rounded-b-lg overflow-hidden' : ''
          } ${isExpanded ? 'sp-layout-expanded' : ''}`}>
          <Editor lintExtensions={lintExtensions} />
          <Preview
            className="order-last xl:order-2"
            isExpanded={isExpanded}
            lintErrors={lintErrors}
          />
          {(isExpandable || isExpanded) && (
            <button
              translate="yes"
              className="sandpack-expand flex text-base justify-between border-t border-fd-border bg-fd-muted dark:bg-fd-card items-center z-10 p-1 w-full order-2 xl:order-last relative top-0"
              onClick={() => {
                const nextIsExpanded = !isExpanded;
                flushSync(() => {
                  setIsExpanded(nextIsExpanded);
                });
                if (!nextIsExpanded && containerRef.current !== null) {
                  if ('scrollIntoViewIfNeeded' in containerRef.current) {
                    (containerRef.current as HTMLElement & { scrollIntoViewIfNeeded: () => void }).scrollIntoViewIfNeeded();
                  } else {
                    containerRef.current.scrollIntoView({
                      block: 'nearest',
                      inline: 'nearest',
                    });
                  }
                }
              }}>
              <span className="flex p-2 focus:outline-none text-fd-foreground leading-[20px]">
                <ChevronIcon direction={isExpanded ? 'up' : 'down'} />
                {isExpanded ? 'Show less' : 'Show more'}
              </span>
            </button>
          )}
        </SandpackLayout>
      </div>
    </>
  );
});

const Editor = memo(function Editor({
  lintExtensions,
}: {
  lintExtensions: unknown[];
}) {
  return (
    <SandpackCodeEditor
      showLineNumbers
      showInlineErrors
      showTabs={false}
      showRunButton={false}
      extensions={lintExtensions as never[]}
    />
  );
});

function ChevronIcon({ direction }: { direction: 'up' | 'down' }) {
  return (
    <svg
      className={`w-5 h-5 inline me-1.5 ${direction === 'up' ? 'rotate-180' : ''}`}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2">
      <polyline points="6 9 12 15 18 9" />
    </svg>
  );
}

