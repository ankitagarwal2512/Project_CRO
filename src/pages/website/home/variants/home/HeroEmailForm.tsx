import { useState, type FormEvent } from "react";

/* Step 1 of the live site's hero free-trial form (#cvtHeroForm in hrone-new-header-banner.html):
   a work-email bar with the coral CTA inside it, and the legal line underneath.

   Ported for look only. The live form goes on to a second step (name, phone, employee size,
   city) and posts to HubSpot, using a domain blocklist and a cities file served by the
   WordPress site; none of that exists here, so submitting only checks the email's shape.

   Sized down from the live 720px / 74px-tall bar. At 720 the input ran ~480px for an
   address that rarely needs more than ~300, so the bar read as a big empty field rather
   than a CTA. It now sits at 540px: narrower than the 720px proof line above it, so the
   hero tapers headline > proof > action, with the input still wide enough for a long
   address (first.last@company.co.in). Controls are 48px, close to the 52px button this
   replaced, so the hero keeps its old rhythm; the type drops to 16px to match. */
export function HeroEmailForm() {
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");

  function onSubmit(e: FormEvent) {
    e.preventDefault();
    const value = email.trim().toLowerCase();
    if (!/^[^\s@]+@[a-z0-9-]+(\.[a-z0-9-]+)*\.[a-z]{2,}$/.test(value) || value.includes("..")) {
      setError("Please enter a valid work email.");
      return;
    }
    setError("");
  }

  return (
    <form onSubmit={onSubmit} noValidate autoComplete="off" className="relative mt-[30px] w-full max-w-[540px] text-left">
      <div className="flex items-stretch gap-1.5 rounded-[12px] border border-[var(--green-line)] bg-white/[0.72] p-1.5 shadow-[0_14px_36px_-26px_rgba(11,74,46,0.35),inset_0_1px_0_rgba(255,255,255,0.8)]">
        <label htmlFor="hf_email" className="sr-only">
          Work email address
        </label>
        <input
          id="hf_email"
          type="email"
          inputMode="email"
          maxLength={254}
          autoComplete="email"
          placeholder="Work email address"
          aria-invalid={error ? true : undefined}
          aria-describedby="hf_email_error"
          value={email}
          onChange={(e) => {
            setEmail(e.target.value);
            if (error) setError("");
          }}
          className={`h-12 min-w-0 flex-1 rounded-[8px] border bg-white px-3.5 text-[16px] leading-[1.2] text-[var(--ink)] outline-none transition-[border-color,box-shadow] duration-200 placeholder:text-[var(--muted)] focus:border-[var(--green)] focus:shadow-[0_0_0_3px_rgba(14,90,56,0.14)] ${
            error
              ? "border-[#d94141] shadow-[0_0_0_3px_rgba(217,65,65,0.12)] focus:border-[#d94141] focus:shadow-[0_0_0_3px_rgba(217,65,65,0.12)]"
              : "border-transparent"
          }`}
        />
        <button
          type="submit"
          className="group inline-flex min-h-12 flex-none items-center justify-center gap-2 whitespace-nowrap rounded-[9px] bg-[var(--coral)] px-6 text-[16px] font-semibold leading-[1.2] tracking-[-0.01em] text-white shadow-[0_10px_24px_-10px_rgba(233,97,74,0.55)] transition-all duration-200 hover:bg-[var(--coral-hover)] hover:shadow-[0_14px_28px_-10px_rgba(233,97,74,0.6)] active:translate-y-px"
        >
          Get a free trial
          <svg aria-hidden width="16" height="16" viewBox="0 0 16 16" fill="none" className="transition-transform duration-200 group-hover:translate-x-0.5">
            <path d="M3 8h9.5M8.75 4.25 12.5 8l-3.75 3.75" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </button>
      </div>

      <p id="hf_email_error" role="alert" className={`ml-2.5 mt-[5px] text-[12.5px] leading-[1.35] text-[#d94141] ${error ? "block" : "hidden"}`}>
        {error}
      </p>

      <p className="mt-2.5 text-center text-[12px] leading-[1.5] text-[var(--muted)]">
        By submitting this form, you agree to HROne's{" "}
        <a href="https://www.hrone.cloud/privacy-policy/" target="_blank" rel="noopener noreferrer" className="text-[var(--ink)] underline underline-offset-2 hover:text-[var(--green)]">
          Privacy Policy
        </a>{" "}
        and{" "}
        <a href="https://www.hrone.cloud/cookies-policy/" target="_blank" rel="noopener noreferrer" className="text-[var(--ink)] underline underline-offset-2 hover:text-[var(--green)]">
          Cookie Policy
        </a>
        .
      </p>
    </form>
  );
}
