const redactedValue = "[REDACTED]";
const redactedLongText = "[REDACTED_LONG_TEXT]";
const maxSafeStringLength = 240;
const maxDepth = 6;

const sensitiveKeyParts = [
  "authorization",
  "cookie",
  "cv",
  "documenttext",
  "filecontent",
  "interviewanswer",
  "jobdescription",
  "jobtext",
  "normalizedtext",
  "password",
  "prompt",
  "providerresponse",
  "providerkey",
  "rawrequest",
  "rawresponse",
  "secret",
  "session",
  "token",
];

const emailPattern = /[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/gi;
const phonePattern = /(?:\+?\d[\d\s().-]{7,}\d)/g;

export type RedactedLogValue =
  | string
  | number
  | boolean
  | null
  | RedactedLogValue[]
  | { [key: string]: RedactedLogValue };

export function isSensitiveLogKey(key: string): boolean {
  const normalizedKey = key.replace(/[^a-zA-Z0-9]/g, "").toLowerCase();

  return sensitiveKeyParts.some((part) => normalizedKey.includes(part));
}

export function redactLogValue(value: unknown, key = "", depth = 0): RedactedLogValue {
  if (isSensitiveLogKey(key)) {
    return redactedValue;
  }

  if (value === null || value === undefined) {
    return null;
  }

  if (typeof value === "string") {
    return redactString(value);
  }

  if (typeof value === "number" || typeof value === "boolean") {
    return value;
  }

  if (typeof value === "bigint") {
    return value.toString();
  }

  if (value instanceof Error) {
    return {
      name: value.name,
      message: redactedValue,
    };
  }

  if (depth >= maxDepth) {
    return "[REDACTED_NESTED_VALUE]";
  }

  if (Array.isArray(value)) {
    return value.map((item) => redactLogValue(item, key, depth + 1));
  }

  if (typeof value === "object") {
    return Object.fromEntries(
      Object.entries(value as Record<string, unknown>).map(([entryKey, entryValue]) => [
        entryKey,
        redactLogValue(entryValue, entryKey, depth + 1),
      ]),
    );
  }

  return redactedValue;
}

function redactString(value: string): string {
  const trimmedValue = value.trim();

  if (trimmedValue.length > maxSafeStringLength) {
    return `${redactedLongText}:${trimmedValue.length}`;
  }

  return trimmedValue.replace(emailPattern, "[REDACTED_EMAIL]").replace(phonePattern, "[REDACTED_PHONE]");
}
