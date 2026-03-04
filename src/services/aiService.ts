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
