import { NextRequest, NextResponse } from "next/server";
import { ObjectId } from "mongodb";
import { randomUUID } from "crypto";
import { ensureAdminUser } from "@/lib/bootstrap";
import { collections } from "@/lib/db";
import { requireUser } from "@/lib/permissions";
import { fileToBuffer } from "@/lib/file";
import { extractPlaceholders } from "@/lib/templates";
import { uploadBinary } from "@/lib/storage";

export const GET = async (req: NextRequest) => {
  await ensureAdminUser();
  const auth = await requireUser(req, ["admin", "issuer"]);
  if (auth.response) return auth.response;

  const { templates } = await collections();
  const data = await templates
    .find()
    .sort({ createdAt: -1 })
    .toArray();

  const normalized = data.map((template) => ({
    ...template,
    _id: template._id instanceof ObjectId ? template._id.toHexString() : String(template._id),
  }));

  return NextResponse.json({ templates: normalized });
};

export const POST = async (req: NextRequest) => {
  await ensureAdminUser();
  const auth = await requireUser(req, ["admin"]);
  if (auth.response) return auth.response;

  const formData = await req.formData();
  const name = formData.get("name");
  const description = formData.get("description");
  const file = formData.get("file") as File | null;

  if (!name || typeof name !== "string") {
    return NextResponse.json({ error: "Template name is required" }, { status: 400 });
  }

  if (!file) {
    return NextResponse.json({ error: "Template file is required" }, { status: 400 });
  }

  if (!file.name.endsWith(".pptx")) {
    return NextResponse.json({ error: "Only PPTX templates are supported" }, { status: 400 });
  }

  const buffer = await fileToBuffer(file);
  let placeholders: string[] = [];
  try {
    placeholders = extractPlaceholders(buffer);
  } catch (error) {
    return NextResponse.json(
      { error: `Unable to parse template placeholders: ${(error as Error).message}` },
      { status: 422 }
    );
  }

  const storage = await uploadBinary({
    buffer,
    mimeType:
      file.type || "application/vnd.openxmlformats-officedocument.presentationml.presentation",
    folder: "templates",
    filename: `${randomUUID()}.pptx`,
  });

  const { templates } = await collections();
  const templateId = new ObjectId();
  const templateDoc = {
    _id: templateId,
    name,
    description: typeof description === "string" ? description : undefined,
    placeholderFields: placeholders,
    storage,
    createdBy: auth.user!.id,
    createdAt: new Date(),
  };

  await templates.insertOne(templateDoc);

  return NextResponse.json(
    { template: { ...templateDoc, _id: templateId.toHexString() } },
    { status: 201 }
  );
};
