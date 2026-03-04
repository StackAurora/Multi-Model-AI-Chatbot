import { AIProvider, getProvider, AI_PROVIDERS } from "./aiProviders";

export interface AIChatRequest {
  message: string;
  provider?: AIProvider;
}

export interface AIChatResponse {
  content: string;
  provider: string;
  success: boolean;
  error?: string;
}

/**
 * Multi-provider AI Service with automatic fallback
 * Tries providers in order: Gemini -> Groq -> OpenRouter -> HuggingFace
 */
class AIService {
  // Track rate-limited providers to skip them temporarily
  private rateLimitedProviders: Map<string, number> = new Map();
  private readonly RATE_LIMIT_COOLDOWN = 5 * 60 * 1000; // 5 minutes cooldown

  private isRateLimited(provider: string): boolean {
    const lastRateLimit = this.rateLimitedProviders.get(provider);
    if (!lastRateLimit) return false;

    const timeSinceLimit = Date.now() - lastRateLimit;
    if (timeSinceLimit > this.RATE_LIMIT_COOLDOWN) {
      // Cooldown expired, remove from blacklist
      this.rateLimitedProviders.delete(provider);
      return false;
    }

    return true;
  }

  private markRateLimited(provider: string): void {
    this.rateLimitedProviders.set(provider, Date.now());
    console.warn(
      `⚠️ ${provider} is rate-limited. Skipping for ${
        this.RATE_LIMIT_COOLDOWN / 1000 / 60
      } minutes.`
    );
  }
  private async callGeminiAPI(
    message: string,
    apiKey: string
  ): Promise<string> {
    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          contents: [
            {
              parts: [{ text: message }],
            },
          ],
        }),
      }
    );

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));

      // Detect rate limit errors (429) and mark provider as rate-limited
      if (response.status === 429) {
        this.markRateLimited("gemini");
        throw new Error(
          `Google Gemini API rate limit exceeded. You've reached your current usage limit. Please select another AI provider (Groq, OpenRouter, or Hugging Face) from the dropdown menu, or try again later. The service will automatically skip Gemini for the next few minutes.`
        );
      }

      throw new Error(
        `Gemini API error: ${response.status} ${
          response.statusText
        } - ${JSON.stringify(errorData)}`
      );
    }

    const data = await response.json();
    return data.candidates[0].content.parts[0].text.trim();
  }

  private async callGroqAPI(message: string, apiKey: string): Promise<string> {
    const response = await fetch(
      "https://api.groq.com/openai/v1/chat/completions",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${apiKey}`,
        },
        body: JSON.stringify({
          model: "llama-3.1-8b-instant",
          messages: [{ role: "user", content: message }],
          max_tokens: 500,
        }),
      }
    );

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(
        `Groq API error: ${response.status} ${
          response.statusText
        } - ${JSON.stringify(errorData)}`
      );
    }

    const data = await response.json();
    return data.choices[0].message.content.trim();
  }

  private async callOpenRouterAPI(
    message: string,
    apiKey: string
  ): Promise<string> {
    const response = await fetch(
      "https://openrouter.ai/api/v1/chat/completions",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${apiKey}`,
          "HTTP-Referer": window.location.origin,
          "X-Title": "AI Chat Bot",
        },
        body: JSON.stringify({
          model: "meta-llama/llama-3.2-3b-instruct:free",
          messages: [{ role: "user", content: message }],
          max_tokens: 500,
        }),
      }
    );

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(
        `OpenRouter API error: ${response.status} ${
          response.statusText
        } - ${JSON.stringify(errorData)}`
      );
    }

    const data = await response.json();
    return data.choices[0].message.content.trim();
  }

  private async callHuggingFaceAPI(
    message: string,
    apiKey: string
  ): Promise<string> {
    // List of reliable free-tier models (2025) - Using new Inference Providers API
    const models = [
      // New models (2025)
      "meta-llama/Llama-3.1-8B-Instruct",
      "mistralai/Mistral-7B-Instruct-v0.3",
      "HuggingFaceH4/zephyr-7b-beta",
      "tiiuae/falcon-7b-instruct",
      "google/gemma-2b-it",
      "NousResearch/Hermes-2-Pro-Mistral-7B",
      // Legacy models as fallbacks
      "mistralai/Mistral-7B-Instruct-v0.2",
      "google/gemma-2b",
      "google/gemma-7b",
      "mistralai/Mixtral-8x7B-Instruct-v0.1",
      "tiiuae/falcon-7b",
      "microsoft/phi-1_5",
      "bigscience/bloomz-560m",
      "HuggingFaceH4/zephyr-7b-alpha",
      "tiiuae/falcon-40b-instruct",
      "facebook/bart-large-cnn", // Final fallback
    ];

    const failedModels: string[] = [];

    for (const model of models) {
      try {
