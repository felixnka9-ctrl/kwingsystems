import { useEffect, useRef, useState } from 'react';

interface CounterProps {
    target: number;
    suffix?: string;
    className?: string;
}

export default function Counter({ target, suffix = '', className = '' }: CounterProps) {
    const [count, setCount] = useState(0);
    const ref = useRef<HTMLSpanElement>(null);
    const hasAnimated = useRef(false);

    useEffect(() => {
        const element = ref.current;
        if (!element) return;

        const observer = new IntersectionObserver(
            (entries) => {
                entries.forEach((entry) => {
                    if (entry.isIntersecting && !hasAnimated.current) {
                        hasAnimated.current = true;
                        let startTimestamp: number | null = null;
                        const duration = 800;

                        const step = (timestamp: number) => {
                            if (!startTimestamp) startTimestamp = timestamp;
                            const progress = Math.min((timestamp - startTimestamp) / duration, 1);
                            const easeOutQuad = 1 - (1 - progress) * (1 - progress);
                            setCount(Math.round(easeOutQuad * target));

                            if (progress < 1) {
                                requestAnimationFrame(step);
                            }
                        };

                        requestAnimationFrame(step);
                    }
                });
            },
            { threshold: 0.2 },
        );

        observer.observe(element);

        return () => {
            observer.disconnect();
        };
    }, [target]);

    return (
        <span ref={ref} className={`font-display ${className}`}>
            {count}
            {suffix}
        </span>
    );
}
