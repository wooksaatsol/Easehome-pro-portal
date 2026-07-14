import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import {
  getProfessionalByUserId,
  getSessionUser,
} from "@/lib/professional";
import { PortalShell } from "@/components/portal-shell";
import { NotAPartner } from "@/components/not-a-partner";
import { EnquiriesList } from "./enquiries-list";

export const metadata: Metadata = { title: "Enquiries" };
export const dynamic = "force-dynamic";

export default async function EnquiriesPage() {
  const user = await getSessionUser();
  if (!user) redirect("/login");

  const pro = await getProfessionalByUserId(user.id);
  if (!pro) return <NotAPartner email={user.email} />;

  return (
    <PortalShell email={user.email}>
      <div className="mx-auto w-full max-w-[1000px] px-5 py-8 sm:px-9 sm:py-10">
        <Link
          href="/"
          className="mb-6 inline-flex items-center gap-2 text-sm text-body hover:text-ink"
        >
          <ArrowLeft aria-hidden className="size-4" /> Back to dashboard
        </Link>
        <h1 className="mb-2 text-[28px] font-bold tracking-tight text-ink">
          Customer enquiries
        </h1>
        <p className="mb-6 max-w-xl text-sm text-body">
          Customers who requested a quote through your Ease Home profile. Reach
          out directly — tap the phone or email to get in touch.
        </p>
        <EnquiriesList />
      </div>
    </PortalShell>
  );
}
