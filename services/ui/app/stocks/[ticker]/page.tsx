"use client";

import Link from "next/link";
import { use, useState } from "react";
import { EventChip } from "@/components/EventChip";
import { Panel, Tabs } from "@/components/Panel";
import { SpikeBadge } from "@/components/Extras";
import { NewsFeed } from "@/components/NewsFeed";
import { PriceSentimentChart } from "@/components/PriceSentimentChart";
import { SentimentBadge } from "@/components/SentimentBadge";
import { Sparkline } from "@/components/Sparkline";
import { WatchButton } from "@/components/WatchButton";
import { ErrorState, Skeleton, SkeletonList, StaleNote } from "@/components/states";
import { useStock, useStockEvents, useStockPrices, useStockSeries } from "@/lib/api/hooks";
import { fmtIndex, fmtIst, fmtPct, fmtPrice } from "@/lib/format";

const RANGES = { "1W": { days: 7, bucket: "1h" }, "1M": { days: 30, bucket: "1d" }, "3M": { days: 90, bucket: "1d" } } as const;
type Range = keyof typeof RANGES;

export default function StockPage({ params }: { params: Promise<{ ticker: string }> }) {
  const ticker = decodeURIComponent(use(params).ticker).toUpperCase();
  const [range, setRange] = useState<Range>("3M");
  const { days, bucket } = RANGES[range];
  const stock = useStock(ticker);
  const prices = useStockPrices(ticker, "1d", days);
  const series = useStockSeries(ticker, bucket, days);
  const spark = useStockSeries(ticker, "1h", 3);
  const events = useStockEvents(ticker, days);

  if (stock.error) return <ErrorState error={stock.error} onRetry={() => stock.refetch()} />;
  const s = stock.data;
  const up = (s?.price?.change_pct ?? 0) >= 0;
  return (
    <div className="space-y-4">
      <nav className="text-xs text-muted">
        <Link href="/stocks" className="hover:text-fg">
          Stocks
        </Link>{" "}
        / {ticker}
      </nav>
      {s ? (
        <header className="flex flex-wrap items-end justify-between gap-4 border-b border-line pb-4">
          <div className="space-y-1">
            <h1 className="text-3xl">
              {s.name} <span className="font-sans text-base text-muted">{s.ticker}</span>
            </h1>
            <p className="flex flex-wrap items-center gap-2 text-sm text-muted">
              <Link href={`/sectors/${s.sector_id}`} className="hover:text-fg">
                {s.sector_name}
              </Link>
              {s.group_name ? <span>· {s.group_name} group</span> : null}
              <SpikeBadge spike={s.coverage_spike} />
            </p>
          </div>
          <div className="flex flex-wrap items-stretch gap-3">
            <div className={`px-4 py-2 text-right ${up ? "box-pos" : "box-neg"}`}>
              <p className="text-[11px] uppercase tracking-wider text-muted">Price</p>
              <p className="num text-xl font-semibold">₹{fmtPrice(s.price?.last)}</p>
              <p className={`num text-xs font-medium ${up ? "text-pos" : "text-neg"}`}>{fmtPct(s.price?.change_pct)} today</p>
            </div>
            <div className="card px-4 py-2 text-right">
              <p className="text-[11px] uppercase tracking-wider text-muted">News sentiment</p>
              <div className="mt-1">
                <SentimentBadge index={s.sentiment.index} size="md" />
              </div>
              <p className="num mt-1 text-xs text-muted">
                Δ24h {fmtIndex(s.sentiment.delta_24h)} · {s.sentiment.articles_24h} stories
              </p>
            </div>
            <div className="card flex flex-col justify-between px-4 py-2">
              <p className="text-[11px] uppercase tracking-wider text-muted">Sentiment, 3 days</p>
              <Sparkline values={(spark.data ?? []).map((p) => p.index)} width={110} height={30} />
            </div>
            <div className="flex items-center">
              <WatchButton ticker={s.ticker} />
            </div>
          </div>
        </header>
      ) : (
        <Skeleton className="h-16 w-96" />
      )}
      {s?.price?.is_stale ? <StaleNote>Price last updated {fmtIst(s.price.as_of)}; the feed may be delayed.</StaleNote> : null}
      <Panel
        id="stock-chart"
        title="Price and news sentiment"
        help="Daily candles with the news sentiment index below; arrows mark significant events."
        actions={<Tabs label="Range" value={range} options={Object.keys(RANGES) as Range[]} onChange={setRange} size="sm" />}
        bodyClassName="p-3"
      >
        {prices.data && series.data && events.data ? (
          prices.data.length ? (
            <PriceSentimentChart candles={prices.data} sentiment={series.data} events={events.data} />
          ) : (
            <p className="p-6 text-center text-sm text-muted">No price data yet. Run the worker or `backend prices`.</p>
          )
        ) : (
          <Skeleton className="h-[55vh] min-h-[320px] w-full" />
        )}
      </Panel>
      <div className="grid gap-4 lg:grid-cols-3">
        <Panel id="stock-news" title="News" className="lg:col-span-2" bodyClassName="p-3">
          <NewsFeed filters={{ ticker }} />
        </Panel>
        <div className="space-y-4">
          <Panel id="stock-events" title={`Events (${range})`} help="Stories with a significant event type and severity.">
            {events.data ? (
              events.data.length ? (
                <ul className="space-y-3 text-sm">
                  {[...events.data].reverse().map((e) => (
                    <li key={e.article_id}>
                      <Link href={`/news/${e.article_id}`} className="hover:text-accent">
                        {e.title}
                      </Link>
                      <span className="mt-1 flex items-center gap-1.5 text-xs text-muted">
                        <EventChip type={e.event_type} severity={e.severity} /> {fmtIst(e.published_at)}
                      </span>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-sm text-muted">No significant events in this range.</p>
              )
            ) : (
              <SkeletonList rows={3} />
            )}
          </Panel>
          {s ? (
            <Panel id="stock-aliases" title="Matched as" help="Names and aliases the entity linker matches to this stock.">
              <p className="text-xs leading-relaxed text-muted">{s.aliases.join(" · ")}</p>
            </Panel>
          ) : null}
        </div>
      </div>
    </div>
  );
}
