import { Link } from '@inertiajs/react';

export default function Footer() {
    return (
        <footer className="bg-deep-navy px-5 py-8 text-pale-sand sm:px-6 sm:py-10 md:px-6 md:pt-20 md:pb-10 lg:px-12">
            <div className="max-w-[1440px] mx-auto">
                <div className="grid grid-cols-2 items-start gap-x-6 gap-y-8 sm:gap-x-10 sm:gap-y-10 md:gap-8 lg:grid-cols-4">
                    <div>
                        <Link className="font-display text-xl leading-tight md:text-2xl text-warm-white hover:text-sand transition-colors" href="/">
                            Kwing Systems
                        </Link>
                        <p className="font-cool text-sm leading-relaxed text-pale-sand mt-2 md:mt-4">One Stop Design &amp; Build Partner</p>
                        <p className="font-cool text-sm leading-relaxed text-pale-sand">Mombasa, Kenya</p>
                        <div className="flex items-center gap-3 mt-4 md:gap-3 md:mt-6">
                            <a href="https://facebook.com/" target="_blank" rel="noopener noreferrer" className="text-pale-sand hover:text-sand transition-colors" aria-label="Facebook">
                                <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" className="h-4 w-4 md:h-5 md:w-5" viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" strokeWidth="0">
                                    <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
                                </svg>
                            </a>
                            <a href="https://twitter.com/" target="_blank" rel="noopener noreferrer" className="text-pale-sand hover:text-sand transition-colors" aria-label="X (Twitter)">
                                <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" className="h-4 w-4 md:h-5 md:w-5" viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" strokeWidth="0">
                                    <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
                                </svg>
                            </a>
                            <a href="https://youtube.com/" target="_blank" rel="noopener noreferrer" className="text-pale-sand hover:text-sand transition-colors" aria-label="YouTube">
                                <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" className="h-4 w-4 md:h-5 md:w-5" viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" strokeWidth="0">
                                    <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z" />
                                </svg>
                            </a>
                            <a href="https://instagram.com/" target="_blank" rel="noopener noreferrer" className="text-pale-sand hover:text-sand transition-colors" aria-label="Instagram">
                                <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" className="h-4 w-4 md:h-5 md:w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                    <rect width="20" height="20" x="2" y="2" rx="5" />
                                    <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
                                    <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
                                </svg>
                            </a>
                            <a href="https://linkedin.com/" target="_blank" rel="noopener noreferrer" className="text-pale-sand hover:text-sand transition-colors" aria-label="LinkedIn">
                                <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" className="h-4 w-4 md:h-5 md:w-5" viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" strokeWidth="0">
                                    <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" />
                                </svg>
                            </a>
                            <a href="https://tiktok.com/" target="_blank" rel="noopener noreferrer" className="text-pale-sand hover:text-sand transition-colors" aria-label="TikTok">
                                <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" className="h-4 w-4 md:h-5 md:w-5" viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" strokeWidth="0">
                                    <path d="M12.525.02c1.31-.02 2.61-.01 3.91-.02.08 1.53.63 3.09 1.75 4.17 1.12 1.11 2.7 1.62 4.24 1.79v4.03c-1.44-.05-2.89-.35-4.2-.97-.57-.26-1.1-.59-1.62-.93-.01 2.92.01 5.84-.02 8.75-.08 1.4-.54 2.79-1.35 3.94-1.31 1.92-3.58 3.17-5.91 3.21-1.43.08-2.86-.31-4.08-1.03-2.02-1.19-3.44-3.37-3.65-5.71-.02-.5-.03-1-.01-1.49.18-1.9 1.12-3.72 2.58-4.96 1.66-1.44 3.98-2.13 6.15-1.72.02 1.48-.04 2.96-.04 4.44-.99-.32-2.15-.23-3.02.37-.63.41-1.11 1.04-1.36 1.75-.21.51-.15 1.07-.14 1.61.24 1.64 1.82 3.02 3.5 2.87 1.12-.01 2.19-.66 2.77-1.61.19-.33.4-.67.41-1.06.1-1.79.06-3.57.07-5.36.01-4.03-.01-8.05.02-12.07z" />
                                </svg>
                            </a>
                        </div>
                    </div>

                    <div>
                        <h4 className="font-cool text-xs md:text-xs uppercase tracking-[0.12em] text-sand mb-2 md:mb-4">Services</h4>
                        <ul className="space-y-1 md:space-y-3 [&_a]:block">
                            <li><Link className="font-cool text-sm leading-relaxed md:text-sm md:leading-normal text-pale-sand hover:text-warm-white transition-colors" href="/services">Architecture</Link></li>
                            <li><Link className="font-cool text-sm leading-relaxed md:text-sm md:leading-normal text-pale-sand hover:text-warm-white transition-colors" href="/services">Design + Build</Link></li>
                            <li><Link className="font-cool text-sm leading-relaxed md:text-sm md:leading-normal text-pale-sand hover:text-warm-white transition-colors" href="/services">Interior Design</Link></li>
                            <li><Link className="font-cool text-sm leading-relaxed md:text-sm md:leading-normal text-pale-sand hover:text-warm-white transition-colors" href="/services">Project Management</Link></li>
                        </ul>
                    </div>

                    <div>
                        <h4 className="font-cool text-xs md:text-xs uppercase tracking-[0.12em] text-sand mb-2 md:mb-4">Company</h4>
                        <ul className="space-y-1 md:space-y-3 [&_a]:block">
                            <li><Link className="font-cool text-sm leading-relaxed md:text-sm md:leading-normal text-pale-sand hover:text-warm-white transition-colors" href="/about">About Us</Link></li>
                            <li><Link className="font-cool text-sm leading-relaxed md:text-sm md:leading-normal text-pale-sand hover:text-warm-white transition-colors" href="/process">Process</Link></li>
                            <li><Link className="font-cool text-sm leading-relaxed md:text-sm md:leading-normal text-pale-sand hover:text-warm-white transition-colors" href="/projects">Projects</Link></li>
                            <li><Link className="font-cool text-sm leading-relaxed md:text-sm md:leading-normal text-pale-sand hover:text-warm-white transition-colors" href="/diaspora">Diaspora</Link></li>
                            <li><Link className="font-cool text-sm leading-relaxed md:text-sm md:leading-normal text-pale-sand hover:text-warm-white transition-colors" href="/insights">Insights</Link></li>
                            <li><Link className="font-cool text-sm leading-relaxed md:text-sm md:leading-normal text-pale-sand hover:text-warm-white transition-colors" href="/contact">Contact</Link></li>
                        </ul>
                    </div>

                    <div>
                        <h4 className="font-cool text-xs md:text-xs uppercase tracking-[0.12em] text-sand mb-2 md:mb-4">Contact</h4>
                        <div className="space-y-1 md:space-y-3">
                            <a href="tel:+254727116659" className="block font-cool text-sm leading-relaxed md:text-sm md:leading-normal text-pale-sand hover:text-warm-white transition-colors">+254 727 116 659</a>
                            <a href="mailto:hello@kwingsystems.com" className="block font-cool text-sm leading-relaxed md:text-sm md:leading-normal text-pale-sand hover:text-warm-white transition-colors break-all">hello@kwingsystems.com</a>
                            <p className="font-cool text-sm leading-relaxed md:text-sm md:leading-normal text-pale-sand">Mombasa, Kenya</p>
                            <a href="https://wa.me/254727116659?text=Hello%20Kwing%20Systems%2C%20I%20would%20like%20to%20enquire%20about%20your%20design%20and%20construction%20services." target="_blank" rel="noopener noreferrer" className="inline-block mt-2 md:mt-4 px-3 py-1.5 md:px-6 md:py-2.5 border border-sand text-sand rounded-full font-cool text-xs md:text-sm md:leading-normal hover:bg-sand hover:text-deep-navy transition-all duration-300">Chat on WhatsApp</a>
                        </div>
                    </div>
                </div>

                <div className="mt-8 md:mt-16 pt-5 md:pt-8 border-t border-charcoal">
                    <div className="flex flex-col items-start gap-3 sm:flex-row sm:justify-between sm:items-center sm:gap-2">
                        <p className="font-cool text-xs md:text-xs text-pale-sand">© {new Date().getFullYear()} Kwing Systems. All rights reserved.</p>
                        <div className="flex items-center gap-5 md:gap-6">
                            <Link className="font-cool text-xs md:text-xs text-pale-sand hover:text-warm-white transition-colors" href="/privacy"><span className="md:hidden">Privacy</span><span className="hidden md:inline">Privacy Policy</span></Link>
                            <Link className="font-cool text-xs md:text-xs text-pale-sand hover:text-warm-white transition-colors" href="/terms"><span className="md:hidden">Terms</span><span className="hidden md:inline">Terms of Service</span></Link>
                        </div>
                    </div>
                </div>
            </div>
        </footer>
    );
}
