/**
 * Provider logos live in public/providers/<key>.svg (LobeHub icons, MIT; SubQ from its site).
 * Monochrome marks are drawn as a CSS mask so they follow the text color in both themes.
 */
const COLOR_LOGOS = new Set([
  "claude",
  "claude-code",
  "codex",
  "cohere",
  "deepseek",
  "fireworks",
  "google",
  "huggingface",
  "minimax",
  "mistral",
  "perplexity",
  "subq",
  "together",
]);

const MONO_LOGOS = new Set(["groq", "ollama", "openai", "openrouter", "xai"]);

export function hasProviderLogo(providerKey?: string) {
  return !!providerKey && (COLOR_LOGOS.has(providerKey) || MONO_LOGOS.has(providerKey));
}

export default function ProviderLogo({
  providerKey,
  name,
  size = 20,
  className = "",
}: {
  providerKey?: string;
  /** Display name, used for the initial when the provider has no logo. */
  name?: string;
  size?: number;
  className?: string;
}) {
  const style = { width: size, height: size };

  if (providerKey && COLOR_LOGOS.has(providerKey)) {
    return (
      // eslint-disable-next-line @next/next/no-img-element -- tiny static SVG, no optimization needed
      <img
        src={`/providers/${providerKey}.svg`}
        alt=""
        aria-hidden
        width={size}
        height={size}
        style={style}
        className={"shrink-0 " + className}
      />
    );
  }

  if (providerKey && MONO_LOGOS.has(providerKey)) {
    const url = `url(/providers/${providerKey}.svg)`;
    return (
      <span
        aria-hidden
        style={{
          ...style,
          maskImage: url,
          WebkitMaskImage: url,
          maskSize: "contain",
          maskRepeat: "no-repeat",
          maskPosition: "center",
        }}
        className={"block shrink-0 bg-text " + className}
      />
    );
  }

  return (
    <span
      aria-hidden
      style={style}
      className={
        "flex shrink-0 items-center justify-center rounded-md border border-border-hover bg-surface-active text-[10px] font-semibold uppercase text-text " +
        className
      }>
      {(name ?? providerKey)?.trim().charAt(0) || "?"}
    </span>
  );
}
