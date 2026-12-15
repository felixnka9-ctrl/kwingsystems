import { FormEvent } from 'react';
import { Link, useForm, usePage } from '@inertiajs/react';
import { ArrowLeft, UserRound } from 'lucide-react';
import AdminLayout from '../../../Layouts/AdminLayout';

export default function Show({ message, lead }: any) {
  const { flash } = usePage<any>().props;
  const form = useForm({ message: '', sent_from: 'hello@kwingsystems.com', attachment: null as File | null });
  const submit = (event: FormEvent) => {
    event.preventDefault();
    form.post(`/admin/messages/${message.id}/reply`, { onSuccess: () => form.reset('message', 'attachment') });
  };

  return <AdminLayout>
    <Link href="/admin/messages" className="inline-flex items-center gap-2 text-sm text-[#8A6C45]"><ArrowLeft className="h-4 w-4"/>All inquiries</Link>
    <div className="mb-7 mt-5"><p className="font-mono text-xs uppercase tracking-widest text-[#B7976C]">Business / Inquiry</p><h1 className="mt-2 font-display text-4xl text-[#121A2D]">{message.name}</h1><p className="mt-2 text-sm text-gray-500">{message.email || 'No email'}{message.phone ? ` · ${message.phone}` : ''} · {message.project_type}</p>{lead&&<Link href={`/admin/leads/${lead.id}`} className="mt-3 inline-flex items-center gap-2 rounded-full bg-[#F7F3ED] px-3 py-1.5 text-xs font-medium text-[#8A6C45]"><UserRound className="h-3.5 w-3.5"/>View linked lead</Link>}</div>
    {flash?.success&&<p className="mb-5 rounded-lg bg-green-50 p-3 text-sm text-green-700">{flash.success}</p>}
    <div className="grid gap-7 lg:grid-cols-[1fr_360px]">
      <div className="space-y-5">
        <article className="rounded-2xl bg-white p-7 shadow-sm"><div className="flex flex-wrap justify-between gap-2"><h2 className="font-display text-2xl text-[#121A2D]">Enquiry</h2><time className="text-xs text-gray-400">{new Date(message.created_at).toLocaleString()}</time></div><p className="mt-5 whitespace-pre-line leading-relaxed text-gray-700">{message.brief}</p><dl className="mt-6 grid gap-3 border-t border-gray-100 pt-5 text-sm sm:grid-cols-2">{[['Location',message.location],['Budget',message.budget],['Country',message.country],['Project stage',message.project_stage]].filter(([,value])=>value).map(([label,value])=><div key={label}><dt className="text-xs text-gray-400">{label}</dt><dd className="mt-1 text-gray-700">{value}</dd></div>)}</dl></article>
        <section className="rounded-2xl bg-white p-7 shadow-sm"><h2 className="font-display text-2xl text-[#121A2D]">Reply history</h2><div className="mt-5 space-y-4">{(message.replies||[]).map((reply:any)=><article key={reply.id} className="rounded-xl bg-[#F8F7F3] p-4"><div className="flex flex-wrap justify-between gap-2"><p className="text-xs font-semibold text-[#8A6C45]">Sent to {reply.sent_to}</p><time className="text-xs text-gray-400">{new Date(reply.created_at).toLocaleString()}</time></div><p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-gray-700">{reply.message}</p>{reply.attachment_url&&<a href={reply.attachment_url} target="_blank" rel="noreferrer" className="mt-2 inline-block text-xs text-[#8A6C45]">{reply.attachment_name||'View attachment'}</a>}</article>)}{!message.replies?.length&&<p className="text-sm text-gray-500">No replies sent yet.</p>}</div></section>
      </div>
      <form onSubmit={submit} className="h-fit space-y-4 rounded-2xl bg-white p-6 shadow-sm"><h2 className="font-display text-2xl text-[#121A2D]">Send a reply</h2><p className="text-xs leading-relaxed text-gray-500">The reply will be added to this enquiry and the linked lead’s response history.</p><textarea value={form.data.message} onChange={e=>form.setData('message',e.target.value)} rows={8} placeholder="Write a reply…" className="w-full rounded-lg border border-gray-200 p-3" required/><input type="file" onChange={e=>form.setData('attachment',e.target.files?.[0]||null)} className="text-sm"/>{form.errors.message&&<p className="text-xs text-red-600">{form.errors.message}</p>}<button disabled={form.processing} className="w-full rounded-full bg-[#121A2D] py-3 text-sm font-semibold text-white">{form.processing?'Sending…':'Send reply'}</button></form>
    </div>
  </AdminLayout>;
}
