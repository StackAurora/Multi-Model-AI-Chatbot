export type AIProvider =
  | "openai"
  | "gemini"
  | "groq"
  | "huggingface"
  | "openrouter";

export interface ProviderConfig {
  name: string;
  displayName: string;
  available: boolean;
  apiKey: string;
  baseUrl: string;
  model: string;
  icon: string;
}

export const AI_PROVIDERS: Record<AIProvider, ProviderConfig> = {
  // Google Gemini AI - 1.5M free tokens/month
  // Updated to Gemini 2.5 (2.0 models discontinued March 31, 2026)
  gemini: {
    name: "gemini",
    displayName: "Google Gemini",
    available: true,
    apiKey: import.meta.env.VITE_GEMINI_API_KEY || "",
    baseUrl:
      "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent",
    model: "gemini-2.5-flash",
    icon: "🤖",
  },

  // Groq API - Fast Llama 3 Turbo (Always-free daily quota)
  groq: {
    name: "groq",
    displayName: "Groq (Llama 3)",
    available: true,
    apiKey: import.meta.env.VITE_GROQ_API_KEY || "",
    baseUrl: "https://api.groq.com/openai/v1/chat/completions",
    model: "llama-3.1-8b-instant",
    icon: "⚡",
  },

