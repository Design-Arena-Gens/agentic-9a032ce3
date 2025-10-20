import { NextRequest, NextResponse } from "next/server";
import { randomUUID } from "crypto";
import { ObjectId } from "mongodb";
import { ethers } from "ethers";
import { collections } from "@/lib/db";
import { requireUser } from "@/lib/permissions";
import { fileToBuffer } from "@/lib/file";
import { readBinary, uploadBinary } from "@/lib/storage";
import { renderTemplate } from "@/lib/templates";
import { recordCertificateOnChain } from "@/lib/blockchain";

export const GET = async (req: NextRequest) => {
  const auth = await requireUser(req, ["issuer"]);
  if (auth.response) return auth.response;

  const { certificates } = await collections();
  const data = await certificates
    .find({ issuerId: auth.user!.id })
    .sort({ createdAt: -1 })
    .toArray();

  const normalized = data.map((certificate) => ({
    ...certificate,
    _id:
      certificate._id instanceof ObjectId
        ? certificate._id.toHexString()
        : String(certificate._id),
  }));

  return NextResponse.json({ certificates: normalized });
};

export const POST = async (req: NextRequest) => {
  const auth = await requireUser(req, ["issuer"]);
  if (auth.response) return auth.response;

  const formData = await req.formData();
  const payloadRaw = formData.get("payload");
  const candidateImageFile = formData.get("candidateImage") as File | null;

  if (!payloadRaw || typeof payloadRaw !== "string") {
    return NextResponse.json({ error: "Invalid payload" }, { status: 400 });
  }

  let payload: {
    templateId: string;
    studentName: string;
    certificateId: string;
    programName: string;
    fields?: Record<string, string>;
  };

  try {
    payload = JSON.parse(payloadRaw);
  } catch (error) {
    return NextResponse.json(
      { error: `Unable to parse payload: ${(error as Error).message}` },
      { status: 400 }
    );
  }

  if (!payload.templateId) {
    return NextResponse.json({ error: "Template is required" }, { status: 400 });
  }

  const { templates, certificates } = await collections();
  const templateFilter = ObjectId.isValid(payload.templateId)
    ? ({ _id: new ObjectId(payload.templateId) } as Record<string, unknown>)
    : ({ _id: payload.templateId } as Record<string, unknown>);
  const template = await templates.findOne(templateFilter);

  if (!template) {
    return NextResponse.json({ error: "Template not found" }, { status: 404 });
  }

  const templateBuffer = await readBinary(template.storage.key);

  const fields: Record<string, string> = { ...(payload.fields ?? {}) };
  fields.NAME = payload.studentName;
  fields.CERTIFICATE_ID = payload.certificateId;
  fields.PROGRAM = payload.programName;
  fields.DATE_ISSUED =
    fields.DATE_ISSUED ?? new Date().toISOString().split("T")[0];

  if (candidateImageFile) {
    const imageBuffer = await fileToBuffer(candidateImageFile);
    const base64 = imageBuffer.toString("base64");
    const mimetype = candidateImageFile.type || "image/png";
    fields.CANDIDATE_IMAGE = `data:${mimetype};base64,${base64}`;
  }

  const certificateBuffer = renderTemplate(templateBuffer, fields);

  const storage = await uploadBinary({
    buffer: certificateBuffer,
    mimeType:
      "application/vnd.openxmlformats-officedocument.presentationml.presentation",
    folder: "certificates",
    filename: `${payload.certificateId || randomUUID()}.pptx`,
  });

  const hashHex = ethers.keccak256(certificateBuffer);

  const certificateDbId = new ObjectId();
  const humanCertificateId = payload.certificateId || randomUUID();

  const origin = process.env.NEXT_PUBLIC_APP_URL ?? "";
  const metadataUri = `${origin.replace(/\/$/, "")}/api/issuer/certificates/${certificateDbId.toHexString()}`;

  const chainRecord = await recordCertificateOnChain(hashHex, metadataUri);

  const certificateDoc = {
    _id: certificateDbId,
    issuerId: auth.user!.id,
    studentName: payload.studentName,
    certificateId: humanCertificateId,
    programName: payload.programName,
    metadata: fields,
    hashHex,
    templateId: payload.templateId,
    storage,
    blockchain: chainRecord ?? undefined,
    createdAt: new Date(),
  };

  await certificates.insertOne(certificateDoc);

  return NextResponse.json(
    { certificate: { ...certificateDoc, _id: certificateDbId.toHexString() } },
    { status: 201 }
  );
};
