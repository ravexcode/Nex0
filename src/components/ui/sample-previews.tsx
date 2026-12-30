/**
 * Empty-state previews: example cards built like the real ones (same chrome and
 * typography, sample content), so an empty section shows what it will hold
 * instead of a grey box. Decorative: hidden from assistive tech and not interactive.
 */

import { CircleIcon } from "lucide-react";

/** Two sample cards fanned behind each other, fading out at the bottom. */
function SampleStack({ children }: { children: React.ReactNode }) {
  return (
    <div
      aria-hidden
      inert
      className="pointer-events-none relative w-full max-w-120 select-none mask-[linear-gradient(to_bottom,black_55%,transparent)]">
      {children}
    </div>
  );
}

function SampleBadge() {
  return (
    <span className="absolute right-3 top-3 rounded-full border border-border px-2 py-0.5 text-[10px] font-medium uppercase tracking-widest text-text-tertiary">
      Example
    </span>
  );
}

const sampleTickets = [
  {
    title: "Login redirect loops on Safari",
    to: "Alex",
    by: "Sam",
    message: "After signing in, Safari keeps bouncing between /auth and /dashboard. Happens only with third-party cookies blocked.",
    importance: "High",
    color: "red",
  },
  {
    title: "Add CSV export to reports",
    to: "Sam",
    by: "Alex",
    message: "Finance needs the monthly report as CSV.",
    importance: "Medium",
    color: "orange",
  },
];

/** Mirrors components/projects/ticket-card.tsx. */
export function SampleTicketCards() {
  return (
    <SampleStack>
      {sampleTickets.map((ticket, index) => (
        <section
          key={ticket.title}
          className={
            "relative flex flex-col rounded-md border border-border bg-surface p-4 text-left text-sm shadow-card " +
            (index === 0 ? "z-1" : "-mt-24 ml-6 mr-[-1.5rem] opacity-60")
          }>
          {index === 0 && <SampleBadge />}
          <p className="pr-16 text-lg font-medium tracking-wide text-text">{ticket.title}</p>
          <p className="text-text">
            Asigned to <span className="text-link">{ticket.to}</span> <br />
            By <span className="text-link">{ticket.by}</span>
          </p>
          <p className="mb-2 mt-2 font-light text-text-secondary">
            <span className="text-text">Message:</span> <br />
            {ticket.message}
          </p>
          <section className="mt-auto flex items-center gap-2 rounded-md bg-surface-hover px-4 py-2 text-sm text-text">
            <CircleIcon fill="currentColor" size={10} color={ticket.color} aria-hidden />
            <p>Importance: {ticket.importance.toLowerCase()}</p>
          </section>
        </section>
      ))}
    </SampleStack>
  );
}

const sampleLists = [
  {
    title: "Launch checklist",
    description: "Everything that has to be green before we ship v2: migrations, docs, status page and the announcement.",
    tags: ["Release", "Docs"],
  },
  {
    title: "API cleanup",
    description: "Remove deprecated endpoints and add rate limits.",
    tags: ["API"],
  },
];

/** Mirrors the list cards on the to-do page. */
export function SampleTodoCards() {
  return (
    <SampleStack>
      {sampleLists.map((list, index) => (
        <section
          key={list.title}
          className={
            "relative flex flex-col rounded-xl border border-border bg-surface p-5 text-left shadow-card " +
            (index === 0 ? "z-1" : "-mt-20 ml-6 mr-[-1.5rem] opacity-60")
          }>
          {index === 0 && <SampleBadge />}
          <h3 className="mb-3 pr-16 text-lg font-semibold tracking-tight text-text">{list.title}</h3>
          <p className="line-clamp-3 text-sm leading-relaxed text-text/60">{list.description}</p>
          <section className="mt-2 flex gap-2">
            {list.tags.map((tag) => (
              <span key={tag} className="w-max rounded-full border border-main/50 bg-main/20 px-3 py-1 text-sm font-light text-text/80">
                {tag}
              </span>
            ))}
          </section>
        </section>
      ))}
    </SampleStack>
  );
}
