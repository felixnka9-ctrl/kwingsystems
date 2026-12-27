import { type FormEvent } from 'react';
import { Link, useForm } from '@inertiajs/react';
import { ArrowLeft, Save } from 'lucide-react';
import AdminLayout from '../../../Layouts/AdminLayout';

type JobFields = {
    id: string;
    title: string;
    department: string;
    location: string;
    employment_type: string;
    salary_range: string;
    level: string;
    education_requirements: string;
    experience_years: string;
    summary: string;
    description: string;
    requirements: string;
    responsibilities: string;
    questions: string;
    status: 'DRAFT' | 'PUBLISHED';
    expires_at: string;
};

type JobFormProps = {
    job: Partial<JobFields> | null;
    defaultExpiresAt: string;
};

const listFields = [
    { name: 'education_requirements', label: 'Education requirements' },
    { name: 'requirements', label: 'Requirements' },
    { name: 'responsibilities', label: 'Responsibilities' },
    { name: 'questions', label: 'Application questions' },
] as const;

const inputClassName = 'mt-2 w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-[#B7976C] focus:ring-4 focus:ring-[#B7976C]/10';

export default function Form({ job, defaultExpiresAt }: JobFormProps) {
    const editing = Boolean(job?.id);
    const form = useForm<JobFields>({
        id: job?.id || '',
        title: job?.title || '',
        department: job?.department || '',
        location: job?.location || '',
        employment_type: job?.employment_type || 'Full time',
        salary_range: job?.salary_range || '',
        level: job?.level || 'MID_LEVEL',
        education_requirements: job?.education_requirements || '',
        experience_years: job?.experience_years || '',
        summary: job?.summary || '',
        description: job?.description || '',
        requirements: job?.requirements || '',
        responsibilities: job?.responsibilities || '',
        questions: job?.questions || '',
        status: job?.status || 'DRAFT',
        expires_at: job?.expires_at || defaultExpiresAt,
    });

    const submit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        if (editing) {
            form.put(`/admin/careers/${job?.id}`);
        } else {
            form.post('/admin/careers');
        }
    };

    const textField = (name: Exclude<keyof JobFields, 'id' | 'status' | 'education_requirements' | 'summary' | 'description' | 'requirements' | 'responsibilities' | 'questions' | 'expires_at'>, label: string, required = true) => (
        <label key={name} className="block text-sm font-semibold text-slate-700">
            {label}{!required && <span className="ml-1 font-normal text-slate-400">(optional)</span>}
            <input
                value={form.data[name]}
                onChange={(event) => form.setData(name, event.currentTarget.value)}
                required={required}
                className={inputClassName}
            />
            {form.errors[name] && <span className="mt-1.5 block text-xs font-medium text-rose-600">{form.errors[name]}</span>}
        </label>
    );

    const textareaField = (name: typeof listFields[number]['name'], label: string, hint: string) => (
        <label key={name} className="block text-sm font-semibold text-slate-700">
            {label}<span className="ml-1 font-normal text-slate-400">(optional)</span>
            <textarea
                rows={4}
                value={form.data[name]}
                onChange={(event) => form.setData(name, event.currentTarget.value)}
                className={`${inputClassName} resize-y leading-relaxed`}
                placeholder="One item per line"
            />
            <span className="mt-1.5 block text-xs font-normal text-slate-400">{hint}</span>
            {form.errors[name] && <span className="mt-1.5 block text-xs font-medium text-rose-600">{form.errors[name]}</span>}
        </label>
    );

    return (
        <AdminLayout>
            <div className="mx-auto max-w-5xl space-y-6 pb-12 font-body">
                <Link href="/admin/careers" className="inline-flex items-center gap-2 text-xs font-semibold text-slate-500 transition hover:text-[#121A2D]">
                    <ArrowLeft className="size-4" /> Back to careers
                </Link>

                <header className="rounded-3xl border border-slate-800 bg-[#121A2D] p-6 text-white shadow-sm sm:p-8">
                    <p className="font-mono text-[10px] font-semibold uppercase tracking-[.18em] text-[#D2B896]">Careers / Job post</p>
                    <h1 className="mt-2 font-display text-3xl font-semibold sm:text-4xl">{editing ? 'Edit job post' : 'Create a job post'}</h1>
                    <p className="mt-2 text-sm text-slate-300">Add the role details, publish it when ready, and manage its closing date.</p>
                </header>

                <form onSubmit={submit} className="space-y-6">
                    <section className="space-y-5 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7">
                        <div className="border-b border-slate-100 pb-4">
                            <h2 className="font-display text-xl font-semibold text-[#121A2D]">Role details</h2>
                            <p className="mt-1 text-xs text-slate-500">The basics visitors see when they browse open positions.</p>
                        </div>
                        <div className="grid gap-5 sm:grid-cols-2">
                            {textField('title', 'Job title')}
                            {textField('department', 'Department')}
                            {textField('location', 'Location')}
                            {textField('employment_type', 'Employment type')}
                            {textField('salary_range', 'Salary range', false)}
                            {textField('level', 'Experience level')}
                            {textField('experience_years', 'Years of experience', false)}
                            <label className="block text-sm font-semibold text-slate-700">
                                Application deadline
                                <input type="datetime-local" required value={form.data.expires_at} onChange={(event) => form.setData('expires_at', event.currentTarget.value)} className={inputClassName} />
                                {form.errors.expires_at && <span className="mt-1.5 block text-xs font-medium text-rose-600">{form.errors.expires_at}</span>}
                            </label>
                        </div>
                        <label className="block text-sm font-semibold text-slate-700">
                            Short summary
                            <textarea required rows={3} value={form.data.summary} onChange={(event) => form.setData('summary', event.currentTarget.value)} className={`${inputClassName} resize-y leading-relaxed`} />
                            {form.errors.summary && <span className="mt-1.5 block text-xs font-medium text-rose-600">{form.errors.summary}</span>}
                        </label>
                        <label className="block text-sm font-semibold text-slate-700">
                            Full description
                            <textarea required rows={8} value={form.data.description} onChange={(event) => form.setData('description', event.currentTarget.value)} className={`${inputClassName} resize-y leading-relaxed`} />
                            {form.errors.description && <span className="mt-1.5 block text-xs font-medium text-rose-600">{form.errors.description}</span>}
                        </label>
                    </section>

                    <section className="space-y-5 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7">
                        <div className="border-b border-slate-100 pb-4">
                            <h2 className="font-display text-xl font-semibold text-[#121A2D]">Qualifications &amp; responsibilities</h2>
                            <p className="mt-1 text-xs text-slate-500">Enter each point on its own line. Empty lists will not appear on the public post.</p>
                        </div>
                        <div className="grid gap-x-5 gap-y-5 lg:grid-cols-2">
                            {textareaField('education_requirements', 'Education requirements', 'Degrees, certifications, or equivalent experience.')}
                            {textareaField('requirements', 'Requirements', 'Skills and experience applicants should have.')}
                            {textareaField('responsibilities', 'Responsibilities', 'The main work this role will own.')}
                            {textareaField('questions', 'Application questions', 'Optional questions applicants should answer.')}
                        </div>
                    </section>

                    <section className="flex flex-col gap-5 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:flex-row sm:items-end sm:justify-between sm:p-7">
                        <label className="block max-w-sm text-sm font-semibold text-slate-700">
                            Publication status
                            <select value={form.data.status} onChange={(event) => form.setData('status', event.currentTarget.value as JobFields['status'])} className={inputClassName}>
                                <option value="DRAFT">Save as draft</option>
                                <option value="PUBLISHED">Publish now</option>
                            </select>
                            <span className="mt-1.5 block text-xs font-normal text-slate-400">Published roles appear on the public careers page until closed or past their deadline.</span>
                            {form.errors.status && <span className="mt-1.5 block text-xs font-medium text-rose-600">{form.errors.status}</span>}
                        </label>
                        <div className="flex flex-col-reverse gap-3 sm:flex-row">
                            <Link href="/admin/careers" className="inline-flex items-center justify-center rounded-xl border border-slate-200 px-5 py-3 text-sm font-semibold text-slate-600 transition hover:bg-slate-50">Cancel</Link>
                            <button type="submit" disabled={form.processing} className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#121A2D] px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-slate-700 disabled:cursor-wait disabled:opacity-60">
                                <Save className="size-4" />{form.processing ? 'Saving…' : editing ? 'Save job post' : 'Create job post'}
                            </button>
                        </div>
                    </section>
                </form>
            </div>
        </AdminLayout>
    );
}
