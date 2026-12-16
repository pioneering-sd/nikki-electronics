"use client";

import { Button, ButtonLink } from "@/components/ui/button";

export default function ErrorPage({ reset }: { error: Error; reset: () => void }) {
  return (
    <section className="container-site py-24 md:py-36">
      <h1 className="display max-w-2xl text-[2.25rem] md:text-5xl">This page failed to load.</h1>
      <p className="mt-4 text-lg text-soft">Your cart is safe. Try again, or go back to the start.</p>
      <div className="mt-7 flex gap-3">
        <Button onClick={reset}>Try again</Button>
        <ButtonLink href="/" variant="outline">Home</ButtonLink>
      </div>
    </section>
  );
}
