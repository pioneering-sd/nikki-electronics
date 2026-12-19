"use client";

import { useState, type ReactNode } from "react";
import { Accordion, AccordionItem } from "@/components/ui/accordion";
import { Input } from "@/components/ui/field";

interface FaqListProps {
  groups: { name: string; items: { question: string; text: string; answer: ReactNode }[] }[];
}

const anchor = (name: string) => name.toLowerCase().replace(/[^a-z0-9]+/g, "-");

export function FaqList({ groups }: FaqListProps) {
  const [text, setText] = useState("");
  const words = text.toLowerCase().split(/\s+/).filter(Boolean);
  const shown = groups
    .map((group) => ({ ...group, items: group.items.filter((item) => words.every((word) => item.text.includes(word))) }))
    .filter(({ items }) => items.length > 0);
  const count = shown.reduce((sum, { items }) => sum + items.length, 0);

  return (
    <div className="mt-9 grid gap-x-14 gap-y-10 lg:grid-cols-12">
      <div className="lg:col-span-4">
        <div className="lg:sticky lg:top-40">
          <label htmlFor="faq-search" className="mb-1.5 block text-sm text-soft">Search the answers</label>
          <Input id="faq-search" type="search" value={text} onChange={(event) => setText(event.target.value)} className="bg-white" />
          <p role="status" className="mt-2.5 min-h-6 text-sm text-soft">{words.length > 0 && (count === 0 ? "No answer matches." : `${count} ${count === 1 ? "answer" : "answers"}`)}</p>
          <nav aria-label="Topics" className="mt-3 hidden lg:block">
            <ul>{shown.map(({ name }) => <li key={name}><a href={`#${anchor(name)}`} className="inline-flex min-h-9 items-center text-soft transition-colors hover:text-fg">{name}</a></li>)}</ul>
          </nav>
        </div>
      </div>
      <div className="space-y-12 lg:col-span-8">
        {shown.map(({ name, items }) => (
          <section key={name} id={anchor(name)} aria-label={name}>
            <h2 className="heading mb-3 text-2xl">{name}</h2>
            <Accordion type="multiple" className="border-t border-line-strong">
              {items.map(({ question, answer }) => <AccordionItem key={question} value={question} title={question}>{answer}</AccordionItem>)}
            </Accordion>
          </section>
        ))}
      </div>
    </div>
  );
}
