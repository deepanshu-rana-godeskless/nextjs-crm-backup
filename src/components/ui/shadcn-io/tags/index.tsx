'use client';
import { useState, KeyboardEvent, ChangeEvent } from 'react';
import { X } from 'lucide-react';
import { cn } from '@/lib/utils';

interface TagsInputFreeTextProps {
  value?: string[];
  onChange?: (tags: string[]) => void;
  placeholder?: string;
  maxTags?: number;
  disabled?: boolean;
}

export function TagsInputFreeText({
  value = [],
  onChange,
  placeholder = 'Type and press Enter…',
  maxTags,
  disabled = false,
}: TagsInputFreeTextProps) {
  const [internalTags, setInternalTags] = useState<string[]>(value);
  const [inputValue, setInputValue] = useState('');

  const tags = value.length ? value : internalTags;
  const setTags = (updated: string[]) => {
    setInternalTags(updated);
    onChange?.(updated);
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && inputValue.trim() !== '') {
      e.preventDefault();
      const newTag = inputValue.trim();
      if (!tags.includes(newTag) && (!maxTags || tags.length < maxTags)) {
        setTags([...tags, newTag]);
      }
      setInputValue('');
    } else if (e.key === 'Backspace' && inputValue === '') {
      // Allow deleting last tag via backspace
      setTags(tags.slice(0, -1));
    }
  };

  const handleRemove = (tag: string) => {
    setTags(tags.filter((t) => t !== tag));
  };

  const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
    setInputValue(e.target.value);
  };

  return (
    <div
      className={cn(
        'flex flex-wrap items-center gap-2 rounded-md border border-input bg-background px-3 py-2 text-sm transition-all',
        'focus-within:ring-2 focus-within:ring-ring focus-within:ring-offset-2',
        disabled && 'opacity-60 cursor-not-allowed'
      )}
      aria-label="Tags input"
    >
      {tags.map((tag) => (
        <div
          key={tag}
          className="flex items-center gap-1 rounded-md bg-secondary px-2 py-1"
        >
          <span>{tag}</span>
          {!disabled && (
            <button
              type="button"
              aria-label={`Remove tag ${tag}`}
              onClick={() => handleRemove(tag)}
              className="text-muted-foreground hover:text-foreground"
            >
              <X size={14} />
            </button>
          )}
        </div>
      ))}

      {!disabled && (
        <input
          type="text"
          value={inputValue}
          onChange={handleChange}
          onKeyDown={handleKeyDown}
          disabled={disabled}
          className="flex-1 border-none bg-transparent outline-none placeholder:text-muted-foreground"
          placeholder={tags.length ? '' : placeholder}
        />
      )}
    </div>
  );
}
