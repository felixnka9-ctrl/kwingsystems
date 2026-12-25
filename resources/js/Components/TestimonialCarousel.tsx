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
        <section className="relative overflow-hidden bg-[#121A2D] px-4 py-8 sm:px-6 sm:py-24 lg:px-12 lg:py-32">
            <div className="relative mx-auto max-w-6xl text-center">
                <div
                    key={currentIndex}
                    className="relative mx-auto w-1/2 rounded-xl border-2 border-[#D2B896] bg-white p-2 shadow-lg transition-opacity duration-1000 sm:w-[66vw] sm:max-w-[520px] sm:rounded-2xl sm:border-4 sm:p-6 lg:p-9"
                >
                    <span className="absolute -top-1 left-3 font-serif text-lg leading-none text-[#0F6E56]/25 sm:left-7 sm:text-6xl">&ldquo;</span>

                    <blockquote className={`mt-1 mb-2 text-[10px] leading-snug text-neutral-800 sm:mt-3 sm:mb-5 sm:text-[17px] sm:leading-relaxed ${currentFont}`}>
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

                <div className="mt-4 flex justify-center gap-2 sm:mt-8">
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
