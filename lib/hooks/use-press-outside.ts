"use client";

import { useEffect, useRef, type RefObject } from "react";

/** Calls `onOutside` when a pointer press lands outside every element in `refs`, while `active`. */
export function usePressOutside(refs: RefObject<Element | null>[], onOutside: () => void, active: boolean) {
  const latest = useRef(onOutside);
  useEffect(() => { latest.current = onOutside; });

  useEffect(() => {
    if (!active) return;
    const handler = (event: PointerEvent) => {
      const target = event.target as Node;
      if (!refs.some((ref) => ref.current?.contains(target))) latest.current();
    };
    document.addEventListener("pointerdown", handler);
    return () => document.removeEventListener("pointerdown", handler);
  }, [active]); // refs are stable ref objects
}
