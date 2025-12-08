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
  tags,
  setTags,
  placeholder = "Enter a tag",
  className,
}: TagInputProps) {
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
        "flex flex-wrap items-center gap-2 border rounded-md px-3 py-2 min-h-11 bg-background",
        className
      )}
    >
      {tags.map((tag) => (
        <span
          key={tag.id}
          className="flex items-center gap-1 bg-primary/10 text-primary px-2 py-1 rounded-md text-sm"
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
        onChange={(e) => setInputValue(e.target.value)}
        onKeyDown={handleKeyDown}
        placeholder={placeholder}
        className="flex-1 bg-transparent outline-none text-sm"
      />
    </div>
  );
}
