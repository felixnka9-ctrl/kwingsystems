import { useEffect, useState } from 'react';
import { Testimonial } from '../types/models';

const fonts = ['font-serif', 'font-sans', 'font-mono'];

interface TestimonialCarouselProps {
    testimonials: Testimonial[];
}

export default function TestimonialCarousel({ testimonials }: TestimonialCarouselProps) {
    const [currentIndex, setCurrentIndex] = useState(0);

    useEffect(() => {
        if (testimonials.length === 0) return;

        const interval = setInterval(() => {
            setCurrentIndex((previous) => (previous + 1) % testimonials.length);
        }, 6000);

        return () => clearInterval(interval);
    }, [testimonials.length]);

    if (testimonials.length === 0) return null;

    const currentTestimonial = testimonials[currentIndex];
    const currentFont = fonts[currentIndex % fonts.length];

    return (
        <section className="relative overflow-hidden bg-[#121A2D] px-4 py-6 sm:px-6 sm:py-8 lg:px-12 lg:py-10">
            <div className="relative mx-auto max-w-6xl text-center">
                <div
                    key={currentIndex}
                    className="relative mx-auto w-[min(90%,620px)] rounded-xl border-2 border-[#D2B896] bg-white p-4 shadow-lg transition-opacity duration-1000 sm:rounded-2xl sm:border-4 sm:p-5"
                >
                    <span className="absolute -top-1 left-3 font-serif text-lg leading-none text-[#0F6E56]/25 sm:left-5 sm:text-4xl">&ldquo;</span>

                    <blockquote className={`mt-2 mb-3 px-2 text-sm leading-snug text-neutral-800 sm:mt-2 sm:mb-4 sm:text-[15px] sm:leading-snug ${currentFont}`}>
                        {currentTestimonial.content}
                    </blockquote>

                    <div className="flex items-center gap-1.5 text-left sm:gap-3">
                        <div className="h-0.5 w-4 bg-[#0F6E56] sm:w-8" />
                        <div>
                            <p className="font-sans text-[10px] font-semibold text-neutral-900 sm:text-sm">{currentTestimonial.name}</p>
                            {currentTestimonial.role && <p className="font-sans text-[9px] text-neutral-500 sm:text-xs">{currentTestimonial.role}</p>}
                        </div>
                    </div>

                    <div className="absolute -bottom-1.5 left-5 h-3 w-3 rotate-45 rounded-br-sm border-b-2 border-r-2 border-[#D2B896] bg-white sm:-bottom-3.5 sm:left-[60px] sm:h-6 sm:w-6 sm:border-b-4 sm:border-r-4" />
                </div>

                <div className="mt-3 flex justify-center gap-2 sm:mt-4">
                    {testimonials.map((testimonial, index) => (
                        <button
                            key={testimonial.id}
                            type="button"
                            onClick={() => setCurrentIndex(index)}
                            className={`h-2 rounded-full transition-all ${index === currentIndex ? 'w-8 bg-[#D2B896]' : 'w-2 bg-[#D2B896]/30 hover:bg-[#D2B896]/50'}`}
                            aria-label={`Go to testimonial ${index + 1}`}
                        />
                    ))}
                </div>
            </div>
        </section>
    );
}
