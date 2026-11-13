import { useState } from 'react';
import { router } from '@inertiajs/react';
import AdminLayout from '../../../Layouts/AdminLayout';
import BackButton from '../../../Components/BackButton';
import { postJson } from '../../../lib/http';

const firstError = (errors: Record<string, string | string[]>): string | null => {
    const value = Object.values(errors || {}).flat()[0];
    return typeof value === 'string' ? value : null;
};

export default function Form({ title, item }: { title: string; item?: any }) {
    const edit = Boolean(item);
    const [name, setName] = useState(item?.name || '');
    const [logoUrl, setLogoUrl] = useState(item?.logo_url || item?.logoUrl || '');
    const [sortOrder, setSortOrder] = useState(Number(item?.sort_order ?? item?.sortOrder ?? 0));
    const [uploading, setUploading] = useState(false);
    const [pending, setPending] = useState(false);
    const [formError, setFormError] = useState<string | null>(null);

    const uploadLogo = async (file: File) => {
        setUploading(true);
        setFormError(null);
        try {
            const data = new FormData();
            data.append('file', file, file.name);
            const response = await postJson<{ url?: string }>('/admin/partner-upload', data);
            if (!response.url) throw new Error('The uploaded logo did not return a public URL.');
            setLogoUrl(response.url);
        } catch (error) {
            setFormError(error instanceof Error ? error.message : 'Logo upload failed.');
        } finally {
            setUploading(false);
        }
    };

    const submit = (event: React.FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        setPending(true);
        setFormError(null);

        const payload = { name, logo_url: logoUrl || null, sort_order: sortOrder };
        const options = {
            preserveScroll: true,
            onError: (errors: Record<string, string | string[]>) => setFormError(firstError(errors) || 'Please correct the highlighted fields and try again.'),
            onFinish: () => setPending(false),
        };

        if (edit) router.put(`/admin/partners/${item.id}`, payload, options);
        else router.post('/admin/partners', payload, options);
    };

    return (
        <AdminLayout>
            <div className="max-w-3xl">
                <div className="mb-8"><BackButton variant="admin" href="/admin/partners" label="Back to Partners" /><h1 className="mt-4 font-display text-2xl font-bold text-[#121A2D]">{title}</h1><p className="mt-1 font-body text-sm text-gray-500">Upload partner logos to the same public media storage used by the original website.</p></div>
                {formError && <div className="mb-6 rounded-lg bg-red-50 p-3 text-sm text-red-700">{formError}</div>}
                <form onSubmit={submit} className="space-y-6 rounded-xl border border-gray-100 bg-white p-6 shadow-sm sm:p-8">
                    <label className="block text-sm font-medium text-gray-700">Partner Name<input required value={name} onChange={(event) => setName(event.target.value)} className="mt-2 w-full rounded-lg border border-gray-200 px-4 py-2" /></label>
                    <div className="space-y-3"><label className="block text-sm font-medium text-gray-700">Logo File<input type="file" accept="image/jpeg,image/png,image/gif,image/webp" disabled={uploading} onChange={(event) => { const file = event.target.files?.[0]; event.target.value = ''; if (file) void uploadLogo(file); }} className="mt-2 block w-full text-sm text-gray-500 file:mr-4 file:rounded-full file:border-0 file:bg-[#D2B896] file:px-4 file:py-2 file:font-semibold file:text-white" />{uploading && <p className="text-xs text-gray-500">Uploading logo to Cloudflare R2…</p>}</label><label className="block text-sm font-medium text-gray-700">Or use logo URL<input value={logoUrl} onChange={(event) => setLogoUrl(event.target.value)} className="mt-2 w-full rounded-lg border border-gray-200 px-4 py-2" placeholder="https://example.com/logo.svg" /></label>{logoUrl && <div className="flex h-24 items-center justify-center rounded-lg border border-gray-200 bg-gray-50 p-4"><img src={logoUrl} alt="Logo preview" className="max-h-full max-w-full object-contain" /></div>}</div>
                    <label className="block text-sm font-medium text-gray-700">Sort Order<input type="number" value={sortOrder} onChange={(event) => setSortOrder(Number(event.target.value) || 0)} className="mt-2 w-full rounded-lg border border-gray-200 px-4 py-2" /></label>
                    <div className="flex justify-end gap-3 border-t border-gray-100 pt-6"><BackButton variant="admin" href="/admin/partners" label="Cancel" /><button type="submit" disabled={pending || uploading} className="rounded-lg bg-[#121A2D] px-5 py-2.5 text-sm font-medium text-white disabled:opacity-70">{pending ? 'Saving…' : edit ? 'Update Partner' : 'Save Partner'}</button></div>
                </form>
            </div>
        </AdminLayout>
    );
}
