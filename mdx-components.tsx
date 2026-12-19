import type { MDXComponents } from "mdx/types";
import Link from "next/link";
import { AdapterTable, BladeLengths, SocketTable } from "@/components/guides/tables";

/** How Markdown in content/guides looks, and the tables it can use. */
const components: MDXComponents = {
  h2: ({ children }) => <h2 className="heading mt-12 text-2xl md:text-[1.75rem]">{children}</h2>,
  h3: ({ children }) => <h3 className="heading mt-8 text-xl">{children}</h3>,
  p: ({ children }) => <p className="mt-5 max-w-2xl text-[1.0625rem] leading-relaxed">{children}</p>,
  ul: ({ children }) => <ul className="mt-5 max-w-2xl list-disc space-y-2 pl-5 text-[1.0625rem] leading-relaxed marker:text-gold-deep">{children}</ul>,
  ol: ({ children }) => <ol className="mt-5 max-w-2xl list-decimal space-y-3 pl-5 text-[1.0625rem] leading-relaxed marker:font-medium">{children}</ol>,
  a: ({ href = "", children }) => <Link href={href} className="link">{children}</Link>,
  table: ({ children }) => <div className="relative mt-7 overflow-x-auto"><table className="w-full min-w-136 border-t border-line-strong text-left text-[0.9375rem]">{children}</table></div>,
  th: ({ children }) => <th scope="col" className="border-b border-line-strong py-3 pr-5 font-medium">{children}</th>,
  td: ({ children }) => <td className="border-b border-line py-3 pr-5 align-top">{children}</td>,
  AdapterTable, BladeLengths, SocketTable,
};

export function useMDXComponents(): MDXComponents {
  return components;
}
