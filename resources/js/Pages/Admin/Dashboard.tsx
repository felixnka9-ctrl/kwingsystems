import { Link } from '@inertiajs/react';
import { ArrowUpRight, BriefcaseBusiness, FolderKanban, Globe2, Users } from 'lucide-react';
import AdminLayout from '../../Layouts/AdminLayout';

type TrafficPoint = { label: string; visits: number };
type DashboardProps = {
  stats: { leads: number; inquiries_sent: number; diaspora_clients: number; projects: number };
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
    { label: 'Leads', value: stats.leads, icon: Users, href: '/admin/messages', note: 'Project enquiries received' },
    { label: 'Inquiries sent', value: stats.inquiries_sent, icon: BriefcaseBusiness, href: '/admin/messages', note: 'Replies sent to leads' },
    { label: 'Diaspora clients', value: stats.diaspora_clients, icon: Globe2, href: '/admin/diaspora-projects', note: 'Unique client accounts' },
    { label: 'Projects', value: stats.projects, icon: FolderKanban, href: '/admin/projects', note: 'Projects in your portfolio' },
  ];

  return (
    <AdminLayout>
      <div className="flex items-end justify-between gap-4">
        <div>
          <p className="font-mono text-xs uppercase tracking-widest text-[#B7976C]">Admin overview</p>
          <h1 className="mt-2 font-display text-4xl text-[#121A2D]">Good morning.</h1>
          <p className="mt-2 font-body text-sm text-gray-500">A quick look at your business activity.</p>
        </div>
        <Link href="/" className="hidden items-center gap-1 text-sm text-[#8A6C45] sm:flex">View website <ArrowUpRight className="h-4 w-4" /></Link>
      </div>

      <div className="mt-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {cards.map(({ label, value, icon: Icon, href, note }) => (
          <Link href={href} key={label} className="group rounded-2xl border border-[#EEE8DF] bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md">
            <div className="flex items-center justify-between">
              <span className="font-body text-sm text-gray-500">{label}</span>
              <span className="rounded-xl bg-[#F7F3ED] p-2 text-[#9A7950]"><Icon className="h-4 w-4" /></span>
            </div>
            <div className="mt-5 font-display text-4xl text-[#121A2D]">{value.toLocaleString()}</div>
            <div className="mt-2 flex items-center justify-between gap-2 text-xs text-gray-400">
              <span>{note}</span><ArrowUpRight className="h-3.5 w-3.5 opacity-0 transition group-hover:opacity-100" />
            </div>
          </Link>
        ))}
      </div>

      <section className="mt-6 max-w-2xl rounded-2xl border border-[#EEE8DF] bg-white p-5 shadow-sm" aria-labelledby="traffic-title">
        <div className="mb-2 flex items-start justify-between">
          <div>
            <p className="font-mono text-[10px] uppercase tracking-widest text-[#B7976C]">Audience</p>
            <h2 id="traffic-title" className="mt-1 font-display text-xl text-[#121A2D]">Website traffic</h2>
          </div>
          <span className="rounded-full bg-[#F7F3ED] px-2.5 py-1 font-mono text-[10px] uppercase tracking-wider text-[#8A6C45]">Last 7 days</span>
        </div>
        <TrafficChart data={traffic} />
      </section>
    </AdminLayout>
  );
}
