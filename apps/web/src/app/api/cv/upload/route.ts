import { randomUUID } from "node:crypto";
import { createCvVersionFromText, prisma } from "@kariyer-ai/db";
import {
  createPrivateCvStorageKey,
  CvUploadValidationError,
  validateCvText,
  validateCvUpload,
  withCvExtractionTimeout,
} from "@kariyer-ai/domain";
import { getOrCreateCurrentUser } from "@/server/auth/session";
import { toErrorResponse } from "@/server/http/errors";
import { enforceRateLimit } from "@/server/http/rate-limit";
import { getRequestIdentifier } from "@/server/http/request-identity";
import { extractCvText } from "@/server/cv/extract-cv-text";
import { writePrivateUploadObject } from "@/server/storage/private-upload-storage";

export const runtime = "nodejs";

const signatureLength = 8;

function badRequest(message: string): Response {
  return Response.json({ error: "bad_request", message }, { status: 400 });
}

export async function POST(request: Request) {
  try {
    const user = await getOrCreateCurrentUser();
    await enforceRateLimit("file-upload", getRequestIdentifier(request, user.id));

    const formData = await request.formData();
    const file = formData.get("cv");
    const cvText = formData.get("cvText");

    if (typeof cvText === "string" && cvText.trim().length > 0) {
      const normalizedText = validateCvText(cvText);
      const cvVersion = await createCvVersionFromText(prisma, { userId: user.id }, {
        source: "text-paste",
        normalizedText,
      });

      return Response.json({
        status: "created",
        source: "text-paste",
        cvVersion,
      });
    }

    if (!(file instanceof File)) {
      return badRequest("CV file or CV text is required.");
    }

    const buffer = await file.arrayBuffer();
    const signatureBytes = new Uint8Array(buffer.slice(0, signatureLength));
    const validation = validateCvUpload({
      fileName: file.name,
      mimeType: file.type || "application/octet-stream",
      sizeBytes: file.size,
      signatureBytes,
    });

    if (validation.kind === "txt") {
      const extractedText = await withCvExtractionTimeout(
        Promise.resolve(new TextDecoder("utf-8", { fatal: false }).decode(buffer)),
      );
      const normalizedText = validateCvText(extractedText);
      const cvVersion = await createCvVersionFromText(prisma, { userId: user.id }, {
        source: "txt-upload",
        normalizedText,
        originalName: file.name,
        mimeType: file.type || "application/octet-stream",
        sizeBytes: file.size,
      });

      return Response.json({
        status: "created",
        source: "txt-upload",
        file: {
          name: file.name,
          sizeBytes: file.size,
          kind: validation.kind,
        },
        cvVersion,
      });
    }

    const storageKey = createPrivateCvStorageKey({
      userId: user.id,
      randomId: randomUUID(),
      kind: validation.kind,
    });
    const extraction = await extractCvText({
      bytes: buffer,
      kind: validation.kind,
    });
    await writePrivateUploadObject({
      storageKey,
      contentType: file.type || "application/octet-stream",
      bytes: buffer,
    });
    const cvVersion = await createCvVersionFromText(prisma, { userId: user.id }, {
      source: "file-upload",
      normalizedText: extraction.normalizedText,
      originalName: file.name,
      mimeType: file.type || "application/octet-stream",
      sizeBytes: file.size,
      storageKey,
    });

    return Response.json({
      status: "created",
      cvDocumentId: cvVersion.cvDocumentId,
      cvVersion,
      file: {
        name: file.name,
        sizeBytes: file.size,
        kind: validation.kind,
      },
      extraction: {
        pageCount: extraction.pageCount,
      },
    });
  } catch (error) {
    if (error instanceof CvUploadValidationError) {
      return Response.json({ error: "invalid_cv_upload", message: error.message }, { status: 400 });
    }

    return toErrorResponse(error);
  }
}
