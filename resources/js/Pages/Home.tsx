import { Link } from '@inertiajs/react';
import Counter from '../Components/Counter';
import ContentSkeleton, { SkeletonBlock } from '../Components/ContentSkeleton';
import NewHeroSection from '../Components/NewHeroSection';
import TestimonialCarousel from '../Components/TestimonialCarousel';
import PublicLayout from '../Layouts/PublicLayout';
import { Partner, Project, Service, Testimonial } from '../types/models';

const ICONS = [
    <svg key="1" width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="#D2B896" strokeWidth="1" className="transition-transform duration-300 group-hover:scale-110"><path d="m16.24 7.76-1.804 5.411a2 2 0 0 1-1.265 1.265L7.76 16.24l1.804-5.411a2 2 0 0 1 1.265-1.265z" /><circle cx="12" cy="12" r="10" /></svg>,
    <svg key="2" width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="#D2B896" strokeWidth="1" className="transition-transform duration-300 group-hover:scale-110"><rect x="3" y="3" width="7" height="7" /><rect x="14" y="3" width="7" height="7" /><rect x="14" y="14" width="7" height="7" /><rect x="3" y="14" width="7" height="7" /></svg>,
    <svg key="3" width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="#D2B896" strokeWidth="1" className="transition-transform duration-300 group-hover:scale-110"><path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z" /><polyline points="7.5 4.21 12 6.81 16.5 4.21" /><polyline points="7.5 19.79 7.5 14.6 3 12" /><polyline points="21 12 16.5 14.6 16.5 19.79" /><polyline points="3.27 6.96 12 12.01 20.73 6.96" /><line x1="12" y1="22.08" x2="12" y2="12" /></svg>,
    <svg key="4" width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="#D2B896" strokeWidth="1" className="transition-transform duration-300 group-hover:scale-110"><rect width="8" height="4" x="8" y="2" rx="1" /><path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2" /><path d="m9 14 2 2 4-4" /></svg>,
    <svg key="5" width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="#D2B896" strokeWidth="1" className="transition-transform duration-300 group-hover:scale-110"><path d="M14.106 5.553a2 2 0 0 0 1.788 0l3.659-1.83A1 1 0 0 1 21 4.619v12.764a1 1 0 0 1-.553.894l-4.553 2.277a2 2 0 0 1-1.788 0l-4.212-2.106a2 2 0 0 0-1.788 0l-3.659 1.83A1 1 0 0 1 3 19.381V6.618a1 1 0 0 1 .553-.894l4.553-2.277a2 2 0 0 0 1.788 0z" /><path d="M15 5.764v15" /><path d="M9 3.236v15" /></svg>,
    <svg key="6" width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="#D2B896" strokeWidth="1" className="transition-transform duration-300 group-hover:scale-110"><path d="M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z" /><path d="m3.3 7 8.7 5 8.7-5" /><path d="M12 22V12" /></svg>,
];

type HomeProps = {
    projects: Project[];
    services: Service[];
    testimonials: Testimonial[];
    partners: Partner[];
    careersEnabled?: boolean;
    projectsAvailable?: boolean;
    testimonialsAvailable?: boolean;
    partnersAvailable?: boolean;
};

export default function Home({
    projects = [],
    services = [],
    testimonials = [],
    partners = [],
    careersEnabled = false,
    projectsAvailable = true,
    testimonialsAvailable = true,
    partnersAvailable = true,
}: HomeProps) {
    return (
        <PublicLayout careersEnabled={careersEnabled}>
            <NewHeroSection />

            <section id="stats" className="bg-warm-white px-4 py-16 lg:px-12">
                <div className="mx-auto max-w-[1440px]">
                    <div className="grid grid-cols-2 gap-8 md:grid-cols-4 lg:gap-12">
                        <div className="text-center">
                            <span className="font-display text-[clamp(32px,6vw,72px)] font-bold leading-none tracking-[-0.02em] text-deep-navy">
                                <Counter target={20} suffix="+" />
                            </span>
                            <p className="mt-3 font-body text-sm font-medium text-charcoal lg:mt-4 lg:text-base">Projects Completed</p>
                        </div>
                        <div className="text-center">
                            <span className="font-display text-[clamp(32px,6vw,72px)] font-bold leading-none tracking-[-0.02em] text-deep-navy">
                                <Counter target={15} suffix="+" />
                            </span>
                            <p className="mt-3 font-body text-sm font-medium text-charcoal lg:mt-4 lg:text-base">Years Active</p>
                        </div>
                        <div className="text-center">
                            <span className="font-display text-[clamp(32px,6vw,72px)] font-bold leading-none tracking-[-0.02em] text-deep-navy">
                                <Counter target={5} suffix="+" />
                            </span>
                            <p className="mt-3 font-body text-sm font-medium text-charcoal lg:mt-4 lg:text-base">Service Disciplines</p>
                        </div>
                        <div className="text-center">
                            <span className="font-display text-[clamp(28px,5vw,64px)] font-bold leading-none tracking-[-0.02em] text-sand">Mombasa</span>
                            <p className="mt-3 font-body text-sm font-medium text-charcoal lg:mt-4 lg:text-base">Coast &amp; Beyond</p>
                        </div>
                    </div>
                </div>
            </section>

            <section id="vision-mission" className="bg-warm-white px-6 py-16 lg:px-12 lg:py-20">
                <div className="mx-auto grid max-w-[1440px] grid-cols-1 gap-10 lg:grid-cols-2 lg:gap-16">
                    <div className="fade-up border-l-2 border-sand pl-6 lg:pl-8">
                        <span className="font-body text-xs uppercase tracking-[0.16em] text-sand">Our Vision</span>
                        <p className="mt-4 font-display text-2xl leading-snug text-deep-navy sm:text-3xl">
                            “To be the region&apos;s most trusted partner in turning real estate visions into high-performing, landmark assets.”
                        </p>
                    </div>
                    <div className="fade-up border-l-2 border-sand pl-6 lg:pl-8">
                        <span className="font-body text-xs uppercase tracking-[0.16em] text-sand">Our Mission</span>
                        <p className="mt-4 font-display text-2xl leading-snug text-deep-navy sm:text-3xl">
                            “To maximize real estate investments in East Africa by blending superior design and construction quality with accelerated timelines, smart cost-saving, and single-source accountability.”
                        </p>
                    </div>
                </div>
            </section>

            <section id="projects" className="bg-deep-navy px-6 py-24 lg:px-12 lg:py-32">
                <div className="mx-auto max-w-[1440px]">
                    <div className="fade-up mb-12 flex flex-col lg:flex-row lg:items-end lg:justify-between">
                        <div>
                            <h2 className="font-display text-[clamp(42px,5vw,72px)] leading-tight text-warm-white">Selected Work</h2>
                            <p className="mt-4 max-w-lg font-body text-base text-pale-sand">Residential, commercial, and hospitality projects across the Kenyan coast.</p>
                        </div>
                        <Link href="/projects" className="group mt-6 flex items-center gap-2 font-body text-sm font-medium text-sand hover:underline lg:mt-0">
                            View All Projects
                            <svg className="transition-transform group-hover:translate-x-1" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12h14" /><path d="m12 5 7 7-7 7" /></svg>
                        </Link>
                    </div>

                    <div className="fade-up grid grid-cols-1 gap-6 md:grid-cols-3">
                        {!projectsAvailable ? <ContentSkeleton count={3} className="text-warm-white md:col-span-3" /> : projects.map((project) => (
                            <a key={project.id} href={`/projects/${project.id}`} className="group block">
                                <div className="flex aspect-[4/3] items-center justify-center overflow-hidden rounded-lg bg-charcoal">
                                    <img
                                        src={project.image}
                                        alt={project.title}
                                        className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                                    />
                                </div>
                                <p className="mt-4 font-body text-lg font-medium text-warm-white transition-colors group-hover:text-sand">{project.title}</p>
                                <p className="mt-1 font-body text-sm text-pale-sand">{project.location}</p>
                            </a>
                        ))}
                    </div>
                </div>
            </section>

            <section id="services" className="bg-warm-white px-6 py-24 lg:px-12 lg:py-32">
                <div className="mx-auto max-w-[1440px]">
                    <div className="fade-up mb-16 flex flex-col lg:flex-row lg:items-end lg:justify-between">
                        <div>
                            <h2 className="font-display text-[clamp(42px,5vw,72px)] leading-tight text-charcoal">What We Do</h2>
                            <p className="mt-4 font-body text-base text-muted-text">Multiple disciplines. One unified team.</p>
                        </div>
                        <Link href="/services" className="group mt-6 flex items-center gap-2 font-body text-sm font-medium text-sand hover:underline lg:mt-0">
                            View All Services
                            <svg className="transition-transform group-hover:translate-x-1" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12h14" /><path d="m12 5 7 7-7 7" /></svg>
                        </Link>
                    </div>
                    <div className="fade-up grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
                        {services.map((service, index) => (
                            <a key={service.id} href="/services" className="group block rounded-lg border border-pale-sand/50 p-8 transition-all duration-300 hover:bg-pale-sand/30">
                                {ICONS[index % ICONS.length]}
                                <h3 className="mt-6 font-body text-xl font-medium text-charcoal">{service.title}</h3>
                                <p className="mt-2 line-clamp-2 font-body text-sm text-muted-text">{service.description}</p>
                            </a>
                        ))}
                    </div>
                </div>
            </section>

            <section id="why" className="px-6 py-24 lg:px-12 lg:py-32" style={{ backgroundColor: 'rgba(210,184,150,0.08)' }}>
                <div className="fade-up mx-auto grid max-w-[1440px] grid-cols-1 gap-12 lg:grid-cols-5 lg:gap-16">
                    <div className="lg:col-span-3">
                        <h2 className="font-display text-[clamp(42px,5vw,72px)] leading-tight text-deep-navy">Why Design+Build?</h2>
                        <div className="mt-8 max-w-xl space-y-6">
                            <p className="font-body text-base leading-relaxed text-charcoal">The traditional model separates architect and builder — and with that separation comes blame-shifting, budget overruns, and timeline delays. We&apos;ve eliminated the gap entirely.</p>
                            <p className="font-body text-base leading-relaxed text-charcoal">With Kwing Systems, you sign one contract. You have one point of accountability. From the first sketch to the final handover, every decision is made with full knowledge of both design intent and construction reality.</p>
                            <p className="font-body text-base leading-relaxed text-charcoal">The result: projects delivered 20-30% faster, with cost certainty you won&apos;t find in the traditional model.</p>
                        </div>

                        <div className="mt-10">
                            <h3 className="mb-6 font-display text-xl text-deep-navy">Our Process</h3>
                            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                                {['Brief & Feasibility', 'Concept Design', 'Design Development', 'NCA Approvals', 'Procurement', 'Construction', 'Handover & Aftercare'].map((step, index) => (
                                    <div key={index} className="flex items-start gap-3">
                                        <span className="font-display text-sm font-medium text-sand">{String(index + 1).padStart(2, '0')}</span>
                                        <span className="font-body text-sm text-charcoal">{step}</span>
                                    </div>
                                ))}
                            </div>
                        </div>

                        <a href="/process" className="group mt-8 inline-flex items-center gap-2 font-body text-sm font-medium text-sand hover:underline">
                            Learn About Our Process
                            <svg className="transition-transform group-hover:translate-x-1" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12h14" /><path d="m12 5 7 7-7 7" /></svg>
                        </a>
                    </div>
                    <div className="lg:col-span-2">
                        <div className="flex aspect-[3/4] items-center justify-center overflow-hidden rounded-lg bg-deep-navy/10">
                            <img src="/assets/images/project-4.jpg" alt="Design process detail" className="h-full w-full object-cover transition-transform duration-500 hover:scale-105" />
                        </div>
                    </div>
                </div>
            </section>

            {!testimonialsAvailable ? <section className="bg-deep-navy px-6 py-20"><ContentSkeleton count={1} className="mx-auto max-w-3xl text-white" /></section> : testimonials.length > 0 ? (
                <TestimonialCarousel testimonials={testimonials} />
            ) : (
                <section className="overflow-hidden bg-deep-navy px-4 py-12 sm:px-6 sm:py-24 lg:px-12 lg:py-32">
                    <div className="fade-up relative mx-auto max-w-4xl text-center">
                        <div className="relative mx-auto w-1/2 rounded-xl border-2 border-[#D2B896] bg-white p-2 shadow-[0_4px_16px_rgba(15,60,50,0.06)] sm:w-[66vw] sm:max-w-[520px] sm:rounded-[18px] sm:border-4 sm:p-6 lg:p-9">
                            <span className="absolute -top-1 left-3 font-serif text-lg leading-none text-[#0F6E56] opacity-25 sm:left-7 sm:text-[64px]">&ldquo;</span>
                            <blockquote className="mt-1 mb-2 font-serif text-[10px] leading-snug text-[#222220] sm:mt-2 sm:mb-5 sm:text-[17px] sm:leading-[1.6]">
                                Kwing Systems delivered our Nyali residence on time and on budget — something no other firm we&apos;ve worked with has managed. The single-contract model eliminated every headache.
                            </blockquote>
                            <div className="flex items-center gap-1.5 sm:gap-3">
                                <div className="h-[2px] w-4 bg-[#0F6E56] sm:w-[30px]" />
                                <div className="text-left">
                                    <p className="font-sans text-[10px] font-semibold text-[#1a1a18] sm:text-[14px]">Sarah Ochieng</p>
                                    <p className="font-sans text-[9px] text-[#6b6b66] sm:text-[12px]">Residential Client, Nyali</p>
                                </div>
                            </div>
                            <div className="absolute -bottom-1.5 left-5 h-3 w-3 rotate-45 rounded-br-[4px] border-b-2 border-r-2 border-[#D2B896] bg-white sm:-bottom-[14px] sm:left-[60px] sm:h-[26px] sm:w-[26px] sm:border-b-4 sm:border-r-4" />
                        </div>
                    </div>
                </section>
            )}

            {(!partnersAvailable || partners.length > 0) && <section className="overflow-hidden border-t border-pale-sand/40 bg-warm-white px-4 py-8 sm:px-6 sm:py-16 lg:px-12">
                <div className="fade-up mx-auto max-w-[1440px] text-center">
                    <p className="mb-3 font-body text-[10px] font-semibold uppercase tracking-[0.12em] text-sand sm:mb-8 sm:text-xs sm:tracking-[0.16em]">Trusted By Industry Leaders &amp; Partners</p>

                    <div className="relative w-full overflow-hidden py-1 sm:py-4">
                        {!partnersAvailable && (
                            <div aria-busy="true" aria-label="Loading partners" className="flex items-center justify-center gap-4 text-charcoal sm:gap-8">
                                {[0, 1, 2, 3].map((index) => (
                                    <SkeletonBlock key={index} className="h-5 w-14 sm:h-8 sm:w-24" />
                                ))}
                            </div>
                        )}
                        <div className="pointer-events-none absolute bottom-0 left-0 top-0 z-10 w-8 bg-gradient-to-r from-warm-white to-transparent sm:w-20" />
                        <div className="pointer-events-none absolute bottom-0 right-0 top-0 z-10 w-8 bg-gradient-to-l from-warm-white to-transparent sm:w-20" />

                        {partnersAvailable && <div className="flex w-max items-center space-x-6 animate-marquee sm:space-x-12 lg:space-x-20">
                            {[...partners, ...partners, ...partners].map((partner, index) => (
                                <div key={`${partner.id}-${index}`} className="flex shrink-0 items-center gap-2 sm:gap-4">
                                    {partner.logo_url && (
                                        <img src={partner.logo_url} alt={partner.name} className="h-[18px] w-auto object-contain opacity-70 transition-all duration-300 grayscale hover:opacity-100 hover:grayscale-0 sm:h-9" />
                                    )}
                                    <span className={`${index % 5 === 0 ? 'font-display font-bold tracking-tight' : index % 5 === 1 ? 'font-body font-light tracking-wide' : index % 5 === 2 ? 'font-display font-medium tracking-normal' : index % 5 === 3 ? 'font-body font-semibold tracking-tight' : 'font-display font-light tracking-wider'} cursor-default select-none text-xs text-charcoal/40 transition-all duration-300 hover:text-deep-navy sm:text-2xl`}>
                                        {partner.name}
                                    </span>
                                </div>
                            ))}
                        </div>}
                    </div>
                </div>
            </section>}

            <section id="contact" className="bg-sand px-4 py-10 sm:px-6 sm:py-20 lg:px-12">
                <div className="fade-up mx-auto max-w-[1440px] text-center">
                    <h2 className="font-display text-lg leading-tight text-deep-navy sm:text-[clamp(36px,5vw,64px)]">Ready to Build?</h2>
                    <p className="mx-auto mt-2 max-w-xl font-body text-xs text-charcoal sm:mt-4 sm:text-base">Let&apos;s discuss your project. We respond within 24 hours.</p>
                    <div className="mt-3 flex flex-row items-center justify-center gap-2 sm:mt-8 sm:gap-4">
                        <a href="tel:+254727116659" className="rounded-full border border-deep-navy px-4 py-1.5 font-body text-xs font-medium text-deep-navy transition-all duration-300 hover:bg-deep-navy hover:text-warm-white sm:px-8 sm:py-3 sm:text-sm">Call Us</a>
                        <a href="mailto:hello@kwingsystems.com" className="rounded-full bg-deep-navy px-4 py-1.5 font-body text-xs font-medium text-warm-white transition-all duration-300 hover:bg-charcoal sm:px-8 sm:py-3 sm:text-sm">Send Enquiry</a>
                    </div>
                    <div className="mt-2 space-y-0.5 sm:mt-6 sm:space-y-1">
                        <a href="tel:+254727116659" className="block font-body text-xs text-charcoal transition-colors hover:text-deep-navy sm:text-sm">+254 727 116 659</a>
                        <a href="mailto:hello@kwingsystems.com" className="block font-body text-xs text-charcoal transition-colors hover:text-deep-navy sm:text-sm">hello@kwingsystems.com</a>
                    </div>
                </div>
            </section>
        </PublicLayout>
    );
}
