"use client";

import { useEffect, useId, useState } from "react";

const key = (id: string) => `panel:${id}`;

/** Sharp-cornered panel with a serif title, optional help text and actions, and a small collapse button
 *  next to the title. The folded state is remembered per browser under `panel:<id>`. */
export function Panel({
  id,
  title,
  help,
  actions,
  children,
  className = "",
  bodyClassName = "p-4",
}: {
  id: string;
  title: React.ReactNode;
  help?: string;
  actions?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
  bodyClassName?: string;
}) {
  const [open, setOpen] = useState(true);
  const bodyId = useId();
  useEffect(() => {
    try {
      setOpen(localStorage.getItem(key(id)) !== "closed");
    } catch {
      /* storage blocked: panels just start open */
    }
  }, [id]);
  const toggle = () => {
    setOpen((o) => {
      try {
        localStorage.setItem(key(id), o ? "closed" : "open");
      } catch {
        /* ignore */
      }
      return !o;
    });
  };
  return (
    <section className={`card flex min-w-0 flex-col ${className}`} data-panel={id}>
      <header className={`flex min-h-11 items-center gap-2 px-4 ${open ? "border-b border-line" : ""}`}>
        <h2 className="text-base font-medium">{title}</h2>
        <button
          type="button"
          onClick={toggle}
          aria-expanded={open}
          aria-controls={bodyId}
          aria-label={`${open ? "Collapse" : "Expand"} ${typeof title === "string" ? title : "panel"}`}
          className="flex h-5 w-5 items-center justify-center border border-line text-muted hover:text-fg"
        >
          <svg viewBox="0 0 10 10" className={`h-2.5 w-2.5 transition-transform ${open ? "" : "-rotate-90"}`} aria-hidden>
            <path d="M1 3l4 4 4-4" fill="none" stroke="currentColor" strokeWidth="1.4" />
          </svg>
        </button>
        {help ? (
          <span className="cursor-help text-xs text-muted" title={help} aria-label={help}>
            ?
          </span>
        ) : null}
        {actions ? <div className="ml-auto flex items-center gap-2">{actions}</div> : null}
      </header>
      {open ? (
        <div id={bodyId} className={`min-h-0 flex-1 ${bodyClassName}`}>
          {children}
        </div>
      ) : null}
    </section>
  );
}

/** Square segmented tabs (the "pill" row). Pass role="tablist" semantics through for screen readers. */
export function Tabs<T extends string>({
  value,
  options,
  onChange,
  label,
  size = "md",
}: {
  value: T;
  options: readonly (T | { value: T; label: string })[];
  onChange: (v: T) => void;
  label: string;
  size?: "sm" | "md";
}) {
  return (
    <div role="tablist" aria-label={label} className="inline-flex border border-line">
      {options.map((o) => {
        const v = typeof o === "string" ? o : o.value;
        const text = typeof o === "string" ? o : o.label;
        const on = v === value;
        return (
          <button
            key={v}
            type="button"
            role="tab"
            aria-selected={on}
            onClick={() => onChange(v)}
            className={`${size === "sm" ? "px-2 py-0.5 text-xs" : "px-3 py-1 text-sm"} border-l border-line first:border-l-0 ${on ? "bg-umber text-white" : "text-muted hover:text-fg"}`}
          >
            {text}
          </button>
        );
      })}
    </div>
  );
}
