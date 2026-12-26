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
    const sceneRef = useRef<HTMLDivElement>(null);
    const panelRef = useRef<HTMLDivElement>(null);
    const navigationRef = useRef<HTMLElement>(null);
    const viewportRef = useRef<HTMLDivElement>(null);
    const trackRef = useRef<HTMLDivElement>(null);
    const progressRef = useRef<HTMLDivElement>(null);
    const cardsRef = useRef<(HTMLElement | null)[]>([]);
    const [activeIndex, setActiveIndex] = useState(0);

    useEffect(() => {
        let frame = 0;
        let navHeight = 0;
        let runway = 0;
        let viewportWidth = 0;
        let firstCenter = 0;
        let lastCenter = 0;
        let target = 0;
        let current = 0;
        let previousTime = 0;
        let selectedIndex = 0;
        let disposed = false;
        const motion = window.matchMedia('(prefers-reduced-motion: reduce)');

        const readTarget = () => {
            const scene = sceneRef.current;
            if (!scene || runway <= 0) return;

            const progress = Math.max(0, Math.min(1, (navHeight - scene.getBoundingClientRect().top) / runway));
            const position = progress * (processSteps.length - 1);
            const step = Math.floor(position);
            const fraction = position - step;
            const easedFraction = fraction * fraction * (3 - 2 * fraction);

            // Slow slightly around each card's center in either scroll direction.
            target = motion.matches ? position : step + 0.45 * fraction + 0.55 * easedFraction;
        };

        const paint = () => {
            const track = trackRef.current;
            if (!track) return;

            const progress = current / (processSteps.length - 1);
            const selected = Math.round(current);
            const center = firstCenter + (lastCenter - firstCenter) * progress;

            track.style.transform = 'translate3d(' + (viewportWidth / 2 - center) + 'px, 0, 0)';
            if (progressRef.current) {
                progressRef.current.style.transform = 'scaleX(' + progress + ')';
            }
            if (selected !== selectedIndex) {
                selectedIndex = selected;
                setActiveIndex(selected);
            }

            cardsRef.current.forEach((card, index) => {
                if (!card) return;
                const distance = index - current;
                const tilt = Math.max(0, Math.min(1, (Math.abs(distance) - 0.5) / 0.9));
                const angle = motion.matches ? 0 : Math.sign(distance) * 3 * tilt * tilt * (3 - 2 * tilt);
                card.style.transform = 'rotate(' + angle + 'deg)';
            });
        };

        const animate = (time: number) => {
            frame = 0;
            if (disposed) return;

            const elapsed = Math.min(64, Math.max(0, time - previousTime));
            previousTime = time;
            const distance = target - current;
            const smoothingTime = Math.abs(distance) > 0.55 ? 35 : 65;
            current = motion.matches || Math.abs(distance) < 0.0005
                ? target
                : current + distance * (1 - Math.exp(-elapsed / smoothingTime));
            paint();

            if (current !== target) {
                frame = requestAnimationFrame(animate);
            }
        };

        const requestScroll = () => {
            readTarget();
            if (!frame) {
                previousTime = performance.now();
                frame = requestAnimationFrame(animate);
            }
        };

        const measure = () => {
            if (disposed) return;
            const scene = sceneRef.current;
            const panel = panelRef.current;
            const viewport = viewportRef.current;
            const first = cardsRef.current[0];
            const last = cardsRef.current[processSteps.length - 1];
            if (!scene || !panel || !viewport || !first || !last) return;

            navHeight = document.getElementById('nav')?.offsetHeight ?? 0;
            scene.style.setProperty('--process-nav-height', navHeight + 'px');
            scene.style.setProperty('--process-width', scene.clientWidth + 'px');
            runway = scene.offsetHeight - panel.offsetHeight;
            viewportWidth = viewport.clientWidth;
            firstCenter = first.offsetLeft + first.offsetWidth / 2;
            lastCenter = last.offsetLeft + last.offsetWidth / 2;

            cancelAnimationFrame(frame);
            frame = 0;
            readTarget();
            current = target;
            paint();
        };

        window.addEventListener('scroll', requestScroll, { passive: true });
        window.addEventListener('resize', measure);
        window.visualViewport?.addEventListener('resize', measure);
        document.fonts?.addEventListener('loadingdone', measure);
        motion.addEventListener('change', measure);
        measure();

        return () => {
            disposed = true;
            cancelAnimationFrame(frame);
            window.removeEventListener('scroll', requestScroll);
            window.removeEventListener('resize', measure);
            window.visualViewport?.removeEventListener('resize', measure);
            document.fonts?.removeEventListener('loadingdone', measure);
            motion.removeEventListener('change', measure);
        };
    }, []);

    const goToStep = (index: number) => {
        const scene = sceneRef.current;
        const panel = panelRef.current;
        if (!scene || !panel) return;

        const navHeight = parseFloat(scene.style.getPropertyValue('--process-nav-height')) || 0;
        const sceneTop = scene.getBoundingClientRect().top + window.scrollY;
        const runway = scene.offsetHeight - panel.offsetHeight;
        window.scrollTo({
            top: sceneTop - navHeight + runway * index / (processSteps.length - 1),
            behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth',
        });
    };

    return (
        <section id="remote-process" className="process-stepper border-y border-pale-sand/60 bg-warm-white text-deep-navy">
            <div className="process-heading mx-auto w-full max-w-5xl px-6 text-center">
                <span className="mb-1.5 block font-body text-xs font-semibold uppercase tracking-[0.18em] text-charcoal">Our Process</span>
                <h2 className="font-display text-2xl font-semibold text-deep-navy sm:text-4xl">From Vision to Reality. One Team, Every Step.</h2>
                <p className="mx-auto mt-2 max-w-3xl font-body text-xs leading-relaxed text-charcoal sm:text-sm">At <strong>Kwing Systems</strong>, we make the journey from design to construction simple, transparent, and well-coordinated. Our integrated Design + Build approach ensures that every stage is carefully planned, professionally managed, and aligned with your vision and budget.</p>
            </div>
            <div ref={sceneRef} className="process-scene">
                <div ref={panelRef} className="process-panel">
                    <nav ref={navigationRef} className="process-navigation mx-auto w-full max-w-2xl px-6" aria-label="Process stage navigation">
                        <div className="relative flex items-center justify-between">
                            <div className="absolute left-0 top-1/2 h-1 w-full -translate-y-1/2 rounded-full bg-deep-navy/20" />
                            <div ref={progressRef} className="absolute left-0 top-1/2 h-1 w-full origin-left -translate-y-1/2 rounded-full bg-sand" style={{ transform: 'scaleX(0)' }} />
                            {processSteps.map((step, index) => (
                                <button
                                    key={step.step}
                                    type="button"
                                    onClick={() => goToStep(index)}
                                    className={'relative z-10 flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border-2 font-display text-xs font-bold transition-colors focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-sand sm:h-9 sm:w-9 ' + (index === activeIndex ? 'border-sand bg-sand text-deep-navy' : 'border-deep-navy/30 bg-warm-white text-deep-navy')}
                                    aria-label={'Go to step ' + step.step}
                                    aria-current={index === activeIndex ? 'step' : undefined}
                                >
                                    {index + 1}
                                </button>
                            ))}
                        </div>
                        <div className="mt-2 min-h-[3em] text-center font-mono text-[10px] uppercase tracking-wider text-charcoal">Step {activeIndex + 1} of 6 — {processSteps[activeIndex].title}</div>
                    </nav>
                    <div ref={viewportRef} className="process-viewport">
                        <div ref={trackRef} className="process-track">
                            {processSteps.map((item, index) => (
                                <article
                                    key={item.step}
                                    ref={(element) => { cardsRef.current[index] = element; }}
                                    className={'process-card ' + (index === activeIndex ? 'is-active' : '')}
                                >
                                    <div>
                                        <div className="mb-4 flex items-center justify-between">
                                            <span className="flex h-10 w-10 items-center justify-center rounded-full bg-sand font-display text-base font-bold text-deep-navy">{item.step}</span>
                                            <span className="font-mono text-[10px] font-semibold uppercase tracking-widest text-sand/80 sm:text-xs">Stage {item.step} / 06</span>
                                        </div>
                                        <h3 className="mb-2 font-display text-lg font-semibold leading-tight text-warm-white sm:text-2xl">{item.title}</h3>
                                        <p className="font-body text-xs italic leading-relaxed text-sand sm:text-sm">{item.tagline}</p>
                                        <p className="mt-3 font-body text-sm leading-relaxed text-pale-sand">{item.description}</p>
                                        <ul className="mt-4 space-y-1.5">
                                            {item.details.map((detail) => (
                                                <li key={detail} className="flex items-start gap-2 font-body text-xs leading-relaxed text-pale-sand sm:text-sm">
                                                    <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-sand" />
                                                    <span>{detail}</span>
                                                </li>
                                            ))}
                                        </ul>
                                    </div>
                                    <div className="mt-4 flex items-center justify-between border-t border-sand/15 pt-3 font-mono text-[10px] text-sand">
                                        <span>Kwing Systems · Integrated Design + Build</span>
                                        <span>{item.step} / 06</span>
                                    </div>
                                </article>
                            ))}
                        </div>
                    </div>
                </div>
            </div>
            <div className="process-summary mx-auto w-full max-w-4xl px-6 pb-8 text-center">
                <p className="font-display text-xs font-semibold uppercase tracking-[0.12em] text-deep-navy sm:text-base sm:tracking-[0.18em]">One Vision. One Team. One Seamless Process.</p>
                <p className="mx-auto mt-2 max-w-3xl font-body text-[11px] leading-relaxed text-charcoal sm:text-sm">From the first conversation to the final handover, <strong>Kwing Systems</strong> brings design expertise, construction knowledge, and project management together to deliver spaces built around your vision.</p>
                <p className="mt-2 font-body text-xs font-semibold text-deep-navy sm:text-sm">Let's Build Your Vision Together.</p>
            </div>
        </section>
    );
}
