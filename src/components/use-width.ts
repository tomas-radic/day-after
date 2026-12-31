"use client";
import { useCallback, useState } from "react";

/** Measures an element. The width is null until the browser has drawn it, and on the server. */
export function useWidth<Element extends HTMLElement>() {
  const [width, setWidth] = useState<number | null>(null);
  // React calls a ref function with the element when it appears, and the returned function when it goes.
  const ref = useCallback((element: Element | null) => {
    if (!element) return;
    const observer = new ResizeObserver(() => setWidth(element.clientWidth));
    observer.observe(element);
    return () => observer.disconnect();
  }, []);
  return [ref, width] as const;
}
