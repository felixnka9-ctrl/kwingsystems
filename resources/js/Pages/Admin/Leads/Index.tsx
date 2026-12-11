import { FormEvent } from 'react';
import { Link, router, useForm, usePage } from '@inertiajs/react';
import { ArrowRight, Search, UserRound } from 'lucide-react';
import AdminLayout from '../../../Layouts/AdminLayout';

export default function LeadsIndex({ leads, filters, statuses }: any) {
  const { flash } = usePage<any>().props;
  const form = useForm({ search: filters.search || '', status: filters.status || '' });
  const submit = (event: FormEvent) => {
    event.preventDefault();
    router.get('/admin/leads', form.data, { preserveState: true, replace: true });
  };

  return <AdminLayout>
    <div className="flex flex-wrap items-end justify-between gap-4">
      <div><p className="font-mono text-xs uppercase tracking-widest text-[#B7976C]">Admin / CRM</p><h1 className="mt-2 font-display text-4xl text-[#121A2D]">Leads</h1><p className="mt-2 text-sm text-gray-500">Every website enquiry is linked to a lead and its response history.</p></div>
      <span className="rounded-full bg-white px-4 py-2 text-sm text-gray-500 shadow-sm">{leads.total.toLocaleString()} leads</span>
    </div>
    {flash?.success && <p className="mt-6 rounded-lg bg-green-50 p-3 text-sm text-green-700">{flash.success}</p>}
    <form onSubmit={submit} className="mt-7 flex flex-wrap gap-3 rounded-2xl bg-white p-4 shadow-sm">
      <label className="relative min-w-[220px] flex-1"><Search className="absolute left-3 top-3 h-4 w-4 text-gray-400"/><input value={form.data.search} onChange={e=>form.setData('search',e.target.value)} placeholder="Search name, email, or phone" className="w-full rounded-lg border border-gray-200 py-2.5 pl-9 pr-3 text-sm"/></label>
      <select value={form.data.status} onChange={e=>form.setData('status',e.target.value)} className="rounded-lg border border-gray-200 px-3 py-2.5 text-sm"><option value="">All statuses</option>{statuses.map((status:string)=><option key={status}>{status}</option>)}</select>
      <button className="rounded-lg bg-[#121A2D] px-5 py-2.5 text-sm font-semibold text-white">Filter</button>
    </form>
    <div className="mt-5 space-y-3">
      {leads.data.map((lead:any)=><Link key={lead.id} href={`/admin/leads/${lead.id}`} className="flex flex-wrap items-center justify-between gap-4 rounded-2xl bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md">
        <div className="flex min-w-0 items-start gap-4"><span className="rounded-xl bg-[#F7F3ED] p-2.5 text-[#8A6C45]"><UserRound className="h-5 w-5"/></span><div className="min-w-0"><h2 className="font-semibold text-[#121A2D]">{lead.name || 'Unnamed lead'}</h2><p className="mt-1 break-all text-sm text-gray-500">{[lead.email, lead.phone].filter(Boolean).join(' · ') || 'No contact details'}</p><p className="mt-1 text-xs text-gray-400">{lead.enquiries_count} {lead.enquiries_count === 1 ? 'enquiry' : 'enquiries'} · {lead.responses_count} {lead.responses_count === 1 ? 'response' : 'responses'}</p></div></div>
        <div className="flex items-center gap-3"><span className="rounded-full bg-[#F7F3ED] px-3 py-1 font-mono text-[10px] uppercase tracking-wider text-[#8A6C45]">{lead.status}</span><ArrowRight className="h-4 w-4 text-gray-400"/></div>
      </Link>)}
      {!leads.data.length && <div className="rounded-2xl bg-white p-12 text-center text-sm text-gray-500">No leads match this search.</div>}
    </div>
    {leads.links?.length > 3 && <nav className="mt-6 flex flex-wrap gap-2">{leads.links.map((link:any,index:number)=><Link key={index} href={link.url || '#'} preserveScroll className={`rounded-lg px-3 py-2 text-sm ${link.active?'bg-[#121A2D] text-white':'bg-white text-gray-600'} ${!link.url?'pointer-events-none opacity-40':''}`} dangerouslySetInnerHTML={{__html:link.label}}/>)}</nav>}
  </AdminLayout>;
}
