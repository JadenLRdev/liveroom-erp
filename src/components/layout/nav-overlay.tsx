"use client";

/**
 * Dimmed overlay with a centered spinner, shown over the main content area
 * while a client-side navigation is in flight.
 *
 * Why an overlay instead of a top progress bar: the previous bar confirmed a
 * click was heard but didn't stop the user from clicking again. A full
 * overlay both signals "working" and blocks re-clicks on the stale content.
 * The sidebar and topbar stay interactive (the overlay only covers <main>),
 * so the user can still redirect themselves to a different route.
 *
 * Start  — document-level click listener on <a> elements whose href resolves
 *          to a different same-origin path. Catches every <Link> in the app
 *          without each callsite having to opt in.
 * End    — the next pathname + search-params change after a start.
 *
 * Shown  — only after a 120ms delay, so fast prefetched navigations never
 *          flash the overlay. Snapped off instantly on completion.
 */

import { usePathname, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useRef, useState } from "react";

const SHOW_DELAY_MS = 120;

function NavOverlayInner() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [visible, setVisible] = useState(false);

  const navStartedRef = useRef(false);
  const showTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    function startIfInternalNav(event: MouseEvent) {
      if (event.button !== 0) return;
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      if (event.defaultPrevented) return;

      const anchor = (event.target as HTMLElement | null)?.closest("a");
      if (!anchor) return;
      if (anchor.dataset.navProgress === "off") return;

      const href = anchor.getAttribute("href");
      if (!href) return;
      if (anchor.target && anchor.target !== "_self") return;
      if (anchor.hasAttribute("download")) return;
      if (
        href.startsWith("http://") ||
        href.startsWith("https://") ||
        href.startsWith("mailto:") ||
        href.startsWith("tel:") ||
        href.startsWith("#")
      ) {
        return;
      }

      let next: URL;
      try {
        next = new URL(anchor.href, window.location.href);
      } catch {
        return;
      }
      if (next.origin !== window.location.origin) return;

      const sameDoc =
        next.pathname === window.location.pathname &&
        next.search === window.location.search;
      if (sameDoc) return;

      navStartedRef.current = true;
      if (showTimerRef.current) clearTimeout(showTimerRef.current);
      // Delay reveal so a prefetched/instant navigation doesn't flash.
      showTimerRef.current = setTimeout(() => setVisible(true), SHOW_DELAY_MS);
    }

    document.addEventListener("click", startIfInternalNav, true);
    return () => document.removeEventListener("click", startIfInternalNav, true);
  }, []);

  useEffect(() => {
    if (!navStartedRef.current) return;
    navStartedRef.current = false;
    if (showTimerRef.current) {
      clearTimeout(showTimerRef.current);
      showTimerRef.current = null;
    }
    setVisible(false);
    // Intentionally depends on both pathname and searchParams so query-only
    // navigations (filters etc.) also close the overlay.
  }, [pathname, searchParams]);

  return (
    <div
      className="nav-overlay"
      data-visible={visible ? "true" : "false"}
      // Keep the overlay out of flow when idle so it never catches clicks.
      aria-hidden={!visible}
      role="status"
      aria-live="polite"
    >
      <div className="nav-overlay__card">
        <svg
          className="nav-overlay__spinner"
          viewBox="0 0 48 48"
          aria-hidden
          focusable="false"
        >
          <circle
            cx="24"
            cy="24"
            r="18"
            fill="none"
            stroke="currentColor"
            strokeOpacity="0.18"
            strokeWidth="4"
          />
          <circle
            cx="24"
            cy="24"
            r="18"
            fill="none"
            stroke="currentColor"
            strokeWidth="4"
            strokeLinecap="round"
            strokeDasharray="32 120"
          />
        </svg>
        <span className="sr-only">Loading next page</span>
      </div>
    </div>
  );
}

export function NavOverlay() {
  // useSearchParams needs a Suspense boundary during server rendering.
  return (
    <Suspense fallback={null}>
      <NavOverlayInner />
    </Suspense>
  );
}
