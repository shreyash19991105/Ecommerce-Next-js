"use client";

import { useEffect, useState } from "react";

/** True only after the component has mounted — guards against hydration mismatch. */
export function useMounted(): boolean {
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  return mounted;
}
