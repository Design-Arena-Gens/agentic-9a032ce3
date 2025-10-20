import { NextRequest, NextResponse } from "next/server";
import { ObjectId } from "mongodb";
import { ethers } from "ethers";
import { collections } from "@/lib/db";
import { fileToBuffer } from "@/lib/file";
import { ExtractedData, extractCertificateData } from "@/lib/gemini";
import type { VerificationLog } from "@/types";

export const POST = async (req: NextRequest) => {
  const formData = await req.formData();
  const file = formData.get("file") as File | null;

  if (!file) {
    return NextResponse.json({ error: "Certificate upload is required" }, { status: 400 });
  }

  const buffer = await fileToBuffer(file);

  let extracted: ExtractedData = {};
  try {
    extracted = await extractCertificateData(buffer, file.type || "application/pdf");
  } catch (error) {
    return NextResponse.json(
      { error: `Gemini extraction failed: ${(error as Error).message}` },
      { status: 500 }
    );
  }

  const candidateId: string | undefined =
    (extracted.certificateId as string | undefined) ||
    (extracted.fields?.certificateNumber as string | undefined) ||
    (extracted.fields?.id as string | undefined);

  const { certificates, verificationLogs } = await collections();

  const certificate = candidateId
    ? await certificates.findOne({ certificateId: candidateId })
    : await certificates.findOne({ studentName: extracted.name });

  if (!certificate) {
    const log: VerificationLog = {
      _id: new ObjectId(),
      status: "not_found",
      extracted,
      createdAt: new Date(),
    };
    await verificationLogs.insertOne(log);

    return NextResponse.json({ status: "not_found", extracted });
  }

  const hashHex = ethers.keccak256(buffer);
  const hashMatch = hashHex === certificate.hashHex;

  const score = [
    extracted.name && extracted.name === certificate.studentName ? 0.4 : 0,
    extracted.program && extracted.program === certificate.programName ? 0.3 : 0,
    candidateId && candidateId === certificate.certificateId ? 0.3 : 0,
  ].reduce((acc, val) => acc + val, 0);

  const passes = score >= 0.7;

  const status = hashMatch || passes ? "verified" : "mismatch";

  const verificationLog: VerificationLog = {
    _id: new ObjectId(),
    certificateId:
      certificate._id instanceof ObjectId
        ? certificate._id.toHexString()
        : String(certificate._id),
    status,
    extracted,
    hashMatch,
    score,
    createdAt: new Date(),
  };

  await verificationLogs.insertOne(verificationLog);

  const normalizedCertificate = {
    ...certificate,
    _id:
      certificate._id instanceof ObjectId
        ? certificate._id.toHexString()
        : String(certificate._id),
  };

  return NextResponse.json({
    status,
    hashMatch,
    score,
    extracted,
    certificate: normalizedCertificate,
  });
};
