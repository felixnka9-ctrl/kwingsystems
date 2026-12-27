import { PropsWithChildren } from 'react';
import { usePage } from '@inertiajs/react';
import Footer from '../Components/Footer';
import Navbar from '../Components/Navbar';
import PageTracker from '../Components/PageTracker';
import ScrollObserver from '../Components/ScrollObserver';
import WhatsAppButton from '../Components/WhatsAppButton';

type PublicLayoutProps = PropsWithChildren<{
    dark?: boolean;
    careersEnabled?: boolean;
    diasporaEnabled?: boolean;
}>;

export default function PublicLayout({ children, dark = false, careersEnabled = false, diasporaEnabled = false }: PublicLayoutProps) {
    const { props } = usePage<any>();
    const showCareers = careersEnabled || props.careersEnabled || false;
    const showDiaspora = diasporaEnabled || props.diasporaEnabled || false;

    return (
        <div className={dark ? 'min-h-screen bg-deep-navy' : 'min-h-screen bg-warm-white'}>
            <PageTracker />
            <ScrollObserver />
            <Navbar careersEnabled={showCareers} diasporaEnabled={showDiaspora} />
            {children}
            <Footer />
            <WhatsAppButton />
        </div>
    );
}
