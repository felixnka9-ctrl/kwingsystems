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
                <img src="/building-loader.svg" alt="" className="navigation-loading__drawing" />
                <span>Loading</span>
            </div>
        </div>
    );
}
