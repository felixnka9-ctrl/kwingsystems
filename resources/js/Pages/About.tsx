import { TeamMember } from '../types/models';
import BackButton from '../Components/BackButton';
import Counter from '../Components/Counter';
import PublicLayout from '../Layouts/PublicLayout';
import { getImageUrl } from '../lib/getImageUrl';
import ContentSkeleton from '../Components/ContentSkeleton';

function resolveAboutImage(image: string | null | undefined): string {
    const url = getImageUrl(image);

    if (url === '/assets/images/founder-portrait.jpg') return '';

    return url;
}

type AboutProps = {
    team?: TeamMember[];
    teamAvailable?: boolean;
};

export default function About({ team = [], teamAvailable = true }: AboutProps) {
    return (
        <PublicLayout>
            <main>
                <section className="relative overflow-hidden border-b border-sand/20 bg-deep-navy px-4 py-8 text-warm-white sm:px-6 sm:py-14 lg:px-12 lg:py-16">
                    <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(210,184,150,0.16),transparent_38%),linear-gradient(110deg,rgba(18,26,45,1),rgba(18,26,45,0.92))]" />
                    <div className="relative fade-up mx-auto max-w-[1440px]">
                        <BackButton href="/" label="Back to Home" variant="white" />
                        <span className="mt-3 mb-1 block font-body text-[10px] font-semibold uppercase tracking-[0.16em] text-sand sm:mt-6 sm:mb-3 sm:text-xs">Who We Are</span>
                        <h1 className="font-display text-2xl font-semibold leading-tight text-warm-white sm:text-[clamp(38px,4.5vw,62px)]">About Us</h1>
                        <p className="mt-2 max-w-2xl font-body text-sm leading-snug text-pale-sand sm:mt-5 sm:text-lg sm:leading-relaxed">
                            We are a design-build firm offering architectural and building services under one roof, with a keen eye on cost savings, speedy delivery, and total accountability.
                        </p>
                    </div>
                </section>

                <section className="bg-warm-white px-4 py-8 sm:px-6 sm:py-16 lg:px-12 lg:py-20">
                    <div className="fade-up mx-auto max-w-5xl">
                        <span className="font-body text-[10px] uppercase tracking-[0.16em] text-sand sm:text-xs">Director&apos;s Message</span>
                        <div className="mt-5 flex flex-col gap-5 sm:mt-8 sm:flex-row sm:items-start sm:gap-8">
                            <figure className="w-32 shrink-0 sm:w-40 lg:w-48">
                                <div className="aspect-[3/4] overflow-hidden rounded-2xl border-2 border-sand bg-pale-sand">
                                    <img
                                        alt="Founder John Batista Kinuthia Ndung'u"
                                        className="h-full w-full object-cover object-top"
                                        src="/assets/images/john-founder-portrait.jpg"
                                    />
                                </div>
                            </figure>
                            <div className="min-w-0 flex-1">
                                <p className="font-body text-[10px] uppercase tracking-[0.16em] text-sand sm:text-xs">Founder &amp; Director</p>
                                <h2 className="mt-1 font-display text-xl leading-tight text-deep-navy sm:text-3xl">John Batista Kinuthia Ndung&apos;u</h2>
                                <p className="mt-2 font-body text-xs text-muted-text sm:text-sm">NCA Registered Architect · B.Arch, University of Nairobi · 15+ Years</p>
                                <div className="mt-4 space-y-3 sm:mt-5">
                                    <p className="font-body text-sm leading-relaxed text-charcoal">
                                        After 20 years working in Italy and Kenya, from residential to commercial and industrial developments, Arch. John B. Kinuthia founded Kwing Systems Ltd with a simple conviction: the gap between architect and builder is where things go wrong. He saw brilliant designs compromised by poor execution and clients caught between designers who didn&apos;t understand construction and builders who didn&apos;t respect design intent. He knew there was a better way.
                                    </p>
                                    <p className="font-body text-sm leading-relaxed text-charcoal">
                                        Kwing Systems Ltd integrates design and construction under one roof. One team. One contract. Peace of mind. It&apos;s more efficient, costs less, and delivers faster — producing better buildings.
                                    </p>
                                </div>
                                <blockquote className="mt-5 border-l-2 border-sand bg-pale-sand/40 px-4 py-3">
                                    <p className="font-display text-base italic leading-snug text-deep-navy sm:text-lg">
                                        &ldquo;Great architecture happens when the person who draws the line also understands what it takes to build it.&rdquo;
                                    </p>
                                </blockquote>
                            </div>
                        </div>
                    </div>
                </section>

                <section className="bg-deep-navy px-4 py-8 sm:px-6 sm:py-16 lg:px-12">
                    <div className="fade-up mx-auto max-w-5xl">
                        <span className="font-body text-[10px] uppercase tracking-[0.16em] text-sand sm:text-xs">Who We Are</span>
                        <h2 className="mt-2 font-display text-2xl leading-tight text-warm-white sm:text-4xl">One Studio. Every Discipline.</h2>
                        <div className="mt-4 grid gap-4 sm:mt-6 lg:grid-cols-3 lg:gap-8">
                            <p className="font-body text-sm leading-relaxed text-pale-sand lg:col-span-1">
                                Kwing Systems was established with a clear mission: to design and construct quality buildings faster and at lower costs. What started as a one-person practice has grown into a multidisciplinary team of architects, interior designers, project managers, and construction specialists.
                            </p>
                            <p className="font-body text-sm leading-relaxed text-pale-sand lg:col-span-1">
                                Our design-build model was born from inefficiencies in the traditional approach, where architects and contractors operate in isolation and leave clients to manage the gap. By unifying these disciplines, we have delivered over 20 projects with a track record of on-time, on-budget delivery.
                            </p>
                            <p className="font-body text-sm leading-relaxed text-pale-sand lg:col-span-1">
                                Today, we work across residential, commercial, industrial, and hospitality sectors in the region and beyond.
                            </p>
                        </div>
                        <div className="mt-6 grid grid-cols-3 gap-3 border-t border-sand/25 pt-5 sm:mt-8 sm:gap-6 sm:pt-6">
                            {[
                                { target: 20, suffix: '+', label: 'Projects' },
                                { target: 15, suffix: '+', label: 'Team' },
                                { target: 6, suffix: '', label: 'Disciplines' },
                            ].map((stat) => (
                                <div key={stat.label}>
                                    <span className="block font-display text-2xl text-sand sm:text-4xl">
                                        <Counter target={stat.target} suffix={stat.suffix} />
                                    </span>
                                    <span className="mt-1 block font-body text-[10px] uppercase tracking-[0.12em] text-pale-sand sm:text-xs">{stat.label}</span>
                                </div>
                            ))}
                        </div>
                    </div>
                </section>

                <section className="bg-charcoal px-4 py-8 text-warm-white sm:px-6 sm:py-16 lg:px-12">
                    <div className="fade-up mx-auto max-w-5xl">
                        <span className="font-body text-[10px] uppercase tracking-[0.16em] text-sand sm:text-xs">Our Philosophy</span>
                        <h2 className="mt-2 max-w-xl font-display text-2xl leading-tight text-warm-white sm:text-4xl">Design &amp; Build. Always Together.</h2>
                        <p className="mt-3 max-w-2xl font-body text-sm leading-relaxed text-pale-sand">
                            When the architect and builder are the same team, the outcome is better. We design for Kenya and the greater East African region, its climate, diverse culture, and spirit. We measure success by return clients and whether people are happy to live and work in our buildings.
                        </p>
                        <div className="mt-5 grid grid-cols-1 gap-3 sm:mt-8 sm:grid-cols-2">
                            {[
                                { title: 'Integration over separation', body: 'Design and construction decisions are made together, not handed off sequentially.' },
                                { title: 'Context over convention', body: 'Every project responds to its specific site, climate, and community.' },
                                { title: 'Transparency over sales', body: 'We tell clients what a project will actually cost — before they commit.' },
                                { title: 'Longevity over novelty', body: 'We build things that last and age gracefully, not just trend well.' },
                            ].map((item) => (
                                <div key={item.title} className="rounded-xl border border-sand/20 bg-deep-navy px-4 py-3 sm:px-5 sm:py-4">
                                    <h3 className="font-body text-sm font-semibold text-sand">{item.title}</h3>
                                    <p className="mt-1 font-body text-xs leading-relaxed text-pale-sand sm:text-sm">{item.body}</p>
                                </div>
                            ))}
                        </div>
                    </div>
                </section>

                <section className="bg-sand px-4 py-8 sm:px-6 sm:py-14 lg:px-12">
                    <div className="fade-up mx-auto grid max-w-5xl gap-6 lg:grid-cols-2 lg:gap-12">
                        <div>
                            <span className="font-body text-[10px] uppercase tracking-[0.16em] text-deep-navy/70 sm:text-xs">Our Vision</span>
                            <h2 className="mt-2 font-display text-2xl leading-tight text-deep-navy sm:text-3xl">To be the region&apos;s most trusted partner in turning real estate visions into high-performing, landmark assets.</h2>
                        </div>
                        <div>
                            <span className="font-body text-[10px] uppercase tracking-[0.16em] text-deep-navy/70 sm:text-xs">Our Mission</span>
                            <h2 className="mt-2 font-display text-2xl leading-tight text-deep-navy sm:text-3xl">To maximize real estate investments in East Africa by blending superior design and construction quality with accelerated timelines, smart cost-saving, and single-source accountability.</h2>
                        </div>
                    </div>
                </section>

                <section className="bg-warm-white px-4 py-8 sm:px-6 sm:py-16 lg:px-12">
                    <div className="mx-auto max-w-5xl">
                        <div className="fade-up">
                            <span className="font-body text-[10px] uppercase tracking-[0.16em] text-sand sm:text-xs">Our Values</span>
                            <h2 className="mt-2 font-display text-2xl leading-tight text-deep-navy sm:text-4xl">What We Stand For</h2>
                        </div>
                        <div className="mt-5 grid grid-cols-1 gap-3 sm:mt-8 sm:grid-cols-3">
                            {[
                                { title: 'Accountability', body: 'One contract. One point of contact. No finger-pointing. We own every decision from sketch to handover.', number: '01' },
                                { title: 'Craft', body: 'Material-first thinking. Every detail considered. We believe that great architecture is felt as much as it is seen.', number: '02' },
                                { title: 'Coast', body: "Architecture that responds to Mombasa's climate, culture, and context. We design for where we are, not for a generic anywhere.", number: '03' },
                            ].map((value) => (
                                <div key={value.title} className="fade-up rounded-xl border border-pale-sand bg-white px-4 py-4">
                                    <span className="font-body text-xs font-semibold tracking-[0.14em] text-sand">{value.number}</span>
                                    <h3 className="mt-1 font-display text-xl text-deep-navy">{value.title}</h3>
                                    <p className="mt-2 font-body text-sm leading-relaxed text-charcoal">{value.body}</p>
                                </div>
                            ))}
                        </div>
                    </div>
                </section>

                <section className="border-t border-pale-sand bg-warm-white px-4 py-8 sm:px-6 sm:py-16 lg:px-12">
                    <div className="mx-auto max-w-5xl">
                        <div className="fade-up">
                            <span className="font-body text-[10px] uppercase tracking-[0.16em] text-sand sm:text-xs">Our Team</span>
                            <h2 className="mt-2 font-display text-2xl leading-tight text-deep-navy sm:text-4xl">Meet the People Behind the Work</h2>
                        </div>
                        <div className="mt-5 grid grid-cols-2 gap-4 sm:mt-8 lg:grid-cols-4 lg:gap-6">
                            {!teamAvailable ? <ContentSkeleton count={4} className="text-deep-navy sm:col-span-2 lg:col-span-4" /> : team.map((member, index) => (
                                <div key={member.id} className="fade-up" style={{ transitionDelay: (index * 0.1) + 's' }}>
                                    <div className="aspect-[4/5] overflow-hidden rounded-xl bg-pale-sand">
                                        {resolveAboutImage(member.image) ? (
                                            <img
                                                alt={member.name}
                                                className="h-full w-full object-cover grayscale transition-all duration-500 hover:grayscale-0"
                                                src={resolveAboutImage(member.image)}
                                            />
                                        ) : (
                                            <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-sand to-deep-navy">
                                                <span className="font-display text-4xl font-bold text-white">{member.name.charAt(0).toUpperCase()}</span>
                                            </div>
                                        )}
                                    </div>
                                    <h3 className="mt-2 font-body text-sm font-medium text-deep-navy sm:text-base">{member.name}</h3>
                                    <p className="mt-0.5 font-body text-xs text-muted-text">{member.role}</p>
                                </div>
                            ))}
                        </div>
                    </div>
                </section>
            </main>
        </PublicLayout>
    );
}
