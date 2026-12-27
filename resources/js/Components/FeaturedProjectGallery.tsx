import { ArrowLeft, ArrowRight } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { getImageUrl } from '../lib/getImageUrl';
import type { Project } from '../types/models';
import { SkeletonBlock } from './ContentSkeleton';

type FeaturedProject = Pick<Project, 'id' | 'title' | 'location' | 'image'> & { href: string };

export default function FeaturedProjectGallery({ url }: { url: string }) {
    const [projects, setProjects] = useState<FeaturedProject[] | null>(null);
    const trackRef = useRef<HTMLDivElement>(null);
    const [edges, setEdges] = useState({ start: true, end: true });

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
        const updateEdges = () => setEdges({
            start: track.scrollLeft <= 1,
            end: track.scrollLeft + track.clientWidth >= track.scrollWidth - 1,
        });
        const observer = new ResizeObserver(updateEdges);
        observer.observe(track);
        track.addEventListener('scroll', updateEdges, { passive: true });
        updateEdges();
        return () => {
            observer.disconnect();
            track.removeEventListener('scroll', updateEdges);
        };
    }, [projects]);

    function scrollCard(direction: number) {
        const track = trackRef.current;
        if (!track || track.children.length < 2) return;
        const stride = track.children[1].getBoundingClientRect().left - track.children[0].getBoundingClientRect().left;
        track.scrollBy({
            left: direction * stride,
            behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth',
        });
    }

    if (projects === null) {
        return (
            <div role="status" aria-label="Loading featured projects" aria-busy="true" className="grid min-w-0 grid-flow-col auto-cols-[85%] gap-3 overflow-hidden sm:auto-cols-[calc((100%-0.75rem)/2)] lg:auto-cols-[calc((100%-1.5rem)/3)]">
                {[0, 1, 2].map(index => <SkeletonBlock key={index} className="aspect-square rounded-xl" />)}
            </div>
        );
    }
    if (!projects.length) return <p>No featured projects yet.</p>;

    return (
        <div className="min-w-0">
            <div ref={trackRef} id="featured-project-cards" role="region" aria-label="Featured projects" tabIndex={0}
                className="grid snap-x snap-mandatory grid-flow-col auto-cols-[85%] gap-3 overflow-x-auto pb-2 sm:auto-cols-[calc((100%-0.75rem)/2)] lg:auto-cols-[calc((100%-1.5rem)/3)]">
                {projects.map(project => (
                    <a key={project.id} href={project.href} className="group relative flex aspect-square snap-start items-end overflow-hidden rounded-xl bg-charcoal text-white focus-visible:outline-offset-[-3px]">
                        <img src={getImageUrl(project.image)} loading="lazy" alt="" className="absolute inset-0 size-full object-cover transition-transform duration-500 group-hover:scale-105" />
                        <div className="relative flex w-full items-end justify-between gap-2 bg-linear-to-t from-black/95 via-black/60 to-transparent px-4 pt-16 pb-4">
                            <div><h3 className="font-semibold leading-tight">{project.title}</h3><p className="text-sm">{project.location}</p></div>
                            <ArrowRight className="size-8 shrink-0 rounded-full border border-sand p-1.5 text-sand" />
                        </div>
                    </a>
                ))}
            </div>
            {!(edges.start && edges.end) && (
                <div className="mt-2 flex justify-end gap-2">
                    <button type="button" aria-label="Previous project" aria-controls="featured-project-cards" disabled={edges.start} onClick={() => scrollCard(-1)} className="grid size-10 place-items-center rounded-full border border-sand disabled:opacity-35"><ArrowLeft size={18} /></button>
                    <button type="button" aria-label="Next project" aria-controls="featured-project-cards" disabled={edges.end} onClick={() => scrollCard(1)} className="grid size-10 place-items-center rounded-full border border-sand disabled:opacity-35"><ArrowRight size={18} /></button>
                </div>
            )}
        </div>
    );
}
