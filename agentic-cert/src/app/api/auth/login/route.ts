import { NextResponse } from "next/server";
import { z } from "zod";
import { collections } from "@/lib/db";
import { ensureAdminUser } from "@/lib/bootstrap";
import { setAuthCookie, signToken, verifyPassword } from "@/lib/auth";

const schema = z.object({
  email: z.string().email(),
  password: z.string().min(8),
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
  const user = await users.findOne({ email: payload.email });

  if (!user) {
    return NextResponse.json({ error: "Invalid credentials" }, { status: 401 });
  }

  const passwordValid = await verifyPassword(payload.password, user.passwordHash);
  if (!passwordValid) {
    return NextResponse.json({ error: "Invalid credentials" }, { status: 401 });
  }

  if (user.role === "issuer" && user.status !== "approved") {
    return NextResponse.json(
      { error: "Issuer account pending approval" },
      { status: 403 }
    );
  }

  const userId = user._id.toHexString();

  const token = signToken({
    sub: userId,
    role: user.role,
    status: user.status,
  });

  setAuthCookie(token);

  return NextResponse.json({
    success: true,
    user: {
      id: userId,
      email: user.email,
      role: user.role,
      status: user.status,
      organization: user.organization,
      contactName: user.contactName,
    },
  });
};
