"use client";

import { useRef, useState, useLayoutEffect } from "react";
import * as React from "react";
import { SandpackProvider } from "@codesandbox/sandpack-react";
import { SandpackLogLevel } from "@codesandbox/sandpack-client";
import { CustomPreset } from "./CustomPreset";
import { AppJSPath, StylesCSSPath } from "./createFileMap";
import { template } from "./template";

type SandpackWithHTMLOutputProps = {
  children: React.ReactNode;
  autorun?: boolean;
};

const sandboxStyle = `
* {
  box-sizing: border-box;
}

body {
  font-family: sans-serif;
  margin: 20px;
  padding: 0;
}

h1 {
  margin-top: 0;
  font-size: 22px;
}

h2 {
  margin-top: 0;
  font-size: 20px;
}

h3 {
  margin-top: 0;
  font-size: 18px;
}

h4 {
  margin-top: 0;
  font-size: 16px;
}

h5 {
  margin-top: 0;
  font-size: 14px;
}

h6 {
  margin-top: 0;
  font-size: 12px;
}

code {
  font-size: 1.2em;
}

ul {
  padding-inline-start: 20px;
}

pre {
  background: #f4f4f4;
  padding: 12px;
  border-radius: 4px;
  overflow-x: auto;
  font-size: 14px;
  line-height: 1.5;
}
`.trim();

// ShowRenderedHTML component that renders children to static HTML
const ShowRenderedHTML = `
import { renderToStaticMarkup } from 'react-dom/server';
import formatHTML from './formatHTML.js';

export default function ShowRenderedHTML({children}) {
  const markup = renderToStaticMarkup(
    <html>
      <head />
      <body>{children}</body>
    </html>
  );
  return (
    <>
      <h1>Rendered HTML:</h1>
      <pre>
        {formatHTML(markup)}
      </pre>
    </>
  );
}`;

// HTML formatter utility
const formatHTML = `
import format from 'html-format';

export default function formatHTML(markup) {
  // Cheap tricks to format the HTML readably -- haven't been able to
  // find a package that runs in browser and prettifies the HTML if it
  // lacks line-breaks.
  return format(markup
    .replace('<html>', '<html>\\n')
    .replace('<head>', '<head>\\n')
    .replaceAll(/<\\/script>/g, '<\\/script>\\n')
    .replaceAll(/<style([^>]*)\\/>/g, '<style $1/>\\n\\n')
    .replaceAll(/<\\/style>/g, '\\n    <\\/style>\\n')
    .replaceAll(/<link([^>]*)\\/>/g, '<link $1/>\\n')
    .replaceAll(/<meta([^/]*)\\/>/g, '<meta $1/>\\n')
    .replace('</head>', '</head>\\n')
    .replace('<body>', '<body>\\n')
    .replace('</body>', '\\n</body>\\n')
    .replace('</h1>', '</h1>\\n')
  );
}
`;

// Custom package.json with html-format dependency
const htmlOutputPackageJSON = {
  dependencies: {
    react: "^19.2.0",
    "react-dom": "^19.2.0",
    "react-scripts": "^5.0.0",
    "html-format": "^1.1.2",
  },
  main: "/index.js",
  devDependencies: {},
};

// Theme configuration adapted for fumadocs
const CustomTheme = {
  colors: {
    surface1: "var(--sp-colors-surface1)",
    surface2: "var(--sp-colors-surface2)",
    surface3: "var(--sp-colors-surface2)",
    clickable: "var(--sp-colors-clickable)",
    base: "var(--sp-syntax-color-plain)",
    disabled: "var(--sp-colors-disabled)",
    hover: "var(--sp-colors-accent)",
    accent: "var(--sp-colors-accent)",
    error: "var(--sp-colors-error)",
    errorSurface: "var(--sp-colors-error-surface)",
  },
  syntax: {
    plain: "var(--sp-syntax-color-plain)",
    comment: {
      color: "var(--sp-syntax-color-comment)",
      fontStyle: "italic" as const,
    },
    keyword: "var(--sp-syntax-color-keyword)",
    tag: "var(--sp-syntax-color-tag)",
    punctuation: "var(--sp-syntax-color-punctuation)",
    definition: "var(--sp-syntax-color-definition)",
    property: "var(--sp-syntax-color-property)",
    static: "var(--sp-syntax-color-static)",
    string: "var(--sp-syntax-color-string)",
  },
  font: {
    body: 'system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
    mono: "ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace",
    size: "14px",
    lineHeight: "24px",
  },
};

function SandpackWithHTMLOutputRoot(props: SandpackWithHTMLOutputProps) {
  const { children, autorun = true } = props;
  const containerRef = useRef<HTMLDivElement>(null);
  const [files, setFiles] = useState<Record<
    string,
    { code: string; hidden: boolean; active?: boolean }
  > | null>(null);

  // Extract code from DOM after children are rendered
  useLayoutEffect(() => {
    if (!containerRef.current) return;

    const codeBlocks =
      containerRef.current.querySelectorAll("figure.shiki, pre");
    const extractedFiles: Record<
      string,
      { code: string; hidden: boolean; active?: boolean }
    > = {};

    codeBlocks.forEach((block) => {
      const codeEl = block.querySelector("code");
      if (!codeEl) return;

      const code = codeEl.textContent || "";
      if (!code.trim()) return;

      // Determine language from className
      const className = codeEl.className || block.className || "";
      const langMatch = className.match(/language-(\w+)/);
      const lang = langMatch ? langMatch[1] : "js";

      // Determine file path
      let filePath: string;
      if (lang === "css") {
        filePath = StylesCSSPath;
      } else if (lang === "ts" || lang === "tsx" || lang === "typescript") {
        filePath = "/src/App.tsx";
      } else {
        filePath = AppJSPath;
      }

      // Skip if file already exists (use first occurrence)
      if (!extractedFiles[filePath]) {
        extractedFiles[filePath] = { code, hidden: false, active: false };
      } else if (filePath === StylesCSSPath) {
        // Append CSS files
        extractedFiles[filePath].code += "\n\n" + code;
      }
    });

    // Add styles.css with base styles
    extractedFiles[StylesCSSPath] = {
      code: [sandboxStyle, extractedFiles[StylesCSSPath]?.code ?? ""].join(
        "\n\n"
      ),
      hidden: !extractedFiles[StylesCSSPath]?.active,
    };

    // Add HTML output helper files
    extractedFiles["/src/ShowRenderedHTML.js"] = {
      code: ShowRenderedHTML,
      hidden: false,
      active: false,
    };
    extractedFiles["/src/formatHTML.js"] = {
      code: formatHTML,
      hidden: true,
      active: false,
    };

    setFiles(extractedFiles);
  }, [children]);

  if ("/index.html" in (files || {})) {
    throw new Error(
      "You cannot use `index.html` file in sandboxes. " +
        "Only `public/index.html` is respected by Sandpack and CodeSandbox (where forks are created)."
    );
  }

  // Custom template with html-format dependency
  const templateWithHTMLFormat = {
    ...template,
    "/package.json": {
      code: JSON.stringify(htmlOutputPackageJSON, null, 2),
      hidden: true,
    },
  };

  // Render children in a hidden container for DOM extraction
  // Show Sandpack once files are extracted
  return (
    <div className="sandpack sandpack--playground w-full my-8" dir="ltr">
      {/* Hidden container for rendering children to extract code */}
      <div
        ref={containerRef}
        style={{
          position: "absolute",
          left: "-9999px",
          visibility: "hidden",
          pointerEvents: "none",
        }}
        aria-hidden="true"
      >
        {children}
      </div>

      {files && Object.keys(files).length > 0 ? (
        <SandpackProvider
          files={{ ...templateWithHTMLFormat, ...files }}
          theme={CustomTheme}
          customSetup={{
            environment: "create-react-app",
          }}
          options={{
            autorun,
            initMode: "user-visible",
            initModeObserverOptions: { rootMargin: "1400px 0px" },
            bundlerURL: "https://786946de.sandpack-bundler-4bw.pages.dev",
            logLevel: SandpackLogLevel.None,
          }}
        >
          <CustomPreset providedFiles={Object.keys(files)} />
        </SandpackProvider>
      ) : (
        <div className="min-h-[216px] flex items-center justify-center bg-fd-card rounded-lg border">
          <div className="text-fd-muted-foreground">Loading...</div>
        </div>
      )}
    </div>
  );
}

export default SandpackWithHTMLOutputRoot;
