import { useEffect, useRef, useState } from "react";
import logoHr from "@/imports/logohr.png";
import newsIcon from "@/imports/newsicon.svg";
import loginIcon from "@/imports/loginicon.svg";
import { LiveMegaMenus, type MenuKey } from "./NavMenus";

function Caret({ open = false }: { open?: boolean }) {
  return (
    <svg width="10" height="10" viewBox="0 0 10 10" className={`mt-0.5 opacity-60 transition-transform duration-200 ${open ? "rotate-180" : ""}`} aria-hidden>
      <path d="M1 3l4 4 4-4" stroke="currentColor" strokeWidth="1.4" fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function Logo({ className = "" }: { className?: string }) {
  return (
    <div className={`flex items-center ${className}`}>
      <img src={logoHr} alt="HROne" className="h-8 w-auto" />
    </div>
  );
}

export function TopStripe() {
  return (
    <div className="w-full border-b border-[var(--border)] bg-[var(--panel)]/70 backdrop-blur">
      <div className="mx-auto flex max-w-[1200px] items-center justify-between gap-4 px-6 py-2.5 text-[13px]">
        <div className="flex min-w-0 items-center gap-3">
          <span className="flex items-center gap-1.5 font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-[var(--green)]">
            <img src={newsIcon} alt="" aria-hidden className="h-[15px] w-auto" />
            News
          </span>
          <span className="truncate text-[var(--muted)]">
            We&apos;re excited to announce the launch of the new{" "}
            <span className="font-semibold text-[var(--ink)]">HROne Studio</span> [..]
          </span>
        </div>
        <div className="hidden shrink-0 items-center gap-5 md:flex">
          <button className="flex items-center gap-1 text-[var(--ink)] transition-colors hover:text-[var(--green)]">
            Location <Caret />
          </button>
          <button className="flex items-center gap-1.5 text-[var(--ink)] transition-colors hover:text-[var(--green)]">
            <img src={loginIcon} alt="" aria-hidden className="h-4 w-4" />
            Login
          </button>
          <button className="rounded-lg bg-[var(--coral)] px-4 py-1.5 font-semibold text-white shadow-sm transition-colors hover:bg-[var(--coral-hover)]">
            Get a free trial
          </button>
        </div>
      </div>
    </div>
  );
}

/* Top-level items match the live hrone.cloud nav (saved 2026-12-23): "About" had a caret
   here but no menu on the live site, which has "Tools" in that place instead. */
const NAV_ITEMS: { label: string; menu?: MenuKey; href?: string }[] = [
  { label: "HR Software", menu: "software" },
  { label: "Pricing", href: "https://www.hrone.cloud/pricing/" },
  { label: "HR AI Agents", menu: "ai" },
  { label: "HROne Studio", href: "https://hrone.studio/?source=hrone&medium=website" },
  { label: "HR Resources", menu: "resources" },
  { label: "Tools", menu: "tools" },
];

export function NavBar() {
  const [open, setOpen] = useState<MenuKey | null>(null);
  /* the menus (and their images) mount on first intent, as on the live site */
  const [primed, setPrimed] = useState(false);
  const navRef = useRef<HTMLElement>(null);

  /* live behaviour (header-2026.js): click toggles a menu, a click anywhere outside the
     nav closes it; Esc also closes and hands focus back to the item */
  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => {
      if (!navRef.current?.contains(e.target as Node)) setOpen(null);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setOpen(null);
      navRef.current?.querySelector<HTMLButtonElement>(`[data-menu="${open}"]`)?.focus();
    };
    document.addEventListener("pointerdown", onDown);
    window.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onDown);
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <nav
      ref={navRef}
      className="relative w-full border-b border-[var(--border)] bg-[var(--cream)]/80 backdrop-blur"
      onMouseOver={() => setPrimed(true)}
      onFocus={() => setPrimed(true)}
    >
      <div className="mx-auto flex max-w-[1200px] items-center justify-between gap-6 px-6 py-4">
        <Logo />
        <div className="hidden items-center gap-7 text-[15px] font-medium lg:flex">
          {NAV_ITEMS.map((item) =>
            item.menu ? (
              <button
                key={item.label}
                type="button"
                data-menu={item.menu}
                aria-expanded={open === item.menu}
                aria-haspopup="true"
                onClick={() => {
                  setPrimed(true);
                  setOpen(open === item.menu ? null : item.menu!);
                }}
                className={`flex items-center gap-1 transition-colors hover:text-[var(--green)] ${
                  open === item.menu ? "text-[var(--green)]" : "text-[var(--ink)]/85"
                }`}
              >
                {item.label}
                <Caret open={open === item.menu} />
              </button>
            ) : (
              <a key={item.label} href={item.href} className="text-[var(--ink)]/85 transition-colors hover:text-[var(--green)]">
                {item.label}
              </a>
            ),
          )}
          <button
            aria-label="Search"
            className="grid h-9 w-9 place-items-center rounded-lg text-[var(--ink)]/70 transition-colors hover:bg-[var(--green-soft)] hover:text-[var(--green)]"
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
              <circle cx="11" cy="11" r="7" />
              <path d="m21 21-4.3-4.3" />
            </svg>
          </button>
        </div>
        <div className="lg:hidden">
          <button className="rounded-lg bg-[var(--coral)] px-4 py-2 text-sm font-semibold text-white">Free trial</button>
        </div>
      </div>

      {primed && <LiveMegaMenus open={open} />}
    </nav>
  );
}

export { Logo };
