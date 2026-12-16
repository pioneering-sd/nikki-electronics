"use client";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/field";
import { toast } from "@/components/ui/toast";
import { email } from "@/lib/validation";
import { useValidatedForm } from "./use-validated-form";

export function NewsletterForm() {
  const { errors, formProps } = useValidatedForm({ email }, () => toast("Newsletter signup: available soon"));
  return (
    <form {...formProps}>
      <div className="flex flex-col gap-3 sm:flex-row">
        <Input name="email" type="email" autoComplete="email" placeholder="name@example.com" aria-label="Email address" aria-invalid={Boolean(errors.email)} aria-describedby={errors.email ? "newsletter-error" : undefined} className="bg-white" />
        <Button type="submit" variant="ink" className="h-12 px-7">Sign up</Button>
      </div>
      {errors.email && <p id="newsletter-error" className="mt-2 text-sm text-danger">{errors.email}</p>}
    </form>
  );
}
