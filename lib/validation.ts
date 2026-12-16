export type Validator = (value: string) => string | null;

export const required = (message: string): Validator => (value) => (value.trim() ? null : message);

export const email: Validator = (value) => {
  if (!value.trim()) return "Enter your email address.";
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value.trim()) ? null : "Enter an email address like name@example.com.";
};

export const phone: Validator = (value) =>
  value.replace(/\D/g, "").length >= 7 ? null : "Enter a phone number with its country code.";

export const minLength = (length: number, message: string): Validator => (value) =>
  value.trim().length >= length ? null : message;
