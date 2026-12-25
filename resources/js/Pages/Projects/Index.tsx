import PublicLayout from '../../Layouts/PublicLayout';
import BackButton from '../../Components/BackButton';
import ProjectsFilter from '../../Components/ProjectsFilter';
import { Project } from '../../types/models';

export default function Projects({ projects = [], projectsAvailable = true }: { projects: Project[]; projectsAvailable?: boolean }) {
    return (
        <PublicLayout>
            <main>
                <section className="relative overflow-hidden border-b border-sand/20 bg-deep-navy px-4 py-8 text-warm-white sm:px-6 sm:py-14 lg:px-12 lg:py-16">
                    <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(210,184,150,0.16),transparent_38%),linear-gradient(110deg,rgba(18,26,45,1),rgba(18,26,45,0.92))]" />
                    <div className="relative mx-auto max-w-[1440px]">
                        <BackButton href="/" label="Back to Home" variant="white" />
                        <span className="mt-3 mb-1 block font-body text-[10px] font-semibold uppercase tracking-[0.16em] text-sand sm:mt-4 sm:mb-2 sm:text-xs">
                            Our Work
                        </span>
                        <h1 className="font-display text-2xl font-semibold leading-tight text-warm-white sm:text-[clamp(38px,4.5vw,62px)]">
                            Projects
                        </h1>
                        <p className="mt-2 max-w-2xl font-body text-sm leading-snug text-pale-sand sm:mt-5 sm:text-lg sm:leading-relaxed">
                            Architecture, interiors, and design-build work across the Kenyan coast.
                        </p>
                    </div>
                </section>

                <ProjectsFilter projects={projects} available={projectsAvailable} />
            </main>
        </PublicLayout>
    );
}
