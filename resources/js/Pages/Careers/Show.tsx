import { type FormEvent } from 'react';
import { useForm } from '@inertiajs/react';
import { ArrowRight, BriefcaseBusiness, FileText, MapPin, Paperclip, Upload } from 'lucide-react';
import ContentSkeleton from '../../Components/ContentSkeleton';
import PublicLayout from '../../Layouts/PublicLayout';
import type { JobPost } from '../../types/models';

type ApplicationForm = {
    name: string;
    email: string;
    phone: string;
    cover_letter: string;
    answers: Record<string, string>;
    resume: File | null;
    attachments: File[];
    consent: boolean;
};

export default function Show({ job, dataAvailable = true }: { job: JobPost | null; dataAvailable?: boolean }) {
    const form = useForm<ApplicationForm>({
        name: '',
        email: '',
        phone: '',
        cover_letter: '',
        answers: {},
        resume: null,
        attachments: [],
        consent: false,
    });

    if (!dataAvailable || !job) {
        return <PublicLayout><main className="min-h-screen bg-warm-white px-6 py-20"><div className="mx-auto max-w-5xl"><ContentSkeleton count={1} /></div></main></PublicLayout>;
    }

    const submit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        form.post(`/career/${job.public_id}/apply`, { forceFormData: true });
    };

    return (
        <PublicLayout>
            <header className="relative overflow-hidden bg-deep-navy px-6 pb-14 pt-32 text-white sm:pb-16 lg:px-12">
                <div className="absolute inset-0 bg-[radial-gradient(circle_at_85%_20%,rgba(210,184,150,0.16),transparent_35%)]" />
                <div className="relative mx-auto max-w-6xl">
                    <span className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-widest text-sand"><BriefcaseBusiness className="size-4" />{job.department} · {job.location}</span>
                    <h1 className="mt-4 max-w-4xl font-display text-4xl font-semibold leading-tight sm:text-6xl">{job.title}</h1>
                    <p className="mt-5 max-w-2xl font-body text-base leading-relaxed text-pale-sand sm:text-lg">{job.summary}</p>
                    <div className="mt-6 flex flex-wrap gap-2 text-xs text-warm-white">
                        <span className="rounded-full border border-white/15 bg-white/5 px-3 py-1.5">{job.employment_type}</span>
                        {job.level && <span className="rounded-full border border-white/15 bg-white/5 px-3 py-1.5">{job.level.replaceAll('_', ' ')}</span>}
                        {job.salary_range && <span className="rounded-full border border-white/15 bg-white/5 px-3 py-1.5">{job.salary_range}</span>}
                    </div>
                </div>
            </header>

            <main className="bg-warm-white px-4 py-10 sm:px-6 sm:py-14 lg:px-12 lg:py-16">
                <div className="mx-auto grid max-w-6xl items-start gap-8 lg:grid-cols-[1fr_410px] lg:gap-12">
                    <article className="rounded-2xl border border-pale-sand/70 bg-white p-6 shadow-sm sm:p-8">
                        <h2 className="font-display text-2xl font-semibold text-deep-navy sm:text-3xl">The role</h2>
                        <p className="mt-5 whitespace-pre-line font-body leading-relaxed text-charcoal">{job.description}</p>
                        {job.responsibilities?.length > 0 && <>
                            <h3 className="mt-9 font-display text-xl font-semibold text-deep-navy">What you’ll do</h3>
                            <ul className="mt-3 space-y-2 font-body text-sm leading-relaxed text-charcoal">{job.responsibilities.map((item) => <li key={item} className="flex gap-3"><span className="mt-2 size-1.5 shrink-0 rounded-full bg-sand" />{item}</li>)}</ul>
                        </>}
                        {job.requirements?.length > 0 && <>
                            <h3 className="mt-9 font-display text-xl font-semibold text-deep-navy">Requirements</h3>
                            <ul className="mt-3 space-y-2 font-body text-sm leading-relaxed text-charcoal">{job.requirements.map((item) => <li key={item} className="flex gap-3"><span className="mt-2 size-1.5 shrink-0 rounded-full bg-sand" />{item}</li>)}</ul>
                        </>}
                        {job.education_requirements?.length > 0 && <>
                            <h3 className="mt-9 font-display text-xl font-semibold text-deep-navy">Education</h3>
                            <ul className="mt-3 space-y-2 font-body text-sm leading-relaxed text-charcoal">{job.education_requirements.map((item) => <li key={item} className="flex gap-3"><span className="mt-2 size-1.5 shrink-0 rounded-full bg-sand" />{item}</li>)}</ul>
                        </>}
                    </article>

                    <form onSubmit={submit} className="space-y-5 rounded-2xl border border-pale-sand/70 bg-white p-5 shadow-[0_20px_60px_rgba(18,26,45,0.09)] sm:sticky sm:top-24 sm:p-7">
                        <div className="border-b border-pale-sand/70 pb-4">
                            <p className="font-mono text-[10px] font-bold uppercase tracking-[.16em] text-[#8A6C45]">Apply for this role</p>
                            <h2 className="mt-1 font-display text-2xl font-semibold text-deep-navy">Your application</h2>
                        </div>

                        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-1">
                            {([
                                { name: 'name', label: 'Full name', type: 'text', autoComplete: 'name' },
                                { name: 'email', label: 'Email address', type: 'email', autoComplete: 'email' },
                                { name: 'phone', label: 'Phone number', type: 'tel', autoComplete: 'tel' },
                            ] as const).map(({ name, label, type, autoComplete }) => (
                                <label key={name} className="block text-xs font-semibold text-charcoal">
                                    {label}
                                    <input required type={type} autoComplete={autoComplete} value={form.data[name]} onChange={(event) => form.setData(name, event.currentTarget.value)} className="mt-1.5 w-full rounded-xl border border-pale-sand bg-[#FBFAF8] px-3.5 py-3 text-sm font-normal text-deep-navy outline-none transition focus:border-sand focus:bg-white focus:ring-4 focus:ring-sand/15" />
                                    {form.errors[name] && <span className="mt-1 block text-xs font-normal text-red-600">{form.errors[name]}</span>}
                                </label>
                            ))}
                        </div>

                        {job.questions?.map((question, index) => (
                            <label key={`${index}-${question}`} className="block text-xs font-semibold text-charcoal">
                                {question}
                                <textarea rows={3} value={form.data.answers[String(index)] || ''} onChange={(event) => form.setData('answers', { ...form.data.answers, [String(index)]: event.currentTarget.value })} className="mt-1.5 w-full resize-y rounded-xl border border-pale-sand bg-[#FBFAF8] px-3.5 py-3 text-sm font-normal leading-relaxed text-deep-navy outline-none transition focus:border-sand focus:bg-white focus:ring-4 focus:ring-sand/15" />
                            </label>
                        ))}

                        <label className="block text-xs font-semibold text-charcoal">
                            Cover letter
                            <textarea required rows={5} value={form.data.cover_letter} onChange={(event) => form.setData('cover_letter', event.currentTarget.value)} className="mt-1.5 w-full resize-y rounded-xl border border-pale-sand bg-[#FBFAF8] px-3.5 py-3 text-sm font-normal leading-relaxed text-deep-navy outline-none transition focus:border-sand focus:bg-white focus:ring-4 focus:ring-sand/15" />
                            {form.errors.cover_letter && <span className="mt-1 block text-xs font-normal text-red-600">{form.errors.cover_letter}</span>}
                        </label>

                        <label className="block rounded-xl border border-dashed border-sand bg-[#FBFAF8] p-4 text-xs font-semibold text-charcoal">
                            <span className="flex items-center gap-2"><FileText className="size-4 text-[#8A6C45]" />CV or resume <span className="text-red-600">*</span></span>
                            <span className="mt-1 block font-normal text-muted-text">PDF, DOC, or DOCX · up to 10 MB</span>
                            <input required type="file" accept=".pdf,.doc,.docx" onChange={(event) => form.setData('resume', event.currentTarget.files?.[0] || null)} className="mt-3 block w-full text-xs font-normal file:mr-3 file:rounded-lg file:border-0 file:bg-deep-navy file:px-3 file:py-2 file:font-semibold file:text-white" />
                            {form.data.resume && <span className="mt-2 block truncate font-normal text-charcoal">{form.data.resume.name}</span>}
                            {form.errors.resume && <span className="mt-1 block font-normal text-red-600">{form.errors.resume}</span>}
                        </label>

                        <label className="block rounded-xl border border-pale-sand bg-white p-4 text-xs font-semibold text-charcoal">
                            <span className="flex items-center gap-2"><Paperclip className="size-4 text-[#8A6C45]" />Supporting files <span className="font-normal text-muted-text">(optional)</span></span>
                            <span className="mt-1 block font-normal text-muted-text">Add certificates, portfolio samples, or other relevant documents. Up to 5 files, 10 MB each.</span>
                            <input multiple type="file" accept=".pdf,.doc,.docx,.jpg,.jpeg,.png" onChange={(event) => form.setData('attachments', Array.from(event.currentTarget.files || []))} className="mt-3 block w-full text-xs font-normal file:mr-3 file:rounded-lg file:border-0 file:bg-[#F7F3ED] file:px-3 file:py-2 file:font-semibold file:text-[#735A39]" />
                            {form.data.attachments.length > 0 && <span className="mt-2 block font-normal text-charcoal">{form.data.attachments.map((file) => file.name).join(', ')}</span>}
                            {form.errors.attachments && <span className="mt-1 block font-normal text-red-600">{form.errors.attachments}</span>}
                            {form.errors['attachments.0'] && <span className="mt-1 block font-normal text-red-600">{form.errors['attachments.0']}</span>}
                        </label>

                        <label className="flex items-start gap-2.5 text-xs leading-relaxed text-muted-text">
                            <input type="checkbox" checked={form.data.consent} onChange={(event) => form.setData('consent', event.currentTarget.checked)} required className="mt-0.5 size-4 rounded border-pale-sand text-deep-navy focus:ring-sand" />
                            <span>I consent to Kwing Systems processing this application.</span>
                        </label>
                        {form.errors.consent && <p className="text-xs text-red-600">{form.errors.consent}</p>}

                        <button type="submit" disabled={form.processing} className="flex w-full items-center justify-between rounded-full bg-deep-navy px-5 py-3.5 text-sm font-semibold text-white transition hover:bg-charcoal disabled:cursor-wait disabled:opacity-60">
                            {form.processing ? 'Submitting…' : 'Submit application'}
                            {form.processing ? <Upload className="size-4 animate-pulse" /> : <ArrowRight className="size-4" />}
                        </button>
                    </form>
                </div>
            </main>
        </PublicLayout>
    );
}
