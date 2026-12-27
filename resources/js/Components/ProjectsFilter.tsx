import { Link } from '@inertiajs/react';
import { useMemo, useState } from 'react';
import { getImageUrl } from '../lib/getImageUrl';
import { Project } from '../types/models';

export default function ProjectsFilter({ projects = [], available = true }: { projects?: Project[]; available?: boolean }) {
    const [activeCategory, setActiveCategory] = useState('All');

    const categories = useMemo(() => {
        const uniqueCategories = new Set(projects.map((project) => project.category));

        return ['All', ...Array.from(uniqueCategories)];
    }, [projects]);

    const filteredProjects = useMemo(() => {
        return projects.filter((project) => activeCategory === 'All' || project.category === activeCategory);
    }, [projects, activeCategory]);

    return (
        <>
            <section className="sticky top-20 z-30 border-b border-pale-sand bg-warm-white px-6 py-4 shadow-sm lg:px-12">
                <div className="mx-auto flex max-w-[1440px] flex-wrap gap-2">
                    {categories.map((category) => (
                        <button
                            key={category}
                            type="button"
                            onClick={() => setActiveCategory(category)}
                            className={activeCategory === category
                                ? 'rounded-full border border-deep-navy bg-deep-navy px-5 py-2 font-body text-sm text-warm-white transition-all duration-300'
                                : 'rounded-full border border-pale-sand px-5 py-2 font-body text-sm text-muted-text transition-all duration-300 hover:border-sand hover:text-charcoal'}
                        >
                            {category}
                        </button>
                    ))}
                </div>
            </section>

            <section className="min-h-[50vh] bg-warm-white px-6 py-12 lg:px-12">
                <div className="mx-auto max-w-[1440px]">
                    {!available ? <p className="py-12 text-center text-charcoal">Projects are temporarily unavailable. Please try again shortly.</p> : filteredProjects.length === 0 ? (
                        <div className="py-20 text-center">
                            <p className="font-body text-lg text-gray-500">No projects match your selected filters.</p>
                            <button
                                type="button"
                                onClick={() => setActiveCategory('All')}
                                className="mt-4 font-medium text-sand underline hover:text-deep-navy"
                            >
                                Clear Filters
                            </button>
                        </div>
                    ) : (
                        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
                            {filteredProjects.map((project) => (
                                <Link key={project.id} href={'/projects/' + project.id} className="group block cursor-pointer">
                                    <div className="aspect-[4/3] overflow-hidden rounded-lg bg-gray-100">
                                        <img
                                            src={getImageUrl(project.image)}
                                            alt={project.title}
                                            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                                        />
                                    </div>
                                    <h3 className="mt-4 font-body text-lg font-medium text-charcoal transition-colors group-hover:text-sand">
                                        {project.title}
                                    </h3>
                                    <p className="mt-1 font-body text-xs text-muted-text">
                                        {project.category} · {project.location}
                                    </p>
                                    {project.description && (
                                        <p className="mt-2 line-clamp-2 font-body text-sm text-muted-text">{project.description}</p>
                                    )}
                                </Link>
                            ))}
                        </div>
                    )}
                </div>
            </section>
        </>
    );
}
