import { useEffect, useRef, useState } from 'react';

const processSteps = [
    {
        step: '01',
        title: 'Consultation & Feasibility Study',
        tagline: "Understanding your vision and exploring what's possible.",
        description: 'We begin by understanding your needs, preferences, and budget. Our team assesses your site, reviews ownership documentation and development requirements, and evaluates the project\'s feasibility before design begins.',
        details: ['Initial consultation and project briefing', 'Site assessment, title verification, and boundary survey', 'Planning regulations and site constraints', 'Preliminary feasibility review and budget estimate'],
    },
    {
        step: '02',
        title: 'Concept Design & Visualization',
        tagline: 'Transforming your ideas into a design you can see.',
        description: 'Our architectural team translates your vision into functional, creative spaces. Through floor plans, 3D visualizations, and collaborative reviews, we refine the design until it meets your expectations.',
        details: ['Architectural concepts and space planning', '3D renderings and virtual walkthroughs', 'Client feedback and design refinement', 'Preliminary cost estimate and design approval'],
    },
    {
        step: '03',
        title: 'Design Development & Technical Documentation',
        tagline: 'Turning the approved concept into a buildable design.',
        description: 'We develop the architectural concept into detailed construction information, coordinating engineering requirements, materials, and finishes to ensure the project is practical and ready for execution.',
        details: ['Detailed architectural and construction drawings', 'Structural, electrical, and mechanical coordination', 'Interior finishes, materials, and specifications', 'Technical detailing and design coordination'],
    },
    {
        step: '04',
        title: 'Approvals, Costing & Contract',
        tagline: 'Finalizing the details before construction begins.',
        description: 'We coordinate the necessary regulatory approvals, establish a detailed construction budget, and agree on the project scope, timeline, and contractual terms to provide clarity before work begins.',
        details: ['Relevant county, NEMA, and NCA processes, as applicable', 'Detailed Bill of Quantities (BoQ)', 'Construction programme and payment milestones', 'Contract agreement and change management procedures'],
    },
    {
        step: '05',
        title: 'Construction & Quality Control',
        tagline: 'Bringing your project to life with precision and care.',
        description: 'Our construction team manages the building process from site preparation to final finishes, maintaining quality, safety, and clear communication throughout every stage.',
        details: ['Site mobilization and construction coordination', 'Structural works, services installation, and finishes', 'Quality inspections and material testing', 'Regular progress updates with photos and videos', 'Milestone reviews and progress certification'],
    },
    {
        step: '06',
        title: 'Handover & Aftercare',
        tagline: 'Delivering your completed project with confidence.',
        description: 'Before handing over your property, we carry out final inspections, address outstanding details, and provide the necessary documentation. Our commitment continues beyond completion through agreed aftercare support.',
        details: ['Final inspections and defect rectification', 'Completion and compliance documentation', 'Client walkthrough, including virtual options', 'As-built drawings, warranties, manuals, and keys', 'Defects liability and post-handover support'],
    },
];

export default function RemoteProcessScrollStepper() {
    const sectionRef = useRef<HTMLDivElement>(null);
    const trackRef = useRef<HTMLDivElement>(null);
    const cardsRef = useRef<(HTMLElement | null)[]>([]);
    const [activeIndex, setActiveIndex] = useState(0);
    const [progressPercent, setProgressPercent] = useState(0);

    useEffect(() => {
        let animationFrameId: number;

        const handleScroll = () => {
            if (!sectionRef.current || !trackRef.current) return;

            const section = sectionRef.current;
            const track = trackRef.current;
            const scrollDistance = section.offsetHeight - window.innerHeight;
            if (scrollDistance <= 0) return;

            const progress = Math.max(0, Math.min(1, (window.scrollY - section.offsetTop) / scrollDistance));
            const maxTranslate = Math.max(0, track.scrollWidth - window.innerWidth);

            track.style.transform = `translate3d(${-maxTranslate * progress}px, 0, 0)`;
            setProgressPercent(progress * 100);

            const center = window.innerWidth / 2;
            let closestCardIndex = 0;
            let closestDistance = Infinity;

            cardsRef.current.forEach((card, index) => {
                if (!card) return;

                const rect = card.getBoundingClientRect();
                const distance = rect.left + rect.width / 2 - center;
                const normalizedDistance = Math.max(-1, Math.min(1, distance / (window.innerWidth * 0.72)));

                card.style.transform = `perspective(1200px) translateZ(${-Math.abs(normalizedDistance) * 15}px) rotateZ(${normalizedDistance * 4}deg) scale(${1 - Math.abs(normalizedDistance) * 0.04})`;

                if (Math.abs(distance) < closestDistance) {
                    closestDistance = Math.abs(distance);
                    closestCardIndex = index;
                }
            });

            setActiveIndex(closestCardIndex);
        };

        const requestUpdate = () => {
            cancelAnimationFrame(animationFrameId);
            animationFrameId = requestAnimationFrame(handleScroll);
        };

        window.addEventListener('scroll', requestUpdate, { passive: true });
        window.addEventListener('resize', requestUpdate);
        handleScroll();

        return () => {
            window.removeEventListener('scroll', requestUpdate);
            window.removeEventListener('resize', requestUpdate);
            cancelAnimationFrame(animationFrameId);
        };
    }, []);

    const goToStep = (index: number) => {
        if (!sectionRef.current) return;

        const section = sectionRef.current;
        const scrollDistance = section.offsetHeight - window.innerHeight;
        window.scrollTo({
            top: section.offsetTop + scrollDistance * (index / (processSteps.length - 1)),
            behavior: 'smooth',
        });
    };

    return (
        <section ref={sectionRef} id="remote-process" className="relative h-[420vh] border-y border-sand/20 bg-deep-navy text-warm-white">
            <div className="sticky top-0 flex h-screen min-h-[680px] flex-col justify-between overflow-hidden py-6 sm:py-8">
                <div className="relative z-10 mx-auto w-full max-w-5xl shrink-0 space-y-4 px-6 pt-2 text-center">
                    <div>
                        <span className="mb-1.5 block font-body text-xs font-semibold uppercase tracking-[0.18em] text-sand">Our Process</span>
                        <h2 className="font-display text-2xl font-semibold text-warm-white sm:text-4xl">From Vision to Reality. One Team, Every Step.</h2>
                        <p className="mx-auto mt-2 max-w-3xl font-body text-xs leading-relaxed text-pale-sand/80 sm:text-sm">At <strong>Kwing Systems</strong>, we make the journey from design to construction simple, transparent, and well-coordinated. Our integrated Design + Build approach ensures that every stage is carefully planned, professionally managed, and aligned with your vision and budget.</p>
                    </div>
                    <nav className="relative z-20 mx-auto w-full max-w-2xl pt-2" aria-label="Process stage navigation">
                        <div className="relative flex items-center justify-between">
                            <div className="absolute left-0 top-1/2 h-1 w-full -translate-y-1/2 rounded-full bg-sand/20" />
                            <div className="absolute left-0 top-1/2 h-1 -translate-y-1/2 rounded-full bg-sand transition-all duration-150 ease-out" style={{ width: `${progressPercent}%` }} />
                            {processSteps.map((step, index) => {
                                const isActive = index === activeIndex;

                                return (
                                    <button
                                        key={step.step}
                                        type="button"
                                        onClick={() => goToStep(index)}
                                        className={`relative z-10 flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border-2 font-display text-xs font-bold transition-all duration-200 focus:outline-none sm:h-9 sm:w-9 ${isActive ? 'scale-110 border-sand bg-sand text-deep-navy shadow-[0_0_0_5px_rgba(210,184,150,0.25)]' : 'border-sand/30 bg-deep-navy text-pale-sand/70 hover:scale-105 hover:border-sand hover:text-sand'}`}
                                        aria-label={`Go to step ${step.step}`}
                                        aria-current={isActive ? 'step' : undefined}
                                    >
                                        {index + 1}
                                    </button>
                                );
                            })}
                        </div>
                        <div className="mt-2 text-center font-mono text-[10px] uppercase tracking-wider text-sand">Step {activeIndex + 1} of 6 — {processSteps[activeIndex].title}</div>
                    </nav>
                </div>

                <div className="my-auto w-full overflow-visible py-2">
                    <div ref={trackRef} className="flex w-max items-stretch gap-6 px-[calc((100vw-min(88vw,560px))/2)] py-4 transition-transform duration-75 ease-out will-change-transform sm:gap-12">
                        {processSteps.map((item, index) => {
                            const isActive = index === activeIndex;

                            return (
                                <article
                                    key={item.step}
                                    ref={(element) => {
                                        cardsRef.current[index] = element;
                                    }}
                                    className={`flex h-auto w-[min(88vw,560px)] shrink-0 select-none flex-col justify-between rounded-3xl border p-6 transition-all duration-300 sm:p-8 ${isActive ? 'border-sand/60 bg-charcoal/95 opacity-100 shadow-[0_25px_70px_rgba(210,184,150,0.18)] ring-1 ring-sand/30' : 'border-sand/20 bg-charcoal/70 opacity-60 shadow-lg'}`}
                                >
                                    <div>
                                        <div className="mb-4 flex items-center justify-between sm:mb-5">
                                            <span className="flex h-11 w-11 items-center justify-center rounded-full bg-sand font-display text-base font-bold text-deep-navy shadow-lg">{item.step}</span>
                                            <span className="font-mono text-[10px] font-semibold uppercase tracking-widest text-sand/70 sm:text-xs">Stage {item.step} / 06</span>
                                        </div>
                                        <h3 className="mb-2 font-display text-lg font-semibold text-warm-white sm:text-2xl">{item.title}</h3>
                                        <p className="font-body text-xs italic leading-relaxed text-sand sm:text-sm">{item.tagline}</p>
                                        <p className="mt-3 font-body text-xs leading-relaxed text-pale-sand sm:mt-4 sm:text-sm">{item.description}</p>
                                        <ul className="mt-4 space-y-2 sm:mt-5">
                                            {item.details.map((detail) => (
                                                <li key={detail} className="flex items-start gap-2 font-body text-[11px] leading-relaxed text-pale-sand/90 sm:text-xs">
                                                    <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-sand" />
                                                    <span>{detail}</span>
                                                </li>
                                            ))}
                                        </ul>
                                    </div>
                                    <div className="mt-4 flex items-center justify-between border-t border-sand/15 pt-4 font-mono text-[10px] text-sand sm:mt-6">
                                        <span>Kwing Systems · Integrated Design + Build</span>
                                        <span>{item.step} / 06</span>
                                    </div>
                                </article>
                            );
                        })}
                    </div>
                </div>

                <div className="relative z-10 mx-auto w-full max-w-4xl shrink-0 px-6 pb-1 text-center">
                    <p className="font-display text-xs font-semibold uppercase tracking-[0.12em] text-sand sm:text-base sm:tracking-[0.18em]">One Vision. One Team. One Seamless Process.</p>
                    <p className="mx-auto mt-2 max-w-3xl font-body text-[11px] leading-relaxed text-pale-sand/80 sm:text-sm">From the first conversation to the final handover, <strong>Kwing Systems</strong> brings design expertise, construction knowledge, and project management together to deliver spaces built around your vision.</p>
                    <p className="mt-2 font-body text-xs font-semibold text-warm-white sm:text-sm">Let's Build Your Vision Together.</p>
                </div>
            </div>
        </section>
    );
}
