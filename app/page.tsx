import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowRight, BadgeCheck, Clock, MessageSquare } from "lucide-react";
import { env } from "@/lib/env";
import {
  getPortalSummary,
  getProfessionalByUserId,
  getSessionUser,
  listEnquiries,
} from "@/lib/professional";
import { formatCurrency, formatDate } from "@/lib/utils";
import { PortalShell } from "@/components/portal-shell";
import { NotAPartner } from "@/components/not-a-partner";
import { CommissionsLedger } from "@/app/commissions-ledger";

export const dynamic = "force-dynamic";

const ENQUIRY_PILL: Record<string, string> = {
  new: "bg-amber-500/10 text-amber-700",
  contacted: "bg-blue-500/10 text-blue-700",
  closed: "bg-line/70 text-body",
};

export default async function DashboardPage() {
  const user = await getSessionUser();
  if (!user) redirect("/login");

  const pro = await getProfessionalByUserId(user.id);
  if (!pro) return <NotAPartner email={user.email} />;

  const [summary, latest] = await Promise.all([
    getPortalSummary(pro),
    listEnquiries(pro.id, { page: 1, per_page: 3 }),
  ]);

  return (
    <PortalShell email={user.email}>
      <div className="mx-auto w-full max-w-[1000px] px-5 py-8 sm:px-9 sm:py-10">
        {/* Profile header */}
        <section className="rounded-2xl border border-line bg-white p-5 sm:p-6">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h1 className="text-2xl font-bold tracking-tight text-ink">
                {pro.name}
              </h1>
              <p className="mt-1 text-sm text-body">
                {[pro.category_name, pro.city, pro.state]
                  .filter(Boolean)
                  .join(" · ") || "Professional partner"}
              </p>
            </div>
            {pro.is_verified ? (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/10 px-3 py-1 text-xs font-semibold text-emerald-700">
                <BadgeCheck aria-hidden className="size-4" /> Verified partner
              </span>
            ) : (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-500/10 px-3 py-1 text-xs font-semibold text-amber-700">
                <Clock aria-hidden className="size-4" /> Verification pending
              </span>
            )}
          </div>
          {!pro.is_verified ? (
            <p className="mt-3 text-sm text-body">
              Commission on your orders is recorded now and becomes payable once
              our team verifies your work.
            </p>
          ) : null}
          {!pro.is_active ? (
            <p className="mt-2 text-sm text-body">
              Your profile isn&apos;t currently listed in the public directory.
            </p>
          ) : (
            <a
              href={`${env.NEXT_PUBLIC_MAIN_SITE_URL}/services/${pro.slug}`}
              className="mt-3 inline-flex items-center gap-1 text-sm font-semibold text-accent hover:underline"
            >
              View your public profile
              <ArrowRight aria-hidden className="size-3.5" />
            </a>
          )}
        </section>

        {/* Commission totals */}
        <section className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-3">
          <TotalTile label="Pending" value={summary.totals.pending} />
          <TotalTile label="Payable" value={summary.totals.payable} highlight />
          <TotalTile label="Paid" value={summary.totals.paid} />
        </section>

        {/* Commission ledger */}
        <section className="mt-8">
          <h2 className="mb-3 text-lg font-bold text-ink">Commission history</h2>
          <CommissionsLedger />
        </section>

        {/* Enquiries preview */}
        <section className="mt-8">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-lg font-bold text-ink">Customer enquiries</h2>
            <Link
              href="/enquiries"
              className="inline-flex items-center gap-1 text-sm font-semibold text-accent hover:underline"
            >
              View all
              <ArrowRight aria-hidden className="size-3.5" />
            </Link>
          </div>
          <div className="rounded-2xl border border-line bg-white">
            <div className="border-b border-line px-5 py-4 text-sm text-body">
              <span className="text-base font-bold text-ink">
                {summary.enquiry_counts.new}
              </span>{" "}
              new · {summary.enquiry_counts.total} total
            </div>
            {latest.data.length === 0 ? (
              <div className="flex flex-col items-center gap-2 px-5 py-10 text-center">
                <MessageSquare aria-hidden className="size-6 text-body" />
                <p className="text-sm text-body">No customer enquiries yet.</p>
              </div>
            ) : (
              <ul className="divide-y divide-line">
                {latest.data.map((e) => (
                  <li
                    key={e.id}
                    className="flex flex-wrap items-center justify-between gap-2 px-5 py-3.5"
                  >
                    <div className="flex min-w-0 flex-col">
                      <span className="text-sm font-semibold text-ink">
                        {e.name}
                      </span>
                      <span className="text-xs text-body">
                        {[e.service_type, formatDate(e.created_at)]
                          .filter(Boolean)
                          .join(" · ")}
                      </span>
                    </div>
                    <span
                      className={`rounded-full px-2.5 py-1 text-xs font-semibold capitalize ${
                        ENQUIRY_PILL[e.status] ?? ENQUIRY_PILL.closed
                      }`}
                    >
                      {e.status}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </section>
      </div>
    </PortalShell>
  );
}

function TotalTile({
  label,
  value,
  highlight = false,
}: {
  label: string;
  value: number;
  highlight?: boolean;
}) {
  return (
    <div
      className={`flex flex-col gap-1 rounded-2xl border bg-white p-5 ${
        highlight ? "border-accent" : "border-line"
      }`}
    >
      <span className="text-xs font-semibold uppercase tracking-wide text-body">
        {label}
      </span>
      <span className="text-2xl font-bold tabular-nums text-ink">
        {formatCurrency(value)}
      </span>
    </div>
  );
}
