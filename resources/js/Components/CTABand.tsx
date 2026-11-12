import { Link } from '@inertiajs/react';
import { useEffect, useRef } from 'react';

interface CTABandProps {
    headline: string;
    subline: string;
    primaryCta: { label: string; href: string };
    secondaryCta: { label: string; href: string };
}

export default function CTABand({ headline, subline, primaryCta, secondaryCta }: CTABandProps) {
    const ref = useRef<HTMLElement>(null);

    useEffect(() => {
        const element = ref.current;
        if (!element) return;

        const observer = new IntersectionObserver(
            (entries) => entries.forEach((entry) => entry.isIntersecting && entry.target.classList.add('in-view')),
            { threshold: 0.15 },
        );

        observer.observe(element);
        return () => {
            observer.unobserve(element);
            observer.disconnect();
        };
    }, []);

    return (
        <section ref={ref} className="bg-sand px-4 py-10 fade-up sm:px-6 sm:py-20 lg:px-12">
            <div className="mx-auto max-w-[1440px] text-center">
                <h2 className="font-display text-lg leading-tight text-deep-navy sm:text-[clamp(36px,5vw,64px)]">{headline}</h2>
                <p className="mx-auto mt-2 max-w-xl font-body text-xs text-charcoal sm:mt-4 sm:text-base">{subline}</p>
                <div className="mt-3 flex flex-row flex-wrap items-center justify-center gap-2 sm:mt-8 sm:gap-4">
                    <a href={secondaryCta.href} className="rounded-full border border-deep-navy px-4 py-1.5 font-body text-xs font-medium text-deep-navy transition-all duration-300 hover:bg-deep-navy hover:text-warm-white sm:px-8 sm:py-3 sm:text-sm">{secondaryCta.label}</a>
                    <Link href={primaryCta.href} className="rounded-full bg-deep-navy px-4 py-1.5 font-body text-xs font-medium text-warm-white transition-all duration-300 hover:bg-charcoal sm:px-8 sm:py-3 sm:text-sm">{primaryCta.label}</Link>
                </div>
                <div className="mt-2 space-y-0.5 sm:mt-6 sm:space-y-1">
                    <a href="tel:+254727116659" className="block font-body text-xs text-charcoal transition-colors hover:text-deep-navy sm:text-sm">+254 727 116 659</a>
                    <a href="mailto:hello@kwingsystems.com" className="block font-body text-xs text-charcoal transition-colors hover:text-deep-navy sm:text-sm">hello@kwingsystems.com</a>
                </div>
            </div>
        </section>
    );
}
