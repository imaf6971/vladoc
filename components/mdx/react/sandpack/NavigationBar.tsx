'use client';

import { useRef, useState, useEffect, useCallback, useSyncExternalStore } from 'react';
import {
  FileTabs,
  useSandpack,
  useSandpackNavigation,
  UnstyledOpenInCodeSandboxButton,
} from '@codesandbox/sandpack-react';
import { AppJSPath, StylesCSSPath, SUPPORTED_FILES } from './createFileMap';

const getFileName = (filePath: string | undefined): string => {
  if (!filePath) return '';
  const lastIndexOfSlash = filePath.lastIndexOf('/');
  return filePath.slice(lastIndexOfSlash + 1);
};

// Download button support detection
let supportsImportMap = false;

function subscribe(cb: () => void) {
  const timeout = setTimeout(() => {
    supportsImportMap =
      (HTMLScriptElement as { supports?: (type: string) => boolean }).supports?.('importmap') ?? false;
    cb();
  }, 0);
  return () => clearTimeout(timeout);
}

function useSupportsImportMap() {
  function getCurrentValue() {
    return supportsImportMap;
  }
  function getServerSnapshot() {
    return false;
  }

  return useSyncExternalStore(subscribe, getCurrentValue, getServerSnapshot);
}

export function NavigationBar({ providedFiles }: { providedFiles: Array<string> }) {
  const { sandpack } = useSandpack();
  const containerRef = useRef<HTMLDivElement | null>(null);
  const tabsRef = useRef<HTMLDivElement | null>(null);
  const [showDropdown, setShowDropdown] = useState(true);
  const { activeFile, setActiveFile, visibleFiles, clients } = sandpack;
  const clientId = Object.keys(clients)[0] || '';
  const { refresh } = useSandpackNavigation(clientId);
  const isMultiFile = visibleFiles.length > 1;
  const hasJustToggledDropdown = useRef(false);
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);

  const onContainerResize = useCallback((containerWidth: number) => {
    if (hasJustToggledDropdown.current === true) {
      hasJustToggledDropdown.current = false;
      return;
    }
    if (tabsRef.current === null) {
      return;
    }
    const tabsWidth = tabsRef.current.getBoundingClientRect().width;
    const needsDropdown = tabsWidth >= containerWidth;
    if (needsDropdown !== showDropdown) {
      hasJustToggledDropdown.current = true;
      setShowDropdown(needsDropdown);
    }
  }, [showDropdown]);

  useEffect(() => {
    if (isMultiFile) {
      const resizeObserver = new ResizeObserver((entries) => {
        for (const entry of entries) {
          if (entry.contentBoxSize) {
            const contentBoxSize = Array.isArray(entry.contentBoxSize)
              ? entry.contentBoxSize[0]
              : entry.contentBoxSize;
            const width = contentBoxSize.inlineSize;
            onContainerResize(width);
          }
        }
      });
      const container = containerRef.current!;
      resizeObserver.observe(container);
      return () => resizeObserver.unobserve(container);
    }
  }, [isMultiFile, onContainerResize]);

  const handleClear = () => {
    if (sandpack.editorState === 'dirty' && confirm('Clear all your edits?')) {
      sandpack.resetAllFiles();
    }
    refresh();
  };

  const handleReload = () => {
    refresh();
  };

  const supported = useSupportsImportMap();
  const canDownload = supported && !providedFiles.some((file) => !SUPPORTED_FILES.includes(file));

  const downloadHTML = () => {
    const css = sandpack.files[StylesCSSPath]?.code ?? '';
    const code = sandpack.files[AppJSPath]?.code ?? '';
    const blob = new Blob([
      `<!DOCTYPE html>
<html>
<body>
  <div id="root"></div>
</body>
<!-- This setup is not suitable for production. -->
<!-- Only use it in development! -->
<script src="https://unpkg.com/@babel/standalone/babel.min.js"></script>
<script async src="https://ga.jspm.io/npm:es-module-shims@1.7.0/dist/es-module-shims.js"></script>
<script type="importmap">
{
  "imports": {
    "react": "https://esm.sh/react?dev",
    "react-dom/client": "https://esm.sh/react-dom/client?dev"
  }
}
</script>
<script type="text/babel" data-type="module">
import React, { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';

${code.replace('export default ', 'let App = ')}

const root = createRoot(document.getElementById('root'));
root.render(
  <StrictMode>
    <App />
  </StrictMode>
);
</script>
<style>
${css}
</style>
</html>`,
    ]);
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.style.display = 'none';
    a.href = url;
    a.download = 'sandbox.html';
    document.body.appendChild(a);
    a.click();
    window.URL.revokeObjectURL(url);
  };

  return (
    <div className="bg-fd-muted dark:bg-fd-card flex justify-between items-center relative z-10 border-b border-fd-border rounded-t-lg text-lg">
      <div className="flex-1 grow min-w-0 px-4 lg:px-6">
        <div ref={containerRef}>
          <div className="relative overflow-hidden">
            <div
              ref={tabsRef}
              className={`w-fit ${showDropdown ? 'invisible' : ''}`}>
              <FileTabs />
            </div>
            {/* Dropdown button for when tabs don't fit */}
            {showDropdown && (
              <div className="absolute top-0 start-[2px]">
                <button
                  onClick={() => setIsDropdownOpen(!isDropdownOpen)}
                  className="h-full py-2 px-1 mt-px -mb-px flex border-b-2 text-fd-primary border-fd-primary items-center text-md leading-tight truncate"
                  style={{ maxWidth: '160px' }}>
                  {getFileName(activeFile)}
                  {isMultiFile && (
                    <span className="ms-2">
                      <ChevronIcon direction={isDropdownOpen ? 'up' : 'down'} />
                    </span>
                  )}
                </button>
                {isDropdownOpen && isMultiFile && (
                  <div className="absolute mt-0.5 bg-fd-card px-2 inset-x-0 mx-0 rounded-b-lg border border-fd-border rounded-sm shadow-md z-50">
                    {visibleFiles.map((filePath: string) => (
                      <button
                        key={filePath}
                        onClick={() => {
                          setActiveFile(filePath);
                          setIsDropdownOpen(false);
                        }}
                        className={`block w-full text-left text-md mx-2 my-4 cursor-pointer hover:text-fd-primary ${
                          filePath === activeFile ? 'text-fd-primary' : 'text-fd-foreground'
                        }`}>
                        {getFileName(filePath)}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
      <div className="px-3 flex items-center justify-end text-start" translate="yes">
        {canDownload && (
          <button
            className="text-sm text-fd-foreground inline-flex items-center hover:text-fd-primary duration-100 ease-in transition mx-1"
            onClick={downloadHTML}
            title="Download Sandbox"
            type="button">
            <DownloadIcon className="inline me-1" /> Download
          </button>
        )}
        <button
          className="text-sm text-fd-foreground inline-flex items-center hover:text-fd-primary duration-100 ease-in transition mx-1"
          onClick={handleReload}
          title="Keep your edits and reload sandbox"
          type="button">
          <ReloadIcon className="inline mx-1 relative" />
          <span className="hidden md:block">Reload</span>
        </button>
        <button
          className="text-sm text-fd-foreground inline-flex items-center hover:text-fd-primary duration-100 ease-in transition mx-1"
          onClick={handleClear}
          title="Clear all edits and reload sandbox"
          type="button">
          <CloseIcon className="inline mx-1 relative" />
          <span className="hidden md:block">Clear</span>
        </button>
        <UnstyledOpenInCodeSandboxButton
          className="text-sm text-fd-foreground inline-flex items-center hover:text-fd-primary duration-100 ease-in transition mx-1 ms-2 md:ms-1"
          title="Open in CodeSandbox">
          <NewPageIcon className="inline mx-1 relative top-[1px]" />
          <span className="hidden md:block">Fork</span>
        </UnstyledOpenInCodeSandboxButton>
      </div>
    </div>
  );
}

function ChevronIcon({ direction }: { direction: 'up' | 'down' }) {
  return (
    <svg
      className={`w-3 h-3 ${direction === 'up' ? 'rotate-180' : ''}`}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2">
      <polyline points="6 9 12 15 18 9" />
    </svg>
  );
}

function ReloadIcon({ className }: { className?: string }) {
  return (
    <svg className={className} width="16" height="16" viewBox="0 0 16 16" fill="currentColor">
      <path d="M8 3a5 5 0 1 0 4.546 2.914.5.5 0 0 1 .908-.418A6 6 0 1 1 8 2v1z" />
      <path d="M8 4.466V.534a.25.25 0 0 1 .41-.192l2.36 1.966c.12.1.12.284 0 .384L8.41 4.658A.25.25 0 0 1 8 4.466z" />
    </svg>
  );
}

function CloseIcon({ className }: { className?: string }) {
  return (
    <svg className={className} width="16" height="16" viewBox="0 0 16 16" fill="currentColor">
      <path d="M4.646 4.646a.5.5 0 0 1 .708 0L8 7.293l2.646-2.647a.5.5 0 0 1 .708.708L8.707 8l2.647 2.646a.5.5 0 0 1-.708.708L8 8.707l-2.646 2.647a.5.5 0 0 1-.708-.708L7.293 8 4.646 5.354a.5.5 0 0 1 0-.708z" />
    </svg>
  );
}

function NewPageIcon({ className }: { className?: string }) {
  return (
    <svg className={className} width="16" height="16" viewBox="0 0 16 16" fill="currentColor">
      <path fillRule="evenodd" d="M8.636 3.5a.5.5 0 0 0-.5-.5H1.5A1.5 1.5 0 0 0 0 4.5v10A1.5 1.5 0 0 0 1.5 16h10a1.5 1.5 0 0 0 1.5-1.5V7.864a.5.5 0 0 0-1 0V14.5a.5.5 0 0 1-.5.5h-10a.5.5 0 0 1-.5-.5v-10a.5.5 0 0 1 .5-.5h6.636a.5.5 0 0 0 .5-.5z" />
      <path fillRule="evenodd" d="M16 .5a.5.5 0 0 0-.5-.5h-5a.5.5 0 0 0 0 1h3.793L6.146 9.146a.5.5 0 1 0 .708.708L15 1.707V5.5a.5.5 0 0 0 1 0v-5z" />
    </svg>
  );
}

function DownloadIcon({ className }: { className?: string }) {
  return (
    <svg className={className} width="16" height="16" viewBox="0 0 16 16" fill="currentColor">
      <path d="M.5 9.9a.5.5 0 0 1 .5.5v2.5a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-2.5a.5.5 0 0 1 1 0v2.5a2 2 0 0 1-2 2H2a2 2 0 0 1-2-2v-2.5a.5.5 0 0 1 .5-.5z" />
      <path d="M7.646 11.854a.5.5 0 0 0 .708 0l3-3a.5.5 0 0 0-.708-.708L8.5 10.293V1.5a.5.5 0 0 0-1 0v8.793L5.354 8.146a.5.5 0 1 0-.708.708l3 3z" />
    </svg>
  );
}

