import { FormEvent } from 'react';
import { Link, useForm, usePage } from '@inertiajs/react';
import { ArrowLeft, Mail, MessageSquareText } from 'lucide-react';
import AdminLayout from '../../../Layouts/AdminLayout';

export default function LeadsShow({ lead, statuses }: any) {
  const { flash } = usePage<any>().props;
  const form = useForm({ name: lead.name || '', email: lead.email || '', phone: lead.phone || '', status: lead.status });
  const submit = (event: FormEvent) => { event.preventDefault(); form.patch(`/admin/leads/${lead.id}`); };
  return <AdminLayout>
    <Link href="/admin/leads" className="inline-flex items-center gap-2 text-sm text-[#8A6C45]"><ArrowLeft className="h-4 w-4"/>All leads</Link>
    <div className="mt-5"><p className="font-mono text-xs uppercase tracking-widest text-[#B7976C]">Lead record</p><h1 className="mt-2 font-display text-4xl text-[#121A2D]">{lead.name || 'Unnamed lead'}</h1><p className="mt-2 text-sm text-gray-500">Created {new Date(lead.created_at).toLocaleDateString()}</p></div>
    {flash?.success && <p className="mt-5 rounded-lg bg-green-50 p-3 text-sm text-green-700">{flash.success}</p>}
    <div className="mt-7 grid items-start gap-6 lg:grid-cols-[320px_1fr]">
      <form onSubmit={submit} className="space-y-4 rounded-2xl bg-white p-6 shadow-sm"><h2 className="font-display text-2xl text-[#121A2D]">Lead details</h2>
        <label className="block text-xs font-medium text-gray-500">Name<input value={form.data.name} onChange={e=>form.setData('name',e.target.value)} className="mt-1.5 w-full rounded-lg border border-gray-200 px-3 py-2.5 text-sm"/></label>
        <label className="block text-xs font-medium text-gray-500">Email<input type="email" value={form.data.email} onChange={e=>form.setData('email',e.target.value)} className="mt-1.5 w-full rounded-lg border border-gray-200 px-3 py-2.5 text-sm"/></label>
        <label className="block text-xs font-medium text-gray-500">Phone<input value={form.data.phone} onChange={e=>form.setData('phone',e.target.value)} className="mt-1.5 w-full rounded-lg border border-gray-200 px-3 py-2.5 text-sm"/></label>
        <label className="block text-xs font-medium text-gray-500">Status<select value={form.data.status} onChange={e=>form.setData('status',e.target.value)} className="mt-1.5 w-full rounded-lg border border-gray-200 px-3 py-2.5 text-sm">{statuses.map((status:string)=><option key={status}>{status}</option>)}</select></label>
        {Object.keys(form.errors).length>0&&<p className="text-sm text-red-600">{Object.values(form.errors).join(' ')}</p>}
        <button disabled={form.processing} className="w-full rounded-full bg-[#121A2D] py-3 text-sm font-semibold text-white">{form.processing?'Saving…':'Save lead'}</button>
        <p className="text-xs text-gray-400">Source: {lead.source}</p>
      </form>
      <div className="space-y-6">
        <section className="rounded-2xl bg-white p-6 shadow-sm"><div className="mb-5 flex items-center justify-between"><h2 className="font-display text-2xl text-[#121A2D]">Enquiries</h2><span className="text-xs text-gray-400">{lead.enquiries.length}</span></div>
          <div className="space-y-4">{lead.enquiries.map((enquiry:any)=><article key={enquiry.id} className="rounded-xl border border-gray-100 p-4"><div className="flex flex-wrap items-start justify-between gap-3"><div><p className="font-semibold text-[#121A2D]">{enquiry.project_type}</p><p className="mt-1 text-xs text-gray-400">{new Date(enquiry.created_at).toLocaleString()}</p></div><Link href={`/admin/messages/${enquiry.id}`} className="text-xs text-[#8A6C45]">Open enquiry →</Link></div><p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-gray-600">{enquiry.brief}</p></article>)}{!lead.enquiries.length&&<p className="text-sm text-gray-500">No enquiries have been linked to this lead.</p>}</div>
        </section>
        <section className="rounded-2xl bg-white p-6 shadow-sm"><div className="mb-5 flex items-center justify-between"><h2 className="font-display text-2xl text-[#121A2D]">Response history</h2><span className="text-xs text-gray-400">{lead.responses.length}</span></div>
          <div className="space-y-4">{lead.responses.map((response:any)=><article key={response.id} className="flex gap-3 rounded-xl bg-[#F8F7F3] p-4"><span className="mt-0.5 rounded-lg bg-white p-2 text-[#8A6C45]"><MessageSquareText className="h-4 w-4"/></span><div className="min-w-0 flex-1"><div className="flex flex-wrap justify-between gap-2"><p className="text-sm font-semibold text-[#121A2D]">Reply to {response.enquiry?.project_type || 'enquiry'}</p><time className="text-xs text-gray-400">{new Date(response.created_at).toLocaleString()}</time></div><p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-gray-600">{response.message}</p><p className="mt-2 flex items-center gap-1 break-all text-xs text-gray-400"><Mail className="h-3 w-3 shrink-0"/>{response.sent_to}</p>{response.attachment_url&&<a href={response.attachment_url} target="_blank" rel="noreferrer" className="mt-2 inline-block text-xs text-[#8A6C45]">{response.attachment_name || 'View attachment'}</a>}</div></article>)}{!lead.responses.length&&<p className="text-sm text-gray-500">Replies to this lead’s enquiries will appear here.</p>}</div>
        </section>
      </div>
    </div>
  </AdminLayout>;
}
