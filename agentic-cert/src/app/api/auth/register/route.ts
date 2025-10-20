import { NextResponse } from "next/server";
import { z } from "zod";
import { ObjectId } from "mongodb";
import { collections } from "@/lib/db";
import { hashPassword } from "@/lib/auth";
import { ensureAdminUser } from "@/lib/bootstrap";

const schema = z.object({
  email: z.string().email(),
  password: z.string().min(8),
  organization: z.string().min(2),
  contactName: z.string().min(2),
  contactNumber: z.string().min(6),
});

export const POST = async (request: Request) => {
  await ensureAdminUser();

  const body = await request.json();

  const parsed = schema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.flatten().fieldErrors },
      { status: 400 }
    );
  }

  const payload = parsed.data;
  const { users } = await collections();

  const existing = await users.findOne({ email: payload.email });
  if (existing) {
    return NextResponse.json(
      { error: "An account with this email already exists." },
      { status: 409 }
    );
  }

  await users.insertOne({
    _id: new ObjectId(),
    email: payload.email,
    passwordHash: await hashPassword(payload.password),
    role: "issuer",
    status: "pending",
    organization: payload.organization,
    contactName: payload.contactName,
    contactNumber: payload.contactNumber,
    createdAt: new Date(),
    updatedAt: new Date(),
  });

  return NextResponse.json({
    success: true,
    message: "Registration submitted. Await admin approval.",
  });
};
