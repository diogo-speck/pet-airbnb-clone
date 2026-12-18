"use client";

import { useEffect } from "react";

/**
 * Jumps to the top when a page mounts. The global smooth scrolling would
 * otherwise leave the fixed header covering the page title after a redirect.
 */
export default function useScrollToTop() {
  useEffect(() => {
    const root = document.documentElement;
    const previous = root.style.scrollBehavior;

    root.style.scrollBehavior = "auto";
    window.scrollTo(0, 0);
    root.style.scrollBehavior = previous;
  }, []);
}
