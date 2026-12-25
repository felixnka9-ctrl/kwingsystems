import { createContext, useContext, type ReactNode } from 'react';
import { NodeViewContent, NodeViewWrapper, type Editor } from '@tiptap/react';
import type { Level } from '@tiptap/extension-heading';

export type EditorBlockContextValue = {
  accentColor: string;
  isEditorFocused: boolean;
  uploadEndpoint: string;
  uploadImage: (file: File) => Promise<string>;
  openImageCropper: (file: File, onUploaded: (url: string) => void) => void;
  exitAfterNode: (editor: Editor, getPos: () => number | undefined, nodeSize: number) => void;
};

const defaultExitAfterNode = (editor: Editor, getPos: () => number | undefined, nodeSize: number) => {
  const pos = getPos();
  if (typeof pos !== 'number') {
    editor.chain().focus('end').unsetAllMarks().run();
    return;
  }

  const afterPos = pos + nodeSize;
  const resolvedAfter = editor.state.doc.resolve(Math.min(afterPos, editor.state.doc.content.size));
  const nextNode = resolvedAfter.nodeAfter;

  if (nextNode && nextNode.type.name === 'paragraph') {
    const targetPos = Math.min(afterPos + 1, editor.state.doc.content.size);
    editor.chain().focus().setTextSelection(targetPos).unsetAllMarks().run();
    return;
  }

  editor
    .chain()
    .focus()
    .insertContentAt(afterPos, { type: 'paragraph' })
    .setTextSelection(afterPos + 1)
    .unsetAllMarks()
    .run();
};

const EditorBlockContext = createContext<EditorBlockContextValue>({
  accentColor: '#B23A48',
  isEditorFocused: false,
  uploadEndpoint: '/admin/upload',
  uploadImage: async () => {
    throw new Error('Upload handler not configured');
  },
  openImageCropper: () => {},
  exitAfterNode: defaultExitAfterNode,
});

export const EditorBlockProvider = EditorBlockContext.Provider;

export const useEditorBlockContext = () => useContext(EditorBlockContext);

export { defaultExitAfterNode };

export type EditorBlockCardProps = {
  label: string;
  helperText?: string;
  isActive: boolean;
  accentColor?: string;
  actions?: ReactNode;
  onExitBlock?: () => void;
  onDeleteBlock?: () => void;
  className?: string;
  contentAs?: 'div' | 'h2' | 'h3' | 'blockquote' | 'ul' | 'ol';
  contentClassName?: string;
  contentDataType?: string;
  children?: ReactNode;
  onFocusCapture?: () => void;
  onBlurCapture?: (e: React.FocusEvent<HTMLDivElement>) => void;
};

export default function EditorBlockCard({
  label,
  helperText,
  isActive,
  accentColor,
  actions,
  onExitBlock,
  onDeleteBlock,
  className = '',
  contentAs = 'div',
  contentClassName = '',
  contentDataType,
  children,
  onFocusCapture,
  onBlurCapture,
}: EditorBlockCardProps) {
  const ctx = useEditorBlockContext();
  const activeColor = accentColor || ctx.accentColor || '#B23A48';

  return (
    <NodeViewWrapper
      data-editor-block-card="true"
      data-active={isActive ? 'true' : 'false'}
      onFocusCapture={onFocusCapture}
      onBlurCapture={onBlurCapture}
      style={isActive ? { borderColor: activeColor } : undefined}
      className={`group relative my-3 w-full max-w-full rounded-xl transition-all duration-150 ${
        isActive
          ? 'border-2 bg-white px-3.5 py-2.5 sm:px-4 sm:py-3 shadow-sm ring-4 ring-[#121A2D]/5'
          : 'border border-transparent px-2.5 py-1.5 sm:px-3 hover:border-gray-200 hover:bg-gray-50/50'
      } ${className}`}
    >
      {/* Active Card Header Bar */}
      {isActive && (
        <div
          contentEditable={false}
          onMouseDown={(e) => e.stopPropagation()}
          className="mb-2 flex flex-wrap items-center justify-between gap-2 border-b border-gray-100 pb-2 select-none"
        >
          <div className="flex items-center gap-2">
            <span
              style={{ backgroundColor: activeColor }}
              className="inline-flex items-center rounded-md px-2 py-0.5 text-[11px] font-semibold tracking-wide text-white shadow-xs"
            >
              {label}
            </span>
            {helperText && (
              <span className="text-[11px] text-gray-500 hidden sm:inline">
                {helperText}
              </span>
            )}
          </div>

          <div className="flex items-center gap-1.5">
            {actions}
            {onExitBlock && (
              <button
                type="button"
                onMouseDown={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                }}
                onClick={(e) => {
                  e.stopPropagation();
                  onExitBlock();
                }}
                className="rounded-md border border-gray-200 bg-gray-50 px-2 py-0.5 text-[11px] font-medium text-gray-700 transition hover:bg-gray-100 cursor-pointer"
                title="Continue writing normal text below this block"
              >
                Continue below ↵
              </button>
            )}
            {onDeleteBlock && (
              <button
                type="button"
                onMouseDown={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                }}
                onClick={(e) => {
                  e.stopPropagation();
                  onDeleteBlock();
                }}
                className="rounded-md border border-red-200 bg-red-50 px-2 py-0.5 text-[11px] font-medium text-red-600 transition hover:bg-red-100 cursor-pointer"
                title="Remove this block"
              >
                Remove
              </button>
            )}
          </div>
        </div>
      )}

      {/* Editable Content or Custom Body */}
      {children ?? (
        contentAs === 'h2' ? (
          <NodeViewContent<'h2'> as="h2" data-type={contentDataType} className={contentClassName} />
        ) : contentAs === 'h3' ? (
          <NodeViewContent<'h3'> as="h3" data-type={contentDataType} className={contentClassName} />
        ) : contentAs === 'blockquote' ? (
          <NodeViewContent<'blockquote'> as="blockquote" data-type={contentDataType} className={contentClassName} />
        ) : contentAs === 'ul' ? (
          <NodeViewContent<'ul'> as="ul" data-type={contentDataType} className={contentClassName} />
        ) : contentAs === 'ol' ? (
          <NodeViewContent<'ol'> as="ol" data-type={contentDataType} className={contentClassName} />
        ) : (
          <NodeViewContent<'div'> as="div" data-type={contentDataType} className={contentClassName} />
        )
      )}

      {/* Mobile Helper Cue when active */}
      {isActive && helperText && (
        <div
          contentEditable={false}
          className="mt-2 pt-1.5 border-t border-gray-100 text-[10px] text-gray-400 sm:hidden select-none"
        >
          {helperText}
        </div>
      )}
    </NodeViewWrapper>
  );
}

export function getHeadingLabel(level: Level | number): string {
  return Number(level) === 2 ? 'H2 Title' : 'H3 Subtitle';
}
