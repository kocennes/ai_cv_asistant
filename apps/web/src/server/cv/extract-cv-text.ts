import mammoth from "mammoth";
import { PDFParse } from "pdf-parse";
import {
  maxCvExtractionPages,
  validateExtractedCvText,
  withCvExtractionTimeout,
  type CvUploadKind,
} from "@kariyer-ai/domain";

export type ExtractCvTextInput = {
  bytes: ArrayBuffer;
  kind: Exclude<CvUploadKind, "txt">;
};

export type ExtractCvTextResult = {
  normalizedText: string;
  pageCount?: number;
};

async function extractPdfText(bytes: ArrayBuffer): Promise<ExtractCvTextResult> {
  const parser = new PDFParse({
    data: new Uint8Array(bytes.slice(0)),
    disableFontFace: true,
    isEvalSupported: false,
    stopAtErrors: true,
    useWorkerFetch: false,
  });

  try {
    const info = await parser.getInfo();
    const pageCount = info.total;
    const textResult = await parser.getText({
      first: maxCvExtractionPages,
      pageJoiner: "\n",
      parseHyperlinks: false,
      parsePageInfo: false,
    });

    return {
      normalizedText: validateExtractedCvText({
        text: textResult.text,
        pageCount,
      }),
      pageCount,
    };
  } finally {
    await parser.destroy();
  }
}

async function extractDocxText(bytes: ArrayBuffer): Promise<ExtractCvTextResult> {
  const result = await mammoth.extractRawText({
    buffer: Buffer.from(bytes),
  });

  return {
    normalizedText: validateExtractedCvText({
      text: result.value,
    }),
  };
}

export async function extractCvText(input: ExtractCvTextInput): Promise<ExtractCvTextResult> {
  return withCvExtractionTimeout(input.kind === "pdf" ? extractPdfText(input.bytes) : extractDocxText(input.bytes));
}
