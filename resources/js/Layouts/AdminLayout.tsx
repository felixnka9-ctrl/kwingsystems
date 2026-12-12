import { PropsWithChildren, useState } from 'react';
import { Link, usePage } from '@inertiajs/react';
import {
  LayoutDashboard, FolderKanban, FileText, BriefcaseBusiness, Mail, Users,
  Settings, LogOut, Menu, X, Handshake, MessageSquareQuote, UserRound,
  ExternalLink, type LucideIcon,
} from 'lucide-react';

type AdminLink = [string, string, LucideIcon];

export default function AdminLayout({ children }: PropsWithChildren) {
  const { url, props } = usePage<any>();
  const [open, setOpen] = useState(false);
  const user = props.auth?.user;
  const careersEnabled = Boolean(props.careersEnabled);
  const userRole = (typeof user?.role === 'string' ? user.role : user?.role?.value) || '';
  const links: AdminLink[] = [
    ['/admin/dashboard', 'Overview', LayoutDashboard],
    ['/admin/projects', 'Projects', FolderKanban],
    ['/admin/services', 'Services', Settings],
    ['/admin/team', 'Team', Users],
    ['/admin/posts', 'Insights', FileText],
    ['/admin/leads', 'Leads', UserRound],
    ['/admin/messages', 'Messages', Mail],
    ['/admin/diaspora-projects', 'Diaspora projects', FolderKanban],
    ['/admin/partners', 'Partners', Handshake],
    ['/admin/testimonials', 'Testimonials', MessageSquareQuote],
    ['/admin/users', 'Users', Users],
    ['/admin/settings', 'Settings', Settings],
  ];
  if (careersEnabled) links.splice(7, 0, ['/admin/careers', 'Careers', BriefcaseBusiness], ['/admin/careers-applications', 'Applications', BriefcaseBusiness]);
  if (!['SUPERADMIN', 'ADMIN'].includes(userRole)) {
    const usersLinkIndex = links.findIndex(([href]) => href === '/admin/users');
    if (usersLinkIndex >= 0) links.splice(usersLinkIndex, 1);
  }

  const activeLink = links.find(([href]) => url.startsWith(href));
  const initials = (user?.name || 'Admin').split(' ').map((part: string) => part[0]).join('').slice(0, 2).toUpperCase();

  return <div className="admin-shell min-h-screen bg-[#F4F6FA] font-body text-slate-800">
    {open && <button aria-label="Close navigation" onClick={() => setOpen(false)} className="fixed inset-0 z-40 bg-slate-950/45 backdrop-blur-sm lg:hidden" />}
    <aside className={`admin-sidebar fixed inset-y-0 left-0 z-50 flex w-[272px] flex-col border-r border-white/10 bg-[#111827] px-4 py-5 text-white shadow-2xl transition-transform duration-300 lg:translate-x-0 ${open ? 'translate-x-0' : '-translate-x-full'}`}>
      <div className="flex items-center justify-between px-2 pb-6">
        <Link href="/admin/dashboard" className="flex items-center gap-3" onClick={() => setOpen(false)}>
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#D2B896] font-display text-lg font-bold text-[#111827]">K</span>
          <span><span className="block font-display text-lg leading-tight text-white">Kwing Systems</span><span className="mt-1 block text-[10px] font-semibold uppercase tracking-[.18em] text-slate-400">Admin workspace</span></span>
        </Link>
        <button onClick={() => setOpen(false)} className="rounded-lg p-2 text-slate-400 hover:bg-white/10 lg:hidden" aria-label="Close menu"><X className="h-5 w-5" /></button>
      </div>

      <div className="px-3 pb-2 pt-3 text-[10px] font-bold uppercase tracking-[.18em] text-slate-500">Workspace</div>
      <nav aria-label="Admin navigation" className="min-h-0 flex-1 space-y-1 overflow-y-auto px-1">
        {links.map(([href, label, Icon]) => {
          const selected = activeLink?.[0] === href;
          return <Link key={href} href={href} onClick={() => setOpen(false)} aria-current={selected ? 'page' : undefined}
            className={`group flex items-center gap-3 rounded-xl px-3 py-2.5 text-[13px] font-medium transition-colors ${selected ? 'bg-[#D2B896] text-[#111827] shadow-sm' : 'text-slate-300 hover:bg-white/[.07] hover:text-white'}`}>
            <Icon className={`h-[18px] w-[18px] ${selected ? 'text-[#111827]' : 'text-slate-400 group-hover:text-[#D2B896]'}`} strokeWidth={1.8} />
            <span className="flex-1">{label}</span>
            {selected && <span className="h-1.5 w-1.5 rounded-full bg-[#111827]" />}
          </Link>;
        })}
      </nav>

      <div className="mt-4 border-t border-white/10 pt-4">
        <a href="/" target="_blank" rel="noreferrer" className="mb-3 flex items-center gap-3 rounded-xl px-3 py-2.5 text-xs font-medium text-slate-300 transition hover:bg-white/[.07] hover:text-white"><ExternalLink className="h-4 w-4 text-slate-400" />View public website</a>
        <div className="flex items-center gap-3 rounded-xl bg-white/[.06] p-3">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-slate-700 text-xs font-bold text-[#E8D4B5]">{initials}</span>
          <span className="min-w-0 flex-1"><span className="block truncate text-xs font-semibold text-white">{user?.name || 'Administrator'}</span><span className="mt-0.5 block truncate text-[10px] text-slate-400">{user?.email || 'Admin account'}</span></span>
          <Link method="post" as="button" href="/logout" aria-label="Sign out" className="rounded-lg p-2 text-slate-400 transition hover:bg-rose-500/10 hover:text-rose-300"><LogOut className="h-4 w-4" /></Link>
        </div>
      </div>
    </aside>

    <main className="min-h-screen lg:pl-[272px]">
      <header className="admin-topbar sticky top-0 z-30 flex h-[68px] items-center justify-between border-b border-slate-200/80 bg-white/90 px-4 backdrop-blur-xl sm:px-7 lg:px-10">
        <div className="flex min-w-0 items-center gap-3">
          <button onClick={() => setOpen(true)} aria-label="Open navigation" className="rounded-xl border border-slate-200 p-2 text-slate-600 transition hover:bg-slate-50 lg:hidden"><Menu className="h-5 w-5" /></button>
          <div className="min-w-0"><p className="truncate text-[10px] font-semibold uppercase tracking-[.16em] text-slate-400">Kwing Systems <span className="mx-1 text-slate-300">/</span> Admin</p><p className="mt-0.5 truncate text-sm font-semibold text-slate-800">{activeLink?.[1] || 'Workspace'}</p></div>
        </div>
        <div className="flex items-center gap-3"><span className="hidden rounded-full border border-slate-200 bg-slate-50 px-3 py-1.5 text-[10px] font-semibold text-slate-600 sm:inline-flex">Admin portal</span><span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#F2E8D8] text-xs font-bold text-[#755B3B]">{initials}</span></div>
      </header>
      <div className="admin-content mx-auto w-full max-w-[1600px] px-4 py-6 sm:px-7 sm:py-8 lg:px-10 lg:py-9">{children}</div>
    </main>
  </div>;
}
