import { Head, Link } from '@inertiajs/react';
import { ArrowLeft, ArrowRight, House, Mail } from 'lucide-react';

type ErrorPageProps = { status: number };

const copy: Record<number, { eyebrow: string; title: string; description: string }> = {
  403: { eyebrow: 'Access restricted', title: 'This page is private.', description: 'You don’t have permission to view this page. Return home or browse the public site.' },
  404: { eyebrow: 'Page not found', title: 'We can’t find that page.', description: 'The link may be outdated, or the address may have been entered incorrectly.' },
  419: { eyebrow: 'Session expired', title: 'Please try that again.', description: 'Your session expired while you were away. Return to the site and continue from there.' },
  429: { eyebrow: 'A short pause', title: 'Too many requests.', description: 'Please wait a moment, then try again.' },
  500: { eyebrow: 'Unexpected error', title: 'We hit a temporary problem.', description: 'The page couldn’t be loaded right now. Please try again or return to the home page.' },
  503: { eyebrow: 'Temporarily unavailable', title: 'We’ll be back shortly.', description: 'The site is temporarily unavailable. Please try again in a little while.' },
};

export default function ErrorPage({ status }: ErrorPageProps) {
  const page = copy[status] || copy[500];

  function goBack() {
    const sameSiteReferrer = document.referrer.startsWith(window.location.origin);

    if (window.history.length > 1 && sameSiteReferrer) {
      window.history.back();
      return;
    }

    window.location.assign('/');
  }

  return (
    <>
      <Head title={`${status} · ${page.eyebrow}`} />
      <main className="relative flex min-h-screen flex-col overflow-hidden bg-[#F7F5EF] px-6 py-6 text-[#121A2D] sm:px-10 sm:py-8">
        <div className="pointer-events-none absolute -right-28 -top-32 h-96 w-96 rounded-full border border-[#D2B896]/30" />
        <div className="pointer-events-none absolute -right-16 -top-20 h-72 w-72 rounded-full border border-[#D2B896]/20" />

        <header className="relative mx-auto flex w-full max-w-7xl items-center justify-between">
          <Link href="/" className="font-display text-xl font-semibold tracking-tight text-[#121A2D] sm:text-2xl">Kwing Systems</Link>
          <a href="/contact" className="hidden items-center gap-2 rounded-full border border-[#DED7CC] px-4 py-2 text-sm text-[#536071] transition hover:border-[#B7976C] hover:text-[#121A2D] sm:inline-flex"><Mail className="h-4 w-4" /> Contact us</a>
        </header>

        <section className="relative mx-auto flex w-full max-w-7xl flex-1 items-center py-16">
          <div className="grid w-full items-center gap-12 lg:grid-cols-[1fr_0.8fr] lg:gap-20">
            <div className="max-w-2xl">
              <p className="font-mono text-xs uppercase tracking-[0.24em] text-[#9A7950]">{page.eyebrow}</p>
              <h1 className="mt-5 font-display text-5xl leading-[1.02] text-[#121A2D] sm:text-7xl">{page.title}</h1>
              <p className="mt-6 max-w-xl font-body text-base leading-relaxed text-[#687282] sm:text-lg">{page.description}</p>

              <div className="mt-9 flex flex-wrap gap-3">
                <Link href="/" className="inline-flex items-center gap-2 rounded-full bg-[#121A2D] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#26354C]"><House className="h-4 w-4" /> Back to home</Link>
                <button type="button" onClick={goBack} className="inline-flex items-center gap-2 rounded-full border border-[#D8D1C7] bg-white/70 px-6 py-3 text-sm font-semibold text-[#354154] transition hover:border-[#B7976C]"><ArrowLeft className="h-4 w-4" /> Go back</button>
              </div>

              <nav aria-label="Helpful links" className="mt-10 flex flex-wrap gap-x-6 gap-y-3 text-sm text-[#687282]">
                <Link href="/projects" className="inline-flex items-center gap-1 transition hover:text-[#8A6C45]">Explore projects <ArrowRight className="h-3.5 w-3.5" /></Link>
                <Link href="/services" className="inline-flex items-center gap-1 transition hover:text-[#8A6C45]">Our services <ArrowRight className="h-3.5 w-3.5" /></Link>
                <Link href="/contact" className="inline-flex items-center gap-1 transition hover:text-[#8A6C45]">Start a conversation <ArrowRight className="h-3.5 w-3.5" /></Link>
              </nav>
            </div>

            <div className="relative mx-auto flex aspect-square w-full max-w-[420px] items-center justify-center" aria-hidden="true">
              <div className="absolute inset-5 rounded-full border border-[#D2B896]/40" />
              <div className="absolute inset-14 rounded-full border border-[#D2B896]/30" />
              <div className="absolute inset-24 rounded-full bg-[#E9E2D7]" />
              <span className="relative font-display text-[clamp(7rem,22vw,13rem)] leading-none tracking-[-0.08em] text-[#121A2D]">{status}</span>
              <span className="absolute bottom-10 right-5 rounded-full border border-[#D8D1C7] bg-[#F7F5EF] px-4 py-2 font-mono text-[10px] uppercase tracking-[0.2em] text-[#8A6C45]">Kwing Systems</span>
            </div>
          </div>
        </section>

        <footer className="relative mx-auto flex w-full max-w-7xl items-center justify-between border-t border-[#DED7CC] pt-5 text-xs text-[#87909C]">
          <span>Design &amp; build with care.</span>
          <span>© {new Date().getFullYear()} Kwing Systems</span>
        </footer>
      </main>
    </>
  );
}
