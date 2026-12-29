/**
 * Curated OpenRouter models offered as a built-in provider.
 * App holds the API key (OPENROUTER_API_KEY), users never provide one.
 * Only paid plans (non-free) can use these. Same list gates client UI and server route.
 * IDs and labels match the OpenRouter catalog. First entry is the default.
 */
export const OPENROUTER_MODEL_OPTIONS = [
  {
    id: "deepseek/deepseek-v4.1-flash-1214",
    name: "DeepSeek V4.1 Flash 1214",
    group: "DeepSeek",
  },
  {
    id: "openai/gpt-6.3-astra",
    name: "GPT-6.3 Astra",
    group: "OpenAI",
  },
  {
    id: "anthropic/claude-opus-5.6",
    name: "Claude Opus 5.6",
    group: "Anthropic",
  },
  {
    id: "google/gemini-helium",
    name: "Gemini Helium",
    group: "Google",
  },
  {
    id: "xiaomi/mimo-v2.6-pro",
    name: "MiMo-V2.6-Pro",
    group: "Xiaomi",
  },
  {
    id: "stepfun/step-5",
    name: "Step 5",
    group: "StepFun",
  },
  {
    id: "minimax/minimax-m4",
    name: "MiniMax M4",
    group: "MiniMax",
  },
] as const;

export const OPENROUTER_MODELS = OPENROUTER_MODEL_OPTIONS.map((model) => model.id);
