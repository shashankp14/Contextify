export const empty = { name: "", email: "", password: "", confirm: "" };
export type Field = keyof typeof empty;
export function validate(data: typeof empty, signup: boolean) {
  const errors: Partial<Record<Field, string>> = {};
  if (signup && !data.name.trim()) errors.name = "Enter your name.";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email.trim()))
    errors.email = "Enter a valid email address.";
  if (data.password.trim().length < 8)
    errors.password = "Use at least 8 characters.";
  if (signup && (!data.confirm || data.password !== data.confirm))
    errors.confirm = "Enter the same password again.";
  return errors;
}
