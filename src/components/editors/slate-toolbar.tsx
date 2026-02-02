'use client';

import React from 'react';
import { Editor } from 'slate';
import {
  toggleMark,
  isMarkActive,
  toggleBlock,
  isBlockActive,
  setTextAlignment,
  insertLink,
  getLink,
} from './slate-plugins';
import {
  Bold,
  Italic,
  Underline,
  Strikethrough,
  Superscript,
  Subscript,
  List,
  ListOrdered,
  AlignLeft,
  AlignCenter,
  AlignRight,
  Link2,
} from 'lucide-react';
import { Button } from '@/components/ui/button';

interface SlateToolbarProps {
  editor: Editor;
  isRawMode: boolean;
  onRawModeToggle: () => void;
}

export const SlateToolbar: React.FC<SlateToolbarProps> = ({
  editor,
  isRawMode,
  onRawModeToggle,
}) => {
  const [linkUrl, setLinkUrl] = React.useState('');
  const [showLinkInput, setShowLinkInput] = React.useState(false);

  const handleMarkClick = (mark: string) => {
    toggleMark(editor, mark as any);
  };

  const handleBlockClick = (block: string) => {
    toggleBlock(editor, block);
  };

  const handleAlignment = (align: 'left' | 'center' | 'right' | 'justify') => {
    setTextAlignment(editor, align);
  };

  const handleLinkClick = () => {
    const currentUrl = getLink(editor);
    if (currentUrl) {
      setLinkUrl(currentUrl);
    }
    setShowLinkInput(!showLinkInput);
  };

  const handleLinkInsert = () => {
    if (linkUrl) {
      insertLink(editor, linkUrl);
      setLinkUrl('');
      setShowLinkInput(false);
    }
  };

  return (
    <div className="border-b border-gray-200 p-2 bg-gray-50 rounded-t-md flex flex-wrap gap-1">
      {/* Text formatting */}
      <Button
        size="sm"
        variant={isMarkActive(editor, 'bold') ? 'default' : 'outline'}
        onClick={() => handleMarkClick('bold')}
        className="h-8 w-8 p-0"
        title="Bold (⌘B)"
      >
        <Bold size={16} />
      </Button>

      <Button
        size="sm"
        variant={isMarkActive(editor, 'italic') ? 'default' : 'outline'}
        onClick={() => handleMarkClick('italic')}
        className="h-8 w-8 p-0"
        title="Italic (⌘I)"
      >
        <Italic size={16} />
      </Button>

      <Button
        size="sm"
        variant={isMarkActive(editor, 'underline') ? 'default' : 'outline'}
        onClick={() => handleMarkClick('underline')}
        className="h-8 w-8 p-0"
        title="Underline (⌘U)"
      >
        <Underline size={16} />
      </Button>

      <Button
        size="sm"
        variant={isMarkActive(editor, 'strikethrough') ? 'default' : 'outline'}
        onClick={() => handleMarkClick('strikethrough')}
        className="h-8 w-8 p-0"
        title="Strikethrough"
      >
        <Strikethrough size={16} />
      </Button>

      <Button
        size="sm"
        variant={isMarkActive(editor, 'superscript') ? 'default' : 'outline'}
        onClick={() => handleMarkClick('superscript')}
        className="h-8 w-8 p-0"
        title="Superscript"
      >
        <Superscript size={16} />
      </Button>

      <Button
        size="sm"
        variant={isMarkActive(editor, 'subscript') ? 'default' : 'outline'}
        onClick={() => handleMarkClick('subscript')}
        className="h-8 w-8 p-0"
        title="Subscript"
      >
        <Subscript size={16} />
      </Button>

      <div className="border-l border-gray-300 mx-1" />

      {/* Lists */}
      <Button
        size="sm"
        variant={isBlockActive(editor, 'ul') ? 'default' : 'outline'}
        onClick={() => handleBlockClick('ul')}
        className="h-8 w-8 p-0"
        title="Bullet List"
      >
        <List size={16} />
      </Button>

      <Button
        size="sm"
        variant={isBlockActive(editor, 'ol') ? 'default' : 'outline'}
        onClick={() => handleBlockClick('ol')}
        className="h-8 w-8 p-0"
        title="Numbered List"
      >
        <ListOrdered size={16} />
      </Button>

      <div className="border-l border-gray-300 mx-1" />

      {/* Alignment */}
      <Button
        size="sm"
        variant="outline"
        onClick={() => handleAlignment('left')}
        className="h-8 w-8 p-0"
        title="Align Left"
      >
        <AlignLeft size={16} />
      </Button>

      <Button
        size="sm"
        variant="outline"
        onClick={() => handleAlignment('center')}
        className="h-8 w-8 p-0"
        title="Align Center"
      >
        <AlignCenter size={16} />
      </Button>

      <Button
        size="sm"
        variant="outline"
        onClick={() => handleAlignment('right')}
        className="h-8 w-8 p-0"
        title="Align Right"
      >
        <AlignRight size={16} />
      </Button>

      <div className="border-l border-gray-300 mx-1" />

      {/* Link */}
      <Button
        size="sm"
        variant="outline"
        onClick={handleLinkClick}
        className="h-8 w-8 p-0"
        title="Insert Link"
      >
        <Link2 size={16} />
      </Button>

      <div className="border-l border-gray-300 mx-1" />

      {/* Raw/Source mode toggle */}
      <Button
        size="sm"
        variant={isRawMode ? 'default' : 'outline'}
        onClick={onRawModeToggle}
        className="h-8 px-2 text-xs"
      >
        {isRawMode ? 'Rich' : 'HTML'}
      </Button>

      {/* Link input */}
      {showLinkInput && (
        <div className="flex gap-1 ml-2">
          <input
            type="text"
            value={linkUrl}
            onChange={(e) => setLinkUrl(e.target.value)}
            placeholder="Enter URL..."
            className="px-2 py-1 border border-gray-300 rounded text-sm h-8"
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                handleLinkInsert();
              } else if (e.key === 'Escape') {
                setShowLinkInput(false);
              }
            }}
          />
          <Button
            size="sm"
            variant="default"
            onClick={handleLinkInsert}
            className="h-8 px-2 text-xs"
          >
            Apply
          </Button>
        </div>
      )}
    </div>
  );
};
