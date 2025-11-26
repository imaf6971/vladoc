import { Callout } from "fumadocs-ui/components/callout";
import type { ReactNode } from "react";

interface CalloutProps {
  children: ReactNode;
}

/**
 * Note callout - informational messages
 */
export function Note({ children }: CalloutProps) {
  return (
    <Callout type="info" title="Note">
      {children}
    </Callout>
  );
}

/**
 * Pitfall callout - common mistakes to avoid
 */
export function Pitfall({ children }: CalloutProps) {
  return (
    <Callout type="warn" title="Pitfall">
      {children}
    </Callout>
  );
}

/**
 * Deprecated callout - deprecated features
 */
export function Deprecated({ children }: CalloutProps) {
  return (
    <Callout type="error" title="Deprecated">
      {children}
    </Callout>
  );
}

/**
 * Wip callout - work in progress / under construction
 */
export function Wip({ children }: CalloutProps) {
  return (
    <Callout type="warn" title="Under Construction">
      {children}
    </Callout>
  );
}

/**
 * Canary callout - features available in canary releases
 */
export function Canary({ children }: CalloutProps) {
  return <Callout title="Canary">{children}</Callout>;
}

/**
 * CanaryBadge - inline badge for canary features
 */
export function CanaryBadge() {
  return (
    <span className="inline-flex items-center rounded-md bg-gray-100 dark:bg-gray-800 px-2 py-1 text-xs font-medium text-gray-600 dark:text-gray-300 ring-1 ring-inset ring-gray-500/10">
      Canary
    </span>
  );
}

/**
 * RSC callout - React Server Components specific info
 */
export function RSC({ children }: CalloutProps) {
  return <Callout title="React Server Components">{children}</Callout>;
}

/**
 * Recap - Summary/recap section at the end of pages
 */
export function Recap({ children }: CalloutProps) {
  return (
    <Callout type="info" title="Recap">
      {children}
    </Callout>
  );
}

/**
 * Experimental callout - experimental features
 */
export function Experimental({ children }: CalloutProps) {
  return (
    <Callout type="info" title="Experimental">
      {children}
    </Callout>
  );
}

/**
 * ExperimentalBadge - inline badge for experimental features
 */
export function ExperimentalBadge() {
  return (
    <span className="inline-flex items-center rounded-md bg-emerald-100 dark:bg-emerald-900/30 px-2 py-1 text-xs font-medium text-emerald-700 dark:text-emerald-300 ring-1 ring-inset ring-emerald-600/20">
      Experimental
    </span>
  );
}
