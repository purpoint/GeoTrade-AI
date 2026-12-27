"use client";

import Link from "next/link";
import { useTickerTape } from "@/lib/api/hooks";
import { fmtPct, fmtPrice } from "@/lib/format";

export function TickerTape() {
  const { data } = useTickerTape();
  if (!data?.length) return <div className="h-9 border-b border-line bg-bg" />;
  const items = [...data, ...data]; // duplicated so the loop is seamless
  return (
    <div className="flex h-9 items-center overflow-hidden border-b border-line bg-bg" aria-label="NIFTY 50 ticker tape">
      <span className="z-10 flex h-full shrink-0 items-center border-r border-line bg-bg px-3 text-[11px] font-medium tracking-wider text-muted">NIFTY 50</span>
      <div className="tape flex w-max items-center gap-7 whitespace-nowrap px-4 text-xs">
        {items.map((t, i) => (
          <Link key={`${t.ticker}-${i}`} href={`/stocks/${encodeURIComponent(t.ticker)}`} className="flex items-center gap-2 text-muted hover:text-fg" tabIndex={i < data.length ? 0 : -1}>
            <span className="font-medium text-fg">{t.ticker}</span>
            <span className="num">₹{fmtPrice(t.last)}</span>
            <span className={`num ${(t.change_pct ?? 0) >= 0 ? "text-pos" : "text-neg"}`}>{fmtPct(t.change_pct)}</span>
          </Link>
        ))}
      </div>
    </div>
  );
}
