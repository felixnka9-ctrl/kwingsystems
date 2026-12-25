import { Link, usePage } from '@inertiajs/react';
import { useEffect, useRef, useState } from 'react';

const navLinks = [
    { href: '/', label: 'Home' },
    { href: '/about', label: 'About' },
    { href: '/projects', label: 'Projects' },
    { href: '/services', label: 'Services' },
    { href: '/design-build', label: 'Design & Build' },
    { href: '/process', label: 'Process' },
    { href: '/diaspora', label: 'Build from Diaspora' },
    { href: '/insights', label: 'Insights' },
    { href: '/contact', label: 'Contact' },
];

export default function Navbar({ careersEnabled = false }: { careersEnabled?: boolean }) {
    const { url } = usePage();
    const pathname = url.split('?')[0];
    const [isOpen, setIsOpen] = useState(false);
    const previousPathname = useRef(pathname);

    useEffect(() => {
        document.body.style.overflow = isOpen ? 'hidden' : '';

        return () => {
            document.body.style.overflow = '';
        };
    }, [isOpen]);

    useEffect(() => {
        if (previousPathname.current !== pathname) {
            setIsOpen(false);
            previousPathname.current = pathname;
        }
    }, [pathname]);

    const toggleMenu = () => {
        setIsOpen((prev) => !prev);
    };

    const closeMenu = () => {
        setIsOpen(false);
    };

    const links = [
        ...navLinks.slice(0, -1),
        ...(careersEnabled ? [{ href: '/career', label: 'Careers' }] : []),
        navLinks[navLinks.length - 1],
    ];

    return (
        <>
            <nav
                id="nav"
                className="sticky top-0 left-0 right-0 z-50 bg-deep-navy/95 shadow-lg backdrop-blur-md"
            >
                <div className="flex items-center justify-between px-6 lg:px-12 h-14 lg:h-16 max-w-[1440px] mx-auto">
                    <Link
                        href="/"
                        className="font-display text-xl lg:text-2xl text-warm-white tracking-tight hover:text-sand transition-colors flex-shrink-0"
                    >
                        Kwing Systems
                    </Link>

                    <div className="hidden lg:flex items-center gap-6 xl:gap-8">
                        {links.map((link) => {
                            const isActive = pathname === link.href;

                            return (
                                <Link
                                    key={link.href}
                                    href={link.href}
                                    className={`font-body text-sm font-medium tracking-wide transition-colors duration-200 hover:text-sand relative group ${
                                        isActive ? 'text-sand' : 'text-warm-white/90'
                                    }`}
                                >
                                    {link.label}
                                    <span
                                        className={`absolute -bottom-1 left-0 h-px bg-sand transition-all duration-300 ${
                                            isActive ? 'w-full' : 'w-0 group-hover:w-full'
                                        }`}
                                    />
                                </Link>
                            );
                        })}
                    </div>

                    <button
                        id="nav-toggle"
                        onClick={toggleMenu}
                        className="lg:hidden relative z-50 w-9 h-9 flex flex-col justify-center items-center gap-1.5 cursor-pointer focus:outline-none"
                        aria-label="Toggle menu"
                        aria-expanded={isOpen}
                    >
                        <span
                            className={`block w-6 h-[2px] bg-warm-white transition-all duration-300 transform origin-center ${
                                isOpen ? 'rotate-45 translate-y-[8px]' : ''
                            }`}
                        />
                        <span
                            className={`block w-6 h-[2px] bg-warm-white transition-all duration-300 ${
                                isOpen ? 'opacity-0 scale-x-0' : 'opacity-100'
                            }`}
                        />
                        <span
                            className={`block w-6 h-[2px] bg-warm-white transition-all duration-300 transform origin-center ${
                                isOpen ? '-rotate-45 -translate-y-[8px]' : ''
                            }`}
                        />
                    </button>
                </div>
            </nav>

            <div
                id="nav-panel"
                className={`lg:hidden fixed inset-0 z-40 bg-deep-navy transition-opacity duration-400 ${
                    isOpen ? 'opacity-100 pointer-events-auto nav-panel-open' : 'opacity-0 pointer-events-none'
                }`}
            >
                <div className="flex flex-col items-start justify-center h-full px-8 pt-20 max-w-[1440px] mx-auto overflow-y-auto">
                    {links.map((link) => {
                        const isActive = pathname === link.href;

                        return (
                            <Link
                                key={link.href}
                                href={link.href}
                                onClick={closeMenu}
                                className={`nav-link-anim font-cool text-xl md:text-3xl font-medium py-2.5 transition-all duration-300 hover:text-sand hover:translate-x-2 ${
                                    isActive ? 'text-sand font-semibold' : 'text-warm-white'
                                }`}
                            >
                                {link.label}
                            </Link>
                        );
                    })}

                    <div className="nav-link-anim mt-8 flex flex-col gap-2">
                        <span className="font-cool text-xs uppercase tracking-[0.12em] text-sand">Get in Touch</span>
                        <a
                            href="tel:+254727116659"
                            className="font-cool text-base text-pale-sand hover:text-sand transition-colors"
                        >
                            +254 727 116 659
                        </a>
                        <a
                            href="mailto:hello@kwingsystems.com"
                            className="font-cool text-lg text-pale-sand hover:text-sand transition-colors"
                        >
                            hello@kwingsystems.com
                        </a>
                    </div>
                </div>
            </div>
        </>
    );
}
