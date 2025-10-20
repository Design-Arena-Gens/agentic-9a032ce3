import { NextRequest, NextResponse } from "next/server";
import { ObjectId, type Filter } from "mongodb";
import { ensureAdminUser } from "@/lib/bootstrap";
import { collections } from "@/lib/db";
import { requireUser } from "@/lib/permissions";
import type { UserDoc } from "@/types";

type IssuerParams = Promise<{ issuerId: string }>;

export const PATCH = async (
  req: NextRequest,
  context: { params: IssuerParams }
) => {
  await ensureAdminUser();
  const auth = await requireUser(req, ["admin"]);
  if (auth.response) return auth.response;

  const body = await req.json();
  const action = body?.action;

  if (!["approve", "suspend"].includes(action)) {
    return NextResponse.json({ error: "Invalid action" }, { status: 400 });
  }

  const { issuerId } = await context.params;

  const issuerObjectId = new ObjectId(issuerId);
  const { users } = await collections();

  const issuerFilter: Filter<UserDoc> = { _id: issuerObjectId, role: "issuer" };
  const issuer = await users.findOne(issuerFilter);

  if (!issuer) {
    return NextResponse.json({ error: "Issuer not found" }, { status: 404 });
  }

  const status = action === "approve" ? "approved" : "suspended";

  await users.updateOne(issuerFilter, {
    $set: {
      status,
      updatedAt: new Date(),
    },
  });

  return NextResponse.json({ success: true, status });
};
