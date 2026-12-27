"use client";

import Link from "next/link";
import { useState } from "react";
import { Gauge } from "@/components/Gauge";
import { NewsCard } from "@/components/NewsCard";
import { Panel, Tabs } from "@/components/Panel";
import { EmptyState, ErrorState, SkeletonList, StaleNote } from "@/components/states";
import type { SectorSummary, Spike, StockSummary } from "@/lib/api/client";
import { useOverview, useSpikes, useStocks } from "@/lib/api/hooks";
import { fmtIndex, fmtPct, fmtPrice, timeAgo } from "@/lib/format";
import { useLive } from "@/lib/sse/live";

type Mode = "price" | "sentiment";
const MODES = [
  { value: "price", label: "Price %" },
  { value: "sentiment", label: "Sentiment" },
] as const;

const move = (s: StockSummary, mode: Mode) => (mode === "price" ? (s.price?.change_pct ?? null) : s.sentiment.delta_24h);
const fmtMove = (v: number, mode: Mode) => (mode === "price" ? fmtPct(v) : fmtIndex(v));

function MarketPanel({ index, delta, lastArticle }: { index: number; delta: number; lastArticle?: string | null }) {
  return (
    <Panel id="home-market" title="Market sentiment" help="Market-cap weighted news sentiment across the NIFTY 50, from -100 to +100." className="xl:col-span-3">
      <div className="flex h-full flex-col items-center justify-center gap-3 py-2">
        <Gauge value={index} label="NIFTY 50 news sentiment" />
        <dl className="grid w-full grid-cols-2 border-t border-line pt-3 text-center text-xs">
          <div>
            <dt className="text-muted">24h change</dt>
            <dd className={`num mt-0.5 text-sm font-medium ${delta > 0 ? "text-pos" : delta < 0 ? "text-neg" : ""}`}>{fmtIndex(delta)}</dd>
          </div>
          <div className="border-l border-line">
            <dt className="text-muted">Latest story</dt>
            <dd className="mt-0.5 text-sm">{timeAgo(lastArticle)}</dd>
          </div>
        </dl>
      </div>
    </Panel>
  );
}

function MoverRows({ title, rows, mode, max }: { title: string; rows: StockSummary[]; mode: Mode; max: number }) {
  return (
    <div>
      <h3 className="px-4 pb-1 pt-3 font-sans text-[11px] font-medium uppercase tracking-wider text-muted">{title}</h3>
      {rows.length ? (
        <ul>
          {rows.map((s) => {
            const v = move(s, mode) ?? 0;
            return (
              <li key={s.ticker}>
                <Link href={`/stocks/${encodeURIComponent(s.ticker)}`} className="grid grid-cols-[6.5rem_1fr_5.5rem_4rem] items-center gap-3 px-4 py-1.5 text-sm hover:bg-raised/60">
                  <span className="truncate whitespace-nowrap font-medium">{s.ticker}</span>
                  <span className="h-1 bg-line" aria-hidden>
                    <span className={`block h-1 ${v >= 0 ? "bg-pos" : "bg-neg"}`} style={{ width: `${Math.min(Math.abs(v) / max, 1) * 100}%` }} />
                  </span>
                  <span className="num text-right text-muted">{mode === "price" ? `₹${fmtPrice(s.price?.last)}` : fmtIndex(s.sentiment.index)}</span>
                  <span className={`num text-right font-medium ${v >= 0 ? "text-pos" : "text-neg"}`}>{fmtMove(v, mode)}</span>
                </Link>
              </li>
            );
          })}
        </ul>
      ) : (
        <p className="px-4 py-2 text-sm text-muted">No moves in the last 24 hours.</p>
      )}
    </div>
  );
}

function MoversPanel({ stocks }: { stocks: StockSummary[] }) {
  const [mode, setMode] = useState<Mode>("price");
  const ranked = stocks.filter((s) => move(s, mode) !== null).sort((a, b) => (move(b, mode) ?? 0) - (move(a, mode) ?? 0));
  const up = ranked.filter((s) => (move(s, mode) ?? 0) > 0).slice(0, 5);
  const down = ranked.filter((s) => (move(s, mode) ?? 0) < 0).reverse().slice(0, 5);
  const max = Math.max(...[...up, ...down].map((s) => Math.abs(move(s, mode) ?? 0)), mode === "price" ? 1 : 5);
  return (
    <Panel
      id="home-movers"
      title="Gainers & losers"
      help="Price %: today's move. Sentiment: change in the news sentiment index over 24 hours."
      actions={<Tabs label="Rank by" value={mode} options={MODES} onChange={setMode} size="sm" />}
      className="xl:col-span-4"
      bodyClassName="pb-2"
    >
      <MoverRows title={mode === "price" ? "Top gainers" : "Rising sentiment (24h)"} rows={up} mode={mode} max={max} />
      <MoverRows title={mode === "price" ? "Top losers" : "Falling sentiment (24h)"} rows={down} mode={mode} max={max} />
    </Panel>
  );
}

/** Tint strength follows the size of the move; the sign is also in the number, never colour alone. */
function tile(v: number, full: number, flat: number) {
  if (Math.abs(v) < flat) return { backgroundColor: "rgb(var(--raised))", borderColor: "rgb(var(--line))" };
  const a = (Math.min(Math.abs(v) / full, 1) * 0.12 + 0.05).toFixed(2); // capped so text keeps 4.5:1
  return { backgroundColor: `rgb(var(${v >= 0 ? "--pos" : "--neg"}) / ${a})`, borderColor: `rgb(var(${v >= 0 ? "--pos" : "--neg"}) / ${(Number(a) * 3).toFixed(2)})` };
}

function HeatmapPanel({ sectors, stocks }: { sectors: SectorSummary[]; stocks: StockSummary[] }) {
  const [mode, setMode] = useState<Mode>("price");
  const price = (id: string) => {
    const moves = stocks.filter((s) => s.sector_id === id && s.price?.change_pct != null).map((s) => s.price?.change_pct ?? 0);
    return moves.length ? moves.reduce((a, b) => a + b, 0) / moves.length : null;
  };
  const tiles = sectors
    .map((s) => ({ s, v: mode === "price" ? price(s.id) : s.index }))
    .filter((t): t is { s: SectorSummary; v: number } => t.v !== null)
    .sort((a, b) => b.v - a.v);
  const flat = mode === "price" ? 0.05 : 1; // smaller moves read as unchanged, not as a gain or loss
  return (
    <Panel
      id="home-heatmap"
      title="Sector heatmap"
      help="Price %: average day move of the sector's NIFTY 50 stocks. Sentiment: market-cap weighted news sentiment."
      actions={<Tabs label="Colour by" value={mode} options={MODES} onChange={setMode} size="sm" />}
      className="xl:col-span-5"
    >
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 2xl:grid-cols-4" aria-label="Sector heat map">
        {tiles.map(({ s, v }) => (
          <Link key={s.id} href={`/sectors/${s.id}`} title={s.name} style={tile(v, mode === "price" ? 2 : 40, flat)} className="border px-3 py-2.5 hover:border-accent">
            <span className="block truncate text-xs text-muted">{s.name}</span>
            <span className={`num mt-1 block text-lg font-semibold ${Math.abs(v) < flat ? "text-muted" : v > 0 ? "text-pos" : "text-neg"}`}>{fmtMove(v, mode)}</span>
            <span className="num block text-[11px] text-muted">
              {mode === "price" ? `${s.stock_count} stocks` : `${s.articles_24h} stories · Δ ${fmtIndex(s.delta_24h)}`}
            </span>
          </Link>
        ))}
      </div>
    </Panel>
  );
}

function SpikesPanel({ spikes }: { spikes: Spike[] }) {
  return (
    <Panel id="home-spikes" title="Unusual coverage" help="Stocks whose 24-hour story count is more than three standard deviations above their usual level." className="xl:col-span-4 xl:self-start" bodyClassName="">
      {spikes.length ? (
        <ul className="divide-y divide-line">
          {spikes.map((s) => (
            <li key={s.ticker}>
              <Link href={`/stocks/${encodeURIComponent(s.ticker)}`} className="flex items-center justify-between gap-3 px-4 py-2.5 text-sm hover:bg-raised/60">
                <span className="font-medium">{s.ticker}</span>
                <span className="num text-xs text-muted">
                  {s.n_stories} stories · usually {s.baseline_mean.toFixed(1)} · z {s.z_score.toFixed(1)}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      ) : (
        <p className="px-4 py-6 text-center text-sm text-muted">No unusual news coverage in the last 24 hours.</p>
      )}
    </Panel>
  );
}

export default function OverviewPage() {
  const { data, error, refetch } = useOverview();
  const stocks = useStocks();
  const spikes = useSpikes();
  const { newItems } = useLive();
  if (error) return <ErrorState error={error} onRetry={() => refetch()} />;
  if (!data) return <SkeletonList rows={6} />;
  const stale = data.freshness.last_article_at && Date.now() - new Date(data.freshness.last_article_at).getTime() > 6 * 3600_000;
  const latest = [...newItems.filter((n) => !data.latest_news.some((d) => d.id === n.id)), ...data.latest_news].slice(0, 10);
  const fresh = new Set(newItems.map((n) => n.id));
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h1 className="text-2xl">Market overview</h1>
        <p className="text-xs text-muted">News sentiment and prices for the NIFTY 50. Not investment advice.</p>
      </div>
      {stale ? <StaleNote>No new stories for {timeAgo(data.freshness.last_article_at)}. Feeds may be quiet or delayed.</StaleNote> : null}
      <div className="grid gap-4 xl:grid-cols-12">
        <MarketPanel index={data.market.index} delta={data.market.delta_24h} lastArticle={data.freshness.last_article_at} />
        <MoversPanel stocks={stocks.data ?? []} />
        <HeatmapPanel sectors={data.sectors} stocks={stocks.data ?? []} />
        <Panel
          id="home-news"
          title="News"
          help="The latest scored stories; new ones arrive live."
          actions={
            <Link href="/news" className="text-xs text-accent hover:underline">
              News explorer
            </Link>
          }
          className="xl:col-span-8"
          bodyClassName="space-y-2 p-3"
        >
          {latest.length ? latest.map((n) => <NewsCard key={n.id} item={n} fresh={fresh.has(n.id)} />) : <EmptyState title="No stories yet" />}
        </Panel>
        <SpikesPanel spikes={spikes.data ?? []} />
      </div>
    </div>
  );
}
