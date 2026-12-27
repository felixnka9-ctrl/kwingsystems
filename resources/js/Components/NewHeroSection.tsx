import { useEffect, useRef, useState } from 'react';

import { ArrowRight, Mouse, Pause, Play } from 'lucide-react';

const images = [
    { src: '/assets/images/new_hero_bg_image1.webp', alt: 'Seafront villa and pool at sunset' },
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
    const [paused, setPaused] = useState(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches);
    const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

    const advance = () => {
        if (animating) return;
        setAnimating(true);
        setPrev(current);
        setCurrent((value) => (value + 1) % images.length);
    };

    useEffect(() => {
        if (paused) return;
        timerRef.current = setInterval(advance, 5000);

        return () => {
            if (timerRef.current) clearInterval(timerRef.current);
        };
    }, [current, animating, paused]);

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
        <section className="landing-hero relative isolate flex items-center overflow-hidden bg-deep-navy text-white" aria-label="Project gallery">
            {prev !== null && <img key={prev} src={images[prev].src} alt="" className="img-slide-out absolute inset-0 h-full w-full object-cover" />}
            <img key={current} src={images[current].src} alt={images[current].alt} fetchPriority="high"
                className={'absolute inset-0 h-full w-full object-cover ' + (animating ? 'img-slide-in' : '')}
                onAnimationEnd={onSlideEnd} />
            <div className="landing-shade absolute inset-0" />
            <div className="relative mx-auto w-full max-w-[1580px] px-[5%]">
                <p className="landing-kicker">Design + Build Firm</p>
                <h1 className="mt-4 font-body font-semibold leading-[1.06] tracking-[-0.045em]">
                    One Firm. One Contract.<br /><span className="text-[#f4bf70]">Total Accountability.</span>
                </h1>
                <p className="mt-6 max-w-[26em] text-base font-medium leading-snug sm:text-lg">Mombasa&apos;s premium design-build practice. From first sketch to final handover.</p>
                <div className="gallery-actions mt-8 flex flex-wrap gap-3 sm:gap-5">
                    <a className="landing-button" href="/projects">Explore Our Projects <ArrowRight size={17} /></a>
                    <a className="landing-button landing-outline" href="/contact">Start Your Project <ArrowRight size={17} /></a>
                </div>
            </div>
            <div className="gallery-controls absolute inset-x-[5%] flex items-center justify-between">
                <div className="flex items-center">
                    {images.map((image, index) => (
                        <button key={image.src} type="button" aria-label={'Show ' + image.alt} aria-pressed={index === current}
                            className="grid h-10 min-w-6 cursor-pointer place-items-center" onClick={() => goTo(index)}>
                            <span className={index === current ? 'h-2 w-7 rounded-full bg-[#f4bf70]' : 'size-2 rounded-full bg-white/70'} />
                        </button>
                    ))}
                    <button type="button" className="cursor-pointer p-3" onClick={() => setPaused(!paused)} aria-label={paused ? 'Play gallery' : 'Pause gallery'}>
                        {paused ? <Play size={16} /> : <Pause size={16} />}
                    </button>
                </div>
                <a href="#projects" className="flex flex-col items-center gap-1 text-xs"><Mouse size={24} />Scroll Down</a>
            </div>
        </section>
    );
}
