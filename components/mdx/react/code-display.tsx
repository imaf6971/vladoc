'use client';

import { useState, useEffect, isValidElement, type ReactNode, type ReactElement } from 'react';

type LogLevel = 'info' | 'warning' | 'error';

interface TerminalBlockProps {
  children: ReactNode;
  level?: LogLevel;
}

/**
 * TerminalBlock - Displays terminal/CLI commands with a terminal-style header and copy button
 */
export function TerminalBlock({ children, level = 'info' }: TerminalBlockProps) {
  const [copied, setCopied] = useState(false);

  // Extract text content from children
  let text = '';
  if (typeof children === 'string') {
    text = children;
  } else if (
    isValidElement(children) &&
    typeof (children as ReactElement<{ children: string }>).props.children === 'string'
  ) {
    text = (children as ReactElement<{ children: string }>).props.children;
  }

  useEffect(() => {
    if (!copied) return;
    const timer = setTimeout(() => setCopied(false), 2000);
    return () => clearTimeout(timer);
  }, [copied]);

  const handleCopy = () => {
    navigator.clipboard.writeText(text);
    setCopied(true);
  };

  const levelTextColor = {
    error: 'text-red-500',
    warning: 'text-yellow-500',
    info: '',
  }[level];

  return (
    <div className="rounded-lg bg-fd-secondary my-4">
      <div className="bg-fd-muted px-4 py-2 rounded-t-lg flex justify-between items-center text-sm">
        <span className="font-medium flex items-center gap-2">
          <TerminalIcon />
          Terminal
        </span>
        <button
          onClick={handleCopy}
          className="text-fd-muted-foreground hover:text-fd-foreground transition-colors"
        >
          {copied ? 'Copied!' : 'Copy'}
        </button>
      </div>
      <pre className="p-4 overflow-x-auto">
        <code className={levelTextColor}>
          {level === 'warning' && <span className="text-yellow-500 mr-1">Warning: </span>}
          {level === 'error' && <span className="text-red-500 mr-1">Error: </span>}
          {text}
        </code>
      </pre>
    </div>
  );
}

function TerminalIcon() {
  return (
    <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <polyline points="4 17 10 11 4 5" />
      <line x1="12" y1="19" x2="20" y2="19" />
    </svg>
  );
}

interface ConsoleBlockProps {
  children: ReactNode;
  level?: LogLevel;
}

/**
 * ConsoleBlock - Displays browser console output with appropriate styling for log levels
 */
export function ConsoleBlock({ children, level = 'error' }: ConsoleBlockProps) {
  let message: ReactNode = null;
  if (typeof children === 'string') {
    message = children;
  } else if (isValidElement(children)) {
    message = (children as ReactElement<{ children?: ReactNode }>).props.children;
  }

  const bgColor = {
    error: 'bg-red-50 dark:bg-red-950/30 border-red-200 dark:border-red-900',
    warning: 'bg-yellow-50 dark:bg-yellow-950/30 border-yellow-200 dark:border-yellow-900',
    info: 'bg-fd-muted border-fd-border',
  }[level];

  const textColor = {
    error: 'text-red-600 dark:text-red-400',
    warning: 'text-yellow-600 dark:text-yellow-400',
    info: 'text-fd-foreground',
  }[level];

  const Icon = {
    error: ErrorIcon,
    warning: WarningIcon,
    info: InfoIcon,
  }[level];

  return (
    <div className={`rounded-lg border my-4 ${bgColor}`}>
      <div className="bg-fd-muted/50 px-4 py-2 rounded-t-lg border-b text-sm font-medium text-fd-muted-foreground">
        Console
      </div>
      <div className={`p-4 font-mono text-sm flex items-start gap-2 ${textColor}`}>
        <Icon />
        <span>{message}</span>
      </div>
    </div>
  );
}

/**
 * ConsoleBlockMulti - Container for multiple console log lines
 */
export function ConsoleBlockMulti({ children }: { children: ReactNode }) {
  return (
    <div className="rounded-lg border border-fd-border my-4 bg-fd-muted/30">
      <div className="bg-fd-muted/50 px-4 py-2 rounded-t-lg border-b text-sm font-medium text-fd-muted-foreground">
        Console
      </div>
      <div className="divide-y divide-fd-border">{children}</div>
    </div>
  );
}

/**
 * ConsoleLogLine - Individual line within a multi-line console block
 */
export function ConsoleLogLine({ children, level = 'info' }: ConsoleBlockProps) {
  let message: ReactNode = null;
  if (typeof children === 'string') {
    message = children;
  } else if (isValidElement(children)) {
    message = (children as ReactElement<{ children?: ReactNode }>).props.children;
  } else if (Array.isArray(children)) {
    message = children.reduce((result: string, child) => {
      if (typeof child === 'string') {
        return result + child;
      } else if (isValidElement(child)) {
        return result + String((child as ReactElement<{ children?: string }>).props.children || '');
      }
      return result;
    }, '');
  }

  const textColor = {
    error: 'text-red-600 dark:text-red-400',
    warning: 'text-yellow-600 dark:text-yellow-400',
    info: 'text-fd-muted-foreground',
  }[level];

  const Icon = {
    error: ErrorIcon,
    warning: WarningIcon,
    info: null,
  }[level];

  return (
    <div className={`font-mono text-sm py-2 px-4 flex items-start gap-2 ${textColor}`}>
      {Icon && <Icon />}
      <span>{message}</span>
    </div>
  );
}

function ErrorIcon() {
  return (
    <svg className="w-4 h-4 mt-0.5 flex-shrink-0" viewBox="0 0 24 24" fill="currentColor">
      <circle cx="12" cy="12" r="10" />
      <line x1="15" y1="9" x2="9" y2="15" stroke="white" strokeWidth="2" />
      <line x1="9" y1="9" x2="15" y2="15" stroke="white" strokeWidth="2" />
    </svg>
  );
}

function WarningIcon() {
  return (
    <svg className="w-4 h-4 mt-0.5 flex-shrink-0" viewBox="0 0 24 24" fill="currentColor">
      <path d="M12 2L1 21h22L12 2z" />
      <line x1="12" y1="9" x2="12" y2="15" stroke="white" strokeWidth="2" />
      <circle cx="12" cy="18" r="1" fill="white" />
    </svg>
  );
}

function InfoIcon() {
  return (
    <svg className="w-4 h-4 mt-0.5 flex-shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <circle cx="12" cy="12" r="10" />
      <line x1="12" y1="16" x2="12" y2="12" />
      <line x1="12" y1="8" x2="12.01" y2="8" />
    </svg>
  );
}

/**
 * PackageImport - Two-column layout showing package manager commands
 */
export function PackageImport({ children }: { children: ReactNode }) {
  return (
    <div className="my-6 grid grid-cols-1 lg:grid-cols-2 gap-4">
      {children}
    </div>
  );
}

interface CodeStepProps {
  children: ReactNode;
  step: number;
}

/**
 * CodeStep - Highlights a piece of code with a step number indicator
 */
export function CodeStep({ children, step }: CodeStepProps) {
  return (
    <span className="relative inline-block">
      <span className="absolute -left-6 top-0 w-5 h-5 rounded-full bg-fd-primary text-fd-primary-foreground text-xs flex items-center justify-center font-bold">
        {step}
      </span>
      <span className="bg-fd-primary/20 rounded px-1">{children}</span>
    </span>
  );
}



