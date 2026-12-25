import type { ReactNode } from 'react';

export function SkeletonBlock({ className = '' }: { className?: string }) {
    return <div aria-hidden="true" className={`animate-pulse rounded-lg bg-current opacity-[0.12] ${className}`} />;
}

export default function ContentSkeleton({ count = 3, className = '' }: { count?: number; className?: string }) {
    return <div aria-busy="true" aria-label="Loading content" className={`grid gap-6 sm:grid-cols-2 lg:grid-cols-3 ${className}`}>
        {Array.from({ length: count }, (_, i) => <div key={i} className="animate-pulse overflow-hidden rounded-xl border border-current/10 p-4 opacity-60">
            <div className="aspect-[4/3] rounded-lg bg-current/10" />
            <div className="mt-4 h-4 w-2/3 rounded bg-current/10" />
            <div className="mt-2 h-3 w-1/2 rounded bg-current/10" />
        </div>)}
    </div>;
}
