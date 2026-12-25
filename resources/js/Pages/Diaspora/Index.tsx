import { Link } from "@inertiajs/react";
import { useMemo, useState, useEffect, useRef } from "react";
import ScrollReveal from "../../Components/ScrollReveal";
import ContentSkeleton from "../../Components/ContentSkeleton";
import BackButton from "../../Components/BackButton";
import CTABand from "../../Components/CTABand";
import RemoteProcessScrollStepper from "../../Components/RemoteProcessScrollStepper";
import { getImageUrl } from "../../lib/getImageUrl";
import PublicLayout from "../../Layouts/PublicLayout";
import { postJson } from "../../lib/http";
import {
  Camera,
  Video,
  FileCheck,
  LayoutDashboard,
  CheckCircle2,
  ArrowRight,
  ShieldCheck,
  Lock,
  Calculator,
  Building,
  KeyRound,
  Search,
  Loader2,
  AlertCircle
} from "lucide-react";

type Project = {
  id: string;
  title: string;
  category: string;
  location: string;
  image: string;
  description: string | null;
};

const remoteProcess = [
  {
    step: "01",
    title: "Consultation & Needs Assessment",
    description:
      "A video call scheduled around your time zone. We map your budget, land status, and the kind of home you're picturing, and provide an honest, professional feasibility assessment.",
  },
  {
    step: "02",
    title: "Land Verification & Custom Design",
    description:
      "We run an official title search at the Ministry of Lands, confirm boundaries with a licensed surveyor, then our architects turn your vision into optimized architectural plans.",
  },
  {
    step: "03",
    title: "Fixed BoQ & Contract Signing",
    description:
      "You receive an itemized Bill of Quantities and a legally binding contract before construction begins. The approved figure is your guaranteed cost.",
  },
  {
    step: "04",
    title: "Milestone Construction & Inspection",
    description:
      "Foundation, slab, walling, roofing, and finishes. Each stage is physically inspected and filmed by our engineers before milestone payments are released.",
  },
  {
    step: "05",
    title: "Handover & Title Delivery",
    description:
      "A final live walkthrough via video, followed by handover of keys, warranties, as-built drawings, and title documents to you or your designated local representative.",
  },
];

const riskItems = [
  {
    label: "Land & Title Security",
    title: "Verified Before Any Deposit",
    text: "Official Ministry of Lands title search, licensed surveyor boundary confirmation, and a full verification report delivered before requesting any project commitment.",
  },
  {
    label: "Payment Safeguards",
    title: "Milestone-Tied Funding",
    text: "Funds are released only against physically verified construction stages (Foundation, Slab, Walls, Roof, Finishes) with photographic & video evidence.",
  },
  {
    label: "Cost Certainty",
    title: "Fixed Bill of Quantities",
    text: "Your BoQ is locked at contract signing. Cost adjustments occur exclusively through approved formal change orders.",
  },
  {
    label: "Regulatory Compliance",
    title: "NCA, NEMA & County Approvals",
    text: "We secure full National Construction Authority registration, NEMA environmental clearance, and County approvals with copies filed directly to your client dashboard.",
  },
];

const clientUpdateSteps = [
  {
    icon: Camera,
    step: "Step 01",
    title: "Weekly Media Updates",
    description: "Every Friday, receive 4K drone aerials and high-resolution ground photos of the week's construction progress.",
  },
  {
    icon: Video,
    step: "Step 02",
    title: "Live Engineering Walkthroughs",
    description: "Join scheduled Zoom or WhatsApp video calls directly with your on-site project lead during key milestone completions.",
  },
  {
    icon: FileCheck,
    step: "Step 03",
    title: "Certified Stage Audits",
    description: "Physical inspection sign-offs, concrete strength test results, and material receipts uploaded before stage invoicing.",
  },
  {
    icon: LayoutDashboard,
    step: "Step 04",
    title: "Centralized Client Dashboard",
    description: "A private digital portal tracking your project BoQ budget, timeline schedules, and statutory county permits.",
  },
];

const paymentChannels = [
  "Direct International SWIFT bank transfers to project escrow",
  "Diaspora construction finance & mortgage partner integration",
  "Milestone-based stage invoicing tied to certified completion",
  "Dedicated corporate project accounts — zero personal account transfers",
];

const buildEstimates = {
  1: { standard: [1400000, 2100000], premium: [2800000, 3900000], luxury: [4200000, 5900000] },
  2: { standard: [1700000, 2500000], premium: [2800000, 3900000], luxury: [4200000, 5900000] },
  3: { standard: [2600000, 3600000], premium: [4300000, 5800000], luxury: [5700000, 7900000] },
  4: { standard: [3900000, 5100000], premium: [6100000, 8100000], luxury: [7500000, 10500000] },
  5: { standard: [5200000, 6900000], premium: [8500000, 11200000], luxury: [10600000, 14000000] },
  6: { standard: [7000000, 9000000], premium: [10600000, 14000000], luxury: [12700000, 16800000] },
} as const;

const homeTypes = ["Bungalow", "Maisonette", "Villa"] as const;
const storeyCosts = { 1: 0, 2: 900000, 3: 1600000 } as const;
const USD_TO_KES_ESTIMATE_RATE = 130;

const faqs = [
  {
    q: "What if I don't own land yet?",
    a: "We help you evaluate, inspect, and verify plots before purchase with official title searches and boundary surveys.",
  },
  {
    q: "How are my funds protected?",
    a: "Payments are released in milestone stages to a dedicated project account. You inspect and approve each stage before funds move.",
  },
  {
    q: "How do you manage local approvals?",
    a: "We manage all NCA registrations, NEMA clearances, and County permits, supplying digital documentation to your portal.",
  },
  {
    q: "Can I manage everything without traveling to Kenya?",
    a: "Yes. Weekly HD video reports, milestone drone footage, and direct video calls with project leads keep you fully informed.",
  },
  {
    q: "What time zones do you accommodate?",
    a: "Our diaspora team schedules calls across UK, North America, Europe, Australia, and Middle East time zones.",
  },
];

function ProcessStepCard({ index, item }: { index: number; item: (typeof remoteProcess)[number] }) {
  const isLast = index === remoteProcess.length - 1;

  return (
    <div className="relative flex gap-6 sm:gap-10">
      <div className="flex flex-col items-center">
        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-sand text-deep-navy font-display text-base font-bold shadow-md">
          {item.step}
        </div>
        {!isLast && <div className="mt-2 w-0.5 flex-1 bg-pale-sand/60" />}
      </div>

      <div className="pb-12">
        <span className="font-body text-xs font-semibold uppercase tracking-[0.16em] text-sand block mb-1">
          Stage {item.step}
        </span>
        <h3 className="font-display text-2xl font-semibold text-deep-navy sm:text-[26px]">
          {item.title}
        </h3>
        <p className="font-body mt-3 max-w-xl text-base leading-relaxed text-charcoal">
          {item.description}
        </p>
      </div>
    </div>
  );
}

function FaqRow({ index, item, isOpen, onToggle }: { index: number; item: (typeof faqs)[number]; isOpen: boolean; onToggle: () => void }) {
  return (
    <div className="border-b border-sand/20">
      <button
        type="button"
        onClick={onToggle}
        className="flex w-full items-start justify-between gap-5 py-6 text-left"
        aria-expanded={isOpen}
      >
        <div className="flex items-center gap-4">
          <span className="font-mono text-sm font-semibold text-sand">{String(index + 1).padStart(2, "0")}</span>
          <span className="font-body text-lg font-medium text-warm-white">{item.q}</span>
        </div>
        <span className={`font-mono text-xl text-sand transition-transform duration-300 ${isOpen ? "rotate-45" : ""}`}>
          +
        </span>
      </button>
      <div className={`grid transition-all duration-300 ease-out ${isOpen ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"}`}>
        <div className="overflow-hidden">
          <p className="font-body max-w-2xl pb-6 pl-9 text-base leading-relaxed text-pale-sand">{item.a}</p>
        </div>
      </div>
    </div>
  );
}

export default function DiasporaClient({ residentialProjects, projectsAvailable = true }: { residentialProjects: Project[]; projectsAvailable?: boolean }) {
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [bedrooms, setBedrooms] = useState<keyof typeof buildEstimates>(3);
  const [finish, setFinish] = useState<"standard" | "premium" | "luxury">("standard");
  const [homeType, setHomeType] = useState<(typeof homeTypes)[number]>("Bungalow");
  const [storeys, setStoreys] = useState<keyof typeof storeyCosts>(1);
  const [estimateCurrency, setEstimateCurrency] = useState<"KES" | "USD">("KES");

  const estimate = useMemo(() => {
    const [min, max] = buildEstimates[bedrooms][finish];
    const typeAdjustment = homeType === "Villa" ? 600000 : homeType === "Maisonette" ? 300000 : 0;
    const storeyAdjustment = storeyCosts[storeys];
    return [min + typeAdjustment + storeyAdjustment, max + typeAdjustment + storeyAdjustment] as const;
  }, [bedrooms, finish, homeType, storeys]);

  const [formStatus, setFormStatus] = useState<"idle" | "submitting" | "success" | "error">("idle");
  const [submittedRef, setSubmittedRef] = useState("");
  const [currency, setCurrency] = useState<"USD" | "KES">("USD");
  const [customBudget, setCustomBudget] = useState("");
  const [useCustomBudget, setUseCustomBudget] = useState(false);

  // Portal lookup state
  const [portalEmail, setPortalEmail] = useState("");
  const [portalCode, setPortalCode] = useState("");
  const [portalVerifying, setPortalVerifying] = useState(false);
  const [portalError, setPortalError] = useState<string | null>(null);

  async function handlePortalLookup(e: React.FormEvent) {
    e.preventDefault();
    setPortalError(null);
    setPortalVerifying(true);

    try {
      const res = await postJson<{ success: boolean; accessCode?: string; error?: string }>('/diaspora/verify', { email: portalEmail, access_code: portalCode });
      setPortalVerifying(false);

      if (res.success && res.accessCode) {
        window.location.href = `/diaspora/portal/${res.accessCode}?email=${encodeURIComponent(portalEmail.trim())}`;
      } else {
        setPortalError(res.error || "Invalid email or 5-digit access code.");
      }
    } catch (err) {
      console.error(err);
      setPortalVerifying(false);
      setPortalError("An unexpected error occurred. Please try again.");
    }
  }

  function formatKes(value: number) {
    return value.toLocaleString("en-KE");
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setFormStatus("submitting");

    try {
      const formData = new FormData(e.currentTarget);
      const res = await postJson<{ success: boolean; id: string }>('/diaspora/contact', formData);

      if (res.success) {
        setSubmittedRef(res.id.slice(0, 8).toUpperCase());
        setFormStatus("success");
      } else {
        setFormStatus("error");
      }
    } catch (err) {
      console.error(err);
      setFormStatus("error");
    }
  }

  return (
    <PublicLayout>
      <main className="font-body bg-warm-white text-deep-navy antialiased">
      {/* ============================= HERO SECTION ============================= */}
      <section className="relative overflow-hidden bg-[#121A2D] min-h-screen flex items-center text-warm-white">
        {/* Subtle Ambient Radial Lighting Background */}
        <div
          className="pointer-events-none absolute inset-0 z-0"
          style={{
            background:
              "radial-gradient(circle at 75% 30%, rgba(210,184,150,0.15) 0%, transparent 50%), radial-gradient(circle at 10% 80%, rgba(210,184,150,0.08) 0%, transparent 40%)",
          }}
        />

        <div className="relative z-10 mx-auto max-w-[1440px] px-6 lg:px-12 py-12 lg:py-16">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">
            {/* Left Column: Previous Text Design (Left Aligned) */}
            <div className="lg:col-span-7 text-left max-w-3xl">
              <BackButton href="/" label="Back to Home" variant="white" />

              <div className="inline-flex items-center gap-2 rounded-full border border-sand/30 bg-sand/10 px-4 py-1.5 text-xs uppercase tracking-[0.16em] text-sand font-semibold mb-6 mt-4">
                Build From Diaspora — Remote Construction Management
              </div>

              <h1 className="font-display text-[clamp(32px,4vw,56px)] font-semibold leading-[1.1] text-warm-white">
                Build From Diaspora —
                <span className="block text-sand">Transparent &amp; Professionally Managed From Afar.</span>
              </h1>

              <p className="font-body mt-6 max-w-2xl text-lg leading-relaxed text-pale-sand">
                We remove the stress and anxiety of remote construction in Kenya. Verified land titles, fixed line-item BoQs, real-time project monitoring, and stage payments released strictly after physical engineering verification.
              </p>

              <div className="mt-10 flex flex-wrap gap-4">
                <a
                  href="#consultation"
                  className="px-8 py-4 bg-sand text-deep-navy rounded-full font-body text-base font-semibold hover:bg-pale-sand transition-all duration-300 shadow-lg"
                >
                  Book a Consultation
                </a>
                <a
                  href="#client-updates"
                  className="px-8 py-4 border border-sand/40 text-warm-white rounded-full font-body text-base font-medium hover:border-sand hover:text-sand transition-all duration-300"
                >
                  Monitor Your Project Remotely
                </a>
              </div>
            </div>

            {/* Right Column: Prominent, Highly Visible Single Image */}
            <div className="lg:col-span-5 relative w-full">
              {/* Soft Ambient Glow */}
              <div className="absolute -inset-2 rounded-3xl bg-sand/20 blur-xl -z-10" />

              <div className="relative w-full aspect-[4/3] sm:aspect-[16/11] lg:aspect-[4/3] rounded-3xl overflow-hidden border-2 border-sand/40 shadow-2xl group bg-charcoal">
                <img
                  src="/assets/images/aperson-moniteringfromdiapsora.jpg"
                  alt="Client Remote Engineering Monitoring — Diaspora"
                  className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-700"
                />

                {/* Floating Image Label Badge */}
                <div className="absolute bottom-4 left-4 right-4 z-10 bg-deep-navy/85 backdrop-blur-md rounded-2xl p-3.5 border border-sand/30 shadow-lg flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse" />
                    <span className="font-mono text-xs font-semibold text-warm-white tracking-wide">
                      Live Remote Site Monitoring
                    </span>
                  </div>
                  <span className="font-mono text-[10px] uppercase tracking-wider text-sand font-bold">
                    100% Verified
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ======================== RISK MITIGATION ============================ */}
      <section className="bg-deep-navy py-24 px-6 lg:px-12 text-warm-white border-t border-sand/20">
        <div className="mx-auto max-w-[1440px]">
          <ScrollReveal>
            <div className="max-w-2xl mb-14">
              <span className="font-body text-xs font-semibold uppercase tracking-[0.16em] text-sand block mb-2">
                Risk Mitigation
              </span>
              <h2 className="font-display text-4xl font-semibold text-warm-white">
                Remote building, designed for total peace of mind.
              </h2>
            </div>
          </ScrollReveal>

          <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
            {riskItems.map((item) => (
              <ScrollReveal key={item.label}>
                <div className="h-full rounded-2xl border border-sand/20 bg-charcoal p-8 shadow-lg hover:border-sand/50 transition-all duration-300">
                  <span className="font-mono text-xs uppercase tracking-wider text-sand font-semibold block mb-2">
                    {item.label}
                  </span>
                  <h3 className="font-display text-xl font-semibold text-warm-white mb-3">{item.title}</h3>
                  <p className="font-body text-sm leading-relaxed text-pale-sand">{item.text}</p>
                </div>
              </ScrollReveal>
            ))}
          </div>
        </div>
      </section>

      {/* ======================== REMOTE PROCESS SCROLL STEPPER =========================== */}
      <RemoteProcessScrollStepper />

      {/* ======================== CLIENT UPDATES DEMONSTRATION =========================== */}
      <section id="client-updates" className="bg-deep-navy py-20 px-6 lg:px-12 text-warm-white">
        <div className="mx-auto max-w-5xl">
          <div className="grid items-center gap-6 lg:grid-cols-[1fr_0.85fr] lg:gap-10">
          <ScrollReveal>
            <div className="max-w-xl">
              <span className="font-body text-xs font-semibold uppercase tracking-[0.16em] text-sand block mb-2">
                Simple & Transparent Updates
              </span>
              <h2 className="font-display text-3xl sm:text-4xl font-semibold">
                Monitor Your Project &amp; Access Weekly Updates
              </h2>
              <p className="font-body mt-3 text-sm sm:text-base leading-relaxed text-pale-sand">
                Enter your registered Email Address and 5-digit Project Access Code below to view your real-time weekly reports, 4K media progress, financial usage, and architectural plans.
              </p>
            </div>
          </ScrollReveal>

          <ScrollReveal>
            <div className="rounded-2xl border border-sand/30 bg-charcoal/90 p-4 sm:p-5 shadow-2xl backdrop-blur-xl relative overflow-hidden">
              <div className="absolute top-0 right-0 w-48 h-48 bg-sand/5 rounded-full blur-3xl pointer-events-none" />

              <div className="flex items-center justify-between gap-3 mb-4 pb-4 border-b border-sand/20">
                <div className="flex items-center gap-2.5">
                  <div className="w-9 h-9 rounded-xl bg-sand/15 border border-sand/30 text-sand flex items-center justify-center shrink-0">
                    <KeyRound className="w-4 h-4 text-sand" />
                  </div>
                  <div>
                    <h3 className="font-display text-lg sm:text-xl font-semibold text-warm-white">
                      Client Access Portal
                    </h3>
                    <p className="font-body text-xs text-pale-sand mt-0.5">
                      Access weekly updates, milestone photos, BoQ financials &amp; project plans.
                    </p>
                  </div>
                </div>

                <div className="inline-flex items-center gap-2 rounded-full border border-sand/30 bg-deep-navy px-3 py-1.5 text-xs font-mono text-sand">
                  <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
                  <span></span>
                </div>
              </div>

              <form onSubmit={handlePortalLookup} className="space-y-3">
                <div className="grid gap-3">
                  <div>
                    <label className="font-body block text-[10px] font-semibold uppercase tracking-wider text-sand mb-1.5">
                      Registered Email Address *
                    </label>
                    <input
                      type="email"
                      required
                      value={portalEmail}
                      onChange={(e) => setPortalEmail(e.target.value)}
                      placeholder="e.g. client@example.com"
                      className="w-full rounded-lg border border-sand/30 bg-deep-navy px-3 py-2.5 text-warm-white placeholder-gray-500 outline-none focus:border-sand transition-colors font-body text-sm"
                    />
                  </div>

                  <div>
                    <label className="font-body block text-[10px] font-semibold uppercase tracking-wider text-sand mb-1.5">
                      5-Digit Project Access Code *
                    </label>
                    <div className="relative">
                      <input
                        type="text"
                        required
                        maxLength={5}
                        pattern="[0-9]{5}"
                        value={portalCode}
                        onChange={(e) => setPortalCode(e.target.value.replace(/\D/g, ""))}
                        placeholder="e.g. 58392"
                        className="w-full rounded-lg border border-sand/30 bg-deep-navy px-3 py-2.5 text-warm-white placeholder-gray-500 outline-none focus:border-sand transition-colors font-mono text-sm tracking-widest font-semibold"
                      />
                      <span className="absolute right-4 top-3.5 text-xs text-sand/60 font-mono">
                        5 Digits
                      </span>
                    </div>
                  </div>
                </div>

                {portalError && (
                  <div className="flex items-center gap-2.5 rounded-xl border border-red-500/40 bg-red-500/10 px-4 py-3 text-red-300 font-body text-sm">
                    <AlertCircle className="w-5 h-5 shrink-0 text-red-400" />
                    <span>{portalError}</span>
                  </div>
                )}

                <div className="flex flex-col items-stretch gap-2 pt-1">
                  <button
                    type="submit"
                    disabled={portalVerifying}
                    className="w-full px-5 py-2.5 bg-sand text-deep-navy rounded-full font-body text-sm font-semibold hover:bg-pale-sand transition-all duration-300 shadow-lg flex items-center justify-center gap-2 disabled:opacity-50 cursor-pointer"
                  >
                    {portalVerifying ? (
                      <>
                        <Loader2 className="w-5 h-5 animate-spin text-deep-navy" />
                        <span>Verifying Access Code...</span>
                      </>
                    ) : (
                      <>
                        <Search className="w-5 h-5 text-deep-navy" />
                        <span>View Weekly Updates</span>
                      </>
                    )}
                  </button>

                  <p className="font-body text-xs text-pale-sand/80 text-center">
                    Don't have a Project Access Code? Contact your Kwings project manager or book a consultation.
                  </p>
                </div>
              </form>
            </div>
          </ScrollReveal>
          </div>

          <div className="mt-16 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {clientUpdateSteps.map((step, index) => {
              const Icon = step.icon;
              return (
                <ScrollReveal key={step.step}>
                  <div className="h-full rounded-2xl bg-charcoal p-8 border border-sand/20 shadow-lg flex flex-col justify-between hover:border-sand/50 transition-all duration-300">
                    <div>
                      <div className="flex items-center justify-between mb-6">
                        <div className="w-12 h-12 rounded-xl bg-sand/15 text-sand flex items-center justify-center">
                          <Icon className="w-6 h-6 text-sand" />
                        </div>
                        <span className="font-mono text-xs text-sand/80 font-bold uppercase tracking-wider">
                          {step.step}
                        </span>
                      </div>
                      <h3 className="font-display text-xl font-semibold text-warm-white mb-3">
                        {step.title}
                      </h3>
                      <p className="font-body text-sm leading-relaxed text-pale-sand">
                        {step.description}
                      </p>
                    </div>
                  </div>
                </ScrollReveal>
              );
            })}
          </div>
        </div>
      </section>

      {/* ============================ RESIDENTIAL PROJECTS GALLERY ============================== */}
      <section id="projects" className="bg-warm-white py-24 px-6 lg:px-12 border-t border-pale-sand/60">
        <div className="mx-auto max-w-[1440px]">
          <ScrollReveal>
            <div className="flex flex-wrap items-end justify-between gap-6 mb-14">
              <div>
                <span className="font-body text-xs font-semibold uppercase tracking-[0.16em] text-sand block mb-2">
                  Featured Residential Work
                </span>
                <h2 className="font-display text-4xl font-semibold text-deep-navy">
                  Residential Projects Built For Clients
                </h2>
              </div>
              <Link href="/projects" className="font-body text-sm font-medium text-sand hover:underline underline-offset-4 flex items-center gap-1">
                View All Projects <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </ScrollReveal>

          <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
            {!projectsAvailable ? <ContentSkeleton count={3} className="text-deep-navy sm:col-span-2 lg:col-span-3" /> : residentialProjects.length > 0 ? (
              residentialProjects.map((p) => (
                <div
                  key={p.id}
                  className="group overflow-hidden rounded-2xl border border-pale-sand/60 bg-white shadow-lg hover:shadow-2xl transition-all duration-300 flex flex-col justify-between"
                >
                  <div>
                    <div className="aspect-[4/3] overflow-hidden bg-charcoal relative">
                      <img
                        src={getImageUrl(p.image)}
                        alt={p.title}
                        className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                      <span className="absolute top-4 left-4 bg-deep-navy/80 backdrop-blur-md text-sand font-body text-xs font-medium px-3 py-1 rounded-full uppercase tracking-wider">
                        {p.category}
                      </span>
                    </div>
                    <div className="p-6">
                      <h3 className="font-display text-xl font-semibold text-deep-navy group-hover:text-sand transition-colors">
                        {p.title}
                      </h3>
                      <p className="font-body text-xs text-muted-text mt-1">{p.location}</p>
                      {p.description && (
                        <p className="font-body mt-3 text-sm leading-relaxed text-charcoal line-clamp-3">
                          {p.description}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="px-6 pb-6 pt-2 border-t border-pale-sand/40">
                    <Link
                      href={`/projects/${p.id}`}
                      className="inline-flex items-center gap-2 font-body text-xs font-semibold text-deep-navy hover:text-sand transition-colors uppercase tracking-wider"
                    >
                      View Details <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                </div>
              ))
            ) : (
              <div className="col-span-full py-12 text-center text-muted-text font-body">
                No residential projects found at the moment.
              </div>
            )}
          </div>
        </div>
      </section>

      {/* ===================== FINANCIAL & ESTIMATES ================= */}
      <section className="bg-white py-24 px-6 lg:px-12 border-t border-pale-sand/50">
        <div className="mx-auto max-w-[1440px]">
          <div className="grid gap-14 lg:grid-cols-2">
            <ScrollReveal>
              <div>
                <span className="font-body text-xs font-semibold uppercase tracking-[0.16em] text-sand block mb-2">
                  Financial Clarity
                </span>
                <h2 className="font-display text-3xl font-semibold text-deep-navy">
                  Transparent Payment Structure
                </h2>
                <ul className="mt-8 space-y-4 font-body text-base text-charcoal">
                  {paymentChannels.map((channel) => (
                    <li key={channel} className="flex gap-3 items-start">
                      <CheckCircle2 className="w-5 h-5 text-sand shrink-0 mt-0.5" />
                      <span>{channel}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </ScrollReveal>

            <ScrollReveal>
              <div className="rounded-2xl border border-pale-sand/60 bg-warm-white p-8 shadow-xl">
                <span className="font-body text-xs font-semibold uppercase tracking-[0.16em] text-sand block mb-2">
                  Cost Estimator
                </span>
                <h3 className="font-display text-2xl font-semibold text-deep-navy">
                  Estimate Your Project Budget
                </h3>
                <p className="font-body mt-2 text-sm text-muted-text">
                  Affordable indicative coastal build ranges. Adjust the home details to refine your estimate. Land and approvals are not included.
                </p>

                <div className="mt-6 grid gap-5 sm:grid-cols-2">
                  <div>
                    <label htmlFor="estimate-home-type" className="font-body block text-xs font-semibold uppercase tracking-wider text-deep-navy mb-2">
                      Home Type
                    </label>
                    <select id="estimate-home-type" value={homeType} onChange={(e) => setHomeType(e.target.value as (typeof homeTypes)[number])} className="w-full rounded-xl border border-pale-sand bg-white px-4 py-3 text-sm text-charcoal outline-none focus:border-sand">
                      {homeTypes.map((type) => <option key={type} value={type}>{type}</option>)}
                    </select>
                  </div>
                  <div>
                    <label htmlFor="estimate-storeys" className="font-body block text-xs font-semibold uppercase tracking-wider text-deep-navy mb-2">
                      Number of Floors
                    </label>
                    <select id="estimate-storeys" value={storeys} onChange={(e) => setStoreys(Number(e.target.value) as keyof typeof storeyCosts)} className="w-full rounded-xl border border-pale-sand bg-white px-4 py-3 text-sm text-charcoal outline-none focus:border-sand">
                      <option value={1}>Single Storey</option>
                      <option value={2}>Two Storeys</option>
                      <option value={3}>Three Storeys</option>
                    </select>
                  </div>
                </div>

                <div className="mt-6">
                  <span className="font-body block text-xs font-semibold uppercase tracking-wider text-deep-navy mb-3">
                    Bedrooms
                  </span>
                  <div className="grid grid-cols-3 gap-2 sm:grid-cols-6">
                    {([1, 2, 3, 4, 5, 6] as const).map((n) => (
                      <button
                        key={n}
                        type="button"
                        onClick={() => setBedrooms(n)}
                        aria-pressed={bedrooms === n}
                        className={`rounded-xl py-2.5 text-sm font-semibold transition-all ${bedrooms === n
                          ? "bg-sand text-deep-navy shadow-md"
                          : "bg-white text-charcoal border border-pale-sand hover:border-sand"
                          }`}
                      >
                        {n} {n === 1 ? "Bed" : "Beds"}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="mt-6">
                  <span className="font-body block text-xs font-semibold uppercase tracking-wider text-deep-navy mb-3">
                    Finish Level
                  </span>
                  <div className="grid grid-cols-3 gap-2">
                    {(["standard", "premium", "luxury"] as const).map((f) => (
                      <button
                        key={f}
                        type="button"
                        onClick={() => setFinish(f)}
                        aria-pressed={finish === f}
                        className={`rounded-xl py-2.5 text-sm font-semibold capitalize transition-all ${finish === f
                          ? "bg-sand text-deep-navy shadow-md"
                          : "bg-white text-charcoal border border-pale-sand hover:border-sand"
                          }`}
                      >
                        {f}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="mt-8 rounded-xl border border-sand/30 bg-white p-6 text-center shadow-inner">
                  <div className="flex items-center justify-between gap-3">
                    <span className="text-left font-mono text-xs uppercase tracking-widest text-muted-text">
                      Estimated Investment
                    </span>
                    <div className="inline-flex rounded-lg border border-pale-sand p-1" aria-label="Estimate currency">
                      {(["KES", "USD"] as const).map((unit) => (
                        <button
                          key={unit}
                          type="button"
                          onClick={() => setEstimateCurrency(unit)}
                          aria-pressed={estimateCurrency === unit}
                          className={`rounded-md px-3 py-1 text-xs font-semibold transition-colors ${estimateCurrency === unit ? "bg-deep-navy text-white" : "text-charcoal hover:bg-pale-sand/50"}`}
                        >
                          {unit === "USD" ? "$ USD" : "KES"}
                        </button>
                      ))}
                    </div>
                  </div>
                  <p className="font-display mt-2 text-2xl font-bold text-deep-navy sm:text-3xl">
                    {estimateCurrency === "KES"
                      ? `KES ${formatKes(estimate[0])} – ${formatKes(estimate[1])}`
                      : `$${Math.round(estimate[0] / USD_TO_KES_ESTIMATE_RATE).toLocaleString("en-US")} – $${Math.round(estimate[1] / USD_TO_KES_ESTIMATE_RATE).toLocaleString("en-US")}`}
                  </p>
                  {estimateCurrency === "USD" && (
                    <p className="font-body mt-2 text-xs text-muted-text">Approximate conversion at KES 130 per USD.</p>
                  )}
                </div>
              </div>
            </ScrollReveal>
          </div>
        </div>
      </section>

      {/* ===================== CONSULTATION FORM ============================ */}
      <section id="consultation" className="bg-warm-white py-24 px-6 lg:px-12 border-t border-pale-sand/60">
        <div className="mx-auto max-w-4xl">
          <ScrollReveal>
            <div className="text-center mb-12">
              <span className="font-body text-xs font-semibold uppercase tracking-[0.16em] text-sand block mb-2">
                Get In Touch
              </span>
              <h2 className="font-display text-4xl font-semibold text-deep-navy">
                Book a Diaspora Consultation
              </h2>
              <p className="font-body mt-3 text-base text-muted-text">
                Scheduled around your time zone. We will discuss your vision, land, and budget.
              </p>
            </div>
          </ScrollReveal>

          <div className="rounded-2xl border border-pale-sand/60 bg-white p-8 sm:p-12 shadow-xl">
            {formStatus === "success" ? (
              <div className="py-12 text-center space-y-4">
                <div className="mx-auto w-14 h-14 bg-sand rounded-full flex items-center justify-center mb-4">
                  <CheckCircle2 className="w-8 h-8 text-deep-navy" />
                </div>
                <h3 className="font-display text-3xl font-semibold text-deep-navy">Consultation Request Logged!</h3>
                <p className="font-mono text-sm text-sand font-semibold">Reference ID: {submittedRef}</p>
                <p className="font-body text-base text-charcoal max-w-md mx-auto leading-relaxed">
                  Thank you for reaching out. Our diaspora representative will contact you via your preferred method within 24 hours.
                </p>
                <button
                  onClick={() => setFormStatus("idle")}
                  className="mt-6 px-8 py-3 bg-sand text-deep-navy rounded-full font-body text-sm font-semibold hover:bg-pale-sand transition-colors inline-block"
                >
                  Submit Another Request
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="grid gap-6 sm:grid-cols-2">
                <div>
                  <label className="font-body block text-xs font-semibold uppercase tracking-wider text-deep-navy mb-2">
                    Full Name
                  </label>
                  <input
                    name="fullName"
                    type="text"
                    className="w-full rounded-xl border border-pale-sand bg-warm-white px-4 py-3 text-base text-deep-navy outline-none focus:border-sand transition-colors"
                    placeholder="e.g. Jane Wanjiru"
                  />
                </div>

                <div>
                  <label className="font-body block text-xs font-semibold uppercase tracking-wider text-deep-navy mb-2">
                    Email Address
                  </label>
                  <input
                    name="email"
                    type="email"
                    className="w-full rounded-xl border border-pale-sand bg-warm-white px-4 py-3 text-base text-deep-navy outline-none focus:border-sand transition-colors"
                    placeholder="jane@example.com"
                  />
                </div>

                <div>
                  <label className="font-body block text-xs font-semibold uppercase tracking-wider text-deep-navy mb-2">
                    Phone / WhatsApp
                  </label>
                  <input
                    name="phone"
                    type="tel"
                    className="w-full rounded-xl border border-pale-sand bg-warm-white px-4 py-3 text-base text-deep-navy outline-none focus:border-sand transition-colors"
                    placeholder="+44 7123 456789"
                  />
                </div>

                <p className="sm:col-span-2 -mt-3 text-xs text-muted-text">Provide an email address or phone number so we can get back to you.</p>

                <div>
                  <label className="font-body block text-xs font-semibold uppercase tracking-wider text-deep-navy mb-2">
                    Country of Residence
                  </label>
                  <input
                    name="country"
                    type="text"
                    className="w-full rounded-xl border border-pale-sand bg-warm-white px-4 py-3 text-base text-deep-navy outline-none focus:border-sand transition-colors"
                    placeholder="e.g. United Kingdom / USA"
                  />
                </div>

                <div>
                  <label className="font-body block text-xs font-semibold uppercase tracking-wider text-deep-navy mb-2">
                    Land Ownership Status
                  </label>
                  <select
                    name="landStatus"
                    className="w-full rounded-xl border border-pale-sand bg-warm-white px-4 py-3 text-base text-deep-navy outline-none focus:border-sand transition-colors cursor-pointer"
                  >
                    <option value="Already Own Land">I already own land</option>
                    <option value="Searching For Land">Searching for land</option>
                    <option value="Land Identified">Land identified, needs verification</option>
                  </select>
                </div>

                <div>
                  <label className="font-body block text-xs font-semibold uppercase tracking-wider text-deep-navy mb-2">
                    Currency
                  </label>
                  <select
                    value={currency}
                    onChange={(e) => setCurrency(e.target.value as "USD" | "KES")}
                    className="w-full rounded-xl border border-pale-sand bg-warm-white px-4 py-3 text-base text-deep-navy outline-none focus:border-sand transition-colors cursor-pointer"
                  >
                    <option value="USD">USD ($)</option>
                    <option value="KES">KES (Kenyan Shilling)</option>
                  </select>
                </div>

                <div>
                  <label className="font-body block text-xs font-semibold uppercase tracking-wider text-deep-navy mb-2">
                    Estimated Budget Range
                  </label>
                  {!useCustomBudget ? (
                    <select
                      name="budgetRange"
                      onChange={(e) => {
                        if (e.target.value === "custom") {
                          setUseCustomBudget(true);
                        }
                      }}
                      className="w-full rounded-xl border border-pale-sand bg-warm-white px-4 py-3 text-base text-deep-navy outline-none focus:border-sand transition-colors cursor-pointer"
                    >
                      <option value="">Select range</option>
                      {currency === "USD" ? (
                        <>
                          <option value="Under $5,000">Under $5,000</option>
                          <option value="$5,000 - $10,000">$5,000 – $10,000</option>
                          <option value="$10,000 - $25,000">$10,000 – $25,000</option>
                          <option value="$25,000 - $50,000">$25,000 – $50,000</option>
                          <option value="$50,000 - $100,000">$50,000 – $100,000</option>
                          <option value="$100,000+">$100,000+</option>
                          <option value="custom">Custom range</option>
                        </>
                      ) : (
                        <>
                          <option value="Under KES 500k">Under KES 500k</option>
                          <option value="KES 500k - 1M">KES 500k – 1M</option>
                          <option value="KES 1M - 5M">KES 1M – 5M</option>
                          <option value="KES 5M - 10M">KES 5M – 10M</option>
                          <option value="KES 10M - 20M">KES 10M – 20M</option>
                          <option value="KES 20M - 50M">KES 20M – 50M</option>
                          <option value="KES 50M+">KES 50M+</option>
                          <option value="custom">Custom range</option>
                        </>
                      )}
                    </select>
                  ) : (
                    <div>
                      <input
                        type="text"
                        name="budgetRange"
                        value={customBudget}
                        onChange={(e) => setCustomBudget(e.target.value)}
                        placeholder={`Enter your budget range in ${currency}`}
                        className="w-full rounded-xl border border-pale-sand bg-warm-white px-4 py-3 text-base text-deep-navy outline-none focus:border-sand transition-colors"
                      />
                      <button
                        type="button"
                        onClick={() => {
                          setUseCustomBudget(false);
                          setCustomBudget("");
                        }}
                        className="mt-2 text-xs text-sand hover:underline"
                      >
                        Back to preset ranges
                      </button>
                    </div>
                  )}
                </div>

                <div>
                  <label className="font-body block text-xs font-semibold uppercase tracking-wider text-deep-navy mb-2">
                    Project Stage
                  </label>
                  <select
                    name="projectStage"
                    className="w-full rounded-xl border border-pale-sand bg-warm-white px-4 py-3 text-base text-deep-navy outline-none focus:border-sand transition-colors cursor-pointer"
                  >
                    <option value="Just Exploring">Just exploring options</option>
                    <option value="Ready to Start">Ready to start in 1–3 months</option>
                    <option value="Ongoing Build Issue">Already building, need intervention</option>
                  </select>
                </div>

                <div>
                  <label className="font-body block text-xs font-semibold uppercase tracking-wider text-deep-navy mb-2">
                    Preferred Contact Method
                  </label>
                  <select
                    name="preferredContact"
                    className="w-full rounded-xl border border-pale-sand bg-warm-white px-4 py-3 text-base text-deep-navy outline-none focus:border-sand transition-colors cursor-pointer"
                  >
                    <option value="Video Call (Zoom/Google Meet)">Video Call (Zoom/Google Meet)</option>
                    <option value="WhatsApp Call/Chat">WhatsApp</option>
                    <option value="Phone Call">Phone Call</option>
                    <option value="Email">Email</option>
                  </select>
                </div>

                <div className="sm:col-span-2">
                  <label className="font-body block text-xs font-semibold uppercase tracking-wider text-deep-navy mb-2">
                    Project Details & Requirements
                  </label>
                  <textarea
                    required
                    name="message"
                    rows={4}
                    className="w-full rounded-xl border border-pale-sand bg-warm-white px-4 py-3 text-base text-deep-navy outline-none focus:border-sand transition-colors resize-none"
                    placeholder="Tell us about your plot size, location, preferred bedrooms, and timelines..."
                  />
                </div>

                {formStatus === "error" && (
                  <div className="sm:col-span-2 text-red-600 font-body text-sm">
                    An error occurred while submitting your message. Please try again or email us directly.
                  </div>
                )}

                <div className="sm:col-span-2">
                  <button
                    type="submit"
                    disabled={formStatus === "submitting"}
                    className="w-full sm:w-auto px-10 py-4 bg-sand text-deep-navy rounded-full font-body text-base font-semibold hover:bg-pale-sand transition-all duration-300 shadow-md disabled:opacity-50 cursor-pointer"
                  >
                    {formStatus === "submitting" ? "Submitting Request..." : "Book a Consultation"}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      </section>

      {/* =============================== FAQ ================================ */}
      <section className="bg-deep-navy py-24 px-6 lg:px-12 text-warm-white">
        <div className="mx-auto max-w-3xl">
          <ScrollReveal>
            <span className="font-body text-xs font-semibold uppercase tracking-[0.16em] text-sand block mb-2">
              Clarifications
            </span>
            <h2 className="font-display text-4xl font-semibold">
              Frequently Asked Questions
            </h2>
          </ScrollReveal>

          <div className="mt-12 border-t border-sand/20">
            {faqs.map((item, i) => (
              <FaqRow
                key={item.q}
                index={i}
                item={item}
                isOpen={openFaq === i}
                onToggle={() => setOpenFaq(openFaq === i ? null : i)}
              />
            ))}
          </div>
        </div>
      </section>

      {/* Global CTA Band */}
      <CTABand
        headline="Have Questions About Building in Kenya?"
        subline="Schedule a consultation with our diaspora project director."
        primaryCta={{ label: "Book a Consultation", href: "#consultation" }}
        secondaryCta={{ label: "Chat on WhatsApp", href: "https://wa.me/254727116659?text=Hello%20Kwing%20Systems%2C%20I%20would%20like%20to%20enquire%20about%20your%20diaspora%20building%20services." }}
      />
      </main>
    </PublicLayout>
  );
}
