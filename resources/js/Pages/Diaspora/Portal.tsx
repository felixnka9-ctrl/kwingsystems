import { useState } from "react";
import { Link } from "@inertiajs/react";
import BackButton from "../../Components/BackButton";
import PublicLayout from "../../Layouts/PublicLayout";
import { postJson } from "../../lib/http";
import {
  Building2,
  Calendar,
  DollarSign,
  FileText,
  Image as ImageIcon,
  MessageSquare,
  ShieldCheck,
  UserCheck,
  Download,
  ExternalLink,
  CheckCircle2,
  Clock,
  Send,
  AlertCircle,
  Video,
  Layers,
  ChevronRight,
  X,
  HardHat,
  Compass,
  FileCheck
} from "lucide-react";

type Project = {
  id: string;
  accessCode: string;
  clientName: string;
  clientEmail: string;
  title: string;
  location: string;
  category: string;
  totalCost: number;
  spentAmount: number;
  currency: string;
  agreedCompletion: Date | string | null;
  status: string;
  planDetails: string | null;
  designFiles: any;
  teamMembers: any;
  weeklyUpdates: Array<{
    id: string;
    weekTitle: string;
    updateDate: Date | string;
    stageName: string | null;
    progressPercent: number;
    summary: string;
    spentThisUpdate: number | null;
    mediaGallery: any;
    financialDocs: any;
    comments: Array<{
      id: string;
      authorName: string;
      authorRole: string;
      content: string;
      createdAt: Date | string;
    }>;
  }>;
};

export default function DiasporaPortalClient({
  project,
  clientEmail,
}: {
  project: Project;
  clientEmail?: string;
}) {
  const [activeTab, setActiveTab] = useState<"updates" | "gallery" | "financials" | "plans">("updates");
  const [selectedMedia, setSelectedMedia] = useState<{ url: string; caption?: string; type: "image" | "video" } | null>(null);

  // Comments state per update
  const [commentInputs, setCommentInputs] = useState<Record<string, string>>({});
  const [submittingComment, setSubmittingComment] = useState<Record<string, boolean>>({});
  const [localComments, setLocalComments] = useState<Record<string, any[]>>(() => {
    const initial: Record<string, any[]> = {};
    project.weeklyUpdates.forEach((u) => {
      initial[u.id] = u.comments || [];
    });
    return initial;
  });

  const sumWeeklySpent = project.weeklyUpdates.reduce(
    (acc, u) => acc + (u.spentThisUpdate ? Number(u.spentThisUpdate) : 0),
    0
  );
  const effectiveSpent = Math.max(project.spentAmount || 0, sumWeeklySpent);
  const remainingBalance = Math.max(0, project.totalCost - effectiveSpent);

  // Latest weekly update
  const latestUpdate = project.weeklyUpdates[0] || null;
  const overallProgress = latestUpdate ? latestUpdate.progressPercent : 0;

  function formatMoney(amount: number) {
    return `${project.currency === "KES" ? "KES" : "$"} ${amount.toLocaleString(undefined, {
      minimumFractionDigits: 0,
      maximumFractionDigits: 2,
    })}`;
  }

  function formatDate(dateVal: Date | string | null) {
    if (!dateVal) return "N/A";
    return new Date(dateVal).toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  }

  async function handlePostComment(updateId: string) {
    const content = commentInputs[updateId]?.trim();
    if (!content) return;

    setSubmittingComment((prev) => ({ ...prev, [updateId]: true }));
    const authorName = project.clientName || "Client";

    try {
      const res = await postJson<{ success: boolean; comment?: any; error?: string }>(`/diaspora/portal/${project.accessCode}/comments`, { update_id: updateId, author_name: authorName, content });

      if (res.success && res.comment) {
        setLocalComments((prev) => ({
          ...prev,
          [updateId]: [...(prev[updateId] || []), res.comment],
        }));
        setCommentInputs((prev) => ({ ...prev, [updateId]: "" }));
      } else {
        alert(res.error || "Failed to post comment");
      }
    } catch (error) {
      console.error(error);
      alert("Failed to post comment. Please try again.");
    } finally {
      setSubmittingComment((prev) => ({ ...prev, [updateId]: false }));
    }
  }

  // All media gallery combined
  const allMedia: Array<{ url: string; caption?: string; type: "image" | "video"; weekTitle: string }> = [];
  project.weeklyUpdates.forEach((u) => {
    if (Array.isArray(u.mediaGallery)) {
      u.mediaGallery.forEach((m: any) => {
        allMedia.push({
          url: m.url,
          caption: m.caption,
          type: m.type || "image",
          weekTitle: u.weekTitle,
        });
      });
    }
  });

  return (
    <PublicLayout>
      <div className="min-h-screen bg-[#0F1626] text-warm-white font-body pb-24">
      {/* Lightbox Modal */}
      {selectedMedia && (
        <div className="fixed inset-0 z-50 bg-black/90 backdrop-blur-md flex items-center justify-center p-4 sm:p-8">
          <button
            onClick={() => setSelectedMedia(null)}
            className="absolute top-6 right-6 p-3 rounded-full bg-white/10 text-white hover:bg-white/20 transition-colors"
          >
            <X className="w-6 h-6" />
          </button>
          <div className="max-w-5xl max-h-[85vh] overflow-hidden rounded-2xl border border-sand/30 bg-charcoal p-4 text-center">
            {selectedMedia.type === "video" ? (
              <video src={selectedMedia.url} controls autoPlay className="max-h-[75vh] w-auto mx-auto rounded-lg" />
            ) : (
              <img src={selectedMedia.url} alt={selectedMedia.caption || "Progress media"} className="max-h-[75vh] w-auto mx-auto rounded-lg object-contain" />
            )}
            {selectedMedia.caption && (
              <p className="mt-3 text-sm text-sand font-body">{selectedMedia.caption}</p>
            )}
          </div>
        </div>
      )}

      {/* Top Banner Header */}
      <header className="border-b border-sand/20 bg-deep-navy/80 sticky top-0 z-30 backdrop-blur-xl">
        <div className="mx-auto max-w-[1440px] px-6 lg:px-12 py-4 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <BackButton href="/diaspora#client-updates" label="Back to Diaspora" variant="white" />
            <div className="h-6 w-px bg-sand/20 hidden sm:block" />
            <span className="font-mono text-xs font-semibold uppercase tracking-wider text-sand bg-sand/10 px-3 py-1 rounded-full border border-sand/30">
              Project Access ID: #{project.accessCode}
            </span>
          </div>

          <div className="flex items-center gap-3">
            <span className="font-body text-xs text-pale-sand">Client:</span>
            <span className="font-body text-xs font-semibold text-warm-white bg-charcoal px-3 py-1 rounded-lg border border-sand/20">
              {project.clientName} ({project.clientEmail})
            </span>
            <span
              className={`text-xs font-semibold uppercase px-3 py-1 rounded-full font-mono ${
                project.status === "Completed"
                  ? "bg-emerald-500/20 text-emerald-300 border border-emerald-500/40"
                  : project.status === "On Hold"
                  ? "bg-amber-500/20 text-amber-300 border border-amber-500/40"
                  : "bg-sand/20 text-sand border border-sand/40"
              }`}
            >
              ● {project.status}
            </span>
          </div>
        </div>
      </header>

      {/* Hero Section of Client Portal */}
      <section className="relative overflow-hidden bg-gradient-to-b from-[#121A2D] to-[#0F1626] border-b border-sand/20 py-12 px-6 lg:px-12">
        <div className="mx-auto max-w-[1440px]">
          <div className="grid gap-8 lg:grid-cols-12 items-center">
            <div className="lg:col-span-8">
              <span className="font-mono text-xs font-semibold uppercase tracking-[0.18em] text-sand block mb-2">
                Diaspora Remote Project Dashboard
              </span>
              <h1 className="font-display text-3xl sm:text-5xl font-semibold text-warm-white leading-tight">
                {project.title}
              </h1>
              <p className="font-body text-base text-pale-sand mt-2 flex items-center gap-2">
                <Building2 className="w-4 h-4 text-sand shrink-0" />
                <span>{project.location} • Category: {project.category}</span>
              </p>

              {/* Agreed Completion & Timeline */}
              <div className="mt-6 flex flex-wrap items-center gap-6">
                <div className="flex items-center gap-2.5 bg-charcoal/80 px-4 py-2.5 rounded-xl border border-sand/20">
                  <Calendar className="w-4 h-4 text-sand" />
                  <div>
                    <span className="text-[10px] uppercase font-mono text-pale-sand/70 block">Target Completion</span>
                    <span className="text-xs font-semibold text-warm-white">{formatDate(project.agreedCompletion)}</span>
                  </div>
                </div>

                <div className="flex items-center gap-2.5 bg-charcoal/80 px-4 py-2.5 rounded-xl border border-sand/20">
                  <Clock className="w-4 h-4 text-sand" />
                  <div>
                    <span className="text-[10px] uppercase font-mono text-pale-sand/70 block">Total Updates Filed</span>
                    <span className="text-xs font-semibold text-warm-white">{project.weeklyUpdates.length} Reports</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Overall Progress Dial Card */}
            <div className="lg:col-span-4 rounded-3xl border border-sand/30 bg-charcoal/90 p-6 shadow-2xl backdrop-blur-md">
              <div className="flex items-center justify-between mb-4">
                <span className="font-mono text-xs font-semibold uppercase text-sand">Project Progress</span>
                <span className="font-mono text-2xl font-bold text-sand">{overallProgress}%</span>
              </div>
              <div className="w-full bg-deep-navy rounded-full h-3 overflow-hidden border border-sand/20">
                <div
                  className="bg-gradient-to-r from-sand via-[#E6CA9D] to-emerald-400 h-full rounded-full transition-all duration-1000"
                  style={{ width: `${overallProgress}%` }}
                />
              </div>
              <p className="font-body text-xs text-pale-sand mt-3 flex items-center justify-between">
                <span>Current Stage:</span>
                <span className="font-semibold text-warm-white">{latestUpdate?.stageName || "Initial Mobilization"}</span>
              </p>
            </div>
          </div>

          {/* Financial Cards Grid */}
          <div className="grid gap-4 sm:grid-cols-3 mt-10">
            <div className="rounded-2xl border border-sand/20 bg-charcoal/70 p-6 shadow-md">
              <span className="font-mono text-[11px] uppercase tracking-wider text-sand block mb-1">
                Total Contract Cost
              </span>
              <p className="font-display text-2xl font-bold text-warm-white">{formatMoney(project.totalCost)}</p>
              <p className="font-body text-xs text-pale-sand/70 mt-1">Guaranteed Fixed BoQ Amount</p>
            </div>

            <div className="rounded-2xl border border-emerald-500/30 bg-emerald-950/20 p-6 shadow-md">
              <span className="font-mono text-[11px] uppercase tracking-wider text-emerald-400 block mb-1">
                Spent / Certified Released
              </span>
              <p className="font-display text-2xl font-bold text-emerald-300">{formatMoney(effectiveSpent)}</p>
              <p className="font-body text-xs text-emerald-200/70 mt-1">
                {project.totalCost > 0
                  ? `${Math.round((effectiveSpent / project.totalCost) * 100)}% of total budget`
                  : "0% disbursed"}
              </p>
            </div>

            <div className="rounded-2xl border border-sand/30 bg-sand/10 p-6 shadow-md">
              <span className="font-mono text-[11px] uppercase tracking-wider text-sand block mb-1">
                Remaining Balance
              </span>
              <p className="font-display text-2xl font-bold text-sand">{formatMoney(remainingBalance)}</p>
              <p className="font-body text-xs text-pale-sand/70 mt-1">Tied to pending milestones</p>
            </div>
          </div>
        </div>
      </section>

      {/* Main Content Tabs Container */}
      <section className="mx-auto max-w-[1440px] px-6 lg:px-12 mt-8">
        {/* Navigation Tabs */}
        <div className="flex border-b border-sand/20 overflow-x-auto gap-2 scrollbar-none mb-8">
          <button
            onClick={() => setActiveTab("updates")}
            className={`px-6 py-4 text-sm font-semibold font-body border-b-2 transition-all flex items-center gap-2 whitespace-nowrap cursor-pointer ${
              activeTab === "updates"
                ? "border-sand text-sand bg-sand/10 rounded-t-xl"
                : "border-transparent text-pale-sand hover:text-warm-white"
            }`}
          >
            <FileText className="w-4 h-4" />
            <span>Weekly Reports ({project.weeklyUpdates.length})</span>
          </button>

          <button
            onClick={() => setActiveTab("gallery")}
            className={`px-6 py-4 text-sm font-semibold font-body border-b-2 transition-all flex items-center gap-2 whitespace-nowrap cursor-pointer ${
              activeTab === "gallery"
                ? "border-sand text-sand bg-sand/10 rounded-t-xl"
                : "border-transparent text-pale-sand hover:text-warm-white"
            }`}
          >
            <ImageIcon className="w-4 h-4" />
            <span>Media Gallery ({allMedia.length})</span>
          </button>

          <button
            onClick={() => setActiveTab("financials")}
            className={`px-6 py-4 text-sm font-semibold font-body border-b-2 transition-all flex items-center gap-2 whitespace-nowrap cursor-pointer ${
              activeTab === "financials"
                ? "border-sand text-sand bg-sand/10 rounded-t-xl"
                : "border-transparent text-pale-sand hover:text-warm-white"
            }`}
          >
            <DollarSign className="w-4 h-4" />
            <span>Financial Usage &amp; Documents</span>
          </button>

          <button
            onClick={() => setActiveTab("plans")}
            className={`px-6 py-4 text-sm font-semibold font-body border-b-2 transition-all flex items-center gap-2 whitespace-nowrap cursor-pointer ${
              activeTab === "plans"
                ? "border-sand text-sand bg-sand/10 rounded-t-xl"
                : "border-transparent text-pale-sand hover:text-warm-white"
            }`}
          >
            <Layers className="w-4 h-4" />
            <span>Project Plans &amp; Team</span>
          </button>
        </div>

        {/* TAB 1: WEEKLY REPORTS & UPDATES */}
        {activeTab === "updates" && (
          <div className="space-y-10">
            {project.weeklyUpdates.length === 0 ? (
              <div className="rounded-2xl border border-sand/20 bg-charcoal p-12 text-center text-pale-sand font-body">
                <Clock className="w-12 h-12 text-sand/60 mx-auto mb-3" />
                <h3 className="font-display text-xl font-semibold text-warm-white">No weekly updates published yet.</h3>
                <p className="mt-2 text-sm text-pale-sand">Your engineering team will post the first weekly progress report soon.</p>
              </div>
            ) : (
              project.weeklyUpdates.map((update, idx) => {
                const updateMedia = Array.isArray(update.mediaGallery) ? update.mediaGallery : [];
                const updateFinDocs = Array.isArray(update.financialDocs) ? update.financialDocs : [];
                const comments = localComments[update.id] || [];

                return (
                  <div
                    key={update.id}
                    className="rounded-3xl border border-sand/25 bg-charcoal/90 p-6 sm:p-10 shadow-xl relative overflow-hidden"
                  >
                    {/* Header bar of update */}
                    <div className="flex flex-wrap items-center justify-between gap-4 pb-6 border-b border-sand/20">
                      <div>
                        <div className="flex items-center gap-3 mb-1">
                          <span className="font-mono text-xs text-sand bg-sand/15 px-3 py-1 rounded-full border border-sand/30 uppercase font-bold">
                            {update.stageName || "Construction Update"}
                          </span>
                          <span className="font-mono text-xs text-pale-sand flex items-center gap-1">
                            <Calendar className="w-3.5 h-3.5 text-sand" />
                            {formatDate(update.updateDate)}
                          </span>
                        </div>
                        <h3 className="font-display text-2xl sm:text-3xl font-semibold text-warm-white">
                          {update.weekTitle}
                        </h3>
                      </div>

                      <div className="flex items-center gap-4 bg-deep-navy px-5 py-3 rounded-2xl border border-sand/20">
                        <div className="text-right">
                          <span className="text-[10px] uppercase font-mono text-pale-sand block">Stage Completion</span>
                          <span className="font-mono text-lg font-bold text-sand">{update.progressPercent}%</span>
                        </div>
                      </div>
                    </div>

                    {/* Weekly Summary Content */}
                    <div className="py-6">
                      <h4 className="font-mono text-xs uppercase tracking-wider text-sand mb-2 font-semibold">
                        Weekly Engineering Report Summary
                      </h4>
                      <p className="font-body text-base text-pale-sand leading-relaxed whitespace-pre-line">
                        {update.summary}
                      </p>

                      {update.spentThisUpdate && update.spentThisUpdate > 0 && (
                        <div className="mt-4 inline-flex items-center gap-2 bg-emerald-950/40 border border-emerald-500/30 px-4 py-2 rounded-xl text-emerald-300 font-mono text-xs">
                          <DollarSign className="w-4 h-4 text-emerald-400" />
                          <span>Financial Disbursed This Week: {formatMoney(update.spentThisUpdate)}</span>
                        </div>
                      )}
                    </div>

                    {/* Media Gallery Grid */}
                    {updateMedia.length > 0 && (
                      <div className="pt-4 pb-6 border-t border-sand/15">
                        <h4 className="font-mono text-xs uppercase tracking-wider text-sand mb-3 font-semibold flex items-center gap-2">
                          <ImageIcon className="w-4 h-4" />
                          Site Photos &amp; Video Walkthroughs ({updateMedia.length})
                        </h4>
                        <div className="grid gap-4 grid-cols-2 sm:grid-cols-3 lg:grid-cols-4">
                          {updateMedia.map((m: any, mIdx: number) => (
                            <div
                              key={mIdx}
                              onClick={() => setSelectedMedia(m)}
                              className="group relative aspect-[4/3] rounded-2xl overflow-hidden border border-sand/30 bg-deep-navy cursor-pointer hover:border-sand transition-all"
                            >
                              {m.type === "video" ? (
                                <div className="w-full h-full flex items-center justify-center bg-black/40">
                                  <Video className="w-8 h-8 text-sand group-hover:scale-110 transition-transform" />
                                </div>
                              ) : (
                                <img
                                  src={m.url}
                                  alt={m.caption || "Progress photo"}
                                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                                />
                              )}
                              {m.caption && (
                                <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/90 to-transparent p-2 text-[11px] text-warm-white truncate">
                                  {m.caption}
                                </div>
                              )}
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Financial Documents attachments */}
                    {updateFinDocs.length > 0 && (
                      <div className="py-4 border-t border-sand/15">
                        <h4 className="font-mono text-xs uppercase tracking-wider text-sand mb-3 font-semibold flex items-center gap-2">
                          <FileText className="w-4 h-4" />
                          Attached Invoices &amp; Inspection Certificates
                        </h4>
                        <div className="flex flex-wrap gap-3">
                          {updateFinDocs.map((doc: any, dIdx: number) => (
                            <a
                              key={dIdx}
                              href={doc.url}
                              target="_blank"
                              rel="noreferrer"
                              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-sand/30 bg-deep-navy hover:bg-sand/20 transition-colors text-xs text-warm-white font-medium"
                            >
                              <Download className="w-4 h-4 text-sand" />
                              <span>{doc.name || `Document #${dIdx + 1}`}</span>
                            </a>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Client Comments & Replies Section */}
                    <div className="mt-6 pt-6 border-t border-sand/20 bg-deep-navy/60 rounded-2xl p-6">
                      <h4 className="font-mono text-xs uppercase tracking-wider text-sand mb-4 font-semibold flex items-center gap-2">
                        <MessageSquare className="w-4 h-4 text-sand" />
                        Client Comments &amp; Q&amp;A ({comments.length})
                      </h4>

                      {/* Comment History List */}
                      <div className="space-y-4 mb-6 max-h-80 overflow-y-auto pr-2 scrollbar-thin">
                        {comments.length === 0 ? (
                          <p className="text-xs text-pale-sand/70 italic">No comments yet. Have questions about this update? Leave a message below.</p>
                        ) : (
                          comments.map((c) => (
                            <div
                              key={c.id}
                              className={`p-4 rounded-xl text-xs font-body border ${
                                c.authorRole === "ADMIN"
                                  ? "bg-sand/10 border-sand/40 ml-4 sm:ml-8"
                                  : "bg-charcoal border-sand/20"
                              }`}
                            >
                              <div className="flex items-center justify-between mb-1.5">
                                <span className={`font-semibold ${c.authorRole === "ADMIN" ? "text-sand" : "text-warm-white"}`}>
                                  {c.authorRole === "ADMIN" ? "🏗️ Kwings Engineering Team" : `👤 ${c.authorName}`}
                                </span>
                                <span className="font-mono text-[10px] text-pale-sand/70">
                                  {formatDate(c.createdAt)}
                                </span>
                              </div>
                              <p className="text-pale-sand leading-relaxed whitespace-pre-line">{c.content}</p>
                            </div>
                          ))
                        )}
                      </div>

                      {/* Post Comment Input */}
                      <div className="flex flex-col sm:flex-row items-stretch gap-3">
                        <input
                          type="text"
                          value={commentInputs[update.id] || ""}
                          onChange={(e) =>
                            setCommentInputs((prev) => ({ ...prev, [update.id]: e.target.value }))
                          }
                          onKeyDown={(e) => {
                            if (e.key === "Enter") handlePostComment(update.id);
                          }}
                          placeholder="Type your comment or question regarding this update..."
                          className="flex-1 rounded-xl border border-sand/30 bg-charcoal px-4 py-3 text-xs text-warm-white placeholder-gray-500 outline-none focus:border-sand transition-colors"
                        />
                        <button
                          onClick={() => handlePostComment(update.id)}
                          disabled={submittingComment[update.id] || !commentInputs[update.id]?.trim()}
                          className="px-6 py-3 bg-sand text-deep-navy rounded-xl text-xs font-semibold font-body hover:bg-pale-sand transition-all flex items-center justify-center gap-2 disabled:opacity-40 cursor-pointer"
                        >
                          <Send className="w-3.5 h-3.5 text-deep-navy" />
                          <span>{submittingComment[update.id] ? "Posting..." : "Post Comment"}</span>
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        )}

        {/* TAB 2: MEDIA GALLERY */}
        {activeTab === "gallery" && (
          <div>
            {allMedia.length === 0 ? (
              <div className="rounded-2xl border border-sand/20 bg-charcoal p-12 text-center text-pale-sand font-body">
                <ImageIcon className="w-12 h-12 text-sand/60 mx-auto mb-3" />
                <h3 className="font-display text-xl font-semibold text-warm-white">No media uploaded yet.</h3>
              </div>
            ) : (
              <div className="grid gap-6 grid-cols-2 sm:grid-cols-3 lg:grid-cols-4">
                {allMedia.map((m, idx) => (
                  <div
                    key={idx}
                    onClick={() => setSelectedMedia(m)}
                    className="group relative aspect-[4/3] rounded-2xl overflow-hidden border border-sand/30 bg-charcoal cursor-pointer hover:border-sand transition-all shadow-lg"
                  >
                    {m.type === "video" ? (
                      <div className="w-full h-full flex items-center justify-center bg-black/50">
                        <Video className="w-10 h-10 text-sand group-hover:scale-110 transition-transform" />
                      </div>
                    ) : (
                      <img
                        src={m.url}
                        alt={m.caption || m.weekTitle}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                    )}
                    <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/90 via-black/50 to-transparent p-3">
                      <span className="font-mono text-[10px] text-sand block font-semibold">{m.weekTitle}</span>
                      {m.caption && <span className="font-body text-xs text-warm-white truncate block">{m.caption}</span>}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* TAB 3: FINANCIAL USAGE & DOCUMENTS */}
        {activeTab === "financials" && (
          <div className="space-y-8">
            <div className="rounded-3xl border border-sand/30 bg-charcoal p-8 shadow-xl">
              <h3 className="font-display text-2xl font-semibold text-warm-white mb-6">
                Financial Summary &amp; Milestone Disbursals
              </h3>

              <div className="grid gap-6 sm:grid-cols-3 mb-8 pb-8 border-b border-sand/20">
                <div className="p-4 rounded-xl bg-deep-navy border border-sand/20">
                  <span className="text-xs font-mono text-pale-sand uppercase block">Total Agreed BoQ</span>
                  <span className="text-xl font-bold text-warm-white">{formatMoney(project.totalCost)}</span>
                </div>
                <div className="p-4 rounded-xl bg-emerald-950/30 border border-emerald-500/30">
                  <span className="text-xs font-mono text-emerald-400 uppercase block">Certified &amp; Released</span>
                  <span className="text-xl font-bold text-emerald-300">{formatMoney(project.spentAmount)}</span>
                </div>
                <div className="p-4 rounded-xl bg-sand/10 border border-sand/30">
                  <span className="text-xs font-mono text-sand uppercase block">Remaining Balance</span>
                  <span className="text-xl font-bold text-sand">{formatMoney(remainingBalance)}</span>
                </div>
              </div>

              <h4 className="font-mono text-xs uppercase text-sand font-semibold mb-4">
                Milestone Expenditures Breakdown
              </h4>

              <div className="overflow-x-auto">
                <table className="w-full text-left font-body text-xs">
                  <thead>
                    <tr className="border-b border-sand/20 text-sand font-mono uppercase text-[11px]">
                      <th className="py-3 px-4">Date</th>
                      <th className="py-3 px-4">Milestone Stage</th>
                      <th className="py-3 px-4">Weekly Report</th>
                      <th className="py-3 px-4 text-right">Amount Disbursed</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-sand/10">
                    {project.weeklyUpdates
                      .filter((u) => u.spentThisUpdate && u.spentThisUpdate > 0)
                      .map((u) => (
                        <tr key={u.id} className="hover:bg-deep-navy/50">
                          <td className="py-3 px-4 font-mono text-pale-sand">{formatDate(u.updateDate)}</td>
                          <td className="py-3 px-4 font-semibold text-warm-white">{u.stageName || "Milestone"}</td>
                          <td className="py-3 px-4 text-pale-sand">{u.weekTitle}</td>
                          <td className="py-3 px-4 text-right font-mono font-bold text-emerald-300">
                            {formatMoney(u.spentThisUpdate || 0)}
                          </td>
                        </tr>
                      ))}
                    {project.weeklyUpdates.filter((u) => u.spentThisUpdate && u.spentThisUpdate > 0).length === 0 && (
                      <tr>
                        <td colSpan={4} className="py-6 text-center text-pale-sand/70 italic">
                          No milestone expenditure records filed yet.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* TAB 4: PROJECT PLANS & TEAM */}
        {activeTab === "plans" && (
          <div className="grid gap-8 lg:grid-cols-12">
            {/* Architectural Plans & Specifications */}
            <div className="lg:col-span-7 rounded-3xl border border-sand/30 bg-charcoal p-8 shadow-xl">
              <h3 className="font-display text-2xl font-semibold text-warm-white mb-4 flex items-center gap-2">
                <Compass className="w-6 h-6 text-sand" />
                Architectural Plans &amp; Design Specs
              </h3>

              {project.planDetails ? (
                <p className="font-body text-sm text-pale-sand leading-relaxed whitespace-pre-line mb-6">
                  {project.planDetails}
                </p>
              ) : (
                <p className="font-body text-sm text-pale-sand/70 italic mb-6">
                  Architectural plan details filed under master contract documents.
                </p>
              )}

              {/* Design Files Attachments */}
              {Array.isArray(project.designFiles) && project.designFiles.length > 0 ? (
                <div>
                  <h4 className="font-mono text-xs uppercase text-sand font-semibold mb-3">
                    Download Architectural Blueprints &amp; 3D Renderings
                  </h4>
                  <div className="space-y-3">
                    {project.designFiles.map((file: any, fIdx: number) => (
                      <a
                        key={fIdx}
                        href={file.url}
                        target="_blank"
                        rel="noreferrer"
                        className="flex items-center justify-between p-4 rounded-xl border border-sand/20 bg-deep-navy hover:border-sand transition-colors"
                      >
                        <div className="flex items-center gap-3">
                          <FileCheck className="w-5 h-5 text-sand" />
                          <span className="text-xs font-semibold text-warm-white">{file.name || `Blueprint ${fIdx + 1}`}</span>
                        </div>
                        <Download className="w-4 h-4 text-sand" />
                      </a>
                    ))}
                  </div>
                </div>
              ) : (
                <p className="text-xs text-pale-sand/70 italic">No design attachment files uploaded yet.</p>
              )}
            </div>

            {/* Stakeholders & Team Members */}
            <div className="lg:col-span-5 rounded-3xl border border-sand/30 bg-charcoal p-8 shadow-xl">
              <h3 className="font-display text-2xl font-semibold text-warm-white mb-6 flex items-center gap-2">
                <HardHat className="w-6 h-6 text-sand" />
                Assigned Project Team
              </h3>

              {Array.isArray(project.teamMembers) && project.teamMembers.length > 0 ? (
                <div className="space-y-4">
                  {project.teamMembers.map((member: any, mIdx: number) => (
                    <div key={mIdx} className="p-4 rounded-2xl border border-sand/20 bg-deep-navy flex items-start gap-4">
                      <div className="w-10 h-10 rounded-full bg-sand/15 text-sand font-bold flex items-center justify-center text-sm shrink-0 border border-sand/30">
                        {member.name ? member.name.charAt(0) : "T"}
                      </div>
                      <div>
                        <span className="font-mono text-[10px] text-sand uppercase font-bold tracking-wider block">
                          {member.role || "Team Member"}
                        </span>
                        <h4 className="font-display text-base font-semibold text-warm-white">{member.name}</h4>
                        {member.phone && <p className="font-mono text-xs text-pale-sand mt-0.5">📞 {member.phone}</p>}
                        {member.email && <p className="font-mono text-xs text-pale-sand">✉️ {member.email}</p>}
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="space-y-4">
                  <div className="p-4 rounded-2xl border border-sand/20 bg-deep-navy">
                    <span className="font-mono text-[10px] text-sand uppercase font-bold block">Lead Contractor</span>
                    <h4 className="font-display text-base font-semibold text-warm-white">Kwings Systems Ltd</h4>
                    <p className="font-body text-xs text-pale-sand mt-1">Full Turnkey Design-Build Contractor</p>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
      </section>
      </div>
    </PublicLayout>
  );
}
