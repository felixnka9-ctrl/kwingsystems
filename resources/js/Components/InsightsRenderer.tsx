import { Fragment, ReactNode } from 'react';
import { getImageUrl } from '../lib/getImageUrl';
import { headingId, inlineText } from '../lib/insights';

function renderInline(nodes: any[] = [], accentColor: string, keyPrefix: string): ReactNode {
    return nodes.map((node, index) => {
        const key = keyPrefix + '-' + index;

        if (node?.type === 'hardBreak') return <br key={key} />;
        if (node?.type !== 'text') return <Fragment key={key}>{renderInline(node?.content || [], accentColor, key)}</Fragment>;

        let result: ReactNode = node.text || '';
        const marks = node.marks || [];

        marks.forEach((mark: any) => {
            if (mark.type === 'bold') result = <strong key={key + '-bold'}>{result}</strong>;
            if (mark.type === 'italic') result = <em key={key + '-italic'}>{result}</em>;
            if (mark.type === 'strike') result = <s key={key + '-strike'}>{result}</s>;
            if (mark.type === 'code') result = <code key={key + '-code'}>{result}</code>;
            if (mark.type === 'link') {
                result = (
                    <a
                        key={key + '-link'}
                        href={mark.attrs?.href}
                        target={mark.attrs?.target || '_blank'}
                        rel={mark.attrs?.rel || 'noopener noreferrer'}
                        style={{ color: accentColor }}
                    >
                        {result}
                    </a>
                );
            }
            if (mark.type === 'textStyle' && mark.attrs?.color) {
                result = <span key={key + '-color'} style={{ color: mark.attrs.color }}>{result}</span>;
            }
        });

        return <Fragment key={key}>{result}</Fragment>;
    });
}

function renderTiptapNode(node: any, index: number, accentColor: string): ReactNode {
    if (!node) return null;
    const key = 'tiptap-' + index;
    const children = node.content || [];

    switch (node.type) {
        case 'doc':
            return <Fragment key={key}>{children.map((child: any, childIndex: number) => renderTiptapNode(child, childIndex, accentColor))}</Fragment>;
        case 'paragraph':
            return <p key={key}>{renderInline(children, accentColor, key)}</p>;
        case 'heading': {
            const level = Number(node.attrs?.level || 2);
            const Tag = level === 2 ? 'h2' : 'h3';
            const text = inlineText(node);
            return <Tag key={key} id={headingId(text)}>{renderInline(children, accentColor, key)}</Tag>;
        }
        case 'bulletList':
            return <ul key={key}>{children.map((child: any, childIndex: number) => renderTiptapNode(child, childIndex, accentColor))}</ul>;
        case 'orderedList':
            return <ol key={key}>{children.map((child: any, childIndex: number) => renderTiptapNode(child, childIndex, accentColor))}</ol>;
        case 'listItem':
            return <li key={key}>{children.map((child: any, childIndex: number) => renderTiptapNode(child, childIndex, accentColor))}</li>;
        case 'blockquote':
            return <blockquote key={key} style={{ borderColor: accentColor }}>{children.map((child: any, childIndex: number) => renderTiptapNode(child, childIndex, accentColor))}</blockquote>;
        case 'codeBlock':
            return <pre key={key}><code>{inlineText(node)}</code></pre>;
        case 'horizontalRule':
            return <hr key={key} />;
        case 'figure':
        case 'image': {
            const source = getImageUrl(node.attrs?.src || node.attrs?.url || node.attrs?.file?.url || '');
            const caption = node.attrs?.caption || node.attrs?.alt || '';
            return (
                <figure key={key}>
                    {source && <img src={source} alt={caption} />}
                    {caption && <figcaption>{caption}</figcaption>}
                </figure>
            );
        }
        case 'callout':
            return <div key={key} data-type="callout" style={{ borderColor: accentColor }}>{children.map((child: any, childIndex: number) => renderTiptapNode(child, childIndex, accentColor))}</div>;
        case 'text':
            return <Fragment key={key}>{renderInline([node], accentColor, key)}</Fragment>;
        default:
            return <Fragment key={key}>{children.map((child: any, childIndex: number) => renderTiptapNode(child, childIndex, accentColor))}</Fragment>;
    }
}

function renderLegacyBlock(block: any, index: number, accentColor: string): ReactNode {
    const data = block?.data || block || {};
    const key = 'legacy-' + index;

    if (block?.type === 'header') {
        const level = data.level || 2;
        const Tag = level === 2 ? 'h2' : 'h3';
        return <Tag key={key} id={headingId(data.text || '')}>{data.text}</Tag>;
    }

    if (block?.type === 'paragraph') {
        return <p key={key} dangerouslySetInnerHTML={{ __html: data.text || '' }} />;
    }

    if (block?.type === 'list') {
        const ListTag = data.style === 'ordered' ? 'ol' : 'ul';
        return (
            <ListTag key={key}>
                {(data.items || []).map((item: string, itemIndex: number) => (
                    <li key={key + '-' + itemIndex} dangerouslySetInnerHTML={{ __html: item }} />
                ))}
            </ListTag>
        );
    }

    if (block?.type === 'image') {
        const source = getImageUrl(data.file?.url || data.url || '');
        return (
            <figure key={key}>
                {source && <img src={source} alt={data.caption || 'Insights illustration'} />}
                {data.caption && <figcaption>{data.caption}</figcaption>}
            </figure>
        );
    }

    if (block?.type === 'quote') {
        return <blockquote key={key} style={{ borderColor: accentColor }}>{data.text}</blockquote>;
    }

    return null;
}

export default function InsightsRenderer({ content, accentColor = '#B23A48' }: { content: any; accentColor?: string }) {
    if (!content) return null;

    const isLegacy = Array.isArray(content) || Array.isArray(content.blocks);
    const blocks = Array.isArray(content) ? content : content.blocks;

    if (isLegacy) {
        return <div className="prose-article">{blocks.map((block: any, index: number) => renderLegacyBlock(block, index, accentColor))}</div>;
    }

    return <div className="prose-article">{renderTiptapNode(content, 0, accentColor)}</div>;
}
