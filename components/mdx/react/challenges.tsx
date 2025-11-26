"use client";

import {
  useState,
  Children,
  isValidElement,
  type ReactNode,
  type ReactElement,
} from "react";

interface ChallengeContents {
  title: string;
  content: ReactNode[];
  hint?: ReactNode;
  solution?: ReactNode;
}

/**
 * Extract text content from React nodes
 */
function extractTextContent(node: ReactNode): string {
  if (typeof node === "string") return node;
  if (typeof node === "number") return String(node);
  if (!node) return "";

  if (Array.isArray(node)) {
    return node.map(extractTextContent).join("");
  }

  if (isValidElement(node)) {
    const element = node as ReactElement<{ children?: ReactNode }>;
    return extractTextContent(element.props.children);
  }

  return "";
}

/**
 * Parse challenge structure from children
 * Challenges are structured as: h4 (title) -> content -> optional Hint -> Solution
 */
function parseChallenges(children: ReactNode): ChallengeContents[] {
  const challenges: ChallengeContents[] = [];
  let current: Partial<ChallengeContents> | null = null;
  let content: ReactNode[] = [];

  Children.forEach(children, (child) => {
    if (!isValidElement(child)) {
      if (current) content.push(child);
      return;
    }

    const element = child as ReactElement<{
      children?: ReactNode;
      id?: string;
    }>;
    const type =
      (element.type as { mdxName?: string })?.mdxName ||
      (element.type as { displayName?: string })?.displayName ||
      (typeof element.type === "string" ? element.type : "");

    if (type === "h4") {
      // Save previous challenge if exists
      if (current) {
        current.content = content;
        challenges.push(current as ChallengeContents);
      }
      // Start new challenge - extract text content from complex children
      current = {
        title: extractTextContent(element.props.children),
      };
      content = [];
    } else if (
      type === "Hint" ||
      (element.type as { name?: string })?.name === "Hint"
    ) {
      if (current) {
        current.hint = element.props.children;
      }
    } else if (
      type === "Solution" ||
      (element.type as { name?: string })?.name === "Solution"
    ) {
      if (current) {
        current.solution = element.props.children;
        current.content = content;
        challenges.push(current as ChallengeContents);
        current = null;
        content = [];
      }
    } else {
      content.push(child);
    }
  });

  // Handle case where last challenge has no Solution tag
  if (current) {
    (current as ChallengeContents).content = content;
    challenges.push(current as ChallengeContents);
  }

  return challenges;
}

interface ChallengesProps {
  children: ReactNode;
  isRecipes?: boolean;
  titleText?: string;
  titleId?: string;
  noTitle?: boolean;
}

/**
 * Challenges - Container for multiple challenges with navigation
 */
export function Challenges({
  children,
  isRecipes = false,
  titleText,
  titleId,
  noTitle = false,
}: ChallengesProps) {
  const challenges = parseChallenges(children);
  const [activeIndex, setActiveIndex] = useState(0);
  const [showHint, setShowHint] = useState(false);
  const [showSolution, setShowSolution] = useState(false);

  if (challenges.length === 0) return null;

  const current = challenges[activeIndex];
  const defaultTitle = isRecipes
    ? "Try out some examples"
    : "Try out some challenges";
  const title = titleText || defaultTitle;

  const handleChangeChallenge = (index: number) => {
    setActiveIndex(index);
    setShowHint(false);
    setShowSolution(false);
  };

  return (
    <div className="my-8 border border-fd-border rounded-xl bg-fd-card shadow-sm">
      <div className="p-4 border-b border-fd-border">
        {!noTitle && (
          <h3
            id={titleId || (isRecipes ? "examples" : "challenges")}
            className={`text-xl font-bold ${
              isRecipes
                ? "text-purple-600 dark:text-purple-400"
                : "text-fd-primary"
            }`}
          >
            {title}
          </h3>
        )}
        {challenges.length > 1 && (
          <div className="flex flex-wrap gap-2 mt-4">
            {challenges.map((_, i) => (
              <button
                key={i}
                onClick={() => handleChangeChallenge(i)}
                className={`px-3 py-1 rounded text-sm font-medium transition-colors ${
                  i === activeIndex
                    ? "bg-fd-primary text-fd-primary-foreground"
                    : "bg-fd-muted hover:bg-fd-accent text-fd-foreground"
                }`}
              >
                {i + 1}
              </button>
            ))}
          </div>
        )}
      </div>

      <div className="p-6">
        <h4 className="font-bold text-lg mb-4">
          {isRecipes ? "Example" : "Challenge"} {activeIndex + 1} of{" "}
          {challenges.length}
          {current.title && `: ${current.title}`}
        </h4>

        <div className="prose dark:prose-invert max-w-none">
          {current.content}
        </div>

        <div className="flex flex-wrap gap-2 mt-6">
          {current.hint && (
            <button
              onClick={() => setShowHint(!showHint)}
              className="px-4 py-2 rounded bg-fd-muted hover:bg-fd-accent text-sm font-medium transition-colors"
            >
              {showHint ? "Hide Hint" : "Show Hint"}
            </button>
          )}
          {current.solution && (
            <button
              onClick={() => setShowSolution(!showSolution)}
              className="px-4 py-2 rounded bg-fd-muted hover:bg-fd-accent text-sm font-medium transition-colors"
            >
              {showSolution ? "Hide Solution" : "Show Solution"}
            </button>
          )}
        </div>

        {showHint && current.hint && (
          <div className="mt-4 p-4 bg-yellow-50 dark:bg-yellow-950/30 rounded-lg border border-yellow-200 dark:border-yellow-900">
            <h5 className="font-semibold text-yellow-700 dark:text-yellow-300 mb-2 flex items-center gap-2">
              <LightbulbIcon className="w-5 h-5" />
              Hint
            </h5>
            <div className="text-yellow-800 dark:text-yellow-200">
              {current.hint}
            </div>
          </div>
        )}

        {showSolution && current.solution && (
          <div className="mt-4 p-4 bg-green-50 dark:bg-green-950/30 rounded-lg border border-green-200 dark:border-green-900">
            <h5 className="font-semibold text-green-700 dark:text-green-300 mb-2 flex items-center gap-2">
              <CheckIcon className="w-5 h-5" />
              Solution
            </h5>
            <div className="text-green-800 dark:text-green-200">
              {current.solution}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function LightbulbIcon({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
    >
      <path d="M9 18h6" />
      <path d="M10 22h4" />
      <path d="M15.09 14c.18-.98.65-1.74 1.41-2.5A4.65 4.65 0 0 0 18 8 6 6 0 0 0 6 8c0 1 .23 2.23 1.5 3.5A4.61 4.61 0 0 1 8.91 14" />
    </svg>
  );
}

function CheckIcon({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
    >
      <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
      <polyline points="22 4 12 14.01 9 11.01" />
    </svg>
  );
}

/**
 * Hint - Hint wrapper (parsed by Challenges, but also works standalone)
 */
export function Hint({ children }: { children: ReactNode }) {
  return (
    <div className="p-4 bg-yellow-50 dark:bg-yellow-950/30 rounded-lg border border-yellow-200 dark:border-yellow-900 my-4">
      <h5 className="font-semibold text-yellow-700 dark:text-yellow-300 mb-2 flex items-center gap-2">
        <LightbulbIcon className="w-5 h-5" />
        Hint
      </h5>
      <div className="text-yellow-800 dark:text-yellow-200">{children}</div>
    </div>
  );
}

/**
 * Solution - Solution wrapper (parsed by Challenges, but also works standalone as expandable)
 */
export function Solution({ children }: { children: ReactNode }) {
  return (
    <details className="my-4 group">
      <summary className="cursor-pointer font-semibold text-green-700 dark:text-green-300 p-4 bg-green-50 dark:bg-green-950/30 rounded-lg border border-green-200 dark:border-green-900 list-none [&::-webkit-details-marker]:hidden flex items-center gap-2">
        <ChevronIcon className="w-4 h-4 transition-transform group-open:rotate-90" />
        <CheckIcon className="w-5 h-5" />
        Show Solution
      </summary>
      <div className="p-4 border border-t-0 border-green-200 dark:border-green-900 rounded-b-lg bg-green-50/50 dark:bg-green-950/10">
        {children}
      </div>
    </details>
  );
}

function ChevronIcon({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
    >
      <polyline points="9 18 15 12 9 6" />
    </svg>
  );
}

/**
 * Recipes - Alias for Challenges with recipe styling
 */
export function Recipes({
  children,
  ...props
}: Omit<ChallengesProps, "isRecipes">) {
  return (
    <Challenges isRecipes {...props}>
      {children}
    </Challenges>
  );
}
