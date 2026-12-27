"use client";

import { useState } from "react";
import { Panel } from "@/components/Panel";
import { StockTable } from "@/components/StockTable";
import { ErrorState, SkeletonList } from "@/components/states";
import { useSectors, useStocks } from "@/lib/api/hooks";

export default function StocksPage() {
  const [sector, setSector] = useState("");
  const [q, setQ] = useState("");
  const { data, error, refetch } = useStocks();
  const { data: sectors } = useSectors();
  const needle = q.trim().toLowerCase();
  const rows = (data ?? []).filter(
    (s) => (!sector || s.sector_id === sector) && (!needle || s.ticker.toLowerCase().includes(needle) || s.name.toLowerCase().includes(needle)),
  );
  return (
    <div className="space-y-4">
      <h1 className="text-2xl">NIFTY 50 stocks</h1>
      <Panel
        id="stocks-table"
        title={`All stocks${data ? ` (${rows.length})` : ""}`}
        bodyClassName=""
        actions={
          <>
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Filter by name or ticker"
              aria-label="Filter stocks"
              className="border border-line bg-bg px-2 py-1 text-sm"
            />
            <select
              value={sector}
              onChange={(e) => setSector(e.target.value)}
              aria-label="Sector"
              className="border border-line bg-bg px-2 py-1 text-sm"
            >
              <option value="">All sectors</option>
              {sectors?.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name}
                </option>
              ))}
            </select>
          </>
        }
      >
        {error ? <ErrorState error={error} onRetry={() => refetch()} /> : data ? <StockTable stocks={rows} /> : <SkeletonList />}
      </Panel>
    </div>
  );
}
