import { RegisterForm } from "@/components/forms/account-form";
import { pageMetadata } from "@/lib/seo/metadata";

export const metadata = pageMetadata({ title: "Create an Account", description: "Create a Diode account to save your details and keep a record of the parts that fit your car.", path: "/account/register" });

export default function RegisterPage() {
  return (
    <>
      <h1 className="display text-[2.25rem] md:text-5xl">Create an account</h1>
      <p className="mb-8 mt-3 text-soft">Keep a record of the parts that fit your car.</p>
      <RegisterForm />
    </>
  );
}
