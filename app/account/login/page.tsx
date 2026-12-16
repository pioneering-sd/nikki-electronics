import { LoginForm } from "@/components/forms/account-form";
import { pageMetadata } from "@/lib/seo/metadata";

export const metadata = pageMetadata({ title: "Log In", description: "Log in to your Diode account to follow orders and reorder parts.", path: "/account/login" });

export default function LoginPage() {
  return (
    <>
      <h1 className="display text-[2.25rem] md:text-5xl">Log in</h1>
      <p className="mb-8 mt-3 text-soft">See past orders and reorder by SKU.</p>
      <LoginForm />
    </>
  );
}
