import { useEffect, useRef, useState } from 'react';

const images = [
    { src: '/assets/images/project-1.jpg', alt: 'Modern Villa — Kampala', label: 'Residential' },
    { src: '/assets/images/project-2.jpg', alt: 'Office Complex — Dar es Salaam', label: 'Commercial' },
    { src: '/assets/images/project-3.jpg', alt: 'Boutique Hotel — Zanzibar', label: 'Hospitality' },
    { src: '/assets/images/project-4.jpg', alt: 'Nairobi Heights — Nairobi', label: 'Residential' },
    { src: '/assets/images/project-5.jpg', alt: 'Beach Resort — Mombasa', label: 'Hospitality' },
    { src: '/assets/images/project-6.jpg', alt: 'Innovation Center — Kigali', label: 'Commercial' },
];

export default function NewHeroSection() {
    const [current, setCurrent] = useState(0);
    const [prev, setPrev] = useState<number | null>(null);
    const [animating, setAnimating] = useState(false);
    const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

    const advance = () => {
        if (animating) return;
        setAnimating(true);
        setPrev(current);
        setCurrent((value) => (value + 1) % images.length);
    };

    useEffect(() => {
        timerRef.current = setInterval(advance, 5000);

        return () => {
            if (timerRef.current) clearInterval(timerRef.current);
        };
    }, [current, animating]);

    const goTo = (index: number) => {
        if (!animating && index !== current) {
            setAnimating(true);
            setPrev(current);
            setCurrent(index);
        }
    };

    const onSlideEnd = () => {
        setPrev(null);
        setAnimating(false);
    };

    return (
        <div className="relative w-full overflow-hidden" style={{ backgroundColor: '#121A2D' }}>
            <div className="lg:hidden flex flex-col">
                <div className="relative w-full overflow-hidden" style={{ aspectRatio: '4/3' }}>
                    {prev !== null && (
                        <div className="absolute inset-0 img-slide-out">
                            <img src={images[prev].src} alt={images[prev].alt} className="w-full h-full" style={{ objectFit: 'contain', objectPosition: 'center', imageRendering: 'auto' }} />
                        </div>
                    )}

                    <div key={`mobile-${current}`} className={animating ? 'absolute inset-0 img-slide-in' : 'absolute inset-0'} onAnimationEnd={onSlideEnd}>
                        <img src={images[current].src} alt={images[current].alt} className="w-full h-full" loading="eager" style={{ objectFit: 'contain', objectPosition: 'center', imageRendering: 'auto' }} />
                    </div>

                    <div className="absolute top-0 left-0 right-0 h-px z-10" style={{ backgroundColor: '#D2B896' }} />

                    <div className="absolute top-3 right-3 z-10">
                        <span className="font-body text-[10px] uppercase tracking-[0.14em] px-2.5 py-1 rounded-full" style={{ backgroundColor: 'rgba(18,26,45,0.75)', color: '#D2B896', backdropFilter: 'blur(6px)' }}>
                            {images[current].label}
                        </span>
                    </div>

                    <div className="absolute bottom-3 left-0 right-0 flex justify-center gap-2 z-10">
                        {images.map((_, index) => (
                            <button
                                key={index}
                                onClick={() => goTo(index)}
                                aria-label={`Go to image ${index + 1}`}
                                style={{
                                    width: index === current ? 24 : 8,
                                    height: 8,
                                    borderRadius: 4,
                                    backgroundColor: index === current ? '#D2B896' : 'rgba(255,255,255,0.35)',
                                    border: 'none',
                                    cursor: 'pointer',
                                    transition: 'all 0.3s ease',
                                    boxShadow: index === current ? '0 0 8px rgba(210,184,150,0.6)' : 'none',
                                }}
                            />
                        ))}
                    </div>
                </div>

                <div className="px-6 py-10 flex flex-col items-center text-center" style={{ backgroundColor: '#121A2D' }}>
                    <p className="font-display text-[11px] uppercase tracking-[0.16em] mb-4 font-semibold" style={{ color: '#D2B896' }}>Design + Build Firm</p>
                    <h1 className="font-display text-[clamp(28px,8vw,44px)] text-white leading-[1.1]" style={{ textShadow: '0 2px 12px rgba(0,0,0,0.4)' }}>
                        One Firm. One Contract. Total Accountability.
                    </h1>
                    <p className="font-body text-sm mt-4 max-w-xs leading-relaxed" style={{ color: '#E6E0DA' }}>
                        Mombasa&apos;s premium design-build practice. From first sketch to final handover.
                    </p>
                    <div className="flex flex-col sm:flex-row items-center gap-4 mt-8 w-full max-w-xs">
                        <a href="/contact" className="w-full sm:w-auto px-7 py-3.5 rounded-full font-body text-sm font-semibold text-center transition-colors shadow-lg" style={{ backgroundColor: '#D2B896', color: '#121A2D' }} onMouseEnter={(event) => { event.currentTarget.style.backgroundColor = '#E6E0DA'; }} onMouseLeave={(event) => { event.currentTarget.style.backgroundColor = '#D2B896'; }}>
                            Start Your Project
                        </a>
                        <a href="/projects" className="w-full sm:w-auto flex items-center justify-center gap-2 font-body text-sm font-semibold group" style={{ color: '#D2B896' }}>
                            View Projects
                            <svg className="group-hover:translate-x-1 transition-transform" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12h14" /><path d="m12 5 7 7-7 7" /></svg>
                        </a>
                    </div>
                    <div className="w-full h-px mt-8" style={{ backgroundColor: '#D2B896', opacity: 0.3 }} />
                </div>
            </div>

            <div className="hidden lg:flex relative w-full flex-col" style={{ minHeight: '100vh' }}>
                <div className="absolute inset-0 overflow-hidden bg-[#121A2D]">
                    {prev !== null && (
                        <div className="absolute inset-0 img-slide-out">
                            <img src={images[prev].src} alt={images[prev].alt} className="w-full h-full" style={{ objectFit: 'cover', objectPosition: 'center' }} />
                            <div className="absolute inset-0" style={{ background: 'rgba(18,26,45,0.35)' }} />
                        </div>
                    )}

                    <div key={`desktop-${current}`} className={animating ? 'absolute inset-0 img-slide-in' : 'absolute inset-0'} onAnimationEnd={onSlideEnd}>
                        <img src={images[current].src} alt={images[current].alt} className="w-full h-full" loading="eager" style={{ objectFit: 'cover', objectPosition: 'center' }} />
                        <div className="absolute inset-0" style={{ background: 'rgba(18,26,45,0.35)' }} />
                    </div>
                </div>

                <div className="pointer-events-none absolute inset-0" style={{ background: 'radial-gradient(circle at top, rgba(210,184,150,0.12) 0%, transparent 35%), radial-gradient(circle at bottom, rgba(210,184,150,0.08) 0%, transparent 25%)' }} />
                <div className="absolute inset-0 pointer-events-none" style={{ background: 'linear-gradient(to bottom, rgba(18,26,45,0.78) 0%, rgba(18,26,45,0.10) 35%, rgba(18,26,45,0.10) 65%, rgba(18,26,45,0.82) 100%)' }} />
                <div className="absolute top-0 left-0 right-0 h-px" style={{ backgroundColor: '#D2B896' }} />

                <div className="absolute inset-0 z-10 flex flex-col justify-center items-center px-10 md:px-16 lg:px-24">
                    <div className="mx-auto max-w-4xl text-center">
                        <div className="mb-4 h-6 flex items-center justify-center">
                            <span className="font-body text-[11px] uppercase tracking-[0.16em] px-3 py-1 rounded-full transition-all duration-500" style={{ backgroundColor: 'rgba(18,26,45,0.6)', color: '#D2B896', backdropFilter: 'blur(8px)' }}>
                                {images[current].label}
                            </span>
                        </div>
                        <p className="font-display text-[13px] uppercase tracking-[0.15em] mb-6 font-semibold" style={{ color: '#D2B896' }}>Design + Build Firm</p>
                        <h1 className="font-display text-[clamp(40px,6vw,80px)] text-white leading-[1.1] drop-shadow-lg">One Firm. One Contract. Total Accountability.</h1>
                        <p className="font-body text-base mt-6 max-w-md mx-auto leading-relaxed font-medium" style={{ color: '#E6E0DA' }}>Mombasa&apos;s premium design-build practice. From first sketch to final handover.</p>
                        <div className="flex flex-col sm:flex-row items-center justify-center gap-6 mt-12">
                            <a href="/projects" className="group flex items-center gap-2 font-body text-base font-semibold hover:underline underline-offset-4" style={{ color: '#D2B896' }}>
                                View Projects
                                <svg className="group-hover:translate-x-1 transition-transform" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12h14" /><path d="m12 5 7 7-7 7" /></svg>
                            </a>
                            <a href="/contact" className="px-8 py-4 rounded-full font-body text-base font-semibold transition-colors shadow-lg" style={{ backgroundColor: '#D2B896', color: '#121A2D' }} onMouseEnter={(event) => { event.currentTarget.style.backgroundColor = '#E6E0DA'; }} onMouseLeave={(event) => { event.currentTarget.style.backgroundColor = '#D2B896'; }}>
                                Start Your Project
                            </a>
                        </div>
                    </div>
                </div>

                <div className="absolute bottom-0 left-0 right-0 z-10 border-t px-10 md:px-16 lg:px-24 py-5 flex items-center justify-between" style={{ borderColor: 'rgba(255,255,255,0.08)' }}>
                    <p className="font-body text-xs uppercase tracking-[0.12em]" style={{ color: 'rgba(230,224,218,0.6)' }}>{images[current].alt}</p>
                    <div className="flex items-center gap-3">
                        {images.map((_, index) => (
                            <button key={index} onClick={() => goTo(index)} className="transition-all duration-300 hover:scale-110" aria-label={`Go to image ${index + 1}`} style={{ width: index === current ? 32 : 12, height: 12, borderRadius: 6, backgroundColor: index === current ? '#D2B896' : 'rgba(255,255,255,0.28)', border: 'none', cursor: 'pointer', boxShadow: index === current ? '0 0 12px rgba(210,184,150,0.55)' : 'none', transition: 'all 0.3s ease' }} />
                        ))}
                    </div>
                    <p className="font-body text-xs tabular-nums" style={{ color: 'rgba(230,224,218,0.5)' }}>{String(current + 1).padStart(2, '0')} / {String(images.length).padStart(2, '0')}</p>
                </div>

                <div className="absolute bottom-0 left-0 right-0 h-px" style={{ backgroundColor: '#D2B896', opacity: 0.35 }} />
            </div>
        </div>
    );
}
