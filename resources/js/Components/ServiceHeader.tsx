import { ReactNode, useEffect, useRef } from 'react';

interface ServiceHeaderProps {
    children?: ReactNode;
    eyebrow?: string;
    title?: string;
    description?: string;
    backgroundImage?: string;
}
export default function ServiceHeader({
    children,
    eyebrow = 'What we do',
    title = 'Design and build, together.',
    description = '',
    backgroundImage,
}: ServiceHeaderProps) {
    const headerRef = useRef<HTMLElement | null>(null);

    useEffect(() => {
        const element = headerRef.current;
        if (!element) return;

        const observer = new IntersectionObserver(
            (entries) => {
                entries.forEach((entry) => {
                    if (entry.isIntersecting) {
                        entry.target.classList.add('in-view');
                    }
                });
            },
            { threshold: 0.15 },
        );

        observer.observe(element);

        return () => {
            observer.unobserve(element);
            observer.disconnect();
        };
    }, []);

    const fallbackContent = (
        <>
            <span className="font-body text-[10px] font-semibold uppercase tracking-[0.16em] text-sand sm:text-xs">
                {eyebrow}
            </span>
            <h1 className="mt-3 max-w-4xl font-display text-2xl font-semibold leading-tight text-warm-white sm:mt-5 sm:text-[clamp(38px,4.5vw,62px)]">
                {title}
            </h1>
            {description && (
                <p className="mt-2 max-w-2xl font-body text-sm leading-snug text-pale-sand sm:mt-5 sm:text-lg sm:leading-relaxed">
                    {description}
                </p>
            )}
        </>
    );

    return (
        <section
            ref={headerRef}
            className="relative overflow-hidden border-b border-sand/20 bg-deep-navy px-4 py-8 text-warm-white fade-up sm:px-6 sm:py-14 lg:px-12 lg:py-16"
            style={backgroundImage ? {
                backgroundImage: `url("${backgroundImage}")`,
                backgroundPosition: 'center',
                backgroundSize: 'cover',
            } : undefined}
        >
            <div className={`pointer-events-none absolute inset-0 ${backgroundImage ? 'bg-linear-to-r from-deep-navy/85 via-deep-navy/60 to-deep-navy/30' : 'bg-[radial-gradient(circle_at_top_right,rgba(210,184,150,0.16),transparent_38%),linear-gradient(110deg,rgba(18,26,45,1),rgba(18,26,45,0.92))]'}`} />
            <div className="relative mx-auto max-w-[1440px]">{children ?? fallbackContent}</div>
        </section>
    );
}

