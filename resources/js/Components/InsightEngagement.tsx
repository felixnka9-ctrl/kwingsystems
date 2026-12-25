import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import { Heart } from 'lucide-react';
import { postJson } from '../lib/http';
import type { PostComment } from '../types/models';

type Props = {
    slug: string;
    initialComments: PostComment[];
    initialLikesCount: number;
};

function visitorKey(): string {
    const storageKey = 'kwings-insight-visitor';
    let key = localStorage.getItem(storageKey);
    if (!key) {
        key = crypto.randomUUID();
        localStorage.setItem(storageKey, key);
    }
    return key;
}

export default function InsightEngagement({ slug, initialComments, initialLikesCount }: Props) {
    const [comments, setComments] = useState(initialComments);
    const [likesCount, setLikesCount] = useState(initialLikesCount);
    const [liked, setLiked] = useState(false);
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [content, setContent] = useState('');
    const [errors, setErrors] = useState<Record<string, string[]>>({});
    const [message, setMessage] = useState('');
    const [saving, setSaving] = useState(false);
    const [liking, setLiking] = useState(false);

    useEffect(() => {
        setLiked(localStorage.getItem(`kwings-insight-liked-${slug}`) === 'true');
    }, [slug]);

    async function toggleLike() {
        setLiking(true);
        setMessage('');
        try {
            const result = await postJson<{ liked: boolean; likes_count: number }>(
                `/insights/${encodeURIComponent(slug)}/like`,
                { visitor_key: visitorKey() },
            );
            setLiked(result.liked);
            setLikesCount(result.likes_count);
            localStorage.setItem(`kwings-insight-liked-${slug}`, String(result.liked));
        } catch {
            setMessage('Could not save your like. Please try again.');
        } finally {
            setLiking(false);
        }
    }

    async function submitComment(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        setSaving(true);
        setErrors({});
        setMessage('');
        try {
            const result = await postJson<{ comment: PostComment }>(
                `/insights/${encodeURIComponent(slug)}/comments`,
                { name, email, content },
            );
            setComments((current) => [result.comment, ...current]);
            setContent('');
            setMessage('Your comment has been posted.');
        } catch (error) {
            const failure = error as Error & { errors?: Record<string, string[]> };
            setErrors(failure.errors ?? {});
            setMessage(failure.message || 'Could not post your comment. Please try again.');
        } finally {
            setSaving(false);
        }
    }

    return (
        <section className="space-y-6 border-t border-gray-200 pt-8">
            <button
                type="button"
                onClick={toggleLike}
                disabled={liking}
                aria-pressed={liked}
                className={`inline-flex items-center gap-2 rounded-full border px-4 py-2 text-sm font-semibold transition disabled:opacity-60 ${liked ? 'border-rose-300 bg-rose-50 text-rose-700' : 'border-gray-300 text-gray-700 hover:border-rose-300'}`}
            >
                <Heart className={`h-5 w-5 ${liked ? 'fill-current' : ''}`} />
                {liked ? 'Liked' : 'Like'} · {likesCount}
            </button>

            <h2 className="font-display text-2xl">Comments ({comments.length})</h2>
            <form onSubmit={submitComment} className="grid gap-4">
                <div className="grid gap-4 sm:grid-cols-2">
                    <label className="text-sm font-medium">
                        Name
                        <input required maxLength={190} value={name} onChange={(event) => setName(event.target.value)} className="mt-1 block w-full rounded-lg border border-gray-300 bg-white px-3 py-2" />
                        {errors.name && <span className="text-xs text-red-700">{errors.name[0]}</span>}
                    </label>
                    <label className="text-sm font-medium">
                        Email
                        <input required type="email" maxLength={190} value={email} onChange={(event) => setEmail(event.target.value)} className="mt-1 block w-full rounded-lg border border-gray-300 bg-white px-3 py-2" />
                        <span className="mt-1 block text-xs font-normal text-gray-500">Your email will not be displayed.</span>
                        {errors.email && <span className="text-xs text-red-700">{errors.email[0]}</span>}
                    </label>
                </div>
                <label className="text-sm font-medium">
                    Comment
                    <textarea required maxLength={4000} rows={4} value={content} onChange={(event) => setContent(event.target.value)} className="mt-1 block w-full rounded-lg border border-gray-300 bg-white px-3 py-2" />
                    {errors.content && <span className="text-xs text-red-700">{errors.content[0]}</span>}
                </label>
                <button disabled={saving} className="w-fit rounded-full bg-[#121A2D] px-5 py-2 text-sm font-semibold text-white disabled:opacity-60">
                    {saving ? 'Posting…' : 'Post comment'}
                </button>
            </form>
            {message && <p role="status" className="text-sm text-gray-600">{message}</p>}
            <div className="space-y-4">
                {comments.length === 0 && <p className="text-sm text-gray-500">No comments yet.</p>}
                {comments.map((comment) => (
                    <article key={comment.id} className="rounded-xl border border-gray-200 bg-white p-4">
                        <h3 className="font-semibold">{comment.name}</h3>
                        <p className="mt-2 whitespace-pre-wrap break-words text-sm leading-relaxed text-gray-700">{comment.content}</p>
                    </article>
                ))}
            </div>
        </section>
    );
}
