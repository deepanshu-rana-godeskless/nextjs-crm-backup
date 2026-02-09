// Slate editor mark definitions
export type CustomMark = 'bold' | 'italic' | 'underline' | 'strikethrough' | 'superscript' | 'subscript';

export interface CustomElement {
  type: 'paragraph' | 'heading' | 'ul' | 'ol' | 'li' | 'blockquote' | 'link';
  align?: 'left' | 'center' | 'right' | 'justify';
  children: CustomText[];
  url?: string;
}

export interface CustomText {
  text: string;
  bold?: boolean;
  italic?: boolean;
  underline?: boolean;
  strikethrough?: boolean;
  superscript?: boolean;
  subscript?: boolean;
  fontFamily?: string;
  fontSize?: string;
  color?: string;
  code?: boolean;
}

declare global {
  namespace JSX {
    interface IntrinsicElements {
      'custom-element': any;
      'custom-leaf': any;
    }
  }
}
