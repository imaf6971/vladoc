import Link from 'next/link';
import type { ReactNode } from 'react';

interface DeepDiveProps {
  children: ReactNode;
  title?: string;
}

/**
 * DeepDive - Expandable "Deep Dive" section for advanced content
 * Uses native <details> element for accessibility and no JS requirement
 */
export function DeepDive({ children, title }: DeepDiveProps) {
  return (
    <details className="my-6 rounded-xl border border-purple-200 dark:border-purple-900 bg-purple-50/50 dark:bg-purple-950/20 group">
      <summary className="cursor-pointer p-4 font-semibold text-purple-700 dark:text-purple-300 flex items-center gap-2 list-none [&::-webkit-details-marker]:hidden">
        <ChevronIcon className="w-4 h-4 transition-transform group-open:rotate-90" />
        <DeepDiveIcon className="w-5 h-5" />
        <span>Deep Dive{title ? `: ${title}` : ''}</span>
      </summary>
      <div className="px-4 pb-4 border-t border-purple-200 dark:border-purple-900 pt-4">
        {children}
      </div>
    </details>
  );
}

function DeepDiveIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <circle cx="11" cy="11" r="8" />
      <path d="M21 21l-4.35-4.35" />
      <path d="M11 8v6" />
      <path d="M8 11h6" />
    </svg>
  );
}

function ChevronIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <polyline points="9 18 15 12 9 6" />
    </svg>
  );
}

interface YouWillLearnCardProps {
  title: string;
  path: string;
  children: ReactNode;
}

/**
 * YouWillLearnCard - Navigation card linking to related content
 */
export function YouWillLearnCard({ title, path, children }: YouWillLearnCardProps) {
  return (
    <Link
      href={path}
      className="block p-6 rounded-xl border border-fd-border bg-fd-card hover:border-fd-primary hover:bg-fd-accent/50 transition-colors my-4 no-underline"
    >
      <h4 className="font-bold text-lg text-fd-foreground mb-2">{title}</h4>
      <p className="text-fd-muted-foreground text-sm">{children}</p>
      <span className="text-fd-primary font-medium text-sm mt-4 inline-flex items-center gap-1">
        Read More
        <ArrowIcon className="w-4 h-4" />
      </span>
    </Link>
  );
}

function ArrowIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <line x1="5" y1="12" x2="19" y2="12" />
      <polyline points="12 5 19 12 12 19" />
    </svg>
  );
}



