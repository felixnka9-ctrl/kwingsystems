import { Link, router } from '@inertiajs/react';
import { ArrowUpRight, BriefcaseBusiness, Clock3, MapPin, Plus, Users } from 'lucide-react';
import AdminLayout from '../../../Layouts/AdminLayout';

type JobPost = {
    id: string;
    public_id: string;
    title: string;
    department: string;
    location: string;
    employment_type: string;
    status: 'DRAFT' | 'PUBLISHED';
    expires_at: string | null;
    closed_at: string | null;
    applications_count: number;
};

type JobsPage = {
    data: JobPost[];
    current_page: number;
    last_page: number;
    prev_page_url: string | null;
    next_page_url: string | null;
};

export default function Index({ jobs, stats }: { jobs: JobsPage; stats: { total: number; open: number; applications: number } }) {
    const toggleClosed = (job: JobPost) => {
        router.patch(`/admin/careers/${job.id}/toggle-closed`, {}, { preserveScroll: true });
    };

    return (
        <AdminLayout>
            <div className="space-y-6 pb-12 font-body">
                <header className="flex flex-col justify-between gap-5 rounded-3xl border border-slate-800 bg-[#121A2D] p-6 text-white shadow-sm sm:flex-row sm:items-end sm:p-8">
                    <div>
                        <p className="font-mono text-[10px] font-semibold uppercase tracking-[.18em] text-[#D2B896]">People &amp; opportunities</p>
                        <h1 className="mt-2 font-display text-3xl font-semibold sm:text-4xl">Careers</h1>
                        <p className="mt-2 max-w-xl text-sm leading-relaxed text-slate-300">Create openings, review applicants, and close a role when you are no longer accepting applications.</p>
                    </div>
                    <Link href="/admin/careers/create" className="inline-flex w-fit items-center gap-2 rounded-xl bg-[#D2B896] px-4 py-3 text-sm font-semibold text-[#121A2D] transition hover:bg-[#E6D1B3]">
                        <Plus className="size-4" /> Post a job
                    </Link>
                </header>

                <div className="grid gap-3 sm:grid-cols-3">
                    {[
                        { label: 'All job posts', value: stats.total, icon: BriefcaseBusiness },
                        { label: 'Open positions', value: stats.open, icon: Clock3 },
                        { label: 'Applications received', value: stats.applications, icon: Users },
                    ].map(({ label, value, icon: Icon }) => (
                        <div key={label} className="flex items-center gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                            <span className="flex size-11 items-center justify-center rounded-xl bg-[#F7F3ED] text-[#8A6C45]"><Icon className="size-5" /></span>
                            <div><p className="text-xs font-medium text-slate-500">{label}</p><p className="mt-1 font-display text-2xl font-semibold text-[#121A2D]">{value}</p></div>
                        </div>
                    ))}
                </div>

                <section aria-label="Job posts" className="space-y-3">
                    {jobs.data.length ? jobs.data.map((job) => {
                        const isClosed = Boolean(job.closed_at);
                        const isExpired = Boolean(job.expires_at && new Date(job.expires_at).getTime() < Date.now());
                        const state = isClosed ? 'Closed' : isExpired ? 'Expired' : job.status === 'PUBLISHED' ? 'Published' : 'Draft';
                        const badgeClass = isClosed || isExpired
                            ? 'border-slate-200 bg-slate-100 text-slate-600'
                            : job.status === 'PUBLISHED'
                                ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
                                : 'border-amber-200 bg-amber-50 text-amber-700';

                        return (
                            <article key={job.id} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
                                <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
                                    <div className="min-w-0">
                                        <div className="flex flex-wrap items-center gap-2">
                                            <span className={`rounded-full border px-2.5 py-1 font-mono text-[10px] font-bold uppercase tracking-wider ${badgeClass}`}>{state}</span>
                                            <span className="text-xs text-slate-400">{job.department}</span>
                                        </div>
                                        <h2 className="mt-3 font-display text-xl font-semibold text-[#121A2D] sm:text-2xl">{job.title}</h2>
                                        <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs text-slate-500">
                                            <span className="inline-flex items-center gap-1.5"><MapPin className="size-3.5" />{job.location}</span>
                                            <span>{job.employment_type}</span>
                                            {job.expires_at && <span>Closes {new Date(job.expires_at).toLocaleDateString('en-KE')}</span>}
                                        </div>
                                    </div>

                                    <div className="flex flex-wrap items-center gap-2 border-t border-slate-100 pt-4 lg:shrink-0 lg:border-0 lg:pt-0">
                                        <Link href={`/admin/careers-applications?job=${job.id}`} className="inline-flex items-center gap-2 rounded-xl border border-slate-200 px-3 py-2.5 text-xs font-semibold text-slate-700 transition hover:border-[#D2B896] hover:bg-[#FBF8F2]">
                                            <Users className="size-4" /> {job.applications_count} applications
                                        </Link>
                                        <Link href={`/admin/careers/${job.id}/edit`} className="rounded-xl border border-slate-200 px-3 py-2.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-50">Edit</Link>
                                        {job.status === 'PUBLISHED' && !isExpired && (
                                            <a href={`/career/${job.public_id}`} target="_blank" rel="noreferrer" aria-label={`View public post for ${job.title}`} className="rounded-xl border border-slate-200 p-2.5 text-slate-600 transition hover:bg-slate-50">
                                                <ArrowUpRight className="size-4" />
                                            </a>
                                        )}
                                        <button type="button" onClick={() => toggleClosed(job)} className={`rounded-xl px-3 py-2.5 text-xs font-semibold transition ${isClosed ? 'bg-[#F7F3ED] text-[#735A39] hover:bg-[#EFE5D7]' : 'bg-[#121A2D] text-white hover:bg-slate-700'}`}>
                                            {isClosed ? 'Reopen' : 'Close post'}
                                        </button>
                                    </div>
                                </div>
                            </article>
                        );
                    }) : (
                        <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-16 text-center">
                            <span className="mx-auto flex size-12 items-center justify-center rounded-2xl bg-[#F7F3ED] text-[#8A6C45]"><BriefcaseBusiness className="size-5" /></span>
                            <h2 className="mt-4 font-display text-xl font-semibold text-[#121A2D]">No job posts yet</h2>
                            <p className="mt-1 text-sm text-slate-500">Create the first opening to start receiving applications.</p>
                            <Link href="/admin/careers/create" className="mt-5 inline-flex items-center gap-2 rounded-xl bg-[#121A2D] px-4 py-2.5 text-sm font-semibold text-white"><Plus className="size-4" />Post a job</Link>
                        </div>
                    )}
                </section>

                {jobs.last_page > 1 && <nav aria-label="Job post pages" className="flex items-center justify-between rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm">
                    {jobs.prev_page_url ? <Link href={jobs.prev_page_url} className="font-semibold text-slate-600 hover:text-[#121A2D]">← Previous</Link> : <span className="text-slate-300">← Previous</span>}
                    <span className="text-xs text-slate-500">Page {jobs.current_page} of {jobs.last_page}</span>
                    {jobs.next_page_url ? <Link href={jobs.next_page_url} className="font-semibold text-slate-600 hover:text-[#121A2D]">Next →</Link> : <span className="text-slate-300">Next →</span>}
                </nav>}
            </div>
        </AdminLayout>
    );
}
