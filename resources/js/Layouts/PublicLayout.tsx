import { PropsWithChildren } from 'react';
import Footer from '../Components/Footer';
import Navbar from '../Components/Navbar';
import PageTracker from '../Components/PageTracker';
import ScrollObserver from '../Components/ScrollObserver';
import WhatsAppButton from '../Components/WhatsAppButton';

type PublicLayoutProps = PropsWithChildren<{
    dark?: boolean;
    careersEnabled?: boolean;
}>;

export default function PublicLayout({ children, dark = false, careersEnabled = false }: PublicLayoutProps) {
    return (
        <div className={dark ? 'min-h-screen bg-deep-navy' : 'min-h-screen bg-warm-white'}>
            <PageTracker />
            <ScrollObserver />
            <Navbar careersEnabled={careersEnabled} />
            {children}
            <Footer />
            <WhatsAppButton />
        </div>
    );
}
