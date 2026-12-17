import { GoogleGenAI } from "@google/genai";
import { z } from "zod";

function getGeminiClient() {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error(
      "GEMINI_API_KEY is not configured on the server. Add it to your environment variables."
    );
  }
  return new GoogleGenAI({ apiKey });
}

const FALLBACK_MODELS = [
  "gemini-3-flash-preview",
  "gemini-3.5-flash-lite",
  "gemini-2.5-flash",
];

const PER_MODEL_TIMEOUT_MS = 25000;

function zodToJsonSchema(schema: z.ZodTypeAny): Record<string, unknown> {
  if (
    schema instanceof z.ZodOptional ||
    schema instanceof z.ZodNullable ||
    schema instanceof z.ZodDefault
  ) {
    return zodToJsonSchema(schema._def.innerType);
  }
  if (schema instanceof z.ZodObject) {
    const shape = schema.shape as Record<string, z.ZodTypeAny>;
    const properties: Record<string, unknown> = {};
    const required: string[] = [];
    for (const [key, value] of Object.entries(shape)) {
      properties[key] = zodToJsonSchema(value);
      if (!(value instanceof z.ZodOptional) && !(value instanceof z.ZodDefault)) {
        required.push(key);
      }
    }
    return {
      type: "object",
      properties,
      required,
      additionalProperties: false,
    };
  }
  if (schema instanceof z.ZodArray) {
    return {
      type: "array",
      items: zodToJsonSchema(schema.element),
    };
  }
  if (schema instanceof z.ZodEnum) {
    return {
      type: "string",
      enum: schema.options,
    };
  }
  if (schema instanceof z.ZodNumber) {
    return { type: "integer" };
  }
  if (schema instanceof z.ZodBoolean) {
    return { type: "boolean" };
  }
  return { type: "string" };
}

function formatAiErrorMessage(err: unknown): string {
  const raw = err instanceof Error ? err.message : String(err);
  if (
    raw.includes("503") ||
    raw.includes("UNAVAILABLE") ||
    raw.includes("high demand") ||
    raw.includes("timed out")
  ) {
    return "The AI service is temporarily busy. Please click Retry in a few seconds.";
  }
  if (raw.includes("429") || raw.includes("RESOURCE_EXHAUSTED")) {
    return "AI request quota temporarily busy. Please retry shortly.";
  }
  if (raw.includes("API key") || raw.includes("GEMINI_API_KEY")) {
    return "Gemini API key is missing or invalid on the server.";
  }
  return raw.length > 220 ? "AI generation encountered an error. Please retry." : raw;
}

function withTimeout<T>(promise: Promise<T>, ms: number): Promise<T> {
  return Promise.race([
    promise,
    new Promise<T>((_, reject) =>
      setTimeout(() => reject(new Error(`AI request timed out after ${ms}ms`)), ms)
    ),
  ]);
}

export async function generateStructuredJSON<T>(params: {
  systemInstruction: string;
  prompt: string;
  schema: z.ZodType<T>;
  temperature?: number;
}): Promise<T> {
  const ai = getGeminiClient();
  const jsonSchema = zodToJsonSchema(params.schema);

  let lastError: unknown = null;

  for (const model of FALLBACK_MODELS) {
    try {
      const response = await withTimeout(
        ai.models.generateContent({
          model,
          contents: params.prompt,
          config: {
            systemInstruction:
              params.systemInstruction +
              "\nReturn ONLY valid JSON matching the exact schema provided.",
            responseMimeType: "application/json",
            responseJsonSchema: jsonSchema,
            temperature: params.temperature ?? 0.35,
          },
        }),
        PER_MODEL_TIMEOUT_MS
      );

      const text = response.text;
      if (!text) {
        throw new Error("Gemini returned an empty response.");
      }

      const parsed = JSON.parse(text);
      const validated = params.schema.safeParse(parsed);
      if (!validated.success) {
        throw new Error(
          `AI response failed schema validation: ${validated.error.issues
            .map((i) => `${i.path.join(".")}: ${i.message}`)
            .join("; ")}`
        );
      }

      return validated.data;
    } catch (err) {
      lastError = err;
    }
  }

  throw new Error(formatAiErrorMessage(lastError));
}

export async function streamMentorChat(params: {
  systemInstruction: string;
  history: Array<{ role: "user" | "model"; text: string }>;
  userMessage: string;
}) {
  const ai = getGeminiClient();

  const contents = [
    ...params.history.map((m) => ({
      role: m.role,
      parts: [{ text: m.text }],
    })),
    {
      role: "user" as const,
      parts: [{ text: params.userMessage }],
    },
  ];

  let lastError: unknown = null;
  for (const model of FALLBACK_MODELS) {
    try {
      return await withTimeout(
        ai.models.generateContentStream({
          model,
          contents,
          config: {
            systemInstruction: params.systemInstruction,
            temperature: 0.6,
          },
        }),
        PER_MODEL_TIMEOUT_MS
      );
    } catch (err) {
      lastError = err;
    }
  }

  throw new Error(formatAiErrorMessage(lastError));
}
