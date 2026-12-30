/**
 * Curated OpenRouter models offered as a built-in provider.
 * App holds the API key (OPENROUTER_API_KEY), users never provide one.
 * Paid plans only. `plan` is the lowest plan that can use the model: Plus gets
 * the standard models, Pro adds the advanced ones, Ultra adds the frontier ones.
 * Same list gates client UI and server route.
 * IDs and labels match the OpenRouter catalog. First entry is the default.
 */
import { planAtLeast, type PaidPlan } from "@/utils/plans";


export const OPENROUTER_MODEL_OPTIONS = [
  {
    id: "deepseek/deepseek-v4.1-flash-1214",
    plan: "plus" as PaidPlan,
    name: "DeepSeek V4.1 Flash 1214",
    group: "DeepSeek",
  },
  {
    id: "openai/gpt-6.3-astra",
    plan: "pro" as PaidPlan,
    name: "GPT-6.3 Astra",
    group: "OpenAI",
  },
  {
    id: "anthropic/claude-opus-5.6",
    plan: "ultra" as PaidPlan,
    name: "Claude Opus 5.6",
    group: "Anthropic",
  },
  {
    id: "google/gemini-helium",
    plan: "pro" as PaidPlan,
    name: "Gemini Helium",
    group: "Google",
  },
  {
    id: "xiaomi/mimo-v2.6-pro",
    plan: "plus" as PaidPlan,
    name: "MiMo-V2.6-Pro",
    group: "Xiaomi",
  },
  {
    id: "stepfun/step-5",
    plan: "plus" as PaidPlan,
    name: "Step 5",
    group: "StepFun",
  },
  {
    id: "minimax/minimax-m4",
    plan: "plus" as PaidPlan,
    name: "MiniMax M4",
    group: "MiniMax",
  },
] as const;

export const OPENROUTER_MODELS = OPENROUTER_MODEL_OPTIONS.map((model) => model.id);

/** Models the plan can use. Free gets none. */
export function openRouterModelsFor(plan: unknown) {
  return OPENROUTER_MODEL_OPTIONS.filter((model) => planAtLeast(plan, model.plan));
}

/** True when the plan can use this built-in model. */
export function canUseOpenRouterModel(plan: unknown, modelId: string) {
  return openRouterModelsFor(plan).some((model) => model.id === modelId);
}
