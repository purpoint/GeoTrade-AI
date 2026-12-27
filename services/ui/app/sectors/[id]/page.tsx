"use client";

import Link from "next/link";
import { use } from "react";
import { Gauge } from "@/components/Gauge";
import { NewsFeed } from "@/components/NewsFeed";
import { Panel } from "@/components/Panel";
import { Sparkline } from "@/components/Sparkline";
import { StockTable } from "@/components/StockTable";
import { ErrorState, SkeletonList } from "@/components/states";
import { useSector, useSectorSeries } from "@/lib/api/hooks";
import { fmtIndex } from "@/lib/format";

export default function SectorPage({ params }: { params: Promise<{ id: string }> }) {
  const id = decodeURIComponent(use(params).id);
  const { data, error, refetch } = useSector(id);
  const series = useSectorSeries(id, "1d", 30);
  if (error) return <ErrorState error={error} onRetry={() => refetch()} />;
  if (!data) return <SkeletonList />;
  return (
    <div className="space-y-4">
      <nav className="text-xs text-muted">
        <Link href="/sectors" className="hover:underline">
          Sectors
        </Link>{" "}
        / {data.name}
      </nav>
      <h1 className="text-2xl">{data.name}</h1>
      <div className="grid gap-4 md:grid-cols-3">
        <Panel id="sector-gauge" title="Sector sentiment">
          <div className="flex flex-col items-center">
            <Gauge value={data.index} label="Market-cap weighted" />
            <p className="num mt-2 text-xs text-muted">24h change {fmtIndex(data.delta_24h)}</p>
          </div>
        </Panel>
        <Panel id="sector-series" title="Daily index, 30 days" className="md:col-span-2">
          <Sparkline values={(series.data ?? []).map((p) => p.index)} width={720} height={130} />
        </Panel>
      </div>
      <Panel id="sector-stocks" title={`Stocks (${data.stocks.length})`} bodyClassName="">
        <StockTable stocks={data.stocks} />
      </Panel>
      <Panel id="sector-news" title="Sector news" bodyClassName="p-3">
        <NewsFeed filters={{ sector: id }} />
      </Panel>
    </div>
  );
}
