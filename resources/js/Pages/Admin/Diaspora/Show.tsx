import { useState } from "react";
import { Link } from "@inertiajs/react";
import AdminLayout from "../../../Layouts/AdminLayout";
import { postJson, patchJson, deleteJson } from "../../../lib/http";
import {
  ArrowLeft,
  Calendar,
  DollarSign,
  Plus,
  Trash2,
  Upload,
  MessageSquare,
  Send,
  Eye,
  CheckCircle2,
  Clock,
  Key,
  Save,
  Loader2,
  FileText,
  Video,
  Image as ImageIcon
} from "lucide-react";

type Project = any;

export default function DiasporaProjectDetailClient({ project: initialProject }: { project: Project }) {
  const [project, setProject] = useState<Project>(initialProject);
  const [activeTab, setActiveTab] = useState<"updates" | "edit" | "comments">("updates");

  // Calculated effective spent
  const sumWeeklySpent = (project.weeklyUpdates || []).reduce(
    (acc: number, u: any) => acc + (u.spentThisUpdate ? Number(u.spentThisUpdate) : 0),
    0
  );
  const effectiveSpent = Math.max(project.spentAmount || 0, sumWeeklySpent);

  // Edit project state
  const [editLoading, setEditLoading] = useState(false);
  const [editTitle, setEditTitle] = useState(project.title);
  const [editClientName, setEditClientName] = useState(project.clientName);
  const [editClientEmail, setEditClientEmail] = useState(project.clientEmail);
  const [editTotalCost, setEditTotalCost] = useState(project.totalCost.toString());
  const [editSpentAmount, setEditSpentAmount] = useState(effectiveSpent.toString());
  const [editStatus, setEditStatus] = useState(project.status);
  const [editAgreedCompletion, setEditAgreedCompletion] = useState(
    project.agreedCompletion ? new Date(project.agreedCompletion).toISOString().split("T")[0] : ""
  );
  const [editPlanDetails, setEditPlanDetails] = useState(project.planDetails || "");

  // Weekly Update Form State
  const [showAddUpdateModal, setShowAddUpdateModal] = useState(false);
  const [updateLoading, setUpdateLoading] = useState(false);
  const [weekTitle, setWeekTitle] = useState("");
  const [updateDate, setUpdateDate] = useState(new Date().toISOString().split("T")[0]);
  const [stageName, setStageName] = useState("Substructure");
  const [progressPercent, setProgressPercent] = useState("10");
  const [summary, setSummary] = useState("");
  const [spentThisUpdate, setSpentThisUpdate] = useState("");

  // Media & Documents for new update
  const [mediaItems, setMediaItems] = useState<Array<{ url: string; caption: string; type: "image" | "video" }>>([]);
  const [mediaUploading, setMediaUploading] = useState(false);
  const [manualMediaUrl, setManualMediaUrl] = useState("");
  const [financialDocs, setFinancialDocs] = useState<Array<{ name: string; url: string }>>([]);

  function handleAddMediaUrl() {
    const trimmed = manualMediaUrl.trim();
    if (!trimmed) return;
    const isVideo = /\.(mp4|mov|webm)(\?.*)?$/i.test(trimmed);
    setMediaItems((prev) => [
      ...prev,
      { url: trimmed, caption: trimmed.split("/").pop()?.split("?")[0] || "Media", type: isVideo ? "video" : "image" },
    ]);
    setManualMediaUrl("");
  }

  // Comment Reply State
  const [replyInputs, setReplyInputs] = useState<Record<string, string>>({});
  const [replying, setReplying] = useState<Record<string, boolean>>({});

  function formatMoney(amount: number) {
    return `${project.currency === "KES" ? "KES" : "$"} ${amount.toLocaleString()}`;
  }

  function formatDate(dVal: any) {
    if (!dVal) return "N/A";
    return new Date(dVal).toLocaleDateString("en-US", { year: "numeric", month: "short", day: "numeric" });
  }

  async function handleSaveProjectEdit(e: React.FormEvent) {
    e.preventDefault();
    setEditLoading(true);

    try {
      const res = await patchJson<{ success: boolean; project?: any; error?: string }>('/admin/diaspora-projects/' + project.id, {
        title: editTitle,
        clientName: editClientName,
        clientEmail: editClientEmail,
        totalCost: Number(editTotalCost) || 0,
        spentAmount: Number(editSpentAmount) || 0,
        status: editStatus,
        agreedCompletion: editAgreedCompletion || null,
        planDetails: editPlanDetails,
      });

      if (res.success && res.project) {
        setProject((prev: any) => ({ ...prev, ...res.project }));
        alert("Project details updated successfully!");
      } else {
        alert(res.error || "Failed to update project details");
      }
    } catch (error) {
      console.error(error);
      alert("Failed to update project details. Please try again.");
    } finally {
      setEditLoading(false);
    }
  }

  // Upload image/media file handler using Cloudflare R2 /api/upload
  async function handleFileUpload(e: React.ChangeEvent<HTMLInputElement>, isMedia: boolean) {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    setMediaUploading(true);
    for (let i = 0; i < files.length; i++) {
      const file = files[i];
      const formData = new FormData();
      formData.append("file", file);

      try {
        const res = await fetch("/admin/diaspora-upload", {
          method: "POST",
          headers: {
            Accept: "application/json",
            "X-Requested-With": "XMLHttpRequest",
            "X-CSRF-TOKEN": document.querySelector('meta[name="csrf-token"]')?.getAttribute("content") || "",
          },
          body: formData,
        });

        const data = await res.json();
        if (data.url) {
          if (isMedia) {
            const isVideo = file.type.startsWith("video/");
            setMediaItems((prev) => [
              ...prev,
              { url: data.url, caption: file.name.replace(/\.[^/.]+$/, ""), type: isVideo ? "video" : "image" },
            ]);
          } else {
            setFinancialDocs((prev) => [...prev, { name: file.name, url: data.url }]);
          }
        }
      } catch (err) {
        console.error("File upload error:", err);
      }
    }
    setMediaUploading(false);
  }

  async function handleCreateWeeklyUpdate(e: React.FormEvent) {
    e.preventDefault();
    setUpdateLoading(true);

    try {
      const res = await postJson<{ success: boolean; update?: any; error?: string }>('/admin/diaspora-projects/' + project.id + '/updates', {
        weekTitle,
        updateDate,
        stageName,
        progressPercent: Number(progressPercent) || 0,
        summary,
        spentThisUpdate: spentThisUpdate ? Number(spentThisUpdate) : undefined,
        mediaGallery: mediaItems,
        financialDocs,
      });

      if (res.success && res.update) {
        const newUpdate = { ...res.update, comments: [] };
        setProject((prev: any) => {
          const newSpent = spentThisUpdate ? prev.spentAmount + Number(spentThisUpdate) : prev.spentAmount;
          return {
            ...prev,
            spentAmount: newSpent,
            weeklyUpdates: [newUpdate, ...prev.weeklyUpdates],
          };
        });

        setWeekTitle("");
        setSummary("");
        setSpentThisUpdate("");
        setMediaItems([]);
        setFinancialDocs([]);
        setShowAddUpdateModal(false);
      } else {
        alert(res.error || "Failed to publish weekly update");
      }
    } catch (error) {
      console.error(error);
      alert("Failed to publish weekly update. Please try again.");
    } finally {
      setUpdateLoading(false);
    }
  }

  async function handleDeleteUpdate(updateId: string) {
    if (!confirm("Are you sure you want to delete this weekly update?")) return;

    try {
      const res = await deleteJson<{ success: boolean; error?: string }>('/admin/diaspora-updates/' + updateId);
      if (res.success) {
        setProject((prev: any) => ({
          ...prev,
          weeklyUpdates: prev.weeklyUpdates.filter((u: any) => u.id !== updateId),
        }));
      } else {
        alert(res.error || "Failed to delete update");
      }
    } catch (error) {
      console.error(error);
      alert("Failed to delete update. Please try again.");
    }
  }

  async function handleAdminReply(updateId: string) {
    const text = replyInputs[updateId]?.trim();
    if (!text) return;

    setReplying((prev) => ({ ...prev, [updateId]: true }));

    try {
      const res = await postJson<{ success: boolean; comment?: any; error?: string }>('/admin/diaspora-projects/' + project.id + '/updates/' + updateId + '/comments', { content: text });

      if (res.success && res.comment) {
        setProject((prev: any) => ({
          ...prev,
          weeklyUpdates: prev.weeklyUpdates.map((u: any) =>
            u.id === updateId ? { ...u, comments: [...u.comments, res.comment] } : u
          ),
        }));
        setReplyInputs((prev) => ({ ...prev, [updateId]: "" }));
      } else {
        alert(res.error || "Failed to post reply");
      }
    } catch (error) {
      console.error(error);
      alert("Failed to post reply. Please try again.");
    } finally {
      setReplying((prev) => ({ ...prev, [updateId]: false }));
    }
  }

  return (
    <AdminLayout>
      <div className="space-y-8 font-body pb-16">
      {/* Top Banner */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 bg-[#121A2D] text-white p-6 rounded-2xl border border-gray-800 shadow-md">
        <div>
          <div className="flex items-center gap-3">
            <Link
              href="/admin/diaspora-projects"
              className="text-xs font-semibold text-[#D2B896] hover:underline flex items-center gap-1"
            >
              <ArrowLeft className="w-3.5 h-3.5" /> Diaspora Projects
            </Link>
            <span className="text-gray-500">•</span>
            <span className="font-mono text-xs font-bold text-[#D2B896] bg-[#D2B896]/10 px-2.5 py-0.5 rounded border border-[#D2B896]/30">
              Access Code: #{project.accessCode}
            </span>
          </div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-white mt-2">
            {project.title}
          </h1>
          <p className="text-xs text-gray-400 mt-1">
            Client: <strong className="text-gray-200">{project.clientName}</strong> ({project.clientEmail}) • {project.location}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <a
            href={`/diaspora/portal/${project.accessCode}?email=${encodeURIComponent(project.clientEmail)}`}
            target="_blank"
            rel="noreferrer"
            className="px-4 py-2.5 rounded-xl bg-white/10 text-white font-semibold text-xs hover:bg-white/20 transition-colors flex items-center gap-2 border border-white/10"
          >
            <Eye className="w-4 h-4 text-[#D2B896]" />
            <span>Preview Client Portal</span>
          </a>

          <button
            onClick={() => setShowAddUpdateModal(true)}
            className="px-5 py-2.5 rounded-xl bg-[#D2B896] text-[#121A2D] font-bold text-xs hover:bg-[#e4cbaa] transition-colors shadow-md flex items-center gap-2 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Publish Weekly Update</span>
          </button>
        </div>
      </div>

      {/* Financial Quick Cards */}
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="bg-white p-5 rounded-2xl border border-gray-200 shadow-sm">
          <span className="font-mono text-[11px] text-gray-500 uppercase font-bold block mb-1">
            Total Contract Budget
          </span>
          <p className="font-display text-xl font-bold text-gray-900">{formatMoney(project.totalCost)}</p>
        </div>
        <div className="bg-emerald-50/60 p-5 rounded-2xl border border-emerald-200 shadow-sm">
          <span className="font-mono text-[11px] text-emerald-700 uppercase font-bold block mb-1">
            Spent / Disbursed
          </span>
          <p className="font-display text-xl font-bold text-emerald-800">{formatMoney(effectiveSpent)}</p>
        </div>
        <div className="bg-amber-50/60 p-5 rounded-2xl border border-amber-200 shadow-sm">
          <span className="font-mono text-[11px] text-amber-800 uppercase font-bold block mb-1">
            Remaining Balance
          </span>
          <p className="font-display text-xl font-bold text-amber-900">
            {formatMoney(Math.max(0, project.totalCost - effectiveSpent))}
          </p>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="flex border-b border-gray-200 gap-2">
        <button
          onClick={() => setActiveTab("updates")}
          className={`px-5 py-3 text-xs font-bold transition-all border-b-2 cursor-pointer ${
            activeTab === "updates"
              ? "border-[#121A2D] text-[#121A2D]"
              : "border-transparent text-gray-500 hover:text-gray-900"
          }`}
        >
          Weekly Updates ({project.weeklyUpdates.length})
        </button>

        <button
          onClick={() => setActiveTab("comments")}
          className={`px-5 py-3 text-xs font-bold transition-all border-b-2 cursor-pointer ${
            activeTab === "comments"
              ? "border-[#121A2D] text-[#121A2D]"
              : "border-transparent text-gray-500 hover:text-gray-900"
          }`}
        >
          Client Comments &amp; Q&amp;A
        </button>

        <button
          onClick={() => setActiveTab("edit")}
          className={`px-5 py-3 text-xs font-bold transition-all border-b-2 cursor-pointer ${
            activeTab === "edit"
              ? "border-[#121A2D] text-[#121A2D]"
              : "border-transparent text-gray-500 hover:text-gray-900"
          }`}
        >
          Edit Project Settings
        </button>
      </div>

      {/* TAB 1: WEEKLY UPDATES MANAGER */}
      {activeTab === "updates" && (
        <div className="space-y-6">
          {project.weeklyUpdates.length === 0 ? (
            <div className="bg-white p-12 rounded-2xl border border-gray-200 text-center">
              <Clock className="w-10 h-10 text-gray-300 mx-auto mb-3" />
              <h3 className="font-display text-lg font-bold text-gray-800">No Weekly Updates Published Yet</h3>
              <p className="text-xs text-gray-500 mt-1">Click "Publish Weekly Update" to add photos, progress summaries, and financial reports.</p>
            </div>
          ) : (
            project.weeklyUpdates.map((update: any) => {
              const updateMedia = Array.isArray(update.mediaGallery) ? update.mediaGallery : [];
              const updateDocs = Array.isArray(update.financialDocs) ? update.financialDocs : [];

              return (
                <div key={update.id} className="bg-white rounded-2xl border border-gray-200 p-6 shadow-sm space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-gray-100">
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <span className="font-mono text-[10px] uppercase font-bold bg-[#121A2D] text-[#D2B896] px-2.5 py-0.5 rounded">
                          {update.stageName || "Update"}
                        </span>
                        <span className="font-mono text-xs text-gray-500 flex items-center gap-1">
                          <Calendar className="w-3 h-3" />
                          {formatDate(update.updateDate)}
                        </span>
                      </div>
                      <h3 className="font-display text-xl font-bold text-gray-900">{update.weekTitle}</h3>
                    </div>

                    <div className="flex items-center gap-4">
                      <div className="text-right">
                        <span className="text-[10px] text-gray-500 uppercase font-mono block">Progress</span>
                        <span className="font-mono text-base font-bold text-[#121A2D]">{update.progressPercent}%</span>
                      </div>

                      <button
                        onClick={() => handleDeleteUpdate(update.id)}
                        className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors cursor-pointer"
                        title="Delete Update"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  <p className="text-xs text-gray-700 leading-relaxed whitespace-pre-line">{update.summary}</p>

                  {update.spentThisUpdate && update.spentThisUpdate > 0 && (
                    <div className="inline-flex items-center gap-2 bg-emerald-50 text-emerald-800 border border-emerald-200 px-3 py-1.5 rounded-lg text-xs font-mono">
                      <DollarSign className="w-3.5 h-3.5 text-emerald-600" />
                      <span>Spent this week: {formatMoney(update.spentThisUpdate)}</span>
                    </div>
                  )}

                  {/* Media Grid */}
                  {updateMedia.length > 0 && (
                    <div className="pt-2">
                      <h4 className="font-mono text-[11px] uppercase text-gray-500 font-bold mb-2">Media Files ({updateMedia.length})</h4>
                      <div className="grid gap-3 grid-cols-3 sm:grid-cols-6">
                        {updateMedia.map((m: any, idx: number) => (
                          <a
                            key={idx}
                            href={m.url}
                            target="_blank"
                            rel="noreferrer"
                            className="aspect-[4/3] rounded-lg overflow-hidden border border-gray-200 bg-gray-900 relative group"
                          >
                            {m.type === "video" ? (
                              <div className="w-full h-full flex items-center justify-center text-white">
                                <Video className="w-6 h-6 text-[#D2B896]" />
                              </div>
                            ) : (
                              <img src={m.url} alt="Media" className="w-full h-full object-cover group-hover:scale-105 transition-transform" />
                            )}
                          </a>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Financial Attachments */}
                  {updateDocs.length > 0 && (
                    <div className="pt-2">
                      <h4 className="font-mono text-[11px] uppercase text-gray-500 font-bold mb-2">Financial Documents</h4>
                      <div className="flex flex-wrap gap-2">
                        {updateDocs.map((doc: any, idx: number) => (
                          <a
                            key={idx}
                            href={doc.url}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-2 px-3 py-1.5 bg-gray-100 rounded-lg text-xs text-gray-700 hover:bg-gray-200 font-medium"
                          >
                            <FileText className="w-3.5 h-3.5 text-[#121A2D]" />
                            <span>{doc.name || `Attachment #${idx + 1}`}</span>
                          </a>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>
      )}

      {/* TAB 2: CLIENT COMMENTS & REPLIES */}
      {activeTab === "comments" && (
        <div className="space-y-6">
          {project.weeklyUpdates.flatMap((u: any) => u.comments || []).length === 0 ? (
            <div className="bg-white p-12 rounded-2xl border border-gray-200 text-center">
              <MessageSquare className="w-10 h-10 text-gray-300 mx-auto mb-3" />
              <h3 className="font-display text-lg font-bold text-gray-800">No Client Comments Yet</h3>
              <p className="text-xs text-gray-500 mt-1">When the client posts a comment on any weekly report, it will appear here for you to respond.</p>
            </div>
          ) : (
            project.weeklyUpdates.map((update: any) => {
              const comments = update.comments || [];
              if (comments.length === 0) return null;

              return (
                <div key={update.id} className="bg-white rounded-2xl border border-gray-200 p-6 shadow-sm space-y-4">
                  <div className="pb-3 border-b border-gray-100 flex items-center justify-between">
                    <div>
                      <span className="font-mono text-[10px] uppercase font-bold text-gray-400">Target Update:</span>
                      <h4 className="font-display text-base font-bold text-gray-900">{update.weekTitle}</h4>
                    </div>
                    <span className="font-mono text-xs text-gray-500">{comments.length} comments</span>
                  </div>

                  <div className="space-y-3">
                    {comments.map((c: any) => (
                      <div
                        key={c.id}
                        className={`p-4 rounded-xl text-xs border ${
                          c.authorRole === "ADMIN"
                            ? "bg-amber-50/70 border-amber-200 ml-6"
                            : "bg-gray-50 border-gray-200"
                        }`}
                      >
                        <div className="flex items-center justify-between mb-1">
                          <span className={`font-bold ${c.authorRole === "ADMIN" ? "text-[#121A2D]" : "text-gray-900"}`}>
                            {c.authorRole === "ADMIN" ? "🏗️ Kwings Team Reply" : `👤 ${c.authorName}`}
                          </span>
                          <span className="text-[10px] text-gray-400 font-mono">{formatDate(c.createdAt)}</span>
                        </div>
                        <p className="text-gray-700 leading-relaxed whitespace-pre-line">{c.content}</p>
                      </div>
                    ))}
                  </div>

                  {/* Reply Input */}
                  <div className="pt-2 flex items-center gap-2">
                    <input
                      type="text"
                      placeholder="Type admin response to client..."
                      value={replyInputs[update.id] || ""}
                      onChange={(e) => setReplyInputs((prev) => ({ ...prev, [update.id]: e.target.value }))}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") handleAdminReply(update.id);
                      }}
                      className="flex-1 px-4 py-2.5 border border-gray-300 rounded-xl text-xs outline-none focus:border-[#D2B896]"
                    />
                    <button
                      onClick={() => handleAdminReply(update.id)}
                      disabled={replying[update.id] || !replyInputs[update.id]?.trim()}
                      className="px-5 py-2.5 bg-[#121A2D] text-[#D2B896] rounded-xl text-xs font-bold hover:bg-gray-800 transition-colors flex items-center gap-1.5 disabled:opacity-40 cursor-pointer"
                    >
                      <Send className="w-3.5 h-3.5" />
                      <span>{replying[update.id] ? "Sending..." : "Reply"}</span>
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>
      )}

      {/* TAB 3: EDIT PROJECT SETTINGS */}
      {activeTab === "edit" && (
        <div className="bg-white rounded-2xl border border-gray-200 p-6 sm:p-8 shadow-sm">
          <h3 className="font-display text-xl font-bold text-gray-900 mb-6">Edit Project Information</h3>

          <form onSubmit={handleSaveProjectEdit} className="space-y-6">
            <div className="grid gap-6 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-bold text-gray-700 uppercase mb-2">Project Title</label>
                <input
                  type="text"
                  required
                  value={editTitle}
                  onChange={(e) => setEditTitle(e.target.value)}
                  className="w-full px-4 py-3 border border-gray-300 rounded-xl text-sm outline-none focus:border-[#D2B896]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-700 uppercase mb-2">Status</label>
                <select
                  value={editStatus}
                  onChange={(e) => setEditStatus(e.target.value)}
                  className="w-full px-4 py-3 border border-gray-300 rounded-xl text-sm outline-none focus:border-[#D2B896] cursor-pointer"
                >
                  <option value="Active">Active</option>
                  <option value="Completed">Completed</option>
                  <option value="On Hold">On Hold</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-700 uppercase mb-2">Client Name</label>
                <input
                  type="text"
                  required
                  value={editClientName}
                  onChange={(e) => setEditClientName(e.target.value)}
                  className="w-full px-4 py-3 border border-gray-300 rounded-xl text-sm outline-none focus:border-[#D2B896]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-700 uppercase mb-2">Client Email</label>
                <input
                  type="email"
                  required
                  value={editClientEmail}
                  onChange={(e) => setEditClientEmail(e.target.value)}
                  className="w-full px-4 py-3 border border-gray-300 rounded-xl text-sm outline-none focus:border-[#D2B896]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-700 uppercase mb-2">Total Contract Budget</label>
                <input
                  type="number"
                  required
                  value={editTotalCost}
                  onChange={(e) => setEditTotalCost(e.target.value)}
                  className="w-full px-4 py-3 border border-gray-300 rounded-xl text-sm outline-none focus:border-[#D2B896]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-700 uppercase mb-2">Total Spent Amount</label>
                <input
                  type="number"
                  required
                  value={editSpentAmount}
                  onChange={(e) => setEditSpentAmount(e.target.value)}
                  className="w-full px-4 py-3 border border-gray-300 rounded-xl text-sm outline-none focus:border-[#D2B896]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-700 uppercase mb-2">Agreed Completion Target</label>
                <input
                  type="date"
                  value={editAgreedCompletion}
                  onChange={(e) => setEditAgreedCompletion(e.target.value)}
                  className="w-full px-4 py-3 border border-gray-300 rounded-xl text-sm outline-none focus:border-[#D2B896]"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-gray-700 uppercase mb-2">Architectural Plan Scope</label>
              <textarea
                rows={4}
                value={editPlanDetails}
                onChange={(e) => setEditPlanDetails(e.target.value)}
                className="w-full px-4 py-3 border border-gray-300 rounded-xl text-sm outline-none focus:border-[#D2B896] resize-none"
              />
            </div>

            <button
              type="submit"
              disabled={editLoading}
              className="px-8 py-3 bg-[#121A2D] text-[#D2B896] rounded-xl font-bold text-xs hover:bg-gray-800 transition-colors flex items-center gap-2 cursor-pointer disabled:opacity-50"
            >
              <Save className="w-4 h-4" />
              <span>{editLoading ? "Saving Changes..." : "Save Project Settings"}</span>
            </button>
          </form>
        </div>
      )}

      {/* PUBLISH WEEKLY UPDATE MODAL */}
      {showAddUpdateModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-2xl border border-gray-200 max-w-2xl w-full p-6 sm:p-8 shadow-2xl space-y-6 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-4 border-b border-gray-200">
              <h3 className="font-display text-xl font-bold text-gray-900">Publish Weekly Update</h3>
              <button
                onClick={() => setShowAddUpdateModal(false)}
                className="text-gray-400 hover:text-gray-600 font-bold text-sm"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleCreateWeeklyUpdate} className="space-y-6">
              <div>
                <label className="block text-xs font-bold text-gray-700 uppercase mb-2">
                  Weekly Update Title *
                </label>
                <input
                  type="text"
                  required
                  value={weekTitle}
                  onChange={(e) => setWeekTitle(e.target.value)}
                  placeholder="e.g. Week 12: Second Floor Slab Pouring & Electrical Rough-in"
                  className="w-full px-4 py-3 border border-gray-300 rounded-xl text-sm outline-none focus:border-[#D2B896]"
                />
              </div>

              <div className="grid gap-4 sm:grid-cols-3">
                <div>
                  <label className="block text-xs font-bold text-gray-700 uppercase mb-2">Update Date</label>
                  <input
                    type="date"
                    required
                    value={updateDate}
                    onChange={(e) => setUpdateDate(e.target.value)}
                    className="w-full px-3 py-2.5 border border-gray-300 rounded-xl text-xs outline-none focus:border-[#D2B896]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-700 uppercase mb-2">Stage Phase</label>
                  <input
                    type="text"
                    required
                    value={stageName}
                    onChange={(e) => setStageName(e.target.value)}
                    placeholder="e.g. Slab Pouring"
                    className="w-full px-3 py-2.5 border border-gray-300 rounded-xl text-xs outline-none focus:border-[#D2B896]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-700 uppercase mb-2">Overall Progress %</label>
                  <input
                    type="number"
                    min="0"
                    max="100"
                    required
                    value={progressPercent}
                    onChange={(e) => setProgressPercent(e.target.value)}
                    placeholder="e.g. 35"
                    className="w-full px-3 py-2.5 border border-gray-300 rounded-xl text-xs outline-none focus:border-[#D2B896]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-700 uppercase mb-2">
                  Weekly Progress Summary Report *
                </label>
                <textarea
                  rows={4}
                  required
                  value={summary}
                  onChange={(e) => setSummary(e.target.value)}
                  placeholder="Detailed explanation of work completed this week, materials installed, concrete testing results, and upcoming tasks for next week..."
                  className="w-full px-4 py-3 border border-gray-300 rounded-xl text-sm outline-none focus:border-[#D2B896] resize-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-700 uppercase mb-2">
                  Expenditure Disbursed This Week ({project.currency})
                </label>
                <input
                  type="number"
                  min="0"
                  step="any"
                  value={spentThisUpdate}
                  onChange={(e) => setSpentThisUpdate(e.target.value)}
                  placeholder="e.g. 5000 (leave empty if no payment released)"
                  className="w-full px-4 py-3 border border-gray-300 rounded-xl text-sm outline-none focus:border-[#D2B896]"
                />
              </div>

              {/* Upload Media (Photos / Videos) */}
              <div className="p-4 bg-gray-50 rounded-xl border border-gray-200 space-y-3">
                <div className="flex items-center justify-between">
                  <label className="block text-xs font-bold text-gray-700 uppercase">
                    Upload Photos &amp; Video Clips
                  </label>
                  {mediaUploading && <span className="text-xs text-[#121A2D] font-bold animate-pulse">Uploading file...</span>}
                </div>

                <input
                  type="file"
                  multiple
                  accept="image/*,video/*"
                  onChange={(e) => handleFileUpload(e, true)}
                  className="block w-full text-xs text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-xs file:font-semibold file:bg-[#121A2D] file:text-[#D2B896] hover:file:bg-gray-800 cursor-pointer"
                />

                <div className="flex gap-2">
                  <input
                    type="url"
                    value={manualMediaUrl}
                    onChange={(e) => setManualMediaUrl(e.target.value)}
                    placeholder="Or paste photo/video URL (https://...)"
                    className="flex-1 px-3 py-1.5 border border-gray-300 rounded-lg text-xs outline-none focus:border-[#D2B896] bg-white"
                  />
                  <button
                    type="button"
                    onClick={handleAddMediaUrl}
                    disabled={!manualMediaUrl.trim()}
                    className="px-3 py-1.5 bg-white border border-gray-300 rounded-lg text-xs font-semibold text-gray-700 hover:bg-gray-100 disabled:opacity-50 cursor-pointer"
                  >
                    Add URL
                  </button>
                </div>

                {mediaItems.length > 0 && (
                  <div className="flex flex-wrap gap-2 pt-2">
                    {mediaItems.map((m, idx) => (
                      <div key={idx} className="flex items-center gap-1.5 px-3 py-1 bg-white border border-gray-300 rounded-lg text-[11px]">
                        <span>{m.type === "video" ? "🎥" : "📷"} {m.caption || `File #${idx + 1}`}</span>
                        <button
                          type="button"
                          onClick={() => setMediaItems(mediaItems.filter((_, i) => i !== idx))}
                          className="text-red-600 font-bold ml-1"
                        >
                          ✕
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Upload Financial Attachments */}
              <div className="p-4 bg-gray-50 rounded-xl border border-gray-200 space-y-3">
                <label className="block text-xs font-bold text-gray-700 uppercase">
                  Upload Financial Documents (Invoices / Receipts / Certificates)
                </label>
                <input
                  type="file"
                  multiple
                  accept=".pdf,.doc,.docx,image/*"
                  onChange={(e) => handleFileUpload(e, false)}
                  className="block w-full text-xs text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-xs file:font-semibold file:bg-[#121A2D] file:text-[#D2B896] hover:file:bg-gray-800 cursor-pointer"
                />

                {financialDocs.length > 0 && (
                  <div className="flex flex-wrap gap-2 pt-2">
                    {financialDocs.map((d, idx) => (
                      <div key={idx} className="flex items-center gap-1.5 px-3 py-1 bg-white border border-gray-300 rounded-lg text-[11px]">
                        <span>📄 {d.name}</span>
                        <button
                          type="button"
                          onClick={() => setFinancialDocs(financialDocs.filter((_, i) => i !== idx))}
                          className="text-red-600 font-bold ml-1"
                        >
                          ✕
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="pt-4 border-t border-gray-200 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setShowAddUpdateModal(false)}
                  className="px-5 py-2.5 border border-gray-300 text-gray-700 rounded-xl text-xs font-bold hover:bg-gray-100"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={updateLoading || mediaUploading}
                  className="px-6 py-2.5 bg-[#121A2D] text-[#D2B896] rounded-xl text-xs font-bold hover:bg-gray-800 flex items-center gap-2 disabled:opacity-50 cursor-pointer"
                >
                  {updateLoading ? "Publishing Update..." : "Publish Weekly Update"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
      </div>
    </AdminLayout>
  );
}
