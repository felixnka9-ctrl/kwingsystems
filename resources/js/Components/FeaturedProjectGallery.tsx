import { ArrowRight } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { getImageUrl } from '../lib/getImageUrl';
import type { Project } from '../types/models';
import { SkeletonBlock } from './ContentSkeleton';

type FeaturedProject = Pick<Project, 'id' | 'title' | 'location' | 'image'> & { href: string };

export default function FeaturedProjectGallery({ url }: { url: string }) {
    const [projects, setProjects] = useState<FeaturedProject[] | null>(null);
    const trackRef = useRef<HTMLDivElement>(null);
    const [activeIndex, setActiveIndex] = useState(0);

    useEffect(() => {
        const controller = new AbortController();
        let timer: number;
        let delay = 3000;

        async function loadProjects() {
            try {
                const response = await fetch(url, { headers: { Accept: 'application/json' }, signal: controller.signal });
                if (!response.ok) throw new Error('Featured projects unavailable');
                const cards: FeaturedProject[] = await response.json();
                if (!Array.isArray(cards)) throw new Error('Invalid featured projects response');
                if (!controller.signal.aborted) setProjects(cards);
            } catch {
                if (controller.signal.aborted) return;
                timer = window.setTimeout(loadProjects, delay);
                delay = Math.min(delay * 2, 60000);
            }
        }

        void loadProjects();
        return () => {
            controller.abort();
            window.clearTimeout(timer);
        };
    }, [url]);

    useEffect(() => {
        const track = trackRef.current;
        if (!track) return;
        const updateActiveDot = () => {
            const firstCard = track.children.item(0);
            const secondCard = track.children.item(1);
            if (!firstCard || !secondCard) {
                setActiveIndex(0);
                return;
            }
            const cardStride = (secondCard as HTMLElement).offsetLeft - (firstCard as HTMLElement).offsetLeft;
            if (cardStride > 0) {
                setActiveIndex(Math.min(track.children.length - 1, Math.round(track.scrollLeft / cardStride)));
            }
        };
        const observer = new ResizeObserver(updateActiveDot);
        observer.observe(track);
        track.addEventListener('scroll', updateActiveDot, { passive: true });
        updateActiveDot();
        return () => {
            observer.disconnect();
            track.removeEventListener('scroll', updateActiveDot);
        };
    }, [projects]);

    function scrollToProject(index: number) {
        const track = trackRef.current;
        const firstCard = track?.children.item(0) as HTMLElement | null;
        const selectedCard = track?.children.item(index) as HTMLElement | null;
        if (!track || !firstCard || !selectedCard) return;
        track.scrollTo({
            left: selectedCard.offsetLeft - firstCard.offsetLeft,
            behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth',
        });
    }

    if (projects === null) {
        return (
            <div role="status" aria-label="Loading featured projects" aria-busy="true" className="grid min-w-0 grid-flow-col auto-cols-[calc((100%-0.75rem)/2)] gap-3 overflow-hidden lg:auto-cols-[calc((100%-1.5rem)/3)]">
                {[0, 1, 2].map(index => <SkeletonBlock key={index} className="aspect-square rounded-xl" />)}
            </div>
        );
    }
    if (!projects.length) return <p>No featured projects yet.</p>;

    return (
        <div className="min-w-0">
            <div ref={trackRef} id="featured-project-cards" role="region" aria-label="Featured projects" tabIndex={0}
                className="featured-projects-track grid snap-x snap-mandatory grid-flow-col auto-cols-[calc((100%-0.75rem)/2)] gap-3 overflow-x-auto pb-2 lg:auto-cols-[calc((100%-1.5rem)/3)]">
                {projects.map(project => (
                    <a key={project.id} href={project.href} className="group relative flex aspect-square snap-start items-end overflow-hidden rounded-xl bg-charcoal text-white focus-visible:outline-offset-[-3px]">
                        <img src={getImageUrl(project.image)} loading="lazy" alt="" className="absolute inset-0 size-full object-cover transition-transform duration-500 group-hover:scale-105" />
                        <div className="relative flex w-full items-end justify-between gap-1.5 bg-linear-to-t from-black/95 via-black/60 to-transparent px-3 pt-12 pb-3 sm:gap-2 sm:px-4 sm:pt-16 sm:pb-4">
                            <div><h3 className="text-sm font-semibold leading-tight sm:text-base">{project.title}</h3><p className="text-xs sm:text-sm">{project.location}</p></div>
                            <ArrowRight className="size-7 shrink-0 rounded-full border border-sand p-1.5 text-sand sm:size-8" />
                        </div>
                    </a>
                ))}
            </div>
            {projects.length > 1 && (
                <nav aria-label="Featured project slides" className="mt-2 flex justify-center gap-2.5">
                    {projects.map((project, index) => (
                        <button key={project.id} type="button" aria-label={`Show project ${index + 1}: ${project.title}`}
                            aria-controls="featured-project-cards" aria-current={index === activeIndex ? 'true' : undefined}
                            onClick={() => scrollToProject(index)}
                            className={`h-2.5 rounded-full transition-[width,background-color] duration-300 ${index === activeIndex ? 'w-3 bg-sand' : 'w-2.5 bg-deep-navy/20 hover:bg-sand/70'}`} />
                    ))}
                </nav>
            )}
        </div>
    );
}
