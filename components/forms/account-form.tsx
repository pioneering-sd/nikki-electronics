"use client";

import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/field";
import { SoonButton } from "@/components/ui/soon-button";
import { toast } from "@/components/ui/toast";
import { email, minLength, required } from "@/lib/validation";
import { FormField } from "./form-field";
import { useValidatedForm } from "./use-validated-form";

export function LoginForm() {
  const { errors, formProps } = useValidatedForm(
    { email, password: required("Enter your password.") },
    () => toast("Customer accounts: available soon"),
  );
  return (
    <form {...formProps} className="space-y-5">
      <FormField label="Email" error={errors.email}>{(field) => <Input {...field} name="email" type="email" autoComplete="email" />}</FormField>
      <FormField label="Password" error={errors.password}>{(field) => <Input {...field} name="password" type="password" autoComplete="current-password" />}</FormField>
      <SoonButton feature="Password reset" className="link min-h-6 text-[0.9375rem]">Forgot your password?</SoonButton>
      <Button type="submit" size="lg" className="w-full">Log in</Button>
      <p className="text-soft">New here? <Link href="/account/register" className="link text-fg">Create an account</Link></p>
    </form>
  );
}

export function RegisterForm() {
  const { errors, formProps } = useValidatedForm(
    { name: required("Enter your name."), email, password: minLength(8, "Use at least 8 characters.") },
    () => toast("Customer accounts: available soon"),
  );
  return (
    <form {...formProps} className="space-y-5">
      <FormField label="Full name" error={errors.name}>{(field) => <Input {...field} name="name" autoComplete="name" />}</FormField>
      <FormField label="Email" error={errors.email}>{(field) => <Input {...field} name="email" type="email" autoComplete="email" />}</FormField>
      <FormField label="Password" hint="At least 8 characters." error={errors.password}>{(field) => <Input {...field} name="password" type="password" autoComplete="new-password" />}</FormField>
      <Button type="submit" size="lg" className="w-full">Create account</Button>
      <p className="text-soft">Already registered? <Link href="/account/login" className="link text-fg">Log in</Link></p>
    </form>
  );
}
