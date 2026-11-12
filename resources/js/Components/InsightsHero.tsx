import { getImageUrl } from '../lib/getImageUrl';
import { formatInsightDate } from '../lib/insights';
import { Post } from '../types/models';

export default function InsightsHero({ post }: { post: Post }) {
    const accentColor = post.accent_color || '#B23A48';
    const coverUrl = post.cover_image ? getImageUrl(post.cover_image) : '';
    const authorName = post.author?.name || 'Anonymous';
    const avatarUrl = post.author?.avatar
        ? getImageUrl(post.author.avatar)
        : 'https://api.dicebear.com/7.x/initials/svg?seed=' + encodeURIComponent(authorName);

    return (
        <header className="relative flex h-[65vh] min-h-[460px] w-full flex-col justify-end overflow-hidden">
            {coverUrl && <img src={coverUrl} alt="" className="absolute inset-0 h-full w-full select-none object-cover" />}
            <div className="absolute inset-0 bg-gradient-to-t from-black/95 via-black/45 to-transparent" />
            <div className="relative z-10 mx-auto w-full max-w-6xl px-6 pb-12 sm:px-8 md:pb-16">
                <div className="max-w-4xl space-y-4">
                    {(post.tags || []).length > 0 && (
                        <div className="flex flex-wrap items-center gap-2 font-mono text-[10px] uppercase tracking-widest text-white/70">
                            {(post.tags || []).map((tag) => (
                                <span key={tag.id} style={{ color: accentColor }} className="rounded-sm bg-white/10 px-2 py-0.5 font-semibold">{tag.name}</span>
                            ))}
                        </div>
                    )}
                    <h1 className="font-display text-4xl font-normal leading-[1.1] tracking-tight text-white sm:text-5xl md:text-6xl">{post.title}</h1>
                    {post.excerpt && <p className="max-w-3xl font-body text-base font-light leading-relaxed text-white/80 sm:text-lg">{post.excerpt}</p>}
                    <div className="flex flex-wrap items-center gap-4 border-t border-white/15 pt-4 font-mono text-xs text-white/80">
                        <div className="flex items-center gap-2.5">
                            <img src={avatarUrl} alt={authorName} className="h-8 w-8 rounded-full border border-white/20 object-cover" />
                            <span className="font-bold uppercase tracking-wider text-white">{authorName}</span>
                        </div>
                        <span>•</span>
                        <div>{post.published_at ? 'PUBLISHED' : 'CREATED'} {formatInsightDate(post.published_at || post.created_at)}</div>
                        <span>•</span>
                        <div>{post.reading_time || 1} MIN READ</div>
                    </div>
                </div>
            </div>
        </header>
    );
}
