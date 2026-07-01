import type { AiProvider, AiProviderRequest, AiProviderResponse } from "../provider";
import { AiProviderNotConfiguredError } from "./errors";

export class OpenAiProvider<TInput, TOutput> implements AiProvider<TInput, TOutput> {
  readonly name = "openai" as const;

  constructor(private readonly apiKey?: string) {}

  async generate(_request: AiProviderRequest<TInput>): Promise<AiProviderResponse<TOutput>> {
    if (!this.apiKey) {
      throw new AiProviderNotConfiguredError(this.name);
    }

    throw new Error("OpenAI provider implementation is pending model selection.");
  }
}
