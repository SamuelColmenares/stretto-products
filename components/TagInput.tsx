"use client";

import React, { useState } from "react";
import { Plus, X } from "lucide-react";

interface TagInputProps {
  tags: string[];
  onChange: (tags: string[]) => void;
  disabled?: boolean;
}

export default function TagInput({ tags = [], onChange, disabled = false }: TagInputProps) {
  const [inputValue, setInputValue] = useState("");

  const handleAddTag = () => {
    const cleanTag = inputValue.trim();
    if (!cleanTag) return;

    // Check for duplicates
    if (!tags.includes(cleanTag)) {
      onChange([...tags, cleanTag]);
    }
    setInputValue("");
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") {
      e.preventDefault();
      handleAddTag();
    }
  };

  const handleRemoveTag = (indexToRemove: number) => {
    onChange(tags.filter((_, idx) => idx !== indexToRemove));
  };

  return (
    <div className="space-y-2">
      <div className="flex gap-2">
        <input
          type="text"
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value)}
          onKeyDown={handleKeyDown}
          disabled={disabled}
          placeholder="Ej: Outlet o Color:Negro"
          className="flex-1 px-3 py-2 text-sm border border-slate-200 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-black focus:border-transparent transition-all bg-white"
        />
        <button
          type="button"
          onClick={handleAddTag}
          disabled={disabled}
          className="px-3 py-2 bg-slate-900 text-white hover:bg-slate-800 disabled:opacity-50 text-sm font-semibold rounded-lg flex items-center gap-1 transition"
        >
          <Plus size={16} />
          <span>Añadir</span>
        </button>
      </div>

      <div className="flex flex-wrap gap-1.5 min-h-[40px] p-2 bg-slate-50 border border-slate-200 border-dashed rounded-lg">
        {tags.length === 0 ? (
          <span className="text-xs text-slate-400 self-center px-1">No hay etiquetas añadidas.</span>
        ) : (
          tags.map((tag, index) => {
            const isKeyValue = tag.includes(":");
            let displayKey = "";
            let displayValue = tag;

            if (isKeyValue) {
              const parts = tag.split(":");
              displayKey = parts[0];
              displayValue = parts.slice(1).join(":");
            }

            return (
              <span
                key={index}
                className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-white border border-slate-200 shadow-sm text-xs"
              >
                {displayKey && (
                  <span className="font-semibold text-slate-500 uppercase tracking-wide text-[10px]">
                    {displayKey}:
                  </span>
                )}
                <span className="font-medium text-slate-800">{displayValue}</span>
                {!disabled && (
                  <button
                    type="button"
                    onClick={() => handleRemoveTag(index)}
                    className="p-0.5 hover:bg-slate-100 rounded text-slate-400 hover:text-slate-600 transition"
                  >
                    <X size={12} />
                  </button>
                )}
              </span>
            );
          })
        )}
      </div>
    </div>
  );
}
