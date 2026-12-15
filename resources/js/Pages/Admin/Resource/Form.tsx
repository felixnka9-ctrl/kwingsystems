import { type FormEvent } from 'react';
import { Link, useForm } from '@inertiajs/react';
import AdminLayout from '../../../Layouts/AdminLayout';

type ResourceFormProps = {
    title: string;
    resource: string;
    item: any;
};

export default function Form({ title, resource, item }: ResourceFormProps) {
    const edit = Boolean(item);
    const form = useForm<any>({
        title: item?.title || '',
        name: item?.name || '',
        key: item?.key || '',
        value: item?.value || '',
        description: item?.description || '',
        image: item?.image || '',
        logo_url: item?.logo_url || '',
        role: item?.role || '',
        content: item?.content || '',
        featured: item?.featured || false,
        sort_order: item?.sort_order || 0,
        category: item?.category || '',
        location: item?.location || '',
        status: item?.status?.value || item?.status || 'DRAFT',
        summary: item?.summary || '',
        employment_type: item?.employment_type || '',
        public_id: item?.public_id || '',
        expires_at: item?.expires_at || '',
        items: item?.items || [],
        gallery_images: item?.gallery_images || [],
    });

    const submit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        form.submit(edit ? 'put' : 'post', edit ? `/admin/${resource}/${item.id}` : `/admin/${resource}`);
    };

    const set = (key: string, value: any) => form.setData(key, value);

    if (resource === 'testimonials') {
        return (
            <AdminLayout>
                <div className="mx-auto max-w-3xl">
                    <Link href={`/admin/${resource}`} className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-widest text-[#8A6C45] transition hover:text-[#121A2D]">
                        <span aria-hidden="true">←</span> Back to testimonials
                    </Link>

                    <div className="mb-6 mt-5">
                        <p className="font-mono text-[10px] font-semibold uppercase tracking-[.16em] text-slate-400">Site content / testimonials</p>
                        <h1 className="mt-2 font-display text-3xl text-[#121A2D]">{edit ? 'Edit testimonial' : 'Add a testimonial'}</h1>
                        <p className="mt-2 text-sm text-slate-500">Add a client quote and the name it should appear under.</p>
                    </div>

                    <form onSubmit={submit} className="space-y-6 rounded-3xl border border-slate-200/80 bg-white p-6 shadow-sm sm:p-8">
                        <label className="block text-sm font-medium text-slate-700">
                            Client name
                            <input
                                required
                                autoComplete="name"
                                value={form.data.name}
                                onChange={(event) => set('name', event.target.value)}
                                aria-invalid={Boolean(form.errors.name)}
                                className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-3 outline-none transition focus:border-[#B7976C] focus:ring-2 focus:ring-[#B7976C]/15"
                                placeholder="e.g. Jane Mwangi"
                            />
                            {form.errors.name && <span className="mt-1 block text-xs text-rose-600">{form.errors.name}</span>}
                        </label>

                        <label className="block text-sm font-medium text-slate-700">
                            Role or company <span className="font-normal text-slate-400">(optional)</span>
                            <input
                                value={form.data.role}
                                onChange={(event) => set('role', event.target.value)}
                                aria-invalid={Boolean(form.errors.role)}
                                className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-3 outline-none transition focus:border-[#B7976C] focus:ring-2 focus:ring-[#B7976C]/15"
                                placeholder="e.g. Homeowner"
                            />
                            {form.errors.role && <span className="mt-1 block text-xs text-rose-600">{form.errors.role}</span>}
                        </label>

                        <label className="block text-sm font-medium text-slate-700">
                            Testimonial
                            <textarea
                                required
                                rows={6}
                                value={form.data.content}
                                onChange={(event) => set('content', event.target.value)}
                                aria-invalid={Boolean(form.errors.content)}
                                className="mt-2 w-full resize-y rounded-xl border border-slate-200 px-4 py-3 leading-relaxed outline-none transition focus:border-[#B7976C] focus:ring-2 focus:ring-[#B7976C]/15"
                                placeholder="Write the client's feedback…"
                            />
                            {form.errors.content && <span className="mt-1 block text-xs text-rose-600">{form.errors.content}</span>}
                        </label>

                        <label className="flex cursor-pointer items-start gap-3 rounded-2xl bg-[#F8F7F3] p-4 text-sm text-slate-700">
                            <input
                                type="checkbox"
                                checked={Boolean(form.data.featured)}
                                onChange={(event) => set('featured', event.target.checked)}
                                className="mt-0.5 h-4 w-4 rounded border-slate-300 text-[#121A2D] focus:ring-[#B7976C]"
                            />
                            <span><span className="block font-semibold">Feature on the homepage</span><span className="mt-1 block text-xs font-normal text-slate-500">Show this quote in the homepage testimonials section.</span></span>
                        </label>

                        <div className="flex flex-col-reverse justify-end gap-3 border-t border-slate-100 pt-5 sm:flex-row">
                            <Link href={`/admin/${resource}`} className="inline-flex items-center justify-center rounded-xl border border-slate-200 px-5 py-3 text-sm font-semibold text-slate-600 transition hover:bg-slate-50">Cancel</Link>
                            <button type="submit" disabled={form.processing} className="rounded-xl bg-[#121A2D] px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-slate-700 disabled:cursor-wait disabled:opacity-60">
                                {form.processing ? 'Saving…' : edit ? 'Save testimonial' : 'Add testimonial'}
                            </button>
                        </div>
                    </form>
                </div>
            </AdminLayout>
        );
    }

    return (
        <AdminLayout>
            <div className="mb-8">
                <Link href={`/admin/${resource}`} className="font-mono text-xs uppercase tracking-widest text-[#8A6C45]">← Back</Link>
                <h1 className="mt-3 font-display text-4xl text-[#121A2D]">{title}</h1>
            </div>
            <form onSubmit={submit} className="max-w-3xl space-y-5 rounded-2xl bg-white p-7 shadow-sm">
                <div className="grid gap-5 sm:grid-cols-2">
                    {[
                        ['title', 'Title'], ['name', 'Name'], ['key', 'Key'], ['image', 'Image URL'],
                        ['logo_url', 'Logo URL'], ['role', 'Role'], ['category', 'Category'], ['location', 'Location'],
                        ['public_id', 'Public ID'], ['employment_type', 'Employment type'], ['expires_at', 'Expires at'],
                    ].map(([key, label]) => (
                        <label key={key} className="font-body text-sm text-gray-700">
                            {label}
                            <input value={form.data[key]} onChange={(event) => set(key, event.target.value)} className="mt-2 w-full rounded-lg border border-gray-200 px-3 py-2.5" />
                        </label>
                    ))}
                </div>
                <label className="block font-body text-sm text-gray-700">
                    Description / content
                    <textarea value={form.data.description || form.data.content} onChange={(event) => { set('description', event.target.value); set('content', event.target.value); }} rows={6} className="mt-2 w-full rounded-lg border border-gray-200 px-3 py-2.5" />
                </label>
                <label className="block font-body text-sm text-gray-700">
                    Value / summary
                    <textarea value={form.data.value || form.data.summary} onChange={(event) => { set('value', event.target.value); set('summary', event.target.value); }} rows={3} className="mt-2 w-full rounded-lg border border-gray-200 px-3 py-2.5" />
                </label>
                <div className="flex flex-wrap items-center gap-5">
                    <label className="font-body text-sm">Status<select value={form.data.status} onChange={(event) => set('status', event.target.value)} className="ml-2 rounded border border-gray-200 px-2 py-1"><option>DRAFT</option><option>PUBLISHED</option></select></label>
                    <label className="font-body text-sm"><input type="checkbox" checked={Boolean(form.data.featured)} onChange={(event) => set('featured', event.target.checked)} className="mr-2" />Featured</label>
                    <label className="font-body text-sm">Sort order<input type="number" value={form.data.sort_order} onChange={(event) => set('sort_order', Number(event.target.value))} className="ml-2 w-20 rounded border border-gray-200 px-2 py-1" /></label>
                </div>
                <button disabled={form.processing} className="rounded-full bg-[#121A2D] px-6 py-3 text-sm font-semibold text-white">{form.processing ? 'Saving…' : 'Save changes'}</button>
            </form>
        </AdminLayout>
    );
}
