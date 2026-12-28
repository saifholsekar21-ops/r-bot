import type { ModelRuntime, RuntimeConfig, RuntimeRequest, RuntimeResponse } from "./types";

export class OpenAICompatibleRuntime implements ModelRuntime {
  readonly id = "openai-compatible-http";
  constructor(private readonly config: RuntimeConfig) {}

  async generate(request: RuntimeRequest): Promise<RuntimeResponse> {
    const base = this.config.baseUrl.replace(/\\/+$/, "");
    const endpoint = new URL(`${base}/chat/completions`);
    if (endpoint.protocol !== "http:" && endpoint.protocol !== "https:") {
      throw new Error("Runtime URL must use HTTP or HTTPS.");
    }
    const started = Date.now();
    const response = await fetch(endpoint, {
      method: "POST",
      headers: {
        "content-type": "application/json",
        ...(this.config.apiKey ? { authorization: `Bearer ${this.config.apiKey}` } : {})
      },
      body: JSON.stringify({
        model: this.config.model,
        messages: request.messages,
        temperature: request.temperature ?? 0.2,
        max_tokens: request.maxTokens ?? 1200
      }),
      signal: request.signal
    });
    if (!response.ok) {
      const detail = (await response.text()).slice(0, 600);
      throw new Error(`Model runtime returned HTTP ${response.status}: ${detail}`);
    }
    const payload = await response.json() as { choices?: Array<{ message?: { content?: string | Array<{ type?: string; text?: string }> } }>; model?: string; error?: { message?: string } };
    const raw = payload.choices?.[0]?.message?.content;
    const content = typeof raw === "string" ? raw : Array.isArray(raw) ? raw.map(part => part.text ?? "").join("") : "";
    if (!content.trim()) throw new Error(payload.error?.message ?? "The model runtime returned an empty response.");
    return { content, model: payload.model ?? this.config.model, durationMs: Date.now() - started };
  }
}
