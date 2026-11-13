import { PropsWithChildren } from 'react';
import { Link, usePage } from '@inertiajs/react';
import { LayoutDashboard, FolderKanban, FileText, BriefcaseBusiness, Mail, Users, Settings, LogOut, Menu, X, Handshake, MessageSquareQuote, type LucideIcon } from 'lucide-react';
import { useState } from 'react';
type AdminLink = [string, string, LucideIcon];
export default function AdminLayout({ children }: PropsWithChildren) {
  const { url, props } = usePage<any>(); const [open,setOpen]=useState(false);
  const careersEnabled = Boolean(props.careersEnabled);
  const links: AdminLink[] = [['/admin/dashboard','Dashboard',LayoutDashboard],['/admin/projects','Projects',FolderKanban],['/admin/services','Services',Settings],['/admin/team','Team',Users],['/admin/posts','Insights',FileText],['/admin/messages','Messages',Mail],['/admin/diaspora-projects','Diaspora Projects',FolderKanban],['/admin/partners','Partners',Handshake],['/admin/testimonials','Testimonials',MessageSquareQuote],['/admin/users','Users',Users],['/admin/settings','Settings',Settings]];
  if (careersEnabled) links.splice(6, 0, ['/admin/careers','Careers',BriefcaseBusiness], ['/admin/careers-applications','Applications',BriefcaseBusiness]);
  return <div className="min-h-screen bg-[#F7F5EF] font-body text-[#1F2C3D]"><button onClick={()=>setOpen(!open)} className="fixed left-4 top-4 z-50 rounded-lg bg-[#121A2D] p-2 text-white lg:hidden">{open?<X/>:<Menu/>}</button><aside className={`fixed inset-y-0 left-0 z-40 w-72 bg-[#121A2D] p-6 text-white transition-transform lg:translate-x-0 ${open?'translate-x-0':'-translate-x-full'}`}><Link href="/admin/dashboard" className="mb-8 block font-display text-2xl text-[#D2B896]">Kwing Systems</Link><nav className="space-y-1">{links.map(([href,label,Icon])=><Link key={href} href={href} onClick={()=>setOpen(false)} className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm transition ${url.startsWith(href)?'bg-[#D2B896] text-[#121A2D]':'text-white/75 hover:bg-white/10 hover:text-white'}`}><Icon className="h-4 w-4"/>{label}</Link>)}</nav><Link method="post" as="button" href="/logout" className="mt-8 flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-red-200 hover:bg-red-400/10"><LogOut className="h-4 w-4"/>Sign out</Link></aside><main className="min-h-screen lg:pl-72"><div className="mx-auto max-w-7xl px-6 py-10 lg:px-12">{children}</div></main></div>;
}
