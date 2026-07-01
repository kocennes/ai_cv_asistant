import { z } from "zod";

export const aiProviderNameSchema = z.enum(["groq", "claude", "openai"]);

export type AiProviderName = z.infer<typeof aiProviderNameSchema>;

export type AiRunMetadata = {
  provider: AiProviderName;
  model: string;
  latencyMs: number;
  inputTokens?: number;
  outputTokens?: number;
};

export type AiProviderRequest<TInput> = {
  input: TInput;
  model: string;
  timeoutMs: number;
};

export type AiProviderResponse<TOutput> = {
  output: TOutput;
  metadata: AiRunMetadata;
};

export interface AiProvider<TInput, TOutput> {
  readonly name: AiProviderName;
  generate(request: AiProviderRequest<TInput>): Promise<AiProviderResponse<TOutput>>;
}
