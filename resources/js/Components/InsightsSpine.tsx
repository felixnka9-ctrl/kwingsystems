import { useEffect, useState } from 'react';
import { InsightHeading } from '../lib/insights';

export default function InsightsSpine({ headings, accentColor }: { headings: InsightHeading[]; accentColor: string }) {
    const [activeId, setActiveId] = useState<string | null>(null);
    const [progress, setProgress] = useState(0);

    useEffect(() => {
        const article = document.getElementById('article-body');
        if (!article || !headings.length) return;

        const onScroll = () => {
            const rect = article.getBoundingClientRect();
            const totalScrollableHeight = rect.height - window.innerHeight + 100;
            setProgress(totalScrollableHeight > 0 ? Math.min(Math.max(-rect.top / totalScrollableHeight, 0), 1) : 0);
        };

        const observer = new IntersectionObserver(
            (entries) => {
                const visible = entries.find((entry) => entry.isIntersecting);
                if (visible) setActiveId(visible.target.id);
            },
            { rootMargin: '-20% 0px -60% 0px', threshold: 0 },
        );

        headings.forEach((heading) => {
            const element = document.getElementById(heading.id);
            if (element) observer.observe(element);
        });

        window.addEventListener('scroll', onScroll, { passive: true });
        onScroll();

        if (window.location.hash) {
            document.getElementById(window.location.hash.slice(1))?.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }

        return () => {
            window.removeEventListener('scroll', onScroll);
            observer.disconnect();
        };
    }, [headings]);

    if (!headings.length) return null;

    return (
        <nav className="sticky top-32 hidden h-fit max-w-[200px] select-none font-mono lg:block">
            <div className="relative pl-6">
                <div className="absolute bottom-0 left-0 top-0 w-px bg-gray-200" />
                <div className="absolute left-0 top-0 w-px transition-[height] duration-100 ease-out" style={{ height: String(progress * 100) + '%', backgroundColor: accentColor }} />
                <p className="mb-4 font-mono text-[10px] font-semibold uppercase tracking-widest text-gray-400">Contents</p>
                <ul className="flex flex-col gap-3">
                    {headings.map((heading) => (
                        <li key={heading.id} style={{ paddingLeft: Math.max(0, (heading.level - 2) * 12) }}>
                            <a
                                href={'#' + heading.id}
                                onClick={(event) => {
                                    event.preventDefault();
                                    window.history.pushState(null, '', '#' + heading.id);
                                    document.getElementById(heading.id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
                                }}
                                className="block text-xs leading-relaxed text-gray-400 transition-colors duration-150 hover:text-gray-700"
                                style={{ color: activeId === heading.id ? accentColor : undefined }}
                            >
                                {heading.text}
                            </a>
                        </li>
                    ))}
                </ul>
            </div>
        </nav>
    );
}
