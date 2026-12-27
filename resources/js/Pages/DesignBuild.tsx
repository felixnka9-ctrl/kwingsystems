import { Link } from "@inertiajs/react";
import ScrollReveal from "../Components/ScrollReveal";
import BackButton from "../Components/BackButton";
import CTABand from "../Components/CTABand";
import PublicLayout from "../Layouts/PublicLayout";
import { CheckCircle2, ShieldCheck, Clock, Award, Layers, Sparkles, Building2, Ruler, FileText, Wrench } from "lucide-react";

const whyDesignBuildPoints = [
  {
    icon: ShieldCheck,
    title: "Single-Point Accountability",
    description:
      "Instead of juggling separate contracts with an architect, structural engineer, and contractor, you sign one unified contract with Kwing Systems. We take total ownership of design fidelity, budget, and construction execution.",
  },
  {
    icon: Clock,
    title: "Delivered 25% – 30% Faster",
    description:
      "Because architectural planning and construction engineering happen concurrently under one roof, long procurement delays and back-and-forth redesigns are eliminated.",
  },
  {
    icon: FileText,
    title: "Guaranteed Cost Certainty",
    description:
      "Traditional projects suffer from budget inflation when contractors discover architectural plans exceed reality. Our line-item Bill of Quantities (BoQ) is fixed before breaking ground.",
  },
  {
    icon: Sparkles,
    title: "Zero Conflict or Blame-Shifting",
    description:
      "When issues arise on-site in traditional setups, architects blame contractors and contractors blame architects. At Kwing Systems, our designers and master builders work side-by-side every single day.",
  },
];

const whyChooseUsPoints = [
  {
    number: "01",
    title: "15+ Years Coastal & Regional Expertise",
    text: "Deep mastery of Kenyan coastal soil mechanics, saline corrosion resistance, tropical ventilation, and local planning regulations in Mombasa, Kilifi, Kwale, and inland regions.",
  },
  {
    number: "02",
    title: "Registered Architects & Structural Engineers",
    text: "Our team comprises board-certified professionals registered with BORAQS and EBK. Every foundation calculation and structural beam undergoes multi-tier peer verification.",
  },
  {
    number: "03",
    title: "Transparent Line-Item Bill of Quantities",
    text: "We provide complete transparency on material costs, structural steel ratios, concrete grades, and labor rates. No hidden markups or vague line items.",
  },
  {
    number: "04",
    title: "Digital Milestone & Live Remote Tracking",
    text: "Access real-time HD video logs, drone walkthroughs, and weekly photographic progress reports whether you are based locally in Kenya or living in the Diaspora.",
  },
];

const approachSteps = [
  {
    step: "01",
    phase: "Discovery & Feasibility",
    title: "Land Evaluation & Project Brief",
    text: "We conduct physical land site visits, soil testing, boundary surveys, and topographical mapping. We align your vision with budget, local zoning, and space planning requirements.",
    icon: Ruler,
  },
  {
    step: "02",
    phase: "Architectural & Engineering Design",
    title: "3D Visualisation & Structural Engineering",
    text: "Our architects produce immersive 3D renderings, floor plans, and elevation details, while our structural engineers optimize reinforcement schedules for maximum strength and cost-efficiency.",
    icon: Building2,
  },
  {
    step: "03",
    phase: "Permitting & Fixed BoQ",
    title: "NCA, NEMA & County Approvals",
    text: "We handle all statutory approvals including County architectural clearance, NEMA environmental reports, and NCA site registration, accompanied by your fixed itemized contract.",
    icon: FileText,
  },
  {
    step: "04",
    phase: "Precision Construction",
    title: "On-Site Build & Quality Control",
    text: "Site excavation, foundation casting, masonry, structural roofing, MEP services (mechanical, electrical, plumbing), and bespoke interior finishes executed by verified master craftsmen.",
    icon: Wrench,
  },
  {
    step: "05",
    phase: "Inspection & Handover",
    title: "Commissioning & Key Delivery",
    text: "Rigorous quality sign-offs, pressure testing of utilities, final walkthrough, and official key handover alongside as-built drawings, warranties, and compliance certificates.",
    icon: CheckCircle2,
  },
];

const commitments = [
  {
    title: "Fixed Price Guarantee",
    desc: "Your contract BoQ price is locked. Cost variances only occur if you explicitly request design modifications.",
  },
  {
    title: "On-Time Completion Assurance",
    desc: "Strict project schedule milestones backed by dedicated site management and continuous resource allocation.",
  },
  {
    title: "10-Year Structural Warranty",
    desc: "We stand firmly behind our engineering. All structural elements carry long-term warranties for ultimate peace of mind.",
  },
  {
    title: "Post-Handover Aftercare",
    desc: "Comprehensive 12-month defect liability period and ongoing facility management assistance post-occupancy.",
  },
];

export default function DesignBuildPage() {
  return (
    <PublicLayout>
      <main className="font-body bg-warm-white text-deep-navy antialiased min-h-screen">
      {/* ============================= HERO SECTION ============================= */}
      <section className="relative overflow-hidden border-b border-sand/20 bg-deep-navy pt-8 pb-10 text-warm-white sm:pt-14 sm:pb-16 lg:py-20">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(210,184,150,0.16),transparent_38%),linear-gradient(110deg,rgba(18,26,45,1),rgba(18,26,45,0.92))]" />
        <div className="relative mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-12">
          <BackButton href="/" label="Back to Home" variant="white" />

          <div className="mt-3 sm:mt-6 max-w-4xl">
            <div className="inline-flex items-center gap-2 rounded-full border border-sand/30 bg-sand/10 px-2.5 py-0.5 sm:px-4 sm:py-1.5 text-[10px] sm:text-xs uppercase tracking-[0.16em] text-sand font-semibold mb-2 sm:mb-6">
              Turnkey Architectural & Construction Solution
            </div>

            <h1 className="font-display text-xl sm:text-[clamp(36px,4.5vw,64px)] font-semibold leading-tight sm:leading-[1.08] text-warm-white">
              Design & Build Architecture —
              <span className="block text-sand">From Initial Sketch to Key Handover.</span>
            </h1>

            <p className="font-body mt-2 sm:mt-6 max-w-2xl text-sm sm:text-lg leading-snug sm:leading-relaxed text-pale-sand">
              Kwing Systems integrates visionary architectural design, rigorous structural engineering, and precision construction into one seamless workflow. Experience complete cost certainty, zero blame-shifting, and uncompromised build quality.
            </p>

            <div className="mt-4 sm:mt-10 flex flex-wrap gap-2 sm:gap-4">
              <a
                href="#why-design-build"
                className="px-4 py-2 sm:px-8 sm:py-4 bg-sand text-deep-navy rounded-full font-body text-xs sm:text-base font-semibold hover:bg-pale-sand transition-all duration-300 shadow-lg"
              >
                Discover Why Design+Build
              </a>
              <Link
                href="/contact"
                className="px-4 py-2 sm:px-8 sm:py-4 border border-sand/40 text-warm-white rounded-full font-body text-xs sm:text-base font-medium hover:border-sand hover:text-sand transition-all duration-300"
              >
                Schedule Consultation
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* ============================= INTRODUCTORY SECTION ============================= */}
      <section className="py-20 px-6 lg:px-12 bg-warm-white border-b border-pale-sand/50">
        <div className="mx-auto max-w-[1440px]">
          <div className="grid gap-12 lg:grid-cols-2 lg:items-center">
            <ScrollReveal>
              <div>
                <span className="font-body text-xs font-semibold uppercase tracking-[0.16em] text-sand block mb-2">
                  What is Design & Build?
                </span>
                <h2 className="font-display text-3xl sm:text-4xl font-semibold text-deep-navy leading-tight">
                  One Unified Master Plan. One Master Builder.
                </h2>
                <p className="font-body mt-6 text-base text-charcoal leading-relaxed">
                  In traditional construction, clients hire an architect to draw plans, then independently bid out those plans to contractors. This fragmented process creates a disconnect between creative vision and financial reality — frequently resulting in budget blowouts, redesign delays, and hostile disputes when drawings prove impractical on site.
                </p>
                <p className="font-body mt-4 text-base text-charcoal leading-relaxed">
                  <strong>The Design & Build model changes everything.</strong> At Kwing Systems, our architects, structural engineers, cost estimators, and site superintendents work together under one roof. Your project is designed with real-time construction costing, ensuring your dream building fits your budget perfectly from day one.
                </p>
              </div>
            </ScrollReveal>

            <ScrollReveal>
              <div className="relative rounded-2xl overflow-hidden shadow-2xl bg-deep-navy p-8 border border-sand/20 text-warm-white">
                <h3 className="font-display text-2xl font-semibold text-sand mb-4">
                  The Kwing Advantage at a Glance
                </h3>
                <ul className="space-y-4 font-body text-sm">
                  <li className="flex items-start gap-3 border-b border-white/10 pb-3">
                    <CheckCircle2 className="w-5 h-5 text-sand shrink-0 mt-0.5" />
                    <span><strong>1 Contract, 1 Point of Contact:</strong> Direct access to senior project directors throughout the entire build.</span>
                  </li>
                  <li className="flex items-start gap-3 border-b border-white/10 pb-3">
                    <CheckCircle2 className="w-5 h-5 text-sand shrink-0 mt-0.5" />
                    <span><strong>Fixed Cost Guarantee:</strong> Detailed line-item BoQ provided and locked prior to site mobilization.</span>
                  </li>
                  <li className="flex items-start gap-3 border-b border-white/10 pb-3">
                    <CheckCircle2 className="w-5 h-5 text-sand shrink-0 mt-0.5" />
                    <span><strong>Full Permitting Support:</strong> County approvals, NEMA compliance, and NCA site certification managed seamlessly.</span>
                  </li>
                  <li className="flex items-start gap-3">
                    <CheckCircle2 className="w-5 h-5 text-sand shrink-0 mt-0.5" />
                    <span><strong>Turnkey Delivery:</strong> From raw land survey to final interior fixture installation and key handover.</span>
                  </li>
                </ul>
              </div>
            </ScrollReveal>
          </div>
        </div>
      </section>

      {/* ============================= WHY DESIGN & BUILD ============================= */}
      <section id="why-design-build" className="py-24 px-6 lg:px-12 bg-deep-navy text-warm-white border-t border-sand/20">
        <div className="mx-auto max-w-[1440px]">
          <ScrollReveal>
            <div className="max-w-3xl mb-16">
              <span className="font-body text-xs font-semibold uppercase tracking-[0.16em] text-sand block mb-2">
                Core Benefits
              </span>
              <h2 className="font-display text-3xl sm:text-5xl font-semibold text-warm-white">
                Why Choose Design & Build Over Traditional Methods?
              </h2>
              <p className="font-body mt-4 text-base text-pale-sand">
                Eliminate the anxiety, unexpected costs, and delays inherent in conventional multi-party construction.
              </p>
            </div>
          </ScrollReveal>

          <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
            {whyDesignBuildPoints.map((pt, idx) => {
              const Icon = pt.icon;
              return (
                <ScrollReveal key={idx}>
                  <div className="h-full rounded-2xl bg-charcoal p-8 border border-sand/20 shadow-lg hover:border-sand/50 transition-all duration-300 flex flex-col justify-between">
                    <div>
                      <div className="w-12 h-12 rounded-xl bg-sand/15 flex items-center justify-center text-sand mb-6">
                        <Icon className="w-6 h-6 text-sand" />
                      </div>
                      <h3 className="font-display text-xl font-semibold text-warm-white mb-3">
                        {pt.title}
                      </h3>
                      <p className="font-body text-sm leading-relaxed text-pale-sand">
                        {pt.description}
                      </p>
                    </div>
                  </div>
                </ScrollReveal>
              );
            })}
          </div>
        </div>
      </section>

      {/* ============================= WHY CHOOSE KWING SYSTEMS ============================= */}
      <section className="py-24 px-6 lg:px-12 bg-warm-white text-deep-navy border-t border-pale-sand/50">
        <div className="mx-auto max-w-[1440px]">
          <ScrollReveal>
            <div className="max-w-3xl mb-16">
              <span className="font-body text-xs font-semibold uppercase tracking-[0.16em] text-deep-navy block mb-2">
                Why Kwing Systems
              </span>
              <h2 className="font-display text-3xl sm:text-5xl font-semibold">
                Why Partner With Us For Your Build?
              </h2>
              <p className="font-body mt-4 text-base text-charcoal">
                We combine architectural sophistication with engineering discipline to build structures that endure.
              </p>
            </div>
          </ScrollReveal>

          <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
            {whyChooseUsPoints.map((item) => (
              <ScrollReveal key={item.number}>
                <div className="h-full rounded-2xl bg-charcoal p-8 border border-sand/20 shadow-lg hover:border-sand/50 transition-all duration-300">
                  <span className="font-mono text-2xl font-bold text-sand block mb-4">
                    {item.number}
                  </span>
                  <h3 className="font-display text-xl font-semibold text-warm-white mb-3">
                    {item.title}
                  </h3>
                  <p className="font-body text-sm leading-relaxed text-pale-sand">
                    {item.text}
                  </p>
                </div>
              </ScrollReveal>
            ))}
          </div>
        </div>
      </section>

      {/* ============================= OUR APPROACH ============================= */}
      <section className="py-24 px-6 lg:px-12 bg-deep-navy text-warm-white border-t border-sand/20">
        <div className="mx-auto max-w-5xl">
          <ScrollReveal>
            <div className="max-w-2xl mb-16">
              <span className="font-body text-xs font-semibold uppercase tracking-[0.16em] text-sand block mb-2">
                Methodology
              </span>
              <h2 className="font-display text-3xl sm:text-5xl font-semibold text-warm-white">
                Our 5-Stage Design & Build Approach
              </h2>
              <p className="font-body mt-4 text-base text-pale-sand">
                A structured, transparent roadmap from conceptual draft to move-in readiness.
              </p>
            </div>
          </ScrollReveal>

          <div className="space-y-12">
            {approachSteps.map((step, idx) => {
              const Icon = step.icon;
              return (
                <ScrollReveal key={step.step}>
                  <div className="flex flex-col md:flex-row gap-6 p-8 rounded-2xl bg-charcoal border border-sand/20 hover:border-sand/50 transition-all text-warm-white">
                    <div className="flex items-center gap-4 md:flex-col md:items-center shrink-0">
                      <div className="w-14 h-14 rounded-full bg-sand text-deep-navy font-display text-lg font-bold flex items-center justify-center shadow-md">
                        {step.step}
                      </div>
                    </div>

                    <div className="space-y-2 flex-1">
                      <div className="flex items-center gap-2 text-xs uppercase font-bold text-sand tracking-wider font-mono">
                        <Icon className="w-4 h-4" />
                        <span>{step.phase}</span>
                      </div>
                      <h3 className="font-display text-2xl font-semibold text-warm-white">
                        {step.title}
                      </h3>
                      <p className="font-body text-sm leading-relaxed text-pale-sand max-w-3xl">
                        {step.text}
                      </p>
                    </div>
                  </div>
                </ScrollReveal>
              );
            })}
          </div>
        </div>
      </section>

      {/* ============================= OUR COMMITMENT ============================= */}
      <section className="py-24 px-6 lg:px-12 bg-warm-white text-deep-navy border-t border-pale-sand/50">
        <div className="mx-auto max-w-[1440px]">
          <ScrollReveal>
            <div className="text-center max-w-3xl mx-auto mb-16">
              <span className="font-body text-xs font-semibold uppercase tracking-[0.16em] text-deep-navy block mb-2">
                Uncompromising Standards
              </span>
              <h2 className="font-display text-3xl sm:text-5xl font-semibold text-deep-navy">
                Our Commitment To You
              </h2>
              <p className="font-body mt-4 text-base text-charcoal">
                Every project we undertake is governed by strict commitments to protect your financial and structural investment.
              </p>
            </div>
          </ScrollReveal>

          <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
            {commitments.map((c, i) => (
              <ScrollReveal key={i}>
                <div className="h-full rounded-2xl bg-charcoal p-8 border border-sand/20 shadow-lg text-center hover:border-sand/50 transition-all duration-300">
                  <div className="w-12 h-12 rounded-full bg-sand/15 mx-auto flex items-center justify-center text-sand mb-4">
                    <CheckCircle2 className="w-6 h-6 text-sand" />
                  </div>
                  <h3 className="font-display text-xl font-semibold text-warm-white mb-2">
                    {c.title}
                  </h3>
                  <p className="font-body text-sm text-pale-sand leading-relaxed">
                    {c.desc}
                  </p>
                </div>
              </ScrollReveal>
            ))}
          </div>
        </div>
      </section>

      {/* ============================= CTA BAND ============================= */}
      <CTABand
        headline="Ready to Bring Your Design & Build Vision to Life?"
        subline="Speak directly with our principal architects and project directors. We provide free initial consultations and site evaluations."
        primaryCta={{ label: "Book Free Consultation", href: "/contact" }}
        secondaryCta={{ label: "Chat on WhatsApp", href: "https://wa.me/254727116659?text=Hello%20Kwing%20Systems%2C%20I%20would%20like%20to%20enquire%20about%20your%20design%20and%20construction%20services." }}
      />
      </main>
    </PublicLayout>
  );
}

