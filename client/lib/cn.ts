/**
 * Tiny className combiner — joins truthy class strings.
 * (Avoids an extra dependency; swap for `clsx` + `tailwind-merge` later if needed.)
 */
export function cn(...classes: Array<string | false | null | undefined>): string {
  return classes.filter(Boolean).join(' ');
}
