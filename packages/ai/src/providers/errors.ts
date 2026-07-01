import type { AiProviderName } from "../provider";

export class AiProviderNotConfiguredError extends Error {
  constructor(provider: AiProviderName) {
    super(`AI provider is not configured: ${provider}`);
    this.name = "AiProviderNotConfiguredError";
  }
}
