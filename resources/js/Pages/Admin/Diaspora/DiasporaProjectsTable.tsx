import { useState } from "react";
import { Link, router } from "@inertiajs/react";
import { Search, Eye, Edit, Trash2, Key, Calendar, DollarSign, CheckCircle2, Clock, ExternalLink } from "lucide-react";

type Project = any;

export default function DiasporaProjectsTable({ initialProjects }: { initialProjects: Project[] }) {
  const [projects, setProjects] = useState<Project[]>(initialProjects);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("ALL");
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const filtered = projects.filter((p) => {
    const matchesSearch =
      p.title.toLowerCase().includes(search.toLowerCase()) ||
      p.clientName.toLowerCase().includes(search.toLowerCase()) ||
      p.clientEmail.toLowerCase().includes(search.toLowerCase()) ||
      p.accessCode.includes(search) ||
      p.location.toLowerCase().includes(search.toLowerCase());

    const matchesStatus = statusFilter === "ALL" || p.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  function handleDelete(id: string, title: string) {
    if (!confirm('Are you sure you want to delete diaspora project "' + title + '"? This cannot be undone.')) return;

    setDeletingId(id);
    router.delete('/admin/diaspora-projects/' + id, {
      preserveScroll: true,
      onFinish: () => setDeletingId(null),
      onSuccess: () => setProjects((prev) => prev.filter((p) => p.id !== id)),
      onError: () => alert("Failed to delete project"),
    });
  }

  function handleToggleStatus(id: string, currentStatus: string) {
    const nextStatus = currentStatus === "Completed" ? "Active" : "Completed";

    router.patch('/admin/diaspora-projects/' + id, { status: nextStatus }, {
      preserveScroll: true,
      onSuccess: () => {
        setProjects((prev) =>
          prev.map((p) => (p.id === id ? { ...p, status: nextStatus } : p))
        );
      },
      onError: () => alert("Failed to update project status"),
    });
  }

  function formatMoney(amount: number, currency: string) {
    return `${currency === "KES" ? "KES" : "$"} ${amount.toLocaleString()}`;
  }

  return (
    <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden font-body">
      {/* Search & Filter Bar */}
      <div className="p-4 sm:p-6 border-b border-gray-200 flex flex-col sm:flex-row gap-4 justify-between items-center bg-gray-50/50">
        <div className="relative w-full sm:w-80">
          <Search className="w-4 h-4 text-gray-400 absolute left-3.5 top-3" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search title, client, 5-digit code..."
            className="w-full pl-10 pr-4 py-2.5 bg-white border border-gray-300 rounded-xl text-xs text-gray-800 outline-none focus:border-[#D2B896] transition-colors"
          />
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto overflow-x-auto">
          {["ALL", "Active", "Completed", "On Hold"].map((st) => (
            <button
              key={st}
              onClick={() => setStatusFilter(st)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                statusFilter === st
                  ? "bg-[#121A2D] text-[#D2B896]"
                  : "bg-white border border-gray-200 text-gray-600 hover:bg-gray-100"
              }`}
            >
              {st}
            </button>
          ))}
        </div>
      </div>

      {/* Mobile Responsive Card List (Visible on small screens) */}
      <div className="block md:hidden divide-y divide-gray-200">
        {filtered.length === 0 ? (
          <div className="py-12 text-center text-gray-400 text-xs">
            No diaspora projects found matching your criteria.
          </div>
        ) : (
          filtered.map((p) => (
            <div key={p.id} className="p-4 space-y-3 bg-white">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <span className="inline-block font-mono text-[11px] font-bold text-[#121A2D] bg-[#121A2D]/10 px-2 py-0.5 rounded border border-[#121A2D]/20 mb-1">
                    #{p.accessCode}
                  </span>
                  <h3 className="font-semibold text-gray-900 text-sm">{p.title}</h3>
                  <p className="text-gray-500 text-xs">{p.location}</p>
                </div>
                <button
                  onClick={() => handleToggleStatus(p.id, p.status)}
                  className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full font-mono text-[10px] font-semibold shrink-0 cursor-pointer ${
                    p.status === "Completed"
                      ? "bg-emerald-100 text-emerald-800 border border-emerald-300"
                      : p.status === "On Hold"
                      ? "bg-amber-100 text-amber-800 border border-amber-300"
                      : "bg-blue-100 text-blue-800 border border-blue-300"
                  }`}
                >
                  ● {p.status}
                </button>
              </div>

              <div className="text-xs bg-gray-50 p-2.5 rounded-xl border border-gray-100 space-y-1">
                <div className="flex justify-between">
                  <span className="text-gray-500">Client:</span>
                  <span className="font-medium text-gray-900">{p.clientName}</span>
                </div>
                <div className="flex justify-between font-mono text-[11px]">
                  <span className="text-gray-500">Email:</span>
                  <span className="text-gray-700">{p.clientEmail}</span>
                </div>
                <div className="flex justify-between pt-1 border-t border-gray-200/60 font-semibold">
                  <span>Budget / Spent:</span>
                  <span>
                    {formatMoney(p.totalCost, p.currency)}{" "}
                    <span className="text-emerald-600 font-normal">
                      (Spent: {formatMoney(p.spentAmount, p.currency)})
                    </span>
                  </span>
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 pt-1">
                <Link
                  href={`/admin/diaspora-projects/${p.id}`}
                  className="px-3 py-1.5 rounded-lg bg-[#D2B896]/20 text-[#121A2D] hover:bg-[#D2B896] transition-colors text-xs font-medium flex items-center gap-1.5"
                  title="View Project Details & Weekly Updates"
                >
                  <Eye className="w-3.5 h-3.5" />
                  <span>Open Detail</span>
                </Link>

                <a
                  href={`/diaspora/portal/${p.accessCode}?email=${encodeURIComponent(p.clientEmail)}`}
                  target="_blank"
                  rel="noreferrer"
                  className="px-3 py-1.5 rounded-lg bg-gray-100 text-gray-700 hover:bg-[#121A2D] hover:text-white transition-colors text-xs font-medium flex items-center gap-1.5"
                  title="Preview Client Portal"
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                  <span>Portal</span>
                </a>

                <button
                  onClick={() => handleDelete(p.id, p.title)}
                  disabled={deletingId === p.id}
                  className="p-1.5 rounded-lg bg-red-50 text-red-600 hover:bg-red-600 hover:text-white transition-colors cursor-pointer ml-auto"
                  title="Delete Project"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Desktop Table (Visible on md and larger screens) */}
      <div className="hidden md:block overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead className="bg-gray-100/70 border-b border-gray-200 text-gray-600 uppercase font-mono font-bold">
            <tr>
              <th className="py-3.5 px-6">5-Digit ID</th>
              <th className="py-3.5 px-6">Project Title &amp; Location</th>
              <th className="py-3.5 px-6">Client Info</th>
              <th className="py-3.5 px-6">Budget &amp; Spent</th>
              <th className="py-3.5 px-6">Status</th>
              <th className="py-3.5 px-6 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200">
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={6} className="py-12 text-center text-gray-400">
                  No diaspora projects found matching your criteria.
                </td>
              </tr>
            ) : (
              filtered.map((p) => {
                return (
                  <tr key={p.id} className="hover:bg-gray-50/80 transition-colors">
                    <td className="py-4 px-6 font-mono font-bold text-[#121A2D]">
                      <span className="bg-[#121A2D]/10 px-2.5 py-1 rounded-md border border-[#121A2D]/20 text-[#121A2D]">
                        #{p.accessCode}
                      </span>
                    </td>
                    <td className="py-4 px-6">
                      <div className="font-semibold text-gray-900 text-sm">{p.title}</div>
                      <div className="text-gray-500 text-xs mt-0.5">{p.location}</div>
                    </td>
                    <td className="py-4 px-6">
                      <div className="font-medium text-gray-900">{p.clientName}</div>
                      <div className="text-gray-500 text-xs font-mono">{p.clientEmail}</div>
                    </td>
                    <td className="py-4 px-6">
                      <div className="font-semibold text-gray-900">
                        {formatMoney(p.totalCost, p.currency)}
                      </div>
                      <div className="text-xs text-emerald-600 font-medium">
                        Spent: {formatMoney(p.spentAmount, p.currency)}
                      </div>
                    </td>
                    <td className="py-4 px-6">
                      <button
                        onClick={() => handleToggleStatus(p.id, p.status)}
                        className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full font-mono text-[11px] font-semibold transition-colors cursor-pointer ${
                          p.status === "Completed"
                            ? "bg-emerald-100 text-emerald-800 border border-emerald-300"
                            : p.status === "On Hold"
                            ? "bg-amber-100 text-amber-800 border border-amber-300"
                            : "bg-blue-100 text-blue-800 border border-blue-300"
                        }`}
                      >
                        ● {p.status}
                      </button>
                    </td>
                    <td className="py-4 px-6 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <Link
                          href={`/admin/diaspora-projects/${p.id}`}
                          className="p-2 rounded-lg bg-[#D2B896]/20 text-[#121A2D] hover:bg-[#D2B896] transition-colors"
                          title="View Project Details & Weekly Updates"
                        >
                          <Eye className="w-4 h-4" />
                        </Link>

                        <a
                          href={`/diaspora/portal/${p.accessCode}?email=${encodeURIComponent(p.clientEmail)}`}
                          target="_blank"
                          rel="noreferrer"
                          className="p-2 rounded-lg bg-gray-100 text-gray-700 hover:bg-[#121A2D] hover:text-white transition-colors"
                          title="Preview Client Portal"
                        >
                          <ExternalLink className="w-4 h-4" />
                        </a>

                        <Link
                          href={`/admin/diaspora-projects/${p.id}?tab=edit`}
                          className="p-2 rounded-lg bg-gray-100 text-gray-700 hover:bg-[#121A2D] hover:text-white transition-colors"
                          title="Edit Project Settings"
                        >
                          <Edit className="w-4 h-4" />
                        </Link>

                        <button
                          onClick={() => handleDelete(p.id, p.title)}
                          disabled={deletingId === p.id}
                          className="p-2 rounded-lg bg-red-50 text-red-600 hover:bg-red-600 hover:text-white transition-colors cursor-pointer"
                          title="Delete Project"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}


