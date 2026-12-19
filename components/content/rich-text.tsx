import Link from "next/link";
import type { ReactNode } from "react";
import { ClientNote } from "@/components/ui/client-note";

const pattern = /\[CLIENT TO CONFIRM(?:: ([^\]]+))?\]|\[([^\]]+)\]\(((?:\/|https:\/\/)[^)\s]*)\)/g;

/** Plain text with two extras: `[label](/link)` and `[CLIENT TO CONFIRM: what]`. Blank lines start a paragraph. */
export function RichText({ text, className }: { text: string; className?: string }) {
  return text.split(/\n{2,}/).map((paragraph) => {
    const parts: ReactNode[] = [];
    let end = 0;
    for (const match of paragraph.matchAll(pattern)) {
      parts.push(paragraph.slice(end, match.index));
      parts.push(match[3]
        ? <Link key={match.index} href={match[3]} className="link text-fg">{match[2]}</Link>
        : <ClientNote key={match.index}>{match[1] ?? "this answer"}</ClientNote>);
      end = match.index + match[0].length;
    }
    return <p key={paragraph} className={className}>{parts}{paragraph.slice(end)}</p>;
  });
}

/** For search engines: links become their label. Null while a fact is still missing. */
export const plainAnswer = (text: string) =>
  text.includes("[CLIENT TO CONFIRM") ? null : text.replace(pattern, (_whole, _note, label: string) => label);
