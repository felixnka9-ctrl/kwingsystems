import { usePage } from '@inertiajs/react';
import { useEffect } from 'react';

export default function PageTracker() {
    const { url } = usePage();

    useEffect(() => {
        const pathname = url.split('?')[0];

        if (pathname.startsWith('/admin')) return;

        const token = document.querySelector('meta[name="csrf-token"]')?.getAttribute('content');

        fetch('/tracking/page-visit', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'X-CSRF-TOKEN': token ?? '',
            },
            body: JSON.stringify({ path: pathname }),
        }).catch(() => undefined);
    }, [url]);

    return null;
}
