"use client";

import { isValidElement, memo, useRef, type ReactNode } from "react";
import Markdown, { type Components } from "react-markdown";
import remarkGfm from "remark-gfm";

import CopyButton from "./copy-button";

function languageOf(children: ReactNode): string | null {
  if (!isValidElement<{ className?: string }>(children)) return null;
  const match = /language-([\w-]+)/.exec(children.props.className ?? "");
  return match ? match[1] : null;
}

function CodeBlock({ children }: { children?: ReactNode }) {
  const preRef = useRef<HTMLPreElement>(null);
  const language = languageOf(children);

  return (
    <div className="not-first:mt-4 overflow-hidden rounded-lg border border-border bg-background">
      <div className="flex h-9 items-center justify-between gap-2 border-b border-border bg-surface pl-3 pr-1">
        <span className="font-mono text-xs text-text-tertiary">{language ?? "text"}</span>
        <CopyButton
          label="Copy code"
          showLabel
          getText={() => preRef.current?.innerText ?? ""}
        />
      </div>
      <pre
        ref={preRef}
        tabIndex={0}
        className="overflow-x-auto p-4 font-mono text-[13px] leading-6 text-text focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-focus [&_code]:rounded-none [&_code]:border-0 [&_code]:bg-transparent [&_code]:p-0 [&_code]:text-inherit [&_code]:[font-size:inherit]">
        {children}
      </pre>
    </div>
  );
}

/** react-markdown passes its AST node as a prop; keep it off the DOM. */
function omitNode<T extends { node?: unknown }>(props: T): Omit<T, "node"> {
  const rest = { ...props };
  delete rest.node;
  return rest;
}

const components: Components = {
  p: (props) => (
    <p className="not-first:mt-4 leading-7 text-text" {...omitNode(props)} />
  ),
  h1: (props) => (
    <h1 className="not-first:mt-6 text-xl font-semibold tracking-tight text-text" {...omitNode(props)} />
  ),
  h2: (props) => (
    <h2 className="not-first:mt-6 text-lg font-semibold tracking-tight text-text" {...omitNode(props)} />
  ),
  h3: (props) => (
    <h3 className="not-first:mt-5 text-base font-semibold text-text" {...omitNode(props)} />
  ),
  h4: (props) => (
    <h4 className="not-first:mt-4 text-sm font-semibold text-text" {...omitNode(props)} />
  ),
  ul: (props) => (
    <ul className="not-first:mt-4 list-disc space-y-1.5 pl-6 leading-7 text-text marker:text-text-tertiary" {...omitNode(props)} />
  ),
  ol: (props) => (
    <ol className="not-first:mt-4 list-decimal space-y-1.5 pl-6 leading-7 text-text marker:text-text-tertiary" {...omitNode(props)} />
  ),
  li: (props) => <li className="pl-1 [&>p]:mt-0" {...omitNode(props)} />,
  a: (props) => (
    <a
      className="font-medium text-link underline decoration-text-tertiary underline-offset-4 transition-colors duration-150 hover:decoration-text"
      target="_blank"
      rel="noopener noreferrer"
      {...omitNode(props)}
    />
  ),
  strong: (props) => <strong className="font-semibold text-text" {...omitNode(props)} />,
  em: (props) => <em className="italic" {...omitNode(props)} />,
  hr: (props) => <hr className="my-6 border-0 border-t border-border" {...omitNode(props)} />,
  blockquote: (props) => (
    <blockquote className="not-first:mt-4 border-l-2 border-border-hover pl-4 text-text-secondary" {...omitNode(props)} />
  ),
  code: (props) => (
    <code
      className="rounded-md border border-border bg-surface-hover px-1.5 py-0.5 font-mono text-[0.85em] text-text"
      {...omitNode(props)}
    />
  ),
  pre: ({ children }) => <CodeBlock>{children}</CodeBlock>,
  table: (props) => (
    <div className="not-first:mt-4 overflow-x-auto rounded-lg border border-border">
      <table className="w-full border-collapse text-sm" {...omitNode(props)} />
    </div>
  ),
  thead: (props) => <thead className="bg-surface" {...omitNode(props)} />,
  tr: (props) => <tr className="border-b border-border last:border-b-0" {...omitNode(props)} />,
  th: (props) => (
    <th className="border-b border-border px-3 py-2 text-left font-semibold text-text" {...omitNode(props)} />
  ),
  td: (props) => <td className="px-3 py-2 align-top text-text" {...omitNode(props)} />,
  del: (props) => <del className="text-text-tertiary" {...omitNode(props)} />,
  input: (props) => <input className="mr-1.5 align-middle accent-main" disabled {...omitNode(props)} />,
};

// GitHub-flavored markdown: tables, task lists, strikethrough, autolinks.
const remarkPlugins = [remarkGfm];

function ChatMarkdown({ content }: { content: string }) {
  return (
    <div className="min-w-0 text-[15px] break-words">
      <Markdown remarkPlugins={remarkPlugins} components={components}>{content}</Markdown>
    </div>
  );
}

export default memo(ChatMarkdown);
