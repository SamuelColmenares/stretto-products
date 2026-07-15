"use client";

import React, { useState } from "react";
import { Plus, Trash2, Image as ImageIcon, Link as LinkIcon } from "lucide-react";

interface ImageManagerProps {
  urls: string[];
  onChange: (urls: string[]) => void;
  disabled?: boolean;
}

export default function ImageManager({ urls = [], onChange, disabled = false }: ImageManagerProps) {
  const [newUrl, setNewUrl] = useState("");

  const handleAddUrl = () => {
    const cleanUrl = newUrl.trim();
    if (!cleanUrl) return;

    if (!urls.includes(cleanUrl)) {
      onChange([...urls, cleanUrl]);
    }
    setNewUrl("");
  };

  const handleRemoveUrl = (index: number) => {
    onChange(urls.filter((_, idx) => idx !== index));
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") {
      e.preventDefault();
      handleAddUrl();
    }
  };

  return (
    <div className="space-y-3">
      {/* Input */}
      <div className="flex gap-2">
        <div className="relative flex-1 flex items-center rounded-lg shadow-sm border border-slate-200 focus-within:ring-2 focus-within:ring-black focus-within:border-transparent transition-all bg-white overflow-hidden">
          <span className="pl-3 pr-2 text-slate-400 select-none">
            <LinkIcon size={16} />
          </span>
          <input
            type="url"
            value={newUrl}
            onChange={(e) => setNewUrl(e.target.value)}
            onKeyDown={handleKeyDown}
            disabled={disabled}
            placeholder="Introduce URL de la imagen..."
            className="w-full py-2 pr-3 border-none focus:outline-none focus:ring-0 text-slate-900 bg-transparent text-sm"
          />
        </div>
        <button
          type="button"
          onClick={handleAddUrl}
          disabled={disabled}
          className="px-3 py-2 bg-slate-900 text-white hover:bg-slate-800 disabled:opacity-50 text-sm font-semibold rounded-lg flex items-center gap-1 transition"
        >
          <Plus size={16} />
          <span>Añadir</span>
        </button>
      </div>

      {/* Grid of images */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {urls.length === 0 ? (
          <div className="col-span-full py-6 flex flex-col items-center justify-center border border-dashed border-slate-200 rounded-lg bg-slate-50 text-slate-400">
            <ImageIcon size={24} className="mb-1" />
            <span className="text-xs">No hay imágenes configuradas para este producto.</span>
          </div>
        ) : (
          urls.map((url, index) => (
            <div
              key={index}
              className="flex items-center gap-3 p-2 bg-white border border-slate-200 rounded-lg shadow-sm group hover:border-slate-300 transition"
            >
              {/* Thumbnail */}
              <div className="relative w-12 h-12 rounded bg-slate-100 flex-shrink-0 flex items-center justify-center overflow-hidden border border-slate-100">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={url}
                  alt={`Thumbnail ${index + 1}`}
                  className="w-full h-full object-cover"
                  onError={(e) => {
                    // Fallback on broken image
                    (e.target as HTMLElement).style.display = "none";
                  }}
                />
                <ImageIcon size={16} className="text-slate-400 absolute inset-0 m-auto -z-10" />
              </div>

              {/* URL String */}
              <div className="flex-1 min-w-0">
                <p className="text-xs font-mono text-slate-500 truncate" title={url}>
                  {url}
                </p>
              </div>

              {/* Action */}
              {!disabled && (
                <button
                  type="button"
                  onClick={() => handleRemoveUrl(index)}
                  className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-all flex-shrink-0"
                  title="Eliminar URL"
                >
                  <Trash2 size={16} />
                </button>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
}
