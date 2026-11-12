import PublicLayout from '../../Layouts/PublicLayout';
import BackButton from '../../Components/BackButton';
import ProjectsFilter from '../../Components/ProjectsFilter';
import { Project } from '../../types/models';

export default function Projects({ projects = [] }: { projects: Project[] }) {
    return (
        <PublicLayout>
            <main>
                <section className="bg-deep-navy px-4 pb-6 pt-6 text-warm-white sm:px-6 sm:pb-20 sm:pt-32 lg:px-12">
                    <div className="mx-auto max-w-[1440px]">
                        <BackButton href="/" label="Back to Home" variant="white" />
                        <span className="mt-3 mb-1 block font-body text-[10px] font-semibold uppercase tracking-[0.16em] text-sand sm:mt-6 sm:mb-3 sm:text-xs">
                            Our Work
                        </span>
                        <h1 className="font-display text-2xl font-semibold leading-tight text-warm-white sm:text-[clamp(42px,5vw,72px)]">
                            Projects
                        </h1>
                        <p className="mt-2 max-w-2xl font-body text-sm leading-snug text-pale-sand sm:mt-5 sm:text-lg sm:leading-relaxed">
                            Architecture, interiors, and design-build work across the Kenyan coast.
                        </p>
                    </div>
                </section>

                <ProjectsFilter projects={projects} />
            </main>
        </PublicLayout>
    );
}
