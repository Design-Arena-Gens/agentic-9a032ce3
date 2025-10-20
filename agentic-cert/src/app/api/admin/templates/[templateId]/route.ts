import { NextRequest } from "next/server";
import { ObjectId } from "mongodb";
import { collections } from "@/lib/db";
import { requireUser } from "@/lib/permissions";
import { readBinary } from "@/lib/storage";

type TemplateParams = Promise<{ templateId: string }>;

export const GET = async (
  req: NextRequest,
  context: { params: TemplateParams }
) => {
  const auth = await requireUser(req, ["admin", "issuer"]);
  if (auth.response) return auth.response;

  const { templateId } = await context.params;
  const { templates } = await collections();

  const filter = ObjectId.isValid(templateId)
    ? ({ _id: new ObjectId(templateId) } as Record<string, unknown>)
    : ({ _id: templateId } as Record<string, unknown>);

  const template = await templates.findOne(filter);

  if (!template) {
    return Response.json({ error: "Template not found" }, { status: 404 });
  }

  const buffer = await readBinary(template.storage.key);
  const payload = new Uint8Array(buffer);

  return new Response(payload, {
    headers: {
      "Content-Type": template.storage.mimeType,
      "Content-Disposition": `attachment; filename="${template.name}.pptx"`,
    },
  });
};
