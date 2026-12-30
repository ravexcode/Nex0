import { CheckIcon } from "lucide-react";

interface Props {
  tier: string;
  slogan: string;
  price: number;
  type: "free" | "normal";
  benefits: string [];
  isRecomended?: boolean;
  action?: () => void;
  loading?: boolean;
  //0 to 3: plain dark up to a full color gradient, so higher plans read as brighter
  tone?: number;
}

//Each step adds more color, from near black to a deep blue and a violet
const TONES = [
  { card: "border-white/10 bg-linear-to-b from-[#161616] to-[#0b0b0b]", glow: null },
  { card: "border-white/10 bg-linear-to-b from-[#141414] via-[#10151f] to-[#141d33]", glow: "rgb(70 110 255 / 0.18)" },
  { card: "border-[#5b82ff]/40 bg-linear-to-b from-[#0b1430] via-[#1a3cb0] to-[#3d6bff]", glow: "rgb(140 180 255 / 0.45)" },
  { card: "border-[#8d7bff]/40 bg-linear-to-b from-[#120b2e] via-[#3b22b8] to-[#6e5cff]", glow: "rgb(190 170 255 / 0.45)" },
];

export default function PricingCard(props: Props) {
  const featured = props.isRecomended ?? props.tier === "Pro";
  const tone = props.tone === undefined ? null : TONES[Math.max(0, Math.min(TONES.length - 1, props.tone))];
  const colored = (props.tone ?? 0) >= 2;

  const cardClass = tone
    ? tone.card + " shadow-raised"
    : featured ? "border-white/20 bg-surface shadow-raised" : "border-border bg-background-secondary shadow-card";

  const muted = colored ? "text-white/75" : "text-text-tertiary";

  return (
    <article
    className={"relative flex h-auto w-72 max-w-full flex-col items-start justify-start gap-2 overflow-hidden rounded-xl border p-6 " + cardClass}>
      {tone?.glow && (
        <div
        className="pointer-events-none absolute -bottom-24 left-1/2 h-56 w-[120%] -translate-x-1/2 rounded-full blur-2xl"
        style={{ background: `radial-gradient(closest-side, ${tone.glow}, transparent)` }}
        aria-hidden />
      )}
      {featured && (
        <span className={"absolute right-4 top-4 rounded-full px-2 py-0.5 text-xs font-medium " + (colored ? "bg-white/20 text-white" : "bg-white/10 text-text")}>Popular</span>
      )}
      <h2
      className={"relative w-full text-start font-semibold text-text " + (tone ? "text-2xl tracking-tight" : "text-base font-medium")}>
        {props.tier}
      </h2>
      <p
      className={"relative text-sm " + muted}>
        {props.slogan}
      </p>
      <p
      className="relative mt-3 text-4xl font-semibold tabular-nums tracking-tight text-text">
        ${props.price}
        <span
        className={"ml-1 text-sm font-normal " + muted}>
          {props.price > 0 && "/month"}
        </span>
      </p>

      {
        props.type === "free" ? (
          <button
          type="button"
          onClick={props.action}
          className="relative mt-4 h-9 w-full cursor-pointer rounded-lg border border-border bg-surface text-center text-sm font-medium text-text transition-colors duration-150 hover:border-border-hover hover:bg-surface-hover">
            Start in Ravexzero
          </button>
        ) : (
          <button
          type="button"
          onClick={props.action}
          disabled={props.loading}
          aria-busy={props.loading || undefined}
          className={"relative mt-4 inline-flex h-9 w-full cursor-pointer items-center justify-center rounded-lg text-sm font-medium transition-colors duration-150 disabled:cursor-wait disabled:opacity-60 " + (tone || featured ? "bg-white text-black hover:bg-white/90" : "border border-border bg-surface text-text hover:border-border-hover hover:bg-surface-hover")}>
            {props.loading && (
              <span className="mr-2 inline-block h-3.5 w-3.5 animate-spin rounded-full border-2 border-current/30 border-t-current" aria-hidden />
            )}
            Get {props.tier}
          </button>
        )
      }

      <ul
      className={"relative mt-6 flex w-full flex-col items-start justify-center gap-2.5 border-t pt-6 text-start " + (colored ? "border-white/20" : "border-border")}>
        {
          props.benefits.map((content, index) =>
            <li
            key={index}
            className={"flex w-full items-center gap-2 text-sm " + (colored ? "text-white/90" : "text-text-secondary")}>
              <CheckIcon
              size={15}
              strokeWidth={2.25}
              className={"shrink-0 " + (colored ? "text-white" : "text-main")}
              aria-hidden />
              {content}
            </li>
          )
        }
      </ul>
    </article>
  )
}
