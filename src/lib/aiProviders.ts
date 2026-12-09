import { GoogleGenAI, ThinkingLevel } from "@google/genai";
import Groq from "groq-sdk";
import { z } from "zod";
import type { AIProvider, StreamErrorCode } from "./types";

export class AgentPipelineError extends Error {
  readonly code: StreamErrorCode;
  readonly retryable: boolean;

  constructor(code: StreamErrorCode, message: string, retryable: boolean) {
    super(message);
    this.name = "AgentPipelineError";
    this.code = code;
    this.retryable = retryable;
  }
}

export interface StructuredAgentRequest<T> {
  systemInstruction: string;
  userPrompt: string;
  responseJsonSchema: unknown;
  zodSchema: z.ZodType<T>;
  maxOutputTokens?: number;
  temperature?: number;
  signal?: AbortSignal;
}

export type StructuredRunner = <T>(
  params: StructuredAgentRequest<T>
) => Promise<T>;

export function getDefaultProviderFromEnv(): AIProvider {
  const configured = process.env.AI_PROVIDER?.trim().toLowerCase();
  if (configured === "gemini") return "gemini";
  if (configured === "groq") return "groq";
  return "groq";
}

function extractStatusCode(error: unknown): number | undefined {
  if (typeof error !== "object" || error === null) return undefined;
  const record = error as Record<string, unknown>;
  if (typeof record.status === "number") return record.status;
  if (typeof record.statusCode === "number") return record.statusCode;
  if (typeof record.code === "number") return record.code;
  return undefined;
}

function isDailyQuotaExhausted(lowerMsg: string): boolean {
  return (
    lowerMsg.includes("per day") ||
    lowerMsg.includes("perday") ||
    lowerMsg.includes("generaterequestsperday") ||
    lowerMsg.includes("tokens per day") ||
    lowerMsg.includes("requests per day") ||
    /retry in \d+[hm]/.test(lowerMsg)
  );
}

function classifyProviderError(
  provider: AIProvider,
  error: unknown
): AgentPipelineError {
  if (error instanceof AgentPipelineError) return error;

  const providerLabel = provider === "groq" ? "Groq" : "Gemini";
  const keyEnv = provider === "groq" ? "GROQ_API_KEY" : "GEMINI_API_KEY";
  const modelEnv = provider === "groq" ? "GROQ_MODEL" : "GEMINI_MODEL";

  const status = extractStatusCode(error);
  const rawMessage =
    error instanceof Error ? error.message : String(error ?? "Unknown error");
  const lower = rawMessage.toLowerCase();

  if (
    status === 429 ||
    lower.includes("429") ||
    lower.includes("rate limit") ||
    lower.includes("rate_limit") ||
    lower.includes("resource_exhausted") ||
    lower.includes("quota")
  ) {
    if (isDailyQuotaExhausted(lower)) {
      return new AgentPipelineError(
        "RATE_LIMIT",
        `The daily ${providerLabel} quota has been reached. Try switching to ${
          provider === "groq" ? "Gemini" : "Groq"
        } or updating ${modelEnv} in .env.local.`,
        false
      );
    }

    return new AgentPipelineError(
      "RATE_LIMIT",
      `The ${providerLabel} API rate limit was reached. Your details are safe—wait a moment and try again, or switch providers.`,
      true
    );
  }

  if (
    status === 401 ||
    status === 403 ||
    lower.includes("api key") ||
    lower.includes("invalid_api_key") ||
    lower.includes("permission") ||
    lower.includes("unauthorized")
  ) {
    return new AgentPipelineError(
      "CONFIG_ERROR",
      `Server ${providerLabel} credentials were rejected. Check ${keyEnv} in .env.local.`,
      false
    );
  }

  if (status === 404 || lower.includes("model_not_found") || lower.includes("not found")) {
    return new AgentPipelineError(
      "CONFIG_ERROR",
      `The configured ${modelEnv} was not found or is unavailable for this ${providerLabel} key.`,
      false
    );
  }

  if (
    status === 500 ||
    status === 502 ||
    status === 503 ||
    status === 504 ||
    lower.includes("unavailable") ||
    lower.includes("overloaded") ||
    lower.includes("timeout") ||
    lower.includes("fetch failed") ||
    lower.includes("econnreset")
  ) {
    return new AgentPipelineError(
      "API_ERROR",
      `The ${providerLabel} service is temporarily busy. Your details are safe, so try again.`,
      true
    );
  }

  if (
    lower.includes("json_validate_failed") ||
    lower.includes("failed to generate json")
  ) {
    return new AgentPipelineError(
      "API_ERROR",
      `The ${providerLabel} model did not finish generating valid JSON. Your details are safe, so try again.`,
      true
    );
  }

  return new AgentPipelineError(
    "API_ERROR",
    "That didn't work while building your plan. Your details are safe, so try again.",
    true
  );
}

function sleep(ms: number, signal?: AbortSignal): Promise<void> {
  return new Promise((resolve, reject) => {
    if (signal?.aborted) {
      reject(new DOMException("Aborted", "AbortError"));
      return;
    }
    const timer = setTimeout(() => {
      signal?.removeEventListener("abort", onAbort);
      resolve();
    }, ms);
    const onAbort = () => {
      clearTimeout(timer);
      reject(new DOMException("Aborted", "AbortError"));
    };
    signal?.addEventListener("abort", onAbort, { once: true });
  });
}

function stripMarkdownFences(raw: string): string {
  const trimmed = raw.trim();
  if (trimmed.startsWith("```")) {
    return trimmed
      .replace(/^```(?:json)?\s*/i, "")
      .replace(/\s*```$/, "")
      .trim();
  }
  return trimmed;
}

function parseAndValidateJson<T>(rawText: string | null | undefined, zodSchema: z.ZodType<T>): T {
  if (!rawText) {
    throw new AgentPipelineError(
      "API_ERROR",
      "An agent returned an empty response. Please try again.",
      true
    );
  }

  let parsedJson: unknown;
  try {
    parsedJson = JSON.parse(stripMarkdownFences(rawText));
  } catch {
    throw new AgentPipelineError(
      "API_ERROR",
      "An agent returned invalid JSON. Please try again.",
      true
    );
  }

  const validated = zodSchema.safeParse(parsedJson);
  if (!validated.success) {
    throw new AgentPipelineError(
      "API_ERROR",
      "An agent response did not match the expected structure. Please try again.",
      true
    );
  }

  return validated.data;
}

function getFastGeminiThinkingConfig(model: string) {
  const lower = model.toLowerCase();
  if (lower.includes("gemini-3")) {
    return { thinkingLevel: ThinkingLevel.MINIMAL };
  }
  if (lower.includes("gemini-2.5")) {
    return { thinkingBudget: 0 };
  }
  return undefined;
}

function createGeminiRunner(): StructuredRunner {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  const model = process.env.GEMINI_MODEL?.trim() || "gemini-2.5-flash";

  if (!apiKey) {
    throw new AgentPipelineError(
      "CONFIG_ERROR",
      "Server environment is missing GEMINI_API_KEY. Add it to .env.local and restart the dev server, or switch to Groq.",
      false
    );
  }

  const ai = new GoogleGenAI({ apiKey });

  return async function runGemini<T>(
    params: StructuredAgentRequest<T>
  ): Promise<T> {
    const maxAttempts = 2;
    let lastError: unknown;
    let useThinkingConfig = true;

    for (let attempt = 1; attempt <= maxAttempts; attempt++) {
      if (params.signal?.aborted) {
        throw new DOMException("Aborted", "AbortError");
      }

      try {
        const thinkingConfig = useThinkingConfig
          ? getFastGeminiThinkingConfig(model)
          : undefined;

        const response = await ai.models.generateContent({
          model,
          contents: params.userPrompt,
          config: {
            systemInstruction: params.systemInstruction,
            responseMimeType: "application/json",
            responseJsonSchema: params.responseJsonSchema,
            temperature: params.temperature ?? 0.25,
            maxOutputTokens: params.maxOutputTokens ?? 1400,
            ...(thinkingConfig ? { thinkingConfig } : {}),
            abortSignal: params.signal,
          },
        });

        return parseAndValidateJson(response.text, params.zodSchema);
      } catch (error) {
        if (error instanceof DOMException && error.name === "AbortError") {
          throw error;
        }

        const errStatus = extractStatusCode(error);
        const errMsg = error instanceof Error ? error.message.toLowerCase() : "";
        if (
          useThinkingConfig &&
          errStatus === 400 &&
          errMsg.includes("thinking")
        ) {
          useThinkingConfig = false;
          attempt -= 1;
          continue;
        }

        lastError = error;
        const classified = classifyProviderError("gemini", error);

        if (!classified.retryable || attempt >= maxAttempts) {
          throw classified;
        }

        await sleep(classified.code === "RATE_LIMIT" ? 1200 : 500, params.signal);
      }
    }

    throw classifyProviderError("gemini", lastError);
  };
}

function getFastGroqReasoningEffort(
  model: string
): "low" | "none" | undefined {
  const lower = model.toLowerCase();
  if (lower.includes("gpt-oss")) return "low";
  if (lower.includes("qwen")) return "none";
  return undefined;
}

function createGroqRunner(): StructuredRunner {
  const apiKey = process.env.GROQ_API_KEY?.trim();
  const model = process.env.GROQ_MODEL?.trim() || "llama-3.3-70b-versatile";

  if (!apiKey) {
    throw new AgentPipelineError(
      "CONFIG_ERROR",
      "Server environment is missing GROQ_API_KEY. Add it to .env.local and restart the dev server, or switch to Gemini.",
      false
    );
  }

  const groq = new Groq({ apiKey });

  return async function runGroq<T>(
    params: StructuredAgentRequest<T>
  ): Promise<T> {
    const maxAttempts = 2;
    let lastError: unknown;
    let useReasoningEffort = true;

    const schemaHint = JSON.stringify(params.responseJsonSchema);
    const systemContent = `${params.systemInstruction}\nRespond ONLY with a valid JSON object strictly matching this JSON Schema:\n${schemaHint}`;

    // Reasoning models (e.g. openai/gpt-oss-120b) share max_completion_tokens between
    // hidden reasoning and visible JSON output, so ensure plenty of headroom.
    const tokenBudget = Math.max(params.maxOutputTokens ?? 1500, 3000);

    for (let attempt = 1; attempt <= maxAttempts; attempt++) {
      if (params.signal?.aborted) {
        throw new DOMException("Aborted", "AbortError");
      }

      try {
        const reasoningEffort = useReasoningEffort
          ? getFastGroqReasoningEffort(model)
          : undefined;

        const completion = await groq.chat.completions.create(
          {
            model,
            messages: [
              { role: "system", content: systemContent },
              { role: "user", content: params.userPrompt },
            ],
            response_format: { type: "json_object" },
            temperature: params.temperature ?? 0.25,
            max_completion_tokens: tokenBudget,
            ...(reasoningEffort ? { reasoning_effort: reasoningEffort } : {}),
          },
          { signal: params.signal }
        );

        const content = completion.choices[0]?.message?.content;
        return parseAndValidateJson(content, params.zodSchema);
      } catch (error) {
        if (error instanceof DOMException && error.name === "AbortError") {
          throw error;
        }

        const errStatus = extractStatusCode(error);
        const errMsg = error instanceof Error ? error.message.toLowerCase() : "";
        if (
          useReasoningEffort &&
          errStatus === 400 &&
          errMsg.includes("reasoning")
        ) {
          useReasoningEffort = false;
          attempt -= 1;
          continue;
        }

        lastError = error;
        const classified = classifyProviderError("groq", error);

        if (!classified.retryable || attempt >= maxAttempts) {
          throw classified;
        }

        await sleep(classified.code === "RATE_LIMIT" ? 1200 : 500, params.signal);
      }
    }

    throw classifyProviderError("groq", lastError);
  };
}

export function createStructuredRunner(provider: AIProvider): StructuredRunner {
  return provider === "gemini" ? createGeminiRunner() : createGroqRunner();
}
