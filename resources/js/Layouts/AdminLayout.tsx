import { PropsWithChildren, useState } from 'react';
import { Link, usePage } from '@inertiajs/react';
import {
  BriefcaseBusiness,
  FileText,
  FolderKanban,
  Handshake,
  LayoutDashboard,
  LogOut,
  Mail,
  Menu,
  MessageSquareQuote,
  PanelsTopLeft,
  Settings,
  UserRound,
  Users,
  X,
  ExternalLink,
  type LucideIcon,
} from 'lucide-react';

type AdminLink = {
  href: string;
  label: string;
  icon: LucideIcon;
};

export default function AdminLayout({ children }: PropsWithChildren) {
  const { url, props } = usePage<any>();
  const [open, setOpen] = useState(false);
  const user = props.auth?.user;
  const careersEnabled = Boolean(props.careersEnabled);
  const diasporaEnabled = Boolean(props.diasporaEnabled);
  const userRole = (typeof user?.role === 'string' ? user.role : user?.role?.value) || '';
  const pathname = url.split('?')[0].split('#')[0];

  const siteContentTabs: AdminLink[] = [
    { href: '/admin/projects', label: 'Projects', icon: FolderKanban },
    { href: '/admin/services', label: 'Services', icon: Settings },
    { href: '/admin/team', label: 'Team', icon: Users },
    { href: '/admin/partners', label: 'Partners', icon: Handshake },
    { href: '/admin/testimonials', label: 'Testimonials', icon: MessageSquareQuote },
    { href: '/admin/posts', label: 'Insights', icon: FileText },
    ...(careersEnabled ? [{ href: '/admin/careers', label: 'Careers', icon: BriefcaseBusiness }] : []),
  ];
  const workspaceLinks: AdminLink[] = [
    { href: '/admin/dashboard', label: 'Overview', icon: LayoutDashboard },
    { href: '/admin/leads', label: 'Leads', icon: UserRound },
    { href: '/admin/messages', label: 'Inquiries', icon: Mail },
    ...(careersEnabled ? [{ href: '/admin/careers-applications', label: 'Applications', icon: BriefcaseBusiness }] : []),
    ...(diasporaEnabled ? [{ href: '/admin/diaspora-projects', label: 'Client projects', icon: FolderKanban }] : []),
  ];
  const managementLinks: AdminLink[] = [
    { href: siteContentTabs[0].href, label: 'Site content', icon: PanelsTopLeft },
    { href: '/admin/settings', label: 'Settings', icon: Settings },
    { href: '/admin/users', label: 'Users', icon: Users },
  ];

  if (!['SUPERADMIN', 'ADMIN'].includes(userRole)) {
    const usersLinkIndex = managementLinks.findIndex(({ href }) => href === '/admin/users');
    if (usersLinkIndex >= 0) {
      managementLinks.splice(usersLinkIndex, 1);
    }
  }

  const matchesPath = (href: string) => pathname === href || pathname.startsWith(`${href}/`);
  const isSiteContentPage = siteContentTabs.some(({ href }) => matchesPath(href));
  const initials = (user?.name || 'Admin').split(' ').map((part: string) => part[0]).join('').slice(0, 2).toUpperCase();
  const pageTitle = siteContentTabs.find(({ href }) => matchesPath(href))?.label
    || [...workspaceLinks, ...managementLinks].find(({ href }) => matchesPath(href))?.label
    || 'Admin workspace';

  const renderLink = (link: AdminLink, isContentShortcut = false) => {
    const { href, label, icon: Icon } = link;
    const selected = isContentShortcut ? isSiteContentPage : matchesPath(href);

    return (
      <Link
        key={label}
        href={href}
        onClick={() => setOpen(false)}
        aria-current={selected ? 'page' : undefined}
        className={`group flex items-center gap-3 rounded-xl px-3 py-2.5 text-[13px] font-medium transition-colors ${selected ? 'bg-[#D2B896] text-[#111827] shadow-sm' : 'text-slate-300 hover:bg-white/[.07] hover:text-white'}`}
      >
        <Icon className={`h-[18px] w-[18px] ${selected ? 'text-[#111827]' : 'text-slate-400 group-hover:text-[#D2B896]'}`} strokeWidth={1.8} />
        <span className="flex-1">{label}</span>
        {selected && <span className="h-1.5 w-1.5 rounded-full bg-[#111827]" />}
      </Link>
    );
  };

  return (
    <div className="admin-shell min-h-screen bg-[#F4F6FA] font-body text-slate-800">
      {open && <button aria-label="Close navigation" onClick={() => setOpen(false)} className="fixed inset-0 z-40 bg-slate-950/45 backdrop-blur-sm lg:hidden" />}
      <aside className={`admin-sidebar fixed inset-y-0 left-0 z-50 flex w-[272px] flex-col border-r border-white/10 bg-[#111827] px-4 py-5 text-white shadow-2xl transition-transform duration-300 lg:translate-x-0 ${open ? 'translate-x-0' : '-translate-x-full'}`}>
        <div className="flex items-center justify-between px-2 pb-6">
          <Link href="/admin/dashboard" className="flex items-center gap-3" onClick={() => setOpen(false)}>
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#D2B896] font-display text-lg font-bold text-[#111827]">K</span>
            <span><span className="block font-display text-lg leading-tight text-white">Kwing Systems</span><span className="mt-1 block text-[10px] font-semibold uppercase tracking-[.18em] text-slate-400">Admin workspace</span></span>
          </Link>
          <button onClick={() => setOpen(false)} className="rounded-lg p-2 text-slate-400 hover:bg-white/10 lg:hidden" aria-label="Close menu"><X className="h-5 w-5" /></button>
        </div>

        <div className="min-h-0 flex-1 space-y-6 overflow-y-auto px-1">
          <section>
            <h2 className="px-3 pb-2 pt-2 text-[10px] font-bold uppercase tracking-[.18em] text-slate-500">Business</h2>
            <nav aria-label="Business navigation" className="space-y-1">
              {workspaceLinks.map((link) => renderLink(link))}
            </nav>
          </section>
          <section>
            <h2 className="px-3 pb-2 text-[10px] font-bold uppercase tracking-[.18em] text-slate-500">Manage</h2>
            <nav aria-label="Management navigation" className="space-y-1">
              {managementLinks.map((link) => renderLink(link, link.label === 'Site content'))}
            </nav>
          </section>
        </div>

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
            <div className="min-w-0"><p className="truncate text-[10px] font-semibold uppercase tracking-[.16em] text-slate-400">Kwing Systems <span className="mx-1 text-slate-300">/</span> Admin</p><p className="mt-0.5 truncate text-sm font-semibold text-slate-800">{pageTitle}</p></div>
          </div>
          <div className="flex items-center gap-3"><span className="hidden rounded-full border border-slate-200 bg-slate-50 px-3 py-1.5 text-[10px] font-semibold text-slate-600 sm:inline-flex">Admin portal</span><span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#F2E8D8] text-xs font-bold text-[#755B3B]">{initials}</span></div>
        </header>
        <div className="admin-content mx-auto w-full max-w-[1600px] px-4 py-6 sm:px-7 sm:py-8 lg:px-10 lg:py-9">
          {isSiteContentPage && (
            <nav aria-label="Website content sections" className="mb-7 overflow-x-auto rounded-2xl border border-slate-200/80 bg-white p-2 shadow-sm">
              <div className="flex min-w-max gap-1">
                {siteContentTabs.map(({ href, label, icon: Icon }) => {
                  const selected = matchesPath(href);

                  return (
                    <Link key={href} href={href} aria-current={selected ? 'page' : undefined} className={`inline-flex items-center gap-2 rounded-xl px-3 py-2.5 text-xs font-semibold transition sm:px-4 ${selected ? 'bg-[#121A2D] text-white shadow-sm' : 'text-slate-500 hover:bg-[#F7F3ED] hover:text-[#121A2D]'}`}>
                      <Icon className={`h-4 w-4 ${selected ? 'text-[#D2B896]' : 'text-slate-400'}`} strokeWidth={1.8} />{label}
                    </Link>
                  );
                })}
              </div>
            </nav>
          )}
          {children}
        </div>
      </main>
    </div>
  );
}
