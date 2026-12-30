"use client";
import { useEffect, useEffectEvent, useRef, type MouseEvent } from "react";

type Filters = Record<string, string | number>;
// One tab, one recent visit. No persisted queries, personal data or cached grants.
let recent:
  | {
      owner: string;
      path: string;
      filters: Filters;
      top: number;
      until: number;
    }
  | undefined;
function currentList() {
  return location.pathname === "/belajar" && !location.search
    ? "/belajar?tab=classes"
    : location.pathname + location.search;
}
export function useReturnPosition<T extends Filters>(
  owner: string,
  ready: boolean,
  filters: T,
  restore: (data: T) => void,
) {
  const restored = useRef(false);
  const apply = useEffectEvent((data: T) => restore(data));
  useEffect(() => {
    if (!owner || !ready || restored.current) return;

    const saved = recent;
    if (
      !saved ||
      saved.owner !== owner ||
      Date.now() > saved.until ||
      saved.path !== currentList() ||
      location.hash
    )
      return;
    apply(saved.filters as T);
    const frame = requestAnimationFrame(() => {
      restored.current = true;
      window.scrollTo({ top: saved.top, behavior: "instant" });
    });
    return () => cancelAnimationFrame(frame);
  }, [owner, ready]);
  return (e: MouseEvent<HTMLElement>) => {
    if (
      !owner ||
      !ready ||
      e.ctrlKey ||
      e.metaKey ||
      e.shiftKey ||
      e.altKey ||
      e.button !== 0
    )
      return;
    const link = (e.target as Element).closest("a");
    if (
      !link ||
      link.target === "_blank" ||
      link.origin !== location.origin ||
      link.hasAttribute("download")
    )
      return;
    recent = {
      owner,
      path: currentList(),
      filters,
      top: window.scrollY,
      until: Date.now() + 30 * 60 * 1000,
    };
  };
}
