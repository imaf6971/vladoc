import type { ReactNode } from "react";

interface LayoutProps {
  children: ReactNode;
}

/**
 * FullWidth - Allows content to break out of normal content width constraints
 * and span the full width of the viewport
 * 
 * This is a pass-through component that allows content to break out of
 * the normal content container. The actual layout handling may be done
 * by the parent layout system.
 */
export function FullWidth({ children }: LayoutProps) {
  return <>{children}</>;
}

/**
 * MaxWidth - Constrains content to a maximum width with centered alignment
 */
export function MaxWidth({ children }: LayoutProps) {
  return (
    <div className="max-w-4xl ms-0 2xl:mx-auto">
      {children}
    </div>
  );
}

