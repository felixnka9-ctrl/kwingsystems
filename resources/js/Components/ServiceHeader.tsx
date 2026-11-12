import { ReactNode, useEffect, useRef } from 'react';

interface ServiceHeaderProps {
    children?: ReactNode;
    eyebrow?: string;
    title?: string;
    description?: string;
}
export default function ServiceHeader({
    children,
    eyebrow = 'What we do',
    title = 'Design and build, together.',
    description = '',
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
            <h1 className="mt-3 max-w-4xl font-display text-2xl font-semibold leading-tight text-warm-white sm:mt-6 sm:text-[clamp(42px,5vw,72px)]">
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
            className="bg-deep-navy px-4 pb-6 pt-6 text-warm-white fade-up sm:px-6 sm:pb-20 sm:pt-32 lg:px-12"
        >
            <div className="mx-auto max-w-[1440px]">{children ?? fallbackContent}</div>
        </section>
    );
}

