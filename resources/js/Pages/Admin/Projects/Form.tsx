import { useState } from 'react';
import { router } from '@inertiajs/react';
import AdminLayout from '../../../Layouts/AdminLayout';
import BackButton from '../../../Components/BackButton';
import GalleryImageManager, { type GalleryImage } from '../../../Components/GalleryImageManager';
import ImageCropperWrapper from '../../../Components/ImageCropperWrapper';
import { getImageUrl } from '../../../lib/getImageUrl';

const categories = ['Residential', 'Commercial', 'Hospitality', 'Mixed-Use', 'Interiors'];
const statuses = ['Completed', 'Ongoing', 'Proposed'];
const sizeUnits = ['m²', 'sq ft', 'acres', 'hectares', 'sq meters', 'sq feet'];
const months = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

type ProjectFormState = {
    title: string;
    category: string;
    location: string;
    image: string;
    showOnHomepage: boolean;
    sortOrder: number;
    description: string;
    detailedDescription: string;
    client: string;
    completionYear: string;
    completionMonth: string;
    size: string;
    sizeUnit: string;
    status: string;
};

const existingGallery = (item: any): GalleryImage[] => {
    const urls = item?.gallery_images || item?.galleryImages || [];

    return (Array.isArray(urls) ? urls : []).map((url: string, index: number) => ({
        id: `existing-${index}`,
        file: new File([], url),
        preview: getImageUrl(url),
        url,
    }));
};

const initialForm = (item: any): ProjectFormState => {
    const completionDate = item?.completion_date || item?.completionDate;
    let completionYear = '';
    let completionMonth = '';

    if (completionDate) {
        const date = new Date(completionDate);
        if (!Number.isNaN(date.getTime())) {
            completionYear = String(date.getFullYear());
            completionMonth = months[date.getMonth()] || '';
        }
    }

    return {
        title: item?.title || '',
        category: item?.category || categories[0],
        location: item?.location || '',
        image: item?.image || '',
        showOnHomepage: Boolean(item?.show_on_homepage ?? item?.showOnHomepage ?? false),
        sortOrder: Number(item?.sort_order ?? item?.sortOrder ?? 0),
        description: item?.description || '',
        detailedDescription: item?.detailed_description || item?.detailedDescription || '',
        client: item?.client || '',
        completionYear,
        completionMonth,
        size: item?.size ? Number(item.size).toLocaleString() : '',
        sizeUnit: item?.size_unit || item?.sizeUnit || 'm²',
        status: item?.status || statuses[0],
    };
};

const firstError = (errors: Record<string, string | string[]>): string | null => {
    const value = Object.values(errors || {}).flat()[0];
    return typeof value === 'string' ? value : null;
};

export default function Form({ title, item }: { title: string; item?: any }) {
    const edit = Boolean(item);
    const [form, setForm] = useState<ProjectFormState>(() => initialForm(item));
    const [selectedFile, setSelectedFile] = useState<File | null>(null);
    const [galleryImages, setGalleryImages] = useState<GalleryImage[]>(() => existingGallery(item));
    const [pending, setPending] = useState(false);
    const [formError, setFormError] = useState<string | null>(null);

    const update = <K extends keyof ProjectFormState>(key: K, value: ProjectFormState[K]) => {
        setForm((current) => ({ ...current, [key]: value }));
    };

    const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        setPending(true);
        setFormError(null);

        const data = new FormData();
        data.append('title', form.title);
        data.append('category', form.category);
        data.append('location', form.location);
        data.append('image', form.image);
        data.append('showOnHomepage', form.showOnHomepage ? 'true' : 'false');
        data.append('sortOrder', String(form.sortOrder));
        data.append('description', form.description);
        data.append('detailedDescription', form.detailedDescription);
        data.append('client', form.client);
        data.append('completionYear', form.completionYear);
        data.append('completionMonth', form.completionMonth);
        data.append('size', form.size);
        data.append('sizeUnit', form.sizeUnit);
        data.append('status', form.status);

        if (item?.team) data.append('team', JSON.stringify(item.team));
        if (selectedFile) data.append('imageFile', selectedFile, selectedFile.name);

        const savedGalleryUrls = galleryImages
            .filter((galleryImage) => galleryImage.id.startsWith('existing-'))
            .map((galleryImage) => galleryImage.url || galleryImage.preview);
        data.append('galleryImages', JSON.stringify(savedGalleryUrls));

        galleryImages
            .filter((galleryImage) => !galleryImage.id.startsWith('existing-') && galleryImage.file.size > 0)
            .forEach((galleryImage) => data.append('galleryFiles[]', galleryImage.file, galleryImage.file.name));

        if (edit) data.append('_method', 'PUT');

        router.post(edit ? `/admin/projects/${item.id}` : '/admin/projects', data, {
            forceFormData: true,
            preserveScroll: true,
            onError: (errors) => setFormError(firstError(errors as Record<string, string | string[]>) || 'Please correct the highlighted fields and try again.'),
            onFinish: () => setPending(false),
        });
    };

    return (
        <AdminLayout>
            <div className="mx-auto max-w-4xl rounded-3xl border border-gray-200 bg-white p-6 shadow-sm sm:p-8">
                <div className="mb-8">
                    <div className="mb-4"><BackButton variant="admin" href="/admin/projects" label="Back to Projects" /></div>
                    <h1 className="font-display text-2xl font-bold text-[#121A2D]">{title}</h1>
                    <p className="mt-1 font-body text-sm text-gray-500">{edit ? 'Update project details with images.' : 'Create a new project entry with images.'}</p>
                </div>

                {formError && <div className="mb-6 rounded-lg bg-red-50 p-3 text-sm text-red-700">{formError}</div>}

                <form onSubmit={handleSubmit} className="space-y-6">
                    <section className="space-y-4">
                        <h2 className="text-lg font-semibold text-[#121A2D]">Basic Information</h2>
                        <div className="grid gap-4 md:grid-cols-2">
                            <label className="text-sm font-medium text-gray-700">Title<input required value={form.title} onChange={(event) => update('title', event.target.value)} className="mt-1 w-full rounded-xl border border-gray-200 px-3 py-2.5" /></label>
                            <label className="text-sm font-medium text-gray-700">Category<select value={form.category} onChange={(event) => update('category', event.target.value)} className="mt-1 w-full rounded-xl border border-gray-200 px-3 py-2.5">{categories.map((category) => <option key={category}>{category}</option>)}</select></label>
                            <label className="text-sm font-medium text-gray-700">Location<input required value={form.location} onChange={(event) => update('location', event.target.value)} className="mt-1 w-full rounded-xl border border-gray-200 px-3 py-2.5" /></label>
                            <label className="text-sm font-medium text-gray-700">Client<input value={form.client} onChange={(event) => update('client', event.target.value)} className="mt-1 w-full rounded-xl border border-gray-200 px-3 py-2.5" /></label>
                            <label className="text-sm font-medium text-gray-700">Completion Year<select value={form.completionYear} onChange={(event) => update('completionYear', event.target.value)} className="mt-1 w-full rounded-xl border border-gray-200 px-3 py-2.5"><option value="">Select year</option>{Array.from({ length: 50 }, (_, index) => new Date().getFullYear() - index).map((year) => <option key={year}>{year}</option>)}</select></label>
                            <label className="text-sm font-medium text-gray-700">Completion Month<select value={form.completionMonth} onChange={(event) => update('completionMonth', event.target.value)} className="mt-1 w-full rounded-xl border border-gray-200 px-3 py-2.5"><option value="">Select month</option>{months.map((month) => <option key={month}>{month}</option>)}</select></label>
                            <label className="text-sm font-medium text-gray-700">Size<div className="mt-1 flex gap-2"><input value={form.size} onChange={(event) => { const raw = event.target.value.replace(/[^\d,]/g, '').replace(/,/g, ''); update('size', raw ? Number(raw).toLocaleString() : ''); }} placeholder="e.g., 5,000" className="w-full rounded-xl border border-gray-200 px-3 py-2.5" /><select value={form.sizeUnit} onChange={(event) => update('sizeUnit', event.target.value)} className="rounded-xl border border-gray-200 px-3 py-2.5">{sizeUnits.map((unit) => <option key={unit}>{unit}</option>)}</select></div></label>
                            <label className="text-sm font-medium text-gray-700">Status<select value={form.status} onChange={(event) => update('status', event.target.value)} className="mt-1 w-full rounded-xl border border-gray-200 px-3 py-2.5">{statuses.map((status) => <option key={status}>{status}</option>)}</select></label>
                            <label className="text-sm font-medium text-gray-700">Sort Order<input type="number" value={form.sortOrder} onChange={(event) => update('sortOrder', Number(event.target.value) || 0)} readOnly={edit} className={`mt-1 w-full rounded-xl border border-gray-200 px-3 py-2.5 ${edit ? 'bg-gray-50 text-gray-600' : ''}`} /><span className="mt-1 block text-xs text-gray-500">{edit ? 'Sort order can be managed from the projects list page' : 'Lower numbers appear first.'}</span></label>
                        </div>
                    </section>

                    <section className="space-y-4">
                        <h2 className="text-lg font-semibold text-[#121A2D]">Main Image</h2>
                        <ImageCropperWrapper
                            name="imageFile"
                            label={edit ? 'Upload new main image' : 'Upload main image'}
                            description="Pick an image, crop it, and upload directly to Cloudflare R2."
                            initialImage={item?.image ? getImageUrl(item.image) : undefined}
                            urlValue={form.image}
                            uploadEndpoint="/admin/media-upload"
                            uploadFolder="projects"
                            onFileReadyAction={setSelectedFile}
                            onUploadedUrlAction={(url) => update('image', url)}
                        />
                        <div className="relative"><div className="absolute inset-0 flex items-center" aria-hidden="true"><div className="w-full border-t border-gray-200" /></div><div className="relative flex justify-center text-sm font-medium leading-6"><span className="bg-white px-6 text-gray-400">Or use main image URL</span></div></div>
                        <label className="block text-sm font-medium text-gray-700">Main Image URL<input value={form.image} onChange={(event) => update('image', event.target.value)} className="mt-2 w-full rounded-xl border border-gray-200 px-3 py-2.5" placeholder="https://example.com/project-cover.jpg" /></label>
                    </section>

                    <section className="space-y-4">
                        <h2 className="text-lg font-semibold text-[#121A2D]">Gallery Images</h2>
                        <GalleryImageManager
                            images={galleryImages}
                            onImagesChange={setGalleryImages}
                            uploadEndpoint="/admin/media-upload"
                            uploadFolder="projects/gallery"
                        />
                    </section>

                    <section className="space-y-4">
                        <h2 className="text-lg font-semibold text-[#121A2D]">Descriptions</h2>
                        <label className="block text-sm font-medium text-gray-700">Short Description (for lists)<textarea rows={3} value={form.description} onChange={(event) => update('description', event.target.value)} className="mt-1 w-full rounded-xl border border-gray-200 px-3 py-2.5" /></label>
                        <label className="block text-sm font-medium text-gray-700">Detailed Description (for detail page)<textarea rows={6} value={form.detailedDescription} onChange={(event) => update('detailedDescription', event.target.value)} className="mt-1 w-full rounded-xl border border-gray-200 px-3 py-2.5" /></label>
                    </section>

                    <label className="flex items-center gap-2 text-sm text-gray-700"><input type="checkbox" checked={form.showOnHomepage} onChange={(event) => update('showOnHomepage', event.target.checked)} className="h-4 w-4 rounded border-gray-300" />Feature this project on the homepage</label>

                    <div className="flex justify-end gap-3 border-t border-gray-200 pt-4"><BackButton variant="admin" href="/admin/projects" label="Cancel" /><button type="submit" disabled={pending} className="rounded-lg bg-[#121A2D] px-4 py-2 text-sm font-medium text-white disabled:opacity-60">{pending ? (edit ? 'Updating…' : 'Saving…') : (edit ? 'Update Project' : 'Create Project')}</button></div>
                </form>
            </div>
        </AdminLayout>
    );
}
