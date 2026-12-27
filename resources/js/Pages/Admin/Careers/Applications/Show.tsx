import { Link, useForm } from '@inertiajs/react';
import { ArrowLeft, Download, FileText, Mail, MapPin, Phone, Save, UserRound } from 'lucide-react';
import AdminLayout from '../../../../Layouts/AdminLayout';

type ApplicantFile = { name: string; url: string };

type Application = {
    id: string;
    name: string;
    email: string;
    phone: string;
    status: { value: string } | string;
    job_post?: { title: string; department?: string; location?: string } | null;
    cover_letter: string;
    resume_url: string;
    resume_name: string;
    attachments?: ApplicantFile[] | null;
    address?: string | null;
    nationality?: string | null;
    years_experience?: string | null;
    education_background?: string | null;
    work_experience?: string | null;
    bio?: string | null;
    answers?: Record<string, string> | null;
    created_at?: string;
};

const privateDownloadUrl = (applicationId: string, value: string, index?: number) => {
    if (!value.startsWith('private://')) return value;
    return index === undefined
        ? `/admin/careers-applications/${applicationId}/resume`
        : `/admin/careers-applications/${applicationId}/attachments/${index}`;
};

export default function Show({ application, statuses = ['NEW', 'REVIEWING', 'SHORTLISTED', 'REJECTED', 'HIRED'] }: { application: Application; statuses?: string[] }) {
    const currentStatus = typeof application.status === 'string' ? application.status : application.status?.value || 'NEW';
    const form = useForm({ status: currentStatus });
    const attachments = application.attachments || [];

    return (
        <AdminLayout>
            <div className="mx-auto max-w-6xl space-y-6 pb-12 font-body">
                <Link href="/admin/careers-applications" className="inline-flex items-center gap-2 text-xs font-semibold text-slate-500 transition hover:text-[#121A2D]">
                    <ArrowLeft className="size-4" /> All applications
                </Link>

                <header className="rounded-3xl border border-slate-800 bg-[#121A2D] p-6 text-white shadow-sm sm:p-8">
                    <p className="font-mono text-[10px] font-semibold uppercase tracking-[.18em] text-[#D2B896]">Application review</p>
                    <div className="mt-2 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
                        <div>
                            <h1 className="font-display text-3xl font-semibold sm:text-4xl">{application.name}</h1>
                            <p className="mt-2 text-sm text-slate-300">{application.job_post?.title || 'Job application'}</p>
                        </div>
                        {application.created_at && <p className="text-xs text-slate-400">Received {new Date(application.created_at).toLocaleString()}</p>}
                    </div>
                </header>

                <div className="grid items-start gap-6 lg:grid-cols-[1fr_320px]">
                    <div className="space-y-5">
                        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7">
                            <h2 className="font-display text-xl font-semibold text-[#121A2D]">Applicant details</h2>
                            <div className="mt-4 grid gap-4 sm:grid-cols-2">
                                <a href={`mailto:${application.email}`} className="flex items-center gap-3 rounded-xl bg-slate-50 p-3 text-sm text-slate-700"><Mail className="size-4 text-[#8A6C45]" /><span className="min-w-0 truncate">{application.email}</span></a>
                                <a href={`tel:${application.phone}`} className="flex items-center gap-3 rounded-xl bg-slate-50 p-3 text-sm text-slate-700"><Phone className="size-4 text-[#8A6C45]" />{application.phone}</a>
                                {application.address && <p className="flex items-center gap-3 rounded-xl bg-slate-50 p-3 text-sm text-slate-700"><MapPin className="size-4 shrink-0 text-[#8A6C45]" />{application.address}</p>}
                                {application.nationality && <p className="flex items-center gap-3 rounded-xl bg-slate-50 p-3 text-sm text-slate-700"><UserRound className="size-4 text-[#8A6C45]" />{application.nationality}</p>}
                            </div>
                        </section>

                        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7">
                            <h2 className="font-display text-xl font-semibold text-[#121A2D]">Cover letter</h2>
                            <p className="mt-4 whitespace-pre-line text-sm leading-relaxed text-slate-700">{application.cover_letter}</p>
                        </section>

                        {(application.education_background || application.work_experience || application.years_experience || application.bio || Object.keys(application.answers || {}).length > 0) && (
                            <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7">
                                <h2 className="font-display text-xl font-semibold text-[#121A2D]">Additional responses</h2>
                                {application.years_experience && <p className="mt-4 text-sm text-slate-700"><strong>Experience:</strong> {application.years_experience}</p>}
                                {application.education_background && <p className="mt-4 whitespace-pre-line text-sm leading-relaxed text-slate-700"><strong>Education</strong><br />{application.education_background}</p>}
                                {application.work_experience && <p className="mt-4 whitespace-pre-line text-sm leading-relaxed text-slate-700"><strong>Work experience</strong><br />{application.work_experience}</p>}
                                {application.bio && <p className="mt-4 whitespace-pre-line text-sm leading-relaxed text-slate-700"><strong>About</strong><br />{application.bio}</p>}
                                {Object.entries(application.answers || {}).map(([question, answer]) => <p key={question} className="mt-4 whitespace-pre-line text-sm leading-relaxed text-slate-700"><strong>{question}</strong><br />{answer}</p>)}
                            </section>
                        )}

                        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7">
                            <h2 className="font-display text-xl font-semibold text-[#121A2D]">Application files</h2>
                            <a href={privateDownloadUrl(application.id, application.resume_url)} target="_blank" rel="noreferrer" className="mt-4 flex items-center justify-between gap-3 rounded-xl border border-slate-200 p-4 text-sm font-semibold text-slate-700 transition hover:border-[#D2B896] hover:bg-[#FBF8F2]">
                                <span className="flex min-w-0 items-center gap-3"><FileText className="size-5 shrink-0 text-[#8A6C45]" /><span className="truncate">{application.resume_name || 'CV or resume'}</span></span>
                                <Download className="size-4 shrink-0" />
                            </a>
                            {attachments.map((file, index) => (
                                <a key={`${file.name}-${index}`} href={privateDownloadUrl(application.id, file.url, index)} target="_blank" rel="noreferrer" className="mt-2 flex items-center justify-between gap-3 rounded-xl border border-slate-200 p-4 text-sm font-semibold text-slate-700 transition hover:border-[#D2B896] hover:bg-[#FBF8F2]">
                                    <span className="flex min-w-0 items-center gap-3"><FileText className="size-5 shrink-0 text-[#8A6C45]" /><span className="truncate">{file.name}</span></span>
                                    <Download className="size-4 shrink-0" />
                                </a>
                            ))}
                            {!attachments.length && <p className="mt-3 text-xs text-slate-500">No supporting files were attached.</p>}
                        </section>
                    </div>

                    <aside className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6 lg:sticky lg:top-24">
                        <p className="font-mono text-[10px] font-semibold uppercase tracking-[.16em] text-slate-400">Review workflow</p>
                        <label className="mt-4 block text-sm font-semibold text-slate-700">
                            Application status
                            <select value={form.data.status} onChange={(event) => form.setData('status', event.currentTarget.value)} className="mt-2 w-full rounded-xl border border-slate-200 bg-white px-3 py-3 text-sm outline-none focus:border-[#B7976C] focus:ring-4 focus:ring-[#B7976C]/10">
                                {statuses.map((status) => <option key={status} value={status}>{status.replaceAll('_', ' ')}</option>)}
                            </select>
                        </label>
                        <button type="button" onClick={() => form.patch(`/admin/careers-applications/${application.id}`)} disabled={form.processing} className="mt-3 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#121A2D] px-4 py-3 text-sm font-semibold text-white transition hover:bg-slate-700 disabled:opacity-60">
                            <Save className="size-4" />{form.processing ? 'Saving…' : 'Save status'}
                        </button>
                        {form.recentlySuccessful && <p role="status" className="mt-3 text-xs text-emerald-700">Status updated.</p>}
                        {form.errors.status && <p className="mt-2 text-xs text-rose-600">{form.errors.status}</p>}
                    </aside>
                </div>
            </div>
        </AdminLayout>
    );
}
