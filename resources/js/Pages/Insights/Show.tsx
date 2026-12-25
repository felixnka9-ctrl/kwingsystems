import { Link } from '@inertiajs/react';
import type { CSSProperties } from 'react';
import PublicLayout from '../../Layouts/PublicLayout';
import BackButton from '../../Components/BackButton';
import InsightsHero from '../../Components/InsightsHero';
import InsightsSpine from '../../Components/InsightsSpine';
import InsightsAuthorCard from '../../Components/InsightsAuthorCard';
import InsightsRelatedPosts from '../../Components/InsightsRelatedPosts';
import InsightsRenderer from '../../Components/InsightsRenderer';
import { extractHeadings } from '../../lib/insights';
import { Post } from '../../types/models';
import ContentSkeleton from '../../Components/ContentSkeleton';
import InsightEngagement from '../../Components/InsightEngagement';

export default function Show({ post, related = [], likesCount = 0, dataAvailable = true }: { post: Post | null; related?: Post[]; likesCount?: number; dataAvailable?: boolean }) {
    if (!dataAvailable || !post) return <PublicLayout><main className="min-h-screen bg-[#F7F5EF] px-6 py-20"><div className="mx-auto max-w-6xl"><BackButton href="/insights" label="Back to Insights"/><div className="mt-10"><ContentSkeleton count={1} className="text-gray-800" /></div></div></main></PublicLayout>;
    const accentColor = post.accent_color || '#B23A48';
    const headings = extractHeadings(post.content);
    const author = post.author || { id: 0, name: 'Anonymous', avatar: undefined, bio: undefined };

    return (
        <PublicLayout>
            <article
                style={{ '--color-sand': accentColor } as CSSProperties}
                className="min-h-screen bg-[#F7F5EF] pt-20 text-[#1E2A3C] selection:bg-[var(--color-sand)] selection:text-white"
            >
                <InsightsHero post={post} />

                <div className="mx-auto max-w-6xl px-6 py-16 sm:px-8">
                    <BackButton href="/insights" label="Back to Insights" />
                    <nav className="mb-12 mt-4 flex items-center gap-2 font-mono text-[10px] uppercase tracking-widest text-gray-400">
                        <Link href="/" className="transition hover:text-gray-900">Home</Link>
                        <span>›</span>
                        <Link href="/insights" className="transition hover:text-gray-900">Insights</Link>
                        <span>›</span>
                        <span className="max-w-xs truncate font-semibold text-gray-800">{post.title}</span>
                    </nav>

                    <div className="grid grid-cols-1 gap-12 lg:grid-cols-[200px_1fr] lg:gap-16">
                        <InsightsSpine headings={headings} accentColor={accentColor} />
                        <div id="article-body" className="mx-auto w-full lg:mx-0">
                            <InsightsRenderer content={post.content} accentColor={accentColor} />
                        </div>
                    </div>
                </div>

                <footer className="mx-auto max-w-4xl space-y-16 px-6 pb-24 sm:px-8">
                    <InsightEngagement key={post.id} slug={post.slug} initialComments={post.comments ?? []} initialLikesCount={likesCount} />
                    <InsightsAuthorCard author={author} />
                    <InsightsRelatedPosts posts={related} />
                    <div className="pt-4 text-center">
                        <Link
                            href="/insights"
                            style={{ color: accentColor }}
                            className="inline-flex items-center gap-2 font-mono text-xs font-semibold uppercase tracking-wider transition hover:opacity-85"
                        >
                            ← Back to all guides &amp; articles
                        </Link>
                    </div>
                </footer>
            </article>
        </PublicLayout>
    );
}
