"use client";

import { EditorContent, useEditor } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import { TextStyle } from "@tiptap/extension-text-style";
import { FontFamily } from "@tiptap/extension-font-family";
import TextAlign from "@tiptap/extension-text-align";
import Underline from "@tiptap/extension-underline";

interface Props {
    value: string;
    onChange: (html: string) => void;
}

export function LicenseTextEditor({ value, onChange }: Props) {
    const editor = useEditor({
        extensions: [
            StarterKit,
            TextStyle,
            Underline,
            FontFamily,
            TextAlign.configure({
                types: ["heading", "paragraph"],
            }),
        ],
        content: value,
        immediatelyRender: false,
        onUpdate({ editor }) {
            onChange(editor.getHTML());
        },
    });

    if (!editor) return null;

    return (
        <div className="border rounded-md bg-background">
            {/* TOOLBAR */}
            <div className="flex flex-wrap gap-1 border-b p-2 bg-muted/40">
                <Btn onClick={() => editor.chain().focus().toggleBold().run()} active={editor.isActive("bold")}>B</Btn>
                <Btn onClick={() => editor.chain().focus().toggleItalic().run()} active={editor.isActive("italic")}>I</Btn>
                <Btn onClick={() => editor.chain().focus().toggleUnderline().run()} active={editor.isActive("underline")}>U</Btn>
                <Btn onClick={() => editor.chain().focus().toggleStrike().run()} active={editor.isActive("strike")}>S</Btn>

                <Divider />

                <select
                    className="h-8 rounded border px-2 text-sm"
                    onChange={(e) =>
                        editor.chain().focus().setFontFamily(e.target.value).run()
                    }
                >
                    <option value="Helvetica Neue">Helvetica Neue</option>
                    <option value="Arial">Arial</option>
                    <option value="Times New Roman">Times New Roman</option>
                </select>

                <select
                    className="h-8 rounded border px-2 text-sm"
                    onChange={(e) =>
                        editor
                            .chain()
                            .focus()
                            .setMark("textStyle", { fontSize: e.target.value })
                            .run()
                    }
                >
                    <option value="14px">14px</option>
                    <option value="16px">16px</option>
                    <option value="18px">18px</option>
                </select>

                <Divider />

                <Btn onClick={() => editor.chain().focus().setTextAlign("left").run()}>≡</Btn>
                <Btn onClick={() => editor.chain().focus().setTextAlign("center").run()}>≣</Btn>
                <Btn onClick={() => editor.chain().focus().setTextAlign("right").run()}>≡</Btn>

                <Divider />

                <Btn onClick={() => editor.chain().focus().toggleBulletList().run()}>•</Btn>
                <Btn onClick={() => editor.chain().focus().toggleOrderedList().run()}>1.</Btn>

                <Divider />

                <Btn onClick={() => editor.chain().focus().toggleCodeBlock().run()}>{`</>`}</Btn>
                <Btn onClick={() => editor.chain().focus().toggleBlockquote().run()}>❝</Btn>
            </div>

            {/* EDITOR */}
            <EditorContent
                editor={editor}
                className="cursor-text"
            />
        </div>
    );
}

function Btn({
    children,
    onClick,
    active,
}: {
    children: React.ReactNode;
    onClick: () => void;
    active?: boolean;
}) {
    return (
        <button
            type="button"
            onClick={onClick}
            className={`h-8 min-w-8 rounded border px-2 text-sm
        ${active ? "bg-background font-semibold" : "hover:bg-background"}
      `}
        >
            {children}
        </button>
    );
}

function Divider() {
    return <div className="mx-1 h-6 w-px bg-border" />;
}
