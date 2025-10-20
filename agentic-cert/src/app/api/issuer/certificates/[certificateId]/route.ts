import { NextRequest } from "next/server";
import { ObjectId } from "mongodb";
import { collections } from "@/lib/db";
import { requireUser } from "@/lib/permissions";
import { readBinary } from "@/lib/storage";

type CertificateParams = Promise<{ certificateId: string }>;

export const GET = async (
  req: NextRequest,
  context: { params: CertificateParams }
) => {
  const auth = await requireUser(req, ["issuer", "admin"]);
  if (auth.response) return auth.response;

  const { certificateId } = await context.params;

  const { certificates } = await collections();

  const filter = ObjectId.isValid(certificateId)
    ? ({ _id: new ObjectId(certificateId) } as Record<string, unknown>)
    : ({ _id: certificateId } as Record<string, unknown>);

  const cert = await certificates.findOne(filter);

  if (!cert) {
    return Response.json({ error: "Certificate not found" }, { status: 404 });
  }

  const buffer = await readBinary(cert.storage.key);
  const payload = new Uint8Array(buffer);

  return new Response(payload, {
    headers: {
      "Content-Type": cert.storage.mimeType,
      "Content-Disposition": `attachment; filename="${cert.certificateId}.pptx"`,
    },
  });
};
