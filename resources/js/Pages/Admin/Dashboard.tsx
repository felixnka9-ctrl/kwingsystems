import { Link } from '@inertiajs/react';
import { ArrowRight, ArrowUpRight, Clock3, Mail, MessageCircle, UserRound, Users } from 'lucide-react';
import AdminLayout from '../../Layouts/AdminLayout';

type DashboardStats = {
  unread_inquiries: number;
  unreplied_inquiries: number;
  new_leads: number;
  open_leads: number;
};

type Inquiry = {
  id: number;
  name: string | null;
  email: string | null;
  project_type: string | null;
  brief: string | null;
  read: boolean;
  replied: boolean;
  created_at: string;
};

type Lead = {
  id: number;
  name: string | null;
  email: string | null;
  phone: string | null;
  status: string;
  updated_at: string;
};

type DashboardProps = {
  stats: DashboardStats;
  recentInquiries: Inquiry[];
  recentLeads: Lead[];
};

const formatDate = (value: string) => new Intl.DateTimeFormat('en', { month: 'short', day: 'numeric' }).format(new Date(value));

function LeadStatus({ status }: { status: string }) {
  const styles: Record<string, string> = {
    NEW: 'bg-sky-50 text-sky-700 ring-sky-200',
    CONTACTED: 'bg-indigo-50 text-indigo-700 ring-indigo-200',
    QUALIFIED: 'bg-amber-50 text-amber-700 ring-amber-200',
    WON: 'bg-emerald-50 text-emerald-700 ring-emerald-200',
    LOST: 'bg-slate-100 text-slate-600 ring-slate-200',
  };

  return <span className={`rounded-full px-2.5 py-1 font-mono text-[10px] font-semibold uppercase tracking-wide ring-1 ring-inset ${styles[status] || styles.NEW}`}>{status}</span>;
}

export default function Dashboard({ stats, recentInquiries, recentLeads }: DashboardProps) {
  const statCards = [
    { label: 'Unread inquiries', value: stats.unread_inquiries, note: 'New messages to review', href: '/admin/messages?filter=unread', icon: Mail, accent: 'bg-rose-50 text-rose-700 ring-rose-100' },
    { label: 'Awaiting a reply', value: stats.unreplied_inquiries, note: 'Conversations to follow up', href: '/admin/messages?filter=unreplied', icon: MessageCircle, accent: 'bg-amber-50 text-amber-700 ring-amber-100' },
    { label: 'New leads', value: stats.new_leads, note: 'Ready for first contact', href: '/admin/leads?status=NEW', icon: UserRound, accent: 'bg-sky-50 text-sky-700 ring-sky-100' },
    { label: 'Open pipeline', value: stats.open_leads, note: 'Leads still in progress', href: '/admin/leads', icon: Users, accent: 'bg-emerald-50 text-emerald-700 ring-emerald-100' },
  ];

  return (
    <AdminLayout>
      <div className="relative isolate overflow-hidden rounded-[28px] bg-[#121A2D] px-6 py-7 text-white shadow-xl shadow-slate-900/10 sm:px-9 sm:py-9">
        <div className="absolute -right-16 -top-24 -z-10 h-72 w-72 rounded-full bg-[#D2B896]/15 blur-3xl" />
        <div className="absolute -bottom-28 right-1/4 -z-10 h-56 w-56 rounded-full bg-sky-400/10 blur-3xl" />
        <div className="flex flex-col justify-between gap-7 lg:flex-row lg:items-end">
          <div className="max-w-2xl">
            <p className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[.06] px-3 py-1.5 font-mono text-[10px] font-semibold uppercase tracking-[.16em] text-[#E6D4B9]">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />Business dashboard
            </p>
            <h1 className="mt-5 font-display text-3xl font-semibold tracking-tight sm:text-4xl">Your pipeline, in focus.</h1>
            <p className="mt-3 max-w-xl text-sm leading-relaxed text-slate-300">Stay close to new inquiries, move promising leads forward, and keep every conversation from getting missed.</p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link href="/admin/messages" className="inline-flex items-center gap-2 rounded-xl bg-[#D2B896] px-4 py-3 text-sm font-semibold text-[#121A2D] transition hover:bg-[#E1CDAE]">
              Open inquiries <ArrowRight className="h-4 w-4" />
            </Link>
            <Link href="/admin/leads" className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-white/[.06] px-4 py-3 text-sm font-semibold text-white transition hover:bg-white/10">
              View lead pipeline <ArrowUpRight className="h-4 w-4 text-[#D2B896]" />
            </Link>
          </div>
        </div>
      </div>

      <section className="mt-6 grid gap-4 sm:grid-cols-2 2xl:grid-cols-4" aria-label="Business activity summary">
        {statCards.map(({ label, value, note, href, icon: Icon, accent }) => (
          <Link key={label} href={href} className="group rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:border-[#D2B896] hover:shadow-md sm:p-6">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-sm font-medium text-slate-500">{label}</p>
                <p className="mt-4 font-display text-4xl font-semibold tracking-tight text-[#121A2D]">{value.toLocaleString()}</p>
              </div>
              <span className={`rounded-xl p-3 ring-1 ring-inset ${accent}`}><Icon className="h-5 w-5" strokeWidth={1.8} /></span>
            </div>
            <div className="mt-4 flex items-center justify-between gap-2 text-xs text-slate-400">
              <span>{note}</span><ArrowUpRight className="h-3.5 w-3.5 opacity-0 transition group-hover:opacity-100" />
            </div>
          </Link>
        ))}
      </section>

      <div className="mt-6 grid items-start gap-5 2xl:grid-cols-[1.15fr_.85fr]">
        <section className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm" aria-labelledby="inquiries-heading">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-5 py-5 sm:px-6">
            <div>
              <p className="font-mono text-[10px] font-semibold uppercase tracking-[.16em] text-[#A17F53]">Inbox</p>
              <h2 id="inquiries-heading" className="mt-1 font-display text-xl font-semibold text-[#121A2D]">Latest inquiries</h2>
            </div>
            <Link href="/admin/messages" className="inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-semibold text-[#80613D] transition hover:bg-[#F7F3ED]">View all <ArrowRight className="h-3.5 w-3.5" /></Link>
          </div>
          <div className="divide-y divide-slate-100">
            {recentInquiries.map((inquiry) => (
              <Link key={inquiry.id} href={`/admin/messages/${inquiry.id}`} className="group flex gap-4 px-5 py-4 transition hover:bg-slate-50/80 sm:px-6">
                <span className={`mt-1 h-2.5 w-2.5 shrink-0 rounded-full ${inquiry.read ? 'bg-slate-200' : 'bg-rose-500 ring-4 ring-rose-50'}`} aria-label={inquiry.read ? 'Read' : 'Unread'} />
                <span className="min-w-0 flex-1">
                  <span className="flex flex-wrap items-center gap-x-2 gap-y-1">
                    <span className="truncate text-sm font-semibold text-[#182033]">{inquiry.name || 'New contact'}</span>
                    {inquiry.project_type && <span className="rounded-full bg-[#F7F3ED] px-2 py-0.5 text-[10px] font-medium text-[#80613D]">{inquiry.project_type}</span>}
                  </span>
                  <span className="mt-1 block line-clamp-1 text-xs leading-relaxed text-slate-500">{inquiry.brief || inquiry.email || 'No message preview available'}</span>
                  <span className="mt-2 flex items-center gap-1.5 text-[10px] text-slate-400"><Clock3 className="h-3 w-3" />{formatDate(inquiry.created_at)}<span className="mx-0.5">·</span>{inquiry.replied ? 'Reply sent' : 'Awaiting reply'}</span>
                </span>
                <ArrowRight className="mt-1 h-4 w-4 shrink-0 text-slate-300 transition group-hover:translate-x-0.5 group-hover:text-[#8A6C45]" />
              </Link>
            ))}
            {!recentInquiries.length && (
              <div className="px-6 py-12 text-center">
                <span className="mx-auto flex h-11 w-11 items-center justify-center rounded-2xl bg-slate-50 text-slate-400"><Mail className="h-5 w-5" /></span>
                <p className="mt-3 text-sm font-semibold text-slate-700">Your inbox is clear</p>
                <p className="mt-1 text-xs text-slate-400">New website inquiries will appear here.</p>
              </div>
            )}
          </div>
        </section>

        <section className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm" aria-labelledby="leads-heading">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-5 py-5 sm:px-6">
            <div>
              <p className="font-mono text-[10px] font-semibold uppercase tracking-[.16em] text-[#A17F53]">Pipeline</p>
              <h2 id="leads-heading" className="mt-1 font-display text-xl font-semibold text-[#121A2D]">Recently updated leads</h2>
            </div>
            <Link href="/admin/leads" className="inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-semibold text-[#80613D] transition hover:bg-[#F7F3ED]">View pipeline <ArrowRight className="h-3.5 w-3.5" /></Link>
          </div>
          <div className="divide-y divide-slate-100">
            {recentLeads.map((lead) => (
              <Link key={lead.id} href={`/admin/leads/${lead.id}`} className="group flex items-center gap-3 px-5 py-4 transition hover:bg-slate-50/80 sm:px-6">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#F7F3ED] text-xs font-bold text-[#80613D]">{(lead.name || 'L').trim().slice(0, 1).toUpperCase()}</span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-sm font-semibold text-[#182033]">{lead.name || 'Unnamed lead'}</span>
                  <span className="mt-1 block truncate text-xs text-slate-400">{lead.email || lead.phone || 'No contact details'} <span className="mx-1">·</span>{formatDate(lead.updated_at)}</span>
                </span>
                <LeadStatus status={lead.status} />
              </Link>
            ))}
            {!recentLeads.length && (
              <div className="px-6 py-12 text-center">
                <span className="mx-auto flex h-11 w-11 items-center justify-center rounded-2xl bg-slate-50 text-slate-400"><Users className="h-5 w-5" /></span>
                <p className="mt-3 text-sm font-semibold text-slate-700">No leads yet</p>
                <p className="mt-1 text-xs text-slate-400">Website inquiries with contact details will build your pipeline.</p>
              </div>
            )}
          </div>
        </section>
      </div>
    </AdminLayout>
  );
}
