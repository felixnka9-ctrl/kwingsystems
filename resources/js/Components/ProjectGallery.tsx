import { useCallback, useEffect, useRef, useState } from 'react';
import type { TouchEvent } from 'react';
import { getImageUrl } from '../lib/getImageUrl';

interface ProjectGalleryProps {
    images: string[];
    mainImage: string;
}

export default function ProjectGallery({ images, mainImage }: ProjectGalleryProps) {
    const allImages = [mainImage, ...images].map((image) => getImageUrl(image)).filter(Boolean);
    const [currentIndex, setCurrentIndex] = useState(0);
    const [isLightboxOpen, setIsLightboxOpen] = useState(false);
    const [isPaused, setIsPaused] = useState(false);

    const touchStartX = useRef(0);
    const touchEndX = useRef(0);

    useEffect(() => {
        if (allImages.length <= 1 || isPaused || isLightboxOpen) return;

        const timer = window.setInterval(() => {
            setCurrentIndex((previous) => (previous + 1) % allImages.length);
        }, 5000);

        return () => window.clearInterval(timer);
    }, [allImages.length, isPaused, isLightboxOpen]);

    const handlePrev = useCallback(() => {
        setCurrentIndex((previous) => (previous - 1 + allImages.length) % allImages.length);
    }, [allImages.length]);

    const handleNext = useCallback(() => {
        setCurrentIndex((previous) => (previous + 1) % allImages.length);
    }, [allImages.length]);

    const handleTouchStart = useCallback((event: TouchEvent) => {
        touchStartX.current = event.changedTouches[0].screenX;
    }, []);

    const handleTouchMove = useCallback((event: TouchEvent) => {
        touchEndX.current = event.changedTouches[0].screenX;
    }, []);

    const handleTouchEnd = useCallback(() => {
        if (!touchStartX.current || !touchEndX.current) return;

        const swipeDistance = touchStartX.current - touchEndX.current;
        if (swipeDistance > 50) handleNext();
        if (swipeDistance < -50) handlePrev();

        touchStartX.current = 0;
        touchEndX.current = 0;
    }, [handleNext, handlePrev]);

    if (allImages.length === 0) return null;

    return (
        <div className="space-y-6">
            <div
                className="group relative aspect-[16/9] overflow-hidden rounded-2xl bg-[#121A2D] shadow-2xl"
                onMouseEnter={() => setIsPaused(true)}
                onMouseLeave={() => setIsPaused(false)}
            >
                {allImages.map((source, index) => (
                    <div
                        key={source + '-' + index}
                        className={index === currentIndex
                            ? 'absolute inset-0 z-10 opacity-100 transition-opacity duration-[1200ms] ease-in-out'
                            : 'pointer-events-none absolute inset-0 z-0 opacity-0 transition-opacity duration-[1200ms] ease-in-out'}
                        aria-hidden={index !== currentIndex}
                    >
                        <img src={source} alt="" className="absolute inset-0 h-full w-full scale-110 object-cover opacity-40 blur-2xl" />
                        <div
                            className="absolute inset-0 flex cursor-pointer items-center justify-center"
                            onClick={() => setIsLightboxOpen(true)}
                            onTouchStart={handleTouchStart}
                            onTouchMove={handleTouchMove}
                            onTouchEnd={handleTouchEnd}
                        >
                            <img
                                src={source}
                                alt={'Project detail slide ' + (index + 1)}
                                className="h-full w-full object-cover object-center transition-transform duration-700 hover:scale-105"
                            />
                        </div>
                        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#121A2D]/60 via-transparent to-black/20" />
                    </div>
                ))}

                {allImages.length > 1 && (
                    <>
                        <button
                            type="button"
                            onClick={(event) => {
                                event.stopPropagation();
                                handlePrev();
                            }}
                            className="absolute left-4 top-1/2 z-20 inline-flex h-12 w-12 -translate-x-2 -translate-y-1/2 items-center justify-center rounded-full border border-white/20 bg-black/40 text-white opacity-0 shadow-xl backdrop-blur-md transition-all duration-300 hover:scale-110 hover:bg-black/60 group-hover:translate-x-0 group-hover:opacity-100 active:scale-95"
                            aria-label="Previous image"
                        >
                            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="m15 18-6-6 6-6" /></svg>
                        </button>
                        <button
                            type="button"
                            onClick={(event) => {
                                event.stopPropagation();
                                handleNext();
                            }}
                            className="absolute right-4 top-1/2 z-20 inline-flex h-12 w-12 translate-x-2 -translate-y-1/2 items-center justify-center rounded-full border border-white/20 bg-black/40 text-white opacity-0 shadow-xl backdrop-blur-md transition-all duration-300 hover:scale-110 hover:bg-black/60 group-hover:translate-x-0 group-hover:opacity-100 active:scale-95"
                            aria-label="Next image"
                        >
                            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="m9 18 6-6-6-6" /></svg>
                        </button>
                        <div className="absolute bottom-4 left-4 z-20 flex items-center gap-2 rounded-full border border-white/10 bg-black/60 px-4 py-2 font-mono text-xs text-white backdrop-blur-md">
                            <span className="inline-block h-2 w-2 animate-pulse rounded-full bg-[#D2B896]" />
                            <span>{currentIndex + 1} / {allImages.length}</span>
                        </div>
                        {!isPaused && (
                            <div className="absolute bottom-0 left-0 right-0 z-20 h-1 overflow-hidden bg-white/20">
                                <div
                                    key={currentIndex}
                                    className="h-full w-full bg-[#D2B896]"
                                    style={{ animation: 'kw-progress 5s linear forwards' }}
                                />
                            </div>
                        )}
                    </>
                )}

                <button
                    type="button"
                    onClick={() => setIsLightboxOpen(true)}
                    className="absolute right-4 top-4 z-20 inline-flex h-10 w-10 items-center justify-center rounded-full bg-black/50 text-white opacity-0 backdrop-blur-md transition-all duration-300 hover:scale-110 hover:bg-black/70 group-hover:opacity-100"
                    aria-label="Expand image"
                >
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M15 3h6v6" /><path d="M9 21H3v-6" /><path d="M21 3l-7 7" /><path d="M3 21l7-7" /></svg>
                </button>
            </div>

            {allImages.length > 1 && (
                <div className="flex gap-3 overflow-x-auto px-1 pb-3 scrollbar-thin scrollbar-thumb-sand/40">
                    {allImages.map((image, index) => (
                        <button
                            key={index}
                            type="button"
                            onClick={() => setCurrentIndex(index)}
                            className={index === currentIndex
                                ? 'relative aspect-[4/3] w-28 flex-shrink-0 scale-105 overflow-hidden rounded-xl border-2 border-[#D2B896] shadow-lg ring-2 ring-[#D2B896]/30 transition-all duration-300'
                                : 'relative aspect-[4/3] w-28 flex-shrink-0 overflow-hidden rounded-xl border-2 border-pale-sand/60 opacity-60 transition-all duration-300 hover:scale-105 hover:border-sand hover:opacity-100'}
                        >
                            <img src={image} alt={'Thumbnail ' + (index + 1)} className="h-full w-full object-cover" />
                            {index === currentIndex && <div className="absolute inset-0 rounded-xl bg-[#D2B896]/15" />}
                        </button>
                    ))}
                </div>
            )}

            {isLightboxOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/95 p-4 backdrop-blur-md" onClick={() => setIsLightboxOpen(false)}>
                    <div className="relative max-h-[90vh] w-full max-w-6xl">
                        <button type="button" onClick={() => setIsLightboxOpen(false)} className="absolute -top-12 right-0 text-white transition-colors hover:text-[#D2B896]" aria-label="Close lightbox">
                            <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M18 6 6 18" /><path d="m6 6 12 12" /></svg>
                        </button>
                        <img src={allImages[currentIndex]} alt={'Project image ' + (currentIndex + 1)} className="mx-auto max-h-[85vh] w-auto rounded-lg object-contain shadow-2xl" onClick={(event) => event.stopPropagation()} />
                        {allImages.length > 1 && (
                            <>
                                <button type="button" onClick={(event) => { event.stopPropagation(); handlePrev(); }} className="absolute left-4 top-1/2 inline-flex h-14 w-14 -translate-y-1/2 items-center justify-center rounded-full border border-white/20 bg-white/10 text-white backdrop-blur-md transition-all hover:scale-110 hover:bg-white/20 active:scale-95" aria-label="Previous image">
                                    <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="m15 18-6-6 6-6" /></svg>
                                </button>
                                <button type="button" onClick={(event) => { event.stopPropagation(); handleNext(); }} className="absolute right-4 top-1/2 inline-flex h-14 w-14 -translate-y-1/2 items-center justify-center rounded-full border border-white/20 bg-white/10 text-white backdrop-blur-md transition-all hover:scale-110 hover:bg-white/20 active:scale-95" aria-label="Next image">
                                    <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="m9 18 6-6-6-6" /></svg>
                                </button>
                            </>
                        )}
                        <div className="absolute bottom-4 left-1/2 -translate-x-1/2 rounded-full border border-white/10 bg-black/70 px-6 py-2.5 font-mono text-sm text-white backdrop-blur-md">
                            {currentIndex + 1} / {allImages.length}
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
