import { useState, useRef } from "react";
import { router, usePage } from "@inertiajs/react";
import RobustImageCropper from "./RobustImageCropper";
import InsightsEditor from "./InsightsEditor";
import InsightsRenderer from "./InsightsRenderer";
import { extractHeadings } from "../lib/insights";

const accentPresets = [
  { name: "Crimson", value: "#B23A48" },
  { name: "Amber", value: "#D97706" },
  { name: "Emerald", value: "#059669" },
  { name: "Sapphire", value: "#2563EB" },
  { name: "Plum", value: "#7C3AED" },
  { name: "Charcoal", value: "#1F2937" },
];

type InsightsFormState = {
  title: string;
  slug: string;
  excerpt: string;
  coverImage: string;
  accentColor: string;
  authorName: string;
  authorAvatar: string;
  tags: string;
  status: "DRAFT" | "PUBLISHED";
};

type ViewTab = "edit" | "preview" | "split";

const uploadImage = async (file: File): Promise<string> => {
  const formData = new FormData();
  formData.append("file", file);
  const csrfToken = document.querySelector('meta[name="csrf-token"]')?.getAttribute("content") || "";
  const response = await fetch("/admin/upload", {
    method: "POST",
    headers: { "X-CSRF-TOKEN": csrfToken, Accept: "application/json" },
    body: formData,
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok || !data.url) {
    throw new Error(data.error || data.message || "Image upload failed. Please try again.");
  }
  return data.url;
};

const generateSlug = (value: string) =>
  value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");

export default function InsightsCreateForm({ initialData }: { initialData?: any }) {
  const { props } = usePage<any>();
  const errors = (props.errors || {}) as Record<string, string | string[]>;
  const [formError, setFormError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const [activeTab, setActiveTab] = useState<ViewTab>("edit");
  const [uploadingCover, setUploadingCover] = useState(false);
  const [uploadingAvatar, setUploadingAvatar] = useState(false);
  const coverImageInputRef = useRef<HTMLInputElement>(null);
  const avatarImageInputRef = useRef<HTMLInputElement>(null);

  // Cropper state
  const [showCoverCropper, setShowCoverCropper] = useState(false);
  const [showAvatarCropper, setShowAvatarCropper] = useState(false);
  const [coverImageSource, setCoverImageSource] = useState<string | null>(null);
  const [avatarImageSource, setAvatarImageSource] = useState<string | null>(null);
  const [croppedCoverFile, setCroppedCoverFile] = useState<File | null>(null);
  const [croppedAvatarFile, setCroppedAvatarFile] = useState<File | null>(null);

  const [slugEdited, setSlugEdited] = useState(() => {
    const initialSlug = initialData?.slug || "";
    const generatedSlug = generateSlug(initialData?.title || "");
    return initialSlug !== "" && initialSlug !== generatedSlug;
  });

  const [form, setForm] = useState<InsightsFormState>({
    title: initialData?.title || "",
    slug: initialData?.slug || (initialData?.title ? generateSlug(initialData.title) : ""),
    excerpt: initialData?.excerpt || "",
    coverImage: initialData?.cover_image || initialData?.coverImage || "",
    accentColor: initialData?.accent_color || initialData?.accentColor || "#B23A48",
    authorName: initialData?.author?.name || "Arch. Amina Wanjiku",
    authorAvatar: initialData?.author?.avatar || "",
    tags: initialData?.tags?.map((t: any) => t.name).join(", ") || "Guide, Architecture, Kenya",
    status: (((initialData?.status?.value || initialData?.status) as "DRAFT" | "PUBLISHED")) || "DRAFT",
  });

  const [content, setContent] = useState<any>(initialData?.content || null);

  const handleCoverImageSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (file) {
      const reader = new FileReader();
      reader.onload = () => {
        setCoverImageSource(reader.result as string);
        setShowCoverCropper(true);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleAvatarImageSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (file) {
      const reader = new FileReader();
      reader.onload = () => {
        setAvatarImageSource(reader.result as string);
        setShowAvatarCropper(true);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleCoverCropComplete = (file: File) => {
    setCroppedCoverFile(file);
  };

  const handleAvatarCropComplete = (file: File) => {
    setCroppedAvatarFile(file);
  };

  const handleApplyCoverCrop = async () => {
    if (!croppedCoverFile) return;
    setUploadingCover(true);
    try {
      const url = await uploadImage(croppedCoverFile);
      setForm({ ...form, coverImage: url });
      setShowCoverCropper(false);
      setCoverImageSource(null);
      setCroppedCoverFile(null);
    } catch (error) {
      setFormError(error instanceof Error ? error.message : "Image upload failed.");
    } finally {
      setUploadingCover(false);
    }
  };

  const handleApplyAvatarCrop = async () => {
    if (!croppedAvatarFile) return;
    setUploadingAvatar(true);
    try {
      const url = await uploadImage(croppedAvatarFile);
      setForm({ ...form, authorAvatar: url });
      setShowAvatarCropper(false);
      setAvatarImageSource(null);
      setCroppedAvatarFile(null);
    } catch (error) {
      setFormError(error instanceof Error ? error.message : "Image upload failed.");
    } finally {
      setUploadingAvatar(false);
    }
  };

  const handleCancelCoverCrop = () => {
    setShowCoverCropper(false);
    setCoverImageSource(null);
    setCroppedCoverFile(null);
  };

  const handleCancelAvatarCrop = () => {
    setShowAvatarCropper(false);
    setAvatarImageSource(null);
    setCroppedAvatarFile(null);
  };

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setPending(true);
    setFormError(null);

    const body = {
      title: form.title,
      slug: form.slug || generateSlug(form.title),
      excerpt: form.excerpt || null,
      cover_image: form.coverImage || null,
      accent_color: form.accentColor,
      author_name: form.authorName || "Anonymous",
      author_avatar: form.authorAvatar || null,
      tags: Array.from(new Set(form.tags.split(",").map((tag) => tag.trim()).filter(Boolean))),
      status: form.status,
      content: content || {
        type: "doc",
        content: [{ type: "paragraph", content: [] }],
      },
    };

    const onSuccess = () => {
      setShowSuccess(true);
      window.setTimeout(() => {
        setShowSuccess(false);
        router.visit("/admin/posts");
      }, 1200);
    };
    const onError = (responseErrors: Record<string, string | string[]>) => {
      const firstError = Object.values(responseErrors || {}).flat()[0];
      setFormError(typeof firstError === "string" ? firstError : "Please correct the highlighted fields and try again.");
      setPending(false);
    };

    if (initialData) {
      router.put("/admin/posts/" + initialData.id, body, {
        preserveScroll: true,
        onSuccess,
        onError,
        onFinish: () => setPending(false),
      });
    } else {
      router.post("/admin/posts", body, {
        preserveScroll: true,
        onSuccess,
        onError,
        onFinish: () => setPending(false),
      });
    }
  };

  // Rendered preview headings
  const previewHeadings = extractHeadings(content);
  const tagList = form.tags.split(",").map((t) => t.trim()).filter(Boolean);

  return (
    <div className="mx-auto max-w-7xl font-body">
      {(formError || errors.form) && (
        <div className="mb-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700" role="alert">
          {formError || (Array.isArray(errors.form) ? errors.form[0] : errors.form)}
        </div>
      )}
      {/* Success Popup */}
      {showSuccess && (
        <div className="fixed top-4 right-4 bg-green-500 text-white px-6 py-3 rounded-lg shadow-lg z-50 animate-bounce">
          {initialData ? "Post updated successfully!" : "Post created successfully!"}
        </div>
      )}

      {/* Top Header & Sticky Navigation Bar */}
      <div className="mb-6 rounded-3xl border border-gray-200 bg-white p-6 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4 sticky top-0 z-30 bg-white/95 backdrop-blur-md">
        <div>
          <div className="flex items-center gap-3">
            <h1 className="text-2xl md:text-3xl font-display font-bold text-[#121A2D]">
              {initialData ? "Edit Editorial Page" : "Create New Editorial Page"}
            </h1>
            <span
              className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold text-white"
              style={{ backgroundColor: form.accentColor }}
            >
              {form.status}
            </span>
          </div>
          <p className="mt-0.5 text-xs text-gray-500 font-body">
            Design and publish a premium article. Sticky formatting toolbar, live preview &amp; named link tools active.
          </p>
        </div>

        {/* View Mode Tabs (Edit vs Live Preview vs Split View) */}
        <div className="flex items-center gap-1.5 p-1 bg-gray-100 rounded-2xl border border-gray-200 self-start md:self-auto">
          <button
            type="button"
            onClick={() => setActiveTab("edit")}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all ${
              activeTab === "edit"
                ? "bg-white text-[#121A2D] shadow-sm font-semibold"
                : "text-gray-600 hover:text-gray-900"
            }`}
          >
            ✏️ Edit Mode
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("preview")}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all ${
              activeTab === "preview"
                ? "bg-[#121A2D] text-[#D2B896] shadow-sm font-semibold"
                : "text-gray-600 hover:text-gray-900"
            }`}
          >
            👁️ Active Live Preview
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("split")}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all hidden lg:block ${
              activeTab === "split"
                ? "bg-amber-100 text-amber-900 border border-amber-300 shadow-sm font-semibold"
                : "text-gray-600 hover:text-gray-900"
            }`}
          >
            ⚡ Split Screen View
          </button>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Main Content Layout based on activeTab */}
        <div className={`grid gap-6 ${activeTab === "split" ? "grid-cols-1 lg:grid-cols-2" : "grid-cols-1"}`}>
          {/* EDITOR FORM PANEL */}
          {(activeTab === "edit" || activeTab === "split") && (
            <div className="rounded-3xl border border-gray-200 bg-white p-6 shadow-sm sm:p-8 space-y-6">
              {/* Core Metadata */}
              <div className="space-y-4 border-b border-gray-100 pb-6">
                <div>
                  <label className="text-xs font-bold uppercase tracking-wider text-gray-500">Insights Title</label>
                  <input
                    required
                    value={form.title}
                    onChange={(e) => {
                      const newTitle = e.target.value;
                      setForm((prev) => ({
                        ...prev,
                        title: newTitle,
                        slug: slugEdited ? prev.slug : generateSlug(newTitle),
                      }));
                    }}
                    className="mt-1 w-full rounded-xl border border-gray-200 px-3.5 py-2.5 font-display text-lg focus:outline-none focus:ring-2 focus:ring-[#D2B896]"
                    placeholder="e.g. Construction Costs in Kenya: Nairobi 2026 Price Index"
                  />
                </div>

                <div className="grid gap-4 md:grid-cols-2">
                  <div>
                    <label className="text-xs font-bold uppercase tracking-wider text-gray-500">Slug (URL Path)</label>
                    <input
                      value={form.slug}
                      onChange={(e) => {
                        setSlugEdited(true);
                        setForm({ ...form, slug: e.target.value });
                      }}
                      className="mt-1 w-full rounded-xl border border-gray-200 px-3 py-2 text-xs font-mono focus:outline-none focus:ring-2 focus:ring-[#D2B896]"
                      placeholder="e.g. construction-costs-kenya-2026"
                    />
                  </div>

                  <div>
                    <label className="text-xs font-bold uppercase tracking-wider text-gray-500">Tags (Comma-separated)</label>
                    <input
                      value={form.tags}
                      onChange={(e) => setForm({ ...form, tags: e.target.value })}
                      className="mt-1 w-full rounded-xl border border-gray-200 px-3 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-[#D2B896]"
                      placeholder="e.g. Guide, Cost Estimation, Nairobi"
                    />
                  </div>
                </div>

                <div>
                  <label className="text-xs font-bold uppercase tracking-wider text-gray-500">Excerpt / Summary Lead</label>
                  <textarea
                    rows={2}
                    value={form.excerpt}
                    onChange={(e) => setForm({ ...form, excerpt: e.target.value })}
                    className="mt-1 w-full rounded-xl border border-gray-200 px-3 py-2.5 text-xs focus:outline-none focus:ring-2 focus:ring-[#D2B896]"
                    placeholder="A brief editorial summary that hooks the reader. Appears in hero card and Google search results."
                  />
                </div>
              </div>

              {/* Visual Identity & Images */}
              <div className="grid gap-6 md:grid-cols-2 border-b border-gray-100 pb-6">
                <div>
                  <label className="text-xs font-bold uppercase tracking-wider text-gray-500 block mb-2">Accent Identity Color</label>
                  <div className="flex flex-wrap items-center gap-2 mb-2">
                    {accentPresets.map((preset) => (
                      <button
                        key={preset.value}
                        type="button"
                        onClick={() => setForm({ ...form, accentColor: preset.value })}
                        style={{ backgroundColor: preset.value }}
                        className={`w-7 h-7 rounded-full border-2 transition-all cursor-pointer ${
                          form.accentColor === preset.value ? "border-gray-900 scale-110 shadow" : "border-transparent hover:scale-105"
                        }`}
                        title={preset.name}
                      />
                    ))}
                    <input
                      type="color"
                      value={form.accentColor}
                      onChange={(e) => setForm({ ...form, accentColor: e.target.value })}
                      className="w-8 h-8 rounded-lg cursor-pointer border border-gray-200 p-0.5"
                    />
                  </div>
                  <p className="text-[11px] text-gray-500">Links, quotes, list markers, and TOC spine will be tinted with this color.</p>
                </div>

                <div>
                  <label className="text-xs font-bold uppercase tracking-wider text-gray-500 block mb-2">Publishing Status</label>
                  <div className="flex gap-4 pt-1">
                    <label className="flex items-center gap-2 text-xs font-semibold text-gray-700 cursor-pointer">
                      <input
                        type="radio"
                        name="status"
                        value="DRAFT"
                        checked={form.status === "DRAFT"}
                        onChange={() => setForm({ ...form, status: "DRAFT" })}
                        className="accent-[#121A2D]"
                      />
                      Draft (Admin Preview)
                    </label>
                    <label className="flex items-center gap-2 text-xs font-semibold text-gray-700 cursor-pointer">
                      <input
                        type="radio"
                        name="status"
                        value="PUBLISHED"
                        checked={form.status === "PUBLISHED"}
                        onChange={() => setForm({ ...form, status: "PUBLISHED" })}
                        className="accent-[#121A2D]"
                      />
                      Published (Public)
                    </label>
                  </div>
                </div>

                <div>
                  <label className="text-xs font-bold uppercase tracking-wider text-gray-500">Cover Image</label>
                  <div className="mt-1 space-y-2">
                    <input
                      type="file"
                      ref={coverImageInputRef}
                      accept="image/jpeg,image/png,image/gif,image/webp"
                      onChange={handleCoverImageSelect}
                      className="hidden"
                    />
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => coverImageInputRef.current?.click()}
                        disabled={uploadingCover}
                        className="rounded-xl border border-gray-200 px-3.5 py-2 text-xs font-medium text-gray-700 hover:bg-gray-50 transition disabled:opacity-60"
                      >
                        {uploadingCover ? "Uploading..." : "Upload Cover Image"}
                      </button>
                      <input
                        value={form.coverImage}
                        onChange={(e) => setForm({ ...form, coverImage: e.target.value })}
                        className="flex-1 rounded-xl border border-gray-200 px-3 py-2 text-xs focus:outline-none focus:ring-1 focus:ring-[#D2B896]"
                        placeholder="Or paste cover URL"
                      />
                    </div>
                    {form.coverImage && (
                      <div className="relative h-28 w-full overflow-hidden rounded-xl border border-gray-200">
                        <img src={form.coverImage} alt="Cover preview" className="h-full w-full object-cover" />
                      </div>
                    )}
                  </div>
                </div>

                <div>
                  <label className="text-xs font-bold uppercase tracking-wider text-gray-500">Author Details</label>
                  <div className="mt-1 space-y-2">
                    <input
                      value={form.authorName}
                      onChange={(e) => setForm({ ...form, authorName: e.target.value })}
                      className="w-full rounded-xl border border-gray-200 px-3 py-2 text-xs focus:outline-none focus:ring-1 focus:ring-[#D2B896]"
                      placeholder="Author Name e.g. Arch. Amina Wanjiku"
                    />
                    <input
                      type="file"
                      ref={avatarImageInputRef}
                      accept="image/jpeg,image/png,image/gif,image/webp"
                      onChange={handleAvatarImageSelect}
                      className="hidden"
                    />
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => avatarImageInputRef.current?.click()}
                        disabled={uploadingAvatar}
                        className="rounded-xl border border-gray-200 px-3.5 py-2 text-xs font-medium text-gray-700 hover:bg-gray-50 transition disabled:opacity-60"
                      >
                        {uploadingAvatar ? "Uploading..." : "Upload Avatar"}
                      </button>
                      <input
                        value={form.authorAvatar}
                        onChange={(e) => setForm({ ...form, authorAvatar: e.target.value })}
                        className="flex-1 rounded-xl border border-gray-200 px-3 py-2 text-xs focus:outline-none focus:ring-1 focus:ring-[#D2B896]"
                        placeholder="Or paste avatar URL"
                      />
                    </div>
                  </div>
                </div>
              </div>

              {/* RICH TEXT EDITOR */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <label className="text-xs font-bold uppercase tracking-wider text-[#121A2D]">Article Body Editor</label>
                  <span className="text-[11px] text-gray-400">Toolbar stays sticky while scrolling</span>
                </div>
                <InsightsEditor
                  value={content}
                  accentColor={form.accentColor}
                  onContentChangeAction={(val) => setContent(val)}
                />
              </div>
            </div>
          )}

          {/* ACTIVE LIVE PREVIEW PANEL */}
          {(activeTab === "preview" || activeTab === "split") && (
            <div className="rounded-3xl border border-gray-200 bg-[#F7F5EF] overflow-hidden shadow-sm flex flex-col">
              {/* Preview Ribbon Bar */}
              <div className="bg-[#121A2D] text-white px-5 py-3 flex items-center justify-between text-xs font-mono border-b border-gray-800">
                <span className="flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                  <span>LIVE PREVIEW MODE</span>
                </span>
                <span className="text-gray-400">Path: /insights/{form.slug || "post-slug"}</span>
              </div>

              <div className="p-6 md:p-8 flex-1 overflow-y-auto max-h-[85vh] space-y-8 selection:bg-amber-200">
                {/* Hero Section Preview */}
                <div className="rounded-2xl bg-white p-6 md:p-8 shadow-sm border border-gray-200/80 space-y-6">
                  <div className="flex flex-wrap items-center gap-2 text-xs">
                    {tagList.map((tag) => (
                      <span
                        key={tag}
                        style={{ backgroundColor: `${form.accentColor}15`, color: form.accentColor, borderColor: `${form.accentColor}30` }}
                        className="px-2.5 py-1 rounded-full font-mono text-[11px] uppercase tracking-wider font-semibold border"
                      >
                        {tag}
                      </span>
                    ))}
                    <span className="text-gray-400 font-mono text-[11px]">• 5 min read</span>
                  </div>

                  <h1 className="text-2xl md:text-4xl font-display font-extrabold text-[#1E2A3C] leading-tight">
                    {form.title || "Untitled Editorial Article"}
                  </h1>

                  {form.excerpt && (
                    <p className="text-base text-gray-600 font-body leading-relaxed border-l-2 pl-4" style={{ borderColor: form.accentColor }}>
                      {form.excerpt}
                    </p>
                  )}

                  {/* Author Header Row */}
                  <div className="flex items-center gap-3 pt-2">
                    <div className="h-10 w-10 overflow-hidden rounded-full border border-gray-200 bg-gray-100 flex items-center justify-center font-bold text-gray-500">
                      {form.authorAvatar ? (
                        <img src={form.authorAvatar} alt="Author" className="h-full w-full object-cover" />
                      ) : (
                        form.authorName.charAt(0)
                      )}
                    </div>
                    <div>
                      <div className="text-xs font-bold text-[#1E2A3C]">{form.authorName || "Anonymous"}</div>
                      <div className="text-[11px] text-gray-400">Editorial Contributor</div>
                    </div>
                  </div>

                  {form.coverImage && (
                    <div className="relative h-64 md:h-80 w-full overflow-hidden rounded-2xl border border-gray-200 shadow-inner">
                      <img src={form.coverImage} alt="Article cover" className="h-full w-full object-cover" />
                    </div>
                  )}
                </div>

                {/* Body Content Preview with Table of Contents */}
                <div className="rounded-2xl bg-white p-6 md:p-8 shadow-sm border border-gray-200/80">
                  <div className="grid grid-cols-1 lg:grid-cols-[180px_1fr] gap-8">
                    {/* Spine Table of Contents */}
                    {previewHeadings.length > 0 && (
                      <div className="space-y-3 font-mono text-xs border-r border-gray-100 pr-4 hidden lg:block">
                        <div className="font-bold uppercase tracking-wider text-gray-400 text-[10px]">Contents</div>
                        <ul className="space-y-2 text-gray-600">
                          {previewHeadings.map((h, i) => (
                            <li key={i} className="hover:text-gray-900 cursor-pointer truncate" style={{ paddingLeft: h.level === 3 ? "12px" : "0px" }}>
                              • {h.text}
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}

                    {/* Rendered HTML Content */}
                    <div className="text-[#1E2A3C] font-body">
                      {content ? (
                        <InsightsRenderer content={content} accentColor={form.accentColor} />
                      ) : (
                        <p className="text-gray-400 italic">Article content preview will render here...</p>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Floating Actions Bar */}
        <div className="flex items-center justify-between p-4 bg-white rounded-2xl border border-gray-200 shadow-md">
          <button
            type="button"
            onClick={() => router.visit("/admin/posts")}
            className="rounded-xl border border-gray-200 px-5 py-2.5 text-xs font-semibold text-gray-700 hover:bg-gray-50 transition"
          >
            ← Back to Insights List
          </button>

          <div className="flex items-center gap-3">
            <button
              type="submit"
              disabled={pending}
              className="rounded-xl bg-[#121A2D] text-[#D2B896] hover:bg-[#1f293d] px-6 py-2.5 text-sm font-bold disabled:opacity-60 transition shadow-sm cursor-pointer"
            >
              {pending ? (initialData ? "Updating..." : "Saving...") : (initialData ? "Update Editorial Article" : "Save & Publish Article")}
            </button>
          </div>
        </div>
      </form>

      {/* Cover Image Cropper Modal */}
      {showCoverCropper && coverImageSource && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl p-6 w-full max-w-4xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-[#121A2D]">Crop Cover Image</h3>
              <button onClick={handleCancelCoverCrop} className="text-gray-500 hover:text-gray-700">
                Cancel
              </button>
            </div>
            <RobustImageCropper
              image={coverImageSource}
              onCropComplete={handleCoverCropComplete}
              aspectRatio={16 / 10}
            />
            <div className="flex justify-end gap-3 mt-6 pt-4 border-t border-gray-200">
              <button
                onClick={handleCancelCoverCrop}
                className="px-5 py-2.5 rounded-lg border border-gray-200 text-sm font-medium text-gray-600 hover:bg-gray-50 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleApplyCoverCrop}
                disabled={!croppedCoverFile || uploadingCover}
                className={`px-5 py-2.5 rounded-lg bg-[#121A2D] text-sm font-medium text-white transition-colors ${!croppedCoverFile || uploadingCover ? "opacity-50 cursor-not-allowed" : "hover:bg-[#1F2C3D]"}`}
              >
                {uploadingCover ? "Uploading..." : "Apply Crop"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Avatar Cropper Modal */}
      {showAvatarCropper && avatarImageSource && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl p-6 w-full max-w-4xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-[#121A2D]">Crop Author Avatar</h3>
              <button onClick={handleCancelAvatarCrop} className="text-gray-500 hover:text-gray-700">
                Cancel
              </button>
            </div>
            <RobustImageCropper
              image={avatarImageSource}
              onCropComplete={handleAvatarCropComplete}
              aspectRatio={1}
              shape="round"
            />
            <div className="flex justify-end gap-3 mt-6 pt-4 border-t border-gray-200">
              <button
                onClick={handleCancelAvatarCrop}
                className="px-5 py-2.5 rounded-lg border border-gray-200 text-sm font-medium text-gray-600 hover:bg-gray-50 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleApplyAvatarCrop}
                disabled={!croppedAvatarFile || uploadingAvatar}
                className={`px-5 py-2.5 rounded-lg bg-[#121A2D] text-sm font-medium text-white transition-colors ${!croppedAvatarFile || uploadingAvatar ? "opacity-50 cursor-not-allowed" : "hover:bg-[#1F2C3D]"}`}
              >
                {uploadingAvatar ? "Uploading..." : "Apply Crop"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}


