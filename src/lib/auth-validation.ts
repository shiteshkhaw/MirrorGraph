import { z } from "zod";

export const LoginEmailSchema = z
  .string()
  .trim()
  .min(1, "Enter your email address.")
  .pipe(z.email("Enter a valid email address."));

export type EmailValidationResult =
  | { success: true; email: string }
  | { success: false; error: string };

export function validateLoginEmail(input: string): EmailValidationResult {
  const result = LoginEmailSchema.safeParse(input);
  if (result.success) {
    return { success: true, email: result.data.toLowerCase() };
  }
  return {
    success: false,
    error: result.error.issues[0]?.message ?? "Enter a valid email address.",
  };
}
