import { ArrowRight, Building2, Calculator, ClipboardCheck, DraftingCompass, HardHat, MapPin, Monitor, Phone, Sofa, Timer, Layers } from 'lucide-react';
import { Link } from '@inertiajs/react';
import Counter from '../Components/Counter';
import NewHeroSection from '../Components/NewHeroSection';
import ScrollReveal from '../Components/ScrollReveal';
import TestimonialCarousel from '../Components/TestimonialCarousel';
import PublicLayout from '../Layouts/PublicLayout';
import FeaturedProjectGallery from '../Components/FeaturedProjectGallery';
import { Partner, Service, Testimonial } from '../types/models';

type HomeProps = {
    featuredProjectsUrl: string;
    services: Service[];
    testimonials: Testimonial[];
    partners: Partner[];
    careersEnabled?: boolean;
};

const serviceIcons = [DraftingCompass, Monitor, Sofa, HardHat, ClipboardCheck, Calculator, Building2];

export default function Home({
    featuredProjectsUrl,
    services = [],
    testimonials = [],
    partners = [],
    careersEnabled = false,
}: HomeProps) {
    return (
        <PublicLayout careersEnabled={careersEnabled}>
            <div className="landing-intro">
                <NewHeroSection />

                <nav aria-label="Services" className="landing-services relative mx-auto grid w-[94%] max-w-[1500px] grid-cols-2 rounded-2xl border border-white/25 bg-[#10141c] py-5 text-white sm:grid-cols-4 lg:grid-cols-7">
                    {services.slice(0, 7).map((service, index) => {
                        const Icon = serviceIcons[index % serviceIcons.length];
                        return (
                            <Link key={service.id} href="/services" className="flex flex-col items-center justify-start gap-3 px-2 py-2 text-center text-sm font-medium hover:text-sand">
                                <Icon className="text-[#f4bf70]" size={34} strokeWidth={1.45} />
                                {service.title}
                            </Link>
                        );
                    })}
                </nav>
            </div>

            <section id="projects" className="mx-auto grid max-w-[1580px] items-center gap-6 px-[3%] py-12 text-deep-navy lg:grid-cols-[1fr_3fr]">
                <ScrollReveal className="px-2">
                    <div>
                        <p className="landing-kicker">Our Projects</p>
                        <h2 className="mt-3 font-body text-[clamp(2rem,3vw,3.4rem)] font-semibold leading-[1.08] tracking-tight">Crafting Spaces That Inspire</h2>
                        <p className="my-5 leading-snug">Residential, commercial, and hospitality projects across the Kenyan coast.</p>
                        <Link href="/projects" className="landing-button">View All Projects <ArrowRight size={17} /></Link>
                    </div>
                </ScrollReveal>
                <ScrollReveal className="min-w-0">
                    <FeaturedProjectGallery url={featuredProjectsUrl} />
                </ScrollReveal>
            </section>

            <section id="vision-mission" className="landing-vision text-white">
                <div className="mx-auto grid max-w-[1580px] items-center gap-9 px-[4%] py-12 lg:grid-cols-[2fr_3fr]">
                    <ScrollReveal>
                        <div>
                            <div className="mb-5">
                                <span className="landing-kicker text-[#f4bf70]">Our Vision</span>
                                <p className="mt-2 text-base leading-relaxed text-warm-white">
                                    “To be the region&apos;s most trusted partner in turning real estate visions into high-performing, landmark assets.”
                                </p>
                            </div>
                            <div className="mb-5">
                                <span className="landing-kicker text-[#f4bf70]">Our Mission</span>
                                <p className="mt-2 text-base leading-relaxed text-warm-white">
                                    “To maximize real estate investments in East Africa by blending superior design and construction quality with accelerated timelines, smart cost-saving, and single-source accountability.”
                                </p>
                            </div>
                            <Link href="/about" className="landing-button">Learn More <ArrowRight size={17} /></Link>
                        </div>
                    </ScrollReveal>
                    <div id="stats" className="grid grid-cols-2 gap-y-7 text-center sm:grid-cols-4">
                        {[
                            { icon: Building2, value: <Counter target={20} suffix="+" />, label: 'Projects Completed' },
                            { icon: Timer, value: <Counter target={15} suffix="+" />, label: 'Years Active' },
                            { icon: Layers, value: <Counter target={services.length} />, label: 'Service Disciplines' },
                            { icon: MapPin, value: 'Mombasa', label: 'Coast & Beyond' },
                        ].map(({ icon: Icon, value, label }, index) => (
                            <div key={label} className="px-2 even:border-l even:border-white/25 sm:[&:not(:first-child)]:border-l sm:border-white/25">
                                <ScrollReveal delayMs={index * 80}>
                                    <Icon className="mx-auto mb-4 size-16 rounded-full bg-white/5 p-3.5 text-[#f4bf70]" strokeWidth={1.5} />
                                    <strong className="block text-lg">{value}</strong>
                                    <span className="text-sm">{label}</span>
                                </ScrollReveal>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            <section id="services" className="bg-warm-white px-[4%] py-12 lg:py-16">
                <div className="mx-auto grid max-w-[1440px] gap-4 sm:grid-cols-2 lg:grid-cols-4">
                    <ScrollReveal className="flex flex-col items-start justify-center py-5 pr-3">
                        <h2 className="font-body text-[clamp(2rem,3vw,3.4rem)] font-semibold leading-tight tracking-tight text-deep-navy">What We Do</h2>
                        <p className="my-5 leading-snug text-charcoal">Multiple disciplines. One unified team.</p>
                        <Link href="/services" className="landing-button">View All Services <ArrowRight size={17} /></Link>
                    </ScrollReveal>
                    {services.map((service, index) => (
                        <ScrollReveal key={service.id} className="h-full" delayMs={(index % 4) * 70}>
                            <a href="/services" className="group relative flex min-h-64 items-end overflow-hidden rounded-xl bg-charcoal text-white xl:min-h-72">
                                {service.image && <img src={service.image} alt="" loading="lazy" className="absolute inset-0 size-full object-cover transition-transform duration-500 group-hover:scale-105" />}
                                <div className="relative w-full bg-linear-to-t from-black/95 via-black/75 to-transparent px-5 pt-24 pb-5">
                                    <div className="flex items-center justify-between gap-3">
                                        <h3 className="text-xl font-semibold leading-tight tracking-tight">{service.title}</h3>
                                        <ArrowRight className="size-8 shrink-0 rounded-full border border-sand p-1.5 text-sand" />
                                    </div>
                                    <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-warm-white">{service.description}</p>
                                </div>
                            </a>
                        </ScrollReveal>
                    ))}
                </div>
            </section>

            <section id="why" className="bg-[#10141c] px-[4%] py-12 text-white lg:py-16">
                <div className="mx-auto grid max-w-[1440px] gap-9 lg:grid-cols-2 lg:gap-14">
                    <ScrollReveal className="self-center">
                        <h2 className="font-body text-[clamp(2rem,3vw,3.4rem)] font-semibold leading-tight tracking-tight">Why <span className="text-[#f4bf70]">Design+Build?</span></h2>
                        <div className="mt-6 space-y-4">
                            <p className="font-body text-base leading-relaxed text-pale-sand">The traditional model separates architect and builder — and with that separation comes blame-shifting, budget overruns, and timeline delays. We&apos;ve eliminated the gap entirely.</p>
                            <p className="font-body text-base leading-relaxed text-pale-sand">With Kwing Systems, you sign one contract. You have one point of accountability. From the first sketch to the final handover, every decision is made with full knowledge of both design intent and construction reality.</p>
                            <p className="font-body text-base leading-relaxed text-pale-sand">The result: projects delivered 20-30% faster, with cost certainty you won&apos;t find in the traditional model.</p>
                        </div>
                        <a href="/process" className="landing-button mt-7">Learn About Our Process <ArrowRight size={17} /></a>
                    </ScrollReveal>
                    <ScrollReveal>
                        <div className="relative isolate flex min-h-96 flex-col justify-end overflow-hidden rounded-xl p-6 sm:p-8">
                            <img src="/assets/images/project-4.jpg" alt="Design process detail" loading="lazy" className="absolute inset-0 -z-20 size-full object-cover" />
                            <div className="absolute inset-0 -z-10 bg-linear-to-t from-deep-navy via-deep-navy/80 to-transparent" />
                            <h3 className="landing-kicker mb-5 text-[#f4bf70]">Our Process</h3>
                            <div className="grid gap-x-6 gap-y-3 sm:grid-cols-2">
                                {['Brief & Feasibility', 'Concept Design', 'Design Development', 'NCA Approvals', 'Procurement', 'Construction', 'Handover & Aftercare'].map((step, index) => (
                                    <div key={step} className="flex items-baseline gap-3 border-t border-white/25 pt-3 text-sm">
                                        <span className="font-semibold text-[#f4bf70]">{String(index + 1).padStart(2, '0')}</span>
                                        <span>{step}</span>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </ScrollReveal>
                </div>
            </section>

            {testimonials.length > 0 && (
                <TestimonialCarousel testimonials={testimonials} />
            )}

            {partners.length > 0 && <section className="overflow-hidden border-t border-pale-sand/40 bg-warm-white px-4 py-8 sm:px-6 sm:py-16 lg:px-12">
                <div className="fade-up mx-auto max-w-[1440px] text-center">
                    <p className="mb-3 font-body text-[10px] font-semibold uppercase tracking-[0.12em] text-sand sm:mb-8 sm:text-xs sm:tracking-[0.16em]">Trusted By Industry Leaders &amp; Partners</p>

                    <div className="relative w-full overflow-hidden py-1 sm:py-4">
                        <div className="pointer-events-none absolute bottom-0 left-0 top-0 z-10 w-8 bg-gradient-to-r from-warm-white to-transparent sm:w-20" />
                        <div className="pointer-events-none absolute bottom-0 right-0 top-0 z-10 w-8 bg-gradient-to-l from-warm-white to-transparent sm:w-20" />

                        <div className="flex w-max items-center space-x-6 animate-marquee sm:space-x-12 lg:space-x-20">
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
                        </div>
                    </div>
                </div>
            </section>}

            <section id="contact" className="landing-contact text-white">
                <ScrollReveal>
                    <div className="mx-auto flex max-w-[1580px] flex-col items-start justify-between gap-5 px-[5%] py-12 md:flex-row md:items-center">
                        <div>
                            <h2 className="font-body text-3xl font-semibold tracking-tight lg:text-4xl">Let&apos;s discuss <span className="text-[#f4bf70]">your project.</span></h2>
                            <p className="mt-2 text-lg">We respond within 24 hours.</p>
                        </div>
                        <Link href="/contact" className="landing-button"><Phone size={17} /> Contact Us <ArrowRight size={17} /></Link>
                    </div>
                </ScrollReveal>
            </section>
        </PublicLayout>
    );
}
