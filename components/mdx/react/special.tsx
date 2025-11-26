import type { ReactNode } from 'react';

interface MathProps {
  children: ReactNode;
}

/**
 * Math - Display math formula (block-level)
 * Simple implementation without KaTeX dependency
 */
export function Math({ children }: MathProps) {
  return (
    <div className="my-4 p-4 bg-fd-muted rounded-lg overflow-x-auto">
      <code className="font-mono text-sm">{children}</code>
    </div>
  );
}

/**
 * MathI - Inline math formula
 * Simple implementation without KaTeX dependency
 */
export function MathI({ children }: MathProps) {
  return (
    <code className="font-mono text-sm bg-fd-muted px-1.5 py-0.5 rounded">
      {children}
    </code>
  );
}

interface ErrorDecoderProps {
  code?: string;
}

/**
 * ErrorDecoder - Decodes React production error codes
 * Links to react.dev for full error details
 */
export function ErrorDecoder({ code }: ErrorDecoderProps) {
  const errorUrl = code 
    ? `https://react.dev/errors/${code}`
    : 'https://react.dev/errors';

  return (
    <div className="p-4 bg-red-50 dark:bg-red-950/30 rounded-lg border border-red-200 dark:border-red-900 my-4">
      <div className="flex items-start gap-3">
        <ErrorIcon className="w-5 h-5 text-red-500 flex-shrink-0 mt-0.5" />
        <div>
          <p className="text-red-700 dark:text-red-300 font-medium">
            React Error{code ? ` #${code}` : ''}
          </p>
          <p className="text-red-600 dark:text-red-400 text-sm mt-1">
            See the React documentation for more information about this error.
          </p>
          <a
            href={errorUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 text-red-600 dark:text-red-400 hover:text-red-700 dark:hover:text-red-300 underline text-sm mt-2"
          >
            View error details
            <ExternalLinkIcon className="w-3 h-3" />
          </a>
        </div>
      </div>
    </div>
  );
}

function ErrorIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor">
      <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 15h-2v-2h2v2zm0-4h-2V7h2v6z" />
    </svg>
  );
}

function ExternalLinkIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />
      <polyline points="15 3 21 3 21 9" />
      <line x1="10" y1="14" x2="21" y2="3" />
    </svg>
  );
}



