import { Link } from '@inertiajs/react';
import { ArrowUpRight, BriefcaseBusiness, FolderKanban, UserRound, Users } from 'lucide-react';
import AdminLayout from '../../Layouts/AdminLayout';

type TrafficPoint = { label: string; visits: number };
type DashboardProps = {
  stats: { leads: number; open_leads: number; inquiries_sent: number; projects: number };
  traffic: TrafficPoint[];
};

function TrafficChart({ data }: { data: TrafficPoint[] }) {
  const width = 520;
  const height = 96;
  const max = Math.max(...data.map((point) => point.visits), 1);
  const points = data.map((point, index) => ({
    x: data.length === 1 ? width / 2 : (index / (data.length - 1)) * width,
    y: height - 8 - (point.visits / max) * (height - 24),
  }));
  const line = points.map((point, index) => `${index === 0 ? 'M' : 'L'} ${point.x} ${point.y}`).join(' ');
  const area = `${line} L ${width} ${height} L 0 ${height} Z`;

  return (
    <div aria-label="Website traffic over the last seven days" role="img">
      <svg viewBox={`0 0 ${width} ${height}`} className="h-24 w-full overflow-visible" preserveAspectRatio="none">
        <defs>
          <linearGradient id="traffic-fill" x1="0" x2="0" y1="0" y2="1">
            <stop offset="0%" stopColor="#D2B896" stopOpacity=".28" />
            <stop offset="100%" stopColor="#D2B896" stopOpacity="0" />
          </linearGradient>
        </defs>
        <path d={area} fill="url(#traffic-fill)" />
        <path d={line} fill="none" stroke="#B7976C" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
      </svg>
      <div className="mt-2 flex justify-between font-mono text-[10px] uppercase tracking-wider text-gray-400">
        {data.map((point, index) => <span key={`${point.label}-${index}`}>{point.label}</span>)}
      </div>
    </div>
  );
}

export default function Dashboard({ stats, traffic }: DashboardProps) {
  const cards = [
    { label: 'Leads', value: stats.leads, icon: Users, href: '/admin/leads', note: 'Contacts from website enquiries' },
    { label: 'Inquiries sent', value: stats.inquiries_sent, icon: BriefcaseBusiness, href: '/admin/messages', note: 'Submitted by website visitors' },
    { label: 'Open leads', value: stats.open_leads, icon: UserRound, href: '/admin/leads', note: 'Leads still in progress' },
    { label: 'Projects', value: stats.projects, icon: FolderKanban, href: '/admin/projects', note: 'Projects in your portfolio' },
  ];

  return (
    <AdminLayout>
      <div className="mb-8 flex flex-col justify-between gap-5 rounded-3xl border border-slate-200/80 bg-white p-6 shadow-sm sm:flex-row sm:items-end sm:p-8">
        <div>
          <p className="inline-flex items-center gap-2 rounded-full bg-[#F7F3ED] px-3 py-1 font-mono text-[10px] font-semibold uppercase tracking-[.16em] text-[#8A6C45]"><span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />Admin overview</p>
          <h1 className="mt-4 font-display text-4xl font-semibold text-[#121A2D]">Business overview</h1>
          <p className="mt-2 font-body text-sm text-slate-500">A clear view of enquiries, active leads, and your portfolio.</p>
        </div>
        <Link href="/" className="inline-flex w-fit items-center gap-2 rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:border-[#D2B896] hover:bg-[#FBF8F2]">View website <ArrowUpRight className="h-4 w-4 text-[#8A6C45]" /></Link>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 2xl:grid-cols-4">
        {cards.map(({ label, value, icon: Icon, href, note }) => (
          <Link href={href} key={label} className="group relative overflow-hidden rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm transition duration-200 hover:-translate-y-1 hover:border-[#D2B896] hover:shadow-lg sm:p-6">
            <span className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-[#D2B896] to-transparent opacity-0 transition group-hover:opacity-100" />
            <div className="flex items-center justify-between">
              <span className="font-body text-sm font-medium text-slate-500">{label}</span>
              <span className="rounded-xl border border-[#EEE8DF] bg-[#FBF8F2] p-2.5 text-[#9A7950]"><Icon className="h-[18px] w-[18px]" strokeWidth={1.8} /></span>
            </div>
            <div className="mt-6 font-display text-4xl font-semibold tracking-tight text-[#121A2D]">{value.toLocaleString()}</div>
            <div className="mt-3 flex items-center justify-between gap-2 text-xs text-slate-400">
              <span>{note}</span><ArrowUpRight className="h-3.5 w-3.5 opacity-0 transition group-hover:opacity-100" />
            </div>
          </Link>
        ))}
      </div>

      <section className="mt-5 max-w-2xl rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm sm:p-6" aria-labelledby="traffic-title">
        <div className="mb-2 flex items-start justify-between">
          <div>
            <p className="font-mono text-[10px] font-semibold uppercase tracking-widest text-[#B7976C]">Audience</p>
            <h2 id="traffic-title" className="mt-1 font-display text-xl font-semibold text-[#121A2D]">Website traffic</h2>
          </div>
          <span className="rounded-full bg-[#F7F3ED] px-2.5 py-1 font-mono text-[10px] uppercase tracking-wider text-[#8A6C45]">Last 7 days</span>
        </div>
        <TrafficChart data={traffic} />
      </section>
    </AdminLayout>
  );
}
