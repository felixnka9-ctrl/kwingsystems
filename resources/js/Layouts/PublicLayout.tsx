import { PropsWithChildren } from 'react';
import Navbar from '../Components/Navbar';
import Footer from '../Components/Footer';
import WhatsAppButton from '../Components/WhatsAppButton';
export default function PublicLayout({ children, dark = false }: PropsWithChildren<{ dark?: boolean }>) { return <div className={dark ? 'min-h-screen bg-deep-navy' : 'min-h-screen bg-warm-white'}><Navbar />{children}<WhatsAppButton /><Footer /></div>; }
