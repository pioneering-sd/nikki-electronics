"use client";

import { Plus } from "lucide-react";
import { Accordion as AccordionPrimitive } from "radix-ui";
import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/utils";

export const Accordion = AccordionPrimitive.Root;

interface AccordionItemProps extends Omit<ComponentProps<typeof AccordionPrimitive.Item>, "title"> {
  title: ReactNode;
}

export function AccordionItem({ title, children, className, ...props }: AccordionItemProps) {
  return (
    <AccordionPrimitive.Item className={cn("border-b border-line", className)} {...props}>
      <AccordionPrimitive.Header>
        <AccordionPrimitive.Trigger className="heading group flex w-full items-center justify-between gap-6 py-5 text-left text-[1.0625rem]">
          {title}
          <Plus className="size-5 shrink-0 text-soft transition-transform group-data-[state=open]:rotate-45" aria-hidden />
        </AccordionPrimitive.Trigger>
      </AccordionPrimitive.Header>
      <AccordionPrimitive.Content className="overflow-hidden data-[state=open]:animate-fade-in">
        <div className="pb-6">{children}</div>
      </AccordionPrimitive.Content>
    </AccordionPrimitive.Item>
  );
}
