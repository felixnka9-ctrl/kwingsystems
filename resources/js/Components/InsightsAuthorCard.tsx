import { getImageUrl } from '../lib/getImageUrl';
import { Post } from '../types/models';

export default function InsightsAuthorCard({ author }: { author: NonNullable<Post['author']> }) {
    const avatarUrl = author.avatar
        ? getImageUrl(author.avatar)
        : 'https://api.dicebear.com/7.x/initials/svg?seed=' + encodeURIComponent(author.name);

    return (
        <div className="flex flex-col gap-6 rounded-2xl border border-gray-200/80 bg-white p-8 font-body shadow-sm sm:flex-row">
            <img src={avatarUrl} alt={author.name} className="mx-auto h-20 w-20 flex-shrink-0 rounded-full border-2 border-gray-100 object-cover shadow-inner sm:mx-0" />
            <div className="space-y-2 text-center sm:text-left">
                <p className="font-mono text-[10px] font-semibold uppercase tracking-widest text-gray-400">About the Author</p>
                <h4 className="font-display text-xl font-semibold text-[#121A2D]">{author.name}</h4>
                <p className="font-light leading-relaxed text-sm text-gray-500">
                    {author.bio || (author.name + ' is a contributing editor and industry specialist, offering key insights into construction methodology, architectural trends, and material estimation.')}
                </p>
            </div>
        </div>
    );
}
