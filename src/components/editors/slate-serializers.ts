import { Node as SlateNode, Descendant, Text } from 'slate';
import { CustomElement, CustomText } from './slate-marks';

/**
 * Convert HTML string to Slate nodes
 * Handles the most common HTML tags used by Jodit editors
 */
export const htmlToSlateNodes = (html: string): Descendant[] => {
  if (!html || html.trim() === '') {
    return [{ type: 'paragraph', children: [{ text: '' }] } as any];
  }

  // Create a DOM parser
  const parser = new DOMParser();
  const doc = parser.parseFromString(html, 'text/html');

  // Convert DOM nodes to Slate nodes
  const nodes = Array.from(doc.body.childNodes)
    .map((node) => domNodeToSlateNode(node))
    .filter((node) => node !== null) as Descendant[];

  return nodes.length > 0 ? nodes : ([{ type: 'paragraph', children: [{ text: '' }] } as any]);
};

/**
 * Convert individual DOM node to Slate node
 */
const domNodeToSlateNode = (node: ChildNode): Descendant | null => {
  if (node.nodeType === Node.TEXT_NODE) {
    const text = node.textContent || '';
    if (text.trim() === '') return null;
    return { text };
  }

  if (node.nodeType !== Node.ELEMENT_NODE) {
    return null;
  }

  const element = node as Element;
  const tag = element.tagName.toLowerCase();

  // Handle different HTML tags
  switch (tag) {
    case 'p':
      return createParagraph(element);
    case 'h1':
    case 'h2':
    case 'h3':
    case 'h4':
    case 'h5':
    case 'h6':
      return createHeading(element, tag);
    case 'ul':
      return createList(element, 'ul');
    case 'ol':
      return createList(element, 'ol');
    case 'li':
      return createListItem(element);
    case 'blockquote':
      return createBlockquote(element);
    case 'a':
      return createParagraphWithLink(element);
    case 'br':
      return null; // Skip br tags
    case 'b':
    case 'strong':
    case 'i':
    case 'em':
    case 'u':
    case 's':
    case 'del':
    case 'sup':
    case 'sub':
    case 'span':
    case 'div':
      // These are inline or formatting elements, process children
      return createParagraphWithChildren(element);
    default:
      // For unknown tags, process children as paragraph
      return createParagraphWithChildren(element);
  }
};

const createParagraph = (element: Element): Descendant => {
  const align = getAlignment(element);
  const children = processChildren(element);
  return {
    type: 'paragraph',
    align,
    children: children.length > 0 ? children : [{ text: '' }],
  } as any;
};

const createHeading = (element: Element, tag: string): Descendant => {
  const level = parseInt(tag[1]);
  const children = processChildren(element);
  return {
    type: 'heading',
    level,
    children: children.length > 0 ? children : [{ text: '' }],
  } as any;
};

const createList = (element: Element, type: 'ul' | 'ol'): Descendant => {
  const children = Array.from(element.children)
    .filter((child) => child.tagName.toLowerCase() === 'li')
    .map((li) => ({
      type: 'li',
      children: processChildren(li),
    })) as any[];

  return {
    type,
    children: children.length > 0 ? children : [{ type: 'li', children: [{ text: '' }] }],
  } as any;
};

const createListItem = (element: Element): Descendant => {
  const children = processChildren(element);
  return {
    type: 'li',
    children: children.length > 0 ? children : [{ text: '' }],
  } as any;
};

const createBlockquote = (element: Element): Descendant => {
  const children = processChildren(element);
  return {
    type: 'blockquote',
    children: children.length > 0 ? children : [{ text: '' }],
  } as any;
};

const createParagraphWithLink = (element: Element): Descendant => {
  const url = element.getAttribute('href') || '';
  const children = processChildren(element);
  return {
    type: 'paragraph',
    children: [
      {
        type: 'link',
        url,
        children: children.length > 0 ? children : [{ text: element.textContent || '' }],
      },
    ],
  } as any;
};

const createParagraphWithChildren = (element: Element): Descendant => {
  const children = processChildren(element);
  return {
    type: 'paragraph',
    children: children.length > 0 ? children : [{ text: element.textContent || '' }],
  } as any;
};

const processChildren = (element: Element): (CustomText | CustomElement)[] => {
  const children: (CustomText | CustomElement)[] = [];

  Array.from(element.childNodes).forEach((child) => {
    if (child.nodeType === Node.TEXT_NODE) {
      const text = child.textContent || '';
      if (text.trim()) {
        children.push({ text });
      }
    } else if (child.nodeType === Node.ELEMENT_NODE) {
      const childElement = child as Element;
      const tag = childElement.tagName.toLowerCase();

      if (['b', 'strong'].includes(tag)) {
        const textNode = extractTextWithMarks(childElement, { bold: true });
        if (textNode.text) children.push(textNode);
      } else if (['i', 'em'].includes(tag)) {
        const textNode = extractTextWithMarks(childElement, { italic: true });
        if (textNode.text) children.push(textNode);
      } else if (tag === 'u') {
        const textNode = extractTextWithMarks(childElement, { underline: true });
        if (textNode.text) children.push(textNode);
      } else if (['s', 'del'].includes(tag)) {
        const textNode = extractTextWithMarks(childElement, { strikethrough: true });
        if (textNode.text) children.push(textNode);
      } else if (tag === 'sup') {
        const textNode = extractTextWithMarks(childElement, { superscript: true });
        if (textNode.text) children.push(textNode);
      } else if (tag === 'sub') {
        const textNode = extractTextWithMarks(childElement, { subscript: true });
        if (textNode.text) children.push(textNode);
      } else if (tag === 'a') {
        const url = childElement.getAttribute('href') || '';
        const link: CustomElement = {
          type: 'link',
          url,
          children: [{ text: childElement.textContent || '' }],
        };
        children.push(link);
      } else if (tag === 'span') {
        // Process span content with its styles
        const style = childElement.getAttribute('style') || '';
        const marks = parseStyleMarks(style);
        const textWithMarks = {
          text: childElement.textContent || '',
          ...marks,
        } as CustomText;
        if (textWithMarks.text) children.push(textWithMarks);
      } else if (['p', 'div'].includes(tag)) {
        // Nested block elements
        const processed = processChildren(childElement);
        children.push(...processed);
      } else {
        // Unknown element, extract text
        const text = childElement.textContent || '';
        if (text.trim()) children.push({ text });
      }
    }
  });

  return children;
};

const extractTextWithMarks = (element: Element, marks: Partial<CustomText>): CustomText => {
  let text = '';
  element.childNodes.forEach((child) => {
    if (child.nodeType === Node.TEXT_NODE) {
      text += child.textContent || '';
    }
  });

  return {
    text,
    ...marks,
  } as CustomText;
};

const parseStyleMarks = (style: string): Partial<CustomText> => {
  const marks: Partial<CustomText> = {};

  // formatting
  if (style.includes('font-weight:bold')) marks.bold = true;
  if (style.includes('font-style: italic')) marks.italic = true;
  if (style.includes('text-decoration: underline')) marks.underline = true;
  if (style.includes('line-through')) marks.strikethrough = true;

  // ✅ font family
  const fontFamilyMatch = style.match(/font-family:\s*([^;]+)/i);
  if (fontFamilyMatch) {
    marks.fontFamily = fontFamilyMatch[1].replace(/['"]/g, '');
  }

  // ✅ font size
  const fontSizeMatch = style.match(/font-size:\s*([^;]+)/i);
  if (fontSizeMatch) {
    marks.fontSize = fontSizeMatch[1];
  }

  // ✅ color
  const colorMatch = style.match(/color:\s*([^;]+)/i);
  if (colorMatch) {
    marks.color = colorMatch[1];
  }

  return marks;
};

const getAlignment = (element: Element): 'left' | 'center' | 'right' | 'justify' | undefined => {
  const align = element.getAttribute('align');
  if (align && ['left', 'center', 'right', 'justify'].includes(align)) {
    return align as any;
  }

  const style = element.getAttribute('style') || '';
  if (style.includes('text-align: center') || style.includes('text-align:center')) {
    return 'center';
  }
  if (style.includes('text-align: right') || style.includes('text-align:right')) {
    return 'right';
  }
  if (style.includes('text-align: justify') || style.includes('text-align:justify')) {
    return 'justify';
  }

  return undefined;
};

/**
 * Convert Slate nodes to HTML string
 */
export const slateNodesToHtml = (nodes: Descendant[]): string => {
  return nodes.map((node) => nodeToHtml(node)).join('');
};

const nodeToHtml = (node: Descendant): string => {
  if (Text.isText(node)) {
    return textToHtml(node);
  }

  const element = node as CustomElement;
  const align = element.align ? ` align="${element.align}"` : '';

  switch (element.type) {
    case 'paragraph':
      return `<p${align}>${childrenToHtml(element.children)}</p>`;
    case 'heading':
      const level = (element as any).level || 2;
      return `<h${level}>${childrenToHtml(element.children)}</h${level}>`;
    case 'ul':
      return `<ul>${childrenToHtml(element.children)}</ul>`;
    case 'ol':
      return `<ol>${childrenToHtml(element.children)}</ol>`;
    case 'li':
      return `<li>${childrenToHtml(element.children)}</li>`;
    case 'blockquote':
      return `<blockquote>${childrenToHtml(element.children)}</blockquote>`;
    case 'link':
      const url = (element as any).url || '';
      return `<a href="${escapeHtml(url)}">${childrenToHtml(element.children)}</a>`;
    default:
      return childrenToHtml(element.children);
  }
};

const childrenToHtml = (children: Descendant[]): string => {
  return children.map((child) => nodeToHtml(child)).join('');
};

const textToHtml = (text: CustomText): string => {
  let html = escapeHtml(text.text);

  if (text.bold) html = `<b>${html}</b>`;
  if (text.italic) html = `<i>${html}</i>`;
  if (text.underline) html = `<u>${html}</u>`;
  if (text.strikethrough) html = `<s>${html}</s>`;
  if (text.superscript) html = `<sup>${html}</sup>`;
  if (text.subscript) html = `<sub>${html}</sub>`;

  const styles: string[] = [];

  if (text.fontFamily) styles.push(`font-family:${text.fontFamily}`);
  if (text.fontSize) styles.push(`font-size:${text.fontSize}`);
  if (text.color) styles.push(`color:${text.color}`);

  if (styles.length > 0) {
    html = `<span style="${styles.join(';')}">${html}</span>`;
  }

  return html;
};

const escapeHtml = (text: string): string => {
  const map: { [key: string]: string } = {
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#039;',
  };
  return text.replace(/[&<>"']/g, (char) => map[char]);
};
