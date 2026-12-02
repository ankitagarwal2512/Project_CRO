/* shadcn's class-name helper, without its clsx / tailwind-merge dependencies: joins the truthy
   class names. Swap in the full version (pnpm add clsx tailwind-merge) if a component needs
   conflicting Tailwind classes resolved. */
export function cn(...classes: Array<string | false | null | undefined>) {
  return classes.filter(Boolean).join(" ");
}
