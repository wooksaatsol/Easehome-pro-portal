"use client";

import * as React from "react";
import { Loader2 } from "lucide-react";
import { cn, formatCurrency, formatDateTime } from "@/lib/utils";

type CommissionRow = {
  id: string;
  created_at: string;
  source: "referred_order" | "self_purchase";
  entry_kind: "accrual" | "adjustment";
  amount: number;
  status: "pending" | "payable" | "paid" | "reversed";
  order_number: string | null;
};

type LedgerResponse = {
  data: CommissionRow[];
  meta: { page: number; per_page: number; total: number };
};

const STATUS_PILL: Record<CommissionRow["status"], string> = {
  pending: "bg-amber-500/10 text-amber-700",
  payable: "bg-emerald-500/10 text-emerald-700",
  paid: "bg-line/70 text-body",
  reversed: "bg-rose-500/10 text-rose-700",
};

const FILTERS = ["all", "pending", "payable", "paid", "reversed"] as const;
const perPage = 20;

export function CommissionsLedger() {
  const [rows, setRows] = React.useState<CommissionRow[]>([]);
  const [total, setTotal] = React.useState(0);
  const [page, setPage] = React.useState(1);
  const [status, setStatus] = React.useState<string | null>(null);
  const queryKey = `${page}|${status ?? ""}`;
  const [loadedKey, setLoadedKey] = React.useState<string | null>(null);
  const [errored, setErrored] = React.useState(false);
  const loading = loadedKey !== queryKey;

  React.useEffect(() => {
    let cancelled = false;
    const params = new URLSearchParams({
      page: String(page),
      per_page: String(perPage),
    });
    if (status) params.set("status", status);
    fetch(`/api/commissions?${params}`, { credentials: "include" })
      .then(async (res) => {
        const payload = (await res.json()) as LedgerResponse;
        if (!res.ok) throw new Error("load failed");
        if (cancelled) return;
        setRows(payload.data ?? []);
        setTotal(payload.meta?.total ?? 0);
        setErrored(false);
      })
      .catch(() => {
        if (!cancelled) setErrored(true);
      })
      .finally(() => {
        if (!cancelled) setLoadedKey(queryKey);
      });
    return () => {
      cancelled = true;
    };
  }, [page, status, queryKey]);

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center gap-1.5">
        {FILTERS.map((f) => {
          const active = status === f || (f === "all" && !status);
          return (
            <button
              key={f}
              type="button"
              onClick={() => {
                setPage(1);
                setStatus(f === "all" ? null : f);
              }}
              className={cn(
                "rounded-full px-3 py-1.5 text-sm font-semibold capitalize transition-colors",
                active
                  ? "bg-accent text-white"
                  : "border border-line bg-white text-body hover:bg-surface",
              )}
            >
              {f}
            </button>
          );
        })}
      </div>

      <div className="rounded-2xl border border-line bg-white">
        {loading ? (
          <div className="flex h-32 items-center justify-center text-body">
            <Loader2 className="size-5 animate-spin" />
          </div>
        ) : errored ? (
          <p className="px-6 py-10 text-center text-sm text-body">
            Couldn&apos;t load your commissions. Please refresh.
          </p>
        ) : rows.length === 0 ? (
          <p className="px-6 py-10 text-center text-sm text-body">
            No commission entries{status ? " for this filter" : " yet"}.
          </p>
        ) : (
          <ul className="divide-y divide-line">
            {rows.map((row) => {
              const isAdjustment = row.entry_kind === "adjustment";
              return (
                <li
                  key={row.id}
                  className="flex flex-wrap items-center justify-between gap-3 px-5 py-3.5"
                >
                  <div className="flex min-w-0 flex-col gap-0.5">
                    <span className="text-sm font-semibold text-ink">
                      {row.source === "self_purchase"
                        ? `Your own order${row.order_number ? ` · #${row.order_number}` : ""}`
                        : "Referred order"}
                      {isAdjustment ? (
                        <span className="ml-2 rounded-full bg-line/70 px-2 py-0.5 text-[11px] font-semibold text-body">
                          Correction
                        </span>
                      ) : null}
                    </span>
                    <span className="text-xs text-body">
                      {formatDateTime(row.created_at)}
                    </span>
                  </div>
                  <div className="flex items-center gap-3">
                    <span
                      className={cn(
                        "text-sm font-semibold tabular-nums",
                        isAdjustment ? "text-body" : "text-ink",
                      )}
                    >
                      {formatCurrency(row.amount)}
                    </span>
                    <span
                      className={`rounded-full px-2.5 py-1 text-xs font-semibold capitalize ${STATUS_PILL[row.status]}`}
                    >
                      {row.status}
                    </span>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </div>

      {total > perPage ? (
        <Pager
          page={page}
          total={total}
          perPage={perPage}
          onPage={setPage}
        />
      ) : null}
    </div>
  );
}

export function Pager({
  page,
  total,
  perPage,
  onPage,
}: {
  page: number;
  total: number;
  perPage: number;
  onPage: (p: number) => void;
}) {
  return (
    <div className="flex items-center justify-between text-sm">
      <button
        type="button"
        disabled={page <= 1}
        onClick={() => onPage(page - 1)}
        className="rounded-full border border-line bg-white px-4 py-2 font-semibold text-ink disabled:opacity-40"
      >
        Previous
      </button>
      <span className="text-body">
        {page} / {Math.ceil(total / perPage)}
      </span>
      <button
        type="button"
        disabled={page * perPage >= total}
        onClick={() => onPage(page + 1)}
        className="rounded-full border border-line bg-white px-4 py-2 font-semibold text-ink disabled:opacity-40"
      >
        Next
      </button>
    </div>
  );
}
