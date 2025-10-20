import { NextRequest, NextResponse } from "next/server";
import { ensureAdminUser } from "@/lib/bootstrap";
import { collections } from "@/lib/db";
import { requireUser } from "@/lib/permissions";

export const GET = async (req: NextRequest) => {
  await ensureAdminUser();
  const auth = await requireUser(req, ["admin"]);
  if (auth.response) return auth.response;

  const { users } = await collections();
  const issuers = await users
    .find({ role: "issuer" })
    .project({
      passwordHash: 0,
    })
    .sort({ createdAt: -1 })
    .toArray();

  return NextResponse.json({ issuers });
};
