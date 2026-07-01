import type { AiProvider, AiProviderName } from "../provider";
import { ClaudeProvider } from "./claude";
import { GroqProvider } from "./groq";
import { OpenAiProvider } from "./openai";

export type AiProviderEnv = {
  GROQ_API_KEY?: string;
  ANTHROPIC_API_KEY?: string;
  OPENAI_API_KEY?: string;
};

export function createAiProvider<TInput, TOutput>(
  provider: AiProviderName,
  env: AiProviderEnv = {
    GROQ_API_KEY: process.env.GROQ_API_KEY,
    ANTHROPIC_API_KEY: process.env.ANTHROPIC_API_KEY,
    OPENAI_API_KEY: process.env.OPENAI_API_KEY,
  },
): AiProvider<TInput, TOutput> {
  switch (provider) {
    case "groq":
      return new GroqProvider<TInput, TOutput>(env.GROQ_API_KEY);
    case "claude":
      return new ClaudeProvider<TInput, TOutput>(env.ANTHROPIC_API_KEY);
    case "openai":
      return new OpenAiProvider<TInput, TOutput>(env.OPENAI_API_KEY);
  }
}
