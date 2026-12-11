import { useRef, useState } from 'react';
import type { ReactNodeViewProps } from '@tiptap/react';
import EditorBlockCard, { useEditorBlockContext } from './EditorBlockCard';
import { getImageUrl } from '../lib/getImageUrl';

export default function FigureNodeView({
  node,
  selected,
  selectionInside,
  editor,
  getPos,
  updateAttributes,
  deleteNode,
}: ReactNodeViewProps) {
  const { isEditorFocused, uploadImage, exitAfterNode } = useEditorBlockContext();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [showUrlEditor, setShowUrlEditor] = useState(false);
  const [draftUrl, setDraftUrl] = useState(String(node.attrs.src || ''));
  const [isFocusedWithin, setIsFocusedWithin] = useState(false);

  const src = String(node.attrs.src || '');
  const caption = String(node.attrs.caption || node.attrs.alt || '');
  const resolvedSrc = getImageUrl(src);

  const isActive = Boolean((selected && isEditorFocused) || selectionInside || isFocusedWithin || showUrlEditor);

  const selectThisNode = () => {
    const pos = getPos();
    if (typeof pos === 'number') {
      editor.chain().focus().setNodeSelection(pos).run();
    }
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    setUploading(true);
    setUploadError(null);
    try {
      const uploadedUrl = await uploadImage(file);
      updateAttributes({ src: uploadedUrl });
      setDraftUrl(uploadedUrl);
      setShowUrlEditor(false);
    } catch (error) {
      setUploadError(error instanceof Error ? error.message : 'Image upload failed. Please try again.');
    } finally {
      setUploading(false);
    }
  };

  const handleApplyUrl = () => {
    const trimmed = draftUrl.trim();
    if (!trimmed) return;
    updateAttributes({ src: trimmed });
    setShowUrlEditor(false);
    setUploadError(null);
  };

  return (
    <EditorBlockCard
      label="Image"
      helperText="Edit caption below or replace image"
      isActive={isActive}
      className={resolvedSrc ? '!w-fit min-w-[260px] max-w-full mx-auto' : 'w-full'}
      onFocusCapture={() => setIsFocusedWithin(true)}
      onBlurCapture={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node)) {
          setIsFocusedWithin(false);
          setShowUrlEditor(false);
        }
      }}
      onExitBlock={() => exitAfterNode(editor, getPos, node.nodeSize)}
      onDeleteBlock={deleteNode}
      actions={
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            disabled={uploading}
            onMouseDown={(e) => {
              e.preventDefault();
              e.stopPropagation();
            }}
            onClick={(e) => {
              e.stopPropagation();
              fileInputRef.current?.click();
            }}
            className="rounded-md border border-gray-200 bg-white px-2 py-0.5 text-[11px] font-medium text-gray-700 transition hover:bg-gray-100 disabled:opacity-60 cursor-pointer"
          >
            {uploading ? 'Uploading...' : 'Replace Image'}
          </button>
          <button
            type="button"
            onMouseDown={(e) => {
              e.preventDefault();
              e.stopPropagation();
            }}
            onClick={(e) => {
              e.stopPropagation();
              setDraftUrl(src);
              setShowUrlEditor((prev) => !prev);
            }}
            className="rounded-md border border-gray-200 bg-white px-2 py-0.5 text-[11px] font-medium text-gray-700 transition hover:bg-gray-100 cursor-pointer"
          >
            {showUrlEditor ? 'Hide URL' : 'Edit URL'}
          </button>
        </div>
      }
    >
      <figure
        data-type="figure"
        contentEditable={false}
        onClick={selectThisNode}
        className="m-0 flex flex-col items-center select-none"
      >
        <input
          ref={fileInputRef}
          type="file"
          accept="image/jpeg,image/png,image/gif,image/webp"
          onChange={handleFileChange}
          className="hidden"
        />

        {resolvedSrc ? (
          <div className="relative flex justify-center w-full">
            <img
              src={resolvedSrc}
              alt={caption || 'Editorial image'}
              title={node.attrs.title || undefined}
              className="block max-h-[480px] max-w-full w-auto h-auto rounded-lg object-contain bg-gray-50"
            />
          </div>
        ) : (
          <button
            type="button"
            onMouseDown={(e) => e.stopPropagation()}
            onClick={(e) => {
              e.stopPropagation();
              fileInputRef.current?.click();
            }}
            className="flex w-full min-h-[160px] flex-col items-center justify-center gap-2 rounded-lg border-2 border-dashed border-gray-300 bg-gray-50 p-6 text-center text-xs text-gray-500 transition hover:border-gray-400 hover:bg-gray-100 cursor-pointer"
          >
            <span className="font-semibold text-gray-700">No image selected</span>
            <span>Click to upload an image or use Edit URL above</span>
          </button>
        )}

        {uploadError && (
          <p className="mt-2 text-xs font-medium text-red-600">{uploadError}</p>
        )}

        {showUrlEditor && (
          <div
            onMouseDown={(e) => e.stopPropagation()}
            onClick={(e) => e.stopPropagation()}
            className="mt-3 flex w-full min-w-[240px] flex-col sm:flex-row items-stretch sm:items-center gap-2 rounded-lg border border-gray-200 bg-gray-50 p-2"
          >
            <input
              type="url"
              value={draftUrl}
              onChange={(e) => setDraftUrl(e.target.value)}
              onKeyDown={(e) => {
                e.stopPropagation();
                if (e.key === 'Enter') {
                  e.preventDefault();
                  handleApplyUrl();
                } else if (e.key === 'Escape') {
                  setShowUrlEditor(false);
                }
              }}
              placeholder="https://... or /assets/images/..."
              className="flex-1 rounded-md border border-gray-200 bg-white px-2.5 py-1.5 text-xs text-gray-800 focus:outline-none focus:ring-2 focus:ring-[#D2B896]"
            />
            <button
              type="button"
              onClick={handleApplyUrl}
              disabled={!draftUrl.trim()}
              className="rounded-md bg-[#121A2D] px-3 py-1.5 text-xs font-semibold text-white transition hover:opacity-90 disabled:opacity-50 cursor-pointer"
            >
              Update
            </button>
          </div>
        )}

        {/* Inline Caption Input when active, or static figcaption when inactive */}
        {isActive ? (
          <div
            onMouseDown={(e) => e.stopPropagation()}
            onClick={(e) => e.stopPropagation()}
            className="mt-2.5 w-full min-w-[220px]"
          >
            <input
              type="text"
              value={caption}
              onChange={(e) =>
                updateAttributes({
                  caption: e.target.value,
                  alt: e.target.value,
                })
              }
              onKeyDown={(e) => {
                e.stopPropagation();
                if (e.key === 'Enter') {
                  e.preventDefault();
                  exitAfterNode(editor, getPos, node.nodeSize);
                }
              }}
              placeholder="Add an optional image caption (Fig 1...)"
              className="w-full rounded-lg border border-gray-200 bg-gray-50/70 px-3 py-1.5 text-center text-xs italic text-gray-700 placeholder:text-gray-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#D2B896]"
            />
          </div>
        ) : (
          caption && (
            <figcaption className="mt-2 text-center text-xs italic text-gray-500">
              {caption}
            </figcaption>
          )
        )}
      </figure>
    </EditorBlockCard>
  );
}
