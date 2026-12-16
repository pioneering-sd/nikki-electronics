"use client";

import { useEffect, useSyncExternalStore } from "react";

interface ToastMessage {
  id: number;
  text: string;
}

let current: ToastMessage | null = null;
let counter = 0;
const listeners = new Set<() => void>();

export function toast(text: string) {
  current = { id: ++counter, text };
  listeners.forEach((listener) => listener());
}

function clear(id: number) {
  if (current?.id !== id) return;
  current = null;
  listeners.forEach((listener) => listener());
}

const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
};

export function Toaster() {
  const message = useSyncExternalStore(subscribe, () => current, () => null);

  useEffect(() => {
    if (!message) return;
    const timer = window.setTimeout(() => clear(message.id), 3600);
    return () => window.clearTimeout(timer);
  }, [message]);

  return (
    <div role="status" aria-live="polite" className="pointer-events-none fixed inset-x-4 bottom-24 z-[60] flex justify-center md:bottom-8">
      {message && (
        <p key={message.id} className="on-dark animate-pop-in rounded-md border border-steel border-l-2 border-l-gold bg-graphite px-5 py-3.5 text-[0.9375rem]">
          {message.text}
        </p>
      )}
    </div>
  );
}
