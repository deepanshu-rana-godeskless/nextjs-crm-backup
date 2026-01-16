"use client";

import * as React from "react";
import { X } from "lucide-react";
import { cn } from "@/lib/utils";
import { toast } from "sonner";

export interface Tag {
  id: string;
  text: string;
}

interface TagInputProps {
  tags: Tag[];
  setTags: (tags: Tag[]) => void;
  placeholder?: string;
  className?: string;
}

export function TagInput({
  tags: rawTags,
  setTags,
  placeholder = "Enter a tag",
  className,
}: TagInputProps) {
  // Defensive: always use an array
  const tags = Array.isArray(rawTags) ? rawTags : [];
  const [inputValue, setInputValue] = React.useState("");

  const addTag = () => {
    const val = inputValue.trim();
    if (!val) return;
    if (tags.length >= 5) {
      toast.error("You can only add up to 5 tags.");
      return;
    }
    const newTag: Tag = {
      id: Math.random().toString(36).slice(2),
      text: val,
    };
    setTags([...tags, newTag]);
    setInputValue("");
  };

  const removeTag = (id: string) => {
    setTags(tags.filter((t) => t.id !== id));
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") {
      e.preventDefault();
      addTag();
    }

    if (e.key === "Backspace" && !inputValue && tags.length > 0) {
      removeTag(tags[tags.length - 1].id);
    }
  };

  return (
    <div
      className={cn(
        "flex w-full items-center min-h-10 rounded-md border px-3 py-2 gap-2 overflow-x-auto scrollbar-thin scrollbar-thumb-muted-foreground/30 scrollbar-track-transparent",
        className
      )}
      style={{ WebkitOverflowScrolling: 'touch' }}
    >
      {tags.map((tag) => (
        <span
          key={tag.id}
          className="flex items-center gap-1 bg-primary/10 text-primary px-4 py-1 rounded-md text-sm max-w-[150px] truncate"
        >
          {tag.text}
          <X
            className="w-4 h-4 cursor-pointer hover:text-red-500"
            onClick={() => removeTag(tag.id)}
          />
        </span>

      ))}

      <input
        value={inputValue}
        onChange={(e) => {
          setInputValue(e.target.value);
          e.target.scrollLeft = e.target.scrollWidth; // auto-scroll to right
        }}
        onKeyDown={handleKeyDown}
        placeholder={tags.length === 0 ? placeholder : ""}
        className="flex-1 min-w-[120px] bg-transparent outline-none text-sm overflow-x-auto whitespace-nowrap"
      />

    </div>
  );
}
