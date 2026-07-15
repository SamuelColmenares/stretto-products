"use client";

import React, { useRef, useEffect, useState } from "react";
import { Bold, Italic, Underline, List, ListOrdered, Code, Eye, Heading1, Heading2, AlignLeft, AlignCenter } from "lucide-react";

interface WysiwygEditorProps {
  value: string;
  onChange: (val: string) => void;
}

export default function WysiwygEditor({ value, onChange }: WysiwygEditorProps) {
  const [isVisual, setIsVisual] = useState(true);
  const editorRef = useRef<HTMLDivElement>(null);

  // Synchronize internal ref with external value changes
  useEffect(() => {
    if (editorRef.current && isVisual) {
      if (editorRef.current.innerHTML !== value) {
        editorRef.current.innerHTML = value || "";
      }
    }
  }, [value, isVisual]);

  const handleInput = () => {
    if (editorRef.current) {
      onChange(editorRef.current.innerHTML);
    }
  };

  const executeCommand = (command: string, arg: string = "") => {
    document.execCommand(command, false, arg);
    handleInput();
  };

  return (
    <div className="border border-slate-200 rounded-lg overflow-hidden focus-within:ring-2 focus-within:ring-black focus-within:border-transparent transition-all">
      {/* Toolbar */}
      <div className="bg-slate-50 border-b border-slate-200 px-3 py-2 flex flex-wrap gap-1 items-center justify-between">
        <div className="flex flex-wrap gap-1 items-center">
          {isVisual ? (
            <>
              <button
                type="button"
                onClick={() => executeCommand("bold")}
                className="p-1.5 hover:bg-slate-200 rounded text-slate-700 transition"
                title="Negrita"
              >
                <Bold size={16} />
              </button>
              <button
                type="button"
                onClick={() => executeCommand("italic")}
                className="p-1.5 hover:bg-slate-200 rounded text-slate-700 transition"
                title="Itálica"
              >
                <Italic size={16} />
              </button>
              <button
                type="button"
                onClick={() => executeCommand("underline")}
                className="p-1.5 hover:bg-slate-200 rounded text-slate-700 transition"
                title="Subrayado"
              >
                <Underline size={16} />
              </button>
              <div className="h-4 w-px bg-slate-300 mx-1" />
              <button
                type="button"
                onClick={() => executeCommand("formatBlock", "<h1>")}
                className="p-1.5 hover:bg-slate-200 rounded text-slate-700 transition"
                title="Título 1"
              >
                <Heading1 size={16} />
              </button>
              <button
                type="button"
                onClick={() => executeCommand("formatBlock", "<h2>")}
                className="p-1.5 hover:bg-slate-200 rounded text-slate-700 transition"
                title="Título 2"
              >
                <Heading2 size={16} />
              </button>
              <button
                type="button"
                onClick={() => executeCommand("formatBlock", "<p>")}
                className="px-2 py-0.5 hover:bg-slate-200 rounded text-slate-700 text-xs font-semibold transition"
                title="Párrafo"
              >
                P
              </button>
              <div className="h-4 w-px bg-slate-300 mx-1" />
              <button
                type="button"
                onClick={() => executeCommand("insertUnorderedList")}
                className="p-1.5 hover:bg-slate-200 rounded text-slate-700 transition"
                title="Lista con viñetas"
              >
                <List size={16} />
              </button>
              <button
                type="button"
                onClick={() => executeCommand("insertOrderedList")}
                className="p-1.5 hover:bg-slate-200 rounded text-slate-700 transition"
                title="Lista numerada"
              >
                <ListOrdered size={16} />
              </button>
              <div className="h-4 w-px bg-slate-300 mx-1" />
              <button
                type="button"
                onClick={() => executeCommand("justifyLeft")}
                className="p-1.5 hover:bg-slate-200 rounded text-slate-700 transition"
                title="Alinear izquierda"
              >
                <AlignLeft size={16} />
              </button>
              <button
                type="button"
                onClick={() => executeCommand("justifyCenter")}
                className="p-1.5 hover:bg-slate-200 rounded text-slate-700 transition"
                title="Centrar"
              >
                <AlignCenter size={16} />
              </button>
            </>
          ) : (
            <span className="text-xs text-slate-500 font-mono select-none px-2 py-1">Código HTML activo</span>
          )}
        </div>
        <button
          type="button"
          onClick={() => setIsVisual(!isVisual)}
          className="flex items-center gap-1.5 px-2.5 py-1 text-xs text-black border border-black hover:bg-black hover:text-white font-medium rounded transition"
        >
          {isVisual ? (
            <>
              <Code size={13} />
              <span>Ver Código HTML</span>
            </>
          ) : (
            <>
              <Eye size={13} />
              <span>Ver Editor Visual</span>
            </>
          )}
        </button>
      </div>

      {/* Editor Content Area */}
      {isVisual ? (
        <div
          ref={editorRef}
          contentEditable
          onInput={handleInput}
          onBlur={handleInput}
          className="p-4 min-h-[220px] focus:outline-none bg-white text-slate-800 prose prose-slate max-w-none prose-sm"
          style={{ wordBreak: "break-word" }}
        />
      ) : (
        <textarea
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="w-full p-4 min-h-[220px] font-mono text-xs border-none focus:outline-none focus:ring-0 bg-slate-950 text-emerald-400"
          placeholder="Escribe tu código HTML aquí..."
        />
      )}
    </div>
  );
}
