"use client";

import { useSyncExternalStore } from "react";
import { readCookie, writeCookie } from "@/lib/cookies";

export interface Consent {
  analytics: boolean;
  marketing: boolean;
}

const COOKIE = "diode-consent";
const DAYS = 180;

/** undefined: not read yet. null: no choice made. */
let consent: Consent | null | undefined;
let panelOpen = false;
const listeners = new Set<() => void>();
const emit = () => listeners.forEach((listener) => listener());
const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
};

function read(): Consent | null {
  if (consent === undefined) {
    const match = /^a([01])m([01])$/.exec(readCookie(COOKIE) ?? "");
    consent = match ? { analytics: match[1] === "1", marketing: match[2] === "1" } : null;
  }
  return consent;
}

export function saveConsent(next: Consent) {
  const before = read();
  writeCookie(COOKIE, `a${Number(next.analytics)}m${Number(next.marketing)}`, DAYS);
  consent = next;
  panelOpen = false;
  // A script that has already run cannot be taken back, so start the page again without it.
  if ((before?.analytics && !next.analytics) || (before?.marketing && !next.marketing)) window.location.reload();
  else emit();
}

export function openConsentPanel() {
  panelOpen = true;
  emit();
}

/** `undefined` on the server and while hydrating. */
export const useConsent = () => useSyncExternalStore(subscribe, read, () => undefined);
export const useConsentPanelOpen = () => useSyncExternalStore(subscribe, () => panelOpen, () => false);
