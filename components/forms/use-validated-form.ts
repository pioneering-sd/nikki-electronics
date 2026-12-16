"use client";

import { useState, type FormEvent } from "react";
import type { Validator } from "@/lib/validation";

/** Validates on submit, then live on each field that has already failed. */
export function useValidatedForm<K extends string>(rules: Record<K, Validator>, onValid: (form: HTMLFormElement) => void) {
  const [errors, setErrors] = useState<Partial<Record<K, string | null>>>({});

  const check = (name: K, form: HTMLFormElement) => rules[name](String(new FormData(form).get(name) ?? ""));

  const onSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = event.currentTarget;
    const names = Object.keys(rules) as K[];
    const next = Object.fromEntries(names.map((name) => [name, check(name, form)])) as Record<K, string | null>;
    setErrors(next);
    const firstInvalid = names.find((name) => next[name]);
    if (firstInvalid) {
      (form.elements.namedItem(firstInvalid) as HTMLElement | null)?.focus();
      return;
    }
    onValid(form);
  };

  const onInput = (event: FormEvent<HTMLFormElement>) => {
    const name = (event.target as HTMLInputElement).name as K;
    if (!errors[name]) return;
    const message = check(name, event.currentTarget);
    setErrors((current) => ({ ...current, [name]: message }));
  };

  return { errors, formProps: { onSubmit, onInput, noValidate: true } };
}
