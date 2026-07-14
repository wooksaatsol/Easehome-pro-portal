import { NextResponse } from "next/server";
import { z } from "zod";
import {
  getProfessionalByUserId,
  getSessionUser,
  listCommissions,
} from "@/lib/professional";

const querySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  per_page: z.coerce.number().int().min(1).max(100).default(20),
  status: z.enum(["pending", "payable", "paid", "reversed"]).optional(),
});

export async function GET(req: Request) {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: "Not signed in" }, { status: 401 });
  }
  const pro = await getProfessionalByUserId(user.id);
  if (!pro) {
    return NextResponse.json(
      { error: "No professional profile" },
      { status: 404 },
    );
  }
  const raw: Record<string, unknown> = {};
  for (const [k, v] of new URL(req.url).searchParams) raw[k] = v;
  const parsed = querySchema.safeParse(raw);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid query" }, { status: 400 });
  }
  const result = await listCommissions(pro.id, parsed.data);
  return NextResponse.json(result);
}
