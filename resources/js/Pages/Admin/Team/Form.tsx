import { useState } from 'react';
import { router } from '@inertiajs/react';
import AdminLayout from '../../../Layouts/AdminLayout';
import BackButton from '../../../Components/BackButton';
import ImageCropperWrapper from '../../../Components/ImageCropperWrapper';
import { getImageUrl } from '../../../lib/getImageUrl';

const firstError = (errors: Record<string, string | string[]>): string | null => {
    const value = Object.values(errors || {}).flat()[0];
    return typeof value === 'string' ? value : null;
};

export default function Form({ title, item }: { title: string; item?: any }) {
    const edit = Boolean(item);
    const [form, setForm] = useState({
        name: item?.name || '',
        role: item?.role || '',
        image: item?.image || '',
        sortOrder: Number(item?.sort_order ?? item?.sortOrder ?? 0),
    });
    const [selectedFile, setSelectedFile] = useState<File | null>(null);
    const [pending, setPending] = useState(false);
    const [formError, setFormError] = useState<string | null>(null);

    const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        setPending(true);
        setFormError(null);

        const data = new FormData();
        data.append('name', form.name);
        data.append('role', form.role);
        data.append('sortOrder', String(form.sortOrder));
        data.append('image', form.image);
        if (selectedFile) data.append('imageFile', selectedFile, selectedFile.name);
        if (edit) data.append('_method', 'PUT');

        router.post(edit ? `/admin/team/${item.id}` : '/admin/team', data, {
            forceFormData: true,
            preserveScroll: true,
            onError: (errors) => setFormError(firstError(errors as Record<string, string | string[]>) || 'Please correct the highlighted fields and try again.'),
            onFinish: () => setPending(false),
        });
    };

    return (
        <AdminLayout>
            <div className="max-w-3xl">
                <div className="mb-8"><BackButton variant="admin" href="/admin/team" label="Back to Team" /><h1 className="mt-4 font-display text-2xl font-bold text-[#121A2D]">{title}</h1><p className="mt-1 font-body text-sm text-gray-500">{edit ? 'Update the details of the team member.' : 'Fill out the details below to add a new person to the team.'}</p></div>
                {formError && <div className="mb-6 rounded-lg bg-red-50 p-3 text-sm text-red-700">{formError}</div>}
                <form onSubmit={handleSubmit} className="space-y-6 rounded-xl border border-gray-100 bg-white p-6 shadow-sm sm:p-8">
                    <label className="block text-sm font-medium text-gray-700">Name<input required value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} className="mt-2 w-full rounded-lg border border-gray-200 px-4 py-2" placeholder="e.g. John Doe" /></label>
                    <label className="block text-sm font-medium text-gray-700">Role / Title<input required value={form.role} onChange={(event) => setForm({ ...form, role: event.target.value })} className="mt-2 w-full rounded-lg border border-gray-200 px-4 py-2" placeholder="e.g. Senior Architect" /></label>
                    <label className="block text-sm font-medium text-gray-700">Sort Order<input type="number" value={form.sortOrder} onChange={(event) => setForm({ ...form, sortOrder: Number(event.target.value) || 0 })} readOnly={edit} className={`mt-2 w-full rounded-lg border border-gray-200 px-4 py-2 ${edit ? 'bg-gray-50 text-gray-600' : ''}`} /><span className="mt-1 block text-xs text-gray-500">{edit ? 'Sort order can be managed from the team list page' : 'Lower numbers appear first.'}</span></label>
                    <ImageCropperWrapper
                        label="Upload Image File"
                        description="Select an image, crop it, and upload directly to Cloudflare R2."
                        initialImage={item?.image ? getImageUrl(item.image) : undefined}
                        urlValue={form.image}
                        uploadEndpoint="/admin/media-upload"
                        uploadFolder="team"
                        onFileReadyAction={setSelectedFile}
                        onUploadedUrlAction={(url) => setForm((current) => ({ ...current, image: url }))}
                    />
                    <div className="relative"><div className="absolute inset-0 flex items-center" aria-hidden="true"><div className="w-full border-t border-gray-200" /></div><div className="relative flex justify-center text-sm font-medium leading-6"><span className="bg-white px-6 text-gray-400">Or use image URL</span></div></div>
                    <label className="block text-sm font-medium text-gray-700">Image URL<input value={form.image} onChange={(event) => setForm({ ...form, image: event.target.value })} className="mt-2 w-full rounded-lg border border-gray-200 px-4 py-2" placeholder="https://example.com/image.jpg" /></label>
                    <div className="flex justify-end gap-3 border-t border-gray-100 pt-6"><BackButton variant="admin" href="/admin/team" label="Cancel" /><button type="submit" disabled={pending} className="rounded-lg bg-[#121A2D] px-5 py-2.5 text-sm font-medium text-white disabled:opacity-70">{pending ? (edit ? 'Updating Member…' : 'Saving Member…') : (edit ? 'Update Member' : 'Save Member')}</button></div>
                </form>
            </div>
        </AdminLayout>
    );
}
