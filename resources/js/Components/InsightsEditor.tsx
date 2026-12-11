import { useEditor, EditorContent, NodeViewWrapper, NodeViewContent, ReactNodeViewRenderer, type Editor, type ReactNodeViewProps } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import Heading from "@tiptap/extension-heading";
import BulletList from "@tiptap/extension-bullet-list";
import OrderedList from "@tiptap/extension-ordered-list";
import Blockquote from "@tiptap/extension-blockquote";
import { TextStyle } from "@tiptap/extension-text-style";
import { Color } from "@tiptap/extension-color";
import { CodeBlockLowlight } from "@tiptap/extension-code-block-lowlight";
import { Placeholder } from "@tiptap/extension-placeholder";
import LinkExtension from "@tiptap/extension-link";
import { common, createLowlight } from "lowlight";
import { Figure } from "../lib/tiptap/figure";
import { Callout } from "../lib/tiptap/callout";
import EditorBlockCard, { EditorBlockProvider, defaultExitAfterNode, getHeadingLabel, useEditorBlockContext } from "./EditorBlockCard";
import RobustImageCropper from "./RobustImageCropper";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";

const lowlight = createLowlight(common);

function isNestedInsideContainerBlock(editor: Editor, getPos: () => number | undefined): boolean {
  const pos = getPos();
  if (typeof pos !== "number") return false;
  const $pos = editor.state.doc.resolve(pos);
  return $pos.depth > 0 && ["listItem", "blockquote", "callout"].includes($pos.parent.type.name);
}

function HeadingBlockNodeView({ node, selected, selectionInside, editor, getPos, deleteNode }: ReactNodeViewProps) {
  const { isEditorFocused, exitAfterNode } = useEditorBlockContext();
  const level = Number(node.attrs?.level || 2) === 3 ? 3 : 2;
  const isActive = Boolean(isEditorFocused && (selected || selectionInside));

  if (isNestedInsideContainerBlock(editor, getPos)) {
    return (
      <NodeViewWrapper>
        {level === 2 ? <NodeViewContent<'h2'> as="h2" /> : <NodeViewContent<'h3'> as="h3" />}
      </NodeViewWrapper>
    );
  }

  return (
    <EditorBlockCard
      label={getHeadingLabel(level)}
      helperText="Section heading • Click outside or Continue below for normal text"
      isActive={isActive}
      contentAs={level === 2 ? "h2" : "h3"}
      contentClassName="!m-0"
      onExitBlock={() => exitAfterNode(editor, getPos, node.nodeSize)}
      onDeleteBlock={deleteNode}
    />
  );
}

function BulletListBlockNodeView({ node, selected, selectionInside, editor, getPos, deleteNode }: ReactNodeViewProps) {
  const { isEditorFocused, exitAfterNode } = useEditorBlockContext();
  const isActive = Boolean(isEditorFocused && (selected || selectionInside));

  if (isNestedInsideContainerBlock(editor, getPos)) {
    return (
      <NodeViewWrapper>
        <NodeViewContent as="div" />
      </NodeViewWrapper>
    );
  }

  return (
    <EditorBlockCard
      label="Bullet List"
      helperText="Press Enter for next item • Press Enter twice or click outside to exit"
      isActive={isActive}
      contentAs="div"
      onExitBlock={() => exitAfterNode(editor, getPos, node.nodeSize)}
      onDeleteBlock={deleteNode}
    />
  );
}

function OrderedListBlockNodeView({ node, selected, selectionInside, editor, getPos, deleteNode }: ReactNodeViewProps) {
  const { isEditorFocused, exitAfterNode } = useEditorBlockContext();
  const isActive = Boolean(isEditorFocused && (selected || selectionInside));

  if (isNestedInsideContainerBlock(editor, getPos)) {
    return (
      <NodeViewWrapper>
        <NodeViewContent as="div" />
      </NodeViewWrapper>
    );
  }

  return (
    <EditorBlockCard
      label="Numbered List"
      helperText="Press Enter for next item • Press Enter twice or click outside to exit"
      isActive={isActive}
      contentAs="div"
      onExitBlock={() => exitAfterNode(editor, getPos, node.nodeSize)}
      onDeleteBlock={deleteNode}
    />
  );
}

function BlockquoteBlockNodeView({ node, selected, selectionInside, editor, getPos, deleteNode }: ReactNodeViewProps) {
  const { isEditorFocused, exitAfterNode } = useEditorBlockContext();
  const isActive = Boolean(isEditorFocused && (selected || selectionInside));

  return (
    <EditorBlockCard
      label="Quote"
      helperText="Editorial quote • Click outside or Continue below for normal text"
      isActive={isActive}
      contentAs="div"
      onExitBlock={() => exitAfterNode(editor, getPos, node.nodeSize)}
      onDeleteBlock={deleteNode}
    />
  );
}

function CalloutBlockNodeView({ node, selected, selectionInside, editor, getPos, deleteNode }: ReactNodeViewProps) {
  const { isEditorFocused, exitAfterNode } = useEditorBlockContext();
  const isActive = Boolean(isEditorFocused && (selected || selectionInside));

  return (
    <EditorBlockCard
      label="Callout"
      helperText="Highlighted notice box • Click outside or Continue below for normal text"
      isActive={isActive}
      contentAs="div"
      contentDataType="callout"
      onExitBlock={() => exitAfterNode(editor, getPos, node.nodeSize)}
      onDeleteBlock={deleteNode}
    />
  );
}

const CardHeading = Heading.extend({
  addNodeView() {
    return ReactNodeViewRenderer(HeadingBlockNodeView);
  },
});

const CardBulletList = BulletList.extend({
  addNodeView() {
    return ReactNodeViewRenderer(BulletListBlockNodeView, {
      contentDOMElementTag: "ul",
    });
  },
});

const CardOrderedList = OrderedList.extend({
  addNodeView() {
    return ReactNodeViewRenderer(OrderedListBlockNodeView, {
      contentDOMElementTag: "ol",
    });
  },
});

const CardBlockquote = Blockquote.extend({
  addNodeView() {
    return ReactNodeViewRenderer(BlockquoteBlockNodeView, {
      contentDOMElementTag: "blockquote",
    });
  },
});

const CardCallout = Callout.extend({
  addNodeView() {
    return ReactNodeViewRenderer(CalloutBlockNodeView);
  },
});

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

  // Shared cropper modal state for editorial images (modal + FigureNodeView)
  const [cropSourceData, setCropSourceData] = useState<string | null>(null);
  const [croppedEditorFile, setCroppedEditorFile] = useState<File | null>(null);
  const [cropError, setCropError] = useState<string | null>(null);
  const cropCallbackRef = useRef<((url: string) => void) | null>(null);

  // Named link modal state
  const [showLinkModal, setShowLinkModal] = useState(false);
  const [linkDisplayName, setLinkDisplayName] = useState("");
  const [linkUrl, setLinkUrl] = useState("");
  const [isEditorFocused, setIsEditorFocused] = useState(false);

  const editorWrapperRef = useRef<HTMLDivElement>(null);
  const editorCanvasRef = useRef<HTMLDivElement>(null);

  const uploadImage = useCallback(async (file: File): Promise<string> => {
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
  }, [uploadEndpoint]);

  const editor = useEditor({
    extensions: [
      StarterKit.configure({
        codeBlock: false,
        heading: false,
        link: false,
        bulletList: false,
        orderedList: false,
        blockquote: false,
      }),
      CardHeading.configure({
        levels: [2, 3],
      }),
      CardBulletList,
      CardOrderedList,
      CardBlockquote,
      TextStyle,
      Color,
      Figure,
      CardCallout,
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
    onFocus: () => {
      setIsEditorFocused(true);
    },
    onBlur: () => {
      setIsEditorFocused(false);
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

  // Ensure a standard paragraph at the end of the document and focus it
  const focusTrailingParagraph = useCallback(() => {
    if (!editor) return;
    const { doc } = editor.state;
    const lastNode = doc.lastChild;

    if (!lastNode || lastNode.type.name !== "paragraph") {
      const endPos = doc.content.size;
      editor
        .chain()
        .focus()
        .insertContentAt(endPos, { type: "paragraph" })
        .setTextSelection(endPos + 1)
        .unsetAllMarks()
        .run();
      return;
    }

    editor.chain().focus("end").unsetAllMarks().run();
  }, [editor]);

  const openImageCropper = useCallback((file: File, onUploaded: (url: string) => void) => {
    setCropError(null);
    setCroppedEditorFile(null);
    cropCallbackRef.current = onUploaded;
    const reader = new FileReader();
    reader.onload = () => {
      setCropSourceData(reader.result as string);
    };
    reader.readAsDataURL(file);
  }, []);

  const handleApplyEditorCrop = async () => {
    if (!croppedEditorFile) return;
    setUploadingImage(true);
    setCropError(null);
    try {
      const url = await uploadImage(croppedEditorFile);
      cropCallbackRef.current?.(url);
      setCropSourceData(null);
      setCroppedEditorFile(null);
      cropCallbackRef.current = null;
    } catch (error) {
      setCropError(error instanceof Error ? error.message : "Image upload failed.");
    } finally {
      setUploadingImage(false);
    }
  };

  const handleCancelEditorCrop = () => {
    if (uploadingImage) return;
    setCropSourceData(null);
    setCroppedEditorFile(null);
    setCropError(null);
    cropCallbackRef.current = null;
  };

  // Click-outside handler: cleanly exit active block card when clicking outside cards/toolbars/modals
  useEffect(() => {
    if (!editor) return;

    const handleDocumentMouseDown = (event: MouseEvent) => {
      if (showLinkModal || showImageModal || cropSourceData) return;

      const target = event.target as HTMLElement | null;
      if (!target) return;

      // Ignore clicks inside block cards, editor canvas, toolbars, status bar, or modals
      if (
        target.closest('[data-editor-block-card="true"]') ||
        target.closest('[data-editor-canvas="true"]') ||
        target.closest('[data-editor-toolbar="true"]') ||
        target.closest('[data-editor-status="true"]') ||
        target.closest('[data-editor-modal="true"]')
      ) {
        return;
      }

      if (editor.isFocused || editor.isActive("figure")) {
        editor.commands.blur();
        setIsEditorFocused(false);
      }
    };

    document.addEventListener("mousedown", handleDocumentMouseDown);
    return () => {
      document.removeEventListener("mousedown", handleDocumentMouseDown);
    };
  }, [editor, showLinkModal, showImageModal, cropSourceData]);

  const blockContextValue = useMemo(
    () => ({
      accentColor,
      isEditorFocused: isEditorFocused || showLinkModal || showImageModal || Boolean(cropSourceData),
      uploadEndpoint,
      uploadImage,
      openImageCropper,
      exitAfterNode: defaultExitAfterNode,
    }),
    [accentColor, isEditorFocused, showLinkModal, showImageModal, cropSourceData, uploadEndpoint, uploadImage, openImageCropper],
  );

  if (!editor) return null;

  // Calculate current active formatting name for status indicator
  const getActiveFormatName = () => {
    if (editor.isActive("heading", { level: 2 })) return "H2 Title";
    if (editor.isActive("heading", { level: 3 })) return "H3 Subtitle";
    if (editor.isActive("bulletList")) return "Bullet List (•)";
    if (editor.isActive("orderedList")) return "Numbered List (1.)";
    if (editor.isActive("blockquote")) return "Quote (“)";
    if (editor.isActive("codeBlock")) return "Code Block (</>)";
    if (editor.isActive("callout")) return "Callout";
    if (editor.isActive("figure")) return "Image";
    return "Normal Text (Paragraph)";
  };

  const isFormattingActive =
    editor.isActive("heading") ||
    editor.isActive("bulletList") ||
    editor.isActive("orderedList") ||
    editor.isActive("blockquote") ||
    editor.isActive("codeBlock") ||
    editor.isActive("callout") ||
    editor.isActive("figure");

  // Single-click Exit Formatting handler
  const handleExitFormatting = () => {
    if (editor.isActive("figure")) {
      const { to } = editor.state.selection;
      const afterPos = Math.min(to, editor.state.doc.content.size);
      const resolved = editor.state.doc.resolve(afterPos);
      if (resolved.nodeAfter?.type.name === "paragraph") {
        editor.chain().focus().setTextSelection(afterPos + 1).unsetAllMarks().run();
      } else {
        editor
          .chain()
          .focus()
          .insertContentAt(afterPos, { type: "paragraph" })
          .setTextSelection(afterPos + 1)
          .unsetAllMarks()
          .run();
      }
      return;
    }

    editor.chain().focus().clearNodes().unsetAllMarks().setParagraph().run();
  };

  const handleEditorCanvasMouseDown = (e: React.MouseEvent<HTMLDivElement>) => {
    const target = e.target as HTMLElement | null;
    if (!target) return;

    // Never intercept clicks inside an active/inactive block card
    if (target.closest('[data-editor-block-card="true"]')) {
      return;
    }

    const proseMirrorEl = editorCanvasRef.current?.querySelector(".ProseMirror");
    const lastChild = proseMirrorEl?.lastElementChild;
    const clickedBelowLastBlock =
      !lastChild || e.clientY > lastChild.getBoundingClientRect().bottom;

    if (clickedBelowLastBlock) {
      e.preventDefault();
      focusTrailingParagraph();
      return;
    }

    // Clicked in outer canvas padding beside blocks (not on text/paragraph directly)
    if (target === editorCanvasRef.current || target === proseMirrorEl) {
      if (isFormattingActive) {
        e.preventDefault();
        focusTrailingParagraph();
      }
    }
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
    <div ref={editorWrapperRef} className="border border-gray-200 rounded-2xl bg-white shadow-sm flex flex-col">
      {/* Sticky Upper Formatting Card (Compact Status + Single-Row Scrollable Toolbar) */}
      <div className="sticky top-0 z-30 rounded-t-2xl overflow-hidden bg-white border-b border-gray-200 shadow-sm">
        {/* Active Formatting Banner & Quick Status Bar */}
        <div
          data-editor-status="true"
          onMouseDown={(e) => e.preventDefault()}
          className="bg-[#121A2D] text-white px-3 py-1.5 text-[11px] flex items-center justify-between gap-2 border-b border-gray-800 overflow-x-auto editor-toolbar-scroll"
        >
          <div className="flex items-center gap-1.5 font-mono shrink-0 whitespace-nowrap">
            <span className="text-[#D2B896] font-semibold uppercase tracking-wider text-[10px]">Format:</span>
            <span className="px-2 py-0.5 rounded bg-white/10 font-medium text-amber-200 border border-white/15">
              {getActiveFormatName()}
            </span>
            {editor.isActive("bold") && <span className="px-1.5 py-0.5 rounded bg-white/10 font-bold">Bold</span>}
            {editor.isActive("italic") && <span className="px-1.5 py-0.5 rounded bg-white/10 italic">Italic</span>}
            {editor.isActive("link") && <span className="px-1.5 py-0.5 rounded bg-blue-500/30 text-blue-200 font-semibold">🔗 Link</span>}
          </div>

          {/* Exit Formatting Button */}
          <button
            type="button"
            onClick={handleExitFormatting}
            disabled={!isFormattingActive && !editor.isActive("bold") && !editor.isActive("italic")}
            className="shrink-0 whitespace-nowrap flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-medium bg-[#D2B896] text-[#121A2D] hover:bg-amber-200 disabled:opacity-40 disabled:pointer-events-none transition shadow-xs cursor-pointer"
            title="Click to reset active block back to standard paragraph text"
          >
            <span>✕ Exit Formatting</span>
          </button>
        </div>

        {/* Single-Row Horizontally Scrollable Formatting Toolbar */}
        <div
          data-editor-toolbar="true"
          onMouseDown={(e) => e.preventDefault()}
          className="flex flex-nowrap items-center gap-1.5 px-3 py-2 bg-white/95 backdrop-blur-md overflow-x-auto select-none editor-toolbar-scroll"
        >
          {/* Text Styles */}
          <button
            type="button"
            onClick={() => editor.chain().focus().toggleBold().run()}
            className={`shrink-0 whitespace-nowrap px-2.5 py-1 rounded-lg text-xs font-bold transition-all border cursor-pointer ${
              editor.isActive("bold")
                ? "bg-[#121A2D] text-white border-[#121A2D] shadow-xs"
                : "border-gray-200 text-gray-700 hover:bg-gray-100"
            }`}
            title="Bold (Ctrl+B)"
          >
            Bold
          </button>

          <button
            type="button"
            onClick={() => editor.chain().focus().toggleItalic().run()}
            className={`shrink-0 whitespace-nowrap px-2.5 py-1 rounded-lg text-xs italic transition-all border cursor-pointer ${
              editor.isActive("italic")
                ? "bg-[#121A2D] text-white border-[#121A2D] shadow-xs"
                : "border-gray-200 text-gray-700 hover:bg-gray-100"
            }`}
            title="Italic (Ctrl+I)"
          >
            Italic
          </button>

          <div className="w-px h-5 bg-gray-200 mx-0.5 shrink-0" />

          {/* Headings */}
          <button
            type="button"
            onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()}
            className={`shrink-0 whitespace-nowrap px-2.5 py-1 rounded-lg text-xs font-bold transition-all border cursor-pointer ${
              editor.isActive("heading", { level: 2 })
                ? "bg-[#121A2D] text-[#D2B896] border-[#121A2D] shadow-xs ring-2 ring-[#121A2D]/20"
                : "border-gray-200 text-gray-700 hover:bg-gray-100"
            }`}
            title="Heading 2 (H2)"
          >
            H2 Title
          </button>

          <button
            type="button"
            onClick={() => editor.chain().focus().toggleHeading({ level: 3 }).run()}
            className={`shrink-0 whitespace-nowrap px-2.5 py-1 rounded-lg text-xs font-bold transition-all border cursor-pointer ${
              editor.isActive("heading", { level: 3 })
                ? "bg-[#121A2D] text-[#D2B896] border-[#121A2D] shadow-xs ring-2 ring-[#121A2D]/20"
                : "border-gray-200 text-gray-700 hover:bg-gray-100"
            }`}
            title="Heading 3 (H3)"
          >
            H3 Subtitle
          </button>

          <div className="w-px h-5 bg-gray-200 mx-0.5 shrink-0" />

          {/* Lists */}
          <button
            type="button"
            onClick={() => editor.chain().focus().toggleBulletList().run()}
            className={`shrink-0 whitespace-nowrap px-2.5 py-1 rounded-lg text-xs font-medium transition-all border cursor-pointer ${
              editor.isActive("bulletList")
                ? "bg-[#121A2D] text-[#D2B896] border-[#121A2D] shadow-xs"
                : "border-gray-200 text-gray-700 hover:bg-gray-100"
            }`}
            title="Bullet List"
          >
            • Bullet List
          </button>

          <button
            type="button"
            onClick={() => editor.chain().focus().toggleOrderedList().run()}
            className={`shrink-0 whitespace-nowrap px-2.5 py-1 rounded-lg text-xs font-medium transition-all border cursor-pointer ${
              editor.isActive("orderedList")
                ? "bg-[#121A2D] text-[#D2B896] border-[#121A2D] shadow-xs"
                : "border-gray-200 text-gray-700 hover:bg-gray-100"
            }`}
            title="Numbered List"
          >
            1. Numbered List
          </button>

          <div className="w-px h-5 bg-gray-200 mx-0.5 shrink-0" />

          {/* Blockquote & Code */}
          <button
            type="button"
            onClick={() => editor.chain().focus().toggleBlockquote().run()}
            className={`shrink-0 whitespace-nowrap px-2.5 py-1 rounded-lg text-xs font-medium transition-all border cursor-pointer ${
              editor.isActive("blockquote")
                ? "bg-[#121A2D] text-[#D2B896] border-[#121A2D] shadow-xs"
                : "border-gray-200 text-gray-700 hover:bg-gray-100"
            }`}
            title="Blockquote"
          >
            “ Quote
          </button>

          <button
            type="button"
            onClick={() => editor.chain().focus().toggleCodeBlock().run()}
            className={`shrink-0 whitespace-nowrap px-2.5 py-1 rounded-lg text-xs font-mono transition-all border cursor-pointer ${
              editor.isActive("codeBlock")
                ? "bg-[#121A2D] text-[#D2B896] border-[#121A2D] shadow-xs"
                : "border-gray-200 text-gray-700 hover:bg-gray-100"
            }`}
            title="Code Block"
          >
            &lt;/&gt; Code
          </button>

          <button
            type="button"
            onClick={insertCallout}
            className={`shrink-0 whitespace-nowrap px-2.5 py-1 rounded-lg text-xs font-medium transition-all border cursor-pointer ${
              editor.isActive("callout")
                ? "bg-[#121A2D] text-[#D2B896] border-[#121A2D] shadow-xs"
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
            className={`shrink-0 whitespace-nowrap px-2.5 py-1 rounded-lg text-xs font-medium transition-all border cursor-pointer ${
              editor.isActive("link")
                ? "bg-blue-50 text-blue-700 font-semibold border-blue-400 shadow-xs"
                : "border-gray-200 text-gray-700 hover:bg-gray-100"
            }`}
            title="Insert or Edit Named Link"
          >
            🔗 {editor.isActive("link") ? "Edit Link" : "Link"}
          </button>

          {editor.isActive("link") && (
            <button
              type="button"
              onClick={handleRemoveLink}
              className="shrink-0 whitespace-nowrap px-2 py-1 rounded-lg text-xs font-medium text-red-600 border border-red-200 bg-red-50 hover:bg-red-100 transition cursor-pointer"
              title="Remove Link"
            >
              Unlink
            </button>
          )}

          <button
            type="button"
            onClick={() => setShowImageModal(true)}
            className="shrink-0 whitespace-nowrap px-2.5 py-1 rounded-lg text-xs font-medium text-gray-700 border border-gray-200 transition-all hover:bg-gray-100 cursor-pointer"
            title="Insert Image with Caption"
          >
            🖼️ Image
          </button>

          <div className="w-px h-5 bg-gray-200 mx-0.5 shrink-0" />

          {/* Undo / Redo */}
          <div className="ml-auto flex items-center gap-1 shrink-0 whitespace-nowrap">
            <button
              type="button"
              onClick={() => editor.chain().focus().undo().run()}
              className="px-2 py-1 rounded-lg text-xs text-gray-600 hover:bg-gray-100 transition cursor-pointer"
              title="Undo"
            >
              ↩️ Undo
            </button>
            <button
              type="button"
              onClick={() => editor.chain().focus().redo().run()}
              className="px-2 py-1 rounded-lg text-xs text-gray-600 hover:bg-gray-100 transition cursor-pointer"
              title="Redo"
            >
              ↪️ Redo
            </button>
          </div>
        </div>
      </div>

      {/* Editor Content Area */}
      <div
        ref={editorCanvasRef}
        data-editor-canvas="true"
        onMouseDown={handleEditorCanvasMouseDown}
        className="p-6 min-h-[380px] bg-white flex-1 focus:outline-none cursor-text"
      >
        <EditorBlockProvider value={blockContextValue}>
          <EditorContent editor={editor} className="prose max-w-none focus:outline-none" />
        </EditorBlockProvider>
      </div>

      {/* Editor Footer Help Bar */}
      <div className="px-4 py-2 bg-gray-50 border-t border-gray-150 rounded-b-2xl text-[11px] text-gray-500 flex flex-wrap items-center justify-between gap-2">
        <span>💡 <strong>Help:</strong> Highlight text to apply links/styles. Press <kbd className="bg-white border rounded px-1">Enter</kbd> twice in lists to return to normal text.</span>
        <span>Sticky toolbar locked to top while scrolling.</span>
      </div>

      {/* Named Link Modal */}
      {showLinkModal && (
        <div data-editor-modal="true" className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 font-body">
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
        <div data-editor-modal="true" className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 font-body">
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
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    e.target.value = "";
                    if (file) {
                      openImageCropper(file, (url) => setImageUrl(url));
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
                    {uploadingImage ? "Uploading..." : "Upload & Crop"}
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

      {/* Shared Editorial Image Cropper Modal */}
      {cropSourceData && (
        <div data-editor-modal="true" className="fixed inset-0 z-[60] flex items-center justify-center bg-black/60 p-4 font-body">
          <div className="w-full max-w-4xl max-h-[90vh] overflow-y-auto rounded-2xl bg-white p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-lg font-semibold text-[#121A2D]">Crop Editorial Image</h3>
                <p className="text-xs text-gray-500">Adjust the crop, then click Apply &amp; Upload to save directly to Cloudflare R2.</p>
              </div>
              <button
                type="button"
                onClick={handleCancelEditorCrop}
                disabled={uploadingImage}
                className="text-sm text-gray-500 hover:text-gray-700 disabled:opacity-50"
              >
                Cancel
              </button>
            </div>

            {cropError && (
              <div className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700">
                {cropError}
              </div>
            )}

            <RobustImageCropper
              image={cropSourceData}
              onCropComplete={setCroppedEditorFile}
            />

            <div className="flex justify-end gap-3 pt-4 border-t border-gray-200">
              <button
                type="button"
                onClick={handleCancelEditorCrop}
                disabled={uploadingImage}
                className="px-5 py-2.5 rounded-lg border border-gray-200 text-sm font-medium text-gray-600 hover:bg-gray-50 disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleApplyEditorCrop}
                disabled={uploadingImage || !croppedEditorFile}
                className="px-5 py-2.5 rounded-lg bg-[#121A2D] text-sm font-medium text-white hover:bg-[#1F2C3D] disabled:opacity-50 cursor-pointer"
              >
                {uploadingImage ? "Uploading to Cloudflare..." : "Apply & Upload"}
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
        .editor-toolbar-scroll {
          scrollbar-width: thin;
          scrollbar-color: #cbd5e1 transparent;
        }
        .editor-toolbar-scroll::-webkit-scrollbar {
          height: 5px;
        }
        .editor-toolbar-scroll::-webkit-scrollbar-track {
          background: transparent;
        }
        .editor-toolbar-scroll::-webkit-scrollbar-thumb {
          background-color: #cbd5e1;
          border-radius: 9999px;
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
          margin: 0;
        }
        .ProseMirror [data-editor-block-card="true"] h2,
        .ProseMirror [data-editor-block-card="true"] h3 {
          margin: 0;
        }
        .ProseMirror [data-editor-block-card="true"] ul,
        .ProseMirror [data-editor-block-card="true"] ol {
          margin: 0.25rem 0;
        }
        .ProseMirror [data-editor-block-card="true"] blockquote {
          margin: 0.25rem 0;
        }
        .ProseMirror [data-editor-block-card="true"] div[data-type="callout"] {
          margin: 0.25rem 0;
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


