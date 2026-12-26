import { useEffect, type RefObject } from "react";

/**
 * Observes elements with `[data-reveal]` inside `containerRef` and adds
 * `is-revealed` once they enter the viewport. Respects reduced motion.
 */
export function useReveal(containerRef: RefObject<HTMLElement | null>, deps: readonly unknown[] = []) {
  useEffect(() => {
    const root = containerRef.current;
    if (!root) return;

    const targets = Array.from(root.querySelectorAll<HTMLElement>("[data-reveal]"));
    if (!targets.length) return;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reducedMotion || typeof IntersectionObserver === "undefined") {
      targets.forEach((el) => el.classList.add("is-revealed"));
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-revealed");
            observer.unobserve(entry.target);
          }
        }
      },
      { threshold: 0.12, rootMargin: "0px 0px -24px 0px" },
    );

    for (const el of targets) {
      if (!el.classList.contains("is-revealed")) {
        observer.observe(el);
      }
    }

    return () => observer.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);
}

