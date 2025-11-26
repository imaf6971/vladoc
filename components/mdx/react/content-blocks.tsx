import { Callout } from 'fumadocs-ui/components/callout';
import type { ReactNode } from 'react';

interface ChildrenProps {
  children: ReactNode;
}

/**
 * Intro - Styled introductory paragraph with larger, more prominent typography
 * Used at the start of React doc pages
 */
export function Intro({ children }: ChildrenProps) {
  return (
    <div className="text-xl text-fd-foreground/80 leading-relaxed mb-8">
      {children}
    </div>
  );
}

/**
 * YouWillLearn - Displays a "You will learn" box with learning objectives
 */
export function YouWillLearn({ children }: ChildrenProps) {
  return (
    <Callout title="You will learn" type="info">
      {children}
    </Callout>
  );
}

/**
 * LearnMore - Similar to YouWillLearn but for additional resources
 */
export function LearnMore({ children }: ChildrenProps) {
  return (
    <Callout title="Learn more" type="info">
      {children}
    </Callout>
  );
}

/**
 * InlineToc - Renders an inline table of contents
 * Fumadocs handles TOC in the sidebar, so this is a no-op
 */
export function InlineToc() {
  return null;
}



