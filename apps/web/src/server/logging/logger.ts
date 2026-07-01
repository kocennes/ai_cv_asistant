import "server-only";

import { redactLogValue } from "@kariyer-ai/domain";

type LogLevel = "info" | "warn" | "error";

type LogContext = Record<string, unknown>;

type LogRecord = {
  level: LogLevel;
  message: string;
  timestamp: string;
  context: ReturnType<typeof redactLogValue>;
};

export const logger = {
  info(message: string, context: LogContext = {}): void {
    writeLog("info", message, context);
  },
  warn(message: string, context: LogContext = {}): void {
    writeLog("warn", message, context);
  },
  error(message: string, context: LogContext = {}): void {
    writeLog("error", message, context);
  },
};

function writeLog(level: LogLevel, message: string, context: LogContext): void {
  const record: LogRecord = {
    level,
    message,
    timestamp: new Date().toISOString(),
    context: redactLogValue(context),
  };

  const serializedRecord = JSON.stringify(record);

  if (level === "error") {
    console.error(serializedRecord);
    return;
  }

  if (level === "warn") {
    console.warn(serializedRecord);
    return;
  }

  console.info(serializedRecord);
}
