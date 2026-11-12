import { useEditor, EditorContent } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import Heading from "@tiptap/extension-heading";
import { TextStyle } from "@tiptap/extension-text-style";
import { Color } from "@tiptap/extension-color";
import { CodeBlockLowlight } from "@tiptap/extension-code-block-lowlight";
import { Placeholder } from "@tiptap/extension-placeholder";
import LinkExtension from "@tiptap/extension-link";
import { common, createLowlight } from "lowlight";
import { Figure } from "../lib/tiptap/figure";
import { Callout } from "../lib/tiptap/callout";
import { useEffect, useState, useRef } from "react";

const lowlight = createLowlight(common);

type InsightsEditorProps = {
  value?: unknown;
  accentColor?: string;
  onContentChangeAction?: (json: unknown) => void;
  uploadEndpoint?: string;
};

export default function InsightsEditor({ value, accentColor = "#B23A48", onContentChangeAction, uploadEndpoint = "/admin/upload" }: InsightsEditorProps) {
  // Image modal state
  const [imageUrl, setImageUrl] = useState("");
  const [imageCaption, setImageCaption] = useState("");
  const [showImageModal, setShowImageModal] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);
  const imageInputRef = useRef<HTMLInputElement>(null);

  // Named link modal state
  const [showLinkModal, setShowLinkModal] = useState(false);
  const [linkDisplayName, setLinkDisplayName] = useState("");
  const [linkUrl, setLinkUrl] = useState("");

  const uploadImage = async (file: File): Promise<string> => {
    const formData = new FormData();
    formData.append("file", file);
    const csrfToken = document.querySelector('meta[name="csrf-token"]')?.getAttribute("content") || "";
    const response = await fetch(uploadEndpoint, {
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

  const editor = useEditor({
    extensions: [
      StarterKit.configure({
        codeBlock: false,
        heading: false,
        link: false,
      }),
      Heading.configure({
        levels: [2, 3],
      }),
      TextStyle,
      Color,
      Figure,
      Callout,
      LinkExtension.configure({
        openOnClick: false,
        HTMLAttributes: {
          class: "editor-custom-link underline underline-offset-4 decoration-2 font-medium transition-all",
          target: "_blank",
          rel: "noopener noreferrer",
        },
      }),
      CodeBlockLowlight.configure({
        lowlight,
      }),
      Placeholder.configure({
        placeholder: "Write your editorial masterpiece here... Select text or use the sticky toolbar above to apply formatting.",
      }),
    ],
    content: (value as unknown) || {
      type: "doc",
      content: [
        {
          type: "paragraph",
          content: [],
        },
      ],
    },
    onUpdate: ({ editor }) => {
      const json = editor.getJSON();
      onContentChangeAction?.(json);
    },
  });

  // Synchronize editor content when initial value updates
  useEffect(() => {
    if (editor && value && JSON.stringify(value) !== JSON.stringify(editor.getJSON())) {
      editor.commands.setContent(value);
    }
  }, [value, editor, onContentChangeAction]);

  if (!editor) return null;

  // Calculate current active formatting name for status indicator
  const getActiveFormatName = () => {
    if (editor.isActive("heading", { level: 2 })) return "Heading 2 (H2)";
    if (editor.isActive("heading", { level: 3 })) return "Heading 3 (H3)";
    if (editor.isActive("bulletList")) return "Bullet List (•)";
    if (editor.isActive("orderedList")) return "Numbered List (1.)";
    if (editor.isActive("blockquote")) return "Blockquote (“)";
    if (editor.isActive("codeBlock")) return "Code Block (</>)";
    if (editor.isActive("callout")) return "Notice Callout";
    return "Normal Text (Paragraph)";
  };

  const isFormattingActive =
    editor.isActive("heading") ||
    editor.isActive("bulletList") ||
    editor.isActive("orderedList") ||
    editor.isActive("blockquote") ||
    editor.isActive("codeBlock") ||
    editor.isActive("callout");

  // Single-click Exit Formatting handler
  const handleExitFormatting = () => {
    editor.chain().focus().clearNodes().unsetAllMarks().setParagraph().run();
  };

  // Open Link Modal with prefilled selection / existing link info
  const handleOpenLinkModal = () => {
    const { from, to } = editor.state.selection;
    const selectedText = editor.state.doc.textBetween(from, to, " ");

    if (editor.isActive("link")) {
      const currentHref = editor.getAttributes("link").href || "";
      setLinkUrl(currentHref);
      setLinkDisplayName(selectedText || "");
    } else {
      setLinkDisplayName(selectedText || "");
      setLinkUrl("");
    }
    setShowLinkModal(true);
  };

  // Apply or insert named link
  const handleApplyLink = () => {
    if (!linkUrl.trim()) return;

    let formattedUrl = linkUrl.trim();
    if (!/^https?:\/\//i.test(formattedUrl) && !formattedUrl.startsWith("mailto:") && !formattedUrl.startsWith("tel:") && !formattedUrl.startsWith("/")) {
      formattedUrl = `https://${formattedUrl}`;
    }

    const displayNameToUse = linkDisplayName.trim() || formattedUrl;

    if (editor.isActive("link")) {
      editor.chain().focus().extendMarkRange("link").setLink({ href: formattedUrl }).run();
    } else if (editor.state.selection.empty) {
      editor
        .chain()
        .focus()
        .insertContent({
          type: "text",
          text: displayNameToUse,
          marks: [{ type: "link", attrs: { href: formattedUrl, target: "_blank", rel: "noopener noreferrer" } }],
        })
        .run();
    } else {
      editor.chain().focus().setLink({ href: formattedUrl }).run();
    }

    setShowLinkModal(false);
    setLinkDisplayName("");
    setLinkUrl("");
  };

  const handleRemoveLink = () => {
    editor.chain().focus().unsetLink().run();
  };

  const insertImage = () => {
    if (imageUrl) {
      editor
        .chain()
        .focus()
        .insertContent({
          type: "figure",
          attrs: {
            src: imageUrl,
            alt: imageCaption,
            caption: imageCaption,
          },
        })
        .run();
      setImageUrl("");
      setImageCaption("");
      setShowImageModal(false);
    }
  };

  const insertCallout = () => {
    editor
      .chain()
      .focus()
      .insertContent({
        type: "callout",
        attrs: { variant: "note" },
        content: [
          {
            type: "paragraph",
            content: [{ type: "text", text: "Important notice or key takeaway note..." }],
          },
        ],
      })
      .run();
  };

  return (
    <div className="border border-gray-200 rounded-2xl bg-white overflow-hidden shadow-sm flex flex-col">
      {/* Active Formatting Banner & Quick Status Bar */}
      <div className="bg-[#121A2D] text-white px-4 py-2 text-xs flex flex-wrap items-center justify-between gap-2 border-b border-gray-800">
        <div className="flex items-center gap-2 font-mono">
          <span className="text-[#D2B896] font-semibold uppercase tracking-wider text-[10px]">Format Applied:</span>
          <span className="px-2 py-0.5 rounded bg-white/10 font-medium text-amber-200 border border-white/15">
            {getActiveFormatName()}
          </span>
          {editor.isActive("bold") && <span className="px-1.5 py-0.5 rounded bg-white/10 font-bold">Bold</span>}
          {editor.isActive("italic") && <span className="px-1.5 py-0.5 rounded bg-white/10 italic">Italic</span>}
          {editor.isActive("link") && <span className="px-1.5 py-0.5 rounded bg-blue-500/30 text-blue-200 font-semibold">🔗 Link Active</span>}
        </div>

        {/* Exit Formatting Button */}
        <button
          type="button"
          onClick={handleExitFormatting}
          disabled={!isFormattingActive && !editor.isActive("bold") && !editor.isActive("italic")}
          className="flex items-center gap-1.5 px-2.5 py-1 rounded-md text-[11px] font-medium bg-[#D2B896] text-[#121A2D] hover:bg-amber-200 disabled:opacity-40 disabled:pointer-events-none transition shadow-sm cursor-pointer"
          title="Click to reset active block back to standard paragraph text"
        >
          <span>✕ Exit Formatting (Normal Text)</span>
        </button>
      </div>

      {/* Sticky Editor Formatting Toolbar */}
      <div className="sticky top-0 z-20 flex flex-wrap items-center gap-1.5 p-3 bg-white/95 backdrop-blur-md border-b border-gray-200 shadow-sm select-none">
        {/* Text Styles */}
        <button
          type="button"
          onClick={() => editor.chain().focus().toggleBold().run()}
          className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all border ${
            editor.isActive("bold")
              ? "bg-[#121A2D] text-white border-[#121A2D] shadow-sm"
              : "border-gray-200 text-gray-700 hover:bg-gray-100"
          }`}
          title="Bold (Ctrl+B)"
        >
          Bold
        </button>

        <button
          type="button"
          onClick={() => editor.chain().focus().toggleItalic().run()}
          className={`px-3 py-1.5 rounded-lg text-xs italic transition-all border ${
            editor.isActive("italic")
              ? "bg-[#121A2D] text-white border-[#121A2D] shadow-sm"
              : "border-gray-200 text-gray-700 hover:bg-gray-100"
          }`}
          title="Italic (Ctrl+I)"
        >
          Italic
        </button>

        <div className="w-px h-6 bg-gray-200 mx-1" />

        {/* Headings */}
        <button
          type="button"
          onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()}
          className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all border ${
            editor.isActive("heading", { level: 2 })
              ? "bg-[#121A2D] text-[#D2B896] border-[#121A2D] shadow-sm ring-2 ring-[#121A2D]/20"
              : "border-gray-200 text-gray-700 hover:bg-gray-100"
          }`}
          title="Heading 2 (H2)"
        >
          H2 Title
        </button>

        <button
          type="button"
          onClick={() => editor.chain().focus().toggleHeading({ level: 3 }).run()}
          className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all border ${
            editor.isActive("heading", { level: 3 })
              ? "bg-[#121A2D] text-[#D2B896] border-[#121A2D] shadow-sm ring-2 ring-[#121A2D]/20"
              : "border-gray-200 text-gray-700 hover:bg-gray-100"
          }`}
          title="Heading 3 (H3)"
        >
          H3 Subtitle
        </button>

        <div className="w-px h-6 bg-gray-200 mx-1" />

        {/* Lists */}
        <button
          type="button"
          onClick={() => editor.chain().focus().toggleBulletList().run()}
          className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all border ${
            editor.isActive("bulletList")
              ? "bg-[#121A2D] text-[#D2B896] border-[#121A2D] shadow-sm"
              : "border-gray-200 text-gray-700 hover:bg-gray-100"
          }`}
          title="Bullet List"
        >
          • Bullet List
        </button>

        <button
          type="button"
          onClick={() => editor.chain().focus().toggleOrderedList().run()}
          className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all border ${
            editor.isActive("orderedList")
              ? "bg-[#121A2D] text-[#D2B896] border-[#121A2D] shadow-sm"
              : "border-gray-200 text-gray-700 hover:bg-gray-100"
          }`}
          title="Numbered List"
        >
          1. Numbered List
        </button>

        <div className="w-px h-6 bg-gray-200 mx-1" />

        {/* Blockquote & Code */}
        <button
          type="button"
          onClick={() => editor.chain().focus().toggleBlockquote().run()}
          className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all border ${
            editor.isActive("blockquote")
              ? "bg-[#121A2D] text-[#D2B896] border-[#121A2D] shadow-sm"
              : "border-gray-200 text-gray-700 hover:bg-gray-100"
          }`}
          title="Blockquote"
        >
          “ Quote Block
        </button>

        <button
          type="button"
          onClick={() => editor.chain().focus().toggleCodeBlock().run()}
          className={`px-3 py-1.5 rounded-lg text-xs font-mono transition-all border ${
            editor.isActive("codeBlock")
              ? "bg-[#121A2D] text-[#D2B896] border-[#121A2D] shadow-sm"
              : "border-gray-200 text-gray-700 hover:bg-gray-100"
          }`}
          title="Code Block"
        >
          &lt;/&gt; Code
        </button>

        <button
          type="button"
          onClick={insertCallout}
          className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all border ${
            editor.isActive("callout")
              ? "bg-[#121A2D] text-[#D2B896] border-[#121A2D] shadow-sm"
              : "border-gray-200 text-gray-700 hover:bg-gray-100"
          }`}
          title="Insert Callout Note Box"
        >
          📌 Callout
        </button>

        {/* Named Link Feature */}
        <button
          type="button"
          onClick={handleOpenLinkModal}
          style={editor.isActive("link") ? { borderColor: accentColor } : {}}
          className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all border ${
            editor.isActive("link")
              ? "bg-blue-50 text-blue-700 font-semibold border-blue-400 shadow-sm"
              : "border-gray-200 text-gray-700 hover:bg-gray-100"
          }`}
          title="Insert or Edit Named Link"
        >
          🔗 {editor.isActive("link") ? "Edit Link" : "Add Named Link"}
        </button>

        {editor.isActive("link") && (
          <button
            type="button"
            onClick={handleRemoveLink}
            className="px-2 py-1.5 rounded-lg text-xs font-medium text-red-600 border border-red-200 bg-red-50 hover:bg-red-100 transition"
            title="Remove Link"
          >
            Remove Link
          </button>
        )}

        <button
          type="button"
          onClick={() => setShowImageModal(true)}
          className="px-3 py-1.5 rounded-lg text-xs font-medium text-gray-700 border border-gray-200 transition-all hover:bg-gray-100"
          title="Insert Image with Caption"
        >
          🖼️ Image
        </button>

        {/* Undo / Redo */}
        <div className="ml-auto flex items-center gap-1">
          <button
            type="button"
            onClick={() => editor.chain().focus().undo().run()}
            className="p-1.5 rounded-lg text-xs text-gray-600 hover:bg-gray-200 transition"
            title="Undo"
          >
            ↩️ Undo
          </button>
          <button
            type="button"
            onClick={() => editor.chain().focus().redo().run()}
            className="p-1.5 rounded-lg text-xs text-gray-600 hover:bg-gray-200 transition"
            title="Redo"
          >
            ↪️ Redo
          </button>
        </div>
      </div>

      {/* Editor Content Area */}
      <div className="p-6 min-h-[380px] bg-white flex-1 focus:outline-none">
        <EditorContent editor={editor} className="prose max-w-none focus:outline-none" />
      </div>

      {/* Editor Footer Help Bar */}
      <div className="px-4 py-2 bg-gray-50 border-t border-gray-150 text-[11px] text-gray-500 flex flex-wrap items-center justify-between gap-2">
        <span>💡 <strong>Help:</strong> Highlight text to apply links/styles. Press <kbd className="bg-white border rounded px-1">Enter</kbd> twice in lists to return to normal text.</span>
        <span>Sticky toolbar locked to top while scrolling.</span>
      </div>

      {/* Named Link Modal */}
      {showLinkModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 font-body">
          <div className="w-full max-w-md bg-white rounded-2xl p-6 shadow-2xl space-y-4 border border-gray-100 animate-in fade-in zoom-in duration-150">
            <div>
              <h3 className="text-lg font-display font-bold text-[#121A2D] flex items-center gap-2">
                <span>🔗</span> Add Named Link
              </h3>
              <p className="text-xs text-gray-500 mt-0.5">
                Specify a display name (anchor text) and destination URL. The link will be highlighted with your post accent color.
              </p>
            </div>

            <div className="space-y-3.5">
              <div>
                <label className="block text-xs font-semibold text-[#121A2D] mb-1">
                  Display Name (Link Text)
                </label>
                <input
                  type="text"
                  value={linkDisplayName}
                  onChange={(e) => setLinkDisplayName(e.target.value)}
                  placeholder="e.g. Kenya National Construction Authority"
                  className="w-full text-sm border border-gray-200 rounded-xl px-3 py-2.5 focus:outline-none focus:ring-2 focus:ring-[#D2B896]"
                />
                <p className="text-[11px] text-gray-400 mt-1">This is the text that readers will see on the page.</p>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#121A2D] mb-1">
                  Link URL (Destination)
                </label>
                <input
                  type="url"
                  value={linkUrl}
                  onChange={(e) => setLinkUrl(e.target.value)}
                  placeholder="https://nca.go.ke or /services/architectural"
                  className="w-full text-sm border border-gray-200 rounded-xl px-3 py-2.5 focus:outline-none focus:ring-2 focus:ring-[#D2B896]"
                />
              </div>
            </div>

            <div className="flex justify-end gap-2 text-sm pt-3 border-t border-gray-100">
              <button
                type="button"
                onClick={() => setShowLinkModal(false)}
                className="px-4 py-2 border border-gray-200 rounded-xl text-gray-700 hover:bg-gray-50 transition"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleApplyLink}
                disabled={!linkUrl.trim()}
                style={{ backgroundColor: accentColor }}
                className="px-5 py-2 text-white rounded-xl font-bold shadow-sm disabled:opacity-50 hover:opacity-90 transition cursor-pointer"
              >
                Insert Link
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Image Insertion Modal */}
      {showImageModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 font-body">
          <div className="w-full max-w-md bg-white rounded-2xl p-6 shadow-xl space-y-4 border border-gray-100">
            <div>
              <h3 className="text-lg font-display font-bold text-[#121A2D]">Insert Editorial Image</h3>
              <p className="text-xs text-gray-500">Upload an image or provide a URL with a descriptive caption.</p>
            </div>

            <div className="space-y-3">
              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">Image</label>
                <input
                  type="file"
                  ref={imageInputRef}
                  accept="image/jpeg,image/png,image/gif,image/webp"
                  onChange={async (e) => {
                    const file = e.target.files?.[0];
                    if (file) {
                      setUploadingImage(true);
                      try {
                        const url = await uploadImage(file);
                        setImageUrl(url);
                      } catch (error) {
                        alert(error instanceof Error ? error.message : "Upload failed");
                      } finally {
                        setUploadingImage(false);
                      }
                    }
                  }}
                  className="hidden"
                />
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => imageInputRef.current?.click()}
                    disabled={uploadingImage}
                    className="rounded-lg border border-gray-200 px-3 py-2 text-xs font-medium text-gray-700 hover:bg-gray-50 transition disabled:opacity-60"
                  >
                    {uploadingImage ? "Uploading..." : "Upload"}
                  </button>
                  <input
                    type="url"
                    value={imageUrl}
                    onChange={(e) => setImageUrl(e.target.value)}
                    placeholder="Or paste image URL"
                    className="flex-1 text-sm border border-gray-200 rounded-xl px-3 py-2 focus:outline-none focus:ring-1 focus:ring-[#D2B896]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">Caption</label>
                <input
                  type="text"
                  value={imageCaption}
                  onChange={(e) => setImageCaption(e.target.value)}
                  placeholder="Fig 1. Minimalist architectural concrete framing."
                  className="w-full text-sm border border-gray-200 rounded-xl px-3 py-2 focus:outline-none focus:ring-1 focus:ring-[#D2B896]"
                />
              </div>
            </div>

            <div className="flex justify-end gap-2 text-sm pt-2">
              <button
                type="button"
                onClick={() => setShowImageModal(false)}
                className="px-4 py-2 border border-gray-200 rounded-lg text-gray-700"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={insertImage}
                disabled={!imageUrl || uploadingImage}
                className="px-4 py-2 bg-[#121A2D] text-white rounded-lg font-medium disabled:opacity-60"
              >
                Insert Node
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Editor CSS Styling */}
      <style dangerouslySetInnerHTML={{ __html: `
        .ProseMirror {
          outline: none !important;
          min-height: 380px;
        }
        .ProseMirror p.is-editor-empty:first-child::before {
          content: attr(data-placeholder);
          float: left;
          color: #9ca3af;
          pointer-events: none;
          height: 0;
        }
        .ProseMirror a.editor-custom-link {
          color: ${accentColor};
          font-weight: 600;
          text-decoration: underline;
          text-underline-offset: 4px;
        }
        .ProseMirror blockquote {
          border-left: 4px solid ${accentColor};
          padding-left: 1.25rem;
          font-style: italic;
          font-family: serif;
          margin: 1.5rem 0;
          color: #374151;
        }
        .ProseMirror pre {
          background: #1e1e1e;
          color: #f8f8f2;
          padding: 1rem;
          border-radius: 8px;
          overflow-x: auto;
          font-family: monospace;
          margin: 1.5rem 0;
        }
        .ProseMirror figure {
          margin: 2rem 0;
          border: 1px dashed #cbd5e1;
          padding: 0.75rem;
          border-radius: 12px;
          background: #f8fafc;
        }
        .ProseMirror figure img {
          max-height: 420px;
          width: 100%;
          object-fit: cover;
          border-radius: 8px;
        }
        .ProseMirror figcaption {
          text-align: center;
          font-size: 0.85rem;
          color: #64748b;
          margin-top: 0.5rem;
          font-style: italic;
        }
        .ProseMirror div[data-type="callout"] {
          border-left: 4px solid ${accentColor};
          background: rgba(18, 26, 45, 0.04);
          padding: 1rem 1.25rem;
          border-radius: 8px;
          margin: 1.5rem 0;
        }
        .ProseMirror ul {
          list-style-type: disc;
          padding-left: 1.5rem;
          margin: 1rem 0;
        }
        .ProseMirror ul li {
          margin: 0.35rem 0;
        }
        .ProseMirror ul li::marker {
          color: ${accentColor};
        }
        .ProseMirror ol {
          list-style-type: decimal;
          padding-left: 1.5rem;
          margin: 1rem 0;
        }
        .ProseMirror ol li {
          margin: 0.35rem 0;
        }
        .ProseMirror ol li::marker {
          color: ${accentColor};
          font-weight: 600;
        }
        .ProseMirror h2 {
          font-size: 1.65rem;
          font-weight: 700;
          color: #121A2D;
          margin: 1.75rem 0 0.85rem 0;
          line-height: 1.3;
        }
        .ProseMirror h3 {
          font-size: 1.3rem;
          font-weight: 600;
          color: #1E293B;
          margin: 1.35rem 0 0.6rem 0;
          line-height: 1.4;
        }
      `}} />
    </div>
  );
}


