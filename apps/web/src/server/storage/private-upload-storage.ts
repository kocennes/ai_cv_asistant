import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";

const defaultPrivateUploadRoot = path.join(process.cwd(), ".private_uploads");
const privateCvUploadPrefix = "private/cv-uploads/";

export type PrivateUploadObjectInput = {
  bytes: ArrayBuffer;
  contentType: string;
  storageKey: string;
};

export type PrivateUploadObjectResult = {
  contentType: string;
  sizeBytes: number;
  storageKey: string;
};

function getPrivateUploadRoot(): string {
  return path.resolve(process.env.CV_PRIVATE_UPLOAD_DIR ?? defaultPrivateUploadRoot);
}

function resolvePrivateStoragePath(storageKey: string): string {
  if (!storageKey.startsWith(privateCvUploadPrefix)) {
    throw new Error("Unsupported private upload storage key.");
  }

  const root = getPrivateUploadRoot();
  const resolvedPath = path.resolve(root, ...storageKey.split("/"));

  if (!resolvedPath.startsWith(`${root}${path.sep}`)) {
    throw new Error("Private upload storage key escapes the storage root.");
  }

  return resolvedPath;
}

export async function writePrivateUploadObject(
  input: PrivateUploadObjectInput,
): Promise<PrivateUploadObjectResult> {
  const resolvedPath = resolvePrivateStoragePath(input.storageKey);
  await mkdir(path.dirname(resolvedPath), { recursive: true });
  await writeFile(resolvedPath, new Uint8Array(input.bytes));

  return {
    contentType: input.contentType,
    sizeBytes: input.bytes.byteLength,
    storageKey: input.storageKey,
  };
}
