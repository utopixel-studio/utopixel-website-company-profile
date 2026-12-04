import React from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

interface MarkdownRendererProps {
  content: string;
  className?: string;
}

export function MarkdownRenderer({
  content,
  className = "",
}: MarkdownRendererProps) {
  return (
    <div className={`editorial-prose max-w-none ${className}`}>
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        components={{
          h1: ({ children }) => (
            <h1 className="font-display text-3xl md:text-4xl font-bold tracking-tight text-charcoal-ink mt-10 mb-4 first:mt-0">
              {children}
            </h1>
          ),
          h2: ({ children }) => (
            <h2 className="font-display text-2xl md:text-3xl font-bold tracking-tight text-charcoal-ink mt-10 mb-4 pb-2 border-b border-sandstone-line first:mt-0">
              {children}
            </h2>
          ),
          h3: ({ children }) => (
            <h3 className="font-display text-xl font-semibold tracking-tight text-charcoal-ink mt-8 mb-3">
              {children}
            </h3>
          ),
          p: ({ children }) => (
            <p className="text-[16px] md:text-[17px] leading-[1.75] text-charcoal-ink/90 mb-5">
              {children}
            </p>
          ),
          ul: ({ children }) => (
            <ul className="list-disc pl-6 space-y-2 mb-6 text-[16px] md:text-[17px] leading-[1.7] text-charcoal-ink/90 marker:text-bauhaus-cobalt">
              {children}
            </ul>
          ),
          ol: ({ children }) => (
            <ol className="list-decimal pl-6 space-y-2 mb-6 text-[16px] md:text-[17px] leading-[1.7] text-charcoal-ink/90 marker:font-mono marker:text-bauhaus-cobalt">
              {children}
            </ol>
          ),
          li: ({ children }) => <li className="pl-1">{children}</li>,
          blockquote: ({ children }) => (
            <blockquote className="my-7 border-l-4 border-bauhaus-cobalt bg-pure-white px-6 py-4 text-charcoal-ink italic border-y border-r border-sandstone-line">
              {children}
            </blockquote>
          ),
          a: ({ href, children }) => (
            <a
              href={href}
              target={href?.startsWith("http") ? "_blank" : undefined}
              rel={href?.startsWith("http") ? "noopener noreferrer" : undefined}
              className="text-bauhaus-cobalt underline underline-offset-4 decoration-bauhaus-cobalt/40 hover:decoration-bauhaus-cobalt transition-colors font-medium"
            >
              {children}
            </a>
          ),
          code: ({ className: codeClassName, children }) => {
            const isBlock = Boolean(codeClassName?.includes("language-"));
            if (!isBlock) {
              return (
                <code className="font-mono text-[0.875em] bg-pure-white border border-sandstone-line px-1.5 py-0.5 text-charcoal-ink">
                  {children}
                </code>
              );
            }
            return (
              <code className="font-mono text-sm leading-relaxed text-paper-sand">
                {children}
              </code>
            );
          },
          pre: ({ children }) => (
            <pre className="my-6 overflow-x-auto bg-charcoal-ink text-paper-sand p-5 border border-charcoal-ink font-mono text-sm leading-relaxed">
              {children}
            </pre>
          ),
          table: ({ children }) => (
            <div className="my-7 overflow-x-auto border border-sandstone-line bg-pure-white">
              <table className="w-full border-collapse text-left text-sm">
                {children}
              </table>
            </div>
          ),
          thead: ({ children }) => (
            <thead className="bg-paper-sand border-b border-sandstone-line font-mono text-xs uppercase tracking-wider text-charcoal-ink">
              {children}
            </thead>
          ),
          th: ({ children }) => (
            <th className="px-4 py-3 font-semibold">{children}</th>
          ),
          td: ({ children }) => (
            <td className="px-4 py-3 border-t border-sandstone-line text-charcoal-ink/90">
              {children}
            </td>
          ),
          hr: () => <hr className="my-8 border-sandstone-line" />,
          img: ({ src, alt }) => (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={typeof src === "string" ? src : ""}
              alt={alt || ""}
              className="my-7 w-full border border-sandstone-line bg-pure-white"
            />
          ),
        }}
      >
        {content}
      </ReactMarkdown>
    </div>
  );
}
