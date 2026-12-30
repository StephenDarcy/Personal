"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { mountSkyline } from "./controls";

export function Skyline({ children }: { children: ReactNode }) {
  const root = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (root.current) return mountSkyline(root.current);
  }, []);
  return (
    <div id="darcy-dublin" ref={root}>
      {children}
    </div>
  );
}
