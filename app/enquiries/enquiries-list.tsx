"use client";

import * as React from "react";
import { Loader2, Mail, MessageSquare, Phone } from "lucide-react";
import { cn, formatDateTime } from "@/lib/utils";
import { Pager } from "@/app/commissions-ledger";

type EnquiryRow = {
  id: string;
  name: string;
  phone: string;
  email: string | null;
  service_type: string | null;
  message: string | null;
  status: "new" | "contacted" | "closed";
  created_at: string;
};

type ListResponse = {
  data: EnquiryRow[];
  meta: { page: number; per_page: number; total: number };
};

const STATUS_PILL: Record<EnquiryRow["status"], string> = {
  new: "bg-amber-500/10 text-amber-700",
  contacted: "bg-blue-500/10 text-blue-700",
  closed: "bg-line/70 text-body",
};

const FILTERS = ["all", "new", "contacted", "closed"] as const;
const perPage = 20;

export function EnquiriesList() {
  const [rows, setRows] = React.useState<EnquiryRow[]>([]);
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
    fetch(`/api/enquiries?${params}`, { credentials: "include" })
      .then(async (res) => {
        const payload = (await res.json()) as ListResponse;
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

      {loading ? (
        <div className="flex h-32 items-center justify-center text-body">
          <Loader2 className="size-5 animate-spin" />
        </div>
      ) : errored ? (
        <p className="rounded-2xl border border-line bg-white px-6 py-10 text-center text-sm text-body">
          Couldn&apos;t load your enquiries. Please refresh.
        </p>
      ) : rows.length === 0 ? (
        <div className="flex flex-col items-center gap-3 rounded-2xl border border-line bg-white p-12 text-center">
          <span className="flex size-12 items-center justify-center rounded-full bg-accent/10 text-accent">
            <MessageSquare className="size-6" />
          </span>
          <p className="text-lg font-semibold text-ink">
            {status ? "No enquiries for this filter" : "No enquiries yet"}
          </p>
          {!status ? (
            <p className="max-w-md text-sm text-body">
              When customers request a quote through your Ease Home profile,
              they&apos;ll appear here.
            </p>
          ) : null}
        </div>
      ) : (
        <ul className="flex flex-col gap-3">
          {rows.map((e) => (
            <li key={e.id} className="rounded-2xl border border-line bg-white p-5">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div className="flex flex-col">
                  <span className="text-base font-semibold text-ink">
                    {e.name}
                  </span>
                  <span className="text-xs text-body">
                    {formatDateTime(e.created_at)}
                  </span>
                </div>
                <span
                  className={`rounded-full px-2.5 py-1 text-xs font-semibold capitalize ${STATUS_PILL[e.status]}`}
                >
                  {e.status}
                </span>
              </div>

              {e.service_type ? (
                <span className="mt-3 inline-block rounded-full bg-accent/10 px-2.5 py-1 text-xs font-semibold text-accent">
                  {e.service_type}
                </span>
              ) : null}

              {e.message ? (
                <p className="mt-3 whitespace-pre-line text-sm text-ink">
                  {e.message}
                </p>
              ) : null}

              <div className="mt-4 flex flex-wrap items-center gap-2">
                <a
                  href={`tel:${e.phone}`}
                  className="inline-flex items-center gap-1.5 rounded-full border border-line px-3.5 py-2 text-sm font-semibold text-ink hover:bg-surface"
                >
                  <Phone aria-hidden className="size-4" />
                  {e.phone}
                </a>
                {e.email ? (
                  <a
                    href={`mailto:${e.email}`}
                    className="inline-flex items-center gap-1.5 rounded-full border border-line px-3.5 py-2 text-sm font-semibold text-ink hover:bg-surface"
                  >
                    <Mail aria-hidden className="size-4" />
                    {e.email}
                  </a>
                ) : null}
              </div>
            </li>
          ))}
        </ul>
      )}

      {total > perPage ? (
        <Pager page={page} total={total} perPage={perPage} onPage={setPage} />
      ) : null}
    </div>
  );
}
