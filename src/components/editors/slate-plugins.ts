import { Editor, Transforms, Element as SlateElement } from 'slate';
import { CustomElement, CustomText, CustomMark } from './slate-marks';

export const toggleMark = (editor: Editor, format: CustomMark) => {
  const isActive = isMarkActive(editor, format);
  if (isActive) {
    Editor.removeMark(editor, format);
  } else {
    Editor.addMark(editor, format, true);
  }
};

export const isMarkActive = (editor: Editor, format: CustomMark) => {
  const marks = Editor.marks(editor) as any;
  return marks ? (marks[format] as boolean) : false;
};

export const toggleBlock = (editor: Editor, format: string) => {
  const isActive = isBlockActive(editor, format);
  const isList = ['ul', 'ol'].includes(format);

  Transforms.unwrapNodes(editor, {
    match: (n) =>
      !Editor.isEditor(n) &&
      SlateElement.isElement(n) &&
      ['ul', 'ol'].includes((n as any).type),
    split: true,
  });

  let newProperties: Partial<CustomElement>;
  if (isActive) {
    newProperties = {
      type: 'paragraph',
    } as Partial<CustomElement>;
  } else if (isList) {
    newProperties = {
      type: format as any,
    } as Partial<CustomElement>;
  } else {
    newProperties = {
      type: format as any,
    } as Partial<CustomElement>;
  }

  Transforms.setNodes<SlateElement>(editor, newProperties);

  if (!isActive && isList) {
    const block = { type: 'li', children: [] };
    Transforms.wrapNodes(editor, block as any);
  }
};

export const isBlockActive = (editor: Editor, format: string) => {
  const { selection } = editor;
  if (!selection) return false;

  const [match] = Editor.nodes(editor, {
    match: (n) =>
      !Editor.isEditor(n) &&
      SlateElement.isElement(n) &&
      (n as any).type === format,
  });

  return !!match;
};

export const setTextAlignment = (editor: Editor, align: 'left' | 'center' | 'right' | 'justify') => {
  const { selection } = editor;
  if (!selection) return;

  Transforms.setNodes(
    editor,
    { align } as Partial<CustomElement>,
    {
      match: (n) => SlateElement.isElement(n),
    }
  );
};

export const insertLink = (editor: Editor, url: string) => {
  if (editor.selection) {
    wrapLink(editor, url);
  }
};

const wrapLink = (editor: Editor, url: string) => {
  if (isLinkActive(editor)) {
    unwrapLink(editor);
  }

  const { selection } = editor;
  const isCollapsed = selection && selection.anchor.offset === selection.focus.offset;

  const link: CustomElement = {
    type: 'link',
    url,
    children: isCollapsed ? [{ text: url }] : [],
  };

  if (isCollapsed) {
    Transforms.insertNodes(editor, link);
  } else {
    Transforms.wrapNodes(editor, link, { split: true });
  }
};

const unwrapLink = (editor: Editor) => {
  Transforms.unwrapNodes(editor, {
    match: (n) =>
      !Editor.isEditor(n) &&
      SlateElement.isElement(n) &&
      (n as any).type === 'link',
  });
};

export const isLinkActive = (editor: Editor) => {
  const [link] = Editor.nodes(editor, {
    match: (n) =>
      !Editor.isEditor(n) &&
      SlateElement.isElement(n) &&
      (n as any).type === 'link',
  });
  return !!link;
};

export const getLink = (editor: Editor) => {
  const [link] = Editor.nodes(editor, {
    match: (n) =>
      !Editor.isEditor(n) &&
      SlateElement.isElement(n) &&
      (n as any).type === 'link',
  });
  return link ? ((link[0] as any).url as string) : '';
};


export const setFontFamily = (editor: Editor, font: string) => {
  Editor.addMark(editor, 'fontFamily', font);
};

export const setFontSize = (editor: Editor, size: string) => {
  Editor.addMark(editor, 'fontSize', size);
};

export const setTextColor = (editor: Editor, color: string) => {
  Editor.addMark(editor, 'color', color);
};
