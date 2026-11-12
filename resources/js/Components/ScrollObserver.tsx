import { useEffect } from 'react';
import { usePage } from '@inertiajs/react';

export default function ScrollObserver() {
    const { url } = usePage();

    useEffect(() => {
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

        const elements = document.querySelectorAll('.fade-up');
        elements.forEach((element) => observer.observe(element));

        return () => {
            elements.forEach((element) => observer.unobserve(element));
            observer.disconnect();
        };
    }, [url]);

    return null;
}
