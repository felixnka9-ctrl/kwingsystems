import { useEffect, useState } from 'react';
import { router } from '@inertiajs/react';

export default function NavigationLoading() {
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        document.getElementById('kwings-boot-loader')?.remove();

        let activeVisits = 0;
        let timer: ReturnType<typeof setTimeout> | undefined;
        const stopStartTimer = () => {
            if (timer) {
                clearTimeout(timer);
                timer = undefined;
            }
        };
        const removeStart = router.on('start', () => {
            activeVisits += 1;
            if (activeVisits === 1) {
                timer = setTimeout(() => setLoading(true), 180);
            }
        });
        const removeFinish = router.on('finish', () => {
            activeVisits = Math.max(0, activeVisits - 1);
            if (activeVisits === 0) {
                stopStartTimer();
                setLoading(false);
            }
        });

        return () => {
            stopStartTimer();
            removeStart();
            removeFinish();
        };
    }, []);

    if (!loading) {
        return null;
    }

    return (
        <div className="navigation-loading" role="status" aria-label="Loading">
            <div className="navigation-loading__track" aria-hidden="true">
                <span />
            </div>
            <div className="navigation-loading__badge" aria-hidden="true">
                <svg viewBox="0 0 40 40" fill="none" className="navigation-loading__drawing">
                    <path d="M5 33V17L20 6l15 11v16H5Z" />
                    <path d="M12 33V20l8-6 8 6v13M20 14v19M5 25h30" />
                </svg>
                <span>Loading</span>
            </div>
        </div>
    );
}
