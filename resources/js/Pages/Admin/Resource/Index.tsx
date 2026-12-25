import { Link, useForm, usePage } from '@inertiajs/react';
import { Plus, Trash2, Pencil, Layers3, Image as ImageIcon } from 'lucide-react';
import AdminLayout from '../../../Layouts/AdminLayout';
import { getImageUrl } from '../../../lib/getImageUrl';

export default function Index({ title, resource, items }: { title: string; resource: string; items: any }) {
    const { flash } = usePage<any>().props;
    const form = useForm({});
    const rows = items?.data || [];
    const isProjectList = resource === 'projects';

    return <AdminLayout>
        <div className="flex flex-col justify-between gap-5 rounded-3xl border border-slate-200/80 bg-white p-6 shadow-sm sm:flex-row sm:items-end sm:p-8">
            <div className="flex items-center gap-4">
                <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#F7F3ED] text-[#8A6C45]"><Layers3 className="h-5 w-5" /></span>
                <div><p className="font-mono text-[10px] font-semibold uppercase tracking-[.16em] text-slate-400">Workspace / {title}</p><h1 className="mt-1 font-display text-3xl text-[#121A2D]">{title}s</h1></div>
            </div>
            <Link href={`/admin/${resource}/create`} className="inline-flex w-fit items-center gap-2 rounded-xl bg-[#121A2D] px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-slate-700"><Plus className="h-4 w-4" />Add {title}</Link>
        </div>
        {flash?.success && <p role="status" className="mt-5 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-800">{flash.success}</p>}
        <div className="mt-6 overflow-hidden rounded-2xl bg-white shadow-sm">
            <div className="overflow-x-auto">
                <table className="w-full min-w-[620px] text-left text-sm">
                    <thead className="bg-[#F7F5EF] font-mono text-[10px] uppercase tracking-widest text-gray-500"><tr><th className="px-5 py-4">{isProjectList ? 'Project' : 'Name'}</th><th className="px-5 py-4">Created</th><th className="px-5 py-4 text-right">Actions</th></tr></thead>
                    <tbody className="divide-y divide-gray-100">{rows.map((row: any) => <tr key={row.id}>
                        <td className="px-5 py-4 font-semibold text-[#121A2D]">
                            {isProjectList ? <div className="flex min-w-56 items-center gap-3">
                                <div className="h-14 w-20 shrink-0 overflow-hidden rounded-xl bg-slate-100">
                                    {row.image ? <img src={getImageUrl(row.image)} alt={`${row.title || 'Project'} cover`} loading="lazy" className="h-full w-full object-cover" /> : <span className="flex h-full items-center justify-center text-slate-400"><ImageIcon className="h-5 w-5" aria-hidden="true" /></span>}
                                </div>
                                <div className="min-w-0"><p className="truncate">{row.title || row.name || row.key || row.public_id}</p>{row.category && <p className="mt-1 text-xs font-normal text-slate-500">{row.category}</p>}</div>
                            </div> : row.title || row.name || row.key || row.public_id}
                        </td>
                        <td className="px-5 py-4 text-gray-500">{row.created_at ? new Date(row.created_at).toLocaleDateString() : '—'}</td>
                        <td className="px-5 py-4"><div className="flex justify-end gap-2">
                            <Link href={`/admin/${resource}/${row.id}/edit`} aria-label={`Edit ${row.title || row.name || title}`} className="rounded-xl border border-slate-200 p-2.5 text-slate-500 transition hover:border-[#D2B896] hover:bg-[#FBF8F2] hover:text-slate-900"><Pencil className="h-4 w-4" /></Link>
                            <button type="button" onClick={() => { if (confirm('Delete this item?')) form.delete(`/admin/${resource}/${row.id}`); }} aria-label={`Delete ${row.title || row.name || title}`} className="rounded-xl border border-rose-100 p-2.5 text-rose-500 transition hover:bg-rose-50"><Trash2 className="h-4 w-4" /></button>
                        </div></td>
                    </tr>)}</tbody>
                </table>
            </div>
            {!rows.length && <div className="px-6 py-16 text-center"><span className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-50 text-slate-400"><Layers3 className="h-5 w-5" /></span><p className="mt-4 text-sm font-semibold text-slate-700">No records yet</p><p className="mt-1 text-xs text-slate-500">Add a {title.toLowerCase()} to get started.</p></div>}
        </div>
    </AdminLayout>;
}
