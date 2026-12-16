"use client";

import type { ReactNode } from "react";

export function PrintButton({
  className,
  children = "Print sheet",
}: {
  className?: string;
  children?: ReactNode;
}) {
  return (
    <button type="button" onClick={() => window.print()} className={className}>
      {children}
    </button>
  );
}
