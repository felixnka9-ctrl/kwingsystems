import { type FormEvent, useState } from 'react';
import { Link, useForm } from '@inertiajs/react';
import { ArrowLeft, Plus, Save, X } from 'lucide-react';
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

type ListFieldName = typeof listFields[number]['name'];
type SelectFieldName = 'department' | 'location' | 'employment_type' | 'level' | 'experience_years';
type SelectOption = { value: string; label: string };

const selectFields: Record<SelectFieldName, { label: string; options: SelectOption[] }> = {
    department: {
        label: 'Department',
        options: [
            { value: 'Architecture & Design', label: 'Architecture & Design' },
            { value: 'Interior Design', label: 'Interior Design' },
            { value: 'Construction', label: 'Construction' },
            { value: 'Project Management', label: 'Project Management' },
            { value: 'Finance & Administration', label: 'Finance & Administration' },
            { value: 'Business Development', label: 'Business Development' },
        ],
    },
    location: {
        label: 'Location',
        options: [
            { value: 'Mombasa, Kenya', label: 'Mombasa, Kenya' },
            { value: 'Nairobi, Kenya', label: 'Nairobi, Kenya' },
            { value: 'Kenya (Coastal Region)', label: 'Kenya (Coastal Region)' },
            { value: 'Remote', label: 'Remote' },
        ],
    },
    employment_type: {
        label: 'Employment type',
        options: [
            { value: 'Full time', label: 'Full time' },
            { value: 'Part time', label: 'Part time' },
            { value: 'Contract', label: 'Contract' },
            { value: 'Internship', label: 'Internship' },
            { value: 'Temporary', label: 'Temporary' },
        ],
    },
    level: {
        label: 'Experience level',
        options: [
            { value: 'Internship / trainee', label: 'Internship / trainee' },
            { value: 'Entry level', label: 'Entry level' },
            { value: 'Mid level', label: 'Mid level' },
            { value: 'Senior level', label: 'Senior level' },
            { value: 'Lead', label: 'Lead' },
            { value: 'Manager', label: 'Manager' },
            { value: 'Director', label: 'Director' },
            { value: 'Executive', label: 'Executive' },
        ],
    },
    experience_years: {
        label: 'Years of experience',
        options: [
            { value: 'No experience required', label: 'No experience required' },
            { value: '0–1 years', label: '0–1 years' },
            { value: '1–3 years', label: '1–3 years' },
            { value: '3–5 years', label: '3–5 years' },
            { value: '5–10 years', label: '5–10 years' },
            { value: '10+ years', label: '10+ years' },
        ],
    },
};

const customValue = '__custom__';
const legacyLevelLabels: Record<string, string> = {
    INTERNSHIP: 'Internship / trainee',
    ENTRY_LEVEL: 'Entry level',
    MID_LEVEL: 'Mid level',
    SENIOR_LEVEL: 'Senior level',
    LEAD: 'Lead',
    MANAGER: 'Manager',
    DIRECTOR: 'Director',
    EXECUTIVE: 'Executive',
};

const inputClassName = 'mt-2 w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-[#B7976C] focus:ring-4 focus:ring-[#B7976C]/10';

function ListInput({ label, hint, value, error, onChange }: { label: string; hint: string; value: string; error?: string; onChange: (value: string) => void }) {
    const [draft, setDraft] = useState('');
    const items = value.split(/\r?\n/).map((item) => item.trim()).filter(Boolean);

    const addItems = () => {
        const nextItems = draft.split(/\r?\n/).map((item) => item.trim()).filter(Boolean);
        if (!nextItems.length) return;

        onChange([...items, ...nextItems].join('\n'));
        setDraft('');
    };

    const removeItem = (itemIndex: number) => {
        onChange(items.filter((_, index) => index !== itemIndex).join('\n'));
    };

    return (
        <div className="block text-sm font-semibold text-slate-700">
            <span>{label}<span className="ml-1 font-normal text-slate-400">(optional)</span></span>
            <div className="mt-2 flex flex-col gap-2 sm:flex-row sm:items-start">
                <textarea
                    rows={2}
                    value={draft}
                    onChange={(event) => setDraft(event.currentTarget.value)}
                    onKeyDown={(event) => {
                        if (event.key === 'Enter' && !event.shiftKey) {
                            event.preventDefault();
                            addItems();
                        }
                    }}
                    aria-label={`${label} item text`}
                    className="w-full resize-y rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-normal leading-relaxed text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-[#B7976C] focus:ring-4 focus:ring-[#B7976C]/10"
                    placeholder="Type one item, then press Enter to add it"
                />
                <button type="button" onClick={addItems} disabled={!draft.trim()} className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-[#F7F3ED] px-4 py-3 text-sm font-semibold text-[#735A39] transition hover:bg-[#EFE5D7] disabled:cursor-not-allowed disabled:opacity-50">
                    <Plus className="size-4" /> Add
                </button>
            </div>
            <p className="mt-1.5 text-xs font-normal text-slate-400">{hint}</p>
            {items.length > 0 && (
                <ul className="mt-3 space-y-2" aria-label={`${label} added items`}>
                    {items.map((item, index) => (
                        <li key={`${index}-${item}`} className="flex items-start justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm font-normal text-slate-700">
                            <span className="min-w-0 whitespace-pre-wrap break-words">{item}</span>
                            <button type="button" onClick={() => removeItem(index)} aria-label={`Remove ${label.toLowerCase()} item ${index + 1}`} className="shrink-0 rounded-lg p-1 text-slate-400 transition hover:bg-rose-50 hover:text-rose-600">
                                <X className="size-4" />
                            </button>
                        </li>
                    ))}
                </ul>
            )}
            {error && <span className="mt-1.5 block text-xs font-medium text-rose-600">{error}</span>}
        </div>
    );
}

export default function Form({ job, defaultExpiresAt }: JobFormProps) {
    const editing = Boolean(job?.id);
    const [customFields, setCustomFields] = useState<Set<SelectFieldName>>(() => new Set(
        (Object.keys(selectFields) as SelectFieldName[]).filter((name) => {
            const value = job?.[name];
            const normalizedValue = name === 'level' && value ? legacyLevelLabels[value] || value : value;

            return Boolean(value) && !selectFields[name].options.some((option) => option.value === normalizedValue);
        }),
    ));
    const form = useForm<JobFields>({
        id: job?.id || '',
        title: job?.title || '',
        department: job?.department || '',
        location: job?.location || '',
        employment_type: job?.employment_type || 'Full time',
        salary_range: job?.salary_range || '',
        level: job?.level ? legacyLevelLabels[job.level] || job.level : 'Mid level',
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

    const textField = (name: 'title' | 'salary_range', label: string, required = true) => (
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

    const selectField = (name: SelectFieldName) => {
        const { label, options } = selectFields[name];
        const isCustom = customFields.has(name);

        return (
            <label key={name} className="block text-sm font-semibold text-slate-700">
                {label}{name === 'experience_years' && <span className="ml-1 font-normal text-slate-400">(optional)</span>}
                <select
                    value={isCustom ? customValue : form.data[name]}
                    onChange={(event) => {
                        if (event.currentTarget.value === customValue) {
                            setCustomFields((current) => new Set(current).add(name));
                            form.setData(name, '');
                            return;
                        }

                        setCustomFields((current) => {
                            const next = new Set(current);
                            next.delete(name);
                            return next;
                        });
                        form.setData(name, event.currentTarget.value);
                    }}
                    required={name !== 'experience_years' && !isCustom}
                    className={inputClassName}
                >
                    <option value="">Choose {label.toLowerCase()}</option>
                    {options.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
                    <option value={customValue}>Other — enter a custom value</option>
                </select>
                {isCustom && (
                    <input
                        value={form.data[name]}
                        onChange={(event) => form.setData(name, event.currentTarget.value)}
                        required={name !== 'experience_years'}
                        placeholder={`Enter ${label.toLowerCase()}`}
                        className={inputClassName}
                    />
                )}
                {form.errors[name] && <span className="mt-1.5 block text-xs font-medium text-rose-600">{form.errors[name]}</span>}
            </label>
        );
    };

    const listInput = (name: ListFieldName, label: string, hint: string) => (
        <ListInput
            key={name}
            label={label}
            hint={hint}
            value={form.data[name]}
            error={form.errors[name]}
            onChange={(value) => form.setData(name, value)}
        />
    );

    const textareaField = (name: 'summary' | 'description', label: string, rows: number, required = true) => (
        <label key={name} className="block text-sm font-semibold text-slate-700">
            {label}{!required && <span className="ml-1 font-normal text-slate-400">(optional)</span>}
            <textarea
                rows={rows}
                value={form.data[name]}
                onChange={(event) => form.setData(name, event.currentTarget.value)}
                required={required}
                className={`${inputClassName} resize-y leading-relaxed`}
            />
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
                            {selectField('department')}
                            {selectField('location')}
                            {selectField('employment_type')}
                            {textField('salary_range', 'Salary range', false)}
                            {selectField('level')}
                            {selectField('experience_years')}
                            <label className="block text-sm font-semibold text-slate-700">
                                Application deadline
                                <input type="datetime-local" required value={form.data.expires_at} onChange={(event) => form.setData('expires_at', event.currentTarget.value)} className={inputClassName} />
                                {form.errors.expires_at && <span className="mt-1.5 block text-xs font-medium text-rose-600">{form.errors.expires_at}</span>}
                            </label>
                        </div>
                        {textareaField('summary', 'Short summary', 3)}
                        {textareaField('description', 'Full description', 8)}
                    </section>

                    <section className="space-y-5 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7">
                        <div className="border-b border-slate-100 pb-4">
                            <h2 className="font-display text-xl font-semibold text-[#121A2D]">Qualifications &amp; responsibilities</h2>
                            <p className="mt-1 text-xs text-slate-500">Add each point as you type. Press Enter or Add, and remove an item any time.</p>
                        </div>
                        <div className="grid gap-x-5 gap-y-5 lg:grid-cols-2">
                            {listInput('education_requirements', 'Education requirements', 'Degrees, certifications, or equivalent experience.')}
                            {listInput('requirements', 'Requirements', 'Skills and experience applicants should have.')}
                            {listInput('responsibilities', 'Responsibilities', 'The main work this role will own.')}
                            {listInput('questions', 'Application questions', 'Optional questions applicants should answer.')}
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
