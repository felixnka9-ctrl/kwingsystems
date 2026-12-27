import { FormEvent } from 'react';
import { useForm, usePage } from '@inertiajs/react';
import { ArrowRight, LoaderCircle } from 'lucide-react';

type ContactFormData = {
    name: string;
    email: string;
    phone: string;
    project_type: string;
    location: string;
    budget: string;
    brief: string;
};

const contactFields = [
    { name: 'name', label: 'Your name', type: 'text', autoComplete: 'name' },
    { name: 'email', label: 'Email address', type: 'email', autoComplete: 'email' },
    { name: 'phone', label: 'Phone number', type: 'tel', autoComplete: 'tel' },
    { name: 'location', label: 'Project location', type: 'text', autoComplete: 'address-level2' },
] as const;

const inputClassName = 'mt-2 w-full rounded-xl border bg-[#FBFAF8] px-4 py-3.5 font-body text-sm text-deep-navy outline-none transition placeholder:text-muted-text/70 focus:bg-white focus:ring-4';

export default function ContactForm() {
    const { flash } = usePage<any>().props;
    const form = useForm<ContactFormData>({
        name: '',
        email: '',
        phone: '',
        project_type: '',
        location: '',
        budget: '',
        brief: '',
    });

    const submit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        form.post('/contact', { onSuccess: () => form.reset() });
    };

    return (
        <form
            onSubmit={submit}
            className="relative grid gap-6 overflow-hidden rounded-2xl border border-pale-sand/80 bg-white p-5 shadow-[0_24px_80px_rgba(18,26,45,0.10)] sm:gap-7 sm:p-8 lg:p-10"
        >
            <div className="absolute inset-x-0 top-0 h-1 bg-linear-to-r from-sand via-[#f4bf70] to-sand" />

            <header className="flex items-start justify-between gap-4 border-b border-pale-sand/70 pb-5 sm:pb-6">
                <div>
                    <p className="font-body text-xs font-semibold uppercase tracking-[0.18em] text-sand">Project enquiry</p>
                    <h2 className="mt-2 font-display text-2xl font-semibold leading-tight text-deep-navy sm:text-3xl">Tell us about your project</h2>
                    <p className="mt-2 font-body text-sm leading-relaxed text-muted-text">Add as much detail as you have so far.</p>
                </div>
                <span className="hidden size-11 shrink-0 items-center justify-center rounded-full bg-warm-white font-mono text-sm font-semibold text-deep-navy sm:inline-flex">
                    01
                </span>
            </header>

            <div className="grid gap-x-5 gap-y-5 sm:grid-cols-2">
                {contactFields.map(({ name, label, type, autoComplete }) => (
                    <label key={name} htmlFor={name} className="font-body text-sm font-medium text-charcoal">
                        {label}
                        <input
                            id={name}
                            name={name}
                            type={type}
                            autoComplete={autoComplete}
                            value={form.data[name]}
                            onChange={(event) => form.setData(name, event.currentTarget.value)}
                            className={`${inputClassName} ${form.errors[name] ? 'border-red-400 focus:border-red-500 focus:ring-red-100' : 'border-pale-sand focus:border-sand focus:ring-sand/20'}`}
                        />
                        {form.errors[name] && <span className="mt-1.5 block text-xs text-red-600">{form.errors[name]}</span>}
                    </label>
                ))}
            </div>

            <p className="-mt-3 font-body text-xs leading-relaxed text-muted-text">Add an email address or phone number so we can get back to you.</p>

            <div className="grid gap-5 sm:grid-cols-2">
                <label htmlFor="project_type" className="font-body text-sm font-medium text-charcoal">
                    Project type
                    <select
                        id="project_type"
                        name="project_type"
                        value={form.data.project_type}
                        onChange={(event) => form.setData('project_type', event.currentTarget.value)}
                        className={`${inputClassName} appearance-none ${form.errors.project_type ? 'border-red-400 focus:border-red-500 focus:ring-red-100' : 'border-pale-sand focus:border-sand focus:ring-sand/20'}`}
                        required
                    >
                        <option value="">Select a service</option>
                        <option>Architecture</option>
                        <option>Construction</option>
                        <option>Interior Design</option>
                        <option>Design + Build</option>
                        <option>Project Management</option>
                    </select>
                    {form.errors.project_type && <span className="mt-1.5 block text-xs text-red-600">{form.errors.project_type}</span>}
                </label>

                <label htmlFor="budget" className="font-body text-sm font-medium text-charcoal">
                    Budget
                    <input
                        id="budget"
                        name="budget"
                        type="text"
                        value={form.data.budget}
                        onChange={(event) => form.setData('budget', event.currentTarget.value)}
                        className={`${inputClassName} border-pale-sand focus:border-sand focus:ring-sand/20`}
                    />
                </label>
            </div>

            <label htmlFor="brief" className="font-body text-sm font-medium text-charcoal">
                Tell us about the project
                <textarea
                    id="brief"
                    name="brief"
                    value={form.data.brief}
                    onChange={(event) => form.setData('brief', event.currentTarget.value)}
                    rows={5}
                    className={`${inputClassName} resize-y border-pale-sand leading-relaxed focus:border-sand focus:ring-sand/20`}
                    required
                />
                {form.errors.brief && <span className="mt-1.5 block text-xs text-red-600">{form.errors.brief}</span>}
            </label>

            {flash?.success && <p role="status" className="rounded-xl border border-green-200 bg-green-50 p-4 text-sm text-green-800">{flash.success}</p>}

            <button
                type="submit"
                disabled={form.processing}
                className="inline-flex min-h-13 items-center justify-center gap-3 rounded-full bg-deep-navy px-6 py-3 font-body text-sm font-semibold text-warm-white transition-all hover:bg-charcoal focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-deep-navy disabled:cursor-wait disabled:opacity-70 sm:justify-between sm:px-7"
            >
                <span>{form.processing ? 'Sending enquiry…' : 'Send enquiry'}</span>
                {form.processing ? <LoaderCircle className="size-4 animate-spin" /> : <ArrowRight className="size-4" />}
            </button>
        </form>
    );
}
