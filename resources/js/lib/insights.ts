export type InsightHeading = {
    id: string;
    text: string;
    level: number;
};

export function headingId(value: string): string {
    return value
        .normalize('NFKD')
        .replace(/[\u0300-\u036f]/g, '')
        .toLowerCase()
        .replace(/[^a-z0-9\s-]/g, '')
        .trim()
        .replace(/\s+/g, '-')
        .replace(/-+/g, '-') || 'section';
}

export function inlineText(node: any): string {
    if (!node) return '';
    if (typeof node === 'string') return node;
    if (typeof node.text === 'string') return node.text;
    return Array.isArray(node.content) ? node.content.map(inlineText).join('') : '';
}

export function extractHeadings(content: any): InsightHeading[] {
    const headings: InsightHeading[] = [];
    const visit = (node: any) => {
        if (!node || typeof node !== 'object') return;

        if (node.type === 'heading') {
            const text = inlineText(node);
            headings.push({
                id: headingId(text),
                text,
                level: Number(node.attrs?.level || 2),
            });
        }

        if (Array.isArray(node.content)) node.content.forEach(visit);
    };

    if (content?.type === 'doc') visit(content);
    return headings;
}

export function formatInsightDate(value?: string | null): string {
    if (!value) return '';

    return new Date(value).toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
    });
}

export function formatInsightMonth(value?: string | null): string {
    if (!value) return '';

    return new Date(value).toLocaleDateString('en-US', {
        month: 'short',
        year: 'numeric',
    });
}
