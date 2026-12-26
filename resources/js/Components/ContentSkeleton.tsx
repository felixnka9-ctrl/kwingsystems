export function SkeletonBlock({ className = '' }: { className?: string }) {
    return <div aria-hidden="true" className={`loading-shimmer rounded-lg ${className}`} />;
}

export default function ContentSkeleton({ count = 3, className = '' }: { count?: number; className?: string }) {
    return <div role="status" aria-busy="true" aria-label="Loading content" className={`grid gap-6 sm:grid-cols-2 lg:grid-cols-3 ${className}`}>
        {Array.from({ length: count }, (_, i) => <div key={i} aria-hidden="true" className="overflow-hidden rounded-xl border border-current/10 p-4">
            <SkeletonBlock className="aspect-[4/3]" />
            <SkeletonBlock className="mt-4 h-4 w-2/3" />
            <SkeletonBlock className="mt-2 h-3 w-1/2" />
        </div>)}
    </div>;
}
