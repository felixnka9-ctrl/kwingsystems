import Image from '@tiptap/extension-image';
import { mergeAttributes } from '@tiptap/core';

export const Figure = Image.extend({
    name: 'figure',

    addAttributes() {
        return {
            ...this.parent?.(),
            caption: {
                default: '',
            },
        };
    },

    parseHTML() {
        return [{ tag: 'figure[data-type="figure"]' }];
    },

    renderHTML({ node, HTMLAttributes }) {
        return [
            'figure',
            { 'data-type': 'figure' },
            ['img', mergeAttributes(HTMLAttributes, { src: node.attrs.src, alt: node.attrs.alt })],
            node.attrs.caption ? ['figcaption', {}, node.attrs.caption] : '',
        ];
    },
});
