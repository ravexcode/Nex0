import Markdown from "react-markdown"

interface Props {
  content: string;
}

export default function ReactMarkdown(props: Props){
  return (
    <Markdown
    components={{
      hr: (props) => (
        <hr
          className="my-6 border-0 min-h-px bg-surface-active w-full"
          {...props}
        />
      ),

      h1: (props) => (
        <h1
          className="text-2xl font-bold text-white"
          {...props}
        />
      ),

      h2: (props) => (
        <h2
          className="text-xl font-semibold text-white mt-6"
          {...props}
        />
      ),

      h3: (props) => (
        <h3
          className="text-lg font-medium text-white mt-5"
          {...props}
        />
      ),

      p: (props) => (
        <p
          className="text-text-secondary leading-relaxed"
          {...props}
        />
      ),

      ul: (props) => (
        <ul
          className="list-disc pl-6 space-y-1 text-text-secondary"
          {...props}
        />
      ),

      ol: (props) => (
        <ol
          className="list-decimal pl-6 space-y-1 text-text-secondary"
          {...props}
        />
      ),

      li: (props) => (
        <li
          className="marker:text-text-tertiary"
          {...props}
        />
      ),

      strong: (props) => (
        <strong
          className="font-semibold text-white"
          {...props}
        />
      ),

      code: (props) => (
        <code
          className="bg-surface-hover text-blue-400 px-1.5 py-0.5 rounded text-sm"
          {...props}
        />
      ),

      pre: (props) => (
        <pre
          className="bg-surface border border-border rounded-lg p-4 overflow-x-auto"
          {...props}
        />
      ),

      blockquote: (props) => (
        <blockquote
          className="my-4 border-l border-border pl-4 italic text-text-secondary"
          {...props}
        />
      ),
    }}>
      { props.content }
    </Markdown>
  )
}