"use client";

import React, { useState, useEffect } from "react";

interface PriceInputProps {
  value: number;
  onChange: (val: number) => void;
  disabled?: boolean;
  className?: string;
  id?: string;
  min?: number;
  max?: number;
}

export default function PriceInput({
  value,
  onChange,
  disabled = false,
  className = "",
  id,
  min = 0,
  max = 20000000,
}: PriceInputProps) {
  const [displayValue, setDisplayValue] = useState("");

  const formatNumber = (num: number) => {
    if (isNaN(num)) return "";
    return new Intl.NumberFormat("es-CO", {
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(num);
  };

  useEffect(() => {
    // Synchronize display text when the value prop changes from outside
    const formatted = formatNumber(value);
    setDisplayValue(formatted);
  }, [value]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const raw = e.target.value;
    // Keep only numbers
    const cleanStr = raw.replace(/\D/g, "");
    let numericValue = cleanStr ? parseInt(cleanStr, 10) : 0;

    // Apply constraints
    if (numericValue > max) {
      numericValue = max;
    }

    // Call onChange with the numerical value
    onChange(numericValue);
    setDisplayValue(formatNumber(numericValue));
  };

  const handleBlur = () => {
    let numericValue = value;
    if (numericValue < min) {
      numericValue = min;
    }
    onChange(numericValue);
    setDisplayValue(formatNumber(numericValue));
  };

  return (
    <div className="relative flex items-center rounded-lg shadow-sm border border-slate-200 focus-within:ring-2 focus-within:ring-black focus-within:border-transparent transition-all bg-white overflow-hidden">
      <span className="pl-3 pr-2 text-slate-500 font-medium select-none text-sm">$</span>
      <input
        type="text"
        id={id}
        value={displayValue}
        onChange={handleChange}
        onBlur={handleBlur}
        disabled={disabled}
        placeholder="0"
        className={`w-full py-2.5 pr-3 border-none focus:outline-none focus:ring-0 text-slate-900 bg-transparent text-sm font-medium ${className}`}
      />
    </div>
  );
}
