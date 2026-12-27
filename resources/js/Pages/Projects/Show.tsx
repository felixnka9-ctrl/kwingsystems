import { Link } from '@inertiajs/react';
import BackButton from '../../Components/BackButton';
import CTABand from '../../Components/CTABand';
import ProjectGallery from '../../Components/ProjectGallery';
import PublicLayout from '../../Layouts/PublicLayout';
import { getImageUrl } from '../../lib/getImageUrl';
import { Project } from '../../types/models';

export default function Show({ project, dataAvailable = true }: { project: Project | null; dataAvailable?: boolean }) {
    if (!dataAvailable || !project) {
        return (
            <PublicLayout>
                <main className="mx-auto min-h-[50vh] max-w-6xl px-6 py-20">
                    <BackButton href="/projects" label="Back to Projects" />
                    <p className="mt-10">This project is temporarily unavailable. Please try again shortly.</p>
                </main>
            </PublicLayout>
        );
    }
    const galleryImages = project.gallery_images || [];

    return (
        <PublicLayout>
            <main className="min-h-screen bg-warm-white text-deep-navy antialiased">
                <section className="relative overflow-hidden border-b border-sand/20 bg-deep-navy px-4 py-8 text-warm-white sm:px-6 sm:py-14 lg:px-12 lg:py-16">
                    <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(210,184,150,0.16),transparent_38%),linear-gradient(110deg,rgba(18,26,45,1),rgba(18,26,45,0.92))]" />
                    <div className="relative z-10 mx-auto max-w-[1440px]">
                        <div className="mb-3 sm:mb-6">
                            <BackButton href="/projects" label="Back to Projects" variant="white" />
                        </div>

                        <div className="flex flex-col gap-3 sm:gap-8 lg:flex-row lg:items-end lg:justify-between">
                            <div className="max-w-3xl flex-1">
                                <div className="mb-2 inline-flex items-center gap-2 rounded-full border border-sand/30 bg-sand/10 px-2.5 py-0.5 sm:mb-6 sm:px-3.5 sm:py-1.5">
                                    <span className="font-body text-[10px] font-semibold uppercase tracking-[0.16em] text-sand sm:text-xs">
                                        {project.category}
                                    </span>
                                </div>

                                <h1 className="mb-2 font-display text-xl font-semibold leading-tight text-warm-white sm:mb-5 sm:text-[clamp(36px,4.5vw,64px)] sm:leading-[1.08]">
                                    {project.title}
                                </h1>

                                <div className="flex items-center gap-2 font-body text-sm text-pale-sand sm:gap-3 sm:text-lg">
                                    <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-sand/30 bg-sand/15 sm:h-10 sm:w-10">
                                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#D2B896" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="sm:h-[18px] sm:w-[18px]">
                                            <path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z" />
                                            <circle cx="12" cy="10" r="3" />
                                        </svg>
                                    </div>
                                    <span>{project.location}</span>
                                </div>
                            </div>

                            <div className="flex flex-wrap gap-2 sm:gap-4 lg:justify-end">
                                {project.year && (
                                    <div className="rounded-lg border border-white/10 bg-white/5 px-3 py-2 backdrop-blur-md sm:rounded-xl sm:px-6 sm:py-3.5">
                                        <span className="mb-0.5 block font-mono text-[10px] uppercase tracking-wider text-muted-text sm:mb-1 sm:text-[11px]">Year</span>
                                        <span className="font-body text-sm font-semibold text-sand sm:text-base">{project.year}</span>
                                    </div>
                                )}
                                {project.size && (
                                    <div className="rounded-lg border border-white/10 bg-white/5 px-3 py-2 backdrop-blur-md sm:rounded-xl sm:px-6 sm:py-3.5">
                                        <span className="mb-0.5 block font-mono text-[10px] uppercase tracking-wider text-muted-text sm:mb-1 sm:text-[11px]">Size</span>
                                        <span className="font-body text-sm font-semibold text-sand sm:text-base">{project.size.toLocaleString()} {project.size_unit || 'm²'}</span>
                                    </div>
                                )}
                                {project.status && (
                                    <div className="rounded-lg border border-white/10 bg-white/5 px-3 py-2 backdrop-blur-md sm:rounded-xl sm:px-6 sm:py-3.5">
                                        <span className="mb-0.5 block font-mono text-[10px] uppercase tracking-wider text-muted-text sm:mb-1 sm:text-[11px]">Status</span>
                                        <span className="font-body text-sm font-semibold text-sand sm:text-base">{project.status}</span>
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                </section>

                <section className="bg-warm-white px-6 pt-20 lg:px-12">
                    <div className="mx-auto max-w-4xl">
                        <div className="mb-8">
                            <span className="mb-2 block font-body text-xs font-semibold uppercase tracking-[0.16em] text-sand">Visual Showcase</span>
                            <h2 className="font-display text-3xl font-semibold text-deep-navy">Project Gallery</h2>
                        </div>
                        <ProjectGallery images={galleryImages} mainImage={getImageUrl(project.image)} />
                    </div>
                </section>

                <section className="bg-warm-white px-6 py-24 lg:px-12">
                    <div className="mx-auto grid max-w-[1440px] grid-cols-1 gap-12 lg:grid-cols-12">
                        <div className="lg:col-span-8">
                            <div className="rounded-2xl border border-pale-sand/60 bg-white p-8 shadow-xl lg:p-12">
                                <span className="mb-3 block font-body text-xs font-semibold uppercase tracking-[0.16em] text-sand">Overview</span>
                                <h2 className="mb-8 font-display text-3xl font-semibold text-deep-navy">About This Project</h2>
                                {project.detailed_description ? (
                                    <div className="space-y-4 whitespace-pre-line font-body text-base leading-relaxed text-charcoal">{project.detailed_description}</div>
                                ) : project.description ? (
                                    <p className="font-body text-base leading-relaxed text-charcoal">{project.description}</p>
                                ) : (
                                    <p className="font-body text-base italic text-muted-text">No detailed description available.</p>
                                )}
                            </div>
                        </div>

                        <div className="space-y-6 lg:sticky lg:top-28 lg:col-span-4 lg:self-start">
                            <div className="rounded-2xl border border-sand/20 bg-deep-navy p-8 text-warm-white shadow-xl">
                                <span className="mb-2 block font-mono text-[11px] uppercase tracking-[0.2em] text-muted-text">Specifications</span>
                                <h3 className="mb-6 border-b border-sand/20 pb-4 font-display text-2xl font-semibold text-sand">Project Details</h3>
                                <dl className="space-y-4 font-body">
                                    <div className="flex items-start justify-between border-b border-white/5 pb-3">
                                        <dt className="text-xs uppercase tracking-wider text-muted-text">Category</dt>
                                        <dd className="text-right text-base font-medium text-warm-white">{project.category}</dd>
                                    </div>
                                    <div className="flex items-start justify-between border-b border-white/5 pb-3">
                                        <dt className="text-xs uppercase tracking-wider text-muted-text">Location</dt>
                                        <dd className="text-right text-base font-medium text-warm-white">{project.location}</dd>
                                    </div>
                                    {project.client && (
                                        <div className="flex items-start justify-between border-b border-white/5 pb-3">
                                            <dt className="text-xs uppercase tracking-wider text-muted-text">Client</dt>
                                            <dd className="text-right text-base font-medium text-warm-white">{project.client}</dd>
                                        </div>
                                    )}
                                    {project.year && (
                                        <div className="flex items-start justify-between border-b border-white/5 pb-3">
                                            <dt className="text-xs uppercase tracking-wider text-muted-text">Year</dt>
                                            <dd className="text-right text-base font-medium text-warm-white">{project.year}</dd>
                                        </div>
                                    )}
                                    {project.size && (
                                        <div className="flex items-start justify-between border-b border-white/5 pb-3">
                                            <dt className="text-xs uppercase tracking-wider text-muted-text">Size</dt>
                                            <dd className="text-right text-base font-medium text-warm-white">{project.size.toLocaleString()} {project.size_unit || 'm²'}</dd>
                                        </div>
                                    )}
                                    {project.status && (
                                        <div className="flex items-start justify-between">
                                            <dt className="text-xs uppercase tracking-wider text-muted-text">Status</dt>
                                            <dd className="text-right text-base font-medium text-sand">{project.status}</dd>
                                        </div>
                                    )}
                                </dl>
                            </div>

                            <Link href="/contact" className="flex w-full items-center justify-center gap-2 rounded-2xl bg-sand px-6 py-4 font-body text-base font-semibold text-deep-navy shadow-lg transition-colors hover:bg-sand/90">
                                Book Free Consultation
                                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                    <path d="M5 12h14" />
                                    <path d="m12 5 7 7-7 7" />
                                </svg>
                            </Link>
                        </div>
                    </div>
                </section>

                <CTABand
                    headline="Ready to Build Your Vision?"
                    subline="Discuss your project with our design & construction experts. We respond within 24 hours."
                    primaryCta={{ label: 'Start Your Project', href: '/contact' }}
                    secondaryCta={{ label: 'Call Us', href: 'tel:+254712345678' }}
                />
            </main>
        </PublicLayout>
    );
}
