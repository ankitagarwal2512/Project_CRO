import { useEffect, useRef, useState } from "react";
import logoHr from "@/imports/logohr.png";

/* hrone.cloud "Try HROne For Free!" demo request, in five options for review. Three are
   the popup over the live homepage (public/website/legacy/hrone-home, in a frame, so each
   is judged in context); two are standalone demo pages with no site nav.
   Ratings use the final figures (memory: final-proof-stats), not the live popup's older
   4.7/716 and 4.8/2131. A valid submit goes to the live thank-you page; the form data is
   not sent anywhere yet. */

const A = "/website/popup/";
const HOME = "/website/legacy/hrone-home/index.html";

/* the ratings & brands option's wall of customers: eight of the live homepage's colour logos, set in grey.
   Heights are optical, not equal: each is sized so the eight read at one weight (a
   wordmark like Burberry needs less height than a stacked mark like Muthoot). The
   tiny, two-line and very light marks are left out, so the wall reads as one row of equals. */
const LOGO_WALL = [
  { src: "Burberry.png", h: 13, alt: "Burberry" },
  { src: "haier.png", h: 18, alt: "Haier" },
  { src: "canon-b.png", h: 15, alt: "Canon" },
  { src: "Clarks.png", h: 19, alt: "Clarks" },
  { src: "demo-timex.png", h: 14, alt: "Timex" },
  { src: "muthoot-fincorp.png", h: 27, alt: "Muthoot Fincorp" },
  { src: "magicpin.png", h: 18, alt: "magicpin" },
  /* DLF Brands in place of Flipkart Reset: Reset's fine outline and small "Flipkart" turned
     into a blob in the single-colour logo treatment */
  { src: "dlf-brands.png", h: 18, alt: "DLF Brands" },
];
/* Brand logos come in their own colours and greys (Burberry near-black, Canon and Timex
   pale), so greyscale + opacity left them uneven. These filters recolour every logo to one
   solid tone — ink on light backgrounds, white on the green panel — and lift faint alpha just
   enough that light files match, without hardening edges. Rendered once at the root. */
function LogoFilters() {
  return (
    <svg width="0" height="0" className="absolute" aria-hidden>
      <filter id="logo-solid-ink" colorInterpolationFilters="sRGB">
        <feColorMatrix type="matrix" values="0 0 0 0 .086  0 0 0 0 .125  0 0 0 0 .102  0 0 0 1.6 0" />
      </filter>
      <filter id="logo-solid-white" colorInterpolationFilters="sRGB">
        <feColorMatrix type="matrix" values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 1.6 0" />
      </filter>
    </svg>
  );
}
const INK_LOGO = { filter: "url(#logo-solid-ink)" };

/* the green split page has room for a longer row; these four hold up in white too
   (Bikanervala and Republic sit on solid plates and turn into white blocks) */
const LOGO_WALL_XL = [
  ...LOGO_WALL,
  { src: "career-launcher.png", h: 22, alt: "Career Launcher" },
  { src: "abp-news-b.png", h: 18, alt: "ABP News" },
  { src: "amarujala.png", h: 17, alt: "Amar Ujala" },
  { src: "droom-2.png", h: 17, alt: "Droom" },
];

/* The options under review, in the order they are shown and lettered. `key` is the
   letter in the link (?v=a); `id` says what the option is, and is what the code checks,
   so the letters can be reordered without touching the layouts. */
type Variant = "product-dark" | "stories" | "demo-page" | "split-page" | "booking";
/* in recommended order: the two top picks first (the customer-stories popup for the
   homepage, the demo page with slot booking), then the plain demo page as booking's
   fallback, then the rest by CRO score (green split 39/60, product showcase 38). The
   ratings & logos popup (37/60) was dropped. `kind` is shown as a small tag so popups and pages read apart at a glance. */
const VARIANTS: { id: Variant; key: string; label: string; kind: "Popup" | "Page" }[] = [
  { id: "stories", key: "a", label: "A · Customer stories", kind: "Popup" },
  { id: "booking", key: "b", label: "B · Demo + slot booking", kind: "Page" },
  { id: "demo-page", key: "c", label: "C · Demo form", kind: "Page" },
  { id: "split-page", key: "d", label: "D · Green split", kind: "Page" },
  { id: "product-dark", key: "e", label: "E · Product showcase", kind: "Popup" },
];

/* a completed form goes to the live site's thank-you page, as the live popup does */
const THANK_YOU = "https://hrone.cloud/thankyou/";

/* on the deployed site, /popup shows only option A with no option switcher;
   /popup-options shows every option with the switcher, for review */
const LIVE_ONLY_A =
  import.meta.env.PROD && !window.location.pathname.replace(/\/$/, "").endsWith("/popup-options");

const SIZES = ["1-50", "51-100", "101-200", "201-500", "501-1000", "1000+"];

const CITIES = [
  "Ahmedabad", "Bengaluru", "Bhopal", "Bhubaneswar", "Chandigarh", "Chennai", "Coimbatore",
  "Dehradun", "Delhi", "Faridabad", "Ghaziabad", "Goa", "Gurugram", "Guwahati", "Hyderabad",
  "Indore", "Jaipur", "Kanpur", "Kochi", "Kolkata", "Lucknow", "Ludhiana", "Madurai",
  "Mangaluru", "Mumbai", "Mysuru", "Nagpur", "Nashik", "Navi Mumbai", "Noida", "Patna",
  "Pune", "Raipur", "Rajkot", "Ranchi", "Surat", "Thane", "Thiruvananthapuram", "Vadodara",
  "Varanasi", "Visakhapatnam",
];

type Errors = Partial<Record<"email" | "phone" | "size" | "name" | "city", string>>;

const Star = () => (
  <svg viewBox="0 0 12 12" className="h-[11px] w-[11px] shrink-0 fill-[#f5b301]" aria-hidden>
    <path d="M6 .6l1.62 3.4 3.73.47-2.74 2.58.7 3.69L6 8.93 2.69 10.74l.7-3.69L.65 4.47l3.73-.47z" />
  </svg>
);

function Field({
  id,
  label,
  error,
  children,
  prefix,
  filled,
}: {
  filled?: boolean;
  id: string;
  label: string;
  error?: string;
  children: React.ReactNode;
  prefix?: React.ReactNode;
}) {
  return (
    <div>
      <div
        className={`group relative flex h-[52px] rounded-[10px] border bg-white transition-[border-color,box-shadow] focus-within:border-[#02563d] focus-within:shadow-[0_0_0_3px_rgba(2,86,61,.12)] ${
          error ? "border-[#d93c25]" : "border-[#d6ddd8] hover:border-[#a9b8ae]"
        }`}
      >
        {prefix}
        <div className="relative flex-1">
          {children}
          <label
            htmlFor={id}
            className={`pointer-events-none absolute left-3.5 -translate-y-1/2 transition-all duration-150 peer-focus:top-[11px] peer-focus:text-[11.5px] peer-focus:font-medium peer-focus:text-[#02563d] ${
              filled === undefined
                ? "top-1/2 text-[15px] text-[#6b7570] peer-[:not(:placeholder-shown)]:top-[11px] peer-[:not(:placeholder-shown)]:text-[11.5px] peer-[:not(:placeholder-shown)]:font-medium"
                : filled
                  ? "top-[11px] text-[11.5px] font-medium text-[#6b7570]"
                  : "top-1/2 text-[15px] text-[#6b7570]"
            }`}
          >
            {label}
            <span className="text-[#e9614a]">*</span>
          </label>
        </div>
      </div>
      {error && <p className="mt-1 text-[12px] leading-tight text-[#d93c25]">{error}</p>}
    </div>
  );
}

const INPUT =
  "peer h-full w-full rounded-[10px] bg-transparent px-3.5 pb-1.5 pt-[19px] text-[15px] text-[#16201a] outline-none placeholder:text-transparent";

function Consent() {
  return (
    <p className="text-[11.5px] leading-[1.45] text-[#6b7570]">
      By providing your information, you hereby consent to the HROne{" "}
      <a href="https://hrone.cloud/cookies-policy/" target="_blank" rel="noopener" className="text-[#02563d] underline decoration-[#02563d]/30 underline-offset-2 hover:decoration-[#02563d]">
        Cookie Policy
      </a>{" "}
      and{" "}
      <a href="https://hrone.cloud/privacy-policy/" target="_blank" rel="noopener" className="text-[#02563d] underline decoration-[#02563d]/30 underline-offset-2 hover:decoration-[#02563d]">
        Privacy Policy
      </a>
      .
    </p>
  );
}

function Award({ img, alt, score, source, count }: { img: string; alt: string; score: string; source: string; count: string }) {
  return (
    <div className="flex min-w-0 items-center gap-2.5">
      <img src={A + img} alt={alt} className="h-[34px] w-[38px] shrink-0 object-contain" />
      <div className="min-w-0">
        <p className="flex items-center gap-1 text-[13.5px] font-bold leading-none tabular-nums text-[#16201a]">
          <Star />
          {score}
          <span className="text-[11px] font-medium text-[#8a948f]">/5</span>
        </p>
        <p className="mt-1 truncate text-[11.5px] leading-none text-[#6b7570]">
          {source} · {count} reviews
        </p>
      </div>
    </div>
  );
}

function Awards() {
  return (
    <div className="flex items-center justify-between gap-4">
      <Award img="Gartner-Badges-2.png" alt="Gartner Voice of Customer Winner" score="4.8" source="Gartner" count="698+" />
      <span className="h-8 w-px shrink-0 bg-[#e6ebe7]" />
      <Award img="g2-new-logo.svg" alt="HROne secures top spot in G2 Best Software Awards 2026" score="4.9" source="G2" count="2,000+" />
    </div>
  );
}

function DemoForm() {
  const [step, setStep] = useState<1 | 2>(1);
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [size, setSize] = useState("");
  const [name, setName] = useState("");
  const [city, setCity] = useState("");
  const [cityOpen, setCityOpen] = useState(false);
  const [errors, setErrors] = useState<Errors>({});
  const nameRef = useRef<HTMLInputElement>(null);

  const matches = city.trim()
    ? CITIES.filter((c) => c.toLowerCase().startsWith(city.trim().toLowerCase())).slice(0, 6)
    : [];

  const next = (e: React.FormEvent) => {
    e.preventDefault();
    const err: Errors = {};
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) err.email = "Enter a valid work email";
    if (!/^[6-9]\d{9}$/.test(phone)) err.phone = "Insert valid number start from 6/7/8/9";
    if (!size) err.size = "Select your employee size";
    setErrors(err);
    if (Object.keys(err).length === 0) {
      setStep(2);
      requestAnimationFrame(() => nameRef.current?.focus());
    }
  };

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const err: Errors = {};
    if (!name.trim()) err.name = "Enter your name";
    if (!city.trim()) err.city = "Select your city";
    setErrors(err);
    if (Object.keys(err).length === 0) window.location.assign(THANK_YOU);
  };


  return (
    <form onSubmit={step === 1 ? next : submit} noValidate>
      {/* no step bar: step 1 reads as three quick fields, and step 2 says it is the last */}
      {step === 2 && (
          <p className="mb-3 flex items-center gap-1.5 text-[13px] font-medium text-[#02563d]">
            <svg viewBox="0 0 16 16" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
              <path d="M3.5 8.5l3 3 6-7" />
            </svg>
            Almost done, last step
          </p>
      )}

      {step === 1 ? (
        <div key="s1" className="flex flex-col gap-3 [animation:pp-in_.3s_ease-out]">
          <Field id="pp-email" label="Work Email" error={errors.email}>
            <input id="pp-email" type="email" autoComplete="email" placeholder=" " className={INPUT} value={email} onChange={(e) => setEmail(e.target.value)} />
          </Field>
          <Field
            id="pp-phone"
            label="Phone No"
            error={errors.phone}
            prefix={
              <span className="flex shrink-0 items-center gap-1.5 border-r border-[#e3e9e5] pl-3.5 pr-3 text-[15px] text-[#16201a]">
                <img src={A + "indian-flag.svg"} alt="" className="h-[12px] w-auto" /> +91
              </span>
            }
          >
            <input
              id="pp-phone"
              type="tel"
              inputMode="numeric"
              autoComplete="tel-national"
              maxLength={10}
              placeholder=" "
              className={INPUT}
              value={phone}
              onChange={(e) => setPhone(e.target.value.replace(/\D/g, "").slice(0, 10))}
            />
          </Field>
          <Field id="pp-size" label="Employee Size" error={errors.size} filled={size !== ""}>
            <select
              id="pp-size"
              className={`${INPUT} cursor-pointer appearance-none pr-10`}
              value={size}
              onChange={(e) => setSize(e.target.value)}
            >
              <option value="" hidden />
              {SIZES.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
            <svg viewBox="0 0 16 16" className="pointer-events-none absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6b7570]" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden>
              <path d="M4 6l4 4 4-4" />
            </svg>
          </Field>
          <Consent />
          <button type="submit" className="group mt-1 inline-flex h-[50px] w-full items-center justify-center gap-2 rounded-[10px] bg-[#e9614a] text-[16px] font-semibold text-white shadow-[0_10px_24px_-12px_rgba(233,97,74,.7)] transition-[background,transform] hover:bg-[#d9553e] active:scale-[.99]">
            Get Started
            <svg viewBox="0 0 16 16" className="h-4 w-4 transition-transform group-hover:translate-x-0.5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
              <path d="M3 8h10M9 4l4 4-4 4" />
            </svg>
          </button>
        </div>
      ) : (
        <div key="s2" className="flex flex-col gap-3 [animation:pp-in_.3s_ease-out]">
          <Field id="pp-name" label="Name" error={errors.name}>
            <input id="pp-name" ref={nameRef} type="text" autoComplete="name" placeholder=" " className={INPUT} value={name} onChange={(e) => setName(e.target.value)} />
          </Field>
          <div className="relative">
            <Field id="pp-city" label="Search City" error={errors.city}>
              <input
                id="pp-city"
                type="text"
                autoComplete="off"
                placeholder=" "
                className={INPUT}
                value={city}
                onChange={(e) => {
                  setCity(e.target.value);
                  setCityOpen(true);
                }}
                onFocus={() => setCityOpen(true)}
                onBlur={() => setTimeout(() => setCityOpen(false), 120)}
                role="combobox"
                aria-expanded={cityOpen && matches.length > 0}
                aria-controls="pp-city-list"
              />
            </Field>
            {cityOpen && matches.length > 0 && !(matches.length === 1 && matches[0] === city) && (
              <ul id="pp-city-list" role="listbox" className="absolute inset-x-0 top-[56px] z-10 overflow-hidden rounded-[10px] border border-[#d6ddd8] bg-white py-1 shadow-[0_14px_30px_-14px_rgba(1,36,26,.35)]">
                {matches.map((c) => (
                  <li key={c} role="option" aria-selected={false}>
                    <button type="button" onMouseDown={(e) => e.preventDefault()} onClick={() => { setCity(c); setCityOpen(false); }} className="w-full px-3.5 py-2 text-left text-[14px] text-[#16201a] hover:bg-[#f0f5f2]">
                      {c}
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
          <Consent />
          <div className="mt-1 grid grid-cols-[auto_1fr] gap-2.5">
            <button type="button" onClick={() => { setErrors({}); setStep(1); }} className="inline-flex h-[50px] items-center gap-1.5 rounded-[10px] border border-[#d6ddd8] bg-white px-4 text-[15px] font-semibold text-[#16201a] transition-colors hover:border-[#02563d] hover:text-[#02563d]">
              <svg viewBox="0 0 16 16" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                <path d="M13 8H3M7 4L3 8l4 4" />
              </svg>
              Previous
            </button>
            <button type="submit" className="inline-flex h-[50px] items-center justify-center rounded-[10px] bg-[#02563d] text-[16px] font-semibold text-white shadow-[0_10px_24px_-12px_rgba(2,86,61,.7)] transition-[background,transform] hover:bg-[#01412e] active:scale-[.99]">
              Submit
            </button>
          </div>
        </div>
      )}
    </form>
  );
}

/* The dark product option's form. The two panels used to share one headline, so
   whichever side lacked it read as headless. This option splits the jobs: the left panel sells (an outcome headline over the
   product shot), and this column acts, with a task title that also labels the dialog.
   One step only: full name, work email, phone and employee size, then straight to the
   thank-you page. City is not asked for; the button says what you get. */
function RefinedForm() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [size, setSize] = useState("");
  const [errors, setErrors] = useState<Errors>({});

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const err: Errors = {};
    if (!name.trim()) err.name = "Enter your full name";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) err.email = "Enter a valid work email";
    if (!/^[6-9]\d{9}$/.test(phone)) err.phone = "Enter a valid 10-digit mobile number";
    if (!size) err.size = "Select your employee size";
    setErrors(err);
    if (Object.keys(err).length === 0) window.location.assign(THANK_YOU);
  };

  return (
    <form onSubmit={submit} noValidate>
      <h2 id="pp-title" className="pr-10 text-[26px] font-bold leading-[1.15] tracking-[-0.02em] text-[#0e1a14]">
        Try HROne for <span className="text-[#e9614a]">free</span>
      </h2>
      <p className="mt-1.5 text-[14.5px] leading-[1.45] text-[#5f6b65]">Get a personalised demo for your team. Takes 30 seconds.</p>

      <div className="mt-6 flex flex-col gap-2.5">
        <Field id="pp-name" label="Full name" error={errors.name}>
          <input id="pp-name" type="text" autoComplete="name" placeholder=" " className={INPUT} value={name} onChange={(e) => setName(e.target.value)} />
        </Field>
        <Field id="pp-email" label="Work email" error={errors.email}>
          <input id="pp-email" type="email" autoComplete="email" placeholder=" " className={INPUT} value={email} onChange={(e) => setEmail(e.target.value)} />
        </Field>
        <Field
          id="pp-phone"
          label="Phone number"
          error={errors.phone}
          prefix={
            <span className="flex shrink-0 items-center gap-1.5 border-r border-[#e3e9e5] pl-3.5 pr-3 text-[15px] text-[#16201a]">
              <img src={A + "indian-flag.svg"} alt="" className="h-[12px] w-auto" /> +91
            </span>
          }
        >
          <input
            id="pp-phone"
            type="tel"
            inputMode="numeric"
            autoComplete="tel-national"
            maxLength={10}
            placeholder=" "
            className={INPUT}
            value={phone}
            onChange={(e) => setPhone(e.target.value.replace(/\D/g, "").slice(0, 10))}
          />
        </Field>
        <Field id="pp-size" label="Employee size" error={errors.size} filled={size !== ""}>
          <select id="pp-size" className={`${INPUT} cursor-pointer appearance-none pr-10`} value={size} onChange={(e) => setSize(e.target.value)}>
            <option value="" hidden />
            {SIZES.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
          <svg viewBox="0 0 16 16" className="pointer-events-none absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6b7570]" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden>
            <path d="M4 6l4 4 4-4" />
          </svg>
        </Field>
      </div>

      <button
        type="submit"
        className="group mt-5 inline-flex h-[50px] w-full items-center justify-center gap-2 rounded-[10px] bg-[#e9614a] text-[16px] font-semibold text-white shadow-[0_10px_24px_-12px_rgba(233,97,74,.7)] transition-[background,transform] hover:bg-[#d9553e] active:scale-[.99]"
      >
        Book my free demo
        <svg viewBox="0 0 16 16" className="h-4 w-4 transition-transform group-hover:translate-x-0.5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
          <path d="M3 8h10M9 4l4 4-4 4" />
        </svg>
      </button>
      <div className="mt-3">
        <Consent />
      </div>
    </form>
  );
}

/* Customer stories — the testimonial idea from the CRO recommendation (Thunderclap, "3. Testimonials"):
   customer proof at the point of decision, beside the original form, fields unchanged.
   The four quotes, names, photos and logos are the live homepage's own "Customer
   Happiness Guaranteed" slider (public/website/legacy/hrone-home), quoted as written
   bar spacing. Matching a quote to the prospect's size or industry needs customer data
   these four don't come with, so for now the panel rotates. */
const HA = "/website/legacy/hrone-home/assets/";
const STORIES = [
  {
    quote: "HROne makes payroll error-free and timely. We now take less than 2 days to process payroll and a single click to generate payslips.",
    stat: "less than 2 days",
    name: "Smriti Khanna",
    role: "VP HR",
    company: "Wow Skin Science",
    photo: "Smriti-Khanna-1.png",
    logo: "image-216.png",
    logoH: 30,
  },
  {
    quote: "HROne is highly adaptable, incredibly fast! We can fetch 100+ reports in a click to make informed decisions.",
    stat: "100+ reports in a click",
    name: "Rupali C. Rane",
    role: "Head HR",
    company: "AHH",
    photo: "Group-40070.png",
    logo: "AHH.png",
    logoH: 30,
  },
  {
    quote: "HROne helps build amazing workplaces. It has helped us pivot from seed startup to enterprise and increased sales efficiency from 12% to 24%.",
    stat: "from 12% to 24%",
    name: "Abhishek Popli",
    role: "Co-Founder",
    company: "Hirect",
    photo: "Abhishek-Popli-1.png",
    logo: "Hirect-1.png",
    logoH: 28,
  },
  {
    quote: "HROne is made for every workforce type. On field employees can mark attendance and log expense on the go now!",
    stat: "on the go",
    name: "Tushita Verma",
    role: "HR Manager",
    company: "BookMyForex",
    photo: "Tushita-Verma.png",
    logo: "bookmyforex-1.png",
    logoH: 28,
  },
];
const STORY_MS = 6500;

function Quote({ text, stat }: { text: string; stat: string }) {
  const [a, b] = text.split(stat);
  return b === undefined ? (
    <>{text}</>
  ) : (
    <>
      {a}
      <b className="font-semibold text-[#0e5a38] [background:linear-gradient(transparent_58%,rgba(14,90,56,.12)_58%)] [box-decoration-break:clone]">{stat}</b>
      {b}
    </>
  );
}

/* The quote-led panel, with the hierarchy fixed: the quote and the person who said it
   form one block, centred in the panel rather than split by a gap; the result in the
   quote is marked like a highlighter, so it is the first thing read; the logo sits
   quietly above as context, and the progress bars close the panel. */
function Testimonials() {
  const [i, setI] = useState(0);
  const [paused, setPaused] = useState(false);
  const reduce = typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  useEffect(() => {
    if (paused || reduce) return;
    const t = setTimeout(() => setI((n) => (n + 1) % STORIES.length), STORY_MS);
    return () => clearTimeout(t);
  }, [i, paused, reduce]);
  const s = STORIES[i];
  return (
    <div className="hidden p-3 md:flex md:pl-0">
      <section
        aria-roledescription="carousel"
        aria-label="What HR leaders say about HROne"
        onMouseEnter={() => setPaused(true)}
        onMouseLeave={() => setPaused(false)}
        onFocus={() => setPaused(true)}
        onBlur={() => setPaused(false)}
        className="relative flex w-full flex-col overflow-hidden rounded-[16px] bg-[radial-gradient(100%_50%_at_50%_-8%,rgba(14,90,56,.08),transparent_62%),linear-gradient(180deg,#fcf6ea_0%,#f4ecdb_100%)] px-9 pb-6 pt-8 ring-1 ring-inset ring-[#ece2cc]"
      >

        <figure key={i} className="relative m-0 flex flex-1 flex-col [animation:pp-in_.45s_ease-out]" aria-live={paused ? "polite" : "off"}>
          <div className="flex items-center pr-8">
            <img src={HA + s.logo} alt={s.company} style={{ height: s.logoH * 1.25 }} className="w-auto mix-blend-multiply" />
          </div>

          <div className="flex flex-1 flex-col justify-center py-6">
            <svg viewBox="0 0 32 24" className="h-5 w-[26px] text-[#e9614a]/55" fill="currentColor" aria-hidden>
              <path d="M0 24V14.4C0 6.9 4.3 1.9 12 0l1.6 3.3C9.4 4.7 7.2 7.6 7 11.2h6V24H0zm18 0V14.4C18 6.9 22.3 1.9 30 0l1.6 3.3c-4.2 1.4-6.4 4.3-6.6 7.9h6V24H18z" />
            </svg>
            <blockquote className="mt-4 text-[18px] leading-[1.55] tracking-[-0.01em] text-[#16201a]">
              <Quote text={s.quote} stat={s.stat} />
            </blockquote>

            <figcaption className="mt-7 flex items-center gap-3 border-t border-[#e6dbc3] pt-5">
              <img src={HA + s.photo} alt="" className="h-11 w-11 rounded-full object-cover ring-2 ring-white" />
              <span>
                <span className="block text-[15px] font-semibold leading-tight text-[#16201a]">{s.name}</span>
                <span className="mt-0.5 block text-[12.5px] leading-tight text-[#6c6d62]">{s.role}, {s.company}</span>
              </span>
            </figcaption>
          </div>
        </figure>

        <div className="relative flex gap-1.5">
          {STORIES.map((st, n) => (
            <button
              key={st.name}
              type="button"
              onClick={() => setI(n)}
              aria-label={`Show ${st.name}, ${st.company}`}
              aria-current={n === i}
              className="group flex-1 py-2"
            >
              <span className="block h-[3px] overflow-hidden rounded-full bg-[#e3d7bd] transition-colors group-hover:bg-[#d6c8aa]">
                {n < i && <span className="block h-full w-full bg-[#0e5a38]/45" />}
                {n === i && (
                  <span
                    key={i}
                    className="block h-full origin-left bg-[#0e5a38]"
                    style={reduce ? { width: "100%" } : { animation: `pp-bar ${STORY_MS}ms linear forwards`, animationPlayState: paused ? "paused" : "running" }}
                  />
                )}
              </span>
            </button>
          ))}
        </div>
      </section>
    </div>
  );
}

/* on phones the panel collapses to one quote under the form */
function StoryCompact() {
  const s = STORIES[0];
  return (
    <figure className="rounded-[14px] bg-[#eef6f1] p-4">
      <blockquote className="text-[14px] leading-[1.5] text-[#16201a]">
        &ldquo;<Quote text={s.quote} stat={s.stat} />&rdquo;
      </blockquote>
      <figcaption className="mt-3 flex items-center gap-2.5">
        <img src={HA + s.photo} alt="" className="h-8 w-8 rounded-full object-cover" />
        <span className="text-[12.5px] text-[#5f6b65]">
          <b className="font-semibold text-[#0e1a14]">{s.name}</b> · {s.role}, {s.company}
        </span>
      </figcaption>
    </figure>
  );
}

/* The product scene from the deck's cover slides (Web Presentation/slides/hrone-slide1-*):
   the InboxforHR desk window (shared/hrone-desk-*.html, 880×515 native) with the OneAI phone
   (shared/hrone-phone-*.html, 240×440 incl. 24px shadow padding) overlapping its right side.
   Positions are the slide's, in desk-native units: phone at (813, 93), scaled 1.107 relative
   to the desk. The scene fills the panel width and is cut by the panel's bottom edge. */
type Theme = "light" | "dark";
const DESK_W = 880;
const DESK_H = 515;
const PHONE = { x: 813, y: 93, s: 1.107, w: 240, h: 440 };
const SCENE_W = 1085; /* desk + the phone, incl. its shadow padding */
function ProductScene({ theme, viewH }: { theme: Theme; viewH: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(0.55);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => setScale(e.contentRect.width / SCENE_W));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  const dark = theme === "dark";
  const frame = "pointer-events-none block h-full w-full border-0 bg-transparent";
  return (
    <div ref={ref} className="relative w-full" style={{ height: viewH * scale }}>
      <div className="absolute left-0 top-0 origin-top-left" style={{ width: SCENE_W, height: viewH, transform: `scale(${scale})` }}>
        <div
          className="absolute left-0 top-0"
          style={{
            width: DESK_W,
            height: DESK_H,
            filter: dark
              ? "drop-shadow(0 2px 3px rgba(1,28,19,.35)) drop-shadow(0 26px 50px rgba(1,28,19,.55))"
              : "drop-shadow(0 2px 3px rgba(1,36,26,.08)) drop-shadow(0 22px 44px rgba(1,36,26,.16))",
          }}
        >
          <iframe key={theme} src={A + (dark ? "hrone-desk-dark.html" : "hrone-desk-live.html")} title="HROne InboxforHR" tabIndex={-1} scrolling="no" aria-hidden className={frame} />
        </div>
        <div
          className="absolute origin-top-left"
          style={{
            left: PHONE.x,
            top: PHONE.y,
            width: PHONE.w,
            height: PHONE.h,
            transform: `scale(${PHONE.s})`,
            filter: dark
              ? "drop-shadow(0 1px 2px rgba(1,40,27,.40)) drop-shadow(-10px 14px 22px rgba(1,40,27,.40)) drop-shadow(-24px 30px 50px rgba(1,40,27,.28))"
              : "drop-shadow(0 1px 2px rgba(1,36,26,.14)) drop-shadow(-10px 14px 22px rgba(1,36,26,.16)) drop-shadow(-24px 30px 50px rgba(1,36,26,.10))",
          }}
        >
          <iframe key={theme} src={A + (dark ? "hrone-phone-dark.html" : "hrone-phone-live.html")} title="HROne OneAI on mobile" tabIndex={-1} scrolling="no" aria-hidden className={frame} />
        </div>
      </div>
    </div>
  );
}

/* The two page options (not popups), both single step: the demo page, the pitch and proof
   beside a bordered form on cream (after the "Let's Design Together" reference), and a split
   page with a full-height green panel on the left and the form on white. Neither has the
   site nav: a demo page with a single job keeps people on the form. */
const PAGE_INPUT =
  "h-[48px] w-full rounded-[10px] border bg-white px-3.5 text-[15px] text-[#16201a] outline-none transition-[border-color,box-shadow] placeholder:text-[#a3a99f] focus:border-[#0e5a38] focus:shadow-[0_0_0_3px_rgba(14,90,56,.12)]";
const PAGE_POINTS = [
  "A walkthrough built around your team size and setup",
  "Payroll, attendance and HR AI agents on your own use cases",
  "Straight answers on pricing, implementation and migration",
];
const LOGO_WHITE = "/website/legacy/hrone-home/assets/logo-white-samesize.svg";

function usePageTitle(title: string) {
  useEffect(() => {
    const prev = document.title;
    document.title = title;
    return () => {
      document.title = prev;
    };
  }, [title]);
}

function PageField({ id, label, error, children, className = "" }: { id: string; label: string; error?: string; children: React.ReactNode; className?: string }) {
  return (
    <div className={className}>
      <label htmlFor={id} className="mb-1.5 block text-[13.5px] font-medium text-[#16201a]">
        {label}
        <span className="text-[#e9614a]">*</span>
      </label>
      {children}
      {error && <p className="mt-1 text-[12px] leading-tight text-[#d93c25]">{error}</p>}
    </div>
  );
}

/* the single-step form both pages share: every field of the popup's two steps on one
   screen — name, work email, +91 phone, employee size, city */
function PageForm({
  twoCol,
  twoColShort,
  idPrefix,
  onDone,
  cta = "Book my free demo",
}: {
  twoCol?: boolean;
  twoColShort?: boolean;
  idPrefix: string;
  /* given: a valid submit hands the lead on (the booking step) instead of redirecting */
  onDone?: (lead: Lead) => void;
  cta?: string;
}) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [size, setSize] = useState("");
  const [city, setCity] = useState("");
  const [cityOpen, setCityOpen] = useState(false);
  const [errors, setErrors] = useState<Errors>({});
  const matches = city.trim()
    ? CITIES.filter((c) => c.toLowerCase().startsWith(city.trim().toLowerCase())).slice(0, 6)
    : CITIES.slice(0, 6);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const err: Errors = {};
    if (!name.trim()) err.name = "Enter your full name";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) err.email = "Enter a valid work email";
    if (!/^[6-9]\d{9}$/.test(phone)) err.phone = "Enter a valid 10-digit mobile number";
    if (!size) err.size = "Select your employee size";
    if (!city.trim()) err.city = "Select your city";
    setErrors(err);
    if (Object.keys(err).length > 0) return;
    if (onDone) onDone({ name: name.trim(), email: email.trim() });
    else window.location.assign(THANK_YOU);
  };
  const border = (k: keyof Errors) => (errors[k] ? "border-[#d93c25]" : "border-[#d9d4c6] hover:border-[#b5b0a2]");
  const id = (f: string) => `${idPrefix}-${f}`;
  /* a field's error clears as soon as it is edited, not on the next submit */
  const clear = (k: keyof Errors) => errors[k] && setErrors((e) => ({ ...e, [k]: undefined }));

  return (
    <form onSubmit={submit} noValidate>
      <div className={`grid grid-cols-1 gap-x-4 gap-y-5 short:gap-y-4 ${twoCol ? "sm:grid-cols-2" : ""} ${twoColShort ? "lg:short:grid-cols-2" : ""}`}>
        <PageField id={id("name")} label="Full name" error={errors.name}>
          <input id={id("name")} type="text" autoComplete="name" placeholder="Your name" className={`${PAGE_INPUT} ${border("name")}`} value={name} onChange={(e) => { setName(e.target.value); clear("name"); }} />
        </PageField>
        <PageField id={id("email")} label="Work email" error={errors.email}>
          <input id={id("email")} type="email" autoComplete="email" placeholder="you@company.com" className={`${PAGE_INPUT} ${border("email")}`} value={email} onChange={(e) => { setEmail(e.target.value); clear("email"); }} />
        </PageField>
        <PageField id={id("phone")} label="Phone number" error={errors.phone}>
          <div className={`flex h-[48px] rounded-[10px] border bg-white transition-[border-color,box-shadow] focus-within:border-[#0e5a38] focus-within:shadow-[0_0_0_3px_rgba(14,90,56,.12)] ${border("phone")}`}>
            <span className="flex shrink-0 items-center gap-1.5 border-r border-[#ece6d8] pl-3.5 pr-3 text-[15px]">
              <img src={A + "indian-flag.svg"} alt="" className="h-[12px] w-auto" /> +91
            </span>
            <input
              id={id("phone")}
              type="tel"
              inputMode="numeric"
              autoComplete="tel-national"
              maxLength={10}
              placeholder="10-digit mobile"
              className="min-w-0 flex-1 rounded-r-[10px] bg-transparent px-3.5 text-[15px] outline-none placeholder:text-[#a3a99f]"
              value={phone}
              onChange={(e) => { setPhone(e.target.value.replace(/\D/g, "").slice(0, 10)); clear("phone"); }}
            />
          </div>
        </PageField>
        <PageField id={id("size")} label="Employee size" error={errors.size}>
          <div className="relative">
            <select
              id={id("size")}
              className={`${PAGE_INPUT} ${border("size")} cursor-pointer appearance-none pr-10 ${size ? "" : "text-[#a3a99f]"}`}
              value={size}
              onChange={(e) => { setSize(e.target.value); clear("size"); }}
            >
              <option value="" disabled hidden>
                Select
              </option>
              {SIZES.map((s) => (
                <option key={s} value={s} className="text-[#16201a]">
                  {s}
                </option>
              ))}
            </select>
            <svg viewBox="0 0 16 16" className="pointer-events-none absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6c6d62]" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden>
              <path d="M4 6l4 4 4-4" />
            </svg>
          </div>
        </PageField>
        <PageField id={id("city")} label="City" error={errors.city} className={`${twoCol ? "sm:col-span-2" : ""} ${twoColShort ? "lg:short:col-span-2" : ""}`}>
          <div className="relative">
            <input
              id={id("city")}
              type="text"
              autoComplete="off"
              placeholder="Search your city"
              role="combobox"
              aria-autocomplete="list"
              aria-expanded={cityOpen && matches.length > 0}
              aria-controls={id("city-list")}
              className={`${PAGE_INPUT} ${border("city")} pl-10`}
              value={city}
              onChange={(e) => {
                setCity(e.target.value);
                setCityOpen(true);
                clear("city");
              }}
              onFocus={() => setCityOpen(true)}
              onBlur={() => setTimeout(() => setCityOpen(false), 120)}
            />
            <svg viewBox="0 0 16 16" className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#a3a99f]" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden>
              <circle cx="7" cy="7" r="4.5" />
              <path d="M10.5 10.5L14 14" />
            </svg>
            {cityOpen && matches.length > 0 && !(matches.length === 1 && matches[0] === city) && (
              <ul id={id("city-list")} role="listbox" className="absolute inset-x-0 top-[52px] z-10 max-h-[240px] overflow-auto rounded-[10px] border border-[#e6dfcf] bg-white py-1 shadow-[0_14px_30px_-14px_rgba(22,32,26,.35)]">
                {matches.map((c) => (
                  <li key={c} role="option" aria-selected={c === city}>
                    <button
                      type="button"
                      onMouseDown={(e) => e.preventDefault()}
                      onClick={() => {
                        setCity(c);
                        setCityOpen(false);
                        clear("city");
                      }}
                      className="w-full px-3.5 py-2 text-left text-[14px] text-[#16201a] hover:bg-[#f6f1e6]"
                    >
                      {c}
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </PageField>
      </div>

      <button
        type="submit"
        className="group mt-7 inline-flex h-[52px] short:mt-5 w-full items-center justify-center gap-2 rounded-[10px] bg-[#e9614a] text-[16px] font-semibold text-white shadow-[0_10px_24px_-12px_rgba(233,97,74,.7)] transition-[background,transform] hover:bg-[#d9553e] active:scale-[.99]"
      >
        {cta}
        <svg viewBox="0 0 16 16" className="h-4 w-4 transition-transform group-hover:translate-x-0.5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
          <path d="M3 8h10M9 4l4 4-4 4" />
        </svg>
      </button>
      <div className="mt-3.5">
        <Consent />
      </div>
    </form>
  );
}

/* F: booking right after the form — a MOCKUP of the step a scheduling tool (HubSpot
   Meetings, Calendly) would provide. After a valid submit the card turns into a slot
   picker instead of the thank-you redirect; confirming shows the booked state. The days
   are the next ten weekdays from today and the free slots are SAMPLE data (a stable
   pseudo-random set per day), not real availability; nothing is booked or sent. */
type Lead = { name: string; email: string };
const DEMO_SLOTS = ["10:00 AM", "10:30 AM", "11:00 AM", "11:30 AM", "12:00 PM", "12:30 PM", "2:00 PM", "2:30 PM", "3:00 PM", "3:30 PM", "4:00 PM", "4:30 PM", "5:00 PM", "5:30 PM"];

function upcomingWeekdays(n: number) {
  const out: Date[] = [];
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  while (out.length < n) {
    d.setDate(d.getDate() + 1);
    if (d.getDay() !== 0 && d.getDay() !== 6) out.push(new Date(d));
  }
  return out;
}
/* sample availability: the same day always shows the same free slots */
function slotsFor(d: Date) {
  const seed = d.getDate() * 13 + d.getMonth() * 7;
  return DEMO_SLOTS.filter((_, i) => (seed + i * 5) % 7 > 1);
}

function BookingPicker({ lead }: { lead: Lead }) {
  const [days] = useState(() => upcomingWeekdays(10));
  const [page, setPage] = useState(0);
  const [day, setDay] = useState(0);
  const [slot, setSlot] = useState<string | null>(null);
  const [booked, setBooked] = useState(false);
  const first = lead.name.trim().split(/\s+/)[0];
  const shown = days.slice(page * 5, page * 5 + 5);
  const chosen = days[day];
  const longDate = chosen.toLocaleDateString("en-IN", { weekday: "short", day: "numeric", month: "short" });
  const slots = slotsFor(chosen);

  if (booked && slot) {
    return (
      <div className="[animation:pp-in_.3s_ease-out]">
        <span className="grid h-12 w-12 place-items-center rounded-full bg-[#e5f0e8] text-[#0e5a38]">
          <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
            <path d="M5 12.5l4.5 4.5L19 7.5" />
          </svg>
        </span>
        <h2 className="mt-5 text-[24px] font-bold leading-[1.15] tracking-[-0.02em] sm:text-[26px]">You're booked, {first}!</h2>
        <div className="mt-6 flex items-start gap-3.5 rounded-[12px] border border-[#e6dbc3] bg-[#fffaf0] p-4">
          <svg viewBox="0 0 24 24" className="mt-0.5 h-5 w-5 shrink-0 text-[#0e5a38]" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
            <rect x="3.5" y="5" width="17" height="15" rx="2.5" />
            <path d="M3.5 10h17M8 3v4M16 3v4" />
          </svg>
          <div>
            <p className="text-[16px] font-semibold">
              {longDate} · {slot} IST
            </p>
            <p className="mt-0.5 text-[14px] text-[#6c6d62]">30-min video call with an HROne product specialist</p>
          </div>
        </div>
        <p className="mt-5 text-[14.5px] leading-[1.5] text-[#6c6d62]">
          A calendar invite with the meeting link is on its way to <b className="font-semibold text-[#16201a]">{lead.email}</b>.
        </p>
        <div className="mt-7 flex flex-wrap items-center gap-x-5 gap-y-3">
          <button type="button" onClick={() => setBooked(false)} className="inline-flex h-[46px] items-center rounded-[10px] border border-[#d9d4c6] px-4 text-[14.5px] font-semibold transition-colors hover:border-[#0e5a38] hover:text-[#0e5a38]">
            Change time
          </button>
          <a href="https://hrone.cloud/" className="text-[14.5px] font-medium text-[#0e5a38] underline decoration-[#0e5a38]/30 underline-offset-2 hover:decoration-[#0e5a38]">
            Back to hrone.cloud
          </a>
        </div>
      </div>
    );
  }

  return (
    <div className="[animation:pp-in_.3s_ease-out]">
      <p className="flex items-center gap-1.5 text-[13px] font-medium text-[#0e5a38]">
        <svg viewBox="0 0 16 16" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
          <path d="M3.5 8.5l3 3 6-7" />
        </svg>
        Thanks, {first}. Your details are in.
      </p>
      <h2 className="mt-2 text-[24px] font-bold leading-[1.15] tracking-[-0.02em] sm:text-[26px]">
        Pick a time for <span className="text-[#e9614a]">your demo</span>
      </h2>
      <p className="mt-1.5 text-[14.5px] leading-[1.45] text-[#6c6d62]">30-min video call with a product specialist. Times in IST.</p>

      {/* days, five at a time */}
      <div className="mt-6 flex items-center justify-between short:mt-4">
        <p className="text-[13.5px] font-semibold">{shown[0].toLocaleDateString("en-IN", { month: "long", year: "numeric" })}</p>
        <div className="flex gap-1">
          {[0, 1].map((pg) => (
            <button
              key={pg}
              type="button"
              aria-label={pg === 0 ? "Earlier days" : "Later days"}
              disabled={page === pg}
              onClick={() => {
                setPage(pg);
                setDay(pg * 5);
                setSlot(null);
              }}
              className="grid h-8 w-8 place-items-center rounded-full text-[#16201a] transition-colors hover:bg-[#f4ecdb] disabled:cursor-default disabled:text-[#c9c3b4] disabled:hover:bg-transparent"
            >
              <svg viewBox="0 0 16 16" className={`h-4 w-4 ${pg === 0 ? "rotate-180" : ""}`} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                <path d="M6 3.5L10.5 8 6 12.5" />
              </svg>
            </button>
          ))}
        </div>
      </div>
      <div className="mt-3 grid grid-cols-5 gap-2" role="radiogroup" aria-label="Day">
        {shown.map((d, i) => {
          const idx = page * 5 + i;
          const on = idx === day;
          return (
            <button
              key={d.toISOString()}
              type="button"
              role="radio"
              aria-checked={on}
              onClick={() => {
                setDay(idx);
                setSlot(null);
              }}
              className={`flex h-[62px] short:h-[54px] flex-col items-center justify-center rounded-[12px] border transition-colors ${on ? "border-[#0e5a38] bg-[#0e5a38] text-white" : "border-[#e6dfcf] hover:border-[#0e5a38]"}`}
            >
              <span className={`text-[11.5px] font-medium uppercase tracking-[.06em] ${on ? "text-white/75" : "text-[#6c6d62]"}`}>{d.toLocaleDateString("en-IN", { weekday: "short" })}</span>
              <span className="mt-0.5 text-[18px] font-bold leading-none tabular-nums">{d.getDate()}</span>
            </button>
          );
        })}
      </div>

      <p className="mt-6 text-[13.5px] font-semibold short:mt-4">Available times</p>
      <div className="mt-3 grid grid-cols-3 gap-2 sm:grid-cols-4" role="radiogroup" aria-label="Time">
        {slots.map((t) => {
          const on = t === slot;
          return (
            <button
              key={t}
              type="button"
              role="radio"
              aria-checked={on}
              onClick={() => setSlot(t)}
              className={`h-[42px] rounded-[10px] border text-[14px] short:h-[38px] font-medium tabular-nums transition-colors ${on ? "border-[#0e5a38] bg-[#e5f0e8] text-[#0e5a38] shadow-[inset_0_0_0_1px_#0e5a38]" : "border-[#e6dfcf] hover:border-[#0e5a38]"}`}
            >
              {t}
            </button>
          );
        })}
      </div>

      <button
        type="button"
        disabled={!slot}
        onClick={() => setBooked(true)}
        className="group mt-6 short:mt-4 inline-flex h-[52px] w-full items-center justify-center gap-2 rounded-[10px] bg-[#e9614a] text-[16px] font-semibold text-white shadow-[0_10px_24px_-12px_rgba(233,97,74,.7)] transition-[background,transform,opacity] hover:bg-[#d9553e] active:scale-[.99] disabled:cursor-not-allowed disabled:bg-[#e9614a]/45 disabled:shadow-none"
      >
        {slot ? `Confirm ${longDate}, ${slot}` : "Select a time to continue"}
      </button>
      <p className="mt-3.5 text-center text-[13.5px] text-[#6c6d62]">
        No time that works?{" "}
        <a href={THANK_YOU} className="font-medium text-[#0e5a38] underline decoration-[#0e5a38]/30 underline-offset-2 hover:decoration-[#0e5a38]">
          Get a call back instead
        </a>
      </p>
    </div>
  );
}

function DemoPage({ booking }: { booking?: boolean }) {
  usePageTitle("Book a Demo | HROne");
  const [lead, setLead] = useState<Lead | null>(null);
  return (
    <div className="min-h-dvh bg-[radial-gradient(100%_50%_at_50%_-8%,rgba(14,90,56,.07),transparent_62%),#fffaf0] text-[#16201a]">
      <main className="mx-auto grid max-w-[1200px] grid-cols-1 gap-x-16 gap-y-7 px-6 pb-24 pt-6 sm:gap-y-10 sm:pt-10 lg:grid-cols-[1fr_1.02fr] lg:pb-28 lg:pt-12 lg:short:pt-6">
        {/* intro */}
        <section className="min-w-0">
          <a href="/" aria-label="HROne home" className="inline-block">
            <img src={logoHr} alt="HROne" className="h-7 w-auto sm:h-8" />
          </a>
          <h1 className="mt-8 font-display text-[36px] font-semibold leading-[1.04] tracking-[-0.02em] sm:mt-14 sm:text-[54px] lg:short:mt-8">
            See HROne <span className="text-[#0e5a38]">in action</span>
          </h1>
          <p className="mt-4 hidden max-w-[480px] text-[16.5px] leading-[1.55] text-[#6c6d62] sm:block">
            Find out exactly how HROne would run HR for your company, not a generic product tour. Your free demo includes:
          </p>
          <ul className="mt-5 flex flex-col gap-2.5 sm:mt-7 sm:gap-3.5">
            {PAGE_POINTS.map((p) => (
              <li key={p} className="flex items-start gap-3 text-[14.5px] leading-[1.45] sm:text-[15.5px]">
                <span className="mt-[1px] grid h-[22px] w-[22px] shrink-0 place-items-center rounded-full bg-[#0e5a38] text-white">
                  <svg viewBox="0 0 16 16" className="h-3 w-3" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                    <path d="M3.5 8.5l3 3 6-7" />
                  </svg>
                </span>
                {p}
              </li>
            ))}
          </ul>
        </section>

        {/* form */}
        <section className="min-w-0 lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:pt-[72px] lg:short:pt-[44px]">
          <div className="rounded-[18px] border border-[#e6dbc3] bg-white p-6 shadow-[0_30px_60px_-40px_rgba(22,32,26,.35)] sm:p-9 lg:short:p-7">
            {booking && lead ? (
              <BookingPicker lead={lead} />
            ) : (
              <>
                <h2 className="text-[24px] font-bold leading-[1.15] tracking-[-0.02em] sm:text-[26px]">
                  Book your <span className="text-[#e9614a]">free demo</span>
                </h2>
                <p className="mb-7 mt-1.5 text-[14.5px] short:mb-5 leading-[1.45] text-[#6c6d62]">
                  {booking ? "Takes under a minute. Then pick a time that suits you." : "Takes under a minute. Our team will reach out shortly."}
                </p>
                <PageForm twoCol idPrefix="dp" onDone={booking ? setLead : undefined} cta={booking ? "Choose a demo time" : undefined} />
              </>
            )}
          </div>
        </section>

        {/* proof: one named customer outcome (the strongest proof we have, from the customer
            stories option), then ratings and brands. On desktop it sits under the checklist; on
            a phone it follows the form, so the form still starts near the top. */}
        <section className="min-w-0 border-t border-[#e6dbc3] pt-8 lg:border-0 lg:pt-0">
          <figure className="max-w-[520px] border-l-2 border-[#e9614a] pl-5">
            <blockquote className="text-[16.5px] leading-[1.55] text-[#16201a]">
              “<Quote text={STORIES[0].quote} stat={STORIES[0].stat} />”
            </blockquote>
            <figcaption className="mt-4 flex items-center gap-3">
              <img src={HA + STORIES[0].photo} alt="" className="h-10 w-10 rounded-full object-cover" />
              <span className="text-[13.5px] leading-tight">
                <b className="block font-semibold">{STORIES[0].name}</b>
                <span className="text-[#6c6d62]">
                  {STORIES[0].role}, {STORIES[0].company}
                </span>
              </span>
            </figcaption>
          </figure>

          {/* no ratings row here: the quote is the proof, and the space around it matters more */}
          <p className="mt-14 text-[11px] short:mt-10 font-semibold uppercase tracking-[.14em] text-[#6c6d62]">Trusted by 2,500+ brands</p>
          <div className="mt-4 grid max-w-[480px] grid-cols-4 gap-x-5 gap-y-6 sm:gap-x-6">
            {LOGO_WALL.map((l) => (
              <div key={l.src} className="flex h-[28px] items-center">
                <img src={A + l.src} alt={l.alt} style={{ height: l.h, ...INK_LOGO }} className="w-auto max-w-full object-contain opacity-45" />
              </div>
            ))}
          </div>
        </section>
      </main>
    </div>
  );
}

/* Green split page. Green panel: logo, headline, three reasons to take the demo, then the
   ratings and the brand row along the bottom; white side: the form, one column. */
const SPLIT_POINTS: { title: string; text: string; icon: React.ReactNode }[] = [
  {
    title: "One platform, hire to retire",
    text: "Core HR, payroll, attendance, leave and performance in one system, on one set of employee data.",
    icon: (
      <>
        <path d="M12 3 3 7.5l9 4.5 9-4.5L12 3Z" />
        <path d="m3 12 9 4.5 9-4.5" />
        <path d="m3 16.5 9 4.5 9-4.5" />
      </>
    ),
  },
  {
    title: "HR AI agents built in",
    text: "Employee questions and requests get answered and routed, so your team stops chasing inboxes.",
    icon: (
      <>
        <path d="M13 4H6a2 2 0 0 0-2 2v13l3.5-3H17a2 2 0 0 0 2-2v-3" />
        <path d="M18.5 2.5l.8 1.9 1.9.8-1.9.8-.8 1.9-.8-1.9-1.9-.8 1.9-.8z" />
        <path d="M8.5 10h5M8.5 13h3" />
      </>
    ),
  },
  {
    title: "Set up with you, not handed over",
    text: "Our implementation team configures your policies and moves your data across, so you go live sooner.",
    icon: (
      <>
        <path d="M4 13v-1a8 8 0 0 1 16 0v1" />
        <path d="M4 13h2.5a1.5 1.5 0 0 1 1.5 1.5v2A1.5 1.5 0 0 1 6.5 18H5.5A1.5 1.5 0 0 1 4 16.5V13Zm16 0h-2.5a1.5 1.5 0 0 0-1.5 1.5v2a1.5 1.5 0 0 0 1.5 1.5h1A1.5 1.5 0 0 0 20 16.5V13Z" />
        <path d="M20 17v.5a3.5 3.5 0 0 1-3.5 3.5H13" />
      </>
    ),
  },
];

/* abstract laurel branch, drawn once and mirrored for the right side */
function Laurel({ flip }: { flip?: boolean }) {
  return (
    <svg viewBox="-4 -6 26 66" className={`h-[76px] w-[31px] shrink-0 text-[#8fdcb4]/85 ${flip ? "-scale-x-100" : ""}`} fill="currentColor" aria-hidden>
      <path d="M17 56C4 46 2 22 11 2" stroke="currentColor" strokeWidth=".9" fill="none" />
      <path d="M0 0C-2.3-2.2-2.4-6.4 0-10C2.4-6.4 2.3-2.2 0 0Z" transform="translate(14.1 53.3) rotate(-91) scale(1.00)" />
      <path d="M0 0C-2.3-2.2-2.4-6.4 0-10C2.4-6.4 2.3-2.2 0 0Z" transform="translate(14.1 53.3) rotate(-1) scale(0.82)" />
      <path d="M0 0C-2.3-2.2-2.4-6.4 0-10C2.4-6.4 2.3-2.2 0 0Z" transform="translate(9.5 46.6) rotate(-74) scale(0.91)" />
      <path d="M0 0C-2.3-2.2-2.4-6.4 0-10C2.4-6.4 2.3-2.2 0 0Z" transform="translate(9.5 46.6) rotate(16) scale(0.75)" />
      <path d="M0 0C-2.3-2.2-2.4-6.4 0-10C2.4-6.4 2.3-2.2 0 0Z" transform="translate(6.7 38.4) rotate(-61) scale(0.82)" />
      <path d="M0 0C-2.3-2.2-2.4-6.4 0-10C2.4-6.4 2.3-2.2 0 0Z" transform="translate(6.7 38.4) rotate(29) scale(0.67)" />
      <path d="M0 0C-2.3-2.2-2.4-6.4 0-10C2.4-6.4 2.3-2.2 0 0Z" transform="translate(5.5 29.2) rotate(-50) scale(0.73)" />
      <path d="M0 0C-2.3-2.2-2.4-6.4 0-10C2.4-6.4 2.3-2.2 0 0Z" transform="translate(5.5 29.2) rotate(40) scale(0.60)" />
      <path d="M0 0C-2.3-2.2-2.4-6.4 0-10C2.4-6.4 2.3-2.2 0 0Z" transform="translate(6.0 19.3) rotate(-40) scale(0.64)" />
      <path d="M0 0C-2.3-2.2-2.4-6.4 0-10C2.4-6.4 2.3-2.2 0 0Z" transform="translate(6.0 19.3) rotate(50) scale(0.52)" />
      <path d="M0 0C-2.3-2.2-2.4-6.4 0-10C2.4-6.4 2.3-2.2 0 0Z" transform="translate(7.9 10.6) rotate(-32) scale(0.55)" />
      <path d="M0 0C-2.3-2.2-2.4-6.4 0-10C2.4-6.4 2.3-2.2 0 0Z" transform="translate(7.9 10.6) rotate(58) scale(0.45)" />
      <path d="M0 0C-2.3-2.2-2.4-6.4 0-10C2.4-6.4 2.3-2.2 0 0Z" transform="translate(11.0 3.0) rotate(24) scale(.62)" />
    </svg>
  );
}

/* a rating framed by laurels: score and stars, then the source and review count */
function SplitRating({ label, score, source, count }: { label: string; score: string; source: string; count: string }) {
  return (
    <div className="flex items-center gap-2" aria-label={label}>
      <Laurel />
      <div className="text-center">
        <p className="flex items-baseline justify-center gap-1">
          <span className="text-[30px] font-bold leading-none tracking-[-0.03em] tabular-nums">{score}</span>
          <span className="text-[13px] text-white/55">/5</span>
        </p>
        <p className="mt-1.5 flex justify-center gap-px" aria-hidden>
          {[0, 1, 2, 3, 4].map((i) => <Star key={i} />)}
        </p>
        <p className="mt-1.5 whitespace-nowrap text-[12.5px] text-white/65">
          <b className="font-semibold text-white">{source}</b> · {count} reviews
        </p>
      </div>
      <Laurel flip />
    </div>
  );
}

function SplitPage() {
  usePageTitle("Book a Demo | HROne");
  return (
    <div className="grid min-h-dvh grid-cols-1 bg-white text-[#16201a] lg:grid-cols-[1.08fr_1fr]">
      {/* green panel */}
      <aside className="relative overflow-hidden bg-[linear-gradient(165deg,#014430_0%,#012a1d_55%,#011a12_100%)] text-white">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(70%_50%_at_10%_0%,rgba(35,165,120,.30),transparent_70%)]" />
        <div className="pointer-events-none absolute -bottom-40 -right-40 h-[520px] w-[520px] rounded-full bg-[radial-gradient(closest-side,rgba(35,165,120,.18),transparent)]" />
        <div className="relative flex h-full flex-col px-6 pb-8 pt-7 sm:px-10 lg:px-16 lg:pb-12 lg:pt-12 lg:short:pb-8 lg:short:pt-8">
          <a href="/" aria-label="HROne home" className="inline-block self-start">
            <img src={LOGO_WHITE} alt="HROne" className="h-7 w-auto lg:h-8" />
          </a>

          <h1 className="mt-8 max-w-[600px] font-display text-[34px] font-semibold leading-[1.04] tracking-[-0.02em] [text-wrap:balance] lg:mt-12 lg:text-[50px] lg:short:mt-7 lg:short:text-[40px]">
            The HR platform <span className="text-[#8fdcb4]">your whole team</span> will actually use
          </h1>

          <ul className="mt-10 hidden max-w-[560px] flex-col gap-6 lg:flex lg:short:mt-7 lg:short:gap-3.5">
            {SPLIT_POINTS.map((p) => (
              <li key={p.title} className="flex gap-4 short:items-center">
                <span className="grid h-11 w-11 shrink-0 place-items-center rounded-[12px] bg-[linear-gradient(180deg,rgba(143,220,180,.2),rgba(143,220,180,.06))] ring-1 ring-inset ring-[#8fdcb4]/25">
                  <svg viewBox="0 0 24 24" className="h-[22px] w-[22px] text-[#a6e6c4]" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                    {p.icon}
                  </svg>
                </span>
                <div>
                  <p className="text-[17px] font-semibold leading-tight">{p.title}</p>
                  <p className="mt-1.5 text-[14.5px] leading-[1.55] text-white/70 short:hidden">{p.text}</p>
                </div>
              </li>
            ))}
          </ul>

          <p className="mt-5 flex items-center gap-2 text-[13px] text-white/65 lg:hidden">
            <span className="flex gap-px" aria-hidden>
              {[0, 1, 2, 3, 4].map((i) => <Star key={i} />)}
            </span>
            <span><b className="font-semibold text-white">4.9</b> on G2</span>
            <span className="h-3 w-px bg-white/20" />
            <span><b className="font-semibold text-white">4.8</b> on Gartner</span>
          </p>

          {/* proof, pinned to the bottom of the panel: ratings, then brands */}
          <div className="mt-auto hidden pt-10 lg:block lg:short:pt-6">
            <div className="flex items-stretch gap-10">
              <SplitRating label="Rated 4.9 out of 5 on G2 from 2,000+ reviews" score="4.9" source="G2" count="2,000+" />
              <span className="w-px bg-white/15" />
              <SplitRating label="Rated 4.8 out of 5 on Gartner Peer Insights from 698+ reviews" score="4.8" source="Gartner" count="698+" />
            </div>
            <div className="mt-8 flex items-center gap-4 text-[12.5px] lg:short:mt-6 font-medium text-white/60">
              <span className="h-px flex-1 bg-white/15" />
              Trusted by 2,500+ brands
              <span className="h-px flex-1 bg-white/15" />
            </div>
            <div className="mt-6 grid grid-cols-6 items-center gap-x-7 gap-y-6 lg:short:mt-4">
              {/* short screens keep one row of six */}
              {LOGO_WALL_XL.map((l, i) => (
                <div key={l.src} className={`flex h-[28px] items-center justify-center ${i >= 6 ? "short:hidden" : ""}`}>
                  <img src={A + l.src} alt={l.alt} style={{ height: l.h, filter: "url(#logo-solid-white)" }} className="w-auto max-w-full object-contain opacity-60" />
                </div>
              ))}
            </div>
          </div>
        </div>
      </aside>

      {/* form side */}
      <main className="flex items-center justify-center px-5 pb-24 pt-8 sm:px-10 lg:py-16 lg:short:py-8">
        <div className="w-full max-w-[440px]">
          <h2 className="text-[28px] font-bold leading-[1.1] tracking-[-0.025em] sm:text-[34px] lg:short:text-[30px]">
            Book your <span className="text-[#e9614a]">free demo</span>
          </h2>
          <p className="mb-8 mt-2 text-[15px] short:mb-6 leading-[1.45] text-[#6c6d62]">Five quick details. Takes under a minute.</p>
          <PageForm twoColShort idPrefix="sp" />
          <div className="mt-8 border-t border-[#eee8da] pt-6 lg:hidden">
            <p className="text-[11px] font-semibold uppercase tracking-[.14em] text-[#6c6d62]">Trusted by 2,500+ brands</p>
            <div className="mt-4 grid grid-cols-4 gap-x-5 gap-y-5">
              {LOGO_WALL.map((l) => (
                <div key={l.src} className="flex h-[26px] items-center">
                  <img src={A + l.src} alt={l.alt} style={{ height: Math.round(l.h * 0.9), ...INK_LOGO }} className="w-auto max-w-full object-contain opacity-45" />
                </div>
              ))}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}

export default function Popup() {
  const [variant, setVariant] = useState<Variant>(() => {
    /* the deployed site shows only option A (Customer stories); the others stay local for now */
    if (LIVE_ONLY_A) return "stories";
    const v = new URLSearchParams(window.location.search).get("v");
    return VARIANTS.find((o) => o.key === v)?.id ?? VARIANTS[0].id;
  });
  const pick = (v: Variant) => {
    setVariant(v);
    setOpen(true);
    const url = new URL(window.location.href);
    url.searchParams.set("v", VARIANTS.find((o) => o.id === v)!.key);
    window.history.replaceState(null, "", url);
  };
  const [open, setOpen] = useState(false);
  const [formKey, setFormKey] = useState(0);
  const dialogRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const previous = document.title;
    document.title = "Demo Popup";
    /* the live popup opens itself shortly after load */
    const t = setTimeout(() => setOpen(true), 600);
    return () => {
      document.title = previous;
      clearTimeout(t);
    };
  }, []);

  useEffect(() => {
    if (!open) return;
    dialogRef.current?.focus({ preventScroll: true });
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  const reopen = () => {
    setFormKey((k) => k + 1);
    setOpen(true);
  };

  const isPage = variant === "demo-page" || variant === "split-page" || variant === "booking";
  /* option switcher, for comparing layouts (not part of the page or the popup) */
  const switcher = LIVE_ONLY_A ? null : (
    <div className={`fixed z-[60] flex items-center gap-2 ${isPage ? "bottom-4 left-1/2 -translate-x-1/2 lg:left-auto lg:right-4 lg:translate-x-0" : "left-1/2 top-3 -translate-x-1/2"}`}>
      <div className="flex gap-1 rounded-full bg-[#0e1a14]/85 p-1 text-[12.5px] font-medium shadow-lg backdrop-blur">
        {VARIANTS.map((v) => (
          <button
            key={v.id}
            onClick={() => pick(v.id)}
            className={`whitespace-nowrap rounded-full px-3 py-1.5 transition-colors ${variant === v.id ? "bg-white text-[#0e1a14]" : "text-white/75 hover:text-white"}`}
          >
            {v.label}
            <span className="ml-1.5 text-[10px] font-semibold uppercase tracking-[.08em] opacity-55">{v.kind}</span>
          </button>
        ))}
      </div>
    </div>
  );

  if (isPage) {
    return (
      <>
        <LogoFilters />
        {variant === "split-page" ? <SplitPage /> : <DemoPage key={variant} booking={variant === "booking"} />}
        {switcher}
      </>
    );
  }

  return (
    <>
      <style>{`
        @keyframes pp-in { from { opacity: 0; transform: translateY(6px) } to { opacity: 1; transform: none } }
        @keyframes pp-pop { from { opacity: 0; transform: translateY(14px) scale(.98) } to { opacity: 1; transform: none } }
        @keyframes pp-fade { from { opacity: 0 } to { opacity: 1 } }
        @keyframes pp-bar { from { transform: scaleX(0) } to { transform: scaleX(1) } }
        @media (prefers-reduced-motion: reduce) { [class*="animation:pp-"] { animation: none !important } }
      `}</style>

      <iframe src={HOME} title="HROne home" className="fixed inset-0 block h-dvh w-screen border-0" />

      <LogoFilters />
      {switcher}

      {/* "Request a Free Demo!" — reopens the popup, as on the live site */}
      {!open && (
        <button
          onClick={reopen}
          className="fixed bottom-5 right-5 z-40 inline-flex items-center gap-2 rounded-full bg-[#e9614a] py-3 pl-4 pr-5 text-[15px] font-semibold text-white shadow-[0_12px_30px_-10px_rgba(233,97,74,.75)] transition-[background,transform] [animation:pp-in_.3s_ease-out] hover:-translate-y-0.5 hover:bg-[#d9553e]"
        >
          <svg viewBox="0 0 16 16" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
            <path d="M3 8h10M9 4l4 4-4 4" />
          </svg>
          Request a Free Demo!
        </button>
      )}

      {open && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center overflow-y-auto bg-[rgba(1,24,17,.62)] backdrop-blur-[3px] [animation:pp-fade_.25s_ease-out] sm:items-center sm:p-6"
          onMouseDown={(e) => e.target === e.currentTarget && setOpen(false)}
        >
          <div
            ref={dialogRef}
            tabIndex={-1}
            role="dialog"
            aria-modal="true"
            aria-labelledby="pp-title"
            className={`relative grid w-full overflow-hidden grid-cols-1 rounded-t-[20px] bg-white outline-none shadow-[0_40px_100px_-30px_rgba(0,0,0,.55)] [animation:pp-pop_.35s_cubic-bezier(.2,.8,.2,1)] sm:rounded-[20px] ${variant === "stories" ? "max-w-[862px] md:max-w-[min(862px,89.76%)] md:grid-cols-[1fr_0.84fr]" : "max-w-[1120px] md:grid-cols-[1.25fr_1fr]"}`}
          >
            <button
              onClick={() => setOpen(false)}
              aria-label="Close"
              className="absolute right-3.5 top-3.5 z-10 grid h-9 w-9 place-items-center rounded-full text-[#5f6b65] transition-colors hover:bg-[#f0f5f2] hover:text-[#16201a] focus-visible:outline-2 focus-visible:outline-[#02563d]"
            >
              <svg viewBox="0 0 16 16" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden>
                <path d="M4 4l8 8M12 4l-8 8" />
              </svg>
            </button>

            {/* left (dark product): outcome headline and ratings up top, the live product
                window below */}
            {variant === "product-dark" && (
              <div className="relative hidden min-w-0 flex-col overflow-hidden bg-[linear-gradient(180deg,#014430_0%,#012117_55%,#011a12_100%)] md:flex">
                <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(60%_45%_at_15%_0%,rgba(35,165,120,.32),transparent_70%)]" />
                <div className="relative px-10 pt-10">
                  <p className="max-w-[460px] text-[30px] font-bold leading-[1.12] tracking-[-0.025em] text-white">
                    Every HR request, from 127 processes, in one inbox.
                  </p>
                  <p className="mt-4 flex items-center gap-2 text-[13px] text-white/65">
                    <span className="flex gap-px" aria-hidden>
                      {[0, 1, 2, 3, 4].map((i) => <Star key={i} />)}
                    </span>
                    <span><b className="font-semibold text-white">4.9</b> on G2</span>
                    <span className="h-3 w-px bg-white/20" />
                    <span><b className="font-semibold text-white">4.8</b> on Gartner</span>
                  </p>
                </div>
                <div className="relative mt-[60px] min-h-[200px] flex-1">
                  <div className="absolute inset-x-0 top-0 pl-10 pr-7">
                    <ProductScene theme="dark" viewH={560} />
                  </div>
                </div>
              </div>
            )}

            {/* right: headline, form, awards */}
            {variant === "stories" ? (
            <>
              <div className="flex min-w-0 flex-col justify-center px-5 pb-6 pt-7 sm:px-9 sm:pb-8 sm:pt-10 md:py-10 md:pl-10 md:pr-8">
                <h2 id="pp-title" className="pr-10 text-[28px] font-bold leading-[1.08] tracking-[-0.025em] text-[#0e1a14] sm:text-[32px] md:pr-0">
                  Try HROne For <span className="text-[#e9614a]">Free!</span>
                </h2>
                <p className="mt-3 flex items-center gap-2 text-[13px] text-[#5f6b65]">
                  <span className="flex gap-px" aria-hidden>
                    {[0, 1, 2, 3, 4].map((i) => <Star key={i} />)}
                  </span>
                  <span><b className="font-semibold text-[#16201a]">4.9</b> on G2</span>
                  <span className="h-3 w-px bg-[#cfded5]" />
                  <span><b className="font-semibold text-[#16201a]">4.8</b> on Gartner</span>
                </p>
                <div className="mt-7">
                  <DemoForm key={formKey} />
                </div>
                <div className="mt-6 md:hidden">
                  <StoryCompact />
                </div>
              </div>
              <Testimonials />
            </>
            ) : (
            <div className="flex min-w-0 flex-col justify-center px-5 pb-6 pt-7 sm:px-9 sm:pb-8 sm:pt-9 md:px-10 md:py-9">
              <RefinedForm key={formKey} />
              <div className="mt-6 border-t border-[#eef1ef] pt-5 md:hidden">
                <Awards />
              </div>
            </div>
            )}
          </div>
        </div>
      )}
    </>
  );
}
