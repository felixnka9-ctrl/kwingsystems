import { useState } from "react";
import { Link } from "@inertiajs/react";
import AdminLayout from "../../../Layouts/AdminLayout";
import { postJson } from "../../../lib/http";
import { ArrowLeft, Save, Plus, Trash2, Key, Loader2, Upload } from "lucide-react";

export default function NewDiasporaProjectPage() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Form Fields
  const [title, setTitle] = useState("");
  const [location, setLocation] = useState("");
  const [category, setCategory] = useState("Residential Villa");
  const [clientName, setClientName] = useState("");
  const [clientEmail, setClientEmail] = useState("");
  const [totalCost, setTotalCost] = useState("");
  const [currency, setCurrency] = useState("USD");
  const [agreedCompletion, setAgreedCompletion] = useState("");
  const [planDetails, setPlanDetails] = useState("");
  const [customAccessCode, setCustomAccessCode] = useState("");

  // Team Members State
  const [teamMembers, setTeamMembers] = useState<Array<{ role: string; name: string; phone: string; email: string }>>([
    { role: "Lead Contractor", name: "Kwings Systems Ltd", phone: "+254 700 000 000", email: "info@kwings.com" },
    { role: "Lead Architect", name: "", phone: "", email: "" },
  ]);

  // Design Files State
  const [designFiles, setDesignFiles] = useState<Array<{ name: string; url: string }>>([]);
  const [uploadingDesignFiles, setUploadingDesignFiles] = useState(false);
  const [designFileName, setDesignFileName] = useState("");
  const [designFileUrl, setDesignFileUrl] = useState("");

  async function handleDesignFileUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const files = Array.from(e.target.files ?? []);
    e.target.value = "";
    if (!files.length) return;

    setUploadingDesignFiles(true);
    setError(null);
    try {
      for (const file of files) {
        const formData = new FormData();
        formData.append("file", file, file.name);
        const res = await postJson<{ url?: string; name?: string }>("/admin/diaspora-upload", formData);
        if (res.url) {
          setDesignFiles((prev) => [...prev, { name: res.name || file.name, url: res.url! }]);
        }
      }
    } catch (err: any) {
      setError(err?.message || "Design file upload failed.");
    } finally {
      setUploadingDesignFiles(false);
    }
  }

  function addDesignFileByUrl() {
    const url = designFileUrl.trim();
    if (!url) return;
    const name = designFileName.trim() || url.split("/").pop() || "Design File";
    setDesignFiles((prev) => [...prev, { name, url }]);
    setDesignFileName("");
    setDesignFileUrl("");
  }

  function addTeamMember() {
    setTeamMembers([...teamMembers, { role: "Site Engineer", name: "", phone: "", email: "" }]);
  }

  function removeTeamMember(idx: number) {
    setTeamMembers(teamMembers.filter((_, i) => i !== idx));
  }

  function updateTeamMember(idx: number, field: string, value: string) {
    const copy = [...teamMembers];
    (copy[idx] as any)[field] = value;
    setTeamMembers(copy);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const res = await postJson<{ success: boolean; project?: { id: string }; error?: string }>('/admin/diaspora-projects', {
        title,
        location,
        category,
        clientName,
        clientEmail,
        totalCost: Number(totalCost) || 0,
        currency,
        agreedCompletion: agreedCompletion || undefined,
        planDetails,
        customAccessCode: customAccessCode.trim() || undefined,
        teamMembers: teamMembers.filter((t) => t.name.trim()),
        designFiles: designFiles.filter((d) => d.url.trim()),
      });

      setLoading(false);

      if (res.success && res.project) {
        window.location.href = `/admin/diaspora-projects/${res.project.id}`;
      } else {
        setError(res.error || "Failed to create project");
      }
    } catch (err: any) {
      setLoading(false);
      setError(err.message || "An unexpected error occurred");
    }
  }

  return (
    <AdminLayout>
      <div className="max-w-4xl mx-auto space-y-6 font-body pb-16">
      <div className="flex items-center justify-between">
        <Link
          href="/admin/diaspora-projects"
          className="inline-flex items-center gap-2 text-xs font-semibold text-gray-600 hover:text-gray-900 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Diaspora Projects</span>
        </Link>
        <span className="font-mono text-xs text-gray-500 uppercase font-bold">New Project Setup</span>
      </div>

      <div className="bg-white rounded-2xl border border-gray-200 p-6 sm:p-10 shadow-sm">
        <h1 className="font-display text-2xl font-bold text-gray-900 mb-1">
          Create Diaspora Running Project
        </h1>
        <p className="text-xs text-gray-500 mb-8">
          Enter project specifications, client details, budget, and access credentials.
        </p>

        {error && (
          <div className="mb-6 p-4 bg-red-50 border border-red-200 text-red-700 text-xs rounded-xl">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-8">
          {/* Basic Details */}
          <div className="grid gap-6 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-2">
                Project Title *
              </label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. 5-Bedroom Luxury Villa in Nyali"
                className="w-full px-4 py-3 border border-gray-300 rounded-xl text-sm outline-none focus:border-[#D2B896] transition-colors"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-2">
                Location *
              </label>
              <input
                type="text"
                required
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder="e.g. Nyali, Mombasa"
                className="w-full px-4 py-3 border border-gray-300 rounded-xl text-sm outline-none focus:border-[#D2B896] transition-colors"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-2">
                Category
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full px-4 py-3 border border-gray-300 rounded-xl text-sm outline-none focus:border-[#D2B896] transition-colors cursor-pointer"
              >
                <option value="Residential Villa">Residential Villa</option>
                <option value="Residential Apartments">Residential Apartments</option>
                <option value="Commercial">Commercial</option>
                <option value="Hospitality / Resort">Hospitality / Resort</option>
                <option value="Renovation & Fit-Out">Renovation &amp; Fit-Out</option>
              </select>
            </div>
          </div>

          {/* Client & Access Code */}
          <div className="p-6 bg-gray-50 rounded-2xl border border-gray-200 space-y-6">
            <h3 className="font-display text-base font-bold text-gray-900 flex items-center gap-2">
              <Key className="w-4 h-4 text-[#D2B896]" />
              Client Credentials &amp; 5-Digit Access Code
            </h3>

            <div className="grid gap-6 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-2">
                  Client Full Name *
                </label>
                <input
                  type="text"
                  required
                  value={clientName}
                  onChange={(e) => setClientName(e.target.value)}
                  placeholder="e.g. Jane Wanjiru"
                  className="w-full px-4 py-3 border border-gray-300 rounded-xl text-sm outline-none focus:border-[#D2B896] transition-colors bg-white"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-2">
                  Client Email Address *
                </label>
                <input
                  type="email"
                  required
                  value={clientEmail}
                  onChange={(e) => setClientEmail(e.target.value)}
                  placeholder="jane@example.com"
                  className="w-full px-4 py-3 border border-gray-300 rounded-xl text-sm outline-none focus:border-[#D2B896] transition-colors bg-white"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-2">
                  5-Digit Access Code (Optional - Auto-generated if left empty)
                </label>
                <input
                  type="text"
                  maxLength={5}
                  value={customAccessCode}
                  onChange={(e) => setCustomAccessCode(e.target.value.replace(/\D/g, ""))}
                  placeholder="e.g. 58392 (or leave empty to generate randomly)"
                  className="w-full px-4 py-3 border border-gray-300 rounded-xl text-sm font-mono tracking-widest outline-none focus:border-[#D2B896] transition-colors bg-white"
                />
              </div>
            </div>
          </div>

          {/* Financials & Timeline */}
          <div className="grid gap-6 sm:grid-cols-3">
            <div>
              <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-2">
                Total Contract Budget *
              </label>
              <input
                type="number"
                required
                min="0"
                step="any"
                value={totalCost}
                onChange={(e) => setTotalCost(e.target.value)}
                placeholder="e.g. 150000"
                className="w-full px-4 py-3 border border-gray-300 rounded-xl text-sm outline-none focus:border-[#D2B896] transition-colors"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-2">
                Currency
              </label>
              <select
                value={currency}
                onChange={(e) => setCurrency(e.target.value)}
                className="w-full px-4 py-3 border border-gray-300 rounded-xl text-sm outline-none focus:border-[#D2B896] transition-colors cursor-pointer"
              >
                <option value="USD">USD ($)</option>
                <option value="KES">KES (Kenyan Shillings)</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-2">
                Agreed Completion Date
              </label>
              <input
                type="date"
                value={agreedCompletion}
                onChange={(e) => setAgreedCompletion(e.target.value)}
                className="w-full px-4 py-3 border border-gray-300 rounded-xl text-sm outline-none focus:border-[#D2B896] transition-colors cursor-pointer"
              />
            </div>
          </div>

          {/* Architectural Plan Summary */}
          <div>
            <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-2">
              Architectural Plan &amp; Scope Summary
            </label>
            <textarea
              rows={4}
              value={planDetails}
              onChange={(e) => setPlanDetails(e.target.value)}
              placeholder="Outline project specifications, room counts, materials, finishes, and scope details..."
              className="w-full px-4 py-3 border border-gray-300 rounded-xl text-sm outline-none focus:border-[#D2B896] transition-colors resize-none"
            />
          </div>

          {/* Design Files & Architectural Drawings */}
          <div className="p-6 bg-gray-50 rounded-2xl border border-gray-200 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 className="font-display text-base font-bold text-gray-900">
                  Design Files &amp; Architectural Renders
                </h3>
                <p className="text-xs text-gray-500">
                  Upload blueprints, renders, or PDFs directly to Cloudflare R2, or attach by URL.
                </p>
              </div>
              <label className="px-3 py-1.5 bg-[#121A2D] text-[#D2B896] text-xs font-bold rounded-lg hover:bg-gray-800 transition-colors inline-flex items-center gap-1.5 cursor-pointer">
                <Upload className="w-3.5 h-3.5" />
                <span>{uploadingDesignFiles ? "Uploading..." : "Upload File(s)"}</span>
                <input
                  type="file"
                  multiple
                  accept=".pdf,.doc,.docx,image/*"
                  disabled={uploadingDesignFiles}
                  onChange={handleDesignFileUpload}
                  className="hidden"
                />
              </label>
            </div>

            <div className="grid gap-2 sm:grid-cols-[1fr_1.5fr_auto]">
              <input
                type="text"
                value={designFileName}
                onChange={(e) => setDesignFileName(e.target.value)}
                placeholder="File label (e.g. Ground Floor Plan)"
                className="px-3 py-2 border border-gray-300 rounded-lg text-xs outline-none focus:border-[#D2B896] bg-white"
              />
              <input
                type="url"
                value={designFileUrl}
                onChange={(e) => setDesignFileUrl(e.target.value)}
                placeholder="Or paste file/image URL (https://...)"
                className="px-3 py-2 border border-gray-300 rounded-lg text-xs outline-none focus:border-[#D2B896] bg-white"
              />
              <button
                type="button"
                onClick={addDesignFileByUrl}
                disabled={!designFileUrl.trim()}
                className="px-4 py-2 border border-gray-300 bg-white text-gray-700 text-xs font-bold rounded-lg hover:bg-gray-100 disabled:opacity-50 cursor-pointer"
              >
                Add URL
              </button>
            </div>

            {designFiles.length > 0 && (
              <div className="space-y-2">
                {designFiles.map((file, idx) => (
                  <div key={idx} className="flex items-center justify-between gap-2 bg-white px-3 py-2 rounded-lg border border-gray-200 text-xs">
                    <span className="truncate font-medium text-gray-800">{file.name}</span>
                    <button
                      type="button"
                      onClick={() => setDesignFiles(designFiles.filter((_, i) => i !== idx))}
                      className="text-red-600 hover:text-red-700 font-semibold shrink-0 cursor-pointer"
                    >
                      Remove
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Assigned Team Members */}
          <div className="p-6 bg-gray-50 rounded-2xl border border-gray-200 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-display text-base font-bold text-gray-900">
                Assigned Team &amp; Stakeholders
              </h3>
              <button
                type="button"
                onClick={addTeamMember}
                className="px-3 py-1.5 bg-[#121A2D] text-[#D2B896] text-xs font-bold rounded-lg hover:bg-gray-800 transition-colors inline-flex items-center gap-1 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add Member</span>
              </button>
            </div>

            <div className="space-y-4">
              {teamMembers.map((member, idx) => (
                <div key={idx} className="p-4 bg-white rounded-xl border border-gray-300 grid gap-3 sm:grid-cols-4 items-center">
                  <input
                    type="text"
                    placeholder="Role (e.g. Lead Architect)"
                    value={member.role}
                    onChange={(e) => updateTeamMember(idx, "role", e.target.value)}
                    className="px-3 py-2 border border-gray-300 rounded-lg text-xs outline-none focus:border-[#D2B896]"
                  />
                  <input
                    type="text"
                    placeholder="Full Name"
                    value={member.name}
                    onChange={(e) => updateTeamMember(idx, "name", e.target.value)}
                    className="px-3 py-2 border border-gray-300 rounded-lg text-xs outline-none focus:border-[#D2B896]"
                  />
                  <input
                    type="text"
                    placeholder="Phone Number"
                    value={member.phone}
                    onChange={(e) => updateTeamMember(idx, "phone", e.target.value)}
                    className="px-3 py-2 border border-gray-300 rounded-lg text-xs outline-none focus:border-[#D2B896]"
                  />
                  <div className="flex items-center gap-2">
                    <input
                      type="email"
                      placeholder="Email Address"
                      value={member.email}
                      onChange={(e) => updateTeamMember(idx, "email", e.target.value)}
                      className="flex-1 px-3 py-2 border border-gray-300 rounded-lg text-xs outline-none focus:border-[#D2B896]"
                    />
                    {teamMembers.length > 1 && (
                      <button
                        type="button"
                        onClick={() => removeTeamMember(idx)}
                        className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="pt-4 border-t border-gray-200 flex justify-end gap-4">
            <Link
              href="/admin/diaspora-projects"
              className="px-6 py-3 border border-gray-300 text-gray-700 rounded-xl font-bold text-xs hover:bg-gray-100 transition-colors"
            >
              Cancel
            </Link>
            <button
              type="submit"
              disabled={loading}
              className="px-8 py-3 bg-[#121A2D] text-[#D2B896] rounded-xl font-bold text-xs hover:bg-gray-800 transition-colors flex items-center gap-2 disabled:opacity-50 cursor-pointer shadow-md"
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin text-[#D2B896]" />
                  <span>Creating Project...</span>
                </>
              ) : (
                <>
                  <Save className="w-4 h-4 text-[#D2B896]" />
                  <span>Create Project &amp; Generate Access Code</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
      </div>
    </AdminLayout>
  );
}
