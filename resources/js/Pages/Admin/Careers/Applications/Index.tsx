import { Link, router } from '@inertiajs/react';
import { ArrowRight, BriefcaseBusiness, Filter, Users } from 'lucide-react';
import AdminLayout from '../../../../Layouts/AdminLayout';

type ApplicationRow = {
    id: string;
    name: string;
    email: string;
    phone: string;
    status: { value: string } | string;
    created_at: string;
    job_post?: { title: string } | null;
};

type ApplicationsPage = {
    data: ApplicationRow[];
    current_page: number;
    last_page: number;
    total: number;
    prev_page_url: string | null;
    next_page_url: string | null;
};

export default function Index({
    applications,
    statuses = ['NEW', 'REVIEWING', 'SHORTLISTED', 'REJECTED', 'HIRED'],
    filters = { job: '', status: '' },
}: {
    applications: ApplicationsPage;
    statuses?: string[];
    filters?: { job: string; status: string };
}) {
    const updateFilter = (status: string) => {
        router.get('/admin/careers-applications', { job: filters.job || undefined, status: status || undefined }, { preserveState: true, replace: true });
    };

    return (
        <AdminLayout>
            <div className="space-y-6 pb-12 font-body">
                <header className="flex flex-col justify-between gap-5 rounded-3xl border border-slate-800 bg-[#121A2D] p-6 text-white shadow-sm sm:flex-row sm:items-end sm:p-8">
                    <div>
                        <p className="font-mono text-[10px] font-semibold uppercase tracking-[.18em] text-[#D2B896]">Careers / Hiring</p>
                        <h1 className="mt-2 font-display text-3xl font-semibold sm:text-4xl">Applications</h1>
                        <p className="mt-2 text-sm text-slate-300">Review candidates and update their application status.</p>
                    </div>
                    <Link href="/admin/careers" className="inline-flex w-fit items-center gap-2 rounded-xl border border-white/15 px-4 py-3 text-sm font-semibold text-white transition hover:bg-white/10"><BriefcaseBusiness className="size-4" />Manage job posts</Link>
                </header>

                <div className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:flex-row sm:items-center sm:p-5">
                    <div className="flex items-center gap-3"><span className="flex size-10 items-center justify-center rounded-xl bg-[#F7F3ED] text-[#8A6C45]"><Users className="size-5" /></span><div><p className="text-sm font-semibold text-[#121A2D]">{applications.total} applications</p><p className="mt-0.5 text-xs text-slate-500">{filters.job ? 'Filtered to one job post' : 'Across all job posts'}</p></div></div>
                    <label className="flex items-center gap-2 text-xs font-semibold text-slate-500"><Filter className="size-4" />Status
                        <select value={filters.status} onChange={(event) => updateFilter(event.currentTarget.value)} className="rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-700 outline-none focus:border-[#B7976C]">
                            <option value="">All statuses</option>
                            {statuses.map((status) => <option key={status} value={status}>{status.replaceAll('_', ' ')}</option>)}
                        </select>
                    </label>
                </div>

                <section aria-label="Applications" className="space-y-3">
                    {applications.data.length ? applications.data.map((application) => {
                        const status = typeof application.status === 'string' ? application.status : application.status?.value || 'NEW';
                        return (
                            <article key={application.id} className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:flex-row sm:items-center sm:p-6">
                                <div className="min-w-0">
                                    <div className="flex flex-wrap items-center gap-2">
                                        <span className="rounded-full bg-[#F7F3ED] px-2.5 py-1 font-mono text-[10px] font-bold uppercase tracking-wider text-[#735A39]">{status.replaceAll('_', ' ')}</span>
                                        <span className="text-xs text-slate-400">{new Date(application.created_at).toLocaleDateString('en-KE')}</span>
                                    </div>
                                    <h2 className="mt-2 font-display text-xl font-semibold text-[#121A2D]">{application.name}</h2>
                                    <p className="mt-1 truncate text-xs text-slate-500">{application.email} · {application.phone}</p>
                                    <p className="mt-2 text-sm font-medium text-slate-700">{application.job_post?.title || 'Job post unavailable'}</p>
                                </div>
                                <Link href={`/admin/careers-applications/${application.id}`} className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#121A2D] px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-slate-700">Review application <ArrowRight className="size-4" /></Link>
                            </article>
                        );
                    }) : (
                        <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-16 text-center">
                            <h2 className="font-display text-xl font-semibold text-[#121A2D]">No applications found</h2>
                            <p className="mt-1 text-sm text-slate-500">Applications will appear here when candidates apply to an open role.</p>
                        </div>
                    )}
                </section>

                {applications.last_page > 1 && <nav aria-label="Application pages" className="flex items-center justify-between rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm">
                    {applications.prev_page_url ? <Link href={applications.prev_page_url} className="font-semibold text-slate-600 hover:text-[#121A2D]">← Previous</Link> : <span className="text-slate-300">← Previous</span>}
                    <span className="text-xs text-slate-500">Page {applications.current_page} of {applications.last_page}</span>
                    {applications.next_page_url ? <Link href={applications.next_page_url} className="font-semibold text-slate-600 hover:text-[#121A2D]">Next →</Link> : <span className="text-slate-300">Next →</span>}
                </nav>}
            </div>
        </AdminLayout>
    );
}
