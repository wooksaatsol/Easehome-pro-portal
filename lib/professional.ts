import { cache } from "react";
import { createClient as createServerAuthClient } from "@/lib/supabase/server";
import { createServiceClient } from "@/lib/supabase/service";

/**
 * Professional self-service reads. A "professional" is a customer account with
 * a linked `professionals` row (`user_id = auth.uid()`, not soft-deleted).
 *
 * All data reads use the service client because both source tables bypass the
 * caller's RLS: `professional_commissions` is service-role only, and
 * `service_enquiries` only lets the ENQUIRER read their own row (not the
 * professional the enquiry is addressed to).
 *
 * Privacy is guarded twice: the SELECTs never request `rate`, `base_amount`,
 * `admin_notes`, `payout_note`, `reversal_reason`, or user ids; and the pure
 * `shape*` whitelists construct the response objects field-by-field.
 */

export type PortalProfessional = {
  id: string;
  name: string;
  slug: string;
  city: string | null;
  state: string | null;
  is_verified: boolean;
  is_active: boolean;
  category_name: string | null;
};

export type SessionUser = { id: string; email: string | null };

/** The signed-in user, or null (from the cookie session). */
export async function getSessionUser(): Promise<SessionUser | null> {
  const supabase = await createServerAuthClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;
  return { id: user.id, email: user.email ?? null };
}

function categoryName(category: unknown): string | null {
  if (!category) return null;
  const c = Array.isArray(category) ? category[0] : category;
  return (c as { name?: string })?.name ?? null;
}

/**
 * Resolve the professional linked to `userId`, or null. `cache()` dedupes the
 * gate + page to one query per request.
 */
export const getProfessionalByUserId = cache(
  async (userId: string): Promise<PortalProfessional | null> => {
    const svc = createServiceClient();
    const { data, error } = await svc
      .from("professionals")
      .select(
        "id, name, slug, city, state, is_verified, is_active, category:professional_categories(name)",
      )
      .eq("user_id", userId)
      .is("deleted_at", null)
      .maybeSingle();
    if (error) throw error;
    if (!data) return null;
    const row = data as Record<string, unknown>;
    return {
      id: row.id as string,
      name: row.name as string,
      slug: row.slug as string,
      city: (row.city as string | null) ?? null,
      state: (row.state as string | null) ?? null,
      is_verified: Boolean(row.is_verified),
      is_active: Boolean(row.is_active),
      category_name: categoryName(row.category),
    };
  },
);

// ── Pure whitelist shapers ─────────────────────────────────────────────

export type PortalCommissionRow = {
  id: string;
  created_at: string;
  source: "referred_order" | "self_purchase";
  entry_kind: "accrual" | "adjustment";
  amount: number;
  status: "pending" | "payable" | "paid" | "reversed";
  /** Only the professional's OWN order numbers — referred customers' are hidden. */
  order_number: string | null;
};

export function shapeCommissionRow(
  row: Record<string, unknown>,
): PortalCommissionRow {
  const orderRel = row.order;
  const order = (
    Array.isArray(orderRel) ? orderRel[0] : orderRel
  ) as { order_number?: string } | null | undefined;
  const source = row.source as PortalCommissionRow["source"];
  return {
    id: row.id as string,
    created_at: row.created_at as string,
    source,
    entry_kind: row.entry_kind as PortalCommissionRow["entry_kind"],
    amount: Number(row.amount),
    status: row.status as PortalCommissionRow["status"],
    order_number:
      source === "self_purchase" ? (order?.order_number ?? null) : null,
  };
}

export type PortalEnquiryRow = {
  id: string;
  name: string;
  phone: string;
  email: string | null;
  service_type: string | null;
  message: string | null;
  status: "new" | "contacted" | "closed";
  created_at: string;
};

export function shapeEnquiryRow(
  row: Record<string, unknown>,
): PortalEnquiryRow {
  return {
    id: row.id as string,
    name: row.name as string,
    phone: row.phone as string,
    email: (row.email as string | null) ?? null,
    service_type: (row.service_type as string | null) ?? null,
    message: (row.message as string | null) ?? null,
    status: row.status as PortalEnquiryRow["status"],
    created_at: row.created_at as string,
  };
}

// ── Aggregations & lists ───────────────────────────────────────────────

const round2 = (n: number) => Math.round(n * 100) / 100;

export type CommissionTotals = {
  pending: number;
  payable: number;
  paid: number;
  reversed: number;
};

async function commissionTotals(
  professionalId: string,
): Promise<CommissionTotals> {
  const svc = createServiceClient();
  const { data, error } = await svc
    .from("professional_commissions")
    .select("status, amount")
    .eq("professional_id", professionalId)
    .limit(5000);
  if (error) throw error;
  const totals: CommissionTotals = {
    pending: 0,
    payable: 0,
    paid: 0,
    reversed: 0,
  };
  for (const raw of (data ?? []) as Record<string, unknown>[]) {
    const status = raw.status as keyof CommissionTotals;
    if (status in totals) totals[status] += Number(raw.amount);
  }
  for (const k of Object.keys(totals) as (keyof CommissionTotals)[]) {
    totals[k] = round2(totals[k]);
  }
  return totals;
}

export type PortalSummary = {
  professional: PortalProfessional;
  totals: { pending: number; payable: number; paid: number };
  enquiry_counts: { new: number; total: number };
};

export async function getPortalSummary(
  pro: PortalProfessional,
): Promise<PortalSummary> {
  const svc = createServiceClient();
  const [totals, totalEnquiries, newEnquiries] = await Promise.all([
    commissionTotals(pro.id),
    svc
      .from("service_enquiries")
      .select("id", { count: "exact", head: true })
      .eq("professional_id", pro.id),
    svc
      .from("service_enquiries")
      .select("id", { count: "exact", head: true })
      .eq("professional_id", pro.id)
      .eq("status", "new"),
  ]);
  return {
    professional: pro,
    totals: { pending: totals.pending, payable: totals.payable, paid: totals.paid },
    enquiry_counts: {
      new: newEnquiries.count ?? 0,
      total: totalEnquiries.count ?? 0,
    },
  };
}

export type Paged<T> = {
  data: T[];
  meta: { page: number; per_page: number; total: number };
};

export async function listCommissions(
  professionalId: string,
  query: { page: number; per_page: number; status?: string },
): Promise<Paged<PortalCommissionRow> & { totals: CommissionTotals }> {
  const svc = createServiceClient();
  const from = (query.page - 1) * query.per_page;
  const to = from + query.per_page - 1;
  let q = svc
    .from("professional_commissions")
    .select(
      `id, created_at, source, entry_kind, amount, status,
       order:orders!professional_commissions_order_id_fkey(order_number)`,
      { count: "exact" },
    )
    .eq("professional_id", professionalId)
    .order("created_at", { ascending: false });
  if (query.status) q = q.eq("status", query.status);
  q = q.range(from, to);

  const [{ data, error, count }, totals] = await Promise.all([
    q,
    commissionTotals(professionalId),
  ]);
  if (error) throw error;
  return {
    data: ((data ?? []) as Record<string, unknown>[]).map(shapeCommissionRow),
    totals,
    meta: { page: query.page, per_page: query.per_page, total: count ?? 0 },
  };
}

export async function listEnquiries(
  professionalId: string,
  query: { page: number; per_page: number; status?: string },
): Promise<Paged<PortalEnquiryRow>> {
  const svc = createServiceClient();
  const from = (query.page - 1) * query.per_page;
  const to = from + query.per_page - 1;
  let q = svc
    .from("service_enquiries")
    .select(
      "id, name, phone, email, service_type, message, status, created_at",
      { count: "exact" },
    )
    .eq("professional_id", professionalId)
    .order("created_at", { ascending: false });
  if (query.status) q = q.eq("status", query.status);
  q = q.range(from, to);

  const { data, error, count } = await q;
  if (error) throw error;
  return {
    data: ((data ?? []) as Record<string, unknown>[]).map(shapeEnquiryRow),
    meta: { page: query.page, per_page: query.per_page, total: count ?? 0 },
  };
}
