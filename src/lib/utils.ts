// Utility functions go here
// Example: formatting, validation, etc.

export function cn(...classes: (string | undefined | false)[]) {
  return classes.filter(Boolean).join(" ");
}
