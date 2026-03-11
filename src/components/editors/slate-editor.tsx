'use client';

import React, { useCallback, useMemo } from 'react';
import { createEditor, Descendant, Text } from 'slate';
import { Slate, Editable, useSlate } from 'slate-react';
import { HistoryEditor, withHistory } from 'slate-history';
import { withReact } from 'slate-react';
import { SlateToolbar } from './slate-toolbar';
import { htmlToSlateNodes, slateNodesToHtml } from './slate-serializers';
import { CustomText, CustomElement } from './slate-marks';
import './slate.css';

interface SlateEditorProps {
  value: string;
  onChange: (html: string) => void;
  placeholder?: string;
  height?: string;
}

const SlateLeaf: React.FC<{ attributes: any; children: any; leaf: any }> = ({
  attributes,
  children,
  leaf,
}) => {
  let el = <span>{children}</span>;

  if (leaf.bold) {
    el = <strong>{el}</strong>;
  }
  if (leaf.italic) {
    el = <em>{el}</em>;
  }
  if (leaf.underline) {
    el = <u>{el}</u>;
  }
  if (leaf.strikethrough) {
    el = <s>{el}</s>;
  }
  if (leaf.superscript) {
    el = <sup>{el}</sup>;
  }
  if (leaf.subscript) {
    el = <sub>{el}</sub>;
  }

  return (
    <span
      {...attributes}
      style={{
        fontFamily: leaf.fontFamily,
        fontSize: leaf.fontSize,
        color: leaf.color,
      }}
    >
      {el}
    </span>
  );
};

const SlateElement: React.FC<{ attributes: any; children: any; element: any }> = ({
  attributes,
  children,
  element,
}) => {
  const style: React.CSSProperties = {};

  switch (element.align) {
    case 'center':
      style.textAlign = 'center';
      break;
    case 'right':
      style.textAlign = 'right';
      break;
    case 'justify':
      style.textAlign = 'justify';
      break;
    default:
      style.textAlign = 'left';
  }

  switch (element.type) {
    case 'heading':
      const level = element.level || 2;
      const headingTag = `h${level}` as any;
      return React.createElement(
        headingTag,
        { ...attributes, style, className: `text-${level}xl font-bold` },
        children
      );
    case 'ul':
      return (
        <ul {...attributes} className="list-disc list-outside pl-6">
          {children}
        </ul>
      );
    case 'ol':
      return (
        <ol {...attributes} className="list-decimal list-outside pl-6">
          {children}
        </ol>
      );
    case 'li':
      return (
        <li {...attributes}>
          <div>{children}</div>
        </li>
      );
    case 'blockquote':
      return (
        <blockquote {...attributes} style={style} className="border-l-4 border-gray-300 pl-4 italic">
          {children}
        </blockquote>
      );
    case 'link':
      return (
        <a
          {...attributes}
          href={element.url || '#'}
          style={style}
          className="text-blue-600 underline"
          target="_blank"
          rel="noopener noreferrer"
        >
          {children}
        </a>
      );
    default:
      return (
        <p {...attributes} style={style}>
          {children}
        </p>
      );
  }
};

interface InternalEditorProps {
  editor: ReturnType<typeof withReact>;
  value: Descendant[];
  onChange: (value: Descendant[]) => void;
  placeholder?: string;
  height?: string;
}

const InternalEditor: React.FC<InternalEditorProps> = ({
  editor,
  value,
  onChange,
  placeholder = 'Enter license data here...',
  height = '425px',
}) => {
  const [isRawMode, setIsRawMode] = React.useState(false);
  const [rawHtml, setRawHtml] = React.useState(slateNodesToHtml(value));

  const handleRawModeToggle = useCallback(() => {
    if (!isRawMode) {
      // Switching to raw mode
      setRawHtml(slateNodesToHtml(value));
    } else {
      // Switching back from raw mode
      const newValue = htmlToSlateNodes(rawHtml);
      onChange(newValue);
    }
    setIsRawMode(!isRawMode);
  }, [isRawMode, value, rawHtml, onChange]);

  const handleRawHtmlChange = useCallback(
    (e: React.ChangeEvent<HTMLTextAreaElement>) => {
      setRawHtml(e.target.value);
    },
    []
  );

  const handleRawHtmlBlur = useCallback(() => {
    const newValue = htmlToSlateNodes(rawHtml);
    onChange(newValue);
  }, [rawHtml, onChange]);

  return (
    <>
      <SlateToolbar
        editor={editor}
        isRawMode={isRawMode}
        onRawModeToggle={handleRawModeToggle}
      />
      {isRawMode ? (
        <textarea
          value={rawHtml}
          onChange={handleRawHtmlChange}
          onBlur={handleRawHtmlBlur}
          className="w-full border border-gray-300 rounded-b-md p-3 font-mono text-sm resize-none"
          style={{ height }}
          placeholder={placeholder}
        />
      ) : (
        <Editable
          renderLeaf={(props) => <SlateLeaf {...props} />}
          renderElement={(props) => <SlateElement {...props} />}
          placeholder={placeholder}
          spellCheck="true"
          className="slate-editor-editable rounded-b-md"
          style={{
            height,
            padding: '12px',
            border: '1px solid #d1d5db',
            borderTop: 'none',
            borderBottomLeftRadius: '0.375rem',
            borderBottomRightRadius: '0.375rem',
            overflowY: 'auto',
          }}
        />
      )}
    </>
  );
};

export const SlateEditor: React.FC<SlateEditorProps> = React.memo(
  ({ value, onChange, placeholder, height = '425px' }) => {
    const editor = useMemo(() => withHistory(withReact(createEditor())), []);

    const initialValue = useMemo(() => htmlToSlateNodes(value), [value]);

    const handleChange = useCallback(
      (newValue: Descendant[]) => {
        const html = slateNodesToHtml(newValue);
        onChange(html);
      },
      [onChange]
    );

    return (
      <Slate editor={editor} initialValue={initialValue} onChange={handleChange}>
        <InternalEditor
          editor={editor}
          value={initialValue}
          onChange={handleChange}
          placeholder={placeholder}
          height={height}
        />
      </Slate>
    );
  }
);

SlateEditor.displayName = 'SlateEditor';
