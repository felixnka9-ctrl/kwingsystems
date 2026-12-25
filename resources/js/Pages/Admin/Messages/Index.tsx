import { Link, usePage } from '@inertiajs/react';
import { ArrowRight, CheckCircle2, Clock3, Mail, Search } from 'lucide-react';
import AdminLayout from '../../../Layouts/AdminLayout';

type InquiryFilter = '' | 'unread' | 'unreplied' | 'replied';

const filters: { label: string; value: InquiryFilter }[] = [
  { label: 'All inquiries', value: '' },
  { label: 'Unread', value: 'unread' },
  { label: 'Awaiting reply', value: 'unreplied' },
  { label: 'Replied', value: 'replied' },
];

export default function InquiriesIndex({ messages, filter = '' }: any) {
  const { flash } = usePage<any>().props;
  const currentFilter = filters.some((item) => item.value === filter) ? filter as InquiryFilter : '';

  return (
    <AdminLayout>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="font-mono text-[10px] font-semibold uppercase tracking-[.16em] text-[#A17F53]">Business / Inbox</p>
          <h1 className="mt-2 font-display text-3xl font-semibold tracking-tight text-[#121A2D] sm:text-4xl">Inquiries</h1>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-500">Review requests, reply to prospective clients, and keep every conversation connected to its lead.</p>
        </div>
        <span className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-600 shadow-sm">{messages.total.toLocaleString()} total</span>
      </div>

      {flash?.success && <p className="mt-6 rounded-xl border border-emerald-200 bg-emerald-50 p-3.5 text-sm text-emerald-800">{flash.success}</p>}

      <div className="mt-7 flex gap-1 overflow-x-auto rounded-2xl border border-slate-200/80 bg-white p-2 shadow-sm" aria-label="Filter inquiries">
        {filters.map(({ label, value }) => {
          const href = value === '' ? '/admin/messages' : `/admin/messages?filter=${value}`;
          const selected = currentFilter === value;

          return <Link key={value || 'all'} href={href} preserveState className={`shrink-0 rounded-xl px-4 py-2.5 text-xs font-semibold transition ${selected ? 'bg-[#121A2D] text-white shadow-sm' : 'text-slate-500 hover:bg-[#F7F3ED] hover:text-[#80613D]'}`} aria-current={selected ? 'page' : undefined}>{label}</Link>;
        })}
      </div>

      <div className="mt-5 overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm">
        <div className="divide-y divide-slate-100">
          {(messages?.data || []).map((inquiry: any) => (
            <Link key={inquiry.id} href={`/admin/messages/${inquiry.id}`} className="group flex gap-4 px-5 py-5 transition hover:bg-slate-50/80 sm:px-6">
              <span className={`mt-1.5 h-2.5 w-2.5 shrink-0 rounded-full ${inquiry.read ? 'bg-slate-200' : 'bg-rose-500 ring-4 ring-rose-50'}`} />
              <span className="min-w-0 flex-1">
                <span className="flex flex-wrap items-center gap-x-2 gap-y-1">
                  <span className="truncate text-sm font-semibold text-[#182033]">{inquiry.name || 'New contact'}</span>
                  {inquiry.project_type && <span className="rounded-full bg-[#F7F3ED] px-2.5 py-1 text-[10px] font-medium text-[#80613D]">{inquiry.project_type}</span>}
                  {!inquiry.read && <span className="rounded-full bg-rose-50 px-2.5 py-1 text-[10px] font-semibold text-rose-700">Unread</span>}
                </span>
                <span className="mt-1 block break-all text-xs text-slate-400">{[inquiry.email, inquiry.phone].filter(Boolean).join(' · ') || 'No contact details'}</span>
                <span className="mt-2 block line-clamp-2 max-w-3xl text-sm leading-relaxed text-slate-600">{inquiry.brief || 'No message preview available.'}</span>
                <span className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-[10px] text-slate-400">
                  <span className="inline-flex items-center gap-1.5"><Clock3 className="h-3 w-3" />{new Date(inquiry.created_at).toLocaleDateString('en', { month: 'short', day: 'numeric', year: 'numeric' })}</span>
                  <span className={`inline-flex items-center gap-1.5 ${inquiry.replied ? 'text-emerald-700' : 'text-amber-700'}`}>
                    {inquiry.replied ? <CheckCircle2 className="h-3 w-3" /> : <Mail className="h-3 w-3" />}
                    {inquiry.replied ? 'Reply sent' : 'Awaiting reply'}
                  </span>
                </span>
              </span>
              <ArrowRight className="mt-1 h-4 w-4 shrink-0 text-slate-300 transition group-hover:translate-x-0.5 group-hover:text-[#8A6C45]" />
            </Link>
          ))}
          {!(messages?.data || []).length && (
            <div className="px-6 py-16 text-center">
              <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-50 text-slate-400"><Search className="h-5 w-5" /></span>
              <p className="mt-4 text-sm font-semibold text-slate-700">No inquiries in this view</p>
              <p className="mt-1 text-xs text-slate-400">Try another filter or check back when a new message arrives.</p>
            </div>
          )}
        </div>
      </div>

      {messages.links?.length > 3 && <nav aria-label="Inquiry pages" className="mt-6 flex flex-wrap gap-2">{messages.links.map((link: any, index: number) => <Link key={index} href={link.url || '#'} preserveScroll className={`rounded-lg px-3 py-2 text-sm ${link.active ? 'bg-[#121A2D] text-white' : 'bg-white text-gray-600'} ${!link.url ? 'pointer-events-none opacity-40' : ''}`} dangerouslySetInnerHTML={{ __html: link.label }} />)}</nav>}
    </AdminLayout>
  );
}
