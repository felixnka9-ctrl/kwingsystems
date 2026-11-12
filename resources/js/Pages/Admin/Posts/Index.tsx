import { useState } from 'react';
import { Link, useForm, usePage } from '@inertiajs/react';
import BackButton from '../../../Components/BackButton';
import AdminLayout from '../../../Layouts/AdminLayout';
import { getImageUrl } from '../../../lib/getImageUrl';
import { Post } from '../../../types/models';

export default function Index({ posts = [] }: { posts: Post[] | { data?: Post[] } }) {
    const { props } = usePage<any>();
    const deleteForm = useForm({});
    const [showDeleteConfirm, setShowDeleteConfirm] = useState<Post | null>(null);
    const [showSuccess, setShowSuccess] = useState(false);
    const [successMessage, setSuccessMessage] = useState('');
    const postList = Array.isArray(posts) ? posts : (posts?.data || []);
    const flashSuccess = props.flash?.success;

    const deletePost = (post: Post) => {
        deleteForm.delete('/admin/posts/' + post.id, {
            preserveScroll: true,
            onSuccess: () => {
                setShowDeleteConfirm(null);
                setSuccessMessage('Post deleted successfully.');
                setShowSuccess(true);
                window.setTimeout(() => setShowSuccess(false), 3000);
            },
        });
    };

    return (
        <AdminLayout>
            <div className="space-y-6 font-body">
                {(showSuccess || flashSuccess) && (
                    <div className="fixed right-4 top-4 z-50 rounded-lg bg-green-500 px-6 py-3 text-white shadow-lg">
                        {successMessage || flashSuccess}
                    </div>
                )}

                {showDeleteConfirm && (
                    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
                        <div className="w-full max-w-md rounded-xl bg-white p-6">
                            <h3 className="mb-2 text-lg font-semibold text-[#121A2D]">Confirm Delete</h3>
                            <p className="mb-6 text-gray-600">
                                Are you sure you want to delete “{showDeleteConfirm.title}”? This action cannot be undone.
                            </p>
                            {(deleteForm.errors as any).form && <p className="mb-4 text-sm text-red-600">{(deleteForm.errors as any).form}</p>}
                            <div className="flex justify-end gap-3">
                                <button type="button" onClick={() => setShowDeleteConfirm(null)} className="rounded-lg px-4 py-2 text-sm font-medium text-gray-700 transition hover:bg-gray-200">
                                    Cancel
                                </button>
                                <button type="button" disabled={deleteForm.processing} onClick={() => deletePost(showDeleteConfirm)} className="rounded-lg bg-red-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-red-700 disabled:opacity-60">
                                    {deleteForm.processing ? 'Deleting…' : 'Delete'}
                                </button>
                            </div>
                        </div>
                    </div>
                )}

                <BackButton href="/admin/dashboard" variant="admin" label="Back to Dashboard" />

                <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
                    <div>
                        <h1 className="font-display text-2xl font-bold text-[#121A2D]">Insights Publications</h1>
                        <p className="mt-1 text-sm font-body text-gray-500">Manage editorial articles, guides, and drafts on the platform.</p>
                    </div>
                    <Link href="/admin/posts/create" className="inline-flex items-center justify-center rounded-xl bg-[#121A2D] px-4 py-2.5 text-sm font-bold text-[#D2B896] shadow-sm transition hover:bg-[#1e293b]">
                        Create New Editorial
                    </Link>
                </div>

                <div className="overflow-hidden rounded-3xl border border-gray-200 bg-white shadow-sm">
                    {postList.length === 0 ? (
                        <div className="p-8 text-center text-sm font-light text-gray-500">
                            No insights posts published yet. Get started by drafting a new article!
                        </div>
                    ) : (
                        <div className="overflow-x-auto">
                            <table className="w-full border-collapse text-left text-sm">
                                <thead className="border-b border-gray-100 bg-gray-50 text-xs font-semibold uppercase tracking-wider text-gray-500">
                                    <tr>
                                        <th className="px-6 py-4">Article</th>
                                        <th className="px-6 py-4">Author</th>
                                        <th className="px-6 py-4">Identity Color</th>
                                        <th className="px-6 py-4">Tags</th>
                                        <th className="px-6 py-4">Status</th>
                                        <th className="px-6 py-4">Created Date</th>
                                        <th className="px-6 py-4 text-right">Actions</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-150">
                                    {postList.map((post) => {
                                        const status = typeof post.status === 'string' ? post.status : ((post.status as any)?.value || 'DRAFT');
                                        const accentColor = post.accent_color || '#B23A48';
                                        return (
                                            <tr key={post.id} className="transition hover:bg-gray-50/50">
                                                <td className="px-6 py-4">
                                                    <div className="max-w-md">
                                                        <p className="line-clamp-1 text-sm font-semibold text-[#121A2D]">{post.title}</p>
                                                        <p className="mt-0.5 font-mono text-xs text-gray-400">/insights/{post.slug}</p>
                                                    </div>
                                                </td>
                                                <td className="px-6 py-4">
                                                    <div className="flex items-center gap-2">
                                                        {post.author?.avatar && <img src={getImageUrl(post.author.avatar)} alt="" className="h-5 w-5 rounded-full border border-gray-100 object-cover" />}
                                                        <span className="font-medium text-gray-700">{post.author?.name || 'Anonymous'}</span>
                                                    </div>
                                                </td>
                                                <td className="px-6 py-4">
                                                    <div className="flex items-center gap-2">
                                                        <div className="h-4 w-4 rounded-full border border-gray-200 shadow-inner" style={{ backgroundColor: accentColor }} />
                                                        <span className="font-mono text-xs uppercase text-gray-500">{accentColor}</span>
                                                    </div>
                                                </td>
                                                <td className="px-6 py-4">
                                                    <div className="flex flex-wrap gap-1">
                                                        {(post.tags || []).map((tag) => <span key={tag.id} className="rounded bg-gray-100 px-2 py-0.5 text-[10px] font-medium text-gray-600">{tag.name}</span>)}
                                                        {!(post.tags || []).length && <span className="text-xs italic text-gray-400">None</span>}
                                                    </div>
                                                </td>
                                                <td className="px-6 py-4">
                                                    <span className={'inline-flex rounded-full px-2 py-0.5 text-xs font-semibold uppercase tracking-wider ' + (status === 'PUBLISHED' ? 'bg-green-100 text-green-800' : 'bg-amber-100 text-amber-800')}>
                                                        {status}
                                                    </span>
                                                </td>
                                                <td className="px-6 py-4 font-mono text-xs text-gray-500">
                                                    {post.created_at ? new Date(post.created_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) : '—'}
                                                </td>
                                                <td className="px-6 py-4 text-right">
                                                    <div className="flex justify-end gap-2">
                                                        <Link href={'/admin/posts/' + post.id + '/edit'} className="text-sm font-medium text-blue-600 hover:text-blue-800 hover:underline">Edit</Link>
                                                        <button type="button" onClick={() => setShowDeleteConfirm(post)} className="text-sm font-medium text-red-600 hover:text-red-800 hover:underline">Delete</button>
                                                    </div>
                                                </td>
                                            </tr>
                                        );
                                    })}
                                </tbody>
                            </table>
                        </div>
                    )}
                </div>
            </div>
        </AdminLayout>
    );
}
