"use client";

import { useEffect } from "react";
import { useParams } from "next/navigation";

export function LangScript() {
  const params = useParams();
  const lang = params.lang as string;

  useEffect(() => {
    if (typeof document !== "undefined") {
      document.documentElement.lang = lang;
    }
  }, [lang]);

  return null;
}
