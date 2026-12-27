"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { useMe } from "@/lib/auth/session";
import { NAV } from "./nav";

function Icon({ d }: { d: string }) {
  return (
    <svg viewBox="0 0 24 24" className="h-[18px] w-[18px] shrink-0" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden>
      <path d={d} strokeLinecap="square" strokeLinejoin="miter" />
    </svg>
  );
}

const active = (path: string, href: string) => (href === "/" ? path === "/" : path.startsWith(href));

/** Icons with labels on desktop (foldable to icons only, remembered per browser); a bottom bar on phones. */
export function Sidebar() {
  const path = usePathname();
  const { data: me } = useMe();
  const [wide, setWide] = useState(true);
  useEffect(() => {
    try {
      setWide(localStorage.getItem("sidebar") !== "narrow");
    } catch {
      /* storage blocked */
    }
  }, []);
  const fold = () =>
    setWide((w) => {
      try {
        localStorage.setItem("sidebar", w ? "narrow" : "wide");
      } catch {
        /* ignore */
      }
      return !w;
    });
  const items = NAV.filter((n) => ("operator" in n ? me?.role === "operator" : !("private" in n) || Boolean(me)));
  return (
    <>
      <nav aria-label="Main" className={`sticky top-0 hidden h-screen shrink-0 flex-col border-r border-line bg-surface md:flex ${wide ? "w-56" : "w-16"}`}>
        <Link href="/" className="flex h-14 items-center gap-2.5 border-b border-line px-4">
          <span className="bg-umber px-1.5 py-0.5 text-xs font-semibold tracking-wider text-white">GT</span>
          {wide ? <span className="font-serif text-lg">GeoTrade-AI</span> : null}
        </Link>
        <ul className="flex flex-1 flex-col gap-px overflow-y-auto py-2">
          {items.map((n) => {
            const on = active(path, n.href);
            return (
              <li key={n.href}>
                <Link
                  href={n.href}
                  aria-current={on ? "page" : undefined}
                  title={wide ? undefined : n.label}
                  className={`flex items-center gap-3 border-l-2 px-4 py-2 text-sm ${on ? "border-accent bg-umber/25 text-fg" : "border-transparent text-muted hover:text-fg"}`}
                >
                  <Icon d={n.icon} />
                  <span className={wide ? "" : "sr-only"}>{n.label}</span>
                </Link>
              </li>
            );
          })}
        </ul>
        <button
          type="button"
          onClick={fold}
          aria-expanded={wide}
          aria-label={wide ? "Collapse sidebar" : "Expand sidebar"}
          className="flex h-10 items-center gap-3 border-t border-line px-4 text-xs text-muted hover:text-fg"
        >
          <svg viewBox="0 0 10 10" className={`h-3 w-3 ${wide ? "rotate-180" : ""}`} aria-hidden>
            <path d="M3 1l4 4-4 4" fill="none" stroke="currentColor" strokeWidth="1.4" />
          </svg>
          {wide ? "Collapse" : null}
        </button>
      </nav>
      <nav aria-label="Main" className="fixed inset-x-0 bottom-0 z-40 flex border-t border-line bg-surface md:hidden">
        {items.slice(0, 5).map((n) => (
          <Link
            key={n.href}
            href={n.href}
            aria-current={active(path, n.href) ? "page" : undefined}
            className={`flex flex-1 flex-col items-center gap-0.5 py-2 text-[11px] ${active(path, n.href) ? "text-accent" : "text-muted"}`}
          >
            <Icon d={n.icon} />
            {n.label}
          </Link>
        ))}
      </nav>
    </>
  );
}
