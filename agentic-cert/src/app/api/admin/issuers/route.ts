import { NextRequest, NextResponse } from "next/server";
import { ensureAdminUser } from "@/lib/bootstrap";
import { collections } from "@/lib/db";
import { requireUser } from "@/lib/permissions";

export const GET = async (req: NextRequest) => {
  await ensureAdminUser();
  const auth = await requireUser(req, ["admin"]);
  if (auth.response) return auth.response;

  const { users } = await collections();
  const issuerDocs = await users
    .find({ role: "issuer" })
    .project({
      passwordHash: 0,
    })
    .sort({ createdAt: -1 })
    .toArray();

  const issuers = issuerDocs.map((issuer) => ({
    ...issuer,
    _id: issuer._id.toHexString(),
  }));

  return NextResponse.json({ issuers });
};
