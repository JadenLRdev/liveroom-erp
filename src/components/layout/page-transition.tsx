"use client";

/**
 * Keyed wrapper around the route's children so each new page gets a short
 * fade on entry. The point is not decoration but *acknowledgement* — the
 * user sees the page change immediately, instead of staring at the previous
 * screen while the next one streams in.
 *
 * The animation is deliberately only an opacity fade (no translate, no
 * stagger) and lives on the main region, not individual sections.
 */

import { usePathname } from "next/navigation";

export function PageTransition({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  return (
    <div key={pathname} className="page-fade flex flex-1 flex-col gap-5">
      {children}
    </div>
  );
}
