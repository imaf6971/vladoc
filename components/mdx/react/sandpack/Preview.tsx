'use client';

import { useRef, useState, useEffect, useMemo, useId, type CSSProperties } from 'react';
import { useSandpack, SandpackStack } from '@codesandbox/sandpack-react';
import { ErrorMessage } from './ErrorMessage';
import { SandpackConsole } from './Console';
import { LoadingOverlay } from './LoadingOverlay';

export type LintDiagnostic = {
  line: number;
  column: number;
  severity: 'warning' | 'error';
  message: string;
}[];

type CustomPreviewProps = {
  className?: string;
  isExpanded: boolean;
  lintErrors: LintDiagnostic;
};

function useDebounced<T>(value: T): T {
  const ref = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [saved, setSaved] = useState(value);
  useEffect(() => {
    if (ref.current) {
      clearTimeout(ref.current);
    }
    ref.current = setTimeout(() => {
      setSaved(value);
    }, 300);
  }, [value]);
  return saved;
}

export function Preview({
  isExpanded,
  className,
  lintErrors,
}: CustomPreviewProps) {
  const { sandpack, listen } = useSandpack();
  const [bundlerIsReady, setBundlerIsReady] = useState(false);
  const [showLoading, setShowLoading] = useState(false);
  const [iframeComputedHeight, setComputedAutoHeight] = useState<number | null>(
    null
  );

  let { error: rawError, registerBundler, unregisterBundler } = sandpack;

  if (
    rawError &&
    rawError.message === '_csbRefreshUtils.prelude is not a function'
  ) {
    rawError = null;
  }

  if (rawError && rawError.message.includes('Example Error:')) {
    rawError = null;
  }

  const firstLintError = useMemo(() => {
    if (lintErrors.length === 0) {
      return null;
    } else {
      const { line, column, message } = lintErrors[0];
      return {
        title: 'Lint Error',
        message: `${line}:${column} - ${message}`,
      };
    }
  }, [lintErrors]);

  if (rawError == null || rawError.title === 'Runtime Exception') {
    if (firstLintError !== null) {
      rawError = firstLintError;
    }
  }

  if (rawError != null && rawError.title === 'Runtime Exception') {
    rawError.title = 'Runtime Error';
  }

  const error = useDebounced(rawError);

  const clientId = useId();
  const iframeRef = useRef<HTMLIFrameElement | null>(null);

  const sandpackIdle = sandpack.status === 'idle';

  useEffect(function createBundler() {
    const iframeElement = iframeRef.current!;
    registerBundler(iframeElement, clientId);

    return () => {
      unregisterBundler(clientId);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(
    function bundlerListener() {
      let timeout: ReturnType<typeof setTimeout>;

      const unsubscribe = listen((message) => {
        if (message.type === 'resize') {
          setComputedAutoHeight(message.height);
        } else if (message.type === 'start') {
          if (message.firstLoad) {
            setBundlerIsReady(false);
          }

          timeout = setTimeout(() => {
            setShowLoading(true);
          }, 500);
        } else if (message.type === 'done') {
          setBundlerIsReady(true);
          setShowLoading(false);
          clearTimeout(timeout);
        }
      }, clientId);

      return () => {
        clearTimeout(timeout);
        setBundlerIsReady(false);
        setComputedAutoHeight(null);
        unsubscribe();
      };
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [sandpackIdle]
  );

  const hideContent = error || !iframeComputedHeight || !bundlerIsReady;

  const iframeWrapperPosition = (): CSSProperties => {
    if (hideContent) {
      return { position: 'relative' };
    }

    if (isExpanded) {
      return { position: 'sticky', top: 'calc(2em + 64px)' };
    }

    return {};
  };

  return (
    <SandpackStack className={className}>
      <div
        className={`p-0 sm:p-2 md:p-4 lg:p-8 bg-fd-card dark:bg-fd-muted h-full relative md:rounded-b-lg lg:rounded-b-none ${
          !isExpanded && (error || bundlerIsReady) ? 'overflow-auto' : ''
        }`}>
        <div style={iframeWrapperPosition()}>
          <iframe
            ref={iframeRef}
            className={`rounded-t-none bg-white md:shadow-md sm:rounded-lg w-full max-w-full transition-opacity ${
              hideContent
                ? 'absolute opacity-0 pointer-events-none duration-75'
                : 'opacity-100 duration-150'
            }`}
            title="Sandbox Preview"
            style={{
              height: iframeComputedHeight || '15px',
              zIndex: isExpanded ? 'initial' : -1,
            }}
          />
        </div>

        {error && (
          <div
            className={`z-50 ${isExpanded ? 'sticky top-8' : ''}`}>
            <ErrorMessage error={error} />
          </div>
        )}

        <LoadingOverlay
          clientId={clientId}
          dependenciesLoading={!bundlerIsReady && iframeComputedHeight === null}
          forceLoading={showLoading}
        />
      </div>
      <SandpackConsole visible={!error} />
    </SandpackStack>
  );
}



