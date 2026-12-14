"use client";

import * as React from "react";
import { ToastProvider } from "./toast-provider";

/** Client-side providers mounted once at the root layout. */
export function AppProviders({ children }: { children: React.ReactNode }) {
  return <ToastProvider>{children}</ToastProvider>;
}
