import { Link } from '@inertiajs/react';

const links = [
    { href: '/', label: 'Home' },
    { href: '/about', label: 'About' },
    { href: '/services', label: 'Services' },
    { href: '/projects', label: 'Projects' },
    { href: '/contact', label: 'Contact' },
];

export default function Footer() {
    return (
        <footer className="border-t border-white/10 bg-[#0c0e13] px-[4%] py-8 text-warm-white">
            <div className="mx-auto grid max-w-[1440px] gap-6 md:grid-cols-[auto_1fr_auto] md:items-center">
                <Link href="/" className="flex items-start gap-3 justify-self-start">
                    <img src="/assets/images/kwing-mark.webp" width="44" height="44" alt="" />
                    <span className="flex flex-col">
                        <span className="text-xl font-semibold leading-tight">Kwing Systems</span>
                        <span className="mt-1 text-xs">One Stop Design &amp; Build Partner</span>
                        <span className="mt-1 text-xs text-pale-sand">Mombasa, Kenya</span>
                    </span>
                </Link>
                <nav aria-label="Footer" className="flex flex-wrap items-center gap-y-3 border-y border-white/10 py-4 md:justify-center md:border-x md:border-y-0 md:px-3">
                    {links.map(({ href, label }) => (
                        <Link key={href} href={href} className="px-3 text-sm leading-none hover:text-sand sm:border-l sm:border-white/20 sm:first:border-0">
                            {label}
                        </Link>
                    ))}
                </nav>
                <div className="text-xs text-pale-sand md:text-right">
                    <div className="mb-3 flex items-center gap-4 md:justify-end">
                        <a href="https://facebook.com/" target="_blank" rel="noopener noreferrer" className="text-pale-sand hover:text-sand transition-colors" aria-label="Facebook">
                            <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" className="h-4 w-4 md:h-5 md:w-5" viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" strokeWidth="0">
                                <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
                            </svg>
                        </a>
                        <a href="https://instagram.com/" target="_blank" rel="noopener noreferrer" className="text-pale-sand hover:text-sand transition-colors" aria-label="Instagram">
                            <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" className="h-4 w-4 md:h-5 md:w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                <rect width="20" height="20" x="2" y="2" rx="5" />
                                <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
                                <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
                            </svg>
                        </a>
                        <a href="https://youtube.com/" target="_blank" rel="noopener noreferrer" className="text-pale-sand hover:text-sand transition-colors" aria-label="YouTube">
                            <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" className="h-4 w-4 md:h-5 md:w-5" viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" strokeWidth="0">
                                <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z" />
                            </svg>
                        </a>
                        <a href="https://linkedin.com/" target="_blank" rel="noopener noreferrer" className="text-pale-sand hover:text-sand transition-colors" aria-label="LinkedIn">
                            <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" className="h-4 w-4 md:h-5 md:w-5" viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" strokeWidth="0">
                                <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" />
                            </svg>
                        </a>
                    </div>
                    <p>© 2027 Kwing Systems. All rights reserved.</p>
                    <div className="mt-2 flex flex-wrap gap-x-3 gap-y-2 md:justify-end">
                        <a href="https://www.kwingsystems.com" className="hover:text-sand">www.kwingsystems.com</a>
                        <Link href="/privacy" className="hover:text-sand">Privacy</Link>
                        <Link href="/terms" className="hover:text-sand">Terms</Link>
                    </div>
                </div>
            </div>
        </footer>
    );
}
