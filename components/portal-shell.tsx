import { env } from "@/lib/env";
import { Brand } from "@/components/brand";
import { SignOutButton } from "@/components/sign-out-button";

/** Header + footer chrome for the authenticated portal. */
export function PortalShell({
  email,
  children,
}: {
  email: string | null;
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-h-screen flex-col">
      <header className="border-b border-line bg-white">
        <div className="mx-auto flex w-full max-w-[1000px] items-center justify-between gap-3 px-5 py-4">
          <div className="flex items-center gap-3">
            <Brand />
            <span className="hidden rounded-full bg-accent/10 px-2.5 py-1 text-xs font-semibold text-accent sm:inline">
              Professional Partner
            </span>
          </div>
          <div className="flex items-center gap-3">
            {email ? (
              <span className="hidden text-sm text-body sm:inline">{email}</span>
            ) : null}
            <SignOutButton />
          </div>
        </div>
      </header>
      <main className="flex-1">{children}</main>
      <footer className="border-t border-line bg-white py-6 text-center text-xs text-body">
        Ease Home Professional Partners ·{" "}
        <a
          href={env.NEXT_PUBLIC_MAIN_SITE_URL}
          className="font-semibold text-accent hover:underline"
        >
          easehome.app
        </a>
      </footer>
    </div>
  );
}
