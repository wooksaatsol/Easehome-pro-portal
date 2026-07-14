import { env } from "@/lib/env";
import { Brand } from "@/components/brand";
import { SignOutButton } from "@/components/sign-out-button";

/**
 * Rendered (not redirected — a redirect to /login would loop) when a signed-in
 * account has no linked professional profile.
 */
export function NotAPartner({ email }: { email: string | null }) {
  return (
    <main className="flex min-h-screen items-center justify-center px-4 py-12">
      <div className="w-full max-w-md rounded-2xl border border-line bg-white p-8 text-center">
        <div className="flex justify-center">
          <Brand />
        </div>
        <h1 className="mt-6 text-xl font-bold text-ink">
          This portal is for Ease Home professional partners
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-body">
          {email ? (
            <>
              <span className="font-semibold text-ink">{email}</span> isn&apos;t
              linked to a professional profile.{" "}
            </>
          ) : null}
          Professional partner accounts are created when you sign up on
          easehome.app and choose &ldquo;I&apos;m a service professional&rdquo;.
          Our team verifies your work before commissions become payable.
        </p>
        <div className="mt-7 flex flex-col items-center gap-3">
          <a
            href={env.NEXT_PUBLIC_MAIN_SITE_URL}
            className="inline-flex w-full items-center justify-center rounded-full bg-accent px-6 py-3 font-semibold text-white hover:bg-accent-strong"
          >
            Go to easehome.app
          </a>
          <SignOutButton className="w-full justify-center" />
        </div>
      </div>
    </main>
  );
}
