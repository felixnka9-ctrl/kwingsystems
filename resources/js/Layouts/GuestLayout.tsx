import { PropsWithChildren } from 'react';
import { Link } from '@inertiajs/react';
import { ArrowUpRight, Building2, ShieldCheck } from 'lucide-react';

export default function Guest({ children }: PropsWithChildren) {
    return <div className="auth-shell min-h-screen bg-[#F4F6FA] text-slate-800">
        <div className="grid min-h-screen lg:grid-cols-[minmax(340px,.9fr)_1.1fr]">
            <aside className="relative hidden overflow-hidden bg-[#111827] px-10 py-12 text-white lg:flex lg:flex-col lg:justify-between xl:px-16">
                <div className="absolute -right-40 -top-36 h-[520px] w-[520px] rounded-full border border-white/[.06]" />
                <div className="absolute -right-16 -top-12 h-[360px] w-[360px] rounded-full border border-white/[.08]" />
                <div className="absolute -bottom-44 -left-36 h-[500px] w-[500px] rounded-full bg-[#D2B896]/[.07] blur-3xl" />
                <Link href="/" className="relative z-10 inline-flex w-fit items-center gap-3">
                    <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#D2B896] font-display text-xl font-bold text-[#111827]">K</span>
                    <span><span className="block font-display text-lg leading-tight">Kwing Systems</span><span className="mt-1 block text-[10px] font-semibold uppercase tracking-[.18em] text-slate-400">Admin portal</span></span>
                </Link>
                <div className="relative z-10 max-w-lg py-12">
                    <span className="mb-6 inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[.04] px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[.16em] text-[#E8D4B5]"><Building2 className="h-3.5 w-3.5" />Design • Build • Deliver</span>
                    <h1 className="font-display text-5xl font-medium leading-[1.08] tracking-tight xl:text-6xl">Good work starts with a clear view.</h1>
                    <p className="mt-6 max-w-md text-sm leading-7 text-slate-300">Sign in to manage projects, enquiries, client updates, and the people behind every build.</p>
                </div>
                <div className="relative z-10 flex items-center gap-2 border-t border-white/10 pt-5 text-xs text-slate-400"><ShieldCheck className="h-4 w-4 text-[#D2B896]" />Secure access for your team</div>
            </aside>

            <main className="flex min-h-screen flex-col items-center justify-center px-4 py-8 sm:px-8 lg:px-12">
                <div className="w-full max-w-[460px]">
                    <Link href="/" className="mb-7 flex w-fit items-center gap-2 text-sm font-semibold text-slate-800 lg:hidden"><span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#D2B896] font-display font-bold text-[#111827]">K</span>Kwing Systems</Link>
                    <div className="auth-card rounded-3xl border border-slate-200/80 bg-white p-6 shadow-[0_24px_70px_rgba(15,23,42,.08)] sm:p-9">
                        {children}
                    </div>
                    <div className="mt-5 flex items-center justify-between px-1 text-[11px] text-slate-400"><span>© {new Date().getFullYear()} Kwing Systems</span><Link href="/" className="inline-flex items-center gap-1 transition hover:text-slate-700">Back to website <ArrowUpRight className="h-3 w-3" /></Link></div>
                </div>
            </main>
        </div>
    </div>;
}
