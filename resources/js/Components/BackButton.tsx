import { Link } from '@inertiajs/react';

interface BackButtonProps {
    href: string;
    label?: string;
    variant?: 'main' | 'admin' | 'white';
    className?: string;
}

export default function BackButton({ href, label = 'Back', variant = 'main', className = '' }: BackButtonProps) {
    const variantClasses = variant === 'admin'
        ? 'text-gray-600 hover:text-gray-900'
        : variant === 'white'
            ? 'text-white/70 hover:text-white'
            : 'text-charcoal hover:text-deep-navy';

    return (
        <Link href={href} className={'inline-flex items-center gap-2 font-body text-sm transition-colors ' + variantClasses + ' ' + className}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="m15 18-6-6 6-6" />
            </svg>
            {label}
        </Link>
    );
}

