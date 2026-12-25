import { Link } from '@inertiajs/react';
import { useEffect, useRef } from 'react';
import { getImageUrl } from '../lib/getImageUrl';
import { Service } from '../types/models';

interface ServiceItemProps {
    service: Service;
    index: number;
}
export default function ServiceItem({ service, index }: ServiceItemProps) {
    const isEven = index % 2 === 1;
    const sectionRef = useRef<HTMLDivElement | null>(null);

    useEffect(() => {
        const element = sectionRef.current;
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

    return (
        <div
            ref={sectionRef}
            className="grid grid-cols-1 items-center gap-8 border-t border-pale-sand py-12 fade-up lg:grid-cols-12 lg:gap-4 lg:py-16"
        >
            <div className={'lg:col-span-6 ' + (isEven ? 'lg:order-2 lg:justify-self-end' : 'lg:justify-self-start')}>
                <div className="mx-auto aspect-[4/3] w-full max-w-[500px] overflow-hidden rounded-md shadow-sm ring-1 ring-black/5 lg:mx-0">
                    {service.image ? (
                        <img
                            src={getImageUrl(service.image)}
                            alt={service.title}
                            className="h-full w-full object-cover transition-transform duration-500 hover:scale-[1.04]"
                            loading="lazy"
                        />
                    ) : (
                        <div className="flex h-full w-full items-center justify-center bg-pale-sand/20">
                            <span className="font-display text-2xl text-sand/30">{service.title}</span>
                        </div>
                    )}
                </div>
            </div>

            <div className={'flex flex-col justify-center px-0 lg:col-span-6 lg:px-8 ' + (isEven ? 'lg:order-1' : '')}>
                <span className="font-display text-[40px] leading-none text-sand/40">{String(index + 1).padStart(2, '0')}</span>
                <h2 className="mt-4 font-display text-[clamp(26px,2.6vw,38px)] leading-tight text-deep-navy">
                    {service.title}
                </h2>
                <p className="mt-5 max-w-[52ch] font-body text-base leading-relaxed text-charcoal">{service.description}</p>
                <ul className="mt-6 space-y-2">
                    {(service.items ?? []).map((item, itemIndex) => (
                        <li key={service.id + '-' + itemIndex} className="flex items-center gap-3">
                            <span className="h-1.5 w-1.5 flex-shrink-0 rounded-full bg-sand" />
                            <span className="font-body text-sm text-muted-text">{item}</span>
                        </li>
                    ))}
                </ul>
                <Link
                    className="group mt-8 inline-flex w-fit items-center gap-2 font-body text-sm font-medium text-sand hover:underline"
                    href="/contact"
                >
                    Enquire About This Service
                    <svg
                        xmlns="http://www.w3.org/2000/svg"
                        width="16"
                        height="16"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        className="transition-transform group-hover:translate-x-1"
                    >
                        <path d="M5 12h14" />
                        <path d="m12 5 7 7-7 7" />
                    </svg>
                </Link>
            </div>
        </div>
    );
}

