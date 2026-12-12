"use client";

import type { ReactNode } from "react";
import { ReactQueryProvider } from "@/providers/query-provider";

export function Providers({ children }: { children: ReactNode }) {
  return <ReactQueryProvider>{children}</ReactQueryProvider>;
}
