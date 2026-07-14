import { z } from "zod";

/**
 * Environment validation. Client bundles only ever see the NEXT_PUBLIC_* keys;
 * the service-role secret is server-only.
 */
const ClientEnvSchema = z.object({
  NEXT_PUBLIC_SUPABASE_URL: z.string().url(),
  NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: z.string().min(1),
  NEXT_PUBLIC_MAIN_SITE_URL: z.string().url().default("https://easehome.app"),
});

const ServerEnvSchema = ClientEnvSchema.extend({
  SUPABASE_SECRET_KEY: z.string().min(1),
});

const isServer = typeof window === "undefined";

const parsed = (isServer ? ServerEnvSchema : ClientEnvSchema).safeParse({
  NEXT_PUBLIC_SUPABASE_URL: process.env.NEXT_PUBLIC_SUPABASE_URL,
  NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY:
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY,
  NEXT_PUBLIC_MAIN_SITE_URL: process.env.NEXT_PUBLIC_MAIN_SITE_URL,
  SUPABASE_SECRET_KEY: process.env.SUPABASE_SECRET_KEY,
});

if (!parsed.success) {
  throw new Error(
    `Invalid environment variables:\n${JSON.stringify(z.treeifyError(parsed.error), null, 2)}\nSee .env.local.example.`,
  );
}

type ServerEnv = z.infer<typeof ServerEnvSchema>;
type ClientEnv = z.infer<typeof ClientEnvSchema>;

export const env = parsed.data as ServerEnv & ClientEnv;
