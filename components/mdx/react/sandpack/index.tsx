"use client";

import { lazy, memo, Suspense, type ReactNode } from "react";

const SandpackRoot = lazy(() => import("./SandpackRoot"));
const SandpackWithHTMLOutputRoot = lazy(
  () => import("./SandpackWithHTMLOutput")
);

const SandpackGlimmer = () => (
  <div className="sandpack sandpack--playground my-8">
    <div className="sp-wrapper">
      <div className="shadow-lg dark:shadow-lg rounded-lg">
        <div className="bg-fd-muted h-10 dark:bg-fd-card flex justify-between items-center relative z-10 border-b border-fd-border rounded-t-lg rounded-b-none">
          <div className="px-4 lg:px-6">
            <div className="sp-tabs"></div>
          </div>
          <div className="px-3 flex items-center justify-end grow text-right"></div>
        </div>
        <div className="sp-layout min-h-[216px] flex items-stretch flex-wrap">
          <div className="sp-stack sp-editor max-h-[406px] h-auto overflow-auto">
            <div className="sp-code-editor">
              <div className="sp-cm sp-pristine">
                <div className="cm-editor">
                  <div>
                    <div className="cm-gutters ps-9 sticky min-h-[192px]">
                      <div className="cm-gutter cm-lineNumbers whitespace-pre sp-pre-placeholder font-mono text-sm text-fd-muted-foreground animate-pulse">
                        Loading...
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
          <div className="sp-stack order-last xl:order-2 max-h-[406px] h-auto">
            <div className="p-0 sm:p-2 md:p-4 lg:p-8 bg-fd-card dark:bg-fd-muted h-full relative rounded-b-lg lg:rounded-b-none overflow-auto"></div>
          </div>
        </div>
      </div>
    </div>
  </div>
);

interface SandpackProps {
  children: ReactNode;
  autorun?: boolean;
}

const Sandpack = memo(function SandpackWrapper(props: SandpackProps) {
  return (
    <Suspense fallback={<SandpackGlimmer />}>
      <SandpackRoot {...props} />
    </Suspense>
  );
});

export const SandpackWithHTMLOutput = memo(
  function SandpackWithHTMLOutputWrapper(props: SandpackProps) {
    return (
      <Suspense fallback={<SandpackGlimmer />}>
        <SandpackWithHTMLOutputRoot {...props} />
      </Suspense>
    );
  }
);

export default Sandpack;
