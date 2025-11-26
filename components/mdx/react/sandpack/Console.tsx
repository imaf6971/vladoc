"use client";

import { useState, useRef, useEffect } from "react";
import { useSandpack, SandpackCodeViewer } from "@codesandbox/sandpack-react";
import type { SandpackMessageConsoleMethods } from "@codesandbox/sandpack-client";

const getType = (
  message: SandpackMessageConsoleMethods
): "info" | "warning" | "error" => {
  if (message === "log" || message === "info") {
    return "info";
  }

  if (message === "warn") {
    return "warning";
  }

  return "error";
};

const getColor = (message: SandpackMessageConsoleMethods): string => {
  if (message === "warn") {
    return "text-yellow-500";
  } else if (message === "error") {
    return "text-red-500";
  } else {
    return "text-fd-muted-foreground";
  }
};

// based on https://github.com/tmpfs/format-util/blob/0e62d430efb0a1c51448709abd3e2406c14d8401/format.js#L1
function formatStr(...inputArgs: unknown[]): unknown[] {
  const maybeMessage = inputArgs[0];
  if (typeof maybeMessage !== "string") {
    return inputArgs;
  }
  const args = inputArgs.slice(1);
  let formatted: string = String(maybeMessage);
  if (args.length) {
    const REGEXP = /(%?)(%([jds]))/g;

    formatted = formatted.replace(REGEXP, (match, escaped, _ptn, flag) => {
      let arg = args.shift();
      switch (flag) {
        case "s":
          arg += "";
          break;
        case "d":
        case "i":
          arg = parseInt(String(arg), 10).toString();
          break;
        case "f":
          arg = parseFloat(String(arg)).toString();
          break;
      }
      if (!escaped) {
        return String(arg);
      }
      args.unshift(arg);
      return match;
    });
  }

  if (args.length) {
    for (let i = 0; i < args.length; i++) {
      formatted += " " + String(args[i]);
    }
  }

  return [formatted.replace(/%{2,2}/g, "%")];
}

type ConsoleData = Array<{
  data: Array<string | Record<string, string>>;
  id: string;
  method: SandpackMessageConsoleMethods;
}>;

const MAX_MESSAGE_COUNT = 100;

export const SandpackConsole = ({ visible }: { visible: boolean }) => {
  const { listen } = useSandpack();
  const [logs, setLogs] = useState<ConsoleData>([]);
  const wrapperRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let isActive = true;
    const unsubscribe = listen((message) => {
      if (!isActive) {
        console.warn("Received an unexpected log from Sandpack.");
        return;
      }
      if (
        (message.type === "start" && message.firstLoad) ||
        message.type === "refresh"
      ) {
        setLogs([]);
      }
      if (message.type === "console" && message.codesandbox) {
        setLogs((prev) => {
          const newLogs = message.log
            .filter((consoleData) => {
              if (!consoleData.method) {
                return false;
              }
              if (
                typeof consoleData.data[0] === "string" &&
                consoleData.data[0].indexOf("The above error occurred") !== -1
              ) {
                return false;
              }
              return true;
            })
            .map((consoleData) => {
              return {
                ...consoleData,
                data: formatStr(...consoleData.data) as Array<
                  string | Record<string, string>
                >,
              };
            });
          let messages = [...prev, ...newLogs];
          while (messages.length > MAX_MESSAGE_COUNT) {
            messages.shift();
          }
          return messages;
        });
      }
    });

    return () => {
      unsubscribe();
      isActive = false;
    };
  }, [listen]);

  const [isExpanded, setIsExpanded] = useState(true);

  useEffect(() => {
    if (wrapperRef.current) {
      wrapperRef.current.scrollTop = wrapperRef.current.scrollHeight;
    }
  }, [logs]);

  if (!visible || logs.length === 0) {
    return null;
  }

  return (
    <div className="absolute border-t border-fd-border bg-fd-background dark:bg-fd-card bottom-0 w-full">
      <div className="flex justify-between">
        <button
          className="flex items-center p-1 text-fd-foreground"
          onClick={() => setIsExpanded(!isExpanded)}
        >
          <ChevronIcon direction={isExpanded ? "down" : "right"} />
          <span className="ps-1 text-sm">Console ({logs.length})</span>
        </button>
        <button
          className="p-1 text-fd-muted-foreground hover:text-fd-foreground"
          onClick={() => {
            setLogs([]);
          }}
        >
          <svg
            viewBox="0 0 24 24"
            width="18"
            height="18"
            stroke="currentColor"
            strokeWidth="2"
            fill="none"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <circle cx="12" cy="12" r="10"></circle>
            <line x1="4.93" y1="4.93" x2="19.07" y2="19.07"></line>
          </svg>
        </button>
      </div>
      {isExpanded && (
        <div className="w-full h-full border-t border-fd-border bg-fd-background dark:bg-fd-card min-h-[28px] console">
          <div className="max-h-40 h-auto overflow-auto" ref={wrapperRef}>
            {logs.map(({ data, id, method }) => {
              return (
                <div
                  key={id}
                  className={`first:border-none border-t border-fd-border text-md p-1 ps-2 leading-6 font-mono min-h-[32px] whitespace-pre-wrap console-${getType(
                    method
                  )} ${getColor(method)}`}
                >
                  <span className="console-message">
                    {data.map((msg, index) => {
                      if (typeof msg === "string") {
                        return <span key={`${msg}-${index}`}>{msg}</span>;
                      }

                      let children;
                      if (msg != null && typeof msg["@t"] === "string") {
                        children = msg["@t"];
                      } else {
                        try {
                          children = JSON.stringify(msg, null, 2);
                        } catch {
                          try {
                            children = Object.prototype.toString.call(msg);
                          } catch {
                            children = "[" + typeof msg + "]";
                          }
                        }
                      }

                      return (
                        <span
                          className="console-span"
                          key={`${JSON.stringify(msg)}-${index}`}
                        >
                          <SandpackCodeViewer
                            initMode="user-visible"
                            showTabs={false}
                            code={children}
                          />
                        </span>
                      );
                    })}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};

function ChevronIcon({ direction }: { direction: "down" | "right" }) {
  return (
    <svg
      className={`w-4 h-4 transition-transform ${
        direction === "down" ? "rotate-90" : ""
      }`}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
    >
      <polyline points="9 18 15 12 9 6" />
    </svg>
  );
}


