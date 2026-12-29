import { IconCheck } from "@tabler/icons-react";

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
  return (
    <article
    className="flex h-auto min-h-120 w-90 max-w-full flex-col items-start justify-start gap-2 rounded-xl border border-border bg-surface p-5 shadow-[0_1px_0_rgb(255_255_255_/_0.04),0_12px_32px_rgb(0_0_0_/_0.28)]">
      <h2
      className="w-full text-start text-xl font-semibold tracking-tight text-text">
        {props.tier}
      </h2>
      <p
      className="text-sm text-text-secondary">
        {props.slogan}
      </p>
      <p
      className="font-mono text-2xl font-medium tabular-nums tracking-tight text-text">
        ${props.price}
        <span
        className="text-base text-text-secondary">
          {props.price > 0 && " /month"}
        </span>
      </p>

      {
        props.type === "free" ? (
          <button
          type="button"
          onClick={props.action}
          className="mt-2 min-h-10 w-full cursor-pointer rounded-md border border-border p-2 text-center text-sm font-medium text-text transition-[background-color,border-color] duration-150 hover:border-border-hover hover:bg-surface-hover">
            Start in NexZero
          </button>
        ) : (
          <button
          type="button"
          onClick={props.action}
          disabled={props.loading}
          aria-busy={props.loading || undefined}
          className="mt-2 inline-flex min-h-10 w-full cursor-pointer items-center justify-center rounded-md bg-stone-100 p-2 text-sm font-medium text-background transition-[background-color,opacity] duration-150 hover:bg-white disabled:cursor-wait disabled:opacity-60">
            {props.loading && (
              <span className="mr-2 inline-block h-3.5 w-3.5 animate-spin rounded-full border-2 border-background/30 border-t-[#010101]" aria-hidden />
            )}
            Get {props.tier}
          </button>
        )
      }

      <ul
      className="mt-5 flex w-full flex-col items-start justify-center gap-2 text-start">
        {
          props.benefits.map((content, index) =>
            <li
            key={index}
            className="flex w-full items-center gap-2 text-sm text-text-secondary">
              <IconCheck
              size={15}
              stroke={2}
              aria-hidden />
              {content}
            </li>
          )
        }
      </ul>
    </article>
  )
}
