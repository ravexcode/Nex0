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
}

export default function PricingCard(props: Props) {
  const featured = props.isRecomended ?? props.tier === "Pro";

  return (
    <article
    className={"relative flex h-auto w-72 max-w-full flex-col items-start justify-start gap-2 rounded-xl border p-6 " + (featured ? "border-white/20 bg-surface shadow-raised" : "border-border bg-background-secondary shadow-card")}>
      {featured && (
        <span className="absolute right-4 top-4 rounded-full bg-white/10 px-2 py-0.5 text-xs font-medium text-text">Popular</span>
      )}
      <h2
      className="w-full text-start text-base font-medium text-text">
        {props.tier}
      </h2>
      <p
      className="text-sm text-text-tertiary">
        {props.slogan}
      </p>
      <p
      className="mt-3 text-4xl font-semibold tabular-nums tracking-tight text-text">
        ${props.price}
        <span
        className="ml-1 text-sm font-normal text-text-tertiary">
          {props.price > 0 && "/month"}
        </span>
      </p>

      {
        props.type === "free" ? (
          <button
          type="button"
          onClick={props.action}
          className="mt-4 h-9 w-full cursor-pointer rounded-lg border border-border bg-surface text-center text-sm font-medium text-text transition-colors duration-150 hover:border-border-hover hover:bg-surface-hover">
            Start in NexZero
          </button>
        ) : (
          <button
          type="button"
          onClick={props.action}
          disabled={props.loading}
          aria-busy={props.loading || undefined}
          className={"mt-4 inline-flex h-9 w-full cursor-pointer items-center justify-center rounded-lg text-sm font-medium transition-colors duration-150 disabled:cursor-wait disabled:opacity-60 " + (featured ? "bg-main text-on-main hover:bg-main-hover" : "border border-border bg-surface text-text hover:border-border-hover hover:bg-surface-hover")}>
            {props.loading && (
              <span className="mr-2 inline-block h-3.5 w-3.5 animate-spin rounded-full border-2 border-current/30 border-t-current" aria-hidden />
            )}
            Get {props.tier}
          </button>
        )
      }

      <ul
      className="mt-6 flex w-full flex-col items-start justify-center gap-2.5 border-t border-border pt-6 text-start">
        {
          props.benefits.map((content, index) =>
            <li
            key={index}
            className="flex w-full items-center gap-2 text-sm text-text-secondary">
              <CheckIcon
              size={15}
              strokeWidth={2.25}
              className="shrink-0 text-main"
              aria-hidden />
              {content}
            </li>
          )
        }
      </ul>
    </article>
  )
}
