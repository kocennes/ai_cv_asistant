import type { AiProvider, AiProviderRequest, AiProviderResponse } from "../provider";
import { AiProviderNotConfiguredError } from "./errors";

export class ClaudeProvider<TInput, TOutput> implements AiProvider<TInput, TOutput> {
  readonly name = "claude" as const;

  constructor(private readonly apiKey?: string) {}

  async generate(_request: AiProviderRequest<TInput>): Promise<AiProviderResponse<TOutput>> {
    if (!this.apiKey) {
      throw new AiProviderNotConfiguredError(this.name);
    }

    throw new Error("Claude provider implementation is pending model selection.");
  }
}
