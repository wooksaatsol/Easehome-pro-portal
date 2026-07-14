import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { env } from "@/lib/env";
import { getSessionUser } from "@/lib/professional";
import { Brand } from "@/components/brand";
import { LoginForm } from "./login-form";

export const metadata: Metadata = { title: "Partner sign in" };
export const dynamic = "force-dynamic";

export default async function LoginPage() {
  const user = await getSessionUser();
  if (user) redirect("/");

  return (
    <main className="flex min-h-screen items-center justify-center px-4 py-10">
      <div className="w-full max-w-md rounded-2xl border border-line bg-white p-8 shadow-sm">
        <Brand />
        <h1 className="mt-6 text-2xl font-bold tracking-tight text-ink">
          Partner sign in
        </h1>
        <p className="mt-2 text-sm text-body">
          View your commission and customer enquiries. Sign in with the same
          account you use on Ease Home.
        </p>

        <div className="mt-7">
          <LoginForm />
        </div>

        <p className="mt-7 border-t border-line pt-5 text-sm text-body">
          Not a partner yet?{" "}
          <a
            href={`${env.NEXT_PUBLIC_MAIN_SITE_URL}/register`}
            className="font-semibold text-accent hover:underline"
          >
            Create an account on easehome.app
          </a>
        </p>
      </div>
    </main>
  );
}
