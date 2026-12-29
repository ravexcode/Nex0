/**
 * Curated OpenRouter models offered as a built-in provider.
 * App holds the API key (OPENROUTER_API_KEY), users never provide one.
 * Only paid plans (non-free) can use these. Same list gates client UI and server route.
 * IDs match the OpenRouter catalog as of December 2026. First entry is the default.
 */
export const OPENROUTER_MODELS = [
  "deepseek/deepseek-v4.1-flash-1214",
  "openai/gpt-6.3-astra",
  "anthropic/claude-opus-5.6",
  "google/gemini-helium",
  "xiaomi/mimo-v2.6-pro",
  "stepfun/step-5",
  "minimax/minimax-m4",
];
