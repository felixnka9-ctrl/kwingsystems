import { Link } from '@inertiajs/react';
import { getImageUrl } from '../lib/getImageUrl';
import { Post } from '../types/models';

export default function InsightsRelatedPosts({ posts = [] }: { posts?: Post[] }) {
    if (!posts.length) return null;

    return (
        <div className="space-y-6 font-body">
            <div className="border-b border-gray-200 pb-3">
                <h4 className="font-mono text-xs font-semibold uppercase tracking-widest text-gray-400">Recommended Reading</h4>
            </div>
            <div className="grid gap-6 sm:grid-cols-2 md:grid-cols-3">
                {posts.map((post) => {
                    const coverUrl = post.cover_image ? getImageUrl(post.cover_image) : '';
                    const accentColor = post.accent_color || '#B23A48';

                    return (
                        <article key={post.id} className="group flex flex-col justify-between rounded-2xl border border-gray-200/80 bg-white p-5 shadow-sm transition hover:border-gray-300 hover:shadow-md">
                            <div className="space-y-4">
                                {coverUrl && (
                                    <div className="aspect-[16/9] w-full overflow-hidden rounded-xl bg-gray-100">
                                        <img src={coverUrl} alt="" className="h-full w-full object-cover transition duration-300 group-hover:scale-105" />
                                    </div>
                                )}
                                <div className="space-y-2">
                                    <div className="flex flex-wrap gap-1 font-mono text-[9px] uppercase tracking-wider">
                                        {(post.tags || []).slice(0, 2).map((tag) => (
                                            <span key={tag.id} style={{ color: accentColor }} className="font-semibold">{tag.name}</span>
                                        ))}
                                    </div>
                                    <h5 className="font-display text-lg font-semibold leading-snug text-[#121A2D] transition group-hover:text-gray-600">
                                        <Link href={'/insights/' + post.slug}>{post.title}</Link>
                                    </h5>
                                </div>
                            </div>
                            <div className="mt-4 flex items-center justify-between border-t border-gray-100 pt-3 font-mono text-[11px] text-gray-400">
                                <span>{post.author?.name || 'Anonymous'}</span>
                                <span>{post.reading_time || 1} MIN</span>
                            </div>
                        </article>
                    );
                })}
            </div>
        </div>
    );
}
