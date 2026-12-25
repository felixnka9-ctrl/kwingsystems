import { Link } from '@inertiajs/react';
import type { CSSProperties } from 'react';
import PublicLayout from '../../Layouts/PublicLayout';
import BackButton from '../../Components/BackButton';
import { getImageUrl } from '../../lib/getImageUrl';
import { formatInsightMonth } from '../../lib/insights';
import { Post } from '../../types/models';
import ContentSkeleton from '../../Components/ContentSkeleton';

export default function Insights({ posts = [], postsAvailable = true }: { posts: Post[]; postsAvailable?: boolean }) {
    const pillarPost = posts[0];
    const remainingPosts = posts.slice(1);

    return (
        <PublicLayout>
            <main className="min-h-screen bg-[#F7F5EF] font-body text-[#1E2A3C]">
                <section className="border-b border-[#2A364F] bg-[#121A2D] pb-6 pt-6 text-white sm:pb-16 sm:pt-20">
                    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-12">
                        <div className="mb-2 flex flex-wrap items-center gap-3 font-mono text-[10px] font-semibold uppercase tracking-wider text-[#D2B896] sm:mb-6 sm:text-xs">
                            <span>Nairobi · Kenya · East Africa</span>
                        </div>
                        <h1 className="max-w-4xl font-display text-2xl font-normal leading-tight tracking-tight text-white sm:text-5xl sm:leading-[1.1] lg:text-6xl">
                            Architecture &amp; Construction Guides for Kenya
                        </h1>
                        <p className="mt-2 max-w-3xl font-body text-sm font-light leading-snug text-white/80 sm:mt-6 sm:text-lg sm:leading-relaxed">
                            Expert, up-to-date guides on building costs, architect fees, and residential construction in Kenya — written by registered architects with first-hand project experience.
                        </p>
                        <div className="mt-4 flex flex-wrap items-center gap-4 border-t border-white/10 pt-3 font-mono text-[10px] text-white/70 sm:mt-10 sm:gap-8 sm:pt-6 sm:text-xs">
                            <div><strong className="text-sm font-bold text-white">{posts.length}</strong> IN-DEPTH GUIDES</div>
                            <div><strong className="text-sm font-bold text-white">2026</strong> RATES &amp; DATA</div>
                            <div><strong className="text-sm font-bold text-white">REGISTERED</strong> ARCHITECTS</div>
                        </div>
                    </div>
                </section>

                <section className="mx-auto max-w-7xl px-6 py-16 lg:px-12">
                    <BackButton href="/" label="Back to Home" />
                    <nav className="mb-10 mt-4 flex items-center gap-2 font-mono text-[10px] uppercase tracking-widest text-gray-400">
                        <Link href="/" className="transition hover:text-gray-900">Home</Link>
                        <span>›</span>
                        <span className="font-semibold text-gray-800">Insights</span>
                    </nav>

                    {!postsAvailable ? <ContentSkeleton count={4} className="text-gray-800" /> : posts.length === 0 ? (
                        <div className="rounded-3xl border border-dashed border-gray-300 bg-white/50 p-16 text-center font-light text-lg text-gray-500 shadow-sm">
                            No articles published yet. Check back soon for expert architectural reports.
                        </div>
                    ) : (
                        <div className="space-y-16">
                            {pillarPost && (
                                <div
                                    style={{ '--color-sand': pillarPost.accent_color || '#B23A48' } as CSSProperties}
                                    className="group relative grid grid-cols-1 gap-0 overflow-hidden rounded-3xl border border-gray-200/80 bg-white shadow-sm transition duration-300 hover:shadow-md lg:grid-cols-12"
                                >
                                    {pillarPost.cover_image && (
                                        <div className="relative aspect-[16/10] w-full overflow-hidden bg-gray-100 lg:col-span-7 lg:aspect-auto">
                                            <img src={getImageUrl(pillarPost.cover_image)} alt="" className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.02]" />
                                            <div className="absolute inset-0 bg-gradient-to-r from-black/20 to-transparent lg:hidden" />
                                        </div>
                                    )}
                                    <div className="flex flex-col justify-between space-y-6 p-8 sm:p-10 lg:col-span-5">
                                        <div className="space-y-4">
                                            <div className="inline-block rounded-sm bg-[var(--color-sand)] px-3 py-1 font-mono text-[9px] font-bold uppercase tracking-widest text-white">Pillar Guide</div>
                                            <h2 className="font-display text-2xl font-normal leading-tight text-[#121A2D] transition-colors group-hover:text-[var(--color-sand)] sm:text-3xl lg:text-4xl">
                                                <Link href={'/insights/' + pillarPost.slug}>{pillarPost.title}</Link>
                                            </h2>
                                            {pillarPost.excerpt && <p className="line-clamp-3 text-sm font-light leading-relaxed text-gray-500">{pillarPost.excerpt}</p>}
                                        </div>
                                        <div className="flex items-center justify-between border-t border-gray-100 pt-6 font-mono text-xs uppercase text-gray-400">
                                            <span className="font-semibold text-gray-600">{pillarPost.author?.name || 'Anonymous'}</span>
                                            <span>{formatInsightMonth(pillarPost.published_at || pillarPost.created_at)}</span>
                                        </div>
                                    </div>
                                </div>
                            )}

                            {remainingPosts.length > 0 && (
                                <div className="space-y-8">
                                    <div className="border-b border-gray-200 pb-3">
                                        <h3 className="font-mono text-xs font-semibold uppercase tracking-widest text-gray-400">Guides &amp; Publications</h3>
                                    </div>
                                    <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">
                                        {remainingPosts.map((post) => {
                                            const accentColor = post.accent_color || '#B23A48';
                                            const coverUrl = post.cover_image ? getImageUrl(post.cover_image) : '';
                                            return (
                                                <article
                                                    key={post.id}
                                                    style={{ '--color-sand': accentColor } as CSSProperties}
                                                    className="group flex flex-col justify-between rounded-2xl border border-gray-200/80 bg-white p-5 shadow-sm transition hover:border-gray-300 hover:shadow-md"
                                                >
                                                    <div className="space-y-4">
                                                        {coverUrl && (
                                                            <div className="relative aspect-[16/9] w-full overflow-hidden rounded-xl bg-gray-150">
                                                                <img src={coverUrl} alt="" className="h-full w-full object-cover transition duration-300 group-hover:scale-105" />
                                                            </div>
                                                        )}
                                                        <div className="space-y-2">
                                                            {(post.tags || []).length > 0 && (
                                                                <div className="flex flex-wrap gap-1 font-mono text-[9px] uppercase tracking-wider">
                                                                    {(post.tags || []).slice(0, 2).map((tag) => (
                                                                        <span key={tag.id} style={{ color: accentColor }} className="font-bold">{tag.name}</span>
                                                                    ))}
                                                                </div>
                                                            )}
                                                            <h3 className="font-display text-xl font-normal leading-snug text-[#121A2D] transition-colors group-hover:text-[var(--color-sand)]">
                                                                <Link href={'/insights/' + post.slug}>{post.title}</Link>
                                                            </h3>
                                                            {post.excerpt && <p className="line-clamp-2 text-xs font-light leading-relaxed text-gray-500">{post.excerpt}</p>}
                                                        </div>
                                                    </div>
                                                    <div className="mt-6 flex items-center justify-between border-t border-gray-100 pt-4 font-mono text-[10px] uppercase text-gray-400">
                                                        <span>{post.author?.name || 'Anonymous'}</span>
                                                        <span>{formatInsightMonth(post.published_at || post.created_at)}</span>
                                                    </div>
                                                </article>
                                            );
                                        })}
                                    </div>
                                </div>
                            )}
                        </div>
                    )}
                </section>
            </main>
        </PublicLayout>
    );
}
