import defaultMdxComponents from "fumadocs-ui/mdx";
import type { MDXComponents } from "mdx/types";
import { GitHubStars, BundleSize } from "@/components/mdx";
import Sandpack, {
  SandpackWithHTMLOutput,
} from "@/components/mdx/react/sandpack";
import {
  // Callout components
  Note,
  Pitfall,
  Deprecated,
  Wip,
  Canary,
  CanaryBadge,
  RSC,
  Recap,
  Experimental,
  ExperimentalBadge,
  // Content block components
  Intro,
  YouWillLearn,
  LearnMore,
  InlineToc,
  // Code display components
  TerminalBlock,
  ConsoleBlock,
  ConsoleBlockMulti,
  ConsoleLogLine,
  PackageImport,
  CodeStep,
  CodeDiagram,
  // Layout components
  FullWidth,
  MaxWidth,
  // Diagram components
  Diagram,
  DiagramGroup,
  Illustration,
  IllustrationBlock,
  // Expandable components
  DeepDive,
  YouWillLearnCard,
  // Challenge components
  Challenges,
  Hint,
  Solution,
  Recipes,
  // Special components
  Math,
  MathI,
  ErrorDecoder,
  // Blog components
  BlogCard,
} from "@/components/mdx/react";

export function getMDXComponents(components?: MDXComponents): MDXComponents {
  return {
    ...defaultMdxComponents,
    FullWidth,
    MaxWidth,
    GitHubStars,
    BundleSize,
    // React docs callout components
    Note,
    Pitfall,
    Deprecated,
    Wip,
    Canary,
    CanaryBadge,
    RSC,
    Recap,
    Experimental,
    ExperimentalBadge,
    // React docs content block components
    Intro,
    YouWillLearn,
    LearnMore,
    InlineToc,
    // React docs code display components
    TerminalBlock,
    ConsoleBlock,
    ConsoleBlockMulti,
    ConsoleLogLine,
    PackageImport,
    CodeStep,
    CodeDiagram,
    // React docs diagram components
    Diagram,
    DiagramGroup,
    Illustration,
    IllustrationBlock,
    // React docs expandable components
    DeepDive,
    YouWillLearnCard,
    // React docs challenge components
    Challenges,
    Hint,
    Solution,
    Recipes,
    // React docs special components
    Math,
    MathI,
    ErrorDecoder,
    // React docs blog components
    BlogCard,
    // React docs Sandpack (interactive code playground)
    Sandpack,
    SandpackWithHTMLOutput,
    ...components,
  };
}

// Export useMDXComponents for Fumadocs MDX provider
export const useMDXComponents = getMDXComponents;
