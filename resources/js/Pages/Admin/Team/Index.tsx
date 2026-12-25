import { Link, useForm, usePage } from '@inertiajs/react';
import { Pencil, Plus, Trash2 } from 'lucide-react';
import AdminLayout from '../../../Layouts/AdminLayout';
import { getImageUrl } from '../../../lib/getImageUrl';

type TeamRow = {
    id: string;
    name: string;
    role: string;
    image?: string | null;
    sort_order?: number;
    created_at?: string;
};

export default function Index({ title = 'Team member', resource = 'team', items }: { title?: string; resource?: string; items: { data?: TeamRow[] } }) {
    const { flash } = usePage<any>().props;
    const deleteForm = useForm({});
    const rows = items?.data || [];

    return (
        <AdminLayout>
            <div className="flex items-end justify-between gap-4">
                <div>
                    <p className="font-mono text-xs uppercase tracking-widest text-[#D2B896]">Admin / {title}</p>
                    <h1 className="mt-2 font-display text-4xl text-[#121A2D]">Team</h1>
                </div>
                <Link href={`/admin/${resource}/create`} className="inline-flex items-center gap-2 rounded-full bg-[#121A2D] px-4 py-2.5 text-sm font-semibold text-white">
                    <Plus className="h-4 w-4" />
                    Add Team Member
                </Link>
            </div>

            {flash?.success && <p className="mt-6 rounded-lg bg-green-50 p-3 text-sm text-green-700">{flash.success}</p>}

            <div className="mt-8 overflow-hidden rounded-2xl bg-white shadow-sm">
                <div className="overflow-x-auto">
                    <table className="w-full min-w-[720px] text-left text-sm">
                        <thead className="bg-[#F7F5EF] font-mono text-[10px] uppercase tracking-widest text-gray-500">
                            <tr>
                                <th className="px-5 py-4">Image</th>
                                <th className="px-5 py-4">Name</th>
                                <th className="px-5 py-4">Role</th>
                                <th className="px-5 py-4">Order</th>
                                <th className="px-5 py-4">Created</th>
                                <th className="px-5 py-4 text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100">
                            {rows.map((row) => {
                                const imageUrl = row.image ? getImageUrl(row.image) : '';

                                return (
                                    <tr key={row.id} className="transition hover:bg-gray-50/70">
                                        <td className="px-5 py-3">
                                            {imageUrl ? (
                                                <img src={imageUrl} alt={row.name} className="h-14 w-14 rounded-xl border border-gray-200 object-cover" />
                                            ) : (
                                                <div className="flex h-14 w-14 items-center justify-center rounded-xl border border-dashed border-gray-300 bg-gray-50 font-display text-lg text-gray-400" aria-label="No image">
                                                    {row.name?.charAt(0)?.toUpperCase() || '?'}
                                                </div>
                                            )}
                                        </td>
                                        <td className="px-5 py-4 font-semibold text-[#121A2D]">{row.name}</td>
                                        <td className="px-5 py-4 text-gray-600">{row.role}</td>
                                        <td className="px-5 py-4 text-gray-500">{row.sort_order ?? 0}</td>
                                        <td className="px-5 py-4 text-gray-500">{row.created_at ? new Date(row.created_at).toLocaleDateString() : '—'}</td>
                                        <td className="px-5 py-4">
                                            <div className="flex justify-end gap-2">
                                                <Link href={`/admin/${resource}/${row.id}/edit`} className="rounded-lg border border-gray-200 p-2 text-gray-600 hover:text-[#121A2D]" aria-label={`Edit ${row.name}`}>
                                                    <Pencil className="h-4 w-4" />
                                                </Link>
                                                <button type="button" onClick={() => { if (confirm(`Delete ${row.name}?`)) deleteForm.delete(`/admin/${resource}/${row.id}`); }} className="rounded-lg border border-red-100 p-2 text-red-600" aria-label={`Delete ${row.name}`}>
                                                    <Trash2 className="h-4 w-4" />
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                </div>
                {!rows.length && <p className="p-12 text-center text-sm text-gray-500">No team members yet.</p>}
            </div>
        </AdminLayout>
    );
}
