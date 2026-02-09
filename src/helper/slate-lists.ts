import { Editor, Element as SlateElement, Transforms } from 'slate';

type ListType = 'ul' | 'ol';

/**
 * Narrow node to a Slate element WITH a string `type` field
 * (TypeScript-safe, production-safe)
 */
const isTypedElement = (
    node: unknown
): node is SlateElement & { type: string } => {
    return (
        SlateElement.isElement(node) &&
        typeof (node as any).type === 'string'
    );
};

export const toggleList = (editor: Editor, type: ListType) => {
    if (!editor.selection) return;

    Editor.withoutNormalizing(editor, () => {
        // 1. Are we already inside this list type?
        const [listMatch] = Editor.nodes(editor, {
            match: n =>
                isTypedElement(n) && n.type === type,
        });

        // 2. Unwrap any list
        Transforms.unwrapNodes(editor, {
            match: n =>
                isTypedElement(n) &&
                (n.type === 'ul' || n.type === 'ol'),
            split: true,
        });

        // 3. Same list → revert to paragraph
        if (listMatch) {
            Transforms.setNodes(
                editor,
                { type: 'paragraph' } as Partial<SlateElement>,
                {
                    match: n =>
                        SlateElement.isElement(n) && (n as any).type === 'li',
                }
            );

            return;
        }

        // 4. Paragraph → li
        Transforms.setNodes(
            editor,
            { type: 'li' } as Partial<SlateElement>,
            {
                match: n =>
                    SlateElement.isElement(n) && (n as any).type === 'paragraph',
            }
        );


        // 5. Wrap li → ul / olGJBGN 
        Transforms.wrapNodes(
            editor,
            { type, children: [] } as SlateElement,
            {
                match: n =>
                    SlateElement.isElement(n) && (n as any).type === 'li',
            }
        );
    });
};
